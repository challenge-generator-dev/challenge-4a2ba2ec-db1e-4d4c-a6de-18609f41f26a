// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable, Optional } from '@nestjs/common';
import { OrderListPort } from '../../application/ports/order-list.port';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { Order, OrderItem } from '../../domain/orders/order.model';
import { DynamoDBDocumentClient } from './dynamodb-document-client.provider';
import { OrderItemMapper } from './order-item.mapper';

export interface OrderListQuery {
  readonly limit?: number;
  readonly nextToken?: string;
  readonly pageSize?: number;
  readonly pageToken?: string;
  readonly exclusiveStartKey?: Record<string, unknown>;
}

export interface OrderListPage {
  readonly orders: Order[];
  readonly items: Order[];
  readonly nextToken?: string;
  readonly limit: number;
}

export type OrderListPortBinding = OrderListPort;

interface NormalizedListArguments {
  readonly limit: number;
  readonly nextToken?: string;
  readonly exclusiveStartKey?: Record<string, unknown>;
}

/**
 * Adaptador de lectura paginada. Mantiene el acceso a DynamoDB fuera del
 * núcleo y entrega exclusivamente objetos del modelo de dominio.
 */
@Injectable()
export class DynamoOrderListReadAdapter {
  private static readonly DEFAULT_TABLE_NAME = 'orders';
  private static readonly DEFAULT_LIMIT = 20;
  private static readonly MAX_LIMIT = 100;

  private readonly tableName: string;

  constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() private readonly orderItemMapper?: OrderItemMapper,
  ) {
    this.tableName = DynamoOrderListReadAdapter.resolveTableName();
  }

  async list(options?: OrderListQuery): Promise<OrderListPage>;
  async list(limit?: number, nextToken?: string): Promise<OrderListPage>;
  async list(nextToken?: string, limit?: number): Promise<OrderListPage>;
  async list(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): list');
  }

  async listOrders(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): listOrders');
  }

  async findAll(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): findAll');
  }

  async getOrders(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): getOrders');
  }

  async execute(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    throw new Error('TODO(reto): execute');
  }

  private async listInternal(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): Promise<OrderListPage> {
    try {
      const argumentsNormalized = this.normalizeArguments(first, second);
      const request = this.buildScanRequest(argumentsNormalized);
      const response = await this.executeScan(request);
      const rawItems = this.extractItems(response);
      const orders = rawItems
        .map((rawItem, index) => this.toOrder(rawItem, index))
        .sort((left, right) => {
          const byCreationDate = right.createdAt.localeCompare(left.createdAt);
          return byCreationDate !== 0
            ? byCreationDate
            : left.orderId.localeCompare(right.orderId);
        });
      const lastEvaluatedKey = this.extractLastEvaluatedKey(response);
      const nextToken = lastEvaluatedKey
        ? this.encodeNextToken(lastEvaluatedKey)
        : undefined;

      return this.buildPage(orders, nextToken, argumentsNormalized.limit);
    } catch (error) {
      if (error instanceof OrderPersistenceError) {
        throw error;
      }
      throw OrderPersistenceError.from(error, 'listOrders');
    }
  }

  private buildPage(
    orders: Order[],
    nextToken: string | undefined,
    limit: number,
  ): OrderListPage {
    const page = { orders, nextToken } as OrderListPage;

    // Los alias facilitan su uso desde distintos casos de uso sin alterar el
    // contrato JSON público, que contiene únicamente orders y nextToken.
    Object.defineProperties(page, {
      items: { value: orders, enumerable: false },
      limit: { value: limit, enumerable: false },
    });

    return page;
  }

  private normalizeArguments(
    first?: number | string | OrderListQuery,
    second?: string | number,
  ): NormalizedListArguments {
    let rawLimit: unknown;
    let rawToken: unknown;
    let exclusiveStartKey: Record<string, unknown> | undefined;

    if (typeof first === 'object' && first !== null) {
      rawLimit = first.limit ?? first.pageSize;
      rawToken = first.nextToken ?? first.pageToken;
      exclusiveStartKey = this.asRecord(first.exclusiveStartKey) ?? undefined;

      if (
        exclusiveStartKey === undefined &&
        rawLimit === undefined &&
        rawToken === undefined &&
        'orderId' in first
      ) {
        exclusiveStartKey = first as Record<string, unknown>;
      }
    } else if (typeof first === 'number') {
      rawLimit = first;
      rawToken = second;
    } else if (typeof first === 'string') {
      rawToken = first;
      rawLimit = typeof second === 'number' ? second : undefined;
    } else if (typeof second === 'number') {
      rawLimit = second;
    } else if (typeof second === 'string') {
      rawToken = second;
    }

    const nextToken =
      typeof rawToken === 'string' && rawToken.trim().length > 0
        ? rawToken.trim()
        : undefined;

    return {
      limit: this.normalizeLimit(rawLimit),
      nextToken,
      exclusiveStartKey,
    };
  }

  private buildScanRequest(
    argumentsNormalized: NormalizedListArguments,
  ): Record<string, unknown> {
    const request: Record<string, unknown> = {
      TableName: this.tableName,
      Limit: argumentsNormalized.limit,
      ConsistentRead: false,
    };

    if (argumentsNormalized.exclusiveStartKey) {
      request.ExclusiveStartKey = argumentsNormalized.exclusiveStartKey;
    } else if (argumentsNormalized.nextToken) {
      request.ExclusiveStartKey = this.decodeNextToken(
        argumentsNormalized.nextToken,
      );
    }

    return request;
  }

  private async executeScan(
    request: Record<string, unknown>,
  ): Promise<unknown> {
    const root = this.asRecord(this.documentClient);

    if (!root) {
      throw new Error('The DynamoDB document client is not available.');
    }

    const containers = [
      root,
      this.asRecord(root.client),
      this.asRecord(root.documentClient),
      this.asRecord(root.dynamoDbDocumentClient),
    ].filter((container): container is Record<string, unknown> =>
      Boolean(container),
    );

    const scanMethodNames = [
      'scan',
      'scanItems',
      'scanTable',
      'query',
      'listOrders',
      'getOrders',
      'list',
    ] as const;

    for (const container of containers) {
      for (const methodName of scanMethodNames) {
        const candidate = container[methodName];
        if (typeof candidate === 'function') {
          return await (
            candidate as (input: Record<string, unknown>) => unknown
          ).call(container, request);
        }
      }
    }

    for (const container of containers) {
      const send = container.send;
      if (typeof send === 'function') {
        const command = this.createScanCommand(request);
        return await (send as (input: unknown) => unknown).call(
          container,
          command,
        );
      }
    }

    throw new Error(
      'The DynamoDB document client does not expose a scan operation.',
    );
  }

  private createScanCommand(request: Record<string, unknown>): unknown {
    try {
      const dynamoDbLibrary = require('@aws-sdk/lib-dynamodb') as {
        ScanCommand?: new (input: Record<string, unknown>) => unknown;
      };

      if (typeof dynamoDbLibrary.ScanCommand === 'function') {
        return new dynamoDbLibrary.ScanCommand(request);
      }
    } catch {
      // El proveedor principal ya debería exponer scan; este respaldo evita
      // acoplar el adaptador a una única forma de envolver el SDK.
    }

    return request;
  }

  private extractItems(response: unknown): unknown[] {
    if (Array.isArray(response)) {
      return response;
    }

    const record = this.asRecord(response);
    if (!record) {
      return [];
    }

    for (const key of ['Items', 'items', 'orders', 'records']) {
      const value = record[key];
      if (Array.isArray(value)) {
        return value;
      }
    }

    const nested = record.data ?? record.body;
    return nested !== undefined && nested !== response
      ? this.extractItems(nested)
      : [];
  }

  private extractLastEvaluatedKey(
    response: unknown,
  ): Record<string, unknown> | null {
    const record = this.asRecord(response);
    if (!record) {
      return null;
    }

    const direct =
      this.asRecord(record.LastEvaluatedKey) ??
      this.asRecord(record.lastEvaluatedKey);

    if (direct && Object.keys(direct).length > 0) {
      return direct;
    }

    const nested = record.data ?? record.body;
    return nested !== undefined && nested !== response
      ? this.extractLastEvaluatedKey(nested)
      : null;
  }

  private toOrder(rawValue: unknown, index: number): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private toOrderItem(rawValue: unknown): OrderItem {
    throw new Error('TODO(reto): toOrderItem');
  }

  private invokeOrderItemMapper(rawValue: unknown): unknown {
    if (!this.orderItemMapper) {
      return undefined;
    }

    const mapper = this.orderItemMapper as unknown;

    if (typeof mapper === 'function') {
      return (mapper as (value: unknown) => unknown)(rawValue);
    }

    const mapperRecord = this.asRecord(mapper);
    if (!mapperRecord) {
      return undefined;
    }

    const methodNames = [
      'toDomainItem',
      'toDomain',
      'toOrderItem',
      'fromPersistence',
      'toEntity',
      'map',
    ] as const;

    for (const methodName of methodNames) {
      const candidate = mapperRecord[methodName];
      if (typeof candidate === 'function') {
        try {
          return (candidate as (value: unknown) => unknown).call(
            mapper,
            rawValue,
          );
        } catch {
          return undefined;
        }
      }
    }

    return undefined;
  }

  private normalizeOrderId(value: unknown): string {
    const orderId = this.requiredString(value, 'orderId');
    return orderId.startsWith('ORDER#')
      ? orderId.slice('ORDER#'.length)
      : orderId;
  }

  private normalizeLimit(value: unknown): number {
    const parsed = this.toFiniteNumber(value);

    if (parsed === null || parsed < 1) {
      return DynamoOrderListReadAdapter.DEFAULT_LIMIT;
    }

    return Math.min(
      Math.trunc(parsed),
      DynamoOrderListReadAdapter.MAX_LIMIT,
    );
  }

  private encodeNextToken(lastEvaluatedKey: Record<string, unknown>): string {
    const payload = JSON.stringify({ version: 1, key: lastEvaluatedKey });
    return Buffer.from(payload, 'utf8').toString('base64url');
  }

  private decodeNextToken(nextToken: string): Record<string, unknown> {
    try {
      const trimmed = nextToken.trim();
      const serialized = trimmed.startsWith('{')
        ? trimmed
        : Buffer.from(trimmed, 'base64url').toString('utf8');
      const decoded: unknown = JSON.parse(serialized);
      const decodedRecord = this.asRecord(decoded);
      const key = this.asRecord(decodedRecord?.key) ?? decodedRecord;

      if (!key || Object.keys(key).length === 0 || 'version' in key) {
        throw new Error('The token does not contain a DynamoDB key.');
      }

      return key;
    } catch {
      throw OrderPersistenceError.from(
        new Error('The pagination token is not valid.'),
        'listOrders.decodeNextToken',
      );
    }
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }

  private requiredString(value: unknown, field: string): string {
    throw new Error('TODO(reto): requiredString');
  }

  private optionalString(value: unknown): string | undefined {
    if (typeof value === 'string') {
      const normalized = value.trim();
      return normalized.length > 0 ? normalized : undefined;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }

    return undefined;
  }

  private toPositiveInteger(value: unknown, field: string): number {
    const parsed = this.toFiniteNumber(value);

    if (parsed === null || !Number.isInteger(parsed) || parsed < 1) {
      throw new Error(`The field ${field} must be a positive integer.`);
    }

    return parsed;
  }

  private toFiniteNumber(value: unknown): number | null {
    throw new Error('TODO(reto): toFiniteNumber');
  }

  private asRecord(value: unknown): Record<string, unknown> | null {
    throw new Error('TODO(reto): asRecord');
  }

  private static resolveTableName(): string {
    throw new Error('TODO(reto): resolveTableName');
  }
}

export function asOrderListPort(
  adapter: DynamoOrderListReadAdapter,
): OrderListPort {
  return adapter as unknown as OrderListPort;
}

export {
  DynamoOrderListReadAdapter as DynamoOrderListAdapter,
  DynamoOrderListReadAdapter as DynamoOrderReadListAdapter,
  DynamoOrderListReadAdapter as DynamoOrderListPersistenceAdapter,
};

export default DynamoOrderListReadAdapter;