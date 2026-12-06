/**
 * `WarmWorkerPool` mechanics against fake transports: width, warm dispatch,
 * dead-worker replacement, single-shot retirement, handshake failures and
 * shutdown. The real-worker proof lives in `sandbox.spec.ts`.
 */
import { PassThrough } from 'node:stream'
import { describe, expect, it } from 'vitest'
import { LineReader, WarmWorkerPool, type PoolStats, type WorkerFactory, type WorkerTransport } from '../src/index.ts'

/** Sentinel: a worker that never writes anything (no handshake at all). */
const SILENT = Symbol('silent')

/** A worker process whose stdin/stdout are in-memory pipes. */
class FakeWorker implements WorkerTransport {
  readonly lines: LineReader
  readonly writes: string[] = []
  readonly exit: Promise<void>
  private readonly out = new PassThrough()
  private notify!: () => void
  private gone = false
  private diagnostics = ''

  /**
   * @param first - the frame the worker writes on startup (defaults to the handshake).
   */
  constructor(private readonly first: unknown = { ready: true }) {
    this.lines = new LineReader(this.out)
    this.exit = new Promise<void>((resolve) => { this.notify = resolve })
    // The pool reads the handshake after the factory returns, so queue it.
    if (this.first !== SILENT) queueMicrotask(() => { this.push(this.first) })
  }

  get exited(): boolean {
    return this.gone
  }

  /** Write one frame as the worker would. */
  push(frame: unknown): void {
    if (this.gone) return
    this.out.write(JSON.stringify(frame) + '\n')
  }

  /** Simulate the process leaving. */
  die(stderr = ''): void {
    if (this.gone) return
    this.diagnostics = stderr
    this.gone = true
    this.notify()
    this.out.end()
  }

  async write(line: string): Promise<void> {
    this.writes.push(line)
  }

  terminate(): void {
    this.die()
  }

  stderr(): string {
    return this.diagnostics
  }
}

/** Factory that records every worker it created. */
function fakeFactory(first?: unknown): WorkerFactory & { readonly made: FakeWorker[] } {
  const made: FakeWorker[] = []
  const factory = (async () => {
    const worker = new FakeWorker(first)
    made.push(worker)
    return worker
  }) as unknown as WorkerFactory & { made: FakeWorker[] }
  Object.defineProperty(factory, 'made', { value: made })
  return factory
}

/** Every pool must be shut down or its workers linger in the test process. */
async function withPool(
  factory: WorkerFactory,
  body: (pool: WarmWorkerPool) => Promise<void>,
  options: { size?: number; readyTimeoutMs?: number; onError?: (error: unknown) => void } = {},
): Promise<void> {
  const pool = new WarmWorkerPool({
    create: factory,
    size: options.size ?? 2,
    readyTimeoutMs: options.readyTimeoutMs ?? 1_000,
    onError: options.onError,
  })
  try {
    await body(pool)
  } finally {
    await pool.shutdown()
  }
}

describe('WarmWorkerPool', () => {
  it('refuses a width outside the blueprint range', () => {
    const factory = fakeFactory()
    expect(() => new WarmWorkerPool({ create: factory, size: 1 })).toThrow(/2–4/)
    expect(() => new WarmWorkerPool({ create: factory, size: 5 })).toThrow(/2–4/)
    expect(() => new WarmWorkerPool({ create: factory, size: 2.5 })).toThrow(/2–4/)
    expect(() => new WarmWorkerPool({ create: factory, size: 4 })).not.toThrow()
  })

  it('prewarms exactly its width and is idempotent', async () => {
    const factory = fakeFactory()
    await withPool(factory, async (pool) => {
      expect(await pool.prewarm()).toBe(2)
      expect(await pool.prewarm()).toBe(2)
      expect(factory.made).toHaveLength(2)
      expect(pool.stats().idle).toBe(2)
      expect(pool.stats().warm).toBe(2)
    })
  })

  it('dispatches warm workers without spawning and records the latency', async () => {
    const factory = fakeFactory()
    await withPool(factory, async (pool) => {
      await pool.prewarm()
      const lease = await pool.acquire()
      expect(lease.warm).toBe(true)
      expect(lease.dispatchMs).toBeLessThan(2)
      // The lease is one of the two prewarmed workers, not a fresh spawn.
      expect(factory.made.indexOf(lease.transport as FakeWorker)).toBeLessThan(2)
      const stats: PoolStats = pool.stats()
      expect(stats.warmDispatches).toBe(1)
      expect(stats.coldDispatches).toBe(0)
      expect(stats.dispatchSamplesMs).toHaveLength(1)
      expect(stats.maxWarmDispatchMs).toBeLessThan(2)
      await pool.release(lease, 'completed')
    })
  })

  it('retires a leased worker (single-shot) and restores the idle width', async () => {
    const factory = fakeFactory()
    await withPool(factory, async (pool) => {
      await pool.prewarm()
      const lease = await pool.acquire()
      const retired = lease.transport as FakeWorker
      await pool.release(lease, 'completed')
      expect(retired.exited).toBe(true)
      // Replenishment is asynchronous; the slot comes back without another acquire.
      await new Promise(resolve => setTimeout(resolve, 20))
      expect(pool.stats().idle).toBe(2)
      expect(factory.made).toHaveLength(3)
    })
  })

  it('discards a worker that died while idle and replaces it', async () => {
    const factory = fakeFactory()
    await withPool(factory, async (pool) => {
      await pool.prewarm()
      const [doomed] = pool.idleTransports()
      doomed?.terminate()
      const lease = await pool.acquire()
      // The corpse was skipped (restarts) and the surviving worker dispatched.
      expect(pool.stats().restarts).toBe(1)
      expect(lease.warm).toBe(true)
      expect(lease.transport).toBe(factory.made[1])
      // Two replacements: one for the corpse, one for the worker just leased.
      expect(factory.made).toHaveLength(4)
      await pool.release(lease, 'completed')
    })
  })

  it('counts timeouts separately from ordinary completions', async () => {
    const factory = fakeFactory()
    await withPool(factory, async (pool) => {
      await pool.prewarm()
      const lease = await pool.acquire()
      await pool.release(lease, 'timeout')
      expect(pool.stats().timeouts).toBe(1)
    })
  })

  it('surfaces handshake failures to onError without stalling prewarm', async () => {
    const errors: unknown[] = []
    await withPool(() => {
      const worker = new FakeWorker(SILENT)
      queueMicrotask(() => { worker.die('boom') })
      return Promise.resolve(worker)
    }, async (pool) => {
      expect(await pool.prewarm()).toBe(0)
      // Both idle slots were attempted and both reported their failure.
      expect(errors).toHaveLength(2)
      expect(errors.every(error => /ready handshake/.test(String(error)))).toBe(true)
      expect(String(errors[0])).toContain('boom')
      // The same failure is what a caller's dispatch sees, with stderr attached.
      await expect(pool.acquire()).rejects.toThrow(/boom/)
    }, { onError: error => errors.push(error) })
  })

  it('rejects a first frame that is not the handshake', async () => {
    await withPool(fakeFactory({ done: true, result: 1 }), async (pool) => {
      await expect(pool.prewarm()).resolves.toBe(0)
      await expect(pool.acquire()).rejects.toThrow(/ready handshake/)
    })
  })

  it('times out a worker that never handshakes', async () => {
    await withPool(() => Promise.resolve(new FakeWorker(SILENT)), async (pool) => {
      await expect(pool.acquire()).rejects.toThrow(/within 50ms/)
    }, { readyTimeoutMs: 50 })
  })

  it('shuts down every idle worker and refuses later dispatches', async () => {
    const factory = fakeFactory()
    const pool = new WarmWorkerPool({ create: factory, size: 2 })
    await pool.prewarm()
    const idle = pool.idleTransports() as FakeWorker[]
    await pool.shutdown()
    expect(idle.every(worker => worker.exited)).toBe(true)
    expect(pool.stats().idle).toBe(0)
    await expect(pool.acquire()).rejects.toThrow(/shut down/)
    await expect(pool.prewarm()).resolves.toBe(0)
  })

  it('keeps dispensers disjoint when several dispatches race', async () => {
    const factory = fakeFactory()
    await withPool(factory, async (pool) => {
      await pool.prewarm()
      const leases = await Promise.all([pool.acquire(), pool.acquire()])
      expect(new Set(leases.map(lease => lease.transport)).size).toBe(2)
      expect(leases.every(lease => lease.warm)).toBe(true)
      await Promise.all(leases.map(lease => pool.release(lease, 'completed')))
    })
  })
})
