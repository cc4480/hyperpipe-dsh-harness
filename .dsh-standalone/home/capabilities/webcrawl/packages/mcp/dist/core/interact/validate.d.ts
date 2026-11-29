/**
 * Input checks for /v1/interact. Pure functions so they can be unit-tested
 * and reused by the API route before a workflow run is started.
 */
export declare const INTERACT_ACTION_TYPES: readonly ["click", "fill", "type", "hover", "select", "press", "wait", "scroll", "evaluate", "extract"];
export type InteractActionType = (typeof INTERACT_ACTION_TYPES)[number];
export declare const MAX_INTERACT_ACTIONS = 20;
export interface InteractAction {
    type: InteractActionType;
    selector?: string;
    text?: string;
    value?: string;
    key?: string;
    ms?: number;
    y?: number;
    script?: string;
    timeoutMs?: number;
}
/** Browser session length: 2 min by default (first minute in the base price), 10 min max. */
export declare const DEFAULT_SESSION_SECONDS = 120;
export declare const MAX_SESSION_SECONDS = 600;
export type ValidateResult = {
    ok: true;
    url: string;
    actions: InteractAction[];
    sessionSeconds: number;
} | {
    ok: false;
    error: string;
};
export declare function normalizeActionType(raw: unknown): InteractActionType | undefined;
/** Human label used in the trace, e.g. `Click  #submit`. */
export declare function describeAction(a: InteractAction): string;
export declare function validateInteractRequest(body: Record<string, unknown>): ValidateResult;
