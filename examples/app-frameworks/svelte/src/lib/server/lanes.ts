// Shared lane configuration for the chat route and the models health probe.
// Model-agnostic by design: every hosted lane is optional, and the generic
// OpenAI-compatible lane works with ANY provider the owner seats (Qwen
// token-plan, a local gateway, vLLM, ...) — no OpenAI account required.
import { env } from "$env/dynamic/private";

/** Zen lane base: the local OpenAI-compatible bridge to opencode.
 * Default stays :8093 (the standalone adapter); start-openui.sh points it
 * at the hyperpipe opencode shim on :3460, which serves the same free
 * models and accepts both bare and opencode/-prefixed ids.
 */
export function zenBaseURL(): string {
  return env.OPENUI_ZEN_BASE_URL ?? "http://localhost:8093/v1";
}

export interface CompatConfig {
  baseURL: string;
  apiKey: string;
  model: string;
}

/** Generic OpenAI-compatible lane from the owner's environment.
 * Precedence: explicit OPENUI_COMPAT_* > QWEN_* > the generic OPENAI_*
 * naming (which on this box points at the Qwen token-plan endpoint, not
 * OpenAI). Returns null when unconfigured — callers fall through to the
 * free lanes.
 */
export function compatConfig(): CompatConfig | null {
  const baseURL = env.OPENUI_COMPAT_BASE_URL ?? env.QWEN_BASE_URL ?? env.OPENAI_BASE_URL;
  const apiKey = env.OPENUI_COMPAT_API_KEY ?? env.QWEN_API_KEY ?? env.OPENAI_API_KEY;
  const model = env.OPENUI_COMPAT_MODEL ?? env.OPENAI_MODEL ?? "qwen4-max";
  if (!baseURL || !apiKey) return null;
  return { baseURL, apiKey, model };
}
