"use client";
import { useThread, useThreadList } from "@openuidev/react-ui";
import { Gauge } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { harness } from "./useHarness";
import { EmptyState, ErrorState, LoadingRows, PanelSection, StatChip } from "./ui";

const POPOVER_ID = "sa-token-meter-popover";

type Proj = {
  tokenUsage?: { uncachedInputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number };
  contextPressure?: { pressureTokens?: number; projectedTokens?: number; contextWindow?: number };
  contextBreakdown?: { systemTokens: number; toolsTokens: number; messageTokens: number };
  sessionStats?: { turns: number; steps: number; llmMs: number; toolMs: number };
  modelSelection?: { lastUsed?: { model: string } | null; next?: { model: string } | null };
};
type Wallet = { currency: string; balance: string };
type Balance = { status: string; value?: Wallet[]; bonusWallets?: Wallet[] } | null;

const fmt = (n?: number) => {
  if (n == null) return "–";
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return String(n);
};
const full = (n?: number) => (n == null ? "–" : n.toLocaleString());

function Ring({ pct, size = 18 }: { pct: number; size?: number }) {
  const r = (size - 3) / 2;
  const c = 2 * Math.PI * r;
  const color = pct > 0.85 ? "var(--sa-danger)" : pct > 0.6 ? "var(--sa-warn)" : "var(--sa-signal)";
  return (
    <svg width={size} height={size} style={{ flex: "none" }} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={3} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={`${c * Math.min(1, pct)} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

function Row({ k, v, sub }: { k: string; v: string; sub?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 16,
        fontSize: 12,
        paddingLeft: sub ? 10 : 0,
        opacity: sub ? 0.75 : 1,
      }}
    >
      <span style={{ opacity: 0.7 }}>{k}</span>
      <span style={{ fontVariantNumeric: "tabular-nums", textAlign: "right" }}>{v}</span>
    </div>
  );
}

export default function TokenMeter() {
  const threadId = useThreadList((s) => s.selectedThreadId);
  const isRunning = useThread((s) => s.isRunning);
  const [proj, setProj] = useState<Proj | null>(null);
  const [wallets, setWallets] = useState<{ value: Wallet[]; bonus: Wallet[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const wasRunning = useRef(false);
  const seq = useRef(0);
  const balanceSeq = useRef(0);

  const refresh = useCallback(async () => {
    const my = ++seq.current;
    if (!threadId) {
      // A null thread invalidates in-flight reads AND clears the previous error.
      setProj(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const sr = await fetch(`/api/harness/studio-session?threadId=${encodeURIComponent(threadId)}`);
      if (my !== seq.current) return;
      if (sr.status === 404) {
        // The thread has no user message yet: no session exists, and that is
        // an empty state rather than an error.
        setProj(null);
        setError(null);
        return;
      }
      if (!sr.ok) {
        setProj(null);
        setError(`Session lookup failed (${sr.status})`);
        return;
      }
      const { sessionId } = await sr.json();
      const r = await harness<{ values?: Proj }>("session/projections", { request: { sessionId } });
      if (my !== seq.current) return;
      if (r.ok) {
        setProj(r.value?.values ?? null);
        setError(null);
      } else {
        setError(r.error.message);
      }
    } catch (e) {
      if (my === seq.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (my === seq.current) setLoading(false);
    }
  }, [threadId]);

  const loadBalance = useCallback(async () => {
    const my = ++balanceSeq.current;
    setBalanceLoading(true);
    try {
      const r = await harness<Balance>("account/getBalance", {
        client: {
          version: "studio",
          locale: navigator.language || "en",
          timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
        },
      });
      if (my !== balanceSeq.current) return;
      if (r.ok) {
        if (r.value == null) {
          // Signed out: there is no balance to show, and that is not an error.
          setWallets(null);
          setBalanceError(null);
        } else if (r.value.status === "ready") {
          setWallets({ value: r.value.value ?? [], bonus: r.value.bonusWallets ?? [] });
          setBalanceError(null);
        } else {
          // Drop the stale numbers and say why instead of quietly keeping them.
          setWallets(null);
          setBalanceError("Balance request failed");
        }
      } else {
        setWallets(null);
        setBalanceError(r.error.message);
      }
    } catch (e) {
      if (my === balanceSeq.current) {
        setWallets(null);
        setBalanceError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      if (my === balanceSeq.current) setBalanceLoading(false);
    }
  }, []);

  // Thread change.
  useEffect(() => {
    setProj(null);
    void refresh();
  }, [refresh]);

  // After every assistant turn + poll while running.
  useEffect(() => {
    if (wasRunning.current && !isRunning) {
      void refresh();
      void loadBalance();
    }
    wasRunning.current = isRunning;
    if (!isRunning) return;
    const t = setInterval(() => void refresh(), 10000);
    return () => clearInterval(t);
  }, [isRunning, refresh, loadBalance]);

  useEffect(() => {
    if (open) {
      void refresh();
      void loadBalance();
    }
  }, [open, refresh, loadBalance]);

  const u = proj?.tokenUsage;
  const cp = proj?.contextPressure;
  const win = cp?.contextWindow;
  // Occupancy is provider-anchored: contextBreakdown is heuristic composition
  // and must never be presented as the next request's total.
  const used = cp?.projectedTokens ?? cp?.pressureTokens;
  const pct = win != null && used != null ? used / win : undefined;
  const input = u ? u.uncachedInputTokens + u.cacheReadTokens + u.cacheWriteTokens : undefined;
  const total = u ? (input ?? 0) + u.outputTokens : undefined;
  const hitRate = u && input ? u.cacheReadTokens / input : undefined;
  const bd = proj?.contextBreakdown;
  const model = proj?.modelSelection?.lastUsed?.model ?? proj?.modelSelection?.next?.model;

  return (
    <div style={{ position: "relative", display: "inline-block" }} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="sa-btn sa-btn-ghost"
        title="Harness token usage"
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? POPOVER_ID : undefined}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, padding: "2px 8px" }}
      >
        {proj && pct != null ? <Ring pct={pct} /> : <Gauge size={14} />}
        <span style={{ fontVariantNumeric: "tabular-nums" }}>
          {!threadId ? "no thread" : !proj ? (error ? "err" : "–") : win ? `${fmt(used)} / ${fmt(win)}` : fmt(total)}
        </span>
      </button>
      {open && (
        <div
          id={POPOVER_ID}
          role="dialog"
          aria-label="Harness token usage"
          style={{
            position: "absolute", right: 0, bottom: "100%", zIndex: 60, width: 280, maxWidth: "calc(100vw - 24px)",
            padding: 12, display: "flex", flexDirection: "column", gap: 10, borderRadius: 10,
            background: "var(--sa-panel, #1c1c1f)", color: "var(--sa-fog, #e8eef4)",
            border: "1px solid var(--sa-line, rgba(128,128,128,.3))", boxShadow: "0 8px 24px rgba(0,0,0,.35)",
          }}
        >
          {!threadId ? (
            <EmptyState
              icon={<Gauge size={16} />}
              title="No thread selected"
              hint="Pick or create a thread to see its token usage."
            />
          ) : loading && !proj && !error ? (
            <LoadingRows rows={3} label="Loading token usage…" />
          ) : !proj && !error ? (
            <EmptyState
              icon={<Gauge size={16} />}
              title="No harness session for this thread yet"
              hint="Usage appears here after the harness runs a turn."
            />
          ) : null}

          {error && <ErrorState message={error} retry={() => void refresh()} />}

          {proj && (
            <>
              {(win != null || used != null) && (
                <PanelSection title="Context window" hint={model ? `Model · ${model}` : undefined}>
                  {win != null && pct != null ? (
                    <div style={{ height: 6, borderRadius: 3, background: "color-mix(in srgb, currentColor 25%, transparent)", overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${Math.min(100, pct * 100)}%`,
                          height: "100%",
                          background: pct > 0.85 ? "var(--sa-danger)" : pct > 0.6 ? "var(--sa-warn)" : "var(--sa-signal)",
                        }}
                      />
                    </div>
                  ) : null}
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <StatChip
                      label="ctx"
                      value={pct != null ? `${(pct * 100).toFixed(1)}%` : "–"}
                      tone={pct == null ? "muted" : pct > 0.85 ? "danger" : pct > 0.6 ? "warn" : "signal"}
                    />
                    {win != null ? <StatChip label="limit" value={fmt(win)} /> : null}
                  </div>
                  <Row
                    k="Next request"
                    v={
                      used == null
                        ? "–"
                        : win == null || pct == null
                          ? full(used)
                          : `${full(used)} / ${full(win)} (${(pct * 100).toFixed(1)}%)`
                    }
                  />
                  {cp?.pressureTokens != null && <Row k="Last prompt (reported)" v={full(cp.pressureTokens)} sub />}
                  {bd && (
                    <>
                      <Row k="System" v={full(bd.systemTokens)} sub />
                      <Row k="Tools" v={full(bd.toolsTokens)} sub />
                      <Row k="Messages" v={full(bd.messageTokens)} sub />
                    </>
                  )}
                </PanelSection>
              )}

              <PanelSection title="Tokens used (session)">
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <StatChip label="total" value={full(total)} tone="signal" />
                  <StatChip
                    label="cache"
                    value={hitRate != null ? `${(hitRate * 100).toFixed(1)}%` : "–"}
                    tone={hitRate != null && hitRate > 0.5 ? "signal" : "muted"}
                  />
                </div>
                <Row k="Input" v={full(input)} />
                <Row k="Cache hit" v={full(u?.cacheReadTokens)} sub />
                <Row k="Cache miss" v={full(u?.uncachedInputTokens)} sub />
                {!!u?.cacheWriteTokens && <Row k="Cache write" v={full(u.cacheWriteTokens)} sub />}
                {hitRate != null && <Row k="Hit rate" v={`${(hitRate * 100).toFixed(1)}%`} sub />}
                <Row k="Output (incl. reasoning)" v={full(u?.outputTokens)} />
                {proj.sessionStats && <Row k="Turns / steps" v={`${proj.sessionStats.turns} / ${proj.sessionStats.steps}`} />}
              </PanelSection>
            </>
          )}

          {/* Account balance is session-independent: show it (and its errors)
              even when the thread's projections are missing or failed. */}
          {(wallets || balanceError || balanceLoading) && (
            <PanelSection title="Account balance">
              {balanceError ? (
                <ErrorState message={balanceError} retry={() => void loadBalance()} />
              ) : balanceLoading && !wallets ? (
                <LoadingRows rows={2} label="Loading account balance…" />
              ) : wallets ? (
                <>
                  {wallets.value.map((w, i) => <Row key={i} k={w.currency} v={w.balance} />)}
                  {wallets.bonus.map((w, i) => <Row key={`b${i}`} k={`${w.currency} bonus`} v={w.balance} />)}
                  {!wallets.value.length && !wallets.bonus.length && <Row k="Balance" v="–" />}
                </>
              ) : null}
            </PanelSection>
          )}
        </div>
      )}
    </div>
  );
}
