// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { OrderCreationPort } from '../../application/ports/order-creation.port';
import { Order } from '../../domain/orders/order.model';
import { OrderAlreadyExistsError } from '../../domain/orders/errors/order-already-exists.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { DynamoDBDocumentClient } from './dynamodb-document-client.provider';

@Injectable()
export class DynamoOrderCreationAdapter implements OrderCreationPort {
  private static readonly DEFAULT_TABLE_NAME = 'orders';

  private readonly tableName: string;

  constructor(private readonly documentClient: DynamoDBDocumentClient) {
    this.tableName = DynamoOrderCreationAdapter.resolveTableName();
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  private toItem(order: Order): Record<string, any> {
    throw new Error('TODO(reto): toItem');
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private static resolveTableName(): string {
    return (
      process.env.ORDERS_TABLE_NAME?.trim() ||
      process.env.DYNAMODB_TABLE_NAME?.trim() ||
      process.env.DYNAMODB_ORDERS_TABLE?.trim() ||
      DynamoOrderCreationAdapter.DEFAULT_TABLE_NAME
    );
  }
}