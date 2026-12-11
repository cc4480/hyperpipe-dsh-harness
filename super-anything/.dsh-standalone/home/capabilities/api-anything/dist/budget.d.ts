/**
 * A site's request budget, over the default pacing (`store.ts` send slots, ~1 s apart): a longer gap
 * between sends and a cap on requests an hour, from the spec's `pace` with API_ANYTHING_PACE over it.
 * A send that would exceed it is refused (`BudgetSpent`) and the call answers `rate`, so a scheduled
 * caller stays at a person's volume. The check, the slot and the count are one step under pace.json's
 * lock (`store.ts` `reserveSend`); this module only says what fits.
 */
import { type Site } from "./spec.js";
export interface Pace {
    minIntervalMs?: number;
    perHour?: number;
}
/** The budget a send is held to; `exempt` (a write's readback) is counted and never refused. */
export interface SendBudget {
    site: string;
    pace: Pace;
    exempt?: boolean;
}
/** `30s`, `10m`, `2h`, `1d` (or `ms`) as milliseconds; undefined for anything else. */
export declare function parseDuration(text: string): number | undefined;
export declare const HOUR_MS: number;
/** A send under a budget whose slot is further off than this is refused rather than waited for. */
export declare const MAX_PACE_WAIT_MS = 10000;
/** A send the budget refused: nothing went. */
export declare class BudgetSpent extends Error {
    readonly retryAfterMs: number;
    constructor(message: string, retryAfterMs: number);
}
/** API_ANYTHING_PACE is the user's own configuration: a mistake in it is theirs to fix, not the site's or the spec's. */
export declare class PaceConfigError extends Error {
}
/**
 * API_ANYTHING_PACE: entries split by commas or spaces, each `interval=<duration>` or `perHour=<n>`,
 * for every site or, prefixed `<site>:`, for one; a site's own entry wins. 0 turns either off.
 * Example: `interval=2s,perHour=120,google-flights:perHour=30`.
 */
export declare function envPace(site: string, text?: string): Partial<Record<keyof Pace, number>>;
/** The site's budget: its spec's `pace`, each field the environment sets taking its place (0: none). */
export declare function sitePace(site: Site, env?: string): Pace;
export declare const limited: (p: Pace | undefined) => boolean;
/**
 * Why a send at `slot` would go over the budget, given the site's counted sends of the last hour
 * (oldest first); undefined when it fits. Under any budget a slot more than `MAX_PACE_WAIT_MS` off is
 * refused, so concurrent callers past the budget are told to come back rather than queue.
 */
export declare function overBudget(site: string, pace: Pace, sent: number[], slot: number, now: number): BudgetSpent | undefined;
