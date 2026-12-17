/**
 * Host half of HyperPipe-MCP3 v0.3's OS-confined Code Mode worker
 * (`dsh-plugin-hyperpipe-sandbox`, blueprint §2 row 4).
 *
 * Registers `ctx.hyperpipeSandbox`: a pre-warmed `WarmWorkerPool` of
 * `bwrap --unshare-net` (or isolated subprocess) Python workers that speak the
 * NDJSON protocol in `protocol.ts`. Callers hand it an async Python body and a
 * tool dispatcher; it hands back a result, a pause point, or a classified
 * failure. No socket, secret, or host object ever enters the sandbox.
 *
 * The Python side is the vendored sidecar at `services/hyperpipe-mcp3`; this
 * package never re-implements it, and `workerPath` is pinned to that service.
 * @module @deepseek-ai/dsh-hyperpipe-sandbox
 */

import { Service } from '@deepseek-ai/cordis'
import type { Context } from '@deepseek-ai/cordis'
import type { SubprocessHandle } from '@deepseek-ai/dsh-subprocess'
import z from '@deepseek-ai/schemastery'
import {
  buildWorkerArgv,
  detectConfinementMode,
  resolveSidecarRoot,
  strippedWorkerEnv,
  whichBwrap,
  type ConfinementMode,
} from './confinement.ts'
import { DEFAULT_TIMEOUT_MS, runSandboxed, type ExecutionRequest, type ExecutionResult, type ToolInvoker } from './execute.ts'
import { LineReader, WarmWorkerPool, type PoolStats, type WorkerTransport } from './pool.ts'

export {
  buildWorkerArgv,
  confinementPrefix,
  detectConfinementMode,
  resolveSidecarRoot,
  strippedWorkerEnv,
  whichBwrap,
  WORKER_ENV_ALLOWLIST,
  type ConfinementHost,
  type ConfinementMode,
  type WorkerLaunch,
} from './confinement.ts'
export {
  DEFAULT_TIMEOUT_MS,
  runSandboxed,
  type ExecutionRequest,
  type ExecutionResult,
  type ExecutionStatus,
  type ToolCall,
  type ToolInvoker,
  type ToolOutcome,
} from './execute.ts'
export { LineReader, WarmWorkerPool, type DispatchOutcome, type PoolStats, type WarmWorkerPoolOptions, type WorkerFactory, type WorkerLease, type WorkerTransport } from './pool.ts'
export {
  asPausedCall,
  encodeFrame,
  PAUSED_MARKER,
  parseWorkerFrame,
  pausedFromErrorText,
  SandboxProtocolError,
  type HostReply,
  type PausedCall,
  type WorkerDoneFrame,
  type WorkerFrame,
  type WorkerReadyFrame,
  type WorkerToolFrame,
} from './protocol.ts'

declare module '@deepseek-ai/cordis' {
  interface Context {
    hyperpipeSandbox: HyperPipeSandbox
  }
}

/** Where a worker's bytes are capped: stderr is diagnostics only. */
const STDERR_TAIL_BYTES = 8 * 1024

/** Plugin configuration. */
export interface Config {
  /** Interpreter for workers (default `python3` on `PATH`). */
  pythonPath?: string
  /** Worker program (default: the vendored `services/hyperpipe-mcp3/hyperpipe_worker.py`). */
  workerPath?: string
  /** Idle workers kept warm, 2–4 (default 2). */
  poolSize?: number
  /** Default per-execution budget in milliseconds (default 60000). */
  timeoutMs?: number
  /** Worker cwd (default: the sidecar service directory). */
  cwd?: string
  /** Layer-2 rung: detect automatically, or force bwrap / plain subprocess. */
  confinement?: 'auto' | 'bwrap' | 'subprocess'
  /** Deadline for one `{"ready": true}` handshake (default 15000). */
  readyTimeoutMs?: number
}

/** Runtime configuration schema. */
export const Config: z<Config> = z.object({
  pythonPath: z.string(),
  workerPath: z.string(),
  poolSize: z.natural().min(2).max(4).default(2),
  timeoutMs: z.natural().min(1).default(DEFAULT_TIMEOUT_MS),
  cwd: z.string(),
  confinement: z.union([z.const('auto'), z.const('bwrap'), z.const('subprocess')]).default('auto'),
  readyTimeoutMs: z.natural().min(1).default(15_000),
})

/** Fully defaulted configuration, with the sidecar resolved. */
export interface ResolvedConfig {
  pythonPath: string
  workerPath: string
  sidecarRoot: string
  poolSize: number
  timeoutMs: number
  cwd: string
  mode: ConfinementMode
  bwrapPath: string | undefined
  readyTimeoutMs: number
}

/** What the sandbox reports about itself. */
export interface SandboxStatus {
  /** Layer-2 rung the workers run on. */
  mode: ConfinementMode
  /** Resolved `bwrap` path when the bwrap rung is in use. */
  bwrapPath: string | undefined
  /** Interpreter and worker program actually spawned. */
  pythonPath: string
  workerPath: string
  /** Configured idle width. */
  poolSize: number
  /** Wiring-level truth: pool counters and dispatch latencies. */
  stats: PoolStats
}

/**
 * Apply defaults, resolve the sidecar, and fail loud on a configuration this
 * plugin cannot serve.
 * @param config - raw plugin configuration.
 * @param host - platform and bwrap facts, injectable for tests.
 * @returns the resolved configuration.
 * @throws Error on an invalid pool width, timeout, or missing sidecar.
 */
export function resolveConfig(
  config: Config,
  host: { platform: NodeJS.Platform; bwrapPath?: string | undefined } = { platform: process.platform, bwrapPath: whichBwrap() },
): ResolvedConfig {
  const poolSize = config.poolSize ?? 2
  if (!Number.isInteger(poolSize) || poolSize < 2 || poolSize > 4) {
    throw new Error(`hyperpipe-sandbox: poolSize must be 2–4, got ${poolSize}`)
  }
  const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
    throw new Error(`hyperpipe-sandbox: timeoutMs must be a positive integer, got ${timeoutMs}`)
  }
  const detected = detectConfinementMode(host)
  const choice = config.confinement ?? 'auto'
  const mode: ConfinementMode = choice === 'bwrap'
    ? 'os_bwrap_unshare_net'
    : choice === 'subprocess' ? 'subprocess_isolated' : detected
  if (mode === 'os_bwrap_unshare_net' && host.bwrapPath === undefined) {
    throw new Error('hyperpipe-sandbox: confinement is "bwrap" but bwrap is not executable on PATH')
  }

  const sidecar = resolveSidecarRoot()
  const workerPath = config.workerPath ?? sidecar.workerPath
  const pythonPath = config.pythonPath ?? process.env.PYTHON ?? 'python3'
  return {
    pythonPath,
    workerPath,
    sidecarRoot: sidecar.root,
    poolSize,
    timeoutMs,
    cwd: config.cwd ?? sidecar.root,
    mode,
    bwrapPath: host.bwrapPath,
    readyTimeoutMs: config.readyTimeoutMs ?? 15_000,
  }
}

/**
 * Wrap one spawned process in the transport the pool drives.
 * @param handle - live process from the subprocess seam.
 * @returns a transport with a line reader, writes, termination and a stderr tail.
 */
export function createTransport(handle: SubprocessHandle): WorkerTransport {
  const stdout = handle.stdout
  const stdin = handle.stdin
  if (stdout === undefined || stdin === undefined) {
    throw new Error('hyperpipe-sandbox: worker spawned without piped stdin/stdout')
  }
  let exited = false
  let tail = ''
  // A worker that dies mid-write raises EPIPE on its pipes; the write callback
  // reports it as the execution failure, and these listeners keep the same
  // condition from also surfacing as an uncaught stream error.
  stdin.on('error', () => {})
  const stderr = handle.stderr
  stderr?.setEncoding('utf8')
  stderr?.on('error', () => {})
  stderr?.on('data', (chunk: string) => { tail = (tail + chunk).slice(-STDERR_TAIL_BYTES) })
  // The pool owns both outcomes of `done`; keeping a handler here means a spawn
  // failure surfaces through `exit`, never as an unhandled rejection.
  const exit = handle.done.then(
    () => { exited = true },
    () => { exited = true },
  )
  return {
    lines: new LineReader(stdout),
    async write(line: string): Promise<void> {
      if (exited) throw new Error('hyperpipe-sandbox: worker exited before the frame could be written')
      await new Promise<void>((resolve, reject) => {
        stdin.write(line, (error) => {
          if (error === null || error === undefined) resolve()
          else reject(error)
        })
      })
    },
    terminate(): void {
      handle.terminate()
    },
    get exited(): boolean {
      return exited
    },
    exit,
    stderr: () => tail,
  }
}

/**
 * Pre-warmed, OS-confined Code Mode execution for HyperPipe-MCP3.
 *
 * Prewarm once (`await ctx.hyperpipeSandbox.prewarm()`), then dispatch with
 * {@link HyperPipeSandbox.execute}. A dispatch to a warm worker costs a queue
 * pop; a cold one pays a confined fork, which the pool hides after startup.
 */
export class HyperPipeSandbox extends Service {
  static inject = ['subprocess']

  static Config = Config

  /** Resolved launch configuration. */
  readonly config: ResolvedConfig

  private readonly pool: WarmWorkerPool

  /**
   * @param ctx - host context providing `ctx.subprocess`.
   * @param config - interpreter, worker program, pool width and deadline.
   */
  constructor(ctx: Context, config: Config) {
    super(ctx, 'hyperpipeSandbox')
    this.config = resolveConfig(config)
    this.pool = new WarmWorkerPool({
      size: this.config.poolSize,
      readyTimeoutMs: this.config.readyTimeoutMs,
      create: () => this.spawnWorker(),
      onError: (error) => { ctx.logger.warn(`hyperpipe-sandbox: ${String(error)}`) },
    })
    // The pool owns live processes: unloading the plugin must leave none behind.
    ctx.effect(() => () => this.pool.shutdown(), 'hyperpipeSandbox.pool')
  }

  /** The pool this service owns, for supervision and stats. */
  get workerPool(): WarmWorkerPool {
    return this.pool
  }

  /** Layer-2 confinement rung these workers run on. */
  get mode(): ConfinementMode {
    return this.config.mode
  }

  /** Complete argv every worker is spawned with. */
  get argv(): readonly string[] {
    return buildWorkerArgv({
      pythonPath: this.config.pythonPath,
      workerPath: this.config.workerPath,
      mode: this.config.mode,
      bwrapPath: this.config.bwrapPath,
    })
  }

  /**
   * Fill the idle set. Optional: the first dispatch fills it on demand.
   * @returns how many workers are idle afterwards.
   */
  async prewarm(): Promise<number> {
    return this.pool.prewarm()
  }

  /**
   * Execute one async Python body.
   * @param request - code, tool dispatcher, deadline and execution id.
   * @returns the classified execution result.
   */
  async execute(request: ExecutionRequest): Promise<ExecutionResult> {
    await this.pool.prewarm()
    return runSandboxed(this.pool, { timeoutMs: this.config.timeoutMs, ...request })
  }

  /**
   * Convenience dispatch that services tool calls from one callback.
   * @param code - async Python body.
   * @param invoke - tool dispatcher.
   * @param options - optional deadline and execution id.
   * @returns the classified execution result.
   */
  async run(code: string, invoke: ToolInvoker, options: { timeoutMs?: number; executionId?: string } = {}): Promise<ExecutionResult> {
    return this.execute({ code, invoke, ...options })
  }

  /**
   * Confinement facts plus pool counters and dispatch latencies.
   * @returns the current sandbox status and pool statistics.
   */
  status(): SandboxStatus {
    return {
      mode: this.config.mode,
      bwrapPath: this.config.bwrapPath,
      pythonPath: this.config.pythonPath,
      workerPath: this.config.workerPath,
      poolSize: this.config.poolSize,
      stats: this.pool.stats(),
    }
  }

  /** Terminate every idle worker and wait for in-flight spawns. */
  async shutdown(): Promise<void> {
    await this.pool.shutdown()
  }

  private async spawnWorker(): Promise<WorkerTransport> {
    const handle = this.ctx.subprocess.spawn({
      argv: [...this.argv],
      cwd: this.config.cwd,
      stdio: { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' },
      env: strippedWorkerEnv(),
      graceMs: 500,
    })
    return createTransport(handle)
  }
}

export default HyperPipeSandbox
