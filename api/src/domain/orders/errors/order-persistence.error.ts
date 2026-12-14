export interface OrderPersistenceErrorOptions {
  readonly message?: string;
  readonly operation?: string;
  readonly cause?: unknown;
}

/**
 * Fallo de persistencia expuesto al núcleo sin detalles del SDK. La causa se
 * conserva únicamente para diagnóstico interno y nunca forma parte del JSON
 * público del error.
 */
export class OrderPersistenceError extends Error {
  public static readonly CODE = 'ORDER_PERSISTENCE_ERROR';
  private static readonly DEFAULT_MESSAGE =
    'No fue posible completar la operación de persistencia de la orden.';

  public readonly code = OrderPersistenceError.CODE;
  public readonly operation?: string;
  public override readonly cause?: unknown;

  constructor();
  constructor(message: string, cause?: unknown);
  constructor(options: OrderPersistenceErrorOptions);
  constructor(operation: string, message: string, cause?: unknown);
  constructor(
    messageOrOperationOrOptions?: string | OrderPersistenceErrorOptions,
    causeOrMessage?: unknown,
    explicitCause?: unknown,
  ) {
    const resolved = OrderPersistenceError.resolveArguments(
      messageOrOperationOrOptions,
      causeOrMessage,
      explicitCause,
    );

    super(resolved.message);

    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.operation = resolved.operation;
    this.cause = resolved.cause;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static forOperation(
    operation: string,
    cause?: unknown,
  ): OrderPersistenceError {
    return new OrderPersistenceError({
      operation,
      cause,
      message: OrderPersistenceError.DEFAULT_MESSAGE,
    });
  }

  public static from(
    cause: unknown,
    operation?: string,
  ): OrderPersistenceError {
    return new OrderPersistenceError({
      operation,
      cause,
      message: OrderPersistenceError.DEFAULT_MESSAGE,
    });
  }

  public hasCause(): boolean {
    return this.cause !== undefined && this.cause !== null;
  }

  public hasOperation(): boolean {
    return typeof this.operation === 'string' && this.operation.length > 0;
  }

  public toLogContext(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      operation: this.operation,
      cause: this.cause,
      stack: this.stack,
    };
  }

  public toJSON(): { code: string; message: string } {
    return {
      code: this.code,
      message: this.message,
    };
  }

  public toString(): string {
    const operationSuffix = this.hasOperation() ? ` (${this.operation})` : '';
    return `${this.name} [${this.code}]${operationSuffix}: ${this.message}`;
  }

  private static resolveArguments(
    messageOrOperationOrOptions?: string | OrderPersistenceErrorOptions,
    causeOrMessage?: unknown,
    explicitCause?: unknown,
  ): { message: string; operation?: string; cause?: unknown } {
    if (
      typeof messageOrOperationOrOptions === 'object' &&
      messageOrOperationOrOptions !== null
    ) {
      const operation =
        typeof messageOrOperationOrOptions.operation === 'string' &&
        messageOrOperationOrOptions.operation.trim().length > 0
          ? messageOrOperationOrOptions.operation.trim()
          : undefined;

      const message =
        typeof messageOrOperationOrOptions.message === 'string' &&
        messageOrOperationOrOptions.message.trim().length > 0
          ? messageOrOperationOrOptions.message.trim()
          : OrderPersistenceError.DEFAULT_MESSAGE;

      return {
        message,
        operation,
        cause: messageOrOperationOrOptions.cause,
      };
    }

    if (typeof messageOrOperationOrOptions !== 'string') {
      return {
        message: OrderPersistenceError.DEFAULT_MESSAGE,
        cause: causeOrMessage,
      };
    }

    if (typeof causeOrMessage === 'string' && explicitCause !== undefined) {
      return {
        operation: messageOrOperationOrOptions.trim() || undefined,
        message: causeOrMessage.trim() || OrderPersistenceError.DEFAULT_MESSAGE,
        cause: explicitCause,
      };
    }

    return {
      message:
        messageOrOperationOrOptions.trim() || OrderPersistenceError.DEFAULT_MESSAGE,
      cause: causeOrMessage,
    };
  }
}

export default OrderPersistenceError;