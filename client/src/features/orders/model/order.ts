export const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderStatus = KnownOrderStatus | (string & Record<never, never>);

export interface OrderItemInput {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderItemResponse {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export type OrderItem = OrderItemInput;

export interface Order {
  orderId: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  items: OrderItemResponse[];
  total: number;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListResponse {
  orders: OrderResponse[];
  nextToken?: string;
}

export interface ErrorResponse {
  code: string;
  message: string;
  details?: string[];
}

// Contrato del cuerpo de PUT /orders/{orderId}: el estado nuevo y la versión que el cliente cree vigente.
export interface UpdateOrderRequest {
  status: string;
  expectedVersion: number;
}

export interface OrderItemFormValue {
  productName: string;
  quantity: string;
  unitPrice: string;
}

export interface OrderFormValues {
  customerId: string;
  items: OrderItemFormValue[];
}

export type OrderLineDraft = OrderItemFormValue;
export type OrderFormValue = OrderFormValues;

export function isKnownOrderStatus(value: unknown): value is KnownOrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && value.trim().length > 0;
}

export function createEmptyOrderItemFormValue(): OrderItemFormValue {
  return {
    productName: '',
    quantity: '1',
    unitPrice: '0',
  };
}

export function createEmptyOrderFormValues(): OrderFormValues {
  return {
    customerId: '',
    items: [createEmptyOrderItemFormValue()],
  };
}

// Subtotal de una línea redondeado a centavos para evitar errores de coma flotante.
export function getOrderItemSubtotal(item: OrderItemInput): number {
  const subtotal = item.quantity * item.unitPrice;
  return Math.round((subtotal + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotal(items: readonly OrderItemInput[]): number {
  const total = items.reduce(
    (accumulator, item) => accumulator + item.quantity * item.unitPrice,
    0,
  );

  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function toOrderItem(item: OrderItemResponse): OrderItem {
  return {
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  };
}

export function toOrder(response: OrderResponse): Order {
  return {
    orderId: response.orderId,
    customerId: response.customerId,
    items: response.items.map(toOrderItem),
    total: response.total,
    status: response.status,
    version: response.version,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isOrderItem(value: unknown): value is OrderItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.productName === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    typeof value.unitPrice === 'number' &&
    Number.isFinite(value.unitPrice)
  );
}

export function isOrder(value: unknown): value is Order {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return false;
  }

  return (
    typeof value.orderId === 'string' &&
    typeof value.customerId === 'string' &&
    value.items.every(isOrderItem) &&
    typeof value.total === 'number' &&
    Number.isFinite(value.total) &&
    isOrderStatus(value.status) &&
    typeof value.version === 'number' &&
    Number.isInteger(value.version) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function isOrderListResponse(value: unknown): value is OrderListResponse {
  if (!isRecord(value) || !Array.isArray(value.orders)) {
    return false;
  }

  const hasValidToken =
    value.nextToken === undefined || typeof value.nextToken === 'string';

  return value.orders.every(isOrder) && hasValidToken;
}

export function isErrorResponse(value: unknown): value is ErrorResponse {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidDetails =
    value.details === undefined ||
    (Array.isArray(value.details) &&
      value.details.every((detail) => typeof detail === 'string'));

  return (
    typeof value.code === 'string' &&
    typeof value.message === 'string' &&
    hasValidDetails
  );
}