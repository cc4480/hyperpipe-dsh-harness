"use client";

import { Activity, AlertCircle, Shield, ShieldAlert, X, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cx, StatChip } from "./harness/ui";
import { STUDIO_CONFIG_CHANGED } from "@/lib/seatRouting";

const POPOVER_ID = "sa-status-popover";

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

/**
 * Live runtime status: provider health, gateway/catalog counts and the
 * autonomy gate. Model selection lives in the single CurrentModelIndicator chip, so
 * this pill never acts as a second model menu.
 */
export function StatusPill() {
  const [data, setData] = useState<StatusPayload | null>(null);
  const [keySource, setKeySource] = useState<string>("none");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Monotonic request id: only the newest refresh is allowed to write state.
  const seqRef = useRef(0);

  // Close the popover on Escape or a click outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  // Move focus into the popover when it opens.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  const refresh = useCallback(async () => {
    const my = ++seqRef.current;
    // One failing endpoint must not drop the other: settle both, apply each.
    const [statusRes, cfgRes] = await Promise.allSettled([
      fetch("/api/status"),
      fetch("/api/config"),
    ]);
    if (my !== seqRef.current) return;

    if (statusRes.status === "fulfilled" && statusRes.value.ok) {
      try {
        const status = (await statusRes.value.json()) as StatusPayload;
        if (my === seqRef.current) setData(status);
      } catch {
        // malformed payload: keep the previous snapshot
      }
    }

    if (cfgRes.status === "fulfilled" && cfgRes.value.ok) {
      try {
        const cfg = (await cfgRes.value.json()) as { keySource?: string };
        if (my === seqRef.current) setKeySource(cfg.keySource ?? "none");
      } catch {
        // malformed payload: keep the previous snapshot
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 15000);
    const onPick = () => void refresh();
    window.addEventListener(STUDIO_CONFIG_CHANGED, onPick);
    return () => {
      clearInterval(id);
      window.removeEventListener(STUDIO_CONFIG_CHANGED, onPick);
    };
  }, [refresh]);

  async function autonomyAction(body: Record<string, unknown>) {
    setBusy(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/autonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) setSavedMsg(`Autonomy request failed (${res.status})`);
      await refresh();
    } catch {
      setSavedMsg("Autonomy request failed (network)");
    } finally {
      setBusy(false);
    }
  }

  const armed = data?.autonomy?.mode === "armed";
  const appsCount = data?.totals?.apps ?? 16;
  const toolsCount = data?.totals?.entries ?? 650;

  return (
    <div className="sa-status-wrap" ref={wrapRef}>
      <button
        ref={triggerRef}
        type="button"
        className="sa-header-pill"
        onClick={() => setOpen((v) => !v)}
        title="Provider, gateway & autonomy status"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? POPOVER_ID : undefined}
      >
        <span
          className={`sa-dot ${data?.llmConfigured ? "sa-dot-ok" : "sa-dot-warn"}`}
          aria-hidden="true"
        />
        <StatChip tone={armed ? "warn" : "signal"} value={data?.autonomy?.mode ?? "observe"} />
        <span className="sa-muted-sep">·</span>
        <span>
          {appsCount} apps · {toolsCount} tools
        </span>
      </button>

      {open && (
        <div
          id={POPOVER_ID}
          className="sa-status-popover"
          role="dialog"
          aria-labelledby={`${POPOVER_ID}-title`}
        >
          <div className="sa-pop-head">
            <span className="sa-pop-title" id={`${POPOVER_ID}-title`}>
              <Activity size={14} /> Super-Anything Runtime
            </span>
            <button
              ref={closeRef}
              type="button"
              className="sa-icon-close"
              onClick={() => setOpen(false)}
              aria-label="Close runtime status"
            >
              <X size={14} />
            </button>
          </div>

          {!data?.llmConfigured && (
            <div className="sa-pop-alert">
              <AlertCircle size={14} />
              <span>
                No model credential detected yet. Configure a key in Command Deck or pick a Studio
                preset from the model chip.
              </span>
            </div>
          )}

          <div className="sa-pop-grid">
            <div className="sa-pop-kv">
              <span>Provider</span>
              <code>
                <span
                  className={`sa-dot ${data?.llmConfigured ? "sa-dot-ok" : "sa-dot-warn"}`}
                  aria-hidden="true"
                />
                {data?.providerName ?? "unknown"}
              </code>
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
            <div className="sa-pop-kv">
              <span>Gateway</span>
              <code>
                {data?.gateway?.configured ?? 0} configured ·{" "}
                {data?.gateway?.catalog?.tools ?? 0} catalog tools
              </code>
            </div>
            <div className="sa-pop-kv">
              <span>Catalog</span>
              <code>
                {appsCount} apps · {toolsCount} tools
              </code>
            </div>
          </div>

          {savedMsg && (
            <div className="sa-inline-note" role="status">
              {savedMsg}
            </div>
          )}

          <div className="sa-pop-actions">
            <button
              type="button"
              className={cx("sa-btn", armed ? "sa-btn-ghost" : "sa-btn-primary")}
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
