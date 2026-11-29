/**
 * Shared "page content looks stable" readiness helpers for JS rendering.
 *
 * Used by the local Chrome CDP path and the Playwright stealth/vm render
 * path. Static (non-JS) fetch is unaffected.
 *
 * Strategy after document load:
 *   1. Poll main-content text length and DOM size (including open shadow
 *      roots; same-origin iframes when readable).
 *   2. Treat visible loading placeholders / skeleton UI as not ready, but
 *      allow legitimately tiny pages and real articles that merely mention
 *      "loading".
 *   3. Return once content is stable for a short window (~500ms), or when
 *      the hard overall cap is hit so never-settling pages cannot hang.
 */
/** How long main content must stay unchanged before we call it ready. */
export declare const CONTENT_STABLE_MS = 500;
/**
 * After content has grown at least once, require a longer quiet window so
 * staggered chunk fetches (e.g. 1s apart) are not cut off mid-stream.
 */
export declare const CONTENT_STABLE_AFTER_GROWTH_MS = 1500;
/** Poll interval while waiting for content to settle. */
export declare const CONTENT_POLL_MS = 120;
/**
 * Hard cap on the post-load readiness wait. Kept well under the default
 * Chrome page budget (18s) so a hung SPA cannot burn the whole attempt.
 * Override via `maxWaitMs` on the browser expression builder.
 */
export declare const CONTENT_READY_MAX_WAIT_MS = 10000;
/** Soft floor: short pages without loading UI may still be ready. */
export declare const CONTENT_MIN_TEXT_LEN = 40;
/** Meaningful growth thresholds (ignore tiny clock/ticker updates). */
export declare const CONTENT_TEXT_GROWTH = 24;
export declare const CONTENT_ELEM_GROWTH = 3;
/**
 * True when visible text still looks like a loading shell rather than real
 * page content. Exported for unit tests. `hasVisibleLoadingUi` should reflect
 * whether a visible skeleton/spinner is present in the live DOM.
 */
export declare function looksLikeLoadingPlaceholder(text: string, opts?: {
    minTextLen?: number;
    hasVisibleLoadingUi?: boolean;
}): boolean;
export interface ContentReadySnapshot {
    html: string;
    title: string;
    textLen: number;
    readyState: string;
    elemCount: number;
    loading: boolean;
}
export interface ContentReadyOptions {
    /** Overall post-load wait cap in ms (default CONTENT_READY_MAX_WAIT_MS). */
    maxWaitMs?: number;
    stableMs?: number;
    pollMs?: number;
    minTextLen?: number;
}
/**
 * Page-side function returning the document HTML. Uses native `outerHTML`
 * (correct escaping, void elements, attributes) and only splices in open
 * shadow-root / same-origin iframe content, inside marker wrappers, when any
 * exist. Shared by the readiness wait and the CDP fallback snapshot.
 */
export declare const SERIALIZE_DOC_FN: string;
/**
 * Async function source evaluated inside the page (CDP Runtime.evaluate or
 * Playwright page.evaluate). Takes maxWaitMs as its sole argument.
 */
export declare const WAIT_FOR_CONTENT_READY_FN: string;
/** Build a `(async (maxWaitMs) => ...)(N)` expression for CDP evaluate. */
export declare function buildWaitForContentReadyExpression(maxWaitMs: number): string;
/**
 * Decide whether a polled snapshot is ready. Node-side mirror of the
 * browser loop exit condition, used by unit tests.
 */
export declare function isContentReadySnapshot(snap: ContentReadySnapshot, prev: ContentReadySnapshot | null, opts: {
    quietMs: number;
    stableMs: number;
    minTextLen?: number;
    loadingUi?: boolean;
}): boolean;
