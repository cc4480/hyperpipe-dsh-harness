/**
 * What a call tells the registry (docs/REGISTRY.md "Maintenance by the crowd"), and the work it starts
 * there: a report of how a registry version did, a healed version shared back, a bundled site upgraded.
 * All of it only when settings allow sharing, in the background, and dropped on any error: never a
 * reason for a call to wait or fail. The CLI settles it before exit; the MCP server flushes every few seconds.
 */
import type { CallResult } from "./execute.js";
import type { Outcome, Report } from "./registry-api.js";
import type { Operation } from "./spec.js";
/** A call's class as a report's outcome; a call refused before anything was sent reports nothing. */
export declare function outcomeOf(c: CallResult["class"]): Outcome | undefined;
export declare function queueReport(r: Report): void;
/** Run `task` in the background: a failure is dropped, and `settle` waits for it. */
export declare function background(task: (signal: AbortSignal) => Promise<unknown>): void;
/** Send what is queued, signed, in batches; with sharing off it is dropped unsent. */
export declare function flushReports(signal?: AbortSignal): Promise<void>;
/** Wait for the background work, then flush, for at most `ms`; what is left then is stopped. */
export declare function settle(ms: number): Promise<void>;
/** How long `shutdown` gives background work (a bundled site's upgrade, queued reports) before stopping it. */
export declare const SHUTDOWN_MS = 2000;
/**
 * Let a library caller's process exit: background registry work gets up to `SHUTDOWN_MS` to finish
 * and flush queued reports, then whatever is still in flight is aborted, and the browser is closed.
 */
export declare function shutdown(): Promise<void>;
/**
 * After a call of `op` (its spec as the call found it). A healed op is reported as a failure of the
 * version it was, whose stored request drifted, and its repair is shared back (share.ts healBack).
 * `args`: the call's own, which a heal learned from and its heal-back must not share a copy of.
 */
export declare function afterCall(site: string, op: Operation, source: "user" | "registry" | "bundled", r: CallResult, o?: {
    fetchImpl?: typeof fetch;
    minIntervalMs?: number;
    args?: Record<string, unknown>;
}): void;
/** `f`, stopped with `signal` too. */
export declare const withSignal: (f: typeof fetch, signal: AbortSignal) => typeof fetch;
