/**
 * Puerto de tiempo del núcleo.
 *
 * Las marcas temporales se expresan como cadenas ISO-8601 para que el modelo
 * de órdenes no dependa del reloj del sistema ni de objetos Date mutables.
 */
export interface Clock {
  /** Devuelve el instante actual en formato ISO-8601 UTC. */
  now(): string;
}

/** Token de inyección del reloj de la aplicación. */
export const CLOCK = Symbol('CLOCK');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const CLOCK_PORT = CLOCK;
export const CLOCK_TOKEN = CLOCK;