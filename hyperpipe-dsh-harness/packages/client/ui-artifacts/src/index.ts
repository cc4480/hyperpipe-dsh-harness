/**
 * Artifacts plugin, node half. Watches every Session's `workspace/changes`
 * announcements and copies each listed file into the durable artifact store,
 * then serves the store's index and bytes on authenticated routes the
 * browser half reads. The browser half ships via exports["./client"],
 * discovered through the package.json dsh.client declaration.
 */
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { cwd } from 'node:process'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-client-connection'
import type {} from '@deepseek-ai/dsh-workspace-changes/types'
import { ARTIFACTS_FILE_PATH, ARTIFACTS_LIST_PATH, type ArtifactsListResponse } from './artifacts.ts'
import { ArtifactStore } from './collect.ts'

/** Stable Loader identity. */
export const name = 'artifact-store'

/** Services used to observe turn change summaries and serve the store. */
export const inject = ['connection', 'workspaceChanges']

/** Store placement and capture bounds. Invalid values fail plugin load. */
export interface Config {
  /**
   * Directory holding the saved copies and the index file. An empty value
   * resolves to an `artifacts` directory under the Host working directory.
   */
  root: string
  /** Bytes a file may hold to be saved; a larger file is skipped. */
  maxFileBytes: number
}

/** Schemastery validation for {@link Config}. */
export const Config: z<Config> = z.object({
  root: z.string().default(''),
  maxFileBytes: z.number().default(25 * 1024 * 1024),
})

const CONTENT_TYPES: Record<string, string> = {
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.ts': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.csv': 'text/csv; charset=utf-8',
  '.zip': 'application/zip',
}

/**
 * Extensions whose bytes a browser may execute, so they must never render inline.
 * @see handleFile
 */
const ACTIVE_EXTENSIONS = new Set(['.html', '.htm', '.xhtml', '.svg', '.xml', '.js', '.mjs', '.cjs'])

/**
 * Make a record name safe to embed in a Content-Disposition header: drop the
 * characters that could break the header (CR, LF, quotes, backslashes).
 * @param name - the record's display name.
 * @returns the sanitized name, or `artifact` when nothing usable remains.
 */
function safeFilename(name: string): string {
  const cleaned = name.replace(/[\r\n"\\]/g, '').trim()
  return cleaned === '' ? 'artifact' : cleaned
}

/**
 * Serve one saved artifact's bytes.
 * @param store - the artifact store.
 * @param request - the file route request, carrying the record id.
 * @returns the file response, or a 404 when the id names no saved artifact.
 */
async function handleFile(store: ArtifactStore, request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id')
  const stored = id === null ? undefined : await store.file(id)
  if (stored === undefined) {
    return Response.json({ error: 'unknown artifact' }, { status: 404 })
  }
  let bytes: Buffer
  try {
    bytes = await readFile(stored.path)
  } catch (error) {
    // The index names a copy the disk no longer holds; say so plainly.
    return Response.json({ error: `saved copy unreadable: ${(error as Error).message}` }, { status: 404 })
  }
  const extension = extname(stored.record.name).toLowerCase()
  // An active type is forced to a download: the saved bytes never render as
  // the Host origin's own document.
  const active = ACTIVE_EXTENSIONS.has(extension)
  const type = active ? 'application/octet-stream' : CONTENT_TYPES[extension] ?? 'application/octet-stream'
  const disposition = active ? 'attachment' : 'inline'
  return new Response(new Uint8Array(bytes), {
    headers: {
      'content-type': type,
      'content-disposition': `${disposition}; filename="${safeFilename(stored.record.name)}"`,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "sandbox; default-src 'none'",
    },
  })
}

/**
 * Copy each announced turn's files into the store and serve the store.
 * @param ctx - host context with `connection` and `workspaceChanges`.
 * @param config - validated store placement and capture bounds.
 */
export function apply(ctx: Context, config: Config): void {
  if (!Number.isSafeInteger(config.maxFileBytes) || config.maxFileBytes < 1) {
    throw new Error('artifact-store requires a positive integer maxFileBytes')
  }
  const root = config.root === '' ? join(cwd(), 'artifacts') : config.root
  const store = new ArtifactStore(root, config.maxFileBytes, (message) => { ctx.logger.warn(message) })
  ctx.on('session/event', (session, event) => {
    if (event.type !== 'workspace/changes') return
    const summary = ctx.workspaceChanges.summary(session.id, event.seq)
    if (summary !== undefined) void store.collect(session.id, summary)
  })
  ctx.connection.fetch.register({
    path: ARTIFACTS_LIST_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async () => Response.json(
      { records: await store.list() } satisfies ArtifactsListResponse,
      { headers: { 'cache-control': 'no-store' } },
    ),
  })
  ctx.connection.fetch.register({
    path: ARTIFACTS_FILE_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: request => handleFile(store, request),
  })
}
