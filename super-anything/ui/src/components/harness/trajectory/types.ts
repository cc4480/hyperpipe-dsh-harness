/** Ephemeral result inspection shared by Trajectory's Host and Client. */
import type { SessionId } from './contract/session.d.ts'
import type { JsonValue } from './contract/util-values.d.ts'

/** Live-only tool result inspection; never part of Session history or projections. */
export interface SessionToolResultRequest {
  readonly sessionId: SessionId
  readonly seq: number
}

/** Availability distinguishes missing results from valid JSON null. */
export type SessionToolResultValue =
  | { readonly available: false }
  | { readonly available: true; readonly value: JsonValue }
