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
import { promises as fs } from "node:fs";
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
