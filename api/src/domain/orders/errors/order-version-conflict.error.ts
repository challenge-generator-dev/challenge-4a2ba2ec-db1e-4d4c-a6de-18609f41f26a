export interface OrderVersionConflictErrorOptions {
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion?: number;
  readonly message?: string;
  readonly details?: readonly string[];
}

interface ResolvedOrderVersionConflictError {
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion?: number;
  readonly message: string;
  readonly details: string[];
}

export class OrderVersionConflictError extends Error {
  public static readonly CODE = 'ORDER_VERSION_CONFLICT';

  public readonly code = OrderVersionConflictError.CODE;
  public readonly orderId: string;
  public readonly expectedVersion: number;
  public readonly currentVersion?: number;
  public readonly actualVersion?: number;
  public readonly persistedVersion?: number;
  public readonly details: string[];

  constructor(
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
    message?: string,
  );
  constructor(
    orderId: string,
    expectedVersion: number,
    currentVersion: number | undefined,
    details?: readonly string[],
  );
  constructor(
    message: string,
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
  );
  constructor(options: OrderVersionConflictErrorOptions);
  constructor(...args: unknown[]);
  constructor(...args: unknown[]) {
    const resolved = OrderVersionConflictError.resolveArguments(args);
    super(resolved.message);

    this.name = 'OrderVersionConflictError';
    this.orderId = resolved.orderId;
    this.expectedVersion = resolved.expectedVersion;
    this.currentVersion = resolved.currentVersion;
    this.actualVersion = resolved.currentVersion;
    this.persistedVersion = resolved.currentVersion;
    this.details = resolved.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static forOrder(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public static forVersion(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public static forVersions(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public static fromMessage(
    message: string,
    orderId = '',
    expectedVersion = 0,
    currentVersion?: number,
  ): OrderVersionConflictError {
    return new OrderVersionConflictError({
      orderId,
      expectedVersion,
      currentVersion,
      message,
    });
  }

  public static from(...args: unknown[]): OrderVersionConflictError {
    return new OrderVersionConflictError(...args);
  }

  public hasCurrentVersion(): boolean {
    return this.currentVersion !== undefined;
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): OrderVersionConflictError {
    return new OrderVersionConflictError({
      orderId: this.orderId,
      expectedVersion: this.expectedVersion,
      currentVersion: this.currentVersion,
      message: this.message,
      details: [...this.details, detail],
    });
  }

  public toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      orderId: this.orderId,
      expectedVersion: this.expectedVersion,
      currentVersion: this.currentVersion,
      details: [...this.details],
    };
  }

  public toString(): string {
    return `${this.name}: ${this.message}`;
  }

  private static resolveArguments(
    args: readonly unknown[],
  ): ResolvedOrderVersionConflictError {
    if (args.length === 1 && OrderVersionConflictError.isOptions(args[0])) {
      const options = args[0];
      return {
        orderId: options.orderId,
        expectedVersion: options.expectedVersion,
        currentVersion: options.currentVersion,
        message:
          options.message ??
          OrderVersionConflictError.buildDefaultMessage(
            options.orderId,
            options.expectedVersion,
            options.currentVersion,
          ),
        details: [...(options.details ?? [])],
      };
    }

    const numbers = args.filter(
      (argument): argument is number =>
        typeof argument === 'number' && Number.isFinite(argument),
    );
    const strings = args.filter((argument): argument is string => typeof argument === 'string');
    const details = args
      .filter((argument): argument is readonly string[] => Array.isArray(argument))
      .flatMap((values) => values.filter((value): value is string => typeof value === 'string'));

    const expectedVersion = numbers[0] ?? 0;
    const currentVersion = numbers.length > 1 ? numbers[1] : undefined;
    let orderId = '';
    let message: string | undefined;

    if (typeof args[0] === 'string' && typeof args[1] === 'number') {
      orderId = args[0];
      message = strings.find(
        (value) => value !== orderId && OrderVersionConflictError.looksLikeMessage(value),
      );
    } else if (
      typeof args[0] === 'string' &&
      typeof args[1] === 'string' &&
      typeof args[2] === 'number'
    ) {
      message = args[0];
      orderId = args[1];
    } else if (strings.length > 0) {
      orderId = strings.find((value) => !OrderVersionConflictError.looksLikeMessage(value)) ?? '';
      message = strings.find((value) => OrderVersionConflictError.looksLikeMessage(value));
    }

    return {
      orderId,
      expectedVersion,
      currentVersion,
      message:
        message ??
        OrderVersionConflictError.buildDefaultMessage(
          orderId,
          expectedVersion,
          currentVersion,
        ),
      details,
    };
  }

  private static isOptions(value: unknown): value is OrderVersionConflictErrorOptions {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate.orderId === 'string' &&
      typeof candidate.expectedVersion === 'number'
    );
  }

  private static looksLikeMessage(value: string): boolean {
    const normalized = value.trim();
    return normalized.length > 80 || /\s/.test(normalized);
  }

  private static buildDefaultMessage(
    orderId: string,
    expectedVersion: number,
    currentVersion?: number,
  ): string {
    const subject = orderId.length > 0 ? `La orden "${orderId}"` : 'La orden';

    if (currentVersion !== undefined) {
      return `${subject} tiene la versión ${currentVersion}, pero se esperaba la versión ${expectedVersion} para actualizarla.`;
    }

    return `${subject} no coincide con la versión esperada ${expectedVersion}.`;
  }
}