/** The attached browser could not be used; nothing was sent through it. `next` says what to do. */
export declare class AttachError extends Error {
    readonly next: string;
    constructor(message: string, next: string);
}
/** The setting, as written, or undefined when it is not set. */
export declare const attachSetting: (env?: NodeJS.ProcessEnv) => string | undefined;
/** Whether the browser tiers attach to a running browser instead of launching api-anything's own. */
export declare const attached: (env?: NodeJS.ProcessEnv) => boolean;
/** What an own-profile action answers while attached: api-anything's profile is not the browser in use. */
export declare const ownProfileRefused: (what: string) => AttachError;
/**
 * What a hint that sends the user to the sign-in window adds while attached: the window is a tab of
 * api-anything's own context in the browser they run, not a window of api-anything's own browser.
 */
export declare const windowWhere: (env?: NodeJS.ProcessEnv) => string;
/**
 * How to learn a page once the window got the user past its wall (`again`: the same learning again).
 * Attached, `capture`'s and `learn_site`'s runs (`what`) start with none of the site's stored cookies,
 * so they would meet the wall again; `add`'s runs for the user's own site carry what the window kept.
 */
export declare const learnAgain: (again: string, what: string, site?: string, op?: string) => string;
/**
 * The lock one api-anything process holds while it is attached to the browser at `host` (host:port).
 * Per OS user, not under a home: two processes driving one browser see each other's tabs as the
 * browser's own and answer their dialogs, whichever home each runs from. Throws AttachError (above).
 */
export declare const attachLock: (host: string) => string;
/** What a lock that could not be opened or held is (`claim` threw): a refusal with nothing sent. */
export declare const lockRefused: (host: string, file: string, e: unknown) => AttachError;
/** How long attaching may take: the endpoint's answer, then the connection. */
export declare const ATTACH_MS = 5000;
/**
 * The browser's DevTools WebSocket address, every check passed; throws AttachError having connected to
 * nothing but this machine's loopback. The host is resolved once and the address it resolved to is
 * the one connected to, as is the one the browser names for its socket, so no later answer of DNS or
 * of the endpoint can lead elsewhere.
 */
export declare function attachEndpoint(env?: NodeJS.ProcessEnv): Promise<string>;
