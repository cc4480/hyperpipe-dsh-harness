/**
 * Spawn-based impersonate fetch: one GET hop through the pinned
 * lexiforest curl-impersonate binary with a Chrome TLS/HTTP2 fingerprint.
 *
 * Redirects are NOT followed (-L off) so every hop goes through the
 * caller's SSRF guard — same contract as `rawGet` in the engine fetcher.
 */
import { ImpersonateProfile } from "./profiles.js";
export interface ImpersonateFetchResult {
    status: number;
    headers: Record<string, string>;
    contentType: string;
    /** Decompressed body bytes (the binary handles gzip/br/zstd itself). */
    body: Uint8Array;
    /** Decompressed body size in bytes (body.length) — for bandwidth accounting. */
    bytes: number;
}
export declare class ResourceTooLargeError extends Error {
    readonly bytes: number;
    readonly maxBytes: number;
    constructor(bytes: number, maxBytes: number);
}
export declare class ImpersonateUnavailableError extends Error {
    constructor(message: string);
}
export declare class ImpersonateTimeoutError extends Error {
    constructor(message: string);
}
export interface ImpersonateFetchOptions {
    /** Impersonation preset (default chrome150). */
    profile?: ImpersonateProfile;
    /** Per-request headers merged over the profile navigation set. */
    headers?: Record<string, string>;
    /** Total timeout for the spawn (default 12s). */
    timeoutMs?: number;
    /** Declared-length guard before the body is accepted. */
    maxBytes?: number;
    /**
     * HTTP(S) proxy URL (credentials embedded, `http://user:pass@host:port`).
     * Routes the hop through e.g. a residential proxy so the target sees a
     * clean egress IP while the TLS fingerprint stays a real Chrome's.
     */
    proxy?: string;
}
/** Resolved binary path or null when the tier is unavailable. Memoized. */
export declare function resolveBinary(): Promise<string | null>;
/** Pre-warm the binary (download if missing) for CLI/MCP startup. */
export declare function ensureImpersonate(): Promise<string | null>;
/** True when the binary resolved (cached or downloaded). */
export declare function isImpersonateAvailable(): Promise<boolean>;
/** Parse a `-D` header dump (all blocks; the final block wins per header). */
export declare function parseHeaderDump(dump: string): {
    status: number;
    headers: Record<string, string>;
};
/** One GET hop through curl-impersonate. Throws only on setup/size/timeout errors. */
export declare function impersonateFetch(url: string, options?: ImpersonateFetchOptions): Promise<ImpersonateFetchResult>;
