export interface BrowserEscalationResult {
    html: string;
    markdown: string;
    title: string;
    links: string[];
    statusCode: number;
    tier: "sandbox" | "cloudflare" | "browser";
}
/** True when an escalation result is still the bot check, not the page. */
export declare function isChallengeResult(html: string, markdown: string, status?: number): boolean;
/** True when a browser tier (Cloudflare Browser Rendering or Vercel Sandbox) is configured. */
export declare function browserEscalationAvailable(): boolean;
/**
 * Tier 2/3 Anti-Bot Escalation:
 * 1. Uses Cloudflare Browser Rendering `/markdown` if CF_ACCOUNT_ID + CF_API_TOKEN are set.
 * 2. Uses `@vercel/sandbox` isolated Linux microVM (with curl-impersonate / Playwright / Node TLS fetch + proxy)
 *    to bypass JA3/JA4 TLS blocks, solve JS challenges, and cache `cf_clearance` cookies per domain.
 */
export declare function escalateToSandboxOrBrowser(url: string, options?: {
    retainImages?: "all" | "none";
    timeoutMs?: number;
    /**
     * Last resort: open the page in a real browser and wait out the bot check.
     * Slow (cold start plus up to 20s solving), so only callers with a large
     * time budget should opt in.
     */
    browser?: boolean;
    browserBudgetMs?: number;
}): Promise<BrowserEscalationResult | null>;
