import { siteOf } from "./domain.js";
import type { StoredCookie } from "./types.js";
export interface Session {
    cookies: StoredCookie[];
    /** values of session: refs (auth/anti-bot headers), refreshed by every capture */
    values: Record<string, string>;
    /**
     * The host of the request each value was captured from. A session: ref resolves only for a request
     * to that host, so a spec cannot send a value to a host of its choosing, a sibling on the same
     * site included. A value from before the field has none and is sent as before; `pull` drops those,
     * since a pulled spec is someone else's.
     */
    valueHosts?: Record<string, string>;
    /**
     * What a learn classified each name in `values` as. A save-time scan skips a "setting"; a name with
     * no entry, one a file written before the field or a refused add left behind, is scanned like a
     * credential until a learn classifies it. "credential" is sticky: no later learn downgrades one, and
     * every write records here what the scan keeps (`recordProtection`), so no rotation undoes it.
     */
    kinds?: Record<string, "setting" | "credential">;
    /**
     * The origins this site's saved operations send to or open, recorded with each save and never
     * dropped. A value equal to one is no credential (`besideOrigins`), so no write records a setting as
     * one for it.
     */
    origins?: string[];
    /**
     * Filled trigger page URLs of this site's saved operations, recorded with each save and never
     * dropped (`besideOrigins`), so subsequent session writes preserve trigger-page exemptions for
     * stored settings.
     */
    pages?: string[];
    /** where the cookies came from: "<browser>:<profile>" (import), "window", or "file"; drives self-heal re-import */
    source?: string;
    /**
     * The browser imports a person approved for this site: each a registrable domain and the profile
     * ("chrome:Profile 1") its cookies may be read from with no question again. Absent in a file
     * written before the field (`importApprovals` in login.ts migrates it).
     */
    imports?: ImportApproval[];
    /**
     * The names, never the values, of the cookies a signed-out visit to the site is given (`knownGuests`,
     * saved by a login). A framework hands every visitor a `laravel_session` or an `_app_session`, so a name here
     * is no evidence of a sign-in.
     */
    guestCookies?: string[];
    updatedAt?: string;
}
export interface ImportApproval {
    domain: string;
    source: string;
}
export declare const home: () => string;
/**
 * Site names become file names; refuse anything that could leave the directory. Lower-cased, so
 * "EDGE" and "edge" are one site on every file system (and share one state).
 */
export declare function safeName(name: string): string;
export declare function ensureDir(dir: string): void;
/** Atomic write with 0600 (writeFile's mode is ignored for an existing file, hence the chmod). */
export declare function writePrivate(file: string, text: string): void;
/**
 * The error for a file that is not JSON. The parser's own message can quote the text it failed on,
 * and a session file's text holds live values, so only the path is named.
 */
export declare function corruptFile(file: string): Error;
export declare function readJson<T>(file: string, fallback: T): T;
/** How long `withLock` waits: past a holder's save, which can wait 15 s on the key store. Tests shorten it. */
export declare const lockWait: {
    ms: number;
};
/**
 * Run fn holding the lock beside `file` (lock.ts), so a read-modify-write in one process never drops
 * another process's update. Throws `LockBusy` without running fn when another process holds it for
 * all of `waitMs`. Re-entrant within a process: fn may lock the same file again.
 */
export declare function withLock<T>(file: string, fn: () => T, waitMs?: number): T;
/** `withLock` that answers undefined instead of throwing when fn did not run. */
export declare function tryLock<T>(file: string, fn: () => T, waitMs?: number): {
    value: T;
} | undefined;
export declare const CAPTURE_TTL_MS: number;
/**
 * Captures hold every response body and the run's cookie values, and one page can be tens of MB:
 * keep the newest 20, none older than 24 h. Runs after each new capture.
 */
export declare function pruneCaptures(now?: number): void;
export declare const sessionFile: (site: string) => string;
export declare function loadSession(site: string): Session;
/**
 * Every write of the session file goes through here, so the protection a scan found is never lost.
 * It returns what it wrote: a caller that goes on scanning with the session it passed in would use
 * kinds the seal has already overruled, and save a spec this file's own kinds refuse. `urls`: those of
 * an operation being learned, whose origins count as the site's own for this write only.
 */
export declare function saveSession(site: string, s: Session, urls?: (string | undefined)[], pages?: readonly string[]): Session;
/** Called by `logout` under the site's session lock: from now, nothing begun before it writes the site back. */
export declare function recordLogout(site: string, at?: number): void;
/** `site` was logged out at or after `since`, in this process or another. */
export declare const loggedOutSince: (site: string, since: number) => boolean;
/**
 * Merge a browser run's cookies and session values into the stored session and save it. `captured`:
 * the values, and the URL of the request they were sent in, whose host each is bound to.
 */
export declare function mergeCapture(site: string, cookies: StoredCookie[], captured?: {
    from: string;
    values: Record<string, string>;
}, 
/**
 * a learn's classification of `values`, and the URLs its operation sends to or opens; without one a
 * name whose value changed is unclassified again
 */
learned?: {
    settings: string[];
    urls?: (string | undefined)[];
    pages?: readonly string[];
}, now?: number, 
/**
 * `since`: when the run these came from began. A logout of the site since then (by any process) wins:
 * nothing is written, and the session is answered as it is.
 */
o?: {
    since?: number;
}): Session;
/**
 * Delete the values that have no host to go back to (from before `valueHosts`), before a spec
 * someone else wrote uses this session: such a value would go wherever its request points. The next
 * trigger run captures them again, bound.
 */
export declare function dropUnbound(site: string): void;
/** The same filter as dropUnbound, without changing the session or writing a file. */
export declare function boundSession(s: Session): Session;
/** The session with `<name>` in place of every cookie and value: a request built with it is safe to show. */
export declare function placeholders(s: Session): Session;
/** Record the origins and filled trigger pages of an operation just saved (`Session.origins`, `Session.pages`). */
export declare function recordOrigins(site: string, urls: (string | undefined)[], triggerPages?: readonly string[]): void;
/** RFC 6265 domain/path/secure/expiry matching, longest path first. */
export declare function cookiesFor(cookies: StoredCookie[], url: string, now?: number): StoredCookie[];
export declare function cookieHeaderFor(cookies: StoredCookie[], url: string, now?: number): string;
export { siteOf };
/**
 * Value for a cookie: ref. Prefers a cookie that would be sent to url; else one from the same site
 * (page JS on www.site.com echoes its cookies to api.site.com), never another site's, a Secure
 * cookie only over https, and never an HttpOnly one: no page script can read that to echo it, and
 * a host-only session cookie would otherwise reach every other host of its site.
 */
export declare function cookieValue(cookies: StoredCookie[], name: string, url?: string, now?: number): string | undefined;
/** One Set-Cookie line, scoped per RFC 6265 to the URL that set it; undefined if it may not be set there. */
export declare function parseSetCookie(line: string, url: string, now?: number): StoredCookie | undefined;
/**
 * Whether `c`, set by the answer of `setBy`, may not enter `jar` (RFC 6265bis 5.7): a plain-http answer
 * sets no Secure cookie and no `__Secure-`/`__Host-` name, and never replaces, deletes or shadows a live
 * Secure cookie of its name that the jar holds for a domain above or below its own. The path is not
 * compared, so a longer one cannot be sent ahead of it. Loopback counts as secure, as in `cookiesFor`.
 */
export declare function insecureSet(jar: StoredCookie[], c: StoredCookie, setBy: string, now?: number): boolean;
/** Parse a raw Cookie header ("a=1; b=\"x\"") into a name -> value map. */
export declare function parseCookieHeader(raw: string): Record<string, string>;
export declare const AUTH_COOKIE: RegExp;
/**
 * The live cookies that show a sign-in: the pinned `loginCookies`; else auth-looking ones whose name a
 * signed-out visitor is not also given (`guest`), since a name every visitor gets proves nothing.
 */
export declare function signInCookies(cookies: StoredCookie[], loginCookies?: string[], guest?: string[], now?: number): StoredCookie[];
/**
 * Cookies a page sets on every visit without asking the visitor anything: analytics, advertising,
 * session replay, Google's signed-out preference cookies, CSRF tokens. None carries an account, and
 * none is a visitor's answer to the page. Analytics scripts set many of these from page script, where
 * a cookie-less probe never sees them. By vendor, never a site's own name: Google Analytics (and its
 * older __utm*), Google Ads, Meta, Matomo, Hotjar, Segment, Microsoft Clarity and Ads, HubSpot,
 * Pinterest, TikTok, Snap, Reddit, X, LinkedIn's Insight tag, Quantcast, Criteo, Stripe's fraud ids,
 * Datadog RUM, Adobe Analytics and Experience Cloud, Amplitude, Mixpanel, Heap, FullStory,
 * LogRocket, Mouseflow, Crazy Egg, Yandex Metrica, Optimizely and VWO. HubSpot's are named one by
 * one: its `__hsmem` is a member's sign-in; Segment's `ajs_user_id` names a user and stays out. No
 * list can be whole: a tracker missing here is kept by the window, which then says it cannot tell
 * (`keptNote`).
 */
export declare const UNASKED_COOKIE: RegExp;
/** Cookies that record a visitor's answer and carry no account: a cookie consent, a cleared bot check. */
export declare const ANSWER_COOKIE: RegExp;
/**
 * Cookies every visitor is given, signed in or not, that carry no account (`UNASKED_COOKIE` and
 * `ANSWER_COOKIE`). Only positive evidence belongs here: never a login cookie (Google's SID, HSID,
 * SSID, APISID, SAPISID and __Secure-*PSID* stay out).
 */
export declare const ANONYMOUS_COOKIE: RegExp;
/**
 * Whether a cookie of this name may carry the user's account. A name is anonymous only on positive
 * evidence (`ANONYMOUS_COOKIE`, or a name a signed-out visit to the site is given, `guest`); an unknown
 * name may carry one, and a pinned login name always does.
 */
export declare function mayCarryAccount(name: string, loginCookies?: string[], guest?: string[]): boolean;
/** The live, non-empty cookies that may carry the user's account (`mayCarryAccount`). */
export declare function accountCookies(cookies: StoredCookie[], loginCookies?: string[], guest?: string[], now?: number): StoredCookie[];
export declare function loggedIn(cookies: StoredCookie[], loginCookies?: string[], guest?: string[], now?: number): boolean;
/** The names of the sign-in cookies `after` holds that `before` did not, or held with another value. */
export declare function renewedSignIn(before: StoredCookie[], after: StoredCookie[], loginCookies?: string[], guest?: string[], now?: number): string[];
