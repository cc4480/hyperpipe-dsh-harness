export interface LocalEngineBackend {
    readonly baseUrl: string;
    search(p: Record<string, unknown>): Promise<Record<string, unknown>>;
    scrape(p: {
        url: string;
        formats?: Array<"markdown" | "links" | "html">;
        noCache?: boolean;
    }): Promise<Record<string, unknown>>;
    parse(p: Record<string, unknown>): Promise<Record<string, unknown>>;
    run(id: string): Promise<Record<string, unknown>>;
    map(p: {
        url: string;
        limit?: number;
        search?: string;
    }): Promise<Record<string, unknown>>;
    crawl(p: {
        url: string;
        maxPages?: number;
        extractStructured?: boolean;
    }): Promise<Record<string, unknown>>;
    extract(p: {
        url: string;
        prompt?: string;
        schema?: Record<string, unknown>;
    }): Promise<Record<string, unknown>>;
    rerank(p: {
        query: string;
        documents: Array<string | Record<string, unknown>>;
        topK?: number;
    }): Promise<Record<string, unknown>>;
    categories(): Promise<Record<string, unknown>>;
    targets(): Promise<Record<string, unknown>>;
    usage(): Promise<Record<string, unknown>>;
}
/**
 * Scrape result for a page the site refused (bot check, 403/429/503).
 * `success: false` with no markdown, so callers never mistake the block page
 * for content. Exported for unit tests.
 */
export declare function blockedScrapeResult(url: string, statusCode: number, tier: string, latencyMs: number, reason?: string): Record<string, unknown>;
/**
 * JS page whose renderer failed. `success: false` so callers never treat the
 * unrendered nav shell as content (v1.4.3 smoke test: 114 chars of nav with
 * success:true after Chrome hung on --dump-dom).
 */
export declare function jsRenderFailedResult(url: string, statusCode: number, tier: string, latencyMs: number, reason: string): Record<string, unknown>;
/** Shells shorter than this are unrendered JS / empty pages and must not be cached as content. */
export declare const MIN_CACHEABLE_MARKDOWN = 200;
/** Attach source HTML when the caller asked for the `html` format. */
export declare function withOptionalHtml(result: Record<string, unknown>, html: string | undefined, formats?: Array<"markdown" | "links" | "html">): Record<string, unknown>;
/** Structured extract payload: custom prompt/schema → only those fields, no `target` sidecar. */
export declare function extractOutputData(extracted: Record<string, unknown>, opts: {
    prompt?: string;
    schema?: Record<string, unknown>;
    target?: unknown;
}): Record<string, unknown>;
/**
 * Apply `map --filter` / `search` after discovery, then honour `-n` / `limit`.
 * Matching is a case-insensitive substring of the URL. Exported for unit tests.
 */
export declare function filterMappedLinks(links: string[], search?: string, limit?: number): string[];
export declare function createLocalEngineClient(): LocalEngineBackend;
