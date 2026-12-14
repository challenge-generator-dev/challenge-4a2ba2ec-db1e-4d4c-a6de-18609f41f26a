export type HttpQueryValue =
  | string
  | number
  | boolean
  | null
  | undefined;

export interface HttpRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  query?: Record<string, HttpQueryValue>;
  timeoutMs?: number;
}

export interface HttpClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  timeout?: number;
  headers?: HeadersInit;
  fetchImplementation?: typeof fetch;
}

export interface HttpErrorOptions {
  status?: number;
  code?: string;
  details?: string[];
  payload?: unknown;
  url?: string;
}

export class HttpError extends Error {
  readonly status: number;
  readonly statusCode: number;
  readonly code: string;
  readonly details: string[];
  readonly payload?: unknown;
  readonly url?: string;

  constructor(message: string, options: HttpErrorOptions = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = options.status ?? 0;
    this.statusCode = this.status;
    this.code = options.code ?? 'HTTP_ERROR';
    this.details = options.details ?? [];
    this.payload = options.payload;
    this.url = options.url;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class HttpTimeoutError extends HttpError {
  readonly timeoutMs: number;

  constructor(timeoutMs: number, url: string) {
    super(`La solicitud HTTP superó el tiempo límite de ${timeoutMs} ms.`, {
      status: 0,
      code: 'HTTP_TIMEOUT',
      url,
    });
    this.name = 'HttpTimeoutError';
    this.timeoutMs = timeoutMs;
  }
}

export class HttpAbortError extends HttpError {
  constructor(url: string) {
    super('La solicitud HTTP fue cancelada.', {
      status: 0,
      code: 'HTTP_ABORTED',
      url,
    });
    this.name = 'HttpAbortError';
  }
}

export function isHttpError(value: unknown): value is HttpError {
  return value instanceof HttpError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBodyInit(value: unknown): value is BodyInit {
  if (typeof value === 'string') {
    return true;
  }

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return true;
  }

  if (typeof FormData !== 'undefined' && value instanceof FormData) {
    return true;
  }

  if (
    typeof URLSearchParams !== 'undefined' &&
    value instanceof URLSearchParams
  ) {
    return true;
  }

  return (
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  );
}

function readErrorDetails(payload: unknown): string[] {
  if (!isRecord(payload) || !Array.isArray(payload.details)) {
    return [];
  }

  return payload.details.filter(
    (detail): detail is string => typeof detail === 'string',
  );
}

function readErrorMessage(
  payload: unknown,
  fallback: string,
): string {
  if (isRecord(payload) && typeof payload.message === 'string') {
    const message = payload.message.trim();
    if (message.length > 0) {
      return message;
    }
  }

  return fallback;
}

function readErrorCode(payload: unknown, status: number): string {
  if (isRecord(payload) && typeof payload.code === 'string') {
    const code = payload.code.trim();
    if (code.length > 0) {
      return code;
    }
  }

  return `HTTP_${status}`;
}

export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;
  private readonly defaultHeaders: HeadersInit;
  private readonly fetchImplementation: typeof fetch;

  constructor(baseUrl?: string, options?: Omit<HttpClientOptions, 'baseUrl'>);
  constructor(options?: HttpClientOptions);
  constructor(
    baseUrlOrOptions: string | HttpClientOptions = {},
    options: Omit<HttpClientOptions, 'baseUrl'> = {},
  ) {
    const resolvedOptions: HttpClientOptions =
      typeof baseUrlOrOptions === 'string'
        ? { ...options, baseUrl: baseUrlOrOptions }
        : baseUrlOrOptions;

    this.baseUrl = (resolvedOptions.baseUrl ?? '').replace(/\/+$/, '');
    this.defaultTimeoutMs =
      resolvedOptions.timeoutMs ??
      resolvedOptions.timeout ??
      10_000;
    this.defaultHeaders = resolvedOptions.headers ?? {};

    const customFetch = resolvedOptions.fetchImplementation;
    this.fetchImplementation =
      customFetch ??
      ((input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, init));
  }

  async request<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    const {
      body: rawBody,
      headers: headersInit,
      query,
      signal: externalSignal,
      timeoutMs,
      ...requestInit
    } = options;

    const url = this.buildUrl(path, query);
    const headers = new Headers(this.defaultHeaders);

    new Headers(headersInit).forEach((value, key) => {
      headers.set(key, value);
    });

    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    const body = this.serializeBody(rawBody, headers);
    const controller = new AbortController();
    const effectiveTimeout = timeoutMs ?? this.defaultTimeoutMs;
    let timedOut = false;

    const abortFromCaller = () => {
      controller.abort();
    };

    if (externalSignal?.aborted) {
      controller.abort();
    } else {
      externalSignal?.addEventListener('abort', abortFromCaller, {
        once: true,
      });
    }

    const timer =
      effectiveTimeout > 0
        ? globalThis.setTimeout(() => {
            timedOut = true;
            controller.abort();
          }, effectiveTimeout)
        : undefined;

    try {
      const response = await this.fetchImplementation(url, {
        ...requestInit,
        headers,
        body,
        signal: controller.signal,
      });

      const payload = await this.parseResponse(response, url);

      if (!response.ok) {
        const fallback =
          response.statusText.trim().length > 0
            ? response.statusText
            : `La solicitud HTTP falló con estado ${response.status}.`;

        throw new HttpError(readErrorMessage(payload, fallback), {
          status: response.status,
          code: readErrorCode(payload, response.status),
          details: readErrorDetails(payload),
          payload,
          url,
        });
      }

      return payload as TResponse;
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        throw error;
      }

      if (timedOut) {
        throw new HttpTimeoutError(effectiveTimeout, url);
      }

      if (externalSignal?.aborted) {
        throw new HttpAbortError(url);
      }

      if (
        error instanceof DOMException &&
        error.name === 'AbortError'
      ) {
        throw new HttpAbortError(url);
      }

      const message =
        error instanceof Error && error.message.trim().length > 0
          ? error.message
          : 'No fue posible comunicarse con el servicio de órdenes.';

      throw new HttpError(message, {
        status: 0,
        code: 'NETWORK_ERROR',
        url,
      });
    } finally {
      if (timer !== undefined) {
        globalThis.clearTimeout(timer);
      }
      externalSignal?.removeEventListener('abort', abortFromCaller);
    }
  }

  get<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'GET',
    });
  }

  post<TResponse>(
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'POST',
      body,
    });
  }

  put<TResponse>(
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'PUT',
      body,
    });
  }

  patch<TResponse>(
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'PATCH',
      body,
    });
  }

  delete<TResponse = void>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(path, {
      ...options,
      method: 'DELETE',
    });
  }

  private buildUrl(
    path: string,
    query?: Record<string, HttpQueryValue>,
  ): string {
    const trimmedPath = path.trim();
    const isAbsolute = /^https?:\/\//i.test(trimmedPath);
    const baseUrl = isAbsolute
      ? trimmedPath
      : `${this.baseUrl}${
          trimmedPath.startsWith('/')
            ? trimmedPath
            : `/${trimmedPath}`
        }`;

    if (!query) {
      return baseUrl;
    }

    const parameters = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        parameters.append(key, String(value));
      }
    });

    const serializedQuery = parameters.toString();
    if (serializedQuery.length === 0) {
      return baseUrl;
    }

    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}${serializedQuery}`;
  }

  private serializeBody(
    body: unknown,
    headers: Headers,
  ): BodyInit | null | undefined {
    if (body === undefined || body === null) {
      return body;
    }

    if (isBodyInit(body)) {
      return body;
    }

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    return JSON.stringify(body);
  }

  private async parseResponse(
    response: Response,
    url: string,
  ): Promise<unknown> {
    if (response.status === 204) {
      return undefined;
    }

    const text = await response.text();
    if (text.trim().length === 0) {
      return undefined;
    }

    const contentType = response.headers.get('Content-Type') ?? '';
    const looksLikeJson =
      contentType.toLowerCase().includes('json') ||
      text.startsWith('{') ||
      text.startsWith('[');

    if (!looksLikeJson) {
      return text;
    }

    try {
      return JSON.parse(text) as unknown;
    } catch {
      if (!response.ok) {
        return text;
      }

      throw new HttpError(
        'El servicio respondió con un documento JSON inválido.',
        {
          status: response.status,
          code: 'INVALID_JSON_RESPONSE',
          url,
        },
      );
    }
  }
}

export class FetchHttpClient extends HttpClient {}

export function createHttpClient(
  baseUrl?: string,
  options?: Omit<HttpClientOptions, 'baseUrl'>,
): HttpClient;
export function createHttpClient(
  options?: HttpClientOptions,
): HttpClient;
export function createHttpClient(
  baseUrlOrOptions: string | HttpClientOptions = {},
  options: Omit<HttpClientOptions, 'baseUrl'> = {},
): HttpClient {
  return typeof baseUrlOrOptions === 'string'
    ? new HttpClient(baseUrlOrOptions, options)
    : new HttpClient(baseUrlOrOptions);
}