// Host seam (Agent AR, Phase 3): the alpha.4 session-directory pure reads,
// copied verbatim from
// packages/api/session-controller/src/client/sessions/directories.ts
// (type-only imports upstream; inlined by client bundles too).
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { ISessions, SessionListState } from '@deepseek-ai/dsh-api-session-controller/client'

function projectedString(values: object | undefined, key: string): string | undefined {
  if (values === undefined) return undefined
  const value: unknown = Reflect.get(values, key)
  return typeof value === 'string' ? value : undefined
}

export function selectSessionDirectory(state: SessionListState, sessionId: SessionId): string | undefined {
  return projectedString(state.projectionsBySession[sessionId]?.values, 'workingDirectory')
    ?? projectedString(state.byId[sessionId]?.projectionValues, 'workingDirectory')
    ?? state.byId[sessionId]?.cwd
}

export function sessionDirectory(sessions: ISessions, sessionId: SessionId): string | undefined {
  const live: unknown = sessions.binding(sessionId)?.session.projections.faceOf('workingDirectory').getSnapshot()
  return (typeof live === 'string' ? live : undefined) ?? selectSessionDirectory(sessions.list.getSnapshot(), sessionId)
}
