import type { OrderStatus } from '../order.model';

export interface OrderNotDeletableErrorOptions {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly message?: string;
  readonly details?: readonly string[];
}

export interface OrderNotDeletableSubject {
  readonly orderId: string;
  readonly status: OrderStatus;
}

interface ResolvedOrderNotDeletableError {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly message: string;
  readonly details: string[];
}

const DELETABLE_STATUS_VALUES: readonly OrderStatus[] = ['PENDING', 'CANCELLED'];

export class OrderNotDeletableError extends Error {
  public static readonly CODE = 'ORDER_NOT_DELETABLE';

  public readonly code = OrderNotDeletableError.CODE;
  public readonly orderId: string;
  public readonly status: OrderStatus;
  public readonly currentStatus: OrderStatus;
  public readonly details: string[];

  constructor(orderId: string, status: OrderStatus, message?: string);
  constructor(orderId: string, status: OrderStatus, details?: readonly string[]);
  constructor(order: OrderNotDeletableSubject, message?: string);
  constructor(options: OrderNotDeletableErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = OrderNotDeletableError.resolveArguments(args);
    super(resolved.message);

    this.name = 'OrderNotDeletableError';
    this.orderId = resolved.orderId;
    this.status = resolved.status;
    this.currentStatus = resolved.status;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forOrder(...args: unknown[]): OrderNotDeletableError {
    return new OrderNotDeletableError(...args);
  }

  public static fromOrder(
    order: OrderNotDeletableSubject,
    message?: string,
  ): OrderNotDeletableError {
    return new OrderNotDeletableError({
      orderId: order.orderId,
      status: order.status,
      message,
    });
  }

  public static fromMessage(
    message: string,
    orderId = '',
    status = '' as OrderStatus,
  ): OrderNotDeletableError {
    return new OrderNotDeletableError({ orderId, status, message });
  }

  public static from(...args: unknown[]): OrderNotDeletableError {
    return new OrderNotDeletableError(...args);
  }

  public static deletableStatuses(): readonly OrderStatus[] {
    return [...DELETABLE_STATUS_VALUES];
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public hasOrderIdentity(): boolean {
    return this.orderId.length > 0;
  }

  public withDetail(detail: string): OrderNotDeletableError {
    return new OrderNotDeletableError({
      orderId: this.orderId,
      status: this.status,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      status: this.status,
      deletableStatuses: OrderNotDeletableError.deletableStatuses(),
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(
    args: readonly unknown[],
  ): ResolvedOrderNotDeletableError {
    if (args.length === 1 && OrderNotDeletableError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId,
        status: options.status,
        message:
          options.message ??
          OrderNotDeletableError.buildDefaultMessage(options.orderId, options.status),
        details: [...(options.details ?? [])],
      };
    }

    const strings = args.filter((argument): argument is string => typeof argument === 'string');
    const details = args
      .filter((argument): argument is readonly string[] => Array.isArray(argument))
      .flatMap((values) => values.filter((value): value is string => typeof value === 'string'));

    const status =
      (strings.find((value) => OrderNotDeletableError.isOrderStatus(value)) as
        | OrderStatus
        | undefined) ?? ('' as OrderStatus);
    const nonStatusStrings = strings.filter(
      (value) => !OrderNotDeletableError.isOrderStatus(value),
    );

    let orderId = '';
    let message: string | undefined;

    if (nonStatusStrings.length === 1) {
      if (OrderNotDeletableError.looksLikeMessage(nonStatusStrings[0])) {
        message = nonStatusStrings[0];
      } else {
        orderId = nonStatusStrings[0];
      }
    } else if (nonStatusStrings.length >= 2) {
      const firstLooksLikeMessage = OrderNotDeletableError.looksLikeMessage(
        nonStatusStrings[0],
      );
      const secondLooksLikeMessage = OrderNotDeletableError.looksLikeMessage(
        nonStatusStrings[1],
      );

      if (firstLooksLikeMessage && !secondLooksLikeMessage) {
        message = nonStatusStrings[0];
        orderId = nonStatusStrings[1];
      } else {
        orderId = nonStatusStrings[0];
        message = nonStatusStrings[1];
      }
    }

    return {
      orderId,
      status,
      message: message ?? OrderNotDeletableError.buildDefaultMessage(orderId, status),
      details,
    };
  }

  private static isOptions(value: unknown): value is OrderNotDeletableErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate.orderId === 'string' &&
      OrderNotDeletableError.isOrderStatus(candidate.status)
    );
  }

  private static isOrderStatus(value: unknown): value is OrderStatus {
    return (
      typeof value === 'string' &&
      (DELETABLE_STATUS_VALUES.includes(value as OrderStatus) ||
        [
          'CONFIRMED',
          'PROCESSING',
          'IN_PROGRESS',
          'PREPARING',
          'READY',
          'SHIPPED',
          'DELIVERED',
          'COMPLETED',
          'REJECTED',
        ].includes(value))
    );
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(orderId: string, status: OrderStatus): string {
    const subject = orderId.length > 0 ? `La orden "${orderId}"` : 'La orden';
    const currentStatus = status || 'desconocido';
    return `${subject} no se puede eliminar porque su estado actual es ${currentStatus}. Solo las órdenes PENDING o CANCELLED admiten eliminación.`;
  }
}