/**
 * Puerto para generar la identidad pública de una orden.
 *
 * La generación aleatoria cubre altas sin una clave reutilizable. Cuando se
 * dispone de una clave de idempotencia, generateFromIdempotencyKey debe
 * producir siempre la misma identidad para que los reintentos no creen órdenes
 * distintas.
 */
export interface IdGenerator {
  /**
   * Genera una identidad nueva. Si se suministra una clave de idempotencia,
   * la implementación puede derivar la identidad de forma determinista.
   */
  generate(idempotencyKey?: string): string;

  /** Deriva una identidad estable a partir de una clave de idempotencia válida. */
  generateFromIdempotencyKey(idempotencyKey: string): string;
}

/** Token de inyección del generador de identidades. */
export const ID_GENERATOR = Symbol('ID_GENERATOR');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const ID_GENERATOR_PORT = ID_GENERATOR;
export const ID_GENERATOR_TOKEN = ID_GENERATOR;