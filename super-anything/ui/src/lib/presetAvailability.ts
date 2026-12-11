// Which model presets the composer picker may list: only ones that can
// answer right now. A preset is hidden while its provider has no key, its
// local server is not answering, or (DeepSeek) the account has no balance —
// and comes back by itself once that changes. The model serving the chat is
// never hidden, so the picker can always name it.
import { laneForBaseUrl } from "./llm-config";

export interface PresetLike {
  id: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
}

export interface AvailabilityProbes {
  /** The key this preset would be sent with, and the named keys its provider accepts. */
  keyFor: (preset: PresetLike) => { apiKey: string; keyNames: string[] | null };
  /** Whether anything answers HTTP at this (local) base URL. */
  endpointUp: (baseUrl: string) => Promise<boolean>;
  /** DeepSeek account state: true/false, or null when it cannot be checked. */
  deepseekHasBalance: (apiKey: string) => Promise<boolean | null>;
}

export interface HiddenPreset {
  id: string;
  reason: string;
}

/** The custom endpoint is a form template, never a pickable model; leave it as it is. */
const TEMPLATE_IDS = new Set(["custom-openai-compatible"]);
const trimSlash = (url: string): string => url.replace(/\/+$/, "");

function hostOf(baseUrl: string): string {
  try {
    return new URL(baseUrl).host;
  } catch {
    return baseUrl;
  }
}

async function unavailableReason(preset: PresetLike, probes: AvailabilityProbes): Promise<string | null> {
  const { apiKey, keyNames } = probes.keyFor(preset);
  if (!apiKey && keyNames !== null && keyNames.length > 0) {
    return `no API key (set ${keyNames.join(" or ")})`;
  }
  if (laneForBaseUrl(preset.baseUrl) === "local") {
    return (await probes.endpointUp(preset.baseUrl)) ? null : `nothing is answering at ${hostOf(preset.baseUrl)}`;
  }
  if (hostOf(preset.baseUrl) === "api.deepseek.com" && apiKey) {
    return (await probes.deepseekHasBalance(apiKey)) === false ? "the DeepSeek account has no available balance" : null;
  }
  return null;
}

/** Split presets into the ones the picker lists and the ones it hides (with why), order kept. */
export async function filterAvailablePresets<T extends PresetLike>(
  presets: T[],
  active: { baseUrl: string; model: string },
  probes: AvailabilityProbes,
): Promise<{ presets: T[]; hidden: HiddenPreset[] }> {
  const activeUrl = trimSlash(active.baseUrl);
  const reasons = await Promise.all(
    presets.map(async (preset) => {
      if (TEMPLATE_IDS.has(preset.id)) return null;
      if (trimSlash(preset.baseUrl) === activeUrl && preset.model === active.model) return null;
      return unavailableReason(preset, probes);
    }),
  );
  const kept: T[] = [];
  const hidden: HiddenPreset[] = [];
  presets.forEach((preset, i) => {
    const reason = reasons[i];
    if (reason === null) kept.push(preset);
    else hidden.push({ id: preset.id, reason });
  });
  return { presets: kept, hidden };
}

/* ------------------------------------------------------------------ */
/* Live probes (cached: the picker polls /api/config every few seconds). */
/* ------------------------------------------------------------------ */

const ENDPOINT_TTL_MS = 20_000;
const BALANCE_TTL_MS = 10 * 60_000;
const endpointCache = new Map<string, { up: boolean; at: number }>();
const balanceCache = new Map<string, { value: boolean | null; at: number }>();

async function liveEndpointUp(baseUrl: string): Promise<boolean> {
  const hit = endpointCache.get(baseUrl);
  if (hit && Date.now() - hit.at < ENDPOINT_TTL_MS) return hit.up;
  let up = false;
  try {
    // Any HTTP answer means a server is there; only a refused/timed-out connection is "down".
    await fetch(`${trimSlash(baseUrl)}/models`, { signal: AbortSignal.timeout(800) });
    up = true;
  } catch {
    up = false;
  }
  endpointCache.set(baseUrl, { up, at: Date.now() });
  return up;
}

async function liveDeepseekHasBalance(apiKey: string): Promise<boolean | null> {
  const hit = balanceCache.get(apiKey);
  if (hit && Date.now() - hit.at < BALANCE_TTL_MS) return hit.value;
  let value: boolean | null = null;
  try {
    const res = await fetch("https://api.deepseek.com/user/balance", {
      headers: { authorization: `Bearer ${apiKey}`, accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const body = (await res.json()) as { is_available?: unknown };
      if (typeof body.is_available === "boolean") value = body.is_available;
    }
  } catch {
    value = null; // unknown: keep the preset listed
  }
  balanceCache.set(apiKey, { value, at: Date.now() });
  return value;
}

export function liveProbes(keyFor: AvailabilityProbes["keyFor"]): AvailabilityProbes {
  return { keyFor, endpointUp: liveEndpointUp, deepseekHasBalance: liveDeepseekHasBalance };
}
