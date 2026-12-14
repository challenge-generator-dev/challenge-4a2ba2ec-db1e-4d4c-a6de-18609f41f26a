import type { OrderListResponse } from '../model/order';

export interface OrderListerGateway {
  listOrders(nextToken?: string): Promise<OrderListResponse>;
}

export type OrderListGateway = OrderListerGateway;
export type OrdersReaderGateway = OrderListerGateway;
export type ListOrdersOperation = OrderListerGateway['listOrders'];

export interface OrderListPage {
  orders: OrderListResponse['orders'];
  nextToken?: string;
  hasNextPage: boolean;
}

export const ORDER_LISTER_GATEWAY = Symbol.for(
  'orders.order-lister-gateway',
);

export const ORDER_LIST_GATEWAY = ORDER_LISTER_GATEWAY;

export function isOrderListerGateway(
  value: unknown,
): value is OrderListerGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<OrderListerGateway>;
  return typeof candidate.listOrders === 'function';
}

function normalizeNextToken(nextToken?: string): string | undefined {
  if (nextToken === undefined) {
    return undefined;
  }

  const normalizedToken = nextToken.trim();
  return normalizedToken.length > 0 ? normalizedToken : undefined;
}

export async function executeOrderListing(
  gateway: OrderListerGateway,
  nextToken?: string,
): Promise<OrderListResponse> {
  return gateway.listOrders(normalizeNextToken(nextToken));
}

export const executeOrderList = executeOrderListing;

export function toOrderListPage(
  response: OrderListResponse,
): OrderListPage {
  return {
    orders: response.orders,
    nextToken: response.nextToken,
    hasNextPage:
      typeof response.nextToken === 'string' &&
      response.nextToken.trim().length > 0,
  };
}