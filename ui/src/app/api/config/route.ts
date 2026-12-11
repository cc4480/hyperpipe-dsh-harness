import { chmodSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { getLlmConfig, getModelPresets, hasLlmConfig, keyForEndpoint, updateLlmConfig } from "@/lib/llm-config";
import { filterAvailablePresets, liveProbes } from "@/lib/presetAvailability";
import { isAuthorizedApiRequest } from "@/lib/app-remote-access";

export const runtime = "nodejs";

const MAX_PROVIDER_NAME = 200;
const MAX_BASE_URL = 2048;
const MAX_MODEL = 200;
const MAX_API_KEY = 4096;

// Mirrors the resolution in lib/llm-config.ts so persist can chmod the file it writes.
const REPO_ROOT = process.env.SUPER_ANYTHING_ROOT
  ? resolve(process.env.SUPER_ANYTHING_ROOT)
  : resolve(process.cwd(), "..");
const ENV_LOCAL_PATH = existsSync(resolve(REPO_ROOT, "ui/package.json"))
  ? resolve(REPO_ROOT, "ui/.env.local")
  : resolve(process.cwd(), ".env.local");

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function fail(message: string, status = 400) {
  return json({ ok: false, error: message }, status);
}

export async function GET() {
  try {
    const cfg = getLlmConfig();
    // The picker lists only models that can answer now; the rest come back
    // on their own once their key, local server or DeepSeek balance is there.
    const { presets, hidden } = await filterAvailablePresets(
      getModelPresets(),
      { baseUrl: cfg.baseUrl, model: cfg.model },
      liveProbes((preset) => keyForEndpoint(preset.baseUrl, preset.model)),
    );
    return json({
      providerName: cfg.providerName,
      baseUrl: cfg.baseUrl,
      model: cfg.model,
      keySource: cfg.keySource,
      hasApiKey: cfg.apiKey.trim().length > 0,
      configured: hasLlmConfig(),
      // Which backend drives /api/chat, mirrored from agent.ts agentBackend()
      // so the client can tell whether the Studio config (langgraph) or the
      // harness session is the live chat driver.
      backend: process.env.STUDIO_AGENT_BACKEND === "langgraph" ? "langgraph" : "harness",
      lane: cfg.lane,
      sampling: cfg.sampling,
      promptVariant: cfg.promptVariant,
      presets,
      hiddenPresets: hidden,
    });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
}

export async function POST(request: Request) {
  // AUDIT H1: POST persists the API key; require a paired app session (or
  // loopback) in-handler. GET stays open: it never returns the key itself.
  if (!isAuthorizedApiRequest(request)) {
    return fail("unauthorized", 401);
  }
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail("invalid JSON body");
  }

  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return fail("body must be a JSON object");
  }
  const body = raw as Record<string, unknown>;

  const next: {
    providerName?: string;
    baseUrl?: string;
    model?: string;
    apiKey?: string;
    persist?: boolean;
  } = {};

  if (body.providerName !== undefined) {
    if (typeof body.providerName !== "string") {
      return fail("providerName must be a string");
    }
    if (body.providerName.length > MAX_PROVIDER_NAME) {
      return fail(`providerName must be at most ${MAX_PROVIDER_NAME} characters`);
    }
    next.providerName = body.providerName.trim();
  }

  if (body.baseUrl !== undefined) {
    if (typeof body.baseUrl !== "string") {
      return fail("baseUrl must be a string");
    }
    const value = body.baseUrl.trim();
    if (value.length > MAX_BASE_URL) {
      return fail(`baseUrl must be at most ${MAX_BASE_URL} characters`);
    }
    if (value !== "") {
      let url: URL;
      try {
        url = new URL(value);
      } catch {
        return fail("baseUrl must be an http(s) URL or empty");
      }
      if ((url.protocol !== "http:" && url.protocol !== "https:") || !url.hostname) {
        return fail("baseUrl must be an http(s) URL or empty");
      }
    }
    next.baseUrl = value;
  }

  if (body.model !== undefined) {
    if (typeof body.model !== "string") {
      return fail("model must be a string");
    }
    if (body.model.length > MAX_MODEL) {
      return fail(`model must be at most ${MAX_MODEL} characters`);
    }
    if (body.model.trim() === "") {
      return fail("model must be a non-empty string");
    }
    next.model = body.model.trim();
  }

  if (body.apiKey !== undefined) {
    if (typeof body.apiKey !== "string") {
      return fail("apiKey must be a string");
    }
    if (body.apiKey.length > MAX_API_KEY) {
      return fail(`apiKey must be at most ${MAX_API_KEY} characters`);
    }
    next.apiKey = body.apiKey;
  }

  if (body.persist !== undefined) {
    if (typeof body.persist !== "boolean") {
      return fail("persist must be a boolean");
    }
    next.persist = body.persist;
  }

  try {
    const updated = updateLlmConfig(next);
    if (next.persist) {
      // updateLlmConfig writes ui/.env.local with the default umask; lock it down here.
      chmodSync(ENV_LOCAL_PATH, 0o600);
    }
    return json({
      ok: true,
      providerName: updated.providerName,
      baseUrl: updated.baseUrl,
      model: updated.model,
      keySource: updated.keySource,
      hasApiKey: updated.apiKey.trim().length > 0,
      configured: hasLlmConfig(),
      ...(next.persist ? { persisted: true } : {}),
    });
  } catch (err) {
    return fail(err instanceof Error ? err.message : String(err), 500);
  }
}
