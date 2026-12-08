"use client";
/**
 * Trajectory tab, mirroring the harness' Trajectory view: a toolbar with
 * duration/fold/search controls, a timing timeline, and a turn-aware event
 * ledger whose rows open a Summary / Raw / Result detail pane.
 */
import { ChevronDown, ChevronRight, Clock, Loader2, RefreshCw, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, clip, fmtDuration, fmtTokens, stripReminders, textOf, type RpcError } from "./tabKit";

type Ev = { type: string; seq: number; time: number; data?: any };
type Page = { records?: Array<{ event?: Ev }>; hasMore?: boolean };
type Kind = "system" | "user" | "context" | "compacted" | "message" | "tool" | "subtool" | "command";
type Usage = { input?: number; output?: number; cacheRead?: number; cacheWrite?: number; reasoning?: number };
type Rec = {
  key: string;
  seq: number;
  time: number;
  endTime?: number;
  turn: number | null;
  step?: number;
  group: string;
  kind: Kind;
  title?: string;
  text: string;
  detail?: string;
  status: "running" | "pending" | "completed" | "failed";
  request?: number;
  model?: string;
  tools?: number;
  usage?: Usage;
  callId?: string;
  payload: unknown;
  result?: unknown;
};

const KIND_LABEL: Record<Kind, string> = {
  system: "SYSTEM", user: "USER", context: "CONTEXT", compacted: "COMPACTED",
  message: "ASSISTANT", tool: "TOOL", subtool: "SUBTOOL", command: "COMMAND",
};
const KIND_COLOR: Record<Kind, string> = {
  system: "#9aa4b2", user: "var(--sa-signal, #3fb950)", context: "#56d4a0", compacted: "#b48ef0",
  message: "#a78bfa", tool: "var(--sa-warn, #fbbf24)", subtool: "#d9a441", command: "var(--sa-warn, #fbbf24)",
};
const clock = (ms: number) => new Date(ms).toLocaleTimeString();
const usageText = (u?: Usage): string | undefined => {
  if (!u) return undefined;
  return [
    u.input !== undefined ? `in ${u.input}` : undefined,
    u.cacheRead ? `cached ${u.cacheRead}` : undefined,
    u.cacheWrite ? `cache+ ${u.cacheWrite}` : undefined,
    u.output !== undefined ? `out ${u.output}` : undefined,
    u.reasoning ? `think ${u.reasoning}` : undefined,
  ].filter(Boolean).join(" · ") || undefined;
};

/** Pull assistant text, tool names, usage and the finish reason out of one attempt stream. */
function parseAttempt(stream: any[]): { text: string; reasoning: string; tools: string[]; usage?: Usage; finish?: any; first?: number; last?: number } {
  let text = "", reasoning = "";
  const tools: string[] = [];
  let usage: Usage | undefined, finish: any, first: number | undefined, last: number | undefined;
  for (const rec of stream ?? []) {
    const at = Number(typeof rec?.time0 === "number" ? rec.time0 : rec?.time);
    if (Number.isFinite(at)) { first ??= at; last = at; }
    if (rec?.type === "text-chunks") text += (rec.texts ?? []).join("");
    else if (rec?.type === "reasoning-chunks") reasoning += (rec.texts ?? []).join("");
    else if (rec?.type === "tool-call-chunks") { if (rec.name) tools.push(rec.name); }
    else if (rec?.type === "chunk") {
      const ch = rec.chunk;
      if (ch?.type === "text-delta") text += ch.text;
      else if (ch?.type === "reasoning-delta") reasoning += ch.text;
      else if (ch?.type === "block-end" && ch.block?.type === "tool-call") tools.push(ch.block.name);
      else if (ch?.type === "usage") {
        const u = ch.usage ?? {};
        usage = { input: u.inputTokens, output: u.outputTokens, cacheRead: u.cacheReadTokens, cacheWrite: u.cacheWriteTokens, reasoning: u.reasoningTokens };
      } else if (ch?.type === "finish") finish = ch.reason;
    }
  }
  return { text, reasoning, tools: [...new Set(tools)], usage, finish, first, last };
}

/** Fold raw session events into the ledger's records. */
function buildRecords(events: Ev[]): Rec[] {
  const sorted = [...events].sort((a, b) => a.seq - b.seq);
  const out: Rec[] = [];
  const calls = new Map<string, Rec>();
  const commands = new Map<string, Rec>();
  let turn: number | null = null;
  let step: number | undefined;
  let request = 0;
  let requestInfo: { number: number; model?: string; tools?: number } | undefined;
  const push = (rec: Omit<Rec, "group"> & { group?: string }) => {
    const row: Rec = { ...rec, group: rec.group ?? (step === undefined ? "session" : `step-${step}`) };
    out.push(row);
    return row;
  };
  for (const ev of sorted) {
    const d = ev.data ?? {};
    const base = { key: `${ev.seq}-${ev.type}`, seq: ev.seq, time: ev.time, turn, step, payload: ev as unknown } as const;
    switch (ev.type) {
      case "turn/start": turn = Number(d.turn); step = undefined; break;
      case "turn/end": turn = Number(d.turn); step = undefined; break;
      case "step/start": turn = Number(d.turn); step = Number(d.step); break;
      case "step/end": step = undefined; break;
      case "request/header": {
        request += 1;
        const h = d.header ?? {};
        requestInfo = { number: request, model: h.config?.model, tools: Array.isArray(h.tools) ? h.tools.length : undefined };
        break;
      }
      case "request/context":
        if (requestInfo) requestInfo = { ...requestInfo, model: d.model ?? requestInfo.model };
        break;
      case "user/message": {
        const sourceKind = String(d.source?.kind ?? "user");
        const full = textOf(d.content);
        if (sourceKind === "user") {
          push({ ...base, kind: "user", text: stripReminders(full) || "(empty)", detail: full, status: "completed" });
          break;
        }
        // Context injections arrive as user messages wrapped in a system
        // reminder; label them by their durable producer like the harness.
        const inner = full.replace(/<\/?system-reminder>/g, "").trim();
        const title = sourceKind === "agent-instructions" ? "Agent instructions"
          : sourceKind === "runtime-context" ? "Runtime context"
            : sourceKind === "skill-catalog" ? "Skill catalog"
              : sourceKind === "time-context" ? "Time context"
                : sourceKind === "session-reference" ? "Session reference"
                  : sourceKind === "skill-invocation" ? `Skill: ${String(d.source?.name ?? "skill")}`
                    : sourceKind;
        const summary = sourceKind === "skill-catalog" ? `${Array.isArray(d.source?.entries) ? d.source.entries.length : 0} skills`
          : sourceKind === "agent-instructions" ? (Array.isArray(d.source?.changes) ? d.source.changes.map((c: any) => String(c?.path ?? "")).filter(Boolean).join(", ") : "")
            : clip(inner.split("\n").find((line) => line.trim() && !line.startsWith("<")) ?? inner, 160);
        push({ ...base, kind: "context", title, text: summary || clip(inner, 160), detail: inner, status: "completed" });
        break;
      }
      case "system/message": {
        const blocks: any[] = Array.isArray(d.message?.content) ? d.message.content : [];
        const text = blocks.filter((b) => b?.type === "text").map((b) => String(b.text ?? "")).join("\n\n");
        const initial = !out.some((r) => r.kind === "system");
        push({ ...base, kind: "system", title: initial ? "Initial System Prompt" : "System message", text: clip(text, 160) || `${blocks.length} blocks`, detail: text, status: "completed" });
        break;
      }
      case "developer/message": {
        const text = textOf(d.content) || textOf(d.message?.content);
        push({ ...base, kind: "context", title: "Context", text: clip(text, 160), detail: text, status: "completed" });
        break;
      }
      case "assistant/attempt": {
        const parsed = parseAttempt(d.stream ?? []);
        const failed = parsed.finish?.kind === "error";
        const detail = failed ? String(parsed.finish?.failure?.message ?? parsed.finish?.error?.message ?? "request failed") : undefined;
        const rec = push({
          ...base, kind: "message", title: requestInfo ? undefined : "Assistant",
          text: clip(parsed.text) || (detail ? `error: ${detail}` : parsed.tools.length ? `tool calls: ${parsed.tools.join(", ")}` : "(no content)"),
          detail: [parsed.text, parsed.reasoning ? `\n\nThinking:\n${parsed.reasoning}` : "", detail ? `\n\nError: ${detail}` : ""].join("").trim(),
          status: failed ? "failed" : parsed.finish === undefined ? "pending" : "completed",
          usage: parsed.usage, request: requestInfo?.number, model: requestInfo?.model, tools: requestInfo?.tools,
          endTime: parsed.last ?? ev.time,
        });
        rec.time = parsed.first ?? ev.time;
        requestInfo = undefined;
        break;
      }
      case "tool/call": {
        const rec = push({ ...base, kind: "tool", title: String(d.name ?? "tool"), text: clip(String(d.arguments ?? "()"), 180), detail: String(d.arguments ?? ""), status: "running", callId: String(d.callId ?? "") });
        if (d.callId !== undefined) calls.set(String(d.callId), rec);
        break;
      }
      case "tool/result": {
        const id = String(d.message?.toolCallId ?? d.callId ?? "");
        const call = calls.get(id);
        const resultText = textOf(d.message?.content) || String(d.error?.reason ?? d.error?.code ?? "");
        const failed = d.message?.isError === true || d.error !== undefined;
        if (call) {
          call.status = failed ? "failed" : "completed";
          call.result = d.error ?? d.message ?? d;
          call.endTime = ev.time;
          call.detail = [call.detail, resultText ? `\n\nResult:\n${resultText}` : ""].join("").trim();
          if (!call.text) call.text = clip(resultText);
        } else {
          push({ ...base, kind: "subtool", title: "result", text: clip(resultText) || "(no output)", detail: resultText, status: failed ? "failed" : "completed", result: d });
        }
        break;
      }
      case "command/run": {
        const rec = push({ ...base, kind: "command", title: `/${String(d.name ?? "command")}`, text: clip(String(d.args ?? ""), 180), detail: String(d.args ?? ""), status: "running", callId: String(d.commandId ?? "") });
        if (d.commandId !== undefined) commands.set(String(d.commandId), rec);
        break;
      }
      case "command/done": {
        const id = String(d.commandId ?? "");
        const run = commands.get(id);
        const failed = d.kind === "error";
        const text = String(d.text ?? d.message ?? d.kind ?? "");
        if (run) {
          run.status = failed ? "failed" : "completed";
          run.endTime = ev.time;
          run.result = d;
          run.detail = [run.detail, text ? `\n\n${text}` : ""].join("").trim();
          if (!run.text) run.text = clip(text);
        } else push({ ...base, kind: "command", title: "command", text: clip(text), detail: text, status: failed ? "failed" : "completed", result: d });
        break;
      }
      case "plan/mode":
        push({ ...base, kind: "context", title: "Plan mode", text: d.active ? "Plan mode on" : "Plan mode off", status: "completed" });
        break;
      default: {
        if (ev.type.startsWith("compaction/")) {
          if (ev.type === "compaction/start") push({ ...base, kind: "compacted", title: "Compaction", text: "Compacting context…", status: "running" });
          else if (ev.type === "compaction/end") {
            const open = [...out].reverse().find((r) => r.kind === "compacted" && r.status === "running");
            if (open) {
              open.status = d.error ? "failed" : "completed";
              open.text = d.error ? `Compaction failed: ${String(d.error)}` : "Context compacted";
              open.endTime = ev.time;
              open.detail = d.error ? String(d.error) : undefined;
            } else push({ ...base, kind: "compacted", title: "Compaction", text: d.error ? `Compaction failed: ${String(d.error)}` : "Context compacted", status: d.error ? "failed" : "completed" });
          } else if (ev.type === "compaction/summary") {
            push({ ...base, kind: "compacted", title: "Compaction summary", text: clip(String(d.summary ?? "")), detail: String(d.summary ?? ""), status: "completed" });
          }
        }
      }
    }
  }
  return out.map((r, index) => ({ ...r, key: `${r.key}-${index}` }));
}

type Group = { key: string; step?: number; records: Rec[] };
type Section = { key: string; turn: number | null; groups: Group[] };

/** Group records into turn sections and step groups, oldest turn first like the harness ledger. */
function sectionsOf(records: Rec[]): Section[] {
  const byTurn = new Map<string, Section>();
  for (const rec of records) {
    const key = rec.turn === null ? "none" : String(rec.turn);
    let section = byTurn.get(key);
    if (!section) {
      section = { key, turn: rec.turn, groups: [] };
      byTurn.set(key, section);
    }
    let group = section.groups.find((g) => g.key === rec.group);
    if (!group) {
      group = { key: rec.group, step: rec.step, records: [] };
      section.groups.push(group);
    }
    group.records.push(rec);
  }
  return [...byTurn.values()].sort((a, b) => (a.turn ?? -1) - (b.turn ?? -1));
}

const summaryOf = (records: Rec[]) => {
  const tools = records.filter((r) => r.kind === "tool" || r.kind === "subtool").length;
  const steps = new Set(records.filter((r) => r.group.startsWith("step-")).map((r) => r.group)).size;
  return [steps ? `${steps} step${steps === 1 ? "" : "s"}` : "", tools ? `${tools} tool call${tools === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
};

/** Highlight every occurrence of the query inside a plain-text snippet. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return <>{parts.map((part, i) => part.toLowerCase() === q.toLowerCase() ? <mark key={i} style={{ background: "rgba(251,191,36,.35)", color: "inherit", borderRadius: 2 }}>{part}</mark> : part)}</>;
}

export default function TrajectoryTab() {
  const { sessionId, loading: resolving, error: idError } = useStudioSessionId();
  const [events, setEvents] = useState<Ev[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [olderLoading, setOlderLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [search, setSearch] = useState("");
  const [actualDuration, setActualDuration] = useState(false);
  const [collapsedTurns, setCollapsedTurns] = useState<ReadonlySet<number>>(new Set());
  const [collapsedCalls, setCollapsedCalls] = useState<ReadonlySet<string>>(new Set());
  const [collapsedSubCalls, setCollapsedSubCalls] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"summary" | "raw" | "result">("summary");
  const [focusSeq, setFocusSeq] = useState<number | null>(null);
  const gen = useRef(0);
  const nextBefore = useRef<number | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  const load = useCallback(async (reset: boolean) => {
    if (!sessionId) return;
    const g = ++gen.current;
    const beforeSeq = reset ? undefined : nextBefore.current;
    if (reset) setLoading(true); else setOlderLoading(true);
    setError(null);
    const r = await harness<Page>("session/page", {
      request: { address: { kind: "session", sessionId }, maxMessages: 100, ...(beforeSeq === null || beforeSeq === undefined ? {} : { beforeSeq }) },
    });
    if (g !== gen.current) return;
    if (reset) setLoading(false); else setOlderLoading(false);
    if (!r.ok) { setError(r.error); return; }
    const incoming = (r.value.records ?? []).map((x) => x.event).filter((e): e is Ev => Boolean(e));
    setEvents((prev) => {
      const map = new Map<number, Ev>();
      for (const e of reset ? [] : prev) map.set(e.seq, e);
      for (const e of incoming) map.set(e.seq, e);
      return [...map.values()];
    });
    const oldest = incoming.reduce((m, e) => Math.min(m, e.seq), Number.POSITIVE_INFINITY);
    if (Number.isFinite(oldest)) nextBefore.current = oldest;
    setHasMore(Boolean(r.value.hasMore));
  }, [sessionId]);

  useEffect(() => {
    setEvents([]); setHasMore(false); setError(null); setSelected(null); nextBefore.current = null;
    void load(true);
    return () => { gen.current++; };
  }, [load]);

  const records = useMemo(() => buildRecords(events), [events]);
  const query = search.trim().toLowerCase();
  const matched = useMemo(() => query === "" ? records : records.filter((r) =>
    [r.text, r.detail, r.title, r.model, KIND_LABEL[r.kind]].some((value) => value?.toLowerCase().includes(query))), [records, query]);
  const sections = useMemo(() => sectionsOf(matched), [matched]);

  const requestBefore = useMemo(() => {
    const map = new Map<string, number>();
    for (const rec of records) if (rec.request !== undefined && !map.has(`${rec.turn}-${rec.group}`)) map.set(`${rec.turn}-${rec.group}`, rec.request);
    return map;
  }, [records]);

  const toolAfterMessage = useMemo(() => {
    const map = new Map<string, Rec[]>();
    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      if (rec.kind !== "message") continue;
      const following: Rec[] = [];
      for (let j = i + 1; j < records.length; j++) {
        const next = records[j];
        if (next.kind !== "tool" && next.kind !== "subtool") break;
        following.push(next);
      }
      if (following.length) map.set(rec.key, following);
    }
    return map;
  }, [records]);

  const collapsedCallIds = collapsedCalls;
  const hiddenByCalls = useMemo(() => {
    if (collapsedCallIds.size === 0) return new Set<string>();
    const hidden = new Set<string>();
    for (const [messageKey, tools] of toolAfterMessage) if (collapsedCallIds.has(messageKey)) for (const tool of tools) hidden.add(tool.key);
    return hidden;
  }, [collapsedCallIds, toolAfterMessage]);

  const subtoolsAfterTool = useMemo(() => {
    const map = new Map<string, Rec[]>();
    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      if (rec.kind !== "tool") continue;
      const following: Rec[] = [];
      for (let j = i + 1; j < records.length; j++) {
        const next = records[j];
        if (next.kind !== "subtool") break;
        following.push(next);
      }
      if (following.length) map.set(rec.key, following);
    }
    return map;
  }, [records]);
  const hiddenBySubCalls = useMemo(() => {
    if (collapsedSubCalls.size === 0) return new Set<string>();
    const hidden = new Set<string>();
    for (const [toolKey, subs] of subtoolsAfterTool) if (collapsedSubCalls.has(toolKey)) for (const sub of subs) hidden.add(sub.key);
    return hidden;
  }, [collapsedSubCalls, subtoolsAfterTool]);

  const collapsibleTurns = useMemo(() => sections.filter((s) => s.turn !== null && s.groups.reduce((n, g) => n + g.records.filter((r) => r.kind !== "system").length, 0) > 1).map((s) => s.turn as number), [sections]);
  const allTurnsCollapsed = collapsibleTurns.length > 0 && collapsibleTurns.every((turn) => collapsedTurns.has(turn));
  const collapsibleCalls = [...toolAfterMessage.keys()];
  const allCallsCollapsed = collapsibleCalls.length > 0 && collapsibleCalls.every((key) => collapsedCalls.has(key));
  const collapsibleSubCalls = [...subtoolsAfterTool.keys()];
  const allSubCallsCollapsed = collapsibleSubCalls.length > 0 && collapsibleSubCalls.every((key) => collapsedSubCalls.has(key));

  const toggleAllTurns = () => setCollapsedTurns(() => allTurnsCollapsed ? new Set() : new Set(collapsibleTurns));
  const toggleAllCalls = () => setCollapsedCalls(() => allCallsCollapsed ? new Set() : new Set(collapsibleCalls));
  const toggleAllSubCalls = () => setCollapsedSubCalls(() => allSubCallsCollapsed ? new Set() : new Set(collapsibleSubCalls));

  const maxSeq = records.at(-1)?.seq ?? 0;
  const minSeq = records[0]?.seq ?? 0;
  const timeline = records.slice(-240).map((rec, i, list) => {
    const next = list[i + 1];
    const span = Math.max(1, (rec.endTime ?? next?.time ?? rec.time + 1) - rec.time);
    return { rec, span };
  });
  const maxSpan = Math.max(1, ...timeline.map((t) => t.span));

  const selectRecord = (rec: Rec) => {
    setSelected(selected === rec.key ? null : rec.key);
    setDetailTab("summary");
    setFocusSeq(rec.seq);
  };
  // Follow the tail once per session, like the harness ledger opening at the
  // newest record; loading older history never yanks the scroll position.
  const scrolledTail = useRef(false);
  useEffect(() => { scrolledTail.current = false; }, [sessionId]);
  useEffect(() => {
    if (scrolledTail.current || loading || records.length === 0) return;
    scrolledTail.current = true;
    rowRefs.current[records[records.length - 1].key]?.scrollIntoView({ block: "end" });
  }, [records, loading]);
  useEffect(() => {
    if (focusSeq === null) return;
    const node = rowRefs.current[records.find((r) => r.seq === focusSeq)?.key ?? ""];
    node?.scrollIntoView({ block: "nearest" });
  }, [focusSeq, records]);

  const toolbarButton = (active: boolean, title: string, label: string, onClick: () => void, disabled = false) => (
    <button type="button" className="sa-btn sa-btn-ghost" aria-pressed={active} title={title} disabled={disabled} onClick={onClick} style={{ fontSize: 11, padding: "1px 6px", opacity: disabled ? 0.5 : 1 }}>
      {label}
    </button>
  );

  const renderDetail = (rec: Rec) => {
    const tabs: Array<"summary" | "raw" | "result"> = rec.result === undefined ? ["summary", "raw"] : ["summary", "raw", "result"];
    const active = tabs.includes(detailTab) ? detailTab : "summary";
    const usage = usageText(rec.usage);
    return (
      <div style={{ padding: "4px 8px 8px 24px", display: "flex", flexDirection: "column", gap: 6, borderLeft: "2px solid var(--sa-line)" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {tabs.map((tab) => (
            <button key={tab} type="button" className={`sa-btn ${active === tab ? "sa-btn-primary" : "sa-btn-ghost"}`} style={{ fontSize: 10, padding: "1px 6px" }} onClick={() => setDetailTab(tab)}>
              {tab === "summary" ? "Summary" : tab === "raw" ? "Raw" : "Result"}
            </button>
          ))}
        </div>
        {active === "summary" && (
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "2px 10px", margin: 0, fontSize: 11 }}>
            <dt className="sa-hmuted">Status</dt><dd style={{ margin: 0 }}>{rec.status}</dd>
            <dt className="sa-hmuted">Started</dt><dd style={{ margin: 0 }}>{clock(rec.time)}</dd>
            {rec.endTime !== undefined && <><dt className="sa-hmuted">Duration</dt><dd style={{ margin: 0 }}>{fmtDuration(Math.max(0, rec.endTime - rec.time))}</dd></>}
            <dt className="sa-hmuted">Event</dt><dd style={{ margin: 0 }}>#{rec.seq}</dd>
            {rec.turn !== null && <><dt className="sa-hmuted">Turn</dt><dd style={{ margin: 0 }}>{rec.turn}{rec.step !== undefined ? ` · step ${rec.step}` : ""}</dd></>}
            {rec.request !== undefined && <><dt className="sa-hmuted">Request</dt><dd style={{ margin: 0 }}>#{rec.request}</dd></>}
            {rec.model && <><dt className="sa-hmuted">Model</dt><dd style={{ margin: 0 }}>{rec.model}</dd></>}
            {rec.tools !== undefined && <><dt className="sa-hmuted">Tools</dt><dd style={{ margin: 0 }}>{rec.tools}</dd></>}
            {usage && <><dt className="sa-hmuted">Usage</dt><dd style={{ margin: 0 }}>{usage}</dd></>}
          </dl>
        )}
        {active === "raw" && (
          <pre style={{ margin: 0, padding: 8, maxHeight: 260, overflow: "auto", fontSize: 10.5, background: "rgba(128,128,128,.08)", borderRadius: 6 }}>{JSON.stringify(rec.payload, null, 2)}</pre>
        )}
        {active === "result" && (
          <pre style={{ margin: 0, padding: 8, maxHeight: 260, overflow: "auto", fontSize: 10.5, background: "rgba(128,128,128,.08)", borderRadius: 6 }}>{JSON.stringify(rec.result, null, 2)}</pre>
        )}
      </div>
    );
  };

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <b style={{ fontSize: 13 }}>Trajectory</b>
        <span className="sa-hmuted">{sections.length} turns</span>
        <button className="sa-btn sa-btn-ghost" style={{ marginLeft: "auto" }} title="Refresh" disabled={loading || !sessionId} onClick={() => void load(true)}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
        </button>
      </div>

      {sessionId && (
        <div role="toolbar" aria-label="Trajectory toolbar" style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
          {toolbarButton(actualDuration, actualDuration ? "Use equal-width operations" : "Use actual duration", "Duration", () => setActualDuration((v) => !v))}
          {toolbarButton(allTurnsCollapsed, allTurnsCollapsed ? "Expand turns" : "Collapse turns", "Turns", toggleAllTurns, collapsibleTurns.length === 0)}
          {toolbarButton(allCallsCollapsed, allCallsCollapsed ? "Expand calls" : "Collapse calls", "Calls", toggleAllCalls, collapsibleCalls.length === 0)}
          {toolbarButton(allSubCallsCollapsed, allSubCallsCollapsed ? "Expand subcalls" : "Collapse subcalls", "Subcalls", toggleAllSubCalls, collapsibleSubCalls.length === 0)}
          <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, minWidth: 120 }}>
            <Search size={11} className="sa-hmuted" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Search trajectory" style={{ flex: 1, minWidth: 0, fontSize: 11, padding: "2px 6px" }} />
            {search && <button className="sa-btn sa-btn-ghost" title="Clear search" onClick={() => setSearch("")} style={{ padding: 0 }}><X size={11} /></button>}
          </div>
        </div>
      )}

      {sessionId && records.length > 0 && (
        <div aria-label="Trajectory timeline" title="Timeline overview; click a block to focus its event" style={{ display: "flex", alignItems: "stretch", gap: 1, height: 22, background: "rgba(128,128,128,.06)", borderRadius: 4, padding: 2, overflow: "hidden" }}>
          {timeline.map(({ rec, span }) => (
            <button
              key={rec.key}
              type="button"
              title={`${KIND_LABEL[rec.kind]} · ${clock(rec.time)} · ${fmtDuration(span)}`}
              onClick={() => selectRecord(rec)}
              style={{
                flex: actualDuration ? `${span} 1 0` : "1 1 0", minWidth: 1, border: 0, borderRadius: 1, padding: 0, cursor: "pointer",
                background: KIND_COLOR[rec.kind], opacity: selected === rec.key ? 1 : 0.65,
                maxWidth: actualDuration ? `${Math.max(4, (span / maxSpan) * 100)}%` : undefined,
              }}
            />
          ))}
        </div>
      )}

      {(resolving || (loading && events.length === 0)) && <div className="sa-hmuted">{resolving ? "Resolving session…" : "Loading trajectory…"}</div>}
      {idError && <div style={{ color: "#e5484d", fontSize: 12 }}>{idError}</div>}
      {error && <RpcFailure error={error} />}
      {!resolving && !idError && !loading && !error && records.length === 0 && (
        <div className="sa-hmuted">{sessionId ? "No turns recorded in this session yet." : "No session selected."}</div>
      )}
      {query && matched.length === 0 && <div className="sa-hmuted">No matching events.</div>}

      {hasMore && (
        <button type="button" className="sa-btn sa-btn-ghost" disabled={olderLoading} onClick={() => void load(false)} style={{ alignSelf: "flex-start" }}>
          {olderLoading ? <><Loader2 size={11} className="animate-spin" /> Loading earlier history…</> : "Load earlier history"}
        </button>
      )}

      {sections.map((section) => {
        const turnCollapsed = section.turn !== null && collapsedTurns.has(section.turn);
        const all = section.groups.flatMap((g) => g.records);
        return (
          <section key={section.key} style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <button
              type="button"
              className="sa-btn sa-btn-ghost"
              aria-expanded={!turnCollapsed}
              onClick={() => section.turn === null ? undefined : setCollapsedTurns((prev) => {
                const next = new Set(prev);
                if (next.has(section.turn as number)) next.delete(section.turn as number); else next.add(section.turn as number);
                return next;
              })}
              style={{ justifyContent: "flex-start", gap: 6, fontSize: 12, fontWeight: 600, padding: "4px 2px", borderBottom: "1px solid var(--sa-line)", cursor: section.turn === null ? "default" : "pointer" }}
            >
              {section.turn !== null && (turnCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />)}
              {section.turn === null ? "Between turns" : `Turn ${section.turn}`}
              <span className="sa-hmuted" style={{ fontWeight: 400, fontSize: 11 }}>{summaryOf(all)}</span>
            </button>
            {!turnCollapsed && section.groups.map((group) => (
              <div key={group.key} style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                {section.groups.length > 1 && group.step !== undefined && (
                  <div className="sa-hmuted" style={{ fontSize: 10.5, padding: "3px 2px 1px 8px", textTransform: "uppercase", letterSpacing: ".04em" }}>Step {group.step}</div>
                )}
                {group.records.map((rec) => {
                  if (hiddenByCalls.has(rec.key) || hiddenBySubCalls.has(rec.key)) return null;
                  const isOpen = selected === rec.key;
                  const request = requestBefore.get(`${rec.turn}-${rec.group}`);
                  const callTools = toolAfterMessage.get(rec.key);
                  const subTools = subtoolsAfterTool.get(rec.key);
                  const showCallsCollapsed = callTools && collapsedCalls.has(rec.key);
                  const showSubsCollapsed = subTools && collapsedSubCalls.has(rec.key);
                  return (
                    <div key={rec.key} style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                      {request !== undefined && rec.kind !== "user" && rec.kind !== "system" && (
                        <span className="sa-hmuted" style={{ fontSize: 10, paddingLeft: 8, marginTop: 2 }}>Request #{request}{rec.model ? ` · ${rec.model}` : ""}</span>
                      )}
                      <div
                        ref={(node) => { rowRefs.current[rec.key] = node as unknown as HTMLTableRowElement | null; }}
                        role="button"
                        tabIndex={0}
                        aria-label={`${KIND_LABEL[rec.kind]}, ${rec.text}`}
                        aria-selected={isOpen}
                        onClick={() => selectRecord(rec)}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectRecord(rec); } }}
                        style={{
                          display: "flex", gap: 6, alignItems: "flex-start", padding: "2px 2px 2px 8px", cursor: "pointer",
                          background: isOpen ? "rgba(128,128,128,.10)" : undefined, borderLeft: isOpen ? `2px solid ${KIND_COLOR[rec.kind]}` : "2px solid transparent",
                          minWidth: 0,
                        }}
                      >
                        <span style={{ flex: "none", fontSize: 9.5, lineHeight: "16px", padding: "0 4px", borderRadius: 3, color: KIND_COLOR[rec.kind], border: `1px solid ${KIND_COLOR[rec.kind]}`, opacity: 0.9, minWidth: 44, textAlign: "center" }}>
                          {KIND_LABEL[rec.kind]}
                        </span>
                        <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column" }}>
                          <div style={{ display: "flex", gap: 6, alignItems: "baseline", minWidth: 0 }}>
                            {rec.title && <b style={{ fontSize: 12, flex: "none", maxWidth: "45%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={rec.title}>{rec.title}</b>}
                            <span style={{ fontSize: 12, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: 0.9 }}>
                              <Highlight text={rec.text} query={query} />
                            </span>
                            {rec.status === "running" && <Loader2 size={11} className="animate-spin" style={{ flex: "none" }} />}
                            {rec.status === "failed" && <span style={{ color: "#e5484d", fontSize: 10, flex: "none" }}>Failed</span>}
                          </div>
                          <div className="sa-hmuted" style={{ fontSize: 10.5, display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <span>{clock(rec.time)}</span>
                            {rec.endTime !== undefined && <span>{fmtDuration(Math.max(0, rec.endTime - rec.time))}</span>}
                            {rec.usage?.output !== undefined && <span>{fmtTokens(rec.usage.output)}</span>}
                            {showCallsCollapsed && <span>{callTools?.length} tool calls collapsed</span>}
                            {showSubsCollapsed && <span>{subTools?.length} subcalls collapsed</span>}
                          </div>
                        </div>
                      </div>
                      {isOpen && renderDetail(rec)}
                    </div>
                  );
                })}
              </div>
            ))}
          </section>
        );
      })}

      {records.length > 0 && (
        <div className="sa-hmuted" style={{ fontSize: 10.5, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <span><Clock size={10} style={{ display: "inline" }} /> events #{minSeq}–#{maxSeq}</span>
          <span>{records.length} events</span>
        </div>
      )}
    </div>
  );
}
