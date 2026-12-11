/**
 * Span events streamed from interact / crawl workflow runs and rendered by
 * the trace view. Kept free of Node APIs so the workflow body and the
 * browser bundle can both import it.
 */
export type SpanStatus = "running" | "ok" | "failed" | "skipped";
export type SpanKind = "setup" | "open" | "action" | "read" | "map" | "page" | "charge" | "fetch" | "ocr" | "transcribe";
export interface Span {
    /** Stable id within a run, e.g. `action-3`. Later events with the same id replace earlier ones. */
    id: string;
    kind: SpanKind;
    label: string;
    detail?: string;
    status: SpanStatus;
    /** Milliseconds since the run started. */
    startMs: number;
    durationMs?: number;
    error?: string;
}
export type RunEvent = {
    type: "run";
    runId: string;
    kind: "interact" | "crawl" | "parse";
    url: string;
    startedAt: number;
} | {
    type: "span";
    span: Span;
} | {
    type: "done";
    status: "completed" | "failed";
    error?: string;
};
/** Folds a list of events into the latest state of each span, in first-seen order. */
export declare function foldSpans(events: RunEvent[]): Span[];
export interface SpanSummary {
    total: number;
    ok: number;
    failed: number;
    skipped: number;
    running: number;
    durationMs: number;
    /** 1-based index among spans of the given kind, of the first failure. */
    firstFailedIndex?: number;
}
export declare function summarizeSpans(spans: Span[], kind?: SpanKind): SpanSummary;
