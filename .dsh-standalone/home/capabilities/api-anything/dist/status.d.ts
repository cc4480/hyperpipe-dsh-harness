import { type Outcome } from "./checks.js";
import { type Sealing } from "./seal.js";
export interface Window {
    calls: number;
    /** share of calls answered ok, 0..1 */
    ok: number;
    /** calls per tier that answered them; a call that sent nothing has none */
    tiers: Partial<Record<"1" | "2" | "3", number>>;
    heals: number;
    medianMs: number;
}
export interface OpStatus {
    op: string;
    stale?: {
        until: string;
        reason: string;
    };
    tier?: {
        remembered?: 1 | 2 | 3;
        minTier?: number;
    };
    lastHeal?: {
        at: string;
        strategy: string;
    };
    /** `current` false: the op changed since, so the outcome is of an older version of it */
    lastVerify?: {
        at: string;
        outcome: Outcome;
        current: boolean;
    };
    /** the ledger's writes of the last 24 h, by what each did */
    writes?: Partial<Record<"accepted" | "applied" | "mayHaveApplied" | "notApplied" | "notSent", number>>;
    calls?: {
        "24h"?: Window;
        "7d": Window;
        last: {
            at: string;
            class: string;
            tier?: number;
        };
    };
    degraded?: string;
    /** this install's upload of it, which the registry held for review: its version and why, by category */
    review?: {
        hash: string;
        reasons: string[];
    };
}
export interface SiteStatus {
    site: string;
    cooling?: {
        class: string;
        until: string;
        reason: string;
    };
    ops: OpStatus[];
}
export interface Problem {
    site: string;
    op?: string;
    problem: "cooling" | "stale" | "escalated" | "degraded" | "failing" | "verify" | "write" | "plaintext" | "settings" | "login" | "review";
    detail: string;
    next: string;
}
export interface Status {
    ok: true;
    /** whether session and capture files are sealed here, and if not, why */
    storage: Sealing | {
        sealed: false;
        why: string;
        error: true;
    };
    sites: SiteStatus[];
    problems: Problem[];
}
/** The status of one site, or of every site with something on record here. */
export declare function status(site?: string, now?: number): Status;
