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

export const AutonomyStatusPanel = defineComponent({
  name: "AutonomyStatusPanel",
  props: AutonomyStatusPanelSchema,
  description:
    "Interactive control panel for Autonomy-Anything & Superagent showing observe/armed gate, goal queue counts, loop state, and live arm/tick actions.",
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    const [busy, setBusy] = useState(false);
    const [liveMode, setLiveMode] = useState<"observe" | "armed">(props.mode);
    const [note, setNote] = useState<string | null>(null);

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
          snapshot?: { mode: "observe" | "armed"; loop?: { ticks: number } };
          error?: string;
        };
        if (!res.ok) {
          setNote(data.error || "Request failed");
        } else if (data.snapshot) {
          setLiveMode(data.snapshot.mode);
          setNote(`Updated: mode=${data.snapshot.mode}`);
        }
      } catch (err) {
        setNote(err instanceof Error ? err.message : "Network error");
      } finally {
        setBusy(false);
      }
    }

    const armed = liveMode === "armed";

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
              {liveMode.toUpperCase()}
            </span>
            <span className={`sa-pill ${props.loopRunning ? "sa-pill-ok" : "sa-pill-muted"}`}>
              <Activity size={11} /> {props.loopRunning ? "loop active" : "loop idle"}
            </span>
          </div>
        </div>

        <div className="sa-stats-grid">
          <div className="sa-stat-box">
            <b>{props.pending}</b>
            <span>Pending</span>
          </div>
          <div className="sa-stat-box">
            <b>{props.inFlight}</b>
            <span>In Flight</span>
          </div>
          <div className="sa-stat-box">
            <b>{props.unverified}</b>
            <span>Unverified</span>
          </div>
          <div className="sa-stat-box">
            <b>{props.done}</b>
            <span>Done</span>
          </div>
        </div>

        <div className="sa-meta-row">
          <span className="sa-mono-label">ticks: {props.ticks}</span>
          {typeof props.maxInFlight === "number" && (
            <span className="sa-mono-label">max_in_flight: {props.maxInFlight}</span>
          )}
          {typeof props.intervalS === "number" && (
            <span className="sa-mono-label">interval: {props.intervalS}s</span>
          )}
          <span className="sa-mono-label">
            bridge: {props.bridgeConfigured ? (props.bridgePaused ? "paused" : "ready") : "unconfigured"}
          </span>
          {typeof props.ticketsCount === "number" && (
            <span className="sa-mono-label">tickets: {props.ticketsCount}</span>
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
