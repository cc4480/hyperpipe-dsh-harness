// Host adapter binding for the cloned Trajectory view: the Anything-app
// equivalent of ui-trajectory's client/index.ts apply() + the
// ui-conversation binding it rides on. The cloned register* functions are
// called with a minimal ctx that collects their Definitions and supplies
// the two pure prompt inspectors (vendored verbatim in ./inspect-*.ts);
// events come from the app's session/page RPC; assembly runs the batch
// port of the original assembler (./assembler.ts) and the cloned
// TrajectorySnapshotBuilder.
import { useResourceNone } from "../resource-seam";
import { useSyncExternalStore } from 'react'
import type { ComponentType, FC, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Context } from '../trajectory/contract/cordis.d.ts'
import type {
  ConversationNodeDefinition,
} from '../trajectory/contract/conversation.d.ts'
import type { ImageAttachmentRef } from '../trajectory/contract/attachment.d.ts'
import type {
  ObservableSnapshot, SnapshotSelectorHook, SnapshotStore,
} from '../trajectory/seam/store.ts'
import type { SessionEventLikeEntry, SessionSnapshot } from '../trajectory/contract/services.d.ts'
import type { SessionEvent } from '../trajectory/contract/session.d.ts'
import type { UseSessions, UseSessionRetainInfo } from '../trajectory/contract/ui-session.d.ts'
import type { WorkspaceSnapshot } from '../trajectory/contract/workspace.d.ts'
import type { SessionStatus, SessionStatusSnapshot, UseSessionStatus } from '@deepseek-ai/dsh-client-ui-session-status/client'

/* Contract-gap types the clone's services.d.ts references without declaring
 * (same class of gap as ToolSchema in inspect-request-prompt.ts), vendored
 * verbatim from the monorepo:
 * - RemoteEndpoint: packages/api/remote-access/src/client/mount.ts —
 *   Extract<keyof TypertRemoteMap, string>; the endpoint key set is not
 *   carried by the clone contract, so the seam keeps it as string.
 * - UseProjection + SessionProjectionMap: packages/api/session-controller/
 *   src/client/sessions/projection-store.ts and packages/session/
 *   session-projection/src/types.ts (the map is declaration-merged by
 *   projection providers; this host mounts none).
 * - SessionSummary / SessionListState: packages/api/session-controller/
 *   src/client/sessions/service.ts + manager.ts (phase). */
export type RemoteEndpoint = string
export interface SessionProjectionMap {}
export type UseProjection = {
  <K extends Extract<keyof SessionProjectionMap, string>>(key: K): SessionProjectionMap[K] | undefined
  <K extends Extract<keyof SessionProjectionMap, string>, S>(
    key: K,
    selector: (value: SessionProjectionMap[K] | undefined) => S,
    eq?: (a: S, b: S) => boolean,
  ): S
}
export interface SessionSummary {
  id: SessionId
  title?: string
  displayTitle: string
  cwd?: string
  parentId?: SessionId
  origin?: string
  formatStatus?: string
  running: boolean
  readonly retainedBy: Readonly<Partial<Record<string, number>>>
  blank: boolean
  updatedAt: number
}
export interface SessionListState {
  ids: SessionId[]
  byId: Record<SessionId, SessionSummary>
  phase: 'pending' | 'ready'
  projectionsBySession: Readonly<Record<SessionId, unknown>>
}
import type {
  ConversationSnapshot, ConversationViewSnapshotStore, InputActions, InputState,
  UseConversation,
} from '../trajectory/contract/conversation.d.ts'
import type { SessionId } from '../trajectory/contract/session.d.ts'
import {
  EMPTY_TRAJECTORY_SNAPSHOT, trajectoryViewDefinition,
} from '../trajectory/client/trajectory-snapshot-builder.ts'
import type { TrajectorySnapshot } from '../trajectory/client/trajectory-contract.ts'
import { registerTrajectoryAssistantDefinition } from '../trajectory/client/trajectory-assistant-definition.ts'
import { registerTrajectoryCompactionDefinitions } from '../trajectory/client/trajectory-compaction-definition.ts'
import { registerTrajectoryMessageDefinitions } from '../trajectory/client/trajectory-message-definitions.ts'
import { registerTrajectoryRequestHeaderDefinition } from '../trajectory/client/trajectory-request-header-definition.ts'
import { registerTrajectoryToolDefinition } from '../trajectory/client/trajectory-tool-definition.ts'
import { createTrajectoryDurationStore } from '../trajectory/client/duration-store.ts'
import { createTrajectoryStringWrappingStore } from '../trajectory/client/string-wrapping-store.ts'
import { createToolResultWatcher, type WatchToolResult } from '../trajectory/client/watch-tool-result.ts'
import { en, type TrajectoryKey } from '../trajectory/client/locales.ts'
import { TrajectoryAssembler } from './assembler.ts'
import { inspectSystemPrompt } from './inspect-system-prompt.ts'
import { inspectRequestPrompt } from './inspect-request-prompt.ts'
import { createTrajectoryRemote, harnessRpc } from './remote.ts'

/** Messages per session/page request (the host's page size for this adapter). */
export const TRAJECTORY_PAGE_MESSAGES = 30

/* ------------------------------------------------------------------ */
/* Small observable source with the seam store's shape.                */
/* ------------------------------------------------------------------ */

export interface Source<T> extends ObservableSnapshot<T> {
  set(next: T): void
}

export function createSource<T>(initial: T): Source<T> {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => state,
    subscribe: (fn) => {
      listeners.add(fn)
      return () => { listeners.delete(fn) }
    },
    set: (next) => {
      if (next === state) return
      state = next
      for (const fn of [...listeners]) fn()
    },
  }
}

/**
 * Build a SnapshotSelectorHook over one observable source: the React shape
 * of @deepseek-ai/dsh-client-store's selector hooks (useSyncExternalStore
 * with a memoized selection; `eq` keeps the previous selection reference
 * when it judges the new one equal).
 */
export function selectorHook<T>(source: ObservableSnapshot<T>): SnapshotSelectorHook<T> {
  return <S>(sel: (s: T) => S, eq?: (a: S, b: S) => boolean): S => {
    let lastSource: T | undefined
    let lastSelection: S | undefined
    const getSelection = (): S => {
      const snapshot = source.getSnapshot()
      if (snapshot !== lastSource) {
        const next = sel(snapshot)
        if (lastSelection === undefined || eq === undefined || !eq(lastSelection, next)) {
          lastSelection = next
        }
        lastSource = snapshot
      }
      return lastSelection as S
    }
    return useSyncExternalStore(source.subscribe, getSelection, getSelection)
  }
}

/* ------------------------------------------------------------------ */
/* Translator bound to the cloned 'trajectory' locale namespace.       */
/* The app's UI language is English; interpolation follows the cloned  */
/* dictionaries' {name} placeholders, with .one/.other plural keys.    */
/* ------------------------------------------------------------------ */

export type TrajectoryTranslate = (
  key: TrajectoryKey | string,
  params?: Record<string, unknown>,
) => string

export const trajectoryT: TrajectoryTranslate = (key, params) => {
  const dict = en as Record<string, string>
  let template = dict[key]
  const count = typeof params?.count === 'number' ? params.count : undefined
  if (template === undefined && count !== undefined) {
    template = dict[`${key}.${count === 1 ? 'one' : 'other'}`] ?? dict[`${key}.other`]
  }
  if (template === undefined) return key
  return template.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
    params !== undefined && name in params ? String(params[name]) : whole)
}

/* ------------------------------------------------------------------ */
/* Definition collection: the clone's own register functions, called   */
/* in client/index.ts apply() order against a collecting ctx.          */
/* ------------------------------------------------------------------ */

let collectedDefinitions: readonly ConversationNodeDefinition[] | undefined

export function trajectoryDefinitions(): readonly ConversationNodeDefinition[] {
  if (collectedDefinitions !== undefined) return collectedDefinitions
  const definitions: ConversationNodeDefinition[] = []
  const ctx = {
    uiConversation: {
      events: {
        register: (definition: ConversationNodeDefinition): void => {
          definitions.push(definition)
        },
      },
      views: { register: (): void => {} },
      inspectSystemPrompt,
      inspectRequestPrompt,
    },
  }
  const pluginCtx = ctx as unknown as Context
  registerTrajectoryMessageDefinitions(pluginCtx)
  registerTrajectoryRequestHeaderDefinition(pluginCtx)
  registerTrajectoryAssistantDefinition(pluginCtx)
  registerTrajectoryToolDefinition(pluginCtx)
  registerTrajectoryCompactionDefinitions(pluginCtx)
  collectedDefinitions = definitions
  return definitions
}

/* ------------------------------------------------------------------ */
/* Plugin-lifetime preference stores (client/index.ts creates these    */
/* once per plugin lifecycle; the same singletons serve every view).   */
/* ------------------------------------------------------------------ */

export const trajectoryDurationStore: SnapshotStore<boolean> = createTrajectoryDurationStore()
export const trajectoryStringWrappingStore: SnapshotStore<boolean> = createTrajectoryStringWrappingStore()

/* ------------------------------------------------------------------ */
/* Session snapshot the cloned view samples through useSession: the    */
/* session-controller's SessionSnapshot shape (contract/services.d.ts) */
/* with the fields this read-only history binding can truthfully       */
/* report. The view itself only reads openState / loadingOlder /       */
/* hasMore; the remaining fields describe a binding with no live       */
/* prompt machinery attached (no pending submissions, no prompt        */
/* attempts, not running, not removed).                                */
/* ------------------------------------------------------------------ */

export type HostSessionSnapshot = SessionSnapshot

interface PageResult {
  readonly cursor: number
  readonly records: readonly { readonly type: string; readonly event: SessionEvent }[]
  readonly hasMore: boolean
}

/** One Session's Trajectory binding: paging + assembly + view sources. */
/* ------------------------------------------------------------------ */
/* Session standard props (ui-session / ui-conversation augmentations  */
/* of SessionStandardProps): every conversation view receives them;    */
/* the Trajectory view itself reads only sessionId from the set. Each  */
/* value below is this host's truthful answer:                         */
/* - sessionId: the bound Session.                                     */
/* - useProjection: this host mounts no projection unit and            */
/*   session/page carries no projection frames, so every key reads     */
/*   undefined — the contract's documented "capability absent" value.  */
/* - useAccess: the app's RPC proxy serves the app's own user with no  */
/*   per-endpoint grants, so every action is permitted.                */
/* - useConversation: the conversation snapshot whose views store      */
/*   serves the binding's live Trajectory snapshot under its           */
/*   registered target name; no other view targets are active.         */
/* - useInput / inputActions: the Trajectory pane has no composer      */
/*   input machine. The state is the untouched-composer value; the     */
/*   actions throw loudly rather than fake an edit.                    */
/* ------------------------------------------------------------------ */

const EMPTY_INPUT_STATE: InputState = {
  draft: '',
  attachmentIds: [],
  draftRev: 0,
  phase: 'plain',
  occurrences: [],
  queue: [],
}

function unavailableInputAction(name: string): never {
  throw new Error(`trajectory host: input action "${name}" called, but the Trajectory pane has no composer input machine`)
}

const UNAVAILABLE_INPUT_ACTIONS: InputActions = {
  insertQuote: () => unavailableInputAction('insertQuote'),
  captureInsertion: () => unavailableInputAction('captureInsertion'),
  insertText: () => unavailableInputAction('insertText'),
  setDraft: () => unavailableInputAction('setDraft'),
  persistDraft: () => unavailableInputAction('persistDraft'),
  addAttachments: () => unavailableInputAction('addAttachments'),
  removeAttachment: () => unavailableInputAction('removeAttachment'),
  pruneAttachments: () => unavailableInputAction('pruneAttachments'),
  submit: () => unavailableInputAction('submit'),
}

/* Seat completion (Agent AM, 2026-12-08): the standard kit's responsive members, which the seat clones' PropsRuntime picks from the same SessionStandardProps this binding assembles. This host is a desktop surface: not mobile, no media-query variance, and the document portal is the body portal. */
const HostDocumentPortal: FC<{
      readonly children?: ReactNode;
      readonly onKeyDown?: (event: KeyboardEvent) => void;
      readonly onKeyDownCapture?: (event: KeyboardEvent) => void;
    }> = ({ children }) => createPortal(children, document.body)

const useProjectionAbsent: UseProjection = ((key: string, selector?: (value: undefined) => unknown) =>
  selector !== undefined ? selector(undefined) : undefined) as UseProjection

/* ------------------------------------------------------------------ */
/* Global standard props (GlobalStandardProps):                      */
/* - useSessions: the real gateway session list (the same             */
/*   `session/list` RPC the app's own SessionsPanel uses), mapped to   */
/*   the SessionListState shape; displayTitle follows the contract's   */
/*   fallback (durable title, then project basename, then session id). */
/* - useSessionRetainInfo: retain info is unavailable in this host —   */
/*   undefined is the contract's documented absence value.             */
/* - useSessionAccess: no per-endpoint grants in this host → true.     */
/* - useWorkspaces: the workspace registry is never loaded by this     */
/*   pane; the snapshot stays phase 'pending' with no items rather     */
/*   than claiming a loaded-but-empty registry.                        */
/* ------------------------------------------------------------------ */

const sessionsSource = createSource<SessionListState>({
  ids: [], byId: {}, phase: 'pending', projectionsBySession: {},
})

interface SessionListItem {
  readonly sessionId: string
  readonly updatedAt?: number
  readonly running?: boolean
  readonly blank?: boolean
  readonly cwd?: string
  readonly formatStatus?: string
  readonly projections?: unknown
}

export async function refreshSessionList(): Promise<void> {
  const result = await harnessRpc<{ items?: SessionListItem[] }>('session/list', { _request: {} })
  if (!result.ok) {
    console.warn('trajectory: session/list failed:', result.error)
    return
  }
  const items = result.value.items ?? []
  const ids: SessionId[] = []
  const byId: Record<SessionId, SessionSummary> = {}
  const projectionsBySession: Record<SessionId, unknown> = {}
  const statuses = new Map<SessionId, SessionStatus>()
  for (const item of items) {
    const id = item.sessionId as SessionId
    ids.push(id)
    const base = item.cwd !== undefined ? item.cwd.split('/').filter(Boolean).pop() : undefined
    byId[id] = {
      id,
      displayTitle: base ?? item.sessionId,
      cwd: item.cwd,
      formatStatus: item.formatStatus,
      running: item.running ?? false,
      retainedBy: {},
      blank: item.blank ?? false,
      updatedAt: item.updatedAt ?? 0,
    }
    if (item.projections !== undefined) projectionsBySession[id] = item.projections
    statuses.set(id, { running: item.running ?? false, pendingInteraction: undefined, completionUnread: false, completionFailed: false })
  }
  statusSource.set(statuses)
  sessionsSource.set({ ids, byId, phase: 'ready', projectionsBySession })
}

const statusSource = createSource<SessionStatusSnapshot>(new Map())

const workspacesSource = createSource<WorkspaceSnapshot>({
  items: [], archivedSessionIds: [], pinnedSessionIds: [], state: 'idle', phase: 'pending', error: null,
})

const useSessionRetainInfoImpl: UseSessionRetainInfo = ((
  a?: unknown,
  b?: unknown,
) => {
  const selector = typeof a === 'function'
    ? (a as (value: undefined) => unknown)
    : typeof b === 'function'
      ? (b as (value: undefined) => unknown)
      : undefined
  return selector !== undefined ? selector(undefined) : undefined
}) as UseSessionRetainInfo

export function trajectoryGlobalProps(): {
  useSessions: UseSessions
  useSessionRetainInfo: UseSessionRetainInfo
  useSessionAccess: (sessionId: SessionId, action: RemoteEndpoint) => boolean
  useWorkspaces: SnapshotSelectorHook<WorkspaceSnapshot>
  useSessionStatus: UseSessionStatus
  useResource: typeof useResourceNone
} {
  return {
    useSessions: selectorHook(sessionsSource) as UseSessions,
    useSessionRetainInfo: useSessionRetainInfoImpl,
    useSessionAccess: () => true,
    useWorkspaces: selectorHook(workspacesSource),
    useSessionStatus: selectorHook(statusSource) as UseSessionStatus,
    useResource: useResourceNone,
  }
}

export class TrajectoryBinding {
  readonly sessionId: SessionId
  readonly session: Source<HostSessionSnapshot>
  readonly trajectory: Source<TrajectorySnapshot>
  readonly conversation: Source<ConversationSnapshot>
  readonly input: Source<InputState>
  readonly watchToolResult: WatchToolResult
  private readonly assembler: TrajectoryAssembler
  private readonly builder: ReturnType<typeof trajectoryViewDefinition.create>
  private entries: SessionEventLikeEntry[] = []
  private hasMore = false
  private historyWasPartial = false
  private opening: Promise<void> | undefined
  private loadingOlder = false
  private readonly imageCache = new Map<string, Promise<string>>()
  private readonly imagePeek = new Map<string, string>()

  private snapshot(state: Partial<SessionSnapshot>): SessionSnapshot {
    return {
      sessionId: this.sessionId,
      pendingSubmissions: [],
      running: false,
      subagent: null,
      removed: false,
      openState: 'cold',
      openError: null,
      hasMore: false,
      historyWasPartial: this.historyWasPartial,
      loadingOlder: false,
      historyLoadStatus: 'idle',
      promptError: null,
      blank: this.entries.length === 0,
      lastAgentError: null,
      promptAttempted: false,
      awaitingFirstTurn: false,
      ...state,
    }
  }

  constructor(sessionId: SessionId) {
    this.sessionId = sessionId
    this.session = createSource<HostSessionSnapshot>(this.snapshot({}))
    this.trajectory = createSource<TrajectorySnapshot>(EMPTY_TRAJECTORY_SNAPSHOT)
    const views: ConversationViewSnapshotStore = {
      get: (target: string) =>
        (target === 'trajectory' ? this.trajectory.getSnapshot() : undefined) as never,
      grouped: () => undefined,
    }
    this.conversation = createSource<ConversationSnapshot>({
      views, activeTargets: new Set<string>(),
    })
    this.input = createSource<InputState>(EMPTY_INPUT_STATE)
    this.assembler = new TrajectoryAssembler(trajectoryDefinitions())
    this.builder = trajectoryViewDefinition.create()
    this.watchToolResult = createToolResultWatcher(
      createTrajectoryRemote(),
      sessionId,
      (error) => { console.warn('live tool result unavailable:', error) },
    )
  }

  /** Load the newest page and assemble it. Idempotent while in flight. */
  open(): void {
    if (this.opening !== undefined) return
    this.opening = this.loadInitial()
  }

  private async loadInitial(): Promise<void> {
    this.session.set(this.snapshot({ openState: 'loading', historyLoadStatus: 'loading' }))
    const result = await harnessRpc<PageResult>('session/page', {
      request: {
        address: { kind: 'session', sessionId: this.sessionId },
        maxMessages: TRAJECTORY_PAGE_MESSAGES,
      },
    })
    if (!result.ok) {
      this.session.set(this.snapshot({ openState: 'error', historyLoadStatus: 'error' }))
      console.warn('trajectory: session/page failed:', result.error)
      return
    }
    this.entries = result.value.records
      .filter(record => record.type === 'event')
      .map((record): SessionEventLikeEntry => ({ type: 'event', event: record.event }))
    this.hasMore = result.value.hasMore
    if (this.hasMore) this.historyWasPartial = true
    this.reassemble()
    this.session.set(this.snapshot({ openState: 'open', hasMore: this.hasMore }))
  }

  /**
   * Page older history in and reassemble; mirrors client/index.ts's
   * loadOlder contract (resolves true when the snapshot changed).
   */
  async loadOlder(): Promise<boolean> {
    if (this.loadingOlder || !this.hasMore || this.entries.length === 0) return false
    const before = this.trajectory.getSnapshot()
    this.loadingOlder = true
    this.session.set(this.snapshot({
      openState: this.session.getSnapshot().openState,
      loadingOlder: true, hasMore: this.hasMore, historyLoadStatus: 'loading',
    }))
    try {
      const firstSeq = this.entries[0]?.event.seq
      const result = await harnessRpc<PageResult>('session/page', {
        request: {
          address: { kind: 'session', sessionId: this.sessionId },
          maxMessages: TRAJECTORY_PAGE_MESSAGES,
          ...(firstSeq === undefined ? {} : { beforeSeq: firstSeq }),
        },
      })
      if (!result.ok) {
        console.warn('trajectory: loadOlder page failed:', result.error)
        return false
      }
      const older = result.value.records
        .filter(record => record.type === 'event')
        .map((record): SessionEventLikeEntry => ({ type: 'event', event: record.event }))
      const known = new Set(this.entries.map(entry => entry.event.seq))
      const fresh = older.filter(entry => !known.has(entry.event.seq))
      if (fresh.length > 0) {
        this.entries = [...fresh, ...this.entries]
          .sort((left, right) => left.event.seq - right.event.seq)
      }
      this.hasMore = result.value.hasMore
      this.reassemble()
      this.session.set(this.snapshot({
        openState: this.session.getSnapshot().openState, hasMore: this.hasMore,
      }))
      return this.trajectory.getSnapshot() !== before
    } finally {
      this.loadingOlder = false
      if (this.session.getSnapshot().loadingOlder) {
        this.session.set(this.snapshot({
          openState: this.session.getSnapshot().openState, hasMore: this.hasMore,
        }))
      }
    }
  }

  /** The session standard props every conversation view receives. */
  standardProps(): {
    sessionId: SessionId
    useProjection: UseProjection
    useAccess: (action: RemoteEndpoint) => boolean
    useConversation: UseConversation
    useInput: SnapshotSelectorHook<InputState>
    inputActions: InputActions
    useMobile: () => boolean
    useMediaQuery: (query: string) => boolean
    useDocumentPortal: () => FC<{
      readonly children?: ReactNode;
      readonly onKeyDown?: (event: KeyboardEvent) => void;
      readonly onKeyDownCapture?: (event: KeyboardEvent) => void;
    }>
  } {
    return {
      sessionId: this.sessionId,
      useProjection: useProjectionAbsent,
      useAccess: () => true,
      useConversation: selectorHook(this.conversation),
      useInput: selectorHook(this.input),
      inputActions: UNAVAILABLE_INPUT_ACTIONS,
      useMobile: () => false,
      useMediaQuery: () => false,
      useDocumentPortal: () => HostDocumentPortal,
    }
  }

  private reassemble(): void {
    const { nodes, timeline } = this.assembler.replaceWindow(this.entries, this.hasMore)
    const snapshot = this.builder.replace({
      nodes: nodes as unknown as Parameters<typeof this.builder.replace>[0]['nodes'],
      timeline,
      changedTurns: [],
    })
    this.trajectory.set(snapshot)
  }

  /**
   * Resolve one durable image attachment to a browser URL, mirroring
   * ui-conversation's HistoricalImageCache: bytes come from the Session's
   * own `session/attachment` remote (base64 over the RPC proxy) and are
   * exposed as a data URL (the cache's own fallback form). peek() returns
   * the already-resolved URL without starting a read.
   */
  readonly loadImage = Object.assign(
    (attachment: ImageAttachmentRef): Promise<string> => {
      const key = attachment.attachmentId
      let pending = this.imageCache.get(key)
      if (pending === undefined) {
        pending = (async () => {
          const result = await harnessRpc<{
            attachment: ImageAttachmentRef & { mediaType?: string }
            data: string
          }>('session/attachment', { sessionId: this.sessionId, attachment })
          if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`)
          const mediaType = result.value.attachment.mediaType ?? attachment.mediaType ?? 'image/png'
          const url = `data:${mediaType};base64,${result.value.data}`
          this.imagePeek.set(key, url)
          return url
        })()
        this.imageCache.set(key, pending)
      }
      return pending
    },
    {
      peek: (attachment: ImageAttachmentRef): string | undefined =>
        this.imagePeek.get(attachment.attachmentId),
    },
  )
}

/* ------------------------------------------------------------------ */
/* Bindings are kept per Session id for the page's lifetime, matching  */
/* the WeakMap-keyed sources in client/index.ts apply().               */
/* ------------------------------------------------------------------ */

const bindings = new Map<string, TrajectoryBinding>()

export function trajectoryBinding(sessionId: string): TrajectoryBinding {
  let binding = bindings.get(sessionId)
  if (binding === undefined) {
    binding = new TrajectoryBinding(sessionId as SessionId)
    bindings.set(sessionId, binding)
  }
  return binding
}

/* ------------------------------------------------------------------ */
/* Developer Tools gate (alpha.4 conversation.view behavior): the      */
/* Trajectory tab exists only while Developer Tools is enabled. The    */
/* setting is the harness `ui-settings` namespace's `enabled` field    */
/* (schema default true), read through settings/describe — the same    */
/* document the harness Settings UI writes. Until a value is known     */
/* the tab stays hidden, matching the client preference's             */
/* `value?.enabled ?? false` read in ui-settings.                      */
/* ------------------------------------------------------------------ */

let developerToolsCache: boolean | undefined
let developerToolsPending: Promise<boolean> | undefined
const developerToolsListeners = new Set<() => void>()

export function developerToolsEnabledSnapshot(): boolean {
  return developerToolsCache ?? false
}

export function subscribeDeveloperTools(fn: () => void): () => void {
  developerToolsListeners.add(fn)
  if (developerToolsCache === undefined && developerToolsPending === undefined) {
    developerToolsPending = (async () => {
      let enabled = true
      try {
        const result = await harnessRpc<{
          namespaces: readonly {
            ns: string
            value?: { enabled?: unknown } | null
          }[]
        }>('settings/describe', {})
        if (result.ok) {
          const entry = result.value.namespaces.find(ns => ns.ns === 'ui-settings')
          if (entry !== undefined && typeof entry.value?.enabled === 'boolean') {
            enabled = entry.value.enabled
          }
        }
      } catch {
        /* keep the schema default */
      }
      developerToolsCache = enabled
      for (const fn of [...developerToolsListeners]) fn()
      return enabled
    })()
  }
  return () => { developerToolsListeners.delete(fn) }
}

/** React read of the Developer Tools gate. */
export function useDeveloperToolsEnabled(): boolean {
  return useSyncExternalStore(
    subscribeDeveloperTools,
    developerToolsEnabledSnapshot,
    developerToolsEnabledSnapshot,
  )
}
