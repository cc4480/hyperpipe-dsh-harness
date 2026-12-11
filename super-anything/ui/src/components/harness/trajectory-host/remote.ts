// Host adapter transport for the trajectory clone: the app's only harness
// transport is the request/response RPC proxy at /api/harness/rpc (backed by
// src/lib/harnessRpc.ts). This module shapes that transport into the
// ClientRemote surface the cloned createToolResultWatcher consumes
// (Pick<ClientRemote, '$stream' | 'toolResults'>).
//
// Honest limitation, surfaced rather than hidden: toolResults.watch is a
// typert STREAM method. The gateway refuses it over the request/response
// carrier ("stream Remote methods must be opened through the stream
// carrier", gateway/signature-invalid) and this app runs no stream carrier
// to the gateway. watch() therefore performs the real call through the app's
// real transport and throws the gateway's real error; the cloned watcher
// follows its own failure path (report + publish unavailable) — the same
// end state the original client shows for any Session whose results are not
// retained live (the host service keeps values only for live Session
// instances; a cold read stays unavailable).
import type {
  ClientRemote, RemoteStreamItem, RemoteStreamOptions,
} from '../trajectory/contract/services.d.ts'

/**
 * The stream surface the cloned watcher consumes (the clone's services.d.ts
 * references RemoteStream without declaring it; the shape is the gateway
 * client's own: an async iterable of generation frames plus dispose()).
 */
export type RemoteStream<Item> = AsyncIterable<RemoteStreamItem<Item>> & {
  dispose(): Promise<void>
}
import type { SessionToolResultRequest, SessionToolResultValue } from '../trajectory/types.ts'

export type RpcResult<T = unknown> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } }

/** Call one harness RPC method through the app's proxy route. */
export async function harnessRpc<T = unknown>(
  method: string,
  args: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<RpcResult<T>> {
  const res = await fetch('/api/harness/rpc', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ method, args }),
    cache: 'no-store',
    signal,
  })
  const data = await res.json().catch(() => null) as RpcResult<T> | null
  if (data === null || typeof data !== 'object' || !('ok' in data)) {
    return { ok: false, error: { code: 'bad-response', message: `No result for ${method} (HTTP ${res.status})` } }
  }
  return data
}

/**
 * The remote surface the trajectory inspector binds to. $stream runs a
 * single generation over options.open() (no carrier exists to reconnect);
 * a normal end is classified through options.ended exactly as the original
 * supervisor does.
 */
export function createTrajectoryRemote(): Pick<ClientRemote, '$stream' | 'toolResults'> {
  return {
    $stream<Item>(options: RemoteStreamOptions<Item>): RemoteStream<Item> {
      const controller = new AbortController()
      let disposed = false
      let accepted = false
      const iterable: AsyncIterable<RemoteStreamItem<Item>> = {
        [Symbol.asyncIterator](): AsyncIterator<RemoteStreamItem<Item>> {
          const inner = options.open(controller.signal)[Symbol.asyncIterator]()
          return {
            async next(): Promise<IteratorResult<RemoteStreamItem<Item>>> {
              if (disposed) return { done: true, value: undefined }
              const frame = await inner.next()
              if (frame.done === true) {
                if (disposed) return { done: true, value: undefined }
                throw options.ended(accepted)
              }
              return {
                done: false,
                value: {
                  generation: 0,
                  value: frame.value,
                  signal: controller.signal,
                  accept(): void { accepted = true },
                },
              }
            },
            async return(): Promise<IteratorResult<RemoteStreamItem<Item>>> {
              controller.abort()
              await inner.return?.()
              return { done: true, value: undefined }
            },
          }
        },
      }
      return Object.assign(iterable, {
        async dispose(): Promise<void> {
          disposed = true
          controller.abort()
        },
      }) as unknown as RemoteStream<Item>
    },
    toolResults: {
      async *watch(
        request: SessionToolResultRequest,
        signal: AbortSignal,
      ): AsyncIterable<SessionToolResultValue> {
        const result = await harnessRpc<SessionToolResultValue>(
          'toolResults/watch',
          { request },
          signal,
        )
        if (!result.ok) {
          throw new Error(`${result.error.code}: ${result.error.message}`)
        }
        yield result.value
      },
    },
  }
}
