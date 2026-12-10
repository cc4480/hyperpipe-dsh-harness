"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Download, Eye, EyeOff, KeyRound, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { harness, useHarness } from "./useHarness";

/* ---------- types ---------- */
type NsView = { ns: string; value: Record<string, any>; user: Record<string, any>; revision: number; schema?: any };
type Describe = { writable: boolean; namespaces: NsView[] };
type Provider = {
  provider: string;
  displayName: string;
  settingsNs: string;
  settingsPath: string[];
  declared?: boolean;
  defaultBaseURL?: string;
  baseURLEnv?: string[];
  nativeAuth?: { env: string[]; oauth: boolean };
};
type Cred = { configured: boolean; writable: boolean };
type Model = Record<string, any> & { id: string };
type Op = { op: "set"; path: string[]; value: unknown } | { op: "unset"; path: string[] };

const PROTOCOLS: [string, string][] = [
  ["openai-completions", "OpenAI Chat Completions"],
  ["openai-responses", "OpenAI Responses"],
  ["anthropic-messages", "Anthropic Messages"],
  ["google-generative-ai", "Gemini API"],
];
const RETRY_CODES: [string, string][] = [
  ["EMPTY_RESPONSE", "Empty response"],
  ["INVALID_TOOL_ARGUMENTS", "Invalid tool arguments"],
  ["RATE_LIMIT", "Rate limited"],
  ["SERVER", "Server error"],
  ["TIMEOUT", "Timeout"],
  ["TRANSPORT", "Network error"],
  ["STREAM_CLOSED", "Stream closed early"],
  ["MALFORMED_RESPONSE", "Malformed response"],
  ["QUOTA", "Quota exceeded"],
];
const LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
const ROUTE_RE = /^[a-z][a-z0-9-]*$/;
const PI = "llm-pi-ai";

/**
 * Curated quick-add providers. Credential refs come from deriveKeyRef(id), so
 * `qwen` stores QWEN_API_KEY and `opencode` stores OPENCODE_API_KEY. Templates
 * never carry keys of their own: the editor's single KeyInput handles them.
 */
type ProviderTemplate = {
  id: string;
  label: string;
  displayName: string;
  protocol: string;
  baseURL: string;
  baseURLHint?: string;
  models: string[];
};
const PROVIDER_TEMPLATES: ProviderTemplate[] = [
  {
    id: "qwen",
    label: "Add Qwen provider",
    displayName: "Qwen (DashScope)",
    protocol: "openai-completions",
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    baseURLHint: "Outside mainland China, use the international endpoint https://dashscope-intl.aliyuncs.com/compatible-mode/v1.",
    models: ["qwen-max", "qwen-plus", "qwen-turbo", "qwen3-coder-plus", "qwen-vl-max", "qwq-plus"],
  },
  {
    id: "opencode",
    label: "Use OpenCode free models",
    displayName: "OpenCode Free",
    protocol: "openai-completions",
    baseURL: "https://opencode.ai/inference/openai/v1",
    models: [
      "subq-savant-1.4-free",
      "muse-ember-1.1-free",
      "seaglass-alpha-free",
      "tidepool-alpha-free",
      "hy4-flash-free",
      "iceman-free",
      "flint-40b-free",
      "deepseek-v4.1-flash-free",
      "nemotron-3.5-super-vl-free",
      "mimo-v2.6-flash-free",
      "nemotron-3.5-lightning-free",
      "big-pickle",
    ],
  },
];
const templateFor = (id: string) => PROVIDER_TEMPLATES.find((t) => t.id === id);

/* ---------- helpers ---------- */
const deriveKeyRef = (p: string) => `${p.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_API_KEY`;
const isRec = (v: unknown): v is Record<string, any> => typeof v === "object" && v !== null && !Array.isArray(v);
const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const getPath = (root: any, path: string[]) => path.reduce((o, k) => (isRec(o) ? o[k] : undefined), root);
function pathOps(base: string[], before: unknown, after: Record<string, any>): Op[] {
  const prev = isRec(before) ? before : {};
  const ops: Op[] = [];
  for (const [k, v] of Object.entries(after)) {
    const p = prev[k];
    if (JSON.stringify(p) === JSON.stringify(v)) continue;
    if (isRec(v) && (p === undefined || isRec(p))) ops.push(...pathOps([...base, k], p, v));
    else ops.push({ op: "set", path: [...base, k], value: v });
  }
  for (const k of Object.keys(prev)) if (!(k in after)) ops.push({ op: "unset", path: [...base, k] });
  return ops;
}
/** "131072", "256K", "1M" -> number; "" -> undefined; invalid -> null. */
function parseCap(s: string): number | undefined | null {
  const t = s.trim().toUpperCase();
  if (!t) return undefined;
  const m = /^(\d+(?:\.\d+)?)([KM]?)$/.exec(t);
  if (!m) return null;
  const n = Math.round(parseFloat(m[1]) * (m[2] === "K" ? 1000 : m[2] === "M" ? 1000 * 1000 : 1));
  return n > 0 ? n : null;
}
const isHttp = (u: string) => {
  try {
    const x = new URL(u);
    return x.protocol === "http:" || x.protocol === "https:";
  } catch {
    return false;
  }
};

/* ---------- tiny UI ---------- */
const errStyle = { color: "#ff8a8a", fontSize: 12 } as const;
function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 12, opacity: 0.8 }}>{label}</span>
      {children}
      {hint ? <span className="sa-hmuted">{hint}</span> : null}
    </label>
  );
}
function Fold({ title, children, open: o = false }: { title: string; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(o);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <button type="button" className="sa-btn sa-btn-ghost" style={{ alignSelf: "flex-start" }} onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />} {title}
      </button>
      {open ? <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingLeft: 8 }}>{children}</div> : null}
    </div>
  );
}

/* ---------- API key control (never displays stored values) ---------- */
function KeyInput(props: {
  value: string;
  onChange: (v: string) => void;
  configured: boolean;
  removed: boolean;
  onClear: () => void;
  onUndoClear: () => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [show, setShow] = useState(false);
  const { value, configured, removed } = props;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", gap: 6 }}>
        <input
          style={{ flex: 1 }}
          type={show ? "text" : "password"}
          autoComplete="off"
          spellCheck={false}
          value={value}
          disabled={props.disabled || removed}
          placeholder={configured ? "Enter a new API key" : (props.placeholder ?? "Enter your API key")}
          aria-label="API key"
          onChange={(e) => props.onChange(e.target.value)}
        />
        <button type="button" className="sa-btn sa-btn-ghost" aria-label={show ? "Hide secret" : "Show secret"} onClick={() => setShow(!show)}>
          {show ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
        {configured && !removed ? (
          <button type="button" className="sa-btn sa-btn-ghost" disabled={props.disabled} onClick={props.onClear}>
            <Trash2 size={13} /> Clear API key
          </button>
        ) : null}
        {removed ? (
          <button type="button" className="sa-btn sa-btn-ghost" onClick={props.onUndoClear}>
            Undo
          </button>
        ) : null}
      </div>
      <span className="sa-hmuted">
        {removed
          ? "Apply to clear the saved API key and use environment authentication."
          : configured
            ? "API key configured. Leave the field empty to keep the stored one."
            : "API key missing. Saved credentials are used first; environment variables are the fallback."}
      </span>
    </div>
  );
}

/* ---------- model list editor ---------- */
function ModelEditor(props: {
  models: Model[];
  onChange: (m: Model[]) => void;
  layout: "deepseek" | "pi-ai";
  disabled?: boolean;
  errors: Map<number, string>;
}) {
  const { models, layout, disabled } = props;
  const inputKey = layout === "deepseek" ? "inputModalities" : "input";
  const upd = (i: number, patch: Record<string, any>) => {
    const next = models.map((m, j) => (j === i ? { ...m, ...patch } : m));
    for (const k of Object.keys(patch)) if (patch[k] === undefined) delete next[i][k];
    props.onChange(next);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {models.length === 0 ? <div className="sa-hmuted">No models will be shown in the selector. Unlisted IDs can still be sent directly.</div> : null}
      {models.map((m, i) => (
        <ModelRow key={i} m={m} i={i} inputKey={inputKey} layout={layout} disabled={disabled} error={props.errors.get(i)} upd={upd} remove={() => props.onChange(models.filter((_, j) => j !== i))} />
      ))}
    </div>
  );
}

function ModelRow(props: {
  m: Model;
  i: number;
  inputKey: string;
  layout: "deepseek" | "pi-ai";
  disabled?: boolean;
  error?: string;
  upd: (i: number, p: Record<string, any>) => void;
  remove: () => void;
}) {
  const { m, i, inputKey, layout, disabled, upd } = props;
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState(m.contextWindow != null ? String(m.contextWindow) : "");
  const [max, setMax] = useState(m.maxTokens != null ? String(m.maxTokens) : "");
  // Rows are keyed by position, so after a deletion this instance can receive
  // another model. Reload the cached capacity text when the row's identity
  // changes, or the fields would keep showing the previous model's numbers.
  const rowId = useRef(m.id);
  useEffect(() => {
    if (rowId.current === m.id) return;
    rowId.current = m.id;
    setCtx(m.contextWindow != null ? String(m.contextWindow) : "");
    setMax(m.maxTokens != null ? String(m.maxTokens) : "");
  }, [m.id, m.contextWindow, m.maxTokens]);
  const inputs: string[] = m[inputKey] ?? ["text"];
  const re = m.reasoningEfforts;
  const reMode = re === false ? "off" : isRec(re) ? "custom" : "default";
  const levels = isRec(re) ? Object.entries(re) : [];
  const capBad = (s: string) => parseCap(s) === null;
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
        <Field label="Model ID">
          <input value={m.id} disabled={disabled} aria-label="Model ID" onChange={(e) => upd(i, { id: e.target.value })} />
        </Field>
        <Field label="Display name">
          <input value={m.name ?? ""} disabled={disabled} placeholder="Uses the model ID when empty" onChange={(e) => upd(i, { name: e.target.value || undefined })} />
        </Field>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />} Model options
        </button>
        <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled} onClick={props.remove} aria-label="Delete model">
          <Trash2 size={13} /> Delete model
        </button>
      </div>
      {props.error ? <div style={errStyle}>{props.error}</div> : null}
      {open ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Field label="Context window">
              <input
                value={ctx}
                disabled={disabled}
                placeholder="Uses the provider default"
                onChange={(e) => {
                  setCtx(e.target.value);
                  const v = parseCap(e.target.value);
                  if (v !== null) upd(i, { contextWindow: v });
                }}
              />
              {capBad(ctx) ? <span style={errStyle}>Must be a positive count, like 131072, 256K, or 1M.</span> : null}
            </Field>
            <Field label="Max output tokens">
              <input
                value={max}
                disabled={disabled}
                placeholder="Uses the provider default"
                onChange={(e) => {
                  setMax(e.target.value);
                  const v = parseCap(e.target.value);
                  if (v !== null) upd(i, { maxTokens: v });
                }}
              />
              {capBad(max) ? <span style={errStyle}>Must be a positive count, like 8192, 64K, or 1M.</span> : null}
            </Field>
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <span style={{ fontSize: 12, opacity: 0.8 }}>Input types</span>
            {(["text", "image"] as const).map((t) => (
              <label key={t} style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={inputs.includes(t)}
                  onChange={(e) => {
                    const next = e.target.checked ? [...new Set([...inputs, t])] : inputs.filter((x) => x !== t);
                    upd(i, { [inputKey]: next.length ? next : ["text"] });
                  }}
                />
                {t === "text" ? "Text" : "Image"}
              </label>
            ))}
          </div>
          {layout === "pi-ai" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 12, opacity: 0.8 }}>Reasoning levels</span>
                <select
                  value={reMode}
                  disabled={disabled}
                  onChange={(e) => upd(i, { reasoningEfforts: e.target.value === "default" ? undefined : e.target.value === "off" ? false : { low: "low", medium: "medium", high: "high" } })}
                >
                  <option value="default">Provider default</option>
                  <option value="off">Not supported</option>
                  <option value="custom">Custom levels</option>
                </select>
              </div>
              {reMode === "custom" ? (
                <>
                  <div className="sa-hmuted">The API value is sent in the request&apos;s reasoning-effort field. It defaults to the level name. &quot;off&quot; needs no value.</div>
                  {levels.map(([lvl, val], li) => (
                    <div key={li} style={{ display: "flex", gap: 6 }}>
                      <input
                        list="sa-model-levels"
                        defaultValue={lvl}
                        disabled={disabled}
                        aria-label="Level"
                        onBlur={(e) => {
                          const n = e.target.value.trim();
                          if (!n || n === lvl) return;
                          upd(i, { reasoningEfforts: Object.fromEntries(levels.map(([k, v]) => (k === lvl ? [n, v] : [k, v]))) });
                        }}
                      />
                      <input
                        value={val ?? ""}
                        disabled={disabled || lvl === "off"}
                        aria-label="API value"
                        placeholder={lvl === "off" ? "Turns reasoning off" : "API value"}
                        onChange={(e) => upd(i, { reasoningEfforts: { ...re, [lvl]: lvl === "off" ? null : e.target.value } })}
                      />
                      <button
                        type="button"
                        className="sa-btn sa-btn-ghost"
                        disabled={disabled}
                        aria-label="Delete level"
                        onClick={() => {
                          const { [lvl]: _drop, ...rest } = re;
                          void _drop;
                          upd(i, { reasoningEfforts: Object.keys(rest).length ? rest : undefined });
                        }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  <datalist id="sa-model-levels">
                    {LEVELS.map((l) => (
                      <option key={l} value={l} />
                    ))}
                  </datalist>
                  <button
                    type="button"
                    className="sa-btn sa-btn-ghost"
                    style={{ alignSelf: "flex-start" }}
                    disabled={disabled}
                    onClick={() => {
                      const free = LEVELS.find((l) => !(l in re)) ?? `level-${levels.length + 1}`;
                      upd(i, { reasoningEfforts: { ...re, [free]: free === "off" ? null : free } });
                    }}
                  >
                    <Plus size={13} /> Add level
                  </button>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function validateModels(models: Model[]): Map<number, string> {
  const errs = new Map<number, string>();
  const seen = new Set<string>();
  models.forEach((m, i) => {
    const id = (m.id ?? "").trim();
    if (!id) errs.set(i, "Model ID is required.");
    else if (seen.has(id)) errs.set(i, "Model ID must be unique.");
    else {
      if (m.name !== undefined && !String(m.name).trim()) errs.set(i, "Display name cannot be empty.");
      seen.add(id);
    }
    if (m.contextWindow !== undefined && (!Number.isInteger(m.contextWindow) || m.contextWindow <= 0)) errs.set(i, "Context window must be a positive whole number.");
    if (m.maxTokens !== undefined && (!Number.isInteger(m.maxTokens) || m.maxTokens <= 0)) errs.set(i, "Max output tokens must be a positive whole number.");
    if (isRec(m.reasoningEfforts)) {
      for (const [k, v] of Object.entries(m.reasoningEfforts)) if (k !== "off" && !String(v ?? "").trim()) errs.set(i, "Every level besides off needs an API value.");
    }
  });
  return errs;
}

/* ---------- fetch available models ---------- */
function FetchDialog(props: { found: Model[]; selected: Set<string>; onClose: () => void; onAdopt: (ids: Set<string>) => void }) {
  const [sel, setSel] = useState(new Set(props.selected));
  const [q, setQ] = useState("");
  const shown = props.found.filter((m) => (m.id + (m.name ?? "")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
      <strong style={{ fontSize: 13 }}>Choose models</strong>
      <span className="sa-hmuted">These are the models this provider has available. Checked models make up the list.</span>
      <input placeholder="Search models" value={q} onChange={(e) => setQ(e.target.value)} />
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setSel(new Set(shown.map((m) => m.id).concat([...sel])))}>
          Select all
        </button>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setSel(new Set([...sel].filter((id) => !shown.some((m) => m.id === id))))}>
          Deselect all
        </button>
      </div>
      <div style={{ maxHeight: 240, overflow: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
        {shown.length === 0 ? <span className="sa-hmuted">No matching models.</span> : null}
        {shown.map((m) => (
          <label key={m.id} style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={sel.has(m.id)}
              onChange={(e) => {
                const n = new Set(sel);
                if (e.target.checked) n.add(m.id);
                else n.delete(m.id);
                setSel(n);
              }}
            />
            <span>{m.name && m.name !== m.id ? `${m.name} ` : ""}</span>
            <span className="sa-hmuted">{m.id}</span>
          </label>
        ))}
      </div>
      {sel.size === 0 ? <span style={errStyle}>Keep at least one model checked.</span> : null}
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={props.onClose}>
          Cancel
        </button>
        <button type="button" className="sa-btn sa-btn-primary" disabled={sel.size === 0} onClick={() => props.onAdopt(sel)}>
          Update list
        </button>
      </div>
    </div>
  );
}

/* ---------- retry policy ---------- */
function RetryEditor({ policy, onChange, disabled }: { policy: any; onChange: (p: any) => void; disabled?: boolean }) {
  const mode: string = policy?.mode ?? "default";
  const backoff = policy?.backoff ?? {};
  const setBackoff = (patch: Record<string, number | undefined>) => {
    const b = { ...backoff, ...patch };
    for (const k of Object.keys(b)) if (b[k] === undefined || Number.isNaN(b[k])) delete b[k];
    const next = { ...policy };
    if (Object.keys(b).length) next.backoff = b;
    else delete next.backoff;
    onChange(next);
  };
  const num = (v: string) => (v.trim() === "" ? undefined : Number(v));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Field label="Retry policy">
        <select
          value={mode}
          disabled={disabled}
          onChange={(e) => {
            const m = e.target.value;
            if (m === "default") onChange(undefined);
            else if (m === "always") onChange({ mode: "always", ...(policy?.backoff ? { backoff: policy.backoff } : {}) });
            else onChange({ mode: "normal", ...(policy?.backoff ? { backoff: policy.backoff } : {}) });
          }}
        >
          <option value="default">Default (Transient errors)</option>
          <option value="normal">Transient errors</option>
          <option value="always">All errors</option>
        </select>
      </Field>
      {mode === "always" ? <span className="sa-hmuted">Failed requests retry until they succeed or the turn is stopped.</span> : null}
      {mode === "normal" ? (
        <>
          <Field label="Max retries">
            <input type="number" min={0} disabled={disabled} value={policy.maxRetries ?? ""} placeholder="5" onChange={(e) => onChange({ ...policy, maxRetries: num(e.target.value) })} />
          </Field>
          <div>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Error codes</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {RETRY_CODES.map(([c, l]) => {
                const cur: string[] = policy.retryableCodes ?? ["EMPTY_RESPONSE", "INVALID_TOOL_ARGUMENTS", "RATE_LIMIT", "SERVER", "TIMEOUT", "TRANSPORT"];
                return (
                  <label key={c} style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={cur.includes(c)}
                      onChange={(e) => {
                        const next = e.target.checked ? [...cur, c] : cur.filter((x) => x !== c);
                        onChange({ ...policy, retryableCodes: next.length ? next : cur });
                      }}
                    />
                    {l}
                  </label>
                );
              })}
            </div>
          </div>
        </>
      ) : null}
      {mode !== "default" ? (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Field label="Initial delay (ms)">
            <input type="number" min={1} disabled={disabled} value={backoff.initialDelayMs ?? ""} placeholder="500" onChange={(e) => setBackoff({ initialDelayMs: num(e.target.value) })} />
          </Field>
          <Field label="Max delay (ms)">
            <input type="number" min={1} disabled={disabled} value={backoff.maxDelayMs ?? ""} placeholder="10000" onChange={(e) => setBackoff({ maxDelayMs: num(e.target.value) })} />
          </Field>
          <Field label="Jitter ratio">
            <input type="number" min={0} max={1} step={0.05} disabled={disabled} value={backoff.jitterRatio ?? ""} placeholder="0.1" onChange={(e) => setBackoff({ jitterRatio: num(e.target.value) })} />
          </Field>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- provider editor (existing provider) ---------- */
function ProviderEditor(props: {
  entry: Provider;
  ns: NsView;
  cred?: Cred;
  keyRef: string;
  writable: boolean;
  onClose: (changed: boolean) => void;
}) {
  const { entry, ns, writable } = props;
  const layout: "deepseek" | "pi-ai" = ns.ns.startsWith(PI) ? "pi-ai" : "deepseek";
  const template = templateFor(entry.provider);
  const original = useMemo(() => clone(getPath(ns.user, entry.settingsPath)), [ns, entry.settingsPath]);
  const [draft, setDraft] = useState<Record<string, any>>(() => clone(isRec(original) ? original : {}));
  const [revision, setRevision] = useState(ns.revision);
  const [keyDraft, setKeyDraft] = useState("");
  const [keyRemoved, setKeyRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const [fetchState, setFetchState] = useState<{ status: "idle" | "loading" | "open"; found: Model[] }>({ status: "idle", found: [] });
  const isAccount = entry.provider === "deepseek-account";
  const baseUrl: string = draft.baseURL ?? "";
  const baseBad = baseUrl.length > 0 && !isHttp(baseUrl.trim());
  const customized = Array.isArray(draft.models);
  const inherited: Model[] = useMemo(() => {
    const profile = getPath(ns.value, entry.settingsPath);
    return clone(isRec(profile) && Array.isArray(profile.models) ? profile.models : []);
  }, [ns, entry.settingsPath]);
  const models: Model[] = customized ? draft.models : [];
  const errors = useMemo(() => validateModels(models), [models]);
  const keyBad = /[\s\u0000-\u001f\u007f]/.test(keyDraft.trim());
  const disabled = !writable || busy;
  const setField = (k: string, v: unknown) =>
    setDraft((d) => {
      const n = { ...d };
      if (v === undefined || v === "") delete n[k];
      else n[k] = v;
      return n;
    });

  const seedModels = async (): Promise<Model[]> => {
    if (layout === "deepseek" || inherited.length > 0) return inherited;
    const r = await harness<any[]>("llm/discoverModels", { settingsNs: ns.ns, request: { provider: entry.provider } });
    if (!r.ok) return [];
    return r.value.map((m) => ({ id: m.id, ...(m.name ? { name: m.name } : {}), ...(m.contextWindow ? { contextWindow: m.contextWindow } : {}), ...(m.maxTokens ? { maxTokens: m.maxTokens } : {}), ...(m.inputModalities ? { input: m.inputModalities } : {}) }));
  };
  const addModel = async () => {
    const base = customized ? models : await seedModels();
    setField("models", [...base, { id: "" }]);
  };
  const restoreDefaults = () => setDraft((d) => {
    const n = { ...d };
    delete n.models;
    return n;
  });
  const fetchModels = async () => {
    setFetchState({ status: "loading", found: [] });
    setFail(null);
    const request: Record<string, unknown> = { provider: entry.provider };
    const discoverBase = baseUrl.trim() || template?.baseURL;
    if (discoverBase) request.baseURL = discoverBase;
    if (keyDraft.trim()) request.apiKey = keyDraft.trim();
    const r = await harness<any[]>("llm/discoverModels", { settingsNs: ns.ns, request });
    if (!r.ok) {
      setFail(r.error.message);
      setFetchState({ status: "idle", found: [] });
    } else if (r.value.length === 0) {
      setFail("The provider listed no models. Add them by hand.");
      setFetchState({ status: "idle", found: [] });
    } else {
      // A listing may repeat an id; the picker and the list hold each model once.
      const found = [...new Map(r.value.map((m) => [m.id, m])).values()];
      setFetchState({ status: "open", found: found.map((m) => ({ ...m, ...(m.inputModalities ? { input: m.inputModalities } : {}) })) });
    }
  };
  const adopt = (ids: Set<string>) => {
    const existing = new Map(models.map((m) => [m.id, m]));
    const next: Model[] = [];
    for (const f of fetchState.found) {
      if (!ids.has(f.id)) continue;
      const prev = existing.get(f.id);
      if (prev) next.push(prev);
      else {
        const m: Model = { id: f.id };
        if (f.name && f.name !== f.id) m.name = f.name;
        if (f.contextWindow) m.contextWindow = f.contextWindow;
        if (f.maxTokens) m.maxTokens = f.maxTokens;
        if (Array.isArray(f.input) && f.input.length) m.input = f.input;
        next.push(m);
      }
    }
    // A configured row the listing does not name is outside the picker: it
    // stays in the list rather than being silently dropped by an update.
    for (const m of models) if (!fetchState.found.some((f) => f.id === m.id)) next.push(m);
    setField("models", next);
    setFetchState({ status: "idle", found: [] });
  };

  const modelsOk = errors.size === 0;
  const ready = !baseBad && modelsOk && !keyBad;

  const apply = async () => {
    setBusy(true);
    setFail(null);
    try {
      const clean: Record<string, any> = clone(draft);
      if (Array.isArray(clean.models)) clean.models = clean.models.map((m: Model) => ({ ...m, id: m.id.trim() }));
      if (typeof clean.baseURL === "string") clean.baseURL = clean.baseURL.trim();
      if (layout === "pi-ai") {
        const storedProfile = getPath(ns.value, entry.settingsPath);
        const storedRef = isRec(storedProfile) ? storedProfile.apiKeyEnv : undefined;
        // A key typed for a route that names no reference would be stored where
        // nothing reads it: record the conventional reference when neither the
        // draft nor the composed layer names one.
        if (keyDraft.trim() && clean.apiKeyEnv === undefined && storedRef === undefined) clean.apiKeyEnv = props.keyRef;
        // Clearing the key of a route that authenticates natively restores
        // that path instead of leaving a dangling reference behind.
        if (keyRemoved && entry.nativeAuth && clean.apiKeyEnv === deriveKeyRef(entry.provider)) delete clean.apiKeyEnv;
      }
      const materialize = !isRec(original) && Object.keys(clean).length === 0 && entry.settingsPath.length > 0 && entry.declared === false;
      const ops: Op[] = materialize ? [{ op: "set", path: [...entry.settingsPath], value: {} }] : pathOps(entry.settingsPath, original, clean);
      // Settings first, then credentials: a settings conflict must not leave
      // the stored key already deleted with nothing applied.
      if (ops.length) {
        const r = await harness<NsView>("settings/mutate", { ns: ns.ns, ops, expectedRevision: revision });
        if (!r.ok) return setFail(r.error.code === "settings/conflict" ? "Someone else changed these settings while this card was open. Close it and reopen to edit the current values." : r.error.message);
        setRevision(r.value.revision);
      }
      if (keyRemoved) {
        const r = await harness("credentials/unset", { ref: props.keyRef });
        if (!r.ok) return setFail(r.error.message);
      }
      if (keyDraft.trim()) {
        const r = await harness("credentials/set", { ref: props.keyRef, value: keyDraft.trim() });
        if (!r.ok) return setFail(r.error.message);
      }
      setKeyDraft("");
      props.onClose(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 14 }}>
      {!isAccount ? (
        <Fold title="Authentication details" open>
          <KeyInput
            value={keyDraft}
            onChange={setKeyDraft}
            configured={!!props.cred?.configured}
            removed={keyRemoved}
            disabled={disabled || props.cred?.writable === false}
            onClear={() => {
              setKeyRemoved(true);
              setKeyDraft("");
            }}
            onUndoClear={() => setKeyRemoved(false)}
          />
          {keyBad ? <span style={errStyle}>This API key is not in a valid format. Please check it.</span> : null}
          {entry.nativeAuth?.env?.length ? <span className="sa-hmuted">Environment fallbacks, in order: {entry.nativeAuth.env.join(", ")}.</span> : null}
        </Fold>
      ) : (
        <span className="sa-hmuted">DeepSeek Account uses your signed-in account; no API key is needed.</span>
      )}
      <Fold title="Advanced settings">
        <Field label="Base URL" hint={entry.defaultBaseURL ? `Default: ${entry.defaultBaseURL}` : entry.baseURLEnv?.length ? `Provider endpoint configuration: ${entry.baseURLEnv.join(", ")}` : "No default endpoint"}>
          <input value={baseUrl} disabled={disabled} placeholder={entry.defaultBaseURL ?? ns.value.baseURL ?? ""} onChange={(e) => setField("baseURL", e.target.value)} />
          {baseBad ? <span style={errStyle}>Enter a valid HTTP or HTTPS URL.</span> : null}
        </Field>
        <RetryEditor policy={draft.retryPolicy} disabled={disabled} onChange={(p) => setField("retryPolicy", p)} />
      </Fold>
      <Fold title={`Models${customized ? " (customized)" : ""}`} open>
        {!customized ? <div className="sa-hmuted">Using every model in the built-in catalog. After you pick or add models, only the listed ones are offered.</div> : null}
        {customized ? <ModelEditor models={models} layout={layout} disabled={disabled} errors={errors} onChange={(m) => setField("models", m)} /> : null}
        {fetchState.status === "open" ? (
          <FetchDialog found={fetchState.found} selected={new Set(models.map((m) => m.id))} onClose={() => setFetchState({ status: "idle", found: [] })} onAdopt={adopt} />
        ) : null}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled} onClick={addModel}>
            <Plus size={13} /> Add model
          </button>
          {layout === "pi-ai" && ns.ns === PI ? (
            <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled || fetchState.status === "loading"} onClick={fetchModels}>
              <Download size={13} /> {fetchState.status === "loading" ? "Asking the provider…" : template ? "Discover models" : "Fetch available models"}
            </button>
          ) : null}
          {customized ? (
            <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled} onClick={restoreDefaults}>
              Restore defaults
            </button>
          ) : null}
        </div>
      </Fold>
      {fail ? (
        <div style={errStyle} role="alert">
          {fail}
        </div>
      ) : null}
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={() => props.onClose(false)}>
          Cancel
        </button>
        <button type="button" className="sa-btn sa-btn-primary" disabled={disabled || !ready} onClick={apply}>
          {busy ? "Applying…" : "Apply"}
        </button>
      </div>
    </div>
  );
}

/* ---------- add provider ---------- */
function AddProvider(props: {
  directory: Provider[];
  piNs: NsView | undefined;
  writable: boolean;
  template?: ProviderTemplate;
  onClose: (changed: boolean) => void;
}) {
  const { piNs, writable, template } = props;
  const [mode, setMode] = useState<"catalog" | "custom">(template ? "custom" : "catalog");
  const declared = new Set(Object.keys(piNs?.user?.providers ?? {}));
  const catalog = props.directory.filter((p) => p.settingsNs === PI && !declared.has(p.provider));
  const [provider, setProvider] = useState(catalog[0]?.provider ?? "");
  const [route, setRoute] = useState(template?.id ?? "");
  const [displayName, setDisplayName] = useState(template?.displayName ?? "");
  const [protocol, setProtocol] = useState(template?.protocol ?? "openai-completions");
  const [baseURL, setBaseURL] = useState(template?.baseURL ?? "");
  const [models, setModels] = useState<Model[]>(() => (template ? template.models.map((id) => ({ id })) : []));
  const [keyDraft, setKeyDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const [fetchState, setFetchState] = useState<{ status: "idle" | "loading" | "open"; found: Model[] }>({ status: "idle", found: [] });
  const takenRoutes = new Set([...props.directory.map((p) => p.provider), ...declared]);
  const quick = template ?? templateFor(route);
  const routeInvalid = route.length > 0 && !ROUTE_RE.test(route);
  const routeTaken = takenRoutes.has(route);
  const baseBad = baseURL.length > 0 && !isHttp(baseURL.trim());
  const errors = validateModels(models);
  const keyBad = /[\s\u0000-\u001f\u007f]/.test(keyDraft.trim());
  const ready =
    mode === "catalog"
      ? !!provider && !keyBad
      : route.length > 0 && !routeInvalid && !routeTaken && baseURL.trim().length > 0 && !baseBad && models.length > 0 && errors.size === 0 && !keyBad;

  const fetchModels = async () => {
    const discoverBase = baseURL.trim() || quick?.baseURL;
    if (!discoverBase) return setFail("Enter the base URL first, then fetch.");
    setFetchState({ status: "loading", found: [] });
    setFail(null);
    const request: Record<string, unknown> = { baseURL: discoverBase, api: protocol };
    if (keyDraft.trim()) request.apiKey = keyDraft.trim();
    const r = await harness<any[]>("llm/discoverModels", { settingsNs: PI, request });
    if (!r.ok) {
      setFail(r.error.message);
      setFetchState({ status: "idle", found: [] });
    } else if (!r.value.length) {
      setFail("The provider listed no models. Add them by hand.");
      setFetchState({ status: "idle", found: [] });
    } else {
      const found = [...new Map(r.value.map((m) => [m.id, m])).values()];
      setFetchState({ status: "open", found: found.map((m) => ({ ...m, ...(m.inputModalities ? { input: m.inputModalities } : {}) })) });
    }
  };

  const create = async () => {
    if (!piNs) return;
    setBusy(true);
    setFail(null);
    try {
      const id = mode === "catalog" ? provider : route;
      const ref = deriveKeyRef(id);
      const storesKey = keyDraft.trim().length > 0;
      let profile: Record<string, any>;
      if (mode === "catalog") profile = storesKey ? { apiKeyEnv: ref } : {};
      else
        profile = {
          ...(displayName.trim() ? { displayName: displayName.trim() } : {}),
          ...(storesKey ? { apiKeyEnv: ref } : {}),
          api: protocol,
          baseURL: baseURL.trim(),
          models: models.map((m) => ({ ...m, id: m.id.trim() })),
        };
      const r = await harness("settings/mutate", { ns: PI, ops: [{ op: "set", path: ["providers", id], value: profile }], expectedRevision: piNs.revision });
      if (!r.ok) return setFail(r.error.code === "settings/conflict" ? "Someone else changed these settings. Close and reopen to retry." : r.error.message);
      if (storesKey) {
        const c = await harness("credentials/set", { ref, value: keyDraft.trim() });
        if (!c.ok) return setFail(c.error.message);
      }
      setKeyDraft("");
      props.onClose(true);
    } finally {
      setBusy(false);
    }
  };
  const disabled = !writable || busy;
  return (
    <div className="sa-hrow" style={{ flexDirection: "column", alignItems: "stretch", gap: 12 }}>
      <strong style={{ fontSize: 13 }}>Add model provider</strong>
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" className={`sa-btn ${mode === "catalog" ? "sa-btn-primary" : "sa-btn-ghost"}`} onClick={() => setMode("catalog")}>
          Third-party model provider
        </button>
        <button type="button" className={`sa-btn ${mode === "custom" ? "sa-btn-primary" : "sa-btn-ghost"}`} onClick={() => setMode("custom")}>
          Custom model API
        </button>
      </div>
      {mode === "catalog" ? (
        catalog.length === 0 ? (
          <span className="sa-hmuted">Every catalog provider is already configured.</span>
        ) : (
          <>
            <span className="sa-hmuted">Pick OpenAI, Anthropic, Kimi, or another provider from the built-in catalog and enter its API key.</span>
            <Field label="Provider">
              <select value={provider} disabled={disabled} onChange={(e) => setProvider(e.target.value)}>
                {catalog.map((p) => (
                  <option key={p.provider} value={p.provider}>
                    {p.displayName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="API key">
              <KeyInput value={keyDraft} onChange={setKeyDraft} configured={false} removed={false} onClear={() => {}} onUndoClear={() => {}} disabled={disabled} />
            </Field>
            {keyBad ? <span style={errStyle}>This API key is not in a valid format. Please check it.</span> : null}
          </>
        )
      ) : (
        <>
          <span className="sa-hmuted">Connect a relay, a self-hosted server, or any other OpenAI-, Anthropic-, or Gemini-compatible endpoint by its base URL, protocol, and models.</span>
          <Field label="Provider ID" hint="Lowercase identifier, starting with a letter, that uniquely names this provider in requests and as its credential name.">
            <input value={route} disabled={disabled} onChange={(e) => setRoute(e.target.value)} />
            {routeInvalid ? <span style={errStyle}>Start with a lowercase letter; then lowercase letters, digits, and dashes.</span> : null}
            {routeTaken ? <span style={errStyle}>A provider already uses this ID.</span> : null}
          </Field>
          <Field label="Display name">
            <input value={displayName} disabled={disabled} onChange={(e) => setDisplayName(e.target.value)} />
          </Field>
          <Field label="API protocol">
            <select value={protocol} disabled={disabled} onChange={(e) => setProtocol(e.target.value)}>
              {PROTOCOLS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Base URL" hint={quick?.baseURLHint}>
            <input
              value={baseURL}
              disabled={disabled}
              placeholder={protocol === "anthropic-messages" ? "https://gateway.example" : protocol === "google-generative-ai" ? "https://gateway.example/v1beta" : "https://gateway.example/v1"}
              onChange={(e) => setBaseURL(e.target.value)}
            />
            {baseBad ? <span style={errStyle}>Enter a valid HTTP or HTTPS URL.</span> : null}
          </Field>
          <Field label="API key">
            <KeyInput value={keyDraft} onChange={setKeyDraft} configured={false} removed={false} onClear={() => {}} onUndoClear={() => {}} disabled={disabled} placeholder="Leave blank if this provider authenticates another way" />
          </Field>
          {keyBad ? <span style={errStyle}>This API key is not in a valid format. Please check it.</span> : null}
          <ModelEditor models={models} layout="pi-ai" disabled={disabled} errors={errors} onChange={setModels} />
          {fetchState.status === "open" ? (
            <FetchDialog
              found={fetchState.found}
              selected={new Set(models.map((m) => m.id))}
              onClose={() => setFetchState({ status: "idle", found: [] })}
              onAdopt={(ids) => {
                const keep = new Map(models.map((m) => [m.id, m]));
                const next = fetchState.found
                  .filter((f) => ids.has(f.id))
                  .map((f) => keep.get(f.id) ?? { id: f.id, ...(f.name && f.name !== f.id ? { name: f.name } : {}), ...(f.contextWindow ? { contextWindow: f.contextWindow } : {}), ...(f.maxTokens ? { maxTokens: f.maxTokens } : {}), ...(Array.isArray(f.input) && f.input.length ? { input: f.input } : {}) });
                // Rows the listing does not name stay: they were typed or
                // templated here and the picker never showed them.
                for (const m of models) if (!fetchState.found.some((f) => f.id === m.id)) next.push(m);
                setModels(next);
                setFetchState({ status: "idle", found: [] });
              }}
            />
          ) : null}
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled} onClick={() => setModels([...models, { id: "" }])}>
              <Plus size={13} /> Add model
            </button>
            <button type="button" className="sa-btn sa-btn-ghost" disabled={disabled || fetchState.status === "loading"} onClick={fetchModels}>
              <Download size={13} /> {fetchState.status === "loading" ? "Asking the provider…" : quick ? "Discover models" : "Fetch available models"}
            </button>
          </div>
          {models.length === 0 ? <span className="sa-hmuted">A custom provider needs at least one model.</span> : null}
        </>
      )}
      {fail ? (
        <div style={errStyle} role="alert">
          {fail}
        </div>
      ) : null}
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={() => props.onClose(false)}>
          Cancel
        </button>
        <button
          type="button"
          className="sa-btn sa-btn-primary"
          disabled={disabled || !ready || (mode === "catalog" && catalog.length === 0)}
          onClick={create}
        >
          {busy ? "Creating…" : mode === "custom" ? "Create provider" : "Apply"}
        </button>
      </div>
    </div>
  );
}

/* ---------- panel ---------- */
export default function SettingsModels(_: { section?: string }) {
  const desc = useHarness<Describe>("settings/describe", {});
  const dir = useHarness<Provider[]>("llm/listConfigurableProviders", {});
  const reg = useHarness<{ id: string; name: string }[]>("llm/listProviders", {});
  const [creds, setCreds] = useState<Record<string, Cred>>({});
  const [credErr, setCredErr] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [template, setTemplate] = useState<ProviderTemplate | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const nsMap = useMemo(() => new Map((desc.data?.namespaces ?? []).map((n) => [n.ns, n])), [desc.data]);
  const writable = desc.data?.writable !== false;

  const keyRefOf = useCallback(
    (p: Provider) => {
      const ns = nsMap.get(p.settingsNs);
      const profile = getPath(ns?.value, p.settingsPath);
      const named = isRec(profile) ? profile.apiKeyEnv : undefined;
      return typeof named === "string" && named ? named : deriveKeyRef(p.provider);
    },
    [nsMap],
  );

  const rows = useMemo(() => {
    const all = dir.data ?? [];
    return all.filter((p) => {
      if (p.settingsPath.length === 0) return true;
      const user = getPath(nsMap.get(p.settingsNs)?.user, p.settingsPath);
      return user !== undefined;
    });
  }, [dir.data, nsMap]);

  const loadCreds = useCallback(async () => {
    const refs = [...new Set((dir.data ?? []).filter((p) => p.provider !== "deepseek-account").map((p) => keyRefOf(p)))].slice(0, 64);
    if (!refs.length) return;
    const r = await harness<Record<string, Cred>>("credentials/describe", { refs });
    if (r.ok) {
      setCreds(r.value);
      setCredErr(null);
    } else setCredErr(r.error.message);
  }, [dir.data, keyRefOf]);
  useEffect(() => {
    void loadCreds();
  }, [loadCreds]);

  const reloadAll = () => {
    desc.reload();
    dir.reload();
    reg.reload();
  };
  const closed = (changed: boolean, msg?: string) => {
    setEditing(null);
    setAdding(false);
    setTemplate(null);
    if (changed) {
      setNotice(msg ?? "Saved.");
      reloadAll();
    }
  };

  const remove = async (p: Provider) => {
    const ref = keyRefOf(p);
    const hasKey = creds[ref]?.configured;
    if (!window.confirm(`Delete ${p.displayName}?\n\n${hasKey ? "This removes its configuration and stored API key." : "This removes its configuration."}`)) return;
    setError(null);
    const ns = nsMap.get(p.settingsNs);
    const r = await harness("settings/mutate", { ns: p.settingsNs, ops: [{ op: "unset", path: p.settingsPath }], expectedRevision: ns?.revision });
    if (!r.ok) return setError(r.error.message);
    if (hasKey) {
      const c = await harness("credentials/unset", { ref });
      if (!c.ok) setError(c.error.message);
    }
    setNotice(`Deleted ${p.displayName}.`);
    reloadAll();
  };

  if ((desc.loading && !desc.data) || (dir.loading && !dir.data)) return <div className="sa-hpanel-body sa-hmuted">Loading the provider directory…</div>;
  if (desc.error || dir.error)
    return (
      <div className="sa-hpanel-body">
        <div className="sa-hrow" style={{ color: "#ff8a8a" }}>
          <div className="grow">Loading the provider directory failed: {desc.error ?? dir.error}</div>
          <button className="sa-btn sa-btn-ghost" onClick={reloadAll}>
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      </div>
    );

  const active = new Set((reg.data ?? []).map((r) => r.id));
  return (
    <div className="sa-hpanel-body">
      <div className="sa-hmuted">Enter your API keys to use models from the following providers.</div>
      {!writable ? <div className="sa-hmuted">The settings document is read-only in this deployment.</div> : null}
      {credErr ? <div style={errStyle}>Could not read credential status: {credErr}</div> : null}
      {notice ? (
        <div className="sa-hrow" role="status">
          <div className="grow">{notice}</div>
          <button className="sa-btn sa-btn-ghost" onClick={() => setNotice(null)}>
            <X size={13} />
          </button>
        </div>
      ) : null}
      {error ? (
        <div className="sa-hrow" style={{ color: "#ff8a8a" }} role="alert">
          <div className="grow">{error}</div>
          <button className="sa-btn sa-btn-ghost" onClick={() => setError(null)}>
            <X size={13} />
          </button>
        </div>
      ) : null}

      {rows.map((p) => {
        const ns = nsMap.get(p.settingsNs);
        const ref = keyRefOf(p);
        const cred = creds[ref];
        const isAccount = p.provider === "deepseek-account";
        const isEditing = editing === p.provider;
        const status = isAccount ? (active.has(p.provider) ? "Signed in" : "Not signed in") : cred?.configured ? "API key configured" : "API key missing";
        return (
          <div key={p.provider} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="sa-hrow">
              <KeyRound size={15} style={{ opacity: 0.7 }} />
              <div className="grow">
                <div style={{ fontSize: 13 }}>
                  {p.displayName}
                  {p.settingsPath.length > 0 && p.declared !== false && !p.defaultBaseURL && !p.nativeAuth ? <span className="sa-hmuted"> · Custom</span> : null}
                </div>
                <div className="sa-hmuted">{status}</div>
              </div>
              <button className="sa-btn sa-btn-ghost" disabled={!ns} aria-label={`Edit ${p.displayName}`} onClick={() => setEditing(isEditing ? null : p.provider)}>
                <Pencil size={13} /> Edit
              </button>
              {p.settingsPath.length > 0 ? (
                <button className="sa-btn sa-btn-ghost" disabled={!writable} aria-label={`Delete ${p.displayName}`} onClick={() => remove(p)}>
                  <Trash2 size={13} /> Delete
                </button>
              ) : null}
            </div>
            {isEditing && ns ? (
              <ProviderEditor key={`${p.provider}:${ns.revision}`} entry={p} ns={ns} cred={cred} keyRef={ref} writable={writable} onClose={(c) => closed(c, `Saved ${p.displayName}.`)} />
            ) : null}
          </div>
        );
      })}

      {adding ? (
        <AddProvider
          key={template?.id ?? "custom"}
          directory={dir.data ?? []}
          piNs={nsMap.get(PI)}
          writable={writable}
          template={template ?? undefined}
          onClose={(c) => closed(c, "Saved provider.")}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="sa-hrow" style={{ flexWrap: "wrap" }}>
            <span className="sa-hmuted">Quick add</span>
            {PROVIDER_TEMPLATES.map((t) => (
              <button
                key={t.id}
                className="sa-btn sa-btn-ghost"
                disabled={!writable || !nsMap.get(PI)}
                onClick={() => {
                  setTemplate(t);
                  setAdding(true);
                }}
              >
                <Plus size={13} /> {t.label}
              </button>
            ))}
          </div>
          <div>
            <button
              className="sa-btn sa-btn-primary"
              disabled={!writable || !nsMap.get(PI)}
              onClick={() => {
                setTemplate(null);
                setAdding(true);
              }}
            >
              <Plus size={13} /> Add model provider
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
