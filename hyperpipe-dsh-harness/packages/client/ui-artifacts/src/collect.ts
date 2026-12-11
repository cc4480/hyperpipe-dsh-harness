/**
 * The durable artifact store: copies each file a finished turn created or
 * changed into a root directory that outlives the Session and the Host
 * process, and keeps one JSONL index of every saved version. A file whose
 * content hash already stands in the index is not copied again; a changed
 * file saves as a new record.
 */
import { createHash } from 'node:crypto'
import { appendFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { WorkspaceChangesSummary } from '@deepseek-ai/dsh-workspace-changes/types'
import { isArtifactRecord, type ArtifactRecord } from './artifacts.ts'

/** One stored file's bytes and the record describing them. */
export interface StoredArtifact {
  /** The saved artifact record. */
  record: ArtifactRecord
  /** Absolute path of the saved copy. */
  path: string
}

/** Durable copy-and-index store rooted at one directory. */
export class ArtifactStore {
  private records: ArtifactRecord[] | undefined
  /** Record by id, so {@link file} resolves without a linear scan. */
  private readonly byId = new Map<string, ArtifactRecord>()
  /** Record by `${sourcePath}\u0000${sha256}`, the save dedup key. */
  private readonly byContent = new Map<string, ArtifactRecord>()
  /** Every stored copy path, so a save never reuses an occupied name. */
  private readonly storedPaths = new Set<string>()
  private queue: Promise<void> = Promise.resolve()

  /**
   * @param root - directory holding the saved copies and the index file.
   * @param maxFileBytes - a larger file is skipped, never truncated.
   * @param warn - receives one line per skipped file or failed save.
   */
  constructor(
    private readonly root: string,
    private readonly maxFileBytes: number,
    private readonly warn: (message: string) => void,
  ) {}

  /** The index file's path. */
  private get indexPath(): string {
    return join(this.root, 'index.jsonl')
  }

  /**
   * Load the index once; a missing index is an empty store.
   * @returns every record in save order.
   */
  private async load(): Promise<ArtifactRecord[]> {
    if (this.records !== undefined) return this.records
    let text: string
    try {
      text = await readFile(this.indexPath, 'utf8')
    } catch (error) {
      // A missing index means nothing has been saved yet; any other failure
      // is reported by the caller through the empty result it cannot use.
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      text = ''
    }
    const records: ArtifactRecord[] = []
    for (const line of text.split('\n')) {
      if (line.trim() === '') continue
      let value: unknown
      try {
        value = JSON.parse(line)
      } catch (parseError) {
        // One damaged line must not take the whole index down with it.
        this.warn(`artifact-store: skipping an unreadable index line (${(parseError as Error).message})`)
        continue
      }
      if (isArtifactRecord(value)) records.push(value)
    }
    this.records = records
    for (const record of records) {
      // The first record with an id stays, matching the former find-first
      // lookup; the dedup maps only answer whether a key already exists.
      if (!this.byId.has(record.id)) this.byId.set(record.id, record)
      this.byContent.set(`${record.sourcePath}\u0000${record.sha256}`, record)
      this.storedPaths.add(record.storedPath)
    }
    return records
  }

  /**
   * Every saved artifact record, newest first.
   * @returns at most 500 records.
   */
  async list(): Promise<ArtifactRecord[]> {
    const records = await this.load()
    return [...records].reverse().slice(0, 500)
  }

  /**
   * Resolve one record to its saved copy.
   * @param id - the artifact record identity.
   * @returns the record and its absolute path, or undefined when unknown.
   */
  async file(id: string): Promise<StoredArtifact | undefined> {
    await this.load()
    const record = this.byId.get(id)
    if (record === undefined) return undefined
    const root = resolve(this.root)
    const path = resolve(root, record.storedPath)
    // A relative check keeps `/root-evil` from passing as a child of `/root`.
    const inside = relative(root, path)
    if (inside === '' || inside.startsWith('..') || isAbsolute(inside)) return undefined
    return { record, path }
  }

  /**
   * Save every file one turn's change summary names. Saves serialize on one
   * queue so two turns ending together cannot interleave index lines.
   * @param sessionId - the Session that produced the files.
   * @param summary - the turn's recorded change summary.
   */
  collect(sessionId: SessionId, summary: WorkspaceChangesSummary): Promise<void> {
    const task = this.queue.then(() => this.saveAll(sessionId, summary))
    this.queue = task.catch((error: unknown) => {
      this.warn(`artifact-store: save failed (${(error as Error).message})`)
    })
    return this.queue
  }

  /**
   * Copy each listed file that still exists and record it.
   * @param sessionId - the Session that produced the files.
   * @param summary - the turn's recorded change summary.
   */
  private async saveAll(sessionId: SessionId, summary: WorkspaceChangesSummary): Promise<void> {
    const records = await this.load()
    const savedAt = new Date()
    const day = savedAt.toISOString().slice(0, 10)
    const sessionPart = String(sessionId).replace(/[^a-zA-Z0-9-]/g, '').slice(0, 8) || 'session'
    for (const file of summary.files) {
      const source = isAbsolute(file.path) ? file.path : join(summary.cwd, file.path)
      let bytes: Buffer
      try {
        const info = await stat(source)
        if (!info.isFile()) continue
        if (info.size > this.maxFileBytes) {
          this.warn(`artifact-store: skipped ${source} (${info.size} bytes over the ${this.maxFileBytes} limit)`)
          continue
        }
        bytes = await readFile(source)
      } catch (error) {
        // A file deleted in the same turn, or one the Host may not read, is
        // simply not an artifact; the warning keeps the skip visible.
        this.warn(`artifact-store: skipped ${source} (${(error as Error).message})`)
        continue
      }
      const sha256 = createHash('sha256').update(bytes).digest('hex')
      const contentKey = `${file.path}\u0000${sha256}`
      if (this.byContent.has(contentKey)) continue
      const name = basename(file.path)
      let storedName = name
      let storedPath = join(day, sessionPart, storedName)
      if (this.storedPaths.has(storedPath)) {
        const extension = extname(name)
        storedName = `${name.slice(0, name.length - extension.length)}-${sha256.slice(0, 6)}${extension}`
        storedPath = join(day, sessionPart, storedName)
      }
      const target = join(this.root, storedPath)
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, bytes)
      const record: ArtifactRecord = {
        id: `${sha256.slice(0, 12)}-${savedAt.getTime().toString(36)}`,
        name,
        sourcePath: file.path,
        storedPath,
        sessionId: String(sessionId),
        turn: summary.turn,
        savedAt: savedAt.toISOString(),
        size: bytes.length,
        sha256,
      }
      await appendFile(this.indexPath, `${JSON.stringify(record)}\n`)
      records.push(record)
      if (!this.byId.has(record.id)) this.byId.set(record.id, record)
      this.byContent.set(contentKey, record)
      this.storedPaths.add(storedPath)
    }
  }
}
