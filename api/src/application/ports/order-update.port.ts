import { Order } from '../../domain/orders/order.model';

export const ORDER_UPDATE_PORT = Symbol('ORDER_UPDATE_PORT');

export interface OrderUpdatePort {
  update(order: Order, expectedVersion: number): Promise<void>;
}