import type { UpdateOrderInput } from '../model/update-order-input';
import type { Order } from '../model/order';

export interface OrderUpdaterGateway {
  updateOrder(input: UpdateOrderInput): Promise<Order>;
}

export type OrderEditorGateway = OrderUpdaterGateway;
export type OptimisticOrderUpdaterGateway = OrderUpdaterGateway;
export type UpdateOrderOperation = OrderUpdaterGateway['updateOrder'];

export const ORDER_UPDATER_GATEWAY = Symbol.for(
  'orders.order-updater-gateway',
);

export function isOrderUpdaterGateway(
  value: unknown,
): value is OrderUpdaterGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderUpdaterGateway>;
  return typeof candidate.updateOrder === 'function';
}

export async function executeOrderUpdate(
  gateway: OrderUpdaterGateway,
  input: UpdateOrderInput,
): Promise<Order> {
  if (input.orderId.trim().length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 0) {
    throw new RangeError('La versión esperada de la orden no es válida.');
  }

  return gateway.updateOrder({
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    expectedVersion: input.expectedVersion,
  });
}