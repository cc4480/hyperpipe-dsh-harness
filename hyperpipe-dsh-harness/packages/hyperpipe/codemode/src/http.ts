/**
 * Production HTTP layer for the bridge gate: one POST per request through
 * `fetch`, with the caller's signal and a request timeout.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/http
 */

import type { McpTransport } from './types.ts'

/** Default per-request timeout. */
export const DEFAULT_REQUEST_TIMEOUT_MS = 30_000

/** Options for {@link createFetchTransport}. */
export interface FetchTransportOptions {
  /** Fetch implementation; defaults to the process global (injectable for tests). */
  readonly fetch?: typeof globalThis.fetch
  /** Per-request timeout in ms (default {@link DEFAULT_REQUEST_TIMEOUT_MS}). */
  readonly timeoutMs?: number
  /** Signal that cancels in-flight requests, e.g. the session teardown. */
  readonly signal?: AbortSignal
}

/**
 * Build the fetch-backed transport the gate uses in production.
 * @param options - fetch implementation, timeout, and outer cancellation.
 * @returns a transport that returns status, headers, and body text.
 */
export function createFetchTransport(options: FetchTransportOptions = {}): McpTransport {
  const timeoutMs = options.timeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
    throw new RangeError(`request timeout must be a positive integer, got ${String(timeoutMs)}`)
  }
  return async (request) => {
    const send = options.fetch ?? globalThis.fetch
    const deadline = AbortSignal.timeout(timeoutMs)
    const signal = options.signal === undefined ? deadline : AbortSignal.any([options.signal, deadline])
    const response = await send(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      signal,
    })
    const headers: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      headers[key] = value
    })
    return { status: response.status, headers, body: await response.text() }
  }
}
