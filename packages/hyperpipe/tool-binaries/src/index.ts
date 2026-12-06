/**
 * Native tools for a curated manifest of local binaries. Each manifest entry
 * becomes one model-facing tool, `bin_<name>`, that spawns the binary with an
 * argument array through `ctx.subprocess` (never a shell). Under the PTC root
 * registry every one is a method of the `run_code` SDK, so the binaries are
 * code-mode callable with no MCP server between the model and the process.
 * @module @deepseek-ai/dsh-tool-binaries
 */

import { existsSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { ToolArgsError, defineTool } from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-subprocess'
import type {} from '@deepseek-ai/dsh-working-directory'
import { deniedTargets } from './scope.ts'

export { deniedTargets, hostAllowed, isLocalHost, targetsOf } from './scope.ts'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'tool-binaries'

/** Services the binary tools require. */
export const inject = ['tools', 'subprocess', 'workingDirectory']

/** One curated binary. */
export interface BinaryEntry {
  /** Tool suffix and display name, e.g. `jq` → `bin_jq`. */
  name: string
  /** Absolute path of the executable. */
  path: string
  /** One line telling the model what the binary does. */
  description: string
  /** When true, every host the argv names must pass the target scope gate. */
  network?: boolean
}

/** Plugin configuration. */
export interface Config {
  /** The binaries to expose, one tool each. */
  binaries: BinaryEntry[]
  /** Hosts besides this machine that network binaries may target; `.example.com` covers subdomains. */
  allowedTargets?: string[]
  /** Default run budget in ms (default 120000). */
  defaultTimeoutMs?: number
  /** Upper bound a call may request in ms (default 600000). */
  maxTimeoutMs?: number
  /** Bytes of stdout kept per run (default 65536); stderr keeps a quarter of this. */
  maxOutputBytes?: number
}

/** Runtime configuration schema. */
export const Config: z<Config> = z.object({
  binaries: z.array(z.object({
    name: z.string().required(),
    path: z.string().required(),
    description: z.string().required(),
    network: z.boolean().default(false),
  })).required(),
  allowedTargets: z.array(z.string()).default([]),
  defaultTimeoutMs: z.natural().min(1).default(120_000),
  maxTimeoutMs: z.natural().min(1).default(600_000),
  maxOutputBytes: z.natural().min(1024).default(65_536),
})

/** Fully defaulted configuration. */
export interface ResolvedConfig {
  binaries: Required<BinaryEntry>[]
  allowedTargets: string[]
  defaultTimeoutMs: number
  maxTimeoutMs: number
  maxOutputBytes: number
}

/** Result of one binary run. */
export interface RunResult {
  binary: string
  /** Exit code; -1 when the process ended by a signal (timeout or cancel). */
  exitCode: number
  stdout: string
  stderr: string
  timedOut: boolean
}

/**
 * The tool name for a binary: `bin_` plus the name with non-identifier characters as `_`.
 * @param binary - the manifest name.
 * @returns the model-facing tool name.
 */
export function toolNameFor(binary: string): string {
  return 'bin_' + binary.replace(/[^A-Za-z0-9_]/g, '_')
}

/**
 * Apply defaults and fail loud on a manifest the plugin cannot serve.
 * @param config - the raw configuration.
 * @param exists - executable check, injectable for tests.
 * @returns the resolved configuration.
 * @throws Error on a duplicate tool name, a relative path, or a missing executable.
 */
export function resolveConfig(config: Config, exists: (path: string) => boolean = existsSync): ResolvedConfig {
  const seen = new Set<string>()
  const binaries = config.binaries.map((entry) => {
    const tool = toolNameFor(entry.name)
    if (seen.has(tool)) throw new Error(`tool-binaries: two binaries map to the tool name ${tool}`)
    seen.add(tool)
    if (!isAbsolute(entry.path)) throw new Error(`tool-binaries: ${entry.name} path must be absolute, got ${entry.path}`)
    if (!exists(entry.path)) throw new Error(`tool-binaries: ${entry.name} not found at ${entry.path}`)
    return { name: entry.name, path: entry.path, description: entry.description, network: entry.network ?? false }
  })
  const resolved: ResolvedConfig = {
    binaries,
    allowedTargets: config.allowedTargets ?? [],
    defaultTimeoutMs: config.defaultTimeoutMs ?? 120_000,
    maxTimeoutMs: config.maxTimeoutMs ?? 600_000,
    maxOutputBytes: config.maxOutputBytes ?? 65_536,
  }
  if (resolved.defaultTimeoutMs > resolved.maxTimeoutMs) {
    throw new Error('tool-binaries: defaultTimeoutMs must not exceed maxTimeoutMs')
  }
  return resolved
}

function renderRun(value: RunResult): string {
  const head = `${value.binary} exit=${value.exitCode}${value.timedOut ? ' (timed out)' : ''}`
  const parts = [head]
  if (value.stdout.length > 0) parts.push(value.stdout)
  if (value.stderr.length > 0) parts.push(`[stderr]\n${value.stderr}`)
  return parts.join('\n')
}

function registerBinaryTool(ctx: Context, entry: Required<BinaryEntry>, config: ResolvedConfig): void {
  const gate = entry.network ? ' Network tool: hosts other than this machine must be configured allowed targets.' : ''
  ctx.tools.register(defineTool({
    name: toolNameFor(entry.name),
    description: `Run ${entry.name}: ${entry.description} Pass arguments as an array; no shell, pipes or globs.${gate}`,
    parameters: {
      args: { type: 'array', items: { type: 'string' }, description: 'Argument array, e.g. ["--version"].' },
      timeoutMs: { type: 'integer', description: `Run budget in ms (default ${config.defaultTimeoutMs}, max ${config.maxTimeoutMs}).` },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          binary: { type: 'string', required: true },
          exitCode: { type: 'integer', required: true },
          stdout: { type: 'string', required: true },
          stderr: { type: 'string', required: true },
          timedOut: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderRun(value) }],
    },
    async execute(args, exec) {
      const argv = args.args ?? []
      const timeoutMs = args.timeoutMs ?? config.defaultTimeoutMs
      if (timeoutMs < 1 || timeoutMs > config.maxTimeoutMs) {
        throw new ToolArgsError([`timeoutMs must be from 1 to ${config.maxTimeoutMs}, got ${timeoutMs}`])
      }
      if (entry.network) {
        const denied = deniedTargets(argv, config.allowedTargets)
        if (denied.length > 0) {
          throw new ToolArgsError([`SCOPE DENIED: ${denied.join(', ')} is not this machine or an allowed target`])
        }
      }
      const cwd = exec.agent === undefined ? process.cwd() : await ctx.workingDirectory.ensure(exec.agent, exec.signal)
      const deadline = AbortSignal.timeout(timeoutMs)
      const signal = AbortSignal.any([exec.signal, deadline])
      const handle = ctx.subprocess.spawn({
        argv: [entry.path, ...argv],
        cwd,
        stdio: {
          stdin: 'ignore',
          stdout: { maxBytes: config.maxOutputBytes },
          stderr: { maxBytes: Math.max(1024, Math.floor(config.maxOutputBytes / 4)) },
        },
        graceMs: 500,
        signal,
      })
      const outcome = await handle.done
      return {
        binary: entry.name,
        exitCode: outcome.exitCode ?? -1,
        stdout: handle.collected.stdout?.readFrom(0).text ?? '',
        stderr: handle.collected.stderr?.readFrom(0).text ?? '',
        timedOut: deadline.aborted && !exec.signal.aborted,
      }
    },
  }))
}

/**
 * Register one `bin_<name>` tool per manifest entry.
 * @param ctx - the plugin context.
 * @param config - the plugin configuration.
 */
export function apply(ctx: Context, config: Config): void {
  const resolved = resolveConfig(config)
  for (const entry of resolved.binaries) registerBinaryTool(ctx, entry, resolved)
}
