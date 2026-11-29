import type { BrowserContext } from "playwright-core";
import type { Request as Hop } from "./spec.js";
import type { CaptureResult, Exchange, StoredCookie, TriggerStep } from "./types.js";
/** Another process holds api-anything's browser profile. */
export declare class ProfileInUse extends Error {
    constructor(dir: string, message?: string);
}
/** A page that did not load (a timeout, a network error): nothing it would have sent was seen. */
export declare class PageUnreachable extends Error {
    constructor(message: string);
}
/**
 * Resolve the browser to launch. `API_ANYTHING_BROWSER` is the escape hatch that also covers
 * browsers outside the list: a name ("brave", "Chrome", "microsoft edge") picks one of the
 * named ones, and a path (e.g. a portable build) picks whatever it points at. Without the
 * variable, the first installed browser in the list's order. Returns undefined when nothing is
 * found, so callers skip cleanly (the plain-HTTP tier needs no browser).
 */
export declare function browserChoice(): {
    name: string;
    bin: string;
} | undefined;
/** Checked up front so callers can skip cleanly. An attached browser counts: attaching says what is wrong with it. */
export declare const browserAvailable: () => boolean;
/**
 * The user agent a headless browser is given. Asking it means starting it once more (most of a
 * cold call's time), so the answer is kept under the home, by the binary's path, modification
 * time and size: an update changes those, and then, or when the file cannot be read, it is
 * asked again.
 */
export declare function headlessUserAgent(): Promise<string>;
/**
 * The process-wide persistent context. A different profileDir or headless mode closes the old one
 * first, since Chrome locks a profile to one running instance. With API_ANYTHING_CDP it is a context
 * of api-anything's own in the attached browser instead, whatever the profileDir and mode.
 */
export declare function openBrowser({ profileDir, headless, }: {
    profileDir: string;
    headless?: boolean;
}): Promise<BrowserContext>;
/**
 * Attached: take `site`'s cookies out of api-anything's context in the browser, if one is open
 * (`logout`). A run being seeded is let finish first, so nothing it puts in comes after. The user's
 * own context is not touched.
 */
export declare function forgetAttachedSite(site: string): Promise<void>;
/**
 * Close the shared context. Call it before a normal exit: an open context keeps the event loop
 * alive. On signals and hard exits Playwright kills the Chrome it launched by itself.
 */
export declare function closeBrowser(): Promise<void>;
/**
 * Close the browser now if no call is using it, and wait for it to exit. A host plans from the profile on
 * disk, which a running browser locks (so plans fail closed to signed in) and has not flushed.
 */
export declare function closeIdleBrowser(): Promise<void>;
/** The profile's current cookies for url's site: the cheap auth refresh, no page load. */
export declare function profileCookies({ url, profileDir, }: {
    url: string;
    profileDir: string;
}): Promise<StoredCookie[]>;
/** Put imported cookies into api-anything's own Chrome profile, so tier 2/3 and heals are logged in too. */
export declare function addCookiesToProfile(cookies: StoredCookie[], profileDir: string): Promise<void>;
/**
 * Clear one site from the profile: the cookies of any host under the registrable domain `site`, then
 * what its pages stored (localStorage, IndexedDB, caches, service workers) for the https and http
 * origins of the domain, its www. host, every host those cookies were on, and `origins` under it (a
 * port is part of an origin, and no cookie names one). Throws when the cookies could not be cleared;
 * answers whether the storage was.
 */
export declare function clearProfileSite(site: string, profileDir: string, origins?: string[]): Promise<boolean>;
/**
 * Who opened each tab of a browser, kept on a DevTools session of the browser itself. That session
 * outlives every page, so a tab can be asked about, and closed, after the tab that opened it is
 * gone; and the record is kept as tabs appear, since the browser forgets who opened a tab once the
 * opener is closed (as does Playwright's opener()). It holds open tabs only: when one closes, the
 * tabs it opened pass to the tab that opened it, so ancestry survives without the dead.
 */
interface Tabs {
    /** each open tab that another tab opened, with that tab (or, once it closed, the one that opened it) */
    openerOf: Map<string, string>;
    /** called whenever a tab closes */
    watchers: Set<() => void>;
    /** resolves with every tab the browser has now in the record */
    sync(): Promise<void>;
    /** close a tab, whether or not Playwright has a page for it */
    close(targetId: string): Promise<unknown>;
}
export declare function tabsOf(ctx: BrowserContext): Promise<Tabs>;
/** One event stream a page is receiving, as its DevTools session reports it. */
export interface Streaming {
    url: string;
    method: string;
    chunks: Buffer[];
    bytes: number;
    /** when its response came, and when the last piece carrying a field did (stream.ts carriesField) */
    start: number;
    last: number;
    ended: boolean;
    /** the browser answered the ask to stream it, with what it had buffered: before that, an end says nothing */
    ready: boolean;
    /** the browser would not hand its body over as it streams: Playwright's own read is the fallback */
    unread?: boolean;
    /** taken by an exchange */
    claimed?: boolean;
}
/**
 * Keep a piece of a stream up to `MAX_BODY_BYTES`, and answer the part kept: a piece that crosses the
 * cap keeps what came before it, and the stream is marked as past the cap (`bytes` infinite) from then on.
 */
export declare function keepPiece(s: Streaming, buf: Buffer): Buffer;
/**
 * Read a tapped stream until it ends or a bound (stream.ts) stops it, or `stop` resolves (the run is
 * done with it), or `until`, the run's deadline, comes. The body is what arrived, the bound its
 * `truncated`; undefined when the browser would not stream it after all.
 */
export declare function readTapped(s: Streaming, until: number, stop: Promise<unknown>): Promise<{
    body: string;
    truncated?: string;
} | undefined>;
export interface TriggerOptions {
    url: string;
    steps?: TriggerStep[];
    /** open this page first, then reach `url` by an in-app navigation so SPAs fire their XHRs */
    softFrom?: string;
    headless?: boolean;
    profileDir: string;
    /**
     * requests it matches are aborted before leaving the browser (in any tab the run opens) and
     * recorded with aborted:true; `acting` is true once the page has loaded and the steps run, and
     * false again while the page is a bot challenge's interstitial (its own verify POSTs must go
     * through, or it never reloads). A WebSocket message the page sends is asked as resourceType
     * "websocket", method "SEND". For a hop of a redirect, `via` is the request its chain started from.
     */
    intercept?: (e: Exchange, acting: boolean, via?: Exchange) => boolean;
    /**
     * the op's own request: the run waits for one to answer (up to the budget), then ends after a
     * short settle instead of waiting for the whole page to go quiet
     */
    match?: (e: Exchange) => boolean;
    /**
     * whether to accept a confirm() a page of the run shows once its steps run (`step`: the step
     * running, -1 before the first). Without it, and before the steps or after the run, a confirm is
     * dismissed. Alerts and prompts are always dismissed, and leaving a page (beforeunload) accepted.
     */
    confirm?: (a: {
        message: string;
        origin: string;
        step: number;
    }) => boolean;
    /** extra wait after the network first goes quiet (default 300) */
    settleMs?: number;
    /** overall budget; also the per-action Playwright timeout (default TRIGGER_BUDGET_MS) */
    timeoutMs?: number;
    /** attached (API_ANYTHING_CDP) only: the stored cookies the run may carry, put into api-anything's context first */
    jar?: StoredCookie[];
}
/**
 * A run's whole budget: the browser's start, the page's load, a challenge's wait and the steps. The
 * bundled specs' step waits add up to 7 s at most, and a test holds every one of them to a third of this.
 */
export declare const TRIGGER_BUDGET_MS = 30000;
/** Whether a failed load of `url` says another navigation to that same address interrupted it. */
export declare function takenOver(message: string, url: string): boolean;
/** Load the trigger in the browser and return every exchange it caused, with bodies and cookies. */
export declare function runTrigger(o: TriggerOptions): Promise<CaptureResult>;
/** "at steps[1]", or before the first step */
export declare const atStep: (step: number) => string;
/**
 * Why a run stopped waiting, in a line for a failure's reason: how the wait ended, where the page
 * was (origin and path: a query can carry a token) and its document's status, the requests still
 * open, and the dialogs it showed with their answers. Never page text or a cookie or header value.
 */
export declare function waitReport(c: CaptureResult): string;
export interface PageFetchResult {
    status: number;
    headers: Record<string, string>;
    body: string;
    url: string;
    ms: number;
    /** the first answer was a redirect */
    redirected?: boolean;
    /** the body is the part of an event stream read before a bound: why it stopped (stream.ts) */
    truncated?: string;
}
/** Tier 2: fetch() from inside a page on the site origin, so TLS, cookies and sec-fetch are the browser's own. */
export declare function pageFetch(o: {
    origin: string;
    url: string;
    method: string;
    headers: Record<string, string>;
    body?: string;
    profileDir: string;
    headless?: boolean;
    timeoutMs?: number;
    /**
     * a read: when the origin page navigates mid-fetch (its own challenge or redirect destroys the
     * context), wait for it to load and fetch once more. A write is never resent: it may have left.
     */
    retryOnNavigation?: boolean;
    /**
     * The request a redirect asks for next, or a throw refusing it. The page takes one hop at a time
     * so that this is asked about each: left to itself, a page's fetch() follows a redirect to
     * another origin with every header and the body. `taken`: the redirects before this one, for
     * the caller's limit. Without it no redirect is followed, and the redirect itself is the answer.
     */
    redirect?: (from: Hop, status: number, location: string, taken: number) => Hop | Promise<Hop>;
    /** "omit": send none of the profile's cookies (someone else's spec, a request that may change something) */
    credentials?: "include" | "omit";
    /** waits for the site's send slot, once Chrome is up: its start overlaps the wait */
    pace?: () => Promise<void>;
    /** attached (API_ANYTHING_CDP) only: the stored cookies the fetch may carry, put into api-anything's context first */
    jar?: StoredCookie[];
}): Promise<PageFetchResult>;
/**
 * Open `url` headed so the user can sign in. Resolves when they close the window or press Enter
 * in the terminal; what counts as logged in is the caller's call. Returns the site's cookies as the
 * window opened, before the page loaded; once it had loaded (`loaded`, `markLoaded`; the last read
 * before the window ended, when it ended first); and as it closed. Attached (API_ANYTHING_CDP), the window
 * is a tab of api-anything's own context in that browser, started with `jar`, and its cookies are
 * that context's alone; the browser going away while it is open throws AttachError. `signal` ends the
 * window as Enter does, then closes it (the MCP server's cap): its own pages, nothing else.
 */
export declare function login({ url, profileDir, waitForEnter, jar, signal, }: {
    url: string;
    profileDir: string;
    waitForEnter?: boolean;
    /** attached only: the stored cookies the window starts with, as api-anything's own profile would hold them */
    jar?: StoredCookie[];
    signal?: AbortSignal;
}): Promise<{
    opened: StoredCookie[];
    loaded: StoredCookie[];
    closed: StoredCookie[];
}>;
export {};
