"use client";

import { defineComponent, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { ArrowUpRight, Cpu, Terminal } from "lucide-react";
import { z } from "zod/v4";

export const CapabilityCardSchema = z.object({
  name: z.string().describe("App name, e.g. 'rea', 'alterego', 'autonomy-anything'"),
  domain: z.string().describe("Domain category, e.g. 'reverse-engineering', 'desktop-control'"),
  toolCount: z.number().describe("Number of tools exposed by this app"),
  firstTool: z.string().describe("Recommended entry tool name"),
  description: z.string().describe("When to use this app"),
  wired: z.boolean().optional().describe("Whether the app is wired in the gateway"),
  triggers: z.array(z.string()).optional().describe("Trigger phrases"),
});

export const CapabilityCard = defineComponent({
  name: "CapabilityCard",
  props: CapabilityCardSchema,
  description:
    "Displays a Super-Anything capability app with domain, tool count, entry tool, and interactive quick-inspect actions.",
  component: function CapabilityCardView({ props }) {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    const wired = props.wired !== false;

    return (
      <div className="sa-card">
        <div className="sa-card-head">
          <div className="sa-card-title-row">
            <span className="sa-icon-box">
              <Cpu size={15} />
            </span>
            <div>
              <div className="sa-card-title">{props.name}</div>
              <div className="sa-card-sub">{props.domain}</div>
            </div>
          </div>
          <div className="sa-badges">
            <span className="sa-pill sa-pill-signal">{props.toolCount} tools</span>
            <span className={`sa-pill ${wired ? "sa-pill-ok" : "sa-pill-warn"}`}>
              {wired ? "wired" : "offline"}
            </span>
          </div>
        </div>

        <p className="sa-card-desc">{props.description}</p>

        <div className="sa-meta-row">
          <span className="sa-mono-label">
            <Terminal size={12} /> entry: <code>{props.firstTool}</code>
          </span>
        </div>

        {Array.isArray(props.triggers) && props.triggers.length > 0 && (
          <div className="sa-triggers">
            {props.triggers.slice(0, 5).map((t, i) => (
              <span key={i} className="sa-trigger-chip">
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="sa-card-actions">
          <button
            type="button"
            className="sa-btn sa-btn-primary"
            disabled={streaming}
            onClick={() =>
              trigger(
                `Load the cap-${props.name} playbook and search its tools so I can use ${props.name}.`,
              )
            }
          >
            Inspect {props.name} <ArrowUpRight size={14} />
          </button>
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={streaming}
            onClick={() =>
              trigger(`Describe the schema for ${props.name}.${props.firstTool} and show an example call.`)
            }
          >
            Describe {props.firstTool}
          </button>
        </div>
      </div>
    );
  },
});
