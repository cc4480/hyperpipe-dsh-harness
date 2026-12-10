"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Bot, Pause, Play, RefreshCw, Send, Ticket as TicketIcon, Wrench, X } from "lucide-react";

/** POST bodies /api/superagent accepts; the route rejects unknown fields. */
type Action = { action: "dispatch"; title?: string; text: string } | { action: "pause" } | { action: "resume" }
  | { action: "set_eval_mode"; mode: string } | { action: "call"; name: string; args: Record<string, unknown> };

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => v !== null && typeof v === "object" && !Array.isArray(v) ? v as Json : {};
const list = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const text = (v: unknown) => typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : undefined;
const flag = (v: unknown): boolean | undefined => typeof v === "boolean" ? v : undefined;

type Agent = { id: string; name: string; state: string; detail?: string };
type Ticket = { id: string; title: string; status: string; worker?: string; summary?: string; updatedAt?: string; raw: Json };
type Tool = { name: string; description?: string };
type Snapshot = { paused: boolean; evalMode: string; bridge: string; bridgeOk: boolean; agents: Agent[]; tickets: Ticket[]; tools: Tool[] };

/** Flattens the route's status/agents/tickets/tools into render shapes, tolerating partial payloads. */
function normalize(body: Json): Snapshot {
  const status = typeof body.status === "string" ? { state: body.status } : obj(body.status);
  const bridge = typeof status.bridge === "string" ? { status: status.bridge } : obj(status.bridge);
  const paused = flag(status.paused) ?? flag(obj(status.executor).paused) ?? /paus/i.test(text(status.state) ?? "");
  const evalMode = text(status.evalMode) ?? text(status.eval_mode) ?? text(obj(status.eval).mode) ?? text(obj(obj(status.settings).eval).mode) ?? "unknown";
  const bridgeOk = flag(bridge.ok) ?? flag(bridge.healthy) ?? flag(bridge.configured) ?? flag(status.bridgeOk) ?? !text(bridge.error);
  const bridgeLabel = text(bridge.error) ?? text(bridge.status) ?? text(bridge.state) ?? (flag(bridge.configured) === false ? "not configured" : bridgeOk ? "healthy" : "unreachable");
  const agents = list(body.agents).map((item, index): Agent => {
    const agent = obj(item), id = text(agent.id) ?? text(agent.sessionId) ?? text(agent.name) ?? `agent-${index + 1}`;
    return { id, name: text(agent.name) ?? text(agent.label) ?? id, state: text(agent.state) ?? text(agent.status) ?? (flag(agent.running) ? "running" : "idle"), detail: text(agent.detail) ?? text(agent.model) ?? text(agent.mode) };
  });
  const tickets = list(body.tickets).map((item, index): Ticket => {
    const ticket = obj(item), id = text(ticket.id) ?? text(ticket.ticketId) ?? text(ticket.ticket_id) ?? `ticket-${index + 1}`;
    return { id, title: text(ticket.title) ?? id, status: text(ticket.status) ?? text(ticket.stage) ?? text(ticket.state) ?? "unknown",
      worker: text(ticket.worker) ?? text(ticket.assignee) ?? text(ticket.sessionId), summary: text(ticket.summary) ?? text(ticket.note),
      updatedAt: text(ticket.updatedAt) ?? text(ticket.updated_at), raw: ticket };
  });
  const tools = list(body.tools).map((item, index): Tool => ({ name: text(obj(item).name) ?? text(item) ?? `tool-${index + 1}`, description: text(obj(item).description) }));
  return { paused, evalMode, bridge: bridgeLabel, bridgeOk, agents, tickets, tools };
}

/** Best error message from the API body: top-level, or the first guarded section. */
function errorText(body: Json | null, status: number): string {
  const direct = text(body?.error);
  if (direct) return direct;
  for (const key of ["status", "tools", "tickets", "agents"]) {
    const section = body?.[key] as { error?: unknown } | undefined;
    const nested = text(section?.error);
    if (nested) return `${key}: ${nested}`;
  }
  return `Request failed (${status})`;
}

const EVAL_MODES = ["off", "observe", "auto"] as const, FILTERS = ["all", "open", "running", "queued", "done", "failed", "paused"];

/** The bridge is up and answering, but the operator setup has not been completed, so no main Session exists yet. */
const SETUP_PENDING = /main Session is not loaded/i;
const SETUP_PENDING_TEXT = "Superagent setup isn't complete yet — the bridge is running, but the operator setup (source repo, agent account, and policy) hasn't been done, so no agents, tickets, or tools are available yet.";

/** Maps a status word onto the semantic pill classes, which carry the light/dark token palette. */
function tone(value?: string): string {
  const state = (value ?? "").toLowerCase();
  if (/(fail|error|stop|dead|offline|unhealthy)/.test(state)) return "sa-pill-danger";
  if (/(done|complete|ok|ready|running|active|healthy|open|working)/.test(state)) return "sa-pill-ok";
  if (/(pause|queue|wait|pending|idle|observe|blocked)/.test(state)) return "sa-pill-warn";
  return "sa-pill-muted";
}
export default function SuperagentPanel({ section }: { section?: string }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState(() => FILTERS.includes(section ?? "") ? section! : "all");
  const [selected, setSelected] = useState<string | null>(null);
  const [title, setTitle] = useState(""); const [instruction, setInstruction] = useState("");
  const [tool, setTool] = useState(""); const [args, setArgs] = useState("{}");
  const sequence = useRef(0);

  const load = useCallback(async (quiet = false) => {
    const request = ++sequence.current;
    if (!quiet) setLoading(true);
    try {
      const response = await fetch("/api/superagent", { cache: "no-store" });
      const body = await response.json().catch(() => null) as Json | null;
      if (request !== sequence.current) return;
      if (!response.ok || !body || body.ok === false) return setError(errorText(body, response.status));
      setData(normalize(body));
      setError(null);
    } catch (failure) {
      if (request === sequence.current) setError(failure instanceof Error ? failure.message : "Network error");
    } finally {
      if (request === sequence.current) setLoading(false);
    }
  }, []);

  // Poll only while the tab is visible; the sequence guard drops replies that arrive after unmount or a newer request.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined, dead = false;
    const poll = async () => {
      if (!document.hidden) await load(true);
      if (!dead) timer = setTimeout(() => void poll(), 5000);
    };
    void load();
    timer = setTimeout(() => void poll(), 5000);
    const awake = () => { if (!document.hidden) void load(true); };
    document.addEventListener("visibilitychange", awake);
    return () => {
      dead = true;
      sequence.current += 1;
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", awake);
    };
  }, [load]);

  const act = useCallback(async (key: string, action: Action, done: string) => {
    setBusy(key);
    setNotice(null);
    try {
      const response = await fetch("/api/superagent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action) });
      const body = await response.json().catch(() => null) as Json | null;
      if (!response.ok || !body || body.ok === false) setNotice({ ok: false, text: errorText(body, response.status) });
      else { setNotice({ ok: true, text: done }); await load(true); }
    } catch (failure) {
      setNotice({ ok: false, text: failure instanceof Error ? failure.message : "Network error" });
    } finally {
      setBusy(null);
    }
  }, [load]);

  const tickets = data?.tickets ?? [];
  const statuses = [...new Set(tickets.map((ticket) => ticket.status))].sort();
  const shown = filter === "all" ? tickets : tickets.filter((ticket) => ticket.status === filter);
  const detail = tickets.find((ticket) => ticket.id === selected);
  const dispatchProblem = !instruction.trim() ? "An instruction is required."
    : instruction.length > 10_000 ? "Keep the instruction under 10,000 characters." : title.length > 200 ? "Keep the title under 200 characters." : null;
  let parsedArgs: Record<string, unknown> | null = null, argsProblem: string | null = null;
  try {
    const value: unknown = args.trim() ? JSON.parse(args) : {};
    if (value !== null && typeof value === "object" && !Array.isArray(value)) parsedArgs = value as Record<string, unknown>;
    else argsProblem = "Arguments must be a JSON object.";
  } catch { argsProblem = "Arguments must be valid JSON."; }
  const activeTool = tool || data?.tools[0]?.name || "";
  const setupPending = (!!error && SETUP_PENDING.test(error)) || (!!notice && !notice.ok && SETUP_PENDING.test(notice.text));
  const busyNow = busy !== null;

  return (
    <div className="sa-hpanel-body" aria-busy={busyNow}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span className={`sa-pill ${data?.paused ? "sa-pill-warn" : "sa-pill-ok"}`}>{data ? (data.paused ? "paused" : "running") : "unknown"}</span>
        <span className="sa-pill sa-pill-muted">eval: {data?.evalMode ?? "unknown"}</span>
        <span className={`sa-pill ${data?.bridgeOk ? "sa-pill-ok" : "sa-pill-danger"}`}>bridge: {data?.bridge ?? "unknown"}</span>
        <span style={{ flex: 1 }} />
        <button type="button" className="sa-btn sa-btn-ghost" aria-label="Refresh superagent status" disabled={loading} onClick={() => void load()}><RefreshCw size={14} /></button>
        <button type="button" className="sa-btn sa-btn-ghost" disabled={!data || busyNow}
          onClick={() => void act(data?.paused ? "resume" : "pause", { action: data?.paused ? "resume" : "pause" }, data?.paused ? "Superagent resumed." : "Superagent paused.")}>
          {data?.paused ? <Play size={14} /> : <Pause size={14} />} {busy === "pause" || busy === "resume" ? "Working..." : data?.paused ? "Resume" : "Pause"}
        </button>
      </div>

      <div role="group" aria-label="Evaluation mode" style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <span className="sa-hmuted">Eval mode</span>
        {EVAL_MODES.map((mode) => (
          <button key={mode} type="button" aria-pressed={data?.evalMode === mode} disabled={busyNow || data?.evalMode === mode}
            className={`sa-btn ${data?.evalMode === mode ? "sa-btn-primary" : "sa-btn-ghost"}`}
            onClick={() => void act(`eval-${mode}`, { action: "set_eval_mode", mode }, `Eval mode set to ${mode}.`)}>{busy === `eval-${mode}` ? "..." : mode}</button>
        ))}
      </div>

      {notice && <div role="status" className="sa-inline-note" style={{ color: notice.ok ? "var(--sa-accent)" : setupPending && SETUP_PENDING.test(notice.text) ? "var(--sa-muted)" : "var(--sa-danger)" }}>{!notice.ok && SETUP_PENDING.test(notice.text) ? SETUP_PENDING_TEXT : notice.text}</div>}
      {error && (setupPending && SETUP_PENDING.test(error) ? <div role="status" className="sa-inline-note sa-hmuted">{SETUP_PENDING_TEXT}</div> : <div role="alert" style={{ color: "var(--sa-danger)", display: "flex", gap: 6, alignItems: "center" }}><AlertTriangle size={14} /> {error}</div>)}
      {loading && !data && <div className="sa-hmuted">Loading superagent state...</div>}

      <section aria-label="Agents" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <b style={{ display: "flex", gap: 6, alignItems: "center" }}><Bot size={14} /> Agents</b>
        {data && data.agents.length === 0 && <div className="sa-hmuted">No agents reported.</div>}
        {data?.agents.map((agent) => (
          <div key={agent.id} className="sa-hrow" style={{ flexWrap: "wrap" }}>
            <span className={`sa-pill ${tone(agent.state)}`}>{agent.state}</span>
            <div className="grow"><div>{agent.name}</div><div className="sa-hmuted sa-mono">{agent.id}{agent.detail ? ` · ${agent.detail}` : ""}</div></div>
          </div>
        ))}
      </section>

      <section aria-label="Tickets" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <b style={{ display: "flex", gap: 6, alignItems: "center" }}><TicketIcon size={14} /> Tickets</b>
          <select aria-label="Filter tickets by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All ({tickets.length})</option>
            {statuses.map((status) => <option key={status} value={status}>{status} ({tickets.filter((ticket) => ticket.status === status).length})</option>)}
          </select>
          {filter !== "all" && <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setFilter("all")}><X size={12} /> Clear</button>}
        </div>
        {!data || shown.length === 0 ? <div className="sa-hmuted">{data ? "No tickets match this filter." : "No tickets loaded."}</div> : (
          <div style={{ overflowX: "auto" }}>
            <table aria-label="Superagent tickets" style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead><tr>{["Status", "Ticket", "Worker", "Updated"].map((heading) => <th key={heading} scope="col" style={{ textAlign: "left", padding: "4px 6px", borderBottom: "1px solid var(--sa-line)", color: "var(--sa-muted)" }}>{heading}</th>)}</tr></thead>
              <tbody>
                {shown.map((ticket) => (
                  <tr key={ticket.id} style={{ background: selected === ticket.id ? "var(--sa-hover)" : undefined }}>
                    <td style={{ padding: "5px 6px", verticalAlign: "top" }}><span className={`sa-pill ${tone(ticket.status)}`}>{ticket.status}</span></td>
                    <td style={{ padding: "5px 6px", verticalAlign: "top" }}>
                      <button type="button" aria-expanded={selected === ticket.id} aria-controls="superagent-ticket-detail"
                        style={{ padding: 0, background: "none", border: 0, color: "inherit", font: "inherit", cursor: "pointer", textAlign: "left" }}
                        onClick={() => setSelected(selected === ticket.id ? null : ticket.id)}>{ticket.title}</button>
                      <div className="sa-hmuted sa-mono">{ticket.id}</div>
                    </td>
                    <td style={{ padding: "5px 6px", verticalAlign: "top" }} className="sa-hmuted">{ticket.worker ?? "·"}</td>
                    <td style={{ padding: "5px 6px", verticalAlign: "top" }} className="sa-hmuted">{ticket.updatedAt ?? "·"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {detail && (
          <div id="superagent-ticket-detail" className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 6 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <b>{detail.title}</b><span className={`sa-pill ${tone(detail.status)}`}>{detail.status}</span><span style={{ flex: 1 }} />
              <button type="button" className="sa-btn sa-btn-ghost" aria-label="Close ticket detail" onClick={() => setSelected(null)}><X size={12} /></button>
            </div>
            <div className="sa-meta-row">
              <span className="sa-mono-label">id: {detail.id}</span>
              {detail.worker && <span className="sa-mono-label">worker: {detail.worker}</span>}
              {detail.updatedAt && <span className="sa-mono-label">updated: {detail.updatedAt}</span>}
            </div>
            {detail.summary && <p className="sa-card-desc" style={{ margin: 0 }}>{detail.summary}</p>}
            {Object.entries(detail.raw).map(([key, value]) => ["id", "ticketId", "ticket_id", "title", "status", "stage", "state", "worker", "assignee", "sessionId", "summary", "note", "updatedAt", "updated_at"].includes(key) ? null : (
              <div key={key} className="sa-hmuted" style={{ wordBreak: "break-word" }}><span className="sa-mono">{key}</span>: {typeof value === "string" ? value : JSON.stringify(value)}</div>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Dispatch work" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <b style={{ display: "flex", gap: 6, alignItems: "center" }}><Send size={14} /> Dispatch work</b>
        <form style={{ display: "flex", flexDirection: "column", gap: 6 }} onSubmit={(event) => {
          event.preventDefault();
          if (!dispatchProblem) void act("dispatch", { action: "dispatch", ...(title.trim() ? { title: title.trim() } : {}), text: instruction.trim() }, "Work dispatched.");
        }}>
          <label className="sa-hmuted">Title (optional)
            <input value={title} maxLength={200} onChange={(event) => setTitle(event.target.value)} style={{ display: "block", width: "100%" }} />
          </label>
          <label className="sa-hmuted">Instruction
            <textarea value={instruction} rows={3} maxLength={10_000} aria-invalid={Boolean(instruction && dispatchProblem)} onChange={(event) => setInstruction(event.target.value)} style={{ display: "block", width: "100%" }} />
          </label>
          {instruction && dispatchProblem && <div style={{ color: "var(--sa-danger)" }}>{dispatchProblem}</div>}
          <button type="submit" className="sa-btn sa-btn-primary" disabled={busyNow || Boolean(dispatchProblem)}>{busy === "dispatch" ? "Dispatching..." : "Dispatch"}</button>
        </form>
      </section>

      <section aria-label="Call a tool" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <b style={{ display: "flex", gap: 6, alignItems: "center" }}><Wrench size={14} /> Call a tool</b>
        <select aria-label="Tool" value={activeTool} onChange={(event) => setTool(event.target.value)}>
          {data?.tools.length ? data.tools.map((item) => <option key={item.name} value={item.name}>{item.name}</option>) : <option value="">No tools reported</option>}
        </select>
        {data?.tools.find((item) => item.name === activeTool)?.description && <div className="sa-hmuted">{data.tools.find((item) => item.name === activeTool)?.description}</div>}
        <textarea aria-label="Tool arguments (JSON)" placeholder='{"key": "value"}' value={args} rows={3} onChange={(event) => setArgs(event.target.value)} aria-invalid={Boolean(argsProblem)} />
        {argsProblem && <div style={{ color: "var(--sa-danger)" }}>{argsProblem}</div>}
        <button type="button" className="sa-btn sa-btn-primary" disabled={busyNow || !activeTool || !parsedArgs}
          onClick={() => parsedArgs && void act("call", { action: "call", name: activeTool, args: parsedArgs }, `Called ${activeTool}.`)}>{busy === "call" ? "Calling..." : "Call tool"}</button>
      </section>
    </div>
  );
}
