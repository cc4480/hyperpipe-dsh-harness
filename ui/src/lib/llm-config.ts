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

/** Reads DEEPSEEK_API_KEY from .dsh-standalone/home/.credentials.yaml if present. */
function readDshDeepseekKey(): string {
  if (!existsSync(DSH_CREDENTIALS_PATH)) return "";
  try {
    const raw = readFileSync(DSH_CREDENTIALS_PATH, "utf8");
    const m = raw.match(/^\s*DEEPSEEK_API_KEY\s*:\s*([^\s#]+)/m);
    return m ? m[1].replace(/^["']|["']$/g, "").trim() : "";
  } catch {
    return "";
  }
}

export function getLlmConfig(): LlmConfig {
  const fileEnv = readEnvFile();
  const dshKey = readDshDeepseekKey();

  // Resolve API key priority: runtime override -> process.env -> ui/.env.local -> .dsh-standalone/.credentials.yaml
  let apiKey = "";
  let keySource: LlmConfig["keySource"] = "none";

  if (runtimeOverride.apiKey && runtimeOverride.apiKey.trim()) {
    apiKey = runtimeOverride.apiKey.trim();
    keySource = "runtime";
  } else if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()) {
    apiKey = process.env.OPENAI_API_KEY.trim();
    keySource = "env";
  } else if (process.env.DEEPSEEK_API_KEY && process.env.DEEPSEEK_API_KEY.trim()) {
    apiKey = process.env.DEEPSEEK_API_KEY.trim();
    keySource = "env";
  } else if (fileEnv.OPENAI_API_KEY && fileEnv.OPENAI_API_KEY.trim()) {
    apiKey = fileEnv.OPENAI_API_KEY.trim();
    keySource = "env.local";
  } else if (dshKey) {
    apiKey = dshKey;
    keySource = "dsh-credentials";
  }

  const defaultBaseUrl =
    keySource === "dsh-credentials"
      ? "https://api.deepseek.com/v1"
      : "https://api.openai.com/v1";

  const defaultModel = keySource === "dsh-credentials" ? "deepseek-chat" : "gpt-4o";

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
