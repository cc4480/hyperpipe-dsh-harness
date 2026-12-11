import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";

export interface ModelPreset {
  id: string;
  label: string;
  providerName: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  description: string;
}

/**
 * OpenAI-compatible endpoint for the OpenCode free models: the local
 * OpenAI->Anthropic shim (~/claude-opencode-bridge/bridge-openai.js,
 * 127.0.0.1:3460) in front of the Dec 7 bridge on 3459. Direct calls to
 * the hosted Zen endpoint are refused (prefixed ids -> 400 "Model is
 * unavailable"; plain calls -> 429 FreeUsageLimitError, T1/T2 receipts
 * 2026-12-08), so the presets route through the local bridge transport.
 * Set OPENCODE_BASE_URL to point at a different OpenCode-compatible
 * endpoint. NOTE: this constant reads process env only — an
 * OPENCODE_BASE_URL line in ui/.env.local has no effect.
 */
const OPENCODE_BASE_URL_FALLBACK = "http://127.0.0.1:3460/v1";
const OPENCODE_BASE_URL =
  process.env.OPENCODE_BASE_URL?.trim() || OPENCODE_BASE_URL_FALLBACK;

/**
 * Alibaba DashScope OpenAI-compatible endpoint for Qwen models.
 * Override with QWEN_BASE_URL (or DASHSCOPE_BASE_URL). For users outside
 * mainland China the international endpoint is
 * https://dashscope-intl.aliyuncs.com/compatible-mode/v1.
 */
const QWEN_BASE_URL_FALLBACK = "https://dashscope.aliyuncs.com/compatible-mode/v1";
const QWEN_BASE_URL =
  process.env.QWEN_BASE_URL?.trim() ||
  process.env.DASHSCOPE_BASE_URL?.trim() ||
  QWEN_BASE_URL_FALLBACK;

export const MODEL_PRESETS: ModelPreset[] = [
  {
    id: "deepseek-official",
    label: "DeepSeek Official (DSH Key)",
    providerName: "DeepSeek Official",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-flash",
    requiresKey: true,
    description: "Auto-loads DEEPSEEK_API_KEY from .dsh-standalone/home/.credentials.yaml when present.",
  },
  {
    id: "claude-sonnet-4-5",
    label: "Claude Sonnet 4.5 (Anthropic)",
    providerName: "Anthropic",
    baseUrl: "https://api.anthropic.com/v1",
    model: "claude-sonnet-4-5",
    requiresKey: true,
    description:
      "Anthropic API (OpenAI-compatible endpoint). Needs an Anthropic API key entered in the config form — a Claude.ai subscription does not include API access.",
  },
  {
    id: "claude-opus-4-5",
    label: "Claude Opus 4.5 (Anthropic)",
    providerName: "Anthropic",
    baseUrl: "https://api.anthropic.com/v1",
    model: "claude-opus-4-5",
    requiresKey: true,
    description:
      "Anthropic API (OpenAI-compatible endpoint). Needs an Anthropic API key entered in the config form.",
  },
  {
    id: "claude-haiku-4-5",
    label: "Claude Haiku 4.5 (Anthropic)",
    providerName: "Anthropic",
    baseUrl: "https://api.anthropic.com/v1",
    model: "claude-haiku-4-5",
    requiresKey: true,
    description:
      "Anthropic API (OpenAI-compatible endpoint). Needs an Anthropic API key entered in the config form.",
  },
  {
    id: "tokenplan-auto",
    label: "auto (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "auto",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-deepseek-v4-flash-0731",
    label: "deepseek-v4-flash-0731 (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "deepseek-v4-flash-0731",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-deepseek-v4-pro",
    label: "deepseek-v4-pro (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "deepseek-v4-pro",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-deepseek-v4-pro-0813",
    label: "deepseek-v4-pro-0813 (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "deepseek-v4-pro-0813",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-deepseek-v4-1-flash",
    label: "deepseek-v4.1-flash (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "deepseek-v4.1-flash",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-deepseek-v4-1-flash-1017",
    label: "deepseek-v4.1-flash-1017 (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "deepseek-v4.1-flash-1017",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-glm-5-2",
    label: "glm-5.2 (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "glm-5.2",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-glm-5-3",
    label: "glm-5.3 (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "glm-5.3",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-glm-5-4",
    label: "glm-5.4 (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "glm-5.4",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-qwen3-6-flash",
    label: "qwen3.6-flash (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen3.6-flash",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-qwen3-7-max",
    label: "qwen3.7-max (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen3.7-max",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-qwen3-7-plus",
    label: "qwen3.7-plus (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen3.7-plus",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-qwen3-8-flash",
    label: "qwen3.8-flash (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen3.8-flash",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-qwen3-8-max",
    label: "qwen3.8-max (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen3.8-max",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "tokenplan-qwen4-max",
    label: "qwen4-max (Qwen Token Plan)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen4-max",
    requiresKey: true,
    description: "Alibaba Cloud Model Studio Token Plan model, served from the plan endpoint.",
  },
  {
    id: "local-8085-ternary-27b",
    label: "Local 8085 — Ternary 27B",
    providerName: "Local 8085",
    baseUrl: "http://127.0.0.1:8085/v1",
    model: "openset-27b-ternary.gguf",
    requiresKey: false,
    description:
      "Ternary 27B served by llama.cpp on this box (openset-27b.service). Local lane: compact prompt variant, no API key needed.",
  },
  {
    id: "custom-openai-compatible",
    label: "Custom (OpenAI-compatible)",
    providerName: "OpenAI-Compatible",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o",
    requiresKey: true,
    description:
      "Any OpenAI-compatible endpoint: type any baseUrl, model and key in the config form — the values flow through unchanged.",
  },
  {
    id: "opencode-subq-savant-1.4-free",
    label: "SubQ Savant 1.4 Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/subq-savant-1.4-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. Reasoning variants: low, high, max.",
  },
  {
    id: "opencode-muse-ember-1.1-free",
    label: "Muse Ember 1.1 Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/muse-ember-1.1-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. Reasoning variants: max.",
  },
  {
    id: "opencode-seaglass-alpha-free",
    label: "Seaglass Alpha Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/seaglass-alpha-free",
    requiresKey: true,
    description:
      "Free (zero cost) on OpenCode. Reasoning variants: minimal, low, medium, high, xhigh, max.",
  },
  {
    id: "opencode-hy4-flash-free",
    label: "Hy4 flash Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/hy4-flash-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. Reasoning variants: none, high.",
  },
  {
    id: "opencode-iceman-free",
    label: "Iceman Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/iceman-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. No reasoning variants.",
  },
  {
    id: "opencode-deepseek-v4.1-flash-free",
    label: "DeepSeek V4.1 Flash Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/deepseek-v4.1-flash-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. Reasoning variants: low, high, max.",
  },
  {
    id: "opencode-nemotron-3.5-super-vl-free",
    label: "Nemotron 3.5 Super VL Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/nemotron-3.5-super-vl-free",
    requiresKey: true,
    description:
      "Free (zero cost) on OpenCode. Reasoning variants: none, minimal, low, medium, high, xhigh.",
  },
  {
    id: "opencode-mimo-v2.6-flash-free",
    label: "MiMo-V2.6-Flash Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/mimo-v2.6-flash-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. No reasoning variants.",
  },
  {
    id: "opencode-nemotron-3.5-lightning-free",
    label: "Nemotron 3.5 Lightning Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/nemotron-3.5-lightning-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. No reasoning variants.",
  },
  {
    id: "opencode-big-pickle",
    label: "Big Pickle (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/big-pickle",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode. No reasoning variants.",
  },
  {
    id: "opencode-flint-v1-1-free",
    label: "Flint v1.1 Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/flint-v1.1-free",
    requiresKey: true,
    description: "Free (zero cost) on OpenCode via the local shim.",
  },
  {
    id: "local-helper-0-8b",
    label: "Helper 0.8B (Local llama.cpp)",
    providerName: "Local llama.cpp",
    baseUrl: "http://127.0.0.1:8090/v1",
    model: "helper-0.8b",
    requiresKey: false,
    description: "Local llama.cpp helper model on this box.",
  },
];


/** Omarchy-style fit check (Carlos, 2026-12-08): a preset whose model names
 * a GGUF file in ~/models runs locally on this box, so it gets a fit verdict
 * against total RAM — "fits" <= 60%, "tight" <= 85%, "wontfit" above that.
 * Hosted presets get "cloud" (no local footprint); a local-lane preset whose
 * GGUF is not on disk gets "unknown". The ternary 27B is the recommended
 * local pick. Computed per request from /proc/meminfo + the files on disk,
 * so it tracks the machine it actually runs on. */
export type ModelFit = "fits" | "tight" | "wontfit" | "cloud" | "unknown";

export interface ModelPresetWithFit extends ModelPreset {
  fit: ModelFit;
  recommended: boolean;
}

const RECOMMENDED_LOCAL_PRESET_ID = "local-8085-ternary-27b";

function totalRamBytes(): number {
  try {
    const m = readFileSync("/proc/meminfo", "utf8").match(/^MemTotal:\s+(\d+)\s+kB/m);
    return m ? Number(m[1]) * 1024 : 0;
  } catch {
    return 0;
  }
}

function localModelSizes(): Map<string, number> {
  const out = new Map<string, number>();
  try {
    const dir = resolve(homedir(), "models");
    for (const name of readdirSync(dir)) {
      try {
        out.set(name, statSync(resolve(dir, name)).size);
      } catch {
        /* unreadable entry: skip */
      }
    }
  } catch {
    /* no ~/models dir: no local models */
  }
  return out;
}

export function getModelPresets(): ModelPresetWithFit[] {
  const total = totalRamBytes();
  const sizes = localModelSizes();
  return MODEL_PRESETS.map((p) => {
    const file = p.model.split("/").pop() ?? "";
    const bytes = sizes.get(file);
    let fit: ModelFit = "cloud";
    if (bytes !== undefined) {
      if (!total) fit = "unknown";
      else if (bytes <= total * 0.6) fit = "fits";
      else if (bytes <= total * 0.85) fit = "tight";
      else fit = "wontfit";
    } else if (file.endsWith(".gguf") && laneForBaseUrl(p.baseUrl) === "local") {
      fit = "unknown";
    }
    return { ...p, fit, recommended: p.id === RECOMMENDED_LOCAL_PRESET_ID };
  });
}

/** Which transport lane a config targets: a model served on this box
 * ("local") or a hosted API endpoint ("api"). Derived from the baseUrl
 * host — see laneForBaseUrl. */
export type LlmLane = "local" | "api";

/** Sampling parameters handed to the chat model. The defaults are the
 * same on both lanes (consistency); only maxTokens differs, because the
 * local 27B's context is precious. Overridable per config via
 * updateLlmConfig({ sampling }) or the LLM_TEMPERATURE / LLM_TOP_P /
 * LLM_MAX_TOKENS env / .env.local entries. */
export interface LlmSampling {
  temperature: number;
  topP: number;
  maxTokens: number;
}

/** System-prompt variant for the lane: the local lane gets the compact
 * OpenLang contract (prefill cost dominates there), hosted APIs get the
 * full generated library prompt. */
export type LlmPromptVariant = "compact" | "full";

export interface LlmConfig {
  providerName: string;
  baseUrl: string;
  model: string;
  apiKey: string;
  keySource: "runtime" | "env" | "env.local" | "dsh-credentials" | "local-no-key" | "none";
  /** Derived: "local" when baseUrl's host is loopback / a tailnet alias. */
  lane: LlmLane;
  /** Derived: sampling defaults for the lane, with per-config overrides. */
  sampling: LlmSampling;
  /** Derived: "compact" on the local lane, "full" on the api lane. */
  promptVariant: LlmPromptVariant;
  /** Named credentials this endpoint's provider accepts ([] = local, no key;
   * null = unrecognised endpoint). Names only, never values. */
  keyNames: string[] | null;
}

/** Where a credential may come from: process env, ui/.env.local, the dsh
 * credential store, and a key typed into the config form this run. */
export interface KeyLookup {
  env: Record<string, string | undefined>;
  file: Record<string, string>;
  store: (name: string) => string;
  runtime?: string;
}

/**
 * The named credentials a provider's endpoint accepts, most specific first.
 * [] for a local endpoint that needs none; null for an endpoint this app does
 * not recognise (only the generic OPENAI_API_KEY or a typed key may go there).
 */
export function providerKeyNames(baseUrl: string, model: string): string[] | null {
  let host = "";
  try {
    host = new URL(baseUrl).host.toLowerCase();
  } catch {
    /* unparseable: treated as unrecognised below */
  }
  if (
    model.startsWith("opencode/") ||
    host === "opencode.ai" ||
    host.endsWith(".opencode.ai") ||
    host === "127.0.0.1:3460" ||
    host === "localhost:3460"
  ) {
    return ["OPENCODE_API_KEY"];
  }
  if (host === "api.meta.ai") return ["MODEL_API_KEY", "META_API_KEY"];
  if (host.endsWith(".aliyuncs.com") || host.includes("dashscope")) return ["QWEN_API_KEY", "DASHSCOPE_API_KEY"];
  if (host === "api.deepseek.com") return ["DEEPSEEK_API_KEY"];
  if (host === "api.anthropic.com") return ["ANTHROPIC_API_KEY"];
  if (laneForBaseUrl(baseUrl) === "local") return [];
  return null;
}

/**
 * The key for one endpoint. A recognised provider gets its OWN named key
 * (process env, then ui/.env.local, then the dsh store); failing that, only a
 * key the user typed in the config form or the generic OPENAI_API_KEY. It
 * never borrows another provider's named key: the old global chain sent the
 * Qwen key to whatever endpoint was configured (Meta answered 401). A typed
 * key does not override a named one, because the typed key is persisted as
 * the single generic OPENAI_API_KEY and would otherwise follow every switch.
 */
export function resolveProviderKey(
  baseUrl: string,
  model: string,
  lookup: KeyLookup,
): { apiKey: string; keySource: LlmConfig["keySource"]; keyNames: string[] | null } {
  const keyNames = providerKeyNames(baseUrl, model);
  const names = keyNames ?? [];
  for (const name of names) {
    const v = lookup.env[name]?.trim();
    if (v) return { apiKey: v, keySource: "env", keyNames };
  }
  for (const name of names) {
    const v = lookup.file[name]?.trim();
    if (v) return { apiKey: v, keySource: "env.local", keyNames };
  }
  for (const name of names) {
    const v = lookup.store(name).trim();
    if (v) return { apiKey: v, keySource: "dsh-credentials", keyNames };
  }
  const typed = lookup.runtime?.trim();
  if (typed) return { apiKey: typed, keySource: "runtime", keyNames };
  const genericEnv = lookup.env.OPENAI_API_KEY?.trim();
  if (genericEnv) return { apiKey: genericEnv, keySource: "env", keyNames };
  const genericFile = lookup.file.OPENAI_API_KEY?.trim();
  if (genericFile) return { apiKey: genericFile, keySource: "env.local", keyNames };
  return { apiKey: "", keySource: keyNames !== null && keyNames.length === 0 ? "local-no-key" : "none", keyNames };
}

const REPO_ROOT = process.env.SUPER_ANYTHING_ROOT
  ? resolve(process.env.SUPER_ANYTHING_ROOT)
  : resolve(process.cwd(), "..");

const ENV_LOCAL_PATH = existsSync(resolve(REPO_ROOT, "ui/package.json"))
  ? resolve(REPO_ROOT, "ui/.env.local")
  : resolve(process.cwd(), ".env.local");

const DSH_CREDENTIALS_PATH = resolve(REPO_ROOT, ".dsh-standalone/home/.credentials.yaml");

const runtimeOverride: Partial<{
  providerName: string;
  baseUrl: string;
  model: string;
  apiKey: string;
  sampling: Partial<LlmSampling>;
}> = {};

/**
 * Lane derivation: "local" when the baseUrl host is on this box —
 * 127.0.0.0/8, localhost, ::1, or a Tailscale address (100.64.0.0/10
 * CGNAT range, the tailnet loopback alias for this machine). Anything
 * else — hosted APIs, LAN hosts, unparseable URLs — is the "api" lane.
 */
export function laneForBaseUrl(baseUrl: string): LlmLane {
  let host = "";
  try {
    host = new URL(baseUrl).hostname.toLowerCase();
  } catch {
    return "api";
  }
  if (host === "localhost" || host.endsWith(".localhost")) return "local";
  if (host === "::1" || host.startsWith("127.")) return "local";
  const tailnet = host.match(/^100\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (tailnet) {
    const second = Number(tailnet[1]);
    if (second >= 64 && second <= 127) return "local";
  }
  return "api";
}

function parseSamplingNumber(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const n = Number(raw.trim());
  return Number.isFinite(n) ? n : undefined;
}

/** Sampling resolution: runtime override -> process.env -> ui/.env.local
 * -> lane defaults (temperature 0.3, topP 0.9 on both lanes; maxTokens
 * 2048 local / 4096 api). Out-of-range values fall back to the default. */
function resolveSampling(lane: LlmLane, fileEnv: Record<string, string>): LlmSampling {
  const env = process.env;
  const temperature =
    runtimeOverride.sampling?.temperature ??
    parseSamplingNumber(env.LLM_TEMPERATURE) ??
    parseSamplingNumber(fileEnv.LLM_TEMPERATURE) ??
    0.3;
  const topP =
    runtimeOverride.sampling?.topP ??
    parseSamplingNumber(env.LLM_TOP_P) ??
    parseSamplingNumber(fileEnv.LLM_TOP_P) ??
    0.9;
  const maxTokens =
    runtimeOverride.sampling?.maxTokens ??
    parseSamplingNumber(env.LLM_MAX_TOKENS) ??
    parseSamplingNumber(fileEnv.LLM_MAX_TOKENS) ??
    (lane === "local" ? 2048 : 4096);
  return {
    temperature: temperature >= 0 && temperature <= 2 ? temperature : 0.3,
    topP: topP > 0 && topP <= 1 ? topP : 0.9,
    maxTokens: maxTokens > 0 ? Math.floor(maxTokens) : lane === "local" ? 2048 : 4096,
  };
}

function readEnvFile(): Record<string, string> {
  if (!existsSync(ENV_LOCAL_PATH)) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(ENV_LOCAL_PATH, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

/** Reads a named credential from .dsh-standalone/home/.credentials.yaml if present. */
function readDshCredential(name: string): string {
  if (!existsSync(DSH_CREDENTIALS_PATH)) return "";
  try {
    const raw = readFileSync(DSH_CREDENTIALS_PATH, "utf8");
    const m = raw.match(new RegExp(`^\\s*${name}\\s*:\\s*([^\\s#]+)`, "m"));
    return m ? m[1].replace(/^["']|["']$/g, "").trim() : "";
  } catch {
    return "";
  }
}

function readDshDeepseekKey(): string {
  return readDshCredential("DEEPSEEK_API_KEY");
}

function readDshOpencodeKey(): string {
  return readDshCredential("OPENCODE_API_KEY");
}

export function getLlmConfig(): LlmConfig {
  const fileEnv = readEnvFile();
  const dshKey = readDshDeepseekKey();

  // A local OpenAI-compatible endpoint (llama.cpp / Ollama on this box) must
  // never be handed the DeepSeek credential from the dsh store: resolve the
  // configured base URL first so the key chain below can skip that fallback
  // for local targets. The local server ignores auth, and borrowing the key
  // would also misreport keySource in /api/config.
  const configuredBaseUrl =
    runtimeOverride.baseUrl ?? process.env.OPENAI_BASE_URL ?? fileEnv.OPENAI_BASE_URL ?? "";
  const configuredIsLocal =
    configuredBaseUrl.includes("127.0.0.1") || configuredBaseUrl.includes("localhost");

  // Resolve API key priority: runtime override -> process.env -> ui/.env.local -> .dsh-standalone/.credentials.yaml
  // OPENCODE_API_KEY and the Qwen keys (QWEN_API_KEY/DASHSCOPE_API_KEY) are
  // slotted next to the other env keys without disturbing the relative order
  // of the existing sources. Qwen keys use the same "env" keySource.
  // One key per provider: DASHSCOPE_API_KEY is only an alias of the single
  // Qwen slot (first non-empty wins), never a second independent entry.
  const qwenEnvKey =
    process.env.QWEN_API_KEY?.trim() || process.env.DASHSCOPE_API_KEY?.trim() || "";
  const qwenFileKey = fileEnv.QWEN_API_KEY?.trim() || fileEnv.DASHSCOPE_API_KEY?.trim() || "";

  let apiKey = "";
  let keySource: LlmConfig["keySource"] = "none";
  let usingOpenCodeKey = false;
  let usingQwenKey = false;

  if (runtimeOverride.apiKey && runtimeOverride.apiKey.trim()) {
    apiKey = runtimeOverride.apiKey.trim();
    keySource = "runtime";
  } else if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()) {
    apiKey = process.env.OPENAI_API_KEY.trim();
    keySource = "env";
  } else if (process.env.DEEPSEEK_API_KEY && process.env.DEEPSEEK_API_KEY.trim()) {
    apiKey = process.env.DEEPSEEK_API_KEY.trim();
    keySource = "env";
  } else if (process.env.OPENCODE_API_KEY && process.env.OPENCODE_API_KEY.trim()) {
    apiKey = process.env.OPENCODE_API_KEY.trim();
    keySource = "env";
    usingOpenCodeKey = true;
  } else if (qwenEnvKey) {
    apiKey = qwenEnvKey;
    keySource = "env";
    usingQwenKey = true;
  } else if (fileEnv.OPENAI_API_KEY && fileEnv.OPENAI_API_KEY.trim()) {
    apiKey = fileEnv.OPENAI_API_KEY.trim();
    keySource = "env.local";
  } else if (fileEnv.OPENCODE_API_KEY && fileEnv.OPENCODE_API_KEY.trim()) {
    apiKey = fileEnv.OPENCODE_API_KEY.trim();
    keySource = "env.local";
    usingOpenCodeKey = true;
  } else if (qwenFileKey) {
    apiKey = qwenFileKey;
    keySource = "env.local";
    usingQwenKey = true;
  } else if (dshKey && !configuredIsLocal) {
    apiKey = dshKey;
    keySource = "dsh-credentials";
  }

  const defaultBaseUrl =
    keySource === "dsh-credentials"
      ? "https://api.deepseek.com/v1"
      : usingQwenKey
        ? QWEN_BASE_URL
        : usingOpenCodeKey
          ? OPENCODE_BASE_URL
          : "https://api.openai.com/v1";

  const defaultModel =
    keySource === "dsh-credentials"
      ? "deepseek-flash"
      : usingQwenKey
        ? "qwen-max"
        : usingOpenCodeKey
          ? "opencode/big-pickle"
          : "gpt-4o";

  const baseUrl =
    runtimeOverride.baseUrl ??
    process.env.OPENAI_BASE_URL ??
    fileEnv.OPENAI_BASE_URL ??
    defaultBaseUrl;

  const model =
    runtimeOverride.model ??
    process.env.OPENAI_MODEL ??
    fileEnv.OPENAI_MODEL ??
    defaultModel;

  // Provider-aware key selection for OpenCode picks: the generic chain
  // above resolves whichever key happens to be configured globally (on
  // this box that is the Qwen key, and for a local shim URL the DeepSeek
  // fallback is skipped entirely, leaving no key at all — which also
  // locks the OpenCode presets in the picker via hasApiKey). When the
  // merged config names an OpenCode model/endpoint, the credential for
  // the turn is the OpenCode entry from the dsh credentials store.
  // A configured endpoint (a picker choice, or OPENAI_BASE_URL) gets its own
  // provider's key; the chain above only decides the defaults when nothing
  // is configured.
  let keyNames: string[] | null = providerKeyNames(baseUrl, model);
  if (configuredBaseUrl) {
    const resolved = resolveProviderKey(baseUrl, model, {
      env: process.env,
      file: fileEnv,
      store: readDshCredential,
      runtime: runtimeOverride.apiKey,
    });
    apiKey = resolved.apiKey;
    keySource = resolved.keySource;
    keyNames = resolved.keyNames;
  }

  const wantsOpencode =
    model.startsWith("opencode/") ||
    baseUrl.includes("opencode.ai") ||
    baseUrl.includes("127.0.0.1:3460");
  if (!configuredBaseUrl && wantsOpencode && !usingOpenCodeKey) {
    const ocKey = readDshOpencodeKey();
    if (ocKey) {
      apiKey = ocKey;
      keySource = "dsh-credentials";
      usingOpenCodeKey = true;
      usingQwenKey = false;
    }
  }

  const isLocal = baseUrl.includes("127.0.0.1") || baseUrl.includes("localhost");
  if (!apiKey && isLocal) {
    keySource = "local-no-key";
  }

  const providerName =
    runtimeOverride.providerName ??
    process.env.LLM_PROVIDER_NAME ??
    fileEnv.LLM_PROVIDER_NAME ??
    (isLocal
      ? "Local Tunnel"
      : baseUrl.includes("deepseek.com")
        ? "DeepSeek Official"
        : baseUrl.includes("opencode.ai")
          ? "OpenCode Free"
          : baseUrl.includes("dashscope") || baseUrl.includes("qwen")
            ? "Qwen (DashScope)"
            : "OpenAI-Compatible");

  const lane = laneForBaseUrl(baseUrl);
  const sampling = resolveSampling(lane, fileEnv);
  const promptVariant: LlmPromptVariant = lane === "local" ? "compact" : "full";

  return { providerName, baseUrl, model, apiKey, keySource, lane, sampling, promptVariant, keyNames };
}

/** The key an endpoint would be called with, resolved exactly as a chat turn
 * on it would be (named provider key, then a typed/generic key). */
export function keyForEndpoint(baseUrl: string, model: string): { apiKey: string; keyNames: string[] | null } {
  const r = resolveProviderKey(baseUrl, model, {
    env: process.env,
    file: readEnvFile(),
    store: readDshCredential,
    runtime: runtimeOverride.apiKey,
  });
  return { apiKey: r.apiKey, keyNames: r.keyNames };
}

export function hasLlmConfig(): boolean {
  const cfg = getLlmConfig();
  return cfg.keySource !== "none";
}

export function updateLlmConfig(
  next: Partial<{
    providerName: string;
    baseUrl: string;
    model: string;
    apiKey: string;
    sampling: Partial<LlmSampling>;
  }> & {
    persist?: boolean;
  },
): LlmConfig {
  if (typeof next.providerName === "string") runtimeOverride.providerName = next.providerName;
  if (typeof next.baseUrl === "string") runtimeOverride.baseUrl = next.baseUrl.trim();
  if (typeof next.model === "string") runtimeOverride.model = next.model.trim();
  if (typeof next.apiKey === "string" && next.apiKey.trim().length > 0) {
    runtimeOverride.apiKey = next.apiKey.trim();
  }
  if (next.sampling && typeof next.sampling === "object") {
    const s: Partial<LlmSampling> = { ...runtimeOverride.sampling };
    if (typeof next.sampling.temperature === "number" && Number.isFinite(next.sampling.temperature)) {
      s.temperature = next.sampling.temperature;
    }
    if (typeof next.sampling.topP === "number" && Number.isFinite(next.sampling.topP)) {
      s.topP = next.sampling.topP;
    }
    if (typeof next.sampling.maxTokens === "number" && Number.isFinite(next.sampling.maxTokens)) {
      s.maxTokens = next.sampling.maxTokens;
    }
    runtimeOverride.sampling = s;
  }

  const merged = getLlmConfig();

  if (next.persist) {
    const existing = readEnvFile();
    const updated: Record<string, string> = {
      ...existing,
      LLM_PROVIDER_NAME: merged.providerName,
      OPENAI_BASE_URL: merged.baseUrl,
      OPENAI_MODEL: merged.model,
      ...(runtimeOverride.apiKey ? { OPENAI_API_KEY: runtimeOverride.apiKey } : {}),
      ...(next.sampling
        ? {
            LLM_TEMPERATURE: String(merged.sampling.temperature),
            LLM_TOP_P: String(merged.sampling.topP),
            LLM_MAX_TOKENS: String(merged.sampling.maxTokens),
          }
        : {}),
    };
    const lines = Object.entries(updated).map(([k, v]) => `${k}=${v}`);
    writeFileSync(ENV_LOCAL_PATH, lines.join("\n") + "\n", "utf8");
  }

  return merged;
}
