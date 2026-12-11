/**
 * Remote CDP browser providers for stealth fetches.
 *
 * A remote provider hosts the browser and hands back a CDP URL. Our step runner
 * (sandbox or local Node) connects to it over CDP, so STEP_SCRIPT runs unchanged.
 *
 * WEBCRAWL_STEALTH_PROVIDER picks one:
 * - browser-use: BROWSER_USE_API_KEY. Custom Chromium + residential proxy ($5/GB).
 * - cloudflare:  CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_BROWSER_TOKEN (Browser Rendering - Edit).
 *                Cloudflare Browser Run, $0.09 per browser hour, Cloudflare egress IPs.
 * Only the stealth path (stealthFetch) uses it; /v1/interact keeps the sandbox.
 */
export type RemoteProvider = "browser-use" | "cloudflare";
export interface RemoteSession {
    provider: RemoteProvider;
    sessionId: string;
    cdpUrl: string;
    /** Headers the CDP websocket needs (Cloudflare wants the bearer token on connect). */
    cdpHeaders?: Record<string, string>;
    startedAt: number;
}
export interface RemoteSessionCost {
    /** Provider charge for the session in USD (browser time + proxy traffic). */
    costUsd: number;
    proxyMb: number;
}
/** Cloudflare Browser Run: $0.09 per browser hour past the included hours. */
export declare const CLOUDFLARE_BROWSER_HOUR_USD = 0.09;
/** The configured remote provider, or null when stealth runs on our own browser. */
export declare function remoteStealthProvider(): RemoteProvider | null;
/** Starts a remote browser. `timeoutMs` caps how long the provider keeps it (and bills it) if we never stop it. */
export declare function startRemoteSession(opts?: {
    provider?: RemoteProvider;
    timeoutMs: number;
    fetchImpl?: typeof fetch;
}): Promise<RemoteSession>;
/** Stops the session (unused time is refunded) and returns what it cost. Never throws. */
export declare function stopRemoteSession(session: Pick<RemoteSession, "sessionId"> & Partial<Pick<RemoteSession, "provider" | "startedAt">>, opts?: {
    fetchImpl?: typeof fetch;
    now?: number;
}): Promise<RemoteSessionCost | null>;
