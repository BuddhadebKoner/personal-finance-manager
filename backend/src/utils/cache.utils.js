const DEFAULT_TTL = parseInt(process.env.CACHE_TTL) || 300000; // 5 min
const MAX_SIZE = parseInt(process.env.CACHE_MAX_SIZE) || 500;

class InMemoryCache {
  constructor(maxSize = MAX_SIZE) {
    this.store = new Map();
    this.maxSize = maxSize;
    this._hits = 0;
    this._misses = 0;
  }

  set(key, value, ttl = DEFAULT_TTL) {
    if (this.store.size >= this.maxSize) {
      // Evict oldest
      this.store.delete(this.store.keys().next().value);
    }
    this.store.set(key, { value, expiresAt: Date.now() + ttl });
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this._misses++;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this._misses++;
      return null;
    }
    this._hits++;
    return entry.value;
  }

  del(key) {
    this.store.delete(key);
  }

  delPattern(pattern) {
    for (const key of this.store.keys()) {
      if (key.includes(pattern)) this.store.delete(key);
    }
  }

  flush() {
    this.store.clear();
    this._hits = 0;
    this._misses = 0;
  }

  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) this.store.delete(key);
    }
  }

  stats() {
    return {
      size: this.store.size,
      maxSize: this.maxSize,
      hitRatio: this._hits / Math.max(1, this._hits + this._misses),
    };
  }
}

export const cache = new InMemoryCache();

export function invalidateUserScopedCache(userId) {
  cache.delPattern(`:${userId}`);
}

// Periodic cleanup every 5 minutes
setInterval(() => cache.cleanup(), 300000).unref();
