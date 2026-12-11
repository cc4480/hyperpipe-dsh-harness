import { extractHtml } from "./extract.js";
import type { Operation, ResponseSpec } from "./spec.js";
export type Class = "ok" | "drift" | "auth" | "rate" | "blocked" | "input" | "error";
export interface Classified {
    class: Class;
    reason: string;
    /**
     * drift: the response came back fine but without the data (extract path, selector or embedded
     * JSON missing). blocked: a bare 403 with no wall or login markers, which is also how a site
     * refuses one entity ("This profile can't be accessed"). Bad args look the same either way, so
     * the caller checks the example args before healing or climbing tiers.
     */
    missing?: boolean;
    /**
     * the server says it failed (a 5xx, or an error status in the body standing for one), or a call
     * could not reach it: nothing is learned about the request
     */
    server?: boolean;
    /** rate: how long the server's Retry-After asks the caller to wait */
    retryAfterMs?: number;
    /** a write's 2xx whose answer says plainly that the service refused it: it did not run */
    rejected?: boolean;
    /**
     * the address of a same-site page the request was redirected to instead of its data (a consent,
     * terms or "verify it's you" step), for a human to finish in the browser
     */
    unfinished?: string;
    /** with `unfinished`: the page is the site's cookie-consent step (`consentStep`) */
    wall?: "consent";
    /**
     * drift: picked fields the learned shape typed, which no item carries now, or none with that type.
     * The rest of the data is there: `judge` extracts it, for a call whose example args still carry them.
     */
    lost?: string[];
}
export interface Observed {
    status: number;
    headers: Record<string, string>;
    body: string;
    /** final URL after redirects, when known */
    url?: string;
    /** the first answer was a redirect, followed to `url`; false when the transport knows it was not */
    redirected?: boolean;
    /** the body is the part of an event stream read before a bound: why the read stopped (stream.ts) */
    truncated?: string;
}
/**
 * A sign-in form: a password field next to a username field, a current-password hint, or a form posting to a login path.
 * The whole body is read, since the form may sit deep in a large page, one input or form tag at a time (`tagsOf`).
 */
export declare function signInForm(body: string): boolean;
/** The URL's path is a sign-in page's, whether it was asked for or redirected to. */
export declare function loginPath(url: string): boolean;
/**
 * The bot wall this response is, if any ("Cloudflare challenge page (HTTP 403)"). A real HTML page
 * may mention recaptcha; challenge pages are small, non-2xx, or where data was expected.
 * `hasData`: the op's recipe finds its data on this page. A title alone ("Robot check-in: how our
 * warehouse robots work") is then an ordinary page; a vendor's interstitial markers still count.
 */
export declare function botWall(r: Observed, wantsJson?: boolean, hasData?: () => boolean): string | undefined;
type HtmlRecipe = NonNullable<Operation["response"]["html"]>;
/** Items with a field found: a selector renamed under every field leaves items holding nothing. */
export declare function htmlFinds(recipe: HtmlRecipe, items: ReturnType<typeof extractHtml>): boolean;
/**
 * Why this is a results page with no results, or undefined when nothing shows it is one: the recipe's
 * `empty` element is shown on the page, or the items' container is on the page and holds nothing of
 * the items' tag (any element, when the selector names no tag). Items there under another class are
 * a renamed selector (drift), not zero results.
 */
export declare function emptyResults(body: string, recipe: {
    items: string;
    empty?: string;
}): string | undefined;
/** The longest wait a Retry-After is taken at: a huge one would be Infinity, which JSON sends as null. */
export declare const MAX_RETRY_AFTER_MS: number;
/** " (retry after 120 s)" and its wait in ms, from a Retry-After header in seconds or as an HTTP date. */
export declare function retryAfter(headers: Record<string, string>, now?: number): {
    text: string;
    ms?: number;
};
/**
 * `landed` is the visitor's cookie-consent step of the site `asked` is on, reached instead of it: a
 * page of the same site (consent.<site> is the same site) at another address, with no sign-in form or
 * sign-in wording, whose host label or path segment names a consent step, or which says what a
 * consent page says and holds an address of the site to go back to. No site's own name is known here.
 */
export declare function consentStep(asked: string, landed: string, body: string): boolean;
/** What a read that ended on the site's cookie-consent step at `url` is told. */
export declare const consentReason: (url: string) => string;
/**
 * `page`, reached at `landed` instead of `asked`, is the site's cookie-consent step: a 2xx that is no bot
 * challenge and passes `consentStep`. Every tier asks this, so one page gets one verdict: a page at a
 * consent address stands where the data was expected, so a challenge's markers count at any size there
 * (`botWall`'s `wantsJson`), whatever the op's format.
 */
export declare function consentPage(asked: string, landed: string, page: Observed): boolean;
/** The op holds a credential or was learned signed in: a page it is sent to instead is the account's to finish. */
export declare const signedInRead: (op: Operation) => boolean;
/** A path as the learned shape keys it: `a[0].b` and `a[*].b` -> `a[].b`, `a["x.y"]` -> `a.x.y`. */
export declare const shapeKey: (path: string) => string;
/** A learned shape key relative to the extract path's target; undefined outside it. */
export declare function underTarget(extract: string | undefined, k: string): string | undefined;
/** The learned shape's entries for the picked fields: their names are in the pick already. */
export declare function pickedShape(res: ResponseSpec): Record<string, string> | undefined;
export declare function classify(op: Operation, r: Observed): Classified;
export interface Judged extends Classified {
    /** extracted and picked; when ok, or drift with `lost` */
    data?: unknown;
    /** the next page's cursor or number, from `paging.next` in the whole answer; only when ok */
    nextPage?: string | number;
    /** true with a nextPage; false when the answer says there is none (null, "" or false there) */
    hasMore?: boolean;
    /** the data is from the part of an event stream read before a bound; see Observed.truncated */
    truncated?: string;
}
/** classify, then extract when ok. Never throws: a bad selector or regex in the spec is an error. */
export declare function judge(op: Operation, r: Observed): Judged;
export {};
