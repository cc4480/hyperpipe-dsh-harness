/**
 * Cross-origin guard for the Studio server (Next 16 `proxy`, formerly
 * `middleware`).
 *
 * The Studio API has no login on loopback, and `POST /api/tools` runs gateway
 * tools, desktop control included. A browser lets any page send "simple"
 * cross-origin requests (form posts, `no-cors` fetch with a text/plain body)
 * that reach a route handler even though the page can never read the reply.
 * That includes the opaque-origin (sandboxed) file previews this app serves
 * itself from /api/harness/document. So, before any handler runs:
 *
 * 1. Host not allowed → 403, every method. Allowed: `localhost`, IPv4 and
 *    IPv6 literals, and the comma-separated hostnames in STUDIO_ALLOWED_HOSTS.
 *    This stops DNS rebinding, where an attacker's name re-pointed at this
 *    machine makes its page truly same-origin (Origin == Host) and lets it
 *    read GET responses too. Phones are unaffected: pairing links use the LAN
 *    IPv4 address, and scripts/app-gate.cjs forwards the Host unchanged.
 *    Exception: a GET/HEAD/OPTIONS with no Host header at all passes. Browsers
 *    always send Host, so such a read is server-internal: Next's image
 *    optimizer fetches local next/image sources (/anything-mark.png) that way,
 *    and refusing it broke every optimized image.
 * 2. State-changing request (not GET/HEAD/OPTIONS) whose `Sec-Fetch-Site` is
 *    present and not `same-origin` → 403. Sandboxed and other opaque-origin
 *    documents report `cross-site`.
 * 3. State-changing request whose `Origin` is present and not this server's
 *    own origin → 403, `Origin: null` included. This is the check that still
 *    works where browsers send no Fetch Metadata (plain-http LAN addresses).
 * 4. An /api write carrying a body that is not `application/json` → 415.
 *    Every API route parses JSON, and a cross-origin page cannot send that
 *    type without a CORS preflight, which this server never grants.
 *
 * Content served on this origin is trusted by every rule above. A route that
 * relays or serves untrusted HTML must sandbox it itself (no
 * `allow-same-origin`), as /api/harness/document does.
 *
 * Callers that send neither `Origin` nor `Sec-Fetch-Site` (Node scripts, the
 * Python clients, curl, the harness updater) are not browser cross-site
 * requests and pass rules 2-3.
 *
 * "Own origin" is read from the Host header: in a proxy, `request.url` is
 * rebuilt from the server's bind hostname and port, not from the address the
 * browser used (http://127.0.0.1:<port> in Electron, http://localhost:3456 in
 * dev, http://<lan-ip>:3456 through the app gate).
 *
 * AUDIT H1: this guard is defense-in-depth only. The handlers that mutate
 * or read powerful state (POST /api/tools, POST /api/harness/rpc,
 * POST /api/config, GET /api/harness/document) re-check authorization
 * themselves via isAuthorizedApiRequest() in lib/app-remote-access.ts
 * (paired `anything-session` cookie or loopback), so they stay safe even
 * if a request reaches them without this guard. This file deliberately
 * does not repeat that check: proxy exists to stop cross-origin browser
 * sends, and a second copy here would only drift.
 *
 * With a proxy present, Next buffers non-GET bodies before the route runs and
 * cuts them off at `experimental.proxyClientMaxBodySize`; next.config.ts
 * raises that cap so large chat turns still arrive whole.
 */
import { NextResponse, type NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;

function refuse(request: NextRequest, status: 403 | 415, reason: string, error: string): NextResponse {
  console.warn(`[proxy] refused ${request.method} ${request.nextUrl.pathname}: ${reason}`);
  return NextResponse.json({ error }, { status, headers: { "cache-control": "no-store" } });
}

/** Parse a Host header value; null when it is missing or not a bare host[:port]. */
function parseHost(value: string | null): URL | null {
  if (!value) return null;
  try {
    const url = new URL(`http://${value}`);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}

function isAllowedHostname(hostname: string): boolean {
  if (hostname === "localhost" || IPV4.test(hostname)) return true;
  if (hostname.startsWith("[") && hostname.endsWith("]")) return true; // IPv6 literal
  return (process.env.STUDIO_ALLOWED_HOSTS ?? "")
    .split(",")
    .some((entry) => entry.trim().toLowerCase() === hostname);
}

/** True when `origin` names the host the request was sent to (scheme must be http/https). */
function isOwnOrigin(origin: string, host: URL): boolean {
  try {
    const from = new URL(origin); // "null" and other opaque values throw
    if (from.protocol !== "http:" && from.protocol !== "https:") return false;
    // Re-parse the Host with the same scheme so default ports normalise alike.
    return from.host === new URL(`${from.protocol}//${host.host}`).host;
  } catch {
    return false;
  }
}

function hasBody(request: NextRequest): boolean {
  const length = request.headers.get("content-length");
  if (length !== null) return length.trim() !== "0";
  return request.headers.has("transfer-encoding");
}

function isJson(contentType: string | null): boolean {
  return contentType?.split(";")[0].trim().toLowerCase() === "application/json";
}

export function proxy(request: NextRequest) {
  const rawHost = request.headers.get("host");
  if (rawHost === null && SAFE_METHODS.has(request.method.toUpperCase())) return NextResponse.next();
  const host = parseHost(rawHost);
  if (!host || !isAllowedHostname(host.hostname)) {
    return refuse(
      request,
      403,
      `host ${request.headers.get("host") ?? "(none)"}`,
      "Host not allowed. Add it to STUDIO_ALLOWED_HOSTS to serve Studio under another name.",
    );
  }

  if (!SAFE_METHODS.has(request.method.toUpperCase())) {
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite !== null && fetchSite !== "same-origin") {
      return refuse(request, 403, `sec-fetch-site ${fetchSite}`, "Cross-origin request refused");
    }

    const origin = request.headers.get("origin");
    if (origin !== null && !isOwnOrigin(origin, host)) {
      return refuse(request, 403, `origin ${origin}`, "Cross-origin request refused");
    }

    const { pathname } = request.nextUrl;
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      const contentType = request.headers.get("content-type");
      if ((contentType !== null || hasBody(request)) && !isJson(contentType)) {
        return refuse(
          request,
          415,
          `content-type ${contentType ?? "(none)"}`,
          "Content-Type must be application/json",
        );
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  // Every request except static assets: a write route added anywhere later is
  // covered without touching this list.
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
