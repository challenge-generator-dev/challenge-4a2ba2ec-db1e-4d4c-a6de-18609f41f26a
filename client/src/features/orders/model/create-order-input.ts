import {
  calculateOrderTotal,
  type OrderItemInput,
} from './order';

export type CreateOrderItemInput = OrderItemInput;

export interface CreateOrderInput {
  customerId: string;
  items: CreateOrderItemInput[];
  idempotencyKey: string;
}

export interface CreateOrderRequest {
  customerId: string;
  items: CreateOrderItemInput[];
  idempotencyKey: string;
}

export interface CreateOrderDraft {
  customerId: string;
  items: CreateOrderItemInput[];
}

export interface CreateOrderValidationIssue {
  field: string;
  message: string;
}

export interface CreateOrderValidationResult {
  valid: boolean;
  issues: CreateOrderValidationIssue[];
}

export type CreateOrderCommand = CreateOrderInput;

function normalizeItem(item: CreateOrderItemInput): CreateOrderItemInput {
  return {
    productName: item.productName.trim(),
    quantity: item.quantity,
    unitPrice: Math.round((item.unitPrice + Number.EPSILON) * 100) / 100,
  };
}

export function createOrderInput(
  customerId: string,
  items: readonly CreateOrderItemInput[],
  idempotencyKey: string,
): CreateOrderInput {
  return {
    customerId: customerId.trim(),
    items: items.map(normalizeItem),
    idempotencyKey: idempotencyKey.trim(),
  };
}

export function buildCreateOrderInput(
  draft: CreateOrderDraft,
  idempotencyKey: string,
): CreateOrderInput {
  return createOrderInput(draft.customerId, draft.items, idempotencyKey);
}

export function validateCreateOrderInput(
  input: CreateOrderInput,
): CreateOrderValidationResult {
  const issues: CreateOrderValidationIssue[] = [];

  if (input.customerId.trim().length === 0) {
    issues.push({
      field: 'customerId',
      message: 'Indica el cliente al que pertenece la orden.',
    });
  }

  if (input.idempotencyKey.trim().length === 0) {
    issues.push({
      field: 'idempotencyKey',
      message: 'No fue posible identificar el envío. Inténtalo nuevamente.',
    });
  }

  if (input.items.length === 0) {
    issues.push({
      field: 'items',
      message: 'Agrega al menos un producto a la orden.',
    });
  }

  input.items.forEach((item, index) => {
    if (item.productName.trim().length === 0) {
      issues.push({
        field: `items[${index}].productName`,
        message: 'El nombre del producto es obligatorio.',
      });
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      issues.push({
        field: `items[${index}].quantity`,
        message: 'La cantidad debe ser un número entero mayor que cero.',
      });
    }

    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      issues.push({
        field: `items[${index}].unitPrice`,
        message: 'El precio unitario debe ser un valor igual o mayor que cero.',
      });
    }
  });

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function getCreateOrderTotal(input: CreateOrderInput): number {
  return calculateOrderTotal(input.items);
}

export function toCreateOrderRequest(
  input: CreateOrderInput,
): CreateOrderRequest {
  const normalized = createOrderInput(
    input.customerId,
    input.items,
    input.idempotencyKey,
  );

  return {
    customerId: normalized.customerId,
    items: normalized.items.map((item) => ({ ...item })),
    idempotencyKey: normalized.idempotencyKey,
  };
}