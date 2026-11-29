import { BudgetSpent, type Pace, type SendBudget } from "./budget.js";
import { LockBusy } from "./lock.js";
import { type Operation, type Site } from "./spec.js";
/** Resolve lazily: a compiled host supplies its extracted specs before the first load. */
export declare const bundledDir: () => string;
/** Override the bundled directory for every default spec and notes lookup in this process. */
export declare function setBundledDir(dir: string): void;
export declare const userSitesDir: () => string;
/** Specs `pull` fetched from the registry: someone else's, so checked again on every load. */
export declare const registryDir: () => string;
export interface Resolved {
    site: Site;
    source: "user" | "registry" | "bundled";
    path: string;
}
export declare function loadSite(name: string, directory?: string): Resolved | undefined;
/**
 * A site's notes for whoever calls it (caveats, arg formats, login advice): `<site>.md` beside its spec, the
 * user's copy first. Every caller pays for them in tokens, so a `## Maintainer notes` heading ends them:
 * from there on the file is for people working on the spec.
 */
export declare function siteNotes(name: string, o?: {
    bundledDir?: string;
    from?: Resolved["source"];
}): string | undefined;
export declare function listSites(directory?: string): string[];
/** Writes the user copy; a healed bundled spec becomes a user spec this way. */
export declare function saveSite(site: Site): string;
/**
 * Read-modify-write one site's user spec under its lock, so concurrent adds and heals (other
 * processes, or other calls in this one) never drop each other's operations. fn gets the current
 * spec (user copy, else bundled), undefined for a new site.
 */
export declare function updateSite(name: string, fn: (site: Site | undefined) => Site): string;
export interface StaleMark {
    until: number;
    reason: string;
    /** false when the site's own frontend did not answer either, so a tier-3 read is pointless */
    tier3?: boolean;
}
/** A site that said stop: calls to it are answered without sending until `until`. */
export interface CoolDown {
    class: "rate" | "blocked";
    at: number;
    until: number;
    reason: string;
    /** the answer's HTTP status (451: refused to this network or region) */
    status?: number;
    /** the op whose call met it: what can clear the wall depends on what that op's calls carry (wall.ts) */
    op?: string;
}
export interface HealEntry {
    site: string;
    op: string;
    /** `revert`: `api-anything revert` took back the last heal not taken back yet */
    strategy: "rescan" | "recapture" | "revert";
    /** short human summary of what changed */
    diff: string;
    /** what changed in the template, one line each, with `{param}` and refs in place of values */
    changes?: string[];
    /** the op as it was before: what a revert puts back. It holds refs, never a credential; redacted anyway */
    previous?: Operation;
    /** templateHash of the op saved, so a revert never undoes a later re-learn or edit */
    saved?: string;
}
export type HealRecord = HealEntry & {
    at: string;
};
/** The template's identity: its request, slots and volatile ids. */
export declare const templateHash: (op: Operation) => string;
/** Append to heals.jsonl and remember when the op was last healed (for the heal-loop guard; a revert is no heal). */
export declare function appendHeal(entry: HealEntry, now?: number): void;
/** heals.jsonl, oldest first, one site's or all; a line that does not parse is skipped. */
export declare function loadHeals(site?: string): HealRecord[];
export declare function lastHealAt(site: string, op: string): number | undefined;
export declare function markStale(site: string, op: string, reason: string, ttlMs?: number, now?: number, extra?: {
    tier3?: boolean;
}): void;
export declare function clearStale(site: string, op: string): void;
/** Current stale mark for an op, if it has not expired. */
export declare function staleMark(site: string, op: string, now?: number): StaleMark | undefined;
export declare function staleList(now?: number): {
    site: string;
    op: string;
    until: number;
    reason: string;
}[];
/** Every remembered escalation. */
export declare function tierList(): {
    site: string;
    op: string;
    tier: 1 | 2 | 3;
}[];
/** Every cool-down that has not run out. */
export declare function coolList(now?: number): (CoolDown & {
    site: string;
})[];
/** The tier an op escalated to; undefined forgets it (the op's own minTier applies again). */
export declare function rememberTier(site: string, op: string, tier: 1 | 2 | 3 | undefined): void;
export declare function rememberedTier(site: string, op: string): 1 | 2 | 3 | undefined;
/** A rate limit's wait when the site names none, and the longest one kept whatever it names. */
export declare const RATE_COOL_MS: number;
export declare const MAX_COOL_MS: number;
/** A block on every tier a call could use: each further call would only meet the wall again. */
export declare const BLOCKED_COOL_MS: number;
export declare function coolDown(site: string, c: Pick<CoolDown, "class" | "reason" | "status" | "op">, ms: number, now?: number): void;
/** The site's cool-down, if it has not run out. */
export declare function cooling(site: string, now?: number): CoolDown | undefined;
/** A login ends a site's cool-down: the user has seen the site, and what it answers may have changed. */
export declare function clearCoolDown(site: string): void;
/** A gap between two sends is the interval ± this share of it: an exact period is a robot's. */
export declare const PACE_JITTER = 0.3;
/**
 * The send slot's lock stayed busy (`reserveSend`): thrown before the request it would pace, so nothing
 * was sent. Any other `LockBusy` during a call may come after a send.
 */
export declare class SendSlotBusy extends LockBusy {
}
/**
 * Reserve the next moment a request may go to `site`, and move the site's slot on by the interval
 * ±`PACE_JITTER`. Under a `budget` the same step checks it (throwing `BudgetSpent`, reserving
 * nothing) and counts the send when the budget caps the hour, so two callers can never both take the
 * last request of an hour. The slots are kept in pace.json and the counts in sends.json, both under
 * pace.json's lock, so separate processes (a CLI loop, agents in parallel) queue up too; a home that
 * cannot be written paces and counts this process only. A lock another process kept for the whole
 * wait throws `SendSlotBusy`, reserving nothing: counting this process alone there would let both send.
 */
export declare function reserveSend(site: string, intervalMs: number, now?: number, budget?: SendBudget): number;
/**
 * Whether a send now would go over the budget, read without the lock and reserving nothing: a call's
 * early answer, before a write's ledger. `reserveSend` is what holds every send to it.
 */
export declare function budgetCheck(site: string, pace: Pace, now?: number): BudgetSpent | undefined;
/** What a write did, as far as the caller can know; see CallResult.write. */
export type WriteStatus = "not_sent" | "not_applied" | "accepted" | "may_have_applied" | "applied";
/** One write call, kept in writes.json. Never the args or a credential: an HMAC digest of the args. */
export interface WriteRecord {
    id: string;
    site: string;
    op: string;
    /** HMAC-SHA256 of [site, op, args] under this machine's random key */
    digest: string;
    /** HMAC of the caller's idempotency key, when it gave one */
    key?: string;
    at: number;
    /** "sending" until the call settles it; a process that died mid-send leaves it so, and it counts as may_have_applied */
    status: WriteStatus | "sending";
    ok?: boolean;
    class?: string;
}
/**
 * A repeat of a write that may have gone through is refused for this long. Long enough for an agent
 * that re-sends after an unclear answer (seconds to minutes later, often after a login or a heal) and
 * for the user to look at the site; short enough that the same comment or order placed again later
 * on purpose goes through without the override.
 */
export declare const DUPLICATE_WINDOW_MS: number;
export type WriteGate = 
/** `seed`: the call's gen slots are drawn from it: the key's HMAC, else the record's id */
{
    send: true;
    id: string;
    seed: string;
}
/** an unsettled write with the same args within the window */
 | {
    send: false;
    why: "duplicate";
    earlier: WriteRecord;
}
/** the idempotency key's write may have gone through: its record answers */
 | {
    send: false;
    why: "replay";
    earlier: WriteRecord;
}
/** the idempotency key was used for other args */
 | {
    send: false;
    why: "key_reused";
    earlier: WriteRecord;
};
/**
 * Record a write before it is sent, under the ledger's lock so two processes cannot both pass, or
 * say why it must not be sent. `again` skips both checks (the user saw the site and wants it sent).
 * With an idempotency key the key decides, not the args' digest: the caller says which calls are one.
 * A key with no live record of its own still meets a keyless call with the same args: an agent that
 * adds a key only to its retry of an unclear answer is repeating that call.
 * Throws when the record cannot be written (a read-only home).
 */
export declare function beginWrite(site: string, op: string, args: Record<string, unknown>, o?: {
    again?: boolean;
    idempotencyKey?: string;
}, now?: number): WriteGate;
/** What the write did, once its call returns. */
export declare function settleWrite(id: string, status: WriteStatus, outcome: {
    ok: boolean;
    class: string;
}): void;
/** The ledger's records, oldest first: of a site (and op) when named, since `since`; a corrupt ledger reads as empty. */
export declare function loadWrites(o?: {
    site?: string;
    op?: string;
    since?: number;
}): WriteRecord[];
/**
 * One finished call, in calls.jsonl, for `status` and `stats`. Names, enums and numbers only: no args, data,
 * reason or next, so nothing a site answered and nothing the caller typed is kept.
 */
export interface CallEntry {
    site: string;
    op: string;
    class: string;
    /** absent when nothing was sent (a cool-down's answer, refused input) */
    tier?: 1 | 2 | 3;
    ms: number;
    healed?: true;
    write?: WriteStatus;
}
export type CallRecord = CallEntry & {
    at: string;
};
/** how long the log keeps a call: `stats` reports up to this far back */
export declare const KEEP_CALLS_DAYS = 30;
/**
 * Append one call. The file is rewritten only when it outgrows its cap or its first line is a day past
 * the week kept, so a call pays for one short append. Never throws: the log is a hint, never the answer.
 */
export declare function appendCall(entry: CallEntry, now?: number): void;
/** The call log's last week (or `withinMs`, up to the 30 days kept), oldest first; one site's or all. */
export declare function loadCalls(site?: string, now?: number, withinMs?: number): CallRecord[];
/**
 * A write that was sent and whose landing nothing confirmed: accepted (its readback did not find it,
 * or it has none), may_have_applied, or still "sending" (the process died mid-call).
 */
export declare const unconfirmedWrite: (r: WriteRecord) => boolean;
/**
 * A shareable copy: example values stripped from the stored request (param slots become `{name}`,
 * or null in a typed JSON leaf) and from params (unless `keepExamples`: a human confirmed they
 * are public), response shapes dropped (their keys can be user data), then scanned against this
 * machine's live session. `strict` adds what `borderlineCredentials` reports to the warnings. `spec`: the
 * site as the caller already read it.
 */
export declare function exportSite(name: string, o?: {
    keepExamples?: boolean;
    strict?: boolean;
    spec?: Site;
}): {
    spec: Site;
    secrets: string[];
    warnings: string[];
};
