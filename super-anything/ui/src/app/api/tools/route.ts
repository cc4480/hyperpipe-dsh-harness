import { describeTool, executeCode, listCapabilities, searchTools } from "@/lib/super-anything";
import { isAuthorizedApiRequest } from "@/lib/app-remote-access";

export const runtime = "nodejs";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 50;
const MAX_CODE_LENGTH = 200_000;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 600_000;

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

function error(message: string, status = 400) {
  return json({ error: message }, status);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const describe = searchParams.get("describe");

    if (describe !== null) {
      const tool = describe.trim();
      if (!tool) {
        return error("describe must be a non-empty string");
      }
      return json({ schema: await describeTool(tool) });
    }

    const rawLimit = searchParams.get("limit");
    let limit = DEFAULT_LIMIT;
    if (rawLimit !== null) {
      const parsed = Number(rawLimit);
      if (rawLimit.trim() === "" || !Number.isFinite(parsed)) {
        return error("limit must be a number between 1 and 50");
      }
      limit = Math.min(MAX_LIMIT, Math.max(1, Math.floor(parsed)));
    }

    const [matches, capabilities] = await Promise.all([
      searchTools(q, limit),
      Promise.resolve(listCapabilities()),
    ]);

    return json({
      query: q,
      matches,
      totals: capabilities.totals,
      apps: capabilities.apps,
    });
  } catch (err) {
    return error(err instanceof Error ? err.message : String(err), 500);
  }
}

export async function POST(request: Request) {
  // AUDIT H1: arbitrary code exec must not rely on proxy.ts alone. Require a
  // paired app session (or loopback, which has no session issuer) in-handler.
  if (!isAuthorizedApiRequest(request)) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: "invalid JSON body" }, 400);
  }

  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return json({ ok: false, error: "body must be a JSON object" }, 400);
  }

  const { code, timeout_ms } = raw as { code?: unknown; timeout_ms?: unknown };

  if (typeof code !== "string" || code.trim().length === 0) {
    return json({ ok: false, error: "code must be a non-empty string" }, 400);
  }
  if (code.length > MAX_CODE_LENGTH) {
    return json(
      { ok: false, error: `code must be at most ${MAX_CODE_LENGTH} characters` },
      413,
    );
  }

  let timeoutMs: number | undefined;
  if (timeout_ms !== undefined) {
    if (typeof timeout_ms !== "number" || !Number.isFinite(timeout_ms)) {
      return json({ ok: false, error: "timeout_ms must be a finite number" }, 400);
    }
    timeoutMs = Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, Math.round(timeout_ms)));
  }

  try {
    const started = Date.now();
    const result = await executeCode(code, timeoutMs);
    return json({ ok: true, durationMs: Date.now() - started, result });
  } catch (err) {
    return json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      400,
    );
  }
}
