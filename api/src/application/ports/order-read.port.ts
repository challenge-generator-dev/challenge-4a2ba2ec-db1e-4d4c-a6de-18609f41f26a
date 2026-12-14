import { Order } from '../../domain/orders/order.model';

export const ORDER_READ_PORT = Symbol('ORDER_READ_PORT');

export interface OrderReadPort {
  get(orderId: string): Promise<Order | null>;
}