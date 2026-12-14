import type { Order, OrderItem, OrderStatus } from '../../domain/orders/order.model';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';

export interface DynamoOrderItemLine {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface DynamoOrderItemRecord {
  orderId: string;
  customerId: string;
  items: DynamoOrderItemLine[];
  total: number;
  status: OrderStatus;
  version: number;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Traduce entre el modelo de orden del dominio y el ítem almacenado en DynamoDB.
 * Tolera alias de atributos y valores de bajo nivel para poder leer ítems escritos
 * por versiones anteriores del adaptador sin acoplar el dominio al SDK.
 */
export class OrderItemMapper {
  private static readonly DEFAULT_STATUS: OrderStatus = 'PENDING';
  private static readonly DEFAULT_VERSION = 1;

  public toOrder(value: unknown): Order {
    const record = this.asRecord(value);
    if (!record) {
      throw this.invalid('order');
    }

    const orderId = this.requiredString(
      record.orderId ?? record.order_id ?? record.pk ?? record.id,
      'orderId',
    );
    const customerId = this.requiredString(
      record.customerId ?? record.customer_id ?? record.customer,
      'customerId',
    );

    const rawItems = record.items ?? record.orderItems ?? record.order_items ?? record.lines;
    const items =
      rawItems === undefined || rawItems === null
        ? this.toLegacyItems(record)
        : this.toOrderItems(rawItems);

    const createdAt = this.normalizeDate(
      record.createdAt ?? record.created_at,
      'createdAt',
      new Date(0).toISOString(),
    );
    const updatedAt = this.normalizeDate(
      record.updatedAt ?? record.updated_at ?? record.createdAt ?? record.created_at,
      'updatedAt',
      createdAt,
    );
    const total = this.toFiniteNumber(record.total);
    const idempotencyKey = this.optionalString(
      record.idempotencyKey ?? record.idempotency_key,
    );

    return {
      orderId,
      customerId,
      items,
      total: total === null ? this.calculateTotal(items) : this.roundMoney(total),
      status: this.normalizeStatus(record.status ?? record.state ?? record.orderStatus),
      version: this.toPositiveInteger(
        record.version,
        'version',
        OrderItemMapper.DEFAULT_VERSION,
      ),
      ...(idempotencyKey ? { idempotencyKey } : {}),
      createdAt,
      updatedAt,
    };
  }

  public toItem(value: unknown): Record<string, unknown> {
    const order = this.toOrder(value);
    const item: Record<string, unknown> = {
      orderId: order.orderId,
      customerId: order.customerId,
      items: order.items.map((orderItem) => this.toPersistenceItem(orderItem)),
      total: this.roundMoney(order.total),
      status: order.status,
      version: order.version,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    if (order.idempotencyKey) {
      item.idempotencyKey = order.idempotencyKey;
    }

    return item;
  }

  public toDomainItem(value: unknown): OrderItem {
    const record = this.asRecord(value);
    if (!record) {
      throw this.invalid('items');
    }

    const productName = this.requiredString(
      record.productName ?? record.product_name ?? record.name ?? record.product,
      'productName',
    );
    const quantity = this.toPositiveInteger(
      record.quantity ?? record.qty ?? record.units,
      'quantity',
    );
    const unitPrice = this.toFiniteNumber(
      record.unitPrice ?? record.unit_price ?? record.price,
    );

    if (unitPrice === null || unitPrice < 0) {
      throw this.invalid('unitPrice');
    }

    return {
      productName,
      quantity,
      unitPrice: this.roundMoney(unitPrice),
    };
  }

  public toPersistenceItem(value: unknown): Record<string, unknown> {
    const item = this.toDomainItem(value);
    return {
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    };
  }

  public toDomain(value: unknown): Order {
    return this.toOrder(value);
  }

  public toPersistence(value: unknown): Record<string, unknown> {
    return this.toItem(value);
  }

  public toDomainOrder(value: unknown): Order {
    return this.toOrder(value);
  }

  public toPersistenceOrder(value: unknown): Record<string, unknown> {
    return this.toItem(value);
  }

  public fromItem(value: unknown): Order {
    return this.toOrder(value);
  }

  public fromDynamoItem(value: unknown): Order {
    return this.toOrder(value);
  }

  public toDynamoItem(value: unknown): Record<string, unknown> {
    const record = this.asRecord(value);
    if (record && (record.items !== undefined || record.customerId !== undefined)) {
      return this.toItem(record);
    }
    return this.toPersistenceItem(value);
  }

  public toDynamoOrderItem(value: unknown): Record<string, unknown> {
    return this.toPersistenceItem(value);
  }

  public toOrderItem(value: unknown): OrderItem {
    return this.toDomainItem(value);
  }

  public mapOrder(value: unknown): Order {
    return this.toOrder(value);
  }

  public mapToOrder(value: unknown): Order {
    return this.toOrder(value);
  }

  public mapToItem(value: unknown): Record<string, unknown> {
    return this.toItem(value);
  }

  public mapItem(value: unknown): OrderItem {
    return this.toDomainItem(value);
  }

  public mapItemToDomain(value: unknown): OrderItem {
    return this.toDomainItem(value);
  }

  public mapItemToPersistence(value: unknown): Record<string, unknown> {
    return this.toPersistenceItem(value);
  }

  private toLegacyItems(record: Record<string, unknown>): OrderItem[] {
    const productName =
      record.productName ?? record.product_name ?? record.name ?? record.product;
    if (productName === undefined || productName === null) {
      throw this.invalid('items');
    }
    return [this.toDomainItem(record)];
  }

  private toOrderItems(rawItems: unknown): OrderItem[] {
    const unwrapped = this.unwrap(rawItems);

    if (Array.isArray(unwrapped)) {
      if (unwrapped.length === 0) {
        throw this.invalid('items');
      }
      return unwrapped.map((item) => this.toDomainItem(item));
    }

    if (this.asRecord(unwrapped)) {
      return [this.toDomainItem(unwrapped)];
    }

    throw this.invalid('items');
  }

  private normalizeStatus(value: unknown): OrderStatus {
    const unwrapped = this.unwrap(value);
    if (typeof unwrapped !== 'string' || unwrapped.trim().length === 0) {
      return OrderItemMapper.DEFAULT_STATUS;
    }
    return unwrapped.trim().toUpperCase() as OrderStatus;
  }

  private normalizeDate(value: unknown, field: string, fallback: string): string {
    const unwrapped = this.unwrap(value);

    if (unwrapped === undefined || unwrapped === null || unwrapped === '') {
      return fallback;
    }

    if (unwrapped instanceof Date) {
      if (Number.isNaN(unwrapped.getTime())) {
        throw this.invalid(field);
      }
      return unwrapped.toISOString();
    }

    if (typeof unwrapped === 'number' && Number.isFinite(unwrapped)) {
      const milliseconds =
        Math.abs(unwrapped) < 1_000_000_000_000 ? unwrapped * 1000 : unwrapped;
      const date = new Date(milliseconds);
      if (Number.isNaN(date.getTime())) {
        throw this.invalid(field);
      }
      return date.toISOString();
    }

    if (typeof unwrapped === 'string') {
      const text = unwrapped.trim();
      if (text.length === 0) {
        return fallback;
      }
      const parsed = new Date(text);
      if (Number.isNaN(parsed.getTime())) {
        throw this.invalid(field);
      }
      return text;
    }

    throw this.invalid(field);
  }

  private toPositiveInteger(value: unknown, field: string, fallback?: number): number {
    const numeric = this.toFiniteNumber(value);

    if (numeric === null) {
      if (fallback !== undefined) {
        return fallback;
      }
      throw this.invalid(field);
    }

    const integer = Math.trunc(numeric);
    if (integer < 1) {
      if (fallback !== undefined) {
        return fallback;
      }
      throw this.invalid(field);
    }

    return integer;
  }

  private requiredString(value: unknown, field: string): string {
    const unwrapped = this.unwrap(value);
    if (typeof unwrapped !== 'string' && typeof unwrapped !== 'number') {
      throw this.invalid(field);
    }

    const text = String(unwrapped).trim();
    if (text.length === 0) {
      throw this.invalid(field);
    }

    return text;
  }

  private optionalString(value: unknown): string | undefined {
    const unwrapped = this.unwrap(value);
    if (typeof unwrapped !== 'string' && typeof unwrapped !== 'number') {
      return undefined;
    }

    const text = String(unwrapped).trim();
    return text.length > 0 ? text : undefined;
  }

  private toFiniteNumber(value: unknown): number | null {
    const unwrapped = this.unwrap(value);

    if (typeof unwrapped === 'number') {
      return Number.isFinite(unwrapped) ? unwrapped : null;
    }

    if (typeof unwrapped === 'string' && unwrapped.trim().length > 0) {
      const parsed = Number(unwrapped);
      return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    return this.roundMoney(total);
  }

  private roundMoney(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private asRecord(value: unknown): Record<string, unknown> | null {
    const unwrapped = this.unwrap(value);
    if (!unwrapped || typeof unwrapped !== 'object' || Array.isArray(unwrapped)) {
      return null;
    }
    return unwrapped as Record<string, unknown>;
  }

  private unwrap(value: unknown): unknown {
    if (!value || typeof value !== 'object' || Array.isArray(value) || value instanceof Date) {
      return value;
    }

    const record = value as Record<string, unknown>;
    const keys = Object.keys(record);
    if (keys.length !== 1) {
      return value;
    }

    switch (keys[0]) {
      case 'S':
        return record.S;
      case 'N':
        return record.N;
      case 'BOOL':
        return record.BOOL;
      case 'NULL':
        return record.NULL === true ? null : record.NULL;
      case 'M':
        return record.M;
      case 'L':
        return record.L;
      default:
        return value;
    }
  }

  private invalid(field: string, cause?: unknown): OrderPersistenceError {
    return new OrderPersistenceError(
      `El ítem de DynamoDB no contiene un valor válido para ${field}.`,
      cause,
    );
  }
}

export { OrderItemMapper as DynamoOrderItemMapper };
export default OrderItemMapper;