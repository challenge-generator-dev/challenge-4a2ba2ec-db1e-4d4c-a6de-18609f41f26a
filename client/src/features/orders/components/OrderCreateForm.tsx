// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import type {
  CreateOrderItemInput,
  CreateOrderInput,
} from '../model/create-order-input';
import type { Order, OrderItemFormValue } from '../model/order';
import type { OrderCreatorGateway } from '../ports/order-creator-gateway';

export interface OrderCreateFormProps {
  creator: OrderCreatorGateway;
}

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error';

const EMPTY_ITEM: OrderItemFormValue = {
  productName: '',
  quantity: '1',
  unitPrice: '',
};

interface ParsedItems {
  items: CreateOrderItemInput[];
  issues: string[];
}

function createIdempotencyKey(): string {
  const cryptoApi: Crypto | undefined = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  return `order-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}

function parseItems(values: OrderItemFormValue[]): ParsedItems {
  const items: CreateOrderItemInput[] = [];
  const issues: string[] = [];

  values.forEach((value, index) => {
    const position = index + 1;
    const productName = value.productName.trim();
    const quantity = Number(value.quantity);
    const unitPrice = Number(value.unitPrice);
    const hasValidQuantity = Number.isInteger(quantity) && quantity > 0;
    const hasValidPrice =
      value.unitPrice.trim().length > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice >= 0;

    if (productName.length === 0) {
      issues.push(`El producto ${position} es obligatorio.`);
    }
    if (!hasValidQuantity) {
      issues.push(
        `La cantidad del producto ${position} debe ser un entero mayor que cero.`,
      );
    }
    if (!hasValidPrice) {
      issues.push(
        `El precio unitario del producto ${position} debe ser un número mayor o igual que cero.`,
      );
    }

    if (productName.length > 0 && hasValidQuantity && hasValidPrice) {
      items.push({ productName, quantity, unitPrice });
    }
  });

  return { items, issues };
}

export function OrderCreateForm({
  creator,
}: OrderCreateFormProps): JSX.Element {
  throw new Error('TODO(reto): OrderCreateForm');
}