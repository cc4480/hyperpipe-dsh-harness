/**
 * End-to-end proof against the real, OS-confined Python worker
 * (`services/hyperpipe-mcp3/hyperpipe_worker.py`, vendored from the sidecar).
 *
 * Every case here spawns actual `bwrap --unshare-net` (or plain subprocess)
 * workers: the ready handshake, an inner tool call round-trip, a paused
 * approval reply, a 60s-class timeout that kills and replaces a worker, and the
 * warm dispatch latency the blueprint's `WarmWorkerPool` exists for.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  confinementPrefix,
  detectConfinementMode,
  resolveConfig,
  whichBwrap,
  HyperPipeSandbox,
  type ExecutionResult,
} from '../src/index.ts'
import { recordingInvoker, startSandbox, waitForFullPool, type SandboxHarness } from './support.ts'

const MODE = detectConfinementMode()

/** Start a sandbox, run the body, always dispose (the pool owns processes). */
async function withSandbox(
  body: (harness: SandboxHarness) => Promise<void>,
  config: Parameters<typeof startSandbox>[0] = {},
): Promise<void> {
  const harness = await startSandbox(config)
  try {
    await body(harness)
  } finally {
    await harness.stop()
  }
}

describe('resolveConfig', () => {
  const host = { platform: 'linux' as const, bwrapPath: '/usr/bin/bwrap' }

  it('defaults to two warm workers and a 60s deadline', () => {
    const resolved = resolveConfig({}, host)
    expect(resolved.poolSize).toBe(2)
    expect(resolved.timeoutMs).toBe(60_000)
    expect(resolved.mode).toBe('os_bwrap_unshare_net')
    expect(resolved.workerPath.endsWith('hyperpipe_worker.py')).toBe(true)
    expect(resolved.sidecarRoot.endsWith('services/hyperpipe-mcp3')).toBe(true)
  })

  it('rejects a width or deadline the pool cannot honour', () => {
    expect(() => resolveConfig({ poolSize: 1 }, host)).toThrow(/poolSize must be 2–4/)
    expect(() => resolveConfig({ poolSize: 5 }, host)).toThrow(/poolSize must be 2–4/)
    expect(() => resolveConfig({ timeoutMs: 0 }, host)).toThrow(/timeoutMs/)
    expect(() => resolveConfig({ timeoutMs: 1.5 }, host)).toThrow(/timeoutMs/)
  })

  it('honours an explicit confinement choice and refuses an impossible one', () => {
    expect(resolveConfig({ confinement: 'subprocess' }, host).mode).toBe('subprocess_isolated')
    expect(resolveConfig({ confinement: 'bwrap' }, host).mode).toBe('os_bwrap_unshare_net')
    expect(() => resolveConfig({ confinement: 'bwrap' }, { platform: 'linux', bwrapPath: undefined }))
      .toThrow(/bwrap is not executable/)
  })

  it('detects the mode the Python sidecar detects', () => {
    expect(resolveConfig({}, { platform: process.platform, bwrapPath: undefined }).mode).toBe('subprocess_isolated')
    expect(resolveConfig({}, { platform: process.platform, bwrapPath: whichBwrap() }).mode).toBe(MODE)
  })
})

describe('sandbox service', () => {
  it('prewarms a confined pool that reports its mode and argv', async () => {
    await withSandbox(async ({ sandbox }) => {
      expect(await sandbox.prewarm()).toBe(2)
      const status = sandbox.status()
      expect(status.mode).toBe(MODE)
      expect(status.poolSize).toBe(2)
      expect(status.stats.idle).toBe(2)
      expect(sandbox.argv.slice(-4)).toEqual([sandbox.config.pythonPath, '-I', '-u', sandbox.config.workerPath])
      if (MODE === 'os_bwrap_unshare_net') {
        expect(sandbox.argv[0]).toMatch(/bwrap$/)
        expect(sandbox.argv[1]).toBe('--unshare-net')
      }
    })
  })

  it('keeps 2–4 workers warm across sequential dispatches', async () => {
    await withSandbox(async ({ sandbox }) => {
      await sandbox.prewarm()
      const invoker = recordingInvoker({ ping: 'pong' })
      for (let round = 0; round < 3; round += 1) {
        await waitForFullPool(sandbox)
        const result = await sandbox.execute({ code: 'return await tools.ping()\n', invoke: invoker })
        expect(result.status).toBe('completed')
        expect(result.result).toBe('pong')
      }
      expect(sandbox.status().stats.warmDispatches).toBe(3)
      expect(sandbox.status().stats.coldDispatches).toBe(0)
    })
  })

  it('round-trips several inner tool calls with their arguments and sequence', async () => {
    await withSandbox(async ({ sandbox }) => {
      const invoker = recordingInvoker({
        read: { text: 'hello world' },
        numbers: { values: [1, 2, 3] },
        echo: 'hi',
      })
      const result = await sandbox.execute({
        code: [
          'first = await tools.echo(text="hi")',
          'payload = await tools.read(path="a.txt")',
          'chunk = await tools.numbers(n=3)',
          'return {"upper": first.upper(), "words": payload["text"].split(" "), "total": sum(chunk["values"])}',
          '',
        ].join('\n'),
        invoke: invoker,
      })
      expect(result.error).toBeUndefined()
      expect(result.status).toBe('completed')
      expect(result.result).toEqual({ upper: 'HI', words: ['hello', 'world'], total: 6 })
      expect(result.toolCalls).toBe(3)
      expect(invoker.calls.map(call => call.name)).toEqual(['echo', 'read', 'numbers'])
      expect(invoker.calls.map(call => call.seq)).toEqual([0, 1, 2])
      expect(invoker.calls[1]?.args).toEqual({ path: 'a.txt' })
    })
  })

  it('reports a pause carved out of the worker done.error', async () => {
    await withSandbox(async ({ sandbox }) => {
      const invoker = recordingInvoker({})
      const result = await sandbox.execute({
        code: 'return await tools.edit(path="a.txt", text="x")\n',
        invoke: async (call, seq) => {
          expect(call.name).toBe('edit')
          return { status: 'paused', arguments: { path: 'a.txt', text: 'x', seq } }
        },
      })
      expect(result.status).toBe('paused')
      expect(result.pausedAt).toEqual({ seq: 0, tool: 'edit', arguments: { path: 'a.txt', text: 'x', seq: 0 } })
      expect(result.error).toBeUndefined()
      expect(invoker.calls).toHaveLength(0)
    })
  })

  it('turns a host-side tool error into the script exception', async () => {
    await withSandbox(async ({ sandbox }) => {
      const result = await sandbox.execute({
        code: 'return await tools.explode()\n',
        invoke: async () => ({ status: 'error', message: 'MCP gate refused tools.explode' }),
      })
      expect(result.status).toBe('failed')
      expect(result.error).toContain('MCP gate refused tools.explode')
    })
  })

  it('kills a runaway script, replaces its worker, and keeps serving', async () => {
    await withSandbox(async ({ sandbox }) => {
      await sandbox.prewarm()
      const started = Date.now()
      const timedOut: ExecutionResult = await sandbox.execute({
        code: 'await asyncio.sleep(30)\nreturn "never"\n',
        invoke: async () => ({ status: 'error', message: 'unused' }),
        timeoutMs: 400,
      })
      const elapsed = Date.now() - started
      expect(timedOut.status).toBe('timeout')
      expect(timedOut.error).toMatch(/400ms budget/)
      expect(elapsed).toBeLessThan(5_000)
      expect(sandbox.status().stats.timeouts).toBe(1)

      // The killed worker is replaced: the pool refills and the next dispatch is warm.
      await waitForFullPool(sandbox)
      expect(sandbox.status().stats.idle).toBe(2)
      const next = await sandbox.execute({ code: 'return 7\n', invoke: recordingInvoker({}) })
      expect(next.status).toBe('completed')
      expect(next.result).toBe(7)
      expect(next.wasWarm).toBe(true)
    })
  })

  it('discards an idle worker that died and dispatches on a fresh one', async () => {
    await withSandbox(async ({ sandbox }) => {
      await sandbox.prewarm()
      const victim = sandbox.workerPool.idleTransports()[0]
      expect(victim).toBeDefined()
      victim?.terminate()
      // Wait for the process to truly leave, so the pool's next acquire sees a
      // corpse rather than racing a live-looking socket.
      await victim?.exit
      const result = await sandbox.execute({ code: 'return "alive"\n', invoke: recordingInvoker({}) })
      expect(result.status).toBe('completed')
      expect(result.result).toBe('alive')
      expect(sandbox.status().stats.restarts).toBeGreaterThanOrEqual(1)
    })
  })

  it('dispatches to a warm worker in under 2 ms', async () => {
    await withSandbox(async ({ sandbox }) => {
      await sandbox.prewarm()
      const samples: number[] = []
      for (let round = 0; round < 6; round += 1) {
        await waitForFullPool(sandbox)
        const result = await sandbox.execute({ code: 'return 1\n', invoke: recordingInvoker({}) })
        expect(result.status).toBe('completed')
        expect(result.wasWarm).toBe(true)
        samples.push(result.dispatchMs)
      }
      const sorted = [...samples].sort((a, b) => a - b)
      const median = sorted[Math.floor(sorted.length / 2)] ?? Number.NaN
      const worst = Math.max(...samples)
      // The blueprint target is < 2.0 ms for a warm dispatch.
      expect(worst).toBeLessThan(2)
      expect(sandbox.status().stats.maxWarmDispatchMs).toBeLessThan(2)
      expect(sandbox.status().stats.warmDispatches).toBe(samples.length)
      // Kept for the report printed by the suite.
      console.info(`[hyperpipe-sandbox] warm dispatch median=${median.toFixed(3)}ms worst=${worst.toFixed(3)}ms over ${samples.length} dispatches`)
    })
  })

  it('reports the worker program the service is pinned to', async () => {
    await withSandbox(async ({ sandbox }) => {
      const source = readFileSync(sandbox.config.workerPath, 'utf8')
      // The SQL-injection-ish probe string is only data; the worker must not import anything.
      expect(source.startsWith('import ast, asyncio, json, sys')).toBe(true)
      expect(source).toContain('"ready": true')
      expect(source).toContain('__paused__')
    })
  })
})

describe('confinement', () => {
  it.skipIf(MODE !== 'os_bwrap_unshare_net')('runs the worker inside --unshare-net', () => {
    const probe = [
      'import sys',
      "text = open('/proc/net/dev').read()",
      "ifaces = [ln.split(':')[0].strip() for ln in text.splitlines()[2:] if ':' in ln]",
      "sys.stdout.write(','.join(sorted(ifaces)))",
    ].join('\n')
    const argv = [...confinementPrefix('os_bwrap_unshare_net'), 'python3', '-I', '-u', '-c', probe]
    const out = spawnSync(argv[0] ?? 'bwrap', argv.slice(1), {
      encoding: 'utf8',
      env: { PATH: process.env.PATH ?? '/usr/bin' },
    })
    expect(out.status).toBe(0)
    expect(out.stdout.trim()).toBe('lo')
  })

  it('refuses imports and dunder escapes inside the script body', async () => {
    await withSandbox(async ({ sandbox }) => {
      const result = await sandbox.execute({ code: 'import os\nreturn os.getcwd()\n', invoke: recordingInvoker({}) })
      expect(result.status).toBe('failed')
      expect(result.error).toContain('imports forbidden')
      const dunder = await sandbox.execute({ code: 'return (1).__class__\n', invoke: recordingInvoker({}) })
      expect(dunder.status).toBe('failed')
      expect(dunder.error).toContain('dunder')
    })
  })

  it('keeps the sandbox surface to the documented plugin and service', () => {
    expect(typeof HyperPipeSandbox).toBe('function')
    expect(HyperPipeSandbox.inject).toEqual(['subprocess'])
    expect(HyperPipeSandbox.Config).toBeDefined()
  })
})
