/**
 * Path scoping for map/crawl: restrict discovered URLs to a subpath and/or
 * include/exclude path patterns. Patterns match the URL path (+ query):
 *   "/docs"        prefix at a segment boundary ("/docs", "/docs/a", not "/docs-old")
 *   "/blog/*"      `*` matches any characters
 *   "/api/*\/v1$"  trailing `$` anchors the end
 */
export interface PathScopeOptions {
    includePaths?: string[];
    excludePaths?: string[];
    /** Default true: when the start URL has a path and no includePaths are given, stay under it. */
    restrictToSubpath?: boolean;
}
export interface PathScope {
    allows(url: string): boolean;
    /** Stable string for cache keys. */
    signature: string;
    includes: string[];
    excludes: string[];
}
export declare function buildPathScope(startUrl: string, options?: PathScopeOptions): PathScope;
