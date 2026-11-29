import { type CallOptions, type CallResult } from "./execute.js";
import type { Evidence } from "./registry-api.js";
import { type Check, type Operation, type Site } from "./spec.js";
export type Outcome = "pass" | "fail" | "inconclusive";
export interface CaseResult {
    op: string;
    /** "example", or "check <n>" (1-based, in the op's `checks`) */
    case: string;
    expect: Check["expect"];
    outcome: Outcome;
    /** what the answer was: result, empty, input, or the class of a failure */
    got: string;
    args?: Check["args"];
    purpose?: string;
    tier?: number;
    healed?: boolean;
    reason?: string;
    next?: string;
    ms?: number;
    /** when this case began answering this outcome: carried from run to run while it stays the same */
    since?: string;
}
interface OpRecord {
    /** of the op as it was when its cases ran; a changed op has no record */
    hash: string;
    at: string;
    results: CaseResult[];
    /** what learn_site proved with these cases (its holdout and clean replay), for a later publish to send */
    evidence?: Proof;
}
/** The evidence a run proved, kept for an upload made later; the client version is the uploader's own. */
export type Proof = Omit<Partial<Evidence>, "clientVersion" | "healedFrom">;
export declare const loadRecord: (site: string) => Record<string, OpRecord>;
/**
 * The op's identity for its record: everything but when it was learned, the mark a verify clears and
 * its registry version. In schema order, as an op read from disk is: a heal's candidate is built in
 * another, and is the same op once saved.
 */
export declare function opHash(op: Operation): string;
/**
 * A challenge, a sign-in page, the site's cookie-consent step, a rate limit or a server that failed or
 * could not be reached says nothing about the op: inconclusive, counted neither way.
 */
export declare function judgeCase(expect: Check["expect"], r: CallResult): {
    outcome: Outcome;
    got: string;
};
/** How a readback's read did in the same run; "not run" when the readback carries its own read, which verify does not call. */
export type ReadbackOutcome = Outcome | "skipped" | "not run";
/** What a call of a write would meet before its send, with nothing sent. */
export interface Preflight {
    /** the request template fills from the op's example args and the session's values */
    builds: boolean;
    /** why it does not build, or what a call would need first */
    reason?: string;
    next?: string;
    learnedLoggedIn: boolean;
    /** whether the jar holds a live login cookie now, as a call checks before sending a write learned signed in */
    loggedIn: boolean;
    /** the read that proves the write landed, and how its own cases did in this run */
    readback?: {
        op: string;
        outcome: ReadbackOutcome;
    };
    /** this op's writes in the ledger that were sent and nothing confirmed landed (accepted, may_have_applied, sending) */
    unconfirmed: number;
    /** every part a send needs is in place and the readback's cases pass */
    ok: boolean;
}
export interface Verified {
    results: (CaseResult | {
        op: string;
        skipped: string;
    } | {
        op: string;
        preflight: Preflight;
    })[];
    /** ops whose `unproven` mark this run cleared: their cases answered differently for different args */
    proven: string[];
    /** ops whose record now has a failing case, and had none before this run (or no record) */
    newlyFailing: string[];
    /** ops whose record had a failing case before this run, and now has a record with none */
    recovered: string[];
    /** per op with a failing case: when its earliest failing case began failing */
    failingSince: Record<string, string>;
}
/**
 * Run every read's example and checks, record the outcomes, and clear `unproven` where the answers
 * differ. Both only for an op whose cases were chosen from the version saved when verify ends and
 * whose every case that was sent answered from it: an op saved meanwhile by anything else (an `add`
 * in another process) gets neither, and loses the record it had. An op none of whose cases was sent
 * (the site cools down) keeps its record as it was, unless an earlier run of them answered unproved.
 * A read that drifted heals even while marked stale: verify is the explicit check, so the mark is no
 * reason to leave it broken (the stored template is still what is sent first). A read learned signed
 * in is skipped while no login is on record, and a write gets a `preflight` in place of a call.
 */
export declare function verifySite(name: string, opts?: CallOptions): Promise<Verified>;
/**
 * Keeps cases that ran outside verify as the op's record, as verify would: learn_site's holdout call is
 * its check's case, so what it learned publishes without a verify of its own, with what it proved.
 */
export declare function recordCases(site: string, op: Operation, results: CaseResult[], evidence?: Proof): void;
/** The evidence kept with the op's record, while the record is of this version of it. */
export declare function proofOf(site: string, op: Operation): Proof | undefined;
export interface Gate {
    errors: string[];
    /** each op's failing cases on its current version: what refuses even a share that needs no `verify` (shareOps) */
    failed: Map<string, string[]>;
    /** the record's cases for every op, current ones only, for the publish preview */
    rows: {
        op: string;
        verified?: string;
        results: CaseResult[];
    }[];
}
/**
 * What `publish` asks of each op beyond the shared rules (which refuse an `unproven` mark): for an op
 * with checks, a record of them on this version of it with no case failing. Every counted case must
 * pass; an inconclusive one is shown and counted neither way.
 */
export declare function gate(site: Site): Gate;
export {};
