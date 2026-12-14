import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import { OrderDeletionService } from '../../application/orders/order-deletion.service';
import { OrderListService } from '../../application/orders/order-list.service';
import { OrderQueryService } from '../../application/orders/order-query.service';
import { OrderReadCache } from '../../application/orders/order-read-cache';
import { OrderUpdateService } from '../../application/orders/order-update.service';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';
import type { Order } from '../../domain/orders/order.model';
import type { CreateOrderRequest } from './create-order.request';
import { OrderExceptionFilter } from './order-exception.filter';
import { OrderHttpMapper } from './order-http.mapper';
import type { OrderListResponse, OrderResponse } from './order.response';
import type { UpdateOrderRequest } from './update-order.request';

const LIST_METHOD_NAMES = [
  'list',
  'execute',
  'listOrders',
  'getOrders',
  'findOrders',
  'findAll',
  'page',
] as const;

const CACHE_INVALIDATION_METHODS = [
  'invalidate',
  'evict',
  'delete',
  'remove',
  'invalidateOrder',
  'evictOrder',
  'invalidateCache',
  'invalidateOrderCache',
] as const;

interface NormalizedOrderList {
  orders: Order[];
  nextToken?: string;
}

@Controller('orders')
@UseFilters(OrderExceptionFilter)
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(
    private readonly createOrderService: CreateOrderService,
    private readonly orderQueryService: OrderQueryService,
    private readonly orderUpdateService: OrderUpdateService,
    private readonly orderDeletionService: OrderDeletionService,
    private readonly orderListService: OrderListService,
    private readonly orderReadCache: OrderReadCache,
    private readonly orderHttpMapper: OrderHttpMapper,
  ) {}

  @Get()
  async listOrders(
    @Query('limit') limitParam?: string,
    @Query('nextToken') nextTokenParam?: string,
  ): Promise<OrderListResponse> {
    const limit = this.parseLimit(limitParam);
    const nextToken = this.normalizeRequestToken(nextTokenParam);
    const result = await this.invokeListService(limit, nextToken);

    return this.orderHttpMapper.toListResponse(
      result.orders,
      result.nextToken,
    );
  }

  @Post()
  async createOrder(
    @Body() request: CreateOrderRequest,
  ): Promise<OrderResponse> {
    const order = await this.createOrderService.execute({
      customerId: request.customerId,
      items: request.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      idempotencyKey: request.idempotencyKey,
    });

    await this.invalidateOrderCache(order.orderId);

    return this.orderHttpMapper.toResponse(order);
  }

  @Get(':orderId')
  async getOrder(
    @Param('orderId') orderId: string,
  ): Promise<OrderResponse> {
    const order = await this.orderQueryService.get(orderId);

    return this.orderHttpMapper.toResponse(order);
  }

  @Put(':orderId')
  async updateOrder(
    @Param('orderId') orderId: string,
    @Body() request: UpdateOrderRequest,
  ): Promise<OrderResponse> {
    const order = await this.orderUpdateService.execute(orderId, {
      orderId,
      status: request.status,
      expectedVersion: request.expectedVersion,
    });

    await this.invalidateOrderCache(orderId);

    return this.orderHttpMapper.toResponse(order);
  }

  @Delete(':orderId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteOrder(@Param('orderId') orderId: string): Promise<void> {
    await this.orderDeletionService.execute(orderId);
    await this.invalidateOrderCache(orderId);
  }

  private async invokeListService(
    limit: number | undefined,
    nextToken: string | undefined,
  ): Promise<NormalizedOrderList> {
    const service = this.orderListService as unknown as Record<
      string,
      unknown
    >;

    for (const methodName of LIST_METHOD_NAMES) {
      const candidate = service[methodName];

      if (typeof candidate === 'function') {
        const method = candidate as (...args: unknown[]) => unknown;
        const args = this.buildListArguments(method, limit, nextToken);
        const result = await method.apply(this.orderListService, args);

        return this.normalizeListResult(result);
      }
    }

    throw new Error(
      'OrderListService no expone una operación de listado compatible.',
    );
  }

  private buildListArguments(
    method: (...args: unknown[]) => unknown,
    limit: number | undefined,
    nextToken: string | undefined,
  ): unknown[] {
    const parameterNames = this.functionParameterNames(method).map((name) =>
      name.toLowerCase(),
    );

    if (parameterNames.length === 0) {
      if (method.length >= 2) {
        return [limit, nextToken];
      }

      return method.length === 1 ? [{ limit, nextToken }] : [];
    }

    if (parameterNames.length === 1) {
      const parameter = parameterNames[0];

      if (parameter.includes('limit') || parameter.includes('page')) {
        return [limit];
      }

      if (parameter.includes('token') || parameter.includes('cursor')) {
        return [nextToken];
      }

      return [{ limit, nextToken, pageSize: limit, cursor: nextToken }];
    }

    const first = parameterNames[0];
    const second = parameterNames[1];
    const firstIsToken =
      first.includes('token') || first.includes('cursor');
    const secondIsLimit =
      second.includes('limit') || second.includes('page');

    return firstIsToken && secondIsLimit
      ? [nextToken, limit]
      : [limit, nextToken];
  }

  private normalizeListResult(result: unknown): NormalizedOrderList {
    if (Array.isArray(result)) {
      return { orders: result as Order[] };
    }

    if (!this.isRecord(result)) {
      return { orders: [] };
    }

    const container = this.isRecord(result.data) ? result.data : result;
    const rawOrders =
      container.orders ??
      container.items ??
      container.results ??
      container.data;
    const orders = Array.isArray(rawOrders) ? (rawOrders as Order[]) : [];
    const nextToken = this.normalizeNextToken(
      container.nextToken ??
        container.nextCursor ??
        container.cursor ??
        container.lastEvaluatedKey,
    );

    return nextToken ? { orders, nextToken } : { orders };
  }

  private normalizeNextToken(value: unknown): string | undefined {
    if (typeof value === 'string') {
      return value.length > 0 ? value : undefined;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }

    if (this.isRecord(value)) {
      if (
        typeof value.nextToken === 'string' &&
        value.nextToken.length > 0
      ) {
        return value.nextToken;
      }

      try {
        const serialized = JSON.stringify(value);
        return serialized && serialized !== '{}' ? serialized : undefined;
      } catch {
        return undefined;
      }
    }

    return undefined;
  }

  private parseLimit(rawLimit: string | undefined): number | undefined {
    if (rawLimit === undefined || rawLimit.trim().length === 0) {
      return undefined;
    }

    const limit = Number(rawLimit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw OrderValidationError.forField(
        'limit',
        'Debe ser un número entero entre 1 y 100.',
      );
    }

    return limit;
  }

  private normalizeRequestToken(
    rawToken: string | undefined,
  ): string | undefined {
    if (rawToken === undefined) {
      return undefined;
    }

    const token = rawToken.trim();
    return token.length > 0 ? token : undefined;
  }

  private async invalidateOrderCache(orderId: string): Promise<void> {
    const cache = this.orderReadCache as unknown as Record<string, unknown>;

    for (const methodName of CACHE_INVALIDATION_METHODS) {
      const candidate = cache[methodName];

      if (typeof candidate === 'function') {
        try {
          await (candidate as (id: string) => unknown).call(
            this.orderReadCache,
            orderId,
          );
        } catch (error) {
          const reason =
            error instanceof Error ? error.message : String(error);
          this.logger.warn(
            'No se pudo invalidar la caché de la orden ' +
              orderId +
              ': ' +
              reason,
          );
        }

        return;
      }
    }
  }

  private functionParameterNames(
    method: (...args: unknown[]) => unknown,
  ): string[] {
    const source = Function.prototype.toString.call(method);
    const match = /^[^(]*\(([^)]*)\)/.exec(source);

    if (!match) {
      return [];
    }

    return match[1]
      .split(',')
      .map((part) => {
        const cleaned = part
          .trim()
          .replace(/^\.\.\./, '')
          .split('=')[0]
          .trim();
        const identifier = /^([A-Za-z_$][\w$]*)/.exec(cleaned);

        return identifier ? identifier[1] : '';
      })
      .filter((name) => name.length > 0);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}