/**
 * Error de dominio para entradas que incumplen las invariantes de una orden.
 * No depende de HTTP ni de ningún mecanismo de transporte.
 */
export class OrderValidationError extends Error {
  public static readonly CODE = 'ORDER_VALIDATION_ERROR';

  public readonly code = OrderValidationError.CODE;
  public readonly details: string[];

  constructor(message: string, details?: readonly string[] | string);
  constructor(details: readonly string[], message?: string);
  constructor(
    messageOrDetails: string | readonly string[],
    detailsOrMessage?: readonly string[] | string,
  ) {
    const resolvedMessage = OrderValidationError.resolveMessage(
      messageOrDetails,
      detailsOrMessage,
    );
    const resolvedDetails = OrderValidationError.resolveDetails(
      messageOrDetails,
      detailsOrMessage,
    );

    super(resolvedMessage);

    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.details = resolvedDetails;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static fromDetails(
    details: readonly string[],
    message = 'La orden no cumple las reglas de validación.',
  ): OrderValidationError {
    return new OrderValidationError(message, details);
  }

  public static forField(field: string, reason: string): OrderValidationError {
    const normalizedField = field.trim() || 'campo';
    const normalizedReason = reason.trim() || 'el valor proporcionado no es válido.';

    return new OrderValidationError('La orden contiene datos inválidos.', [
      `${normalizedField}: ${normalizedReason}`,
    ]);
  }

  public hasDetails(): boolean {
    return this.details.length > 0;
  }

  public withDetail(detail: string): OrderValidationError {
    return new OrderValidationError(this.message, [...this.details, detail]);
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
    const suffix = this.details.length > 0 ? ` Detalles: ${this.details.join('; ')}` : '';
    return `${this.name} [${this.code}]: ${this.message}.${suffix}`;
  }

  private static resolveMessage(
    messageOrDetails: string | readonly string[],
    detailsOrMessage?: readonly string[] | string,
  ): string {
    if (typeof messageOrDetails === 'string' && messageOrDetails.trim().length > 0) {
      return messageOrDetails.trim();
    }

    if (typeof detailsOrMessage === 'string' && detailsOrMessage.trim().length > 0) {
      return detailsOrMessage.trim();
    }

    return 'La orden no cumple las reglas de validación.';
  }

  private static resolveDetails(
    messageOrDetails: string | readonly string[],
    detailsOrMessage?: readonly string[] | string,
  ): string[] {
    let details: readonly string[] = [];

    if (typeof messageOrDetails === 'string') {
      if (Array.isArray(detailsOrMessage)) {
        details = detailsOrMessage;
      } else if (typeof detailsOrMessage === 'string') {
        details = [detailsOrMessage];
      }
    } else {
      details = messageOrDetails;
    }

    return details
      .filter((detail): detail is string => typeof detail === 'string')
      .map((detail) => detail.trim())
      .filter((detail) => detail.length > 0);
  }
}

export default OrderValidationError;