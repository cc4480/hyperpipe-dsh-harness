// Host seam (Agent AR, Phase 3): declaration merges the ui-workspace clone's
// own plugin entry would have contributed in the monorepo (its client/index.ts
// is host-replaced and excluded), plus the members of already-declared
// framework modules that only this clone consumes. Shapes follow the alpha.4
// packages' own declarations; all runtime values come from the host binding.

import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { SubagentAddress } from '@deepseek-ai/dsh-subagent/client'
import type { WorkspaceKey } from '../workspace/src/client/locales.ts'
import type { EmptyWorkspaceOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'

declare module '@deepseek-ai/dsh-api-session-controller/client' {
  export interface SessionSearchResultItem {
    sessionId: SessionId
    snippet: string
  }
  export type SessionTarget = SessionId | SubagentAddress
  export interface SessionReference {
    readonly sessionId: SessionId
    readonly binding: unknown
    readonly ready: Promise<unknown>
    release(): void
  }
  export class SessionForkError extends Error {
    readonly rpcError: { code: string; message: string; details?: unknown }
  }
  export class SessionCreateError extends Error {
    readonly rpcError: { code: string; message: string; details?: unknown }
  }
  export interface ISessions {
    readonly list: {
      subscribe(listener: () => void): () => void
      getSnapshot(): import('@deepseek-ai/dsh-api-session-controller/client').SessionListState
    }
    binding(sessionId: SessionId): { session: { projections: { faceOf(name: string): { getSnapshot(): unknown } } } } | undefined
    create(request: unknown): Promise<SessionId>
    fork(request: {
      sessionId?: SessionId
      increaseTitle?: boolean
      onCreated?: (childId: SessionId) => void
      allowMigration?: boolean
      atSeq?: number
      [key: string]: unknown
    }): Promise<SessionId>
    refreshProjections(sessionId: SessionId): Promise<void>
    retain(target: SessionTarget, options?: unknown): SessionReference
    subagentAddress(sessionId: SessionId): SubagentAddress
    [key: string]: any
  }
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    shortcuts: {
      register(
        command: import('@deepseek-ai/dsh-client-shortcuts/client').ShortcutCommand,
      ): () => void
    }
    remoteAccess: {
      source(...args: any[]): { getSnapshot(): any }
      whenAccess(...args: any[]): any
      [key: string]: any
    }
    layout: {
      panelInfo: { getSnapshot(): { activePanelId: string | null } }
      beginNavigation(...args: any[]): any
      selectPanel(...args: any[]): any
      [key: string]: any
    }
  }
}

declare module '@deepseek-ai/dsh-api-remotes/client' {
  export interface RemoteHostFacts {
    readonly home: string
    readonly [key: string]: unknown
  }
  export interface DirectoryListing {
    readonly [key: string]: unknown
  }
  export interface RemoteFailure {
    readonly code: string
    readonly message: string
    readonly details?: unknown
  }
  export interface ClientRemote {
    readonly [key: string]: any
  }
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    workspace: WorkspaceKey
  }
  interface GlobalStandardProps {
    usePanelInfo: import('@deepseek-ai/dsh-client-store').SnapshotSelectorHook<any>
    useContextMenu: () => {
      getTriggerProps: (
        target: unknown,
        options?: {
          onKeyDown?: (event: {
            target: unknown
            currentTarget: unknown
            key: string
            altKey: boolean
            ctrlKey: boolean
            metaKey: boolean
            shiftKey: boolean
            preventDefault(): void
          }) => void
          [key: string]: unknown
        },
        openerId?: string,
      ) => Record<string, unknown>
    }
    useContextMenuOpener: <T>(selector: (opener: string | null) => T) => T
    useWorkspaceAccess: (workspaceId: string, action: any) => boolean
  }
  interface SlotMap {
    'sidebar.workspaces': {
      kind: 'single'
      scope: 'root'
      owner: {
        readonly wide: boolean
        readonly expandSidebar: () => void
        readonly useSectionScroller: () => { bindScrollerRef: (...args: any[]) => void }
      }
    }
    'conversation.hero.workspace': { kind: 'single'; scope: 'root'; owner: EmptyWorkspaceOwnerProps }
    'shell.overlay': { kind: 'single'; scope: 'root'; owner: Record<string, never> }
    'contextMenu.content': {
      kind: 'single'
      scope: 'root'
      owner: {
        readonly target: { readonly kind: string; readonly value: any }
        readonly dismiss: () => void
      }
    }
  }
  interface SlotFactoryMap {
    'contextMenu.button': {
      scope: 'root'
      props: {
        readonly target: { readonly kind: string; readonly value: any }
        readonly label: string
        readonly size?: string
        readonly opener: string
      }
      inject: Record<string, never>
    }
  }
  export type SnapshotSelectorHook<S> = import('@deepseek-ai/dsh-client-store').SnapshotSelectorHook<S>
}
