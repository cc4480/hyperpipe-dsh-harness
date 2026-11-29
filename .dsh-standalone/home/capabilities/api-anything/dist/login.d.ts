import { type ImportedSession } from "./import.js";
import { type ImportApproval, loggedIn, type Session } from "./session.js";
import type { StoredCookie } from "./types.js";
/**
 * Turn a login target into { site, url, loginCookies }: a site name ("linkedin"), a domain
 * ("linkedin.com", "www.linkedin.com") or a URL. A domain or URL on a known site's host is that
 * site; any other one is a new site named after its host.
 */
export declare function resolveLoginTarget(target: string, 
/**
 * the name to keep a page's session under when no site has it yet: a learning the window clears the
 * way for then reads it there (`loginHint`). A name whose spec or stored session is on another
 * registrable domain is refused, before any window opens.
 */
as?: string): {
    site: string;
    url: string;
    loginCookies?: string[];
};
/**
 * How a hint names the login of `site` for the page at `url`, so it can be followed as written: by the
 * site's name once that resolves, else by the page with the name the learning that follows uses
 * (`--site`; MCP: `url` beside `site`), so what the window keeps is stored where that learning reads it.
 */
export declare function loginHint(site: string, url: string): {
    cli: string;
    call: {
        site: string;
        url?: string;
    };
};
/** The login of the page at `url` itself, its session kept under `site`: whatever the site's baseUrl shows. */
export declare const pageLogin: (site: string, url: string) => {
    cli: string;
    call: {
        site: string;
        url: string;
    };
};
/**
 * The hosts the user pre-approved for a browser import with no one at a terminal, for automation they
 * set up themselves: `API_ANYTHING_ALLOW_IMPORT=github.com,linkedin.com`. A host counts for its whole site.
 */
export declare function importAllowed(url: string): boolean;
/**
 * A browser import refused before any cookie value was read: a first import of the site (or one from
 * another profile than the one chosen before) with no one to ask, or the person said no.
 */
export declare class ImportRefused extends Error {
    /** the registrable domain whose cookies would have been read: what `API_ANYTHING_ALLOW_IMPORT` takes */
    readonly domain: string;
    readonly declined: boolean;
    readonly from?: string | undefined;
    constructor(
    /** the registrable domain whose cookies would have been read: what `API_ANYTHING_ALLOW_IMPORT` takes */
    domain: string, declined: boolean, from?: string | undefined);
}
/** Asks a person a yes/no question whose default is no. */
export type ConfirmImport = (question: string) => Promise<boolean>;
export interface ImportOptions {
    loginCookies?: string[];
    /** "Chrome/Profile 1" or a session source "chrome:Profile 1" */
    profile?: string;
    /**
     * Asks the person at the terminal before a browser profile's cookies are read for the first time for
     * this site. Without it, only a re-import from the profile chosen before, or a host in
     * `API_ANYTHING_ALLOW_IMPORT`, reads anything; anything else throws `ImportRefused`.
     */
    confirm?: ConfirmImport;
    /** a cookies.txt / JSON export, for servers/CI with no browser */
    file?: string;
    /** also inject into api-anything's browser profile (default true when a browser is present) */
    pushProfile?: boolean;
    /** guest names to judge the import by and save with it (`knownGuests`); default the session's */
    guest?: string[];
}
/**
 * The names of the cookies a signed-out visitor of `url` is given: a GET with no cookies, following
 * up to five redirects within the site, reading every Set-Cookie. A cookie page script sets is not
 * seen, but the session cookie a framework gives every visitor (laravel_session, a Rails
 * _app_session, ci_session) is the server's, and a browser would cost a launch and a profile of its
 * own. Undefined when the site did not answer. `refuse`: why an address may not be asked (MCP's
 * login passes `publicAddress`); the probe stops at the first one it refuses, a redirect's included.
 */
export declare function guestCookieNames(url: string, fetchImpl?: typeof fetch, refuse?: (url: string) => Promise<string | undefined>): Promise<string[] | undefined>;
/** `guestCookieNames`, with the value each was given (the last one, when two hops set it). */
export declare function guestCookieValues(url: string, fetchImpl?: typeof fetch, refuse?: (url: string) => Promise<string | undefined>): Promise<Map<string, string> | undefined>;
/**
 * The guest names to judge a login by: the session's, plus what a signed-out visit of `url` is given
 * now. Saved only with the login that uses them, so a failed login leaves the session as it was. A
 * site with pinned `loginCookies` is not probed: they decide alone.
 */
export declare function knownGuests(site: string, url: string, loginCookies?: string[], fetchImpl?: typeof fetch, refuse?: (url: string) => Promise<string | undefined>, 
/** filled with what the signed-out visit was given, name to value */
given?: Map<string, string>): Promise<string[]>;
export interface Imported extends ImportedSession {
    /** the cookies show a sign-in, by `loginCookies` or a login-looking name no signed-out visitor gets */
    signedIn: boolean;
    /**
     * The import brought sign-in cookies the jar did not hold, or held with other values. For a site
     * where neither side holds one any rule can name, any cookie that changed: one retry is worth it.
     */
    renewed: boolean;
}
/**
 * Import a session for `site` and save it. Returns the source (e.g. "chrome:Profile 1", "file"),
 * or undefined when nothing was importable (the caller falls back to the visible window).
 */
export declare function importSession(site: string, url: string, o?: ImportOptions): Promise<Imported | undefined>;
/**
 * What a login by import should say beyond `ok`: that the cookies show no sign-in, or that they are
 * the ones the session already held, so a call that said `auth` will say it again. Undefined when
 * the import brought a fresh sign-in.
 */
export declare function importWarning(url: string, r: Imported): string | undefined;
/** The browser profile a human chose for this site ("chrome:Profile 1"), if its session came from one. */
export declare function browserSource(site: string): string | undefined;
/**
 * A browser login saved under the host of the site's baseUrl while the site's own session has none: a
 * login run with the host before the site was added made a site of that name, and the site's calls
 * never renew from it. Undefined when the site's session has a browser source, or no such login exists.
 */
export declare function strayLogin(site: string): {
    site: string;
    source: string;
    fix: string;
} | undefined;
/**
 * The (domain, profile) pairs a person approved importing for this site. A session saved before
 * approvals were recorded, whose source is a browser profile, counts as approved for that profile and
 * the registrable domain of the site's baseUrl only: the one domain that login could have read.
 */
export declare function importApprovals(site: string, s?: Session): ImportApproval[];
/**
 * Self-heal an imported session: re-import from the same browser profile once. Used when a call
 * classified `auth` and the session came from a browser (source "<browser>:<profile>"). No-op for
 * "window" (independent session) and "file" (no path to re-read) sources. `renewed` only when the
 * login cookies came back new: the same dead cookies again would only repeat the failure. `signIn`,
 * for a browser source: what the user does when the session still fails, as "sign in to
 * linkedin.com in Chrome profile "Work"", since `api-anything login` would import from there again;
 * `profile`, that profile as `--profile` takes it.
 */
export declare function reimportIfBrowser(site: string, url: string, loginCookies?: string[]): Promise<{
    renewed: boolean;
    signIn?: string;
    profile?: string;
}>;
export type WindowLogin = 
/**
 * `kept`: no sign-in, but the names of the cookies the visitor's choices set, added to the jar
 * (`visitorChoices`); `account`: those of them that may carry an account (`mayCarryAccount`)
 */
{
    ok: true;
    cookies: StoredCookie[];
    renewed: string[];
    kept?: string[];
    account?: string[];
} | {
    ok: false;
    cookies: StoredCookie[];
    reason: string;
};
/**
 * The cookies a window set that are the visitor's own answer to the page (a cookie-consent choice, a
 * cleared challenge): a value at closing other than the one it had once the page had loaded
 * (`loaded`), whether or not a signed-out visitor is given a cookie of that name (a consent cookie
 * every visitor gets "pending", whose value the choice changes). Not an answer: a cookie the page load
 * set that nothing changed since; one the site rotates on every load (`rotating`); an analytics,
 * advertising or CSRF name (`UNASKED_COOKIE`); one that shows a sign-in (the sign-in path's).
 */
export declare function visitorChoices(loaded: StoredCookie[], closed: StoredCookie[], guest: string[], loginCookies?: string[], rotating?: string[]): StoredCookie[];
/**
 * The names of the cookies the site gives anew on every load: the page's load changed the value the
 * window opened with, or a signed-out visit (`given`) got another value than the window's load did. A
 * value the site gives every visitor alike (a consent kept "pending") is neither.
 */
export declare function rotatingCookies(opened: StoredCookie[], loaded: StoredCookie[], given: Map<string, string>): string[];
/**
 * What a window that kept something and saw no sign-in says it kept. `account`: the kept names that
 * may carry an account (`mayCarryAccount`), which are never called a consent: a sign-in by a cookie
 * name api-anything does not know looks the same.
 */
export declare const keptNote: (site: string, kept: string[], account?: string[]) => string;
/** The `next` of a window that kept something and saw no sign-in, for each thing the user may have done there. */
export declare const keptNext: (site: string, account: string[], how: string) => string;
/** What a window that counted answers, over MCP and on the CLI alike. `how`: how to open the window again. */
export declare function windowAnswer(site: string, w: Extract<WindowLogin, {
    ok: true;
}>, how: string): {
    ok: true;
    site: string;
    source: string;
    cookies: string[];
    loggedIn: boolean;
    renewed: string[];
    kept?: string[] | undefined;
    warning?: string | undefined;
    next?: string | undefined;
};
/**
 * The visible-window sign-in. It counts only when login cookies appear or change while the window is
 * open (guest names aside), since a profile that already held them proves nothing: they may be the
 * ones the site has signed out. Only then is the jar replaced. With no sign-in, the cookies the
 * visitor changed after the page loaded (`visitorChoices`: a consent answered) are added to the jar,
 * and nothing else of the profile; with none of those either, the stored session stays.
 * `publicOnly`: an address an agent gave over MCP, whose probe asks only public addresses.
 * Attached (API_ANYTHING_CDP), the window is a tab of api-anything's own context in that browser,
 * started with the stored session where the profile would hold it, so the same rules see the same
 * cookies; what is kept reaches the next attached runs from the jar.
 */
export declare function windowLogin(site: string, url: string, o?: {
    loginCookies?: string[];
    waitForEnter?: boolean;
    publicOnly?: boolean;
    signal?: AbortSignal;
}): Promise<WindowLogin>;
/** The `next` for a window sign-in that did not count. */
export declare const windowRetry: (site: string, how: string) => string;
/** What a logout did. */
export interface LoggedOut {
    /** the site logged out, as `login` names it */
    site: string;
    /** a stored session was there, and was removed */
    session: boolean;
    /** the site in api-anything's browser profile: cleared (cookies and page storage), its cookies only, none there to clear, or still there */
    profile: "cleared" | "cookies-cleared" | "none" | "kept";
    /** why the profile kept them, or what clearing them left there */
    why?: string;
    /** what to run instead, when the site's domain was not known */
    next?: string;
}
/**
 * logout: remove the jar, the saved captures (copies of a run's cookies) and the site's cookies in
 * the profile. It reads no sealed file, so it needs no key. It says when the profile kept the cookies:
 * another process holds it, the browser did not start, none is found here, or the site's domain is not
 * known. `cleared` when the site's cookies and its origins' page storage both were; `cookies-cleared`
 * when the storage could not be.
 */
export declare function logout(target: string): Promise<LoggedOut>;
/** Cookie NAMES only, for printing — values are never logged. */
export declare const cookieNames: (cookies: StoredCookie[]) => string[];
export { loggedIn };
