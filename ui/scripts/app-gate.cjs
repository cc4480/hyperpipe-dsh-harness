/**
 * Anything app gate (Agent AQ stage 2, Phase 2C — named addition).
 *
 * The Anything app server itself binds loopback only (see
 * start-standalone.cjs). This gate listens on the same port on the machine's
 * Tailscale (CGNAT 100.64.0.0/10) IPv4 addresses by default — not the plain
 * LAN — and is the ONLY network entry point to the app. APP_GATE_HOSTS
 * (comma-separated addresses) overrides the bind list:
 *
 * - `GET /pair/<token>` redeems a one-use pairing token (minted from the
 *   desktop app, Settings → Remote connection) for an app session
 *   cookie (default 30 days; APP_SESSION_DAYS overrides) and redirects
 *   into the app.
 * - Every other request needs a valid session cookie; without one it is
 *   refused with a plain 403 page. Paired requests are proxied to the app
 *   on loopback with `x-forwarded-for` overwritten to the real client
 *   address (so LAN clients cannot spoof a loopback identity downstream).
 *
 * State is shared with the app server through
 * `<STUDIO_DATA_DIR>/app-remote-access.json` (hashes only — see
 * src/lib/app-remote-access.ts) and the HMAC secret in
 * `<STUDIO_DATA_DIR>/app-remote-secret`. Spawned by start-standalone.cjs
 * next to the harness proxy; skip with APP_GATE=off (the app then has no
 * network access at all — loopback keeps working).
 */
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");

const PORT = Number(process.env.PORT || "3456");
const UPSTREAM_HOST = "127.0.0.1";
const DATA_DIR = process.env.STUDIO_DATA_DIR || path.join(__dirname, "..", ".data");
const STORE_PATH = path.join(DATA_DIR, "app-remote-access.json");
const SECRET_PATH = path.join(DATA_DIR, "app-remote-secret");
const COOKIE_NAME = "anything-session";
// Session cookie lifetime: 30 days by default (was 1 year). Override with
// APP_SESSION_DAYS (positive number of days; invalid values fall back to 30).
// This must stay in sync with APP_SESSION_TTL_MS in src/lib/app-remote-access.ts
// (the app server mints session records with the same lifetime).
const SESSION_DAYS = (() => {
  const parsed = Number(process.env.APP_SESSION_DAYS);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
})();
const SESSION_TTL_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

function loadSecret() {
  try {
    const hex = fs.readFileSync(SECRET_PATH, "utf8").trim();
    if (/^[0-9a-f]{64}$/.test(hex)) return Buffer.from(hex, "hex");
  } catch { /* fall through to creation */ }
  const secret = crypto.randomBytes(32);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SECRET_PATH, secret.toString("hex"), { mode: 0o600 });
  return secret;
}
const SECRET = loadSecret();

function readStore() {
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
    return { tokens: parsed.tokens ?? {}, sessions: parsed.sessions ?? {} };
  } catch {
    return { tokens: {}, sessions: {} };
  }
}

function writeStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${STORE_PATH}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
  fs.renameSync(tmp, STORE_PATH);
}

function sign(sessionId) {
  return crypto.createHmac("sha256", SECRET).update(sessionId).digest("base64url");
}

function sessionCookie(sessionId, expiresAt) {
  const maxAge = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  return `${COOKIE_NAME}=${sessionId}.${sign(sessionId)}; Max-Age=${maxAge}; Expires=${new Date(expiresAt).toUTCString()}; Path=/; HttpOnly; SameSite=Lax`;
}

/** Verify the session cookie: HMAC signature + live, unexpired session record. */
function hasValidSession(req) {
  const header = req.headers.cookie;
  if (!header) return false;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() !== COOKIE_NAME) continue;
    const value = part.slice(eq + 1).trim();
    const dot = value.lastIndexOf(".");
    if (dot <= 0) return false;
    const sessionId = value.slice(0, dot);
    const signature = Buffer.from(value.slice(dot + 1));
    const expected = Buffer.from(sign(sessionId));
    if (signature.length !== expected.length || !crypto.timingSafeEqual(signature, expected)) {
      return false;
    }
    const session = readStore().sessions[sha256(sessionId)];
    return session !== undefined && session.expiresAt > Date.now();
  }
  return false;
}

const REFUSAL_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Anything — pairing required</title></head>
<body style="font-family: system-ui, sans-serif; background: #070f1c; color: #e6eef7; margin: 0; padding: 48px 24px;">
<main style="max-width: 34rem; margin: 0 auto;">
<h1 style="font-size: 1.4rem;">Anything is paired-access only on this network</h1>
<p>This device is not paired with the Anything app running on this computer, so the request was refused.</p>
<p>To pair it: on the computer running Anything, open <strong>Settings → Remote connection</strong> and create a phone link, then open that link (or scan its QR code) on this device. A paired device stays signed in for 30 days (APP_SESSION_DAYS).</p>
</main></body></html>
`;

function refuse(res, message) {
  const body = message === undefined
    ? REFUSAL_PAGE
    : REFUSAL_PAGE.replace("the request was refused", message);
  res.writeHead(403, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  res.end(body);
}

/** Redeem a one-use pairing token: mark it used, create the session, set the cookie. */
function redeem(req, res, token) {
  const store = readStore();
  const record = store.tokens[sha256(token)];
  if (record === undefined || record.used || record.expiresAt <= Date.now()) {
    refuse(res, "that pairing link is invalid, already used, or expired — create a new one from the desktop app");
    return;
  }
  record.used = true;
  const sessionId = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  store.sessions[sha256(sessionId)] = { createdAt: now, expiresAt };
  writeStore(store);
  res.writeHead(302, {
    location: "/",
    "set-cookie": sessionCookie(sessionId, expiresAt),
    "cache-control": "no-store",
  });
  res.end();
}

function proxy(req, res) {
  const clientIp = (req.socket.remoteAddress || "").replace(/^::ffff:/, "");
  const headers = {
    ...req.headers,
    "x-forwarded-for": clientIp,
    "x-forwarded-host": req.headers.host ?? "",
    "x-forwarded-proto": "http",
  };
  const upstream = http.request(
    { host: UPSTREAM_HOST, port: PORT, method: req.method, path: req.url, headers },
    (upRes) => {
      res.writeHead(upRes.statusCode ?? 502, upRes.headers);
      upRes.pipe(res);
    },
  );
  upstream.on("error", () => {
    if (!res.headersSent) {
      res.writeHead(502, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
    }
    res.end("Anything is starting up — try again in a moment.");
  });
  req.pipe(upstream);
}

function handleRequest(req, res) {
  const url = new URL(req.url ?? "/", "http://gate");
  if (req.method === "GET" && url.pathname.startsWith("/pair/")) {
    redeem(req, res, decodeURIComponent(url.pathname.slice("/pair/".length)));
    return;
  }
  if (!hasValidSession(req)) {
    refuse(res);
    return;
  }
  proxy(req, res);
}

function handleUpgrade(req, socket, head) {
  if (!hasValidSession(req)) {
    socket.destroy();
    return;
  }
  const upstream = net.connect(PORT, UPSTREAM_HOST, () => {
    const clientIp = (req.socket.remoteAddress || "").replace(/^::ffff:/, "");
    const lines = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
    let sawForwardedFor = false;
    for (let i = 0; i + 1 < req.rawHeaders.length; i += 2) {
      const name = req.rawHeaders[i];
      let value = req.rawHeaders[i + 1];
      if (name.toLowerCase() === "x-forwarded-for") {
        value = clientIp;
        sawForwardedFor = true;
      }
      lines.push(`${name}: ${value}`);
    }
    if (!sawForwardedFor) lines.push(`x-forwarded-for: ${clientIp}`);
    upstream.write(`${lines.join("\r\n")}\r\n\r\n`);
    if (head.length > 0) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });
  upstream.on("error", () => socket.destroy());
  socket.on("error", () => upstream.destroy());
}

// Bind selection (AUDIT N13). Historically the gate listened on EVERY
// non-loopback IPv4 address, exposing the plaintext app port to the plain
// LAN as well as the tailnet. The safer default is Tailscale-only (CGNAT
// 100.64.0.0/10). Set APP_GATE_HOSTS to a comma-separated list of addresses
// to override (e.g. "192.168.1.100" for the LAN, or both). Source/config
// only: this change does not rebind or restart the live gate.
function isTailnetIPv4(address) {
  const m = /^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/.exec(address);
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return a === 100 && b >= 64 && b <= 127;
}
const allNonLoopbackIPv4 = [];
for (const entries of Object.values(os.networkInterfaces())) {
  for (const entry of entries ?? []) {
    if (entry.family === "IPv4" && !entry.internal) allNonLoopbackIPv4.push(entry.address);
  }
}
const override = (process.env.APP_GATE_HOSTS || "").split(",").map((s) => s.trim()).filter(Boolean);
const addresses = override.length > 0 ? override : allNonLoopbackIPv4.filter(isTailnetIPv4);
if (addresses.length === 0) {
  console.error("[app-gate] no tailnet (100.64.0.0/10) IPv4 address found and APP_GATE_HOSTS unset; network access to the app is off");
}
for (const address of addresses) {
  const server = http.createServer(handleRequest);
  server.on("upgrade", handleUpgrade);
  server.on("error", (err) => console.error(`[app-gate] ${address}:${PORT} error:`, err.message));
  server.listen(PORT, address, () => {
    console.log(`[app-gate] paired access gate listening on http://${address}:${PORT}`);
  });
}
