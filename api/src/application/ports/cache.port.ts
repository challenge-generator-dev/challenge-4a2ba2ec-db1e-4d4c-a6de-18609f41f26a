/**
 * Puerto de salida para la caché de lecturas del agregado de órdenes.
 *
 * El núcleo de aplicación depende de esta abstracción y nunca de una
 * implementación concreta: la caché puede residir en memoria, en Redis o en
 * cualquier otro almacén sin modificar los casos de uso.
 *
 * Un valor ausente se representa con `null`. Las ausencias de órdenes y los
 * errores de infraestructura no deben almacenarse como entradas válidas.
 */
export abstract class CachePort {
  /**
   * Recupera un valor previamente almacenado.
   *
   * @param key Clave estable que identifica la lectura cacheada.
   * @returns El valor tipado o `null` cuando no existe una entrada vigente.
   */
  abstract get<T>(key: string): Promise<T | null>;

  /**
   * Almacena un valor serializable durante un tiempo de vida acotado.
   *
   * @param key Clave bajo la cual se publica la entrada.
   * @param value Valor del dominio que se desea reutilizar en lecturas.
   * @param ttlSeconds Tiempo de vida en segundos; el adaptador puede aplicar
   * su valor predeterminado cuando no se indica.
   */
  abstract set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;

  /**
   * Invalida una entrada después de una escritura confirmada.
   *
   * La operación debe ser idempotente: invalidar una clave inexistente no
   * representa un error para el caso de uso.
   *
   * @param key Clave que dejó de representar el estado vigente.
   */
  abstract invalidate(key: string): Promise<void>;
}

/**
 * Tiempo de vida predeterminado para lecturas de órdenes, expresado en
 * segundos. Los adaptadores pueden sobrescribirlo mediante configuración.
 */
export const DEFAULT_CACHE_TTL_SECONDS = 30;

/**
 * Token de inyección para los módulos que prefieren referenciar el puerto
 * mediante una constante en lugar de usar directamente la clase abstracta.
 */
export const CACHE_PORT = CachePort;