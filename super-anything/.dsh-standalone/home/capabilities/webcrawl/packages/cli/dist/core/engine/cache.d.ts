interface ExternalCacheDb {
    getCrawledPage(urlHash: string): Promise<{
        title: string;
        markdown: string;
        links: string[];
        structuredData?: Record<string, unknown> | null;
        statusCode: number;
        contentHash: string;
        etag?: string;
        lastModified?: string;
        crawledAt: string | Date;
        expiresAt: string | Date;
    } | null | undefined>;
    upsertCrawledPage(entry: Record<string, unknown>): Promise<unknown>;
    getCrawledSite(cacheKeyHash: string): Promise<{
        links: string[];
        source: string;
        pagesCrawled: number;
        crawledAt: string | Date;
        expiresAt: string | Date;
    } | null | undefined>;
    upsertCrawledSite(entry: Record<string, unknown>): Promise<unknown>;
}
/**
 * Registers an external L3 cache database store (e.g., Supabase Postgres in webcrawl.app cloud)
 * when the engine is consumed as an installed npm package (`webcrawl/engine/cache`).
 */
export declare function registerExternalCacheDb(db: ExternalCacheDb | null): void;
export interface CacheEntry {
    title: string;
    markdown: string;
    links: string[];
    structuredData?: Record<string, unknown> | null;
    statusCode: number;
    contentHash: string;
    etag?: string;
    lastModified?: string;
    cacheLayer?: "memory" | "disk" | "postgres";
    cachedAt: number;
    expiresAt: number;
}
export interface MapCacheEntry {
    links: string[];
    source: string;
    pagesCrawled: number;
    cacheLayer?: "memory" | "disk" | "postgres";
    cachedAt: number;
    expiresAt: number;
}
export declare const CACHE_TTL_MS: number;
export declare function sha256(content: string): string;
export declare function normalizeCacheUrl(rawUrl: string): {
    normalizedUrl: string;
    domain: string;
};
export declare function clearLocalCacheForTests(): void;
export declare function getCachedPage(url: string, retainImages: string): CacheEntry | undefined;
/**
 * 3-tier read-through lookup: L1 Memory -> L2 /tmp Disk -> L3 Postgres `crawled_pages`.
 * Promotes L3 Postgres hits back into L1 and L2 so repeat requests never re-crawl the target website.
 */
export declare function getCachedPageAsync(url: string, retainImages: string): Promise<CacheEntry | undefined>;
export declare function setCachedPage(url: string, retainImages: string, entry: Omit<CacheEntry, "expiresAt" | "cachedAt">, ttlMs?: number): void;
export declare function getCachedMap(cacheKey: string): MapCacheEntry | undefined;
/**
 * 3-tier read-through lookup for website maps/crawls: L1 Memory -> L2 Disk -> L3 Postgres `crawled_sites`.
 */
export declare function getCachedMapAsync(cacheKey: string): Promise<MapCacheEntry | undefined>;
export declare function setCachedMap(cacheKey: string, entry: Omit<MapCacheEntry, "cachedAt" | "expiresAt">, ttlMs?: number, rootUrl?: string): void;
export {};
