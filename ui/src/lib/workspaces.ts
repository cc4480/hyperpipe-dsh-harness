// Workspaces: one per folder on this machine, owned by the app (stored with
// the threads in ui/.data/store.json). Every thread names the workspace it
// works in and has its own harness session.
//
// Before this module the composer listed the harness registry under DSH_HOME
// while workspace/create|rename|delete went to a different harness over RPC,
// so nothing created ever appeared; and a thread's session id was a hash of
// its first message, so threads that started with the same text shared one
// session (and one working folder). Both are replaced here.
import { createHash, randomUUID } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { StoreData, StoredThread, StoredWorkspace } from "./store";

/* ------------------------------------------------------------------ */
/* Sessions                                                            */
/* ------------------------------------------------------------------ */

/** The pre-workspace session id: a hash of the thread's first user message (kept for existing threads). */
export function legacySessionIdFor(firstUserContent: unknown): string {
  const canonical =
    typeof firstUserContent === "string"
      ? firstUserContent
      : `\u0000json:${(() => {
          try {
            return JSON.stringify(firstUserContent) ?? "null";
          } catch {
            return String(firstUserContent);
          }
        })()}`;
  return "studio-" + createHash("sha256").update(canonical).digest("hex").slice(0, 32);
}

/** A new thread's own session id, derived from the thread id (unique per thread). */
export function threadSessionId(threadId: string): string {
  return "studio-" + createHash("sha256").update(`thread:${threadId}`).digest("hex").slice(0, 32);
}

function firstUserContent(data: StoreData, threadId: string): unknown {
  const msgs = (data.messages[threadId] ?? []) as Array<{ role?: string; content?: unknown }>;
  return msgs.find((m) => m.role === "user")?.content;
}

/**
 * Give every thread a session id of its own. Threads from before this change
 * keep the session their first message hashed to — but when several threads
 * shared one (same first message), only the oldest keeps it and the others get
 * fresh ones. Threads with no message yet get a thread-derived id.
 * @returns whether any thread changed.
 */
export function assignSessionIds(data: StoreData): boolean {
  const claimed = new Set(data.threads.map((t) => t.sessionId).filter((s): s is string => Boolean(s)));
  let changed = false;
  const oldestFirst = [...data.threads].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const thread of oldestFirst) {
    if (thread.sessionId) continue;
    const first = firstUserContent(data, thread.id);
    const legacy = first === undefined ? null : legacySessionIdFor(first);
    const id = legacy && !claimed.has(legacy) ? legacy : threadSessionId(thread.id);
    thread.sessionId = id;
    claimed.add(id);
    changed = true;
  }
  return changed;
}

/* ------------------------------------------------------------------ */
/* Folders                                                             */
/* ------------------------------------------------------------------ */

export class WorkspaceError extends Error {}

/**
 * Resolve user input to the real absolute path of an existing folder
 * (`~` expands to the home folder; symlinks resolve), or throw a
 * WorkspaceError saying why it is not usable.
 */
export async function resolveFolder(input: unknown): Promise<string> {
  if (typeof input !== "string" || !input.trim()) throw new WorkspaceError("Choose a folder.");
  let raw = input.trim();
  if (raw === "~" || raw.startsWith("~/")) raw = path.join(homedir(), raw.slice(1));
  if (!path.isAbsolute(raw)) throw new WorkspaceError(`Use a full folder path (starting with / or ~): ${raw}`);
  let real: string;
  try {
    real = await realpath(raw);
  } catch {
    throw new WorkspaceError(`That folder does not exist: ${raw}`);
  }
  const info = await stat(real);
  if (!info.isDirectory()) throw new WorkspaceError(`That is a file, not a folder: ${real}`);
  return real;
}

/* ------------------------------------------------------------------ */
/* Registry (pure operations on StoreData)                             */
/* ------------------------------------------------------------------ */

export function workspaces(data: StoreData): StoredWorkspace[] {
  return data.workspaces ?? [];
}

export function workspaceById(data: StoreData, id: string | null | undefined): StoredWorkspace | undefined {
  return id ? workspaces(data).find((w) => w.id === id) : undefined;
}

/**
 * Add the workspace for a folder (already resolved by resolveFolder), or
 * return the one that already exists for it: one workspace per folder.
 * New workspaces go to the top of the list.
 */
export function addWorkspace(data: StoreData, realPath: string, title?: string): { workspace: StoredWorkspace; created: boolean } {
  const existing = workspaces(data).find((w) => w.path === realPath);
  if (existing) return { workspace: existing, created: false };
  const now = new Date().toISOString();
  const workspace: StoredWorkspace = {
    id: randomUUID(),
    path: realPath,
    title: title?.trim() || path.basename(realPath) || realPath,
    createdAt: now,
    updatedAt: now,
  };
  data.workspaces = [workspace, ...workspaces(data)];
  return { workspace, created: true };
}

export function renameWorkspace(data: StoreData, id: string, title: string): StoredWorkspace | undefined {
  const ws = workspaceById(data, id);
  if (!ws || !title.trim()) return ws;
  ws.title = title.trim();
  ws.updatedAt = new Date().toISOString();
  return ws;
}

/** Remove a workspace; its threads keep their history but no longer name a workspace. */
export function removeWorkspace(data: StoreData, id: string): boolean {
  const before = workspaces(data).length;
  data.workspaces = workspaces(data).filter((w) => w.id !== id);
  for (const t of data.threads) if (t.workspaceId === id) t.workspaceId = null;
  return data.workspaces.length < before;
}

/** Move a workspace before another one (or to the end when beforeId is null). */
export function reorderWorkspace(data: StoreData, id: string, beforeId: string | null): boolean {
  const list = workspaces(data);
  const moving = list.find((w) => w.id === id);
  if (!moving || id === beforeId) return false;
  const rest = list.filter((w) => w.id !== id);
  const at = beforeId ? rest.findIndex((w) => w.id === beforeId) : -1;
  rest.splice(at < 0 ? rest.length : at, 0, moving);
  data.workspaces = rest;
  return true;
}

/** The workspace a new thread lands in when none was picked: the first in the list. */
export function defaultWorkspaceId(data: StoreData): string | null {
  return workspaces(data)[0]?.id ?? null;
}

/** Client view, shaped like the cloned workspace picker's WorkspaceView. */
export function workspaceViews(data: StoreData) {
  return workspaces(data).map((w) => ({
    workspaceId: w.id,
    path: w.path,
    title: w.title,
    sessionIds: data.threads.filter((t) => t.workspaceId === w.id && t.sessionId).map((t) => t.sessionId as string),
    threadCount: data.threads.filter((t) => t.workspaceId === w.id).length,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  }));
}

/**
 * First run only: start from the workspaces the harness registry already had
 * (ids kept, so an earlier pick still resolves), dropping folders that no
 * longer exist and duplicate folders.
 */
export async function seedWorkspaces(data: StoreData, registryFile: string): Promise<boolean> {
  if (data.workspaces !== undefined) return false;
  data.workspaces = [];
  let parsed: { global?: { workspaceIds?: unknown }; tables?: { workspaces?: Record<string, { path?: unknown; title?: unknown; createdAt?: unknown; updatedAt?: unknown }> } };
  try {
    parsed = JSON.parse(await readFile(registryFile, "utf8"));
  } catch {
    return true;
  }
  const table = parsed.tables?.workspaces ?? {};
  const order = Array.isArray(parsed.global?.workspaceIds) ? (parsed.global.workspaceIds as string[]) : Object.keys(table);
  for (const id of order) {
    const entry = table[id];
    if (!entry || typeof entry.path !== "string") continue;
    let real: string;
    try {
      real = await resolveFolder(entry.path);
    } catch {
      continue;
    }
    if (data.workspaces.some((w) => w.path === real)) continue;
    const now = new Date().toISOString();
    data.workspaces.push({
      id,
      path: real,
      title: typeof entry.title === "string" && entry.title.trim() ? entry.title.trim() : path.basename(real),
      createdAt: typeof entry.createdAt === "string" ? entry.createdAt : now,
      updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : now,
    });
  }
  return true;
}

/** The workspace a thread works in, if it has one. */
export function workspaceForThread(data: StoreData, thread: StoredThread | undefined): StoredWorkspace | undefined {
  return thread ? workspaceById(data, thread.workspaceId) : undefined;
}

/**
 * System-prompt section that ties a chat turn to its thread's folder. The
 * chat agent's tools take absolute paths, so the folder is stated as the
 * project root for everything the task reads or writes.
 */
export function workspacePromptSection(ws: { title: string; path: string }): string {
  return [
    "## Workspace for this task",
    `This conversation belongs to the workspace "${ws.title}", the folder ${ws.path} on this machine.`,
    `- Treat ${ws.path} as the project root: resolve relative paths against it and pass absolute paths under it to tools.`,
    `- Create new files and outputs inside ${ws.path} unless the user names another location.`,
    "- Do not read or change other workspaces' folders unless the user asks you to.",
  ].join("\n");
}
