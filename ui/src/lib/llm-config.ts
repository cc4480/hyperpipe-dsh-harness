import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
    model: "deepseek-chat",
    requiresKey: true,
    description: "Auto-loads DEEPSEEK_API_KEY from .dsh-standalone/home/.credentials.yaml when present.",
  },
  {
    id: "deepseek-reasoner",
    label: "DeepSeek Reasoner (R1)",
    providerName: "DeepSeek Official",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-reasoner",
    requiresKey: true,
    description: "DeepSeek reasoning model over OpenAI-compatible API.",
  },
  {
    id: "local-proxy",
    label: "Local Tunnel / Proxy (:18080)",
    providerName: "Local OpenAI Tunnel",
    baseUrl: "http://127.0.0.1:18080/v1",
    model: "deepseek-v4.1-flash",
    requiresKey: false,
    description: "Connect to a local OpenAI-compatible proxy or tunnel running on Parrot OS.",
  },
  {
    id: "ollama-local",
    label: "Ollama Local (:11434)",
    providerName: "Ollama Local",
    baseUrl: "http://127.0.0.1:11434/v1",
    model: "qwen2.5-coder:latest",
    requiresKey: false,
    description: "Local Ollama OpenAI-compatible server.",
  },
  {
    id: "openrouter-free",
    label: "OpenRouter Free Models",
    providerName: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "deepseek/deepseek-chat-v3-0324:free",
    requiresKey: true,
    description: "Free-tier models on OpenRouter with an OpenRouter API key.",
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
    id: "opencode-tinsel-alpha-free",
    label: "Tinsel Alpha Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/tinsel-alpha-free",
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
    id: "opencode-tidepool-alpha-free",
    label: "Tidepool Alpha Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/tidepool-alpha-free",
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
    id: "opencode-flint-40b-free",
    label: "Flint 40B Free (OpenCode Free)",
    providerName: "OpenCode Free",
    baseUrl: OPENCODE_BASE_URL,
    model: "opencode/flint-40b-free",
    requiresKey: true,
    description:
      "Free (zero cost) on OpenCode. Reasoning variants: low, medium, high, xhigh, max.",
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
    id: "qwen-max",
    label: "Qwen Max (DashScope)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen-max",
    requiresKey: true,
    description: "Flagship Qwen model for complex reasoning and long-form work.",
  },
  {
    id: "qwen-plus",
    label: "Qwen Plus (DashScope)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen-plus",
    requiresKey: true,
    description: "Balanced Qwen model for everyday tasks at lower cost.",
  },
  {
    id: "qwen-turbo",
    label: "Qwen Turbo (DashScope)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen-turbo",
    requiresKey: true,
    description: "Fastest, cheapest Qwen model for simple or high-volume tasks.",
  },
  {
    id: "qwen3-coder-plus",
    label: "Qwen3 Coder Plus (DashScope)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen3-coder-plus",
    requiresKey: true,
    description: "Qwen coding model tuned for agentic software engineering.",
  },
  {
    id: "qwen-vl-max",
    label: "Qwen VL Max (DashScope)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwen-vl-max",
    requiresKey: true,
    description: "Qwen vision-language model for images and multimodal prompts.",
  },
  {
    id: "qwq-plus",
    label: "QwQ Plus (DashScope)",
    providerName: "Qwen (DashScope)",
    baseUrl: QWEN_BASE_URL,
    model: "qwq-plus",
    requiresKey: true,
    description: "Qwen reasoning model (QwQ) for step-by-step problem solving.",
  },
];

export interface LlmConfig {
  providerName: string;
  baseUrl: string;
  model: string;
  apiKey: string;
  keySource: "runtime" | "env" | "env.local" | "dsh-credentials" | "local-no-key" | "none";
}

const REPO_ROOT = process.env.SUPER_ANYTHING_ROOT
  ? resolve(process.env.SUPER_ANYTHING_ROOT)
  : resolve(process.cwd(), "..");

const ENV_LOCAL_PATH = existsSync(resolve(REPO_ROOT, "ui/package.json"))
  ? resolve(REPO_ROOT, "ui/.env.local")
  : resolve(process.cwd(), ".env.local");

const DSH_CREDENTIALS_PATH = resolve(REPO_ROOT, ".dsh-standalone/home/.credentials.yaml");

let runtimeOverride: Partial<{
  providerName: string;
  baseUrl: string;
  model: string;
  apiKey: string;
}> = {};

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
      ? "deepseek-chat"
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
  const wantsOpencode =
    model.startsWith("opencode/") ||
    baseUrl.includes("opencode.ai") ||
    baseUrl.includes("127.0.0.1:3460");
  if (wantsOpencode && !usingOpenCodeKey) {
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

  return { providerName, baseUrl, model, apiKey, keySource };
}

export function hasLlmConfig(): boolean {
  const cfg = getLlmConfig();
  return cfg.keySource !== "none";
}

export function updateLlmConfig(
  next: Partial<{ providerName: string; baseUrl: string; model: string; apiKey: string }> & {
    persist?: boolean;
  },
): LlmConfig {
  if (typeof next.providerName === "string") runtimeOverride.providerName = next.providerName;
  if (typeof next.baseUrl === "string") runtimeOverride.baseUrl = next.baseUrl.trim();
  if (typeof next.model === "string") runtimeOverride.model = next.model.trim();
  if (typeof next.apiKey === "string" && next.apiKey.trim().length > 0) {
    runtimeOverride.apiKey = next.apiKey.trim();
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
    };
    const lines = Object.entries(updated).map(([k, v]) => `${k}=${v}`);
    writeFileSync(ENV_LOCAL_PATH, lines.join("\n") + "\n", "utf8");
  }

  return merged;
}
