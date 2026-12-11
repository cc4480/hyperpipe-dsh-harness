/**
 * MCP `2026-07-28` wire vocabulary: the protocol-version header, the SEP-2243
 * method and tool-name headers, the `codemode.<stage>` audit tags, and the
 * JSON-RPC envelope every bridge request uses.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/protocol
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'

/** Protocol revision every bridge request declares. */
export const MCP_PROTOCOL_VERSION = '2026-07-28'

/** Prefix of every audit tag attached to a tool call. */
export const AUDIT_TAG_PREFIX = 'codemode'

/** Bridge stages an audit tag can name. */
export type AuditStage = 'search' | 'execute' | 'sptc' | 'paste' | 'dag'

/** JSON-RPC methods the bridge speaks. */
export type McpMethod = 'initialize' | 'notifications/initialized' | 'tools/list' | 'tools/call' | 'ping'

/** Header inputs for one bridge request. */
export interface McpHeaderOptions {
  /** JSON-RPC method the request body names. */
  readonly method: McpMethod
  /** Tool name; SEP-2243 only carries it for methods that name a tool. */
  readonly name?: string
  /** Bridge stage that issued the call. */
  readonly auditTag?: AuditStage
}

const AUDIT_STAGES: readonly AuditStage[] = ['search', 'execute', 'sptc', 'paste', 'dag']
const NAME_PATTERN = /^[A-Za-z0-9_.-]{1,128}$/

/** A request header was rejected before it reached the wire. */
export class McpHeaderError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_MCP_HEADER'

  /**
   * @param message - which header value is invalid and why.
   */
  constructor(message: string) {
    super(message)
    this.name = 'McpHeaderError'
  }
}

/** The server answered with a JSON-RPC `error` member. */
export class McpRpcError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_MCP_RPC'

  /** JSON-RPC error code from the server. */
  readonly rpcCode: number

  /** JSON-RPC error data, passed through unchanged. */
  readonly data: JsonValue | undefined

  /**
   * @param message - the server's error message.
   * @param rpcCode - the server's JSON-RPC error code.
   * @param data - optional machine-readable detail.
   */
  constructor(message: string, rpcCode: number, data?: JsonValue) {
    super(message)
    this.name = 'McpRpcError'
    this.rpcCode = rpcCode
    this.data = data
  }
}

/** The response was not a usable MCP envelope. */
export class McpProtocolError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_MCP_PROTOCOL'

  /**
   * @param message - what was malformed.
   */
  constructor(message: string) {
    super(message)
    this.name = 'McpProtocolError'
  }
}

/** The endpoint answered with a non-2xx status. */
export class McpHttpError extends Error {
  /** Stable error code for callers and tests. */
  readonly code = 'E_MCP_HTTP'

  /** HTTP status the endpoint returned. */
  readonly status: number

  /**
   * @param message - which request failed.
   * @param status - the HTTP status.
   */
  constructor(message: string, status: number) {
    super(message)
    this.name = 'McpHttpError'
    this.status = status
  }
}

/**
 * The audit tag for a stage.
 * @param stage - the bridge stage.
 * @returns the `codemode.<stage>` tag.
 */
export function auditTag(stage: AuditStage): string {
  return `${AUDIT_TAG_PREFIX}.${stage}`
}

/**
 * Parse an audit tag back to its stage.
 * @param tag - a candidate `X-Audit-Tag` value.
 * @returns the stage, or undefined when the tag is not one of ours.
 */
export function auditStageOf(tag: string): AuditStage | undefined {
  const prefix = `${AUDIT_TAG_PREFIX}.`
  if (!tag.startsWith(prefix)) return undefined
  const stage = tag.slice(prefix.length)
  return AUDIT_STAGES.find(candidate => candidate === stage)
}

/**
 * Accept a tool name only when it is safe to repeat in a header.
 * @param name - the candidate tool name.
 * @returns the same name.
 * @throws McpHeaderError when the name could split or forge a header.
 */
export function assertMcpName(name: string): string {
  if (!NAME_PATTERN.test(name)) {
    throw new McpHeaderError(`tool name ${JSON.stringify(name)} cannot be carried in Mcp-Name`)
  }
  return name
}

/**
 * The exact headers one bridge request carries.
 * @param options - method, optional tool name, and optional audit stage.
 * @returns the header record, including `MCP-Protocol-Version: 2026-07-28`.
 */
export function mcpHeaders(options: McpHeaderOptions): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
    'MCP-Protocol-Version': MCP_PROTOCOL_VERSION,
    'Mcp-Method': options.method,
  }
  if (options.name !== undefined) headers['Mcp-Name'] = assertMcpName(options.name)
  if (options.auditTag !== undefined) headers['X-Audit-Tag'] = auditTag(options.auditTag)
  return headers
}

/** One JSON-RPC request the bridge sends. */
export interface JsonRpcRequest {
  readonly jsonrpc: '2.0'
  readonly id: number
  readonly method: McpMethod
  readonly params?: JsonValue
}

/** JSON-RPC `error` member. */
export interface JsonRpcErrorBody {
  readonly code: number
  readonly message: string
  readonly data?: JsonValue
}

/** A JSON-RPC response envelope. */
export interface JsonRpcResponse {
  readonly jsonrpc?: '2.0'
  readonly id?: number | string | null
  readonly result?: JsonValue
  readonly error?: JsonRpcErrorBody
}

/**
 * Build one JSON-RPC request.
 * @param method - the method to call.
 * @param id - the request id.
 * @param params - optional method parameters.
 * @returns the envelope to serialize as the request body.
 */
export function jsonRpcRequest(method: McpMethod, id: number, params?: JsonValue): JsonRpcRequest {
  return params === undefined ? { jsonrpc: '2.0', id, method } : { jsonrpc: '2.0', id, method, params }
}

/**
 * Parse one JSON-RPC response body and surface server errors.
 * @param body - the raw response text.
 * @returns the parsed envelope.
 * @throws McpProtocolError when the body is not a JSON-RPC object.
 * @throws McpRpcError when the envelope carries an `error` member.
 */
export function parseJsonRpcResponse(body: string): JsonRpcResponse {
  let parsed: JsonValue
  try {
    parsed = JSON.parse(body) as JsonValue
  } catch {
    throw new McpProtocolError(`response is not JSON: ${body.slice(0, 120)}`)
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new McpProtocolError('response is not a JSON-RPC object')
  }
  const envelope = parsed as JsonRpcResponse
  if (envelope.error !== undefined) {
    throw new McpRpcError(envelope.error.message, envelope.error.code, envelope.error.data)
  }
  return envelope
}
