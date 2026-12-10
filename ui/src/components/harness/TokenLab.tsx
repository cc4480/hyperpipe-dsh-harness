"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getLiveTokenSnapshot, subscribeLiveTokens } from "@/lib/liveTokens";
import {
  BENCH_PROMPT,
  BENCH_PROMPT_ID,
  aggregateByModel,
  benchSpread,
  type TokenRunRecord,
} from "@/lib/tokenRuns";
import { runBenchOnce } from "@/lib/streamMeasure";

const fmt = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString());
const fmtRate = (n: number | null | undefined) =>
  n == null ? "—" : n >= 100 ? String(Math.round(n)) : n.toFixed(1);
const fmtSec = (ms: number | null | undefined) =>
  ms == null ? "—" : ms >= 10000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`;
const fmtClock = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleTimeString([], { hour12: false }) +
        " " +
        d.toLocaleDateString([], { month: "short", day: "numeric" });
};

/**
 * Token Lab (Agent N): the advanced token counter panel behind the header
 * chip. Per-turn precise breakdown (TTFT / prefill / decode from real
 * usage_metadata + high-resolution stream timestamps), persisted run
 * history, per-model consistency stats, and a repeatable bench runner that
 * fires a fixed prompt through /api/chat against the currently selected
 * model. Formulas are footnoted in the panel; estimates never enter history.
 */
export default function TokenLab() {
  const s = useSyncExternalStore(subscribeLiveTokens, getLiveTokenSnapshot, getLiveTokenSnapshot);
  const [open, setOpen] = useState(false);
  const [runs, setRuns] = useState<TokenRunRecord[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [benchN, setBenchN] = useState(3);
  const [benchBusy, setBenchBusy] = useState(false);
  const [benchProgress, setBenchProgress] = useState("");
  const [benchResults, setBenchResults] = useState<TokenRunRecord[]>([]);
  const [benchError, setBenchError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // The panel opens upward from the composer bar; on the new-chat screen that
  // bar sits mid-page, so the panel is capped to the room above the button.
  const [roomAbove, setRoomAbove] = useState<number | null>(null);

  const streaming = s.status === "streaming";

  const loadRuns = useCallback(async () => {
    try {
      const res = await fetch("/api/token-runs");
      if (!res.ok) return;
      const data = (await res.json()) as { runs?: TokenRunRecord[] };
      if (Array.isArray(data.runs)) setRuns(data.runs);
    } catch {
      // History is best-effort; the panel still shows the live turn.
    }
  }, []);

  useEffect(() => {
    if (open) void loadRuns();
  }, [open, loadRuns]);

  // A turn just settled (the tap already appended it): refresh history.
  const prevStatus = useRef(s.status);
  useEffect(() => {
    if (prevStatus.current === "streaming" && s.status === "done" && open) {
      const t = setTimeout(() => void loadRuns(), 350);
      return () => clearTimeout(t);
    }
    prevStatus.current = s.status;
  }, [s.status, open, loadRuns]);

  const runBench = useCallback(async () => {
    if (benchBusy) return;
    setBenchBusy(true);
    setBenchError(null);
    setBenchResults([]);
    const controller = new AbortController();
    abortRef.current = controller;
    const collected: TokenRunRecord[] = [];
    try {
      for (let i = 1; i <= benchN; i++) {
        if (controller.signal.aborted) break;
        setBenchProgress(`running ${i} of ${benchN}…`);
        const record = await runBenchOnce(controller.signal);
        collected.push(record);
        setBenchResults([...collected]);
        // Persist with the same fire-and-forget contract as normal turns.
        try {
          await fetch("/api/token-runs", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(record),
          });
        } catch {
          // best-effort
        }
      }
      if (controller.signal.aborted) setBenchProgress("cancelled");
      else setBenchProgress(`done — ${collected.length} run${collected.length === 1 ? "" : "s"} recorded`);
      void loadRuns();
    } catch (e) {
      if ((e as Error)?.name === "AbortError") setBenchProgress("cancelled");
      else {
        setBenchError(e instanceof Error ? e.message : String(e));
        setBenchProgress("");
      }
    } finally {
      setBenchBusy(false);
      abortRef.current = null;
    }
  }, [benchBusy, benchN, loadRuns]);

  const clearHistory = useCallback(async () => {
    try {
      await fetch("/api/token-runs", { method: "DELETE" });
    } catch {
      // best-effort
    }
    setConfirmClear(false);
    setBenchResults([]);
    void loadRuns();
  }, [loadRuns]);

  const stats = aggregateByModel(runs);
  const recent = [...runs].slice(-8).reverse();
  const spread = benchSpread(benchResults);
  const last = s.lastTurn;

  // Live-turn figures for the "latest turn" block while streaming.
  const liveElapsedMs = s.startedAt != null ? (s.endedAt ?? Date.now()) - s.startedAt : null;

  return (
    <span className="sa-tokenlab-wrap">
      <button
        type="button"
        className="sa-pill sa-pill-muted"
        onClick={(e) => {
          // Room between the button and the bottom of the chat header, which draws above the panel.
          const header = document.querySelector(".openui-agent-thread-header");
          const ceiling = header ? header.getBoundingClientRect().bottom : 0;
          setRoomAbove(Math.floor(e.currentTarget.getBoundingClientRect().top - ceiling) - 12);
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        title="Token Lab: precise per-turn token metrics, run history, per-model stats, repeatable bench"
        style={{ gap: 6, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", cursor: "pointer" }}
      >
        Token Lab {open ? "▾" : "▸"}
      </button>
      {open && (
        <div
          className="sa-tokenlab"
          role="dialog"
          aria-label="Token Lab"
          style={roomAbove != null ? { maxHeight: `min(72vh, 720px, ${Math.max(200, roomAbove)}px)` } : undefined}
        >
          <div className="sa-tokenlab-head">
            <strong>Token Lab</strong>
            <span className="sa-tokenlab-sub">
              settled numbers come from the stream&apos;s real usage_metadata — never estimates
            </span>
          </div>

          <section>
            <h4>{streaming ? "Live turn" : "Latest turn"}</h4>
            {streaming ? (
              <div className="sa-tokenlab-grid">
                <span>model</span>
                <b>{s.model ?? "…"}</b>
                <span>TTFT</span>
                <b>{s.ttftMs != null ? fmtSec(s.ttftMs) : "waiting for first chunk…"}</b>
                <span>output so far</span>
                <b>
                  {s.usageComplete ? "" : "~"}
                  {fmt(s.outputTokens)} tok (live)
                </b>
                <span>elapsed</span>
                <b>{liveElapsedMs != null ? fmtSec(liveElapsedMs) : "—"}</b>
              </div>
            ) : last ? (
              <div className="sa-tokenlab-grid">
                <span>model</span>
                <b>
                  {last.model ?? "—"}
                  {last.provider ? ` · ${last.provider}` : ""}
                  {last.bench ? " · bench" : ""}
                </b>
                <span>decode rate</span>
                <b className="sa-tokenlab-hero">{fmtRate(last.decode_tps)} tok/s</b>
                <span>TTFT</span>
                <b>{fmtSec(last.ttft_ms)}</b>
                <span>prefill rate</span>
                <b>{fmtRate(last.prefill_tps)} tok/s</b>
                <span>in / out / total</span>
                <b>
                  {fmt(last.input)} / {fmt(last.output)} / {fmt(last.total)}
                </b>
                <span>elapsed</span>
                <b>
                  {fmtSec(last.elapsed_ms)}
                  {last.calls > 1 ? ` · ${last.calls} calls` : ""}
                </b>
                {!last.usageComplete && (
                  <>
                    <span>usage</span>
                    <b>not fully reported — excluded from rate stats</b>
                  </>
                )}
              </div>
            ) : (
              <p className="sa-tokenlab-note">No settled turn yet this session — send a message.</p>
            )}
          </section>

          <section>
            <h4>Bench — fixed prompt, currently selected model</h4>
            <p className="sa-tokenlab-note">
              Prompt ({BENCH_PROMPT_ID}): “{BENCH_PROMPT}”
            </p>
            <div className="sa-tokenlab-row">
              <label>
                runs{" "}
                <select
                  value={benchN}
                  onChange={(e) => setBenchN(Number(e.target.value))}
                  disabled={benchBusy}
                >
                  {[1, 3, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="sa-pill" onClick={() => void runBench()} disabled={benchBusy}>
                Run test
              </button>
              {benchBusy && (
                <button
                  type="button"
                  className="sa-pill sa-pill-muted"
                  onClick={() => abortRef.current?.abort()}
                >
                  Cancel
                </button>
              )}
              {benchProgress && <span className="sa-tokenlab-note">{benchProgress}</span>}
            </div>
            {benchError && <p className="sa-tokenlab-error">bench failed: {benchError}</p>}
            {benchResults.length > 0 && (
              <p className="sa-tokenlab-note">
                this session&apos;s bench decode:{" "}
                {spread.n > 0 ? (
                  <>
                    <b>
                      {fmtRate(spread.min)}–{fmtRate(spread.max)} tok/s
                    </b>{" "}
                    · mean {fmtRate(spread.mean)} tok/s over {spread.n} scored run
                    {spread.n === 1 ? "" : "s"}
                  </>
                ) : (
                  "no scored runs (usage not reported)"
                )}
              </p>
            )}
          </section>

          <section>
            <h4>Per-model stats — all recorded runs</h4>
            {stats.length === 0 ? (
              <p className="sa-tokenlab-note">No history yet.</p>
            ) : (
              <table className="sa-tokenlab-table">
                <thead>
                  <tr>
                    <th>model</th>
                    <th>runs</th>
                    <th>decode mean</th>
                    <th>median</th>
                    <th>min–max</th>
                    <th>TTFT mean</th>
                    <th>avg in/out</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((m) => (
                    <tr key={m.model}>
                      <td>{m.model}</td>
                      <td>
                        {m.runs}
                        {m.scoredRuns !== m.runs ? ` (${m.scoredRuns} scored)` : ""}
                      </td>
                      <td>
                        <b>{fmtRate(m.decodeMean)}</b>
                      </td>
                      <td>{fmtRate(m.decodeMedian)}</td>
                      <td>
                        {fmtRate(m.decodeMin)}–{fmtRate(m.decodeMax)}
                      </td>
                      <td>{fmtSec(m.ttftMean)}</td>
                      <td>
                        {fmt(m.avgInput)} / {fmt(m.avgOutput)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section>
            <h4>Recent runs</h4>
            {recent.length === 0 ? (
              <p className="sa-tokenlab-note">Nothing recorded yet.</p>
            ) : (
              <table className="sa-tokenlab-table">
                <thead>
                  <tr>
                    <th>time</th>
                    <th>model</th>
                    <th>decode</th>
                    <th>TTFT</th>
                    <th>in / out</th>
                    <th>elapsed</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r, i) => (
                    <tr key={`${r.timestamp}-${i}`} className={r.usageComplete ? "" : "sa-tokenlab-dim"}>
                      <td>{fmtClock(r.timestamp)}</td>
                      <td>
                        {r.model ?? "—"}
                        {r.bench ? " · bench" : ""}
                      </td>
                      <td>{r.usageComplete ? `${fmtRate(r.decode_tps)} tok/s` : "no usage reported"}</td>
                      <td>{fmtSec(r.ttft_ms)}</td>
                      <td>
                        {fmt(r.input)} / {fmt(r.output)}
                      </td>
                      <td>{fmtSec(r.elapsed_ms)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="sa-tokenlab-row">
              {confirmClear ? (
                <>
                  <span className="sa-tokenlab-note">Clear all recorded runs?</span>
                  <button type="button" className="sa-pill" onClick={() => void clearHistory()}>
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    className="sa-pill sa-pill-muted"
                    onClick={() => setConfirmClear(false)}
                  >
                    Keep
                  </button>
                </>
              ) : (
                runs.length > 0 && (
                  <button
                    type="button"
                    className="sa-pill sa-pill-muted"
                    onClick={() => setConfirmClear(true)}
                  >
                    Clear history
                  </button>
                )
              )}
            </div>
          </section>

          <footer className="sa-tokenlab-foot">
            TTFT = first chunk − request sent. Prefill = input tokens ÷ TTFT (derived — the window
            includes network and queue time, not pure prefill). Decode = output tokens ÷ (last chunk −
            first chunk), summed across the turn&apos;s model calls. Rates use real usage_metadata
            only; turns without complete usage are recorded but excluded from rate stats.
          </footer>
        </div>
      )}
    </span>
  );
}
