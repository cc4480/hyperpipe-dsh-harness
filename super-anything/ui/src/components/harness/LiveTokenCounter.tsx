"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useThreadList } from "@openuidev/react-ui";
import { getLiveTokenSnapshot, subscribeLiveTokens } from "@/lib/liveTokens";

const fmt = (n: number) => n.toLocaleString();
const fmtRate = (n: number) => (n >= 100 ? String(Math.round(n)) : n.toFixed(1));

/**
 * Live per-turn token counter for the main chat header (next to TokenMeter,
 * which shows session projections after the fact). Numbers come from the
 * actual /api/chat stream via liveTokensFetch: output counts up as chunks
 * arrive (char estimate, shown with "~"), elapsed time and tok/s tick live,
 * and the settled turn reconciles to the stream's real usage_metadata —
 * prompt / completion / total — with the serving model's name (ls_model_name)
 * beside them, so the numbers are provably the picked model's own.
 *
 * Thread scoping: the token store is a page-level singleton that keeps the
 * last turn's numbers after a run ends, whichever thread produced them.
 * The chip stamps the thread that owns the live snapshot while it streams
 * and only renders for that thread — a new chat (no selected thread) or a
 * different thread never shows a previous thread's stream status. In a
 * thread with no run of its own yet, the chip renders as an invisible
 * placeholder of the same size, so the header bar's geometry is identical
 * before, during and after a run (no layout jump when a run starts).
 */
export default function LiveTokenCounter() {
  const s = useSyncExternalStore(subscribeLiveTokens, getLiveTokenSnapshot, getLiveTokenSnapshot);
  const [, setTick] = useState(0);
  const streaming = s.status === "streaming";
  const selectedThreadId = useThreadList((st) => st.selectedThreadId);

  const ownerRef = useRef<string | null>(null);
  useEffect(() => {
    if (streaming && selectedThreadId) ownerRef.current = selectedThreadId;
  }, [streaming, selectedThreadId]);

  // Keep the clock honest between store commits (tool-call pauses).
  useEffect(() => {
    if (!streaming) return;
    const t = setInterval(() => setTick((x) => x + 1), 200);
    return () => clearInterval(t);
  }, [streaming]);

  // New chat: no selected thread, so no stream chip at all — never a stale
  // status line from a previous thread.
  if (!selectedThreadId) return null;

  const owned =
    ownerRef.current === selectedThreadId && s.startedAt != null && s.status !== "idle";

  if (!owned) {
    // Reserve the chip's slot (invisible) so the header bar never reflows
    // when this thread's first run starts.
    return (
      <span
        className="sa-pill sa-pill-muted"
        aria-hidden="true"
        style={{ whiteSpace: "nowrap", visibility: "hidden", width: 264, maxWidth: 380, minHeight: 21 }}
      />
    );
  }

  const now = s.endedAt ?? Date.now();
  const elapsed = Math.max(0, (now - (s.startedAt as number)) / 1000);
  const genSeconds = s.firstChunkAt != null ? Math.max(0.05, (now - s.firstChunkAt) / 1000) : 0;
  const tps = genSeconds > 0 ? s.outputTokens / genSeconds : 0;
  const model = s.model ?? "…";
  const est = !s.usageComplete;
  const title = est
    ? "Live count estimated from streamed output (chars / 4); final usage had not been reported for every model call in this turn."
    : "Settled from the stream's reported usage_metadata for every model call in this turn.";

  const statusText =
    s.status === "error"
      ? `stream interrupted · out ${est ? "~" : ""}${fmt(s.outputTokens)} tok`
      : streaming
        ? `out ${est ? "~" : ""}${fmt(s.outputTokens)} tok · ${elapsed.toFixed(1)}s · ${fmtRate(tps)} tok/s`
        : s.usageComplete && s.inputTokens != null && s.totalTokens != null
          ? `in ${fmt(s.inputTokens)} · out ${fmt(s.outputTokens)} · total ${fmt(s.totalTokens)} · ${fmtRate(tps)} tok/s · ${elapsed.toFixed(1)}s${s.calls > 1 ? ` · ${s.calls} calls` : ""}`
          : `out ~${fmt(s.outputTokens)} tok (est) · ${fmtRate(tps)} tok/s · ${elapsed.toFixed(1)}s`;

  return (
    <span
      className="sa-pill sa-pill-muted"
      role="status"
      aria-live="off"
      title={title}
      style={{
        gap: 6,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
        maxWidth: 380,
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      {streaming && <span className="sa-live-dot" aria-hidden="true" />}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>
        {model} · {statusText}
      </span>
    </span>
  );
}
