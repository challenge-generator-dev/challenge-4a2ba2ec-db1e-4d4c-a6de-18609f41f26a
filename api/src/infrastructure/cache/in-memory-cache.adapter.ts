// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { CachePort } from '../../application/ports/cache.port';

export const IN_MEMORY_CACHE_OPTIONS = Symbol('IN_MEMORY_CACHE_OPTIONS');

export interface InMemoryCacheOptions {
  readonly defaultTtlSeconds?: number;
  readonly ttlSeconds?: number;
  readonly maxEntries?: number;
  readonly enabled?: boolean;
  readonly cloneValues?: boolean;
  readonly now?: () => number;
  readonly failOnGet?: boolean;
  readonly failOnSet?: boolean;
}

interface CacheEntry {
  readonly value: unknown;
  readonly expiresAt: number;
}

export interface InMemoryCacheStats {
  readonly entries: number;
  readonly expiredEntries: number;
  readonly enabled: boolean;
}

/**
 * Caché local con expiración perezosa. No abre temporizadores ni sockets, por
 * lo que puede utilizarse en pruebas y durante el arranque sin dejar handles
 * activos. Un TTL menor o igual que cero deshabilita el almacenamiento.
 */
@Injectable()
export class InMemoryCacheAdapter implements CachePort {
  private readonly entries = new Map<string, CacheEntry>();
  private defaultTtlSeconds: number;
  private maxEntries: number;
  private enabled: boolean;
  private cloneValues: boolean;
  private failOnGet: boolean;
  private failOnSet: boolean;
  private readonly nowProvider: () => number;

  constructor(
    @Optional()
    @Inject(IN_MEMORY_CACHE_OPTIONS)
    options: InMemoryCacheOptions = {},
  ) {
    this.defaultTtlSeconds = this.normalizeTtl(options.defaultTtlSeconds ?? options.ttlSeconds ?? 60);
    this.maxEntries = this.normalizeMaxEntries(options.maxEntries ?? 1000);
    this.enabled = options.enabled ?? true;
    this.cloneValues = options.cloneValues ?? false;
    this.failOnGet = options.failOnGet ?? false;
    this.failOnSet = options.failOnSet ?? false;
    this.nowProvider = options.now ?? (() => Date.now());
  }

  async get<T = unknown>(key: string): Promise<any> {
    throw new Error('TODO(reto): get');
  }

  async set<T = unknown>(key: string, value: T, ttlSeconds?: number): Promise<any> {
    this.ensureAvailable('set');
    if (!key) {
      return;
    }

    if (!this.enabled || value === null || value === undefined) {
      this.entries.delete(key);
      return;
    }

    const ttl = this.normalizeTtl(ttlSeconds ?? this.defaultTtlSeconds);
    if (ttl <= 0 || this.maxEntries <= 0) {
      this.entries.delete(key);
      return;
    }

    const expiresAt = this.currentTime() + ttl * 1000;
    this.entries.delete(key);
    this.entries.set(key, { value: this.copy(value), expiresAt });
    this.evictExpired();
    this.evictOverflow();
  }

  async delete(key: string): Promise<any> {
    return this.entries.delete(key);
  }

  async del(key: string): Promise<any> {
    return this.delete(key);
  }

  async remove(key: string): Promise<any> {
    return this.delete(key);
  }

  async clear(): Promise<any> {
    this.entries.clear();
  }

  async has(key: string): Promise<any> {
    if (!this.enabled) {
      return false;
    }
    const entry = this.entries.get(key);
    if (!entry) {
      return false;
    }
    if (entry.expiresAt <= this.currentTime()) {
      this.entries.delete(key);
      return false;
    }
    return true;
  }

  async deleteByPrefix(prefix: string): Promise<any> {
    if (!prefix) {
      const removed = this.entries.size;
      this.entries.clear();
      return removed;
    }

    let removed = 0;
    for (const key of this.entries.keys()) {
      if (key.startsWith(prefix)) {
        this.entries.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  async invalidate(keyOrPrefix: string): Promise<any> {
    return this.delete(keyOrPrefix);
  }

  async invalidateByPrefix(prefix: string): Promise<any> {
    return this.deleteByPrefix(prefix);
  }

  async clearByPrefix(prefix: string): Promise<any> {
    return this.deleteByPrefix(prefix);
  }

  async getOrSet<T = unknown>(
    key: string,
    loader: () => Promise<T> | T,
    ttlSeconds?: number,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null && cached !== undefined) {
      return cached as T;
    }

    const loaded = await loader();
    await this.set(key, loaded, ttlSeconds);
    return loaded;
  }

  async remember<T = unknown>(
    key: string,
    loader: () => Promise<T> | T,
    ttlSeconds?: number,
  ): Promise<T> {
    return this.getOrSet(key, loader, ttlSeconds);
  }

  async keys(): Promise<string[]> {
    this.evictExpired();
    return [...this.entries.keys()];
  }

  async size(): Promise<any> {
    this.evictExpired();
    return this.entries.size;
  }

  async stats(): Promise<InMemoryCacheStats> {
    const before = this.entries.size;
    this.evictExpired();
    return {
      entries: this.entries.size,
      expiredEntries: before - this.entries.size,
      enabled: this.enabled,
    };
  }

  configure(options: Partial<InMemoryCacheOptions>): void {
    if (options.defaultTtlSeconds !== undefined || options.ttlSeconds !== undefined) {
      this.defaultTtlSeconds = this.normalizeTtl(
        options.defaultTtlSeconds ?? options.ttlSeconds ?? this.defaultTtlSeconds,
      );
    }
    if (options.maxEntries !== undefined) {
      this.maxEntries = this.normalizeMaxEntries(options.maxEntries);
    }
    if (options.enabled !== undefined) {
      this.enabled = options.enabled;
    }
    if (options.cloneValues !== undefined) {
      this.cloneValues = options.cloneValues;
    }
    if (options.failOnGet !== undefined) {
      this.failOnGet = options.failOnGet;
    }
    if (options.failOnSet !== undefined) {
      this.failOnSet = options.failOnSet;
    }
    this.evictExpired();
    this.evictOverflow();
  }

  private ensureAvailable(operation: 'get' | 'set'): void {
    if ((operation === 'get' && this.failOnGet) || (operation === 'set' && this.failOnSet)) {
      throw new Error(`In-memory cache ${operation} failure requested by test configuration.`);
    }
  }

  private currentTime(): number {
    const value = this.nowProvider();
    return Number.isFinite(value) ? value : Date.now();
  }

  private normalizeTtl(value: number): number {
    if (!Number.isFinite(value)) {
      return 60;
    }
    return Math.max(0, value);
  }

  private normalizeMaxEntries(value: number): number {
    if (!Number.isFinite(value)) {
      return 1000;
    }
    return Math.max(0, Math.floor(value));
  }

  private evictExpired(): void {
    const now = this.currentTime();
    for (const [key, entry] of this.entries) {
      if (entry.expiresAt <= now) {
        this.entries.delete(key);
      }
    }
  }

  private evictOverflow(): void {
    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value as string | undefined;
      if (oldestKey === undefined) {
        return;
      }
      this.entries.delete(oldestKey);
    }
  }

  private copy<T>(value: T): T {
    if (!this.cloneValues || value === null || typeof value !== 'object') {
      return value;
    }
    if (value instanceof Date) {
      return new Date(value.getTime()) as T;
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.copy(item)) as T;
    }
    return { ...(value as Record<string, unknown>) } as T;
  }
}

export { InMemoryCacheAdapter as InMemoryCache };