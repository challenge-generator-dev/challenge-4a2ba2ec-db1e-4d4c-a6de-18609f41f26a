// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { OrderReadPort } from '../../application/ports/order-read.port';
import type { OrderUpdatePort } from '../../application/ports/order-update.port';
import type { Order, OrderItem, OrderStatus } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderVersionConflictError } from '../../domain/orders/errors/order-version-conflict.error';
import type { DynamoDBDocumentClient } from './dynamodb-document-client.provider';
import type { OrderItemMapper } from './order-item.mapper';

type UnknownRecord = Record<string, unknown>;

export class DynamoOrderReadUpdateAdapter implements OrderReadPort, OrderUpdatePort {
  private static readonly DEFAULT_TABLE_NAME = 'orders';

  private readonly tableName: string;

  constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    private readonly orderItemMapper?: OrderItemMapper,
  ) {
    this.tableName = DynamoOrderReadUpdateAdapter.resolveTableName();
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async update(order: Order, expectedVersion: number): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  private toOrder(item: UnknownRecord): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private toItem(order: Order): UnknownRecord {
    throw new Error('TODO(reto): toItem');
  }

  private toDomainItem(rawItem: unknown): OrderItem {
    throw new Error('TODO(reto): toDomainItem');
  }

  private toPersistenceItem(item: OrderItem): UnknownRecord {
    throw new Error('TODO(reto): toPersistenceItem');
  }

  private invokeMapper(methodNames: readonly string[], value: unknown): unknown {
    throw new Error('TODO(reto): invokeMapper');
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private createVersionConflict(
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
  ): OrderVersionConflictError {
    throw new Error('TODO(reto): createVersionConflict');
  }

  private requiredString(value: unknown, field: string): string {
    throw new Error('TODO(reto): requiredString');
  }

  private requiredPositiveInteger(value: unknown, field: string): number {
    throw new Error('TODO(reto): requiredPositiveInteger');
  }

  private toFiniteNumber(value: unknown): number | null {
    throw new Error('TODO(reto): toFiniteNumber');
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }

  private asRecord(value: unknown): UnknownRecord | null {
    throw new Error('TODO(reto): asRecord');
  }

  private static resolveTableName(): string {
    throw new Error('TODO(reto): resolveTableName');
  }
}