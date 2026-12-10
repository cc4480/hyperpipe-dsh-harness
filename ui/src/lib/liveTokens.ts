/**
 * Live token counter for the main chat surface (page.tsx AgentInterface).
 *
 * fetchLLM accepts a `fetch` override; liveTokensFetch wraps the real fetch
 * and, for POST /api/chat, tees the SSE response body: one branch goes to the
 * chat UI untouched, the other is parsed here so the header chip can count
 * output as it arrives and show which model is actually serving.
 *
 * Stream shape (verified live 2026-12-08): langgraph SSE, `event: messages`
 * frames whose data is `[chunk, metadata]`. chunk.content and
 * additional_kwargs.reasoning_content are deltas; metadata.ls_model_name
 * names the serving model; the final chunk of each model call carries real
 * usage_metadata ({ input_tokens, output_tokens, total_tokens }).
 *
 * While streaming, output is estimated from streamed characters
 * (chars / 4, shown with "~" and labelled est). When a call's usage_metadata
 * lands, that call's count reconciles to the real number; the settled turn
 * shows real prompt/completion/total when every call in the turn reported.
 *
 * Token Lab extension (Agent N): the tap also keeps high-resolution
 * (performance.now) timestamps — request sent / first chunk / last chunk —
 * and on settle derives TTFT, prefill and decode rates via tokenRuns'
 * deriveMetrics, exposes the settled turn as `lastTurn`, and appends it to
 * the persisted run history at /api/token-runs (fire-and-forget; a failed
 * append never affects chat). Records carry real usage only — estimates
 * never reach history.
 */

import { deriveMetrics, type TokenRunRecord } from "./tokenRuns";

export interface LiveTokenState {
  status: "idle" | "streaming" | "done" | "error";
  /** Serving model from the stream's own metadata (ls_model_name). */
  model: string | null;
  startedAt: number | null;
  firstChunkAt: number | null;
  endedAt: number | null;
  /** Live output tokens: real per-call usage where it has landed, char estimate elsewhere. */
  outputTokens: number;
  /** True once every model call in the turn reported real usage_metadata. */
  usageComplete: boolean;
  /** Real prompt tokens summed over calls that reported usage (null until one does). */
  inputTokens: number | null;
  /** Real total tokens summed over calls that reported usage. */
  totalTokens: number | null;
  /** Distinct model invocations seen this turn (tool calls add more). */
  calls: number;
  /** Provider/route from stream metadata when the stream reports one. */
  provider: string | null;
  /** Time to first chunk (ms, high-resolution) once the first chunk lands. */
  ttftMs: number | null;
  /** The most recent settled turn, with derived Token Lab metrics. */
  lastTurn: TokenRunRecord | null;
}

const CHARS_PER_TOKEN = 4;
const NOTIFY_MS = 100;

const idleState: LiveTokenState = {
  status: "idle",
  model: null,
  startedAt: null,
  firstChunkAt: null,
  endedAt: null,
  outputTokens: 0,
  usageComplete: false,
  inputTokens: null,
  totalTokens: null,
  calls: 0,
  provider: null,
  ttftMs: null,
  lastTurn: null,
};

let state: LiveTokenState = { ...idleState };
let snapshot: LiveTokenState = state;
const listeners = new Set<() => void>();
let notifyTimer: ReturnType<typeof setTimeout> | null = null;
let heartbeat: ReturnType<typeof setInterval> | null = null;

function flush() {
  if (notifyTimer) {
    clearTimeout(notifyTimer);
    notifyTimer = null;
  }
  snapshot = { ...state };
  listeners.forEach((fn) => fn());
}

/** Throttled commit: counting happens per chunk, UI hears about it ≤10×/s. */
function commit(immediate = false) {
  if (immediate) {
    flush();
    return;
  }
  if (notifyTimer) return;
  notifyTimer = setTimeout(flush, NOTIFY_MS);
}

export function subscribeLiveTokens(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getLiveTokenSnapshot(): LiveTokenState {
  return snapshot;
}

interface CallTrack {
  chars: number;
  usage: { input: number; output: number; total: number } | null;
}

let calls = new Map<string, CallTrack>();

function recompute() {
  let out = 0;
  let input: number | null = null;
  let total: number | null = null;
  let withUsage = 0;
  for (const c of calls.values()) {
    if (c.usage) {
      withUsage += 1;
      out += c.usage.output;
      input = (input ?? 0) + c.usage.input;
      total = (total ?? 0) + c.usage.total;
    } else {
      out += Math.round(c.chars / CHARS_PER_TOKEN);
    }
  }
  state.outputTokens = out;
  state.inputTokens = withUsage > 0 ? input : null;
  state.totalTokens = withUsage > 0 ? total : null;
  state.usageComplete = calls.size > 0 && withUsage === calls.size;
  state.calls = calls.size;
}

// High-resolution turn timing (performance.now, ms): request sent, first
// chunk, last chunk. Kept beside the Date.now fields the chip already uses.
let perfStart = 0;
let perfFirst: number | null = null;
let perfLast: number | null = null;
let turnStartedIso: string | null = null;

function begin() {
  calls = new Map();
  perfStart = performance.now();
  perfFirst = null;
  perfLast = null;
  turnStartedIso = new Date().toISOString();
  // lastTurn survives into the next turn so the Token Lab panel can keep
  // showing the latest settled detail while a new turn streams.
  state = { ...idleState, status: "streaming", startedAt: Date.now(), lastTurn: state.lastTurn };
  commit(true);
  // Keep elapsed time ticking through tool-call pauses (no chunks arriving).
  if (heartbeat) clearInterval(heartbeat);
  heartbeat = setInterval(() => {
    if (state.status === "streaming") flush();
  }, 250);
}

function finish(status: "done" | "error") {
  if (state.status !== "streaming") return;
  state.status = status;
  state.endedAt = Date.now();
  if (heartbeat) {
    clearInterval(heartbeat);
    heartbeat = null;
  }
  if (status === "done" && calls.size > 0) settleTurn();
  commit(true);
}

/**
 * Build the settled TokenRunRecord from real usage only, expose it as
 * state.lastTurn, and append it to the persisted history. Fire-and-forget:
 * any failure is swallowed so logging can never break chat.
 */
function settleTurn() {
  const complete = state.usageComplete;
  const timing = deriveMetrics({
    input: complete ? state.inputTokens : null,
    output: complete ? state.outputTokens : null,
    usageComplete: complete,
    t0: perfStart,
    tFirst: perfFirst,
    tEnd: perfLast ?? performance.now(),
  });
  const record: TokenRunRecord = {
    timestamp: turnStartedIso ?? new Date().toISOString(),
    model: state.model,
    provider: state.provider,
    input: complete ? state.inputTokens : null,
    output: complete ? state.outputTokens : null,
    total: complete ? state.totalTokens : null,
    usageComplete: complete,
    ...timing,
    calls: state.calls,
  };
  state.lastTurn = record;
  state.ttftMs = timing.ttft_ms;
  try {
    void fetch("/api/token-runs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(record),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // History is best-effort by design.
  }
}

function deltaChars(chunk: Record<string, unknown>): number {
  let n = 0;
  const content = chunk.content;
  if (typeof content === "string") {
    n += content.length;
  } else if (Array.isArray(content)) {
    for (const block of content) {
      if (block && typeof block === "object" && typeof (block as { text?: unknown }).text === "string") {
        n += ((block as { text: string }).text as string).length;
      }
    }
  }
  const ak = chunk.additional_kwargs as { reasoning_content?: unknown } | undefined;
  if (typeof ak?.reasoning_content === "string") n += ak.reasoning_content.length;
  const tcc = chunk.tool_call_chunks;
  if (Array.isArray(tcc)) {
    for (const t of tcc) {
      if (t && typeof t === "object") {
        const o = t as { name?: unknown; args?: unknown };
        if (typeof o.name === "string") n += o.name.length;
        if (typeof o.args === "string") n += o.args.length;
      }
    }
  }
  return n;
}

function onMessagesFrame(data: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(data);
  } catch {
    return;
  }
  if (!Array.isArray(parsed) || parsed.length === 0) return;
  const chunk = parsed[0] as Record<string, unknown> | null;
  if (!chunk || typeof chunk !== "object") return;
  // The messages stream also carries the tools node's results ({ type: "tool" }).
  // They are not model calls: counting them marked every tool-using turn as
  // missing usage and added tool output to the model's output estimate.
  if (typeof chunk.type === "string" && chunk.type !== "ai" && chunk.type !== "AIMessageChunk") return;
  const meta = (Array.isArray(parsed) && parsed.length > 1 ? parsed[1] : null) as
    | Record<string, unknown>
    | null;

  const modelName =
    (typeof meta?.ls_model_name === "string" ? meta.ls_model_name : null) ??
    (typeof (chunk.response_metadata as { ls_model_name?: unknown } | undefined)?.ls_model_name === "string"
      ? ((chunk.response_metadata as { ls_model_name: string }).ls_model_name as string)
      : null) ??
    (typeof (chunk.response_metadata as { model_name?: unknown } | undefined)?.model_name === "string"
      ? ((chunk.response_metadata as { model_name: string }).model_name as string)
      : null);
  if (modelName) state.model = modelName;

  const providerName =
    (typeof meta?.ls_provider === "string" ? (meta.ls_provider as string) : null) ??
    (typeof (chunk.response_metadata as { model_provider?: unknown } | undefined)?.model_provider === "string"
      ? ((chunk.response_metadata as { model_provider: string }).model_provider as string)
      : null) ??
    (typeof (chunk.response_metadata as { ls_provider?: unknown } | undefined)?.ls_provider === "string"
      ? ((chunk.response_metadata as { ls_provider: string }).ls_provider as string)
      : null);
  if (providerName) state.provider = providerName;

  const id = typeof chunk.id === "string" && chunk.id ? chunk.id : "anon";
  let track = calls.get(id);
  if (!track) {
    track = { chars: 0, usage: null };
    calls.set(id, track);
  }
  track.chars += deltaChars(chunk);

  const usage = chunk.usage_metadata as
    | { input_tokens?: unknown; output_tokens?: unknown; total_tokens?: unknown }
    | undefined;
  if (
    usage &&
    typeof usage.input_tokens === "number" &&
    typeof usage.output_tokens === "number" &&
    typeof usage.total_tokens === "number"
  ) {
    // Last usage frame per call wins: it is that call's cumulative total.
    track.usage = {
      input: usage.input_tokens,
      output: usage.output_tokens,
      total: usage.total_tokens,
    };
  }

  const nowPerf = performance.now();
  if (perfFirst == null) {
    perfFirst = nowPerf;
    state.ttftMs = Math.max(0, Math.round(nowPerf - perfStart));
  }
  perfLast = nowPerf;
  if (state.firstChunkAt == null) state.firstChunkAt = Date.now();
  recompute();
  commit();
}

async function pump(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let m: RegExpMatchArray | null;
      while ((m = buffer.match(/\r?\n\r?\n/)) && m.index != null) {
        const frame = buffer.slice(0, m.index);
        buffer = buffer.slice(m.index + m[0].length);
        handleFrame(frame);
      }
    }
    if (buffer.trim()) handleFrame(buffer);
    finish("done");
  } catch {
    // UI aborted or the tap failed: settle with what was counted.
    // (finish() no-ops if an error frame already settled the turn.)
    finish("done");
  }
}

function handleFrame(frame: string) {
  let event = "message";
  const dataLines: string[] = [];
  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
  }
  if (event === "error") {
    finish("error");
    return;
  }
  if (event === "messages" && dataLines.length > 0) {
    onMessagesFrame(dataLines.join("\n"));
  }
}

/**
 * fetch override for fetchLLM: identical to the platform fetch except that
 * POST /api/chat responses are tee'd so the live counter can read the same
 * stream the chat UI consumes. Bytes reaching the UI are untouched.
 */
export const liveTokensFetch: typeof fetch = async (input, init) => {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  const method = (
    init?.method ?? (input instanceof Request ? input.method : "GET")
  ).toUpperCase();
  if (!url.includes("/api/chat") || method !== "POST") {
    return globalThis.fetch(input, init);
  }

  begin();
  let res: Response;
  try {
    res = await globalThis.fetch(input, init);
  } catch (e) {
    finish("error");
    throw e;
  }
  if (!res.ok || !res.body) {
    finish("error");
    return res;
  }
  const [uiStream, tapStream] = res.body.tee();
  void pump(tapStream);
  return new Response(uiStream, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
};
