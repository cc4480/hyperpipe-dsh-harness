/**
 * Shared vocabulary of the artifacts package: the record one saved artifact
 * carries, the routes the Host serves them on, and the response guards the
 * browser half reads them through.
 */

/** Authenticated GET route serving every saved artifact record, newest first. */
export const ARTIFACTS_LIST_PATH = '/api/artifacts.list'

/** Authenticated GET route serving one saved artifact's bytes by record id. */
export const ARTIFACTS_FILE_PATH = '/api/artifacts.file'

/** Browser-relative form of {@link ARTIFACTS_LIST_PATH}. */
export const ARTIFACTS_LIST_ROUTE = ARTIFACTS_LIST_PATH.slice(1)

/** Browser-relative form of {@link ARTIFACTS_FILE_PATH}. */
export const ARTIFACTS_FILE_ROUTE = ARTIFACTS_FILE_PATH.slice(1)

/** One file the model created or changed in a turn, copied into the durable store. */
export interface ArtifactRecord {
  /** Stable record identity: the content hash and save time identify one saved version. */
  id: string
  /** Basename of the created or changed file. */
  name: string
  /** Path the turn's summary recorded for the file, as displayed in the app. */
  sourcePath: string
  /** Path of the saved copy, relative to the store root. */
  storedPath: string
  /** Session that produced the file. */
  sessionId: string
  /** Turn that produced the file. */
  turn: number
  /** ISO timestamp of the save. */
  savedAt: string
  /** Byte size of the saved copy. */
  size: number
  /** SHA-256 of the saved copy, hex. */
  sha256: string
}

/** The list route's response: every saved artifact record, newest first. */
export interface ArtifactsListResponse {
  /** Saved artifact records, newest first. */
  records: ArtifactRecord[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Validate one artifact record read from the wire.
 * @param value - untrusted response data.
 * @returns true when the value carries every record field with its type.
 */
export function isArtifactRecord(value: unknown): value is ArtifactRecord {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && typeof value.sourcePath === 'string'
    && typeof value.storedPath === 'string'
    && typeof value.sessionId === 'string'
    && typeof value.turn === 'number'
    && typeof value.savedAt === 'string'
    && typeof value.size === 'number'
    && typeof value.sha256 === 'string'
}

/**
 * Validate the list route's response.
 * @param value - untrusted response data.
 * @returns true when the value is a record list of valid artifact records.
 */
export function isArtifactsListResponse(value: unknown): value is ArtifactsListResponse {
  return isRecord(value) && Array.isArray(value.records) && value.records.every(isArtifactRecord)
}

/**
 * Browser-relative URL of one saved artifact's bytes.
 * @param id - the artifact record identity.
 * @returns the file route with the id as its only query field.
 */
export function artifactFileUrl(id: string): string {
  return `${ARTIFACTS_FILE_ROUTE}?id=${encodeURIComponent(id)}`
}
