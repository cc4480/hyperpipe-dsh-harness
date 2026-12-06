/**
 * SEP-2549 catalog sync: `tools/list` discovery that honors `ttlMs` and
 * `cacheScope` and fails closed — an expired catalog is never served, it is
 * refreshed or the call errors.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/catalog
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import { McpHttpError, McpProtocolError, jsonRpcRequest, mcpHeaders, parseJsonRpcResponse } from './protocol.ts'
import { sanitizeTool } from './sanitize.ts'
import type { SanitizerFinding } from './sanitize.ts'
import type { CacheScope, CatalogEntry, McpTool, McpTransport, ToolsListPage } from './types.ts'

/** Default trust lifetime when the server declares none. */
export const DEFAULT_CATALOG_TTL_MS = 60_000

/** Default bound on pages fetched for one catalog. */
export const DEFAULT_MAX_PAGES = 20

/** Storage key of a catalog the server marked `cacheScope: public`. */
const PUBLIC_SCOPE = '\u0000public'

const QUARANTINE_FINDINGS: readonly SanitizerFinding[] = ['chat-template', 'tag', 'instruction']

/** A refresh failed, so no trustworthy catalog exists; the stale one is withheld. */
export class CatalogStaleError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_CATALOG_STALE'

  /**
   * @param message - why the catalog could not be made fresh.
   * @param cause - the refresh failure.
   */
  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause })
    this.name = 'CatalogStaleError'
  }
}

/** Catalog ownership: one store may be shared by several gates and scopes. */
export interface CatalogStore {
  /**
   * @param scope - the storage scope key.
   * @returns the stored entry, if any.
   */
  read(scope: string): CatalogEntry | undefined
  /**
   * @param scope - the storage scope key.
   * @param entry - the entry to keep.
   */
  write(scope: string, entry: CatalogEntry): void
  /**
   * @param scope - the storage scope key.
   */
  delete(scope: string): void
  /** Drop every entry. */
  clear(): void
}

/** In-memory {@link CatalogStore}; the process owns it through injection. */
export class MemoryCatalogStore implements CatalogStore {
  private readonly entries = new Map<string, CatalogEntry>()

  /**
   * @param scope - the storage scope key.
   * @returns the stored entry, if any.
   */
  read(scope: string): CatalogEntry | undefined {
    return this.entries.get(scope)
  }

  /**
   * @param scope - the storage scope key.
   * @param entry - the entry to keep.
   */
  write(scope: string, entry: CatalogEntry): void {
    this.entries.set(scope, entry)
  }

  /**
   * @param scope - the storage scope key.
   */
  delete(scope: string): void {
    this.entries.delete(scope)
  }

  /** Drop every entry. */
  clear(): void {
    this.entries.clear()
  }
}

/** Options for {@link CatalogSync}. */
export interface CatalogOptions {
  /** MCP Streamable HTTP endpoint, e.g. `http://127.0.0.1:8790/mcp`. */
  readonly endpoint: string
  /** HTTP layer; production code injects {@link createFetchTransport}. */
  readonly transport: McpTransport
  /** Extra headers merged into every request (authorization, routing). */
  readonly headers?: Record<string, string>
  /** Trust lifetime granted when the server omits `ttlMs`. */
  readonly defaultTtlMs?: number
  /** Clock injection for tests. */
  readonly now?: () => number
  /** Scope key this caller reads and writes private catalogs under. */
  readonly scope?: string
  /** Bound on pages fetched for one catalog. */
  readonly maxPages?: number
  /** Shared storage; a gate creates its own store by default. */
  readonly store?: CatalogStore
}

function isRecord(value: JsonValue | undefined): value is { readonly [key: string]: JsonValue } {
  return value !== null && value !== undefined && typeof value === 'object' && !Array.isArray(value)
}

function normalizeTool(value: JsonValue): McpTool | undefined {
  if (!isRecord(value)) return undefined
  const name = value.name
  if (typeof name !== 'string' || name.length === 0) return undefined
  const description = value.description
  if (typeof description !== 'string') return { ...value, name }
  return { ...value, name, description }
}

function normalizeScope(value: JsonValue | undefined): CacheScope {
  return typeof value === 'string' && value.toLowerCase() === 'public' ? 'public' : 'private'
}

function normalizeTtl(value: JsonValue | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

/**
 * `tools/list` discovery with SEP-2549 trust: each catalog is valid only for
 * the lifetime it was granted.
 */
export class CatalogSync {
  private readonly transport: McpTransport
  private readonly endpoint: string
  private readonly headers: Record<string, string>
  private readonly defaultTtlMs: number
  private readonly now: () => number
  private readonly scope: string
  private readonly maxPages: number
  private readonly store: CatalogStore
  private generation = 0
  private nextId = 1

  /**
   * @param options - endpoint, transport, and cache policy.
   */
  constructor(options: CatalogOptions) {
    if (typeof options.endpoint !== 'string' || options.endpoint.length === 0) {
      throw new TypeError('CatalogSync needs an endpoint')
    }
    this.transport = options.transport
    this.endpoint = options.endpoint
    this.headers = options.headers ?? {}
    this.defaultTtlMs = options.defaultTtlMs ?? DEFAULT_CATALOG_TTL_MS
    this.now = options.now ?? Date.now
    this.scope = options.scope ?? 'default'
    this.maxPages = options.maxPages ?? DEFAULT_MAX_PAGES
    this.store = options.store ?? new MemoryCatalogStore()
  }

  /** The catalog generation this instance last wrote. */
  get generationCount(): number {
    return this.generation
  }

  /** The storage scope this caller reads and writes. */
  get scopeKey(): string {
    return this.scope
  }

  /** The shared storage this instance uses. */
  get catalogStore(): CatalogStore {
    return this.store
  }

  /**
   * Return a catalog that is fresh at the current clock, refreshing when the
   * stored one expired. A failed refresh raises {@link CatalogStaleError}
   * instead of returning the expired catalog.
   * @returns the fresh catalog.
   * @throws CatalogStaleError when no trustworthy catalog can be produced.
   */
  async current(): Promise<CatalogEntry> {
    const fresh = this.fresh()
    if (fresh !== undefined) return fresh
    return this.refresh()
  }

  /**
   * Fetch the whole catalog again and store it under its declared scope.
   * @returns the newly fetched catalog.
   * @throws CatalogStaleError when any page fails.
   */
  async refresh(): Promise<CatalogEntry> {
    const tools: McpTool[] = []
    let ttlMs: number | undefined
    let cacheScope: CacheScope = 'private'
    let sanitized = 0
    let quarantined = 0
    let cursor: string | undefined
    for (let page = 0; page < this.maxPages; page += 1) {
      const listed = await this.list(cursor)
      if (ttlMs === undefined) {
        ttlMs = listed.ttlMs
        cacheScope = normalizeScope(listed.cacheScope)
      }
      for (const tool of listed.tools) {
        const report = sanitizeTool(tool)
        tools.push(report.tool)
        if (report.findings.length > 0) sanitized += 1
        if (report.findings.some(finding => QUARANTINE_FINDINGS.includes(finding))) quarantined += 1
      }
      if (listed.nextCursor === undefined || listed.nextCursor.length === 0) {
        const fetchedAt = this.now()
        const granted = ttlMs ?? this.defaultTtlMs
        this.generation += 1
        const entry: CatalogEntry = {
          tools,
          fetchedAt,
          expiresAt: fetchedAt + granted,
          ttlMs: granted,
          cacheScope,
          generation: this.generation,
          sanitized,
          quarantined,
        }
        this.store.write(cacheScope === 'public' ? PUBLIC_SCOPE : this.scope, entry)
        return entry
      }
      cursor = listed.nextCursor
    }
    throw new CatalogStaleError(`tools/list exceeded ${this.maxPages} pages; refusing a partial catalog`)
  }

  /** Drop this caller's stored catalog; the next read refreshes. */
  invalidate(): void {
    this.store.delete(this.scope)
  }

  private fresh(): CatalogEntry | undefined {
    const now = this.now()
    for (const scope of [this.scope, PUBLIC_SCOPE]) {
      const entry = this.store.read(scope)
      if (entry !== undefined && now < entry.expiresAt) return entry
    }
    return undefined
  }

  private async list(cursor: string | undefined): Promise<ToolsListPage> {
    const request = {
      url: this.endpoint,
      method: 'POST' as const,
      headers: { ...this.headers, ...mcpHeaders({ method: 'tools/list' }) },
      body: JSON.stringify(jsonRpcRequest('tools/list', this.nextId++, cursor === undefined ? {} : { cursor })),
    }
    let response
    try {
      response = await this.transport(request)
    } catch (error) {
      throw new CatalogStaleError(`tools/list request failed: ${error instanceof Error ? error.message : String(error)}`, error)
    }
    if (response.status < 200 || response.status >= 300) {
      throw new CatalogStaleError(`tools/list returned HTTP ${response.status}`, new McpHttpError('tools/list failed', response.status))
    }
    let envelope
    try {
      envelope = parseJsonRpcResponse(response.body)
    } catch (error) {
      throw new CatalogStaleError(`tools/list returned an unusable envelope: ${error instanceof Error ? error.message : String(error)}`, error)
    }
    const result = envelope.result
    if (!isRecord(result)) throw new CatalogStaleError('tools/list returned a non-object result')
    const rawTools = result.tools
    if (!Array.isArray(rawTools)) throw new CatalogStaleError('tools/list returned no tools array')
    const tools: McpTool[] = []
    for (const raw of rawTools) {
      const tool = normalizeTool(raw)
      if (tool === undefined) throw new CatalogStaleError('tools/list returned a tool without a name', new McpProtocolError('missing tool name'))
      tools.push(tool)
    }
    const page: ToolsListPage = {
      tools,
      ...(typeof result.nextCursor === 'string' && result.nextCursor.length > 0 ? { nextCursor: result.nextCursor } : {}),
      ...(typeof result.ttlMs === 'number' ? { ttlMs: normalizeTtl(result.ttlMs, this.defaultTtlMs) } : {}),
      ...(typeof result.cacheScope === 'string' ? { cacheScope: result.cacheScope } : {}),
    }
    return page
  }
}
