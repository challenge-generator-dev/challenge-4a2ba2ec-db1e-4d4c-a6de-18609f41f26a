// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { Clock } from '../ports/clock.port';
import { IdGenerator } from '../ports/id-generator.port';
import { OrderCreationPort } from '../ports/order-creation.port';
import { CreateOrderInput } from '../../domain/orders/create-order-input.model';
import { Order, OrderItem, OrderStatus } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';

@Injectable()
export class CreateOrderService {
  private static readonly INITIAL_STATUS: OrderStatus = 'PENDING';
  private static readonly INITIAL_VERSION = 1;

  constructor(
    private readonly orderCreationPort: OrderCreationPort,
    private readonly idGenerator: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private normalizeItems(rawItems: readonly OrderItem[] | undefined): OrderItem[] {
    throw new Error('TODO(reto): normalizeItems');
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private nextOrderId(): string {
    throw new Error('TODO(reto): nextOrderId');
  }

  private currentTimestamp(): string {
    throw new Error('TODO(reto): currentTimestamp');
  }
}