"use client";

import { Activity, AlertCircle, Cpu, Shield, ShieldAlert, X, Zap } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface StatusPayload {
  llmConfigured: boolean;
  model: string;
  totals?: { entries: number; unique: number; apps: number };
  gateway?: { configured?: number; catalog?: { tools?: number } };
  autonomy?: {
    mode: "observe" | "armed";
    queue?: { pending: number; in_flight: number; unverified: number; done: number };
    loop?: { running: boolean; ticks: number };
    bridge?: { configured: boolean; tickets?: number; error?: string };
    error?: string;
  };
}

export function StatusPill() {
  const [data, setData] = useState<StatusPayload | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/status");
      if (res.ok) {
        setData((await res.json()) as StatusPayload);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 15000);
    return () => clearInterval(id);
  }, [refresh]);

  async function autonomyAction(body: Record<string, unknown>) {
    setBusy(true);
    try {
      await fetch("/api/autonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  const armed = data?.autonomy?.mode === "armed";
  const appsCount = data?.totals?.apps ?? 16;
  const toolsCount = data?.totals?.entries ?? 650;

  return (
    <div className="sa-status-wrap">
      <button
        type="button"
        className="sa-header-pill"
        onClick={() => setOpen((v) => !v)}
        title="Gateway & Autonomy Status"
      >
        <span className={`sa-dot ${data?.llmConfigured ? "sa-dot-ok" : "sa-dot-warn"}`} />
        <span>
          {appsCount} apps · {toolsCount} tools
        </span>
        <span className={`sa-pill ${armed ? "sa-pill-warn" : "sa-pill-signal"}`}>
          {data?.autonomy?.mode ?? "observe"}
        </span>
      </button>

      {open && (
        <div className="sa-status-popover">
          <div className="sa-pop-head">
            <span className="sa-pop-title">
              <Cpu size={14} /> Super-Anything Runtime
            </span>
            <button
              type="button"
              className="sa-icon-close"
              onClick={() => setOpen(false)}
              aria-label="Close status panel"
            >
              <X size={14} />
            </button>
          </div>

          {!data?.llmConfigured && (
            <div className="sa-pop-alert">
              <AlertCircle size={14} />
              <span>
                <code>OPENAI_API_KEY</code> is not set in <code>ui/.env.local</code>. Chat
                requests will return 503 until configured.
              </span>
            </div>
          )}

          <div className="sa-pop-grid">
            <div className="sa-pop-kv">
              <span>Model</span>
              <code>{data?.model ?? "gpt-4o"}</code>
            </div>
            <div className="sa-pop-kv">
              <span>Gateway</span>
              <code>{data?.gateway?.configured ?? 14} upstreams</code>
            </div>
            <div className="sa-pop-kv">
              <span>Autonomy Gate</span>
              <code className={armed ? "sa-text-warn" : "sa-text-signal"}>
                {armed ? (
                  <>
                    <ShieldAlert size={12} /> armed
                  </>
                ) : (
                  <>
                    <Shield size={12} /> observe
                  </>
                )}
              </code>
            </div>
            <div className="sa-pop-kv">
              <span>Queue</span>
              <code>
                {data?.autonomy?.queue?.pending ?? 0} pending ·{" "}
                {data?.autonomy?.queue?.in_flight ?? 0} active
              </code>
            </div>
          </div>

          <div className="sa-pop-actions">
            <button
              type="button"
              className={`sa-btn ${armed ? "sa-btn-ghost" : "sa-btn-primary"}`}
              disabled={busy}
              onClick={() =>
                autonomyAction({ type: "set_mode", mode: armed ? "observe" : "armed" })
              }
            >
              {armed ? "Switch to Observe" : "Arm Autonomy"}
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              disabled={busy}
              onClick={() => autonomyAction({ type: "tick" })}
            >
              <Zap size={12} /> Tick
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              disabled={busy}
              onClick={() => void refresh()}
            >
              <Activity size={12} /> Refresh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
