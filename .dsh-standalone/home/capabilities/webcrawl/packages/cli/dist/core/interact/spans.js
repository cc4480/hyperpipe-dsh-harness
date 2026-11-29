/**
 * Span events streamed from interact / crawl workflow runs and rendered by
 * the trace view. Kept free of Node APIs so the workflow body and the
 * browser bundle can both import it.
 */
/** Folds a list of events into the latest state of each span, in first-seen order. */
export function foldSpans(events) {
    const order = [];
    const byId = new Map();
    for (const e of events) {
        if (e.type !== "span")
            continue;
        if (!byId.has(e.span.id))
            order.push(e.span.id);
        byId.set(e.span.id, e.span);
    }
    return order.map((id) => byId.get(id));
}
export function summarizeSpans(spans, kind) {
    const list = kind ? spans.filter((s) => s.kind === kind) : spans;
    let durationMs = 0;
    let firstFailedIndex;
    const s = { total: list.length, ok: 0, failed: 0, skipped: 0, running: 0 };
    list.forEach((span, i) => {
        s[span.status === "ok" ? "ok" : span.status] += 1;
        if (span.status === "failed" && firstFailedIndex === undefined)
            firstFailedIndex = i + 1;
    });
    for (const span of spans)
        durationMs = Math.max(durationMs, span.startMs + (span.durationMs ?? 0));
    return { ...s, durationMs, firstFailedIndex };
}
