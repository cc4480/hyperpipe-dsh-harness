/**
 * Why the registry holds a version for review, by category: the fixed names `GET /v1/stats` counts
 * (never a stored reason, which can name a host or a cookie of what someone learned), and the words and
 * the next step an uploader is shown. The registry's reasons are `reviewReasons` in registry/src/upload.ts
 * and the claim reason in registry/src/worker.ts; this reads their wording. Pure: the Worker bundles it.
 */
import type { Operation } from "./spec.js";
export declare const REVIEW_CATEGORIES: readonly ["clean-replay-skipped", "clean-replay-failed", "signed-in", "write", "post-read", "own-credential", "cookie-lookup", "login-site", "established-site", "differs-from-live", "public-values", "off-site", "secret-scan", "other"];
export type ReviewCategory = (typeof REVIEW_CATEGORIES)[number];
export declare const reviewCategory: (reason: string) => ReviewCategory;
export interface Held {
    /** the registry's reason, as it gave it */
    reason: string;
    category: ReviewCategory;
    /** the category in words */
    means: string;
}
/**
 * Why a clean replay cannot run on `op` (plain HTTP, no cookies, its own examples), or undefined
 * when it can. `cleanCall` refuses a write by itself; the rest would send a request that proves nothing.
 */
export declare function unreplayable(op: Operation): string | undefined;
/**
 * What the uploader is told of a version held for review: a `reason` saying it is served only to this
 * install and why, each reason with its category and words, and the `next` step. A step exists only
 * where a new version would pass: a skipped replay of a read that lacks examples. A re-upload of the
 * same version is a duplicate and changes nothing, so anything else waits for a maintainer.
 * `cleanReason`: what this machine's clean replay met or why it did not run.
 */
export declare function heldForReview(reasons: string[], o: {
    site: string;
    op?: Operation;
    cleanReason?: string;
}): {
    reason: string;
    next: string;
    held: Held[];
};
/** The next step for a version held for these categories (status reads them from the local op's record). */
export declare function nextStep(categories: ReviewCategory[], o: {
    site: string;
    op?: Operation;
}): string;
/** A review version's categories in words, for `status`. */
export declare const meansOf: (categories: ReviewCategory[]) => string[];
