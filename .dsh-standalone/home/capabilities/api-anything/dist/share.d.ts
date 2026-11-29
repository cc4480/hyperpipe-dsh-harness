import type { CallResult } from "./execute.js";
import { type ClaimResult, type Evidence, type Status } from "./registry-api.js";
import { type Held } from "./review.js";
import type { Operation } from "./spec.js";
/** The purpose of the check learn_site records from its holdout call: the one kind an automatic share may carry. */
export declare const HOLDOUT_PURPOSE = "learn_site holdout";
export interface ShareOutcome {
    site: string;
    op: string;
    /** uploaded (or already there, counted as a confirmation) */
    shared: boolean;
    /** the name it goes up under in the registry, when that is not `site` (publish.ts `registryName`) */
    as?: string;
    status?: Status;
    hash?: string;
    /** why it was not shared: sharing off in settings, a login or write op without consent, refused */
    reason?: string;
    /** a login or write op: shared only with the user's explicit yes (`consent: true`) */
    needsConsent?: boolean;
    /** what in the upload may be the user's own (an email, an account id), for the caller to show them */
    personal?: string[];
    /** with `strict`: what `--strict-scan` reports of the upload (publish.ts `OpPlan`), for the caller to show them */
    borderline?: string[];
    /** the clean replay this share ran, nothing on record having proved one (`replayClean`) */
    cleanReplay?: Evidence["cleanReplay"];
    /** what that replay met, or why it did not run */
    cleanReason?: string;
    /** status review: each reason the registry gave, with its category and in words (review.ts) */
    held?: Held[];
    /** the step to take, when there is one */
    next?: string;
}
/**
 * Uploads each named op of a local site. A public read (learned logged out, in a session that shows no
 * account, clean replay ok, its hosts on its own site) goes automatically when settings allow sharing;
 * anything else only with `consent`.
 * One that holds what may be the user's own waits for their yes too. `parent`: the version it replaces.
 * `guest`: the names a signed-out visit is given, when the caller asked already (`visitorNames`, through
 * `fetchImpl` otherwise). `strict`: each outcome carries its op's `borderline`.
 * An op about to go up with no clean replay on record (the caller's evidence, or what a learn_site proved
 * of this version) gets one first (`replayClean`), so an op made with `add` is not held for review for
 * want of it. Nothing is sent to the site for an op that would not go up anyway. A `cleanReplay` in
 * `evidence` comes with `proved`, the op that replay was sent for: what goes up is that op or nothing.
 */
export declare function shareOps(site: string, ops: string[], o?: {
    evidence: Partial<Evidence>;
    /** the op the caller's `evidence.cleanReplay` proved, as it was when the replay was sent */
    proved?: Operation;
    consent?: boolean;
    parent?: string;
    signal?: AbortSignal;
    guest?: string[];
    fetchImpl?: typeof fetch;
    strict?: boolean;
    /** the clean replay's pacing (http.ts `pace`); tests pass 0 */
    minIntervalMs?: number;
}): Promise<ShareOutcome[]>;
/**
 * What `publish`'s preview says of each op's clean replay: the one on record, why none can run, or that
 * `--yes` runs it. The preview itself sends nothing to the site.
 */
export declare function cleanReplayPreview(site: string, ops: string[]): Record<string, string>;
/** A consent step says nothing of the op (classify.ts): the registry settles a skipped replay by its own. */
export declare const CONSENT_SKIP = "the clean replay met the site's cookie-consent step, which says nothing of the operation: the registry replays it itself";
/** What a clean call's answer is as evidence: ok and blocked as they are, a consent wall skipped, else failed. */
export declare function cleanEvidence(r: Pick<CallResult, "class" | "reason" | "wall">): {
    cleanReplay: Evidence["cleanReplay"];
    cleanReason?: string;
};
/**
 * A call healed an op that was the registry version `parent`. When sharing is on and the healed op is
 * public, as a clean replay of its examples shows, it goes up as the version that repairs `parent`.
 * `args`: the healing call's own. The heal may have learned the request from a run made with them, and
 * the export puts `{param}` back only where learning made a slot: a template that spells one anywhere
 * else stays here, as learn_site keeps an op that spells the user's own request.
 */
export declare function healBack(site: string, opName: string, parent: string, o?: {
    fetchImpl?: typeof fetch;
    minIntervalMs?: number;
    signal?: AbortSignal;
    args?: Record<string, unknown>;
}): Promise<ShareOutcome | undefined>;
/**
 * The registry asks for the bodies of claims enough installs hold: each goes up in its anonymous form,
 * but only for a fingerprint this install claimed and that its op still hashes to. The registry's word
 * that k installs agree is its claim, not this machine's: it gets nothing else.
 */
export declare function answerClaims(wanted?: ClaimResult["wanted"], signal?: AbortSignal): Promise<{
    site: string;
    op: string;
    status?: Status;
    reason?: string;
}[]>;
