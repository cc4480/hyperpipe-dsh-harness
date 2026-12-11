"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type HarnessResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string } };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Deterministic JSON for an args object: object keys are sorted and
 * `undefined` entries are dropped, so two calls with equal arguments produce
 * the same key regardless of how the literal was assembled.
 */
export function stableArgsKey(value: unknown): string {
  const walk = (input: unknown, ancestors: WeakSet<object>): unknown => {
    if (input === null || typeof input !== "object") return input;
    if (input instanceof Date) return input.toISOString();
    if (ancestors.has(input)) return "[Circular]";
    ancestors.add(input);
    try {
      if (Array.isArray(input)) return input.map((item) => walk(item, ancestors));
      const out: Record<string, unknown> = {};
      for (const [key, item] of Object.entries(input).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
        if (item !== undefined) out[key] = walk(item, ancestors);
      }
      return out;
    } finally {
      ancestors.delete(input);
    }
  };
  try {
    return JSON.stringify(walk(value, new WeakSet())) ?? "{}";
  } catch {
    return "{}";
  }
}

function parseArgsKey(key: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(key);
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Call a harness RPC method through Studio's server (auth handled server-side).
 * Pass an AbortSignal to cancel the request; an aborted call resolves as a
 * regular `{ ok: false }` result so callers never need a second error path.
 */
export async function harness<T = any>(
  method: string,
  args: Record<string, unknown> = {},
  options: { signal?: AbortSignal } = {},
): Promise<HarnessResult<T>> {
  const signal = options.signal;
  try {
    const response = await fetch("/api/harness/rpc", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ method, args }),
      signal,
    });

    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        return {
          ok: false,
          error: {
            code: "bad-response",
            message: `Harness RPC ${method} returned a non-JSON response (HTTP ${response.status})`,
          },
        };
      }
    }

    if (!isRecord(payload) || typeof payload.ok !== "boolean") {
      return {
        ok: false,
        error: {
          code: "bad-response",
          message: `Harness RPC ${method} returned an unexpected body (HTTP ${response.status})`,
        },
      };
    }

    if (payload.ok) {
      return { ok: true, value: payload.value as T };
    }

    const error = isRecord(payload.error) ? payload.error : {};
    return {
      ok: false,
      error: {
        code: typeof error.code === "string" ? error.code : `http-${response.status}`,
        message:
          typeof error.message === "string"
            ? error.message
            : `Harness RPC ${method} failed (HTTP ${response.status})`,
      },
    };
  } catch (cause) {
    if (signal?.aborted) {
      return { ok: false, error: { code: "aborted", message: `Harness RPC ${method} was cancelled` } };
    }
    return {
      ok: false,
      error: { code: "network", message: cause instanceof Error ? cause.message : String(cause) },
    };
  }
}

/**
 * Load a harness RPC result into state; `reload()` refetches and `abort()`
 * cancels the request in flight. Requests are aborted on unmount and when the
 * args change.
 */
export function useHarness<T = any>(method: string, args: Record<string, unknown> = {}) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // A stable key keeps `reload` (and therefore the fetch effect) from firing on
  // every render just because the caller passed a fresh object literal.
  const key = stableArgsKey(args);
  const parsedArgs = useMemo(() => parseArgsKey(key), [key]);

  // Only the latest request may write state: mount + rapid reloads can
  // otherwise resolve out of order and show stale data.
  const seq = useRef(0);
  const mounted = useRef(true);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      seq.current += 1;
      controller.current?.abort();
      controller.current = null;
    };
  }, []);

  const abort = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    seq.current += 1;
    if (mounted.current) {
      setLoading(false);
      setError(null);
    }
  }, []);

  const reload = useCallback(async () => {
    controller.current?.abort();
    const requestController = new AbortController();
    controller.current = requestController;
    const run = ++seq.current;
    setLoading(true);
    setError(null);

    const result = await harness<T>(method, parsedArgs, { signal: requestController.signal });
    if (
      !mounted.current ||
      run !== seq.current ||
      requestController.signal.aborted
    ) {
      return;
    }
    if (result.ok) {
      setData(result.value);
    } else {
      setError(result.error.message);
    }
    setLoading(false);
  }, [method, parsedArgs]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, loading, reload, abort };
}
