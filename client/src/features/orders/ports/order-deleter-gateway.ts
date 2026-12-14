import type { Order } from '../model/order';

export interface OrderDeleterGateway {
  deleteOrder(orderId: string): Promise<void>;
}

export type OrderDeletionGateway = OrderDeleterGateway;
export type OrderRemoverGateway = OrderDeleterGateway;
export type DeleteOrderOperation = OrderDeleterGateway['deleteOrder'];

export interface OrderDeletionConfirmation {
  orderId: string;
  deleted: true;
}

export const ORDER_DELETER_GATEWAY = Symbol.for(
  'orders.order-deleter-gateway',
);

export const DELETE_ORDER_GATEWAY = ORDER_DELETER_GATEWAY;

export function isOrderDeleterGateway(
  value: unknown,
): value is OrderDeleterGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderDeleterGateway>;
  return typeof candidate.deleteOrder === 'function';
}

export async function executeOrderDeletion(
  gateway: OrderDeleterGateway,
  orderId: string,
): Promise<void> {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  await gateway.deleteOrder(normalizedOrderId);
}

export const executeOrderDelete = executeOrderDeletion;

export function deletionConfirmationFor(
  order: Order,
): OrderDeletionConfirmation {
  return {
    orderId: order.orderId,
    deleted: true,
  };
}