import type { Confirm } from "./spec.js";
import type { CaptureResult } from "./types.js";
/** A confirm() as a run saw it: its message, the origin of the page that asked, and the trigger step (-1: before the first). */
export interface Asked {
    message: string;
    origin: string;
    step: number;
}
/**
 * The message with each arg value it names, as a whole word or number in any letter case, replaced
 * by `[param]`, longest value first: "Delete post 48213?" with id=48213 is `["Delete post ", ["id"], "?"]`.
 * A value matches only between non-word characters, so "12" in "123" stays text.
 */
export declare function confirmTemplate(message: string, args: Record<string, unknown>): (string | [string])[];
/** The digest kept for a confirm: the page's origin, the step, and the message's template. */
export declare const confirmDigest: (a: Asked, args: Record<string, unknown>) => string;
/** The record of the confirms a run accepted (a write's learning: its request was intercepted), made with its args. */
export declare const acceptedConfirms: (c: CaptureResult, args: Record<string, unknown>) => Confirm[];
/**
 * Whether to accept each confirm of a tier-3 run: one that matches a record (the same question
 * with this call's values, at the same step, on the same origin), each record once.
 */
export declare function recordedConfirms(records: Confirm[], args: Record<string, unknown>): (a: Asked) => boolean;
