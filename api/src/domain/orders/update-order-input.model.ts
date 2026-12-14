import { OrderValidationError } from './errors/order-validation.error';

/**
 * Contrato estructural de la transición solicitada. El identificador de la
 * orden es opcional porque normalmente llega como parámetro de la ruta.
 */
export interface UpdateOrderInput {
  readonly orderId?: string;
  readonly status: string;
  readonly expectedVersion: number;
}

export interface UpdateOrderInputSnapshot {
  readonly orderId: string;
  readonly status: string;
  readonly expectedVersion: number;
}

/**
 * Modelo validado de una actualización. Valida el estado y la versión esperada
 * al construirse, de modo que el caso de uso siempre recibe datos consistentes.
 */
export class UpdateOrderInputModel implements UpdateOrderInput {
  public static readonly MIN_EXPECTED_VERSION = 1;
  public static readonly MAX_STATUS_LENGTH = 64;
  public static readonly MAX_ORDER_ID_LENGTH = 128;

  public readonly orderId: string;
  public readonly status: string;
  public readonly expectedVersion: number;

  constructor(status: string, expectedVersion: number);
  constructor(orderId: string, status: string, expectedVersion: number);
  constructor(data: UpdateOrderInput);
  constructor(
    first: string | UpdateOrderInput,
    second?: string | number,
    third?: number,
  ) {
    let orderId = '';
    let status = '';
    let expectedVersion = Number.NaN;

    if (typeof first === 'object' && first !== null) {
      orderId = first.orderId ?? '';
      status = first.status ?? '';
      expectedVersion = first.expectedVersion;
    } else if (typeof second === 'number') {
      status = first;
      expectedVersion = second;
    } else {
      orderId = first;
      status = typeof second === 'string' ? second : '';
      expectedVersion = typeof third === 'number' ? third : Number.NaN;
    }

    this.orderId = orderId.trim();
    this.status = status.trim();
    this.expectedVersion = expectedVersion;

    this.assertValid();
  }

  public get nextVersion(): number {
    return this.expectedVersion + 1;
  }

  public hasOrderId(): boolean {
    return this.orderId.length > 0;
  }

  public normalizedStatus(): string {
    return this.status.toUpperCase();
  }

  public withOrderId(orderId: string): UpdateOrderInputModel {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new OrderValidationError('La orden a actualizar no es válida.', [
        'orderId: el identificador de la orden es obligatorio.',
      ]);
    }
    return new UpdateOrderInputModel(orderId, this.status, this.expectedVersion);
  }

  public equals(other: UpdateOrderInput): boolean {
    return (
      this.orderId === (other.orderId ?? '') &&
      this.status === other.status &&
      this.expectedVersion === other.expectedVersion
    );
  }

  public toPrimitives(): UpdateOrderInputSnapshot {
    return {
      orderId: this.orderId,
      status: this.status,
      expectedVersion: this.expectedVersion,
    };
  }

  public toJSON(): UpdateOrderInputSnapshot {
    return this.toPrimitives();
  }

  public toString(): string {
    const reference = this.hasOrderId() ? this.orderId : 'sin-identificador';
    return `UpdateOrderInput(${reference}, ${this.status}, versión ${this.expectedVersion})`;
  }

  private assertValid(): void {
    const details: string[] = [];

    if (this.status.length === 0) {
      details.push('status: el estado solicitado es obligatorio.');
    } else if (this.status.length > UpdateOrderInputModel.MAX_STATUS_LENGTH) {
      details.push(
        `status: el estado no puede superar ${UpdateOrderInputModel.MAX_STATUS_LENGTH} caracteres.`,
      );
    }

    if (!Number.isInteger(this.expectedVersion)) {
      details.push('expectedVersion: la versión esperada debe ser un número entero.');
    } else if (this.expectedVersion < UpdateOrderInputModel.MIN_EXPECTED_VERSION) {
      details.push(
        `expectedVersion: la versión esperada debe ser mayor o igual a ${UpdateOrderInputModel.MIN_EXPECTED_VERSION}.`,
      );
    }

    if (this.orderId.length > UpdateOrderInputModel.MAX_ORDER_ID_LENGTH) {
      details.push(
        `orderId: el identificador no puede superar ${UpdateOrderInputModel.MAX_ORDER_ID_LENGTH} caracteres.`,
      );
    }

    if (details.length > 0) {
      throw new OrderValidationError(
        'La transición solicitada para la orden no es válida.',
        details,
      );
    }
  }
}

export const UpdateOrderInput = UpdateOrderInputModel;