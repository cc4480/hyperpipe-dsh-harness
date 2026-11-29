import type { NextCall, Retry } from "./execute.js";
import type { Operation, Site } from "./spec.js";
/**
 * Whether this op goes without the user's cookies and session values: a request that is no GET or HEAD,
 * of a spec an agent pulled (page text may have steered it there), may change something whatever the
 * spec says it is. A human's pull and a bundled spec upgraded from the registry keep them: the registry
 * serves no such op to anyone but its uploader until a maintainer reviewed it (a POST read, a slot
 * holding a cookie or session ref), and the seeded POST reads need theirs (airbnb search).
 */
export declare function bareCall(site: Pick<Site, "shared">, op: Operation): boolean;
/**
 * What can clear a wall for a call of `op`. `window`: the sign-in window, whose kept cookies the call
 * sends. `own-browser`: api-anything's own browser only: a spec someone else wrote, while attached,
 * gets none of the stored cookies at tiers 2 and 3 there (browser.ts `seed`). `none`: a bare call,
 * which sends no cookie at any tier, so nothing a window keeps reaches it.
 */
export type Reach = "window" | "own-browser" | "none";
export declare function wallReach(shared: Site["shared"], op: Operation): Reach;
/**
 * A wall, as the site showed it. `consent` and `page` (terms, verify it's you) at `at`, the address
 * shown as a spec's is; `refused`: a 403 with no challenge or sign-in to clear; `challenge`: a bot check.
 */
export interface Wall {
    kind: "consent" | "page" | "refused" | "challenge";
    at?: string;
}
/** The wall in words, as a `next` names it. */
export declare const wallSaid: (w: Wall) => string;
/**
 * What a call of `op` that met `w` is told. A `page` wall is the everyday browser's to finish
 * (execute.ts `unfinishedNext`) unless nothing reaches the call: undefined then.
 */
export declare function wallStep(site: string, op: Operation, shared: Site["shared"], w: Wall): {
    next: string;
    nextCall: NextCall;
    retry: Retry;
} | undefined;
/**
 * What a call is told while its site cools down after a block at every tier: nothing is sent. `op`:
 * the call's, when there is one (`status` names a site's cool-down, which the op that met it recorded).
 */
export declare function coolStep(site: string, op: Operation | undefined, shared: Site["shared"]): {
    next: string;
    nextCall?: NextCall;
    retry?: Retry;
};
