import { type OperationDescription } from "./describe.js";
import { type CallOptions, type CallResult, type Tier } from "./execute.js";
import { type JsonSchema } from "./schema.js";
import type { Request, Trigger } from "./spec.js";
/** A callable operation and the trigger-page prefixes a host can match against browser URLs. */
export interface HostOperation {
    name: string;
    readOnly: boolean;
    description?: string;
    /** Static origin + path before the first {param}; templated origins and invalid URLs are omitted. */
    pages: string[];
}
/** One locally installed site. signedIn is a caution, not a verified login. */
export interface HostSite {
    name: string;
    source: "user" | "bundled" | "pulled";
    hosts: string[];
    /** Whether a call may run under the user's account; anonymity needs positive evidence (docs/HOST.md). */
    signedIn: boolean;
    operations: HostOperation[];
}
/** An offline preview, or the same input/error class call() would return without sending. */
export type CallPlan = {
    ok: true;
    site: string;
    op: string;
    readOnly: boolean;
    signedIn: boolean;
    /** Starting transport tier, with the same remembered-tier and cap rules as call(). */
    tier: Tier;
    /** Approved transport cap. Changing it requires a new plan. */
    maxTier: Tier;
    /** Defaults filled; these are call arguments, not redacted display text. */
    args: Record<string, unknown>;
    /** Like CLI --dry: credentials are placeholders. UUIDs and derived values are placeholders too. */
    request: Request;
    /** Tier-3 steps, companion matches, and the count/step indices of confirms the page may accept. */
    trigger?: Omit<Trigger, "confirms"> & {
        confirms?: {
            count: number;
            steps: number[];
        };
    };
    /** SHA-256 binding args, spec, preview, tier and cap to this approval. */
    fingerprint: string;
} | {
    ok: false;
    result: CallResult;
};
type ReadyPlan = Extract<CallPlan, {
    ok: true;
}>;
/**
 * An op's description, with `resultSchema` beside `params`: a JSON Schema describing the CallResult
 * of a call of the stored recipe, its whole answer rather than a `view.fields` projection of it.
 * Descriptive, not a contract: nothing validates an answer against it, and `data` follows the spec
 * as it is when the call runs, which a heal or a re-add can change.
 */
export type HostOperationDescription = OperationDescription & {
    resultSchema?: JsonSchema;
};
/**
 * Host controls transport, write permission and the answer's shape (`view`; a read's `maxAgeMs` and
 * `changes`), never healing, force or duplicate overrides. Those shape only the answer, so they are
 * not part of the approved plan.
 */
export type HostCallOptions = Pick<CallOptions, "allowWrites" | "maxTier" | "timeoutMs" | "fetchImpl" | "minIntervalMs" | "view" | "maxAgeMs" | "changes" | "changesOnly" | "watch">;
export type HostPlanOptions = Pick<CallOptions, "maxTier">;
/** Point every default bundled-spec/notes lookup at the host's extracted directory. */
export { setBundledDir } from "./store.js";
/** Shared call result and transport tier types, without importing the main library entry. */
export type { CallResult, OperationDescription, Tier };
/** List every valid callable site using local files only; invalid specs/sessions are omitted. */
export declare function hostSites(): HostSite[];
/** Describe one installed site and its caller notes, without pulling, calling or opening a browser. */
export declare function hostSite(name: string): {
    site: HostSite;
    notes?: string;
    operations: HostOperationDescription[];
} | undefined;
/** Build a redacted preview and approval hash. No requests, file writes or browser launch. */
export declare function planCall(site: string, op: string, args?: Record<string, unknown>, opts?: HostPlanOptions): CallPlan;
/**
 * Re-plan immediately before calling; any difference from the approved plan, in the spec or in what
 * was shown, refuses without sending. Calls only the installed op, with every write gate intact.
 */
export declare function callPlanned(plan: ReadyPlan, opts?: HostCallOptions): Promise<CallResult>;
/**
 * Let the process exit: `shutdown` (any background registry work this process started outside host
 * calls, bounded, then the shared browser). Host calls themselves never queue background work.
 */
export declare function closeHost(): Promise<void>;
