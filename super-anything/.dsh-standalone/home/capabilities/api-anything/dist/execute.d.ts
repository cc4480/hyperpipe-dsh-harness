import { type Changes } from "./changes.js";
import { type Class } from "./classify.js";
import { type Attempt } from "./heal.js";
import { type ResultCursor, type ResultView } from "./results.js";
import { type Session } from "./session.js";
import { type Operation, type Site } from "./spec.js";
import { bareCall } from "./wall.js";
export { bareCall };
import { type Resolved, type WriteStatus } from "./store.js";
export type Tier = 1 | 2 | 3;
export interface CallOptions {
    /**
     * Call installed operations only: no learning/healing, registry traffic, reports, background work,
     * or everyday-browser cookie import. Specs stay unchanged; auth and drift point to CLI commands.
     * Keeps the transport ladder, own-profile sessions, ledger/readback and local call state.
     * Pacing cannot be lowered below one second, including jitter.
     */
    callOnly?: boolean;
    /** Shape the classified, extracted answer, never the site's arguments or stored recipe. */
    view?: ResultView;
    /**
     * reads: answer from the last ok answer of the same site, op and args (defaults filled) when it is
     * at most this old, sending nothing (`cached`, `ageMs`); a call that sends keeps its ok answer for the next
     */
    maxAgeMs?: number;
    /** reads: compare the answer with this watcher's previous ok one of the same site, op, args and session (`changes`) */
    changes?: boolean;
    /** reads: `changes` without `data`, for cheap polling; implies `changes` */
    changesOnly?: boolean;
    /**
     * reads: the watcher whose baseline `changes` compares with and moves on (default "default"), so two
     * watchers of one query each see every change; implies `changes`
     */
    watch?: string;
    /** required for any readOnly:false op, at every entry point */
    allowWrites?: boolean;
    /**
     * send a write even though the same one (same args) was sent within the last 10 minutes and may
     * have gone through; only when the user checked the site and wants it sent again
     */
    again?: boolean;
    /**
     * a write's caller-chosen key: a repeat with the same key, while the first may have gone through,
     * returns that call's record instead of sending. It replaces the args check: calls with different
     * keys are different writes
     */
    idempotencyKey?: string;
    fetchImpl?: typeof fetch;
    /** highest transport tier to use (default 3); 1 also means no browser at all, so no recapture or cookie refresh */
    maxTier?: Tier;
    /** per-site gap between requests, ±30%, at every tier (default 1000) */
    minIntervalMs?: number;
    timeoutMs?: number;
    /**
     * @internal `verify`'s, no option of the CLI or MCP: told of the op the call's answer comes from, the
     * one it resolved (before its args are checked) and then a heal's or a registry version that answered
     * in its place, so a record names only the version that answered
     */
    onAnswered?: (op: Operation) => void;
    /** @internal a write's readback: its sends count against the site's budget and are never refused by it */
    budgetExempt?: boolean;
    /** send even while the site cools down after a rate limit or a block (CLI --force); only when the user asks. Succeeding ends it */
    ignoreCoolDown?: boolean;
    /**
     * @internal `verify`'s: heal a read that drifted even while it is marked stale or healed minutes ago,
     * as `api-anything heal` does. The stored template is still sent first; only the guard is skipped
     */
    ignoreStale?: boolean;
}
export type { WriteStatus };
/**
 * Whether to send the same call again. `safe`: now, once. `after_wait`: after `retryAfterMs`, or a
 * few minutes without it. `after_fix`: once the `nextCall` step is done. `no`: not as it is: a write
 * that went through or may have (check the site first), or a call that would meet the same answer.
 */
export type Retry = "no" | "safe" | "after_wait" | "after_fix";
export type NextAction = "retry" | "login" | "sign_in_browser" | "heal" | "relearn" | "fix_args" | "list_sites" | "check_site" | "allow_writes" | "raise_tier" | "install_browser" | "report";
/** The one step `next` describes, for a program: the CLI and MCP each name it in their own terms. */
export interface NextCall {
    action: NextAction;
    site?: string;
    op?: string;
    /** login: a visible window, for a challenge or a sign-in the user clears by hand */
    mode?: "window";
    /** login: the page to open, for a site not learned yet; its session is kept under `site` */
    url?: string;
    /** raise_tier: the tier the call needs */
    tier?: Tier;
    /**
     * sign_in_browser: the everyday browser profile the session is imported from ("Chrome/Profile 1"),
     * where the user signs in again by hand. A re-import from it brought back the same login cookies, so
     * `login` would only import them once more; the call re-imports by itself on the retry.
     */
    profile?: string;
}
export interface CallResult {
    ok: boolean;
    /** `duplicate`: a write refused because the same one may already have gone through */
    class: Class | "refused" | "duplicate";
    /** extracted, picked, capped */
    data?: unknown;
    truncated?: string;
    resultId?: string;
    /** Local continuation of this answer, not the site's nextPage. */
    more?: ResultCursor;
    /**
     * reads with `paging.next` only: the value to pass as the op's paging param for the next page,
     * as the site's answer gave it
     */
    nextPage?: string | number;
    /** true with nextPage; false when the site's answer says this is the last page; absent when it says neither */
    hasMore?: boolean;
    tier?: Tier;
    healed?: boolean;
    /**
     * with healed: how, and what changed in the request template, one line each, with `{param}` and
     * cookie:/session: refs in place of values. `registry`: the registry's newer version of the op.
     * A rescan or recapture is undone with `api-anything revert <site> <op>`
     */
    heal?: {
        strategy: "rescan" | "recapture" | "registry";
        changes: string[];
    };
    ms: number;
    reason?: string;
    /** what to do about a failure; follow it at most once */
    next?: string;
    /**
     * what the caller should know whatever the outcome: the session the site set during a write's tier-3
     * run could not be saved, so later calls send the stored one it may have replaced
     */
    warning?: string;
    /**
     * writes only, ok or not: `not_sent` nothing left; `not_applied` the site answered that it did not
     * run it; `accepted` a 2xx judged ok (proof the site took it, not that it took effect);
     * `may_have_applied` anything else that may have reached the site; `applied` the op's readback
     * found it after it was sent (always ok)
     */
    write?: WriteStatus;
    /** failures only; never `safe` or `after_wait` for a write that is accepted or may_have_applied */
    retry?: Retry;
    /** the wait the site asked for (Retry-After) */
    retryAfterMs?: number;
    /** failures only: `next` as data */
    nextCall?: NextCall;
    /**
     * `error` only: the site redirected the read to its cookie-consent page instead of the data. The
     * operation is fine; the visitor has a question to answer (`next`)
     */
    wall?: "consent";
    /** the server failed or could not be reached: the answer says nothing about the request or the args */
    server?: true;
    /** the site cools down after a rate limit or block: nothing was sent, so no version of the op answered */
    cooling?: true;
    /** the site's request budget (its spec's pace, or API_ANYTHING_PACE) is spent: nothing was sent */
    budget?: true;
    /** answered from the last ok answer kept for these args (maxAgeMs): nothing was sent */
    cached?: true;
    /** with cached: how old that answer is */
    ageMs?: number;
    /** with the changes option: this answer against the previous ok one of the same site, op and args */
    changes?: Changes;
}
type Result = Omit<CallResult, "ms">;
/**
 * A call's starting tier and its cap. A remembered escalation is a speed hint, not a requirement:
 * under a lower cap, the call starts at the op's own tier.
 */
export declare function callTiers(site: Site, op: Operation, maxTier?: Tier, remembered?: Tier): {
    tier: Tier;
    maxTier: Tier;
};
/** The answer to a call that needs a tier above its cap; an `unconfirmed` op's tier 3 needs a human, not a cap. */
export declare function tierBlocked(site: Site, op: Operation, tiers: ReturnType<typeof callTiers>, requestedMaxTier?: Tier, notes?: string[]): Result;
/** Old write specs can send unbounded side effects at tier 3; call-only approval cannot cover those. */
export declare function callOnlyWriteRefusal(site: string, op: Operation, tier: Tier): Result | undefined;
/** The answer when the site's session file cannot be read: nothing is sent. */
export declare const badSession: (site: string, e: unknown) => Result;
/** The answer when the args, or a session value, cannot go into the request: nothing is sent. */
export declare function unsendable(site: string, op: Operation, e: unknown): Result;
/** The session a call of `op` may send (none when `bareCall`), filtered in memory: no file is written. */
export declare function callSession(site: Pick<Site, "shared">, op: Operation, session: Session, theirs?: boolean): Session;
/**
 * The step an attempt's own facts ask for, before the class's usual one. `op`: whose read it was, for
 * a page the site wants finished first (a public read's consent step is answered in a window).
 */
export declare function stepOf(a: Attempt, op?: Operation, site?: string): Partial<Result>;
/**
 * The structured fields every result carries, filled from its class and what was sent where the
 * code that built it did not say: one place keeps them consistent (test/execute.test.ts's table).
 * A write that went through or may have gets retry "no" and check_site, whatever else was said.
 */
export declare function finish(r: Result, op: Operation | undefined, site: string | undefined, log: Attempt[]): Result;
/** The site and op a call names, from local files only, or the failure a call answers without sending. */
export declare function resolveCall(siteName: string, opName: string): {
    site: Site;
    op: Operation;
    theirs: boolean;
    source: Resolved["source"];
} | Result;
/** Call one operation. Never throws for site-side failures; the result carries class, reason and next. */
export declare function call(siteName: string, opName: string, args?: Record<string, unknown>, opts?: CallOptions): Promise<CallResult>;
/** Forced heal for `api-anything heal`: ignores the stale guard. Reads only; a write's check would perform it. */
export declare function heal(siteName: string, opName: string, args?: Record<string, unknown>, opts?: CallOptions): Promise<CallResult & {
    strategy?: string;
}>;
