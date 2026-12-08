// Type contract for `@deepseek-ai/dsh-client-ui-conversation/client`.
// Regenerated wholesale from the alpha.4 monorepo contract sources
// (packages/client/ui-conversation/src/client/contract/{records,conversation,
// request-inspection,system-prompt,slots,context-producer,groups,snapshot,
// composer-blocks,draft-editor,input,user-text,views}.ts plus the
// ConversationBinding interface from conversation/assembly.ts): every exported
// type declaration verbatim, functions as declare signatures, consts as
// declare consts. Cross-package names are imported from the sibling contracts
// in this directory (the seam adaptation — the originals import them from
// their own packages). Two non-exported local helpers of conversation.ts
// (ConversationLocationDataOf, ConversationMatchOf) are included verbatim
// without `export`, as in the source.
import type { ReactNode, RefObject } from 'react'
import type { ContentBlock, MessageId, ToolSchema } from './llm.d.ts'
import type { SessionEvent, SessionId, SessionSeq } from './session.d.ts'
import type { FileAttachmentRef, ImageAttachmentRef } from './attachment.d.ts'
import type { ObservableSnapshot, SnapshotSelectorHook, SnapshotStore } from '../seam/store.ts'
import type { PartialArguments } from '../seam/util-values.ts'
import type { SessionEventLike, SessionSnapshot } from './services.d.ts'
import type { SessionPendingInteraction } from './ui-session.d.ts'
import type { LlmRetryEventData } from './llm-retry.d.ts'
import type { WorkspaceId, WorkspaceSnapshot } from './workspace.d.ts'
import type { CommandId } from './commands.d.ts'
import type { TodoItem } from './todo.d.ts'
import type { FileDragActions, ImageLightboxLabels } from './primitives.d.ts'
import type { FileUploadReceiptId } from './file-upload.d.ts'
import type { PropsRuntime } from './slots.d.ts'


type ConversationLocationDataOf<TurnData extends object, StepData extends object> =
  [keyof TurnData | keyof StepData] extends [never]
    ? ConversationLocationDataValue
    : RegisteredTurnData<TurnData> | RegisteredStepData<StepData>

interface ConversationMatchOf<
  Event extends SessionEventLike,
  Role extends ConversationMatchResult['role'],
> {
  readonly event: Event
  readonly role: Role
  readonly location: ConversationLocation
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Request configuration recorded for one provider call. */
export interface AssistantRequestConfig {
  provider: string
  model: string
  purpose?: string
  thinking?: string
  reasoningEffort?: string
  temperature?: number
  maxTokens?: number
  stop?: readonly string[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Stable provider/model identity reported for one completed request. */
export interface AssistantProviderMetadataView {
  provider: string
  model: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Assistant content blocks sorted by what a UI target presents. */
export type AssistantBlock =
  | { kind: 'text'; text: string }
  | { kind: 'reasoning'; text: string }
  | { kind: 'image'; attachment: ImageAttachmentRef }
  | { kind: 'tool-call'; callId: string; name: string; argsRaw: string }
  | { kind: 'other'; block: unknown }

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A finalized user message. */
export interface UserMessageNode {
  kind: 'user'
  /** Durable identity, absent only in synthetic projections. */
  messageId?: MessageId
  seq: number
  /** Unix epoch ms from the source session event. */
  time: number
  content: readonly ContentBlock[]
  source: unknown
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Recorded boundaries used to derive assistant latency and throughput. */
export interface AssistantTiming {
  /** Matching step/start timestamp, or null when it is outside the current event window. */
  stepStartTime: number | null
  /** First non-empty text/reasoning/tool delta timestamp, or null when no token delta was recorded. */
  firstTokenTime: number | null
  /** Final assistant/message timestamp. */
  completedTime: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A finalized assistant message or an interruption-frozen streaming prefix. */
export interface AssistantMessageNode {
  kind: 'assistant'
  seq: number
  /**
   * Stable identity carried from the `assistant/message` event. Absent only on
   * synthetic interruption fallbacks assembled from chunks without a durable
   * assistant message.
   */
  messageId?: MessageId
  /** Unix epoch ms from the source session event (or turn/end when frozen from a partial). */
  time: number
  turn: number
  step: number
  blocks: readonly AssistantBlock[]
  usage?: unknown
  providerMetadata?: AssistantProviderMetadataView
  requestConfig?: AssistantRequestConfig
  /** Timing derived from the recorded step/chunk/message event sequence. */
  timing?: AssistantTiming
  /** Prefix of an aborted turn, rendered with a 已停止 marker. A durable
   *  finalized prefix uses its event seq; a chunk-only fallback uses a fractional
   *  seq derived from the closing boundary to keep it ordered inside the flow. */
  interrupted?: true
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A human message admitted from the next-step inbox while a turn was running. */
export interface SteeringMessageNode {
  kind: 'steering'
  /** Stable message identity shared with its pre-admission inbox occurrence. */
  messageId: MessageId
  seq: number
  /** Unix epoch ms from the source session event. */
  time: number
  content: readonly ContentBlock[]
  source: unknown
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A context/system injection surfaced in the flow. */
export interface ContextMessageNode {
  kind: 'context'
  seq: number
  /** Unix epoch ms from the source session event. */
  time: number
  content: readonly ContentBlock[]
  source: unknown
  /** Role and producer name projected from `source` by the target. */
  producer: ContextProducerView
  /** Producer-declared information form supported by the target; null presents as opaque. */
  form: KnownContextForm | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Durable notice that a closed failed step is waiting for a model-request retry. */
export type ModelRetryNode = LlmRetryEventData & {
  kind: 'model-retry'
  seq: number
  /** Unix epoch ms from the llm/retry session event. */
  time: number
  /**
   * Client-derived lifecycle: scheduled until a retry turn starts, started
   * once it does, or cancelled when the failed turn aborts first.
   */
  retryState: 'scheduled' | 'started' | 'cancelled'
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/**
 * Durable terminal notice for a turn that ended with an error, a sign-out
 * cancellation, or an interruption by a DSH stop; the turn's settled retry
 * chain renders separately and never replaces this node.
 */
export interface TurnErrorNode {
  kind: 'turn-error'
  /** Seq of the owning turn/end event. */
  seq: number
  /** Unix epoch ms from the turn/end event. */
  time: number
  turn: number
  step: number
  /** Sanitized provider message; empty when a known code owns localized copy. */
  message: string
  /**
   * Stable provider failure code when recorded, or a Client display code:
   * `ACCOUNT_SIGNED_OUT` for a sign-out cancellation, `INTERRUPTED` for a
   * turn closed after DSH stopped.
   */
  code?: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Durable notice for a turn ended by the per-request output-token cap. */
export interface TurnMaxTokensNode {
  kind: 'turn-max-tokens'
  /** Seq of the owning turn/end event. */
  seq: number
  /** Unix epoch ms from the turn/end event. */
  time: number
  turn: number
  step: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A tool result paired (when in-window) with its call head. */
export interface ToolResultNode {
  kind: 'tool-result'
  seq: number
  /** Unix epoch ms from the tool/result session event. */
  time: number
  callId: string
  /** Parent Tool call for a PTC dispatch result; absent on a root Session result. */
  parentCallId?: string
  /** Wire tool name from the paired tool/call; empty when that call left the loaded window. */
  name: string
  /** The argument view of the paired call; see {@link ToolArgs}. */
  args: ToolArgs
  /** Call head backfilled from the in-window tool/call; null when window truncation left the call outside (card head shows callId). */
  call: { name: string; argsRaw: string } | null
  /** Unix epoch ms of the paired tool/call when the call is still in-window; used for call-row duration. */
  callTime: number | null
  content: readonly ContentBlock[]
  isError: boolean
  error?: { name: string; code: string; reason?: string }
  meta?: unknown
  /** Child calls owned by this call, in dispatch order. */
  subCalls: readonly ToolCallBlock[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/**
 * One landed compaction, marked at the checkpoint's own log position. The
 * conversation it shadowed on the model surface stays in the transcript above
 * it: the marker reports where the model stopped seeing that history, it does
 * not replace it. The framed checkpoint payload is an instruction envelope
 * written for the model and never renders.
 */
export interface CompactionSummaryNode {
  kind: 'compaction'
  /** Seq of the replacement `user/message` that landed the checkpoint. */
  seq: number
  /** Unix epoch ms of the checkpoint event. */
  time: number
  /** Sequence of the loaded compaction/summary event, or null outside the loaded window. */
  summaryEventSeq: number | null
  /** Number of surface items replaced, or null when the summary event is unavailable or malformed. */
  shadowedItemCount: number | null
  /** Estimated token price of the replaced items, or null when the summary event is unavailable or malformed. */
  shadowedTokenCount: number | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/**
 * Fallback for unclaimed append-surface events. The merge-extensible
 * SessionEventMap permits unfamiliar events to retain a raw presentation.
 * Known unsupported developer events throw before fallback selection.
 */
export interface UnknownSurfaceNode {
  kind: 'unknown'
  seq: number
  /** Unix epoch ms from the source session event when known. */
  time: number
  type: string
  data: unknown
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/**
 * One slash-command lifecycle folded from the log-only `command/run` /
 * `command/done` pair (paired by commandId, mirroring tool call↔result).
 * Log-only events are not surface events, so the command Definition indexes
 * them separately and the Chat builder orders the resulting node by seq. A window cut
 * between the pair soft-falls like tool pairs: a done with no in-window run
 * still builds a node (name/args null), and a run with no done renders as
 * still executing.
 */
export interface CommandNode {
  kind: 'command'
  /** Seq of the command/run event; the done event's seq when only the done is in-window. */
  seq: number
  /** Unix epoch ms of the anchoring event. */
  time: number
  /** Pairing id minted by the host executor. */
  commandId: CommandId
  /** Command name (run payload's structured field); null when the run fell outside the window. */
  name: string | null
  /**
   * Verbatim rawInput after the name, including separator whitespace; null
   * when omitted by the command or when the run fell outside the window.
   */
  args: string | null
  /** Settlement outcome (done payload); null while the command is still executing. */
  outcome: {
    kind: 'success' | 'error'
    text?: string
    /** Earlier authoritative domain event for a richer client-computed presentation. */
    sourceEventSeq?: number
  } | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** Finalized conversation node union (kind discriminates; seq is the React key). */
export type ConversationNode =
  | UserMessageNode
  | AssistantMessageNode
  | SteeringMessageNode
  | ContextMessageNode
  | ModelRetryNode
  | TurnErrorNode
  | TurnMaxTokensNode
  | ToolResultNode
  | CommandNode
  | CompactionSummaryNode
  | UnknownSurfaceNode

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/**
 * Lazy top-level argument readers shared by preparing, start, and result;
 * {@link PartialArguments} defines field, prefix, length, and completion reads.
 * A preparing view grows in place. Read it during render or view construction,
 * not into independent state keyed only by the args or block object identity.
 * The Definition publishes the initial named block, then republishes when an
 * observed answer changes. Unread fields alone do not request republication.
 * Dispatched views are sealed over finished text or parsed values. The view is
 * empty for a result whose `tool/call` left the loaded window.
 */
export type ToolArgs = PartialArguments

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A named model call whose complete arguments are not yet available to tool views. */
export interface PreparingToolCall extends ToolCallHead {
  readonly phase: 'preparing'
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A dispatched tool call with complete arguments and no result yet. */
export interface StartedToolCall extends ToolCallHead {
  readonly phase: 'start'
  readonly argsRaw: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** A tool still preparing or awaiting its result. */
export type RunningToolCall = PreparingToolCall | StartedToolCall

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** One preparing, dispatched, or settled call, recursively owning its child calls. */
export type ToolCallBlock = RunningToolCall | ToolResultNode

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts */
/** In-progress assistant output (chunk accumulator product). */
export interface PartialAssistant {
  turn: number
  step: number
  blocks: readonly AssistantBlock[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Definition-local identity; start permits initialization when no earlier start is present. */
export interface ConversationMatchResult {
  readonly id: string
  readonly role: 'start' | 'update'
  /**
   * Claim this event on the Definition's target: no other Definition of the
   * same target receives it, and that target's unmatched-event fallback does
   * not run. Definitions of other targets and Definitions without a target
   * still receive it. Two claims on one target, or a claim from a Definition
   * without a target, throw during dispatch. A claim returned by the fallback
   * itself has no effect, because the fallback runs only when no Definition of
   * its target matched.
   */
  readonly exclusive?: true
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Merge-extensible business values published against one Turn. */
export interface ConversationTurnDataMap {}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Merge-extensible business values published against one Step. */
export interface ConversationStepDataMap {}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Observable value for one independently owned Location-data key. */
export interface ConversationLocationDataSource<Value> {
  /** @returns the current value. */
  readonly getSnapshot: () => Value
  /** @param listener - callback for value changes. @returns the unsubscribe function. */
  readonly subscribe: (listener: () => void) => () => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Stable keyed reader for independently owned Location business values. */
export interface ConversationLocationDataStore<DataMap extends object> {
  /**
   * Read one business value without exposing another owner's mutable State.
   * @param key - declaration-merged business key.
   * @returns latest immutable value, when its owning Context has published one.
   */
  get<Key extends keyof DataMap & string>(key: Key): Readonly<DataMap[Key]> | undefined
  /**
   * Observe one business value without subscribing to unrelated Location keys.
   * @param key - declaration-merged business key.
   * @returns identity-stable source for the current value.
   */
  source<Key extends keyof DataMap & string>(
    key: Key,
  ): ConversationLocationDataSource<Readonly<DataMap[Key]> | undefined>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** One Definition-owned value attached to an Engine-owned Turn or Step. */
export type ConversationLocationData = ConversationLocationDataOf<
  ConversationTurnDataMap,
  ConversationStepDataMap
>

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Immutable resolved boundary for one Agent step. */
export interface StepLocation {
  readonly turn: number
  readonly step: number
  readonly start: SessionEvent<'step/start'> | undefined
  readonly end: SessionEvent<'step/end'> | undefined
  readonly status: 'open' | 'closed' | 'unknown'
  /** Stable reader for Step-scoped business values. */
  readonly data: ConversationLocationDataStore<ConversationStepDataMap>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Immutable resolved boundary for one Agent turn. */
export interface TurnLocation {
  readonly turn: number
  readonly start: SessionEvent<'turn/start'> | undefined
  readonly end: SessionEvent<'turn/end'> | undefined
  readonly status: 'open' | 'closed' | 'unknown'
  readonly steps: readonly StepLocation[]
  /** Stable reader for Turn-scoped business values. */
  readonly data: ConversationLocationDataStore<ConversationTurnDataMap>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Engine-owned placement of one matched event in the Session hierarchy. */
export type ConversationLocation =
  | { readonly kind: 'session' }
  | { readonly kind: 'turn'; readonly turn: TurnLocation }
  | { readonly kind: 'step'; readonly turn: TurnLocation; readonly step: StepLocation }
  | { readonly kind: 'unresolved' }

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** A durable or transient event that can initialize its Context. */
export type ConversationStartMatch = ConversationMatchOf<SessionEventLike, 'start'>

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** One event accepted by a Definition, with its lifecycle role and resolved Location. */
export type ConversationMatch =
  | ConversationStartMatch
  | ConversationMatchOf<SessionEventLike, 'update'>

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Target-neutral identity returned by a business Definition. */
export interface ConversationViewNode {
  readonly key: string
  readonly kind: string
  readonly id: string
  readonly target: string
  readonly data: unknown
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Merge-extensible immutable snapshots published by registered view targets. */
export interface ConversationViewSnapshotMap {}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Stable reader over the latest snapshot of every registered view target. */
export interface ConversationViewSnapshotStore {
  /** @param target - registered view target. @returns its current snapshot. */
  get<Target extends Extract<keyof ConversationViewSnapshotMap, string>>(
    target: Target,
  ): ConversationViewSnapshotMap[Target] | undefined
  /**
   * Read grouping for an activated target without activating another target.
   * @param target - registered View target.
   * @returns its grouped reader, when a Group Definition is active.
   */
  grouped<Target extends string>(
    target: Target,
  ): ConversationGroupedView<ConversationGroupData<Target>> | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Immutable public view of an assembled business Context. */
export interface ConversationNodeContext<State = unknown> {
  readonly key: string
  readonly kind: string
  readonly id: string
  readonly matches: readonly ConversationMatch[]
  readonly start: ConversationStartMatch | undefined
  readonly state: State | undefined
  readonly current: ReadonlyMap<string, ConversationViewNode | null>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Read-only predecessor returned to a Definition's start function. */
export interface ConversationPreviousContext<State = unknown> {
  readonly key: string
  readonly kind: string
  readonly id: string
  readonly startSeq: number
  readonly state: Readonly<State>
  readonly matches: readonly ConversationMatch[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Strictly-backward Context lookup available while a start is evaluated. */
export interface ConversationContextReader {
  /**
   * Find the active Context of `kind` with the greatest start seq below the
   * current start event.
   * @param kind - Definition kind to query.
   * @returns the nearest predecessor, or undefined when absent in the current window.
   */
  previous<State>(kind: string): ConversationPreviousContext<State> | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Requested cadence; `animation-frame` materializes after three browser animation frames. */
export type ConversationPublication = 'none' | 'animation-frame' | 'immediate'

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Engine-owned Location data publication phase. */
export type ConversationLocationDataScope = 'step' | 'turn'

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/**
 * Extract a stable business identity using only the current event.
 * @param event - durable or transient Client event.
 * @returns identity and lifecycle role, or null when unrelated.
 */
export type ConversationMatchHandler = (event: SessionEventLike) => ConversationMatchResult | null

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** One independently registered business Event-to-Node state machine. */
export interface ConversationNodeDefinition<State = unknown> {
  readonly kind: string
  /** Sole view target owned by this Definition; omitted for state-only Contexts. */
  readonly target?: string
  /**
   * Extract this Definition's stable business identity from one event.
   * @param event - standard or compact Client history event; no Context or history access is available.
   * @returns identity and lifecycle role, or null when unrelated.
   */
  match(event: SessionEventLike): ConversationMatchResult | null
  /**
   * Create State from the earliest currently loaded start Match.
   * @param context - complete evidence currently collected for the Context.
   * @param match - the start Match.
   * @param reader - strictly-backward read-only Context lookup.
   * @returns the State adopted by the engine.
   */
  start(
    context: ConversationNodeContext<State>,
    match: ConversationStartMatch,
    reader: ConversationContextReader,
  ): State
  /**
   * Apply a later Match, including another event marked start.
   * @param context - Context with its current State.
   * @param match - subsequent Match in ascending event order.
   * @returns the State adopted by the engine.
   */
  update(
    context: ConversationNodeContext<State> & { readonly state: State },
    match: ConversationMatch,
  ): State
  /**
   * Select publication cadence for one accepted Match.
   * @param match - accepted Match.
   * @returns requested cadence; omission defaults to immediate.
   */
  publication?(match: ConversationMatch): ConversationPublication
  /**
   * Publish this Definition's read-only business value for one Location phase.
   * The Engine evaluates every Definition first for Step and then for Turn,
   * owns replacement/removal, and rejects another Context trying to publish
   * the same Location key.
   * @param context - latest complete Context.
   * @param scope - Location hierarchy level currently being materialized.
   * @param previous - value from the preceding materialization; return it when unchanged.
   * @returns current Location value, preserving value identity while unchanged,
   * or null while unavailable.
   */
  buildLocationData?(
    context: ConversationNodeContext<State>,
    scope: ConversationLocationDataScope,
    previous: ConversationLocationData | null,
  ): ConversationLocationData | null
  /**
   * Materialize one final Node for this Definition's declared view target.
   * @param context - latest complete Context.
   * @returns final Node, or null when this Context is not currently visible.
   */
  buildViewNode?(context: ConversationNodeContext<State>): ConversationViewNode | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Registration accepts a function or an immutable table of own event-type handlers. */
export type ConversationNodeDefinitionInput<State = unknown> =
  Omit<ConversationNodeDefinition<State>, 'match'> & {
    readonly match: ConversationMatchHandler | Readonly<Record<string, ConversationMatchHandler>>
  }

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Reference-stable Turn/Step facts published beside view Nodes. */
export interface ConversationTimelineSnapshot {
  readonly turnOrder: readonly number[]
  readonly turns: ReadonlyMap<number, TurnLocation>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Per-Session incremental builder for one view target. */
export interface ConversationViewBuilder<Node extends ConversationViewNode = ConversationViewNode, Snapshot = unknown> {
  readonly empty: Snapshot
  /**
   * Replace the low-frequency complete materialized Node set.
   * @param input - complete Nodes and current timeline.
   * @returns next view snapshot.
   */
  replace(input: {
    readonly nodes: readonly Node[]
    readonly timeline: ConversationTimelineSnapshot
    readonly changedTurns?: readonly number[]
  }): Snapshot
  /**
   * Apply only Nodes whose materialized values changed in this transaction.
   * @param input - changed Nodes and current timeline.
   * @returns next view snapshot.
   */
  apply(input: {
    readonly upserts: readonly Node[]
    readonly timeline: ConversationTimelineSnapshot
    readonly changedTurns?: readonly number[]
  }): Snapshot
  /** @returns the latest target-processed Node inputs; required only for a grouped target. */
  groupInput?(): ConversationGroupInput<Node>
  /** Publish local sources after all target snapshots and grouping results have been installed. */
  publish?(): void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
/** Registry contribution that creates an isolated builder when a Session first uses this target. */
export interface ConversationViewDefinition<Node extends ConversationViewNode = ConversationViewNode, Snapshot = unknown> {
  readonly target: string
  /** Focus kinds this target can reveal; absent for views that accept no focus requests. */
  readonly accepts?: readonly ConversationFocusKind[]
  /** @returns a new Session-owned incremental builder. */
  create(): ConversationViewBuilder<Node, Snapshot>
  /**
   * Decide whether this target contributes visible Conversation activity.
   * @param snapshot - latest target-owned snapshot.
   * @returns whether the shell should treat this target as active.
   */
  isActive?(snapshot: Snapshot): boolean
}

/* signature verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
export declare function conversationContextKey(kind: string, id: string): string;

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/**
 * Complete model-visible request state in force for an ordinary generation:
 * the `request/header` config and tools plus the system prompt held by the
 * current `system/message` surface node.
 */
export interface ConversationPromptSnapshot {
  /** Provider/model and sampling configuration from the effective request header. */
  config: AssistantRequestConfig
  /**
   * Rendered text of the `system/message` surface node in force for the
   * request; empty when the surface has no system prompt or the node lies
   * outside the loaded history window.
   */
  system: string
  /** Complete tool catalog sent with the request, including tools that were never called. */
  tools: readonly ToolSchema[]
  /**
   * Instructions in force per source, derived from the retained system messages;
   * absent when a retained message lacks section metadata.
   */
  sections?: readonly EffectiveSystemSection[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** One source's instructions in force at a log position. */
export interface EffectiveSystemSection {
  /** Registration name of the source. */
  name: string
  /** Prompt order; name order breaks ties. */
  order: number
  /** Latest admitted text; empty when the source withdrew its guidance but stays registered. */
  text: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** One source's part of a single system message, classified against the instructions in force before it. */
export interface SystemSectionChange {
  /** Registration name of the source. */
  name: string
  /** `cleared` updates the text to empty; `removed` retires the source; `unchanged` restates identical text. */
  change: 'added' | 'updated' | 'cleared' | 'reordered' | 'removed' | 'unchanged'
  /** Text this message carries for the source; empty for `cleared` and `removed`. */
  text: string
  /** Replacement or retirement notices this message associates with the source. */
  notices: readonly string[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** Section-attributed reading of one system message, in the order the model read its blocks. */
export interface SystemMessageSections {
  /** One entry per source the message names. */
  changes: readonly SystemSectionChange[]
  /** Nonempty text blocks that no source record references, such as whole-prompt supersession notices. */
  notices: readonly string[]
  /** True when the message supersedes every previously admitted source. */
  reset: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** Effective prompt or introduced system node, anchored at the event that establishes it. */
export interface SystemPromptNode {
  /** Sequence of the system event or replacement that establishes this prompt. */
  seq: number
  /** Unix epoch ms of that event. */
  time: number
  /** Turn the loop committed the node in. */
  turn: number
  /** Step the loop committed the node in. */
  step: number
  /** Rendered system prompt text; empty records "no system prompt". */
  text: string
  /**
   * True for a prompt appended after an earlier loaded system node: an
   * in-history update the model reads at this position, presented where it
   * was committed rather than by the next request header.
   */
  update: boolean
  /**
   * True when a positional replacement, such as compaction or a rebuilt system head, established this
   * effective prompt; the model reads the rebuilt history instead of an appended update.
   */
  rebuilt?: true
  /**
   * Instructions in force per source at this prompt, or after the message for a node a message introduces;
   * absent when a retained nonempty message lacks section metadata.
   */
  sections?: readonly EffectiveSystemSection[]
  /** Per-source reading of an in-history update that carries section metadata, against the instructions in force before it. */
  message?: SystemMessageSections
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** System/tool change introduced while preparing one ordinary request, or by an in-history prompt update. */
export interface RequestPromptChange {
  /**
   * Sequence of the event that introduced this state: the `system/message`
   * node when it introduced, replaced, or updated the system prompt, otherwise the
   * `request/header` event.
   */
  seq: number
  /** Unix epoch ms of that event. */
  time: number
  /** How the model-visible prompt differs from the previous recorded state. */
  kind: 'initial' | 'system' | 'tools' | 'system-and-tools'
  /** State immediately before this change; absent for the initial header. */
  previous?: ConversationPromptSnapshot
  /** True when the system part of this change was rebuilt by a positional replacement rather than appended. */
  rebuilt?: true
  /** Per-source reading of the in-history update that introduced this change, when it carries section metadata. */
  message?: SystemMessageSections
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** Canonical prompt snapshot and any model-visible change introduced by one request header. */
export interface RequestPromptInspection {
  /** Complete prompt state in force for the header's request. */
  prompt: ConversationPromptSnapshot
  /** System/tool change relative to the preceding loaded header. */
  change?: RequestPromptChange
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/**
 * The {@link inspectRequestPrompt} signature as a value seam: Chat and
 * Trajectory Definitions receive it from the uiConversation service because a
 * client bundle cannot value-import another plugin's module.
 */
export type RequestPromptInspector = (
  previous: ConversationPromptSnapshot | undefined,
  event: SessionEvent<'request/header'>,
  system: SystemPromptNode | undefined,
) => RequestPromptInspection

/* signature verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
export declare function inspectRequestPrompt(
  previous: ConversationPromptSnapshot | undefined,
  event: SessionEvent<'request/header'>,
  system: SystemPromptNode | undefined,
): RequestPromptInspection;

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** One provider request assembled from durable request lifecycle events. */
export type RequestView = AssistantRequestView | CompactionRequestView

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts */
/** Request data consumed by the stage-oriented Trajectory layout. */
export interface RequestInspectionSnapshot {
  requests: readonly RequestView[]
  callSchemas: ReadonlyMap<string, ToolSchema>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/system-prompt.ts */
/** Prompt facts at one log prefix; earlier instances remain valid for historical cards. */
export interface SystemPromptState {
  /** Earliest relevant loaded event; older unindexed endpoints have unknown surface positions. */
  readonly firstSeq: number
  /** Missing endpoint order makes the prompt unavailable until prepend replay supplies it. */
  readonly uncertain: boolean
  /** Loaded system nodes in surface order, including empty dormant nodes. */
  readonly nodes: readonly PositionedSystem[]
  /** Surviving replacement endpoints only, mapped to inherited surface positions. */
  readonly replacements: ReadonlyMap<number, number>
  /** Effective prompt and its change origin; empty text records removal, undefined means unavailable. */
  readonly effective: SystemPromptNode | undefined
  /** System event at this position, if any; only this node may own an update card. */
  readonly introduced: SystemPromptNode | undefined
  /**
   * Instructions in force per source, including sources cleared to empty text.
   * Undefined while unavailable: a retained nonempty message lacks section metadata, or the prompt is uncertain.
   */
  readonly sections: readonly EffectiveSystemSection[] | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/system-prompt.ts */
/** Pure interpretation supplied to target-owned Definitions through uiConversation. */
export type SystemPromptInspector = (previous: SystemPromptState | undefined, event: SessionEvent) => SystemPromptState

/* signature verbatim from packages/client/ui-conversation/src/client/contract/system-prompt.ts */
export declare function inspectSystemPrompt(previous: SystemPromptState | undefined, event: SessionEvent): SystemPromptState;

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Browser-owned draft attachment that has not crossed the durable Host boundary. */
export type ComposerAttachment = ComposerImageAttachment | ComposerFileAttachment

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/**
 * Browser-owned image. An ordinary Session's draft uploads it to the Host as
 * soon as it is added, and the prompt cites the receipt; a subagent
 * continuation's draft base64-encodes it into the prompt at send time.
 */
export interface ComposerImageAttachment {
  kind: 'image'
  id: DraftAttachmentId
  file: File
  previewUrl: string
  /** Intrinsic pixel width, filled asynchronously by the intake header probe. */
  width?: number
  /** Intrinsic pixel height, filled asynchronously by the intake header probe. */
  height?: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Browser-owned generic file whose bytes upload to the Host as soon as it is picked. */
export interface ComposerFileAttachment {
  kind: 'file'
  id: DraftAttachmentId
  file: File
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/**
 * Upload lifecycle of one draft that uploads when it is added, not on send:
 * every file draft, and every image draft of an ordinary Session. A failed
 * upload the Host refused keeps the attachment refusal `reason`, because
 * retrying the same bytes cannot succeed.
 */
export type DraftFileUpload =
  | { readonly status: 'uploading'; readonly loaded: number; readonly total?: number }
  | { readonly status: 'ready'; readonly receiptId: FileUploadReceiptId; readonly file: FileAttachmentRef }
  | { readonly status: 'ready'; readonly receiptId: FileUploadReceiptId }
  | { readonly status: 'error'; readonly message: string; readonly reason?: string }

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Per-draft upload states keyed by draft attachment id. */
export type DraftFileUploads = Readonly<Record<string, DraftFileUpload>>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Input state handed to the optional attachment presentation plugin. */
export interface ComposerAttachmentsOwnerProps {
  /** Browser-owned draft attachments in input order. */
  attachments: readonly ComposerAttachment[]
  /** Whether a document-level file drop may add attachments now. */
  canAcceptDrop: boolean
  /**
   * Add one dropped batch through the composer's validation path.
   * @param files - dropped, pasted, or picked browser files in source order.
   * @param directories - members of `files` the drop source identified as directories.
   */
  onAddFiles: (files: readonly File[], directories?: ReadonlySet<File>) => void
  /** Remove one draft attachment through the Conversation service. */
  onRemoveAttachment: (id: DraftAttachmentId) => void
  /** Current per-draft upload states for file-kind attachments. */
  uploads: DraftFileUploads
  /** Restart one failed file upload. */
  onRetryFile: (id: DraftAttachmentId) => void
  /**
   * Explain one upload the Host refused; such a draft cannot be retried and
   * stays until it is removed.
   * @param reason - the refusal `reason` the failed upload carries.
   * @returns localized text naming the limit or the way out.
   */
  uploadFailureText: (reason: string) => string
  /** Display-ready limits for the drop invitation. */
  dropLimits?: { readonly count: number; readonly size: string } | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/**
 * One image inside a message record: a durable admitted reference, or the
 * local preview of a submission echo whose admission is still in flight.
 */
export type MessageImageSource =
  | {
    readonly attachment: ImageAttachmentRef
    /** Presentation-only name for the thumbnail and lightbox; loading uses the original reference. */
    readonly label?: string
  }
  | {
    readonly preview: {
      /** Browser-owned preview URL (lifecycle stays with the submitter). */
      readonly url: string
      readonly name?: string
      /** Intrinsic pixel width, when the intake probe has resolved it. */
      readonly width?: number
      /** Intrinsic pixel height, when the intake probe has resolved it. */
      readonly height?: number
    }
  }

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Durable image loader with an optional synchronous cache read. */
export type MessageImageLoader = ((attachment: ImageAttachmentRef) => Promise<string>) & {
  peek?: (attachment: ImageAttachmentRef) => string | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Message image group handed to the optional attachment presentation plugin. */
export interface MessageImagesOwnerProps {
  /** Durable references or submission-echo previews in source order. */
  images: readonly MessageImageSource[]
  /** Gateway-authorized image URL loader for the durable arm. */
  loadImage: MessageImageLoader
  /** Horizontal placement inside the owning record. */
  align: 'start' | 'end'
  /** Force every image into the compact message-attachment tile size. */
  compact?: boolean
  /** Fixed, uncropped thumbnail for an attachment list row. */
  thumbnail?: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Message-image strings the owner resolves from its own locale namespace. */
export interface MessageImageLabels {
  /** Fallback display name for an unnamed image. */
  image: string
  /** Thumbnail tooltip inviting the original-image preview. */
  open: string
  /** Accessible thumbnail label; receives the image's display name. */
  openNamed: (label: string) => string
  /** Loading placeholder shown until bytes resolve. */
  loading: string
  /** Retry-control label shown when the load fails. */
  loadFailed: string
  /** Lightbox strings forwarded to the opened preview. */
  lightbox: ImageLightboxLabels
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Root-scoped image gallery input with explicit reading authority and optional caller copy. */
export interface MessageImagesContentInput extends MessageImagesOwnerProps {
  readonly labels?: MessageImageLabels
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Transform inputs and independently controlled rendering behavior. */
export interface UserTextInput extends UserTextDocumentInput {
  /** Enable renderer-owned reference actions; omitted values keep references read-only. */
  readonly interactive?: boolean
  /** Use CSS single-line overflow ellipsis without shortening source text. */
  readonly ellipsis?: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Rule invalidation and document evaluation supplied by the data layer. */
export interface UserTextInjected {
  hooks: { userTextRevision: ObservableSnapshot<number> }
  /** Each invocation creates a caller-owned data-layer cache without registry subscriptions. */
  createUserTextEvaluator: () => UserTextEvaluator
  /** Report a failed rule while the original text remains visible. */
  reportTransformFailure: (error: unknown) => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** JSON-only owner data common to every business text node. */
export interface UserTextNodeOwnerProps {
  readonly raw: string
  readonly interactive: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Complete props for the selected business node, including its Session scope. */
export type UserTextNodeProps<Id extends UserTextId = UserTextId> =
  PropsRuntime<'conversation.user.text.node', Id>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Selector hook over the current Session's assembled Conversation. */
export type UseConversation = SnapshotSelectorHook<ConversationSnapshot>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Selector hook over the registered Conversation View roster. */
export type UseConversationViews = SnapshotSelectorHook<readonly ViewTab[]>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner share of the Hero agent-preset control. */
export interface HeroAgentPresetOwnerProps {
  /** Marker field: the occupant owns its roster and staged selection. */
  children?: never
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Header actions derive their state from standard Session props. */
export interface ConversationHeaderActionOwnerProps {
  /** Marker field: entries receive no owner-specific values. */
  children?: never
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** The header corner's occupant derives its state from standard Session props. */
export interface ConversationHeaderCornerOwnerProps {
  /** Marker field: the occupant receives no owner-specific values. */
  children?: never
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** The leading seat exposes global navigation independently of a Session. */
export interface ConversationHeaderLeadingOwnerProps {
  /** Marker field: the occupant receives no owner-specific values. */
  children?: never
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Plain breadcrumb data handed to the optional lineage renderer. */
export interface ConversationHeaderLineageOwnerProps {
  /** Session represented by this breadcrumb title. */
  lineageSessionId: SessionId
  /** Display title available to a combined title/control renderer. */
  displayTitle: string
  /** Navigate to an ancestor title when present. */
  openTitle?: () => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Point-in-time owner values for composer extension entries. */
export interface InputZone {
  readonly session: SessionSnapshot
  readonly input: InputState
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Conversation View entries obtain their data from registered standard hooks. */
export interface ConvViewOwnerProps {
  /** Open a tool call's inspector when an inspection target is available. */
  inspectCall: ((callId: string) => void) | undefined
  /** Open one model request's inspector record when an inspection target is available. */
  inspectRequest: ((turn: number, step: number) => void) | undefined
  /** Focus request addressed to the selected View. */
  viewRequest: ConversationViewRequest | null
  /** Select a View and address one Session entity focus to it; ignored unless that View accepts the focus kind. */
  openView: (view: string, focus: ConversationFocus) => void
  /** Acknowledge the current one-shot focus request. */
  completeViewRequest: () => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Base props of one target-owned Conversation View entry. */
export type ConvViewProps = PropsRuntime<'conversation.view'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/**
 * Moves the draft of the Session a Hero shows to the Session that replaces it. The occurrence owner calls it at most
 * once per pick, synchronously with the step that shows the new Session, while it still retains both Sessions.
 */
export type WorkspaceSessionAdopter = (sessionId: SessionId) => void

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/**
 * Handles a Workspace the Hero's picker chose: resolves that Workspace's blank Session, shows it in place of the
 * Session shown before, and calls `adopt` with it in the same step. A pick the owner no longer wants resolves
 * without calling `adopt`; a pick that failed rejects, and the owner reports the failure.
 */
export type WorkspaceSelectedHandler = (workspaceId: WorkspaceId, adopt: WorkspaceSessionAdopter) => Promise<void>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Business callbacks injected into the main Conversation shell. */
export interface ConversationShellInjected {
  /** Open the Workspace's blank Session as the main Session. */
  openWorkspace: WorkspaceSelectedHandler
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Business callbacks injected into the shared Conversation content. */
export interface ConversationInjected {
  /**
   * Move this occurrence's draft text and attachments to another Session. Both Sessions must be retained; a draft
   * with a submission in flight stays where it is.
   */
  moveDraft: WorkspaceSessionAdopter
  /** Session-addressed composer block source, or the stable absent source. */
  hooks: { composerBlock: ObservableSnapshot<ComposerBlock | undefined> }
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Business callbacks injected into the strict Session body. */
export interface ConversationSessionInjected {
  /** Package-owned View roster source bound only for the Conversation body. */
  readonly hooks: {
    readonly conversationViews: ObservableSnapshot<readonly ViewTab[]>
    readonly inspectCall: ObservableSnapshot<ConvViewOwnerProps['inspectCall']>
    readonly inspectRequest: ObservableSnapshot<ConvViewOwnerProps['inspectRequest']>
  }
  /** Bind input draft persistence to the Session-owned store instance. */
  bindDraftPersistence: (write: (draft: DraftSnapshot) => void) => () => void
  /** Select and activate one View while addressing one Session entity focus to it; ignored unless that View accepts the focus kind. */
  openView: (view: string, focus: ConversationFocus) => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** One customizable View tab listed in the More menu. */
export interface ConversationViewActionEntry {
  /** View id. */
  readonly id: string
  /** Resolved View label. */
  readonly label: string
  /** False while the View is manually unpinned. A pinned View still enters More when the header's width budget cannot hold it. */
  readonly pinned: boolean
  /** Whether this View is selected in this Session, independently of its pin state. */
  readonly active?: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner share of the View tab row's More menu rows. */
export interface ConversationViewActionsOwnerProps {
  /** Views outside the header in registration order. */
  readonly entries: readonly ConversationViewActionEntry[]
  /**
   * Select a View in this Session without changing its pin state.
   * @param id - Listed View id.
   */
  readonly onOpen: (id: string) => void
  /**
   * Pin or unpin a View in every Session.
   * @param id - Listed View id.
   * @param pinned - Whether the View is manually pinned; the width budget can still fold it into More.
   */
  readonly onPinnedChange: (id: string, pinned: boolean) => void
  /** Close the More menu. */
  readonly onDismiss: () => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Business callbacks injected into the strict Session header. */
export interface ConversationSessionHeaderInjected {
  /** Open the clicked title's actions. */
  /** Package-owned View roster source bound only for the Conversation header. */
  readonly hooks: {
    readonly conversationViews: ObservableSnapshot<readonly ViewTab[]>
    /** Ids of unpinned View tabs held in memory and shared by every Session until plugin reload. */
    readonly entryPins: ObservableSnapshot<readonly string[]>
    /** Whether `conversation.session.header.views.actions` has registrations. */
    readonly entryActions: ObservableSnapshot<boolean>
  }
  /**
   * Pin or unpin one View tab in every Session; Chat is ignored.
   * @param id - View id.
   * @param pinned - Whether the View is manually pinned; the width budget can still fold it into More.
   */
  setPinned: (id: string, pinned: boolean) => void
  /** Select a Session through the Session Controller. */
  open: (sessionId: SessionId) => void
  /** Select and activate one registered Conversation View. */
  selectView: (view: string) => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner share of the resident composer bar. */
export interface ComposerBarOwnerProps {
  /** Hero uses centered placement; composer uses the active bottom placement. */
  variant: 'hero' | 'composer'
  /** Conversation content occurrence rendering this composer; an unaddressed document paste reaches the main one. */
  occurrence: ConversationContentInputProps['variant']
  /** A feature-owned reason that makes message input inert while leaving model selection live. */
  blocked?: { readonly reason: string }
  /** Lock all message actions while preserving the resident composer surface. */
  disabled?: boolean
  /** Whether the shared Workspace picker is expanded. */
  workspacePickerOpen?: boolean
  /** Open the Workspace picker from the inert composer surface. */
  onRequestWorkspace?: () => void
  placeholder?: string
  /** Optional content rendered above the composer surface. */
  accessory?: ReactNode
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** One composer's entry in the document-level paste route. */
export interface ComposerFileIntakeTarget {
  /** Composer card containing every control of this composer. */
  readonly card: HTMLElement
  /** Conversation content occurrence rendering the composer. */
  readonly occurrence: ConversationContentInputProps['variant']
  /** Whether a routed paste may enter now; a refusing composer is skipped, and when no composer accepts the browser keeps the event. */
  readonly accepts: () => boolean
  /**
   * Add one routed paste through the composer's intake validation.
   * @param files - pasted browser files in clipboard order.
   * @param directories - members of `files` the clipboard entry API identified as directories.
   */
  readonly add: (files: readonly File[], directories?: ReadonlySet<File>) => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/**
 * Join the document-level paste route shared by every composer of the plugin instance.
 * @param target - the registering composer.
 * @returns the disposer leaving the route; the last disposer removes the route's document listeners.
 */
export type ComposerFileIntake = (target: ComposerFileIntakeTarget) => () => void

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Package-private operations injected into the resident composer bar. */
export interface ComposerBarInjected {
  /** Document paste routing across mounted composers. */
  registerFileIntake: ComposerFileIntake
  keyboard: ComposerKeyboard | undefined
  /**
   * Register one picked batch; resolves to the rejection copy or null. Where
   * the browser shell reports host paths (the Desktop application), files
   * and folders with a real path become `@path` references in the draft
   * instead of uploads; `directories` names the members the drop source
   * identified as directories.
   */
  addFiles: ((files: readonly File[], directories?: ReadonlySet<File>) => string | null) | undefined
  removeAttachment: ((id: DraftAttachmentId) => void) | undefined
  resolveDraftAttachments: ((ids: readonly DraftAttachmentId[]) => readonly ComposerAttachment[]) | undefined
  /** Restart one failed file upload; absent without a session. */
  retryFileUpload: ((id: DraftAttachmentId) => void) | undefined
  toggleCommandMenu: ((selection: EditSelection) => void) | undefined
  stop: (() => void) | undefined
  /**
   * Submit empty input to retry the displayed failed generation.
   * @param failureSeq - sequence of the displayed failed turn/end.
   */
  retry: ((failureSeq: SessionSeq) => void) | undefined
  hooks: {
    /** Readable sequence while the fixed Stop command is registered. */
    stopShortcut: ObservableSnapshot<readonly string[]>
    /**
     * Live busy-state submission preference: the delivery mode plain Enter
     * and the primary Send button use while the addressed agent is busy.
     */
    busyEnter: ObservableSnapshot<BusyEnterBehavior>
    /** Live per-draft upload states for drafts that upload when added. */
    fileUploads: ObservableSnapshot<DraftFileUploads>
    notices: ObservableSnapshot<InputNotice | null>
    lexicon: ObservableSnapshot<ReadonlyMap<'/' | '@', readonly string[]>>
    menuLauncher: ObservableSnapshot<string | null>
  }
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner share of the named plan, permission, and model controls. */
export interface InputControlOwnerProps {
  /** Whether the composer currently refuses interaction. */
  locked: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** A toolbar activity hides ordinary accessory controls while expanded; its occupant must release expansion on unmount. */
export interface InputActivityOwnerProps extends InputControlOwnerProps {
  /** @param active - whether the occupant needs the toolbar width before the submit action. */
  onActiveChange: (active: boolean) => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Composer bar props for a registration's child keys. The default preserves the original child slots. */
export type ComposerBarProps<K extends keyof ChildrenDecl = keyof typeof baseComposerChildren> =
  PropsRuntime<'conversation.composer.bar'>
  & PropsRenderSlots<K>
  & InjectFace<ComposerBarInjected>
  & PropsLocale<'conversation'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner data for the built-in editor's placeholder selectors. */
export interface InputPlaceholderOwnerProps {
  /** Session displayed by this editor. */
  readonly sessionId: SessionId
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner values used to elect a composer takeover. */
export interface ComposerChainProps {
  /** Current Session identity used by temporary business-owned entries. */
  sessionId: SessionId | undefined
  /** Current Session lifecycle state, absent without a selected Session. */
  session: SessionSnapshot | undefined
  /** Effective business-owned interaction awaiting the user in this Session. */
  pendingInteraction: SessionPendingInteraction | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Conversation state exposed to scroll-body frame layers. */
export interface HeroFrameOwnerProps {
  /** Whether the body shows the blank home of a standalone, non-embedded Conversation. */
  hero: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Brand-mark presentation selected by the blank home. */
export interface HeroBrandMarkOwnerProps {
  /** Requested square edge in pixels. */
  size: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the resident optional-Session Conversation shell. */
export type ConversationSlotProps =
  PropsRuntime<'main.conversation'>
  & PropsRenderSlots<'conversation.header'>
  & PropsRenderFactories

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Inputs shared by main and embedded Conversation content occurrences. */
export interface ConversationContentInputProps {
  variant: 'main' | 'embedded'
  phase: 'settling' | 'hero' | 'active'
  hero: boolean
  /** What a Workspace picked in the Hero does in this occurrence; the main occurrence opens it as the main Session. */
  onWorkspaceSelected: WorkspaceSelectedHandler
  /** Text the blank-session Hero shows instead of its default headline and preview badge. */
  headline?: string | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Values passed from shared content to its occurrence-selected width controls. */
export interface ConversationWidthControlsInputProps {
  /** Mounted Conversation body measured and styled by the selected controls. */
  container: HTMLDivElement | null
  /** Current body phase; handles render only for an active transcript. */
  phase: ConversationContentInputProps['phase']
}

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the reusable Conversation Factory definition. */
export type ConversationContentProps = FactoryComponentPropsOf<'conversation.content'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Shared target-neutral Conversation store handle. */
export type ConversationStore = ReturnType<typeof createConversationStore>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the Factory's caller-selectable Conversation View position. */
export type ConversationViewsProps = FactoryLocalComponentPropsOf<'conversation.content', 'views'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the Factory's caller-selected width-control position. */
export type ConversationWidthControlsProps =
  FactoryLocalComponentPropsOf<'conversation.content', 'widthControls'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the strict Session body. */
export type ConversationSessionSlotProps =
  PropsRuntime<'conversation.session'>
  & PropsRenderSlots<'conversation.view'>
  & PropsStore<ConversationStore>
  & InjectFace<ConversationSessionInjected>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the resident navigation header. */
export type ConversationHeaderProps =
  PropsRuntime<'conversation.header'>
  & PropsRenderSlots<'conversation.header.leading' | 'conversation.session.header'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the strict Session header. */
export type ConversationSessionHeaderSlotProps =
  PropsRuntime<'conversation.session.header'>
  & PropsRenderFactories
  & PropsRenderSlots<
    'conversation.session.header.lineage'
    | 'conversation.session.header.actions'
    | 'conversation.session.header.utilities'
    | 'conversation.session.header.corner'
    | 'conversation.session.header.views.actions'
  >
  & PropsStore<ConversationStore>
  & InjectFace<ConversationSessionHeaderInjected>
  & PropsLocale<'conversation'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Full props of the draft-attachment renderer. */
export type ComposerAttachmentsProps =
  PropsRuntime<'conversation.input.attachments'> & PropsLocale<'conversation'>

/* verbatim from packages/client/ui-conversation/src/client/contract/slots.ts */
/** Owner share common to blank-session Workspace pickers. */
export interface EmptyWorkspaceOwnerProps {
  open: boolean
  anchorRef?: RefObject<HTMLElement | null>
  /** Currently selected Workspace, when available. */
  selectedId?: WorkspaceId | undefined
  onPick: (workspaceId: WorkspaceId) => void
  onClose: () => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/context-producer.ts */
/** Shared types for target-owned context-source projections. */

/**
 * Which model-facing role a logged non-user message plays.
 *
 * `recall` marks material lifted out of another session's log; `inject` marks
 * every other producer-supplied context. Mid-turn steering is the third role
 * the transcript distinguishes, but it has its own event and node kind
 * (`steering/message` / `SteeringMessageNode`) and never reaches here.
 */
export type ContextRole = 'inject' | 'recall'

/* verbatim from packages/client/ui-conversation/src/client/contract/context-producer.ts */
/** Role and producer name presented for one logged non-user message. */
export interface ContextProducerView {
  /** The role this context plays in the model-facing conversation. */
  role: ContextRole
  /**
   * Producer name for the row header, taken from the durable source: the
   * instruction paths, the referenced session titles, the plugin id, or the
   * bare source kind for a producer this UI version does not know. Null only
   * when the source carries no readable kind at all.
   */
  label: string | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/context-producer.ts */
/**
 * One durable context form this UI version knows how to present. Target
 * projections map absent or unknown forms to their opaque presentation so
 * logs written by older, newer, or foreign producers remain visible.
 */
export type KnownContextForm = 'instructions' | 'catalog' | 'snapshot' | 'notice' | 'relay' | 'recall'

/* verbatim from packages/client/ui-conversation/src/client/conversation/assembly.ts */
/**
 * Observable faces published for one Session's Conversation assembly. Every face follows the
 * Session only while a reference retains the `conversation` facet.
 */
export interface ConversationBinding {
  readonly snapshot: ObservableSnapshot<ConversationSnapshot>
  /**
   * Identity-stable source of the latest turn number, undefined unless its start is loaded and it remains open.
   * Turn changes publish synchronously while the facet is retained, including without an active View.
   */
  readonly openTurn: ObservableSnapshot<number | undefined>
  /**
   * Add one selected target to the Session's monotonic active set; while the facet is not retained,
   * the target's view stays empty until retention folds the window.
   * @param target - registered or subsequently registered Conversation target.
   */
  activate(target: string): void
  /**
   * Resolve one target-owned snapshot source.
   * The first subscriber activates the target unless shell selection already
   * activated it; activation lasts for the remaining Session lifetime.
   * @param target - registered Conversation target.
   * @returns identity-stable source following the target.
   */
  target<Target extends Extract<keyof ConversationViewSnapshotMap, string>>(
    target: Target,
  ): ObservableSnapshot<ConversationViewSnapshotMap[Target] | undefined>
  /**
   * Keep the loaded rows before the Session's latest inherited `session/end-seed` marker out of the
   * assembled window, or let them back in; `snapshot.inheritedHistoryFolded` reports whether rows are withheld.
   * Changing the fold re-assembles the loaded window; pages loaded afterwards are not cut.
   * @param folded - whether inherited history stays out of the window.
   */
  setInheritedHistoryFolded(folded: boolean): void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Existing Node identity, without allocating another execution Node. */
export type NodeKey = Branded<'ConversationNodeKey'>

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Definition-local group identity within one Session and target. */
export type GroupKey = Branded<'ConversationGroupKey'>

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** One whole Node or a renderer-owned part of that Node. */
export interface NodeReference {
  readonly kind: 'node'
  readonly key: NodeKey
  readonly groupPart?: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Root-list reference to a separately observed group. */
export interface GroupReference {
  readonly kind: 'group'
  readonly key: GroupKey
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** The two supported root rendering positions. */
export type RenderEntry = NodeReference | GroupReference

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Immutable group data and its ordered, non-nested Node references. */
export interface GroupSnapshot<Data> {
  readonly key: GroupKey
  readonly data: Data
  readonly members: readonly NodeReference[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/**
 * One atomic grouping update. Replacement input requires entries and a complete
 * group replacement; apply input may omit entries to preserve the root list.
 * Group removal never deletes source Nodes.
 */
export interface GroupUpdate<Data> {
  /** Complete root sequence; only its Node references and referenced group members render. */
  readonly entries?: readonly RenderEntry[]
  readonly groups:
    | { readonly kind: 'replace'; readonly snapshots: readonly GroupSnapshot<Data>[] }
    | {
      readonly kind: 'apply'
      readonly upserts: readonly GroupSnapshot<Data>[]
      readonly removes: readonly GroupKey[]
    }
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Target-processed Node values before and after one update. */
export interface NodeChange<Node> {
  readonly previous: Node | undefined
  readonly current: Node
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Owning Turn and immediate neighbours in the target's visible Node order. */
export interface GroupNodePosition {
  readonly turn: number | undefined
  readonly previous: NodeKey | undefined
  readonly next: NodeKey | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Target-local inputs; apply includes lifecycle changes without Node upserts. */
export type ConversationGroupInput<Node> = GroupInputNodes<Node> & (
  | { readonly kind: 'replace' }
  | {
    readonly kind: 'apply'
    readonly changes: readonly NodeChange<Node>[]
    readonly changedTurns: readonly number[]
    /** Turns whose visible keys or immediate neighbours changed, including removal and cross-Turn moves. */
    readonly changedTurnOrders: readonly number[]
  }
)

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Framework-owned State for one Session's registered Group Definition. */
export interface ConversationGroupContext<State> {
  readonly state: State
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Business grouping rules, driven after the target Builder has installed Nodes. */
export interface ConversationGroupDefinition<
  Node extends ConversationViewNode = ConversationViewNode,
  State = unknown,
  Data = unknown,
> {
  readonly kind: string
  readonly target: string
  /** @returns initial Session-local grouping State. */
  create(): State
  /**
   * Consume target Node changes, not raw Session events or presentation modes.
   * @param context - current Session-local State.
   * @param input - current target inputs; its readers are valid only during this call.
   * @returns State adopted by the framework.
   */
  update(context: ConversationGroupContext<State>, input: ConversationGroupInput<Node>): State
  /**
   * Materialize pending grouping changes without changing the business State.
   * @param context - State adopted after update.
   * @returns complete output for replace input; an update or null when unchanged for apply input.
   */
  buildGroups(context: ConversationGroupContext<State>): GroupUpdate<Data> | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Merge-extensible group data associated with each registered target. */
export interface ConversationGroupDataMap {}

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Group data declared by a target; undeclared targets have no group payload. */
export type ConversationGroupData<Target extends string> =
  Target extends keyof ConversationGroupDataMap ? ConversationGroupDataMap[Target] : never

/* verbatim from packages/client/ui-conversation/src/client/contract/groups.ts */
/** Stable grouped reader; data-only updates preserve entries and member arrays. */
export interface ConversationGroupedView<Data> {
  readonly entries: readonly RenderEntry[]
  /**
   * Observe a group without subscribing to the root sequence.
   * @param key - group identity within this target.
   * @returns an identity-stable source, whose value is absent after removal.
   */
  groupSource(key: GroupKey): ObservableSnapshot<GroupSnapshot<Data> | undefined>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/snapshot.ts */
/** Latest registered target snapshots and their shell-level activity. */
export interface ConversationSnapshot {
  readonly views: ConversationViewSnapshotStore
  readonly activeTargets: ReadonlySet<string>
  /** Whether loaded rows before the Session's latest inherited `session/end-seed` marker are withheld; absent means none. */
  readonly inheritedHistoryFolded?: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/snapshot.ts */
/** Shell phase derived from Session lifecycle and registered target activity. */
export type ConversationPhase = 'blank' | 'engaging' | 'active'

/* signature verbatim from packages/client/ui-conversation/src/client/contract/snapshot.ts */
export declare function conversationPhase(
  session: SessionSnapshot,
  conversation: ConversationSnapshot,
): ConversationPhase;

/* verbatim from packages/client/ui-conversation/src/client/contract/composer-blocks.ts */
/** Why one session's composer is inert. */
export interface ComposerBlock {
  /** Localized placeholder owned by the plugin that raised the block. */
  readonly reason: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/composer-blocks.ts */
/** The registry face other plugins reach through `ctx.conversation.blocks`. */
export interface ComposerBlocks {
  /**
   * Raise or clear this session's block.
   * @param sessionId - Session whose composer is affected.
   * @param block - Block to raise, or undefined to clear it.
   */
  set(sessionId: SessionId, block: ComposerBlock | undefined): void
  /**
   * Resolve the observable block state for one Session.
   * @param sessionId - Session to observe.
   * @returns Identity-stable block store.
   */
  storeFor(sessionId: SessionId): SnapshotStore<ComposerBlock | undefined>
  /**
   * Drop one Session's store.
   * @param sessionId - Session being released.
   */
  forget(sessionId: SessionId): void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Pick-time draft span guarded by the input revision. */
export interface TokenSpan {
  readonly start: number
  readonly end: number
  readonly draftRev: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Structured reference inserted by an input-trigger source. */
export interface ReferenceInsert {
  readonly source: string
  readonly ref: string
  readonly label: string
  readonly appearance?: 'session' | 'file' | 'folder'
  readonly clipboardText: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Persisted reference data without the current editor's occurrence identity. */
export type DraftReference = Omit<Occurrence, 'occurrenceId'>

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** One atomic quote in clipboard-text coordinates. */
export interface DraftQuote {
  readonly offset: number
  readonly length: number
  /** Selected text before Markdown quote prefixes are added. */
  readonly text: string
  /** Readable display the inserting owner supplied; the draft text and the sent message still carry `text`. */
  readonly summary?: QuoteSummary | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/**
 * Persisted command chip opening a draft. The claim itself (its submit
 * closure) is not persisted; the input rebuilds it from the token through the
 * trigger pipeline when the draft is restored.
 */
export interface DraftCommand {
  /** Claim token with its argument separator, e.g. `/goal `; the draft text starts with the token without the separator. */
  readonly token: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/**
 * Editor-independent content. Reference spans are ordered, non-overlapping UTF-16
 * ranges whose text equals clipboardText and that follow a leading command
 * token; runtime node identities are excluded.
 */
export interface DraftSnapshot {
  readonly text: string
  readonly references: readonly DraftReference[]
  readonly command?: DraftCommand
  readonly quotes?: readonly DraftQuote[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Plain initial text or an existing document with explicit reference identities. */
export type DraftInput = string | DraftSnapshot

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Keyboard keys intercepted by an open trigger menu. */
export type ArbitrateKey = 'up' | 'down' | 'enter' | 'escape' | 'tab' | 'tabBack'

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Trigger-menu keyboard routing result. */
export type ArbitrateOutcome = 'consumed' | 'pick-highlighted' | 'pass'

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/**
 * The InputBar-exclusive keyboard/DOM command face: synchronous
 * returns and event-handler semantics that must not enter the public provide
 * channel. Handed to the composer-bar entry through its own inject —
 * package-internal, never across a plugin boundary. The session shell
 * satisfies it structurally. Text editing itself rides the shell's Lexical
 * editor (exposed here for the contenteditable binding); the members below
 * are the submit-plane and trigger-pipeline verbs the editor does not own.
 */
export interface ComposerKeyboard {
  /** Live machine state for event-handler reads (render reads go through useInput). */
  readonly snapshot: InputState
  /** The shell-owned Lexical editor the composer binds its contenteditable to. */
  readonly editor: LexicalEditor
  /** Submit with an explicit delivery mode resolved by the submission policy (Enter gestures and the primary Send button). */
  submit(mode: InputSubmitMode, source?: 'click' | 'enter'): void
  /**
   * Steer every still-pending queued message into the running turn (the
   * empty-draft accelerated-Enter gesture; the queue dock's per-row steer
   * button is the same operation applied to the whole queue).
   */
  steerQueue(): void
  /** Insert pasted plain text over the current editor selection (reference-placeholder-sanitized). */
  paste(text: string): void
  /**
   * The live selection as a detect-coordinate span (menu-launcher synthetic
   * hits replace it on pick); an absent selection answers a collapsed span at
   * the document end.
   */
  caretSpan(): EditSelection
  /** Keyboard arbitration while the menu is open ('pass' when no pipeline). */
  arbitrate(key: ArbitrateKey, composing: boolean): ArbitrateOutcome
  /** Space adjudication; true = the input applied a claim — caller preventDefaults. */
  space(): boolean
  /** Dismiss the popupSelect shell (any interaction outside the box). */
  dismissPopup(): void
  /**
   * Replace the draft with the text of an adjacent human prompt in the loaded
   * Session history; the caller passes only arrows with the caret at the
   * draft end. Browsing starts from an empty draft and continues only while
   * the draft is the unedited prompt it last showed, so typed or edited text
   * is never replaced; moving past the newest prompt returns to the empty
   * draft. Each step is an ordinary undoable edit.
   * @param direction - history direction.
   * @returns whether an adjacent prompt exists and the replacement is scheduled;
   * inside a key command it runs after that update, and the caller consumes the key.
   */
  recallHistory(direction: 'older' | 'newer'): boolean
  /**
   * Bind the mounted composer's file action and live intake availability.
   * @param picker - availability query and native file-dialog opener.
   * @returns the unbind disposer.
   */
  bindFilePicker(picker: { available(): boolean; open(): void }): () => void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/** Half-open [start, end) range/selection in detect-projection coordinates. */
export interface EditSelection {
  readonly start: number
  readonly end: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/draft-editor.ts */
/**
 * One reference occurrence projected from the editor's chip nodes, in
 * clipboard-text coordinates. Identity is occurrenceId — a stable per-shell
 * assignment per chip NodeKey, so same-named references stay independently
 * addressable and survive undo. label/appearance/clipboardText are the
 * owner's insert-time projections cached on the node (invalid flips instead
 * of dropping the occurrence).
 */
export interface Occurrence {
  /** Shell-assigned stable identity (monotonic per shell, keyed by NodeKey). */
  readonly occurrenceId: number
  /** Owning source name (serializer routing key). */
  readonly source: string
  /** Owner-scoped reference id. */
  readonly ref: string
  /** Offset in the clipboard-text projection. */
  readonly offset: number
  /** Length in the clipboard-text projection; the occurrence occupies exactly [offset, offset+length). */
  readonly length: number
  /** Inline display label (insert-time cache). */
  readonly label: string
  /** Optional domain glyph (insert-time cache). */
  readonly appearance?: ReferenceInsert['appearance']
  /** Clipboard / persistence projection, e.g. `/name` (insert-time cache, never the model form). */
  readonly clipboardText: string
  /** Owner-resolution failure flag: the chip renders the failure treatment. */
  readonly invalid?: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Attachment payload passed to a claimed command submission. */
export type SubmitAttachment =
  | {
    readonly type: 'image'
    readonly mediaType: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif'
    readonly data: string
    readonly name?: string
  }
  | { readonly type: 'file'; readonly receiptId: string }

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Command serialization result for one ordered attachment draft. */
export interface DraftAttachmentSerializationResult {
  readonly attachments: readonly SubmitAttachment[]
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Settled result of a command or default composer submission. */
export interface SubmitOutcome {
  readonly kind: 'success' | 'error'
  readonly text?: string
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Command-mode credential supplied by one input-trigger source. */
export interface CommandClaim {
  /** Catalog command name without the leading slash (the key of per-command composer copy such as `hint.*`). */
  readonly name: string
  /** Command spelling followed by its argument separator; the composer shows the spelling as a chip and inserts the separator after it. */
  readonly token: string
  readonly hint?: string
  readonly attachments?: boolean
  /**
   * Submit the claimed command.
   * @param args - command text after the claimed token.
   * @param actx - current Session scope.
   * @param attachments - serialized draft attachments accepted by the claim.
   * @returns command settlement.
   */
  submit(args: string, actx: Context, attachments: readonly SubmitAttachment[]): Promise<SubmitOutcome>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Result of trigger-source adjudication. */
export type PickOutcome =
  | { readonly claim: CommandClaim }
  | { readonly insert: ReferenceInsert }
  | { readonly text: string; readonly continue?: boolean }
  | 'handled'
  | undefined

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Scoped request to enter command mode. */
export interface BeginCommandRequest {
  readonly claim: CommandClaim
  readonly span: TokenSpan
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Scoped request to insert a structured reference. */
export interface InsertReferenceRequest {
  readonly reference: ReferenceInsert
  readonly span: TokenSpan
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Scoped request to consume a command token after business settlement. */
export interface ConsumeTokenRequest {
  readonly guard:
    | { readonly kind: 'span'; readonly span: TokenSpan }
    | { readonly kind: 'bare-token'; readonly token: string }
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Scoped request to insert ordinary completion text. */
export interface InsertTextRequest {
  readonly text: string
  readonly span: TokenSpan
  readonly continue?: boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Trigger hit used to open one source programmatically. */
export interface InputTriggerHit {
  readonly trigger: '/' | '@'
  readonly query: string
  readonly quoted: boolean
  readonly position: 'leading' | 'inline'
  readonly span: TokenSpan
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Structural per-Session trigger provider consumed by the input shell. */
export interface InputTriggerController {
  readonly launcher: ObservableSnapshot<string | null>
  readonly lexicon: ObservableSnapshot<ReadonlyMap<'/' | '@', readonly string[]>>
  /** @param draft - current draft. @param caret - caret offset. @param guard - availability tier. @param draftRev - input revision. */
  track(
    draft: string,
    caret: number,
    guard: { readonly tier: 'plain' | 'claimed' | 'frozen' },
    draftRev: number,
  ): void
  /** @param key - intercepted key. @param composing - whether IME composition is active. @returns routing result. */
  arbitrate(key: ArbitrateKey, composing: boolean): ArbitrateOutcome
  /** @returns whether Space applied a trigger result. */
  onSpace(): boolean
  /** @param source - reference source. @param ref - source-local id. @param signal - submit cancellation. @returns model text. */
  serializeReference(source: string, ref: string, signal: AbortSignal): Promise<string>
  /** @param line - trimmed draft. @param signal - submit cancellation. @param envelope - attachment count. @returns winning result. */
  adjudicate(
    line: string,
    signal: AbortSignal,
    envelope: { readonly attachments: number },
  ): Promise<PickOutcome>
  /**
   * Resolve the claim a persisted command chip names without acting on it.
   * @param token - command spelling without its argument separator, e.g. '/goal'.
   * @param signal - restore-attempt abort.
   * @returns the claim, or undefined when no source claims the token; rejects when catalog warmup fails.
   */
  resolveClaim(token: string, signal: AbortSignal): Promise<CommandClaim | undefined>
  /**
   * @param source - chip owner, or undefined for a text reference.
   * @param reference - source id and glyph.
   * @returns whether a preview opened.
   */
  openReference(source: string | undefined, reference: Pick<ReferenceInsert, 'ref' | 'appearance'>): boolean
  /** @param source - source name. @param hit - synthetic trigger hit. */
  toggleSource(source: string, hit: InputTriggerHit): void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Browser-runtime identity of one unsent attachment draft. */
export type DraftAttachmentId = Branded<'DraftAttachmentId'>

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/**
 * The scoped-event application verbs: the hub's bail listeners call these,
 * and the boolean answer IS the event's bail value (true ⟺ the editor
 * applied the edit after phase and span guards).
 */
export interface InputTarget {
  /** Replace the leading trigger span with a command chip and enter claimed (span-CAS'd). */
  beginCommand(claim: CommandClaim, span: TokenSpan): boolean
  /** Replace the trigger span with one reference chip (span-CAS'd). */
  insertReference(ref: ReferenceInsert, span: TokenSpan): boolean
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Per-session input facade owned by the conversation wiring layer. */
export interface SessionInput extends InputTarget {
  /**
   * Insert text as an atomic quote.
   * @param text - nonblank selection; the sent message carries it as a Markdown blockquote.
   * @param summary - readable display shown in the composer instead of `text`.
   * @returns whether editing accepted it.
   */
  insertQuote(text: string, summary?: QuoteSummary): boolean

  /** Replace the whole draft with plain text, removing inline reference chips. */
  setDraft(text: string): void
  /** Append ordered browser-owned attachment ids; busy admission phases refuse. */
  addAttachments(ids: readonly DraftAttachmentId[]): boolean
  /**
   * Insert file references after the retained selection in one undo step without replacing text.
   * @param references - validated reference chips in source order.
   * @returns false while {@link canInsertReferences} is false or when the editor refuses insertion.
   */
  addReferences(references: readonly ReferenceInsert[]): boolean
  /**
   * Read whether {@link addReferences} can currently edit the draft. Callers read it when they
   * present the operation; the answer does not notify changes, and addReferences rechecks it.
   * @returns false after disposal, during submission, for removed or non-continuable subagent Sessions,
   * and while a composer block is set.
   */
  canInsertReferences(): boolean
  /** Remove one browser-owned attachment id; busy admission phases refuse. @returns whether the id was removed. */
  removeAttachment(id: DraftAttachmentId): boolean
  /** Drop ids whose browser-owned objects no longer exist. */
  pruneAttachments(ids: readonly DraftAttachmentId[]): void
  /**
   * THE complexity sink: enter adjudication, submit transaction, and the default sink live inside.
   * @param mode - delivery intent retained through asynchronous adjudication and serialization.
   */
  submit(mode?: InputSubmitMode, source?: 'click' | 'enter'): void
  /**
   * Surface a notice outside the machine's own effect stream: detached
   * command results and business notifications render through here.
   * Session-routed — resolving the facade via SessionInputResolver.for(actx) lands
   * the notice on that session's composer, so a result arriving after a
   * session switch still reaches its own session.
   * @param level - severity tier.
   * @param text - notice body.
   */
  notify(level: 'info' | 'error', text: string): void

  /**
   * Return the keyboard to the composer with the caret it last held, for
   * callers that took focus away from it (an overlay that held its own).
   */
  focus(): void
  /** Input state store (InputZone currency + decorations read here). */
  readonly state: SnapshotStore<InputState>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Session-addressed access to the per-session input facade. */
export interface SessionInputResolver {
  /** Resolve the facade for one session-scope ctx. */
  for(actx: Context): SessionInput
  /**
   * Prepare the exact retained Session before navigation publishes it.
   * @param binding - target Session generation, already retained by the caller.
   * @param options - content to adopt and the handling of an existing draft.
   * @returns applied, preserved, or blocked by a pending submission or disposal.
   * @throws when binding is not the currently retained Session generation.
   */
  requestDraftInitialization(binding: SessionBinding, options: DraftInitializationOptions): DraftInitializationResult
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Initial text for a target Session; attachments remain under their existing owner. */
export interface DraftInitializationOptions {
  readonly prompt?: string
  /** `true` acts as `whenDraftExists: 'replace'`; ignored when `whenDraftExists` is set. */
  readonly clearPreviousDraft?: boolean
  /**
   * Handling of a target that already has text or attachments: `replace` swaps the text and
   * inline references for the prompt (or clears them without one), `append` adds the prompt
   * as new paragraphs after the existing text, and `keep` leaves the draft unchanged. Omitted,
   * it is `replace` when `clearPreviousDraft` is true and `keep` otherwise.
   */
  readonly whenDraftExists?: 'replace' | 'append' | 'keep'
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** An initialization request never waits for a React mount or a remote catalog. */
export type DraftInitializationResult = 'applied' | 'preserved' | 'blocked'

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/**
 * The public input action face provided to every session-scope slot
 * component: stable-identity callbacks, mirroring the
 * useStore+actions convention. Command-style handles (arbitrate/space/
 * paste/…) stay InputBar-private and never ride this face.
 */
export interface InputActions {
  /**
   * Insert one nonblank quote.
   * @param text - selected text; the sent message carries it as a Markdown blockquote.
   * @param summary - readable display shown in the composer instead of `text`.
   * @returns whether editing accepted it.
   */
  insertQuote(text: string, summary?: QuoteSummary): boolean
  /** @returns a revision-guarded copy of the current editor selection. */
  captureInsertion(): TokenSpan
  /**
   * Insert asynchronous text without replacing subsequent edits or reference chips.
   * @param text - plain text to insert in one undo step.
   * @param span - captured selection and draft revision.
   * @returns false when the draft changed or submission locked the editor.
   */
  insertText(text: string, span: TokenSpan): boolean
  /** Replace the whole draft with plain text, removing inline reference chips. */
  setDraft(text: string): void
  /** Write the current semantic document through the mounted persistence callback. */
  persistDraft(): void
  /** Append ordered browser-owned attachment ids; busy admission phases refuse. */
  addAttachments(ids: readonly DraftAttachmentId[]): boolean
  /** Remove one browser-owned attachment id; busy admission phases refuse. */
  removeAttachment(id: DraftAttachmentId): void
  /** Drop ids whose browser-owned objects no longer exist. */
  pruneAttachments(ids: readonly DraftAttachmentId[]): void
  /** Enter submission (adjudication / claim transaction / default sink inside). */
  submit(): void
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** One surfaced notice (command results, adjudication failures). seq keys re-render of repeats. */
export interface InputNotice {
  readonly level: 'info' | 'error'
  readonly text: string
  readonly seq: number
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Guard union of the scoped consume-token event, checked by the shell. */
export type ConsumeTokenGuard = ConsumeTokenRequest['guard']

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/** Published input state (the currency; per-session). */
export interface InputState {
  /** Clipboard-text projection of the editor document (chips expanded to their clipboard form). */
  readonly draft: string
  /** Ordered runtime-only attachment ids; browser objects stay in ConversationController. */
  readonly attachmentIds: readonly DraftAttachmentId[]
  /** Monotonic editor revision (span CAS compares against this). */
  readonly draftRev: number
  /**
   * Submit plane: `adjudicating` while a `/` line is checked against the
   * commands, `submitting` while a claimed command runs, and `sending` while
   * an ordinary message waits for the Host to accept it. The editor and the
   * attachments are read-only in all three.
   */
  readonly phase: 'plain' | 'adjudicating' | 'claimed' | 'submitting' | 'sending'
  /** Present exactly while claimed/submitting (claim snapshot during flight; submit closure withheld). */
  readonly claim?: { readonly name: string; readonly token: string; readonly hint?: string; readonly attachments?: boolean }
  /** Reference occurrence view of the editor's chips, sorted by offset. */
  readonly occurrences: readonly Occurrence[]
  /** Messages still waiting for their own turn. */
  readonly queue: InboxState['next-turn']
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/**
 * One in-flight submission attempt: the ONLY id concept in the submit plane.
 * Created on enter; carried by adjudicated/submit-settled/sink-settled
 * events; stale attempts are dropped (anti-backwash). Command and message
 * attempts hold the single frozen in-flight slot, so the draft they carry is
 * the one the user sent. release/session teardown aborts the attempt, keeping
 * every promise bounded.
 */
export interface SubmitAttempt {
  readonly seq: number
  readonly signal: AbortSignal
  /** Clipboard-projection draft captured when the user sent. */
  readonly draftSnapshot: string
  /** Reference chips of the sent draft, captured with it. */
  readonly occurrences: readonly Occurrence[]
  /** Quotes of the sent draft, captured with it. */
  readonly quotes: readonly DraftQuote[]
  /** Attachments of the sent draft, captured with it, in order. */
  readonly attachmentIds: readonly DraftAttachmentId[]
  /** Default-message delivery intent retained while slash adjudication is pending. */
  readonly mode: InputSubmitMode
  /** Original message occurrence, retained across command arbitration. */
  readonly submission?: MessageSubmission
}

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/**
 * Submit-machine input events (the machine's single write path). Text
 * mutation lives in the editor; the machine only observes the draft through
 * event payloads (leading command chip, enter snapshots, settlement decisions).
 */
export type InputEvent =
  /** Editor content changed; carries the claim of the leading command chip, if any (zero effects). */
  | { readonly type: 'draft-changed'; readonly command: CommandClaim | undefined }
  /** The editor inserted a command chip: enter claimed. */
  | { readonly type: 'claim'; readonly claim: CommandClaim }
  /** Enter submission with the current clipboard projection, its reference chips, its quotes, and its attachments. */
  | {
    readonly type: 'enter'
    /** Explicit retry may submit an empty draft through the default sink. */
    readonly allowEmpty?: boolean
    readonly mode: InputSubmitMode
    readonly draft: string
    readonly occurrences: readonly Occurrence[]
    readonly quotes: readonly DraftQuote[]
    readonly attachmentIds: readonly DraftAttachmentId[]
    readonly submission?: MessageSubmission
  }
  | { readonly type: 'adjudicated'; readonly attempt: SubmitAttempt; readonly outcome: PickOutcome }
  | { readonly type: 'adjudication-failed'; readonly attempt: SubmitAttempt; readonly message: string }
  /** Settlement carries the leading command chip's claim, which the claim follows after a failure. */
  | {
    readonly type: 'submit-settled'
    readonly attempt: SubmitAttempt
    readonly ok: boolean
    readonly command: CommandClaim | undefined
    readonly outcome?: SubmitOutcome
    readonly message?: string
  }
  /** Settlement of the message being sent: the Host accepted it, or refused it or failed. */
  | { readonly type: 'sink-settled'; readonly attempt: SubmitAttempt; readonly ok: boolean; readonly outcome?: SubmitOutcome; readonly message?: string }
  | { readonly type: 'release' }

/* verbatim from packages/client/ui-conversation/src/client/contract/input.ts */
/**
 * Submit-machine output effects (executed by the SessionInput shell; the
 * machine stays pure).
 */
export type InputEffect =
  | { readonly type: 'adjudicate'; readonly attempt: SubmitAttempt; readonly draft: string }
  | { readonly type: 'begin-submit'; readonly attempt: SubmitAttempt; readonly claim: CommandClaim; readonly args: string }
  /** Send the attempt's frozen draft, references, and attachments as one ordinary message. */
  | {
    readonly type: 'default-sink'
    readonly attempt: SubmitAttempt
    readonly draft: string
    readonly mode: InputSubmitMode
  }
  | { readonly type: 'notice'; readonly level: 'info' | 'error'; readonly text: string }
  /**
   * Clear the committed draft in the editor and cut undo history. A string
   * snapshot keeps a pure suffix typed during the Host round-trip (content
   * appended after the sent snapshot survives; interleaved edits cannot be
   * separated and clear whole); null clears unconditionally (an accepted
   * message froze the editor, so nothing was typed after it).
   */
  | { readonly type: 'commit-draft'; readonly retainSuffixOf: string | null }

/* verbatim from packages/client/ui-conversation/src/client/contract/user-text.ts */
/** Registered business IDs plus the document-owned `text` ID. */
export type UserTextId = Extract<keyof UserTextDataMap, string>

/* verbatim from packages/client/ui-conversation/src/client/contract/user-text.ts */
/** Original UTF-16 text and readonly Facts; absence is observable through `context.read`. */
export interface UserTextDocumentInput {
  readonly text: string
  readonly facts: Readonly<Partial<UserTextFacts>>
}

/* verbatim from packages/client/ui-conversation/src/client/contract/user-text.ts */
/** Discriminated JSON node over a nonempty half-open UTF-16 range in the original text. */
export type UserTextNode<K extends UserTextId = UserTextId> = {
  [Id in K]: {
    readonly id: Id
    readonly start: number
    readonly end: number
    readonly data: JsonPayload<UserTextDataMap[Id]>
  }
}[K]

/* verbatim from packages/client/ui-conversation/src/client/contract/user-text.ts */
/** Facts reader valid only during its owning synchronous query; never retain it. */
export interface UserTextTransformContext {
  /**
   * Record a field dependency, including an absent value; throws after the call returns or throws.
   * @param key - field of the caller's readonly Facts snapshot.
   * @returns the borrowed readonly value, or undefined when absent.
   */
  read<K extends keyof UserTextFacts>(key: K): UserTextFacts[K] | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/user-text.ts */
/** One forward matcher for business references or Text replacements; order only resolves same-start candidates. */
export interface UserTextRule<out Id extends string = string> {
  readonly id: Id
  /** Finite ascending priority; equal values use stable ID ordering, never plugin load order. */
  readonly order: number
  /**
   * Find one nearest original-text candidate at or after `from`, resolving own same-start alternatives deterministically.
   * Search uses original lexical boundaries, not the beginning of a sliced suffix. Queries are independent of accepted nodes.
   * @param text - complete original text; neither this string nor caller Facts may be mutated.
   * @param from - inclusive original UTF-16 start offset, advancing within one reconciliation.
   * @param context - synchronous Facts reader; all retained queries contribute dependencies.
   * @returns one nonempty node using this rule's ID or `text`, or undefined when no later candidate exists.
   * Text candidates preserve the exact source substring and may supply `data.display`.
   */
  match(this: void, text: string, from: number, context: UserTextTransformContext): (UserTextNode & { readonly id: Id }) | UserTextNode<'text'> | undefined
}

/* verbatim from packages/client/ui-conversation/src/client/contract/user-text.ts */
/**
 * Reconcile one document using current rules and independently cached candidate queries.
 * Reentrant calls throw. Failures carry ruleId and cause without publishing partial output;
 * failed queries retry when their offset, definition, original text, or read Facts change.
 * @param input - original text and readonly JSON Facts; fields are compared with Object.is.
 * @returns readonly nodes covering the text, or [] for empty text; equivalent results retain identities.
 */
export type UserTextEvaluator = (input: UserTextDocumentInput) => readonly UserTextNode[]

/* verbatim from packages/client/ui-conversation/src/client/contract/views.ts */
/**
 * One conversation view tab, projected from a 'conversation.view' slot
 * entry's registration options (label falls back to the entry id).
 */
export interface ViewTab { id: string; label: string }

/* verbatim from packages/client/ui-conversation/src/client/contract/views.ts */
/**
 * Session entities a Conversation View can be asked to reveal, keyed by kind.
 * Plugins add kinds by declaration merging; every value stays JSON-serializable because
 * `viewRequest` is persisted with the Conversation store.
 */
export interface ConversationFocusMap {
  /** One tool call. */
  'tool-call': { readonly callId: string }
  /** One model request, addressed by its turn and the step that issued it. */
  'request': { readonly turn: number; readonly step: number }
}

/* verbatim from packages/client/ui-conversation/src/client/contract/views.ts */
/** Kind tag of a {@link ConversationFocus}. */
export type ConversationFocusKind = keyof ConversationFocusMap

/* verbatim from packages/client/ui-conversation/src/client/contract/views.ts */
/** One addressable Session entity. */
export type ConversationFocus = {
  [K in ConversationFocusKind]: { readonly kind: K } & ConversationFocusMap[K]
}[ConversationFocusKind]

/* verbatim from packages/client/ui-conversation/src/client/contract/views.ts */
/** One-shot focus request addressed to a Conversation View. */
export interface ConversationViewRequest {
  /** Target `conversation.view` entry id. */
  readonly view: string
  /** Session entity the View reveals. */
  readonly focus: ConversationFocus
}

/* verbatim from packages/client/ui-conversation/src/client/contract/views.ts */
/** Per-session state owned by the target-neutral Conversation shell. */
export interface ConversationStoreState {
  /** Composer draft (persisted; survives session switches and reloads). */
  draft: DraftInput
  /** Preferred `conversation.view` entry id; null resolves to Chat when registered. */
  view: string | null
  /**
   * Focus request consumed and acknowledged by the addressed View. Rehydrated from storage without
   * validation; read it through `restoredViewRequest`.
   */
  viewRequest: ConversationViewRequest | null
}

/* verbatim from packages/client/ui-conversation/src/client/contract/records.ts (non-exported local) */
interface ToolCallHead {
  callId: string
  /** Parent Tool call for a PTC dispatch start; absent on a root Session call. */
  parentCallId?: string
  name: string
  turn: number
  step: number
  /** Unix epoch ms when this stage began. */
  time: number
  /** Child calls owned by this call, in dispatch order. */
  subCalls: readonly ToolCallBlock[]
  /** The argument view; see {@link ToolArgs}. */
  args: ToolArgs
}

/* verbatim augmentation from packages/client/ui-conversation/src/client/contract/slots.ts */
declare module '@deepseek-ai/dsh-client-ui-context-menu/client' {
  interface ContextMenuTargetMap {
    /** Session Header More menu, independent of Session-row and title context actions. */
    sessionHeader: { readonly sessionId: SessionId }
  }
}

/* verbatim augmentation from packages/client/ui-conversation/src/client/contract/slots.ts */
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface SlotFactoryMap {
    /** Parse one original text and render its business nodes through the owned keyed Slot. */
    'conversation.user.text': {
      scope: 'session'
      props: UserTextInput
      inject: UserTextInjected
      children: {
        'conversation.user.text.node': { kind: 'keyed'; scope: 'session'; inline: true }
      }
    }
    /** Official reusable gallery, with explicit authorized loading and optional caller copy. */
    'conversation.images.content': {
      scope: 'root'
      props: MessageImagesContentInput
      inject: { readonly fileDrag: FileDragActions }
      locale: 'conversation'
    }
  }

  interface SlotMap {
    /** One business-owned inline renderer for a pure JSON text node. */
    'conversation.user.text.node': {
      kind: 'keyed'
      scope: 'session'
      inline: true
      owner: UserTextNodeOwnerProps
      keyProps: { [Id in UserTextId]: { node: UserTextNode<Id> } }
    }
    /** Conversation shell beneath its root-scoped main-panel entry. */
    'main.conversation': { kind: 'single'; scope: 'session-maybe'; inject: ConversationShellInjected }
    /** Strict per-Session Conversation body. */
    'conversation.session': {
      kind: 'single'
      scope: 'session'
      owner: { view?: string }
    }
    /** Resident navigation container, including when no Session is selected. */
    'conversation.header': { kind: 'single'; scope: 'session-maybe' }
    /** Strict per-Session title, actions, and View navigation. */
    'conversation.session.header': {
      kind: 'single'
      scope: 'session'
      owner: {
        /** Parent-owned visibility shared with the header container styling. */
        hideChrome: boolean
      }
    }
    /** Optional replacement for one Session breadcrumb title; overlays must portal because the title area clips overflow. */
    'conversation.session.header.lineage': {
      kind: 'single'
      scope: 'session'
      owner: ConversationHeaderLineageOwnerProps
    }
    /** Title-adjacent Session actions in ascending order; overflow is clipped and faded before the utilities, so overlays must portal. */
    'conversation.session.header.actions': {
      kind: 'list'
      scope: 'session'
      owner: ConversationHeaderActionOwnerProps
    }
    /** Right-aligned Session utilities in ascending order. */
    'conversation.session.header.utilities': {
      kind: 'list'
      scope: 'session'
      owner: ConversationHeaderActionOwnerProps
    }
    /** Global navigation before the Session title, available without a Session. */
    'conversation.header.leading': {
      kind: 'single'
      scope: 'root'
      owner: ConversationHeaderLeadingOwnerProps
    }
    /**
     * The header's far-right corner, past the utilities' edge and into the
     * header's own padding, for one control. The corner is laid out only while
     * its occupant renders something; an occupant with nothing to show renders
     * nothing, and the utilities take the header's edge.
     */
    'conversation.session.header.corner': {
      kind: 'single'
      scope: 'session'
      owner: ConversationHeaderCornerOwnerProps
    }
    /** Rows of the View tab row's More menu; the header shows More only while this list has registrations. */
    'conversation.session.header.views.actions': { kind: 'list'; scope: 'root'; owner: ConversationViewActionsOwnerProps }
    /**
     * Registered Conversation target Views, rendered one at a time. The active tab bar extends 1px into the
     * View's top edge at z-index 1; a View with positioned z-indexed content at that edge, such as a sticky
     * header, sets `isolation: isolate` on its root so the bar stays visible.
     */
    'conversation.view': { kind: 'list'; scope: 'session'; owner: ConvViewOwnerProps }
    /**
     * Selector-routed replacements for the current Session's resident composer; fixed overlays must
     * portal to the document body because the docked composer contains them.
     */
    'conversation.composer': { kind: 'chain'; scope: 'session'; owner: ComposerChainProps }
    /** Workspace picker shown by the blank-session Hero. */
    'conversation.hero.workspace': { kind: 'single'; scope: 'root'; owner: EmptyWorkspaceOwnerProps }
    /** Layers wrapping the Conversation scroll body; `hero` reports a blank, standalone home. */
    'conversation.hero.frame': { kind: 'hoc'; scope: 'root'; owner: HeroFrameOwnerProps }
    /** Brand mark shown before the blank-session headline. */
    'conversation.hero.brand.mark': { kind: 'single'; scope: 'root'; owner: HeroBrandMarkOwnerProps }
    /** Agent-preset control staged for a New Session. */
    'conversation.hero.agentPreset': { kind: 'single'; scope: 'session-maybe'; owner: HeroAgentPresetOwnerProps }
    /** Compact options right-aligned in the New Session row after the workspace and preset controls; rendered only with a Session. */
    'conversation.hero.options': { kind: 'list'; scope: 'session' }
    /**
     * Full-width entries above the composer card; fixed overlays must portal to the document body
     * because the docked composer contains them.
     */
    'conversation.input.dock': { kind: 'list'; scope: 'session'; owner: InputZone }
    /**
     * Floating entries rendered inside the resident composer card; fixed overlays must portal to
     * the document body because the docked composer contains them.
     */
    'conversation.input.overlay': { kind: 'list'; scope: 'session' }
    /**
     * Ambient entries below the composer card; fixed overlays must portal to the document body
     * because the docked composer contains them.
     */
    'conversation.composer.dock': { kind: 'list'; scope: 'session' }
    /**
     * Compact controls at the left of the composer tool row; fixed overlays must portal to the
     * document body because the docked composer contains them.
     */
    'conversation.input.left': { kind: 'list'; scope: 'session' }
    /**
     * Compact controls before the composer submit action; fixed overlays must portal to the
     * document body because the docked composer contains them.
     */
    'conversation.input.right': { kind: 'list'; scope: 'session' }
    /**
     * Compact action after the model selector; it can expand across the toolbar while retaining the
     * editor and submit action, and fixed overlays must portal to the document body because the
     * docked composer contains them.
     */
    'conversation.input.activity': { kind: 'single'; scope: 'session'; owner: InputActivityOwnerProps }
    /**
     * Resident composer body, including the no-Session inert state; fixed overlays must portal to
     * the document body because the docked composer contains them.
     */
    'conversation.composer.bar': { kind: 'single'; scope: 'session-maybe'; owner: ComposerBarOwnerProps }
    /**
     * Select by Session id to show noninteractive inline guidance in the built-in empty editor.
     * Its text names the textbox. When every selector declines, the editor shows its built-in prompt.
     */
    'conversation.input.placeholder': {
      kind: 'chain'
      scope: 'session'
      inline: true
      owner: InputPlaceholderOwnerProps
    }
    /**
     * Optional draft-attachment rail and drop target; fixed overlays must portal to the document
     * body because the docked composer contains them.
     */
    'conversation.input.attachments': {
      kind: 'single'
      scope: 'session-maybe'
      owner: ComposerAttachmentsOwnerProps
    }
    /**
     * Plan control inside the composer tool row; fixed overlays must portal to the document body
     * because the docked composer contains them.
     */
    'conversation.input.plan': { kind: 'single'; scope: 'session'; owner: InputControlOwnerProps }
    /**
     * Current-session permission control inside the composer tool row; fixed overlays must portal
     * to the document body because the docked composer contains them.
     */
    'conversation.input.permission': { kind: 'single'; scope: 'session'; owner: InputControlOwnerProps }
    /**
     * Model selector inside the composer tool row. When expanded controls cannot
     * share a line, the row sets --dsh-composer-model-text-display to none and
     * --dsh-composer-model-icon-display to block for an occupant's compact display.
     * Fixed overlays must portal to the document body because the docked composer contains them.
     */
    'conversation.input.model': { kind: 'single'; scope: 'session'; owner: InputControlOwnerProps }
  }

  interface SlotFactoryMap {
    /** Reusable Conversation content instantiated by presentation hosts. */
    'conversation.content': {
      scope: 'session-maybe'
      props: ConversationContentInputProps
      children: {
        'conversation.session': { kind: 'single'; scope: 'session' }
        'conversation.composer': { kind: 'chain'; scope: 'session' }
        'conversation.composer.bar': { kind: 'single'; scope: 'session-maybe' }
        'conversation.input.dock': { kind: 'list'; scope: 'session' }
        'conversation.hero.frame': { kind: 'hoc'; scope: 'root' }
        'conversation.hero.brand.mark': { kind: 'single'; scope: 'root' }
        'conversation.hero.workspace': { kind: 'single'; scope: 'root' }
        'conversation.hero.agentPreset': { kind: 'single'; scope: 'session-maybe' }
        'conversation.hero.options': { kind: 'list'; scope: 'session' }
      }
      inject: ConversationInjected
      locale: 'conversation'
      slots: {
        views: { scope: 'session' }
        widthControls: { scope: 'root'; props: ConversationWidthControlsInputProps }
      }
    }
  }

  interface GlobalStandardProps {
    /** Workspace selector supplied by the independently loaded Workspace UI. */
    useWorkspaces: SnapshotSelectorHook<WorkspaceSnapshot>
  }

  interface SessionStandardProps {
    /** Selector hook over target-neutral Conversation assembly. */
    useConversation: UseConversation
    /** Selector hook over the Session input machine. */
    useInput: SnapshotSelectorHook<InputState>
    /** Stable public input actions for this Session. */
    inputActions: InputActions
  }

  interface SessionMaybeStandardProps {
    /** Selector hook whose values are absent without a current Session. */
    useConversation: MaybeSnapshotSelectorHook<ConversationSnapshot>
    /** Input values are absent without a current Session. */
    useInput: MaybeSnapshotSelectorHook<InputState>
    /** Input actions are absent without a current Session. */
    inputActions: InputActions | undefined
  }
}

/* verbatim augmentation from packages/client/ui-conversation/src/client/apply.ts */
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Conversation shell, composer, queue, and dock copy. */
    conversation: ConversationKey
  }
}

/* verbatim from packages/client/ui-conversation/src/client/contract/request-inspection.ts (non-exported in source; exported here as the ui-conversation client contract surface) */

/** Lifecycle fields shared by ordinary generation and compaction requests. */
export interface RequestViewBase {
  /** Sequence that opened the operation represented by this request. */
  startSeq: number
  startedAt: number
  completedAt: number | null
  status: 'running' | 'complete' | 'error'
  /** Failure detail; with assistant retry metadata, the last failed attempt even while running or after recovery. */
  error?: string
  /** Stable provider code for `error`, including retained attempt failures, for localized presentation. */
  errorCode?: string
  providerMetadata?: AssistantProviderMetadataView
  requestConfig?: AssistantRequestConfig
  usage?: unknown
  /** Assistant message or compaction summary sequence produced by this request. */
  resultSeq?: number
}

/** One ordinary assistant generation assembled from durable request events. */
export interface AssistantRequestView extends RequestViewBase {
  purpose: 'assistant'
  turn: number
  /** Agent-loop step that issued this request. */
  step: number
  /** Effective ordinary request input, inherited until a later header changes it. */
  prompt?: ConversationPromptSnapshot
  /** Prompt change logged while preparing this request. */
  promptChange?: RequestPromptChange
  /** Retry ordinal scheduled after a failed ordinary request. */
  retry?: number
  maxRetries?: number
  retryDelayMs?: number
}

/** One compaction provider request, either turn-owned or standalone between turns. */
export interface CompactionRequestView extends RequestViewBase {
  purpose: 'compaction'
  /** Owning turn, or `null` when manual compaction ran between turns. */
  turn: number | null
  /** Direct compaction requests do not consume an agent-loop step. */
  step: 0
  /** Compaction replacement message sequence, when one was committed. */
  replacementSeq?: number
  /** Safe compaction summary projection. */
  summary?: readonly ContentBlock[]
  /** Complete compaction provider output before the safe projection. */
  rawOutput?: readonly ContentBlock[]
}
