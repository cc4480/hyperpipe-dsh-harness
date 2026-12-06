/**
 * HyperPipe code-mode plugin: the model-facing surface stays at two tools
 * (`mcp_search` and `mcp_execute`) while the bridge speaks MCP `2026-07-28` to
 * a `mcpn-proxy` endpoint — SEP-2243 headers, SEP-2549 fail-closed catalog
 * sync, SEP-2322 pauses, the 40,000-character return cap with `hdl_` handles,
 * the `tools/list` injection sanitizer, and the 3-tier router.
 * @module @deepseek-ai/dsh-hyperpipe-codemode
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { ToolArgsError, defineTool } from '@deepseek-ai/dsh-tools'
import type { ToolDefinition } from '@deepseek-ai/dsh-tools'
import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import { MCP2026BridgeGate } from './gate.ts'
import { RETURN_CAP } from './handles.ts'
import { createFetchTransport } from './http.ts'
import { route } from './router.ts'
import type { RoutingCall } from './router.ts'
import type { McpTransport } from './types.ts'

export * from './catalog.ts'
export * from './gate.ts'
export * from './handles.ts'
export * from './http.ts'
export * from './mrtr.ts'
export * from './protocol.ts'
export * from './router.ts'
export * from './sanitize.ts'
export type * from './types.ts'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'hyperpipe-codemode'

/** Services the code-mode surface requires. */
export const inject = ['tools']

/** Name of the catalog/search tool the model sees. */
export const SEARCH_TOOL_NAME = 'mcp_search'

/** Name of the execute/resolve tool the model sees. */
export const EXECUTE_TOOL_NAME = 'mcp_execute'

/** Default trust lifetime when the server declares none. */
export const DEFAULT_TTL_MS = 60_000

/** Default per-request timeout. */
export const DEFAULT_REQUEST_TIMEOUT_MS = 30_000

/** Default bound on `tools/list` pages per catalog. */
export const DEFAULT_MAX_PAGES = 20

/** Plugin configuration. */
export interface Config {
  /** MCP Streamable HTTP endpoint, e.g. `http://127.0.0.1:8790/mcp`. */
  endpoint: string
  /** Scope key for private catalogs, e.g. the session id. */
  scope?: string
  /** Trust lifetime granted when the server omits `ttlMs`. */
  ttlMs?: number
  /** Emitted-character budget; never above {@link RETURN_CAP}. */
  returnCap?: number
  /** Extra headers merged into every request. */
  headers?: Record<string, string>
  /** Per-request timeout in ms. */
  requestTimeoutMs?: number
  /** Bound on `tools/list` pages per catalog. */
  maxPages?: number
}

/** Runtime configuration schema. */
export const Config: z<Config> = z.object({
  endpoint: z.string().required(),
  scope: z.string().default('default'),
  ttlMs: z.natural().default(DEFAULT_TTL_MS),
  returnCap: z.natural().min(1).max(RETURN_CAP).default(RETURN_CAP),
  headers: z.dict(z.string()).default({}),
  requestTimeoutMs: z.natural().min(1).default(DEFAULT_REQUEST_TIMEOUT_MS),
  maxPages: z.natural().min(1).default(DEFAULT_MAX_PAGES),
})

/** Fully defaulted configuration. */
export interface ResolvedConfig {
  endpoint: string
  scope: string
  ttlMs: number
  returnCap: number
  headers: Record<string, string>
  requestTimeoutMs: number
  maxPages: number
}

/** The slice of the tool registry the plugin needs. */
export interface CodemodeRegistry {
  readonly tools: { register(definition: ToolDefinition): unknown }
}

/** Fails the build when a Cordis `Context` stops satisfying {@link CodemodeRegistry}. */
type Witness<T extends true> = T

/**
 * Compile-time witness that a real Cordis `Context` registers tools through the
 * structural surface {@link CodemodeRegistry} describes, so `apply` accepts a
 * genuine plugin context and a test stub alike.
 */
export type CordisContextIsRegistry = Witness<Context extends CodemodeRegistry ? true : false>

/**
 * Apply defaults and reject a configuration the bridge cannot honor.
 * @param config - the raw configuration.
 * @returns the resolved configuration.
 * @throws Error on a non-http endpoint, an empty scope, or a cap above {@link RETURN_CAP}.
 */
export function resolveConfig(config: Config): ResolvedConfig {
  let url: URL
  try {
    url = new URL(config.endpoint)
  } catch {
    throw new Error(`hyperpipe-codemode: endpoint must be an absolute URL, got ${JSON.stringify(config.endpoint)}`)
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`hyperpipe-codemode: endpoint must be http or https, got ${url.protocol}`)
  }
  const scope = config.scope ?? 'default'
  if (scope.trim().length === 0) throw new Error('hyperpipe-codemode: scope must not be empty')
  const returnCap = config.returnCap ?? RETURN_CAP
  if (!Number.isInteger(returnCap) || returnCap < 1 || returnCap > RETURN_CAP) {
    throw new Error(`hyperpipe-codemode: returnCap must be an integer from 1 to ${RETURN_CAP}, got ${String(returnCap)}`)
  }
  const ttlMs = config.ttlMs ?? DEFAULT_TTL_MS
  if (!Number.isInteger(ttlMs) || ttlMs < 0) throw new Error(`hyperpipe-codemode: ttlMs must be a non-negative integer, got ${String(ttlMs)}`)
  const requestTimeoutMs = config.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS
  if (!Number.isInteger(requestTimeoutMs) || requestTimeoutMs < 1) {
    throw new Error(`hyperpipe-codemode: requestTimeoutMs must be a positive integer, got ${String(requestTimeoutMs)}`)
  }
  const maxPages = config.maxPages ?? DEFAULT_MAX_PAGES
  if (!Number.isInteger(maxPages) || maxPages < 1) throw new Error(`hyperpipe-codemode: maxPages must be a positive integer, got ${String(maxPages)}`)
  return { endpoint: config.endpoint, scope, ttlMs, returnCap, headers: config.headers ?? {}, requestTimeoutMs, maxPages }
}

/**
 * Build one gate for a configuration, optionally with an injected transport.
 * @param config - the plugin configuration.
 * @param transport - HTTP layer; defaults to the fetch transport.
 * @returns the configured gate.
 */
export function createGate(config: Config, transport?: McpTransport): MCP2026BridgeGate {
  const resolved = resolveConfig(config)
  return new MCP2026BridgeGate({
    endpoint: resolved.endpoint,
    transport: transport ?? createFetchTransport({ timeoutMs: resolved.requestTimeoutMs }),
    headers: resolved.headers,
    scope: resolved.scope,
    returnCap: resolved.returnCap,
    maxPages: resolved.maxPages,
    defaultTtlMs: resolved.ttlMs,
  })
}

function asArguments(value: JsonValue | undefined, label: string): Record<string, JsonValue> {
  if (value === undefined) return {}
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new ToolArgsError([`${label} must be a JSON object`])
  }
  return value
}

function renderSearch(toolCount: number, tier: string, matches: readonly { name: string; description: string }[], query: string): string {
  const header = `tool_count=${toolCount} tier=${tier}`
  if (matches.length === 0) return `${header}\nno tool matched ${JSON.stringify(query)}`
  const lines = matches.map((match) => {
    const description = match.description.length > 160 ? `${match.description.slice(0, 159)}…` : match.description
    return description.length === 0 ? `- ${match.name}` : `- ${match.name}: ${description}`
  })
  return [header, ...lines].join('\n')
}

function renderPaused(pause: { seq: number; tool: string; resumeId: string; inputRequired: JsonValue }): string {
  return `paused seq=${pause.seq} tool=${pause.tool} resume_id=${pause.resumeId}\ninput_required=${JSON.stringify(pause.inputRequired)}`
}

/**
 * Build the catalog/search tool for a gate.
 * @param gate - the bridge gate the tool calls.
 * @returns the model-facing tool definition.
 */
export function defineSearchTool(gate: MCP2026BridgeGate): ToolDefinition {
  return defineTool({
    name: SEARCH_TOOL_NAME,
    description: 'List the MCP tools this bridge can call. Returns one "name: description" line per tool plus the total tool count. At 16 tools or fewer, call a tool directly; above 16, search first to find its exact name. The catalog expires: a stale listing is never served.',
    parameters: {
      query: { type: 'string', description: 'Words to match in tool names and descriptions; empty lists the first page.' },
      limit: { type: 'integer', description: 'Maximum tools to list (default 20, at most 100).' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          toolCount: { type: 'integer', required: true },
          tier: { type: 'string', required: true },
          listed: { type: 'integer', required: true },
          tools: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                description: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (args, value) => [{ type: 'text', text: renderSearch(value.toolCount, value.tier, value.tools, args.query ?? '') }],
    },
    async execute(args) {
      const search = await gate.searchTools(args.query ?? '', args.limit ?? 20)
      const tier = route({ calls: [{ tool: SEARCH_TOOL_NAME }] }, search.discovery.toolCount).tier
      return { toolCount: search.discovery.toolCount, tier, listed: search.matches.length, tools: [...search.matches] }
    },
  })
}

/**
 * Build the execute/resolve tool for a gate.
 * @param gate - the bridge gate the tool calls.
 * @returns the model-facing tool definition.
 */
export function defineExecuteTool(gate: MCP2026BridgeGate): ToolDefinition {
  return defineTool({
    name: EXECUTE_TOOL_NAME,
    description: 'Call one MCP tool, run a batch of tool calls, or resolve a capped result by its handle. One call is the direct path; two or more calls run as one batch (set parallel when they are independent). A call that needs approval returns paused with a resume id instead of running.',
    parameters: {
      tool: { type: 'string', description: 'Tool name for a single call.' },
      arguments: { type: 'json', description: 'Arguments object for `tool`.' },
      calls: {
        type: 'array',
        description: 'Batch of calls, each { tool, arguments }.',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            tool: { type: 'string', required: true },
            arguments: { type: 'json' },
          },
        },
      },
      parallel: { type: 'boolean', description: 'True when the batch calls are independent (fan-out).' },
      handle: { type: 'string', description: 'Resolve a capped result by its hdl_ handle.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          status: { type: 'string', required: true },
          text: { type: 'string', required: true },
          isError: { type: 'boolean', required: true },
          capped: { type: 'boolean', required: true },
          fullLength: { type: 'integer', required: true },
          handle: { type: 'string' },
        },
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    async execute(args) {
      if (args.handle !== undefined) {
        const full = gate.resolveHandle(args.handle)
        return { status: 'ok', text: full, isError: false, capped: false, fullLength: full.length }
      }
      const calls: RoutingCall[] = args.calls === undefined
        ? args.tool === undefined ? [] : [{ tool: args.tool, arguments: asArguments(args.arguments, 'arguments') }]
        : args.calls.map((call, index) => ({ tool: call.tool, arguments: asArguments(call.arguments, `calls[${index}].arguments`) }))
      if (calls.length === 0) {
        throw new ToolArgsError(['mcp_execute needs `tool` with `arguments`, a non-empty `calls` batch, or a `handle`'])
      }
      if (calls.length === 1) {
        const only = calls[0]
        if (only === undefined) throw new ToolArgsError(['mcp_execute needs at least one call'])
        const result = await gate.callTool(only.tool, only.arguments ?? {}, { auditStage: 'execute' })
        if (result.status === 'paused') {
          return { status: 'paused', text: renderPaused(result.pause), isError: false, capped: false, fullLength: 0 }
        }
        return result.handle === undefined
          ? { status: 'ok', text: result.text, isError: result.isError, capped: false, fullLength: result.fullLength }
          : { status: 'ok', text: result.text, isError: result.isError, capped: true, fullLength: result.fullLength, handle: result.handle }
      }
      const stage = args.parallel === true ? 'dag' : 'sptc'
      const outcomes = await Promise.all(calls.map(async call => ({
        call,
        result: await gate.callTool(call.tool, call.arguments ?? {}, { auditStage: stage }),
      })))
      const paused = outcomes.find(outcome => outcome.result.status === 'paused')
      if (paused !== undefined && paused.result.status === 'paused') {
        return { status: 'paused', text: renderPaused(paused.result.pause), isError: false, capped: false, fullLength: 0 }
      }
      const parts = outcomes.map((outcome, index) => outcome.result.status === 'ok'
        ? `[${index + 1}] ${outcome.call.tool}\n${outcome.result.text}`
        : `[${index + 1}] ${outcome.call.tool}\npaused`)
      const capped = gate.cap(parts.join('\n\n'))
      return capped.handle === undefined
        ? { status: 'ok', text: capped.text, isError: false, capped: false, fullLength: capped.fullLength }
        : { status: 'ok', text: capped.text, isError: false, capped: true, fullLength: capped.fullLength, handle: capped.handle }
    },
  })
}

/**
 * Register the two-tool code-mode surface.
 * @param ctx - the plugin context (or any registry-shaped host).
 * @param config - the plugin configuration.
 */
export function apply(ctx: CodemodeRegistry, config: Config): void {
  const gate = createGate(config)
  ctx.tools.register(defineSearchTool(gate))
  ctx.tools.register(defineExecuteTool(gate))
}
