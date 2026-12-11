import { harnessUrl } from "@/lib/harnessRpc";
import { isAuthorizedApiRequest, unauthorizedApiResponse } from "@/lib/app-remote-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Harness session ids are opaque branded strings; this deployment only mints URL-safe ones. */
const SESSION_ID = /^[A-Za-z0-9_-]{1,200}$/;

function errorJson(
  status: number,
  error: string,
  extra: { detail?: string; hint?: string } = {},
): Response {
  return Response.json(
    { error, ...(extra.detail ? { detail: extra.detail } : {}), ...(extra.hint ? { hint: extra.hint } : {}) },
    { status, headers: { "cache-control": "no-store" } },
  );
}

async function cookieFor(u: URL): Promise<string> {
  const res = await fetch(u.href, { redirect: "manual", headers: { host: u.host } });
  return (res.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
}

/** Fetch an upstream harness route, signing in again once when the cookie is stale. */
async function fetchUpstream(
  u: URL,
  target: string,
  method: "GET" | "HEAD",
  signal: AbortSignal,
): Promise<Response> {
  const get = async (cookie: string) =>
    fetch(target, {
      method,
      headers: { cookie, host: u.host, origin: u.origin },
      cache: "no-store",
      signal,
    });
  let res = await get(await cookieFor(u));
  if (res.status === 401) {
    if (res.body) await res.body.cancel().catch(() => undefined);
    res = await get(await cookieFor(u));
  }
  return res;
}

async function handle(request: Request, head: boolean): Promise<Response> {
  // AUDIT N2: paired app session (or loopback) required in-handler (GET and HEAD).
  if (!isAuthorizedApiRequest(request)) return unauthorizedApiResponse();
  const url = new URL(request.url);
  const sessionId = (url.searchParams.get("sessionId") ?? "").trim();
  const all = url.searchParams.get("all");
  if (all === "1" || all === "true") {
    // The harness export API only exposes per-session routes
    // (/api/session.export and /api/session.markdown, both requiring sessionId);
    // it has no whole-home export to forward to.
    return errorJson(501, "whole-home export is not supported by this harness", {
      hint: "The harness API exports one session at a time. Pass sessionId instead of all=1.",
    });
  }
  if (!sessionId) {
    return errorJson(400, "missing sessionId", { hint: "Pass ?sessionId=<harness session id>." });
  }
  if (!SESSION_ID.test(sessionId)) {
    return errorJson(400, "invalid sessionId", {
      hint: "Session ids contain only letters, digits, '-' and '_'.",
    });
  }
  const format = url.searchParams.get("format") ?? "zip";
  if (format !== "zip" && format !== "markdown") {
    return errorJson(400, "invalid format", { hint: "Use format=zip (default) or format=markdown." });
  }
  const markdown = format === "markdown";

  let u: URL;
  try {
    u = harnessUrl();
  } catch (e) {
    return errorJson(502, "could not resolve the harness URL", {
      detail: e instanceof Error ? e.message : String(e),
      hint: "Set HARNESS_URL or make sure the harness web log is readable.",
    });
  }

  const target = `${u.origin}/api/${markdown ? "session.markdown" : "session.export"}?${new URLSearchParams({
    sessionId,
    ...(markdown ? {} : { includeDescendants: "true" }),
  })}`;

  let res: Response;
  try {
    res = await fetchUpstream(u, target, head ? "HEAD" : "GET", request.signal);
  } catch (e) {
    return errorJson(502, "could not reach the harness", {
      detail: `${u.origin}: ${e instanceof Error ? e.message : String(e)}`,
    });
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 500).trim();
    if (res.status === 404) {
      return errorJson(404, `session "${sessionId}" was not found on the harness at ${u.origin}`, {
        detail: detail || "session not found",
        hint:
          "The Studio chat SDK and this harness can use different DSH homes or workspaces. " +
          "Studio sessions live under the SDK's DSH_HOME (default ~/.dsh); the harness web " +
          "instance serves its own home. The harness API has no whole-home export, so export " +
          "must run against the harness that owns the session.",
      });
    }
    if (res.status === 401 || res.status === 403) {
      return errorJson(502, "the harness rejected the export request", {
        detail: `HTTP ${res.status}${detail ? `: ${detail}` : ""}`,
      });
    }
    return errorJson(502, "harness export failed", {
      detail: `HTTP ${res.status}${detail ? `: ${detail}` : ""}`,
    });
  }

  const headers = new Headers();
  const contentType = res.headers.get("content-type");
  // A 200 HTML page here means an auth redirect was followed, not an export.
  if (contentType && !(markdown ? /^text\/(markdown|plain)/i : /^application\/(zip|x-zip-compressed)/i).test(contentType)) {
    const body = head ? "" : (await res.text().catch(() => "")).slice(0, 300).trim();
    return errorJson(502, "harness returned an unexpected response", {
      detail: `content-type ${contentType}${body ? `: ${body}` : ""}`,
    });
  }
  if (contentType) headers.set("content-type", contentType);
  headers.set(
    "content-disposition",
    res.headers.get("content-disposition") ??
      `attachment; filename="dsh-session-${sessionId}.${markdown ? "md" : "zip"}"`,
  );
  headers.set("cache-control", "no-store");
  headers.set("x-content-type-options", "nosniff");
  if (head) {
    if (res.body) await res.body.cancel().catch(() => undefined);
    return new Response(null, { status: 200, headers });
  }
  // Stream the upstream body: the harness produces the ZIP incrementally.
  return new Response(res.body, { status: 200, headers });
}

// GET /api/harness/export?sessionId=...[&format=markdown] -> session log ZIP (or Markdown) from the harness
export async function GET(request: Request): Promise<Response> {
  return handle(request, false);
}

// HEAD is the UI's preflight: same validation and upstream status, no body.
export async function HEAD(request: Request): Promise<Response> {
  return handle(request, true);
}
