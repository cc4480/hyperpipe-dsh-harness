export interface ScrapeOptions {
    url: string;
    formats?: Array<"markdown" | "html" | "links">;
    retainImages?: "all" | "none";
    removeSelectors?: string[];
    render?: boolean;
    timeout?: number;
    bypassCache?: boolean;
    cache?: boolean;
}
export interface ScrapeResult {
    success: boolean;
    url: string;
    title: string;
    markdown: string;
    html?: string;
    links?: string[];
    statusCode: number;
    contentHash: string;
    tier: "cache" | "static" | "sandbox" | "cloudflare" | "browser" | "impersonate" | "proxy-impersonate";
    latencyMs: number;
    error?: string;
}
export declare function getBrowserHeaders(targetUrl: string, extraHeaders?: Record<string, string>): Record<string, string>;
export declare function setDomainCookie(hostname: string, cookieHeader: string): void;
/**
 * User-Agent paired with a domain's replayed session cookies. Cloudflare's
 * `cf_clearance` (and similar bound tokens) only validate when the exact UA
 * that solved the challenge is reused, so replay sets both together.
 */
export declare function setDomainUserAgent(hostname: string, userAgent: string): void;
/**
 * True when an HTML response (with optional status) is an AWS WAF challenge
 * interstitial: a marker match proves it regardless of status; otherwise a
 * documented HTTP 202 whose payload is a `<script>`-only HTML shell with zero
 * visible text (APIs legitimately return 202 too, so status alone is not proof).
 */
export declare function isAwsWafChallenge(html: string, status?: number): boolean;
export declare function isAntiBotChallenge(html: string, status: number): boolean;
/** Transport tier that won the last fetch ladder run (for result evidence). */
export declare function lastFetchTier(): "impit-tls" | "impersonate" | "proxy-impersonate" | "fetch";
/** Bytes transferred through the residential proxy on the last ladder run (bandwidth accounting). */
export declare function lastProxyBytesCount(): number;
/**
 * Residential proxy URL from env, or null when the tier is disabled.
 * Generic: a full `WEBCRAWL_PROXY_URL` (`http://user:pass@host:port`) or the
 * split `WEBCRAWL_PROXY_USER` + `WEBCRAWL_PROXY_PWD` pair, with the gateway
 * host/port overridable via `WEBCRAWL_PROXY_HOST` / `WEBCRAWL_PROXY_PORT`.
 * `DECODO_*` equivalents are honored as a legacy fallback so existing
 * deployments keep working (their default gateway is `gate.decodo.com:7000`).
 */
export declare function residentialProxyUrl(): string | null;
/**
 * Fetches a URL using `impit` (BoringSSL Chrome 136 TLS JA3/JA4 + HTTP/2 fingerprint impersonation)sonation)
 * so Cloudflare Bot Management and Vercel Security Checkpoint treat requests as real Chrome.
 * Falls back to standard `fetch` if `impit` is unavailable on the current platform.
 * Every redirect hop is checked against the SSRF guard.
 */
export declare function fetchWithTlsImpersonation(url: string, timeoutMs?: number): Promise<{
    status: number;
    html: string;
    headers: Record<string, string>;
}>;
export interface FetchedResource {
    status: number;
    headers: Record<string, string>;
    /** Declared content type without parameters, lower-cased ("" when missing). */
    contentType: string;
    body: Uint8Array;
    /** Final URL after redirects when the transport reports it. */
    url: string;
}
export declare class ResourceTooLargeError extends Error {
    readonly bytes: number;
    readonly maxBytes: number;
    constructor(bytes: number, maxBytes: number);
}
/** Largest download accepted for any file (the per-type caps in src/parse/limits.ts are tighter). */
export declare const MAX_RESOURCE_BYTES: number;
/**
 * Binary-safe GET. Same TLS impersonation as `fetchWithTlsImpersonation`, but keeps
 * the body as bytes so PDFs, Office files, images and media survive intact.
 */
export declare function fetchResource(url: string, options?: {
    timeoutMs?: number;
    maxBytes?: number;
}): Promise<FetchedResource>;
/**
 * Detects whether an HTML response is an empty SPA shell or a Cloudflare/WAF challenge page
 * that requires headless browser / Vercel Sandbox escalation.
 */
export declare function needsBrowserEscalation(status: number, html: string, markdown: string): boolean;
