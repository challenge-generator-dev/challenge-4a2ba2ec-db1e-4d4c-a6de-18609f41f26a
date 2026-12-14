import { Order } from '../../domain/orders/order.model';

export const ORDER_CREATION_PORT = Symbol('ORDER_CREATION_PORT');

export interface OrderCreationPort {
  create(order: Order): Promise<void>;
}