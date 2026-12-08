import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import { BLOCKED_LOOPBACK_PORTS, fromProxyPath, toProxyPath } from "@/components/harness/right/browserProxyShared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIMEOUT_MS = 30_000;

/** Targets the proxy must never reach, even by hostname resolution. */
const BLOCKED = new BlockList();
BLOCKED.addSubnet("169.254.0.0", 16, "ipv4"); // link-local + cloud metadata (169.254.169.254)
BLOCKED.addAddress("fd00:ec2::254", "ipv6"); // AWS IPv6 metadata
BLOCKED.addSubnet("fe80::", 10, "ipv6"); // IPv6 link-local

const BLOCKED_PORTS = new Set<number>(BLOCKED_LOOPBACK_PORTS);

/** Hop-by-hop / unsafe headers, stripped in both directions. */
const STRIP = new Set([
  "host",
  "connection",
  "cookie",
  "set-cookie",
  "content-length",
  "content-encoding",
  "transfer-encoding",
]);

/** Request headers forwarded upstream (everything else is dropped). */
const FORWARD = new Set(["content-type", "accept"]);

function isBlockedAddress(address: string): boolean {
  const a = address.toLowerCase();
  const family = isIP(a);
  if (family === 4) return BLOCKED.check(a, "ipv4");
  if (family === 6) {
    if (BLOCKED.check(a, "ipv6")) return true;
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(a);
    return mapped ? BLOCKED.check(mapped[1], "ipv4") : false;
  }
  return false;
}

type Reject = { status: 400 | 403; message: string };

async function targetProblem(target: URL): Promise<Reject | null> {
  if (target.protocol !== "http:" && target.protocol !== "https:") {
    return { status: 400, message: "Only http(s) URLs are supported" };
  }
  if (target.username || target.password) {
    return { status: 400, message: "Embedded credentials are not allowed" };
  }
  const port = Number(target.port || (target.protocol === "https:" ? 443 : 80));
  if (BLOCKED_PORTS.has(port)) {
    return { status: 403, message: `Port ${port} is blocked` };
  }
  const host = target.hostname.replace(/^\[|\]$/g, "");
  let addresses: string[];
  if (isIP(host)) {
    addresses = [host];
  } else {
    try {
      addresses = (await lookup(host, { all: true })).map((entry) => entry.address);
    } catch {
      return { status: 400, message: `Cannot resolve host ${host}` };
    }
  }
  const bad = addresses.find(isBlockedAddress);
  if (bad) return { status: 403, message: `Address ${bad} is blocked` };
  return null;
}

function upstreamHeaders(request: Request): Headers {
  const out = new Headers();
  request.headers.forEach((value, name) => {
    const key = name.toLowerCase();
    if (STRIP.has(key) || !FORWARD.has(key)) return;
    out.set(name, value);
  });
  return out;
}

function downstreamHeaders(upstream: Response): Headers {
  const out = new Headers();
  upstream.headers.forEach((value, name) => {
    const key = name.toLowerCase();
    if (STRIP.has(key) || key === "x-frame-options") return;
    if (key === "content-security-policy" || key === "content-security-policy-report-only") {
      out.set(name, value.replace(/frame-ancestors[^;]*/gi, "frame-ancestors *"));
      return;
    }
    out.set(name, value);
  });
  return out;
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const raw = fromProxyPath(url.pathname, url.search);
  if (!raw) return new Response("Not a browser proxy path\n", { status: 400 });

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return new Response("Malformed target URL\n", { status: 400 });
  }
  const problem = await targetProblem(target);
  if (problem) return new Response(`${problem.message}\n`, { status: problem.status });

  const method = request.method.toUpperCase();
  const init: RequestInit & { duplex?: "half" } = {
    method,
    headers: upstreamHeaders(request),
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  };
  if (method !== "GET" && method !== "HEAD" && request.body) {
    init.body = request.body;
    init.duplex = "half";
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, init);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Upstream request failed: ${message}\n`, { status: 502 });
  }

  const headers = downstreamHeaders(upstream);
  const location = upstream.headers.get("location");
  if (location && headers.has("location")) {
    try {
      const proxied = toProxyPath(new URL(location, target).href);
      if (proxied) headers.set("location", proxied);
      else headers.delete("location");
    } catch {
      headers.delete("location");
    }
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const HEAD = handle;
