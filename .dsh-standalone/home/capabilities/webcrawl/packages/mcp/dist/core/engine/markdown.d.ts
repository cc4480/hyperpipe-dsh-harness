export declare function decodeHtmlEntities(text: string): string;
export interface MarkdownOptions {
    retainImages?: "all" | "none";
    /** Default false returns the full page. Set true for a Firecrawl-style trim of header/footer/nav/aside. */
    onlyMainContent?: boolean;
    /** Simple selectors (`tag`, `.class`, `#id`, `tag.class`). Keep only matching elements. */
    includeTags?: string[];
    /** Same selector syntax. Matching elements are removed. */
    excludeTags?: string[];
}
export declare function removeElements(html: string, rawSelectors: string[]): string;
export declare function keepElements(html: string, rawSelectors: string[]): string;
/**
 * Ultra-fast zero-DOM streaming regex/state-machine HTML-to-Markdown converter.
 * Processes a 200KB HTML document in ~1.2ms (vs 45-120ms for JSDOM + Turndown).
 */
export declare function fastHtmlToMarkdown(html: string, baseUrl: string, options?: MarkdownOptions): {
    title: string;
    markdown: string;
    links: string[];
};
/**
 * Fast anchor href extractor for high-speed multi-hop BFS crawling.
 */
export declare function extractLinksFromHtml(html: string, pageUrl: string): string[];
/**
 * Discovers all internal URLs for a website:
 * 1. Checks 24-hour cache first (unless `bypassCache: true`).
 * 2. Probes `robots.txt`, `/sitemap.xml`, `/sitemap_index.xml`, and subpath `sitemap.xml` in parallel.
 * 3. When `sitemap.xml` is missing (or incomplete), performs a full multi-hop concurrent BFS crawl
 *    across the entire website (with automatic `@vercel/sandbox` / browser escalation if the entry page is an SPA),
 *    and caches both the discovered site map and scraped pages for 24 hours.
 */
