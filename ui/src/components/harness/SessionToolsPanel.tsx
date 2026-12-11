"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Loader2, RefreshCw } from "lucide-react";
import { harness, useHarness } from "./useHarness";
import { SharedTasksPanelSection, SubagentsPanelSection } from "./session-panel-host/panel-sections";

type Thread = { id: string; title: string; createdAt: string };

async function sha256Session(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return "studio-" + hex.slice(0, 32);
}

/** Threads + the harness session id behind the selected one. */
function useStudioSession() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [threadId, setThreadId] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const r = await fetch("/api/threads", { cache: "no-store" });
        const list = ((await r.json()) as { threads?: Thread[] }).threads ?? [];
        list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        if (!live) return;
        setThreads(list);
        setThreadId(list[0]?.id ?? "");
        if (!list.length) setLoading(false);
      } catch (e) {
        if (live) {
          setError(e instanceof Error ? e.message : String(e));
          setLoading(false);
        }
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!threadId) return;
    let live = true;
    setLoading(true);
    setError(null);
    setSessionId(null);
    (async () => {
      try {
        let sid: string | null = null;
        try {
          const r = await fetch(`/api/harness/studio-session?threadId=${encodeURIComponent(threadId)}`, { cache: "no-store" });
          const j = (await r.json()) as { sessionId?: string; error?: string };
          if (j.sessionId) sid = j.sessionId;
          else if (r.status === 404 && j.error) throw new Error(j.error);
        } catch (e) {
          if (e instanceof Error && e.message === "thread has no user message") throw e;
        }
        if (!sid) {
          const r = await fetch(`/api/threads/${threadId}/messages`, { cache: "no-store" });
          const msgs = ((await r.json()) as { messages?: { role?: string; content?: unknown }[] }).messages ?? [];
          const first = msgs.find((m) => m.role === "user");
          if (!first) throw new Error("thread has no user message yet, so no harness session exists");
          sid = await sha256Session(typeof first.content === "string" ? first.content : "studio");
        }
        if (live) setSessionId(sid);
      } catch (e) {
        if (live) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [threadId]);

  return { threads, threadId, setThreadId, sessionId, error, loading };
}

function Status({ busy, error, ok }: { busy?: boolean; error?: string | null; ok?: string | null }) {
  if (busy) return <div className="sa-hmuted"><Loader2 size={12} className="animate-spin" style={{ display: "inline" }} /> working…</div>;
  if (error) return <div style={{ color: "#f87171", fontSize: 12, whiteSpace: "pre-wrap" }}>{error}</div>;
  if (ok) return <div className="sa-hmuted" style={{ whiteSpace: "pre-wrap" }}>{ok}</div>;
  return null;
}

/** Run a native slash command on the live session through commands/execute. */
function useCommand(sessionId: string | null) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const run = useCallback(
    async (line: string) => {
      if (!sessionId) return null;
      setBusy(true);
      setError(null);
      const r = await harness<{ result: { kind: string; text?: string; message?: string } }>("commands/execute", {
        agentId: sessionId,
        line,
        submittedAttachments: [],
      });
      setBusy(false);
      if (!r.ok) {
        setError(`${r.error.message} (${r.error.code})`);
        return null;
      }
      const res = r.value.result;
      const out = res.text ?? res.message ?? res.kind;
      if (res.kind !== "success") setError(out);
      else setText(out);
      return res.kind === "success" ? out : null;
    },
    [sessionId],
  );
  return { run, busy, error, text, setText };
}

function PresetSection({ sessionId }: { sessionId: string | null }) {
  const { data, error, loading, reload } = useHarness<{ presets: { id: string; order: number; isDefault: boolean }[] }>("agentPresets/list");
  const [view, setView] = useState<{ id: string; content: string } | null>(null);
  const [msg, setMsg] = useState<{ error?: string; ok?: string; busy?: boolean }>({});
  const open = async (id: string) => {
    setMsg({ busy: true });
    const r = await harness<{ content: string }>("agentPresets/read", { agentPreset: id });
    if (!r.ok) return setMsg({ error: r.error.message });
    setView({ id, content: r.value.content });
    setMsg({});
  };
  const use = async (id: string) => {
    if (!sessionId) return setMsg({ error: "No harness session for the selected thread." });
    setMsg({ busy: true });
    const r = await harness("agentPresets/select", { agentId: sessionId, agentPreset: id });
    setMsg(r.ok ? { ok: `Preset "${id}" selected for ${sessionId}.` } : { error: `${r.error.message} (${r.error.code})` });
  };
  return (
    <>
      <div className="sa-hmuted">Agent preset applies to a session before its first message; a started session is locked.</div>
      {loading && <div className="sa-hmuted">Loading presets…</div>}
      {error && <Status error={error} />}
      {data?.presets.map((p) => (
        <div className="sa-hrow" key={p.id}>
          <div className="grow">
            <strong>{p.id}</strong> {p.isDefault && <span className="sa-hmuted">(default)</span>}
          </div>
          <button className="sa-btn sa-btn-ghost" onClick={() => open(p.id)}>View</button>
          <button className="sa-btn sa-btn-primary" onClick={() => use(p.id)}>Use for this session</button>
        </div>
      ))}
      <Status busy={msg.busy} error={msg.error} ok={msg.ok} />
      {view && (
        <div>
          <div className="sa-hmuted">Preset {view.id} definition</div>
          <pre style={{ maxHeight: 320, overflow: "auto", fontSize: 11, padding: 10, borderRadius: 8, background: "rgba(128,128,128,.12)" }}>{view.content}</pre>
        </div>
      )}
      <div><button className="sa-btn sa-btn-ghost" onClick={reload}><RefreshCw size={12} /> Refresh</button></div>
    </>
  );
}

const ACCESS_LABEL: Record<string, string> = {
  "read-only": "Read only",
  "workspace-write": "Workspace write",
  "danger-full-access": "Full access",
  auto: "Auto review",
};
// DSH's own permission-picker copy (packages/client/ui-permission-presets).
const ACCESS_DESC: Record<string, string> = {
  auto: "Run without a sandbox after an experimental same-model review of every native tool call and PTC inner call.",
};

function PermissionSection({ sessionId, access }: { sessionId: string | null; access: boolean }) {
  const { data, error, loading } = useHarness<{ options: { value: string; name: string; description?: string }[]; defaultPreset: string }>("permissionPresets/catalog");
  const [current, setCurrent] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ error?: string; busy?: boolean }>({});
  const cmd = useCommand(sessionId);

  useEffect(() => {
    setCurrent(null);
    if (!sessionId) return;
    let live = true;
    cmd.run("/permission").then((t) => {
      const m = t?.match(/current preset (\S+)/);
      if (live && m) setCurrent(m[1]);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const set = async (preset: string) => {
    if (!sessionId) return;
    setMsg({ busy: true });
    const r = await harness<{ currentValue: string }>("permissionPresets/set", { request: { sessionId, preset } });
    if (!r.ok) return setMsg({ error: `${r.error.message} (${r.error.code})` });
    setCurrent(r.value.currentValue ?? preset);
    setMsg({});
  };
  return (
    <>
      <div className="sa-hmuted">{access ? "Access mode" : "Permission preset"} (sandbox mode + approval policy) for this session. Current: <strong>{current ? (access ? ACCESS_LABEL[current] ?? current : current) : "…"}</strong></div>
      {loading && <div className="sa-hmuted">Loading…</div>}
      {error && <Status error={error} />}
      {data?.options.map((o) => (
        <div className="sa-hrow" key={o.value}>
          <div className="grow">
            <strong>{access ? ACCESS_LABEL[o.value] ?? o.name : o.name}</strong>
            {o.value === "auto" && (
              <span style={{ marginLeft: 6, fontSize: 10, padding: "1px 5px", borderRadius: 4, border: "1px solid currentColor", opacity: 0.75 }}>EXP</span>
            )}
            {o.value === data.defaultPreset && <span className="sa-hmuted"> (default)</span>}
            {o.description && <div className="sa-hmuted">{o.description}</div>}
            {ACCESS_DESC[o.value] && <div className="sa-hmuted">{ACCESS_DESC[o.value]}</div>}
            {access && <div className="sa-hmuted">{o.value}</div>}
          </div>
          <button className="sa-btn sa-btn-primary" disabled={!sessionId || current === o.value || msg.busy} onClick={() => set(o.value)}>
            {current === o.value ? "Active" : "Apply"}
          </button>
        </div>
      ))}
      <Status busy={msg.busy || cmd.busy} error={msg.error ?? cmd.error} />
    </>
  );
}

type Catalog = {
  default: { provider: string; model: string; reasoningEffort?: string };
  routableProviders: string[];
  groups: { id: string; name: string; models: { id: string; name: string; description?: string; reasoning?: { efforts: { id: string; name: string }[]; defaultEffort?: string } }[] }[];
  failures: { id: string; name: string; message: string }[];
};

function ModelSection({ sessionId }: { sessionId: string | null }) {
  const { data, error, loading, reload } = useHarness<Catalog>("session/modelCatalog");
  const [efforts, setEfforts] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ error?: string; ok?: string; busy?: boolean }>({});
  const select = async (provider: string, model: string) => {
    if (!sessionId) return setMsg({ error: "No harness session for the selected thread." });
    setMsg({ busy: true });
    const effort = efforts[`${provider}/${model}`];
    const r = await harness("session/selectModel", { request: { sessionId, provider, model, ...(effort ? { reasoningEffort: effort } : {}) } });
    setMsg(r.ok ? { ok: `Selected ${provider}/${model}${effort ? ` (${effort})` : ""}.` } : { error: `${r.error.message} (${r.error.code})` });
  };
  return (
    <>
      {loading && <div className="sa-hmuted">Loading model catalog…</div>}
      {error && <Status error={error} />}
      {data && (
        <div className="sa-hmuted">
          Default: {data.default.provider}/{data.default.model}
          {data.default.reasoningEffort ? ` (${data.default.reasoningEffort})` : ""}
        </div>
      )}
      {data && !data.groups.length && <div className="sa-hmuted">No provider returned models. Configure a provider in Settings, then refresh.</div>}
      {data?.groups.map((g) => (
        <div key={g.id} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <strong>{g.name}</strong>
          {g.models.map((m) => (
            <div className="sa-hrow" key={m.id}>
              <div className="grow">
                {m.name}
                {m.description && <div className="sa-hmuted">{m.description}</div>}
              </div>
              {m.reasoning && m.reasoning.efforts.length > 0 && (
                <select
                  value={efforts[`${g.id}/${m.id}`] ?? m.reasoning.defaultEffort ?? ""}
                  onChange={(e) => setEfforts((s) => ({ ...s, [`${g.id}/${m.id}`]: e.target.value }))}
                >
                  {m.reasoning.efforts.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              )}
              <button className="sa-btn sa-btn-primary" onClick={() => select(g.id, m.id)}>Select</button>
            </div>
          ))}
        </div>
      ))}
      {data?.failures.map((f) => <Status key={f.id} error={`${f.name}: ${f.message}`} />)}
      <Status busy={msg.busy} error={msg.error} ok={msg.ok} />
      <div><button className="sa-btn sa-btn-ghost" onClick={reload}><RefreshCw size={12} /> Refresh catalog</button></div>
    </>
  );
}

function GoalSection({ sessionId }: { sessionId: string | null }) {
  const [goal, setGoal] = useState<unknown>(null);
  const [draft, setDraft] = useState("");
  const cmd = useCommand(sessionId);
  const load = useCallback(async () => {
    if (!sessionId) return;
    const r = await harness("goals/get", { agentId: sessionId });
    setGoal(r.ok ? (r.value ?? null) : null);
  }, [sessionId]);
  useEffect(() => {
    void load();
  }, [load]);
  const go = async (line: string) => {
    await cmd.run(line);
    await load();
  };
  const g = goal as { objective?: string; phase?: string; activation?: string } | null;
  return (
    <>
      <div className="sa-hrow">
        <div className="grow">
          {g ? (
            <>
              <strong>{g.objective ?? "Goal"}</strong>
              <div className="sa-hmuted">phase: {g.phase ?? "?"}{g.activation ? ` · ${g.activation}` : ""}</div>
            </>
          ) : <span className="sa-hmuted">No goal is currently set.</span>}
        </div>
        <button className="sa-btn sa-btn-ghost" onClick={() => go("/goal")}>View</button>
        <button className="sa-btn sa-btn-ghost" disabled={!g} onClick={() => go("/goal pause")}>Pause</button>
        <button className="sa-btn sa-btn-ghost" disabled={!g} onClick={() => go("/goal resume")}>Resume</button>
        <button className="sa-btn sa-btn-ghost" disabled={!g} onClick={() => go("/goal clear")}>Clear</button>
      </div>
      <textarea rows={3} placeholder="Objective for a long-running task" value={draft} onChange={(e) => setDraft(e.target.value)} />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sa-btn sa-btn-primary" disabled={!draft.trim() || !sessionId} onClick={() => go(`/goal ${draft.trim()}`).then(() => setDraft(""))}>Set goal</button>
        <button className="sa-btn sa-btn-ghost" disabled={!draft.trim() || !g} onClick={() => go(`/goal edit ${draft.trim()}`)}>Edit objective</button>
      </div>
      <Status busy={cmd.busy} error={cmd.error} ok={cmd.text} />
    </>
  );
}

function PlanSection({ sessionId }: { sessionId: string | null }) {
  const cmd = useCommand(sessionId);
  const [msg, setMsg] = useState("");
  return (
    <>
      <div className="sa-hmuted">In plan mode the agent proposes a plan instead of making changes.</div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sa-btn sa-btn-primary" disabled={!sessionId} onClick={() => cmd.run("/plan")}>Enter plan mode</button>
        <button className="sa-btn sa-btn-ghost" disabled={!sessionId} onClick={() => cmd.run("/plan off")}>Leave plan mode</button>
      </div>
      <textarea rows={3} placeholder="Optional: enter plan mode with a first message" value={msg} onChange={(e) => setMsg(e.target.value)} />
      <div>
        <button className="sa-btn sa-btn-ghost" disabled={!msg.trim() || !sessionId} onClick={() => cmd.run(`/plan ${msg.trim()}`).then(() => setMsg(""))}>Plan with message</button>
      </div>
      <Status busy={cmd.busy} error={cmd.error} ok={cmd.text} />
    </>
  );
}

function CompactSection({ sessionId }: { sessionId: string | null }) {
  const cmd = useCommand(sessionId);
  return (
    <>
      <div className="sa-hmuted">Compact older conversation history to free context.</div>
      <div><button className="sa-btn sa-btn-primary" disabled={!sessionId || cmd.busy} onClick={() => cmd.run("/compact")}>Compact now</button></div>
      <Status busy={cmd.busy} error={cmd.error} ok={cmd.text} />
    </>
  );
}

type ExportFormat = "zip" | "markdown";

/** Filename from a Content-Disposition header, falling back to a generated name. */
function exportFilename(disposition: string, fallback: string): string {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  if (!match?.[1]) return fallback;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function ExportSection({ sessionId }: { sessionId: string | null }) {
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  useEffect(() => {
    setBusy(null);
    setError(null);
    setOk(null);
  }, [sessionId]);

  const download = async (format: ExportFormat) => {
    if (!sessionId || busy) return;
    setBusy(format);
    setError(null);
    setOk(null);
    const url = `/api/harness/export?sessionId=${encodeURIComponent(sessionId)}${format === "markdown" ? "&format=markdown" : ""}`;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        const raw = await res.text().catch(() => "");
        let message = `Export failed (HTTP ${res.status})`;
        try {
          const body = JSON.parse(raw) as { error?: string; detail?: string; hint?: string };
          message = [body.error, body.detail, body.hint].filter(Boolean).join("\n");
        } catch {
          if (raw.trim()) message += `: ${raw.trim().slice(0, 300)}`;
        }
        setError(message);
        return;
      }
      const blob = await res.blob();
      const filename = exportFilename(
        res.headers.get("content-disposition") ?? "",
        `dsh-session-${sessionId}.${format === "markdown" ? "md" : "zip"}`,
      );
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
      setOk(`Downloaded ${filename} (${blob.size} bytes).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="sa-hmuted">Download this Session log as a ZIP archive (session, sub-sessions and attachments) or as Markdown.</div>
      {sessionId ? (
        <>
          <div className="sa-hmuted">Session: <code>{sessionId}</code></div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="sa-btn sa-btn-primary" disabled={busy !== null} onClick={() => void download("zip")}>
              {busy === "zip" ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />} Download ZIP
            </button>
            <button className="sa-btn sa-btn-ghost" disabled={busy !== null} onClick={() => void download("markdown")}>
              {busy === "markdown" ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />} Download Markdown
            </button>
          </div>
        </>
      ) : <div className="sa-hmuted">No session for the selected thread.</div>}
      <Status busy={busy !== null} error={error} ok={ok} />
    </>
  );
}

export default function SessionToolsPanel({ section }: { section?: string }) {
  const s = section ?? "preset";
  const { threads, threadId, setThreadId, sessionId, error, loading } = useStudioSession();
  const label = useMemo(() => threads.find((t) => t.id === threadId)?.title ?? "", [threads, threadId]);
  return (
    <div className="sa-hpanel-body">
      <div className="sa-hrow">
        <div className="grow">
          <div className="sa-hmuted">Studio thread</div>
          <select style={{ width: "100%" }} value={threadId} onChange={(e) => setThreadId(e.target.value)} disabled={!threads.length}>
            {!threads.length && <option value="">No threads</option>}
            {threads.map((t) => <option key={t.id} value={t.id}>{t.title || t.id}</option>)}
          </select>
          <div className="sa-hmuted" title={label}>{loading ? "Resolving session…" : sessionId ? `Session ${sessionId}` : ""}</div>
        </div>
      </div>
      {error && <Status error={error} />}
      {s === "preset" && <PresetSection sessionId={sessionId} />}
      {s === "access" && <PermissionSection sessionId={sessionId} access />}
      {s === "permission" && <PermissionSection sessionId={sessionId} access={false} />}
      {s === "model" && <ModelSection sessionId={sessionId} />}
      {s === "goal" && <GoalSection sessionId={sessionId} />}
      {s === "plan" && <PlanSection sessionId={sessionId} />}
      {s === "compact" && <CompactSection sessionId={sessionId} />}
      {s === "subagents" && <SubagentsPanelSection sessionId={sessionId} />}
      {s === "shared-tasks" && <SharedTasksPanelSection sessionId={sessionId} />}
      {s === "export" && <ExportSection sessionId={sessionId} />}
    </div>
  );
}
