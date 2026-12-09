import Redis from 'ioredis';
import { config } from '@nexus/config';

// Global Redis Client with connection pooling and graceful error handling
let redisClient: Redis | null = null;
let lastRedisErrorLog = 0;

export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(config.redis.url, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        if (times > 5) return null; // Stop reconnecting repeatedly if Redis is not running
        return Math.min(times * 500, 3000);
      },
      lazyConnect: true,
    });

    redisClient.on('error', (err) => {
      const now = Date.now();
      if (now - lastRedisErrorLog > 30000) {
        console.warn('[Redis Offline Warning] Falling back to direct database/memory cache:', err.message);
        lastRedisErrorLog = now;
      }
    });
  }
  return redisClient;
}

// L1 In-Memory High-Speed Cache with TTL and LRU-style eviction
interface MemoryCacheEntry {
  value: any;
  expiresAt: number;
}
const localMemoryStore = new Map<string, MemoryCacheEntry>();
const MAX_MEMORY_CACHE_ITEMS = 2000;

export class CacheService {
  /**
   * L1 In-Memory Cache (Ultra-fast, 0ms latency, zero network roundtrip)
   */
  static async getOrSetMemory<T>(
    key: string,
    ttlSeconds: number,
    fetcher: () => Promise<T>
  ): Promise<T> {
    const now = Date.now();
    const existing = localMemoryStore.get(key);

    if (existing && existing.expiresAt > now) {
      return existing.value as T;
    }

    // Cache miss or expired: fetch fresh
    const fresh = await fetcher();

    if (fresh !== undefined && fresh !== null) {
      // Evict oldest if exceeding max size
      if (localMemoryStore.size >= MAX_MEMORY_CACHE_ITEMS) {
        const firstKey = localMemoryStore.keys().next().value;
        if (firstKey) localMemoryStore.delete(firstKey);
      }
      localMemoryStore.set(key, {
        value: fresh,
        expiresAt: now + ttlSeconds * 1000,
      });
    }

    return fresh;
  }

  /**
   * Invalidate local memory cache keys
   */
  static invalidateMemory(keyOrPrefix?: string): void {
    if (!keyOrPrefix) {
      localMemoryStore.clear();
      return;
    }
    for (const k of localMemoryStore.keys()) {
      if (k === keyOrPrefix || k.startsWith(keyOrPrefix)) {
        localMemoryStore.delete(k);
      }
    }
  }

  /**
   * Tiered Cache: L1 In-Memory -> L2 Redis -> L3 Database Fetcher
   */
  static async getOrSet<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
    // 1. Check L1 Memory
    const now = Date.now();
    const localHit = localMemoryStore.get(key);
    if (localHit && localHit.expiresAt > now) {
      return localHit.value as T;
    }

    // 2. Check L2 Redis
    const redis = getRedisClient();
    try {
      const cached = await redis.get(key);
      if (cached) {
        const parsed = JSON.parse(cached) as T;
        // Populate L1 memory
        localMemoryStore.set(key, { value: parsed, expiresAt: now + Math.min(ttlSeconds, 30) * 1000 });
        return parsed;
      }
    } catch {
      // Redis unavailable; fallback to fetcher
    }

    // 3. L3 Fresh Fetcher
    const fresh = await fetcher();

    // Cache to L1
    if (fresh !== undefined && fresh !== null) {
      localMemoryStore.set(key, {
        value: fresh,
        expiresAt: now + Math.min(ttlSeconds, 30) * 1000,
      });

      // Cache to L2 Redis asynchronously
      try {
        redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds).catch(() => {});
      } catch {
        // ignore
      }
    }

    return fresh;
  }

  static async del(key: string): Promise<void> {
    localMemoryStore.delete(key);
    const redis = getRedisClient();
    try {
      await redis.del(key);
    } catch {
      // ignore
    }
  }

  // Stock Reservation (Redlock-lite hold)
  static async reserveStock(variantId: string, quantity: number, ttlMinutes = 15): Promise<boolean> {
    const redis = getRedisClient();
    const key = `stock:res:${variantId}`;
    try {
      const result = await redis.incrby(key, quantity);
      if (result === quantity) {
        await redis.expire(key, ttlMinutes * 60);
      }
      return true;
    } catch {
      return false;
    }
  }

  static async releaseStockReservation(variantId: string, quantity: number): Promise<void> {
    const redis = getRedisClient();
    const key = `stock:res:${variantId}`;
    try {
      const val = await redis.decrby(key, quantity);
      if (val <= 0) {
        await redis.del(key);
      }
    } catch (e) {
      console.warn(`[Stock Release Warning]`, e);
    }
  }

  /**
   * Sliding-window / fixed-window rate limiter with Redis primary and in-memory fallback.
   */
  static async checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number
  ): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
    const now = Date.now();
    const rateKey = `rl:${key}`;

    try {
      const redis = getRedisClient();
      if (redis.status === 'ready') {
        const count = await redis.incr(rateKey);
        if (count === 1) {
          await redis.expire(rateKey, windowSeconds);
        }
        const ttl = await redis.ttl(rateKey);
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          resetAt: now + Math.max(1, ttl) * 1000,
        };
      }
    } catch {
      // Fall through to in-memory limiter
    }

    const entry = localMemoryStore.get(rateKey);
    if (!entry || entry.expiresAt <= now) {
      const resetAt = now + windowSeconds * 1000;
      localMemoryStore.set(rateKey, { value: 1, expiresAt: resetAt });
      return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
    }

    const nextCount = (Number(entry.value) || 0) + 1;
    entry.value = nextCount;
    return {
      allowed: nextCount <= limit,
      remaining: Math.max(0, limit - nextCount),
      resetAt: entry.expiresAt,
    };
  }
}
