/**
 * Simple In-Memory Cache with File Monitoring
 *
 * Provides a basic caching mechanism for frequently accessed data.
 * Includes invalidation based on file modification times.
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  fileHash?: string;
}

interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
}

/**
 * Simple in-memory cache store
 */
export class Cache<T = any> {
  private store = new Map<string, CacheEntry<T>>();
  private readonly ttl: number;

  constructor(options: CacheOptions = {}) {
    this.ttl = options.ttl || 60 * 60 * 1000; // Default: 1 hour
  }

  /**
   * Get value from cache
   */
  get(key: string): T | null {
    const entry = this.store.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if expired
    const age = Date.now() - entry.timestamp;
    if (age > this.ttl) {
      this.store.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Set value in cache
   */
  set(key: string, data: T, fileHash?: string): void {
    this.store.set(key, {
      data,
      timestamp: Date.now(),
      fileHash,
    });
  }

  /**
   * Invalidate cache entry
   */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Invalidate entries matching a pattern
   */
  invalidatePattern(pattern: RegExp): number {
    let count = 0;
    for (const key of this.store.keys()) {
      if (pattern.test(key)) {
        this.store.delete(key);
        count++;
      }
    }
    return count;
  }

  /**
   * Get cache stats
   */
  stats() {
    return {
      size: this.store.size,
      ttl: this.ttl,
    };
  }
}

/**
 * Global cache instances for common use cases
 */
export const caches = {
  docIndex: new Cache<any>({ ttl: 30 * 60 * 1000 }), // 30 minutes
  searchResults: new Cache<any>({ ttl: 15 * 60 * 1000 }), // 15 minutes
  projectMetadata: new Cache<any>({ ttl: 60 * 60 * 1000 }), // 1 hour
};
