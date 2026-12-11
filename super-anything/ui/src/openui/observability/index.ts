/**
 * Local-only integration of `@openuidev/observability` for the Anything
 * OpenUI Studio app.
 *
 * The upstream package is a framework-free, zero-dependency in-memory event
 * bus (one shared instance per app, keyed on `globalThis`). This module
 * re-exports that bus and wires a *local* observer onto it - console output by
 * default, or any custom in-memory sink.
 *
 * No remote exporter is configured here, by design:
 * `@openuidev/observability-cloud` posts batched events over HTTP to
 * `https://ingest.thesys.dev/v1/events`, which conflicts with the owner's
 * requirement of no outside connections and no telemetry. It is deliberately
 * not imported and must not be added to this module.
 */
import { observability, toErrorInfo } from "@openuidev/observability";
import type {
  Observability,
  ObservabilityDetail,
  ObservabilityErrorInfo,
  ObservabilityEvent,
  ObservabilityLevel,
  Remove,
} from "@openuidev/observability";

export { observability, toErrorInfo };
export type {
  Observability,
  ObservabilityDetail,
  ObservabilityErrorInfo,
  ObservabilityEvent,
  ObservabilityLevel,
  Remove,
};

/** A local sink receives every event forwarded by an observer. */
export type LocalSink = (event: ObservabilityEvent) => void;

export interface LocalObserverOptions {
  /** Levels to forward. Defaults to every level. */
  levels?: ObservabilityLevel | ObservabilityLevel[];
  /** Replace the default console sink (e.g. an in-memory buffer or no-op). */
  sink?: LocalSink;
  /** Prefix of the console line. Defaults to `"[openui]"`. */
  prefix?: string;
  /** Append an ISO timestamp to the console line. Defaults to `false`. */
  timestamp?: boolean;
}

const CONSOLE_METHOD: Record<ObservabilityLevel, "info" | "warn" | "error"> = {
  info: "info",
  warning: "warn",
  error: "error",
};

/** Default sink: prints to the matching console level. Local only. */
function consoleSink(prefix: string, timestamp: boolean): LocalSink {
  return (event) => {
    const stamp = timestamp ? ` ${new Date(event.timestamp).toISOString()}` : "";
    const method = CONSOLE_METHOD[event.level];
    console[method](`${prefix}${stamp} ${event.detail.kind}`, event.detail);
  };
}

/**
 * Attach a local observer to the shared bus. Returns a remover.
 *
 * Strictly local: it never opens a network connection. Pass a no-op or custom
 * `sink` to keep every event in memory.
 *
 * Mount it once from a client component effect so the subscription is removed
 * on unmount - and because server-side calls would otherwise accumulate one
 * listener per request on the shared global bus.
 */
export function attachLocalObserver(options: LocalObserverOptions = {}): Remove {
  const { levels, sink, prefix = "[openui]", timestamp = false } = options;
  const allowed = levels === undefined ? null : new Set(Array.isArray(levels) ? levels : [levels]);
  const forward: LocalSink = sink ?? consoleSink(prefix, timestamp);

  return observability.listenAll((event) => {
    if (allowed && !allowed.has(event.level)) return;
    forward(event);
  });
}

/** A sink that intentionally discards every event. */
export const noopSink: LocalSink = () => {};

/**
 * Emit a normalized error event on the shared bus. `extra` is spread into the
 * detail, so ids, timings or URLs can travel with the error.
 */
export function reportError(
  kind: string,
  error: unknown,
  extra: Record<string, unknown> = {},
): void {
  observability.error({ ...extra, kind, error: toErrorInfo(error) });
}
