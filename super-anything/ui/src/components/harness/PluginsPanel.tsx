"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { harness, useHarness } from "./useHarness";
import { NamespaceForm } from "./SettingsPlugins";

/* ───────── types (subset of dsh-plugin-manager / dsh-plugin-market) ───────── */
type LText = string | Record<string, string> | undefined | null;
type Meta = { title?: LText; description?: LText; icon?: string; error?: string };
type Row = { rowId: string; moduleName: string; meta?: Meta; entryId?: string };
type Bundle = {
  name: string;
  official: boolean;
  availability: "installation" | "profile" | "missing";
  installTarget?: { spec: string; version: string };
  version?: string;
  meta?: Meta;
  description?: string;
  enabled: boolean;
  installed: boolean;
  source?: string;
  optional: boolean;
  removable: boolean;
  update?: "registry" | "git";
  readOnlyReason?: string;
  error?: { code: string; diagnostic?: string; platforms?: string[] };
  rows: Row[];
  overrides: string[];
};
type Plugin = {
  entryId: string;
  moduleName: string;
  enabled: boolean;
  fiberPhase: string | null;
  meta?: Meta;
  patchId?: string;
  readOnlyReason?: string;
};
type Change = {
  changed: boolean;
  application: "applied" | "restart-required" | "overridden" | "failed" | "cancelled";
  restartReason?: string;
  target: string;
  error?: { code: string; diagnostic?: string };
  packageResult?: { output: string; kind?: string };
  pendingBuilds?: string[];
  bundle?: string;
  version?: string;
};
type PVersion = { version: string; publishedAt?: string; tags: string[]; prerelease: boolean; deprecated?: string; bundle: boolean; incompatible?: unknown };

const HIDDEN = new Set([
  "@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "@deepseek-ai/dsh-desktop-host", "@deepseek-ai/dsh-headless",
  "@deepseek-ai/dsh-sdk-app", "@deepseek-ai/dsh-acp-app", "@deepseek-ai/dsh-sdk-minimal",
  "@deepseek-ai/dsh-experimental-tool-worktree", "@deepseek-ai/dsh-cua-mcp", "@deepseek-ai/dsh-client-ui-environment",
]);
const BASIC = new Set(["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app"]);
const MARKET_BUNDLE = "@deepseek-ai/dsh-experimental-plugin-market-bundle";
const EXTENSION = [
  "@deepseek-ai/dsh-experimental-voice-input-bundle", "@deepseek-ai/dsh-read-aloud-bundle", MARKET_BUNDLE,
  "@deepseek-ai/dsh-experimental-auto-review",
];
const MORE = [
  "@deepseek-ai/dsh-experimental-inspector-profile", "@deepseek-ai/dsh-cua-bundle", "@deepseek-ai/dsh-timeline",
  "@deepseek-ai/dsh-experimental-terminal-bundle", "@deepseek-ai/dsh-experimental-cot-translation-bundle",
  "@deepseek-ai/dsh-experimental-session-search", "@deepseek-ai/dsh-experimental-session-titles-bundle",
  "@deepseek-ai/dsh-experimental-badge-skill-bundle", "@deepseek-ai/dsh-experimental-ralph-bundle",
  "@deepseek-ai/dsh-experimental-forge-bundle", "@deepseek-ai/dsh-experimental-liveshare",
  "@deepseek-ai/dsh-deepseek-chat-import", "@deepseek-ai/dsh-office-frame-forwarding-bundle",
  "@deepseek-ai/dsh-session-auto-resume", "@deepseek-ai/dsh-subagent-codex", "@deepseek-ai/dsh-subagent-claude-code",
];
const RESTART: Record<string, string> = {
  "no-hmr": "This profile applies changes only at startup.",
  "package-moved": "An installed package now resolves to another directory, or the change replaces a package the DSH installation provides. Uninstall a package before installing it from another location.",
  "host-module": "The change reaches modules DSH itself loaded.",
  "unmanaged-plugin": "The change reaches a plugin running outside the plugin list.",
  "module-comparison": "DSH could not compare the loaded plugins with their files.",
};
const REGISTRIES: { id: string; label: string; value: string | null }[] = [
  { id: "default", label: "Default registry", value: null },
  { id: "official", label: "Official npm registry", value: "https://registry.npmjs.org/" },
  { id: "mirror", label: "Mainland China mirror", value: "https://registry.npmmirror.com/" },
  { id: "custom", label: "Custom address", value: null },
];

/* ───────── helpers ───────── */
function lt(v: LText, fallback = ""): string {
  if (!v) return fallback;
  if (typeof v === "string") return v;
  return v.en ?? Object.values(v)[0] ?? fallback;
}
const shortName = (n: string) => n.replace(/^@deepseek-ai\/dsh-/, "");
const bundleTitle = (b: Bundle) => lt(b.meta?.title, shortName(b.name));
const bundleDesc = (b: Bundle) => lt(b.meta?.description, b.description ?? "");
const rid = () => `studio-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

function Err({ msg, onRetry }: { msg: string; onRetry?: () => void }) {
  return (
    <div className="sa-hrow" style={{ borderColor: "rgba(220,80,80,.5)" }}>
      <div className="grow" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{msg}</div>
      {onRetry && <button className="sa-btn sa-btn-ghost" onClick={onRetry}>Retry</button>}
    </div>
  );
}
function Busy({ text }: { text: string }) {
  return (
    <div className="sa-hmuted" style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <Loader2 size={14} className="animate-spin" /> {text}
    </div>
  );
}
function Toggle({ on, onChange, disabled, label }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <input type="checkbox" role="switch" aria-label={label} title={label} checked={on} disabled={disabled}
      onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18, cursor: disabled ? "not-allowed" : "pointer" }} />
  );
}
function Notice({ change, name, onDismiss }: { change: Change | null; name?: string; onDismiss: () => void }) {
  if (!change) return null;
  const bad = change.application === "failed" || !!change.error;
  const text =
    change.application === "restart-required"
      ? `Restart DSH to apply the change. ${RESTART[change.restartReason ?? ""] ?? ""}`
      : change.application === "overridden"
        ? `${name ?? change.target} was saved, but a higher-priority configuration overrides it, so it is not in effect`
        : change.application === "cancelled"
          ? "Installation cancelled."
          : bad
            ? `Change failed${change.error ? `: ${change.error.code}${change.error.diagnostic ? ` — ${change.error.diagnostic}` : ""}` : ""}`
            : `Applied: ${name ?? change.target}${change.version ? ` v${change.version}` : ""}`;
  return (
    <div className="sa-hrow" style={bad ? { borderColor: "rgba(220,80,80,.5)" } : undefined}>
      <div className="grow" style={{ whiteSpace: "pre-wrap" }}>{text}
        {bad && change.packageResult?.output && (
          <pre className="sa-hmuted" style={{ maxHeight: 160, overflow: "auto", margin: "6px 0 0" }}>{change.packageResult.output}</pre>
        )}
      </div>
      <button className="sa-btn sa-btn-ghost" aria-label="Dismiss" onClick={onDismiss}><X size={14} /></button>
    </div>
  );
}

/** Calls a ChangeResult-returning method; surfaces RPC errors as a failed change. */
async function change(method: string, args: Record<string, unknown>): Promise<Change> {
  const r = await harness<Change>(method, args);
  if (r.ok) return r.value;
  return { changed: false, application: "failed", target: String(args.name ?? args.id ?? ""), error: { code: r.error.code, diagnostic: r.error.message } };
}

/* ───────── installed ───────── */
function BundleRow({ b, busy, onToggle, onOpen, onUninstall, showSource }: {
  b: Bundle; busy: boolean; onToggle: (v: boolean) => void; onOpen: () => void; onUninstall?: () => void; showSource?: boolean;
}) {
  const problem = !!b.error;
  const missing = b.availability === "missing";
  return (
    <div className="sa-hrow">
      <div className="grow">
        <div style={{ fontWeight: 600, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {bundleTitle(b)}
          {b.version && <span className="sa-hmuted">v{b.version}</span>}
          {b.optional && <span className="sa-hmuted">Experimental</span>}
          {problem && <span className="sa-hmuted" style={{ color: "#e07070" }}>Problem</span>}
          {missing && <span className="sa-hmuted">Not installed</span>}
          {b.update && <span className="sa-hmuted">updatable</span>}
        </div>
        <div className="sa-hmuted" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{bundleDesc(b)}</div>
        {showSource && b.source && <div className="sa-hmuted">Source: {b.source}</div>}
        {problem && <div className="sa-hmuted" style={{ color: "#e07070" }}>Reason: {b.error?.code}{b.error?.diagnostic ? ` — ${b.error.diagnostic}` : ""}</div>}
      </div>
      {busy && <Loader2 size={14} className="animate-spin" />}
      <button className="sa-btn sa-btn-ghost" onClick={onOpen} aria-label={`View ${bundleTitle(b)}`}>View</button>
      {onUninstall && b.removable && (
        <button className="sa-btn sa-btn-ghost" onClick={onUninstall} disabled={busy} aria-label={`Uninstall ${bundleTitle(b)}`}><Trash2 size={14} /></button>
      )}
      <Toggle on={b.enabled} disabled={busy || missing || !!b.readOnlyReason} label={`Enable ${bundleTitle(b)}`} onChange={onToggle} />
    </div>
  );
}

function AddPlugin({ onDone, onClose }: { onDone: (c: Change) => void; onClose: () => void }) {
  const [spec, setSpec] = useState("");
  const [guide, setGuide] = useState(false);
  const [reg, setReg] = useState("default");
  const [custom, setCustom] = useState("");
  const [state, setState] = useState<{ kind: "idle" } | { kind: "checking" } | { kind: "accepted"; info: any } | { kind: "refused"; msg: string } | { kind: "installing"; id: string } | { kind: "blocked"; builds: string[]; out: string } | { kind: "error"; msg: string }>({ kind: "idle" });
  const registry: string | null = reg === "custom" ? custom.trim() || null : REGISTRIES.find((r) => r.id === reg)!.value;
  const customBad = reg === "custom" && !/^https?:\/\//.test(custom.trim());
  const regArgs = registry ? { registry } : {};

  const inspect = async () => {
    const s = spec.trim();
    if (!s || customBad) return;
    setState({ kind: "checking" });
    const r = await harness<any>("pluginManager/inspect", { spec: s, options: regArgs });
    if (!r.ok) return setState({ kind: "error", msg: r.error.message });
    if (r.value.status === "accepted") return setState({ kind: "accepted", info: r.value });
    const map: Record<string, string> = {
      "invalid-spec": "This is not a package name or address that can be installed",
      "already-installed": "This plugin is already installed. To upgrade it, uninstall it and install it again",
      "not-found": "No such plugin was found",
      "not-a-package": "The path does not exist or is not a valid plugin package",
      "not-a-bundle": "This package declares no bundle, so it cannot be installed as a plugin",
      network: "The plugin registry could not be reached; check the network and try again",
      unknown: "The plugin could not be looked up",
    };
    setState({ kind: "refused", msg: `${map[r.value.problem] ?? r.value.problem}: ${r.value.reason}` });
  };
  const install = async (approvedBuilds?: string[]) => {
    const id = rid();
    setState({ kind: "installing", id });
    const c = await change("pluginManager/installBundle", {
      spec: spec.trim(),
      options: { requestId: id, ...regArgs, ...(approvedBuilds ? { approvedBuilds } : {}) },
    });
    if (c.pendingBuilds?.length && c.application === "failed") return setState({ kind: "blocked", builds: c.pendingBuilds, out: c.packageResult?.output ?? "" });
    onDone(c);
    if (c.application !== "failed") onClose();
    else setState({ kind: "error", msg: `${c.error?.code ?? "failed"}${c.error?.diagnostic ? ` — ${c.error.diagnostic}` : ""}${c.packageResult?.output ? `\n${c.packageResult.output}` : ""}` });
  };
  const cancel = async () => {
    if (state.kind === "installing") await harness("pluginManager/cancelInstall", { requestId: state.id });
  };
  const busy = state.kind === "checking" || state.kind === "installing";
  const noBundle = state.kind === "accepted" && state.info.bundle === false;
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <b>Add plugin</b>
        <button className="sa-btn sa-btn-ghost" onClick={onClose} aria-label="Close"><X size={14} /></button>
      </div>
      <div className="sa-hmuted">Enter the plugin&apos;s package name, GitHub repository address, or local directory path.</div>
      <label className="sa-hmuted">Package name or address</label>
      <input value={spec} onChange={(e) => { setSpec(e.target.value); setState({ kind: "idle" }); }} placeholder="for example dsh-plugin-whale-pet" disabled={busy}
        onKeyDown={(e) => e.key === "Enter" && inspect()} />
      <button className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start" }} onClick={() => setGuide(!guide)}>
        {guide ? <ChevronDown size={14} /> : <ChevronRight size={14} />} Install guide and examples
      </button>
      {guide && (
        <div className="sa-hmuted" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div>npm package name (like dsh-xxx or @author/plugin) — the part after <code>dsh plugin add</code> or <code>pnpm add</code> in a community plugin&apos;s README.</div>
          {[["dsh-plugin-whale-pet", "npm"], ["https://github.com/author/dsh-plugin", "Git"], ["/Users/name/my-plugin", "Local path"]].map(([ex, k]) => (
            <div key={ex} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span>{k}: <code>{ex}</code></span>
              <button className="sa-btn sa-btn-ghost" onClick={() => { setSpec(ex); setState({ kind: "idle" }); }}>Use example</button>
            </div>
          ))}
          <div>Install only plugins you trust: they run with your permissions and can damage DeepSeek Harness or leak your data.</div>
        </div>
      )}
      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend className="sa-hmuted">Registry — the npm registry the plugin is downloaded from</legend>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {REGISTRIES.map((r) => (
            <label key={r.id} style={{ display: "flex", gap: 4, alignItems: "center" }}>
              <input type="radio" name="sa-reg" checked={reg === r.id} onChange={() => setReg(r.id)} disabled={busy} /> {r.label}
            </label>
          ))}
        </div>
        {reg === "custom" && (
          <>
            <input style={{ width: "100%", marginTop: 6 }} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="https://npm.example.com/" />
            <div className="sa-hmuted">{customBad ? "Enter an address starting with http:// or https://" : "If it requires a login, store the credentials in ~/.npmrc on this machine."}</div>
          </>
        )}
      </fieldset>
      <div className="sa-hmuted">On-demand official plugins offer Update when their version differs from DSH. To update other plugins, uninstall and reinstall them.</div>
      {state.kind === "checking" && <Busy text="Checking…" />}
      {state.kind === "installing" && (
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Busy text="Installing the plugin…" />
          <button className="sa-btn sa-btn-ghost" onClick={cancel}>Cancel</button>
        </div>
      )}
      {state.kind === "refused" && <Err msg={state.msg} />}
      {state.kind === "error" && <Err msg={state.msg} />}
      {state.kind === "accepted" && (
        <div className="sa-hrow">
          <div className="grow">
            <b>Install plugin</b> {state.info.name ?? ""} {state.info.version ? `v${state.info.version}` : ""}
            <div className="sa-hmuted">{state.info.description ?? `${state.info.kind} source${state.info.host ? ` (${state.info.host})` : ""}`}</div>
            {state.info.bundle === false && <div className="sa-hmuted" style={{ color: "#e07070" }}>This package declares no bundle.</div>}
          </div>
        </div>
      )}
      {state.kind === "blocked" && (
        <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <div>The install was stopped because these packages run build scripts:</div>
          <code>{state.builds.join(", ")}</code>
          {state.out && <pre className="sa-hmuted" style={{ maxHeight: 120, overflow: "auto" }}>{state.out}</pre>}
          <div style={{ display: "flex", gap: 8 }}>
            <button className="sa-btn sa-btn-primary" onClick={() => install(state.builds)}>Allow scripts and install</button>
            <button className="sa-btn sa-btn-ghost" onClick={() => setState({ kind: "idle" })}>Cancel</button>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sa-btn sa-btn-ghost" disabled={busy || !spec.trim() || customBad} onClick={inspect}>Check</button>
        <button className="sa-btn sa-btn-primary" disabled={busy || !spec.trim() || customBad || noBundle} onClick={() => install()}><Download size={14} /> Install</button>
      </div>
    </div>
  );
}

function VersionsBox({ b, onChange }: { b: Bundle; onChange: (c: Change) => void }) {
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pre, setPre] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const check = useCallback(async () => {
    setLoading(true); setErr(null);
    const r = await harness<any>("pluginManager/listVersions", { name: b.name });
    if (r.ok) setRes(r.value); else setErr(r.error.message);
    setLoading(false);
  }, [b.name]);
  useEffect(() => { void check(); }, [check]);
  const listed: PVersion[] = res?.status === "listed" && Array.isArray(res.versions) ? (res.versions as PVersion[]) : [];
  const update = async (v: string) => {
    setUpdating(v);
    const r = await harness<any>("pluginManager/updateBundle", { name: b.name, version: v, options: { requestId: rid(), ...(res?.registry ? { registry: res.registry } : {}) } });
    setUpdating(null);
    if (!r.ok) return setErr(r.error.message);
    const { from, to, result, restore } = r.value;
    const out: Change = result.application === "failed" && restore ? { ...result, error: { code: "update-failed", diagnostic: `${to} failed to install; ${from} was ${restore.application === "failed" ? "NOT restored" : "installed again"}.` } } : result;
    onChange(out);
    void check();
  };
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <b>Versions</b>
        <span className="grow" />
        <label className="sa-hmuted"><input type="checkbox" checked={pre} onChange={(e) => setPre(e.target.checked)} /> Show prereleases</label>
        <button className="sa-btn sa-btn-ghost" onClick={check} disabled={loading}><RefreshCw size={14} /> Check again</button>
      </div>
      {loading && <Busy text="Checking for updates" />}
      {err && <Err msg={err} />}
      {res?.status === "refused" && <Err msg={`${res.problem === "not-updatable" ? "This plugin is not updatable from a registry" : res.problem}: ${res.reason}`} />}
      {res?.status === "listed" && (
        <>
          <div className="sa-hmuted">Installed v{res.installed}{listed.length === 0 ? " — Up to date" : ` — ${listed.length} newer`}{res.omitted ? ` (+${res.omitted} not listed)` : ""}</div>
          {listed.filter((v) => pre || !v.prerelease).map((v) => (
            <div key={v.version} className="sa-hrow">
              <div className="grow">v{v.version} {v.tags.map((t) => <span key={t} className="sa-hmuted"> [{t}]</span>)}
                {v.prerelease && <span className="sa-hmuted"> Prerelease</span>}
                {v.deprecated && <span className="sa-hmuted" style={{ color: "#e07070" }}> Deprecated: {v.deprecated}</span>}
                {!v.bundle && <span className="sa-hmuted"> declares no bundle, cannot be installed</span>}
                {v.incompatible != null && <span className="sa-hmuted" style={{ color: "#e07070" }}> needs a DSH update</span>}
                {v.publishedAt && <div className="sa-hmuted">Published {new Date(v.publishedAt).toLocaleDateString()}</div>}
              </div>
              <button className="sa-btn sa-btn-primary" disabled={!v.bundle || v.incompatible != null || !!updating} onClick={() => update(v.version)}>
                {updating === v.version ? <Loader2 size={14} className="animate-spin" /> : null} Update to {v.version}
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function Detail({ b, plugins, onBack, reloadAll, notice, setNotice }: {
  b: Bundle; plugins: Plugin[]; onBack: () => void; reloadAll: () => Promise<void>;
  notice: { c: Change; name?: string } | null; setNotice: (c: Change | null, name?: string) => void;
}) {
  const doc = useHarness<any>("pluginManager/readBundleDetail", { name: b.name, language: "en" });
  // The harness's own Plugins page (ui-plugin-manager's PluginManagerPage) renders each
  // bundle's configuration on this detail page: the bundle's config form plus one settings
  // section per registered settings.section, fed by client slot factories - a transport
  // this app cannot consume. Seam adaptation: those sections' data is the settings
  // document, keyed by each component row's include:<namespace> entry, so the sections
  // render here from settings/describe through the app's existing copy of the harness
  // settings form (NamespaceForm in SettingsPlugins) and write through settings/mutate,
  // the same keys and write path the harness sections edit.
  const settings = useHarness<any>("settings/describe", {});
  const providers = useHarness<any>("web/listProviders", {});
  const nsViewOf = (r: Row) => {
    const ns = r.entryId?.startsWith("include:") ? r.entryId.slice("include:".length) : undefined;
    return ns && settings.data ? (settings.data.namespaces ?? []).find((x: any) => x.ns === ns) : undefined;
  };
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const byEntry = useMemo(() => new Map(plugins.map((p) => [p.entryId, p])), [plugins]);
  const rows = b.rows.filter((r) => `${lt(r.meta?.title, r.rowId)} ${r.rowId} ${r.moduleName}`.toLowerCase().includes(filter.toLowerCase()));
  const live = b.rows.map((r) => (r.entryId ? byEntry.get(r.entryId) : undefined));
  const running = live.filter((p) => p?.fiberPhase === "active").length;
  const failed = live.filter((p) => p?.fiberPhase === "failed").length;
  const toggleBundle = async (v: boolean) => {
    setBusy("bundle"); const c = await change("pluginManager/setBundleEnabled", { name: b.name, enabled: v }); setNotice(c, bundleTitle(b)); await reloadAll(); setBusy(null);
  };
  const toggleRow = async (r: Row, v: boolean) => {
    if (!r.entryId) return;
    setBusy(r.rowId); const c = await change("pluginManager/setPluginEnabled", { id: r.entryId, enabled: v }); setNotice(c, lt(r.meta?.title, r.rowId)); await reloadAll(); setBusy(null);
  };
  const uninstall = async () => {
    if (!confirm(`Uninstall ${bundleTitle(b)}?`)) return;
    setBusy("bundle"); const c = await change("pluginManager/removeBundle", { name: b.name }); setNotice(c, bundleTitle(b)); await reloadAll(); setBusy(null);
    if (c.application !== "failed") onBack();
  };
  return (
    <>
      <div className="sa-hmuted">
        <button className="sa-btn sa-btn-ghost" onClick={onBack}><ArrowLeft size={14} /> Back to plugins</button> Plugins / {bundleTitle(b)}
      </div>
      <div className="sa-hrow">
        <div className="grow">
          <div style={{ fontWeight: 600, fontSize: 16 }}>{bundleTitle(b)} {b.version && <span className="sa-hmuted">v{b.version}</span>}</div>
          <div className="sa-hmuted">{bundleDesc(b)}</div>
        </div>
        {b.removable && <button className="sa-btn sa-btn-ghost" onClick={uninstall} disabled={busy !== null}><Trash2 size={14} /> Uninstall</button>}
        <Toggle on={b.enabled} disabled={busy !== null || !!b.readOnlyReason || b.availability === "missing"} label={`Enable ${bundleTitle(b)}`} onChange={toggleBundle} />
      </div>
      <Notice change={notice?.c ?? null} name={notice?.name} onDismiss={() => setNotice(null)} />
      {b.error && <Err msg={`Reason: ${b.error.code}${b.error.diagnostic ? ` — ${b.error.diagnostic}` : ""}${b.error.platforms ? ` (platforms: ${b.error.platforms.join(", ")})` : ""}`} />}
      {b.meta?.error && <Err msg={`Package metadata error: ${b.meta.error}`} />}
      {b.readOnlyReason && <div className="sa-hmuted">Read only: {b.readOnlyReason}</div>}
      <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
        <b>Source</b>
        <div className="sa-hmuted">Code source: {b.source ?? "Built in"}</div>
        <div className="sa-hmuted">Current version: {b.version ?? "—"}</div>
        {b.installTarget && <div className="sa-hmuted">Source for this DSH: {b.installTarget.spec} (v{b.installTarget.version})</div>}
        <div className="sa-hmuted">Availability: {b.availability}{b.official ? " · official" : ""}{b.optional ? " · optional" : ""}</div>
      </div>
      {b.update && <VersionsBox b={b} onChange={(c) => { setNotice(c, bundleTitle(b)); void reloadAll(); }} />}
      <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <b>Components</b>
          <span className="sa-hmuted">{b.rows.length} total · {running} running · {b.rows.length - live.filter((p) => p?.enabled).length} off{failed ? ` · ${failed} failed` : ""}</span>
        </div>
        {b.rows.length === 0 ? <div className="sa-hmuted">This plugin pack contains no components.</div> : (
          <>
            <input placeholder="Filter components" value={filter} onChange={(e) => setFilter(e.target.value)} />
            {rows.length === 0 && <div className="sa-hmuted">No component matches.</div>}
            {rows.slice(0, 300).map((r) => {
              const p = r.entryId ? byEntry.get(r.entryId) : undefined;
              const phase = p ? (p.enabled ? ({ active: "Running", failed: "Problem", pending: "Waiting for dependencies", loading: "Loading", unloading: "Unloading" } as Record<string, string>)[p.fiberPhase ?? ""] ?? "Not running" : "Off") : "Off";
              const view = nsViewOf(r);
              return (
                <div key={r.rowId} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="sa-hrow">
                    <div className="grow">
                      <div>{lt(r.meta?.title, r.rowId)} <span className="sa-hmuted">{phase}</span></div>
                      <div className="sa-hmuted">{lt(r.meta?.description) || r.moduleName}</div>
                    </div>
                    {busy === r.rowId && <Loader2 size={14} className="animate-spin" />}
                    <Toggle on={!!p?.enabled} disabled={!p || !!p.readOnlyReason || !b.enabled || busy !== null} label={`Enable component ${lt(r.meta?.title, r.rowId)}`} onChange={(v) => toggleRow(r, v)} />
                  </div>
                  {view ? (
                    <div style={{ paddingLeft: 12 }}>
                      <NamespaceForm view={view} writable={!!settings.data?.writable} opts={{ providers: providers.data } as any} onSaved={() => void settings.reload()} title="Settings" />
                    </div>
                  ) : null}
                </div>
              );
            })}
            {rows.length > 300 && <div className="sa-hmuted">…{rows.length - 300} more, refine the filter</div>}
          </>
        )}
      </div>
      {b.overrides.length > 0 && <div className="sa-hmuted">Configures built-in rows: {b.overrides.join(", ")}</div>}
      <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
        <b>Details</b>
        {doc.loading ? <Busy text="Reading…" /> : doc.error ? <Err msg={doc.error} onRetry={() => void doc.reload()} /> : doc.data?.status === "found" ? (
          <pre style={{ whiteSpace: "pre-wrap", margin: 0, font: "inherit" }}>{String(doc.data.markdown).replace(/!\[[^\]]*\]\([^)]*\)\n?/g, "")}</pre>
        ) : <div className="sa-hmuted">No detail document.</div>}
      </div>
    </>
  );
}

function Installed() {
  const bundles = useHarness<Bundle[]>("pluginManager/listBundles");
  const plugins = useHarness<Plugin[]>("pluginManager/listPlugins");
  const [openName, setOpenName] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [info, setInfo] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNoticeState] = useState<{ c: Change; name?: string } | null>(null);
  const [filter, setFilter] = useState("");
  const [refreshErr, setRefreshErr] = useState<string | null>(null);
  const [updates, setUpdates] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const setNotice = (c: Change | null, name?: string) => setNoticeState(c ? { c, name } : null);
  const reloadAll = useCallback(async () => { await Promise.all([bundles.reload(), plugins.reload()]); }, [bundles.reload, plugins.reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const all = bundles.data ?? [];
  const byName = new Map(all.map((b) => [b.name, b]));
  const installed = all.filter((b) => !HIDDEN.has(b.name) && !EXTENSION.includes(b.name) && !MORE.includes(b.name) && (b.installed || b.availability === "profile"));
  const exp = (names: string[]) => names.map((n) => byName.get(n)).filter((b): b is Bundle => !!b);
  const basicRows = all.filter((b) => BASIC.has(b.name)).flatMap((b) => b.rows);
  const pByEntry = new Map((plugins.data ?? []).map((p) => [p.entryId, p]));
  const basic = basicRows
    .map((r) => ({ r, p: r.entryId ? pByEntry.get(r.entryId) : undefined }))
    .filter(({ r, p }) => p && !p.readOnlyReason && r.meta?.title && `${lt(r.meta.title)} ${r.rowId}`.toLowerCase().includes(filter.toLowerCase()));

  const toggleBundle = async (b: Bundle, v: boolean) => {
    setBusy(b.name); setNotice(await change("pluginManager/setBundleEnabled", { name: b.name, enabled: v }), bundleTitle(b)); await reloadAll(); setBusy(null);
  };
  const uninstall = async (b: Bundle) => {
    if (!confirm(`Uninstall ${bundleTitle(b)}?`)) return;
    setBusy(b.name); setNotice(await change("pluginManager/removeBundle", { name: b.name }), bundleTitle(b)); await reloadAll(); setBusy(null);
  };
  const toggleRow = async (r: Row, v: boolean) => {
    if (!r.entryId) return;
    setBusy(r.rowId); setNotice(await change("pluginManager/setPluginEnabled", { id: r.entryId, enabled: v }), lt(r.meta?.title, r.rowId)); await reloadAll(); setBusy(null);
  };
  const refresh = async () => {
    setRefreshErr(null); setUpdates(null);
    // Read the list afresh: `reloadAll` updates state for the next render, so the
    // closure's `bundles.data` would still be the list from before the refresh.
    const r = await harness<Bundle[]>("pluginManager/listBundles");
    if (!r.ok) { setRefreshErr(r.error.message); return; }
    const list = r.value.filter((b) => b.update);
    if (list.length) {
      setChecking(true);
      let n = 0, failed = 0;
      for (const b of list) {
        const v = await harness<any>("pluginManager/listVersions", { name: b.name });
        if (!v.ok || v.value.status === "refused") failed++; else if (v.value.versions?.length) n++;
      }
      setChecking(false);
      setUpdates(`${n ? `Updates available: ${n}` : "All plugins are up to date"}${failed ? " · Some plugins could not be checked" : ""}`);
    }
    await reloadAll();
  };

  const open = openName ? byName.get(openName) : undefined;
  if (open) return <Detail b={open} plugins={plugins.data ?? []} onBack={() => setOpenName(null)} reloadAll={reloadAll} notice={notice} setNotice={setNotice} />;

  const renderExp = (b: Bundle) => (
    <BundleRow key={b.name} b={b} busy={busy === b.name} onToggle={(v) => toggleBundle(b, v)} onOpen={() => setOpenName(b.name)} />
  );

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div className="grow" style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>Plugins</div>
          <div className="sa-hmuted">Install, enable, and configure plugins</div>
        </div>
        <button className="sa-btn sa-btn-ghost" onClick={() => setInfo(!info)} aria-label="About plugins" title="About plugins"><Info size={14} /> About plugins</button>
        <button className="sa-btn sa-btn-ghost" onClick={() => void refresh().catch((e) => setRefreshErr(String(e)))} disabled={bundles.loading || checking}>
          <RefreshCw size={14} className={bundles.loading || checking ? "animate-spin" : ""} /> Refresh
        </button>
        <button className="sa-btn sa-btn-primary" onClick={() => setAdding(!adding)}><Plus size={14} /> Add plugin</button>
      </div>
      {info && <div className="sa-hrow"><div className="grow sa-hmuted">Configure official plugins, and install, manage, and configure other plugins here.</div></div>}
      {refreshErr && <Err msg={`Refresh failed. Please try again. ${refreshErr}`} />}
      {checking && <Busy text="Checking for updates…" />}
      {updates && <div className="sa-hmuted">{updates}</div>}
      <Notice change={notice?.c ?? null} name={notice?.name} onDismiss={() => setNotice(null)} />
      {adding && (
        <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <b>Choose how to add a plugin</b>
          <div className="sa-hmuted">Install a third-party plugin — supports npm packages, Git repositories, and local directories.</div>
        </div>
      )}
      {adding && <AddPlugin onClose={() => setAdding(false)} onDone={(c) => { setNotice(c, c.bundle ?? c.target); void reloadAll(); }} />}
      {(bundles.loading && !bundles.data) && <Busy text="Reading plugins…" />}
      {bundles.error && <Err msg={`Could not read all plugins, possibly due to a network problem: ${bundles.error}`} onRetry={() => void reloadAll()} />}
      {plugins.error && <Err msg={`Could not read plugin components: ${plugins.error}`} onRetry={() => void plugins.reload()} />}

      <b>Installed plugins</b>
      {bundles.data && installed.length === 0 && <div className="sa-hmuted">No plugins are installed yet.</div>}
      {installed.map((b) => (
        <BundleRow key={b.name} b={b} showSource busy={busy === b.name} onToggle={(v) => toggleBundle(b, v)} onOpen={() => setOpenName(b.name)} onUninstall={() => uninstall(b)} />
      ))}

      <b>Built-in plugin settings</b>
      <input placeholder="Filter built-in plugins" value={filter} onChange={(e) => setFilter(e.target.value)} />
      {basic.length === 0 && !plugins.loading && <div className="sa-hmuted">No component matches.</div>}
      {basic.slice(0, 200).map(({ r, p }) => (
        <div key={r.rowId} className="sa-hrow">
          <div className="grow">
            <div>{lt(r.meta?.title, r.rowId)} <span className="sa-hmuted">{p!.enabled ? (p!.fiberPhase === "active" ? "Running" : p!.fiberPhase === "failed" ? "Problem" : "Not running") : "Off"}</span></div>
            {r.meta?.description && <div className="sa-hmuted">{lt(r.meta.description)}</div>}
          </div>
          {busy === r.rowId && <Loader2 size={14} className="animate-spin" />}
          <Toggle on={p!.enabled} disabled={busy !== null} label={`Enable ${lt(r.meta?.title, r.rowId)}`} onChange={(v) => toggleRow(r, v)} />
        </div>
      ))}
      {basic.length > 200 && <div className="sa-hmuted">…{basic.length - 200} more, refine the filter</div>}

      <b>Experimental plugins</b>
      {exp(EXTENSION).map(renderExp)}
      <button className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start" }} onClick={() => setMoreOpen(!moreOpen)}>
        {moreOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />} More
      </button>
      {moreOpen && exp(MORE).map(renderExp)}
    </>
  );
}

/* ───────── browse ───────── */
function MarketBrowse({ indexes, reloadIndexes }: { indexes: { url: string; title?: LText; description?: LText; error?: string }[]; reloadIndexes: () => void }) {
  const [url, setUrl] = useState(indexes[0]?.url ?? "");
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("index");
  const [offset, setOffset] = useState(0);
  const [res, setRes] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ c: Change; name?: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [ver, setVer] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState<{ name: string; md: string | null; err?: string } | null>(null);
  const [editing, setEditing] = useState(indexes.length === 0);
  const [urls, setUrls] = useState(indexes.map((i) => i.url).join("\n"));
  const [saving, setSaving] = useState(false);
  const limit = 20;
  const seq = useRef(0);
  const detailSeq = useRef(0);
  // Follow the configured sources: a removed source must not stay selected or every search fails.
  useEffect(() => {
    if (!indexes.some((i) => i.url === url)) setUrl(indexes[0]?.url ?? "");
  }, [indexes, url]);
  const load = useCallback(async (refresh = false) => {
    if (!url) { seq.current += 1; setLoading(false); setRes(null); return; }
    const read = ++seq.current;
    setLoading(true); setErr(null);
    const sortObj = sort === "published" ? { kind: "published", direction: "desc" } : sort === "relevance" ? { kind: "relevance" } : { kind: "index" };
    const r = await harness<any>("pluginMarket/search", { url, query: { text: q || undefined, sort: sortObj, offset, limit, ...(refresh ? { refresh: true } : {}) } });
    if (read !== seq.current) return;
    if (r.ok) setRes(r.value); else setErr(r.error.message);
    setLoading(false);
  }, [url, q, sort, offset]);
  useEffect(() => { void load(); }, [load]);

  const installEntry = async (e: any, update: boolean) => {
    const versions: any[] = Array.isArray(e.versions) ? e.versions : [];
    if (versions.length === 0) {
      setMsg(null);
      setErr(`No versions are available for ${e.name}.`);
      return;
    }
    const v = versions.find((x: any) => x.version === (ver[e.name] ?? e.defaultVersion ?? versions[0].version)) ?? versions[0];
    if (!confirm(update ? `Update ${e.name} to v${v.version}?` : `Install ${e.name} v${v.version}? Plugins run with your permissions.`)) return;
    setBusy(e.name);
    let c: Change;
    if (update && e.installation.status !== "not-installed") {
      const r = await harness<any>("pluginManager/updateBundle", { name: e.name, version: v.version, options: { requestId: rid(), ...(v.install.registry ? { registry: v.install.registry } : {}), ...(v.update ? { spec: v.install.spec } : {}) } });
      c = r.ok ? r.value.result : { changed: false, application: "failed", target: e.name, error: { code: r.error.code, diagnostic: r.error.message } };
    } else {
      c = await change("pluginManager/installBundle", { spec: v.install.spec, options: { requestId: rid(), expected: { name: e.name, version: v.version }, ...(v.install.registry ? { registry: v.install.registry } : {}) } });
    }
    setMsg({ c, name: lt(e.title, e.name) });
    setBusy(null);
    void load(true);
  };
  const showDetail = async (e: any) => {
    const versions: any[] = Array.isArray(e.versions) ? e.versions : [];
    if (versions.length === 0) {
      setDetail({ name: e.name, md: null, err: "No versions are available." });
      return;
    }
    const v = ver[e.name] ?? e.defaultVersion ?? versions[0].version;
    const read = ++detailSeq.current;
    setDetail({ name: e.name, md: null });
    const r = await harness<any>("pluginMarket/readEntryDetail", { url, name: e.name, version: v, language: "en" });
    if (read !== detailSeq.current) return;
    setDetail(r.ok ? { name: e.name, md: r.value.status === "found" ? r.value.markdown : "No detail document." } : { name: e.name, md: null, err: r.error.message });
  };
  const saveUrls = async () => {
    setSaving(true); setErr(null);
    const r = await harness("pluginMarket/setIndexes", { urls: urls.split(/\s+/).filter(Boolean) });
    setSaving(false);
    if (!r.ok) return setErr(r.error.message);
    setEditing(false); reloadIndexes();
  };

  return (
    <>
      {indexes.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={url} onChange={(e) => { setUrl(e.target.value); setOffset(0); }}>
            {indexes.map((i) => <option key={i.url} value={i.url}>{lt(i.title, i.url)}</option>)}
          </select>
          <form className="sa-search-form" style={{ display: "flex", gap: 6, flex: 1 }} onSubmit={(e) => { e.preventDefault(); setOffset(0); setQ(text); }}>
            <input style={{ flex: 1 }} placeholder="Search plugins" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="sa-btn sa-btn-primary" type="submit"><Search size={14} /> Search</button>
          </form>
          <select value={sort} onChange={(e) => { setSort(e.target.value); setOffset(0); }}>
            <option value="index">Default order</option><option value="relevance">Relevance</option><option value="published">Newest</option>
          </select>
          <button className="sa-btn sa-btn-ghost" onClick={() => load(true)}><RefreshCw size={14} /> Refresh</button>
          <button className="sa-btn sa-btn-ghost" onClick={() => { if (!editing) setUrls(indexes.map((i) => i.url).join("\n")); setEditing(!editing); }}>Sources</button>
        </div>
      )}
      {(editing || indexes.length === 0) && (
        <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <div className="sa-hmuted">Market index sources, one http(s) or Git address per line.</div>
          <textarea rows={4} value={urls} onChange={(e) => setUrls(e.target.value)} />
          <div style={{ display: "flex", gap: 8 }}>
            <button className="sa-btn sa-btn-primary" onClick={saveUrls} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            {indexes.length > 0 && <button className="sa-btn sa-btn-ghost" onClick={() => setEditing(false)}>Cancel</button>}
          </div>
        </div>
      )}
      {!url && <div className="sa-hmuted">No plugin index is configured yet. Add an index source above to browse the market.</div>}
      <Notice change={msg?.c ?? null} name={msg?.name} onDismiss={() => setMsg(null)} />
      {indexes.find((i) => i.url === url)?.error && <Err msg={String(indexes.find((i) => i.url === url)?.error)} />}
      {loading && <Busy text="Loading plugins…" />}
      {err && <Err msg={err} onRetry={() => load(true)} />}
      {detail && (
        <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <div style={{ display: "flex" }}><b className="grow" style={{ flex: 1 }}>{detail.name}</b><button className="sa-btn sa-btn-ghost" onClick={() => { detailSeq.current += 1; setDetail(null); }}><X size={14} /></button></div>
          {detail.err ? <Err msg={detail.err} /> : detail.md === null ? <Busy text="Reading…" /> : <pre style={{ whiteSpace: "pre-wrap", margin: 0, font: "inherit" }}>{detail.md}</pre>}
        </div>
      )}
      {res && res.entries.length === 0 && <div className="sa-hmuted">No plugins match.</div>}
      {res?.entries.map((e: any) => {
        const versions: any[] = Array.isArray(e.versions) ? e.versions : [];
        const sel = ver[e.name] ?? e.defaultVersion ?? versions[0]?.version ?? "";
        const sv = versions.find((x: any) => x.version === sel) ?? versions[0] ?? {};
        const st = e.installation.status as string;
        const compat = sv.compatibility?.compatible !== false || sv.compatibility?.exempted;
        return (
          <div key={e.name} className="sa-hrow">
            <div className="grow">
              <div style={{ fontWeight: 600 }}>{lt(e.title, e.name)} <span className="sa-hmuted">{e.name}{e.author ? ` · ${e.author}` : ""}</span></div>
              <div className="sa-hmuted">{lt(e.description)}</div>
              <div className="sa-hmuted">
                {st === "not-installed" ? "Not installed" : st === "provided" ? "Ships with DSH" : st === "update-available" ? `Update available (installed v${e.installation.installedVersion})` : `Installed${e.installation.installedVersion ? ` v${e.installation.installedVersion}` : ""}`}
                {!compat && " · Needs a DSH update"}
              </div>
            </div>
            {versions.length > 0 && (
              <select value={sel} onChange={(ev) => setVer({ ...ver, [e.name]: ev.target.value })}>
                {versions.map((x: any) => <option key={x.version} value={x.version}>v{x.version}</option>)}
              </select>
            )}
            <button className="sa-btn sa-btn-ghost" onClick={() => showDetail(e)}>View</button>
            {st !== "provided" && (
              <button className="sa-btn sa-btn-primary" disabled={busy !== null || !compat || versions.length === 0 || (st === "installed" && sv.version === e.installation.installedVersion)}
                onClick={() => installEntry(e, st !== "not-installed")}>
                {busy === e.name ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}{" "}
                {st === "not-installed" ? "Install" : sv.version === e.installation.installedVersion ? "Installed" : "Update"}
              </button>
            )}
          </div>
        );
      })}
      {res && (
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="sa-btn sa-btn-ghost" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - limit))}>Previous</button>
          <span className="sa-hmuted">{res.total ? `${Math.min(offset, res.total) + 1}–${Math.min(offset + limit, res.total)} of ${res.total}` : "0 results"}</span>
          <button className="sa-btn sa-btn-ghost" disabled={res.nextOffset == null} onClick={() => setOffset(res.nextOffset)}>Next</button>
        </div>
      )}
    </>
  );
}

/** Local catalog: every plugin the harness knows how to enable or install from this DSH. */
function LocalCatalog() {
  const bundles = useHarness<Bundle[]>("pluginManager/listBundles");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ c: Change; name?: string } | null>(null);
  const list = (bundles.data ?? []).filter((b) => !HIDDEN.has(b.name) && (b.optional || b.official) && `${bundleTitle(b)} ${b.name} ${bundleDesc(b)}`.toLowerCase().includes(q.toLowerCase()));
  const act = async (b: Bundle) => {
    const install = b.availability === "missing" && !!b.installTarget;
    if (install && !confirm(`Install ${bundleTitle(b)}? Plugins run with your permissions.`)) return;
    setBusy(b.name);
    const c = install && b.installTarget
      ? await change("pluginManager/installBundle", { spec: b.installTarget.spec, options: { requestId: rid(), expected: { name: b.name, version: b.installTarget.version } } })
      : await change("pluginManager/setBundleEnabled", { name: b.name, enabled: !b.enabled });
    setMsg({ c, name: bundleTitle(b) }); await bundles.reload(); setBusy(null);
  };
  return (
    <>
      <div style={{ display: "flex", gap: 8 }}>
        <input style={{ flex: 1 }} placeholder="Search plugins" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="sa-btn sa-btn-ghost" onClick={() => void bundles.reload()}><RefreshCw size={14} /> Refresh</button>
      </div>
      <Notice change={msg?.c ?? null} name={msg?.name} onDismiss={() => setMsg(null)} />
      {bundles.loading && !bundles.data && <Busy text="Loading plugins…" />}
      {bundles.error && <Err msg={bundles.error} onRetry={() => void bundles.reload()} />}
      {bundles.data && list.length === 0 && <div className="sa-hmuted">No plugins match.</div>}
      {list.map((b) => (
        <div key={b.name} className="sa-hrow">
          <div className="grow">
            <div style={{ fontWeight: 600 }}>{bundleTitle(b)} {b.version && <span className="sa-hmuted">v{b.version}</span>}</div>
            <div className="sa-hmuted">{bundleDesc(b)}</div>
            <div className="sa-hmuted">{b.availability === "missing" ? "Not installed" : b.enabled ? "Enabled" : "Available"}{b.optional ? " · Experimental" : ""}</div>
          </div>
          <button className="sa-btn sa-btn-primary" disabled={busy === b.name || !!b.readOnlyReason || (b.availability === "missing" && !b.installTarget)} onClick={() => act(b)}>
            {busy === b.name ? <Loader2 size={14} className="animate-spin" /> : b.enabled ? <Check size={14} /> : <Download size={14} />}{" "}
            {b.availability === "missing" ? "Install" : b.enabled ? "Disable" : "Enable"}
          </button>
        </div>
      ))}
    </>
  );
}

function Browse() {
  const idx = useHarness<{ url: string; title?: LText; description?: LText; error?: string }[]>("pluginMarket/listIndexes");
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState<{ c: Change; name?: string } | null>(null);
  const enableMarket = async () => {
    setNote({ c: await change("pluginManager/setBundleEnabled", { name: MARKET_BUNDLE, enabled: true }), name: "Plugin market" });
    await idx.reload();
  };
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>Browse other plugins</div>
          <div className="sa-hmuted">Find plugins in the plugin market, or add one by package name, Git address or local path</div>
        </div>
        <button className="sa-btn sa-btn-primary" onClick={() => setAdding(!adding)}><Plus size={14} /> Add plugin</button>
      </div>
      {adding && <AddPlugin onClose={() => setAdding(false)} onDone={(c) => setNote({ c, name: c.bundle ?? c.target })} />}
      <Notice change={note?.c ?? null} name={note?.name} onDismiss={() => setNote(null)} />
      {idx.loading && !idx.data && <Busy text="Loading plugin market…" />}
      {idx.data ? (
        <>
          {/* An empty index list is a valid state: MarketBrowse then offers to add the first source. */}
          <MarketBrowse indexes={idx.data} reloadIndexes={() => void idx.reload()} />
          {idx.data.length === 0 && <LocalCatalog />}
        </>
      ) : !idx.loading && (
        <>
          <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch" }}>
            <b>Plugin market unavailable</b>
            <div className="sa-hmuted">
              The plugin market is an experimental plugin that is not running on this harness.
              {idx.error ? ` (${idx.error})` : ""} Showing the plugins this DSH ships or can install on demand instead.
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="sa-btn sa-btn-primary" onClick={enableMarket}><Sparkles size={14} /> Enable plugin market</button>
              <button className="sa-btn sa-btn-ghost" onClick={() => void idx.reload()}><RefreshCw size={14} /> Retry</button>
            </div>
          </div>
          <LocalCatalog />
        </>
      )}
    </>
  );
}

/* ───────── create ───────── */
const KINDS = [
  { id: "sidebar", label: "Left sidebar entry", prompt: "Create a DSH plugin with a left sidebar entry." },
  { id: "conversation", label: "Conversation view", prompt: "Create a DSH conversation view plugin." },
  { id: "rightbar", label: "Right sidebar entry", prompt: "Create a DSH plugin with a right sidebar entry." },
];
function Create() {
  const [kind, setKind] = useState(KINDS[0].id);
  const [prompt, setPrompt] = useState(KINDS[0].prompt);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const pick = (id: string) => { setKind(id); setPrompt(KINDS.find((k) => k.id === id)!.prompt); };
  const start = async () => {
    setBusy(true); setErr(null); setDone(null);
    const c = await harness<{ sessionId: string }>("session/create", { request: {} });
    if (!c.ok) { setBusy(false); return setErr(c.error.message); }
    const p = await harness("session/prompt", { request: { requestId: rid(), sessionId: c.value.sessionId, mode: "queue", content: [{ type: "text", text: prompt }] } });
    setBusy(false);
    if (!p.ok) return setErr(`Session ${c.value.sessionId} created, but the prompt failed: ${p.error.message}`);
    setDone(c.value.sessionId);
  };
  return (
    <>
      <div>
        <div style={{ fontWeight: 600, fontSize: 16 }}>Create your plugin</div>
        <div className="sa-hmuted">Describe the plugin you want and the agent will build it in a new session</div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {KINDS.map((k) => (
          <button key={k.id} className={`sa-btn ${kind === k.id ? "sa-btn-primary" : "sa-btn-ghost"}`} onClick={() => pick(k.id)}>{k.label}</button>
        ))}
      </div>
      <textarea rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="Plugin request" />
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sa-btn sa-btn-primary" disabled={busy || !prompt.trim()} onClick={start}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} Start in a new session
        </button>
      </div>
      {err && <Err msg={err} />}
      {done && <div className="sa-hrow"><Check size={14} /><div className="grow">Session started ({done}). Open it from the sessions list to follow the agent.</div></div>}
    </>
  );
}

export default function PluginsPanel({ section }: { section?: string }) {
  return (
    <div className="sa-hpanel-body">
      {section === "browse" ? <Browse /> : section === "create" ? <Create /> : <Installed />}
    </div>
  );
}
