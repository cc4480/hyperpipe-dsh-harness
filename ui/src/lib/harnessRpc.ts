import { readFileSync } from "node:fs";

/**
 * Server-side client for the DeepSeek Harness web gateway (typert RPC over HTTP).
 * Wire format: POST {base}/api/<method>  body {type:"client-request", rpcId, method, payload:{args}}
 * Auth: the harness' signed cookie, obtained by visiting its tokened URL once.
 */
const LOGS = [process.env.HARNESS_WEB_LOG, "/tmp/claude-1000/dsh-web.log", "/tmp/dsh-web.log"].filter(
  Boolean,
) as string[];

function stableTokenFileUrl(): URL | null {
  const f = process.env.DSH_LAUNCH_TOKEN_FILE;
  if (!f) return null;
  try {
    const tok = readFileSync(f, "utf8").trim();
    if (tok.length < 32) return null;
    const host = process.env.HARNESS_UPSTREAM_HOST || "100.87.170.35";
    const port = process.env.HARNESS_UPSTREAM_PORT || "3080";
    return new URL(`http://${host}:${port}/?token=${encodeURIComponent(tok)}`);
  } catch { return null; }
}

export function harnessUrl(): URL {
  if (process.env.HARNESS_URL) return new URL(process.env.HARNESS_URL);
  const stable = stableTokenFileUrl();
  if (stable) return stable;
  // Scrape only for the token/path; host always follows the live bind
  // (web service binds Tailscale IP only; stale log hosts refuse).
  let scraped: URL | null = null;
  for (const f of LOGS) {
    try {
      const lines = readFileSync(f, "utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const m = lines[i].match(/dsh web:\s*(https?:\/\/\S+)/);
        if (m) { scraped = new URL(m[1]); break; }
      }
    } catch {
      /* next */
    }
    if (scraped) break;
  }
  const bindHost = process.env.HARNESS_UPSTREAM_HOST || "100.87.170.35";
  if (scraped) {
    scraped.hostname = bindHost;
    scraped.port = process.env.HARNESS_UPSTREAM_PORT || "3080";
    return scraped;
  }
  return new URL(`http://${bindHost}:3080/`);
}

let cookie = "";
async function signIn(): Promise<void> {
  const u = harnessUrl();
  const res = await fetch(u.href, { redirect: "manual", headers: { host: u.host } });
  const set = res.headers.getSetCookie?.() ?? [];
  cookie = set.map((c) => c.split(";")[0]).join("; ");
}

export type RpcResult<T = unknown> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } };

/** Call one harness RPC method. `args` is the method's argument object. */
export async function harnessRpc<T = unknown>(
  method: string,
  args: Record<string, unknown> = {},
  retried = false,
): Promise<RpcResult<T>> {
  if (!cookie) await signIn();
  const u = harnessUrl();
  const res = await fetch(`${u.origin}/api/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie, host: u.host, origin: u.origin },
    body: JSON.stringify({
      type: "client-request",
      rpcId: String(Date.now()),
      method,
      payload: { args },
    }),
    cache: "no-store",
  });
  if (res.status === 401 && !retried) {
    cookie = "";
    return harnessRpc<T>(method, args, true);
  }
  const raw = await res.text();
  let data: { result?: RpcResult<T> };
  try {
    data = JSON.parse(raw) as { result?: RpcResult<T> };
  } catch {
    return {
      ok: false,
      error: { code: "not-supported", message: `${method} is not available on this harness version` },
    };
  }
  return data.result ?? { ok: false, error: { code: "bad-response", message: "No result" } };
}
