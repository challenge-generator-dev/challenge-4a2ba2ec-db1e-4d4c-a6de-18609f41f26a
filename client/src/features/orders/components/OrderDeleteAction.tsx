// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useRef, useState } from 'react';

import type { OrderDeleterGateway } from '../ports/order-deleter-gateway';

export interface OrderDeleteActionProps {
  orderId: string;
  deleter: OrderDeleterGateway;
  onDeleted: (orderId: string) => void;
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

export function OrderDeleteAction({
  orderId,
  deleter,
  onDeleted,
}: OrderDeleteActionProps): JSX.Element {
  throw new Error('TODO(reto): OrderDeleteAction');
}