"use client";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, ChevronRight, Info, Plug, RefreshCw, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { harness, useHarness } from "./useHarness";

/* ───────────────────────── types ───────────────────────── */

type SNode = { type: string; meta?: Record<string, any>; dict?: Record<string, number>; list?: number[]; inner?: number; value?: any; sKey?: number };
type NsView = {
  ns: string;
  autoGenerate: boolean;
  schema: { uid: number; refs: Record<string, SNode> };
  value: any;
  base?: any;
  user?: any;
  revision: number;
  secrets?: { path: string[]; set: boolean }[];
};
type Describe = { writable: boolean; hasDocument: boolean; namespaces: NsView[] };
type I18n = Record<string, string>;
type Row = { rowId: string; moduleName: string; entryId?: string; meta?: { title?: I18n | string; description?: I18n | string } };
type Bundle = {
  name: string;
  official: boolean;
  availability: string;
  version?: string;
  description?: string;
  meta?: { title?: I18n | string; description?: I18n | string; icon?: string };
  enabled: boolean;
  installed: boolean;
  optional: boolean;
  removable: boolean;
  readOnlyReason?: string;
  rows: Row[];
};
type PluginInfo = { entryId: string; moduleName: string; enabled: boolean; fiberPhase: string | null; readOnlyReason?: string };

const tx = (v: I18n | string | undefined, fb = ""): string => (typeof v === "string" ? v : v?.en ?? (v ? Object.values(v)[0] : fb) ?? fb);
const humanize = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());
const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const getAt = (o: any, p: string[]) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);
function setAt(o: any, p: string[], v: any): any {
  if (p.length === 0) return v;
  const base = Array.isArray(o) ? [...o] : { ...(o ?? {}) };
  (base as any)[p[0]] = setAt((base as any)[p[0]], p.slice(1), v);
  return base;
}

function Msg({ error, ok }: { error?: string | null; ok?: string | null }) {
  if (error) return <div role="alert" style={{ color: "#e5484d", fontSize: 12 }}>{error}</div>;
  if (ok) return <div style={{ color: "#30a46c", fontSize: 12 }}>{ok}</div>;
  return null;
}

function Toggle({ on, disabled, onChange, label }: { on: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      style={{
        width: 36, height: 20, borderRadius: 10, border: "none", padding: 2, flex: "none",
        background: on ? "var(--sa-signal, #3fb950)" : "rgba(128,128,128,.4)", opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer", display: "flex", justifyContent: on ? "flex-end" : "flex-start",
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: 8, background: "#fff", display: "block" }} />
    </button>
  );
}

/* ───────────────────────── schema-driven settings form ───────────────────────── */

type Opts = { providers?: { search: { id: string; description: I18n }[]; fetch: { id: string; description: I18n }[] } | null };

function defaultFor(refs: Record<string, SNode>, id: number): any {
  const n = refs[String(id)];
  if (!n) return undefined;
  if (n.meta && "default" in n.meta && n.type !== "object") return clone(n.meta.default);
  switch (n.type) {
    case "boolean": return false;
    case "number": return n.meta?.min ?? 0;
    case "string": return "";
    case "array": return [];
    case "const": return n.value;
    case "union": {
      // Prefer a concrete member so "Add" never appends a value the union rejects.
      const first = (n.list ?? []).map((m) => refs[String(m)]).find((m) => m?.type === "const");
      return first?.value ?? "";
    }
    case "object": {
      const o: any = {};
      for (const [k, c] of Object.entries(n.dict ?? {})) {
        const cn = refs[String(c)];
        if (cn?.meta?.required || (cn?.meta && "default" in cn.meta)) o[k] = defaultFor(refs, c);
      }
      return o;
    }
    default: return undefined;
  }
}

function Field(props: {
  refs: Record<string, SNode>;
  id: number;
  path: string[];
  draft: any;
  base: any;
  userVal: any;
  secrets: NsView["secrets"];
  ns: string;
  opts: Opts;
  disabled: boolean;
  edit: (path: string[], v: any) => void;
  reset: (path: string[]) => void;
  label?: string;
  depth?: number;
}) {
  const { refs, id, path, draft, disabled, edit, reset } = props;
  const n = refs[String(id)];
  if (!n) return null;
  const cur = getAt(draft, path);
  const label = props.label ?? humanize(path[path.length - 1] ?? "");
  const overridden = getAt(props.userVal, path) !== undefined;
  const resetBtn = overridden ? (
    <button type="button" className="sa-btn sa-btn-ghost" title="Reset to default" aria-label={`Reset ${label}`} disabled={disabled} onClick={() => reset(path)}>
      <RotateCcw size={12} />
    </button>
  ) : null;
  const wrap = (control: ReactNode, desc?: string) => (
    <div className="sa-hrow">
      <div className="grow">
        <div style={{ fontSize: 13 }}>{label}</div>
        {desc ? <div className="sa-hmuted">{desc}</div> : null}
      </div>
      {control}
      {resetBtn}
    </div>
  );
  const meta = n.meta ?? {};
  const defNote = "default" in meta ? `Default: ${typeof meta.default === "object" ? JSON.stringify(meta.default) : String(meta.default)}` : undefined;

  if (n.type === "object" && n.dict) {
    const entries = Object.entries(n.dict);
    const body = (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: path.length ? 12 : 0 }}>
        {entries.map(([k, cid]) => (
          <Field key={k} {...props} id={cid} path={[...path, k]} label={undefined} depth={(props.depth ?? 0) + 1} />
        ))}
      </div>
    );
    if (path.length === 0) return body;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.8 }}>{label}</div>
        {body}
      </div>
    );
  }
  if (n.type === "boolean")
    return wrap(<Toggle on={!!cur} disabled={disabled} label={label} onChange={(v) => edit(path, v)} />, defNote);
  if (n.type === "number")
    return wrap(
      <input
        type="number"
        aria-label={label}
        value={cur ?? ""}
        min={meta.min && meta.min > 1e-300 ? meta.min : meta.min === 0 ? 0 : undefined}
        max={meta.max}
        step={meta.step}
        disabled={disabled}
        style={{ width: 140 }}
        onChange={(e) => edit(path, e.target.value === "" ? undefined : Number(e.target.value))}
      />,
      defNote,
    );
  if (n.type === "string") {
    const secret = meta.role === "secret";
    const sec = (props.secrets ?? []).find((s) => s.path.join(".") === path.join("."));
    const isProvider = props.ns === "web" && (path[0] === "searchProvider" || path[0] === "fetchProvider");
    if (isProvider && props.opts.providers) {
      const list = path[0] === "searchProvider" ? props.opts.providers.search : props.opts.providers.fetch;
      return wrap(
        <select aria-label={label} value={cur ?? ""} disabled={disabled} onChange={(e) => edit(path, e.target.value || undefined)}>
          {path[0] === "searchProvider" ? <option value="">(none)</option> : null}
          {list.map((p) => (
            <option key={p.id} value={p.id}>{p.id}</option>
          ))}
        </select>,
        list.find((p) => p.id === (cur ?? ""))?.description.en,
      );
    }
    return wrap(
      <input
        type={secret ? "password" : "text"}
        aria-label={label}
        autoComplete="off"
        value={secret ? cur ?? "" : cur ?? ""}
        placeholder={secret ? (sec?.set ? "•••••• (set — type to replace)" : "not set") : meta.default !== undefined ? String(meta.default) : ""}
        disabled={disabled}
        style={{ width: 260 }}
        onChange={(e) => edit(path, e.target.value === "" ? undefined : e.target.value)}
      />,
      meta.role === "credential-ref" ? "Environment variable / credential reference" : secret ? "Stored securely; never shown again" : defNote,
    );
  }
  if (n.type === "const") return null;
  if (n.type === "union") {
    const members = (n.list ?? []).map((m) => refs[String(m)]).filter(Boolean);
    const consts = members.filter((m) => m.type === "const").map((m) => m.value);
    if (members.length && members.every((m) => m.type === "const"))
      return wrap(
        <select aria-label={label} value={String(cur ?? "")} disabled={disabled} onChange={(e) => edit(path, consts.find((c) => String(c) === e.target.value))}>
          {consts.map((c) => (
            <option key={String(c)} value={String(c)}>{String(c)}</option>
          ))}
        </select>,
        defNote,
      );
    if (members.every((m) => m.type === "const" || m.type === "string")) {
      const lid = `${props.ns}-${path.join("-")}-dl`;
      return wrap(
        <>
          <input list={lid} aria-label={label} value={cur ?? ""} disabled={disabled} style={{ width: 240 }} onChange={(e) => edit(path, e.target.value === "" ? undefined : e.target.value)} />
          <datalist id={lid}>{consts.map((c) => <option key={String(c)} value={String(c)} />)}</datalist>
        </>,
        defNote,
      );
    }
  }
  if (n.type === "array" && n.inner !== undefined) {
    const inner = refs[String(n.inner)];
    const items: any[] = Array.isArray(cur) ? cur : [];
    const simpleConsts = inner?.type === "union" && (inner.list ?? []).every((m) => refs[String(m)]?.type === "const" || refs[String(m)]?.type === "string");
    if (inner && (inner.type === "object" || inner.type === "string" || inner.type === "number" || simpleConsts)) {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div className="sa-hrow">
            <div className="grow" style={{ fontSize: 13 }}>{label} <span className="sa-hmuted">({items.length})</span></div>
            <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled} aria-label={`Add ${label}`}
              onClick={() => edit(path, [...items, defaultFor(refs, n.inner!) ?? ""])}>
              <Plus size={12} /> Add
            </button>
            {resetBtn}
          </div>
          {items.map((_, i) => (
            <div key={i} style={{ display: "flex", gap: 6, alignItems: "flex-start", paddingLeft: 12 }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                <Field {...props} id={n.inner!} path={[...path, String(i)]} label={`${label} #${i + 1}`} userVal={undefined} />
              </div>
              <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled} aria-label={`Remove ${label} ${i + 1}`}
                onClick={() => edit(path, items.filter((__, j) => j !== i))}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      );
    }
  }
  // dict / any / complex: JSON editor
  return <JsonField label={label} value={cur} disabled={disabled} onCommit={(v) => edit(path, v)} resetBtn={resetBtn} desc={defNote} />;
}

function JsonField({ label, value, disabled, onCommit, resetBtn, desc }: { label: string; value: any; disabled: boolean; onCommit: (v: any) => void; resetBtn: ReactNode; desc?: string }) {
  const [text, setText] = useState(() => JSON.stringify(value ?? null, null, 2));
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    setText(JSON.stringify(value ?? null, null, 2));
  }, [value]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div className="sa-hrow">
        <div className="grow">
          <div style={{ fontSize: 13 }}>{label} <span className="sa-hmuted">(JSON)</span></div>
          {desc ? <div className="sa-hmuted">{desc}</div> : null}
        </div>
        {resetBtn}
      </div>
      <textarea
        aria-label={label}
        rows={Math.min(10, Math.max(3, text.split("\n").length))}
        value={text}
        disabled={disabled}
        style={{ fontFamily: "monospace", fontSize: 12 }}
        onChange={(e) => {
          setText(e.target.value);
          try {
            const v = JSON.parse(e.target.value);
            setErr(null);
            onCommit(v === null ? undefined : v);
          } catch (x) {
            setErr("Invalid JSON");
          }
        }}
      />
      <Msg error={err} />
    </div>
  );
}

/** One settings namespace as an editable form (settings/mutate with path ops, revision-fenced). */
export function NamespaceForm({ view, writable, opts, onSaved, title }: { view: NsView; writable: boolean; opts: Opts; onSaved: () => void; title?: string }) {
  const [draft, setDraft] = useState<any>(() => clone(view.value));
  const [resets, setResets] = useState<string[][]>([]);
  // Secret values are redacted from view.value, so "cleared" cannot be inferred
  // by comparing the draft to the server value; remember explicit clears.
  const [cleared, setCleared] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  useEffect(() => {
    setDraft(clone(view.value));
    setResets([]);
    setCleared([]);
    // Deliberately keyed on revision/ns only: view.value gets a new identity on
    // every settings/describe reload and would discard unsaved edits.
  }, [view.revision, view.ns]);
  const refs = view.schema.refs;
  const root = refs[String(view.schema.uid)];

  const ops = useMemo(() => {
    const out: { op: "set" | "unset"; path: string[]; value?: any }[] = [];
    const seen = new Set<string>();
    for (const p of resets) {
      out.push({ op: "unset", path: p });
      seen.add(p.join("\u0000"));
    }
    const walk = (id: number, path: string[]) => {
      const n = refs[String(id)];
      if (!n) return;
      if (n.type === "object" && n.dict) {
        for (const [k, c] of Object.entries(n.dict)) walk(c, [...path, k]);
        return;
      }
      if (seen.has(path.join("\u0000"))) return;
      const dv = getAt(draft, path);
      const ov = getAt(view.value, path);
      if (JSON.stringify(dv) === JSON.stringify(ov)) {
        if (dv === undefined && n.type === "string" && n.meta?.role === "secret" && cleared.includes(path.join("\u0000"))) out.push({ op: "unset", path });
        return;
      }
      if (dv === undefined) out.push({ op: "unset", path });
      else out.push({ op: "set", path, value: dv });
    };
    walk(view.schema.uid, []);
    return out;
  }, [cleared, draft, resets, refs, view.schema.uid, view.value]);

  const edit = useCallback((path: string[], v: any) => {
    setOkMsg(null);
    const key = path.join("\u0000");
    setCleared((c) => (v === undefined ? (c.includes(key) ? c : [...c, key]) : c.filter((k) => k !== key)));
    // An edit supersedes any pending reset on the same path or a parent/child
    // of it: keeping the unset would either mask the new value (same path) or
    // apply the array-index unset before the set and make it fail (parent).
    setResets((r) =>
      r.filter((p) => {
        for (let i = 0; i < Math.min(p.length, path.length); i++) if (p[i] !== path[i]) return true;
        return false;
      }),
    );
    setDraft((d: any) => setAt(d, path, v));
  }, []);
  const reset = useCallback(
    (path: string[]) => {
      setOkMsg(null);
      setResets((r) => [...r, path]);
      const b = getAt(view.base, path);
      setDraft((d: any) => setAt(d, path, clone(b)));
    },
    [view.base],
  );
  const save = async () => {
    setBusy(true);
    setErr(null);
    setOkMsg(null);
    const r = await harness("settings/mutate", { ns: view.ns, ops, expectedRevision: view.revision });
    setBusy(false);
    if (r.ok) {
      setOkMsg("Saved");
      onSaved();
    } else setErr(r.error.message);
  };
  if (!root) return <div className="sa-hmuted">No editable fields.</div>;
  const dirty = ops.length > 0;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {title ? <h3 style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 600 }}>{title}</h3> : null}
      <Field refs={refs} id={view.schema.uid} path={[]} draft={draft} base={view.base} userVal={view.user} secrets={view.secrets} ns={view.ns} opts={opts} disabled={!writable || busy} edit={edit} reset={reset} />
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button type="button" className="sa-btn sa-btn-primary" disabled={!writable || busy || !dirty} onClick={save}>
          {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" className="sa-btn sa-btn-ghost" disabled={busy || !dirty} onClick={() => { setDraft(clone(view.value)); setResets([]); setCleared([]); setErr(null); }}>
          Discard
        </button>
        {!writable ? <span className="sa-hmuted">Profile is read-only</span> : null}
        {err ? (
          <div className="sa-hrow" style={{ gap: 8 }}>
            <div className="grow"><Msg error={err} /></div>
            <button type="button" className="sa-btn sa-btn-ghost" disabled={busy} onClick={() => { setErr(null); onSaved(); }}>
              Reload
            </button>
          </div>
        ) : (
          <Msg ok={okMsg} />
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── Plugins page ───────────────────────── */

const BUILTIN: { id: string; title: string; desc: string; ns: string[] }[] = [
  { id: "subagent", title: "Subagent", desc: "Set Subagent recursion depth, count, and models.", ns: ["subagent", "subagent-model-selection-settings"] },
  { id: "web", title: "Web search and fetch", desc: "Choose the providers web search and web fetch use.", ns: ["web", "web-search-deepseek", "web-deepseek-api"] },
  { id: "agent-loop", title: "Agent loop", desc: "Control how the Agent dispatches tool calls.", ns: ["agent-loop"] },
  { id: "shell", title: "Shell", desc: "Limit how long each command may run and how much it may output.", ns: ["bash-sandbox"] },
  { id: "session-log", title: "Session log", desc: "Choose whether session logs are uploaded when using the official model API.", ns: ["session-log-deepseek"] },
];
const NS_TITLE: Record<string, string> = {
  subagent: "Delegation limits",
  "subagent-model-selection-settings": "Subagent model authorization",
  web: "Providers",
  "web-search-deepseek": "DeepSeek search (model-based)",
  "web-deepseek-api": "DeepSeek search / fetch API",
  "agent-loop": "Agent loop",
  "bash-sandbox": "Command limits",
  "session-log-deepseek": "Upload preferences",
};
const EXPERIMENTAL = [
  "@deepseek-ai/dsh-experimental-voice-input-bundle",
  "@deepseek-ai/dsh-read-aloud-bundle",
  "@deepseek-ai/dsh-experimental-plugin-market-bundle",
  "@deepseek-ai/dsh-experimental-auto-review",
  "@deepseek-ai/dsh-experimental-forge-bundle",
  "@deepseek-ai/dsh-client-ui-connectors",
];

function BundleIcon({ b }: { b: Bundle }) {
  const icon = b.meta?.icon;
  return (
    <span style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid rgba(128,128,128,.25)", display: "grid", placeItems: "center", flex: "none", overflow: "hidden" }}>
      {icon ? <img src={icon} alt="" width={22} height={22} /> : <Plug size={16} />}
    </span>
  );
}

function useSettings() {
  const d = useHarness<Describe>("settings/describe", {});
  const providers = useHarness<NonNullable<Opts["providers"]>>("web/listProviders", {});
  return { d, opts: { providers: providers.data } as Opts };
}

function BuiltinPage({ item, onBack }: { item: (typeof BUILTIN)[number]; onBack: () => void }) {
  const { d, opts } = useSettings();
  const views = d.data ? item.ns.map((ns) => d.data!.namespaces.find((x) => x.ns === ns)).filter((v): v is NsView => !!v) : [];
  return (
    <div className="sa-hpanel-body">
      <button type="button" className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start" }} onClick={onBack}><ArrowLeft size={14} /> Plugins</button>
      <h3 style={{ margin: 0 }}>{item.title}</h3>
      <div className="sa-hmuted">{item.desc}</div>
      {d.loading && !d.data ? <div className="sa-hmuted">Loading…</div> : null}
      {d.error ? (
        <div className="sa-hrow">
          <div className="grow"><Msg error={d.error} /></div>
          <button type="button" className="sa-btn sa-btn-ghost" onClick={d.reload}><RefreshCw size={12} /> Retry</button>
        </div>
      ) : null}
      {views.map((v) => <NamespaceForm key={v.ns} view={v} writable={d.data!.writable} opts={opts} onSaved={d.reload} title={NS_TITLE[v.ns] ?? humanize(v.ns)} />)}
      {d.data && !views.length ? <div className="sa-hmuted">No settings are exposed for this page in the current profile.</div> : null}
    </div>
  );
}

function BundlePage({ name, bundles, plugins, reloadAll, onBack }: { name: string; bundles: Bundle[]; plugins: PluginInfo[]; reloadAll: () => void; onBack: () => void }) {
  const b = bundles.find((x) => x.name === name);
  const { d, opts } = useSettings();
  const detail = useHarness<{ status: string; markdown?: string }>("pluginManager/readBundleDetail", { name, language: "en" });
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!b) return (
    <div className="sa-hpanel-body">
      <button type="button" className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start" }} onClick={onBack}><ArrowLeft size={14} /> Plugins</button>
      <Msg error="Plugin not found." />
    </div>
  );
  const act = async (key: string, method: string, args: Record<string, unknown>) => {
    setBusy(key);
    setErr(null);
    const r = await harness(method, args);
    setBusy(null);
    if (!r.ok) setErr(r.error.message);
    reloadAll();
    d.reload();
  };
  const enabledOf = (row: Row) => (row.entryId ? plugins.find((p) => p.entryId === row.entryId)?.enabled ?? false : false);
  const md = detail.data?.status === "found" ? (detail.data.markdown ?? "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").trim() : "";
  return (
    <div className="sa-hpanel-body">
      <button type="button" className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start" }} onClick={onBack}><ArrowLeft size={14} /> Plugins</button>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <BundleIcon b={b} />
        <div className="grow" style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>
            {tx(b.meta?.title, b.name)} {b.version ? <span className="sa-hmuted">v{b.version}</span> : null} {b.official && b.optional ? <span className="sa-hmuted">Experimental</span> : null}
          </div>
          <code className="sa-hmuted">{b.name}</code>
        </div>
        {b.optional ? <Toggle on={b.enabled} disabled={busy !== null} label="Enable plugin" onChange={(v) => act("bundle", "pluginManager/setBundleEnabled", { name, enabled: v })} /> : <span className="sa-hmuted">{b.enabled ? "On" : "Off"}</span>}
      </div>
      <div>{tx(b.meta?.description, b.description ?? "")}</div>
      {md ? <div style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>{md}</div> : null}
      <Msg error={d.error ?? detail.error} />
      {b.removable ? (
        <button type="button" className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start", color: "#e5484d" }} disabled={busy !== null}
          onClick={() => { if (confirm(`Remove ${name}?`)) void act("remove", "pluginManager/removeBundle", { name }).then(onBack); }}>
          <Trash2 size={13} /> Remove plugin
        </button>
      ) : null}
      <Msg error={err} />
      <h3 style={{ margin: "8px 0 0", fontSize: 13 }}>Components <span className="sa-hmuted">{b.rows.length} total · {b.rows.filter(enabledOf).length} on</span></h3>
      {b.rows.map((row) => {
        const on = enabledOf(row);
        const ns = row.entryId?.replace(/^include:/, "");
        const view = on && ns && d.data ? d.data.namespaces.find((x) => x.ns === ns) : undefined;
        const ro = row.entryId ? plugins.find((p) => p.entryId === row.entryId)?.readOnlyReason : undefined;
        return (
          <div key={row.rowId} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="sa-hrow">
              <div className="grow">
                <div style={{ fontSize: 13 }}>{tx(row.meta?.title, row.rowId)}</div>
                {row.meta?.description ? <div className="sa-hmuted">{tx(row.meta.description)}</div> : null}
                <code className="sa-hmuted">{row.moduleName}</code>
              </div>
              {row.entryId ? (
                <Toggle on={on} disabled={busy !== null || !!ro || !b.enabled} label={`Enable ${row.rowId}`} onChange={(v) => act(row.rowId, "pluginManager/setPluginEnabled", { id: row.entryId, enabled: v })} />
              ) : (
                <span className="sa-hmuted">Off</span>
              )}
            </div>
            {view ? <div style={{ paddingLeft: 12 }}><NamespaceForm view={view} writable={d.data!.writable} opts={opts} onSaved={d.reload} title="Settings" /></div> : null}
          </div>
        );
      })}
    </div>
  );
}

function AddPlugin({ onDone }: { onDone: () => void }) {
  const [spec, setSpec] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [insp, setInsp] = useState<any>(null);
  const inspect = async () => {
    setBusy(true); setErr(null); setInfo(null);
    const r = await harness("pluginManager/inspect", { spec: spec.trim() });
    setBusy(false);
    if (r.ok) setInsp(r.value); else setErr(r.error.message);
  };
  const install = async () => {
    setBusy(true); setErr(null); setInfo(null);
    const r = await harness("pluginManager/installBundle", { spec: spec.trim() });
    setBusy(false);
    if (r.ok) { setInfo("Installed"); onDone(); } else setErr(r.error.message);
  };
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
      <div style={{ fontSize: 13 }}>Add plugin</div>
      <div className="sa-hmuted">Package name, version spec, git URL or local path (e.g. @scope/plugin@1.2.3).</div>
      <div style={{ display: "flex", gap: 8 }}>
        <input aria-label="Plugin spec" style={{ flex: 1 }} value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="@scope/package" />
        <button type="button" className="sa-btn sa-btn-ghost" disabled={busy || !spec.trim()} onClick={inspect}>Inspect</button>
        <button type="button" className="sa-btn sa-btn-primary" disabled={busy || !spec.trim()} onClick={install}>{busy ? "Working…" : "Install"}</button>
      </div>
      {insp ? <pre style={{ margin: 0, fontSize: 11, maxHeight: 200, overflow: "auto" }}>{JSON.stringify(insp, null, 2)}</pre> : null}
      <Msg error={err} ok={info} />
    </div>
  );
}

export default function SettingsPlugins({ section }: { section?: string }) {
  const bundles = useHarness<Bundle[]>("pluginManager/listBundles", {});
  const plugins = useHarness<PluginInfo[]>("pluginManager/listPlugins", {});
  const [view, setView] = useState<{ kind: "builtin"; id: string } | { kind: "bundle"; name: string } | null>(
    () => (section && BUILTIN.some((x) => x.id === section) ? { kind: "builtin", id: section } : null),
  );
  // The Harness menu opens this panel with one section id; follow it when the
  // menu switches between two settings entries that share this component.
  useEffect(() => {
    if (section && BUILTIN.some((x) => x.id === section)) setView({ kind: "builtin", id: section });
  }, [section]);
  const [adding, setAdding] = useState(false);
  const [about, setAbout] = useState(false);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const reloadAll = () => { void bundles.reload(); void plugins.reload(); };

  if (view?.kind === "builtin") {
    const item = BUILTIN.find((x) => x.id === view.id)!;
    return <BuiltinPage item={item} onBack={() => setView(null)} />;
  }
  if (view?.kind === "bundle")
    return <BundlePage name={view.name} bundles={bundles.data ?? []} plugins={plugins.data ?? []} reloadAll={reloadAll} onBack={() => setView(null)} />;

  const all = bundles.data ?? [];
  const installed = all.filter((b) => b.installed || (!b.official && b.availability === "installation" && b.optional));
  // An experimental bundle that is installed already renders under "Installed
  // plugins"; keep it out of the second list so the page has no duplicate keys.
  const experimental = EXPERIMENTAL.map((n) => all.find((b) => b.name === n)).filter((b): b is Bundle => !!b && !installed.includes(b));
  const others = all.filter((b) => b.optional && b.official && !EXPERIMENTAL.includes(b.name));
  const toggle = async (b: Bundle, v: boolean) => {
    setBusy(b.name); setErr(null);
    const r = await harness("pluginManager/setBundleEnabled", { name: b.name, enabled: v });
    setBusy(null);
    if (!r.ok) setErr(r.error.message);
    reloadAll();
  };
  const bundleRow = (b: Bundle) => (
    <div key={b.name} className="sa-hrow">
      <BundleIcon b={b} />
      <div className="grow">
        <div style={{ fontSize: 13 }}>{tx(b.meta?.title, b.name)} {b.official && b.optional ? <span className="sa-hmuted">Experimental</span> : null}</div>
        <div className="sa-hmuted">{tx(b.meta?.description, b.description ?? "")}</div>
      </div>
      <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setView({ kind: "bundle", name: b.name })}>View</button>
      <Toggle on={b.enabled} disabled={busy === b.name} label={`Enable ${tx(b.meta?.title, b.name)}`} onChange={(v) => toggle(b, v)} />
    </div>
  );

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div className="grow" style={{ flex: 1 }}>
          <h3 style={{ margin: 0 }}>Plugins</h3>
          <div className="sa-hmuted">
            Install, enable, and configure plugins{" "}
            <button type="button" className="sa-btn sa-btn-ghost" aria-label="About plugins" onClick={() => setAbout((a) => !a)}><Info size={12} /></button>
          </div>
        </div>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={reloadAll} disabled={bundles.loading}>
          <RefreshCw size={13} /> Refresh
        </button>
        <button type="button" className="sa-btn sa-btn-primary" onClick={() => setAdding((a) => !a)}>
          <Plus size={13} /> Add plugin
        </button>
      </div>
      {about ? (
        <div className="sa-hrow" style={{ alignItems: "flex-start" }}>
          <div className="grow sa-hmuted">
            Plugins add tools, services, and interface features to the DSH harness. Built-in plugins have settings you can adjust here; experimental plugins can be turned on or off
            and each exposes its own components and settings. Changes apply live to the running profile.
          </div>
          <button type="button" className="sa-btn sa-btn-ghost" aria-label="Close about" onClick={() => setAbout(false)}><X size={12} /></button>
        </div>
      ) : null}
      {adding ? <AddPlugin onDone={reloadAll} /> : null}
      <Msg error={bundles.error ?? plugins.error ?? err} />
      {bundles.loading && !bundles.data ? <div className="sa-hmuted">Loading…</div> : null}

      <h3 style={{ margin: "8px 0 0", fontSize: 13 }}>Built-in plugin settings</h3>
      {BUILTIN.map((b) => (
        <button key={b.id} type="button" className="sa-hrow" style={{ textAlign: "left", cursor: "pointer", background: "none", color: "inherit" }} onClick={() => setView({ kind: "builtin", id: b.id })}>
          <div className="grow">
            <div style={{ fontSize: 13 }}>{b.title}</div>
            <div className="sa-hmuted">{b.desc}</div>
          </div>
          <ChevronRight size={14} />
        </button>
      ))}

      {installed.length ? (
        <>
          <h3 style={{ margin: "8px 0 0", fontSize: 13 }}>Installed plugins</h3>
          {installed.map(bundleRow)}
        </>
      ) : null}

      <div style={{ display: "flex", alignItems: "center" }}>
        <h3 style={{ margin: "8px 0 0", fontSize: 13, flex: 1 }}>Experimental plugins</h3>
        {others.length ? (
          <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setMore((m) => !m)}>
            {more ? "Less" : "More"} <ChevronRight size={12} style={{ transform: more ? "rotate(90deg)" : undefined }} />
          </button>
        ) : null}
      </div>
      {experimental.map(bundleRow)}
      {more ? others.map(bundleRow) : null}
      {!bundles.loading && bundles.data && !experimental.length ? <div className="sa-hmuted">No experimental plugins available.</div> : null}
    </div>
  );
}
