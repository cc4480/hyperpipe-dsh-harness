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
 * True when the request comes from this machine itself.
 *
 * AUDIT N1: never trust a bare `x-forwarded-for`. Next only fills it from
 * the socket when the client sent none (`??=` in node_modules/next/dist/
 * server/base-server.js), so a client-supplied header survives and can
 * claim loopback. Address-based trust is honoured ONLY while the app
 * server's own bind is loopback-only. In that topology a remote caller can
 * reach the app solely through scripts/app-gate.cjs, which overwrites
 * x-forwarded-for with the real client socket address (proxy/handleUpgrade),
 * so a forwarded loopback claim is impossible and any direct connection is
 * necessarily local. When the bind is widened (HOSTNAME override in
 * production, or a non-loopback dev bind) XFF is spoofable, so we fail
 * closed and the caller must present a paired-session cookie instead.
 */
export function isLoopbackRequest(request: Request): boolean {
  if (!serverBindsLoopbackOnly()) return false;
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded?.split(",")[0] ?? "").trim();
  return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
}

/**
 * Whether the app server itself listens on loopback only. Production
 * standalone binds `process.env.HOSTNAME || "0.0.0.0"` (next build utils;
 * start-standalone.cjs defaults HOSTNAME to 127.0.0.1), so an unset or
 * non-loopback HOSTNAME in production is treated as widened (fail closed).
 * In dev the shipped script pins `-H 127.0.0.1`; Next does not export the
 * dev bind to env, so an unset HOSTNAME in dev is taken as that loopback
 * bind. A manual `next dev` without `-H` is the one residual (see receipt).
 */
function serverBindsLoopbackOnly(): boolean {
  const hostname = (process.env.HOSTNAME ?? "").trim().toLowerCase();
  if (hostname === "") return process.env.NODE_ENV !== "production";
  return (
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "::ffff:127.0.0.1" ||
    hostname === "localhost"
  );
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

/**
 * The shared 401 refusal for the in-handler guards (AUDIT N2). Every
 * guarded route answers with the same shape so clients and tests can
 * rely on one contract: { error: "unauthorized" }, no-store.
 */
export function unauthorizedApiResponse(): Response {
  return Response.json(
    { error: "unauthorized" },
    { status: 401, headers: { "cache-control": "no-store" } },
  );
}
