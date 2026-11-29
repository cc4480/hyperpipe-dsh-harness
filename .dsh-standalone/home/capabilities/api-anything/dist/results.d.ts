export interface ResultView {
    fields?: string[];
    maxChars?: number;
}
export interface ResultCursor extends ResultView {
    resultId: string;
    /** Item index, or a character offset when format is json. */
    offset: number;
    format?: "json";
}
export interface ResultSlice {
    data: unknown;
    truncated?: string;
    resultId?: string;
    more?: ResultCursor;
    /** data is a fragment of serialized JSON; concatenate fragments, then JSON.parse. */
    encoding?: "json";
}
export interface GetResultOptions extends ResultView {
    offset?: number;
    format?: "json";
}
export declare const RESULT_TTL_MS: number;
export declare const RESULT_LIMIT = 20;
export declare const MIN_RESULT_CHARS = 256;
export declare const MAX_RESULT_CHARS = 200000;
/**
 * The store's file on disk: a new answer evicts the oldest to fit, and one over it alone is not kept.
 * Sealed, the file is the JSON in base64 inside an envelope (seal.ts): the JSON gets three quarters,
 * less a margin for the envelope's own fields.
 */
export declare const RESULT_BYTES: number;
export declare function viewProblem(view: ResultView | undefined): string | undefined;
/** What a view's fields leave of an answer, before any cap: for a list, one entry per item. */
export declare const projectView: (value: unknown, view?: ResultView) => unknown;
/** Call only after classification, extraction, and any write readback have finished. */
export declare function resultView(value: unknown, view?: ResultView, now?: number, callOnly?: boolean): ResultSlice;
/** No network, no spec lookup, and no TTL extension on retrieval. */
export declare function getResult(id: string, opts?: GetResultOptions, now?: number): ({
    ok: true;
    class: "ok";
} & ResultSlice) | {
    ok: false;
    class: "input" | "error";
    reason: string;
};
