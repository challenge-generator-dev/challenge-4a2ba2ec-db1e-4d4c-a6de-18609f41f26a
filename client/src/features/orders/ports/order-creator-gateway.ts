import type { CreateOrderInput } from '../model/create-order-input';
import type { Order } from '../model/order';

export interface OrderCreatorGateway {
  createOrder(input: CreateOrderInput): Promise<Order>;
}

export type CreateOrderGateway = OrderCreatorGateway;
export type OrderCreationGateway = OrderCreatorGateway;
export type CreateOrderOperation = OrderCreatorGateway['createOrder'];

export const ORDER_CREATOR_GATEWAY = Symbol.for(
  'orders.order-creator-gateway',
);

export function isOrderCreatorGateway(
  value: unknown,
): value is OrderCreatorGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderCreatorGateway>;
  return typeof candidate.createOrder === 'function';
}

export async function executeOrderCreation(
  gateway: OrderCreatorGateway,
  input: CreateOrderInput,
): Promise<Order> {
  return gateway.createOrder({
    customerId: input.customerId,
    items: input.items.map((item) => ({ ...item })),
    idempotencyKey: input.idempotencyKey,
  });
}