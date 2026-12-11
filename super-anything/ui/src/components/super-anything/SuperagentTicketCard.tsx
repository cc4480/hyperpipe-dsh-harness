"use client";

import type { ReactNode } from "react";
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

export type SuperagentTicketCardData = z.infer<typeof SuperagentTicketCardSchema>;
/** View props: the OpenUI renderer passes data only, embedders may also pass callbacks and extra actions. */
export type SuperagentTicketCardViewProps = SuperagentTicketCardData & {
  onOpen?: (ticketId: string) => void;
  actions?: ReactNode;
};

/** Status word to semantic pill class and theme token, so colors follow light/dark mode. */
export function ticketTone(status?: string): { pill: string; color: string } {
  const state = (status ?? "").toLowerCase();
  if (/(fail|error|stop|dead|offline|unhealthy)/.test(state)) return { pill: "sa-pill-danger", color: "var(--sa-danger)" };
  if (/(done|complete|ok|ready|running|active|healthy|working)/.test(state)) return { pill: "sa-pill-ok", color: "var(--sa-accent)" };
  if (/(pause|queue|wait|pending|idle|blocked|observe)/.test(state)) return { pill: "sa-pill-warn", color: "var(--sa-warn)" };
  return { pill: "sa-pill-muted", color: "var(--sa-muted)" };
}

/** Compact ticket card that tolerates partial data; every field falls back instead of throwing. */
export function SuperagentTicketCardView({ ticketId, title, status, worker, summary, updatedAt, onOpen, actions }: SuperagentTicketCardViewProps) {
  const id = String(ticketId ?? "").trim() || "unknown";
  const label = String(status ?? "").trim() || "unknown";
  const tone = ticketTone(label);
  return (
    <div className="sa-card" style={{ padding: "var(--sa-space-3)", gap: "var(--sa-space-2)", borderLeft: `3px solid ${tone.color}` }}>
      <div className="sa-card-head" style={{ alignItems: "center", gap: "var(--sa-space-2)" }}>
        <div className="sa-card-title-row" style={{ gap: 8, minWidth: 0 }}>
          <span className="sa-icon-box" style={{ width: 26, height: 26, borderRadius: 7 }}><Bot size={14} /></span>
          <div style={{ minWidth: 0 }}>
            <div className="sa-card-title" style={{ fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title?.trim() || "Untitled ticket"}</div>
            <div className="sa-card-sub sa-mono" style={{ fontSize: 11 }}>#{id}</div>
          </div>
        </div>
        <span className={`sa-pill ${tone.pill}`}>{label}</span>
      </div>

      {summary && (
        <p className="sa-card-desc" style={{ margin: 0, fontSize: 12.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {summary}
        </p>
      )}

      <div className="sa-meta-row" style={{ gap: "var(--sa-space-2)", fontSize: 11 }}>
        {worker && <span className="sa-mono-label">worker: {worker}</span>}
        {updatedAt && <span className="sa-mono-label">updated: {updatedAt}</span>}
      </div>

      {(onOpen || actions) && (
        <div className="sa-card-actions" style={{ gap: "var(--sa-space-1)" }}>
          {onOpen && (
            <button type="button" className="sa-btn sa-btn-ghost" onClick={() => onOpen(id)} aria-label={`Open ticket ${id}`}>
              <ExternalLink size={12} /> Open
            </button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
}

export const SuperagentTicketCard = defineComponent({
  name: "SuperagentTicketCard",
  props: SuperagentTicketCardSchema,
  description:
    "Displays a dsh-superagent orchestrator ticket with status, worker assignment, summary, and inspect/verify actions.",
  component: function SuperagentTicketCardRenderer({ props }) {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    const onOpen = (props as SuperagentTicketCardData & { onOpen?: (ticketId: string) => void }).onOpen;
    const id = String(props.ticketId ?? "").trim() || "unknown";

    return (
      <SuperagentTicketCardView
        {...props}
        onOpen={onOpen}
        actions={
          <>
            <button type="button" className="sa-btn sa-btn-ghost" disabled={streaming} onClick={() => trigger(`Inspect superagent ticket ${id} using orchestrator_read.`)}>
              <ExternalLink size={12} /> Inspect
            </button>
            <button type="button" className="sa-btn sa-btn-ghost" disabled={streaming} onClick={() => trigger(`Verify completion criteria for ticket ${id}.`)}>
              <CheckSquare size={12} /> Verify
            </button>
          </>
        }
      />
    );
  },
});
