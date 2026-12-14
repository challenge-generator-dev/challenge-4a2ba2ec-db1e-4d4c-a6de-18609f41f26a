import { Order } from '../../domain/orders/order.model';

/** Cantidad de órdenes sugerida cuando el consumidor no indica un límite. */
export const DEFAULT_ORDER_LIST_LIMIT = 20;

/** Límite superior para evitar lecturas paginadas excesivamente grandes. */
export const MAX_ORDER_LIST_LIMIT = 100;

/**
 * Página de órdenes devuelta por una consulta de lectura.
 *
 * nextToken es opaco para el núcleo: solo debe interpretarse por el adaptador
 * que lo emitió y devolverse sin modificaciones en la siguiente solicitud.
 */
export interface OrderListPage {
  orders: Order[];
  nextToken?: string;
}

/** Nombre alternativo útil para consumidores que describen la página como resultado. */
export type OrderListResult = OrderListPage;

/** Criterios opcionales para transportar la paginación sin acoplar el puerto a HTTP. */
export interface OrderListCriteria {
  limit?: number;
  nextToken?: string;
}

/**
 * Puerto de lectura paginada de órdenes.
 *
 * El adaptador debe devolver como máximo limit elementos y un nextToken cuando
 * existan más resultados. La ausencia de nextToken indica el final del
 * recorrido. Los fallos de infraestructura se propagan y nunca se convierten
 * en una página vacía.
 */
export interface OrderListPort {
  list(limit?: number, nextToken?: string): Promise<OrderListPage>;
}

/** Token de inyección del puerto de listado. */
export const ORDER_LIST_PORT = Symbol('ORDER_LIST_PORT');

/** Alias explícitos para mantener un único token compartido por la aplicación. */
export const ORDER_LIST_PORT_TOKEN = ORDER_LIST_PORT;
export const ORDER_LIST_READER = ORDER_LIST_PORT;