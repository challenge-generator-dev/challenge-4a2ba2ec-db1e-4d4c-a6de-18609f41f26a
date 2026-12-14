export interface OrderDeletionConflictErrorOptions {
  readonly orderId?: string;
  readonly currentStatus?: string;
  readonly message?: string;
  readonly details?: readonly string[];
  readonly cause?: unknown;
}

export class OrderDeletionConflictError extends Error {
  public static readonly CODE = 'ORDER_DELETION_CONFLICT';

  private static readonly DEFAULT_MESSAGE =
    'La orden cambió durante la eliminación; vuelve a consultarla antes de reintentar.';

  public readonly code = OrderDeletionConflictError.CODE;
  public readonly orderId: string;
  public readonly currentStatus?: string;
  public readonly details: string[];
  public override readonly cause?: unknown;

  constructor(orderId: string, message?: string);
  constructor(orderId: string, details?: readonly string[]);
  constructor(options: OrderDeletionConflictErrorOptions);
  constructor(
    orderIdOrOptions: string | OrderDeletionConflictErrorOptions,
    messageOrDetails?: string | readonly string[],
  ) {
    const options = OrderDeletionConflictError.resolveArguments(
      orderIdOrOptions,
      messageOrDetails,
    );
    const orderId = options.orderId?.trim() ?? '';
    const details = OrderDeletionConflictError.normalizeDetails(options.details);

    super(OrderDeletionConflictError.resolveMessage(orderId, options.message));

    Object.setPrototypeOf(this, OrderDeletionConflictError.prototype);
    this.name = 'OrderDeletionConflictError';
    this.orderId = orderId;
    this.currentStatus = options.currentStatus?.trim() || undefined;
    this.details = details;
    this.cause = options.cause;
  }

  public static forOrder(
    orderId: string,
    message?: string,
  ): OrderDeletionConflictError {
    return new OrderDeletionConflictError(orderId, message);
  }

  public static from(
    cause: unknown,
    orderId: string,
    currentStatus?: string,
  ): OrderDeletionConflictError {
    return new OrderDeletionConflictError({
      orderId,
      currentStatus,
      cause,
    });
  }

  public hasOrderId(): boolean {
    return this.orderId.length > 0;
  }

  public hasCurrentStatus(): boolean {
    return this.currentStatus !== undefined;
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): OrderDeletionConflictError {
    return new OrderDeletionConflictError({
      orderId: this.orderId,
      currentStatus: this.currentStatus,
      message: this.message,
      details: [...this.details, detail],
      cause: this.cause,
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      currentStatus: this.currentStatus,
      details: [...this.details],
    };
  }

  public toString(): string {
    return `[${this.code}] ${this.message}`;
  }

  private static resolveArguments(
    orderIdOrOptions: string | OrderDeletionConflictErrorOptions,
    messageOrDetails?: string | readonly string[],
  ): OrderDeletionConflictErrorOptions {
    if (typeof orderIdOrOptions !== 'string') {
      return orderIdOrOptions;
    }

    if (typeof messageOrDetails === 'string') {
      return { orderId: orderIdOrOptions, message: messageOrDetails };
    }

    return { orderId: orderIdOrOptions, details: messageOrDetails };
  }

  private static resolveMessage(orderId: string, message?: string): string {
    const normalizedMessage = message?.trim();

    if (normalizedMessage) {
      return normalizedMessage;
    }

    if (orderId.length > 0) {
      return `La orden '${orderId}' cambió durante la eliminación; vuelve a consultarla antes de reintentar.`;
    }

    return OrderDeletionConflictError.DEFAULT_MESSAGE;
  }

  private static normalizeDetails(details?: readonly string[]): string[] {
    if (!Array.isArray(details)) {
      return [];
    }

    return details
      .filter((detail): detail is string => typeof detail === 'string')
      .map((detail) => detail.trim())
      .filter((detail) => detail.length > 0);
  }
}