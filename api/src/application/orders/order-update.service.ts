// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { OrderReadPort } from '../ports/order-read.port';
import { OrderUpdatePort } from '../ports/order-update.port';
import { Order, OrderStatus } from '../../domain/orders/order.model';
import { UpdateOrderInput } from '../../domain/orders/update-order-input.model';
import { InvalidOrderTransitionError } from '../../domain/orders/errors/invalid-order-transition.error';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';
import { OrderVersionConflictError } from '../../domain/orders/errors/order-version-conflict.error';

@Injectable()
export class OrderUpdateService {
  private static readonly ALLOWED_TRANSITIONS: Readonly<Record<string, readonly string[]>> = {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  };

  constructor(
    private readonly orderReadPort: OrderReadPort,
    private readonly orderUpdatePort: OrderUpdatePort,
  ) {}

  async execute(orderId: string, input: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private canTransition(from: string, to: string): boolean {
    throw new Error('TODO(reto): canTransition');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }

  private async persistUpdate(order: Order): Promise<void> {
    throw new Error('TODO(reto): persistUpdate');
  }
}