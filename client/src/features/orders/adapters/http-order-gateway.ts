import type {
  CreateOrderInput,
  CreateOrderRequest,
} from '../model/create-order-input';
import type {
  ErrorResponse,
  Order,
  OrderItem,
  OrderListResponse,
} from '../model/order';
import type { UpdateOrderInput } from '../model/update-order-input';
import type { OrderCreatorGateway } from '../ports/order-creator-gateway';
import type { OrderDeleterGateway } from '../ports/order-deleter-gateway';
import type { OrderListerGateway } from '../ports/order-lister-gateway';
import type { OrderReaderGateway } from '../ports/order-reader-gateway';
import type { OrderUpdaterGateway } from '../ports/order-updater-gateway';
import type { HttpClient, HttpError } from '../../../shared/http/http-client';

const DEFAULT_ORDERS_PATH = '/orders';
const CREATE_ERROR_MESSAGE =
  'No fue posible crear la orden. Revisa los datos e inténtalo de nuevo.';
const LIST_ERROR_MESSAGE = 'No fue posible cargar las órdenes.';
const READ_ERROR_MESSAGE = 'No fue posible cargar la orden solicitada.';
const UPDATE_ERROR_MESSAGE =
  'No fue posible actualizar la orden. Inténtalo de nuevo.';
const DELETE_ERROR_MESSAGE = 'No fue posible eliminar la orden.';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface UpdateOrderRequest {
  status: string;
  expectedVersion: number;
}

interface HttpErrorMetadata {
  name?: unknown;
  message?: unknown;
  status?: unknown;
  statusCode?: unknown;
  code?: unknown;
  details?: unknown;
}

interface HttpRequestDescriptor {
  method: HttpMethod;
  path: string;
  body?: unknown;
}

type HttpInvoker = (
  method: HttpMethod,
  path: string,
  body?: unknown,
) => Promise<unknown>;

export interface HttpOrderGatewayOptions {
  basePath?: string;
}

export class HttpOrderGateway
  implements
    OrderCreatorGateway,
    OrderReaderGateway,
    OrderUpdaterGateway,
    OrderDeleterGateway,
    OrderListerGateway
{
  private readonly invoker: HttpInvoker;
  private readonly basePath: string;

  constructor(httpClient: HttpClient, options: HttpOrderGatewayOptions = {}) {
    this.invoker = createHttpInvoker(httpClient);
    this.basePath = normalizeBasePath(options.basePath ?? DEFAULT_ORDERS_PATH);
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const request: CreateOrderRequest = {
      customerId: input.customerId,
      items: input.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      idempotencyKey: input.idempotencyKey,
    };
    const payload = await this.send(
      'POST',
      this.basePath,
      request,
      CREATE_ERROR_MESSAGE,
    );
    return toOrder(payload);
  }

  async listOrders(nextToken?: string): Promise<OrderListResponse> {
    const path = buildListPath(this.basePath, nextToken);
    const payload = await this.send('GET', path, undefined, LIST_ERROR_MESSAGE);
    return toOrderListResponse(payload);
  }

  async getOrder(orderId: string): Promise<Order> {
    const path = buildOrderPath(this.basePath, orderId);
    const payload = await this.send('GET', path, undefined, READ_ERROR_MESSAGE);
    return toOrder(payload);
  }

  async updateOrder(input: UpdateOrderInput): Promise<Order> {
    const request: UpdateOrderRequest = {
      status: input.status,
      expectedVersion: input.expectedVersion,
    };
    const path = buildOrderPath(this.basePath, input.orderId);
    const payload = await this.send(
      'PUT',
      path,
      request,
      UPDATE_ERROR_MESSAGE,
    );
    return toOrder(payload);
  }

  async deleteOrder(orderId: string): Promise<void> {
    const path = buildOrderPath(this.basePath, orderId);
    await this.send('DELETE', path, undefined, DELETE_ERROR_MESSAGE);
  }

  private async send(
    method: HttpMethod,
    path: string,
    body: unknown,
    fallbackMessage: string,
  ): Promise<unknown> {
    try {
      return await this.invoker(method, path, body);
    } catch (error) {
      throw normalizeHttpError(error, fallbackMessage);
    }
  }
}

export type OrdersHttpGateway = HttpOrderGateway;
export type HttpOrderGateways = HttpOrderGateway;

export function createHttpOrderGateway(
  httpClient: HttpClient,
  options?: HttpOrderGatewayOptions,
): HttpOrderGateway {
  return new HttpOrderGateway(httpClient, options);
}

function createHttpInvoker(client: HttpClient): HttpInvoker {
  const target = client as unknown as Record<string, unknown>;

  return async (method, path, body) => {
    const operation = target[method.toLowerCase()];

    if (typeof operation === 'function') {
      if (method === 'GET' || method === 'DELETE') {
        const readOperation = operation as (path: string) => Promise<unknown>;
        return readOperation.call(client, path);
      }

      const writeOperation = operation as (
        path: string,
        body: unknown,
      ) => Promise<unknown>;
      return writeOperation.call(client, path, body);
    }

    const request = target.request;

    if (typeof request === 'function') {
      const descriptor: HttpRequestDescriptor = { method, path, body };
      const requestOperation = request as (
        descriptor: HttpRequestDescriptor,
      ) => Promise<unknown>;
      return requestOperation.call(client, descriptor);
    }

    throw new Error(
      'El cliente HTTP inyectado no expone operaciones para invocar el API de órdenes.',
    );
  };
}

function buildListPath(basePath: string, nextToken?: string): string {
  if (typeof nextToken !== 'string' || nextToken.trim().length === 0) {
    return basePath;
  }

  return `${basePath}?nextToken=${encodeURIComponent(nextToken.trim())}`;
}

function buildOrderPath(basePath: string, orderId: string): string {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new TypeError('La identidad de la orden es obligatoria.');
  }

  return `${basePath}/${encodeURIComponent(normalizedOrderId)}`;
}

function normalizeBasePath(basePath: string): string {
  const trimmed = basePath.trim();

  if (trimmed.length === 0) {
    return DEFAULT_ORDERS_PATH;
  }

  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.endsWith('/')
    ? withLeadingSlash.slice(0, -1)
    : withLeadingSlash;
}

function toOrder(payload: unknown): Order {
  if (!isRecord(payload)) {
    throw new Error('El API devolvió una orden con un formato inesperado.');
  }

  return {
    orderId: readRequiredString(payload.orderId, 'orderId'),
    customerId: readRequiredString(payload.customerId, 'customerId'),
    items: toOrderItems(payload.items),
    total: readFiniteNumber(payload.total, 'total'),
    status: readRequiredString(payload.status, 'status'),
    version: readInteger(payload.version, 'version'),
    createdAt: readRequiredString(payload.createdAt, 'createdAt'),
    updatedAt: readRequiredString(payload.updatedAt, 'updatedAt'),
  };
}

function toOrderItems(payload: unknown): OrderItem[] {
  if (!Array.isArray(payload)) {
    throw new Error('El API devolvió una orden sin el detalle de productos.');
  }

  return payload.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(
        `El producto en la posición ${index + 1} tiene un formato inesperado.`,
      );
    }

    return {
      productName: readRequiredString(
        item.productName,
        `items[${index}].productName`,
      ),
      quantity: readFiniteNumber(item.quantity, `items[${index}].quantity`),
      unitPrice: readFiniteNumber(item.unitPrice, `items[${index}].unitPrice`),
    };
  });
}

function toOrderListResponse(payload: unknown): OrderListResponse {
  if (!isRecord(payload) || !Array.isArray(payload.orders)) {
    throw new Error('El API devolvió el listado de órdenes con un formato inesperado.');
  }

  const response: OrderListResponse = {
    orders: payload.orders.map((order) => toOrder(order)),
  };

  if (typeof payload.nextToken === 'string' && payload.nextToken.length > 0) {
    response.nextToken = payload.nextToken;
  }

  return response;
}

function normalizeHttpError(error: unknown, fallbackMessage: string): Error {
  if (!isHttpError(error)) {
    return error instanceof Error ? error : new Error(fallbackMessage);
  }

  const metadata = error as unknown as HttpErrorMetadata;
  const payload = readErrorPayload(error);
  const status = readStatusCode(metadata);
  const code = readNonEmptyString(metadata.code) ?? payload?.code;
  const normalized = new Error(
    resolveErrorMessage(status, code, fallbackMessage),
  ) as Error & HttpErrorMetadata;
  const name = readNonEmptyString(metadata.name);
  const details = readStringArray(metadata.details) ?? payload?.details;

  if (name !== undefined) {
    normalized.name = name;
  }

  if (status !== undefined) {
    normalized.status = status;
  }

  if (code !== undefined) {
    normalized.code = code;
  }

  if (details !== undefined) {
    normalized.details = details;
  }

  return normalized;
}

function isHttpError(error: unknown): error is HttpError {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const candidate = error as Record<string, unknown>;
  return (
    'status' in candidate || 'statusCode' in candidate || 'code' in candidate
  );
}

function readErrorPayload(error: unknown): ErrorResponse | null {
  if (!isRecord(error)) {
    return null;
  }

  const candidates: unknown[] = [
    error.payload,
    error.body,
    error.data,
    error.error,
  ];

  for (const candidate of candidates) {
    if (
      isRecord(candidate) &&
      typeof candidate.code === 'string' &&
      typeof candidate.message === 'string'
    ) {
      const details = readStringArray(candidate.details);
      return details === undefined
        ? { code: candidate.code, message: candidate.message }
        : { code: candidate.code, message: candidate.message, details };
    }
  }

  return null;
}

function readStatusCode(metadata: HttpErrorMetadata): number | undefined {
  const status = metadata.status ?? metadata.statusCode;
  return typeof status === 'number' && Number.isInteger(status)
    ? status
    : undefined;
}

function resolveErrorMessage(
  status: number | undefined,
  code: string | undefined,
  fallbackMessage: string,
): string {
  const normalizedCode = code?.toUpperCase();

  if (
    status === 409 ||
    status === 412 ||
    normalizedCode === 'CONFLICT' ||
    normalizedCode === 'VERSION_CONFLICT' ||
    normalizedCode === 'CONDITIONALCHECKFAILEDEXCEPTION'
  ) {
    return 'La orden cambió desde que la cargaste. Recarga los datos antes de volver a intentarlo.';
  }

  if (
    status === 404 ||
    normalizedCode === 'NOT_FOUND' ||
    normalizedCode === 'RESOURCENOTFOUNDEXCEPTION'
  ) {
    return 'La orden solicitada no existe o ya fue eliminada.';
  }

  if (status === 400 || status === 422) {
    return 'Los datos de la orden no son válidos. Revisa los campos e inténtalo de nuevo.';
  }

  if (status === 401 || status === 403) {
    return 'No tienes autorización para realizar esta operación.';
  }

  if (status !== undefined && status >= 500) {
    return 'El servicio de órdenes no está disponible en este momento. Inténtalo de nuevo más tarde.';
  }

  return fallbackMessage;
}

function readRequiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`El campo ${field} de la orden no es válido.`);
  }

  return value;
}

function readFiniteNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`El campo ${field} de la orden no es válido.`);
  }

  return value;
}

function readInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new Error(`El campo ${field} de la orden no es válido.`);
  }

  return value;
}

function readNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : undefined;
}

function readStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.every((item) => typeof item === 'string') ? [...value] : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}