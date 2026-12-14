import { Injectable } from '@nestjs/common';
import type { Order, OrderItem } from '../../domain/orders/order.model';
import type {
  OrderListResponse,
  OrderItemResponse,
  OrderResponse,
} from './order.response';

@Injectable()
export class OrderHttpMapper {
  toResponse(order: Order): OrderResponse {
    return {
      orderId: order.orderId,
      customerId: order.customerId,
      items: order.items.map((item) => this.toItemResponse(item)),
      total: order.total,
      status: order.status,
      version: order.version,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    } as OrderResponse;
  }

  toOrderResponse(order: Order): OrderResponse {
    return this.toResponse(order);
  }

  toItemResponse(item: OrderItem): OrderItemResponse {
    return {
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    } as OrderItemResponse;
  }

  toListResponse(
    orders: readonly Order[],
    nextToken?: string,
  ): OrderListResponse {
    const response = {
      orders: orders.map((order) => this.toResponse(order)),
      ...(nextToken ? { nextToken } : {}),
    };

    return response as OrderListResponse;
  }

  toOrderListResponse(
    orders: readonly Order[],
    nextToken?: string,
  ): OrderListResponse {
    return this.toListResponse(orders, nextToken);
  }
}