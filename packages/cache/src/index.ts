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
        console.warn('[Redis Offline Warning] Falling back to direct database query:', err.message);
        lastRedisErrorLog = now;
      }
    });
  }
  return redisClient;
}

export class CacheService {
  // Generic Cache-Aside Pattern
  static async getOrSet<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
    const redis = getRedisClient();
    try {
      const cached = await redis.get(key);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    } catch (e) {
      console.warn(`[Cache Read Warning] Key: ${key}`, e);
    }

    const fresh = await fetcher();
    try {
      if (fresh !== undefined && fresh !== null) {
        await redis.set(key, JSON.stringify(fresh), 'EX', ttlSeconds);
      }
    } catch (e) {
      console.warn(`[Cache Write Warning] Key: ${key}`, e);
    }
    return fresh;
  }

  static async del(key: string): Promise<void> {
    const redis = getRedisClient();
    try {
      await redis.del(key);
    } catch (e) {
      console.warn(`[Cache Del Warning] Key: ${key}`, e);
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
}
