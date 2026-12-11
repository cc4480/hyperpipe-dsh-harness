/**
 * Token Lab: shared types, derived-metric formulas, and per-model
 * aggregation for the advanced token counter (Agent N, 2026-12-08).
 *
 * Accuracy contract:
 * - Settled token counts come ONLY from the stream's real usage_metadata.
 *   Char estimates (live chip) never reach a TokenRunRecord.
 * - A turn whose calls did not all report usage is recorded with
 *   usageComplete:false, null token counts, and null rates; aggregation
 *   excludes it from every token/rate statistic.
 * - Derived metrics (single source of truth — live tap, bench runner and
 *   the offline proof script all call deriveMetrics):
 *     ttft_ms    = t_first_chunk − t_request_sent            (performance.now)
 *     prefill    = input_tokens  ÷ ttft seconds              (derived: the
 *                  window includes network + queue time, not pure prefill)
 *     decode     = output_tokens ÷ (t_last_chunk − t_first_chunk) seconds
 *     elapsed_ms = t_stream_close − t_request_sent
 */

export interface TokenRunRecord {
  /** ISO timestamp of the turn's start. */
  timestamp: string;
  /** Serving model from stream metadata (ls_model_name), never the picker label. */
  model: string | null;
  /** Provider/route from stream metadata when the stream reports one. */
  provider: string | null;
  /** Real usage_metadata sums; null unless usageComplete. */
  input: number | null;
  output: number | null;
  total: number | null;
  usageComplete: boolean;
  ttft_ms: number | null;
  prefill_tps: number | null;
  decode_tps: number | null;
  elapsed_ms: number;
  /** Distinct model invocations in the turn (tool calls add more). */
  calls: number;
  /** True when produced by the Token Lab bench runner. */
  bench?: boolean;
  /** Bench prompt identifier (see BENCH_PROMPT_ID). */
  promptId?: string;
}

export interface TimingInput {
  input: number | null;
  output: number | null;
  usageComplete: boolean;
  /** performance.now() at request send. */
  t0: number;
  /** performance.now() at first content chunk, null if none arrived. */
  tFirst: number | null;
  /** performance.now() at last chunk / stream close. */
  tEnd: number;
}

export interface TimingResult {
  ttft_ms: number | null;
  prefill_tps: number | null;
  decode_tps: number | null;
  elapsed_ms: number;
}

export function deriveMetrics(t: TimingInput): TimingResult {
  const elapsed_ms = Math.max(0, Math.round(t.tEnd - t.t0));
  const ttft_ms = t.tFirst != null ? Math.max(0, Math.round(t.tFirst - t.t0)) : null;
  let prefill_tps: number | null = null;
  let decode_tps: number | null = null;
  if (t.usageComplete && ttft_ms != null && ttft_ms > 0 && t.input != null) {
    prefill_tps = round1(t.input / (ttft_ms / 1000));
  }
  if (
    t.usageComplete &&
    t.tFirst != null &&
    t.output != null &&
    t.output > 0 &&
    t.tEnd > t.tFirst
  ) {
    decode_tps = round1(t.output / ((t.tEnd - t.tFirst) / 1000));
  }
  return { ttft_ms, prefill_tps, decode_tps, elapsed_ms };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export interface ModelStats {
  model: string;
  /** All recorded turns for this model. */
  runs: number;
  /** Turns with real usage (the only ones rates are computed from). */
  scoredRuns: number;
  decodeMean: number | null;
  decodeMedian: number | null;
  decodeMin: number | null;
  decodeMax: number | null;
  ttftMean: number | null;
  avgInput: number | null;
  avgOutput: number | null;
}

function median(sorted: number[]): number {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mean(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

/** Aggregate run history by served model. Pure; used by the panel and tests. */
export function aggregateByModel(runs: TokenRunRecord[]): ModelStats[] {
  const byModel = new Map<string, TokenRunRecord[]>();
  for (const r of runs) {
    const key = r.model ?? "(unknown model)";
    const arr = byModel.get(key);
    if (arr) arr.push(r);
    else byModel.set(key, [r]);
  }
  const out: ModelStats[] = [];
  for (const [model, rs] of byModel) {
    const decodes = rs
      .map((r) => r.decode_tps)
      .filter((x): x is number => x != null)
      .sort((a, b) => a - b);
    const ttfts = rs.map((r) => r.ttft_ms).filter((x): x is number => x != null);
    const scored = rs.filter((r) => r.usageComplete);
    const inputs = scored.map((r) => r.input).filter((x): x is number => x != null);
    const outputs = scored.map((r) => r.output).filter((x): x is number => x != null);
    out.push({
      model,
      runs: rs.length,
      scoredRuns: scored.length,
      decodeMean: decodes.length ? round1(mean(decodes)) : null,
      decodeMedian: decodes.length ? round1(median(decodes)) : null,
      decodeMin: decodes.length ? decodes[0] : null,
      decodeMax: decodes.length ? decodes[decodes.length - 1] : null,
      ttftMean: ttfts.length ? Math.round(mean(ttfts)) : null,
      avgInput: inputs.length ? Math.round(mean(inputs)) : null,
      avgOutput: outputs.length ? Math.round(mean(outputs)) : null,
    });
  }
  // Most-tested model first — the consistency surface reads top-down.
  out.sort((a, b) => b.runs - a.runs || a.model.localeCompare(b.model));
  return out;
}

/** Decode-rate spread for a bench subset (min–max + mean). */
export function benchSpread(runs: TokenRunRecord[]): {
  n: number;
  min: number | null;
  max: number | null;
  mean: number | null;
} {
  const ds = runs.map((r) => r.decode_tps).filter((x): x is number => x != null);
  if (!ds.length) return { n: 0, min: null, max: null, mean: null };
  return {
    n: ds.length,
    min: Math.min(...ds),
    max: Math.max(...ds),
    mean: round1(mean(ds)),
  };
}

/** The fixed bench prompt. Verbatim; changing it changes the test. */
export const BENCH_PROMPT_ID = "bench-shell-audit-20-v1";
export const BENCH_PROMPT =
  "Write a numbered list of exactly 20 shell commands for auditing a Linux web server, one line each, no explanations.";
