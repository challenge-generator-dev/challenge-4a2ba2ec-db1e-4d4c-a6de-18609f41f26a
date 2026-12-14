// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { OrderReadPort } from '../ports/order-read.port';
import { Order } from '../../domain/orders/order.model';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';

@Injectable()
export class OrderQueryService {
  constructor(private readonly orderReadPort: OrderReadPort) {}

  async get(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): get');
  }

  private async findOrder(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findOrder');
  }
}