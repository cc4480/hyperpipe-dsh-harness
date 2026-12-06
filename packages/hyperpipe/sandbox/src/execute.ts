/**
 * One Code Mode execution against a leased warm worker.
 *
 * This is the host half of blueprint §3.1: ship `{"code": ...}`, answer every
 * inner tool frame, and turn the terminal `{"done": ...}` frame into an
 * execution result. A pause arrives as a `__paused__` error (see
 * `protocol.ts`), and a script that outlives its deadline has its worker killed
 * and replaced rather than left to burn a core in a retry loop.
 * @module @deepseek-ai/dsh-hyperpipe-sandbox/execute
 */

import { randomUUID } from 'node:crypto'
import type { DispatchOutcome, WarmWorkerPool, WorkerLease } from './pool.ts'
import { encodeFrame, parseWorkerFrame, pausedFromErrorText, SandboxProtocolError, type PausedCall } from './protocol.ts'

/** Default per-execution budget, matching the blueprint's watchdog bound. */
export const DEFAULT_TIMEOUT_MS = 60_000

/** One `tools.*` call the script made inside the sandbox. */
export interface ToolCall {
  /** Tool the script named. */
  readonly name: string
  /** Arguments the script passed. */
  readonly args: Record<string, unknown>
}

/** What the host decides to answer for one tool call. */
export type ToolOutcome =
  | { readonly status: 'result'; readonly value: unknown }
  | { readonly status: 'paused'; readonly arguments: Record<string, unknown> }
  | { readonly status: 'error'; readonly message: string }

/** Host callback that services inner tool calls (MCP gate, replay log, …). */
export type ToolInvoker = (call: ToolCall, seq: number) => Promise<ToolOutcome>

/** One execution request. */
export interface ExecutionRequest {
  /** Async Python body, as the model or the PTC runtime produced it. */
  readonly code: string
  /** Services inner tool calls; `seq` is the zero-based call index. */
  readonly invoke: ToolInvoker
  /** Per-execution deadline; a kill replaces the worker (default 60000). */
  readonly timeoutMs?: number
  /** Stable execution id; generated when omitted. */
  readonly executionId?: string
}

/** Terminal status of one execution. */
export type ExecutionStatus = 'completed' | 'paused' | 'timeout' | 'failed'

/** Result of one execution — failures are values, not exceptions. */
export interface ExecutionResult {
  /** Execution id (given or generated). */
  readonly executionId: string
  /** How the execution ended. */
  readonly status: ExecutionStatus
  /** `code`'s return value when the status is `completed`. */
  readonly result?: unknown
  /** Failure text when the status is `failed` or `timeout`. */
  readonly error?: string
  /** Pause point when the status is `paused`. */
  readonly pausedAt?: PausedCall
  /** Inner tool frames the host answered. */
  readonly toolCalls: number
  /** Dispatch latency of the lease, in milliseconds. */
  readonly dispatchMs: number
  /** Wall time of the whole execution, in milliseconds. */
  readonly durationMs: number
  /** Whether the worker was already warm. */
  readonly wasWarm: boolean
}

/** Internal pump outcome, before dispatch accounting is merged in. */
type PumpOutcome =
  | { readonly kind: 'completed'; readonly result: unknown }
  | { readonly kind: 'paused'; readonly paused: PausedCall }
  | { readonly kind: 'failed'; readonly error: string }

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Drive one leased worker to a terminal frame.
 * @param lease - the worker to drive.
 * @param code - the async body to execute.
 * @param invoke - host tool dispatcher.
 * @returns the terminal outcome and how many tool frames were answered.
 */
async function pump(
  lease: WorkerLease,
  code: string,
  invoke: ToolInvoker,
  progress: { toolCalls: number },
): Promise<PumpOutcome> {
  await lease.transport.write(encodeFrame({ code }))
  let seq = 0
  let lastPaused: PausedCall | undefined
  for (;;) {
    const frame = parseWorkerFrame(await lease.transport.lines.next())
    if ('ready' in frame) {
      throw new SandboxProtocolError('worker repeated its ready handshake inside an execution')
    }
    if ('done' in frame) {
      if (frame.error !== undefined) {
        const paused = pausedFromErrorText(frame.error)
        if (paused !== undefined) return { kind: 'paused', paused }
        if (frame.error.includes('"__paused__"') && lastPaused !== undefined) {
          // The worker echoed the pause we sent but its payload is unreadable; the
          // host already knows the pause point, so it need not be lost.
          return { kind: 'paused', paused: lastPaused }
        }
        return { kind: 'failed', error: frame.error }
      }
      return { kind: 'completed', result: frame.result }
    }

    const current = seq
    seq += 1
    progress.toolCalls = seq
    let outcome: ToolOutcome
    try {
      outcome = await invoke({ name: frame.name, args: frame.args }, current)
    } catch (error) {
      outcome = { status: 'error', message: messageOf(error) }
    }
    if (outcome.status === 'paused') {
      lastPaused = { seq: current, tool: frame.name, arguments: outcome.arguments }
      await lease.transport.write(encodeFrame({ paused: lastPaused }))
      continue
    }
    if (outcome.status === 'error') {
      await lease.transport.write(encodeFrame({ error: outcome.message }))
      continue
    }
    await lease.transport.write(encodeFrame({ result: outcome.value }))
  }
}

/**
 * Execute one async Python body in a warm, confined worker.
 *
 * A deadline expiry terminates the worker (`pool.release(lease, 'timeout')`,
 * which kills it and restores the pool) and reports `status: 'timeout'`; the
 * caller is expected to escalate to its watchdog rather than retry.
 * @param pool - the warm pool to lease from.
 * @param request - code, tool dispatcher and deadline.
 * @returns the execution result; protocol failures become `status: 'failed'`.
 */
export async function runSandboxed(pool: WarmWorkerPool, request: ExecutionRequest): Promise<ExecutionResult> {
  const executionId = request.executionId ?? `exec_${randomUUID().replaceAll('-', '').slice(0, 10)}`
  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error(`hyperpipe-sandbox: timeoutMs must be a positive number, got ${timeoutMs}`)
  }

  const started = performance.now()
  const lease = await pool.acquire()
  let disposition: DispatchOutcome = 'failed'
  let timer: NodeJS.Timeout | undefined

  try {
    const progress = { toolCalls: 0 }
    const guarded = pump(lease, request.code, request.invoke, progress).then(
      value => ({ kind: 'settled' as const, value }),
      (error: unknown) => ({ kind: 'threw' as const, error }),
    )
    const expired = new Promise<{ kind: 'expired' }>((resolve) => {
      timer = setTimeout(() => { resolve({ kind: 'expired' }) }, timeoutMs)
      timer.unref()
    })
    const settled = await Promise.race([guarded, expired])

    if (settled.kind === 'expired') {
      disposition = 'timeout'
      return {
        executionId,
        status: 'timeout',
        error: `execution exceeded its ${timeoutMs}ms budget; the worker was killed and replaced`,
        toolCalls: progress.toolCalls,
        dispatchMs: lease.dispatchMs,
        durationMs: performance.now() - started,
        wasWarm: lease.warm,
      }
    }

    if (settled.kind === 'threw') {
      disposition = 'crashed'
      const error = settled.error
      return {
        executionId,
        status: 'failed',
        error: error instanceof SandboxProtocolError ? error.message : messageOf(error),
        toolCalls: progress.toolCalls,
        dispatchMs: lease.dispatchMs,
        durationMs: performance.now() - started,
        wasWarm: lease.warm,
      }
    }

    const outcome = settled.value
    const common = {
      executionId,
      toolCalls: progress.toolCalls,
      dispatchMs: lease.dispatchMs,
      durationMs: performance.now() - started,
      wasWarm: lease.warm,
    }
    if (outcome.kind === 'completed') {
      disposition = 'completed'
      return { ...common, status: 'completed', result: outcome.result }
    }
    if (outcome.kind === 'paused') {
      disposition = 'paused'
      return { ...common, status: 'paused', pausedAt: outcome.paused }
    }
    disposition = 'failed'
    return { ...common, status: 'failed', error: outcome.error }
  } finally {
    if (timer !== undefined) clearTimeout(timer)
    await pool.release(lease, disposition)
  }
}
