"use client";
import { useCallback, useEffect, useState } from "react";
import { Play, Pause, Trash2, Pencil, Plus, History, RefreshCw, X } from "lucide-react";
import { harness, useHarness } from "./useHarness";

type Entry = {
  id: string;
  kind: "after" | "at" | "every" | "daily" | "weekly" | "cron" | "rrule";
  title: string;
  prompt: string;
  scheduledAt: string;
  status: "active" | "paused" | "ended";
  everySeconds?: number;
  afterSeconds?: number;
  time?: string;
  timeZone?: string;
  weekdays?: number[];
  expression?: string;
  rrule?: string;
  target?: { kind: "session" | "new_once" | "new"; sessionId?: string; create?: { cwd?: string; agentPreset?: string } };
  executionActive?: true;
  updatedAt?: string;
  lastDelivery?: { deliveredAt: string; targetSessionId: string };
};
type ListResult = { items: Entry[]; shown: number; total: number; limit: number; offset: number };
type Delivery = { scheduledAt: string; deliveredAt: string; messageId: string; targetSessionId: string; prompt?: string };
type HistoryResult = { records?: Delivery[]; nextBefore?: string; earlierRecordsPruned?: boolean; retention?: { days: number; records: number }; code?: string };

const KINDS = ["after", "at", "every", "daily", "weekly", "cron", "rrule"] as const;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const tzDefault = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; } };
const fmt = (s?: string) => (s ? new Date(s).toLocaleString() : "-");

function describe(e: Entry): string {
  switch (e.kind) {
    case "after": return `once, ${e.afterSeconds}s after creation`;
    case "at": return "once";
    case "every": return `every ${e.everySeconds}s`;
    case "daily": return `daily ${e.time} (${e.timeZone})`;
    case "weekly": return `weekly ${(e.weekdays ?? []).map((d) => DAYS[d - 1]).join(",")} ${e.time} (${e.timeZone})`;
    case "cron": return `cron ${e.expression} (${e.timeZone})`;
    case "rrule": return "RRULE";
  }
}

type Form = {
  id?: string; title: string; prompt: string; kind: (typeof KINDS)[number];
  afterSeconds: string; atDate: string; atTime: string; everySeconds: string;
  time: string; tz: string; weekdays: number[]; expression: string; rrule: string;
  targetKind: "new" | "new_once" | "session"; sessionId: string; cwd: string; preset: string;
};
const blank = (): Form => ({
  title: "", prompt: "", kind: "cron", afterSeconds: "600", atDate: "", atTime: "09:00:00", everySeconds: "3600",
  time: "09:00:00", tz: tzDefault(), weekdays: [1], expression: "0 9 * * *", rrule: "DTSTART:20270101T090000Z\nRRULE:FREQ=DAILY",
  targetKind: "new", sessionId: "", cwd: "", preset: "",
});
function fromEntry(e: Entry): Form {
  const f = blank();
  f.id = e.id; f.title = e.title; f.prompt = e.prompt; f.kind = e.kind;
  if (e.afterSeconds) f.afterSeconds = String(e.afterSeconds);
  if (e.kind === "at") { const d = new Date(e.scheduledAt); f.atDate = d.toISOString().slice(0, 10); f.atTime = d.toISOString().slice(11, 19); f.tz = "UTC"; }
  if (e.everySeconds) f.everySeconds = String(e.everySeconds);
  if (e.time) f.time = e.time;
  if (e.timeZone) f.tz = e.timeZone;
  if (e.weekdays) f.weekdays = e.weekdays;
  if (e.expression) f.expression = e.expression;
  if (e.rrule) f.rrule = e.rrule;
  if (e.target) {
    f.targetKind = e.target.kind; f.sessionId = e.target.sessionId ?? "";
    f.cwd = e.target.create?.cwd ?? ""; f.preset = e.target.create?.agentPreset ?? "";
  }
  return f;
}
function timing(f: Form) {
  switch (f.kind) {
    case "after": return { kind: "after", after_seconds: Number(f.afterSeconds) };
    case "at": return { kind: "at", at: { date: f.atDate, time: f.atTime, time_zone: f.tz } };
    case "every": return { kind: "every", every_seconds: Number(f.everySeconds) };
    case "daily": return { kind: "daily", daily: { time: f.time, time_zone: f.tz } };
    case "weekly": return { kind: "weekly", weekly: { time: f.time, time_zone: f.tz, weekdays: [...f.weekdays].sort() } };
    case "cron": return { kind: "cron", cron: { expression: f.expression.trim(), time_zone: f.tz } };
    case "rrule": return { kind: "rrule", rrule: f.rrule.trim() };
  }
}
function target(f: Form) {
  if (f.targetKind === "session") return { kind: "session", sessionId: f.sessionId.trim() };
  const create: Record<string, string> = {};
  if (f.cwd.trim()) create.cwd = f.cwd.trim();
  if (f.preset) create.agentPreset = f.preset;
  return { kind: f.targetKind, create };
}

function Editor({ init, onClose, onSaved }: { init: Form; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<Form>(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const presets = useHarness<{ presets: { id: string }[] }>("agentPresets/list", {});
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const save = async () => {
    setBusy(true); setErr(null);
    const r = f.id
      ? await harness("schedule/edit", { request: { id: f.id, action: "update", patch: { title: f.title, prompt: f.prompt, timing: timing(f), target: target(f) } } })
      : await harness("schedule/create", { request: { title: f.title, prompt: f.prompt, timing: timing(f), target: target(f) } });
    setBusy(false);
    if (!r.ok) return setErr(r.error.message);
    const code = (r.value as any)?.code;
    if (code) return setErr(code === "schedule_conflict" ? "Task was changed elsewhere; reload and retry." : String(code));
    onSaved();
  };
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
      <b>{f.id ? "Edit task" : "New task"}</b>
      <input placeholder="Title" value={f.title} maxLength={120} onChange={(e) => set("title", e.target.value)} />
      <textarea placeholder="Instruction (prompt delivered when the task fires)" rows={3} value={f.prompt} onChange={(e) => set("prompt", e.target.value)} />
      <label className="sa-hmuted">Schedule type
        <select value={f.kind} onChange={(e) => set("kind", e.target.value as Form["kind"])} style={{ marginLeft: 8 }}>
          <option value="after">Once, after delay</option>
          <option value="at">Once, at date/time</option>
          <option value="every">Interval</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="cron">Cron</option>
          <option value="rrule">RRULE</option>
        </select>
      </label>
      {f.kind === "after" && <label className="sa-hmuted">Delay (seconds) <input type="number" min={1} value={f.afterSeconds} onChange={(e) => set("afterSeconds", e.target.value)} /></label>}
      {f.kind === "at" && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input type="date" value={f.atDate} onChange={(e) => set("atDate", e.target.value)} />
          <input type="time" step={1} value={f.atTime} onChange={(e) => set("atTime", e.target.value.length === 5 ? e.target.value + ":00" : e.target.value)} />
        </div>
      )}
      {f.kind === "every" && <label className="sa-hmuted">Every (seconds, min 60) <input type="number" min={60} value={f.everySeconds} onChange={(e) => set("everySeconds", e.target.value)} /></label>}
      {(f.kind === "daily" || f.kind === "weekly") && <input type="time" step={1} value={f.time} onChange={(e) => set("time", e.target.value.length === 5 ? e.target.value + ":00" : e.target.value)} />}
      {f.kind === "weekly" && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {DAYS.map((d, i) => (
            <label key={d} className="sa-hmuted">
              <input type="checkbox" checked={f.weekdays.includes(i + 1)} onChange={(e) => set("weekdays", e.target.checked ? [...f.weekdays, i + 1] : f.weekdays.filter((x) => x !== i + 1))} /> {d}
            </label>
          ))}
        </div>
      )}
      {f.kind === "cron" && <input placeholder="Cron expression (5 fields)" value={f.expression} onChange={(e) => set("expression", e.target.value)} />}
      {f.kind === "rrule" && <textarea rows={2} placeholder="DTSTART:...\nRRULE:..." value={f.rrule} onChange={(e) => set("rrule", e.target.value)} />}
      {["at", "daily", "weekly", "cron"].includes(f.kind) && <input placeholder="Time zone (IANA, e.g. UTC)" value={f.tz} onChange={(e) => set("tz", e.target.value)} />}
      <label className="sa-hmuted">Run in
        <select value={f.targetKind} onChange={(e) => set("targetKind", e.target.value as Form["targetKind"])} style={{ marginLeft: 8 }}>
          <option value="new">A new session each run</option>
          <option value="new_once">One new session (reused after first run)</option>
          <option value="session">An existing session</option>
        </select>
      </label>
      {f.targetKind === "session" ? (
        <input placeholder="Session id" value={f.sessionId} onChange={(e) => set("sessionId", e.target.value)} />
      ) : (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Working directory (optional)" value={f.cwd} onChange={(e) => set("cwd", e.target.value)} style={{ flex: 1 }} />
          <select value={f.preset} onChange={(e) => set("preset", e.target.value)}>
            <option value="">Default preset</option>
            {presets.data?.presets.map((p) => <option key={p.id} value={p.id}>{p.id}</option>)}
          </select>
        </div>
      )}
      {err && <div style={{ color: "#e5484d" }}>{err}</div>}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sa-btn sa-btn-primary" disabled={busy || !f.title.trim() || !f.prompt.trim()} onClick={save}>{busy ? "Saving..." : "Save"}</button>
        <button className="sa-btn sa-btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

function HistoryView({ id }: { id: string }) {
  const [recs, setRecs] = useState<Delivery[]>([]);
  const [next, setNext] = useState<string | undefined>();
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const load = useCallback(async (before?: string) => {
    setLoading(true);
    const r = await harness<HistoryResult>("schedule/history", { request: { id, limit: 20, ...(before ? { before } : {}) } });
    setLoading(false);
    if (!r.ok) return setErr(r.error.message);
    if (r.value.code) return setErr(r.value.code);
    setRecs((p) => (before ? [...p, ...(r.value.records ?? [])] : r.value.records ?? []));
    setNext(r.value.nextBefore);
    if (r.value.retention) setNote(`Kept ${r.value.retention.days} days / ${r.value.retention.records} runs${r.value.earlierRecordsPruned ? " (older runs pruned)" : ""}`);
  }, [id]);
  useEffect(() => { void load(); }, [load]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8, width: "100%" }}>
      {err && <div style={{ color: "#e5484d" }}>{err}</div>}
      {!loading && !err && recs.length === 0 && <div className="sa-hmuted">No runs recorded yet.</div>}
      {recs.map((d) => (
        <div key={d.messageId} className="sa-hmuted">
          Scheduled {fmt(d.scheduledAt)} / delivered {fmt(d.deliveredAt)} / session {d.targetSessionId}
        </div>
      ))}
      {loading && <div className="sa-hmuted">Loading...</div>}
      {next && <button className="sa-btn sa-btn-ghost" onClick={() => load(next)}>Load earlier runs</button>}
      {note && <div className="sa-hmuted">{note}</div>}
    </div>
  );
}

export default function AutomationPanel(_: { section?: string }) {
  const [filter, setFilter] = useState<"all" | "active">("all");
  const list = useHarness<ListResult>("schedule/list", { request: { limit: 100, ...(filter === "active" ? { active: true } : {}) } });
  const limits = useHarness<{ newSessionIntervalSeconds: number }>("schedule/deliveryLimits", {});
  const [editing, setEditing] = useState<Form | null>(null);
  const [histId, setHistId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const { reload } = list;

  const act = async (id: string, fn: () => Promise<{ ok: boolean; value?: any; error?: { message: string } }>, okMsg?: string) => {
    setBusyId(id); setMsg(null);
    const r = await fn();
    setBusyId(null);
    if (!r.ok) setMsg(r.error?.message ?? "Failed");
    else if (r.value?.code) setMsg(r.value.code === "schedule_execution_pending" ? "A run is already in progress." : String(r.value.code));
    else if (okMsg) setMsg(okMsg);
    void reload();
  };
  const del = (e: Entry) => { if (confirm(`Delete task "${e.title}"?`)) void act(e.id, () => harness("schedule/edit", { request: { id: e.id, action: "delete" } })); };
  const toggle = (e: Entry) => act(e.id, () => harness("schedule/edit", { request: { id: e.id, action: "update", patch: { active: e.status !== "active" } } }));
  const run = (e: Entry) => act(e.id, () => harness("schedule/run", { request: { id: e.id } }), "Run triggered.");
  const delInactive = async () => {
    if (!confirm("Delete all paused and ended tasks?")) return;
    setMsg(null);
    const r = await harness<{ deleted: number }>("schedule/deleteInactive", {});
    setMsg(r.ok ? `Deleted ${r.value.deleted} inactive task(s).` : r.error.message);
    void reload();
  };

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button className="sa-btn sa-btn-primary" onClick={() => setEditing(blank())}><Plus size={14} /> New task</button>
        <select value={filter} onChange={(e) => setFilter(e.target.value as "all" | "active")}>
          <option value="all">All tasks</option>
          <option value="active">Active only</option>
        </select>
        <button className="sa-btn sa-btn-ghost" onClick={() => reload()} title="Refresh"><RefreshCw size={14} /></button>
        <button className="sa-btn sa-btn-ghost" onClick={delInactive}><Trash2 size={14} /> Delete inactive</button>
      </div>
      {limits.data && <div className="sa-hmuted">New-session tasks are rate limited to one per {limits.data.newSessionIntervalSeconds}s.</div>}
      {msg && <div className="sa-hmuted">{msg}</div>}
      {editing && <Editor init={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void reload(); }} />}
      {list.loading && !list.data && <div className="sa-hmuted">Loading...</div>}
      {list.error && <div style={{ color: "#e5484d" }}>{list.error}</div>}
      {list.data && list.data.items.length === 0 && <div className="sa-hmuted">No automation tasks yet.</div>}
      {list.data?.items.map((e) => (
        <div key={e.id} className="sa-hrow" style={{ flexWrap: "wrap", opacity: busyId === e.id ? 0.6 : 1 }}>
          <div className="grow">
            <div><b>{e.title}</b> <span className="sa-hmuted">[{e.status}{e.executionActive ? ", running" : ""}]</span></div>
            <div className="sa-hmuted">{describe(e)}</div>
            <div className="sa-hmuted">
              {e.status === "active" ? `Next: ${fmt(e.scheduledAt)}` : e.status === "ended" ? "Ended" : "Paused"}
              {e.lastDelivery ? ` / Last run: ${fmt(e.lastDelivery.deliveredAt)}` : ""}
            </div>
            <div className="sa-hmuted" style={{ whiteSpace: "pre-wrap" }}>{e.prompt.length > 200 ? e.prompt.slice(0, 200) + "..." : e.prompt}</div>
          </div>
          <button className="sa-btn sa-btn-ghost" title="Run now" disabled={busyId === e.id} onClick={() => run(e)}><Play size={14} /></button>
          <button className="sa-btn sa-btn-ghost" title={e.status === "active" ? "Pause" : "Enable"} disabled={busyId === e.id || e.status === "ended"} onClick={() => toggle(e)}>
            {e.status === "active" ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button className="sa-btn sa-btn-ghost" title="Edit" onClick={() => setEditing(fromEntry(e))}><Pencil size={14} /></button>
          <button className="sa-btn sa-btn-ghost" title="Run history" onClick={() => setHistId(histId === e.id ? null : e.id)}>{histId === e.id ? <X size={14} /> : <History size={14} />}</button>
          <button className="sa-btn sa-btn-ghost" title="Delete" disabled={busyId === e.id} onClick={() => del(e)}><Trash2 size={14} /></button>
          {histId === e.id && <HistoryView id={e.id} />}
        </div>
      ))}
      {list.data && list.data.total > list.data.shown && <div className="sa-hmuted">Showing {list.data.shown} of {list.data.total}.</div>}
    </div>
  );
}
