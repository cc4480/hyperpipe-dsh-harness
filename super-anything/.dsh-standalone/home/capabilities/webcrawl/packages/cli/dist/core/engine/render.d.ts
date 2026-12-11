/**
 * Generic render-provider tier (Tier R): a server-side JS-rendering provider
 * for pages the native fetch ladder cannot render (JS SPAs, challenge shells).
 *
 * Same pattern as the residential-proxy tier: the provider URL comes from
 * `WEBCRAWL_RENDER_URL` and is unset in the open-source repo — `null` disables
 * the tier entirely, so the OSS build never requires a provider. The hosted
 * webcrawl.app server sets the env (and the optional key), so cloud-mode calls
 * render JS pages through the provider while local zero-key mode degrades to
 * the `webcrawl login` prompt.
 *
 * The wire format parsed here is the de-facto standard "reader" text format
 * (`Title:` / `URL Source:` / `Markdown Content:` headers), so any compatible
 * provider works without code changes.
 */
/** Render-provider endpoint base URL, or null when the tier is disabled. */
export declare function renderProviderUrl(): string | null;
/** Optional bearer key for the render provider (hosted tier). */
export declare function renderProviderKey(): string | null;
/** Whether the render-provider tier is configured and usable at all. */
export declare function isRenderProviderEnabled(): boolean;
export interface RenderedPage {
    title: string;
    markdown: string;
    sourceUrl: string;
    warnings: string[];
}
/** Splits a reader-format response body into its header fields and markdown. */
export declare function parseRenderedResponse(body: string): {
    title: string;
    sourceUrl: string;
    markdown: string;
};
/** Test helper: clears the in-memory rate-limit window (external env untouched). */
export declare function resetRenderStateForTests(): void;
/**
 * Renders `url` through the configured render provider. Returns null when the
 * tier is disabled, rate-limited, times out, or the provider itself reports a
 * failed render — the caller then keeps its native result.
 */
export declare function renderViaProvider(url: string): Promise<RenderedPage | null>;
