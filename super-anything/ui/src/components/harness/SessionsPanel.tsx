"use client";
import {
  Archive, ArchiveRestore, ArrowDown, ArrowUp, Check, ChevronDown, ChevronRight, Copy, Folder, FolderPlus,
  MessageSquarePlus, Pencil, Pin, PinOff, RefreshCw, Search, Star, Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { harness } from "./useHarness";

/* ───────── types ───────── */
type Ws = { workspaceId: string; path: string; title: string; sessionIds: string[]; createdAt: string; updatedAt: string };
type Sess = { sessionId: string; updatedAt: number; running: boolean; blank: boolean; cwd?: string; projections?: any };
type GroupBy = "workspace" | "list";
type OrderBy = "manual" | "updated";
type Filter = "hide" | "all" | "archived";
type ViewOpts = { groupBy: GroupBy; orderBy: OrderBy; filter: Filter };

const DEF_VIEW: ViewOpts = { groupBy: "workspace", orderBy: "updated", filter: "hide" };
const LS_VIEW = "sa-harness-sessions-view";
const LS_WS = "sa-harness-workspaces";
const LS_DEFAULT = "sa-harness-default-workspace";
const EVT = "sa-harness-sessions-changed";

/* ───────── small helpers ───────── */
function loadLS<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? { ...(d as object), ...JSON.parse(v) } as T : d; } catch { return d; }
}
function loadWsLS(): Ws[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(LS_WS) || "[]");
    if (!Array.isArray(v)) return [];
    return v.filter((w): w is Ws => !!w && typeof w === "object" && typeof (w as Ws).workspaceId === "string");
  } catch { return []; }
}
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
const short = (id: string) => id.replace(/^(session|studio)-/, "").slice(0, 8);
const base = (p: string) => p.replace(/\/+$/, "").split("/").pop() || p;
const ago = (t: number) => {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};

/* ───────── shared data hook ───────── */
function useSessionsData() {
  const [sessions, setSessions] = useState<Sess[]>([]);
  const [workspaces, setWorkspaces] = useState<Ws[]>([]);
  const [defaultWs, setDefaultWs] = useState<Ws | null>(null);
  const [archived, setArchived] = useState<string[]>([]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetched = useRef(new Set<string>());
  const reloadSeq = useRef(0);

  const reload = useCallback(async () => {
    const run = ++reloadSeq.current;
    setLoading(true);
    try {
      const [list, def, arch, pin] = await Promise.all([
        harness<{ items: Sess[] }>("session/list", { _request: {} }),
        harness<{ workspace: Ws }>("workspace/initializeDefault", {}),
        harness<{ archivedSessionIds: string[] }>("workspace/unarchiveSession", { request: { sessionId: "-" } }),
        harness<{ pinnedSessionIds: string[] }>("workspace/unpinSession", { request: { sessionId: "-" } }),
      ]);
      // A newer reload (or an unmounted panel) wins: never let an older
      // response overwrite fresher sessions/workspaces state.
      if (run !== reloadSeq.current) return;
      setError(list.ok ? null : list.error.message);
      if (list.ok) setSessions(list.value?.items ?? []);
      if (arch.ok) setArchived(arch.value?.archivedSessionIds ?? []);
      if (pin.ok) setPinned(pin.value?.pinnedSessionIds ?? []);
      // `initializeDefault` resolves without a Workspace when the default was
      // deleted or automatic creation is ineligible: that means "no default",
      // never a crash, and it also clears a stale default from a prior reload.
      const defWs = def.ok ? def.value?.workspace ?? null : null;
      const known = new Map<string, Ws>();
      if (defWs) known.set(defWs.workspaceId, defWs);
      // Registered workspaces: validate each cached entry with a same-id
      // insertBefore no-op. A rename with the cached title would silently
      // overwrite a newer title set in another client with stale text.
      const checked = await Promise.all(loadWsLS().map(async (w) => {
        if (known.has(w.workspaceId)) return w;
        const r = await harness("workspace/insertBefore", { request: { workspaceId: w.workspaceId, beforeWorkspaceId: w.workspaceId } });
        return r.ok ? w : null;
      }));
      if (run !== reloadSeq.current) return;
      const kept = checked.filter((w): w is Ws => w !== null);
      for (const w of kept) if (!known.has(w.workspaceId)) known.set(w.workspaceId, w);
      // The harness exposes its full workspace registry only as a stream
      // (workspace/follow), which this app cannot open, and with history
      // present initializeDefault never yields a default — so with an empty
      // local cache the registry would stay invisible here. Resolve the
      // registry record for each live session's directory through the
      // idempotent create-by-path instead: a registered path returns its
      // existing record, and the result is cached below for later loads.
      const resolved: Ws[] = [];
      if (list.ok) {
        const knownPaths = new Set([...known.values()].map((w) => w.path));
        const cwds = [...new Set((list.value?.items ?? []).map((s) => s.cwd).filter((c): c is string => !!c))];
        await Promise.all(cwds.filter((p) => !knownPaths.has(p)).map(async (p) => {
          const r = await harness<{ workspace: Ws }>("workspace/create", { request: { path: p } });
          const w = r.ok ? r.value?.workspace : undefined;
          if (w && !known.has(w.workspaceId)) { known.set(w.workspaceId, w); resolved.push(w); }
        }));
        if (run !== reloadSeq.current) return;
      }
      const cache = [...kept, ...resolved.filter((w) => !kept.some((k) => k.workspaceId === w.workspaceId))];
      try { localStorage.setItem(LS_WS, JSON.stringify(cache)); } catch { /* storage unavailable */ }
      setDefaultWs(defWs);
      setWorkspaces([...known.values()]);
    } catch (e) {
      if (run === reloadSeq.current) setError(errText(e));
    } finally {
      if (run === reloadSeq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    const h = () => void reload();
    window.addEventListener(EVT, h);
    return () => window.removeEventListener(EVT, h);
  }, [reload]);

  // titles come from session projections (lazy, only for rows lacking them)
  useEffect(() => {
    const t: Record<string, string> = {};
    const need: string[] = [];
    for (const s of sessions) {
      const v = s.projections?.values?.title;
      if (v) t[s.sessionId] = v;
      else if (!fetched.current.has(s.sessionId)) need.push(s.sessionId);
    }
    if (Object.keys(t).length) setTitles((p) => ({ ...p, ...t }));
    let dead = false;
    void (async () => {
      const queue = need.slice(0, 60);
      const worker = async () => {
        for (let id = queue.shift(); id && !dead; id = queue.shift()) {
          fetched.current.add(id);
          const r = await harness<any>("session/projections", { request: { sessionId: id } });
          if (!r.ok) { fetched.current.delete(id); continue; }
          const title = r.value?.values?.title ?? r.value?.values?.turnOutline?.[0]?.prompt;
          if (title && !dead) setTitles((p) => ({ ...p, [id]: String(title) }));
        }
      };
      await Promise.all([worker(), worker(), worker()]);
    })().catch(() => { /* harness() reports failures as results; nothing to surface here */ });
    return () => { dead = true; };
  }, [sessions]);

  return { sessions, workspaces, defaultWs, archived, pinned, titles, loading, error, reload, setArchived, setPinned, setTitles };
}

function notifyChanged() { window.dispatchEvent(new Event(EVT)); }

/* ───────── session tree ───────── */
type Group = { key: string; label: string; path?: string; ws?: Ws; isDefault?: boolean; items: Sess[] };

function SessionTree({ d, view, query, hits }: { d: ReturnType<typeof useSessionsData>; view: ViewOpts; query?: string; hits?: Record<string, string> | null }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [rname, setRname] = useState("");
  const [preview, setPreview] = useState<{ id: string; text: string } | null>(null);
  const { sessions, workspaces, defaultWs, archived, pinned, titles } = d;
  const isArch = (id: string) => archived.includes(id);
  const title = (s: Sess) => titles[s.sessionId] || (s.blank ? "New session" : `Session ${short(s.sessionId)}`);

  // One busy flag for many concurrent row actions: only the last settled
  // action clears it, so a fast request cannot re-enable a slow one's button.
  const busyCount = useRef(0);
  const begin = (key: string) => { busyCount.current += 1; setBusy(key); };
  const end = () => { busyCount.current = Math.max(0, busyCount.current - 1); if (!busyCount.current) setBusy(null); };

  const run = async (key: string, fn: () => Promise<any>, after?: () => void) => {
    begin(key); setMsg(null);
    try {
      const r = await fn();
      if (!r?.ok) setMsg(r?.error?.message ?? "Failed");
      else { after?.(); notifyChanged(); }
    } catch (e) {
      setMsg(errText(e));
    } finally {
      end();
    }
  };

  const visible = useMemo(() => {
    const q = (query ?? "").trim().toLowerCase();
    return sessions.filter((s) => {
      const a = isArch(s.sessionId);
      if (view.filter === "hide" && a) return false;
      if (view.filter === "archived" && !a) return false;
      if (q) {
        if (hits && hits[s.sessionId] !== undefined) return true;
        return (titles[s.sessionId] ?? "").toLowerCase().includes(q) || s.sessionId.toLowerCase().includes(q) || (s.cwd ?? "").toLowerCase().includes(q);
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions, archived, titles, view.filter, query, hits]);

  const sortFn = useCallback((items: Sess[], ws?: Ws) => {
    const arr = [...items];
    if (view.orderBy === "manual" && ws) {
      const idx = (id: string) => { const i = (ws.sessionIds ?? []).indexOf(id); return i < 0 ? 1e9 : i; };
      arr.sort((a, b) => idx(a.sessionId) - idx(b.sessionId) || b.updatedAt - a.updatedAt);
    } else arr.sort((a, b) => b.updatedAt - a.updatedAt);
    // pinned first
    arr.sort((a, b) => Number(pinned.includes(b.sessionId)) - Number(pinned.includes(a.sessionId)));
    return arr;
  }, [view.orderBy, pinned]);

  const groups: Group[] = useMemo(() => {
    const byPath = new Map<string, Group>();
    const ordered: Group[] = [];
    const mk = (ws: Ws, isDefault: boolean) => {
      const g: Group = { key: ws.workspaceId, label: isDefault ? "Default workspace" : ws.title, path: ws.path, ws, isDefault, items: [] };
      if (ws.path) byPath.set(ws.path, g);
      ordered.push(g); return g;
    };
    if (defaultWs) mk(defaultWs, true);
    for (const w of workspaces) if (!w.path || !byPath.has(w.path)) mk(w, false);
    const ungrouped = new Map<string, Group>();
    for (const s of visible) {
      const g = (s.cwd && byPath.get(s.cwd)) || ordered.find((x) => (x.ws?.sessionIds ?? []).includes(s.sessionId));
      if (g) g.items.push(s);
      else {
        const k = s.cwd || "(none)";
        if (!ungrouped.has(k)) ungrouped.set(k, { key: "u:" + k, label: s.cwd ? `Ungrouped · ${base(s.cwd)}` : "Ungrouped", path: s.cwd, items: [] });
        ungrouped.get(k)!.items.push(s);
      }
    }
    const out = [...ordered, ...ungrouped.values()];
    out.forEach((g) => { g.items = sortFn(g.items, g.ws); });
    return out;
  }, [visible, workspaces, defaultWs, sortFn]);

  const move = (g: Group, s: Sess, dir: -1 | 1) => {
    const ids = g.items.map((x) => x.sessionId);
    const i = ids.indexOf(s.sessionId); const j = i + dir;
    if (!g.ws || j < 0 || j >= ids.length) return;
    // insert before: moving up -> before ids[j]; moving down -> before ids[j+1]
    const before = dir === -1 ? ids[j] : ids[j + 1];
    void run("mv" + s.sessionId, () => harness("workspace/insertSessionBefore", { request: { workspaceId: g.ws!.workspaceId, sessionId: s.sessionId, ...(before ? { beforeSessionId: before } : {}) } }));
  };

  const doOpen = async (s: Sess) => {
    window.dispatchEvent(new CustomEvent("harness:open-session", { detail: { sessionId: s.sessionId, cwd: s.cwd } }));
    begin("open" + s.sessionId);
    try {
      const r = await harness<any>("session/page", { request: { address: { kind: "session", sessionId: s.sessionId }, maxMessages: 6 } });
      if (!r.ok) { setMsg(r.error?.message ?? "Failed"); return; }
      const lines: string[] = [];
      for (const rec of r.value?.records ?? []) {
        const ev = rec.event; if (!ev) continue;
        const parts = ev.data?.content;
        if (!Array.isArray(parts)) continue;
        const text = parts.filter((p: any) => p.type === "text").map((p: any) => String(p.text).replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim()).join(" ").trim();
        if (text) lines.push(`${String(ev.type).split("/")[0] === "user" ? "You" : "Agent"}: ${text.slice(0, 400)}`);
      }
      setPreview({ id: s.sessionId, text: lines.join("\n\n") || "(no readable messages in the latest page)" });
    } catch (e) {
      setMsg(errText(e));
    } finally {
      end();
    }
  };

  const renderRow = (g: Group | null, s: Sess) => {
    const a = isArch(s.sessionId); const p = pinned.includes(s.sessionId);
    return (
      <div key={s.sessionId}>
        <div className="sa-hrow" style={{ opacity: a ? 0.7 : 1 }}>
          {p && <Pin size={12} />}
          <div className="grow">
            {renaming === s.sessionId ? (
              <form style={{ display: "flex", gap: 6 }} onSubmit={(e) => { e.preventDefault(); void run("rn" + s.sessionId, () => harness("session/rename", { request: { sessionId: s.sessionId, title: rname } }), () => { d.setTitles((t) => ({ ...t, [s.sessionId]: rname })); setRenaming(null); }); }}>
                <input autoFocus value={rname} onChange={(e) => setRname(e.target.value)} style={{ flex: 1 }} />
                <button className="sa-btn sa-btn-primary" type="submit" disabled={!rname.trim()}><Check size={13} /></button>
                <button className="sa-btn sa-btn-ghost" type="button" onClick={() => setRenaming(null)}>Cancel</button>
              </form>
            ) : (
              <>
                <div style={{ fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {title(s)} {s.running && <span className="sa-hmuted">· running</span>} {a && <span className="sa-hmuted">· archived</span>}
                </div>
                <div className="sa-hmuted">{ago(s.updatedAt)}{view.groupBy === "list" && s.cwd ? ` · ${base(s.cwd)}` : ""}{hits?.[s.sessionId] ? ` · “${hits[s.sessionId]}”` : ""}</div>
              </>
            )}
          </div>
          {renaming !== s.sessionId && (
            <div style={{ display: "flex", gap: 2 }}>
              <button className="sa-btn sa-btn-ghost" title="Open" onClick={() => void doOpen(s)} disabled={busy === "open" + s.sessionId}>Open</button>
              {view.orderBy === "manual" && g?.ws && !a && (<>
                <button className="sa-btn sa-btn-ghost" title="Move up" onClick={() => move(g, s, -1)}><ArrowUp size={13} /></button>
                <button className="sa-btn sa-btn-ghost" title="Move down" onClick={() => move(g, s, 1)}><ArrowDown size={13} /></button>
              </>)}
              <button className="sa-btn sa-btn-ghost" title="Rename" onClick={() => { setRenaming(s.sessionId); setRname(titles[s.sessionId] ?? ""); }}><Pencil size={13} /></button>
              <button className="sa-btn sa-btn-ghost" title="Fork" onClick={() => void run("fk" + s.sessionId, () => harness("session/fork", { request: { sessionId: s.sessionId } }))}><Copy size={13} /></button>
              {!a && <button className="sa-btn sa-btn-ghost" title={p ? "Unpin" : "Pin"} onClick={() => void run("pn" + s.sessionId, () => harness<any>(p ? "workspace/unpinSession" : "workspace/pinSession", { request: { sessionId: s.sessionId } }))}>{p ? <PinOff size={13} /> : <Pin size={13} />}</button>}
              {a ? (
                <button className="sa-btn sa-btn-ghost" title="Unarchive" onClick={() => void run("ua" + s.sessionId, () => harness("workspace/unarchiveSession", { request: { sessionId: s.sessionId } }))}><ArchiveRestore size={13} /></button>
              ) : (
                <button className="sa-btn sa-btn-ghost" title="Archive" onClick={() => void run("ar" + s.sessionId, async () => {
                  let r = await harness("workspace/archiveSession", { request: { sessionId: s.sessionId } });
                  if (!r.ok && r.error.code === "workspace/session-active" && confirm("This session is active. Stop it and archive?"))
                    r = await harness("workspace/archiveSession", { request: { sessionId: s.sessionId, stopActivity: true } });
                  return r;
                })}><Archive size={13} /></button>
              )}
            </div>
          )}
        </div>
        {preview?.id === s.sessionId && (
          <div className="sa-hrow" style={{ whiteSpace: "pre-wrap", fontSize: 12, marginTop: 4, alignItems: "flex-start" }}>
            <div className="grow">{preview.text}</div>
            <button className="sa-btn sa-btn-ghost" onClick={() => setPreview(null)}>Close</button>
          </div>
        )}
      </div>
    );
  };

  const newSession = (cwd?: string, workspaceId?: string) =>
    run("new" + (cwd ?? ""), async () => {
      const r = await harness<{ sessionId: string }>("session/create", { request: workspaceId ? { workspaceId } : cwd ? { cwd } : {} });
      const id = r.ok ? r.value?.sessionId : undefined;
      if (id) window.dispatchEvent(new CustomEvent("harness:open-session", { detail: { sessionId: id, cwd } }));
      return r;
    });

  if (d.loading && !sessions.length) return <div className="sa-hmuted">Loading sessions…</div>;
  return (
    <div className="sa-hpanel-body" style={{ gap: 8 }}>
      {msg && <div className="sa-hrow" style={{ borderColor: "#d55" }}>{msg}</div>}
      {!visible.length && <div className="sa-hmuted">No sessions match the current view{view.filter === "hide" ? " (archived are hidden)" : ""}.</div>}
      {view.groupBy === "list" ? (
        sortFn(visible).map((s) => renderRow(groups.find((g) => g.items.includes(s)) ?? null, s))
      ) : (
        groups.filter((g) => g.items.length || g.isDefault || g.ws).map((g) => {
          const isOpen = open[g.key] ?? true;
          return (
            <div key={g.key} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button className="sa-btn sa-btn-ghost" onClick={() => setOpen((o) => ({ ...o, [g.key]: !isOpen }))}>
                  {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />} <Folder size={13} /> <strong>{g.label}</strong>
                  <span className="sa-hmuted"> {g.items.length}</span>
                </button>
                <span className="sa-hmuted grow" style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.path}</span>
                {g.path && <button className="sa-btn sa-btn-ghost" onClick={() => void newSession(g.path, g.ws?.workspaceId)} disabled={busy === "new" + g.path}><MessageSquarePlus size={13} /> New session in {g.isDefault ? "Default workspace" : base(g.path)}</button>}
              </div>
              {isOpen && <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingLeft: 14 }}>
                {g.items.length ? g.items.map((s) => renderRow(g, s)) : <div className="sa-hmuted">No sessions</div>}
              </div>}
            </div>
          );
        })
      )}
    </div>
  );
}

/* ───────── view options ───────── */
function useView(): [ViewOpts, (v: Partial<ViewOpts>) => void] {
  const [v, setV] = useState<ViewOpts>(DEF_VIEW);
  useEffect(() => {
    setV(loadLS(LS_VIEW, DEF_VIEW));
    const h = () => setV(loadLS(LS_VIEW, DEF_VIEW));
    window.addEventListener("sa-harness-view", h);
    return () => window.removeEventListener("sa-harness-view", h);
  }, []);
  const set = (p: Partial<ViewOpts>) => {
    const n = { ...v, ...p }; setV(n);
    try { localStorage.setItem(LS_VIEW, JSON.stringify(n)); } catch { /* ignore */ }
    window.dispatchEvent(new Event("sa-harness-view"));
  };
  return [v, set];
}

function Radio<T extends string>({ label, value, opts, onChange }: { label: string; value: T; opts: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="sa-hrow" style={{ flexWrap: "wrap" }}>
      <strong style={{ minWidth: 100 }}>{label}</strong>
      {opts.map(([k, t]) => (
        <button key={k} className={`sa-btn ${value === k ? "sa-btn-primary" : "sa-btn-ghost"}`} onClick={() => onChange(k)}>{value === k && <Check size={12} />} {t}</button>
      ))}
    </div>
  );
}

/* ───────── search ───────── */
function SearchSection({ d, view }: { d: ReturnType<typeof useSessionsData>; view: ViewOpts }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Record<string, string> | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    const t = q.trim();
    // Old hits belong to the old query; drop them while the new search runs.
    setHits(null);
    if (!t) { setNote(null); return; }
    let dead = false;
    const h = setTimeout(() => {
      void (async () => {
        try {
          const r = await harness<{ items: { sessionId: string; snippet: string }[]; hasMore: boolean }>("session/search", { request: { query: t } });
          if (dead) return;
          if (r.ok) {
            setHits(Object.fromEntries((r.value?.items ?? []).map((i) => [i.sessionId, i.snippet ?? ""])));
            setNote(r.value?.hasMore ? "More results exist; refine your search." : null);
          } else {
            setHits(null);
            setNote("Content search is unavailable on this harness; filtering by title, id and workspace instead.");
          }
        } catch {
          if (!dead) {
            setHits(null);
            setNote("Content search is unavailable on this harness; filtering by title, id and workspace instead.");
          }
        }
      })();
    }, 300);
    return () => { dead = true; clearTimeout(h); };
  }, [q]);
  return (
    <div className="sa-hpanel-body">
      <div className="sa-hrow">
        <Search size={14} />
        <input className="grow" style={{ flex: 1 }} placeholder="Search sessions" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        <button className="sa-btn sa-btn-ghost" onClick={() => notifyChanged()} title="Refresh"><RefreshCw size={13} /></button>
      </div>
      {note && <div className="sa-hmuted">{note}</div>}
      {d.error && <div className="sa-hrow" style={{ borderColor: "#d55" }}>{d.error}</div>}
      <SessionTree d={d} view={view} query={q} hits={hits} />
    </div>
  );
}

/* ───────── add workspace ───────── */
function AddWorkspace({ d }: { d: ReturnType<typeof useSessionsData> }) {
  const [path, setPath] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const suggestions = useMemo(() => {
    const known = new Set([...d.workspaces.map((w) => w.path)]);
    return [...new Set(d.sessions.map((s) => s.cwd).filter((c): c is string => !!c))].filter((c) => !known.has(c));
  }, [d.sessions, d.workspaces]);
  const add = async (p: string) => {
    setBusy(true); setMsg(null);
    try {
      const r = await harness<{ workspace: Ws; created: boolean }>("workspace/create", { request: { path: p.trim() } });
      const w = r.ok ? r.value?.workspace : undefined;
      if (!r.ok || !w) { setMsg({ ok: false, t: r.ok ? "The harness returned no workspace." : r.error?.message ?? "Failed" }); return; }
      try {
        const list = loadWsLS().filter((x) => x.workspaceId !== w.workspaceId);
        list.push(w);
        localStorage.setItem(LS_WS, JSON.stringify(list));
      } catch { /* storage unavailable: the next reload still lists it */ }
      setMsg({ ok: true, t: r.value.created ? `Added workspace “${w.title}”.` : `“${w.title}” already exists.` });
      setPath(""); notifyChanged();
    } catch (e) {
      setMsg({ ok: false, t: errText(e) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="sa-hpanel-body">
      <form className="sa-hrow" onSubmit={(e) => { e.preventDefault(); if (path.trim()) void add(path); }}>
        <FolderPlus size={14} />
        <input className="grow" style={{ flex: 1 }} list="sa-ws-suggest" placeholder="/absolute/path/to/directory" value={path} onChange={(e) => setPath(e.target.value)} />
        <datalist id="sa-ws-suggest">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
        <button className="sa-btn sa-btn-primary" type="submit" disabled={busy || !path.trim()}>{busy ? "Adding…" : "Add workspace"}</button>
      </form>
      {msg && <div className="sa-hrow" style={{ borderColor: msg.ok ? "#3a7" : "#d55" }}>{msg.t}</div>}
      <div className="sa-hmuted">The native directory picker and the remote/SSH environment selector are not offered by this harness deployment (it serves no browse or environment capability), so a directory is added by its absolute path. It must exist on the harness host.</div>
      {suggestions.length > 0 && (<>
        <strong>Directories used by existing sessions</strong>
        {suggestions.map((s) => (
          <div key={s} className="sa-hrow"><Folder size={13} /><div className="grow">{s}</div><button className="sa-btn sa-btn-ghost" disabled={busy} onClick={() => void add(s)}>Add</button></div>
        ))}
      </>)}
    </div>
  );
}

/* ───────── choose workspace ───────── */
function Workspaces({ d }: { d: ReturnType<typeof useSessionsData> }) {
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const [name, setName] = useState("");
  useEffect(() => { try { setSel(localStorage.getItem(LS_DEFAULT)); } catch { /* storage unavailable */ } }, []);
  const list = useMemo(() => {
    const arr = [...d.workspaces];
    return arr;
  }, [d.workspaces]);
  const act = async (fn: () => Promise<any>, after?: () => void) => {
    setMsg(null);
    try {
      const r = await fn();
      if (!r?.ok) setMsg(r?.error?.message ?? "Failed"); else { after?.(); notifyChanged(); }
    } catch (e) {
      setMsg(errText(e));
    }
  };
  const choose = (w: Ws) => {
    try { localStorage.setItem(LS_DEFAULT, w.workspaceId); } catch { /* storage unavailable */ }
    setSel(w.workspaceId);
    window.dispatchEvent(new CustomEvent("harness:workspace-selected", { detail: w }));
  };
  const current = sel ?? d.defaultWs?.workspaceId;
  return (
    <div className="sa-hpanel-body">
      {d.error && <div className="sa-hrow" style={{ borderColor: "#d55" }}>{d.error}</div>}
      {msg && <div className="sa-hrow" style={{ borderColor: "#d55" }}>{msg}</div>}
      {d.loading && !list.length && <div className="sa-hmuted">Loading workspaces…</div>}
      {list.map((w, i) => {
        const isDef = w.workspaceId === d.defaultWs?.workspaceId;
        const n = d.sessions.filter((s) => s.cwd === w.path || (w.sessionIds ?? []).includes(s.sessionId)).length;
        return (
          <div key={w.workspaceId} className="sa-hrow" style={current === w.workspaceId ? { borderColor: "#3a7" } : undefined}>
            <Folder size={14} />
            <div className="grow">
              {edit === w.workspaceId ? (
                <form style={{ display: "flex", gap: 6 }} onSubmit={(e) => { e.preventDefault(); void act(async () => {
                  const r = await harness<{ workspace: Ws }>("workspace/rename", { request: { workspaceId: w.workspaceId, title: name } });
                  const renamed = r.ok ? r.value?.workspace : undefined;
                  if (renamed) {
                    try { localStorage.setItem(LS_WS, JSON.stringify(loadWsLS().map((x) => x.workspaceId === w.workspaceId ? renamed : x))); } catch { /* storage unavailable */ }
                  }
                  return r;
                }, () => setEdit(null)); }}>
                  <input autoFocus value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1 }} />
                  <button className="sa-btn sa-btn-primary" type="submit" disabled={!name.trim()}><Check size={13} /></button>
                  <button className="sa-btn sa-btn-ghost" type="button" onClick={() => setEdit(null)}>Cancel</button>
                </form>
              ) : (<>
                <div style={{ fontSize: 13 }}>{isDef ? "Default workspace" : w.title} {current === w.workspaceId && <span className="sa-hmuted">· selected</span>}</div>
                <div className="sa-hmuted" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{w.path} · {n} session{n === 1 ? "" : "s"}</div>
              </>)}
            </div>
            {edit !== w.workspaceId && (<div style={{ display: "flex", gap: 2 }}>
              <button className="sa-btn sa-btn-ghost" title="Use as default" onClick={() => choose(w)}><Star size={13} /> {current === w.workspaceId ? "Selected" : "Select"}</button>
              <button className="sa-btn sa-btn-ghost" title="New session" onClick={() => void act(() => harness("session/create", { request: { workspaceId: w.workspaceId } }))}><MessageSquarePlus size={13} /></button>
              <button className="sa-btn sa-btn-ghost" title="Move up" disabled={i === 0} onClick={() => void act(() => harness("workspace/insertBefore", { request: { workspaceId: w.workspaceId, beforeWorkspaceId: list[i - 1].workspaceId } }))}><ArrowUp size={13} /></button>
              <button className="sa-btn sa-btn-ghost" title="Rename" onClick={() => { setEdit(w.workspaceId); setName(w.title); }}><Pencil size={13} /></button>
              <button className="sa-btn sa-btn-ghost" title="Archive all sessions" onClick={() => void act(async () => {
                if (!confirm(`Archive all sessions in “${w.title}”?`)) return { ok: true };
                return harness("workspace/archiveAllSessions", { request: { workspaceId: w.workspaceId } });
              })}><Archive size={13} /></button>
              <button className="sa-btn sa-btn-ghost" title="Remove workspace" onClick={() => void act(async () => {
                if (!confirm(`Remove workspace “${w.title}” from the harness? Files on disk are not touched.`)) return { ok: true };
                const r = await harness("workspace/delete", { request: { workspaceId: w.workspaceId } });
                if (r.ok) {
                  try { localStorage.setItem(LS_WS, JSON.stringify(loadWsLS().filter((x) => x.workspaceId !== w.workspaceId))); } catch { /* storage unavailable */ }
                  if (sel === w.workspaceId) {
                    try { localStorage.removeItem(LS_DEFAULT); } catch { /* storage unavailable */ }
                    setSel(null);
                  }
                }
                return r;
              })}><Trash2 size={13} /></button>
            </div>)}
          </div>
        );
      })}
      <div className="sa-hmuted">The harness only exposes its full workspace list as a live stream, which this app cannot open; this list shows the default workspace, workspaces added from Studio, and workspaces resolved from live session directories. A workspace whose sessions are all archived cannot be listed here.</div>
    </div>
  );
}

/* ───────── entry ───────── */
export default function SessionsPanel({ section }: { section?: string }) {
  const d = useSessionsData();
  const [view, setView] = useView();
  const sec = section ?? "search";
  if (sec === "add-workspace") return <AddWorkspace d={d} />;
  if (sec === "workspaces") return <Workspaces d={d} />;
  if (sec === "view") {
    return (
      <div className="sa-hpanel-body">
        <Radio label="Group by" value={view.groupBy} onChange={(groupBy) => setView({ groupBy })} opts={[["workspace", "Workspace Tree"], ["list", "In one list"]]} />
        <Radio label="Order by" value={view.orderBy} onChange={(orderBy) => setView({ orderBy })} opts={[["manual", "Manual"], ["updated", "Last updated"]]} />
        <Radio label="Filter" value={view.filter} onChange={(filter) => setView({ filter })} opts={[["hide", "Hide archived"], ["all", "All conversations"], ["archived", "Archived only"]]} />
        {d.error && <div className="sa-hrow" style={{ borderColor: "#d55" }}>{d.error}</div>}
        <SessionTree d={d} view={view} />
      </div>
    );
  }
  return <SearchSection d={d} view={view} />;
}
