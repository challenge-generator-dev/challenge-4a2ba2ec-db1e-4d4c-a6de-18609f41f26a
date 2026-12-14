import {
  ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { InvalidOrderTransitionError } from '../../domain/orders/errors/invalid-order-transition.error';
import { OrderAlreadyExistsError } from '../../domain/orders/errors/order-already-exists.error';
import { OrderDeletionConflictError } from '../../domain/orders/errors/order-deletion-conflict.error';
import { OrderNotDeletableError } from '../../domain/orders/errors/order-not-deletable.error';
import { OrderNotFoundError } from '../../domain/orders/errors/order-not-found.error';
import { OrderPersistenceError } from '../../domain/orders/errors/order-persistence.error';
import { OrderValidationError } from '../../domain/orders/errors/order-validation.error';
import { OrderVersionConflictError } from '../../domain/orders/errors/order-version-conflict.error';
import type { ErrorResponse } from './order.response';

interface HttpResponseLike {
  status(code: number): {
    json(body: ErrorResponse): void;
  };
}

interface ResolvedError {
  status: number;
  body: ErrorResponse;
}

@Catch()
export class OrderExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(OrderExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const resolved = this.resolve(exception);
    const response = host.switchToHttp().getResponse<HttpResponseLike>();

    response.status(resolved.status).json(resolved.body);
  }

  private resolve(exception: unknown): ResolvedError {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    if (exception instanceof OrderValidationError) {
      return this.fromDomainError(
        HttpStatus.BAD_REQUEST,
        exception,
        'ORDER_VALIDATION_ERROR',
      );
    }

    if (exception instanceof OrderNotFoundError) {
      return this.fromDomainError(
        HttpStatus.NOT_FOUND,
        exception,
        'ORDER_NOT_FOUND',
      );
    }

    if (exception instanceof OrderAlreadyExistsError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_ALREADY_EXISTS',
      );
    }

    if (exception instanceof OrderVersionConflictError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_VERSION_CONFLICT',
      );
    }

    if (exception instanceof InvalidOrderTransitionError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'INVALID_ORDER_TRANSITION',
      );
    }

    if (exception instanceof OrderNotDeletableError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_NOT_DELETABLE',
      );
    }

    if (exception instanceof OrderDeletionConflictError) {
      return this.fromDomainError(
        HttpStatus.CONFLICT,
        exception,
        'ORDER_DELETION_CONFLICT',
      );
    }

    if (exception instanceof OrderPersistenceError) {
      this.logInternalError(exception);

      return this.build(
        HttpStatus.SERVICE_UNAVAILABLE,
        this.readCode(exception, 'ORDER_PERSISTENCE_ERROR'),
        'El servicio de persistencia no está disponible temporalmente.',
      );
    }

    this.logInternalError(exception);

    return this.build(
      HttpStatus.INTERNAL_SERVER_ERROR,
      'INTERNAL_ERROR',
      'Ocurrió un error inesperado al procesar la orden.',
    );
  }

  private fromDomainError(
    status: number,
    error: Error,
    fallbackCode: string,
  ): ResolvedError {
    return this.build(
      status,
      this.readCode(error, fallbackCode),
      error.message || 'La operación sobre la orden no pudo completarse.',
      this.readDetails(error),
    );
  }

  private fromHttpException(exception: HttpException): ResolvedError {
    const status = exception.getStatus();
    const response = exception.getResponse();
    let code = this.statusToCode(status);
    let message = exception.message;
    let details: string[] = [];

    if (typeof response === 'string') {
      message = response;
    } else if (this.isRecord(response)) {
      if (typeof response.code === 'string' && response.code.length > 0) {
        code = response.code;
      }

      if (Array.isArray(response.message)) {
        details = this.toStringArray(response.message);
        message = 'La solicitud no es válida.';
      } else if (typeof response.message === 'string') {
        message = response.message;
      }

      if (Array.isArray(response.details)) {
        details = this.toStringArray(response.details);
      }
    }

    return this.build(status, code, message, details);
  }

  private build(
    status: number,
    code: string,
    message: string,
    details: string[] = [],
  ): ResolvedError {
    const body = {
      code,
      message,
      ...(details.length > 0 ? { details } : {}),
    } as ErrorResponse;

    return { status, body };
  }

  private readCode(error: Error, fallback: string): string {
    const candidate = (error as Error & { code?: unknown }).code;

    return typeof candidate === 'string' && candidate.length > 0
      ? candidate
      : fallback;
  }

  private readDetails(error: Error): string[] {
    const candidate = (error as Error & { details?: unknown }).details;

    if (Array.isArray(candidate)) {
      return this.toStringArray(candidate);
    }

    return typeof candidate === 'string' && candidate.length > 0
      ? [candidate]
      : [];
  }

  private toStringArray(values: readonly unknown[]): string[] {
    return values.filter(
      (value): value is string =>
        typeof value === 'string' && value.length > 0,
    );
  }

  private statusToCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE';
      default:
        return 'HTTP_ERROR';
    }
  }

  private logInternalError(exception: unknown): void {
    const message =
      exception instanceof Error
        ? exception.message
        : 'Error desconocido sin instancia de Error.';
    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error('Error interno procesando una orden: ' + message, stack);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}