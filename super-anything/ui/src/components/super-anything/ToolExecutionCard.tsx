"use client";

import { defineComponent, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { AlertTriangle, CheckCircle2, Clock, Code2, Play } from "lucide-react";
import { useState } from "react";
import { z } from "zod/v4";

export const ToolExecutionCardSchema = z.object({
  toolId: z.string().describe("Tool or call identifier, e.g. 'autonomy-anything.autonomy_status'"),
  status: z.enum(["success", "error", "running"]).describe("Execution outcome"),
  summary: z.string().describe("Concise human-readable summary of the result"),
  durationMs: z.number().optional().describe("Execution duration in milliseconds"),
  outputJson: z.string().optional().describe("Formatted JSON or text output from codemode.execute"),
});

export const ToolExecutionCard = defineComponent({
  name: "ToolExecutionCard",
  props: ToolExecutionCardSchema,
  description:
    "Displays the result of a Super-Anything codemode tool execution with status, timing, expandable output, and a re-run action.",
  component: function ToolExecutionCardView({ props }) {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    const [expanded, setExpanded] = useState(false);

    const statusClass =
      props.status === "success"
        ? "sa-pill-ok"
        : props.status === "error"
          ? "sa-pill-danger"
          : "sa-pill-warn";

    return (
      <div className="sa-card sa-exec-card">
        <div className="sa-card-head">
          <div className="sa-card-title-row">
            <span className="sa-icon-box">
              {props.status === "error" ? (
                <AlertTriangle size={15} />
              ) : (
                <CheckCircle2 size={15} />
              )}
            </span>
            <div>
              <div className="sa-card-title sa-mono">{props.toolId}</div>
              <div className="sa-card-sub">{props.summary}</div>
            </div>
          </div>
          <div className="sa-badges">
            {typeof props.durationMs === "number" && (
              <span className="sa-pill sa-pill-muted">
                <Clock size={11} /> {props.durationMs}ms
              </span>
            )}
            <span className={`sa-pill ${statusClass}`}>{props.status}</span>
          </div>
        </div>

        {props.outputJson && (
          <div className="sa-code-block-wrap">
            <button
              type="button"
              className="sa-code-toggle"
              onClick={() => setExpanded((v) => !v)}
            >
              <Code2 size={13} />
              {expanded ? "Hide raw output" : "Inspect raw output"}
            </button>
            {expanded && <pre className="sa-code-pre">{props.outputJson}</pre>}
          </div>
        )}

        <div className="sa-card-actions">
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={streaming}
            onClick={() => trigger(`Re-run ${props.toolId} and show the updated result.`)}
          >
            <Play size={13} /> Re-run
          </button>
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={streaming}
            onClick={() => trigger(`Describe the input schema for ${props.toolId}.`)}
          >
            Schema
          </button>
        </div>
      </div>
    );
  },
});
