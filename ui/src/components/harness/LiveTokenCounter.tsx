"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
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
 */
export default function LiveTokenCounter() {
  const s = useSyncExternalStore(subscribeLiveTokens, getLiveTokenSnapshot, getLiveTokenSnapshot);
  const [, setTick] = useState(0);
  const streaming = s.status === "streaming";

  // Keep the clock honest between store commits (tool-call pauses).
  useEffect(() => {
    if (!streaming) return;
    const t = setInterval(() => setTick((x) => x + 1), 200);
    return () => clearInterval(t);
  }, [streaming]);

  if (s.status === "idle" || s.startedAt == null) return null;

  const now = s.endedAt ?? Date.now();
  const elapsed = Math.max(0, (now - s.startedAt) / 1000);
  const genSeconds = s.firstChunkAt != null ? Math.max(0.05, (now - s.firstChunkAt) / 1000) : 0;
  const tps = genSeconds > 0 ? s.outputTokens / genSeconds : 0;
  const model = s.model ?? "…";
  const est = !s.usageComplete;
  const title = est
    ? "Live count estimated from streamed output (chars / 4); final usage had not been reported for every model call in this turn."
    : "Settled from the stream's reported usage_metadata for every model call in this turn.";

  return (
    <span
      className="sa-pill sa-pill-muted"
      role="status"
      aria-live="off"
      title={title}
      style={{ gap: 6, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}
    >
      {streaming && <span className="sa-live-dot" aria-hidden="true" />}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", maxWidth: 180 }}>{model}</span>
      {s.status === "error" ? (
        <span>
          stream interrupted · out {est ? "~" : ""}
          {fmt(s.outputTokens)} tok
        </span>
      ) : streaming ? (
        <span>
          out {est ? "~" : ""}
          {fmt(s.outputTokens)} tok · {elapsed.toFixed(1)}s · {fmtRate(tps)} tok/s
        </span>
      ) : s.usageComplete && s.inputTokens != null && s.totalTokens != null ? (
        <span>
          in {fmt(s.inputTokens)} · out {fmt(s.outputTokens)} · total {fmt(s.totalTokens)} ·{" "}
          {fmtRate(tps)} tok/s · {elapsed.toFixed(1)}s
          {s.calls > 1 ? ` · ${s.calls} calls` : ""}
        </span>
      ) : (
        <span>
          out ~{fmt(s.outputTokens)} tok (est) · {fmtRate(tps)} tok/s · {elapsed.toFixed(1)}s
        </span>
      )}
    </span>
  );
}
