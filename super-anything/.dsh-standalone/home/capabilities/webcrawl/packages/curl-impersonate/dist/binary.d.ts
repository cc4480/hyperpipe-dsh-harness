/**
 * Binary acquisition for @webcrawl/curl-impersonate.
 *
 * Resolves a pinned lexiforest/curl-impersonate binary for the current
 * platform, downloading it on first use into a cache dir. All failures
 * degrade to `null` (tier unavailable, caller falls back) — never throw
 * into the fetch path.
 *
 * Resolution order:
 *   1. WEBCRAWL_IMPERSONATE_BIN env var (path to a curl-impersonate binary)
 *   2. Cached binary under <cacheRoot>/webcrawl-impersonate/v2.3.2/<asset>/
 *   3. First-use download from the pinned GitHub release asset (sha256-verified)
 */
export declare const IMPERSONATE_VERSION = "v2.3.2";
/** Asset name (without `curl-impersonate-v2.3.2.` prefix) -> sha256. */
export declare const ASSET_SHA256: Record<string, string>;
/** Node platform/arch -> release asset name. Null when unsupported. */
export declare function assetForPlatform(platform?: string, arch?: string): string | null;
export declare function binaryCachePath(asset: string): string;
/**
 * Resolve the impersonate binary path, downloading on first use.
 * Returns null when unavailable — never throws.
 */
export declare function ensureBinary(): Promise<string | null>;
/** Synchronous availability probe (CLI startup, no network). */
export declare function isBinaryCached(): boolean;
/** Best-effort liveness check: binary runs and reports a version. */
export declare function isBinaryHealthy(path: string): boolean;
