import { Order } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderListPort } from '../ports/order-list.port';

/** Página de órdenes ya normalizada para la vista principal. */
export interface OrderListPage {
  readonly orders: Order[];
  readonly nextToken?: string;
}

/**
 * Caso de uso complementario de lectura paginada.
 *
 * Centraliza las reglas que no pertenecen a la capa HTTP ni al adaptador:
 * tamaño de página por defecto, tope duro para proteger la tabla, normalización
 * del token de continuación y traducción de fallos de infraestructura a un
 * error de aplicación estable. La vista solo recibe órdenes de dominio.
 *
 * La creación, lectura, actualización y borrado viven en sus propios casos de uso;
 * este servicio solo gobierna la paginación del listado.
 */
export class OrderListService {
  public static readonly DEFAULT_PAGE_SIZE = 20;
  public static readonly MAX_PAGE_SIZE = 100;

  private static readonly LIST_OPERATION = 'listOrders';

  constructor(private readonly orderListPort: OrderListPort) {
    if (!orderListPort) {
      throw new OrderPersistenceError(
        OrderListService.LIST_OPERATION,
        'El puerto de listado de órdenes es obligatorio.',
      );
    }
  }

  async list(limit?: number, nextToken?: string): Promise<OrderListPage> {
    const normalizedLimit = this.normalizeLimit(limit);
    const normalizedToken = normalizeToken(nextToken);
    try {
      const rawPage = await this.orderListPort.list(normalizedLimit, normalizedToken);
      return this.toPage(rawPage);
    } catch (error) {
      if (error instanceof OrderPersistenceError) {
        throw error;
      }
      throw OrderPersistenceError.from(error, OrderListService.LIST_OPERATION);
    }
  }

  private normalizeLimit(limit?: number): number {
    if (typeof limit !== 'number' || !Number.isFinite(limit)) {
      return OrderListService.DEFAULT_PAGE_SIZE;
    }
    const integer = Math.floor(limit);
    if (integer < 1) {
      return OrderListService.DEFAULT_PAGE_SIZE;
    }
    return Math.min(integer, OrderListService.MAX_PAGE_SIZE);
  }

  private toPage(raw: unknown): OrderListPage {
    if (!isRecord(raw)) {
      return { orders: [] };
    }
    const rawOrders = Array.isArray(raw.orders) ? raw.orders : [];
    const orders = rawOrders.filter(isOrder);
    const nextToken = normalizeToken(
      typeof raw.nextToken === 'string' ? raw.nextToken : undefined,
    );
    return nextToken ? { orders, nextToken } : { orders };
  }
}

function normalizeToken(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrder(value: unknown): value is Order {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.orderId === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items) &&
    typeof value.total === 'number' &&
    typeof value.status === 'string' &&
    typeof value.version === 'number'
  );
}