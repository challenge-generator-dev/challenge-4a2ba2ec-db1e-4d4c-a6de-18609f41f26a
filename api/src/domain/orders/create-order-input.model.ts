import { OrderValidationError } from './errors/order-validation.error';
import {
  OrderItemInput,
  calculateOrderTotal,
  normalizeOrderItems,
} from './order.model';

export type { OrderItemInput } from './order.model';

export const MIN_IDEMPOTENCY_KEY_LENGTH = 8;
export const MAX_IDEMPOTENCY_KEY_LENGTH = 128;
export const MAX_CUSTOMER_ID_LENGTH = 128;

/**
 * Comando de creación desacoplado del DTO HTTP. Conserva la clave de
 * idempotencia junto con los datos del cliente para que los reintentos
 * del formulario representen exactamente la misma intención de compra.
 */
export interface CreateOrderInput {
  readonly customerId: string;
  readonly items: readonly OrderItemInput[];
  readonly idempotencyKey: string;
}

export interface RawCreateOrderInput {
  readonly customerId: string;
  readonly items: readonly OrderItemInput[];
  readonly idempotencyKey: string;
}

/** Clave normalizada que sirve para correlacionar reintentos equivalentes. */
export function normalizeIdempotencyKey(value: string): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidIdempotencyKey(value: string): boolean {
  const normalized = normalizeIdempotencyKey(value);
  return (
    normalized.length >= MIN_IDEMPOTENCY_KEY_LENGTH &&
    normalized.length <= MAX_IDEMPOTENCY_KEY_LENGTH &&
    /^[A-Za-z0-9._:-]+$/.test(normalized)
  );
}

/**
 * Valida el comando completo antes de que el caso de uso consuma el
 * generador de identidad o el reloj. Acumula los problemas de cliente,
 * clave e ítems para devolver una única respuesta de error coherente.
 */
export function createOrderInput(raw: RawCreateOrderInput): CreateOrderInput {
  const customerId = typeof raw?.customerId === 'string' ? raw.customerId.trim() : '';
  const idempotencyKey = normalizeIdempotencyKey(raw?.idempotencyKey);
  const issues: string[] = [];

  if (customerId.length === 0 || customerId.length > MAX_CUSTOMER_ID_LENGTH) {
    issues.push(`customerId: requerido y máximo ${MAX_CUSTOMER_ID_LENGTH} caracteres`);
  }
  if (!isValidIdempotencyKey(idempotencyKey)) {
    issues.push(
      `idempotencyKey: requerida, entre ${MIN_IDEMPOTENCY_KEY_LENGTH} y ${MAX_IDEMPOTENCY_KEY_LENGTH} caracteres alfanuméricos, punto, guion, dos puntos o guion bajo`,
    );
  }

  let items: OrderItemInput[] = [];
  try {
    items = normalizeOrderItems(raw?.items ?? []);
  } catch (error) {
    if (error instanceof OrderValidationError) {
      issues.push(...error.details);
    } else {
      throw error;
    }
  }

  if (issues.length > 0) {
    throw new OrderValidationError('Los datos para crear la orden no son válidos', issues);
  }

  return { customerId, items, idempotencyKey };
}

/** Total estimado útil para validar consistencia antes de persistir. */
export function requestedOrderTotal(input: CreateOrderInput): number {
  return calculateOrderTotal(input.items);
}

/**
 * Clave de correlación estable para logs y deduplicación. No sustituye al
 * identificador de la orden: el caso de uso decide cómo derivarlo.
 */
export function orderIdempotencyFingerprint(input: CreateOrderInput): string {
  return `${input.customerId}:${input.idempotencyKey}`;
}