// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import type { DeleteCommandInput } from '@aws-sdk/lib-dynamodb';
import { Logger } from '@nestjs/common';
import type { OrderDeletionPort } from '../../application/ports/order-deletion.port';
import { OrderDeletionConflictError } from '../../domain/orders/errors/order-deletion-conflict.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import type { Order } from '../../domain/orders/order.model';
import type { DynamoDBDocumentClient } from './dynamodb-document-client.provider';

/**
 * Ejecuta el borrado condicional en DynamoDB. La condición cierra la carrera
 * entre la lectura del caso de uso y el Delete: solo elimina si la orden sigue
 * existiendo y continúa en un estado que admite eliminación.
 */
export class DynamoOrderDeletionAdapter implements OrderDeletionPort {
  private static readonly DEFAULT_TABLE_NAME = 'orders';
  private static readonly PENDING_STATUS = 'PENDING';
  private static readonly CANCELLED_STATUS = 'CANCELLED';

  private readonly tableName: string;
  private readonly logger = new Logger(DynamoOrderDeletionAdapter.name);

  constructor(private readonly documentClient: DynamoDBDocumentClient) {
    this.tableName = DynamoOrderDeletionAdapter.resolveTableName();
  }

  public async delete(
    orderOrId: string | Order,
    expectedVersion?: number,
  ): Promise<void> {
    const orderId = typeof orderOrId === 'string' ? orderOrId.trim() : orderOrId.orderId.trim();
    if (!orderId) {
      throw new OrderPersistenceError(
        'deleteOrder',
        'No es posible eliminar una orden sin un identificador válido.',
      );
    }

    const hasExpectedVersion = expectedVersion !== undefined;
    if (
      hasExpectedVersion &&
      (!Number.isInteger(expectedVersion) || (expectedVersion as number) < 1)
    ) {
      throw new OrderPersistenceError(
        'deleteOrder',
        'La versión esperada para eliminar la orden no es válida.',
      );
    }

    const input: DeleteCommandInput = {
      TableName: this.tableName,
      Key: { orderId },
      ConditionExpression: this.buildConditionExpression(hasExpectedVersion),
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':pending': DynamoOrderDeletionAdapter.PENDING_STATUS,
        ':cancelled': DynamoOrderDeletionAdapter.CANCELLED_STATUS,
      },
    };

    if (hasExpectedVersion) {
      input.ExpressionAttributeNames = {
        ...input.ExpressionAttributeNames,
        '#version': 'version',
      };
      input.ExpressionAttributeValues = {
        ...input.ExpressionAttributeValues,
        ':expectedVersion': expectedVersion,
      };
    }

    try {
      await this.documentClient.send(new DeleteCommand(input));
    } catch (error) {
      if (this.isConditionalCheckFailed(error)) {
        this.logger.warn(
          `La eliminación condicional de la orden ${orderId} no se aplicó: ` +
            'la orden ya no existe o su estado cambió antes del borrado.',
        );
        throw new OrderDeletionConflictError(orderId);
      }

      this.logger.error(
        `Error de DynamoDB al eliminar la orden ${orderId}: ${this.describeError(error)}`,
      );

      if (error instanceof OrderPersistenceError) {
        throw error;
      }

      throw OrderPersistenceError.from(error, 'deleteOrder');
    }
  }

  private buildConditionExpression(hasExpectedVersion: boolean): string {
    const baseCondition =
      'attribute_exists(orderId) AND #status IN (:pending, :cancelled)';
    return hasExpectedVersion
      ? `${baseCondition} AND #version = :expectedVersion`
      : baseCondition;
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private describeError(error: unknown): string {
    if (error instanceof Error) {
      return `${error.name}: ${error.message}`;
    }
    try {
      const serialized = JSON.stringify(error);
      return serialized === undefined ? String(error) : serialized;
    } catch {
      return String(error);
    }
  }

  private static resolveTableName(): string {
    const candidates = [
      process.env.ORDERS_TABLE_NAME,
      process.env.DYNAMODB_TABLE_NAME,
    ];
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }
    return DynamoOrderDeletionAdapter.DEFAULT_TABLE_NAME;
  }
}

export default DynamoOrderDeletionAdapter;