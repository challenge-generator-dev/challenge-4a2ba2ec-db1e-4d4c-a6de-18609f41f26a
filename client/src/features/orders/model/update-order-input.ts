import type { OrderStatus } from './order';

export interface UpdateOrderRequest {
  status: string;
  expectedVersion: number;
}

export interface OrderUpdateDraft {
  status: OrderStatus;
  expectedVersion: number;
}

export interface UpdateOrderInput extends OrderUpdateDraft {
  orderId: string;
}

export interface UpdateOrderValidationIssue {
  field: 'orderId' | 'status' | 'expectedVersion';
  message: string;
}

export interface UpdateOrderValidationResult {
  valid: boolean;
  issues: UpdateOrderValidationIssue[];
}

export type UpdateOrderCommand = UpdateOrderInput;
export type UpdateOrderFormInput = OrderUpdateDraft;

// Construye el comando de actualización normalizando espacios del identificador y del estado.
export function createUpdateOrderInput(
  orderId: string,
  status: OrderStatus,
  expectedVersion: number,
): UpdateOrderInput {
  return {
    orderId: orderId.trim(),
    status: status.trim(),
    expectedVersion,
  };
}

// Valida el comando antes de enviarlo: identificador presente, estado presente y versión esperada entera no negativa.
export function validateUpdateOrderInput(
  input: UpdateOrderInput,
): UpdateOrderValidationResult {
  const issues: UpdateOrderValidationIssue[] = [];

  if (input.orderId.trim().length === 0) {
    issues.push({
      field: 'orderId',
      message: 'No fue posible identificar la orden que se desea actualizar.',
    });
  }

  if (input.status.trim().length === 0) {
    issues.push({
      field: 'status',
      message: 'Selecciona el nuevo estado de la orden.',
    });
  }

  if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 0) {
    issues.push({
      field: 'expectedVersion',
      message: 'La versión esperada debe ser un número entero no negativo.',
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

// Indica si la versión conocida por la vista coincide con la versión esperada por el servidor (control optimista).
export function hasCurrentOrderVersion(
  input: UpdateOrderInput,
  currentVersion: number,
): boolean {
  return input.expectedVersion === currentVersion;
}

// Convierte el comando interno al cuerpo que el contrato HTTP espera para PUT /orders/{orderId}.
export function toUpdateOrderRequest(input: UpdateOrderInput): UpdateOrderRequest {
  return {
    status: input.status.trim(),
    expectedVersion: input.expectedVersion,
  };
}