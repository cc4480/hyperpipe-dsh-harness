// Pure routing helpers for the composer model seat, moved out of
// components/harness/messagebox-host/catalog.ts so they can be unit-tested
// (vitest skips components/harness/**). catalog.ts re-exports everything here.
import type {
  ModelCatalog,
  ModelProviderGroup,
} from "@deepseek-ai/dsh-api-settings-controller/types";
import type { ModelSelection } from "@deepseek-ai/dsh-api-remotes/client";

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

const trimSlash = (url: string | undefined): string => (url ?? "").replace(/\/+$/, "");

/**
 * The catalog selection /api/config currently serves, or undefined when
 * nothing in the catalog serves it (a hand-written custom endpoint): the
 * seat then has no truthful in-catalog current to show.
 *
 * A stored preset matches by id. A pick that routed through a synthesized
 * provider preset (Meta, most harness-catalog models) has no stored preset,
 * so it matches by the endpoint + model it routes to — without that the seat
 * fell back to showing another model than the one serving the chat.
 */
export function selectionForConfig(
  merged: MergedCatalog,
  config: StudioConfig,
): ModelSelection | undefined {
  const active = activePreset(config);
  const servingUrl = trimSlash(config.baseUrl);
  for (const group of merged.catalog.groups) {
    for (const model of group.models) {
      const preset = presetForSelection(merged, config, {
        provider: group.id,
        model: model.id,
      });
      if (preset === null) continue;
      const serves = active
        ? preset.id === active.id
        : trimSlash(preset.baseUrl) === servingUrl && preset.model === config.model;
      if (serves) return { provider: group.id, model: model.id };
    }
  }
  return undefined;
}

/**
 * Normalize a session/projections reply to the projection map the seat reads.
 * The gateway answers with the map itself, wrapped in `values`, or with
 * `null` for a session it does not hold (e.g. a studio session that lived only
 * in a harness process that has since restarted). Anything but an object maps
 * to {} — a null map crashed the whole chat view (`getSnapshot()[key]`).
 */
export function normalizeProjections(raw: unknown): Record<string, unknown> {
  if (raw === null || typeof raw !== "object") return {};
  const wrapped = (raw as { values?: unknown }).values;
  if ("values" in raw && wrapped !== null && typeof wrapped === "object") {
    return wrapped as Record<string, unknown>;
  }
  return raw as Record<string, unknown>;
}

/** Fired on window after a model pick lands in /api/config, so every model
 * label (status pill, current-model indicator) updates at once instead of on
 * its next 15 s poll — a stale label read as "the pick did not take". */
export const STUDIO_CONFIG_CHANGED = "studio:config-changed";
