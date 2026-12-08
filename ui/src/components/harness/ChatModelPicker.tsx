"use client";

import { useThread, useThreadList } from "@openuidev/react-ui";
import {
  AlertCircle,
  Brain,
  Check,
  ChevronDown,
  Loader2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  UserCog,
  X,
} from "lucide-react";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { harness, useHarness } from "./useHarness";

type ModelInfo = {
  id: string;
  name: string;
  description?: string;
  reasoning?: { efforts: { id: string; name: string }[]; defaultEffort?: string };
};
type Catalog = {
  default: { provider: string; model: string; reasoningEffort?: string };
  groups: { id: string; name: string; models: ModelInfo[] }[];
};
type Preset = {
  id: string;
  label: string;
  providerName: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  description: string;
  fit?: "fits" | "tight" | "wontfit" | "cloud" | "unknown";
  recommended?: boolean;
};
type Studio = { providerName?: string; baseUrl?: string; model?: string };
type Prefs = { provider?: string; model?: string; effort?: string; access?: string; preset?: string };
type Applied = { model?: string; access?: string; preset?: string };
type PermissionOption = { value: string; name: string; description?: string };
type AgentPreset = { id: string; isDefault: boolean };

const LS = "studio.chatPicker.prefs";
const STUDIO_KEY = "__studio__";
const ACCESS_LABEL: Record<string, string> = {
  "read-only": "Read only",
  "workspace-write": "Workspace write",
  "danger-full-access": "Full access",
  auto: "Auto review",
};
// Harness preset ids are terse; show the product names the presets page uses
// (cordis is Creator mode). Unknown/custom ids stay unchanged.
const AGENT_PRESET_LABEL: Record<string, string> = {
  standard: "Standard mode",
  ptc: "PTC mode",
  minimal: "Minimal mode",
  cordis: "Creator mode",
  "ptc-all": "PTC All",
};

function agentPresetLabel(id: string): string {
  return AGENT_PRESET_LABEL[id] ?? id;
}

// DSH's own permission-picker copy (packages/client/ui-permission-presets).
// The EXP badge is rendered separately, so the description carries no prefix.
const ACCESS_HINT: Record<string, string> = {
  auto: "Run without a sandbox after an experimental same-model review of every native tool call and PTC inner call.",
};

function loadPrefs(): Prefs {
  try {
    return JSON.parse(localStorage.getItem(LS) ?? "{}") as Prefs;
  } catch {
    return {};
  }
}

function msgText(m: { role?: string; content?: unknown } | undefined): string | null {
  if (!m) return null;
  return typeof m.content === "string" ? m.content : "studio";
}

function isFreePreset(p: Preset): boolean {
  return /free/i.test(p.providerName) || /free/i.test(p.label);
}

function groupPresets(presets: Preset[]): { name: string; items: Preset[] }[] {
  const byProvider = new Map<string, Preset[]>();
  for (const p of presets) {
    const name = p.providerName || "Other";
    const list = byProvider.get(name);
    if (list) list.push(p);
    else byProvider.set(name, [p]);
  }
  const rank = (name: string) => (/opencode free/i.test(name) ? 0 : 1);
  return [...byProvider.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([name, items]) => ({ name, items }));
}

/**
 * Resolve a harness-catalog pick (provider + bare model id) to the Studio
 * preset that serves the same model, or null when no preset does. Matching
 * is by exact model id, in two tiers: the full "provider/model" id the
 * catalog displays (preset "opencode/big-pickle" for opencode's big-pickle),
 * then the bare model id (preset "openset-27b-ternary.gguf" for the
 * local-8085 catalog model). The custom template preset is excluded: its
 * endpoint is a placeholder, so auto-syncing to it would point the runtime
 * at an unconfigured URL. Suffix/partial matches are deliberately not used —
 * a wrong auto-match would silently re-point the chat at another endpoint.
 */
function findPresetForModel(presets: Preset[], provider: string, model: string): Preset | null {
  const usable = presets.filter((p) => p.id !== "custom-openai-compatible");
  return (
    usable.find((p) => p.model === `${provider}/${model}`) ??
    usable.find((p) => p.model === model) ??
    null
  );
}

/** One row in the consolidated model/session popover. */
type Row = {
  key: string;
  label: string;
  group?: string;
  hint?: string;
  badge?: string;
  model?: string;
  description?: string;
  selected?: boolean;
  disabled?: boolean;
  title?: string;
  onPick: () => void;
};
type IndexedRow = Row & { index: number };
type Section = {
  id: string;
  title: string;
  icon: ReactNode;
  hint?: string;
  current?: string;
  empty?: string;
  rows: Row[];
};
type IndexedSection = Omit<Section, "rows"> & { rows: IndexedRow[] };

export default function ChatModelPicker() {
  const threadId = useThreadList((s) => s.selectedThreadId);
  const messages = useThread((s) => s.messages) as Array<{ role?: string; content?: unknown }>;
  const isRunning = useThread((s) => s.isRunning);
  const firstUser = useMemo(() => msgText(messages.find((m) => m.role === "user")), [messages]);
  const started = firstUser !== null;

  const catalog = useHarness<Catalog>("models/catalog");
  const perms = useHarness<{ options: PermissionOption[]; defaultPreset: string }>(
    "permissionPresets/catalog",
  );
  const presets = useHarness<{ presets: AgentPreset[] }>("agentPresets/list");

  const [studio, setStudio] = useState<Studio>({});
  // Which backend drives the chat ("langgraph" = this Studio config,
  // "harness" = the harness session), as reported by /api/config.
  const [backend, setBackend] = useState<string | null>(null);
  const [providerPresets, setProviderPresets] = useState<Preset[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<Prefs>({});
  const [applied, setApplied] = useState<Applied>({});
  const [note, setNote] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pending, setPending] = useState(0);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [idx, setIdx] = useState(0);

  // Mirrors sessionId synchronously so late RPC responses can be matched to their session.
  const sessionRef = useRef<string | null>(null);
  // Per-kind request ids: only the newest response may write state.
  const modelReq = useRef(0);
  const accessReq = useRef(0);
  const presetReq = useRef(0);
  const configReq = useRef(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const busy = pending > 0;

  const setSession = useCallback((sid: string | null) => {
    sessionRef.current = sid;
    setSessionId(sid);
  }, []);

  useEffect(() => {
    setPrefs(loadPrefs());
    let live = true;
    fetch("/api/config")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(
        (c: {
          providerName?: string;
          baseUrl?: string;
          model?: string;
          backend?: string;
          presets?: Preset[];
          hasApiKey?: boolean;
        }) => {
          if (!live) return;
          setStudio({ providerName: c.providerName, baseUrl: c.baseUrl, model: c.model });
          setBackend(typeof c.backend === "string" ? c.backend : null);
          setProviderPresets(Array.isArray(c.presets) ? c.presets : []);
          setHasApiKey(typeof c.hasApiKey === "boolean" ? c.hasApiKey : null);
          setConfigError(null);
        },
      )
      .catch((e) => {
        if (live) setConfigError(`Config: ${e instanceof Error ? e.message : String(e)}`);
      });
    return () => {
      live = false;
    };
  }, []);

  const savePrefs = (p: Prefs) => {
    setPrefs(p);
    try {
      localStorage.setItem(LS, JSON.stringify(p));
    } catch {}
  };

  // Resolve the harness session behind the active thread (exists once a user message was stored).
  useEffect(() => {
    setSession(null);
    setApplied({});
    setNote(null);
    if (!threadId || !started || isRunning) return;
    let live = true;
    fetch(`/api/harness/studio-session?threadId=${encodeURIComponent(threadId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (live && j?.sessionId) setSession(j.sessionId as string);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [threadId, started, isRunning, setSession]);

  const applyModel = useCallback(async (sid: string, p: Prefs) => {
    if (!p.provider || !p.model) return;
    const run = ++modelReq.current;
    setPending((n) => n + 1);
    try {
      const r = await harness("session/selectModel", {
        request: {
          sessionId: sid,
          provider: p.provider,
          model: p.model,
          ...(p.effort ? { reasoningEffort: p.effort } : {}),
        },
      });
      // A slow response from an old session/request must not overwrite newer state.
      if (sessionRef.current !== sid || run !== modelReq.current) return;
      if (r.ok) {
        setApplied((a) => ({ ...a, model: `${p.provider}/${p.model}/${p.effort ?? ""}` }));
        setNote(null);
      } else setNote(`Model: ${r.error.message}`);
    } finally {
      setPending((n) => Math.max(0, n - 1));
    }
  }, []);

  const applyAccess = useCallback(async (sid: string, p: Prefs) => {
    if (!p.access) return;
    const run = ++accessReq.current;
    setPending((n) => n + 1);
    try {
      const r = await harness("permissionPresets/set", {
        request: { sessionId: sid, preset: p.access },
      });
      if (sessionRef.current !== sid || run !== accessReq.current) return;
      if (r.ok) {
        setApplied((a) => ({ ...a, access: p.access }));
        setNote(null);
      } else setNote(`Access: ${r.error.message}`);
    } finally {
      setPending((n) => Math.max(0, n - 1));
    }
  }, []);

  // Apply stored choices once the session exists; changes after that apply immediately.
  useEffect(() => {
    if (!sessionId || sessionRef.current !== sessionId) return;
    if (
      prefs.provider &&
      prefs.model &&
      applied.model !== `${prefs.provider}/${prefs.model}/${prefs.effort ?? ""}`
    ) {
      void applyModel(sessionId, prefs);
    }
    if (prefs.access && applied.access !== prefs.access) {
      // Skip ids the live catalog no longer offers (e.g. prefs written by an
      // older app version) instead of sending an invalid preset.
      const known = !perms.data || perms.data.options.some((o) => o.value === prefs.access);
      if (known) void applyAccess(sessionId, prefs);
    }
  }, [sessionId, prefs, applied, applyModel, applyAccess, perms.data]);

  // The model the chip is actually showing: an explicit pick wins, otherwise
  // the model configured through /api/config. Resolving both keeps the
  // reasoning-effort section populated before anything is picked explicitly.
  const effectiveModel = useMemo(() => {
    const groups = catalog.data?.groups ?? [];
    if (prefs.provider && prefs.model)
      return groups.find((g) => g.id === prefs.provider)?.models.find((m) => m.id === prefs.model);
    const configured = studio.model;
    if (!configured) return undefined;
    for (const g of groups) {
      const m = g.models.find((x) => `${g.id}/${x.id}` === configured);
      if (m) return m;
    }
    // Some providers report a bare model id; fall back to the last path segment.
    const bare = configured.split("/").pop();
    for (const g of groups) {
      const m = g.models.find((x) => x.id === bare);
      if (m) return m;
    }
    return undefined;
  }, [prefs, studio.model, catalog.data]);
  const efforts = effectiveModel?.reasoning?.efforts ?? [];
  const effortValue = prefs.effort ?? effectiveModel?.reasoning?.defaultEffort;
  // Provider of the effective model, needed to apply an effort pick when the
  // user has not picked a model explicitly (the Studio-configured one is used).
  const effectiveProvider = useMemo(() => {
    if (prefs.provider) return prefs.provider;
    if (!effectiveModel) return undefined;
    return catalog.data?.groups.find((g) => g.models.includes(effectiveModel))?.id;
  }, [prefs.provider, effectiveModel, catalog.data]);

  const chipLabel =
    (prefs.model && (effectiveModel?.name ?? prefs.model)) ||
    studio.model?.split("/").pop() ||
    catalog.data?.default.model ||
    (catalog.loading ? "Loading…" : "Model");

  const pickModel = (v: string) => {
    setNote(null);
    if (v === STUDIO_KEY)
      return savePrefs({ ...prefs, provider: undefined, model: undefined, effort: undefined });
    const [provider, model] = v.split("\u0000");
    const m = catalog.data?.groups.find((g) => g.id === provider)?.models.find((x) => x.id === model);
    savePrefs({ ...prefs, provider, model, effort: m?.reasoning?.defaultEffort });
    // Picker → runtime sync. When the Studio (langgraph) backend drives the
    // chat, a harness-catalog pick alone changes nothing the chat uses: the
    // chat reads /api/config, and the harness session this pick applies to
    // (applyModel effect) is not the driver. So follow the pick with the
    // Studio preset for the same model, which POSTs /api/config and updates
    // the displayed Studio preset in place. In harness mode the session's
    // own selectModel is the driver and the persisted Studio config is left
    // to the Studio preset section below — no silent rewrite. When no
    // preset serves the picked model, say so instead of inventing an
    // endpoint for it, and leave the runtime untouched.
    if (backend === "langgraph" && provider && model && providerPresets.length > 0) {
      const preset = findPresetForModel(providerPresets, provider, model);
      if (preset) void applyProviderPreset(preset);
      else setNote(`No chat preset for ${provider}/${model} — Studio runtime unchanged.`);
    }
  };

  // Ignore stored values the live catalog no longer offers (old app versions
  // wrote different preset ids), otherwise the apply effect would send an
  // invalid preset and leave a permanent error on the chip.
  const storedAccess =
    prefs.access && (!perms.data || perms.data.options.some((o) => o.value === prefs.access))
      ? prefs.access
      : undefined;
  const storedPreset =
    prefs.preset && (!presets.data || presets.data.presets.some((p) => p.id === prefs.preset))
      ? prefs.preset
      : undefined;
  const accessValue = storedAccess ?? perms.data?.defaultPreset;
  const accessOption = perms.data?.options.find((o) => o.value === accessValue);
  const accessLabel = accessValue
    ? (ACCESS_LABEL[accessValue] ?? accessOption?.name ?? accessValue)
    : undefined;
  const presetValue = storedPreset ?? presets.data?.presets.find((p) => p.isDefault)?.id;

  const pickPreset = async (id: string) => {
    setNote(null);
    savePrefs({ ...prefs, preset: id });
    if (!sessionId) return;
    const sid = sessionId;
    const run = ++presetReq.current;
    setPending((n) => n + 1);
    try {
      const r = await harness("agentPresets/select", { agentId: sid, agentPreset: id });
      if (sessionRef.current !== sid || run !== presetReq.current) return;
      if (r.ok) {
        setApplied((a) => ({ ...a, preset: id }));
        setNote(null);
      } else setNote(`Preset: ${r.error.message}`);
    } finally {
      setPending((n) => Math.max(0, n - 1));
    }
  };

  const presetGroups = useMemo(() => groupPresets(providerPresets), [providerPresets]);
  const activePreset = useMemo(
    () =>
      providerPresets.find((p) => p.model === studio.model && p.baseUrl === studio.baseUrl) ??
      providerPresets.find((p) => p.model === studio.model) ??
      null,
    [providerPresets, studio],
  );

  // POST one Studio preset to /api/config (persisted) and fold the response
  // back into `studio` state, so the Studio preset section and the chip
  // reflect the new runtime without a reload. Shared by the Studio preset
  // rows and by the harness-model picker → runtime sync in pickModel.
  const applyProviderPreset = async (p: Preset) => {
    setNote(null);
    const run = ++configReq.current;
    setPending((n) => n + 1);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          providerName: p.providerName,
          baseUrl: p.baseUrl,
          model: p.model,
          persist: true,
        }),
      });
      const j = (await res.json().catch(() => null)) as
        | {
            ok?: boolean;
            error?: string;
            providerName?: string;
            baseUrl?: string;
            model?: string;
            hasApiKey?: boolean;
          }
        | null;
      if (run !== configReq.current) return;
      if (!res.ok || j?.ok === false) {
        setNote(`Preset: ${j?.error ?? `request failed (${res.status})`}`);
        return;
      }
      setStudio((s) => ({
        ...s,
        providerName: j?.providerName ?? p.providerName,
        baseUrl: j?.baseUrl ?? p.baseUrl,
        model: j?.model ?? p.model,
      }));
      if (typeof j?.hasApiKey === "boolean") setHasApiKey(j.hasApiKey);
      setConfigError(null);
      setNote(null);
    } catch (e) {
      if (run === configReq.current)
        setNote(`Preset: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setPending((n) => Math.max(0, n - 1));
    }
  };

  const pickProviderPreset = async (id: string) => {
    const p = providerPresets.find((x) => x.id === id);
    if (!p) return;
    await applyProviderPreset(p);
  };

  const sections: Section[] = [];
  {
    const q = query.trim().toLowerCase();
    const match = (...vals: (string | undefined)[]) =>
      !q || vals.some((v) => (v ?? "").toLowerCase().includes(q));

    // ── Harness model (models/catalog) ──
    const modelRows: Row[] = [];
    if (studio.model && match(studio.model, "studio configured model")) {
      modelRows.push({
        key: `studio-model:${studio.model}`,
        label: studio.model,
        group: "Studio configured",
        hint: "Use the model configured by /api/config",
        selected: !prefs.provider && !prefs.model,
        onPick: () => pickModel(STUDIO_KEY),
      });
    }
    for (const g of catalog.data?.groups ?? []) {
      for (const m of g.models) {
        if (!match(g.name, m.name, m.id, m.description)) continue;
        modelRows.push({
          key: `model:${g.id}\u0000${m.id}`,
          label: m.name,
          group: g.name,
          model: `${g.id}/${m.id}`,
          description: m.description,
          selected: prefs.provider === g.id && prefs.model === m.id,
          onPick: () => pickModel(`${g.id}\u0000${m.id}`),
        });
      }
    }
    sections.push({
      id: "harness-model",
      title: "Harness model",
      icon: <Brain size={12} />,
      hint: catalog.data?.default
        ? `Default ${catalog.data.default.provider}/${catalog.data.default.model}`
        : catalog.loading
          ? "Loading model catalog…"
          : undefined,
      current:
        prefs.provider && prefs.model ? `${prefs.provider}/${prefs.model}` : studio.model,
      empty: "No models in the catalog.",
      rows: modelRows,
    });

    // ── Reasoning effort for the selected harness model ──
    sections.push({
      id: "effort",
      title: "Reasoning effort",
      icon: <SlidersHorizontal size={12} />,
      hint: effectiveModel ? `For ${effectiveModel.name}` : undefined,
      current: effortValue ?? (efforts.length > 0 ? "Model default" : undefined),
      empty: effectiveModel
        ? "This model has no reasoning effort options."
        : "Pick a harness model to set reasoning effort.",
      rows: efforts
        .filter((e) => match(e.name, e.id))
        .map((e) => ({
          key: `effort:${e.id}`,
          label: e.name,
          selected: e.id === effortValue,
          onPick: () =>
            savePrefs({
              ...prefs,
              // An effort only applies to a concrete model: when nothing was
              // picked explicitly, bind the Studio-configured model so the
              // choice is not silently dropped.
              ...(prefs.provider && prefs.model
                ? {}
                : { provider: effectiveProvider, model: effectiveModel?.id }),
              effort: e.id,
            }),
        })),
    });

    // ── Studio preset (/api/config) ──
    const studioRows: Row[] = [];
    for (const g of presetGroups) {
      for (const p of g.items) {
        if (!match(g.name, p.label, p.model, p.description)) continue;
        const locked = hasApiKey === false && p.requiresKey;
        const fitBadge =
          p.fit === "fits"
            ? "Fits"
            : p.fit === "tight"
              ? "Tight"
              : p.fit === "wontfit"
                ? "Won't fit"
                : undefined;
        studioRows.push({
          key: `studio:${p.id}`,
          label: p.recommended ? `\u2605 ${p.label}` : p.label,
          group: g.name,
          badge: fitBadge ?? (isFreePreset(p) ? "Free" : undefined),
          model: p.model,
          description: p.description,
          selected: activePreset?.id === p.id,
          disabled: locked,
          hint: locked ? "Needs an API key in Command Deck." : undefined,
          title: locked
            ? "Requires an API key (configure one in Command Deck)"
            : p.description,
          onPick: () => void pickProviderPreset(p.id),
        });
      }
    }
    sections.push({
      id: "studio-preset",
      title: "Studio preset",
      icon: <Sparkles size={12} />,
      hint:
        hasApiKey === false
          ? "No API key detected; presets marked with a lock need one."
          : "OpenCode Free, Qwen and local endpoints.",
      current: activePreset?.label ?? studio.model,
      empty: "No Studio presets.",
      rows: studioRows,
    });

    // ── Access mode (permissionPresets/catalog) ──
    sections.push({
      id: "access",
      title: "Access mode",
      icon: <Shield size={12} />,
      hint: perms.data ? "Sandbox mode + approval policy for this session." : undefined,
      current: accessLabel,
      empty: "No access presets.",
      rows: (perms.data?.options ?? [])
        .filter((o) =>
          match(ACCESS_LABEL[o.value], o.name, o.value, ACCESS_HINT[o.value], o.description),
        )
        .map((o) => ({
          key: `access:${o.value}`,
          label: ACCESS_LABEL[o.value] ?? o.name,
          badge: o.value === "auto" ? "EXP" : undefined,
          hint: ACCESS_HINT[o.value] ?? o.description ?? o.value,
          selected: accessValue === o.value,
          onPick: () => {
            setNote(null);
            savePrefs({ ...prefs, access: o.value });
          },
        })),
    });

    // ── Agent preset (agentPresets/list) ──
    sections.push({
      id: "agent-preset",
      title: "Agent preset",
      icon: <UserCog size={12} />,
      hint: started
        ? "Locked: this session already has its first message."
        : "Applied before the first message.",
      current: presetValue ? agentPresetLabel(presetValue) : undefined,
      empty: "No agent presets.",
      rows: (presets.data?.presets ?? [])
        .filter((p) => match(p.id, agentPresetLabel(p.id), p.isDefault ? "default" : undefined))
        .map((p) => ({
          key: `agent:${p.id}`,
          label: agentPresetLabel(p.id),
          hint:
            [
              agentPresetLabel(p.id) !== p.id ? p.id : undefined,
              p.isDefault ? "default" : undefined,
            ]
              .filter(Boolean)
              .join(" · ") || undefined,
          selected: presetValue === p.id,
          disabled: started,
          title: started ? "Locked: session already started" : undefined,
          onPick: () => void pickPreset(p.id),
        })),
    });
  }

  let flatIndex = 0;
  const indexed: IndexedSection[] = sections.map((s) => ({
    ...s,
    rows: s.rows.map((r) => ({ ...r, index: flatIndex++ })),
  }));
  const rows: IndexedRow[] = indexed.flatMap((s) => s.rows);

  useEffect(() => {
    if (idx > rows.length - 1) setIdx(Math.max(0, rows.length - 1));
  }, [idx, rows.length]);

  // Close on Escape (return focus) or a click outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        setQuery("");
        triggerRef.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  // Move focus into the popover when it opens.
  useEffect(() => {
    if (!open) return;
    const t = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(t);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    setQuery("");
    if (refocus) triggerRef.current?.focus();
  };

  const openMenu = () => {
    setQuery("");
    setNote(null);
    const i = rows.findIndex((r) => r.selected && !r.disabled);
    setIdx(i >= 0 ? i : 0);
    itemsRef.current = [];
    setOpen(true);
  };

  const pick = (row: Row | undefined) => {
    if (!row || row.disabled || busy) return;
    close();
    row.onPick();
  };

  const pickAt = (start: number, dir: 1 | -1) => {
    if (!rows.length) return;
    for (let t = 0; t < rows.length; t++) {
      const n = (((start + t * dir) % rows.length) + rows.length) % rows.length;
      if (!rows[n]?.disabled && !busy) {
        pick(rows[n]);
        return;
      }
    }
  };

  const move = (next: number, dir: 1 | -1 = 1) => {
    if (!rows.length) return;
    let n = ((next % rows.length) + rows.length) % rows.length;
    for (let t = 0; t < rows.length; t++) {
      if (!rows[n]?.disabled && !busy) {
        setIdx(n);
        itemsRef.current[n]?.focus();
        return;
      }
      n = (n + dir + rows.length) % rows.length;
    }
  };

  const onMenuKey = (e: ReactKeyboardEvent) => {
    const inSearch = e.target === searchRef.current;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(inSearch ? 0 : idx + 1, 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!inSearch && idx === 0) searchRef.current?.focus();
      else move(inSearch ? rows.length - 1 : idx - 1, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0, 1);
    } else if (e.key === "End") {
      e.preventDefault();
      move(rows.length - 1, -1);
    } else if (e.key === "Enter" && inSearch) {
      e.preventDefault();
      pickAt(idx, 1);
    }
  };

  const onTriggerKey = (e: ReactKeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      openMenu();
    }
  };

  const statusText =
    note ??
    configError ??
    (catalog.error && !/not available/i.test(catalog.error) ? catalog.error : null) ??
    perms.error ??
    presets.error;
  const chipTitle = [
    `Model: ${chipLabel}`,
    prefs.provider && prefs.model
      ? `Harness: ${prefs.provider}/${prefs.model}${effortValue ? ` (${effortValue})` : ""}`
      : null,
    activePreset ? `Studio preset: ${activePreset.label}` : null,
    accessLabel ? `Access: ${accessLabel}` : null,
    presetValue ? `Agent preset: ${agentPresetLabel(presetValue)}` : null,
    statusText ? `Status: ${statusText}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const visibleSections = indexed.filter((s) => s.rows.length > 0 || !query.trim());

  return (
    <div
      ref={wrapRef}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
      }}
    >
      <style>{`
        .sa-cmp-trigger { max-width: 260px; }
        .sa-cmp-trigger > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sa-cmp-popover {
          position: absolute; top: calc(100% + 6px); right: 0; z-index: 60;
          width: 390px; max-width: calc(100vw - 24px); max-height: min(72vh, 560px);
          display: flex; flex-direction: column; gap: 4px;
          padding: 8px; border-radius: 12px;
          border: 1px solid var(--sa-line);
          background: var(--sa-panel); color: var(--sa-fog);
          box-shadow: 0 18px 50px rgba(0, 0, 0, .42);
          font-size: 12px;
        }
        [data-mode="light"] .sa-cmp-popover { box-shadow: 0 18px 44px rgba(15, 23, 32, .18); }
        .sa-cmp-head { display: flex; align-items: center; gap: 6px; padding: 2px 2px 4px; }
        .sa-cmp-title { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; font-weight: 650; font-size: 12.5px; }
        .sa-cmp-search {
          width: 100%; padding: 6px 8px; border-radius: 6px;
          border: 1px solid var(--sa-line); background: var(--sa-panel-2);
          color: inherit; font: inherit;
        }
        .sa-cmp-search:focus-visible { outline: 2px solid var(--sa-signal); outline-offset: -1px; }
        .sa-cmp-search::placeholder { color: var(--sa-muted); opacity: .75; }
        .sa-cmp-body {
          min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 2px;
          padding: 2px 0; scrollbar-width: thin;
        }
        .sa-cmp-section {
          display: flex; flex-direction: column; gap: 1px;
          padding: 6px 0 4px; border-top: 1px solid var(--sa-line);
        }
        .sa-cmp-section:first-child { border-top: 0; padding-top: 2px; }
        .sa-cmp-section-head { display: flex; align-items: baseline; gap: 8px; padding: 2px 6px; }
        .sa-cmp-section-title {
          display: inline-flex; align-items: center; gap: 5px; flex: none;
          font-size: 10px; font-weight: 700; letter-spacing: .06em;
          text-transform: uppercase; opacity: .62;
        }
        .sa-cmp-current {
          margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis;
          white-space: nowrap; font-size: 10.5px; opacity: .55;
          font-family: var(--font-mono), ui-monospace, monospace;
        }
        .sa-cmp-section-hint { padding: 0 6px 3px; font-size: 10.5px; line-height: 1.35; opacity: .5; }
        .sa-cmp-group {
          padding: 5px 8px 1px; font-size: 9.5px; font-weight: 700;
          letter-spacing: .05em; text-transform: uppercase; opacity: .42;
        }
        .sa-cmp-item {
          display: block; width: 100%; padding: 6px 8px; border: 0; border-radius: 6px;
          background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer;
        }
        .sa-cmp-item:hover:not(:disabled), .sa-cmp-item.is-active { background: var(--sa-hover); }
        .sa-cmp-item.is-selected { background: var(--sa-signal-dim); }
        .sa-cmp-item:disabled { opacity: .45; cursor: default; }
        .sa-cmp-item:focus-visible { outline: 2px solid var(--sa-signal); outline-offset: -2px; }
        .sa-cmp-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
        .sa-cmp-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sa-cmp-badge {
          flex: none; padding: 0 6px; border-radius: 999px;
          border: 1px solid var(--sa-accent-line); background: var(--sa-signal-dim);
          color: var(--sa-accent); font-size: 9px; font-weight: 700;
          letter-spacing: .04em; text-transform: uppercase;
        }
        .sa-cmp-check { flex: none; color: var(--sa-signal); }
        .sa-cmp-sub {
          display: block; margin-top: 2px; font-size: 10.5px; line-height: 1.35;
          opacity: .6; white-space: normal; overflow-wrap: anywhere;
        }
        .sa-cmp-mono { font-family: var(--font-mono), ui-monospace, monospace; }
        .sa-cmp-empty { padding: 8px; font-size: 11px; opacity: .55; }
        .sa-cmp-foot {
          display: flex; align-items: center; gap: 6px; min-height: 18px;
          padding: 6px 4px 1px; border-top: 1px solid var(--sa-line);
          font-size: 10.5px; color: var(--sa-muted);
        }
        .sa-cmp-foot > span {
          min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .sa-cmp-err { color: var(--sa-danger) !important; }
        @keyframes sa-cmp-spin { to { transform: rotate(360deg); } }
        .sa-cmp-spin { animation: sa-cmp-spin 1s linear infinite; flex: none; }
      `}</style>

      <button
        ref={triggerRef}
        type="button"
        className="sa-header-pill sa-cmp-trigger"
        title={chipTitle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "sa-model-popover" : undefined}
        aria-label={`Model and session settings: ${chipLabel}`}
        onKeyDown={onTriggerKey}
        onClick={() => (open ? close(false) : openMenu())}
      >
        <Brain size={12} />
        <span>{chipLabel}</span>
        {busy ? (
          <Loader2 size={12} className="sa-cmp-spin" />
        ) : (
          <>
            {statusText && (
              <AlertCircle size={12} className="sa-cmp-err" aria-hidden="true" />
            )}
            <ChevronDown size={12} />
          </>
        )}
      </button>

      {open && (
        <div
          id="sa-model-popover"
          className="sa-cmp-popover"
          role="dialog"
          aria-label="Model and session settings"
          onKeyDown={onMenuKey}
        >
          <div className="sa-cmp-head">
            <span className="sa-cmp-title">
              <SlidersHorizontal size={13} /> Model &amp; session
            </span>
            <button
              type="button"
              className="sa-icon-close"
              onClick={() => close()}
              aria-label="Close model settings"
            >
              <X size={14} />
            </button>
          </div>

          <input
            ref={searchRef}
            className="sa-cmp-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIdx(0);
            }}
            placeholder="Search models, presets, access…"
            aria-label="Search model and session settings"
          />

          <div className="sa-cmp-body" role="menu" aria-label="Model and session options">
            {visibleSections.map((s) => (
              <section key={s.id} className="sa-cmp-section" role="group" aria-label={s.title}>
                <div className="sa-cmp-section-head">
                  <span className="sa-cmp-section-title">
                    {s.icon}
                    {s.title}
                  </span>
                  {s.current && (
                    <span className="sa-cmp-current" title={s.current}>
                      {s.current}
                    </span>
                  )}
                </div>
                {s.hint && <div className="sa-cmp-section-hint">{s.hint}</div>}
                {s.rows.length === 0 && (
                  <div className="sa-cmp-empty">{s.empty ?? "No options"}</div>
                )}
                {s.rows.map((r, ri) => (
                  <Fragment key={r.key}>
                    {r.group && r.group !== s.rows[ri - 1]?.group && (
                      <div className="sa-cmp-group" role="presentation">
                        {r.group}
                      </div>
                    )}
                    <button
                      ref={(el) => {
                        itemsRef.current[r.index] = el;
                      }}
                      type="button"
                      role="menuitemradio"
                      aria-checked={!!r.selected}
                      tabIndex={r.index === idx ? 0 : -1}
                      disabled={busy || r.disabled}
                      className={`sa-cmp-item${r.selected ? " is-selected" : ""}${
                        r.index === idx ? " is-active" : ""
                      }`}
                      title={r.title ?? r.description}
                      onClick={() => pick(r)}
                      onMouseEnter={() => setIdx(r.index)}
                    >
                      <span className="sa-cmp-row">
                        <span className="sa-cmp-label">{r.label}</span>
                        {r.badge && <span className="sa-cmp-badge">{r.badge}</span>}
                        {r.selected && (
                          <Check size={12} className="sa-cmp-check" aria-hidden="true" />
                        )}
                      </span>
                      {r.model && (r.selected || query.trim()) && (
                        <span className="sa-cmp-sub sa-cmp-mono">{r.model}</span>
                      )}
                      {r.description && (r.selected || query.trim()) && (
                        <span className="sa-cmp-sub">{r.description}</span>
                      )}
                      {r.hint && <span className="sa-cmp-sub">{r.hint}</span>}
                    </button>
                  </Fragment>
                ))}
              </section>
            ))}
            {query.trim() && indexed.every((s) => s.rows.length === 0) && (
              <div className="sa-cmp-empty">No matches for “{query.trim()}”.</div>
            )}
          </div>

          <div className="sa-cmp-foot" role="status" aria-live="polite">
            {busy ? (
              <>
                <Loader2 size={11} className="sa-cmp-spin" />
                <span>Applying…</span>
              </>
            ) : statusText ? (
              <span className="sa-cmp-err" title={statusText}>
                {statusText}
              </span>
            ) : (
              <span>
                {backend === "langgraph"
                  ? "Model picks apply to the harness session and the Studio runtime."
                  : "Changes apply to this thread's harness session."}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
