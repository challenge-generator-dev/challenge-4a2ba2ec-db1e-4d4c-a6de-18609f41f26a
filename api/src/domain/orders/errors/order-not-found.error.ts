// TODO(reto): archivo stubbeado; implementa los cuerpos.
export interface OrderNotFoundErrorOptions {
  readonly orderId: string;
  readonly message?: string;
  readonly details?: readonly string[];
}

interface ResolvedOrderNotFoundError {
  readonly orderId: string;
  readonly message: string;
  readonly details: string[];
}

export class OrderNotFoundError extends Error {
  public static readonly CODE = 'ORDER_NOT_FOUND';

  public readonly code = OrderNotFoundError.CODE;
  public readonly orderId: string;
  public readonly details: string[];

  constructor(orderId: string, message?: string);
  constructor(orderId: string, details?: readonly string[]);
  constructor(options: OrderNotFoundErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = OrderNotFoundError.resolveArguments(args);
    super(resolved.message);

    this.name = 'OrderNotFoundError';
    this.orderId = resolved.orderId;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forOrder(...args: unknown[]): OrderNotFoundError {
    throw new Error('TODO(reto): forOrder');
  }

  public static forId(orderId: string, message?: string): OrderNotFoundError {
    return new OrderNotFoundError(orderId, message);
  }

  public static fromMessage(message: string, orderId = ''): OrderNotFoundError {
    return new OrderNotFoundError({ orderId, message });
  }

  public static from(orderId: string, message?: string): OrderNotFoundError {
    return new OrderNotFoundError(orderId, message);
  }

  public static create(...args: unknown[]): OrderNotFoundError {
    throw new Error('TODO(reto): create');
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public hasOrderIdentity(): boolean {
    return this.orderId.length > 0;
  }

  public withDetail(detail: string): OrderNotFoundError {
    return new OrderNotFoundError({
      orderId: this.orderId,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(args: readonly unknown[]): ResolvedOrderNotFoundError {
    if (args.length === 1 && OrderNotFoundError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId,
        message: options.message ?? OrderNotFoundError.buildDefaultMessage(options.orderId),
        details: [...(options.details ?? [])],
      };
    }

    const strings: string[] = [];
    const details: string[] = [];

    for (const argument of args) {
      if (typeof argument === 'string') {
        strings.push(argument);
      } else if (Array.isArray(argument)) {
        details.push(...argument.filter((value): value is string => typeof value === 'string'));
      }
    }

    let orderId = '';
    let message: string | undefined;

    if (strings.length === 1) {
      if (OrderNotFoundError.looksLikeMessage(strings[0])) {
        message = strings[0];
      } else {
        orderId = strings[0];
      }
    } else if (strings.length >= 2) {
      const firstLooksLikeMessage = OrderNotFoundError.looksLikeMessage(strings[0]);
      const secondLooksLikeMessage = OrderNotFoundError.looksLikeMessage(strings[1]);

      if (firstLooksLikeMessage && !secondLooksLikeMessage) {
        message = strings[0];
        orderId = strings[1];
      } else {
        orderId = strings[0];
        message = strings[1];
      }
    }

    return {
      orderId,
      message: message ?? OrderNotFoundError.buildDefaultMessage(orderId),
      details,
    };
  }

  private static isOptions(value: unknown): value is OrderNotFoundErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    return typeof (value as Record<string, unknown>).orderId === 'string';
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(orderId: string): string {
    return orderId.length > 0
      ? `No se encontró la orden con identificador "${orderId}".`
      : 'No se encontró la orden solicitada.';
  }
}