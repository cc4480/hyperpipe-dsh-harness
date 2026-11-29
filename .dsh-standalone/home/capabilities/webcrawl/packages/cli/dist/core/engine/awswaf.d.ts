/**
 * AWS WAF challenge handling (local prototype).
 *
 * `webcrawl`'s bot-check detector (`isAntiBotChallenge`) only matches
 * Cloudflare and Vercel Security Checkpoint signatures. AWS WAF serves
 * its invisible JS challenge as **HTTP 202** with an empty `<title>` and
 * none of those markers, so such pages come back as
 * `Empty page (HTTP 202)` with `blocked: false` and never reach the
 * stealth browser. This module adds the missing detection plus a local
 * stealth-routing path so those pages can be solved and read anyway.
 *
 * Detection markers are layered (no single one is proof):
 *   - status 202 (documented Challenge interstitial status)
 *   - `awsWafCookieDomainList` / `AwsWafIntegration` (documented JS API)
 *   - `aws-waf-token` cookie reference
 *   - `<div id="challenge-container">` + `/__challenge_<id>/.../challenge.js`
 *
 * The detection itself now lives in the shared detector
 * (`isAwsWafChallenge` in `./fetcher.js`, also folded into
 * `isAntiBotChallenge`); this module re-exports it and adds the local
 * stealth-routing path so challenge pages can be solved and read anyway.
 */
import { isAwsWafChallenge } from "./fetcher.js";
export { isAwsWafChallenge };
/** True when a fetch response is any known bot check (upstream detector + AWS WAF). */
export declare function isBlockedLike(html: string, status?: number): boolean;
export interface AwsWafPage {
    url: string;
    title: string;
    markdown: string;
    linksCount: number;
    cached: false;
    cacheLayer: "miss";
    structuredData: null;
    statusCode?: number;
    blocked?: boolean;
    error?: string;
    awsWaf?: boolean;
    stealth?: boolean;
}
/**
 * Opens `url` in a real local Chromium, waits out the AWS WAF challenge
 * (the interstitial reloads itself once `AwsWafIntegration.getToken()`
 * resolves), then returns the rendered page as a CrawledPage-shaped result.
 * Never fabricates content: a page still showing the challenge comes back
 * `blocked: true` with an honest error.
 */
export declare function awsWafStealthFetch(url: string, opts?: {
    timeoutMs?: number;
}): Promise<AwsWafPage>;
/**
 * Reads one page: plain TLS-impersonated fetch first; when the site answers
 * with an AWS WAF challenge (which the upstream detector misses), routes
 * through the local stealth browser instead.
 */
export declare function crawlPageWithAwsWaf(url: string, opts?: {
    bypassCache?: boolean;
    stealthTimeoutMs?: number;
}): Promise<AwsWafPage>;
