"use client";

import { defineComponent, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { Activity, RefreshCw, Shield, ShieldAlert, Zap } from "lucide-react";
import { useState } from "react";
import { z } from "zod/v4";

export const AutonomyStatusPanelSchema = z.object({
  mode: z.enum(["observe", "armed"]).describe("Current autonomy gate mode"),
  pending: z.number().describe("Pending goals in queue"),
  inFlight: z.number().describe("Currently in-flight goals"),
  unverified: z.number().describe("Goals awaiting verification"),
  done: z.number().describe("Completed goals"),
  loopRunning: z.boolean().describe("Whether the autonomy interval loop is running"),
  ticks: z.number().describe("Total loop ticks executed"),
  maxInFlight: z.number().optional().describe("Max concurrent tickets"),
  intervalS: z.number().optional().describe("Loop interval in seconds"),
  bridgeConfigured: z.boolean().optional().describe("Whether SUPERAGENT_BRIDGE_TOKEN is configured"),
  bridgePaused: z.boolean().optional().describe("Whether the superagent orchestrator is paused"),
  ticketsCount: z.number().optional().describe("Active superagent tickets"),
});

type PanelProps = z.infer<typeof AutonomyStatusPanelSchema>;

/** Full snapshot returned by GET/POST /api/autonomy. */
interface AutonomySnapshot {
  mode: "observe" | "armed";
  max_in_flight: number;
  interval_s: number;
  queue: {
    total: number;
    pending: number;
    in_flight: number;
    unverified: number;
    done: number;
    failed: number;
  };
  loop: {
    running: boolean;
    halted?: boolean;
    haltReason?: string | null;
    ticks: number;
    lastTickAt?: string | null;
  };
  bridge: {
    configured: boolean;
    paused?: boolean;
    evalMode?: string | boolean;
    tickets?: number;
    error?: string;
  };
}

/** Everything the card displays, flattened from props or a live snapshot. */
interface DisplayState {
  mode: "observe" | "armed";
  pending: number;
  inFlight: number;
  unverified: number;
  done: number;
  loopRunning: boolean;
  ticks: number;
  maxInFlight?: number;
  intervalS?: number;
  bridgeConfigured?: boolean;
  bridgePaused?: boolean;
  ticketsCount?: number;
}

function fromProps(props: PanelProps): DisplayState {
  return {
    mode: props.mode,
    pending: props.pending,
    inFlight: props.inFlight,
    unverified: props.unverified,
    done: props.done,
    loopRunning: props.loopRunning,
    ticks: props.ticks,
    maxInFlight: props.maxInFlight,
    intervalS: props.intervalS,
    bridgeConfigured: props.bridgeConfigured,
    bridgePaused: props.bridgePaused,
    ticketsCount: props.ticketsCount,
  };
}

function fromSnapshot(snapshot: AutonomySnapshot, base: DisplayState): DisplayState {
  return {
    mode: snapshot.mode ?? base.mode,
    pending: snapshot.queue?.pending ?? base.pending,
    inFlight: snapshot.queue?.in_flight ?? base.inFlight,
    unverified: snapshot.queue?.unverified ?? base.unverified,
    done: snapshot.queue?.done ?? base.done,
    loopRunning: snapshot.loop?.running ?? base.loopRunning,
    ticks: snapshot.loop?.ticks ?? base.ticks,
    maxInFlight: snapshot.max_in_flight ?? base.maxInFlight,
    intervalS: snapshot.interval_s ?? base.intervalS,
    bridgeConfigured: snapshot.bridge?.configured ?? base.bridgeConfigured,
    bridgePaused: snapshot.bridge?.paused ?? base.bridgePaused,
    ticketsCount: snapshot.bridge?.tickets ?? base.ticketsCount,
  };
}

/** Identifies the incoming props so a stale action snapshot can be dropped. */
function propsKey(props: PanelProps): string {
  return [
    props.mode,
    props.pending,
    props.inFlight,
    props.unverified,
    props.done,
    props.loopRunning,
    props.ticks,
    props.maxInFlight ?? "",
    props.intervalS ?? "",
    props.bridgeConfigured ?? "",
    props.bridgePaused ?? "",
    props.ticketsCount ?? "",
  ].join("|");
}

export const AutonomyStatusPanel = defineComponent({
  name: "AutonomyStatusPanel",
  props: AutonomyStatusPanelSchema,
  description:
    "Interactive control panel for Autonomy-Anything & Superagent showing observe/armed gate, goal queue counts, loop state, and live arm/tick actions.",
  component: function AutonomyStatusPanelView({ props }) {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState<string | null>(null);
    const [action, setAction] = useState<{ key: string; snapshot: AutonomySnapshot } | null>(null);

    const base = fromProps(props);
    const key = propsKey(props);
    // An action snapshot is only shown while the incoming props are unchanged;
    // fresh props always win, so the panel never drifts from the agent's state.
    const view = action && action.key === key ? fromSnapshot(action.snapshot, base) : base;

    async function callAutonomy(body: Record<string, unknown>) {
      setBusy(true);
      setNote(null);
      try {
        const res = await fetch("/api/autonomy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = (await res.json()) as {
          snapshot?: AutonomySnapshot;
          error?: string;
        };
        if (!res.ok) {
          setNote(data.error || "Request failed");
        } else if (data.snapshot) {
          const snapshot = data.snapshot;
          setAction({ key, snapshot });
          setNote(
            `Updated: mode=${snapshot.mode} · ${snapshot.loop.running ? "loop active" : "loop idle"} · ${snapshot.queue.pending} pending`,
          );
        }
      } catch (err) {
        setNote(err instanceof Error ? err.message : "Network error");
      } finally {
        setBusy(false);
      }
    }

    const armed = view.mode === "armed";

    return (
      <div className="sa-card sa-autonomy-card">
        <div className="sa-card-head">
          <div className="sa-card-title-row">
            <span className={`sa-icon-box ${armed ? "sa-icon-armed" : ""}`}>
              {armed ? <ShieldAlert size={15} /> : <Shield size={15} />}
            </span>
            <div>
              <div className="sa-card-title">Autonomy & Superagent Gate</div>
              <div className="sa-card-sub">
                {armed
                  ? "ARMED — submits allowed with confirm"
                  : "OBSERVE — safe dry-run mode"}
              </div>
            </div>
          </div>
          <div className="sa-badges">
            <span className={`sa-pill ${armed ? "sa-pill-warn" : "sa-pill-signal"}`}>
              {view.mode.toUpperCase()}
            </span>
            <span className={`sa-pill ${view.loopRunning ? "sa-pill-ok" : "sa-pill-muted"}`}>
              <Activity size={11} /> {view.loopRunning ? "loop active" : "loop idle"}
            </span>
          </div>
        </div>

        <div className="sa-stats-grid">
          <div className="sa-stat-box">
            <b>{view.pending}</b>
            <span>Pending</span>
          </div>
          <div className="sa-stat-box">
            <b>{view.inFlight}</b>
            <span>In Flight</span>
          </div>
          <div className="sa-stat-box">
            <b>{view.unverified}</b>
            <span>Unverified</span>
          </div>
          <div className="sa-stat-box">
            <b>{view.done}</b>
            <span>Done</span>
          </div>
        </div>

        <div className="sa-meta-row">
          <span className="sa-mono-label">ticks: {view.ticks}</span>
          {typeof view.maxInFlight === "number" && (
            <span className="sa-mono-label">max_in_flight: {view.maxInFlight}</span>
          )}
          {typeof view.intervalS === "number" && (
            <span className="sa-mono-label">interval: {view.intervalS}s</span>
          )}
          <span className="sa-mono-label">
            bridge:{" "}
            {view.bridgeConfigured ? (view.bridgePaused ? "paused" : "ready") : "unconfigured"}
          </span>
          {typeof view.ticketsCount === "number" && (
            <span className="sa-mono-label">tickets: {view.ticketsCount}</span>
          )}
        </div>

        {note && <div className="sa-inline-note">{note}</div>}

        <div className="sa-card-actions">
          <button
            type="button"
            className={`sa-btn ${armed ? "sa-btn-ghost" : "sa-btn-primary"}`}
            disabled={busy}
            onClick={() =>
              callAutonomy({ type: "set_mode", mode: armed ? "observe" : "armed" })
            }
          >
            {armed ? "Switch to Observe" : "Arm Gate"}
          </button>
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={busy}
            onClick={() => callAutonomy({ type: "tick" })}
          >
            <Zap size={13} /> Tick Loop
          </button>
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={streaming || busy}
            onClick={() =>
              trigger("Refresh autonomy_status and list the current goal queue.")
            }
          >
            <RefreshCw size={13} /> Ask Agent to Refresh
          </button>
        </div>
      </div>
    );
  },
});
