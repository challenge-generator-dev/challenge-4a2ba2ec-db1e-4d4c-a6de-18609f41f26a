// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Order } from '../../domain/orders/order.model';
import { CachePort } from '../ports/cache.port';
import { OrderReadPort } from '../ports/order-read.port';

/**
 * Opciones del decorador de lectura cacheada.
 * `now` permite inyectar un reloj en pruebas para hacer determinista la expiración.
 */
export interface OrderReadCacheOptions {
  readonly ttlSeconds?: number;
  readonly keyPrefix?: string;
  readonly now?: () => number;
}

interface OrderCacheEnvelope {
  readonly value: Order;
  readonly expiresAt: number;
}

type CacheGetMethod = (key: string) => Promise<unknown>;
type CacheSetMethod = (key: string, value: unknown, ttlSeconds: number) => Promise<unknown>;
type CacheDeleteMethod = (key: string) => Promise<unknown>;

const DEFAULT_TTL_SECONDS = 30;
const MAX_TTL_SECONDS = 24 * 60 * 60;
const DEFAULT_KEY_PREFIX = 'orders:read';

/**
 * Decorador read-through de OrderReadPort.
 *
 * La caché es una optimización, nunca una dependencia dura: cualquier fallo al leer,
 * escribir o invalidar se absorbe y el flujo continúa contra la fuente real. Además,
 * el decorador aplica su propio TTL mediante un sobre con fecha de expiración, de
 * modo que una caché que ignore el TTL del puerto no sirva datos vencidos.
 *
 * Por convención del reto no se cachean ausencias (null) ni errores: una orden que
 * todavía no existe no debe quedar "pegada" como inexistente durante el TTL.
 */
export class OrderReadCache implements OrderReadPort {
  private readonly ttlSeconds: number;
  private readonly keyPrefix: string;
  private readonly now: () => number;

  constructor(
    private readonly delegate: OrderReadPort,
    private readonly cache: CachePort,
    options: OrderReadCacheOptions = {},
  ) {
    if (!delegate || typeof delegate.get !== 'function') {
      throw new Error('OrderReadCache requiere un OrderReadPort que exponga get(orderId).');
    }
    this.ttlSeconds = normalizeTtl(options.ttlSeconds);
    this.keyPrefix = normalizePrefix(options.keyPrefix);
    this.now = typeof options.now === 'function' ? options.now : () => Date.now();
  }

  async get(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): get');
  }

  async getOrder(orderId: string): Promise<Order | null> {
    return this.get(orderId);
  }

  /** Invalida una orden puntual después de una mutación confirmada. */
  async invalidate(orderId: string): Promise<void> {
    const normalizedId = normalizeOrderId(orderId);
    if (normalizedId.length === 0) {
      return;
    }
    await this.removeFromCache(this.keyFor(normalizedId));
  }

  /** Invalida varias órdenes deduplicando claves. */
  async invalidateMany(orderIds: readonly string[]): Promise<void> {
    if (!Array.isArray(orderIds) || orderIds.length === 0) {
      return;
    }
    const unique = new Set(
      orderIds.map(normalizeOrderId).filter((id) => id.length > 0),
    );
    for (const orderId of unique) {
      await this.removeFromCache(this.keyFor(orderId));
    }
  }

  /** Precarga una orden conocida (por ejemplo, recién creada o actualizada). */
  async prime(order: Order): Promise<void> {
    if (!isCacheableOrder(order)) {
      return;
    }
    await this.writeToCache(this.keyFor(order.orderId), order);
  }

  keyFor(orderId: string): string {
    return `${this.keyPrefix}:${orderId}`;
  }

  private async readFromCache(key: string): Promise<Order | null> {
    const getter = this.resolveCacheMethod<CacheGetMethod>(['get', 'read']);
    if (!getter) {
      return null;
    }
    try {
      const raw = await getter(key);
      return this.unwrap(raw);
    } catch {
      return null;
    }
  }

  private async writeToCache(key: string, order: Order): Promise<void> {
    const setter = this.resolveCacheMethod<CacheSetMethod>(['set', 'put', 'write']);
    if (!setter) {
      return;
    }
    const envelope: OrderCacheEnvelope = {
      value: order,
      expiresAt: this.now() + this.ttlSeconds * 1000,
    };
    try {
      await setter(key, envelope, this.ttlSeconds);
    } catch {
      // Degradación segura: si la caché falla, la lectura ya se resolvió en la fuente.
    }
  }

  private async removeFromCache(key: string): Promise<void> {
    const remover = this.resolveCacheMethod<CacheDeleteMethod>([
      'delete',
      'del',
      'remove',
      'evict',
    ]);
    if (!remover) {
      return;
    }
    try {
      await remover(key);
    } catch {
      // La invalidación es best-effort; el TTL limita la vida del dato stale.
    }
  }

  private resolveCacheMethod<T extends (...args: any[]) => any>(
    names: readonly string[],
  ): T | null {
    const target = this.cache as unknown as Record<string, unknown>;
    if (!target) {
      return null;
    }
    for (const name of names) {
      const candidate = target[name];
      if (typeof candidate === 'function') {
        return (candidate as T).bind(this.cache);
      }
    }
    return null;
  }

  private unwrap(raw: unknown): Order | null {
    if (raw === null || raw === undefined) {
      return null;
    }
    if (isEnvelope(raw)) {
      if (raw.expiresAt <= this.now()) {
        return null;
      }
      return isCacheableOrder(raw.value) ? raw.value : null;
    }
    return isCacheableOrder(raw) ? raw : null;
  }
}

function normalizeTtl(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return DEFAULT_TTL_SECONDS;
  }
  return Math.min(Math.floor(value), MAX_TTL_SECONDS);
}

function normalizePrefix(value: string | undefined): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (trimmed.length === 0) {
    return DEFAULT_KEY_PREFIX;
  }
  return trimmed.replace(/:+$/, '');
}

function normalizeOrderId(orderId: string): string {
  return typeof orderId === 'string' ? orderId.trim() : '';
}

function isEnvelope(value: unknown): value is OrderCacheEnvelope {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<OrderCacheEnvelope>;
  return typeof candidate.expiresAt === 'number' && 'value' in candidate;
}

function isCacheableOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<Order>;
  return (
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0 &&
    typeof candidate.customerId === 'string' &&
    Array.isArray(candidate.items) &&
    typeof candidate.total === 'number' &&
    typeof candidate.status === 'string' &&
    typeof candidate.version === 'number'
  );
}