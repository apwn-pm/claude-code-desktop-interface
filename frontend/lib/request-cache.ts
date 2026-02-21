/**
 * Request Cache
 * Deduplicates concurrent API requests and caches results
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  promise?: Promise<T>;
}

const DEFAULT_TTL = 30000; // 30 seconds

/**
 * Simple in-memory request cache with TTL
 */
class RequestCache {
  private cache = new Map<string, CacheEntry<unknown>>();
  private pendingRequests = new Map<string, Promise<unknown>>();

  /**
   * Generate cache key from method and path
   */
  private getCacheKey(method: string, path: string, params?: Record<string, unknown>): string {
    const paramString = params ? JSON.stringify(params) : "";
    return `${method}:${path}${paramString}`;
  }

  /**
   * Check if cache entry is still valid
   */
  private isValid<T>(entry: CacheEntry<T>): boolean {
    const now = Date.now();
    return now - entry.timestamp < DEFAULT_TTL;
  }

  /**
   * Get cached result or execute request
   */
  async get<T>(
    method: string,
    path: string,
    fn: () => Promise<T>,
    params?: Record<string, unknown>,
    ttl: number = DEFAULT_TTL
  ): Promise<T> {
    const key = this.getCacheKey(method, path, params);

    // Check if we have a valid cached result
    const cached = this.cache.get(key);
    if (cached && this.isValid(cached)) {
      return cached.data as T;
    }

    // Check if there's a pending request to avoid duplicates
    const pending = this.pendingRequests.get(key);
    if (pending) {
      return pending as Promise<T>;
    }

    // Execute the request
    const promise = fn();
    this.pendingRequests.set(key, promise);

    try {
      const data = await promise;

      // Cache the result
      this.cache.set(key, {
        data,
        timestamp: Date.now(),
      });

      return data;
    } finally {
      // Clean up pending request
      this.pendingRequests.delete(key);
    }
  }

  /**
   * Manually set a cache entry
   */
  set<T>(
    method: string,
    path: string,
    data: T,
    params?: Record<string, unknown>
  ): void {
    const key = this.getCacheKey(method, path, params);
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Clear specific cache entry
   */
  invalidate(method: string, path: string, params?: Record<string, unknown>): void {
    const key = this.getCacheKey(method, path, params);
    this.cache.delete(key);
  }

  /**
   * Clear all cache entries matching a pattern
   */
  invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    keys: string[];
  } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

export const requestCache = new RequestCache();
