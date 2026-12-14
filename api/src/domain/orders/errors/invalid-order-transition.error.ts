import type { OrderStatus } from '../order.model';

export interface InvalidOrderTransitionErrorOptions {
  readonly orderId?: string;
  readonly fromStatus: OrderStatus;
  readonly toStatus: OrderStatus;
  readonly allowedTransitions?: readonly OrderStatus[];
  readonly message?: string;
  readonly details?: readonly string[];
}

interface ResolvedInvalidOrderTransitionError {
  readonly orderId: string;
  readonly fromStatus: OrderStatus;
  readonly toStatus: OrderStatus;
  readonly allowedTransitions: readonly OrderStatus[];
  readonly message: string;
  readonly details: string[];
}

const ORDER_STATUS_VALUES: readonly string[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'IN_PROGRESS',
  'PREPARING',
  'READY',
  'SHIPPED',
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
  'CANCELED',
  'REJECTED',
];

export class InvalidOrderTransitionError extends Error {
  public static readonly CODE = 'INVALID_ORDER_TRANSITION';

  public readonly code = InvalidOrderTransitionError.CODE;
  public readonly orderId: string;
  public readonly fromStatus: OrderStatus;
  public readonly toStatus: OrderStatus;
  public readonly currentStatus: OrderStatus;
  public readonly targetStatus: OrderStatus;
  public readonly from: OrderStatus;
  public readonly to: OrderStatus;
  public readonly allowedTransitions: readonly OrderStatus[];
  public readonly details: string[];

  constructor(fromStatus: OrderStatus, toStatus: OrderStatus, message?: string);
  constructor(orderId: string, fromStatus: OrderStatus, toStatus: OrderStatus, message?: string);
  constructor(
    orderId: string,
    fromStatus: OrderStatus,
    toStatus: OrderStatus,
    allowedTransitions?: readonly OrderStatus[],
    message?: string,
  );
  constructor(options: InvalidOrderTransitionErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = InvalidOrderTransitionError.resolveArguments(args);
    super(resolved.message);

    this.name = 'InvalidOrderTransitionError';
    this.orderId = resolved.orderId;
    this.fromStatus = resolved.fromStatus;
    this.toStatus = resolved.toStatus;
    this.currentStatus = resolved.fromStatus;
    this.targetStatus = resolved.toStatus;
    this.from = resolved.fromStatus;
    this.to = resolved.toStatus;
    this.allowedTransitions = resolved.allowedTransitions;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forTransition(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public static forOrder(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public static fromStatuses(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public static fromMessage(
    message: string,
    orderId = '',
    fromStatus = '' as OrderStatus,
    toStatus = '' as OrderStatus,
  ): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError({ orderId, fromStatus, toStatus, message });
  }

  public static from(...args: unknown[]): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError(...args);
  }

  public hasOrderId(): boolean {
    return this.orderId.length > 0;
  }

  public hasAllowedTransitions(): boolean {
    return this.allowedTransitions.length > 0;
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): InvalidOrderTransitionError {
    return new InvalidOrderTransitionError({
      orderId: this.orderId,
      fromStatus: this.fromStatus,
      toStatus: this.toStatus,
      allowedTransitions: this.allowedTransitions,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      fromStatus: this.fromStatus,
      toStatus: this.toStatus,
      allowedTransitions: [...this.allowedTransitions],
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(
    args: readonly unknown[],
  ): ResolvedInvalidOrderTransitionError {
    if (args.length === 1 && InvalidOrderTransitionError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId ?? '',
        fromStatus: options.fromStatus,
        toStatus: options.toStatus,
        allowedTransitions: [...(options.allowedTransitions ?? [])],
        message:
          options.message ??
          InvalidOrderTransitionError.buildDefaultMessage(
            options.orderId ?? '',
            options.fromStatus,
            options.toStatus,
          ),
        details: [...(options.details ?? [])],
      };
    }

    const statuses: OrderStatus[] = [];
    const strings: string[] = [];
    const details: string[] = [];
    let allowedTransitions: readonly OrderStatus[] = [];

    for (const argument of args) {
      if (InvalidOrderTransitionError.isOrderStatus(argument)) {
        statuses.push(argument);
      } else if (typeof argument === 'string') {
        strings.push(argument);
      } else if (Array.isArray(argument)) {
        const statusValues = argument.filter(
          (value): value is OrderStatus => InvalidOrderTransitionError.isOrderStatus(value),
        );

        if (statusValues.length > 0) {
          allowedTransitions = statusValues;
        } else {
          details.push(...argument.filter((value): value is string => typeof value === 'string'));
        }
      }
    }

    const fromStatus = statuses[0] ?? ('' as OrderStatus);
    const toStatus = statuses[1] ?? ('' as OrderStatus);
    let orderId = '';
    let message: string | undefined;

    if (strings.length === 1) {
      if (InvalidOrderTransitionError.looksLikeMessage(strings[0])) {
        message = strings[0];
      } else {
        orderId = strings[0];
      }
    } else if (strings.length >= 2) {
      const firstLooksLikeMessage = InvalidOrderTransitionError.looksLikeMessage(strings[0]);
      const secondLooksLikeMessage = InvalidOrderTransitionError.looksLikeMessage(strings[1]);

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
      fromStatus,
      toStatus,
      allowedTransitions,
      message:
        message ??
        InvalidOrderTransitionError.buildDefaultMessage(orderId, fromStatus, toStatus),
      details,
    };
  }

  private static isOptions(value: unknown): value is InvalidOrderTransitionErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      InvalidOrderTransitionError.isOrderStatus(candidate.fromStatus) &&
      InvalidOrderTransitionError.isOrderStatus(candidate.toStatus)
    );
  }

  private static isOrderStatus(value: unknown): value is OrderStatus {
    return typeof value === 'string' && ORDER_STATUS_VALUES.includes(value);
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(
    orderId: string,
    fromStatus: OrderStatus,
    toStatus: OrderStatus,
  ): string {
    const subject = orderId.length > 0 ? `La orden "${orderId}"` : 'La orden';
    const from = fromStatus || 'desconocido';
    const to = toStatus || 'desconocido';
    return `${subject} no puede cambiar del estado ${from} al estado ${to}.`;
  }
}