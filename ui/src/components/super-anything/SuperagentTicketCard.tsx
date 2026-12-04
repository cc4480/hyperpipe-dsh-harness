"use client";

import { defineComponent, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { Bot, CheckSquare, ExternalLink } from "lucide-react";
import { z } from "zod/v4";

export const SuperagentTicketCardSchema = z.object({
  ticketId: z.string().describe("Superagent ticket ID"),
  title: z.string().describe("Ticket title"),
  status: z.string().describe("Ticket status, e.g. 'queued', 'running', 'done', 'failed'"),
  worker: z.string().optional().describe("Assigned worker or agent"),
  summary: z.string().optional().describe("Latest progress or output summary"),
  updatedAt: z.string().optional().describe("ISO timestamp or relative time"),
});

export const SuperagentTicketCard = defineComponent({
  name: "SuperagentTicketCard",
  props: SuperagentTicketCardSchema,
  description:
    "Displays a dsh-superagent orchestrator ticket with status, worker assignment, summary, and inspect/verify actions.",
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();

    const s = props.status.toLowerCase();
    const pillClass =
      s === "done" || s === "completed"
        ? "sa-pill-ok"
        : s === "failed" || s === "error"
          ? "sa-pill-danger"
          : s === "running" || s === "active"
            ? "sa-pill-signal"
            : "sa-pill-muted";

    return (
      <div className="sa-card">
        <div className="sa-card-head">
          <div className="sa-card-title-row">
            <span className="sa-icon-box">
              <Bot size={15} />
            </span>
            <div>
              <div className="sa-card-title">{props.title}</div>
              <div className="sa-card-sub sa-mono">#{props.ticketId}</div>
            </div>
          </div>
          <span className={`sa-pill ${pillClass}`}>{props.status}</span>
        </div>

        {props.summary && <p className="sa-card-desc">{props.summary}</p>}

        <div className="sa-meta-row">
          {props.worker && <span className="sa-mono-label">worker: {props.worker}</span>}
          {props.updatedAt && <span className="sa-mono-label">updated: {props.updatedAt}</span>}
        </div>

        <div className="sa-card-actions">
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={streaming}
            onClick={() =>
              trigger(`Inspect superagent ticket ${props.ticketId} using orchestrator_read.`)
            }
          >
            <ExternalLink size={13} /> Inspect Ticket
          </button>
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            disabled={streaming}
            onClick={() =>
              trigger(`Verify completion criteria for ticket ${props.ticketId}.`)
            }
          >
            <CheckSquare size={13} /> Verify
          </button>
        </div>
      </div>
    );
  },
});
