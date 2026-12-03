import { getLlmConfig, hasLlmConfig } from "@/lib/llm-config";
import { getAutonomySnapshot, getGatewayStatus, listCapabilities } from "@/lib/super-anything";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [gateway, autonomy] = await Promise.all([
      getGatewayStatus().catch((err) => ({ error: String(err) })),
      getAutonomySnapshot().catch((err) => ({ error: String(err) })),
    ]);
    const capabilities = listCapabilities();
    const llm = getLlmConfig();

    return Response.json({
      llmConfigured: hasLlmConfig(),
      providerName: llm.providerName,
      model: llm.model,
      baseUrl: llm.baseUrl,
      totals: capabilities.totals,
      apps: capabilities.apps.map((a) => ({
        name: a.name,
        domain: a.domain,
        toolCount: a.toolCount,
        firstTool: a.entry_tools[0]?.name ?? "",
      })),
      gateway,
      autonomy,
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
