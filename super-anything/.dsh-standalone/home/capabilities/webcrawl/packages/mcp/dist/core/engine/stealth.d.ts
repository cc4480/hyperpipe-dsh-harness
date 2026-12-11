import { type RemoteProvider } from "../interact/remote.js";
export interface StealthDoc {
    url: string;
    ok: boolean;
    status?: number | null;
    contentType?: string;
    body?: string;
    finalUrl?: string;
    title?: string;
    blocked?: boolean;
    error?: string;
}
export interface StealthResult {
    /** True when the entry page passed the bot check. */
    solved: boolean;
    entry: StealthDoc | null;
    docs: StealthDoc[];
    durationMs: number;
    error?: string;
    /** Set when a remote provider (e.g. Browser Use) hosted the browser. */
    provider?: RemoteProvider;
    /** Provider charge for the session in USD, when it reported one. */
    providerCostUsd?: number;
}
export interface StealthItem {
    url: string;
    /** Read as a raw document (robots.txt, sitemap XML) instead of rendering it. */
    raw?: boolean;
}
/**
 * True when a real browser can run here: our own (sandbox in prod, local
 * Playwright in dev) or a remote provider. A remote browser still needs the
 * sandbox or local Playwright to run the step script against it.
 */
export declare function stealthAvailable(): Promise<boolean>;
/** True when this fetched document is a bot check, not the real content. */
export declare function isBlockedResponse(status: number | null | undefined, body: string): boolean;
/**
 * Opens `entryUrl` in a real browser, waits for the bot check to clear, then
 * reads `items` in order through that session. One browser per call.
 */
export declare function stealthFetch(entryUrl: string, items: StealthItem[], opts?: {
    budgetMs?: number;
    solveMs?: number;
    followSitemaps?: number;
    /** Allow the paid remote provider. Off for unbilled (anonymous) runs. Default true. */
    remote?: boolean;
    /** Keep the solved session warm (sandbox left running + cookies saved) for repeat queries. */
    keepWarm?: boolean;
    /** Tier P2: egress the stealth browser through this residential proxy URL. */
    proxy?: string;
}): Promise<StealthResult>;
/** Extracts `<loc>` entries from a sitemap or sitemap index. */
export declare function parseSitemapLocs(xml: string): {
    pages: string[];
    sitemaps: string[];
};
/** Sitemap URLs declared in robots.txt. */
export declare function sitemapsFromRobots(robots: string): string[];
/**
 * Finds a blocked site's pages through one stealth session: robots.txt and the
 * usual sitemap paths, following robots-declared and child sitemaps in the same
 * session. Also returns the rendered entry page so its links count when there
 * is no sitemap.
 */
export declare function stealthDiscover(entryUrl: string, opts?: {
    budgetMs?: number;
    sitemapUrls?: string[];
    remote?: boolean;
}): Promise<{
    solved: boolean;
    sitemapPages: string[];
    sitemapsRead: string[];
    entry: StealthDoc | null;
    durationMs: number;
    error?: string;
    providerCostUsd?: number;
}>;
/** Page URLs from every readable sitemap among `docs` (robots.txt and blocked docs are skipped). */
export declare function collectSitemapPages(docs: StealthDoc[]): {
    pages: string[];
    sitemapsRead: string[];
};
