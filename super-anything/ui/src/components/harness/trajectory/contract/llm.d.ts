// Type contract for `@deepseek-ai/dsh-llm` (+ /types, /assistant-stream). Blocks
// verbatim from packages/llm/llm/src. Stage-2 seam.

/* verbatim from packages/llm/llm/src/types.ts */
export type StreamChunk =
  | { type: 'block-start'; index: number; blockType: ContentBlockType }
  | { type: 'text-delta'; index: number; text: string }
  | { type: 'reasoning-delta'; index: number; text: string }
  | { type: 'tool-call-delta'; index: number; id: ToolCallId; name?: string; argumentsDelta: string }
  | { type: 'block-end'; index: number; block: ContentBlock }
  | { type: 'usage'; usage: TokenUsage }
  | {
    type: 'finish'
    reason: FinishReason
    /** Replay metadata for a successful response; see {@link ReplayEnvelope}. */
    replayState?: ReplayEnvelope
  }

/**
 * JSON-schema description of a tool, as sent to the model.
 *
 * Declared here (not in dsh-tools) because it is part of {@link GenerateOptions};

/* verbatim from packages/llm/llm/src/types.ts */
export type ContentBlock = ContentBlockMap[ContentBlockType]

/**
 * Why a model response stopped.
 * Merge-extensible so adapters can surface provider-specific reasons.
 */
export interface FinishReasonMap {
  'stop': { kind: 'stop' }
  'tool-calls': { kind: 'tool-calls' }
  'max-tokens': { kind: 'max-tokens' }
  'aborted': { kind: 'aborted'; failure: LlmFailure }
  'error': { kind: 'error'; failure: LlmFailure }
}

/** Any known finish reason, derived from {@link FinishReasonMap};

/* signature verbatim from packages/llm/llm/src/assistant-stream.ts */
export declare export function assistantStreamFirstTokenTime(stream: readonly AssistantStreamRecord[]): number | undefined;

/* verbatim from packages/llm/llm/src/types.ts */
/** Plain text visible to the end user. */
export interface TextBlock {
  type: 'text'
  text: string
}

/* verbatim from packages/llm/llm/src/types.ts */
/** Reasoning / thinking content, distinct from visible text. */
export interface ReasoningBlock {
  type: 'reasoning'
  text: string
}

/* verbatim from packages/llm/llm/src/types.ts */
/**
 * A durable raster image reference, valid in user or assistant content. The
 * block is deliberately role-neutral; assistant-side rendering is forward
 * compatibility — the current production adapters declare text-only output,
 * so only user messages may carry images.
 */
export interface ImageBlock {
  type: 'image'
  /** Immutable bytes and intrinsic display metadata owned by the attachment service. */
  attachment: ImageAttachmentRef
  /**
   * Derived from a durable image-offload decision or preserved by a message
   * rewrite. Every route sends placeholder text naming the image and its
   * available read-only path instead of image bytes.
   */
  offloaded?: true
}

/* verbatim from packages/llm/llm/src/types.ts */
/**
 * A durable verbatim file reference, valid in user content. Files never reach
 * a provider natively: request assembly projects every occurrence to
 * deterministic handle text (name, byte size, and the read-only saved path),
 * so adapters and providers see text in its place while the durable log keeps
 * the structured reference for presentation and authorization.
 */
export interface FileBlock {
  type: 'file'
  /** Immutable verbatim bytes and display metadata owned by the attachment service. */
  attachment: FileAttachmentRef
}

/* verbatim from packages/llm/llm/src/types.ts */
/** A tool invocation requested by the model. */
export interface ToolCallBlock {
  type: 'tool-call'
  /** Provider-issued call id; correlates with the matching tool result. */
  id: ToolCallId
  name: string
  /** Raw JSON string as produced by the model. */
  arguments: string
}

/* verbatim from packages/llm/llm/src/types.ts */
/** Activates a tool definition from the developer event's referenced request header. */
export interface ToolAdditionBlock {
  type: 'tool-addition'
  /** Name of exactly one tool in the referenced historical header. */
  toolName: string
  /**
   * Reserved against inline definitions; the historical request header owns the schema.
   * @persistenceReserved
   */
  tool?: never
}

/* verbatim from packages/llm/llm/src/types.ts */
/** Records the dynamic removal of a tool identified by its session-local name. */
export interface ToolRemovalBlock {
  type: 'tool-removal'
  toolName: string
}

/* verbatim from packages/llm/llm/src/types.ts */
/**
 * Merge-extensible content blocks keyed by `type`. New core blocks must land
 * with adapter, UI, and compaction support. Tool-change blocks belong to
 * developer messages; `projectToolUpdates` selects what each route receives.
 */
export interface ContentBlockMap {
  'text': TextBlock
  'reasoning': ReasoningBlock
  'image': ImageBlock
  'file': FileBlock
  'tool-call': ToolCallBlock
  'tool-addition': ToolAdditionBlock
  'tool-removal': ToolRemovalBlock
}

/* verbatim from packages/llm/llm/src/types.ts */
/** The block `type` tag vocabulary; widens as plugins add entries to {@link ContentBlockMap}. */
export type ContentBlockType = keyof ContentBlockMap

/* verbatim from packages/llm/llm/src/types.ts */
/** Serializable provider or transport failure facts; policy decides whether they are retryable. */
export interface LlmFailure {
  /** Human-readable provider or transport failure. */
  readonly message: string
  /** Stable provider-neutral machine-routing code. */
  readonly code: string
  /** HTTP status returned by the provider, when available. */
  readonly status?: number
  /** Provider-requested delay in milliseconds, when valid and available. */
  readonly providerRetryAfterMs?: number
  /** Opaque provider-issued request identifier for diagnostics. */
  readonly requestId?: ProviderRequestId
  /**
   * With code `IMAGE_OFFLOAD_REQUIRED`: how many more of the oldest retained
   * image occurrences the route needs offloaded before the same request fits
   * its exact byte accounting. `dsh-compaction-image-offload` records the
   * selected occurrences in an `image/offload` event and retries the step.
   */
  readonly offloadImages?: number
}

/* verbatim from packages/llm/llm/src/types.ts */
/** Any known finish reason, derived from {@link FinishReasonMap}; switch on `kind` and fall through unknowns (merge-extensible). */
export type FinishReason = FinishReasonMap[keyof FinishReasonMap]

/* verbatim from packages/llm/llm/src/types.ts */
/**
 * Token accounting for one model call (cache fields are optional).
 *
 * Counts are DISJOINT: `inputTokens` is uncached input only; cached input is
 * reported separately as `cacheReadTokens`/`cacheWriteTokens` (billed input =
 * sum of the three). Adapters whose providers fold cache hits into a total
 * prompt count (DeepSeek's `prompt_tokens`) subtract them out.
 */
export interface TokenUsage {
  inputTokens: number
  outputTokens: number
  /**
   * Exact full-call total including aggregate prompt and output tokens.
   *
   * Adapters preserve a provider total or derive it from authoritative
   * aggregate prompt/output counters; they omit it when unavailable or
   * inconsistent.
   */
  totalTokens?: number
  cacheReadTokens?: number
  cacheWriteTokens?: number
  reasoningTokens?: number
}

/* verbatim from packages/util/brand/src/index.ts */
declare const BRAND: unique symbol
/* verbatim from packages/util/brand/src/index.ts */
export type Branded<B extends string> = string & { readonly [BRAND]: B }
/* verbatim from packages/util/brand/src/index.ts */
export type BrandedNumber<B extends string> = number & { readonly [BRAND]: B }
/* verbatim from packages/llm/llm/src/brand.ts */
export type MessageId = Branded<'MessageId'>
/* verbatim from packages/llm/llm/src/brand.ts */
export type ToolCallId = Branded<'ToolCallId'>
