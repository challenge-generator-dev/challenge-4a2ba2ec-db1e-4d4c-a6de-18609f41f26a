import type { Order } from '../model/order';

export interface OrderReaderGateway {
  getOrder(orderId: string): Promise<Order>;
}

export type OrderLoaderGateway = OrderReaderGateway;
export type OrderByIdReaderGateway = OrderReaderGateway;
export type GetOrderOperation = OrderReaderGateway['getOrder'];

export const ORDER_READER_GATEWAY = Symbol.for('orders.order-reader-gateway');

export function isOrderReaderGateway(
  value: unknown,
): value is OrderReaderGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderReaderGateway>;
  return typeof candidate.getOrder === 'function';
}

export async function executeOrderRead(
  gateway: OrderReaderGateway,
  orderId: string,
): Promise<Order> {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  return gateway.getOrder(normalizedOrderId);
}