import { type Leaf, type Step } from "./codec.js";
import { type Match, type Operation, type Request, type Slot, type Trigger } from "./spec.js";
import type { CaptureResult, Exchange, StoredCookie } from "./types.js";
export type Args = Record<string, unknown>;
export interface LearnInput {
    exchanges: Exchange[];
    /** the second trigger run, made with examples[1] */
    exchanges2?: Exchange[];
    examples: [Args] | [Args, Args];
    cookies: StoredCookie[];
    match?: Match;
    /** exchange id to learn from, when the agent already chose one */
    id?: number;
    name: string;
    trigger: Trigger;
    readOnly: boolean;
    loginCookies?: string[];
    /** cookie names a signed-out visit is given (`Session.guestCookies`): none is evidence of a sign-in */
    guestCookies?: string[];
    /** header or field names a human marked as public constants: kept literal, never session refs */
    public?: string[];
    /** the page origin's localStorage/sessionStorage at capture time: a request repeating a value is a session: ref */
    storage?: Record<string, string>;
    /** when several requests carry the values, prefer one this accepts (the response recipe resolves on it) */
    accepts?: (e: Exchange) => boolean;
    /** where the page was during the capture (capturePages): an echo of these is not evidence */
    pages?: string[];
    /**
     * heal: the op's own places for its params, with the leaf there and the param's pattern. A param
     * the page filled with its own value at one of them (it chose its own date range) keeps it, where
     * it still holds the same kind of value; see paramSlots.
     */
    established?: Established[];
    /**
     * heal: the op's derived slots. One run cannot show a value is looked up, so a recapture keeps a
     * derived slot only at these places (derivedSlots).
     */
    derived?: {
        at: Step[];
        path: string;
    }[];
}
type Established = {
    slot: Slot;
    type: Leaf["type"];
    value: string;
    pattern?: string;
    /** arrayAround the place in the op's own request */
    around?: string;
};
/**
 * The array a place sits in, by position, with every param's place as "p" and the rest as they are: a
 * field inserted beside a kept place, or a constant that traded places with it, changes it. Undefined
 * outside an array.
 */
export declare function arrayAround(leaves: Leaf[], at: Step[], places: Set<string>): string | undefined;
/** The args a trigger has no `{name}` for, in its URL, its soft-navigation page or its steps. */
export declare const unplaced: (t: Trigger, args: Args) => string[];
export interface Learned {
    operation: Operation;
    /** the captured request it was learned from */
    exchange: Exchange;
    /** run 2's request the two-run diff read, when it found one */
    exchange2?: Exchange;
    warnings: string[];
    /** literal values of session: refs, for the session store; never written to the spec */
    sessionValues: Record<string, string>;
    /** the names in `sessionValues` that are settings, not credentials; a save-time scan skips them */
    settings: string[];
}
export declare const ASSET_EXT: RegExp;
export interface Candidate {
    id: number;
    method: string;
    url: string;
    resourceType: string;
    status?: number;
    contentType?: string;
    operationName?: string;
    /** params whose example value the request carries */
    hits: string[];
    size: number;
    score: number;
}
/** Every URL a run's page had: its main frame's locations (pushState included) and where it ended. */
export declare const capturePages: (c: CaptureResult) => string[];
/** The pages a capture ran on: its documents, every Referer, and any extra (the filled trigger, capturePages). */
export declare function pageUrls(exchanges: Exchange[], extra?: string[]): string[];
/** The second trigger run and the example it was made with. */
type Second = {
    exchanges: Exchange[];
    args: Args;
};
/**
 * Noise-filtered requests, best first: carries the example values, succeeded, returned JSON.
 * `all`: the caller already chose the pool (a match), so only preflights are dropped.
 * `pages`: the capture's page URLs (default: its documents and Referers); a value found only in an
 * echo of them is no hit. A data-less answer (a beacon's ack) ranks below every real answer.
 * `second`: the other run, which says where a short example (under 3 characters) is carried.
 */
export declare function rankCandidates(exchanges: Exchange[], args?: Args, o?: {
    all?: boolean;
    pages?: string[];
    second?: Second;
}): Candidate[];
/**
 * GraphQL-ish operation name from the body (a batch's first op too), form, query, or Meta's
 * friendly-name header; else the name in the query text (`query SearchProducts(...)`).
 */
export declare function operationNameOf(req: Request): string | undefined;
/** Long random-looking token: a queryId/hash, never a word. A digit is not required (~2% of base64url ids lack one). */
export declare const hashLike: (s: string) => boolean;
export declare function matches(m: Match, req: Request): boolean;
/** A request that is not the op's, by the same identity: a path segment holding an example value is a wildcard too. */
export declare function requestMatch(req: Request, args: Args): Match;
/**
 * Example values are distinct and can be located. A short one can only with `other`, the other
 * example set, holding a different value for the same param: it is then placed where a whole leaf
 * equals it in its run and the other value in the other run.
 */
export declare function checkExamples(args: Args, label: string, other?: Args): void;
/** Path to the richest array carrying an example value, else the object holding it, else the biggest array. */
export declare function suggestExtract(root: unknown, values: string[]): string | undefined;
export declare const UUID: RegExp;
/**
 * `places` made gen slots. A ref there (a credential-named idempotency key) gives way, and
 * `sessionValues` loses what no slot uses any more; the leaf is blanked.
 */
export declare function asGenerated(t: Pick<Operation, "request" | "slots" | "volatile">, places: Step[][], sessionValues: Record<string, string>): Pick<Operation, "request" | "slots" | "volatile">;
/** Every scalar of a JSON answer (no boolean or null) by its text, at its shortest path in getPath's form. */
export declare function scalarPaths(root: unknown, budget?: number): Map<string, string>;
/** A leaf of a request whose value an earlier answer of the run held: maybe looked up, not a constant. */
export interface LookedUp {
    leaf: Leaf;
    /** the earlier GET on the same host that carries example values and answered 2xx JSON */
    lookup: Exchange;
    /** where its answer holds the leaf's value (the shortest such path) */
    path: string;
    /** the params whose example it carries */
    params: string[];
}
/**
 * The leaves of `e` an earlier request of the run may have looked up: a whole leaf that holds no
 * example value, no live session value and is not named like a credential, whose value an earlier
 * GET on the same host that carries example values answered as JSON. Latest lookup first.
 */
export declare function lookedUp(exchanges: Exchange[], e: Exchange, args: Args, pages: string[], live?: (v: string) => boolean): LookedUp[];
export declare function learnOperation(input: LearnInput): Learned;
export {};
