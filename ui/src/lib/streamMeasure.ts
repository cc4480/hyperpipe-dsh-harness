/**
 * Token Lab bench measurement: parses the same langgraph SSE stream the
 * chat UI consumes (`event: messages` frames of `[chunk, metadata]`) with
 * high-resolution timestamps, and settles to a TokenRunRecord built ONLY
 * from real usage_metadata (see tokenRuns.ts for the accuracy contract).
 *
 * Used by the Token Lab bench runner (browser) and by the offline proof
 * script (node) — one parser, one set of formulas, no drift.
 */

import {
  BENCH_PROMPT,
  BENCH_PROMPT_ID,
  deriveMetrics,
  type TokenRunRecord,
} from "./tokenRuns";

interface CallUsage {
  input: number;
  output: number;
  total: number;
}

export class StreamTracker {
  model: string | null = null;
  provider: string | null = null;
  firstAt: number | null = null;
  lastAt: number | null = null;
  private calls = new Map<string, CallUsage | null>();

  constructor(private t0: number) {}

  /** Feed one `event: messages` frame's data payload. Never throws. */
  feedMessagesData(data: string, now: number = performance.now()) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(data);
    } catch {
      return;
    }
    if (!Array.isArray(parsed) || parsed.length === 0) return;
    const chunk = parsed[0] as Record<string, unknown> | null;
    if (!chunk || typeof chunk !== "object") return;
    const meta = (parsed.length > 1 ? parsed[1] : null) as Record<string, unknown> | null;

    if (this.firstAt == null) this.firstAt = now;
    this.lastAt = now;

    const rm = chunk.response_metadata as Record<string, unknown> | undefined;
    const modelName =
      pickString(meta?.ls_model_name) ??
      pickString(rm?.ls_model_name) ??
      pickString(rm?.model_name);
    if (modelName) this.model = modelName;
    const provider =
      pickString(meta?.ls_provider) ??
      pickString(rm?.model_provider) ??
      pickString(rm?.ls_provider);
    if (provider) this.provider = provider;

    const id = typeof chunk.id === "string" && chunk.id ? chunk.id : "anon";
    if (!this.calls.has(id)) this.calls.set(id, null);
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
      this.calls.set(id, {
        input: usage.input_tokens,
        output: usage.output_tokens,
        total: usage.total_tokens,
      });
    }
  }

  /** Settle the measurement at stream close. */
  settle(tEnd: number = performance.now()): Omit<TokenRunRecord, "timestamp"> {
    let input: number | null = null;
    let output: number | null = null;
    let total: number | null = null;
    let withUsage = 0;
    for (const u of this.calls.values()) {
      if (u) {
        withUsage += 1;
        input = (input ?? 0) + u.input;
        output = (output ?? 0) + u.output;
        total = (total ?? 0) + u.total;
      }
    }
    const usageComplete = this.calls.size > 0 && withUsage === this.calls.size;
    if (!usageComplete) {
      input = null;
      output = null;
      total = null;
    }
    const timing = deriveMetrics({
      input,
      output,
      usageComplete,
      t0: this.t0,
      tFirst: this.firstAt,
      tEnd,
    });
    return {
      model: this.model,
      provider: this.provider,
      input,
      output,
      total,
      usageComplete,
      ...timing,
      calls: this.calls.size,
    };
  }
}

function pickString(v: unknown): string | null {
  return typeof v === "string" && v ? v : null;
}

/** Pump an SSE response body through a tracker until the stream closes. */
export async function measureStream(
  body: ReadableStream<Uint8Array>,
  t0: number,
): Promise<Omit<TokenRunRecord, "timestamp">> {
  const tracker = new StreamTracker(t0);
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const handleFrame = (frame: string) => {
    let event = "message";
    const dataLines: string[] = [];
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
    }
    if (event === "messages" && dataLines.length > 0) {
      tracker.feedMessagesData(dataLines.join("\n"));
    }
  };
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
  return tracker.settle();
}

/**
 * One bench run: the fixed prompt through the app's own /api/chat path
 * (same langgraph message shape fetchLLM sends), measured end to end.
 * The caller persists the returned record (bench:true) to /api/token-runs.
 */
export async function runBenchOnce(signal?: AbortSignal): Promise<TokenRunRecord> {
  const t0 = performance.now();
  const startedAt = new Date();
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      messages: [{ type: "human", content: BENCH_PROMPT }],
    }),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new Error(`bench POST /api/chat -> HTTP ${res.status}`);
  }
  const measured = await measureStream(res.body, t0);
  return {
    ...measured,
    timestamp: startedAt.toISOString(),
    bench: true,
    promptId: BENCH_PROMPT_ID,
  };
}
