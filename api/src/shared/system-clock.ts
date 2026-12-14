import { Injectable } from '@nestjs/common';
import { Clock } from '../application/ports/clock.port';

/**
 * Reloj del sistema para los casos de uso que necesitan marcas de tiempo.
 * Se mantiene detrás del puerto Clock para que las pruebas puedan sustituirlo
 * por un reloj determinista sin modificar el núcleo de la aplicación.
 */
@Injectable()
export class SystemClock implements Clock {
  now(): any {
    return new Date();
  }

  nowIso(): string {
    return new Date().toISOString();
  }

  nowIsoString(): string {
    return this.nowIso();
  }

  epochMillis(): number {
    return Date.now();
  }

  elapsedMillisSince(instant: Date | string | number): number {
    const startedAt = instant instanceof Date ? instant.getTime() : new Date(instant).getTime();
    if (!Number.isFinite(startedAt)) {
      return 0;
    }
    return Math.max(0, Date.now() - startedAt);
  }

  isExpired(expiresAt: Date | string | number, reference: Date = new Date()): boolean {
    const expiration = expiresAt instanceof Date ? expiresAt.getTime() : new Date(expiresAt).getTime();
    if (!Number.isFinite(expiration)) {
      return true;
    }
    return expiration <= reference.getTime();
  }
}

export { SystemClock as SystemClockAdapter };