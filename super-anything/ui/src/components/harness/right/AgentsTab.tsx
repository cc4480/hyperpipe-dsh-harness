"use client";
/**
 * Subagents tab, mirroring the harness' Session-panel Subagents section:
 * a catalog tree with progress, modes, activity, token/duration metrics and a
 * fold, plus an inline child chat (transcript + steer/queue/interrupt) where the
 * real product opens the child Session in the right sidebar.
 */
import { Bot, ChevronRight, Loader2, Pause, RefreshCw, Send, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, StateDot, clip, fmtDuration, fmtTokens, isWriterHeld, stripReminders, textOf, type RpcError } from "./tabKit";

type EntryMode = "one-shot" | "continuable" | "external" | "unknown";
type CatalogEntry = { id: string; createdAt: number; mode: EntryMode; label?: string; name?: string };
type Timing = { settledMs?: number; active?: { since: number; through: number }; lastTurnCompleted?: boolean };
type ProjectionValues = {
  subagentCatalog?: CatalogEntry[];
  subagentTiming?: Timing;
  tokenUsage?: { uncachedInputTokens?: number; outputTokens?: number; cacheReadTokens?: number; cacheWriteTokens?: number };
  modelSelection?: { lastUsed?: { provider?: string; model?: string }; next?: { provider?: string; model?: string } };
  title?: string;
};
type Projection = { values?: ProjectionValues; state?: string; error?: { message?: string } };
type Activity = "running" | "inactive";
type Child = CatalogEntry & { activity: Activity; values: ProjectionValues; loading: boolean; error: string | null };
type Line = { key: string; role: "user" | "agent" | "tool" | "note"; text: string };

const FOLD_LIMIT = 5;
const POLL_MS = 4000;
const rid = () => `studio-sub-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

const modeLabel = (mode: EntryMode) => mode === "external" ? "External task" : mode === "one-shot" ? "One-shot" : mode === "continuable" ? "Continuable" : "Unknown mode";
const activityLabel = (child: Child) => child.mode === "external" ? undefined
  : child.activity === "running" ? "Running"
    : child.values.subagentTiming?.lastTurnCompleted ? "Completed" : "Not running";
const tokenTotal = (usage: ProjectionValues["tokenUsage"]) => usage === undefined ? undefined
  : (usage.uncachedInputTokens ?? 0) + (usage.outputTokens ?? 0) + (usage.cacheReadTokens ?? 0) + (usage.cacheWriteTokens ?? 0);
const modelOf = (values: ProjectionValues) => {
  const sel = values.modelSelection?.lastUsed ?? values.modelSelection?.next;
  return sel === undefined ? undefined : [sel.provider, sel.model].filter(Boolean).join("/") || undefined;
};
function durationOf(values: ProjectionValues, activity: Activity, now: number): number | undefined {
  const timing = values.subagentTiming;
  if (timing === undefined) return undefined;
  if (timing.active === undefined) return timing.settledMs;
  const end = activity === "running" ? now : timing.active.through;
  return (timing.settledMs ?? 0) + Math.max(0, end - timing.active.since);
}

/** Fold a child Session's records into transcript lines. */
function toLines(records: any[]): Line[] {
  const out: Line[] = [];
  for (const rec of records ?? []) {
    const ev = rec?.event;
    if (!ev) continue;
    const key = `${ev.seq}-${ev.type}`;
    const d = ev.data ?? {};
    if (ev.type === "user/message") {
      const text = stripReminders(textOf(d.content));
      if (text) out.push({ key, role: "user", text });
    } else if (ev.type === "agent/inbox/spliced") {
      for (const ins of d.inserted ?? []) {
        const text = stripReminders(textOf(ins.content));
        if (text) out.push({ key: `${key}-${out.length}`, role: "user", text });
      }
    } else if (ev.type === "assistant/attempt") {
      let text = "";
      const tools: string[] = [];
      for (const c of d.stream ?? []) {
        if (c?.type === "text-chunks") text += (c.texts ?? []).join("");
        else if (c?.type === "chunk") {
          const ch = c.chunk;
          if (ch?.type === "text-delta") text += ch.text;
          else if (ch?.type === "block-end" && ch.block?.type === "tool-call") tools.push(ch.block.name);
          else if (ch?.type === "finish" && ch.reason?.kind === "error") {
            out.push({ key: `${key}-e`, role: "note", text: `error: ${ch.reason.failure?.message ?? "failed"}` });
          }
        }
      }
      if (text.trim()) out.push({ key, role: "agent", text: text.trim() });
      for (const name of tools) out.push({ key: `${key}-${name}-${out.length}`, role: "tool", text: `tool: ${name}` });
    } else if (ev.type === "tool/call") {
      out.push({ key, role: "tool", text: `${d.name ?? "tool"}(${clip(String(d.arguments ?? ""), 160)})` });
    } else if (ev.type === "tool/result") {
      const text = clip(textOf(d.message?.content) || String(d.error?.reason ?? d.error?.code ?? ""), 400);
      out.push({ key, role: d.message?.isError === true || d.error !== undefined ? "note" : "tool", text: text || "(no output)" });
    } else if (ev.type === "turn/end" && d.reason?.kind === "error") {
      out.push({ key, role: "note", text: `turn failed: ${d.reason.error?.message ?? d.reason.error?.code ?? "error"}` });
    }
  }
  return out;
}

/** Inline chat pane for one subagent Session. */
function SubagentChat({ parent, child, onClose }: { parent: string; child: Child; onClose: () => void }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState<RpcError | null>(null);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  const box = useRef<HTMLDivElement | null>(null);
  const running = child.activity === "running";
  const readOnly = child.mode === "one-shot" || child.mode === "unknown";

  const load = useCallback(async () => {
    setLoading(true);
    const r = await harness<any>("session/page", {
      request: {
        address: { kind: "subagent", parentSessionId: parent, childSessionId: child.id, mode: child.mode },
        maxMessages: 60,
      },
    });
    if (!alive.current) return;
    setLoading(false);
    if (r.ok) {
      setError(null);
      setLines(toLines(r.value?.records ?? []));
    } else setError(r.error);
  }, [parent, child.id, child.mode]);

  useEffect(() => {
    alive.current = true;
    void load();
    const timer = setInterval(() => { void load(); }, POLL_MS);
    return () => { alive.current = false; clearInterval(timer); };
  }, [load]);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines.length]);

  const send = async (delivery: "steer" | "queue") => {
    const text = draft.trim();
    if (!text || busy) return;
    setBusy(true);
    setError(null);
    const r = await harness("subagents/prompt", {
      request: { requestId: rid(), childSessionId: child.id, delivery, content: [{ type: "text", text }] },
    });
    if (!alive.current) return;
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    setDraft("");
    void load();
  };
  const interrupt = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await harness("subagents/interruptByUser", { childSessionId: child.id });
    if (!alive.current) return;
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    void load();
  };

  const color = { user: "var(--sa-signal)", agent: "var(--sa-fog)", tool: "var(--sa-muted)", note: "var(--sa-danger)" } as const;
  return (
    <div style={{ border: "1px solid var(--sa-line)", borderRadius: 8, display: "flex", flexDirection: "column", gap: 6, padding: 8, background: "var(--sa-panel-2)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <StateDot state={running ? "ongoing" : "idle"} />
        <b style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={child.id}>{child.label || child.name || child.id}</b>
        <span className="sa-hmuted" style={{ fontSize: 11 }}>{modeLabel(child.mode)}</span>
        {running && (
          <button className="sa-btn sa-btn-ghost" title="Interrupt current turn" disabled={busy} onClick={() => void interrupt()}>
            <Pause size={12} />
          </button>
        )}
        <button className="sa-btn sa-btn-ghost" title="Close chat" onClick={onClose}><X size={12} /></button>
      </div>
      <div ref={box} style={{ maxHeight: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
        {loading && lines.length === 0 && <div className="sa-hmuted">Loading conversation…</div>}
        {!loading && lines.length === 0 && !error && <div className="sa-hmuted">No messages yet.</div>}
        {lines.map((line) => (
          <div key={line.key} style={{ color: color[line.role], whiteSpace: "pre-wrap", wordBreak: "break-word", opacity: line.role === "tool" ? 0.8 : 1 }}>
            {line.role === "user" && <b>you: </b>}
            {line.text.slice(0, 2000)}
          </div>
        ))}
      </div>
      {error && <RpcFailure error={error} />}
      {readOnly ? (
        <div className="sa-hmuted" style={{ fontSize: 11 }}>
          {child.mode === "one-shot"
            ? "One-shot subagent record · this conversation is read-only."
            : "This subagent is read-only for now."}
        </div>
      ) : (
        <form style={{ display: "flex", gap: 4 }} onSubmit={(e) => { e.preventDefault(); void send("steer"); }}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Steer this subagent…"
            style={{ flex: 1, minWidth: 0, fontSize: 12 }}
          />
          <button className="sa-btn sa-btn-primary" type="submit" title="Steer (next step)" disabled={busy || !draft.trim()}><Send size={12} /></button>
          <button className="sa-btn sa-btn-ghost" type="button" title="Queue for next turn" disabled={busy || !draft.trim()} onClick={() => void send("queue")}>Queue</button>
        </form>
      )}
    </div>
  );
}

export default function AgentsTab() {
  const { sessionId, loading: resolving, error: resolveError } = useStudioSessionId();
  const [rootEntries, setRootEntries] = useState<CatalogEntry[] | null>(null);
  const [children, setChildren] = useState<Record<string, Child>>({});
  const [catalogs, setCatalogs] = useState<Record<string, CatalogEntry[]>>({});
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [unfolded, setUnfolded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  // Load the root catalog and each visible child's projections.
  useEffect(() => {
    if (!sessionId) { setRootEntries(null); setChildren({}); return; }
    let live = true;
    setLoading(true);
    setError(null);
    (async () => {
      const read = async (id: string): Promise<Projection | null> => {
        const r = await harness<Projection>("session/projections", { request: { sessionId: id } });
        if (!live) return null;
        if (!r.ok) {
          if (isWriterHeld(r.error)) setError(r.error);
          return null;
        }
        return r.value;
      };
      const root = await read(sessionId);
      if (!live) return;
      if (root === null) { setRootEntries([]); setLoading(false); return; }
      const entries = root.values?.subagentCatalog ?? [];
      setRootEntries(entries);
      setCatalogs((prev) => ({ ...prev, [sessionId]: entries }));
      const rows: Record<string, Child> = {};
      await Promise.all(entries.map(async (entry) => {
        const p = await read(entry.id);
        const values = p?.values ?? {};
        rows[entry.id] = {
          ...entry,
          activity: values.subagentTiming?.active !== undefined ? "running" : "inactive",
          values,
          loading: false,
          error: p === null ? "Unable to load this subagent" : null,
        };
      }));
      if (!live) return;
      setChildren(rows);
      setLoading(false);
    })();
    return () => { live = false; };
  }, [sessionId, tick]);

  // Keep the clock moving while a child runs.
  const anyRunning = Object.values(children).some((c) => c.activity === "running");
  useEffect(() => {
    if (!anyRunning) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [anyRunning]);

  const readBranch = useCallback(async (id: string) => {
    const r = await harness<Projection>("session/projections", { request: { sessionId: id } });
    if (!r.ok) { if (isWriterHeld(r.error)) setError(r.error); return; }
    const entries = r.value.values?.subagentCatalog ?? [];
    setCatalogs((prev) => ({ ...prev, [id]: entries }));
    const rows: Array<[string, Child]> = await Promise.all(entries.map(async (entry): Promise<[string, Child]> => {
      const p = await harness<Projection>("session/projections", { request: { sessionId: entry.id } });
      const values = p.ok ? p.value.values ?? {} : {};
      return [entry.id, {
        ...entry,
        activity: values.subagentTiming?.active !== undefined ? "running" : "inactive",
        values,
        loading: false,
        error: p.ok ? null : "Unable to load this subagent",
      }];
    }));
    setChildren((prev) => ({ ...prev, ...Object.fromEntries(rows) }));
  }, []);

  const toggleBranch = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else {
        next.add(id);
        if (catalogs[id] === undefined) void readBranch(id);
      }
      return next;
    });
  };

  const ordered = useMemo(() => {
    const list = (rootEntries ?? []).map((entry) => children[entry.id] ?? { ...entry, activity: "inactive" as Activity, values: {}, loading: true, error: null });
    return list.sort((a, b) => {
      if ((a.activity === "running") !== (b.activity === "running")) return a.activity === "running" ? -1 : 1;
      const at = (c: Child) => c.activity === "running" ? (c.values.subagentTiming?.active?.since ?? c.createdAt) : Math.max(c.createdAt, c.values.subagentTiming?.active?.through ?? 0);
      return at(b) - at(a);
    });
  }, [rootEntries, children]);

  const foldable = ordered.length > FOLD_LIMIT + 1;
  const shown = foldable && !unfolded ? ordered.slice(0, FOLD_LIMIT) : ordered;

  const progress = useMemo(() => {
    let completed = 0, active = 0, inactive = 0, external = 0;
    for (const child of ordered) {
      if (child.mode === "external") external++;
      else if (child.activity === "running") active++;
      else if (child.values.subagentTiming?.lastTurnCompleted) completed++;
      else inactive++;
    }
    return [
      ...(completed > 0 ? [`${completed} completed`] : []),
      ...(active > 0 ? [`${active} in progress`] : []),
      ...(inactive > 0 ? [`${inactive} not running`] : []),
      ...(external > 0 ? [`${external} external`] : []),
    ].join(" · ");
  }, [ordered]);

  const renderRows = (parentId: string, level: number): React.ReactNode => {
    const entries = catalogs[parentId] ?? [];
    return entries.map((entry) => {
      const child = children[entry.id] ?? { ...entry, activity: "inactive" as Activity, values: {}, loading: true, error: null };
      const childEntries = catalogs[entry.id] ?? [];
      const canExpand = entry.mode !== "external" && childEntries.length > 0;
      const isExpanded = expanded.has(entry.id);
      const external = entry.mode === "external";
      const description = entry.label || child.values.title;
      const name = entry.mode === "continuable" || entry.mode === "external" ? entry.name ?? entry.id : entry.id;
      const activity = activityLabel(child);
      const tokens = tokenTotal(child.values.tokenUsage);
      const duration = durationOf(child.values, child.activity, now);
      const dot = child.activity === "running" ? "ongoing" : child.values.subagentTiming?.lastTurnCompleted ? "done" : "idle";
      return (
        <div key={entry.id} style={{ display: "flex", flexDirection: "column" }}>
          <div
            role="treeitem"
            aria-level={level}
            aria-selected={selected === entry.id}
            aria-expanded={canExpand ? isExpanded : undefined}
            tabIndex={external ? -1 : 0}
            onClick={() => { if (!external) setSelected(selected === entry.id ? null : entry.id); }}
            onKeyDown={(e) => {
              if (external) return;
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(selected === entry.id ? null : entry.id); }
              else if ((e.key === "ArrowRight" && canExpand && !isExpanded) || (e.key === "ArrowLeft" && isExpanded)) { e.preventDefault(); toggleBranch(entry.id); }
            }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 2px", paddingLeft: level > 1 ? 12 * (level - 1) : 2, cursor: external ? "default" : "pointer", opacity: external ? 0.7 : 1, borderLeft: selected === entry.id ? "2px solid var(--sa-signal)" : "2px solid transparent" }}
          >
            {canExpand ? (
              <button
                type="button"
                className="sa-btn sa-btn-ghost"
                title={isExpanded ? `Collapse subagents of ${description ?? name}` : `Expand subagents of ${description ?? name}`}
                onClick={(e) => { e.stopPropagation(); toggleBranch(entry.id); }}
                style={{ padding: 0, width: 14, height: 14 }}
              >
                <ChevronRight size={12} style={{ transform: isExpanded ? "rotate(90deg)" : undefined }} />
              </button>
            ) : <span style={{ width: 14, flex: "none" }} />}
            <StateDot state={dot} />
            <span style={{ minWidth: 0, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={description ?? name}>
              {description ?? name}
            </span>
            {description && <span className="sa-hmuted" style={{ fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "35%" }}>{name}</span>}
            <span className="sa-hmuted" style={{ fontSize: 11, flex: "none" }}>
              {[modeLabel(entry.mode), activity].filter(Boolean).join(" · ")}
            </span>
            {(tokens !== undefined || duration !== undefined) && (
              <span className="sa-hmuted" style={{ fontSize: 11, flex: "none" }}>
                {[tokens === undefined ? undefined : fmtTokens(tokens), duration === undefined ? undefined : fmtDuration(duration)].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
          {isExpanded && <div role="group" style={{ display: "flex", flexDirection: "column" }}>{renderRows(entry.id, level + 1)}</div>}
        </div>
      );
    });
  };

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Bot size={14} />
        <strong>Subagents</strong>
        <span className="sa-hmuted" style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{progress}</span>
        <button className="sa-btn sa-btn-ghost" title="Refresh" disabled={!sessionId || loading} onClick={() => setTick((n) => n + 1)}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
        </button>
      </div>

      {resolving && <div className="sa-hmuted">Resolving session…</div>}
      {resolveError && <div style={{ color: "#f87171", fontSize: 12 }}>{resolveError}</div>}
      {!resolving && !resolveError && !sessionId && <div className="sa-hmuted">No session selected.</div>}
      {error && <RpcFailure error={error} />}

      {sessionId && loading && rootEntries === null && <div className="sa-hmuted"><Loader2 size={12} className="animate-spin" style={{ display: "inline" }} /> Loading subagents…</div>}
      {sessionId && !loading && !error && ordered.length === 0 && <div className="sa-hmuted">This session has no subagents.</div>}

      {sessionId && rootEntries !== null && (
        <div role="tree" aria-label="Subagent sessions" style={{ display: "flex", flexDirection: "column" }}>
          {renderRows(sessionId, 1)}
        </div>
      )}

      {foldable && (
        <button type="button" className="sa-btn sa-btn-ghost" aria-expanded={unfolded} onClick={() => setUnfolded((v) => !v)}>
          {unfolded ? "Show less" : `Show ${ordered.length - FOLD_LIMIT} more`}
        </button>
      )}

      {selected && children[selected] && (
        <SubagentChat key={selected} parent={sessionId ?? ""} child={children[selected]} onClose={() => setSelected(null)} />
      )}

      {!selected && ordered.length > 0 && (
        <div className="sa-hmuted" style={{ fontSize: 11 }}>Select a subagent to open its conversation, steer it, or interrupt its turn.</div>
      )}
    </div>
  );
}
