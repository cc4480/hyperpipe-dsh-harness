import type { StoredCookie } from "./types.js";
/** One installed browser to scan. Tests inject these via API_ANYTHING_BROWSER_ROOTS. */
export interface BrowserRoot {
    /** display name, also the Keychain service prefix: "<name> Safe Storage" */
    name: string;
    family: "chromium" | "firefox";
    /** user-data dir (chromium) or profiles dir (firefox) */
    root: string;
    /** overrides the OS key lookup (test injection; also Linux "peanuts") */
    password?: string;
    /** PBKDF2 iterations (chromium): macOS 1003, Linux v10 1 */
    iterations?: number;
}
export interface ImportedSession {
    cookies: StoredCookie[];
    /** "<browser-lower>:<profile>", e.g. "chrome:Profile 1"; recorded so a heal re-imports the same one */
    source: string;
    browser: string;
    profile: string;
    /** the profile's display name and Google account, from Chrome's Local State, so a human can tell whose it is */
    name?: string;
    email?: string;
}
/** One browser profile a human can pick with --profile. */
export interface ProfileChoice {
    /** the --profile value: "Chrome/Profile 1" */
    profile: string;
    name?: string;
    email?: string;
}
/** Several profiles hold the site's login: importing one would be a guess between accounts. */
export declare class AmbiguousProfile extends Error {
    readonly site: string;
    readonly candidates: ProfileChoice[];
    constructor(site: string, candidates: ProfileChoice[]);
}
/** Installed browsers on this OS, or the injected set for tests. */
export declare function browserRoots(): BrowserRoot[];
/** true when a cookie's host_key/host belongs to the site's registrable domain. */
export declare const belongs: (host: string, site: string) => boolean;
export interface ImportPin {
    browser?: string;
    profile: string;
}
/** Parse `--profile "Chrome/Profile 1"` or a session source "chrome:Profile 1" into a pin. */
export declare function parsePin(text: string): ImportPin;
/**
 * A session source ("chrome:Profile 1") as a human knows it, `Chrome profile "Work" (me@example.com)`,
 * and as `--profile` takes it, "Chrome/Profile 1".
 */
export declare function profileLabel(source: string): {
    label: string;
    profile: string;
};
/**
 * Import the site's cookies from the everyday browser: the one profile that holds the site's
 * `loginCookies` (for an unknown site, auth-looking cookies no signed-out visitor is also given, else
 * any cookies for it), or the `pin`ned one. Never a guess: when several profiles qualify (two people's
 * accounts), it throws AmbiguousProfile with their display names and emails. Undefined when nothing
 * is importable (the caller falls back to the window flow).
 */
export declare function importFromBrowsers(o: ProfileQuery): ImportedSession | undefined;
export interface ProfileQuery {
    url: string;
    loginCookies?: string[];
    pin?: ImportPin;
    /** the names a signed-out visit is given (`Session.guestCookies`): a profile holding only these is not signed in */
    guest?: string[];
}
/** The profile an import would read, chosen by cookie names alone; `read` decrypts its cookies for the site. */
export type ChosenProfile = Omit<ImportedSession, "cookies"> & {
    read: () => StoredCookie[];
};
/**
 * The profile `importFromBrowsers` would read, chosen from plaintext cookie names: no value is read or
 * decrypted and no Keychain dialog appears until `read` is called, so a person can be asked first.
 */
export declare function chooseProfile(o: ProfileQuery): ChosenProfile | undefined;
/**
 * Parse a cookies.txt (Netscape) or JSON array (Cookie-Editor / Playwright shape) export. `file` names
 * it in an error, which never quotes it: the parser's message would put cookie values in it.
 */
export declare function cookiesFromFile(text: string, url: string, file?: string): StoredCookie[];
