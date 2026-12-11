import type {
  Artifact,
  ArtifactListParams,
  ArtifactStorage,
  ArtifactSummary,
  ChatStorage,
  Message,
  Thread,
  ThreadStorage,
  UserMessage,
} from "@openuidev/react-ui";
import { pickedWorkspaceId } from "./workspacePick";

// Browser-side storage for the OpenUI sidebar. Talks to the /api/threads and
// /api/artifacts routes, which keep the data on the server in ui/.data/.
//
// Every response crosses a JSON boundary, so the adapter validates the shape it
// needs instead of casting the parsed body to the storage type: a route change
// that drops a field fails here with a readable error instead of surfacing as
// `undefined` somewhere inside the chat UI.

type JsonObject = Record<string, unknown>;

type ResponseBody =
  | { kind: "empty" }
  | { kind: "json"; value: unknown }
  | { kind: "text"; text: string };

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requestLabel(url: string, init?: RequestInit): string {
  return `${init?.method ?? "GET"} ${url}`;
}

async function readBody(response: Response): Promise<ResponseBody> {
  const text = await response.text();
  if (!text) return { kind: "empty" };
  try {
    const value: unknown = JSON.parse(text);
    return { kind: "json", value };
  } catch {
    return { kind: "text", text };
  }
}

/** The server's `{ error }` message, when the failed body carries one. */
function errorDetail(body: ResponseBody): string {
  if (body.kind === "text") {
    const text = body.text.trim().slice(0, 180);
    return text ? `: ${text}` : "";
  }
  if (body.kind !== "json" || !isObject(body.value)) return "";
  const { error } = body.value;
  return typeof error === "string" && error.trim() ? `: ${error.trim()}` : "";
}

/** Fetch and reject non-2xx/network failures with the method, URL and server message. */
async function request(url: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  const headers = new Headers(init?.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init?.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  try {
    response = await fetch(url, {
      ...init,
      headers,
    });
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`${requestLabel(url, init)} could not reach the Studio server: ${reason}`, { cause });
  }
  if (!response.ok) {
    const body = await readBody(response).catch((): ResponseBody => ({ kind: "empty" }));
    throw new Error(
      `${requestLabel(url, init)} failed: ${response.status} ${response.statusText}${errorDetail(body)}`,
    );
  }
  return response;
}

/** A request whose success body is JSON; `parse` owns the shape check. */
async function requestJson<T>(
  url: string,
  parse: (body: unknown) => T,
  init?: RequestInit,
): Promise<T> {
  const response = await request(url, init);
  const label = requestLabel(url, init);
  if (response.status === 204) throw new Error(`${label} returned no content, expected JSON`);
  const body = await readBody(response);
  if (body.kind === "empty") throw new Error(`${label} returned an empty body, expected JSON`);
  if (body.kind === "text") {
    const type = response.headers.get("content-type") ?? "unknown content type";
    throw new Error(`${label} returned non-JSON (${type}): ${body.text.trim().slice(0, 180)}`);
  }
  return parse(body.value);
}

/** A request that may answer 204 or `{ ok: true }`; anything else is an error. */
async function requestVoid(url: string, init?: RequestInit): Promise<void> {
  const response = await request(url, init);
  if (response.status === 204) return;
  const body = await readBody(response);
  if (body.kind === "text") {
    throw new Error(
      `${requestLabel(url, init)} returned non-JSON: ${body.text.trim().slice(0, 180)}`,
    );
  }
  if (body.kind === "json" && isObject(body.value) && body.value.ok === false) {
    throw new Error(`${requestLabel(url, init)} failed${errorDetail(body)}`);
  }
}

function isThread(value: unknown): value is Thread {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.title === "string" &&
    (typeof value.createdAt === "string" || typeof value.createdAt === "number")
  );
}

function parseThread(value: unknown, where: string): Thread {
  if (!isThread(value)) {
    throw new Error(`${where}: expected a thread with id, title and createdAt`);
  }
  return value;
}

const MESSAGE_ROLES = new Set(["developer", "system", "assistant", "user", "tool", "activity", "reasoning"]);

/**
 * The framework owns the full message union; we only check the envelope the
 * store relies on (id + known role) and pass the rest through untouched.
 */
function isMessage(value: unknown): value is Message {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.role === "string" &&
    MESSAGE_ROLES.has(value.role)
  );
}

function parseMessages(value: unknown, where: string): Message[] {
  if (!Array.isArray(value)) throw new Error(`${where}: expected an array of messages`);
  return value.map((item, index) => {
    if (!isMessage(item)) throw new Error(`${where}: messages[${index}] is not a chat message`);
    return item;
  });
}

function isArtifactSummary(value: unknown): value is ArtifactSummary {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.title === "string" &&
    typeof value.type === "string" &&
    typeof value.threadId === "string"
  );
}

function parseArtifactSummary(value: unknown, where: string): ArtifactSummary {
  if (!isArtifactSummary(value)) {
    throw new Error(`${where}: expected an artifact summary with id, title, type and threadId`);
  }
  return value;
}

function parseArtifact(value: unknown, where: string): Artifact {
  const summary = parseArtifactSummary(value, where);
  if (!isObject(value) || !("content" in value)) {
    throw new Error(`${where}: expected an artifact with content`);
  }
  return { ...summary, content: value.content };
}

function parseThreadList(value: unknown, where: string): { threads: Thread[]; nextCursor?: string } {
  if (!isObject(value) || !Array.isArray(value.threads)) {
    throw new Error(`${where}: expected { threads }`);
  }
  const threads = value.threads.map((item, index) => {
    if (!isThread(item)) throw new Error(`${where}: threads[${index}] is not a thread`);
    return item;
  });
  return typeof value.nextCursor === "string"
    ? { threads, nextCursor: value.nextCursor }
    : { threads };
}

function parseMessageList(value: unknown, where: string): Message[] {
  if (!isObject(value)) throw new Error(`${where}: expected { messages }`);
  return parseMessages(value.messages, where);
}

function parseArtifactList(
  value: unknown,
  where: string,
): { artifacts: ArtifactSummary[]; nextCursor?: string } {
  if (!isObject(value) || !Array.isArray(value.artifacts)) {
    throw new Error(`${where}: expected { artifacts }`);
  }
  const artifacts = value.artifacts.map((item, index) => {
    if (!isArtifactSummary(item)) {
      throw new Error(`${where}: artifacts[${index}] is not an artifact summary`);
    }
    return item;
  });
  return typeof value.nextCursor === "string"
    ? { artifacts, nextCursor: value.nextCursor }
    : { artifacts };
}

function parseOk(value: unknown, where: string): { ok: boolean } {
  if (!isObject(value) || typeof value.ok !== "boolean") {
    throw new Error(`${where}: expected { ok: boolean }`);
  }
  return { ok: value.ok };
}

// A thread's title is the start of its first message.
function titleFrom(message: UserMessage): string {
  const parts: string[] = [];
  if (typeof message.content === "string") {
    parts.push(message.content);
  } else {
    for (const part of message.content) {
      if (typeof part === "object" && part !== null && part.type === "text") {
        parts.push(part.text);
      }
    }
  }
  const clean = parts.join(" ").replace(/\s+/g, " ").trim();
  if (!clean) return "New chat";
  return clean.length > 60 ? `${clean.slice(0, 57)}...` : clean;
}

const threadStorage: ThreadStorage = {
  async listThreads(cursor) {
    // /api/threads does not paginate yet; the cursor is forwarded so the route
    // can start honoring it without a client change.
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    return requestJson(`/api/threads${query}`, (body) => parseThreadList(body, "GET /api/threads"));
  },
  createThread(firstMessage) {
    // A new thread starts in the workspace picked at the composer seat (the
    // server falls back to the default workspace when none is picked).
    const workspaceId = pickedWorkspaceId();
    return requestJson("/api/threads", (body) => parseThread(body, "POST /api/threads"), {
      method: "POST",
      body: JSON.stringify({ title: titleFrom(firstMessage), ...(workspaceId ? { workspaceId } : {}) }),
    });
  },
  async getMessages(threadId) {
    const url = `/api/threads/${encodeURIComponent(threadId)}/messages`;
    return requestJson(url, (body) => parseMessageList(body, `GET ${url}`));
  },
  updateThread(thread) {
    const url = `/api/threads/${encodeURIComponent(thread.id)}`;
    return requestJson(url, (body) => parseThread(body, `PATCH ${url}`), {
      method: "PATCH",
      body: JSON.stringify({ title: thread.title }),
    });
  },
  async deleteThread(id) {
    await requestVoid(`/api/threads/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};

const artifactStorage: ArtifactStorage = {
  async list(params?: ArtifactListParams) {
    const query = new URLSearchParams();
    if (params?.name) query.set("name", params.name);
    for (const type of params?.type ?? []) query.append("type", type);
    if (params?.order) query.set("order", params.order);
    // pinned/isOwner/cursor/limit are not supported by the /api/artifacts route yet.
    const url = `/api/artifacts?${query.toString()}`;
    return requestJson(url, (body) => parseArtifactList(body, `GET ${url}`));
  },
  get(id: string) {
    const url = `/api/artifacts/${encodeURIComponent(id)}`;
    return requestJson(url, (body) => parseArtifact(body, `GET ${url}`));
  },
  update(patch: { id: string; content?: unknown; title?: string }) {
    const url = `/api/artifacts/${encodeURIComponent(patch.id)}`;
    const body: { title?: string; content?: unknown } = {};
    if (patch.title !== undefined) body.title = patch.title;
    if (patch.content !== undefined) body.content = patch.content;
    return requestJson(url, (raw) => parseArtifactSummary(raw, `PATCH ${url}`), {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },
  async delete(id: string) {
    await requestVoid(`/api/artifacts/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};

export const appStorage: ChatStorage = {
  thread: threadStorage,
  artifact: artifactStorage,
};

/** Save a thread's full message history after a run finishes. */
export async function saveThreadMessages(
  threadId: string,
  messages: readonly unknown[],
): Promise<void> {
  const url = `/api/threads/${encodeURIComponent(threadId)}/messages`;
  const result = await requestJson(url, (body) => parseOk(body, `PUT ${url}`), {
    method: "PUT",
    body: JSON.stringify({ messages }),
  });
  if (!result.ok) throw new Error(`PUT ${url} was not acknowledged by the server`);
}

/** A thread as /api/threads returns it: the OpenUI fields plus its workspace. */
export type WorkspaceThread = Thread & { workspaceId?: string | null; sessionId?: string };

/** The workspace a thread from the thread list works in (null = none chosen). */
export function threadWorkspaceId(thread: Thread | undefined): string | null {
  const id = (thread as WorkspaceThread | undefined)?.workspaceId;
  return typeof id === "string" && id ? id : null;
}

/** Move a thread (and its harness session) to another workspace folder. */
export async function moveThreadToWorkspace(threadId: string, workspaceId: string | null): Promise<WorkspaceThread> {
  const url = `/api/threads/${encodeURIComponent(threadId)}`;
  return requestJson(url, (body) => parseThread(body, `PATCH ${url}`) as WorkspaceThread, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId }),
  });
}
