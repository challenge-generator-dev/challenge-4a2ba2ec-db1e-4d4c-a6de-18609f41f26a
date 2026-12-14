/**
 * Conflicto de identidad al crear una orden. Se mantiene como error de dominio
 * para que los adaptadores decidan cómo traducirlo sin conocer DynamoDB.
 */
export class OrderAlreadyExistsError extends Error {
  public static readonly CODE = 'ORDER_ALREADY_EXISTS';

  public readonly code = OrderAlreadyExistsError.CODE;
  public readonly orderId: string;
  public readonly details: string[];

  constructor(orderId: string, message?: string);
  constructor(orderId: string, details?: readonly string[]);
  constructor(orderId: string, messageOrDetails?: string | readonly string[]) {
    const normalizedIdentity = typeof orderId === 'string' ? orderId.trim() : '';
    const customMessage =
      typeof messageOrDetails === 'string' ? messageOrDetails.trim() : '';
    const defaultMessage = OrderAlreadyExistsError.buildDefaultMessage(normalizedIdentity);

    super(customMessage.length > 0 ? customMessage : defaultMessage);

    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.orderId = normalizedIdentity;
    this.details = OrderAlreadyExistsError.normalizeDetails(messageOrDetails);

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static forOrder(orderId: string): OrderAlreadyExistsError {
    return new OrderAlreadyExistsError(orderId);
  }

  public static fromMessage(
    message: string,
    orderId = '',
  ): OrderAlreadyExistsError {
    return new OrderAlreadyExistsError(orderId, message);
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public hasOrderIdentity(): boolean {
    return this.orderId.length > 0;
  }

  public withDetail(detail: string): OrderAlreadyExistsError {
    return new OrderAlreadyExistsError(this.orderId, [
      ...this.details,
      detail,
    ]);
  }

  public toJSON(): { code: string; message: string; details?: string[] } {
    const response: { code: string; message: string; details?: string[] } = {
      code: this.code,
      message: this.message,
    };

    if (this.details.length > 0) {
      response.details = [...this.details];
    }

    return response;
  }

  public toString(): string {
    const identity = this.hasOrderIdentity() ? ` Orden: ${this.orderId}.` : '';
    return `${this.name} [${this.code}]: ${this.message}${identity}`;
  }

  private static buildDefaultMessage(orderId: string): string {
    if (orderId.length === 0) {
      return 'La orden que intenta crear ya existe.';
    }

    return `La orden con identificador "${orderId}" ya existe.`;
  }

  private static normalizeDetails(
    messageOrDetails?: string | readonly string[],
  ): string[] {
    if (!Array.isArray(messageOrDetails)) {
      return [];
    }

    return messageOrDetails
      .filter((detail): detail is string => typeof detail === 'string')
      .map((detail) => detail.trim())
      .filter((detail) => detail.length > 0);
  }
}

export default OrderAlreadyExistsError;