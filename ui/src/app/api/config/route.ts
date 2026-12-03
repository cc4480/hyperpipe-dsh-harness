import { getLlmConfig, hasLlmConfig, MODEL_PRESETS, updateLlmConfig } from "@/lib/llm-config";

export const runtime = "nodejs";

export async function GET() {
  const cfg = getLlmConfig();
  return Response.json({
    providerName: cfg.providerName,
    baseUrl: cfg.baseUrl,
    model: cfg.model,
    keySource: cfg.keySource,
    hasApiKey: cfg.apiKey.trim().length > 0,
    configured: hasLlmConfig(),
    presets: MODEL_PRESETS,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      providerName?: string;
      baseUrl?: string;
      model?: string;
      apiKey?: string;
      persist?: boolean;
    };
    const updated = updateLlmConfig(body);
    return Response.json({
      ok: true,
      providerName: updated.providerName,
      baseUrl: updated.baseUrl,
      model: updated.model,
      keySource: updated.keySource,
      hasApiKey: updated.apiKey.trim().length > 0,
      configured: hasLlmConfig(),
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 400 },
    );
  }
}
