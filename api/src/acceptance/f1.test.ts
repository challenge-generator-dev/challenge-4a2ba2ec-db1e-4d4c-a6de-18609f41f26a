import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { Clock } from '../application/ports/clock.port';
import { IdGenerator } from '../application/ports/id-generator.port';
import { OrderCreationPort } from '../application/ports/order-creation.port';
import { CreateOrderService } from '../application/orders/create-order.service';
import { CreateOrderInput } from '../domain/orders/create-order-input.model';
import { Order } from '../domain/orders/order.model';
import { OrderAlreadyExistsError } from '../domain/orders/errors/order-already-exists.error';
import { OrderPersistenceError } from '../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../domain/orders/errors/order-validation.error';
import { DynamoOrderCreationAdapter } from '../infrastructure/dynamodb/dynamo-order-creation.adapter';
import { createDynamoDBDocumentClient } from '../infrastructure/dynamodb/dynamodb-document-client.provider';

type DocumentClientLike = ReturnType<typeof createDynamoDBDocumentClient>;

const FIXED_NOW = '2024-01-01T00:00:00.000Z';

function buildInput(overrides: Partial<CreateOrderInput> = {}): CreateOrderInput {
  return {
    customerId: 'customer-1',
    items: [
      { productName: 'Keyboard', quantity: 2, unitPrice: 50 },
      { productName: 'Mouse', quantity: 1, unitPrice: 25.5 },
    ],
    idempotencyKey: 'idem-1',
    ...overrides,
  };
}

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    orderId: 'order-123',
    customerId: 'customer-1',
    items: [
      { productName: 'Keyboard', quantity: 2, unitPrice: 50 },
      { productName: 'Mouse', quantity: 1, unitPrice: 25.5 },
    ],
    total: 125.5,
    status: 'PENDING',
    version: 1,
    idempotencyKey: 'idem-1',
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
    ...overrides,
  };
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba que la operación fallara.');
}

describe('CreateOrderService', () => {
  let creationPort: { create: jest.Mock };
  let idGenerator: { generate: jest.Mock };
  let clock: { now: jest.Mock };
  let service: CreateOrderService;

  beforeEach(() => {
    creationPort = { create: jest.fn().mockResolvedValue(undefined) };
    idGenerator = { generate: jest.fn().mockReturnValue('order-123') };
    clock = { now: jest.fn().mockReturnValue(new Date(FIXED_NOW)) };
    service = new CreateOrderService(
      creationPort as unknown as OrderCreationPort,
      idGenerator as unknown as IdGenerator,
      clock as unknown as Clock,
    );
  });

  it('Crea una orden válida con total calculado', async () => {
    const order = await service.execute(buildInput());

    expect(order.orderId).toBe('order-123');
    expect(order.status).toBe('PENDING');
    expect(order.version).toBe(1);
    expect(order.total).toBe(125.5);
    expect(order.createdAt).toBe(FIXED_NOW);
    expect(order.updatedAt).toBe(FIXED_NOW);
    expect(creationPort.create).toHaveBeenCalledTimes(1);
    expect(creationPort.create).toHaveBeenCalledWith(order);
  });

  it('Rechaza una orden sin ítems', async () => {
    const error = await captureError(service.execute(buildInput({ items: [] })));

    expect(error).toBeInstanceOf(OrderValidationError);
    expect(creationPort.create).not.toHaveBeenCalled();
  });

  it('Rechaza cantidades inválidas', async () => {
    const input = buildInput({ items: [{ productName: 'Keyboard', quantity: 0, unitPrice: 50 }] });

    const error = await captureError(service.execute(input));

    expect(error).toBeInstanceOf(OrderValidationError);
    expect((error as OrderValidationError).details.join(' ')).toContain('items[0]');
    expect(creationPort.create).not.toHaveBeenCalled();
  });

  it('No confirma una orden si falla la persistencia', async () => {
    const persistenceError = new OrderPersistenceError('No fue posible persistir la orden.');
    creationPort.create.mockRejectedValueOnce(persistenceError);

    const error = await captureError(service.execute(buildInput()));

    expect(error).toBe(persistenceError);
  });
});

describe('DynamoOrderCreationAdapter', () => {
  const originalTableName = process.env.ORDERS_TABLE_NAME;

  beforeEach(() => {
    process.env.ORDERS_TABLE_NAME = 'orders-test';
  });

  afterAll(() => {
    if (originalTableName === undefined) {
      delete process.env.ORDERS_TABLE_NAME;
    } else {
      process.env.ORDERS_TABLE_NAME = originalTableName;
    }
  });

  function createAdapter(send: jest.Mock): DynamoOrderCreationAdapter {
    return new DynamoOrderCreationAdapter({ send } as unknown as DocumentClientLike);
  }

  it('Persiste la orden con escritura condicional', async () => {
    const send = jest.fn().mockResolvedValue({});
    const adapter = createAdapter(send);

    await adapter.create(buildOrder());

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(PutCommand);
    expect(command.input.TableName).toBe('orders-test');
    expect(command.input.ConditionExpression).toBe('attribute_not_exists(orderId)');
    expect(command.input.Item).toMatchObject({
      orderId: 'order-123',
      customerId: 'customer-1',
      total: 125.5,
      status: 'PENDING',
      version: 1,
      idempotencyKey: 'idem-1',
      createdAt: FIXED_NOW,
      updatedAt: FIXED_NOW,
    });
    expect(command.input.Item.items).toEqual([
      { productName: 'Keyboard', quantity: 2, unitPrice: 50 },
      { productName: 'Mouse', quantity: 1, unitPrice: 25.5 },
    ]);
  });

  it('Traduce un duplicado sin sobrescribir', async () => {
    const conditionalError = new Error('The conditional request failed');
    conditionalError.name = 'ConditionalCheckFailedException';
    const send = jest.fn().mockRejectedValue(conditionalError);
    const adapter = createAdapter(send);

    const error = await captureError(adapter.create(buildOrder()));

    expect(error).toBeInstanceOf(OrderAlreadyExistsError);
    expect((error as OrderAlreadyExistsError).orderId).toBe('order-123');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Traduce una indisponibilidad de DynamoDB', async () => {
    const connectionError = new Error('connect ECONNREFUSED');
    const send = jest.fn().mockRejectedValue(connectionError);
    const adapter = createAdapter(send);

    const error = await captureError(adapter.create(buildOrder()));

    expect(error).toBeInstanceOf(OrderPersistenceError);
    expect((error as OrderPersistenceError).cause).toBe(connectionError);
  });
});