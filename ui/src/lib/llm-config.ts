import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export interface LlmConfig {
  providerName: string;
  baseUrl: string;
  model: string;
  apiKey: string;
}

const REPO_ROOT = process.env.SUPER_ANYTHING_ROOT
  ? resolve(process.env.SUPER_ANYTHING_ROOT)
  : resolve(process.cwd(), "..");

const ENV_LOCAL_PATH = existsSync(resolve(REPO_ROOT, "ui/package.json"))
  ? resolve(REPO_ROOT, "ui/.env.local")
  : resolve(process.cwd(), ".env.local");

let runtimeOverride: Partial<LlmConfig> = {};

function readEnvFile(): Record<string, string> {
  if (!existsSync(ENV_LOCAL_PATH)) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(ENV_LOCAL_PATH, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

export function getLlmConfig(): LlmConfig {
  const fileEnv = readEnvFile();
  const baseUrl =
    runtimeOverride.baseUrl ??
    process.env.OPENAI_BASE_URL ??
    fileEnv.OPENAI_BASE_URL ??
    "https://api.openai.com/v1";
  const model =
    runtimeOverride.model ??
    process.env.OPENAI_MODEL ??
    fileEnv.OPENAI_MODEL ??
    "gpt-4o";
  const apiKey =
    runtimeOverride.apiKey ??
    process.env.OPENAI_API_KEY ??
    fileEnv.OPENAI_API_KEY ??
    "";
  const providerName =
    runtimeOverride.providerName ??
    process.env.LLM_PROVIDER_NAME ??
    fileEnv.LLM_PROVIDER_NAME ??
    (baseUrl.includes("127.0.0.1") || baseUrl.includes("localhost")
      ? "DeepAI Code / Local Tunnel"
      : "OpenAI-Compatible");

  return { providerName, baseUrl, model, apiKey };
}

export function hasLlmConfig(): boolean {
  const cfg = getLlmConfig();
  // Local/tunnel endpoints often work with any non-empty placeholder key or no key
  if (cfg.apiKey.trim().length > 0) return true;
  return cfg.baseUrl.includes("127.0.0.1") || cfg.baseUrl.includes("localhost");
}

export function updateLlmConfig(
  next: Partial<LlmConfig> & { persist?: boolean },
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
      ...(merged.apiKey ? { OPENAI_API_KEY: merged.apiKey } : {}),
    };
    const lines = Object.entries(updated).map(([k, v]) => `${k}=${v}`);
    writeFileSync(ENV_LOCAL_PATH, lines.join("\n") + "\n", "utf8");
  }

  return merged;
}
