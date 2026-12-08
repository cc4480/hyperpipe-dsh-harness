import { readFileSync } from "node:fs";

/**
 * Server-side client for the DeepSeek Harness web gateway (typert RPC over HTTP).
 * Wire format: POST {base}/api/<method>  body {type:"client-request", rpcId, method, payload:{args}}
 * Auth: the harness' signed cookie, obtained by visiting its tokened URL once.
 */
const LOGS = [process.env.HARNESS_WEB_LOG, "/tmp/claude-1000/dsh-web.log", "/tmp/dsh-web.log"].filter(
  Boolean,
) as string[];

export function harnessUrl(): URL {
  if (process.env.HARNESS_URL) return new URL(process.env.HARNESS_URL);
  for (const f of LOGS) {
    try {
      const lines = readFileSync(f, "utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const m = lines[i].match(/dsh web:\s*(https?:\/\/\S+)/);
        if (m) return new URL(m[1]);
      }
    } catch {
      /* next */
    }
  }
  return new URL("http://127.0.0.1:3080/");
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

/**
 * Fetch an authenticated non-RPC route on the harness web gateway
 * (Agent AR, Phase 4): the deliverables host routes
 * (/api/changes.summary, /api/changes.diff, /api/changes.open,
 * /api/present.open, /api/present.host) are registered inside the
 * gateway's authentication fence, so they ride the same signed cookie
 * as the RPC calls above.
 */
export async function harnessGatewayFetch(
  path: string,
  init: { method?: string; body?: string } = {},
  retried = false,
): Promise<Response> {
  if (!cookie) await signIn();
  const u = harnessUrl();
  const res = await fetch(`${u.origin}${path}`, {
    method: init.method ?? "GET",
    headers: {
      ...(init.body ? { "content-type": "application/json" } : {}),
      cookie,
      host: u.host,
      origin: u.origin,
    },
    body: init.body,
    cache: "no-store",
  });
  if (res.status === 401 && !retried) {
    cookie = "";
    return harnessGatewayFetch(path, init, true);
  }
  return res;
}
