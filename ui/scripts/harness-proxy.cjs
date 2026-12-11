/**
 * Reverse proxy that lets the Studio embed the DeepSeek Harness web UI in an iframe.
 * The harness sends `frame-ancestors 'none'`, binds its auth cookie to 127.0.0.1:3080
 * (SameSite=Strict) and checks Host/Origin, so a plain iframe cannot work. This proxy:
 *  - requires the app session (see below) and refuses everyone else with 401,
 *  - signs in server-side with the harness token and injects that cookie itself,
 *  - rewrites Host/Origin to the harness' own authority,
 *  - relaxes only frame-ancestors / X-Frame-Options on responses (bodies untouched),
 *  - tunnels WebSocket upgrades.
 * Env: HARNESS_URL (tokened), HARNESS_WEB_LOG, HARNESS_PROXY_PORT (3457),
 * HARNESS_PROXY_HOST (127.0.0.1; set explicitly to expose beyond loopback).
 * Upstream: HARNESS_UPSTREAM_HOST / HARNESS_UPSTREAM_PORT override the
 * derived harness address (this machine's Tailscale interface, else loopback).
 *
 * AUDIT H2: this proxy holds a signed-in harness session, so it must never
 * hand that session to unauthenticated callers. A request is authenticated
 * when it comes from loopback (this machine; the socket address, not a
 * spoofable header) or carries a valid paired `anything-session` cookie —
 * the same cookie scripts/app-gate.cjs issues and verifies (HMAC secret in
 * <STUDIO_DATA_DIR>/app-remote-secret, live record in app-remote-access.json).
 * Loopback needs no cookie because the gate only listens on LAN addresses,
 * so no issuer ever runs there; when HARNESS_PROXY_HOST widens the bind,
 * the cookie check is the only thing standing between the LAN and a
 * signed-in harness. The app cookie itself is never forwarded upstream:
 * upstreamHeaders replaces it with the harness cookie.
 */
const http = require("node:http");
const net = require("node:net");
const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const os = require("node:os");

const PORT = Number(process.env.HARNESS_PROXY_PORT || 3457);
// Loopback by default (AUDIT H2); HARNESS_PROXY_HOST still overrides.
// HOSTNAME is deliberately not a fallback: a 0.0.0.0 HOSTNAME would widen
// this bind as a side effect of configuring the app server.
const HOST = process.env.HARNESS_PROXY_HOST || "127.0.0.1";
// AUDIT N3: the harness UI is opened in a new tab (see next.config.ts), not
// iframed cross-origin. Restrict framing to the proxy itself ('self') and
// the local Studio app origin instead of the old `frame-ancestors *`.
const APP_PORT = Number(process.env.PORT || 3456);
const FRAME_ANCESTORS = `frame-ancestors 'self' http://127.0.0.1:${APP_PORT} http://localhost:${APP_PORT}`;
const LOGS = [process.env.HARNESS_WEB_LOG, "/tmp/claude-1000/dsh-web.log", "/tmp/dsh-web.log"].filter(Boolean);

// --- App-session check (mirrors app-gate.cjs hasValidSession) -----------
const DATA_DIR = process.env.STUDIO_DATA_DIR || path.join(__dirname, "..", ".data");
const STORE_PATH = path.join(DATA_DIR, "app-remote-access.json");
const SECRET_PATH = path.join(DATA_DIR, "app-remote-secret");
const APP_COOKIE_NAME = "anything-session";

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

function loadSecret() {
  try {
    const hex = fs.readFileSync(SECRET_PATH, "utf8").trim();
    if (/^[0-9a-f]{64}$/.test(hex)) return Buffer.from(hex, "hex");
  } catch { /* gate has not created the secret yet */ }
  return null;
}

function signWith(secret, sessionId) {
  return crypto.createHmac("sha256", secret).update(sessionId).digest("base64url");
}

/** Verify the paired-session cookie: HMAC signature + live session record. */
function hasAppSession(req) {
  const header = req.headers.cookie;
  if (!header) return false;
  const secret = loadSecret();
  if (!secret) return false;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() !== APP_COOKIE_NAME) continue;
    const value = part.slice(eq + 1).trim();
    const dot = value.lastIndexOf(".");
    if (dot <= 0) return false;
    const sessionId = value.slice(0, dot);
    const signature = Buffer.from(value.slice(dot + 1));
    const expected = Buffer.from(signWith(secret, sessionId));
    if (signature.length !== expected.length || !crypto.timingSafeEqual(signature, expected)) {
      return false;
    }
    try {
      const store = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
      const session = (store.sessions ?? {})[sha256(sessionId)];
      return session !== undefined && session.expiresAt > Date.now();
    } catch {
      return false;
    }
  }
  return false;
}

/** Loopback = the socket peer is this machine (never a forwarded header). */
function isLoopbackSocket(req) {
  const ip = (req.socket.remoteAddress || "").replace(/^::ffff:/, "");
  return ip === "127.0.0.1" || ip === "::1";
}

function isAuthenticated(req) {
  return isLoopbackSocket(req) || hasAppSession(req);
}

// --- Host allowlist (AUDIT N3) -----------------------------------------
// The proxy trusts loopback sockets, so without a Host check a DNS-rebinding
// page (attacker.com -> 127.0.0.1) would be same-origin with the signed-in
// harness and could read it. Accept only the proxy's own authorities; refuse
// everything else before any sign-in or proxying. A specific HARNESS_PROXY_HOST
// is allowed too; a wildcard bind accepts the machine's own addresses only.
const ALLOWED_HOSTNAMES = (() => {
  const set = new Set(["127.0.0.1", "localhost", "::1"]);
  const h = HOST.toLowerCase();
  if (h === "0.0.0.0" || h === "::") {
    for (const entries of Object.values(os.networkInterfaces())) {
      for (const entry of entries ?? []) {
        if (!entry.internal) set.add(entry.address.toLowerCase());
      }
    }
  } else {
    set.add(h);
  }
  return set;
})();

function splitHost(raw) {
  if (raw.startsWith("[")) {
    const end = raw.indexOf("]");
    if (end < 0) return null;
    const rest = raw.slice(end + 1);
    return { hostname: raw.slice(1, end), port: rest.startsWith(":") ? rest.slice(1) : "" };
  }
  const idx = raw.lastIndexOf(":");
  if (idx >= 0) return { hostname: raw.slice(0, idx), port: raw.slice(idx + 1) };
  return { hostname: raw, port: "" };
}

function isAllowedHost(req) {
  const raw = req.headers.host;
  if (!raw) return false;
  const parts = splitHost(String(raw));
  if (!parts) return false;
  if (parts.port !== "" && parts.port !== String(PORT)) return false;
  return ALLOWED_HOSTNAMES.has(parts.hostname.toLowerCase());
}

function refuse403(res) {
  res.writeHead(403, { "content-type": "text/plain", "cache-control": "no-store" });
  res.end("Forbidden: unexpected Host header\n");
}

// --- Upstream host derivation (P7) --------------------------------------
// No hardcoded tailnet IP fallback. The upstream host is derived per call:
//   1. HARNESS_UPSTREAM_HOST (explicit operator override),
//   2. this machine's Tailscale interface address (CGNAT 100.64.0.0/10),
//   3. 127.0.0.1 (safe loopback default; fails closed when tailscale is down).
// Re-derived per call so interface changes are picked up without a restart.
function isTailnetIPv4(address) {
  const m = /^(\d{1,3})\.(\d{1,3})\./.exec(String(address));
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return a === 100 && b >= 64 && b <= 127;
}

function tailscaleHost(interfaces = os.networkInterfaces()) {
  let fallback = null;
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.internal) continue;
      const family = String(entry.family);
      if (family !== "IPv4" && family !== "4") continue;
      if (!isTailnetIPv4(entry.address)) continue;
      if (/tailscale/i.test(name)) return entry.address;
      if (!fallback) fallback = entry.address;
    }
  }
  return fallback;
}

function upstreamHost(env = process.env, interfaces = os.networkInterfaces()) {
  return env.HARNESS_UPSTREAM_HOST || tailscaleHost(interfaces) || "127.0.0.1";
}

function stableTokenFileUrl() {
  const f = process.env.DSH_LAUNCH_TOKEN_FILE;
  if (!f) return null;
  try {
    const tok = fs.readFileSync(f, "utf8").trim();
    if (tok.length < 32) return null;
    const host = upstreamHost();
    const port = process.env.HARNESS_UPSTREAM_PORT || "3080";
    return new URL(`http://${host}:${port}/?token=${encodeURIComponent(tok)}`);
  } catch { return null; }
}

function harnessUrl() {
  if (process.env.HARNESS_URL) return new URL(process.env.HARNESS_URL);
  const stable = stableTokenFileUrl();
  if (stable) return stable;
  // Prefer scrape only for the token/path; host always follows the live
  // bind (stale log scrapes carry old loopback hosts that now refuse).
  let scraped = null;
  for (const f of LOGS) {
    try {
      const lines = fs.readFileSync(f, "utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const m = lines[i].match(/dsh web:\s*(https?:\/\/\S+)/);
        if (m) { scraped = new URL(m[1]); break; }
      }
    } catch {}
    if (scraped) break;
  }
  const bindHost = upstreamHost();
  if (scraped) {
    scraped.hostname = bindHost;
    const pnum = Number(process.env.HARNESS_UPSTREAM_PORT || 3080);
    if (pnum) scraped.port = String(pnum);
    return scraped;
  }
  return new URL(`http://${bindHost}:3080/`);
}

let cookie = "";
function signIn() {
  return new Promise((resolve) => {
    const u = harnessUrl();
    const req = http.get(
      { host: u.hostname, port: u.port || 80, path: u.pathname + u.search, headers: { host: u.host } },
      (res) => {
        res.resume();
        cookie = (res.headers["set-cookie"] || []).map((c) => c.split(";")[0]).join("; ");
        resolve();
      },
    );
    req.on("error", () => resolve());
  });
}

function upstreamHeaders(h) {
  const u = harnessUrl();
  const out = { ...h, host: u.host, cookie };
  delete out["accept-encoding"];
  delete out["if-none-match"]; delete out["if-modified-since"];
  if (out.origin) out.origin = `${u.protocol}//${u.host}`;
  if (out.referer) out.referer = `${u.protocol}//${u.host}/`;
  return out;
}

const INJECT = `<script>(function(){
try{var rp=function(m){try{parent.postMessage({sa_err:String(m)},'*')}catch(e){}};window.addEventListener('error',function(e){rp('error:'+e.message+' @'+e.filename+':'+e.lineno)});window.addEventListener('unhandledrejection',function(e){rp('rej:'+(e.reason&&e.reason.stack||e.reason))});rp('boot '+location.href+' storage:'+(function(){try{localStorage.setItem('x','1');return 'ok'}catch(e){return 'blocked '+e}})())}catch(e){}
function dec(){try{var m=location.hash.match(/sa=([^&]*)/);return m?JSON.parse(decodeURIComponent(m[1])):null}catch(e){return null}}
function find(label){var l=label.toLowerCase();var els=document.querySelectorAll('button,[role=menuitem],[role=option],[role=treeitem],[role=tab],a');
 for(var i=0;i<els.length;i++){var e=els[i];var a=(e.getAttribute('aria-label')||'').trim().toLowerCase();var t=(e.textContent||'').trim().toLowerCase();
  if(a===l||t===l||a.indexOf(l)===0||t.indexOf(l)===0){if(e.offsetParent!==null||getComputedStyle(e).position==='fixed')return e}}return null}
function run(steps){var i=0,tries=0;(function next(){if(i>=steps.length)return;var e=find(steps[i]);
 if(e){e.click();i++;tries=0;setTimeout(next,500)}else if(tries++<60){setTimeout(next,250)}})()}
function go(){var s=dec();if(s&&s.length){history.replaceState(null,'',location.pathname);run(s)}}
window.addEventListener('load',function(){setTimeout(go,800)});window.addEventListener('hashchange',go);
})();</script>`;

function relax(headers) {
  const out = { ...headers };
  delete out["x-frame-options"];
  delete out["set-cookie"];
  for (const k of ["content-security-policy", "content-security-policy-report-only"]) {
    if (!out[k]) continue;
    const csp = String(out[k]);
    out[k] = /frame-ancestors/i.test(csp)
      ? csp.replace(/frame-ancestors[^;]*/i, FRAME_ANCESTORS)
      : csp.replace(/;\s*$/, "") + "; " + FRAME_ANCESTORS;
  }
  // Guarantee a frame-ancestors directive even if the upstream sent no CSP.
  if (!out["content-security-policy"] && !out["content-security-policy-report-only"]) {
    out["content-security-policy"] = FRAME_ANCESTORS;
  }
  return out;
}

function proxy(req, res, retried) {
  const u = harnessUrl();
  req.url = req.url.replace(/^\/harness(?=\/|$)/, "") || "/";
  const up = http.request(
    { host: u.hostname, port: u.port || 80, method: req.method, path: req.url, headers: upstreamHeaders(req.headers) },
    async (r) => {
      if (r.statusCode === 401 && !retried) {
        r.resume();
        await signIn();
        return proxy(req, res, true);
      }
      if (process.env.HARNESS_PROXY_DEBUG) console.log(req.method, req.url, r.statusCode, req.headers["sec-fetch-dest"], req.headers["sec-fetch-site"]);
      const isRoot = req.method === "GET" && req.url.split("?")[0] === "/" && /text\/html/.test(r.headers["content-type"] || "");
      if (isRoot) {
        const chunks = [];
        r.on("data", (c) => chunks.push(c));
        r.on("end", () => {
          const html = Buffer.concat(chunks).toString("utf8").replace("</head>", INJECT + "</head>");
          const h = relax(r.headers);
          delete h["content-length"]; delete h["transfer-encoding"];
          h["content-length"] = Buffer.byteLength(html);
          res.writeHead(r.statusCode, r.statusMessage, h);
          res.end(html);
        });
        return;
      }
      res.writeHead(r.statusCode, r.statusMessage, relax(r.headers));
      r.pipe(res);
    },
  );
  up.on("error", (e) => {
    if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain" });
    res.end("Harness unreachable: " + e.message + "\nStart it with: dsh web --no-open");
  });
  if (req.method === "GET" || req.method === "HEAD") up.end();
  else req.pipe(up);
}

function refuse401(res) {
  res.writeHead(401, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify({ error: "unauthorized" }));
}

const server = http.createServer((req, res) => {
  // AUDIT N3: reject unexpected Host headers (DNS-rebinding) first.
  if (!isAllowedHost(req)) {
    refuse403(res);
    return;
  }
  // AUDIT H2: never sign in or inject the harness cookie for callers that
  // are neither loopback nor holders of a valid paired app session.
  if (!isAuthenticated(req)) {
    refuse401(res);
    return;
  }
  if (!cookie) signIn().then(() => proxy(req, res, false));
  else proxy(req, res, false);
});

server.on("upgrade", async (req, socket, head) => {
  if (!isAllowedHost(req)) {
    socket.destroy();
    return;
  }
  if (!isAuthenticated(req)) {
    socket.destroy();
    return;
  }
  if (!cookie) await signIn();
  const u = harnessUrl();
  const up = net.connect(Number(u.port || 80), u.hostname, () => {
    const h = upstreamHeaders(req.headers);
    let raw = `${req.method} ${req.url} HTTP/1.1\r\n`;
    for (const [k, v] of Object.entries(h)) raw += `${k}: ${v}\r\n`;
    up.write(raw + "\r\n");
    if (head && head.length) up.write(head);
    up.pipe(socket);
    socket.pipe(up);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});

// Listen only when run as a script (node scripts/harness-proxy.cjs); tests
// require this file for its pure helpers and must never bind a port.
if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`[harness-proxy] http://${HOST}:${PORT} -> harness`));
}

module.exports = { isTailnetIPv4, tailscaleHost, upstreamHost, stableTokenFileUrl, harnessUrl };
