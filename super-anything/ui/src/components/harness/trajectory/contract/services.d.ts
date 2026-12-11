// Type contract for the session-controller / gateway client surface the
// trajectory clone consumes (`dsh-api-session-controller/client`,
// `dsh-api-gateway/client`). Regenerated wholesale from the alpha.4 monorepo
// (packages/api/session-controller/src/client/contract/*.ts,
// packages/api/gateway/src/client/index.ts,
// packages/api/remote-access/src/client/index.ts): exported type declarations
// verbatim. The TypertClientRemote base (from the typert RPC runtime, not a
// contract file) is declared from the clone's call sites in
// client/watch-tool-result.ts — flagged, stage-2 seam.
import type { SessionEvent } from './session.d.ts'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { JsonValue } from './util-values.d.ts'
import type { SessionToolResultRequest, SessionToolResultValue } from '../types.ts'


/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Client-only live chunk presentation; `seq` orders the transient row between durable Session seqs. */
export interface AssistantLiveChunkEvent {
  readonly type: 'assistant/live-chunk'
  readonly seq: number
  readonly time: number
  readonly data: {
    readonly attemptId: LlmAttemptId
    readonly turn: number
    readonly step: number
    readonly chunk: StreamChunk
  }
}

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Current durable Session event or one client-only live chunk presentation. */
export type SessionEventLike = SessionEvent | AssistantLiveChunkEvent

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Client history entry retaining its coarse transport discriminator. */
export type SessionEventLikeEntry =
  | { readonly type: 'event'; readonly event: SessionEvent }
  | { readonly type: 'transient'; readonly event: AssistantLiveChunkEvent }

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Scalar live entry accepted by append-only Client paths. */
export type SessionLiveEventEntry = Extract<SessionEventLikeEntry, { readonly type: 'event' }>

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Durable Assistant event that atomically supersedes one attempt's transient rows. */
export interface SessionAssistantSettlementEntry {
  readonly type: 'event'
  readonly event: SessionEvent<'assistant/message'> | SessionEvent<'assistant/attempt'>
}

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Client-only Assistant frame admitted outside durable cursor algebra. */
export type SessionTransientEventEntry = Extract<SessionEventLikeEntry, { readonly type: 'transient' }>

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Exact delta that produced the latest event-window revision. */
export type SessionEventChange =
  | { readonly kind: 'replace'; readonly entries: readonly SessionEventLikeEntry[] }
  | { readonly kind: 'prepend'; readonly entries: readonly SessionEventLikeEntry[] }
  | { readonly kind: 'append'; readonly entries: readonly SessionEventLikeEntry[] }
  | {
    readonly kind: 'settle-assistant'
    readonly attemptId: LlmAttemptId
    readonly entry?: SessionAssistantSettlementEntry
  }

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Current contiguous event window and its latest synchronous delta. */
export interface SessionEventWindow {
  readonly entries: readonly SessionEventLikeEntry[]
  readonly hasMore: boolean
  readonly revision: number
  readonly change: SessionEventChange
}

/* verbatim from packages/api/session-controller/src/client/contract/events.ts */
/** Conversation-facing event source exposed by one Session binding. */
export type SessionEventSource = ObservableSnapshot<SessionEventWindow>

/* verbatim from packages/api/session-controller/src/client/contract/sessions.ts */
/** Known Session identity or durable direct-parent subagent address; an address owns no lifetime. */
export type SessionTarget = SessionId | SubagentAddress

/* verbatim from packages/api/session-controller/src/client/contract/sessions.ts */
/** One independent use of an exact Client generation, without Host Agent ownership. */
export interface SessionReference extends Disposable {
  readonly sessionId: SessionId
  /** Shared binding; access fails after reference release or generation disposal. */
  readonly binding: SessionBinding
  /** This reference's cancellable wait for the shared initial `Session.open()` attempt to settle. */
  readonly ready: Promise<SessionBinding>
  /** Release once; the final reference starts local scope and history teardown. */
  release(): void
}

/* verbatim from packages/api/session-controller/src/client/contract/sessions.ts */
/** Consumer identity, retained facets, and optional cancellation of one acquisition waiter. */
export interface SessionRetainOptions {
  readonly source: SessionReferenceSource
  /**
   * Whether this reference keeps the Session's own event connection and the event window it keeps current, so a
   * return shows the data at once. Defaults to `true`; `false` keeps only the Session object and its local state,
   * such as the composer draft. This is not the page's transport connection.
   */
  readonly connection?: boolean | undefined
  /**
   * Owner-declared facets this reference keeps computing over the Session's data; an absent key is not computed.
   * The set is fixed for the reference's lifetime.
   */
  readonly facets?: Readonly<Partial<Record<SessionRetainFacet, true>>> | undefined
  readonly signal?: AbortSignal | undefined
}

/* verbatim from packages/api/session-controller/src/client/contract/sessions.ts */
/** Local ownership counts, independent of catalog membership and never persisted. */
export interface SessionRetainInfo {
  readonly referenceCount: number
  /** Positive source counts only; a source without references is absent. */
  readonly retainedBy: Readonly<Partial<Record<SessionReferenceSource, number>>>
  /**
   * Positive counts of references retaining each facet; absent while no reference retains any facet.
   * Owners read their facet here, for example `(info.retainedFacets?.conversation ?? 0) > 0`.
   */
  readonly retainedFacets?: Readonly<Partial<Record<SessionRetainFacet, number>>>
  /** Positive count of references keeping the event connection; absent while none does. */
  readonly connectionCount?: number
}

/* verbatim from packages/api/session-controller/src/client/contract/sessions.ts */
/** The sessions-service face injected as `ctx.sessions`. */
export interface ISessions {
  /** Host catalog and local reference-source counts; navigation belongs to view owners. */
  readonly list: ObservableSnapshot<SessionListState>
  /**
   * Retain an exact Client generation and start its shared initial history opening.
   * @param target - known identity or durable direct-parent address.
   * @param options - required consumer source and optional independent waiter cancellation.
   * @returns an owned reference immediately; await `reference.ready` when the initial open attempt must settle first.
   */
  retain(target: SessionTarget, options: SessionRetainOptions): SessionReference
  /**
   * Hold one reference through callback settlement, including synchronous and asynchronous failures.
   * @param target - Session to acquire.
   * @param options - source and acquisition cancellation.
   * @param operation - callback using the reference only until its returned value or Promise settles.
   * @returns the callback result after release; acquisition and callback failures propagate unchanged.
   */
  using<T>(target: SessionTarget, options: SessionRetainOptions, operation: (reference: SessionReference) => T | Promise<T>): Promise<T>
  /**
   * Observe local reference counts without retaining, creating a scope, or opening history.
   * The returned source keeps stable identity across same-id generations and remains allocated
   * until the Client root is disposed, even after its final subscriber leaves.
   * @param id - explicit Session identity; Host existence is not implied.
   * @returns a stable read-only source across same-id generations, with zero counts when none is live.
   */
  retainInfo(id: SessionId): ObservableSnapshot<SessionRetainInfo>
  /**
   * The `session.search` result bound the wire schema fixes, exposed to
   * presentation as injected data. Not per-connection state: every transport
   * (fixture included) reports the same number.
   */
  readonly searchResultLimit: number
  /**
   * Create a Session for a new conversation on the Host. The Host reuses the
   * named blank Session while it is reusable and otherwise creates another; the
   * Session runs the named preset, or the Host default when none is named.
   * @param opts - target workspace or directory, an optional blank Session to reuse, and an optional Agent preset.
   * @returns the catalogued identity the Host created or reused; retain it before borrowing its binding.
   */
  create(opts?: {
    workspaceId?: WorkspaceId
    cwd?: string
    sessionId?: SessionId
    agentPreset?: string
  }): Promise<SessionId>
  /**
   * Resolve an already discovered direct-parent address without opening it.
   * @param id - possible addressed child id.
   * @returns a retained, catalog-derived, or unknown-mode listed address, without retaining a new selection or scope.
   */
  subagentAddress(id: SessionId): SubagentAddress | undefined

  /**
   * Read projections without starting migration; retry failed or migration-deferred reads.
   * @param sessionId - Session to inspect without opening its conversation.
   * @returns completion of the current or newly started refresh.
   */
  refreshProjections(sessionId: SessionId): Promise<void>

  /**
   * Refresh the Host-authoritative Session list.
   * @returns completion of the current or newly started Session-list refresh.
   */
  refresh(): Promise<void>
  /**
   * Search the Host's visible message-content index. Results stay
   * request-local; the list snapshot remains the metadata authority.
   * @param query - non-blank literal phrase.
   * @param signal - cancellation for a superseded search.
   * @returns bounded results, or a business/transport error.
   */
  search(
    query: string,
    signal: AbortSignal,
  ): Promise<RemoteResult<{ items: SessionSearchResultItem[]; hasMore: boolean }>>
  /**
   * Fork a session from an exact inclusive prefix of the source; on
   * resolution the child is catalogued and can be explicitly retained.
   * @param opts - source session id, the optional exact inclusive boundary
   *   seq (a real event seq the caller already knows; a cut inside an open
   *   turn is balanced Host-side with synthetic closers, and omission selects
   *   the latest completed-turn prefix), and whether to increment an
   *   inherited durable title, skipping numbers Host-listed titles already use,
   *   before resolving. `onCreated` observes the catalogued child before that optional rename,
   *   including a child published before Workspace attachment failed.
   * @returns the child session id.
   * @throws when the fork fails, or when a requested child-title rename fails after creation.
   */
  fork(opts: {
    sessionId: SessionId
    atSeq?: number
    increaseTitle?: boolean
    onCreated?: (childId: SessionId) => void
    /** False refuses source migration; omission preserves the Host default. */
    allowMigration?: boolean
    /** `side` records the child as a side conversation; omission creates an ordinary Session. */
    origin?: 'side'
  }): Promise<SessionId>
  /**
   * Borrow an already-retained Agent-scoped Context without extending its lifetime.
   * @param id - session id.
   * @returns the live scoped Context, or undefined without a retained generation.
   */
  scope(id: SessionId): AgentContext | undefined
  /**
   * Read the Agent scope tag off a context (service-method boundary: fetch
   * bundles must reach scope resolution through ctx.sessions).
   * @param ctx - any client context.
   * @returns the session id, or undefined on root contexts.
   */
  scopeOf(ctx: Context): SessionId | undefined
  /**
   * Resolve the session face behind an Agent-scoped context.
   * @param ctx - an Agent-scoped context.
   * @returns the matching live Session, or undefined for an untagged, foreign, or ended generation.
   */
  sessionOf(ctx: Context): SessionFace | undefined
  /**
   * Borrow an already-retained Session binding without extending its lifetime.
   * @param id - session id.
   * @returns the live binding, or undefined without a retained generation.
   */
  binding(id: SessionId): SessionBinding | undefined
}

/* verbatim from packages/api/session-controller/src/client/contract/session.ts */
/**
 * Why a local submission echo left the snapshot: `observed` when its durable
 * `user/message` event or host queue occurrence arrived (with the admitted
 * attachment references in prompt order), `failed` when the prompt was rejected,
 * threw, or was aborted before acceptance.
 */
export type PendingSubmissionRetirement =
  | {
    readonly reason: 'observed'
    readonly attachments: readonly (ImageAttachmentRef | FileAttachmentRef)[]
  }
  | { readonly reason: 'failed' }

/* verbatim from packages/api/session-controller/src/client/contract/session.ts */
/** Input registering one local submission echo ahead of its prompt call. */
export interface BeginSubmissionInput {
  /** Delivery mode used with the upcoming prompt. */
  readonly mode: 'queue' | 'steer'
  /** Prompt text exactly as the upcoming prompt will send it. */
  readonly text: string
  /** Ordered image previews and durable file metadata matching the upcoming prompt attachments. */
  readonly attachments: readonly PendingSubmissionAttachment[]
  /**
   * Called once when the Host accepted the prompt, in the same update that
   * publishes the echo, whether the receipt or an Inbox row showed it first.
   */
  readonly onAccept?: () => void
  /** Settlement callback fired exactly once when the echo retires. */
  readonly onRetire?: (retirement: PendingSubmissionRetirement) => void
}

/* verbatim from packages/api/session-controller/src/client/contract/session.ts */
/** One registered submission echo: the identity its prompt must carry, and the pre-prompt escape hatch. */
export interface SubmissionHandle {
  /** The prompt RPC identity; pass it to {@link ISession.prompt}. */
  readonly requestId: SessionRequestId
  /** Retire the echo as failed when the caller cannot reach prompt() (serialization failure); no-op after any other settlement. */
  abandon(): void
}

/* verbatim from packages/api/session-controller/src/client/contract/session.ts */
/** Key-addressed projection read face (the useProjection resolution path; see ProjectionValueStore). */
export interface ProjectionsFace {
  /**
   * The identity-stable bare observable for one projection key (absence is
   * an `undefined` snapshot, never a missing face).
   * @param key - projection key.
   * @returns the key's value face.
   */
  faceOf(key: string): ObservableSnapshot<unknown>
}

/* verbatim from packages/api/session-controller/src/client/contract/session.ts */
/** Identity plus the behavior verbs features may invoke on a session. */
export interface ISession {
  /** The session's host identity (agent id — same axis). */
  readonly sessionId: SessionId
  /** Host-computed projection values by key (the useProjection seat). */
  readonly projections: ProjectionsFace
  /**
   * Register one local submission echo before the caller serializes and sends
   * the prompt. The echo reconciles against Host events from then on, and
   * enters `snapshot.pendingSubmissions` once the Host accepted the prompt:
   * when {@link prompt} reports the receipt or an Inbox row carrying the
   * request id arrives, whichever comes first. The Chat echoes persist until
   * durable admission; transcript identities also wait for the Inbox claim
   * watermark so stale queue rows stay suppressed. Queued echoes retire on
   * queue acceptance. Identified failures retire submissions that have not
   * already reached durable admission.
   * @param input - echo content and the optional settlement callback.
   * @returns the minted identity for {@link prompt} plus the pre-prompt abandon path.
   */
  beginSubmission(input: BeginSubmissionInput): SubmissionHandle
  /**
   * Send a prompt into the session. The Host can hold the prompt at its
   * admission stage, so the call can stay open; acceptance publishes the
   * prompt's echo and moves a blank Session to engaging, before the call
   * returns when an Inbox row carrying the request id arrives first.
   * @param content - text plus browser-owned temporary image uploads.
   * @param mode - 'queue' appends a turn; 'steer' interrupts the running one.
   * @param signal - optional caller cancellation for the complete admission round-trip.
   * @param requestId - identity from {@link beginSubmission}; a failed identified prompt retires its echo.
   * @returns acceptance, or the business error (also mirrored into snapshot.promptError).
   */
  prompt(
    content: PromptContentPart[],
    mode: 'queue' | 'steer',
    signal?: AbortSignal,
    requestId?: SessionRequestId,
  ): Promise<RemoteResult<{ accepted: true }>>
  /**
   * Resolve one stored image using this Session's gateway permission scope.
   * @param attachment - complete image reference from the folded session log.
   * @returns the supplied reference after storage verification, and decoded bytes.
   */
  readAttachment(
    attachment: ImageAttachmentRef,
  ): Promise<RemoteResult<{ attachment: ImageAttachmentRef; data: Uint8Array<ArrayBuffer> }>>
  /**
   * Apply one edit, remove, or Steer action to a still-pending queue occurrence.
   * @param itemId - agent-owned inbox occurrence identity.
   * @param action - requested queue operation.
   * @returns acceptance, or a business/transport error.
   */
  updateQueue(itemId: MessageId, action: QueueAction): Promise<RemoteResult<{ accepted: true }>>
  /**
   * Cancel the running turn. Pending queued work remains and resumes in FIFO
   * order after the Host reaches cancellation quiescence.
   * @returns acceptance, or the business error.
   */
  cancel(): Promise<RemoteResult<{ accepted: true }>>
  /**
   * Rename this session (explicit user title; pins it against automatic
   * regeneration).
   * @param title - raw title text (the host normalizes acceptance).
   * @returns the normalized accepted title and its event seq, or the business error.
   */
  rename(title: string): Promise<RemoteResult<{ title: string; seq: SessionSeq }>>
  /**
   * Extend history by at least 50 messages and two Turn starts, including a
   * partial Turn at the window's beginning. Stop at 500 messages or history
   * exhaustion even when those minima cannot be met. At most one page may be
   * loading or awaiting consumption; live events remain independently visible.
   * @param options - deferConsumption keeps the page unpublished until consumeOlder; omitted consumes before completion.
   * @returns request completion; failures and no progress set snapshot.historyLoadStatus to error.
   */
  loadOlder(options?: { deferConsumption?: boolean }): Promise<void>
  /**
   * Publish the prepared page synchronously if its generation and starting cursor still match.
   * A terminal empty page may publish hasMore=false; an invalidated page is discarded.
   * @returns whether a prepared page was published; false while loading, absent, or invalidated.
   */
  consumeOlder(): boolean
  /**
   * Page history backwards until the window covers `seq` (inclusive) — the
   * turn-jump loader. Repeated calls while a jump is paging lower its shared
   * target and return the in-flight completion; `snapshot.loadingOlder` is
   * the busy signal for the whole jump.
   * Each page uses the same Turn alignment as loadOlder, with a 200-message
   * minimum. The 500-message limit applies per page, not to the whole jump.
   * Older pages publish together at completion, including successful pages
   * before a later failure; live events remain independently visible.
   * @param seq - durable event seq the window must reach (a turn's `turn/start` seq).
   * @returns completion once covered, exhausted, superseded, or failed soft.
   */
  loadThrough(seq: SessionSeq): Promise<void>
  /**
   * Execute one slash-command line against this session's agent — pure
   * admission semantics (the host executor durably logs the lifecycle).
   * @param line - the full command line, leading slash included.
   * @returns the admission result, or the Remote face's error branch.
   */
  command(line: string): Promise<RemoteResult<{ matched: boolean }>>
}

/* verbatim from packages/api/session-controller/src/client/contract/session.ts */
/**
 * The full outward face: behavior verbs plus the Session lifecycle read side
 * (the `useSession` hook source). This is the type carried by
 * `SessionBinding.session` and the provide channel.
 */
export type SessionFace = ISession & ObservableSnapshot<SessionSnapshot>

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** One image displayed by a local submission echo before durable admission. */
export interface PendingSubmissionImage {
  /** Browser-owned preview URL; its lifecycle belongs to the submitter, never this snapshot. */
  readonly previewUrl: string
  /** Browser file name, when the file had one. */
  readonly name?: string
  /** Intrinsic pixel width, when the submitter has probed it. */
  readonly width?: number
  /** Intrinsic pixel height, when the submitter has probed it. */
  readonly height?: number
}

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** Image branch of a local submission echo attachment. */
export interface PendingSubmissionImageAttachment {
  readonly type: 'image'
  readonly value: PendingSubmissionImage
}

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** File branch of a local submission echo attachment. */
export interface PendingSubmissionFileAttachment {
  readonly type: 'file'
  readonly value: FileAttachmentRef
}

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** One attachment displayed by a local submission echo, in prompt order. */
export type PendingSubmissionAttachment =
  | PendingSubmissionImageAttachment
  | PendingSubmissionFileAttachment

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** Client surface selected when a local submission begins. */
export type PendingSubmissionPlacement = 'transcript' | 'queued' | 'steering'

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/**
 * One local prompt-submission echo: registered when a submission begins and
 * published once the Host accepts the prompt, so the conversation shows the
 * message before its durable admission completes. Client-memory only — reload
 * and reconnect rebuild the conversation from durable events alone.
 */
export interface PendingSubmission {
  /** The prompt RPC identity; the durable `user/message` source echoes it as `rpcId`. */
  readonly requestId: SessionRequestId
  /** Surface fixed at submission time; Inbox acceptance does not move a Chat echo into the dock. */
  readonly placement: PendingSubmissionPlacement
  /** Client wall-clock ms when the submission began. */
  readonly time: number
  /** Prompt text exactly as it will be sent (one text block). */
  readonly text: string
  /** Ordered image previews and durable file metadata matching the prompt attachments. */
  readonly attachments: readonly PendingSubmissionAttachment[]
}

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** History-open lifecycle of a Session event window. */
export type OpenState = 'cold' | 'loading' | 'open' | 'error'

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** Send/stop failure surfaced by Session consumers. */
export interface PromptError {
  readonly op: 'send' | 'stop'
  readonly error: RemoteFailure
}

/* verbatim from packages/api/session-controller/src/client/contract/snapshot.ts */
/** Immutable Session lifecycle and control snapshot. */
export interface SessionSnapshot {
  readonly sessionId: SessionId
  /** Local prompt-submission echoes the Host accepted and that are not yet observed as durable events or queue occurrences. */
  readonly pendingSubmissions: readonly PendingSubmission[]
  readonly running: boolean
  readonly subagent: {
    readonly address: SubagentAddress
  } | null
  readonly removed: boolean
  readonly openState: OpenState
  readonly openError: RemoteFailure | null
  readonly hasMore: boolean
  /** This Client Session has exposed an incomplete history window; remains true across replacements. */
  readonly historyWasPartial: boolean
  /** Whether historyLoadStatus is loading, including Turn-jump requests. */
  readonly loadingOlder: boolean
  /** History request status; pendingConsumption retains an unpublished ordinary page. */
  readonly historyLoadStatus: 'idle' | 'loading' | 'pendingConsumption' | 'error'
  readonly promptError: PromptError | null
  readonly blank: boolean
  readonly lastAgentError: string | null
  /** A prompt call has begun on this Client Session object. */
  readonly promptAttempted: boolean
  /** The first accepted prompt has not reached a durable `turn/start` event. */
  readonly awaitingFirstTurn: boolean
}

/* verbatim from packages/api/gateway/src/client/index.ts */
/** Typed Remote service augmented by generated direct namespaces and Gateway stream supervision. */
export interface ClientRemote extends TypertClientRemote {
  /**
   * Create an independently cancellable, reconnecting logical stream.
   * Requires interactions=answer; passive Clients use generated stream methods.
   * @param options - domain-owned opener and generation-end classification.
   * @returns a single-consumer stream annotated with physical generation ids.
   */
  $stream<Item>(options: RemoteStreamOptions<Item>): RemoteStream<Item>
  /**
   * Fixed Host facts as plain reads: no store, no subscription, no generation
   * counter. `home` stays undefined until the first ready frame and reflects
   * the latest one afterwards.
   */
  readonly $host: RemoteHostFacts
}

/* verbatim from packages/api/gateway/src/client/index.ts */
/** The fixed Host facts exposed on `ctx.remote.$host`. */
export interface RemoteHostFacts {
  /** Host home directory from the ready frame, undefined before it. */
  readonly home: string | undefined
  /** Whether the carrier connects to the local Host. */
  readonly isLoopback: boolean
}

/* signature verbatim from packages/api/gateway/src/client/index.ts */
export declare function apply(ctx: Context): void;

/* signature verbatim from packages/api/gateway/src/client/index.ts */
export declare function carrierFailure(endpoint: string, error: unknown): Extract<RemoteResult<never>, { readonly ok: false }>;

/* signature verbatim from packages/api/gateway/src/client/index.ts */
export declare function cancelledFailure(endpoint: string, cause: unknown): Extract<RemoteResult<never>, { readonly ok: false }>;

/* signature verbatim from packages/api/gateway/src/client/index.ts */
export declare function isRemoteFailure(error: unknown): error is RemoteFailure;

/* verbatim from packages/api/session-controller/src/client/sessions/service.ts */
/** Identity-stable logical binding for one materialized Client Session. */
export interface SessionBinding {
  readonly sessionId: SessionId
  /** The outward session face only — feature code never sees the concrete class. */
  readonly session: SessionFace
  /** Contiguous event window reserved for Conversation assembly. */
  readonly eventSource: SessionEventSource
  readonly ctx: AgentContext
}

/* Typert RPC base surface (from @deepseek-ai/dsh-typert-protocol's generated
 * client remote), declared from the clone's call sites in
 * client/watch-tool-result.ts — stage-2 seam. The `toolResults` member is the
 * generated proxy for the trajectory package's own remote service
 * (SessionToolResults.watch, packages/client/ui-trajectory/src/index.ts),
 * registered into the remotes client at packages/api/remotes/src/client/index.ts. */
export interface TypertClientRemote {
  $stream<Item>(options: RemoteStreamOptions<Item>): RemoteStream<Item>
  readonly toolResults: {
    watch(request: SessionToolResultRequest, signal: AbortSignal): AsyncIterable<SessionToolResultValue>
  }
}

/* verbatim from packages/api/gateway/src/client/remote-stream.ts */
/** One item annotated with the physical Remote-stream generation that delivered it. */
export interface RemoteStreamItem<Item> {
  /** Monotone physical generation number within this logical stream. */
  readonly generation: number
  /** Decoded item yielded by the generated Remote method. */
  readonly value: Item
  /** Cancellation lifetime of the generation that delivered this item. */
  readonly signal: AbortSignal
  /** Mark this generation's opening baseline or cursor as accepted. */
  accept(): void
}

/* verbatim from packages/api/gateway/src/client/remote-stream.ts */
/** Domain-owned operations used by {@link RemoteStream}. */
export interface RemoteStreamOptions<Item> {
  /** Diagnostic owner name used for cancellation failures. */
  readonly name: string
  /** Open one physical generation of the logical stream. */
  readonly open: (signal: AbortSignal) => AsyncIterable<Item>
  /**
   * Classify a normal generation end after or before its opening item was accepted; a returned error whose `code` is
   * `gateway/carrier-lost` reconnects, and any other error is terminal.
   */
  readonly ended: (accepted: boolean) => Error
  /** Observe a retryable carrier loss before the supervisor waits or reopens. */
  readonly carrierFailed?: (error: RemoteStreamCarrierFailure) => void
}


/* Seat completion (Agent AM, 2026-12-08): names the cloned seat packages
   import from this contract module in the monorepo; the trajectory
   surface never consumed them, so the regeneration omitted them. Shapes
   verbatim from packages/api/session-controller/src/client — the same
   definitions trajectory-host/binding.ts carries locally. */
import type { SnapshotSelectorHook } from '../seam/store.ts'
import type { SessionProjectionMap } from '@deepseek-ai/dsh-session-projection/types'
import type { SubagentTimingProjection } from '@deepseek-ai/dsh-subagent/projection-types'
import type { SessionProjectionSnapshot } from '@deepseek-ai/dsh-api-session-controller/client'

/** Remote endpoint name an access check names. */
export type RemoteEndpoint = string

/** One session's row in the session list snapshot. */
export interface SessionSummary {
  readonly id: SessionId
  readonly title?: string
  readonly displayTitle: string
  readonly cwd?: string
  readonly parentId?: SessionId
  readonly origin?: string
  readonly projectionValues?: {
    readonly agentPreset?: string | null
    readonly subagentTiming?: SubagentTimingProjection
    readonly [key: string]: unknown
  }
  readonly formatStatus?: string
  readonly running: boolean
  readonly retainedBy: Readonly<Record<string, number>>
  readonly blank: boolean
  readonly updatedAt: number
}

/** Selector hook over one session's retain info. */
export type UseSessionRetainInfo = SnapshotSelectorHook<SessionRetainInfo>

/** Selector hook over one session's projections, by projection name. */
export type UseProjection = {
  <K extends keyof SessionProjectionMap & string>(name: K): SessionProjectionMap[K]
  <K extends keyof SessionProjectionMap & string, T>(name: K, selector: (projection: SessionProjectionMap[K]) => T): T
}


/** Whole session-list snapshot the global standard props expose. */
export interface SessionListState {
  readonly ids: readonly SessionId[]
  readonly byId: Readonly<Record<string, SessionSummary>>
  readonly phase: 'pending' | 'ready'
  readonly projectionsBySession: Readonly<Record<SessionId, SessionProjectionSnapshot>>
}


/** Selector hook over the whole session-list snapshot. */
export type UseSessions = SnapshotSelectorHook<SessionListState>
