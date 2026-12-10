/**
 * App phone-pairing store (Agent AQ stage 2, Phase 2C — named addition).
 *
 * Shared on-disk contract with scripts/app-gate.cjs:
 *   <STUDIO_DATA_DIR>/app-remote-access.json
 *   {
 *     "tokens":   { "<sha256(token)>":  { "expiresAt": ms, "used": bool } },
 *     "sessions": { "<sha256(sessionId)>": { "createdAt": ms, "expiresAt": ms } }
 *   }
 * Only hashes are stored — the raw one-use token and the raw session id
 * exist solely in the pairing link and the phone's cookie. This module is
 * the app-server side (mint/list/revoke); the gate redeems tokens and
 * verifies sessions. Writes are atomic (tmp file + rename) and every
 * operation re-reads the file, so the two processes never act on stale
 * state beyond a single operation.
 */
import { createHash, randomBytes } from "node:crypto";
import { createHmac, timingSafeEqual } from "node:crypto";
import { promises as fs, readFileSync } from "node:fs";
import path from "node:path";

/** One-use pairing links live 10 minutes (the harness QR ticket uses 2). */
export const PAIR_TOKEN_TTL_MS = 10 * 60 * 1000;
/** Paired app sessions live one year — the owner's setting, matching the harness side. */
export const APP_SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000;

interface PairTokenRecord {
  expiresAt: number;
  used: boolean;
}

export interface AppSessionRecord {
  createdAt: number;
  expiresAt: number;
}

interface StoreShape {
  tokens: Record<string, PairTokenRecord>;
  sessions: Record<string, AppSessionRecord>;
}

function dataDir(): string {
  return process.env.STUDIO_DATA_DIR ?? path.join(process.cwd(), ".data");
}

function storePath(): string {
  return path.join(dataDir(), "app-remote-access.json");
}

function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

async function readStore(): Promise<StoreShape> {
  try {
    const parsed = JSON.parse(await fs.readFile(storePath(), "utf8")) as Partial<StoreShape>;
    return { tokens: parsed.tokens ?? {}, sessions: parsed.sessions ?? {} };
  } catch {
    return { tokens: {}, sessions: {} };
  }
}

async function writeStore(store: StoreShape): Promise<void> {
  await fs.mkdir(dataDir(), { recursive: true });
  const tmp = `${storePath()}.tmp-${process.pid}`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2));
  await fs.rename(tmp, storePath());
}

function prune(store: StoreShape, now: number): void {
  for (const [hash, token] of Object.entries(store.tokens)) {
    if (token.used || token.expiresAt <= now) delete store.tokens[hash];
  }
  for (const [hash, session] of Object.entries(store.sessions)) {
    if (session.expiresAt <= now) delete store.sessions[hash];
  }
}

/** Mint a one-use pairing token; only its hash is stored. */
export async function mintPairToken(): Promise<{ token: string; expiresAt: number }> {
  const now = Date.now();
  const store = await readStore();
  prune(store, now);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = now + PAIR_TOKEN_TTL_MS;
  store.tokens[sha256(token)] = { expiresAt, used: false };
  await writeStore(store);
  return { token, expiresAt };
}

/** Live paired sessions, oldest first; `id` is the session's stored hash (not a credential). */
export async function listSessions(): Promise<Array<{ id: string } & AppSessionRecord>> {
  const now = Date.now();
  const store = await readStore();
  prune(store, now);
  return Object.entries(store.sessions)
    .map(([id, record]) => ({ id, ...record }))
    .sort((a, b) => a.createdAt - b.createdAt);
}

/** Revoke one paired session by its stored hash id. */
export async function revokeSession(id: string): Promise<boolean> {
  const store = await readStore();
  if (!(id in store.sessions)) return false;
  delete store.sessions[id];
  await writeStore(store);
  return true;
}

// --- In-handler session check (AUDIT H1) ----------------------------------
//
// scripts/app-gate.cjs is the only issuer of the paired-session cookie
// (`anything-session=<sessionId>.<HMAC-SHA256>`, secret in
// <STUDIO_DATA_DIR>/app-remote-secret) and the only verifier on the network
// path. These helpers mirror its hasValidSession() exactly so the API
// handlers can re-check the same cookie inside the route instead of relying
// on proxy.ts alone. The secret is read fresh on every check and never
// cached or created here: if the gate has not minted it, no session can
// verify, which is the safe failure mode. Keep the HMAC/store format in sync
// with app-gate.cjs (loadSecret/sign/hasValidSession).

/** Name of the paired-session cookie set by scripts/app-gate.cjs. */
export const APP_SESSION_COOKIE = "anything-session";

function secretPath(): string {
  return path.join(dataDir(), "app-remote-secret");
}

function loadAppGateSecret(): Buffer | null {
  try {
    const hex = readFileSync(secretPath(), "utf8").trim();
    if (/^[0-9a-f]{64}$/.test(hex)) return Buffer.from(hex, "hex");
  } catch { /* gate has not created the secret yet */ }
  return null;
}

/** True when `cookieHeader` carries a live, unexpired paired session. */
export function hasAppSessionCookie(cookieHeader: string | null): boolean {
  if (!cookieHeader) return false;
  const secret = loadAppGateSecret();
  if (!secret) return false;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() !== APP_SESSION_COOKIE) continue;
    const value = part.slice(eq + 1).trim();
    const dot = value.lastIndexOf(".");
    if (dot <= 0) return false;
    const sessionId = value.slice(0, dot);
    const signature = Buffer.from(value.slice(dot + 1));
    const expected = Buffer.from(
      createHmac("sha256", secret).update(sessionId).digest("base64url"),
    );
    if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) {
      return false;
    }
    // The session record is normally checked synchronously by the gate; the
    // store read below stays sync so route handlers need no extra await.
    try {
      const parsed = JSON.parse(readFileSync(storePath(), "utf8")) as Partial<StoreShape>;
      const session = parsed.sessions?.[sha256(sessionId)];
      return session !== undefined && session.expiresAt > Date.now();
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * True when the request comes from this machine itself. Mirrors
 * isLoopback() in app/api/remote-access/route.ts: Next's server fills
 * x-forwarded-for from the socket (node_modules/next/dist/server/
 * base-server.js) and app-gate.cjs overwrites it with the real client
 * address for proxied requests, so a remote caller cannot spoof loopback.
 * Loopback has no session issuer (the gate only listens on LAN addresses),
 * so local use is trusted by address, exactly as proxy.ts already trusts it.
 */
export function isLoopbackRequest(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded?.split(",")[0] ?? "").trim();
  return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
}

/**
 * Authorization for the powerful API handlers (tools exec, harness RPC,
 * config write, document read): a valid paired-session cookie, or a
 * loopback client. Anything else is refused with 401 JSON by the caller.
 */
export function isAuthorizedApiRequest(request: Request): boolean {
  return (
    isLoopbackRequest(request) ||
    hasAppSessionCookie(request.headers.get("cookie"))
  );
}
