/**
 * Puerto de salida para la eliminación condicional de órdenes.
 *
 * El núcleo decide si una orden puede eliminarse; el adaptador únicamente
 * ejecuta la operación atómica y reporta cualquier conflicto de persistencia.
 */
export interface OrderDeletionPort {
  /**
   * Elimina la orden identificada por orderId.
   *
   * La implementación debe condicionar el borrado a la existencia del ítem y
   * lanzar un error de infraestructura o de dominio cuando la condición no se
   * cumpla. Nunca debe interpretar una condición fallida como un borrado
   * exitoso.
   */
  delete(orderId: string): Promise<void>;
}

/** Token de inyección del puerto de eliminación. */
export const ORDER_DELETION_PORT = Symbol('ORDER_DELETION_PORT');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const ORDER_DELETION_PORT_TOKEN = ORDER_DELETION_PORT;
export const ORDER_DELETER = ORDER_DELETION_PORT;