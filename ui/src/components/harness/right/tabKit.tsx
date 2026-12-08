"use client";
/**
 * Shared kit for the right-sidebar harness tabs: the contention state the
 * Studio SDK reports when a chat turn owns the session writer, a running-session
 * probe that lets mutating controls disable themselves, and the small formatting
 * helpers several tabs render with.
 */
import { Info, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { harness, type HarnessResult } from "@/components/harness/useHarness";

export type RpcError = { code: string; message: string; details?: unknown };

/** The session is owned by an active write handle (a chat turn is running). */
export const WRITER_HELD_CODE = "session/writer-held";

/**
 * Whether one RPC failure is the write-handle contention the Studio SDK
 * reports while a chat turn owns the session. The code is authoritative; the
 * message check keeps older gateways that only forward the text detected.
 */
export function isWriterHeld(error: RpcError | null | undefined): boolean {
  if (!error) return false;
  return error.code === WRITER_HELD_CODE || /already owned by an active write handle/i.test(error.message);
}

/** Copy shown instead of a raw error when a mutation hit the chat's write handle. */
export const BUSY_COPY = "This session is busy in a chat turn. Read-only actions still work; retry when the turn ends.";

/**
 * Track whether the harness Session is running (a live chat turn). Reads the
 * Session list once per check; while running it re-checks every 10 s so the
 * mutating controls come back by themselves when the turn ends.
 */
export function useSessionRunning(sessionId: string | null): {
  running: boolean;
  checking: boolean;
  recheck: () => void;
} {
  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!sessionId) {
      setRunning(false);
      return;
    }
    let live = true;
    setChecking(true);
    void harness<{ items: Array<{ sessionId: string; running?: boolean }> }>("session/list", { _request: {} })
      .then((r) => {
        if (!live) return;
        setChecking(false);
        if (r.ok) setRunning((r.value.items ?? []).some((s) => s.sessionId === sessionId && s.running === true));
      })
      .catch(() => { if (live) setChecking(false); });
    return () => { live = false; };
  }, [sessionId, nonce]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNonce((n) => n + 1), 10_000);
    return () => clearInterval(timer);
  }, [running]);
  const recheck = useCallback(() => setNonce((n) => n + 1), []);
  return { running, checking, recheck };
}

/**
 * Render one failed RPC: write-handle contention becomes an informational
 * status (never a red error), everything else keeps the tab's error styling.
 */
export function RpcFailure({ error, running, onRecheck, tone = "muted" }: {
  error: RpcError;
  /** Session-known running state; when undefined the probe is not shown. */
  running?: boolean;
  onRecheck?: () => void;
  tone?: "muted" | "danger";
}) {
  if (isWriterHeld(error)) {
    return (
      <div
        role="status"
        style={{
          display: "flex", alignItems: "flex-start", gap: 6, fontSize: 12, lineHeight: 1.4,
          color: "var(--sa-warn, #fbbf24)", background: "rgba(251,191,36,.08)",
          border: "1px solid rgba(251,191,36,.25)", borderRadius: 6, padding: "6px 8px",
        }}
      >
        <Info size={13} style={{ flex: "none", marginTop: 1 }} />
        <span style={{ flex: 1, minWidth: 0 }}>{BUSY_COPY}</span>
        {onRecheck && running !== undefined && (
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            title="Check whether the chat turn has ended"
            disabled={running}
            onClick={onRecheck}
            style={{ flex: "none", padding: "0 4px", fontSize: 11 }}
          >
            {running ? "Turn running" : "Check again"}
          </button>
        )}
      </div>
    );
  }
  return (
    <div style={{ color: tone === "danger" ? "#e5484d" : "#f87171", fontSize: 12, whiteSpace: "pre-wrap" }}>
      {error.message} ({error.code})
    </div>
  );
}

/** One-line running/busy strip shared by the mutating tabs. */
export function SessionBusyLine({ running, checking, onRecheck }: { running: boolean; checking: boolean; onRecheck: () => void }) {
  if (!running && !checking) return null;
  return (
    <div className="sa-hmuted" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
      {checking ? <Loader2 size={11} className="animate-spin" /> : <Info size={11} />}
      <span style={{ flex: 1, minWidth: 0 }}>
        {running ? "A chat turn is running on this session; mutating actions are disabled until it ends." : "Checking the session state…"}
      </span>
      {running && (
        <button type="button" className="sa-btn sa-btn-ghost" title="Check again" onClick={onRecheck} style={{ padding: "0 4px" }}>
          <RefreshCw size={11} />
        </button>
      )}
    </div>
  );
}

/** Compact state marker shared by the job, subagent and todo rows. */
export function StateDot({ state }: { state: "ongoing" | "done" | "idle" | "warning" | "error" }) {
  const color = state === "ongoing" ? "var(--sa-signal, #3fb950)"
    : state === "done" ? "var(--sa-signal, #3fb950)"
      : state === "warning" ? "var(--sa-warn, #fbbf24)"
        : state === "error" ? "#f87171" : "var(--sa-muted, #8b949e)";
  return <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: color, flex: "none", display: "inline-block" }} />;
}

/** Duration in at most two adjacent units, like the harness rows. */
export function fmtDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const seconds = total % 60;
  const minutes = Math.floor(total / 60) % 60;
  const hours = Math.floor(total / 3600);
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

/** Byte size in the harness rows' units. */
export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

/** Compact token count shared in shape with the harness stats strip. */
export function fmtTokens(value: number): string {
  const scaled = (next: number) => (next >= 100 ? String(Math.round(next)) : String(Math.round(next * 10) / 10));
  if (value < 1000) return `${value} tok`;
  if (value < 1_000_000) return `${scaled(value / 1000)}K tok`;
  return `${scaled(value / 1_000_000)}M tok`;
}

/** Drop harness system reminders from user-visible text. */
export function stripReminders(text: string): string {
  return text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim();
}

/** Flatten an LLM content block list (or a plain string) into text. */
export function textOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((block: any) => {
      if (block?.type === "text") return String(block.text ?? "");
      if (block?.type === "tool-call") return `${block.name ?? "tool"}(${block.arguments ?? ""})`;
      if (block?.type === "reasoning") return String(block.text ?? "");
      return "";
    })
    .filter(Boolean)
    .join(" ")
    .trim();
}

/** Single-line clip for row summaries. */
export function clip(text: string, max = 220): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

/** Result of an RPC rendered as a value or its failure. */
export type Settled<T> = { ok: true; value: T } | { ok: false; error: RpcError };

/** Narrow a HarnessResult into the tab kit's failure shape. */
export function settle<T>(result: HarnessResult<T>): Settled<T> {
  return result.ok ? { ok: true, value: result.value } : { ok: false, error: result.error };
}
