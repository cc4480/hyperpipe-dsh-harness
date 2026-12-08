// Host seam (Agent AR, Phase 3): type surface of
// @deepseek-ai/dsh-api-workspace-controller/client, copied from the alpha.4
// package's own declarations (packages/api/workspace-controller/src/types.ts,
// client/model.ts, client/service.ts). Runtime data comes from the host
// binding (workspace-host), never from this declaration file.
declare module '@deepseek-ai/dsh-api-workspace-controller/client' {
  import type { SessionId } from '@deepseek-ai/dsh-session/types'

  export type WorkspaceId = string

  /** One durable Workspace projected for browser consumers. */
  export interface WorkspaceView {
    readonly workspaceId: WorkspaceId
    readonly path: string
    readonly title: string
    readonly sessionIds: readonly SessionId[]
    readonly createdAt: string
    readonly updatedAt: string
  }

  export type SessionActivityKind = 'turn' | 'subagent' | 'job' | 'schedule' | (string & {})
  export interface SessionActivityItem {
    readonly id: string
    readonly label?: string
  }
  export type SessionActivityKindMap = Record<string, readonly SessionActivityItem[]>
  export interface SessionActivity {
    readonly kind: SessionActivityKind
    readonly items?: readonly SessionActivityItem[]
  }

  /** Immutable Client Workspace state. */
  export interface WorkspaceSnapshot {
    readonly items: readonly WorkspaceView[]
    readonly archivedSessionIds: readonly SessionId[]
    readonly pinnedSessionIds: readonly SessionId[]
    readonly state: 'idle' | 'loading' | 'error'
    readonly phase: 'pending' | 'ready'
    readonly error: unknown
  }

  export interface WorkspaceSource {
    subscribe(listener: () => void): () => void
    getSnapshot(): WorkspaceSnapshot
  }

  export class WorkspaceCreateError extends Error {
    readonly rpcError: { code: string; message: string; details?: unknown }
  }
  export class WorkspaceArchiveError extends Error {
    readonly rpcError: { code: string; message: string; details?: unknown }
  }

  export interface IWorkspaces {
    readonly list: WorkspaceSource
    create(input: { path: string }): Promise<WorkspaceView>
    initializeDefault(signal?: AbortSignal): Promise<WorkspaceView | undefined>
    rename(workspaceId: WorkspaceId, title: string): Promise<WorkspaceView>
    delete(workspaceId: WorkspaceId): Promise<void>
    insertBefore(workspaceId: WorkspaceId, beforeWorkspaceId?: WorkspaceId): Promise<void>
    archiveSession(sessionId: SessionId, options?: { readonly stopActivity?: boolean }): Promise<void>
    unarchiveSession(sessionId: SessionId): Promise<void>
    archiveAllSessions(workspaceId: WorkspaceId): Promise<readonly SessionId[]>
    pinSession(sessionId: SessionId): Promise<void>
    unpinSession(sessionId: SessionId): Promise<void>
    insertSessionBefore(workspaceId: WorkspaceId, sessionId: SessionId, beforeSessionId?: SessionId): Promise<WorkspaceView>
  }
}
