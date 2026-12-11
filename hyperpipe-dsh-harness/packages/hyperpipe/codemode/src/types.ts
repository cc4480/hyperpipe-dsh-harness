/**
 * Type-only vocabulary shared by the bridge gate modules: catalog pages,
 * transport contracts, pause and routing shapes.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/types
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { AuditStage } from './protocol.ts'

/** One tool entry as a `tools/list` page returns it. */
export interface McpTool {
  readonly name: string
  readonly description?: string
  readonly inputSchema?: JsonValue
  readonly [key: string]: unknown
}

/** One `tools/list` page plus its SEP-2549 cache directives. */
export interface ToolsListPage {
  /** Tools of this page, already sanitized. */
  readonly tools: readonly McpTool[]
  /** Server-declared trust lifetime; absent means the host default applies. */
  readonly ttlMs?: number
  /** Server-declared sharing decision; unknown values are treated as private. */
  readonly cacheScope?: string
  /** Cursor for the next page, absent on the last page. */
  readonly nextCursor?: string
}

/** SEP-2549 sharing decision for a fetched catalog. */
export type CacheScope = 'public' | 'private'

/** One trusted catalog, valid until {@link CatalogEntry.expiresAt}. */
export interface CatalogEntry {
  readonly tools: readonly McpTool[]
  /** Epoch ms at which the catalog was fetched. */
  readonly fetchedAt: number
  /** Epoch ms after which the catalog must not be used. */
  readonly expiresAt: number
  /** Trust lifetime the catalog was granted, in ms. */
  readonly ttlMs: number
  readonly cacheScope: CacheScope
  /** Bumped on every successful refresh. */
  readonly generation: number
  /** Descriptions the sanitizer changed on ingest. */
  readonly sanitized: number
  /** Descriptions that carried instruction-like payloads. */
  readonly quarantined: number
}

/** One HTTP request the bridge issues to the MCP endpoint. */
export interface McpHttpRequest {
  readonly url: string
  readonly method: 'POST'
  readonly headers: Record<string, string>
  readonly body: string
}

/** One HTTP response; the body stays text so parse failures surface as protocol errors. */
export interface McpHttpResponse {
  readonly status: number
  readonly headers?: Record<string, string>
  readonly body: string
}

/** Pluggable HTTP layer; production code injects {@link createFetchTransport}. */
export type McpTransport = (request: McpHttpRequest) => Promise<McpHttpResponse>

/** State returned when a tool response demands input before it can run (SEP-2322). */
export interface PausedState {
  readonly status: 'paused'
  /** Monotonic sequence number of the paused call within this gate. */
  readonly seq: number
  readonly tool: string
  readonly arguments: Record<string, JsonValue>
  /** The server's `input_required` payload, passed through unchanged. */
  readonly inputRequired: JsonValue
  readonly auditStage: AuditStage
  /** Stable identifier a host uses to resume exactly this pause. */
  readonly resumeId: string
  readonly pausedAt: number
}

/** Routed execution tier for one request shape. */
export type RouteTier = 'direct_tool_call' | 'tool_search_only' | 'code_mode'

/** Why the router picked a tier. */
export type RouteReason = 'single-call-small-surface' | 'single-call-large-surface' | 'chain' | 'fan-out'

/** Router verdict for one request shape. */
export interface RouteDecision {
  readonly tier: RouteTier
  readonly auditStage: AuditStage
  readonly reason: RouteReason
  readonly toolCount: number
  readonly callCount: number
}

/** One catalog listing the search face returns. */
export interface ToolMatch {
  readonly name: string
  readonly description: string
}

/** A page of catalog listings plus the discovery it came from. */
export interface ToolSearch {
  readonly discovery: Discovery
  readonly matches: readonly ToolMatch[]
}

/** Sanitized catalog discovery as the model sees it. */
export interface Discovery {
  readonly tools: readonly McpTool[]
  readonly toolCount: number
  readonly ttlMs: number
  readonly cacheScope: CacheScope
  readonly fetchedAt: number
  readonly expiresAt: number
  readonly sanitized: number
  readonly quarantined: number
}

/** Successful tool call after the return cap was applied. */
export interface OkCallResult {
  readonly status: 'ok'
  readonly text: string
  /** True when the MCP result carried `isError`. */
  readonly isError: boolean
  /** True when the payload overflowed the cap and moved behind `handle`. */
  readonly capped: boolean
  /** Length of the payload before capping. */
  readonly fullLength: number
  /** Opaque handle that resolves back to the full payload. */
  readonly handle?: string
}

/** A call that must not run until the host supplies the missing input. */
export interface PausedCallResult {
  readonly status: 'paused'
  readonly pause: PausedState
}

/** Outcome of a bridge tool call. */
export type GateCallResult = OkCallResult | PausedCallResult
