/**
 * Stealth session reuse: warm-sandbox registry, cookie-replay state and the
 * JS-challenge memo.
 *
 * A solved bot check (AWS WAF, Cloudflare, Vercel checkpoint) leaves behind a
 * valuable session: the sandbox's egress IP, its User-Agent and the cleared
 * cookies. Instead of throwing that away with the sandbox, this module keeps:
 *   - a warm registry (domain -> sandboxId + UA + cookies) so the next query
 *     reconnects to the still-running sandbox (`Sandbox.get`) instead of
 *     cold-booting and re-solving;
 *   - the cookie header for replay on the lightweight TLS-impersonated tier
 *     (works only where the provider does not bind tokens to the solver IP —
 *     Cloudflare's `cf_clearance` does; AWS WAF's 300 s immunity may not);
 *   - a memo of domains known to serve JS challenges, so the useless
 *     curl-sandbox tier is skipped for them.
 *
 * Everything is in-memory by default; `registerExternalSessionStore` plugs in
 * persistence (Postgres in the hosted app) so warm sessions survive across
 * serverless instances. A registered store is always optional: every call
 * degrades gracefully when it is unavailable.
 */
/** A solved stealth session kept for reuse. */
export interface WarmSession {
    domain: string;
    sandboxId: string;
    userAgent: string;
    /** `Cookie:` header value for the solved session (UA-paired: replay both or neither). */
    cookieHeader: string;
    /** Epoch ms after which the entry is stale. */
    expiresAt: number;
}
export interface ExternalSessionStore {
    getWarmSession(domain: string): Promise<WarmSession | null>;
    saveWarmSession(session: WarmSession): Promise<void>;
    deleteWarmSession(domain: string): Promise<void>;
    markDomainChallenged(domain: string): Promise<void>;
    isDomainChallenged(domain: string): Promise<boolean>;
    /** Optional persistence for the residential-proxy memo (Tier P1). */
    markDomainProxyNeeded?(domain: string): Promise<void>;
    isDomainProxyNeeded?(domain: string): Promise<boolean>;
    /** Optional persistence for the render-provider memo (Tier R). */
    markDomainRenderNeeded?(domain: string): Promise<void>;
    isDomainRenderNeeded?(domain: string): Promise<boolean>;
}
/** How long a solved session is offered for warm reconnect / cookie replay. */
export declare const WARM_TTL_MS: number;
/** VM `timeout` headroom set at Sandbox.create so a warm sandbox outlives its registry TTL. */
export declare const WARM_SANDBOX_TIMEOUT_MS: number;
/** Cap on concurrently warm sandboxes; LRU entries beyond the cap are evicted. */
export declare const WARM_CAP = 4;
/** How long a domain stays on the JS-challenge memo. */
export declare const CHALLENGE_MEMO_TTL_MS: number;
/** How long a domain stays on the residential-proxy memo (Tier P1). */
export declare const PROXY_MEMO_TTL_MS: number;
/** How long a domain stays on the render-provider memo (Tier R). */
export declare const RENDER_MEMO_TTL_MS: number;
export declare function registerExternalSessionStore(store: ExternalSessionStore): void;
export interface CookieLike {
    name: string;
    value: string;
    domain?: string;
    path?: string;
    expires?: number;
}
/** Serializes captured browser cookies into a `Cookie:` header value (drops expired). */
export declare function cookieHeaderFrom(cookies: CookieLike[]): string;
/** Best-available warm session for a domain (in-memory first, then the external store). */
export declare function getWarmSession(domain: string): Promise<WarmSession | null>;
/**
 * Registers a solved session as warm. Returns the sandboxIds evicted by the
 * cap — the caller must stop those sandboxes so idle compute does not linger.
 */
export declare function saveWarmSession(session: WarmSession): Promise<string[]>;
export declare function deleteWarmSession(domain: string): Promise<void>;
/** Marks a domain as known to serve JS challenges (skips the curl tier next time). */
export declare function markDomainChallenged(domain: string): Promise<void>;
export declare function isDomainChallenged(domain: string): Promise<boolean>;
/**
 * Marks a domain as needing the residential-proxy tier (Tier P1): every
 * datacenter egress attempt is blocked by IP reputation (DataDome et al), so
 * future ladder runs skip straight to the proxy hop.
 */
export declare function markDomainProxyNeeded(domain: string): Promise<void>;
export declare function isDomainProxyNeeded(domain: string): Promise<boolean>;
/**
 * Marks a domain as needing the render-provider tier (Tier R): the native
 * fetch ladder passes the bot check but the page's content only appears after
 * JS renders, so future runs skip the ladder and go provider-first.
 */
export declare function markDomainRenderNeeded(domain: string): Promise<void>;
export declare function isDomainRenderNeeded(domain: string): Promise<boolean>;
/** Test helper: resets all in-memory state (external stores are untouched). */
export declare function resetSessionStateForTests(): void;
