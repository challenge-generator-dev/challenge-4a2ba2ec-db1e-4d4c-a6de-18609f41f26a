// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  OrderList,
  formatAmount,
  formatDateTime,
  type OrderListLoadState,
} from '../components/OrderList';
import { OrderCreateForm } from '../components/OrderCreateForm';
import { OrderDeleteAction } from '../components/OrderDeleteAction';
import { OrderEditForm } from '../components/OrderEditForm';
import type { CreateOrderInput } from '../model/create-order-input';
import type { Order, OrderListResponse } from '../model/order';
import type { UpdateOrderInput } from '../model/update-order-input';
import type { OrderCreatorGateway } from '../ports/order-creator-gateway';
import type { OrderDeleterGateway } from '../ports/order-deleter-gateway';
import type { OrderListerGateway } from '../ports/order-lister-gateway';
import type { OrderReaderGateway } from '../ports/order-reader-gateway';
import type { OrderUpdaterGateway } from '../ports/order-updater-gateway';

export interface OrdersPageProps {
  [key: string]: unknown;
  lister?: OrderListerGateway;
  creator?: OrderCreatorGateway;
  reader?: OrderReaderGateway;
  updater?: OrderUpdaterGateway;
  deleter?: OrderDeleterGateway;
  orderLister?: OrderListerGateway;
  orderCreator?: OrderCreatorGateway;
  orderReader?: OrderReaderGateway;
  orderUpdater?: OrderUpdaterGateway;
  orderDeleter?: OrderDeleterGateway;
  gateway?: unknown;
  ordersGateway?: unknown;
  apiBaseUrl?: string;
}

interface ResolvedGateways {
  lister: OrderListerGateway;
  creator: OrderCreatorGateway;
  reader: OrderReaderGateway;
  updater: OrderUpdaterGateway;
  deleter: OrderDeleterGateway;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasMethod(value: unknown, method: string): boolean {
  return isRecord(value) && typeof value[method] === 'function';
}

function findGatewayIn(source: unknown, method: string): object | undefined {
  if (hasMethod(source, method)) {
    return source as object;
  }

  if (!isRecord(source)) {
    return undefined;
  }

  for (const candidate of Object.values(source)) {
    if (hasMethod(candidate, method)) {
      return candidate as object;
    }
  }

  return undefined;
}

function findGateway<T>(
  method: string,
  sources: readonly unknown[],
): T | undefined {
  for (const source of sources) {
    const match = findGatewayIn(source, method);

    if (match) {
      return match as T;
    }
  }

  return undefined;
}

function readErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }

  return fallback;
}

function isOrderLike(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.orderId === 'string' &&
    typeof value.customerId === 'string' &&
    Array.isArray(value.items)
  );
}

function extractOrders(payload: unknown): Order[] {
  const candidates: unknown[] = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.orders)
      ? payload.orders
      : [];

  const orders = candidates.filter(isOrderLike);

  if (candidates.length > 0 && orders.length === 0) {
    throw new Error('El API devolvió un formato de órdenes no reconocido.');
  }

  return orders;
}

function resolveBaseUrl(explicit?: string): string {
  if (typeof explicit === 'string' && explicit.trim().length > 0) {
    return explicit.trim();
  }

  const fromEnvironment = import.meta.env.VITE_API_BASE_URL;

  if (
    typeof fromEnvironment === 'string' &&
    fromEnvironment.trim().length > 0
  ) {
    return fromEnvironment.trim();
  }

  return 'http://localhost:3000';
}

function buildHttpError(status: number, payload: unknown): Error {
  const apiMessage =
    isRecord(payload) && typeof payload.message === 'string'
      ? payload.message
      : null;
  const apiCode =
    isRecord(payload) && typeof payload.code === 'string'
      ? payload.code
      : null;
  const message =
    apiMessage ?? `La solicitud al API falló con estado ${status}.`;
  const error = new Error(apiCode ? `${message} (${apiCode})` : message);
  error.name = `HttpError${status}`;
  return error;
}

// Respaldo para montar la página de forma autónoma; en la composición normal
// los gateways llegan por props desde el adaptador HTTP de la feature.
function createHttpGatewaySet(baseUrl: string): ResolvedGateways {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);
    headers.set('Accept', 'application/json');

    if (init?.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${root}${path}`, { ...init, headers });
    const rawBody = await response.text();
    let payload: unknown = null;

    if (rawBody.length > 0) {
      try {
        payload = JSON.parse(rawBody);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      throw buildHttpError(response.status, payload);
    }

    return payload as T;
  }

  const lister = {
    listOrders: () => request<OrderListResponse>('/orders'),
  } as unknown as OrderListerGateway;

  const creator = {
    createOrder: (input: CreateOrderInput) =>
      request<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerId: input.customerId,
          items: input.items,
          idempotencyKey: input.idempotencyKey,
        }),
      }),
  } as unknown as OrderCreatorGateway;

  const reader = {
    getOrder: (orderId: string) =>
      request<Order>(`/orders/${encodeURIComponent(orderId)}`),
  } as unknown as OrderReaderGateway;

  const updater = {
    updateOrder: (input: UpdateOrderInput) =>
      request<Order>(`/orders/${encodeURIComponent(input.orderId)}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: input.status,
          expectedVersion: input.expectedVersion,
        }),
      }),
  } as unknown as OrderUpdaterGateway;

  const deleter = {
    deleteOrder: (orderId: string) =>
      request<void>(`/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
      }),
  } as unknown as OrderDeleterGateway;

  return { lister, creator, reader, updater, deleter };
}

export function OrdersPage(props: OrdersPageProps): import('react').JSX.Element | null {
  throw new Error('TODO(reto): OrdersPage');
}

export default OrdersPage;