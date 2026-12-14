// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderDeletionPort } from '../ports/order-deletion.port';
import type { OrderReadPort } from '../ports/order-read.port';
import type { Order, OrderStatus } from '../../domain/orders/order.model';
import { OrderNotDeletableError } from '../../domain/orders/errors/order-not-deletable.error';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';

export class OrderDeletionService {
  private static readonly DELETABLE_STATUSES: readonly OrderStatus[] = [
    'PENDING',
    'CANCELLED',
  ];

  constructor(
    private readonly orderReadPort: OrderReadPort,
    private readonly orderDeletionPort: OrderDeletionPort,
  ) {}

  async execute(orderId: string): Promise<void> {
    throw new Error('TODO(reto): execute');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }

  private async deleteOrder(orderId: string): Promise<void> {
    throw new Error('TODO(reto): deleteOrder');
  }

  private translateError(error: unknown, operation: string): Error {
    throw new Error('TODO(reto): translateError');
  }

  private isDomainError(error: unknown): error is Error {
    throw new Error('TODO(reto): isDomainError');
  }

  private createNotFoundError(orderId: string): OrderNotFoundError {
    throw new Error('TODO(reto): createNotFoundError');
  }

  private createNotDeletableError(order: Order): OrderNotDeletableError {
    throw new Error('TODO(reto): createNotDeletableError');
  }
}