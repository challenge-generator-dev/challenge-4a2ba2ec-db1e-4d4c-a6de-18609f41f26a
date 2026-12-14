import { OrderValidationError } from './errors/order-validation.error';

/**
 * Estados posibles de una orden a lo largo de su ciclo de vida.
 * El dominio mantiene la lista cerrada para que HTTP y persistencia
 * validen exactamente los mismos valores.
 */
export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Datos crudos de un ítem antes de ser validados por el dominio. */
export interface OrderItemInput {
  productName: string;
  quantity: number;
  unitPrice: number;
}

/** Ítem ya validado y normalizado que forma parte de una orden. */
export interface OrderItem {
  readonly productName: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

/**
 * Agregado raíz de órdenes. No conoce NestJS ni DynamoDB: la capa de
 * infraestructura decide cómo serializarlo y el mapper HTTP decide qué
 * campos exponer públicamente.
 */
export interface Order {
  readonly orderId: string;
  readonly customerId: string;
  readonly items: readonly OrderItem[];
  readonly total: number;
  readonly status: OrderStatus;
  readonly version: number;
  readonly idempotencyKey?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export const MAX_ORDER_ITEMS = 50;
export const MAX_PRODUCT_NAME_LENGTH = 120;
export const MAX_ORDER_ID_LENGTH = 128;
export const MAX_CUSTOMER_ID_LENGTH = 128;

const TERMINAL_STATUSES: readonly OrderStatus[] = ['DELIVERED', 'CANCELLED'];

/**
 * Transiciones permitidas. La actualización de estado siempre pasa por
 * aquí para que una orden entregada o cancelada no vuelva a estados
 * operativos por accidente.
 */
const ALLOWED_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export interface CreateOrderProps {
  orderId: string;
  customerId: string;
  items: readonly OrderItemInput[];
  idempotencyKey?: string;
  status?: OrderStatus;
  version?: number;
  createdAt: string;
  updatedAt?: string;
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItem[]): number {
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return roundMoney(total);
}

/**
 * Valida todos los ítems en una sola pasada para devolver detalles útiles
 * al cliente, en lugar de obligarlo a corregir un error por request.
 */
export function normalizeOrderItems(
  items: readonly OrderItemInput[],
  fieldPrefix = 'items',
): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new OrderValidationError('La orden debe contener al menos un ítem', [
      `${fieldPrefix}: debe ser un arreglo no vacío`,
    ]);
  }
  if (items.length > MAX_ORDER_ITEMS) {
    throw new OrderValidationError('La orden supera el máximo de ítems permitido', [
      `${fieldPrefix}: máximo ${MAX_ORDER_ITEMS} ítems por orden`,
    ]);
  }

  const issues: string[] = [];
  const normalized = items.map((item, index) => {
    const productName = typeof item?.productName === 'string' ? item.productName.trim() : '';
    if (productName.length === 0 || productName.length > MAX_PRODUCT_NAME_LENGTH) {
      issues.push(
        `${fieldPrefix}[${index}].productName: requerido y máximo ${MAX_PRODUCT_NAME_LENGTH} caracteres`,
      );
    }
    if (!Number.isInteger(item?.quantity) || item.quantity < 1) {
      issues.push(`${fieldPrefix}[${index}].quantity: debe ser un entero mayor o igual a 1`);
    }
    if (
      typeof item?.unitPrice !== 'number' ||
      !Number.isFinite(item.unitPrice) ||
      item.unitPrice <= 0
    ) {
      issues.push(`${fieldPrefix}[${index}].unitPrice: debe ser un número mayor que cero`);
    } else if (Math.abs(roundMoney(item.unitPrice) - item.unitPrice) > Number.EPSILON) {
      issues.push(`${fieldPrefix}[${index}].unitPrice: admite como máximo dos decimales`);
    }
    return { productName, quantity: item?.quantity, unitPrice: item?.unitPrice };
  });

  if (issues.length > 0) {
    throw new OrderValidationError('Los ítems de la orden no son válidos', issues);
  }

  return normalized.map((item) => ({
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: roundMoney(item.unitPrice),
  }));
}

/**
 * Construye una orden consistente: valida identidad, normaliza ítems,
 * calcula el total desde los ítems y fija versión inicial 1. Los casos
 * de uso aportan identificador y reloj mediante sus puertos.
 */
export function createOrder(props: CreateOrderProps): Order {
  const orderId = props.orderId?.trim();
  const customerId = props.customerId?.trim();
  if (!orderId || orderId.length > MAX_ORDER_ID_LENGTH) {
    throw new OrderValidationError('El identificador de la orden no es válido', [
      `orderId: requerido y máximo ${MAX_ORDER_ID_LENGTH} caracteres`,
    ]);
  }
  if (!customerId || customerId.length > MAX_CUSTOMER_ID_LENGTH) {
    throw new OrderValidationError('El identificador del cliente no es válido', [
      `customerId: requerido y máximo ${MAX_CUSTOMER_ID_LENGTH} caracteres`,
    ]);
  }
  const status = props.status ?? 'PENDING';
  if (!isOrderStatus(status)) {
    throw new OrderValidationError('El estado de la orden no es válido', ['status: valor desconocido']);
  }
  const version = props.version ?? 1;
  if (!Number.isInteger(version) || version < 1) {
    throw new OrderValidationError('La versión de la orden no es válida', [
      'version: debe ser un entero mayor o igual a 1',
    ]);
  }
  if (!props.createdAt || Number.isNaN(Date.parse(props.createdAt))) {
    throw new OrderValidationError('La fecha de creación no es válida', ['createdAt: fecha ISO inválida']);
  }

  const items = normalizeOrderItems(props.items);
  return {
    orderId,
    customerId,
    items,
    total: calculateOrderTotal(items),
    status,
    version,
    idempotencyKey: props.idempotencyKey,
    createdAt: props.createdAt,
    updatedAt: props.updatedAt ?? props.createdAt,
  };
}

/** Aplica una transición válida e incrementa la versión del agregado. */
export function transitionOrder(order: Order, target: OrderStatus, updatedAt: string): Order {
  if (!canTransitionOrderStatus(order.status, target)) {
    throw new OrderValidationError(
      `No se puede cambiar la orden de ${order.status} a ${target}`,
      [`status: transición no permitida desde ${order.status}`],
    );
  }
  return { ...order, status: target, version: order.version + 1, updatedAt };
}