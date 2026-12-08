"use client";
/**
 * Terminal tab, mirroring the harness terminal surface's chrome: shell choice,
 * new terminal, per-terminal title with Agent/Sandbox badges, state line,
 * environment facts, rename and close. Interactive I/O is a Remote stream the
 * HTTP RPC bridge cannot carry, so it stays in the harness UI and this tab
 * manages the terminals. Create/rename/close are mutating; reads are not.
 */
import { Check, ExternalLink, Loader2, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { harness } from "@/components/harness/useHarness";
import { preferredShell, rememberShell } from "./guide/seam/shell-preference";
import type { StartTabProps } from "./StartTab";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, SessionBusyLine, useSessionRunning, type RpcError } from "./tabKit";

type TerminalShell = { path: string; args: readonly string[]; name: string };
type TerminalEnvironment = { cwd: string; maxInputBytes: number; maxBufferedBytes: number; maxCols: number; maxRows: number; scrollback: number };
type WebTerminalInfo = {
  id: string; title: string; shell: TerminalShell; cwd: string; cols: number; rows: number;
  state: "running" | "exited" | "failed"; exitCode: number | null; error?: string;
  origin: "user" | "agent"; control: "user" | "agent"; sandboxMode?: string;
};

const newId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `term-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export default function TerminalTab(props: StartTabProps) {
  const { sessionId, loading: sessionLoading, error: sessionError } = useStudioSessionId();
  const { running, checking, recheck } = useSessionRunning(sessionId);
  const [terminals, setTerminals] = useState<WebTerminalInfo[]>([]);
  const [env, setEnv] = useState<TerminalEnvironment | null>(null);
  const [shells, setShells] = useState<TerminalShell[]>([]);
  const [shellPath, setShellPath] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [actionError, setActionError] = useState<RpcError | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [harnessHref, setHarnessHref] = useState<string | null>(null);
  useEffect(() => { setHarnessHref(`http://${window.location.hostname}:3457/`); }, []);

  useEffect(() => {
    if (!sessionId) return;
    let live = true;
    setLoading(true);
    setError(null);
    void (async () => {
      const [list, environment, shellList] = await Promise.all([
        harness<WebTerminalInfo[]>("terminal/list", { sessionId }),
        harness<TerminalEnvironment>("terminal/environment", { agentId: sessionId }),
        harness<TerminalShell[]>("terminal/shells", { agentId: sessionId }),
      ]);
      if (!live) return;
      if (list.ok) setTerminals(list.value ?? []); else setError(list.error);
      if (environment.ok) setEnv(environment.value); else setError((prev) => prev ?? environment.error);
      if (shellList.ok) { setShells(shellList.value ?? []); setShellPath((prev) => prev || props.terminalShell || preferredShell() || shellList.value[0]?.path || ""); }
      else setError((prev) => prev ?? shellList.error);
      setLoading(false);
    })();
    return () => { live = false; };
  }, [sessionId, tick, props.terminalShell]);

  const refresh = () => setTick((t) => t + 1);

  const act = async (key: string, fn: () => Promise<{ ok: boolean; error?: { code: string; message: string } }>): Promise<boolean> => {
    if (running || busy) return false;
    setBusy(key);
    setActionError(null);
    const r = await fn();
    setBusy(null);
    refresh();
    if (!r.ok) { setActionError(r.error ?? { code: "failed", message: "Request failed" }); return false; }
    return true;
  };

  const create = async () => {
    if (!sessionId) return;
    const title = newTitle.trim();
    const ok = await act("create", async () => {
      const r = await harness<WebTerminalInfo>("terminal/create", {
        agentId: sessionId,
        request: { id: newId(), cols: Math.min(120, env?.maxCols ?? 120), rows: Math.min(30, env?.maxRows ?? 30), ...(shellPath ? { shellPath } : {}) },
      });
      if (!r.ok || !title) return r;
      return harness("terminal/rename", { agentId: sessionId, id: r.value.id, title });
    });
    if (ok) setNewTitle("");
  };

  const rename = async (t: WebTerminalInfo) => {
    if (!sessionId || !editTitle.trim()) return;
    const done = await act(`rename:${t.id}`, () => harness("terminal/rename", { agentId: sessionId, id: t.id, title: editTitle.trim() }));
    if (done) setEditing(null);
  };

  const close = async (t: WebTerminalInfo) => {
    if (!sessionId || !confirm(`Close terminal "${t.title}"? Its process will be terminated.`)) return;
    await act(`close:${t.id}`, () => harness("terminal/close", { agentId: sessionId, id: t.id }));
  };

  const stateLine = (t: WebTerminalInfo) => t.state === "running" ? "running"
    : t.state === "exited" ? `Process exited (${t.exitCode ?? "?"})`
      : `Terminal error: ${t.error ?? "failed"}`;

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <a
          className="sa-btn sa-btn-primary"
          href={harnessHref ?? undefined}
          target="_blank"
          rel="noreferrer"
          title="Interactive input and output stream only in the harness UI"
          style={{ textDecoration: "none" }}
        >
          <ExternalLink size={14} /> Open in harness UI
        </a>
        <button className="sa-btn sa-btn-ghost" title="Refresh" disabled={!sessionId || loading} onClick={refresh}>
          {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
        </button>
      </div>
      <div className="sa-hmuted" style={{ fontSize: 11 }}>Run commands in the Session workspace. This tab manages the session&apos;s terminals; typing happens in the harness UI.</div>

      <SessionBusyLine running={running} checking={checking} onRecheck={recheck} />
      {sessionLoading && <div className="sa-hmuted">Resolving session…</div>}
      {sessionError && <div style={{ color: "#f87171", fontSize: 12 }}>{sessionError}</div>}
      {!sessionLoading && !sessionError && !sessionId && <div className="sa-hmuted">Select a session first.</div>}

      {env && (
        <div className="sa-hmuted" style={{ fontSize: 11 }}>
          cwd <code>{env.cwd}</code> · screen {env.maxCols}×{env.maxRows} · scrollback {env.scrollback}
        </div>
      )}

      {sessionId && (
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <select value={shellPath} onChange={(e) => { setShellPath(e.target.value); rememberShell(e.target.value); }} title="Choose shell" aria-label="Choose shell" disabled={running}>
            {shells.length === 0 && <option value="">Default shell</option>}
            {shells.map((s) => <option key={s.path} value={s.path} title={s.path}>{s.name}</option>)}
          </select>
          <input
            placeholder="Terminal name (optional)"
            aria-label="Terminal name"
            value={newTitle}
            maxLength={120}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void create(); }}
            style={{ flex: 1, minWidth: 120 }}
            disabled={running}
          />
          <button className="sa-btn sa-btn-primary" title="New terminal" disabled={running || busy !== null || loading} onClick={() => void create()}>
            {busy === "create" ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} New terminal
          </button>
        </div>
      )}

      {error && <RpcFailure error={error} running={running} onRecheck={recheck} />}
      {actionError && <RpcFailure error={actionError} running={running} onRecheck={recheck} />}
      {loading && <div className="sa-hmuted">Reading terminal environment…</div>}
      {!loading && sessionId && terminals.length === 0 && !error && <div className="sa-hmuted">No terminals for this session yet.</div>}

      {terminals.map((t) => (
        <div key={t.id} className="sa-hrow" style={{ flexWrap: "wrap", opacity: busy?.includes(t.id) ? 0.6 : 1, alignItems: "flex-start" }}>
          <div className="grow" style={{ minWidth: 0 }}>
            {editing === t.id ? (
              <div style={{ display: "flex", gap: 6 }}>
                <input
                  autoFocus
                  value={editTitle}
                  maxLength={120}
                  aria-label="Terminal name"
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") void rename(t); if (e.key === "Escape") setEditing(null); }}
                  style={{ flex: 1 }}
                />
                <button className="sa-btn sa-btn-ghost" title="Save" disabled={running} onClick={() => void rename(t)}><Check size={13} /></button>
                <button className="sa-btn sa-btn-ghost" title="Cancel" onClick={() => setEditing(null)}><X size={13} /></button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                <b style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} onDoubleClick={() => { if (!running) { setEditing(t.id); setEditTitle(t.title); } }}>{t.title}</b>
                {t.origin === "agent" && t.control === "agent" && <span title="Opened by the agent. Typing here takes over; the agent can then only read it." style={{ fontSize: 10, border: "1px solid currentColor", borderRadius: 4, padding: "0 3px", opacity: 0.8 }}>Agent</span>}
                {t.sandboxMode && <span title={`Runs in the ${t.sandboxMode} sandbox`} style={{ fontSize: 10, border: "1px solid currentColor", borderRadius: 4, padding: "0 3px", opacity: 0.8 }}>Sandbox</span>}
              </div>
            )}
            <div className="sa-hmuted" style={{ fontSize: 11 }}>{stateLine(t)}</div>
            <div className="sa-hmuted" style={{ fontSize: 11 }}>{t.shell.name} · {t.cols}×{t.rows} · {t.cwd}</div>
            <div className="sa-hmuted" style={{ fontSize: 11 }}>id {t.id} · {t.origin} origin, {t.control} control{t.sandboxMode ? ` · ${t.sandboxMode}` : ""}</div>
          </div>
          {editing !== t.id && (
            <button className="sa-btn sa-btn-ghost" title="Rename" disabled={running || busy !== null} onClick={() => { setEditing(t.id); setEditTitle(t.title); }}>
              <Pencil size={13} />
            </button>
          )}
          <button className="sa-btn sa-btn-ghost" title="Close terminal" disabled={running || busy !== null} onClick={() => void close(t)}>
            <Trash2 size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
