import { resolve } from "node:path";
import { getLlmConfig, hasLlmConfig } from "@/lib/llm-config";
import { getAutonomySnapshot, getGatewayStatus, listCapabilities } from "@/lib/super-anything";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";

const MAX_ERROR_LENGTH = 500;

/** Keeps error text useful without leaking stacks or absolute filesystem paths. */
function errorString(err: unknown): string {
  let message = err instanceof Error ? err.message : String(err);
  const roots = [process.cwd(), resolve(process.cwd(), "..")]
    .filter((root) => root && root !== "/")
    .sort((a, b) => b.length - a.length);
  for (const root of roots) {
    message = message.split(root).join("<path>");
  }
  message = message.replace(
    /\/(?:home|root|Users|tmp|var|opt|srv|mnt|private)\/[^\s"'`),;]*/g,
    "<path>",
  );
  return message.length > MAX_ERROR_LENGTH
    ? `${message.slice(0, MAX_ERROR_LENGTH)}…`
    : message;
}

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export async function GET(request: Request) {
  // AUDIT N2: paired app session (or loopback) required in-handler.
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  try {
    const [gateway, autonomy] = await Promise.all([
      getGatewayStatus().catch((err) => ({ error: errorString(err) })),
      getAutonomySnapshot().catch((err) => ({ error: errorString(err) })),
    ]);
    const capabilities = listCapabilities();
    const llm = getLlmConfig();

    return json({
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
    return json({ error: errorString(err) }, 500);
  }
}
