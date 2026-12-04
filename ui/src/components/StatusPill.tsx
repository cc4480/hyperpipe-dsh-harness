"use client";

import {
  Activity,
  AlertCircle,
  Check,
  Cpu,
  Shield,
  ShieldAlert,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface ModelPreset {
  id: string;
  label: string;
  providerName: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  description: string;
}

interface StatusPayload {
  llmConfigured: boolean;
  providerName?: string;
  model: string;
  baseUrl?: string;
  totals?: { entries: number; unique: number; apps: number };
  gateway?: { configured?: number; catalog?: { tools?: number } };
  autonomy?: {
    mode: "observe" | "armed";
    queue?: { pending: number; in_flight?: number; submitted?: number };
  };
}

export function StatusPill() {
  const [data, setData] = useState<StatusPayload | null>(null);
  const [presets, setPresets] = useState<ModelPreset[]>([]);
  const [keySource, setKeySource] = useState<string>("none");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [statusRes, cfgRes] = await Promise.all([
        fetch("/api/status"),
        fetch("/api/config"),
      ]);
      if (statusRes.ok) {
        setData((await statusRes.json()) as StatusPayload);
      }
      if (cfgRes.ok) {
        const cfg = (await cfgRes.json()) as {
          presets?: ModelPreset[];
          keySource?: string;
        };
        if (cfg.presets) setPresets(cfg.presets);
        if (cfg.keySource) setKeySource(cfg.keySource);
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

  async function selectPreset(p: ModelPreset) {
    setBusy(true);
    setSavedMsg(null);
    try {
      await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerName: p.providerName,
          baseUrl: p.baseUrl,
          model: p.model,
          persist: true,
        }),
      });
      setSavedMsg(`Active: ${p.model}`);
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
        title="Model, Gateway & Autonomy Controls"
      >
        <span className={`sa-dot ${data?.llmConfigured ? "sa-dot-ok" : "sa-dot-warn"}`} />
        <span>{data?.model ?? "deepseek-chat"}</span>
        <span className="sa-muted-sep">·</span>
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
              <Cpu size={14} /> Model & Super-Anything Runtime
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
                No model credential detected yet. Pick a local tunnel preset below or configure a
                key in Command Deck.
              </span>
            </div>
          )}

          <div className="sa-pop-grid">
            <div className="sa-pop-kv">
              <span>Active Model</span>
              <code>{data?.model ?? "deepseek-chat"}</code>
            </div>
            <div className="sa-pop-kv">
              <span>Auth Source</span>
              <code>{keySource}</code>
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
                {data?.autonomy?.queue?.submitted ?? data?.autonomy?.queue?.in_flight ?? 0} active
              </code>
            </div>
          </div>

          {presets.length > 0 && (
            <div className="sa-preset-list">
              <div className="sa-preset-heading">
                <Sparkles size={12} /> Switch Model / Tunnel
              </div>
              {presets.map((p) => {
                const active = data?.model === p.model && data?.baseUrl === p.baseUrl;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`sa-preset-item ${active ? "is-active" : ""}`}
                    disabled={busy}
                    onClick={() => void selectPreset(p)}
                  >
                    <div>
                      <div className="sa-preset-label">{p.label}</div>
                      <div className="sa-preset-sub">{p.model}</div>
                    </div>
                    {active && <Check size={13} className="sa-text-signal" />}
                  </button>
                );
              })}
            </div>
          )}

          {savedMsg && <div className="sa-inline-note">{savedMsg}</div>}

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
