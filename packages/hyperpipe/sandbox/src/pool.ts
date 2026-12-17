/**
 * Pre-warmed pool of confined sandbox workers (`WarmWorkerPool`).
 *
 * Every worker is spawned and handshaked *before* a dispatch needs it, so the
 * cost a script pays is a queue pop: the measured warm dispatch is microseconds
 * against ~25–46 ms to fork a confined interpreter. A worker is single-shot —
 * the Python program runs one code body and exits, exactly like
 * `OSSandboxedExecutor.execute_durable` — so the pool replenishes after each
 * dispatch and a worker that dies (crash, OOM, external kill, timeout kill) is
 * discarded and replaced rather than reused.
 * @module @deepseek-ai/dsh-hyperpipe-sandbox/pool
 */

import type { Readable } from 'node:stream'
import { parseWorkerFrame, SandboxProtocolError } from './protocol.ts'

/** Upper bound on retained dispatch samples. */
const MAX_DISPATCH_SAMPLES = 512

/** Default grace for a terminated worker to actually leave. */
const TERMINATE_GRACE_MS = 2_000

/** A sequential NDJSON line reader over the worker's `stdout`. */
export class LineReader {
  private buffer = ''
  private readonly queued: string[] = []
  private waiter: { resolve: (line: string) => void; reject: (error: Error) => void } | undefined
  private failure: Error | undefined

  /**
   * @param stream - the worker's raw `stdout`; must be UTF-8 NDJSON.
   */
  constructor(stream: Readable) {
    stream.setEncoding('utf8')
    stream.on('data', (chunk: string) => { this.onChunk(chunk) })
    stream.on('end', () => { this.fail(new Error('worker closed its stdout channel')) })
    stream.on('error', (error: Error) => { this.fail(error) })
  }

  /** Whether the stream has ended (cleanly or not). */
  get closed(): boolean {
    return this.failure !== undefined
  }

  /**
   * Await the next complete line.
   * @returns the line without its trailing newline.
   * @throws when the channel closed with nothing left buffered.
   */
  async next(): Promise<string> {
    const queued = this.queued.shift()
    if (queued !== undefined) return queued
    if (this.failure !== undefined) throw this.failure
    return new Promise<string>((resolve, reject) => {
      this.waiter = { resolve, reject }
    })
  }

  private onChunk(chunk: string): void {
    this.buffer += chunk
    for (;;) {
      const newline = this.buffer.indexOf('\n')
      if (newline < 0) return
      const line = this.buffer.slice(0, newline)
      this.buffer = this.buffer.slice(newline + 1)
      const waiter = this.waiter
      if (waiter === undefined) this.queued.push(line)
      else {
        this.waiter = undefined
        waiter.resolve(line)
      }
    }
  }

  private fail(error: Error): void {
    this.failure ??= error
    const waiter = this.waiter
    if (waiter !== undefined) {
      this.waiter = undefined
      waiter.reject(this.failure)
    }
  }
}

/** One live worker process, as the pool sees it. */
export interface WorkerTransport {
  /** NDJSON frames the worker wrote. */
  readonly lines: LineReader
  /** Write one already-encoded frame and await the flush. */
  write(line: string): Promise<void>
  /** Start the provider's termination procedure (idempotent). */
  terminate(): void
  /** True once the process is gone. */
  readonly exited: boolean
  /** Resolves when the process is gone. */
  readonly exit: Promise<void>
  /** Bounded stderr tail, for diagnostics on a failed handshake. */
  stderr(): string
}

/** Creates the process for one worker. The pool owns the handshake. */
export type WorkerFactory = () => Promise<WorkerTransport>

/** How a lease ended; drives pool accounting and replenishment. */
export type DispatchOutcome = 'completed' | 'paused' | 'timeout' | 'crashed' | 'failed'

/** One worker handed to a caller for exactly one execution. */
export interface WorkerLease {
  /** The channel to drive the NDJSON contract over. */
  readonly transport: WorkerTransport
  /** True when the worker was already warm (the queue pop path). */
  readonly warm: boolean
  /** Milliseconds spent in {@link WarmWorkerPool.acquire}. */
  readonly dispatchMs: number
}

/** Counters and latency evidence for the pool. */
export interface PoolStats {
  /** Dispatches served. */
  readonly dispatches: number
  /** Dispatches served from the warm queue. */
  readonly warmDispatches: number
  /** Dispatches that had to spawn (cold). */
  readonly coldDispatches: number
  /** Dispatch latency of the most recent acquire, in milliseconds. */
  readonly lastDispatchMs: number
  /** Worst warm dispatch seen, in milliseconds. */
  readonly maxWarmDispatchMs: number
  /** Up to the last 512 dispatch latencies, in acquisition order. */
  readonly dispatchSamplesMs: readonly number[]
  /** Executions that hit their deadline and killed their worker. */
  readonly timeouts: number
  /** Workers discarded because they had already died. */
  readonly restarts: number
  /** Idle workers available right now. */
  readonly idle: number
  /** Idle plus in-flight spawns. */
  readonly warm: number
}

/** Pool configuration. */
export interface WarmWorkerPoolOptions {
  /** Spawns one worker process; the pool performs the ready handshake. */
  readonly create: WorkerFactory
  /** Idle workers to keep warm, 2–4 (blueprint `WarmWorkerPool`). */
  readonly size?: number
  /** Deadline for the `{"ready": true}` handshake before the spawn is discarded. */
  readonly readyTimeoutMs?: number
  /** Receives handshake/replenishment failures that no caller is awaiting. */
  readonly onError?: ((error: unknown) => void) | undefined
}

/**
 * Measure one promise against a deadline.
 * @param promise - the work to bound; a later rejection stays handled.
 * @param ms - budget in milliseconds.
 * @param message - failure text on expiry.
 * @returns the work's value.
 * @throws Error when the deadline passes first.
 */
async function withDeadline<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined
  // Pre-attach a handler so losing the race never becomes an unhandled rejection.
  const guarded = promise.then(
    value => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  )
  const deadline = new Promise<{ ok: false; error: Error }>((resolve) => {
    timer = setTimeout(() => { resolve({ ok: false, error: new Error(message) }) }, ms)
    timer.unref()
  })
  try {
    const settled = await Promise.race([guarded, deadline])
    if (settled.ok) return settled.value
    throw settled.error
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

/** Resolve once the process is gone, never rejecting. */
async function settleExit(transport: WorkerTransport, graceMs: number): Promise<void> {
  transport.terminate()
  await withDeadline(transport.exit, graceMs, 'worker did not exit after terminate').catch(() => {})
}

/**
 * A pool of pre-warmed, OS-confined Code Mode workers.
 *
 * Dispatch is a queue pop: {@link acquire} returns a warm worker without any
 * await on the warm path, which is what keeps the measured latency in the
 * microsecond range instead of a fork's tens of milliseconds.
 */
export class WarmWorkerPool {
  private readonly create: WorkerFactory
  private readonly size: number
  private readonly readyTimeoutMs: number
  private readonly onError: (error: unknown) => void
  private readonly idle: WorkerTransport[] = []
  private readonly spawning = new Set<Promise<void>>()
  private readonly samples: number[] = []
  private closed = false

  private dispatches = 0
  private warmDispatches = 0
  private coldDispatches = 0
  private lastDispatchMs = 0
  private maxWarmDispatchMs = 0
  private timeouts = 0
  private restarts = 0

  /**
   * @param options - factory, idle width and handshake deadline.
   * @throws Error when the pool width is outside 2–4.
   */
  constructor(options: WarmWorkerPoolOptions) {
    this.create = options.create
    this.size = options.size ?? 2
    if (!Number.isInteger(this.size) || this.size < 2 || this.size > 4) {
      throw new Error(`hyperpipe-sandbox: pool size must be 2–4, got ${this.size}`)
    }
    this.readyTimeoutMs = options.readyTimeoutMs ?? 15_000
    this.onError = options.onError ?? ((error) => { void error })
  }

  /** Idle workers ready to dispatch. */
  get idleCount(): number {
    return this.idle.length
  }

  /**
   * Idle workers as live transports, for supervision (drain, health probes).
   * @returns idle workers in ready order.
   */
  idleTransports(): readonly WorkerTransport[] {
    return [...this.idle]
  }

  /**
   * Snapshot of counters and latency evidence.
   * @returns a detached snapshot of pool counters.
   */
  stats(): PoolStats {
    return {
      dispatches: this.dispatches,
      warmDispatches: this.warmDispatches,
      coldDispatches: this.coldDispatches,
      lastDispatchMs: this.lastDispatchMs,
      maxWarmDispatchMs: this.maxWarmDispatchMs,
      dispatchSamplesMs: [...this.samples],
      timeouts: this.timeouts,
      restarts: this.restarts,
      idle: this.idle.length,
      warm: this.idle.length + this.spawning.size,
    }
  }

  /**
   * Spawn and handshake workers until the pool is full.
   * @returns the number of workers that became idle.
   */
  async prewarm(): Promise<number> {
    if (this.closed) return 0
    const wanted: Promise<void>[] = []
    for (let index = this.idle.length + this.spawning.size; index < this.size; index += 1) {
      wanted.push(this.replenishOnce())
    }
    await Promise.all(wanted)
    return this.idle.length
  }

  /**
   * Take a worker for one execution.
   *
   * The warm path performs no I/O: it pops the queue (skipping any worker that
   * died while idle), records the latency, and schedules replenishment.
   * @returns a lease with its measured dispatch latency.
   */
  async acquire(): Promise<WorkerLease> {
    if (this.closed) throw new Error('hyperpipe-sandbox: pool is shut down')
    const started = performance.now()
    for (;;) {
      const candidate = this.idle.shift()
      if (candidate === undefined) break
      if (candidate.exited || candidate.lines.closed) {
        this.restarts += 1
        void this.replenishOnce()
        continue
      }
      const dispatchMs = performance.now() - started
      this.record(true, dispatchMs)
      void this.replenishOnce()
      return { transport: candidate, warm: true, dispatchMs }
    }
    const transport = await this.spawnReady()
    const dispatchMs = performance.now() - started
    this.record(false, dispatchMs)
    void this.replenishOnce()
    return { transport, warm: false, dispatchMs }
  }

  /**
   * Retire a lease. Workers are single-shot, so the process is always
   * terminated here; the pool then restores its idle width.
   * @param lease - the lease {@link acquire} returned.
   * @param outcome - how the execution ended.
   */
  async release(lease: WorkerLease, outcome: DispatchOutcome): Promise<void> {
    if (outcome === 'timeout') this.timeouts += 1
    await settleExit(lease.transport, TERMINATE_GRACE_MS)
    if (!this.closed) void this.replenishOnce()
  }

  /** Terminate every idle worker and wait for in-flight spawns. */
  async shutdown(): Promise<void> {
    this.closed = true
    const idle = this.idle.splice(0, this.idle.length)
    await Promise.all(idle.map(transport => settleExit(transport, TERMINATE_GRACE_MS)))
    await Promise.all([...this.spawning])
  }

  private record(warm: boolean, dispatchMs: number): void {
    this.dispatches += 1
    this.lastDispatchMs = dispatchMs
    if (warm) {
      this.warmDispatches += 1
      this.maxWarmDispatchMs = Math.max(this.maxWarmDispatchMs, dispatchMs)
    } else this.coldDispatches += 1
    this.samples.push(dispatchMs)
    if (this.samples.length > MAX_DISPATCH_SAMPLES) this.samples.shift()
  }

  private replenishOnce(): Promise<void> {
    if (this.closed || this.idle.length + this.spawning.size >= this.size) return Promise.resolve()
    const task = this.spawnReady()
      .then((transport) => {
        if (this.closed) return settleExit(transport, TERMINATE_GRACE_MS)
        this.idle.push(transport)
      })
      .catch((error: unknown) => {
        this.onError(error)
      })
      .finally(() => {
        this.spawning.delete(task)
      })
    this.spawning.add(task)
    return task
  }

  /** Spawn one worker and require its ready handshake. */
  private async spawnReady(): Promise<WorkerTransport> {
    const transport = await this.create()
    try {
      const frame = parseWorkerFrame(await withDeadline(
        raceLineOrExit(transport),
        this.readyTimeoutMs,
        `worker did not send {"ready": true} within ${this.readyTimeoutMs}ms`,
      ))
      if (!('ready' in frame)) {
        throw new SandboxProtocolError('expected the {"ready": true} handshake', JSON.stringify(frame))
      }
      return transport
    } catch (error) {
      await settleExit(transport, TERMINATE_GRACE_MS)
      const stderr = transport.stderr().trim()
      throw new Error(
        `hyperpipe-sandbox: worker failed its ready handshake: ${error instanceof Error ? error.message : String(error)}`
        + (stderr === '' ? '' : `\n${stderr}`),
        { cause: error },
      )
    }
  }
}

/**
 * Await the handshake line, or fail fast when the process dies first.
 * @param transport - the freshly spawned worker.
 * @returns the first line it wrote.
 */
async function raceLineOrExit(transport: WorkerTransport): Promise<string> {
  const line = transport.lines.next()
  const exited = transport.exit.then(() => {
    const stderr = transport.stderr().trim()
    throw new Error(`worker exited before the handshake${stderr === '' ? '' : `: ${stderr}`}`)
  })
  // Whichever outcome loses the race must stay handled.
  line.catch(() => {})
  exited.catch(() => {})
  return Promise.race([line, exited])
}
