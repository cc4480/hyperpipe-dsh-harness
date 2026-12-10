// Host catalog + selection routing for the composer model seat.
//
// The seat's clones (ModelCatalogDirectory / ModelDirectory) consume a
// cordis-shaped ctx whose only use is `ctx.remote.models.catalog()`. This
// module supplies that face: the reply is the MERGED catalog — the harness
// gateway's catalog with the app's own llm-config presets appended as one
// group per provider for every preset no harness entry represents (the
// harness catalog has no Qwen provider, so the serving qwen4-max family
// would otherwise be invisible — and unpickable — in the seat). The clones
// are untouched; the merge lives entirely in this host seam.
//
// Selection routing (the seat's selectModel verb) mirrors the removed
// header picker's proven sync (commit 1aa1eb7): under the langgraph
// backend a pick resolves to the llm-config preset serving that model and
// POSTs it to /api/config; a pick no preset serves fails loudly and writes
// nothing. When the thread also has a live harness session, the pick is
// mirrored to it through session/selectModel (the picker's own precedent),
// which is also the only place a reasoning effort can land under
// langgraph: the langgraph lane has no effort dimension, so an effort pick
// with no live session fails loudly instead of pretending.
import type { Context as ClientContext } from "@deepseek-ai/cordis";
import { ModelCatalogDirectory } from "../messagebox/model-selection/src/client/catalog.ts";
import { ModelDirectory } from "../messagebox/model-selection/src/client/directory.ts";
import type {
  ModelCatalog,
  ModelProviderGroup,
} from "@deepseek-ai/dsh-api-settings-controller/types";
import type {
  ModelSelection,
  SessionSelectModelValue,
} from "@deepseek-ai/dsh-api-remotes/client";
import type { RemoteResult } from "@deepseek-ai/dsh-typert-protocol";
import type {
  ObservableSnapshot,
  SnapshotStore,
} from "@deepseek-ai/dsh-client-store";
import { createSeatRemote, type SeatRemote } from "./remote.ts";

/* ------------------------------------------------------------------ */
/* Studio (/api/config) types — the picker's own shapes.               */
/* ------------------------------------------------------------------ */

export interface StudioPreset {
  id: string;
  label: string;
  providerName: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  description: string;
}

export interface StudioConfig {
  providerName?: string;
  baseUrl?: string;
  model?: string;
  configured: boolean;
  backend: string;
  presets: StudioPreset[];
}

/**
 * Resolve a harness-catalog pick (provider + bare model id) to the Studio
 * preset that serves the same model, or null when no preset does. Moved
 * verbatim from the removed ChatModelPicker (its documented matching:
 * exact "provider/model" first, then the bare model id; the custom
 * template preset excluded; no suffix/partial matches).
 */
export function findPresetForModel(
  presets: StudioPreset[],
  provider: string,
  model: string,
): StudioPreset | null {
  const usable = presets.filter((p) => p.id !== "custom-openai-compatible");
  return (
    usable.find((p) => p.model === `${provider}/${model}`) ??
    usable.find((p) => p.model === model) ??
    null
  );
}

/** The preset /api/config currently names (the picker's activePreset fold). */
export function activePreset(config: StudioConfig): StudioPreset | null {
  return (
    config.presets.find(
      (p) => p.model === config.model && p.baseUrl === config.baseUrl,
    ) ??
    config.presets.find((p) => p.model === config.model) ??
    null
  );
}

let configCache: { at: number; value: StudioConfig } | null = null;

export async function fetchStudioConfig(
  force = false,
): Promise<StudioConfig | null> {
  if (!force && configCache && Date.now() - configCache.at < 5000) {
    return configCache.value;
  }
  try {
    const res = await fetch("/api/config");
    if (!res.ok) return null;
    const value = (await res.json()) as StudioConfig;
    configCache = { at: Date.now(), value };
    return value;
  } catch {
    return null;
  }
}

async function postStudioPreset(
  preset: StudioPreset,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        providerName: preset.providerName,
        baseUrl: preset.baseUrl,
        model: preset.model,
        persist: true,
      }),
    });
    const j = (await res.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
    } | null;
    if (!res.ok || j?.ok === false) {
      return { ok: false, error: j?.error ?? `request failed (${res.status})` };
    }
    configCache = null;
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/* ------------------------------------------------------------------ */
/* The merged catalog.                                                 */
/* ------------------------------------------------------------------ */

export interface MergedCatalog {
  catalog: ModelCatalog;
  /** Appended-group entries keyed `${groupId}\n${modelId}` → their preset. */
  presetByEntry: Map<string, StudioPreset>;
}

function entryKey(provider: string, model: string): string {
  return `${provider}\n${model}`;
}

export function mergeCatalog(
  harnessCatalog: ModelCatalog,
  config: StudioConfig,
): MergedCatalog {
  const presetByEntry = new Map<string, StudioPreset>();
  const represented = new Set<string>();
  for (const group of harnessCatalog.groups) {
    for (const model of group.models) {
      const preset = findPresetForModel(config.presets, group.id, model.id);
      if (preset) represented.add(preset.id);
    }
  }
  const appended = new Map<string, ModelProviderGroup["models"][number][]>();
  const groupName = new Map<string, string>();
  for (const preset of config.presets) {
    if (preset.id === "custom-openai-compatible") continue;
    if (represented.has(preset.id)) continue;
    const groupId = `studio-${preset.providerName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")}`;
    groupName.set(groupId, preset.providerName);
    const models = appended.get(groupId) ?? [];
    models.push({
      id: preset.model,
      name: preset.label,
      description: preset.description,
    });
    appended.set(groupId, models);
    presetByEntry.set(entryKey(groupId, preset.model), preset);
  }
  const groups: ModelProviderGroup[] = [
    ...harnessCatalog.groups,
    ...[...appended.entries()].map(([id, models]) => ({
      id,
      name: groupName.get(id) ?? id,
      models,
    })),
  ];
  return { catalog: { ...harnessCatalog, groups }, presetByEntry };
}

/**
 * Provider routes for harness-catalog picks with no Studio preset. The
 * merged catalog shows every harness provider model, but the langgraph
 * lane only serves models a preset names — without a route, most picks
 * dead-ended in studio/no-preset and the trigger never changed. A pick
 * under a known provider routes to that provider's OpenAI-compatible
 * endpoint with the provider-prefixed model id where the endpoint
 * expects it (the local OpenCode shim), or the bare id otherwise.
 * Unknown providers still return null (fail loudly, write nothing).
 */
const PROVIDER_ROUTES: Record<
  string,
  { providerName: string; baseUrl: string; prefixModel: boolean }
> = {
  opencode: { providerName: "OpenCode Free", baseUrl: "http://127.0.0.1:3460/v1", prefixModel: true },
  anthropic: { providerName: "Anthropic", baseUrl: "https://api.anthropic.com/v1", prefixModel: false },
  deepseek: { providerName: "DeepSeek Official", baseUrl: "https://api.deepseek.com/v1", prefixModel: false },
  "deepseek-official": { providerName: "DeepSeek Official", baseUrl: "https://api.deepseek.com/v1", prefixModel: false },
  qwen: { providerName: "Qwen (DashScope)", baseUrl: "https://token-plan.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1", prefixModel: false },
  meta: { providerName: "Meta Model API", baseUrl: "https://api.meta.ai/v1", prefixModel: false },
  local: { providerName: "Local llama.cpp", baseUrl: "http://127.0.0.1:8090/v1", prefixModel: false },
  "local-8085": { providerName: "Local llama.cpp :8085", baseUrl: "http://127.0.0.1:8085/v1", prefixModel: false },
};

/** Synthesize a routing preset for a known-provider pick, or null. */
export function synthesizePreset(
  selection: ModelSelection,
): StudioPreset | null {
  const route = PROVIDER_ROUTES[selection.provider];
  if (!route) return null;
  const model = route.prefixModel
    ? `${selection.provider}/${selection.model}`
    : selection.model;
  return {
    id: `seat-${selection.provider}-${selection.model}`,
    label: selection.model,
    providerName: route.providerName,
    baseUrl: route.baseUrl,
    model,
    requiresKey: true,
    description: "Routed from the seat catalog pick.",
  };
}

/** The preset a seat selection routes to, or null when nothing serves it. */
export function presetForSelection(
  merged: MergedCatalog,
  config: StudioConfig,
  selection: ModelSelection,
): StudioPreset | null {
  return (
    merged.presetByEntry.get(entryKey(selection.provider, selection.model)) ??
    findPresetForModel(config.presets, selection.provider, selection.model) ??
    synthesizePreset(selection)
  );
}

/**
 * The catalog selection /api/config currently serves, or undefined when
 * the serving model is not any preset's (a hand-written custom endpoint):
 * the seat then has no truthful in-catalog current to show.
 */
export function selectionForConfig(
  merged: MergedCatalog,
  config: StudioConfig,
): ModelSelection | undefined {
  const active = activePreset(config);
  if (!active) return undefined;
  for (const group of merged.catalog.groups) {
    for (const model of group.models) {
      if (
        presetForSelection(merged, config, {
          provider: group.id,
          model: model.id,
        })?.id === active.id
      ) {
        return { provider: group.id, model: model.id };
      }
    }
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* The seat's catalog + directory wiring.                              */
/* ------------------------------------------------------------------ */

export class SeatCatalog {
  readonly remote: SeatRemote;
  readonly directory: ModelCatalogDirectory;
  private merged: MergedCatalog | null = null;
  private config: StudioConfig | null = null;

  constructor() {
    this.remote = createSeatRemote();
    const catalogFace = {
      catalog: async (): Promise<RemoteResult<ModelCatalog>> => {
        const [harnessResult, config] = await Promise.all([
          this.remote.models.catalog() as Promise<
            RemoteResult<ModelCatalog>
          >,
          fetchStudioConfig(true),
        ]);
        if (!harnessResult.ok) return harnessResult;
        if (config === null) {
          // No /api/config read: the harness catalog alone is the truth
          // available; preset routing will fail loudly at select time.
          this.merged = {
            catalog: harnessResult.value,
            presetByEntry: new Map(),
          };
          return harnessResult;
        }
        this.config = config;
        this.merged = mergeCatalog(harnessResult.value, config);
        return { ok: true, value: this.merged.catalog };
      },
    };
    this.directory = new ModelCatalogDirectory({
      remote: { models: catalogFace },
    } as unknown as ClientContext);
  }

  async currentConfig(force = false): Promise<StudioConfig | null> {
    const config = await fetchStudioConfig(force);
    if (config !== null) this.config = config;
    return config;
  }

  /** The merged catalog, loading it through the clone directory if needed. */
  async mergedCatalog(): Promise<MergedCatalog | null> {
    if (this.merged === null) {
      await this.directory.load().catch(() => undefined);
    }
    return this.merged;
  }

  async currentSelection(): Promise<ModelSelection | undefined> {
    const merged = await this.mergedCatalog();
    const config = await this.currentConfig();
    if (merged === null || config === null) return undefined;
    return selectionForConfig(merged, config);
  }
}

/**
 * The seat's selectModel verb: routes one seat selection to the real chat
 * path (see the header). `sessionId`/`refresh` are read live so a thread
 * that materializes its session mid-flight is picked up.
 */
export function createSeatSelectModel(deps: {
  seatCatalog: SeatCatalog;
  getSessionId: () => string | null;
  refresh: () => void;
}): (
  selection: ModelSelection,
) => Promise<RemoteResult<SessionSelectModelValue>> {
  const { seatCatalog, getSessionId, refresh } = deps;
  return async (selection) => {
    const config = await seatCatalog.currentConfig(true);
    if (config === null) {
      return {
        ok: false,
        error: {
          code: "studio/config-unreadable",
          message:
            "The chat configuration could not be read — nothing was changed.",
          details: {},
        },
      };
    }
    const merged = await seatCatalog.mergedCatalog();
    const sessionId = getSessionId();

    if (config.backend === "langgraph") {
      const preset =
        merged !== null
          ? presetForSelection(merged, config, selection)
          : findPresetForModel(config.presets, selection.provider, selection.model);
      if (preset === null) {
        return {
          ok: false,
          error: {
            code: "studio/no-preset",
            message: `No chat preset serves ${selection.provider}/${selection.model} — the chat runtime was left unchanged.`,
            details: {},
          },
        };
      }
      const modelChanged = activePreset(config)?.id !== preset.id;
      if (modelChanged) {
        const posted = await postStudioPreset(preset);
        if (!posted.ok) {
          return {
            ok: false,
            error: { code: "studio/config-failed", message: posted.error, details: {} },
          };
        }
      }
      if (selection.reasoningEffort !== undefined) {
        // The langgraph lane takes no effort; the only honest landing is a
        // live harness session's recorded selection.
        if (sessionId === null) {
          return {
            ok: false,
            error: {
              code: "studio/effort-unsupported",
              message: modelChanged
                ? `Model switched to ${preset.model}, but reasoning effort is not supported by the current chat backend (langgraph) and this thread has no live session to record it on.`
                : "Reasoning effort is not supported by the current chat backend (langgraph) and this thread has no live session to record it on — nothing was changed.",
              details: {},
            },
          };
        }
        const mirrored = await seatCatalog.remote.session.selectModel({
          sessionId,
          provider: selection.provider,
          model: selection.model,
          reasoningEffort: selection.reasoningEffort,
        });
        if (!mirrored.ok) return mirrored as RemoteResult<SessionSelectModelValue>;
        refresh();
        return { ok: true, value: { selection } };
      }
      if (sessionId !== null) {
        // Picker precedent: keep a live session's recorded selection in
        // sync with the lane. Best-effort — the lane already landed.
        const mirrored = await seatCatalog.remote.session.selectModel({
          sessionId,
          provider: selection.provider,
          model: selection.model,
        });
        if (!mirrored.ok) {
          console.warn("seat: session model mirror failed", mirrored.error);
        }
      }
      refresh();
      return { ok: true, value: { selection } };
    }

    // Harness backend: the session itself is the chat lane.
    if (sessionId === null) {
      return {
        ok: false,
        error: {
          code: "session/not-materialized",
          message:
            "This thread has no live harness session yet — send a message first, then pick a model.",
          details: {},
        },
      };
    }
    const result = await seatCatalog.remote.session.selectModel({
      sessionId,
      provider: selection.provider,
      model: selection.model,
      ...(selection.reasoningEffort !== undefined
        ? { reasoningEffort: selection.reasoningEffort }
        : {}),
    });
    if (!result.ok) return result as RemoteResult<SessionSelectModelValue>;
    refresh();
    return { ok: true, value: { selection } };
  };
}

/** Build one clone ModelDirectory over the seat's shared catalog. */
export function createModelDirectory(deps: {
  seatCatalog: SeatCatalog;
  sessionId: string;
  projected: ObservableSnapshot<unknown>;
  isBlank: () => boolean;
  selectModel: (
    selection: ModelSelection,
  ) => Promise<RemoteResult<SessionSelectModelValue>>;
}): ModelDirectory {
  return new ModelDirectory(
    deps.selectModel,
    deps.sessionId,
    () => undefined,
    deps.seatCatalog.directory,
    deps.projected as never,
    deps.isBlank,
    undefined,
  );
}
