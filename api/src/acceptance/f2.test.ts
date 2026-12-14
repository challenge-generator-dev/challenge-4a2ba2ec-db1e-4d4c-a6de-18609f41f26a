import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { OrderQueryService } from '../application/orders/order-query.service';
import { OrderUpdateService } from '../application/orders/order-update.service';
import type { OrderReadPort } from '../application/ports/order-read.port';
import type { OrderUpdatePort } from '../application/ports/order-update.port';
import type { Order } from '../domain/orders/order.model';
import type { UpdateOrderInput } from '../domain/orders/update-order-input.model';
import { OrderNotFoundError } from '../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../domain/orders/errors/order-validation.error';
import { OrderVersionConflictError } from '../domain/orders/errors/order-version-conflict.error';
import { InvalidOrderTransitionError } from '../domain/orders/errors/invalid-order-transition.error';
import { DynamoOrderReadUpdateAdapter } from '../infrastructure/dynamodb/dynamo-order-read-update.adapter';
import type { DynamoDBDocumentClient } from '../infrastructure/dynamodb/dynamodb-document-client.provider';

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-1',
    customerId: 'customer-1',
    items: [{ productName: 'Teclado', quantity: 2, unitPrice: 50 }],
    total: 100,
    status: 'PENDING',
    version: 3,
    idempotencyKey: 'idem-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('OrderQueryService', () => {
  let readPort: { get: jest.Mock };
  let service: OrderQueryService;

  beforeEach(() => {
    readPort = { get: jest.fn() };
    service = new OrderQueryService(readPort as unknown as OrderReadPort);
  });

  it('Devuelve una orden existente', async () => {
    const order = buildOrder({ status: 'CONFIRMED', version: 7 });
    readPort.get.mockResolvedValue(order);

    const result = await service.get('order-1');

    expect(readPort.get).toHaveBeenCalledWith('order-1');
    expect(result).toBe(order);
    expect(result.status).toBe('CONFIRMED');
    expect(result.version).toBe(7);
  });

  it('Rechaza un identificador vacío', async () => {
    await expect(service.get('   ')).rejects.toBeInstanceOf(OrderValidationError);
    expect(readPort.get).not.toHaveBeenCalled();
  });

  it('Informa una orden inexistente', async () => {
    readPort.get.mockResolvedValue(null);

    await expect(service.get('order-ausente')).rejects.toBeInstanceOf(OrderNotFoundError);
    expect(readPort.get).toHaveBeenCalledWith('order-ausente');
  });
});

describe('OrderUpdateService', () => {
  let readPort: { get: jest.Mock };
  let updatePort: { update: jest.Mock };
  let service: OrderUpdateService;

  beforeEach(() => {
    readPort = { get: jest.fn() };
    updatePort = { update: jest.fn().mockResolvedValue(undefined) };
    service = new OrderUpdateService(
      readPort as unknown as OrderReadPort,
      updatePort as unknown as OrderUpdatePort,
    );
  });

  it('Actualiza una orden con transición y versión válidas', async () => {
    readPort.get.mockResolvedValue(buildOrder({ status: 'PENDING', version: 3 }));
    const input: UpdateOrderInput = { status: 'CONFIRMED', expectedVersion: 3 };

    const result = await service.execute('order-1', input);

    expect(updatePort.update).toHaveBeenCalledTimes(1);
    const [updatedOrder, expectedVersion] = updatePort.update.mock.calls[0];
    expect(updatedOrder).toMatchObject({
      orderId: 'order-1',
      status: 'CONFIRMED',
      version: 4,
    });
    expect(expectedVersion).toBe(3);
    expect(result).toMatchObject({ status: 'CONFIRMED', version: 4 });
  });

  it('Rechaza una transición inválida', async () => {
    readPort.get.mockResolvedValue(buildOrder({ status: 'SHIPPED', version: 3 }));
    const input: UpdateOrderInput = { status: 'PENDING', expectedVersion: 3 };

    await expect(service.execute('order-1', input)).rejects.toBeInstanceOf(
      InvalidOrderTransitionError,
    );
    expect(updatePort.update).not.toHaveBeenCalled();
  });

  it('Rechaza una versión obsoleta', async () => {
    readPort.get.mockResolvedValue(buildOrder({ status: 'PENDING', version: 3 }));
    const input: UpdateOrderInput = { status: 'CONFIRMED', expectedVersion: 2 };

    await expect(service.execute('order-1', input)).rejects.toBeInstanceOf(
      OrderVersionConflictError,
    );
    expect(updatePort.update).not.toHaveBeenCalled();
  });

  it('No actualiza una orden inexistente', async () => {
    readPort.get.mockResolvedValue(null);
    const input: UpdateOrderInput = { status: 'CONFIRMED', expectedVersion: 1 };

    await expect(service.execute('order-ausente', input)).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );
    expect(updatePort.update).not.toHaveBeenCalled();
  });
});

describe('DynamoOrderReadUpdateAdapter', () => {
  const storedItem = {
    orderId: 'order-1',
    customerId: 'customer-1',
    items: [{ productName: 'Teclado', quantity: 2, unitPrice: 50 }],
    total: 100,
    status: 'PENDING',
    version: 4,
    idempotencyKey: 'idem-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  let client: { send: jest.Mock };
  let adapter: DynamoOrderReadUpdateAdapter;

  beforeEach(() => {
    client = { send: jest.fn() };
    adapter = new DynamoOrderReadUpdateAdapter(
      client as unknown as DynamoDBDocumentClient,
    );
  });

  it('Obtiene y mapea una orden', async () => {
    client.send.mockResolvedValue({ Item: storedItem });

    const result = await adapter.get('order-1');
    const command = client.send.mock.calls[0][0] as GetCommand;

    expect(command.input.Key).toEqual({ orderId: 'order-1' });
    expect(result).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      items: [{ productName: 'Teclado', quantity: 2, unitPrice: 50 }],
      total: 100,
      status: 'PENDING',
      version: 4,
    });
  });

  it('Devuelve null cuando no hay ítem', async () => {
    client.send.mockResolvedValue({});

    await expect(adapter.get('order-ausente')).resolves.toBeNull();
  });

  it('Actualiza con condición de versión', async () => {
    client.send.mockResolvedValue({});
    const order = buildOrder({ version: 4 });

    await adapter.update(order, 3);

    expect(client.send).toHaveBeenCalledTimes(1);
    const command = client.send.mock.calls[0][0] as PutCommand;
    expect(command.input.Item).toMatchObject({ orderId: 'order-1', version: 4 });
    expect(command.input.ConditionExpression).toContain('orderId = :orderId');
    expect(command.input.ConditionExpression).toContain('version = :expectedVersion');
    expect(command.input.ExpressionAttributeValues).toMatchObject({
      ':orderId': 'order-1',
      ':expectedVersion': 3,
    });
  });

  it('Traduce una condición fallida a conflicto de versión', async () => {
    const conditionalError = new Error('La condición de versión no se cumplió.');
    conditionalError.name = 'ConditionalCheckFailedException';
    client.send.mockRejectedValue(conditionalError);

    await expect(adapter.update(buildOrder({ version: 4 }), 3)).rejects.toBeInstanceOf(
      OrderVersionConflictError,
    );
  });

  it('Traduce un fallo del cliente a error de persistencia', async () => {
    client.send.mockRejectedValue(new Error('DynamoDB no disponible'));

    await expect(adapter.get('order-1')).rejects.toBeInstanceOf(OrderPersistenceError);
    await expect(adapter.update(buildOrder({ version: 4 }), 3)).rejects.toBeInstanceOf(
      OrderPersistenceError,
    );
  });
});