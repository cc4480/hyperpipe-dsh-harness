/**
 * Shared harness for the sandbox suites: a real Cordis context with the local
 * subprocess provider, and a real `HyperPipeSandbox` over the vendored Python
 * sidecar. Nothing here stubs the worker — the protocol proof is the point.
 */
import { Context } from '@deepseek-ai/cordis'
import LocalSubprocessRuntime from '@deepseek-ai/dsh-subprocess-local'
import HyperPipeSandbox, { type Config } from '../src/index.ts'

/** Major version of the Node running the tests. */
const NODE_MAJOR = Number(process.versions.node.split('.')[0])

/**
 * This host runs Node 20, but the repository requires Node ^24. The subprocess
 * provider's Linux "managed range" runner imports `getSystemErrorMessage` from
 * `node:util` (Node >= 22.9) and dies at import, so on an older Node the provider
 * is pushed onto its own plain-spawn fallback branch. Real processes, real
 * bwrap, real NDJSON either way — only the provider's systemd-scope wrapper
 * differs, and bwrap supplies the confinement this package relies on.
 * @param ctx - context holding the local subprocess provider.
 */
function forcePlainSpawnFallback(ctx: Context): void {
  const runtime = ctx.subprocess as unknown as { internals: { platform?: NodeJS.Platform } }
  runtime.internals.platform = 'darwin'
}

/** One started sandbox plus its teardown. */
export interface SandboxHarness {
  readonly ctx: Context
  readonly sandbox: HyperPipeSandbox
  /** Dispose the plugin; the pool's effect terminates every worker. */
  stop(): Promise<void>
}

/**
 * Start a sandbox plugin over the real local subprocess provider.
 * @param config - plugin config; pool width defaults to 2.
 * @returns the context, the service, and a teardown.
 */
export async function startSandbox(config: Config = {}): Promise<SandboxHarness> {
  const ctx = new Context()
  await ctx.plugin(LocalSubprocessRuntime)
  if (NODE_MAJOR < 22) forcePlainSpawnFallback(ctx)
  await ctx.plugin(HyperPipeSandbox, config)
  return {
    ctx,
    sandbox: ctx.hyperpipeSandbox,
    stop: async () => { await ctx.fiber.dispose() },
  }
}

/** Poll a predicate until it holds or the budget runs out. */
export async function waitFor(
  predicate: () => boolean,
  label: string,
  timeoutMs = 10_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${label}`)
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}

/** Resolve when the sandbox has a full idle set again. */
export async function waitForFullPool(sandbox: HyperPipeSandbox): Promise<void> {
  await waitFor(
    () => sandbox.status().stats.idle === sandbox.status().poolSize,
    `all ${String(sandbox.status().poolSize)} workers to be warm again`,
  )
}

/** A tool dispatcher that records every call it answers. */
export interface RecordingInvoker {
  (call: { name: string; args: Record<string, unknown> }, seq: number): Promise<
    | { status: 'result'; value: unknown }
    | { status: 'paused'; arguments: Record<string, unknown> }
    | { status: 'error'; message: string }
  >
  readonly calls: Array<{ name: string; args: Record<string, unknown>; seq: number }>
}

/**
 * Build a recording dispatcher from a name -> value table.
 * @param table - values each tool name answers with.
 * @returns the invoker, with its call log attached.
 */
export function recordingInvoker(table: Record<string, unknown>): RecordingInvoker {
  const calls: Array<{ name: string; args: Record<string, unknown>; seq: number }> = []
  const invoke = (async (call: { name: string; args: Record<string, unknown> }, seq: number) => {
    calls.push({ name: call.name, args: call.args, seq })
    if (!(call.name in table)) return { status: 'error' as const, message: `unknown tool ${call.name}` }
    return { status: 'result' as const, value: table[call.name] }
  }) as RecordingInvoker
  Object.defineProperty(invoke, 'calls', { value: calls })
  return invoke
}
