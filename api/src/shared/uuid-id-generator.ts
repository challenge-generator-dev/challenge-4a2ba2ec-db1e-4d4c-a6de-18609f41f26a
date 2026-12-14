import { randomUUID, createHash } from 'crypto';
import type { IdGenerator } from '../application/ports/id-generator.port';

/**
 * Generador de identificadores de orden.
 *
 * Si la petición trae una clave de idempotencia, el identificador se deriva de
 * ella de forma determinista (UUID v5-like a partir de SHA-256). Así, reintentos
 * del mismo formulario producen el mismo orderId y la escritura condicional
 * de DynamoDB evita duplicados. Sin clave, se genera un UUID aleatorio.
 */
export class UuidIdGenerator implements IdGenerator {
  private static readonly NAMESPACE_PREFIX = 'orders-idempotency:';

  generate(idempotencyKey?: string): string {
    if (idempotencyKey !== undefined && idempotencyKey.trim().length > 0) {
      return this.generateFromIdempotencyKey(idempotencyKey.trim());
    }

    return randomUUID();
  }

  generateFromIdempotencyKey(idempotencyKey: string): string {
    const normalized = idempotencyKey.trim();

    if (normalized.length === 0) {
      throw new Error('La clave de idempotencia no puede estar vacía.');
    }

    const digest = createHash('sha256')
      .update(UuidIdGenerator.NAMESPACE_PREFIX + normalized, 'utf8')
      .digest();

    const bytes = Buffer.from(digest.subarray(0, 16));

    // Versión 5 y variante RFC 4122, para que el formato sea de UUID válido.
    bytes[6] = (bytes[6] & 0x0f) | 0x50;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = bytes.toString('hex');

    return [
      hex.substring(0, 8),
      hex.substring(8, 12),
      hex.substring(12, 16),
      hex.substring(16, 20),
      hex.substring(20, 32),
    ].join('-');
  }
}