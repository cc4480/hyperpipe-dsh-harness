/**
 * The MCP `2026-07-28` bridge gate: SEP-2243 headers on every request,
 * SEP-2549 fail-closed catalog sync, SEP-2322 pauses, the hard return cap with
 * opaque handles, and the 3-tier router.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/gate
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import { CatalogSync } from './catalog.ts'
import type { CatalogStore } from './catalog.ts'
import { RETURN_CAP, HandleStore, applyReturnCap } from './handles.ts'
import type { CappedResult } from './handles.ts'
import { MrtrCoordinator, inputRequiredOf, isInputRequired } from './mrtr.ts'
import { McpHttpError, jsonRpcRequest, mcpHeaders, parseJsonRpcResponse } from './protocol.ts'
import type { AuditStage, JsonRpcRequest } from './protocol.ts'
import { route } from './router.ts'
import type { RoutingCall } from './router.ts'
import type {
  CatalogEntry,
  Discovery,
  GateCallResult,
  McpTool,
  McpTransport,
  PausedState,
  RouteDecision,
  ToolMatch,
  ToolSearch,
} from './types.ts'

/** Options for {@link MCP2026BridgeGate}. */
export interface GateOptions {
  /** MCP Streamable HTTP endpoint. */
  readonly endpoint: string
  /** HTTP layer; production code injects {@link createFetchTransport}. */
  readonly transport: McpTransport
  /** Extra headers merged into every request (authorization, routing). */
  readonly headers?: Record<string, string>
  /** Scope key for private catalogs and handles. */
  readonly scope?: string
  /** Trust lifetime granted when the server omits `ttlMs`. */
  readonly defaultTtlMs?: number
  /** Emitted-character budget; never above {@link RETURN_CAP}. */
  readonly returnCap?: number
  /** Clock injection for tests. */
  readonly now?: () => number
  /** Bound on `tools/list` pages per catalog. */
  readonly maxPages?: number
  /** Host-side payload store; a gate owns one by default. */
  readonly handles?: HandleStore
  /** Catalog storage; a gate owns one by default. */
  readonly catalogStore?: CatalogStore
}

function isRecord(value: JsonValue | undefined): value is { readonly [key: string]: JsonValue } {
  return value !== null && value !== undefined && typeof value === 'object' && !Array.isArray(value)
}

function extractText(result: JsonValue | undefined): string {
  if (isRecord(result)) {
    const content = result.content
    if (Array.isArray(content)) {
      const parts: string[] = []
      for (const block of content) {
        if (isRecord(block) && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
      }
      if (parts.length > 0) return parts.join('\n')
    }
    const structured = result.structuredContent
    if (structured !== undefined) return JSON.stringify(structured, null, 2)
  }
  return result === undefined ? '' : JSON.stringify(result, null, 2)
}

function toDiscovery(entry: CatalogEntry): Discovery {
  return {
    tools: entry.tools,
    toolCount: entry.tools.length,
    ttlMs: entry.ttlMs,
    cacheScope: entry.cacheScope,
    fetchedAt: entry.fetchedAt,
    expiresAt: entry.expiresAt,
    sanitized: entry.sanitized,
    quarantined: entry.quarantined,
  }
}

function matchTools(tools: readonly McpTool[], query: string, limit: number): readonly ToolMatch[] {
  const needle = query.trim().toLowerCase()
  const matches: ToolMatch[] = []
  for (const tool of tools) {
    if (matches.length >= limit) break
    const description = typeof tool.description === 'string' ? tool.description : ''
    if (needle.length > 0 && !tool.name.toLowerCase().includes(needle) && !description.toLowerCase().includes(needle)) continue
    matches.push({ name: tool.name, description })
  }
  return matches
}

/**
 * One gate per MCP endpoint. The gate owns the catalog, the handle store, and
 * the pause ledger; callers translate its results into model-facing text.
 */
export class MCP2026BridgeGate {
  /** Catalog sync, exposed so hosts can invalidate it after a server change. */
  readonly catalog: CatalogSync
  /** Host-side payloads behind capped results. */
  readonly handles: HandleStore
  /** Paused calls awaiting a host decision. */
  readonly pauses: MrtrCoordinator
  private readonly endpoint: string
  private readonly transport: McpTransport
  private readonly headers: Record<string, string>
  private readonly returnCap: number
  private nextId = 1

  /**
   * @param options - endpoint, transport, and limits.
   */
  constructor(options: GateOptions) {
    if (typeof options.endpoint !== 'string' || options.endpoint.length === 0) {
      throw new TypeError('MCP2026BridgeGate needs an endpoint')
    }
    const returnCap = options.returnCap ?? RETURN_CAP
    if (!Number.isInteger(returnCap) || returnCap < 1 || returnCap > RETURN_CAP) {
      throw new RangeError(`returnCap must be an integer from 1 to ${RETURN_CAP}, got ${String(returnCap)}`)
    }
    this.endpoint = options.endpoint
    this.transport = options.transport
    this.headers = options.headers ?? {}
    this.returnCap = returnCap
    this.handles = options.handles ?? new HandleStore()
    this.pauses = new MrtrCoordinator(options.now ?? Date.now)
    this.catalog = new CatalogSync({
      endpoint: this.endpoint,
      transport: this.transport,
      headers: this.headers,
      ...(options.defaultTtlMs === undefined ? {} : { defaultTtlMs: options.defaultTtlMs }),
      ...(options.now === undefined ? {} : { now: options.now }),
      ...(options.scope === undefined ? {} : { scope: options.scope }),
      ...(options.maxPages === undefined ? {} : { maxPages: options.maxPages }),
      ...(options.catalogStore === undefined ? {} : { store: options.catalogStore }),
    })
  }

  /** The cap this gate enforces, in characters. */
  get capLimit(): number {
    return this.returnCap
  }

  /**
   * Fetch the catalog the current trust window allows.
   * @returns sanitized discovery; raises {@link CatalogStaleError} when the catalog cannot be refreshed.
   */
  async discoverTools(): Promise<Discovery> {
    return toDiscovery(await this.catalog.current())
  }

  /**
   * List catalog entries matching a phrase.
   * @param query - words to match in tool names and descriptions; empty lists the first page.
   * @param limit - maximum matches (default 20, at most 100).
   * @returns the discovery behind the page and its matches.
   */
  async searchTools(query = '', limit = 20): Promise<ToolSearch> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new RangeError(`search limit must be an integer from 1 to 100, got ${String(limit)}`)
    }
    const entry = await this.catalog.current()
    return { discovery: toDiscovery(entry), matches: matchTools(entry.tools, query, limit) }
  }

  /**
   * Route one request shape against the current catalog.
   * @param calls - the calls the model intends to make.
   * @param parallel - true when the calls are independent.
   * @returns the tier, audit stage, and reason.
   */
  async plan(calls: readonly RoutingCall[], parallel = false): Promise<RouteDecision> {
    const entry = await this.catalog.current()
    return route(parallel ? { calls, parallel } : { calls }, entry.tools.length)
  }

  /**
   * Call one MCP tool.
   * @param name - the tool name.
   * @param args - tool arguments.
   * @param options - audit stage for `X-Audit-Tag` (default `execute`).
   * @returns the capped payload, or the pause that blocks execution.
   */
  async callTool(name: string, args: Record<string, JsonValue> = {}, options: { auditStage?: AuditStage } = {}): Promise<GateCallResult> {
    const stage = options.auditStage ?? 'execute'
    const result = await this.post(
      mcpHeaders({ method: 'tools/call', name, auditTag: stage }),
      jsonRpcRequest('tools/call', this.nextId++, { name, arguments: args }),
    )
    if (isInputRequired(result)) {
      const pause = this.pauses.pause(name, args, inputRequiredOf(result) ?? null, stage)
      return { status: 'paused', pause }
    }
    return this.ok(result)
  }

  /**
   * Resume one pause by replaying its exact call once.
   * @param pause - the pause state a host decided on.
   * @returns the capped payload of the replayed call.
   * @throws AlreadyResumedError when the pause was resumed before.
   */
  async resume(pause: PausedState): Promise<GateCallResult> {
    const claimed = this.pauses.claim(pause.seq)
    return this.callTool(claimed.tool, claimed.arguments, { auditStage: claimed.auditStage })
  }

  /**
   * Resolve one handle back to its full payload.
   * @param handle - the opaque handle.
   * @returns the exact payload stored when the result was capped.
   */
  resolveHandle(handle: string): string {
    return this.handles.resolve(handle)
  }

  /**
   * Apply the gate's return cap to an already-rendered payload.
   * @param text - the payload to emit.
   * @returns the capped text and, when it overflowed, its handle.
   */
  cap(text: string): CappedResult {
    return applyReturnCap(text, this.handles, this.returnCap)
  }

  private ok(result: JsonValue | undefined): GateCallResult {
    const text = extractText(result)
    const capped = applyReturnCap(text, this.handles, this.returnCap)
    const isError = isRecord(result) && result.isError === true
    return capped.handle === undefined
      ? { status: 'ok', text: capped.text, isError, capped: false, fullLength: capped.fullLength }
      : { status: 'ok', text: capped.text, isError, capped: true, fullLength: capped.fullLength, handle: capped.handle }
  }

  private async post(headers: Record<string, string>, envelope: JsonRpcRequest): Promise<JsonValue | undefined> {
    const response = await this.transport({
      url: this.endpoint,
      method: 'POST',
      headers: { ...this.headers, ...headers },
      body: JSON.stringify(envelope),
    })
    if (response.status < 200 || response.status >= 300) {
      throw new McpHttpError(`${envelope.method} returned HTTP ${response.status}`, response.status)
    }
    return parseJsonRpcResponse(response.body).result
  }
}
