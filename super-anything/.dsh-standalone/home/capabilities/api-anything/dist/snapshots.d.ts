import { type Session } from "./session.js";
import type { Operation, Site } from "./spec.js";
export interface Snapshot {
    at: number;
    /** the effective op when it was kept (`opPrint`, or `recipeOf` for a baseline): another op answers differently */
    op: string;
    /** the tier that answered: a cache hit is served only to a caller whose maxTier allows it */
    tier?: 1 | 2 | 3;
    data: unknown;
    nextPage?: string | number;
    hasMore?: boolean;
    /** the answer was the part of an event stream read before a bound: why it stopped there */
    truncated?: string;
}
export declare const KEEP_SNAPSHOT_MS: number;
/** an answer larger than this is not kept */
export declare const SNAPSHOT_BYTES: number;
/** the watcher a `changes` call without `watch` compares for */
export declare const DEFAULT_WATCH = "default";
/** When a kept answer was taken and how old it is: tests move it on rather than sleep. */
export declare const clock: {
    now: () => number;
};
/**
 * Who the answer was for, without saying it: an HMAC under the local salt of the cookies the op's
 * request carries (in its Cookie header, or filled into it by a `cookie:` ref) and the session
 * values it fills, or `signed-out` when it carries none. A cookie
 * known by its name to carry no account (`ANONYMOUS_COOKIE`: analytics, bot management, CSRF) is left
 * out, since several of them rotate on every answer and would make each call a new identity. A name a
 * signed-out visit is given (`guestCookies`) stays in: a site may sign the user in under that cookie.
 */
export declare function sessionPrint(op: Operation, session: Session, loginCookies?: string[]): string;
/** The args as the request takes them (`requestArgs`: defaults filled, coerced, checked), as text; throws for args no request can carry. */
export declare function argsText(op: Operation, args: Record<string, unknown>): [string, string][];
export interface Identity {
    site: string;
    op: Operation;
    args: Record<string, unknown>;
    /** `sessionPrint` */
    session: string;
}
/** The cache entry's file name: site, op, args and session, hashed; none of them is written in it. */
export declare const cacheKey: (id: Identity) => string;
/** A watcher's baseline: its own file, apart from the cache and from every other watcher's. */
export declare const watchKey: (id: Identity, watch: string) => string;
/** What answers the op: its request, slots, params, recipe, tier and address. A cache entry of another op is no hit. */
export declare const opPrint: (site: Pick<Site, "baseUrl">, op: Operation) => string;
/** The op's response recipe: a baseline survives a heal of the request, not a changed answer's shape. */
export declare const recipeOf: (op: Operation) => string;
/** The kept answer, if any; reading it counts as use for the 30 days. */
export declare function loadSnapshot(key: string, now?: number): Snapshot | undefined;
export type Saved = {
    kept: true;
} | {
    kept: false;
    reason: string;
};
/** Keep `s` in place of the last; when it could not be, why (too large, or a home that cannot be written). */
export declare function saveSnapshot(key: string, s: Snapshot, now?: number): Saved;
/**
 * Read the last answer and keep the next one under the file's lock, so concurrent calls compare in
 * turn. `saved`: whether `next` was kept (undefined when there was none to keep). Without the lock
 * (busy, or a home that cannot be written) fn still compares with the last answer, and nothing is kept.
 */
export declare function swapSnapshot<T>(key: string, fn: (prev: Snapshot | undefined) => {
    next?: Snapshot;
    out: T;
}): {
    out: T;
    saved?: Saved;
};
/**
 * Remove what nobody read or wrote for 30 days: old answers, and the temp and old-format lock files of
 * a crashed process. A `.lk` lock is kept: its mtime never moves, and removing one a process holds or
 * waits on would let another take a second lock on a new file (lock.ts). It is empty.
 */
export declare function prune(now?: number): void;
