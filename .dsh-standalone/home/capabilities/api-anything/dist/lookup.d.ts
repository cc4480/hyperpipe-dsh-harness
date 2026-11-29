/**
 * Derived slots (DESIGN.md "Request template"): the lookup a call sends before the op's own request
 * at tiers 1 and 2, whose JSON answer holds the value (a slug's numeric id).
 */
import { type Class, type Observed } from "./classify.js";
import { type SendOptions, type Sent } from "./http.js";
import type { Session } from "./session.js";
import type { Lookup, Operation } from "./spec.js";
/** What a lookup that did not answer with its value said; the op's own request was never sent. */
export interface LookupJudged {
    class: Class;
    reason: string;
    status?: number;
    missing?: boolean;
    server?: boolean;
    retryAfterMs?: number;
}
/** A lookup that did not answer with its value: nothing of the op's own request was sent. */
export declare class LookupFailed extends Error {
    readonly judged: LookupJudged;
    constructor(judged: LookupJudged, cause?: unknown);
}
/** A lookup as the read it is sent as: the op's params, so its args are checked alike, and nothing else of the op. */
export declare function lookupOp(op: Operation, from: Lookup, path?: string): Operation;
/** The lookups an op sends, one per distinct request. */
export declare const lookupsOf: (op: Pick<Operation, "slots">) => Lookup[];
/**
 * The op with each derived leaf set from its lookup's answer and its derived slots gone, so the rest
 * of the send treats it as any op; the op itself when it has none. `fetchOne` sends a lookup at the
 * call's tier. Throws `LookupFailed`, or `AddressRefused` and `ReadWrites` as the op's own send would.
 */
export declare function derive(op: Operation, fetchOne: (lookup: Operation) => Promise<Observed>): Promise<Operation>;
/**
 * `send`, each lookup first: sent by `send` too, with the same options. A cookie a lookup's answer sets
 * (a rotated session) rides on the requests after it, as in the browser, and goes to the jar with the rest.
 */
export declare function sendDerived(op: Operation, args: Record<string, unknown>, session: Session, opts: SendOptions): Promise<Sent>;
