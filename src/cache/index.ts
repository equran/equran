import type { CacheOptions, CacheStats } from '../types';

interface CacheEntry<T> {
    value: T;
    expiry: number;
    createdAt: number;
}

/**
 * In-memory cache with TTL support
 */
export class Cache {
    private store: Map<string, CacheEntry<unknown>> = new Map();
    private options: Required<CacheOptions>;
    private hits = 0;
    private misses = 0;

    constructor(options: CacheOptions = {}) {
        this.options = {
            enabled: options.enabled ?? true,
            ttl: options.ttl ?? 60 * 60 * 1000, // 1 hour default
            maxSize: options.maxSize ?? 200,
        };
    }

    /**
     * Get value from cache
     */
    get<T>(key: string): T | undefined {
        if (!this.options.enabled) {
            this.misses++;
            return undefined;
        }

        const entry = this.store.get(key);

        if (!entry) {
            this.misses++;
            return undefined;
        }

        // Check if expired
        if (Date.now() > entry.expiry) {
            this.store.delete(key);
            this.misses++;
            return undefined;
        }

        this.hits++;
        return entry.value as T;
    }

    /**
     * Set value in cache with optional TTL
     */
    set<T>(key: string, value: T, ttl?: number): void {
        if (!this.options.enabled) return;

        // Enforce max size by removing oldest entries
        if (this.store.size >= this.options.maxSize) {
            this.evictOldest();
        }

        const now = Date.now();
        const entry: CacheEntry<T> = {
            value,
            expiry: now + (ttl ?? this.options.ttl),
            createdAt: now,
        };

        this.store.set(key, entry);
    }

    /**
     * Check if key exists and is not expired
     */
    has(key: string): boolean {
        if (!this.options.enabled) return false;

        const entry = this.store.get(key);
        if (!entry) return false;

        if (Date.now() > entry.expiry) {
            this.store.delete(key);
            return false;
        }

        return true;
    }

    /**
     * Delete specific key
     */
    delete(key: string): boolean {
        return this.store.delete(key);
    }

    /**
     * Clear all cache entries
     */
    clear(): void {
        this.store.clear();
        this.hits = 0;
        this.misses = 0;
    }

    /**
     * Get cache statistics
     */
    getStats(): CacheStats {
        const total = this.hits + this.misses;
        return {
            hits: this.hits,
            misses: this.misses,
            size: this.store.size,
            hitRate: total > 0 ? this.hits / total : 0,
        };
    }

    /**
     * Remove expired entries
     */
    prune(): number {
        const now = Date.now();
        let removed = 0;

        for (const [key, entry] of this.store) {
            if (now > entry.expiry) {
                this.store.delete(key);
                removed++;
            }
        }

        return removed;
    }

    /**
     * Evict oldest entries to make room
     */
    private evictOldest(): void {
        const entriesToRemove = Math.ceil(this.options.maxSize * 0.1); // Remove 10%
        const sorted = [...this.store.entries()]
            .sort((a, b) => a[1].createdAt - b[1].createdAt)
            .slice(0, entriesToRemove);

        for (const [key] of sorted) {
            this.store.delete(key);
        }
    }

    /**
     * Update cache options
     */
    setOptions(options: Partial<CacheOptions>): void {
        this.options = { ...this.options, ...options };
    }

    /**
     * Check if caching is enabled
     */
    isEnabled(): boolean {
        return this.options.enabled;
    }
}

// Default singleton cache instance
let defaultCache: Cache | null = null;

export function getDefaultCache(options?: CacheOptions): Cache {
    if (!defaultCache) {
        defaultCache = new Cache(options);
    }
    return defaultCache;
}

export function resetDefaultCache(): void {
    defaultCache = null;
}
