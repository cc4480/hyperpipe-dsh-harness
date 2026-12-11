/**
 * Network-free HTTP stub shared by the codemode suites: it records every
 * request and answers from a handler, so no test touches a socket.
 * @module @deepseek-ai/dsh-hyperpipe-codemode/tests/support/stub
 */

import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { McpHttpRequest, McpHttpResponse, McpTool, McpTransport } from '../../src/types.ts'

/** One recording stub: the captured requests and the transport to inject. */
export interface Stub {
  readonly requests: McpHttpRequest[]
  readonly transport: McpTransport
}

/**
 * Build a recording transport.
 * @param handler - answers one request; may throw to simulate a failure.
 * @returns the captured request list and the transport.
 */
export function stub(handler: (request: McpHttpRequest, index: number) => McpHttpResponse | Promise<McpHttpResponse>): Stub {
  const requests: McpHttpRequest[] = []
  return {
    requests,
    transport: async (request) => {
      requests.push(request)
      return handler(request, requests.length - 1)
    },
  }
}

/**
 * A JSON-RPC result envelope.
 * @param result - the `result` member.
 * @param id - the envelope id.
 * @returns a 200 response carrying the envelope.
 */
export function rpc(result: JsonValue, id = 1): McpHttpResponse {
  return { status: 200, body: JSON.stringify({ jsonrpc: '2.0', id, result }) }
}

/**
 * A JSON-RPC error envelope.
 * @param code - the JSON-RPC error code.
 * @param message - the error message.
 * @returns a 200 response carrying the error envelope.
 */
export function rpcError(code: number, message: string): McpHttpResponse {
  return { status: 200, body: JSON.stringify({ jsonrpc: '2.0', id: 1, error: { code, message } }) }
}

/**
 * A plain text tool result.
 * @param text - the content text.
 * @param isError - whether the server marked the result as an error.
 * @returns the JSON-RPC `result` value.
 */
export function textResult(text: string, isError = false): JsonValue {
  return { content: [{ type: 'text', text }], isError }
}

/** The SEP-2549 directives a stubbed `tools/list` page may carry. */
export interface PageDirectives {
  readonly ttlMs?: number
  readonly cacheScope?: string
  readonly nextCursor?: string
}

/**
 * A `tools/list` result page.
 * @param tools - the tools of this page.
 * @param extra - `ttlMs`, `cacheScope`, or `nextCursor` directives.
 * @returns the JSON-RPC `result` value.
 */
export function toolsPage(tools: readonly Partial<McpTool>[], extra: PageDirectives = {}): JsonValue {
  return {
    tools: tools.map(tool => ({ name: 'tool', description: '', ...tool })),
    ...(extra.ttlMs === undefined ? {} : { ttlMs: extra.ttlMs }),
    ...(extra.cacheScope === undefined ? {} : { cacheScope: extra.cacheScope }),
    ...(extra.nextCursor === undefined ? {} : { nextCursor: extra.nextCursor }),
  }
}

/**
 * The parsed body of one recorded request.
 * @param request - a recorded request.
 * @returns the JSON-RPC envelope.
 */
export function bodyOf(request: McpHttpRequest): JsonValue {
  return JSON.parse(request.body) as JsonValue
}
