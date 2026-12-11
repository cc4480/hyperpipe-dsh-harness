/**
 * A call with no cookies and no session values, over plain HTTP only: whether an operation is public.
 * learnsite.ts's clean replay asks it before an op is shared automatically, and background verification
 * asks it of someone else's candidate, so neither ever sends the user's sessions.
 */
import { type SendBudget } from "./budget.js";
import { type Class } from "./classify.js";
import type { Operation } from "./spec.js";
export interface CleanResult {
    class: Class;
    reason: string;
    data?: unknown;
    status?: number;
    retryAfterMs?: number;
    /** the site's budget refused the send: nothing went */
    budget?: true;
    /** with `error`: the answer was the site's cookie-consent step (classify.ts), which says nothing of the op */
    wall?: "consent";
    ms: number;
}
export declare function cleanCall(op: Operation, args: Record<string, unknown>, o: {
    site: string;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
    minIntervalMs?: number;
    /** someone else's op (background verification): only https to public addresses, every redirect hop too (`SendOptions.publicOnly`) */
    publicOnly?: boolean;
    /** the site's budget, checked and counted at the send */
    budget?: SendBudget;
}): Promise<CleanResult>;
