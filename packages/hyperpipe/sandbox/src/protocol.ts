/**
 * The NDJSON wire contract between this host and one HyperPipe-MCP3 sandbox
 * worker (blueprint §3.1). One JSON object per line, `stdin` and `stdout` only:
 * no sockets, no shared memory, no secrets inside the sandbox.
 *
 * Worker -> Host  `{"ready": true}`                     startup handshake
 * Host -> Worker  `{"code": "<async python body>"}`     code launch
 * Worker -> Host  `{"kind": "tool", "name": ..., "args": {...}}`
 * Host -> Worker  `{"result": ...}` | `{"paused": {...}}` | `{"error": "..."}`
 * Worker -> Host  `{"done": true, "result": ...}` | `{"done": true, "error": "..."}`
 *
 * A pause is not its own frame: the worker raises
 * `RuntimeError(json.dumps({"__paused__": payload}))` and reports it through
 * `done.error`, so the host must read the `__paused__` marker out of the error
 * text exactly as `hyperpipe_mcp3/sandbox_os.py` does.
 * @module @deepseek-ai/dsh-hyperpipe-sandbox/protocol
 */

/** Startup handshake: the worker is warm and waiting for a code frame. */
export interface WorkerReadyFrame {
  readonly ready: true
}

/** One `tools.*` call the sandboxed script makes back to the host. */
export interface WorkerToolFrame {
  readonly kind: 'tool'
  readonly name: string
  readonly args: Record<string, unknown>
}

/** Terminal frame for one execution. */
export interface WorkerDoneFrame {
  readonly done: true
  readonly result?: unknown
  readonly error?: string
}

/** Any frame the worker may write. */
export type WorkerFrame = WorkerReadyFrame | WorkerToolFrame | WorkerDoneFrame

/** The pause point of an execution awaiting approval for one tool call. */
export interface PausedCall {
  /** Zero-based index of the tool call within its execution. */
  readonly seq: number
  /** Tool the script called. */
  readonly tool: string
  /** Arguments the script passed. */
  readonly arguments: Record<string, unknown>
}

/** The three replies the host may write in answer to a tool frame. */
export type HostReply =
  | { readonly result: unknown }
  | { readonly paused: PausedCall }
  | { readonly error: string }

/** A frame that violates the contract. */
export class SandboxProtocolError extends Error {
  /** The offending line, truncated for diagnostics. */
  readonly line: string

  /**
   * @param message - what is wrong with the frame.
   * @param line - the raw line, truncated to 512 characters.
   */
  constructor(message: string, line = '') {
    super(`sandbox protocol: ${message}${line === '' ? '' : ` (frame: ${line.slice(0, 512)})`}`)
    this.name = 'SandboxProtocolError'
    this.line = line
  }
}

/** Marker the worker puts in `done.error` when it aborted on a pause reply. */
export const PAUSED_MARKER = '"__paused__"'

/**
 * Encode one frame for the worker's `stdin`; always exactly one NDJSON line.
 * @param frame - host reply or code-launch frame.
 * @returns one JSON-encoded line ending with a newline.
 */
export function encodeFrame(frame: HostReply | { readonly code: string }): string {
  return JSON.stringify(frame) + '\n'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Validate and narrow one line the worker wrote.
 * @param line - one raw NDJSON line, with or without its trailing newline.
 * @returns the frame; `args` defaults to `{}` when the worker omitted it.
 * @throws SandboxProtocolError when the line is not a frame this contract allows.
 */
export function parseWorkerFrame(line: string): WorkerFrame {
  const text = line.trim()
  if (text.length === 0) throw new SandboxProtocolError('empty line', line)
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    throw new SandboxProtocolError(`not JSON: ${String(error)}`, line)
  }
  if (!isRecord(value)) throw new SandboxProtocolError('frame must be a JSON object', line)

  if (value.ready === true) return { ready: true }

  if (value.done === true) {
    if (value.error !== undefined) {
      if (typeof value.error !== 'string') throw new SandboxProtocolError('done.error must be a string', line)
      return { done: true, error: value.error }
    }
    return { done: true, result: value.result }
  }

  if (value.kind === 'tool') {
    const name = value.name
    if (typeof name !== 'string' || name.length === 0) {
      throw new SandboxProtocolError('tool frame needs a non-empty string name', line)
    }
    const args = value.args === undefined ? {} : value.args
    if (!isRecord(args)) throw new SandboxProtocolError('tool frame args must be an object', line)
    return { kind: 'tool', name, args }
  }

  throw new SandboxProtocolError('unrecognised frame (want ready, done or kind:"tool")', line)
}

/**
 * Narrow a pause payload into a {@link PausedCall}.
 * @param value - candidate pause object.
 * @returns the normalized pause, or undefined when it is not one.
 */
export function asPausedCall(value: unknown): PausedCall | undefined {
  if (!isRecord(value)) return undefined
  const seq = value.seq
  const tool = value.tool
  const args = value.arguments
  if (typeof seq !== 'number' || !Number.isInteger(seq) || seq < 0) return undefined
  if (typeof tool !== 'string' || tool.length === 0) return undefined
  if (!isRecord(args)) return undefined
  return { seq, tool, arguments: args }
}

/**
 * Read the pause a worker reported through `done.error`.
 *
 * Mirrors `hyperpipe_mcp3/sandbox_os.py`: the marker check is a substring test
 * on the raw error text, and the payload is the JSON the worker raised.
 * @param errorText - `done.error` exactly as the worker wrote it.
 * @returns the pause payload, or undefined when this is an ordinary failure.
 */
export function pausedFromErrorText(errorText: string): PausedCall | undefined {
  if (!errorText.includes(PAUSED_MARKER)) return undefined
  let parsed: unknown
  try {
    parsed = JSON.parse(errorText)
  } catch {
    return undefined
  }
  if (!isRecord(parsed)) return undefined
  return asPausedCall(parsed.__paused__)
}
