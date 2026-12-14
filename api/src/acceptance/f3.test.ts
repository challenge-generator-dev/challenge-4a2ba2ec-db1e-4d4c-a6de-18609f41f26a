import { OrderDeletionService } from '../application/orders/order-deletion.service';
import type { OrderDeletionPort } from '../application/ports/order-deletion.port';
import type { OrderReadPort } from '../application/ports/order-read.port';
import type { Order, OrderStatus } from '../domain/orders/order.model';
import { OrderNotDeletableError } from '../domain/orders/errors/order-not-deletable.error';
import { OrderNotFoundError } from '../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../domain/orders/errors/order-validation.error';

function buildOrder(status: OrderStatus): Order {
  return {
    orderId: 'order-1',
    customerId: 'customer-1',
    items: [{ productName: 'Mouse', quantity: 1, unitPrice: 25 }],
    total: 25,
    status,
    version: 2,
    idempotencyKey: 'idem-delete-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('OrderDeletionService', () => {
  let readPort: { get: jest.Mock };
  let deletionPort: { delete: jest.Mock };
  let service: OrderDeletionService;

  beforeEach(() => {
    readPort = { get: jest.fn() };
    deletionPort = { delete: jest.fn().mockResolvedValue(undefined) };
    service = new OrderDeletionService(
      readPort as unknown as OrderReadPort,
      deletionPort as unknown as OrderDeletionPort,
    );
  });

  it('Elimina una orden cancelada', async () => {
    readPort.get.mockResolvedValue(buildOrder('CANCELLED'));

    await expect(service.execute('order-1')).resolves.toBeUndefined();

    expect(readPort.get).toHaveBeenCalledWith('order-1');
    expect(deletionPort.delete).toHaveBeenCalledTimes(1);
    expect(deletionPort.delete).toHaveBeenCalledWith('order-1');
  });

  it('Rechaza un identificador vacío', async () => {
    await expect(service.execute('   ')).rejects.toBeInstanceOf(OrderValidationError);

    expect(readPort.get).not.toHaveBeenCalled();
    expect(deletionPort.delete).not.toHaveBeenCalled();
  });

  it('Informa una orden inexistente', async () => {
    readPort.get.mockResolvedValue(null);

    await expect(service.execute('order-ausente')).rejects.toBeInstanceOf(
      OrderNotFoundError,
    );

    expect(deletionPort.delete).not.toHaveBeenCalled();
  });

  it('Impide eliminar una orden enviada', async () => {
    readPort.get.mockResolvedValue(buildOrder('SHIPPED'));

    await expect(service.execute('order-1')).rejects.toBeInstanceOf(
      OrderNotDeletableError,
    );

    expect(deletionPort.delete).not.toHaveBeenCalled();
  });

  it('No informa éxito si falla la eliminación', async () => {
    readPort.get.mockResolvedValue(buildOrder('PENDING'));
    const persistenceError = new OrderPersistenceError(
      'No fue posible eliminar la orden.',
      new Error('timeout'),
    );
    deletionPort.delete.mockRejectedValue(persistenceError);

    await expect(service.execute('order-1')).rejects.toBe(persistenceError);
    expect(deletionPort.delete).toHaveBeenCalledTimes(1);
  });
});