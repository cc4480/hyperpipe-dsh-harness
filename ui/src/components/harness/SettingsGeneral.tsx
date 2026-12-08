"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Minus, Plus, RefreshCw } from "lucide-react";
import { harness, useHarness } from "./useHarness";

type NsView = { ns: string; value: Record<string, any>; user: Record<string, any>; revision: number; applies?: string };
type Describe = { writable: boolean; namespaces: NsView[] };
type Presets = { options: { value: string; name: string }[]; defaultPreset: string };

const LANGUAGES: [string, string][] = [
  ["en", "English"],
  ["zh", "中文"],
  ["ja", "日本語"],
  ["es", "Español"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["ru", "Русский"],
  ["pt", "Português"],
];
const PRESET_LABEL: Record<string, string> = {
  "read-only": "Read Only",
  "workspace-write": "Workspace Write",
  "danger-full-access": "Full Access",
};
const TRANSCRIPT: [string, string][] = [
  ["compact", "Compact"],
  ["standard", "Standard"],
  ["detailed", "Detailed"],
  ["verbose", "Verbose"],
];
const FONT_SPECS = {
  fontSize: { label: "Font size", desc: "Only affects conversation content", min: 10, max: 22, def: 14 },
  codeFontSize: { label: "Code font size", desc: "Used for code blocks, inline code, and tool output", min: 10, max: 16, def: 11 },
  terminalFontSize: { label: "Terminal font size", desc: "Used for the sidebar terminal", min: 10, max: 20, def: 13 },
} as const;
const FONT_FAMILIES = [
  ["textFontFamily", "Text font", "Used for conversation content. Separate fonts with commas; leave empty for the default"],
  ["codeFontFamily", "Code font", "Used for code blocks, inline code, and tool output. Separate fonts with commas; leave empty for the default"],
  ["terminalFontFamily", "Terminal font", "Used for the sidebar terminal. Separate fonts with commas; leave empty for the default"],
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3 style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 600, opacity: 0.85 }}>{title}</h3>
      {children}
    </section>
  );
}

function Row({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <div className="sa-hrow">
      <div className="grow">
        <div style={{ fontSize: 13 }}>{title}</div>
        {desc ? <div className="sa-hmuted">{desc}</div> : null}
      </div>
      {children}
    </div>
  );
}

function Segmented({ value, options, onChange, disabled }: { value: string; options: [string, string][]; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {options.map(([v, l]) => (
        <button key={v} type="button" disabled={disabled} className={`sa-btn ${value === v ? "sa-btn-primary" : "sa-btn-ghost"}`} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Switch({ checked, onChange, disabled, label }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        width: 38,
        height: 22,
        borderRadius: 11,
        border: "1px solid rgba(128,128,128,.4)",
        background: checked ? "var(--sa-signal, #3df5a3)" : "rgba(128,128,128,.25)",
        position: "relative",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span style={{ position: "absolute", top: 2, left: checked ? 18 : 2, width: 16, height: 16, borderRadius: 8, background: "#fff", transition: "left .12s" }} />
    </button>
  );
}

function FontFamilyInput({ value, onCommit, disabled }: { value: string; onCommit: (v: string) => void; disabled?: boolean }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => {
    const norm = v
      .split(",")
      .map((s) => s.replace(/["'\\<>\u0000-\u001f\u007f]/g, "").trim())
      .filter(Boolean)
      .join(", ");
    setV(norm);
    if (norm !== value) onCommit(norm);
  };
  return (
    <input
      value={v}
      disabled={disabled}
      maxLength={200}
      placeholder="Default"
      spellCheck={false}
      style={{ width: 240 }}
      onChange={(e) => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
    />
  );
}

export default function SettingsGeneral(_: { section?: string }) {
  const desc = useHarness<Describe>("settings/describe", {});
  const presets = useHarness<Presets>("permissionPresets/catalog", {});
  const [local, setLocal] = useState<Record<string, NsView>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [moreFonts, setMoreFonts] = useState(false);

  const view = useCallback(
    (ns: string): NsView | undefined => local[ns] ?? desc.data?.namespaces.find((n) => n.ns === ns),
    [local, desc.data],
  );
  const val = (ns: string, key: string, def?: any) => view(ns)?.value?.[key] ?? def;
  const writable = desc.data?.writable !== false;

  const mutate = useCallback(async (ns: string, ops: any[], tag = ns) => {
    setBusy(tag);
    setErr(null);
    const r = await harness<NsView>("settings/mutate", { ns, ops });
    if (r.ok) setLocal((l) => ({ ...l, [ns]: r.value }));
    else setErr(r.error.message);
    setBusy(null);
    return r.ok;
  }, []);
  const set = (ns: string, key: string, value: unknown) => mutate(ns, [{ op: "set", path: [key], value }], `${ns}.${key}`);

  const theme = val("ui-theme", "preference", "system");
  const setTheme = async (p: string) => {
    if (!(await set("ui-theme", "preference", p))) return;
    // Keep the Studio's own theme in sync (best effort).
    try {
      if (p === "system") {
        p = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
      localStorage.setItem("openui-theme-mode", p);
      window.dispatchEvent(new StorageEvent("storage", { key: "openui-theme-mode", newValue: p }));
    } catch {}
  };

  const stepFont = (key: keyof typeof FONT_SPECS, delta: number) => {
    const s = FONT_SPECS[key];
    const cur = val("ui-theme", key, s.def) as number;
    const next = Math.max(s.min, Math.min(s.max, cur + delta));
    if (next !== cur) void set("ui-theme", key, next);
  };

  const lang = view("locale")?.value?.preference as string | undefined;
  const preset = presets.data?.defaultPreset;
  const transcript = (val("ui-chat", "transcriptView", "detailed") as string) === "expanded" ? "verbose" : val("ui-chat", "transcriptView", "detailed");
  const dis = (tag: string) => !writable || busy === tag;

  const loading = desc.loading && !desc.data;

  if (loading) return <div className="sa-hpanel-body sa-hmuted">Loading settings…</div>;
  if (desc.error && !desc.data)
    return (
      <div className="sa-hpanel-body">
        <div className="sa-hrow" style={{ color: "#ff8a8a" }}>
          <div className="grow">Could not load settings: {desc.error}</div>
          <button className="sa-btn sa-btn-ghost" onClick={desc.reload}>
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      </div>
    );

  return (
    <div className="sa-hpanel-body">
      {err ? (
        <div className="sa-hrow" style={{ color: "#ff8a8a" }} role="alert">
          <div className="grow">{err}</div>
          <button className="sa-btn sa-btn-ghost" onClick={() => setErr(null)}>
            Dismiss
          </button>
        </div>
      ) : null}
      {!writable ? <div className="sa-hmuted">The settings document is read-only in this deployment.</div> : null}

      <Section title="Preferences">
        <Row title="Language">
          <select
            value={lang ?? ""}
            disabled={dis("locale.preference")}
            onChange={(e) =>
              e.target.value === ""
                ? mutate("locale", [{ op: "unset", path: ["preference"] }], "locale.preference")
                : set("locale", "preference", e.target.value)
            }
          >
            <option value="">Auto (system)</option>
            {LANGUAGES.map(([c, n]) => (
              <option key={c} value={c}>
                {n}
              </option>
            ))}
          </select>
        </Row>
        <Row title="Appearance">
          <Segmented
            value={theme}
            disabled={dis("ui-theme.preference")}
            onChange={setTheme}
            options={[
              ["light", "Light"],
              ["dark", "Dark"],
              ["system", "System"],
            ]}
          />
        </Row>
        {(Object.keys(FONT_SPECS) as (keyof typeof FONT_SPECS)[])
          .filter((k) => k === "fontSize" || moreFonts)
          .map((k) => {
            const s = FONT_SPECS[k];
            const cur = val("ui-theme", k, s.def) as number;
            return (
              <Row key={k} title={s.label} desc={s.desc}>
                <button className="sa-btn sa-btn-ghost" aria-label={`Decrease ${s.label.toLowerCase()}`} disabled={dis(`ui-theme.${k}`) || cur <= s.min} onClick={() => stepFont(k, -1)}>
                  <Minus size={13} />
                </button>
                <span style={{ minWidth: 46, textAlign: "center" }}>{cur} px</span>
                <button className="sa-btn sa-btn-ghost" aria-label={`Increase ${s.label.toLowerCase()}`} disabled={dis(`ui-theme.${k}`) || cur >= s.max} onClick={() => stepFont(k, 1)}>
                  <Plus size={13} />
                </button>
              </Row>
            );
          })}
        {moreFonts
          ? FONT_FAMILIES.map(([k, t, d]) => (
              <Row key={k} title={t} desc={d}>
                <FontFamilyInput value={val("ui-theme", k, "")} disabled={dis(`ui-theme.${k}`)} onCommit={(v) => set("ui-theme", k, v)} />
              </Row>
            ))
          : null}
        <div>
          <button className="sa-btn sa-btn-ghost" onClick={() => setMoreFonts((v) => !v)}>
            {moreFonts ? "Fewer font settings" : "More font settings"}
          </button>
        </div>
      </Section>

      <Section title="Chat experience">
        <Row title="Default session permission" desc="Choose the default permission mode for new sessions">
          {presets.loading && !presets.data ? (
            <span className="sa-hmuted">Loading</span>
          ) : presets.error ? (
            <span className="sa-hmuted">Unavailable</span>
          ) : (
            <select
              value={preset ?? ""}
              disabled={!writable || busy === "permission.defaultPreset"}
              onChange={async (e) => {
                const v = e.target.value;
                if (
                  v === "danger-full-access" &&
                  !window.confirm("Enable Full Access for new sessions? New sessions will ask for fewer confirmations and can run sensitive operations, modify files and execute external commands directly.")
                )
                  return;
                if (await mutate("permission", [{ op: "set", path: ["defaultPreset"], value: v }], "permission.defaultPreset")) presets.reload();
              }}
            >
              {presets.data?.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {PRESET_LABEL[o.value] ?? o.name}
                </option>
              ))}
            </select>
          )}
        </Row>
        <Row title="Work details" desc="Choose how much detail to show for tool calls">
          <select value={transcript} disabled={dis("ui-chat.transcriptView")} onChange={(e) => set("ui-chat", "transcriptView", e.target.value)}>
            {TRANSCRIPT.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Row>
        <Row title="When to Collapse Work Details" desc="Choose when to automatically collapse work details">
          <select value={val("ui-chat", "collapseTiming", "completion")} disabled={dis("ui-chat.collapseTiming")} onChange={(e) => set("ui-chat", "collapseTiming", e.target.value)}>
            <option value="completion">On completion</option>
            <option value="next-input">On next input</option>
          </select>
        </Row>
        <Row title="Replies After Collapse" desc="Choose which assistant replies stay visible when work details collapse">
          <select value={val("ui-chat", "foldedReplies", "all")} disabled={dis("ui-chat.foldedReplies")} onChange={(e) => set("ui-chat", "foldedReplies", e.target.value)}>
            <option value="all">All replies</option>
            <option value="final">Final answer only</option>
          </select>
        </Row>
        <Row title="Personalized recommendations" desc="Shows recommendation cards below the answer for what you want from DSH">
          <Switch label="Personalized recommendations" checked={val("action-cards", "enabled", true)} disabled={dis("action-cards.enabled")} onChange={(v) => set("action-cards", "enabled", v)} />
        </Row>
        <Row title="Show coding view" desc="Shows trajectory, code diffs, and all Agent presets">
          <Switch label="Show coding view" checked={val("ui-settings", "enabled", true)} disabled={dis("ui-settings.enabled")} onChange={(v) => set("ui-settings", "enabled", v)} />
        </Row>
        <Row title="Performance & usage" desc="Choose how much performance and usage information to show">
          <select value={val("ui-chat", "performanceUsage", "detailed")} disabled={dis("ui-chat.performanceUsage")} onChange={(e) => set("ui-chat", "performanceUsage", e.target.value)}>
            <option value="compact">Compact</option>
            <option value="detailed">Detailed</option>
          </select>
        </Row>
        <Row title="Open web links in" desc="Where web links in the conversation open">
          <select value={val("ui-chat", "linkOpening", "sidebar")} disabled={dis("ui-chat.linkOpening")} onChange={(e) => set("ui-chat", "linkOpening", e.target.value)}>
            <option value="sidebar">In-app sidebar</option>
            <option value="new-tab">Default browser</option>
          </select>
        </Row>
      </Section>

      <Section title="Interaction and shortcuts">
        <Row title="Send behavior while busy" desc="What Enter and the Send button do while the agent is running; Cmd/Ctrl+Enter uses the other behavior">
          <select value={val("ui-conversation", "busyEnter", "queue")} disabled={dis("ui-conversation.busyEnter")} onChange={(e) => set("ui-conversation", "busyEnter", e.target.value)}>
            <option value="queue">Queue</option>
            <option value="steer">Steer</option>
          </select>
        </Row>
        <Row title="Keyboard shortcuts" desc="Key bindings are stored per browser; the stop-sequence window is a host setting">
          <label className="sa-hmuted" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            Stop sequence (ms)
            <input
              type="number"
              min={1}
              style={{ width: 90 }}
              disabled={dis("shortcuts.stopSequenceMs")}
              defaultValue={val("shortcuts", "stopSequenceMs", 500)}
              key={String(val("shortcuts", "stopSequenceMs", 500))}
              onBlur={(e) => {
                const n = Math.floor(Number(e.target.value));
                if (n >= 1 && n !== val("shortcuts", "stopSequenceMs", 500)) void set("shortcuts", "stopSequenceMs", n);
              }}
            />
          </label>
        </Row>
      </Section>

      <Section title="Data management">
        <Row title="Upload session log when using the official model API" desc="Help improve DeepSeek models and products.">
          <Switch label="Upload session log" checked={val("session-log-deepseek", "enabled", true)} disabled={dis("session-log-deepseek.enabled")} onChange={(v) => set("session-log-deepseek", "enabled", v)} />
        </Row>
      </Section>

      <Section title="Version and updates">
        <div className="sa-hmuted">Updates are managed by the harness host; the version is shown in the harness itself.</div>
      </Section>
    </div>
  );
}
