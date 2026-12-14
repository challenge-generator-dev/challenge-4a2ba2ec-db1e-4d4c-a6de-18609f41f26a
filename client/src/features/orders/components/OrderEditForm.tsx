// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import type { Order } from '../model/order';
import type { UpdateOrderInput } from '../model/update-order-input';
import type { OrderReaderGateway } from '../ports/order-reader-gateway';
import type { OrderUpdaterGateway } from '../ports/order-updater-gateway';

export interface OrderEditFormProps {
  orderId: string;
  reader: OrderReaderGateway;
  updater: OrderUpdaterGateway;
}

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';
type SaveState = 'idle' | 'saving' | 'success' | 'conflict' | 'error';

const NOT_FOUND_IDENTITIES = [
  'OrderNotFoundError',
  'ORDER_NOT_FOUND',
  'NotFoundError',
  'NotFound',
];

const CONFLICT_IDENTITIES = [
  'OrderVersionConflictError',
  'OrderConflictError',
  'ORDER_VERSION_CONFLICT',
  'VERSION_CONFLICT',
  'ConflictError',
  'Conflict',
];

function readErrorIdentities(error: unknown): string[] {
  if (typeof error !== 'object' || error === null) {
    return [];
  }

  const identities: string[] = [];
  const { name, code } = error as { name?: unknown; code?: unknown };

  if (typeof name === 'string') {
    identities.push(name);
  }
  if (typeof code === 'string') {
    identities.push(code);
  }

  const constructorName = (error as { constructor?: { name?: unknown } })
    .constructor?.name;
  if (typeof constructorName === 'string') {
    identities.push(constructorName);
  }

  return identities;
}

function matchesIdentity(
  error: unknown,
  expected: readonly string[],
): boolean {
  return readErrorIdentities(error).some((identity) =>
    expected.includes(identity),
  );
}

function isNotFoundError(error: unknown): boolean {
  return matchesIdentity(error, NOT_FOUND_IDENTITIES);
}

function isVersionConflictError(error: unknown): boolean {
  return matchesIdentity(error, CONFLICT_IDENTITIES);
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

export function OrderEditForm({
  orderId,
  reader,
  updater,
}: OrderEditFormProps): JSX.Element {
  throw new Error('TODO(reto): OrderEditForm');
}