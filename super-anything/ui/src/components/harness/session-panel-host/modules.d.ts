// Ambient declarations for the DeepSeek specifiers that have no base
// declaration anywhere else in this host (Agent AP, 2026-12-08): the
// cloned ui-subagent package's projection vocabulary, the token meter's
// usage projection, and the session-status package. This file is a
// global declaration file (no top-level imports), exactly like the seat
// contract; imports live inside the declare-module blocks and reference
// bare specifiers only. Shapes are copied verbatim from the harness
// sources named in each block. Merges into specifiers that already have
// a base declaration live in augment.d.ts next to this file.

declare module "@deepseek-ai/dsh-session/types" {
  // The seat contract declares SessionId for this specifier; SessionSeq is
  // the one further name the subagent projection types reference. Verbatim
  // it is Branded<"SessionSeq"> (a branded number); no consumer in this
  // host branches on the brand, so the contract carries the number.
  export type SessionSeq = number;
}

declare module "@deepseek-ai/dsh-subagent/projection-types" {
  import type { SessionId, SessionSeq } from "@deepseek-ai/dsh-session/types";
  // Verbatim from packages/subagent/subagent/src/projection-types.ts.
  export type KnownSubagentCatalogFields =
    | {
      readonly mode: "one-shot";
      readonly label?: string;
    }
    | {
      readonly mode: "external";
      readonly label?: string;
      readonly name?: string;
    }
    | {
      readonly mode: "continuable";
      readonly label: string;
      readonly name?: string;
    };
  export type SubagentCatalogEntry =
    & {
      readonly id: SessionId;
      readonly createdAt: number;
    }
    & (
      | KnownSubagentCatalogFields
      | { readonly mode: "unknown"; readonly label?: string }
    );
  export interface SubagentTimingProjection {
    settledMs: number;
    active?: {
      since: number;
      through: number;
    };
    lastTurnCompleted?: boolean;
  }
  export type SubagentIdentityProjection =
    | {
      mode: "one-shot";
      label?: string;
      seq: SessionSeq;
    }
    | {
      mode: "continuable";
      label: string;
      seq: SessionSeq;
    };
}

declare module "@deepseek-ai/dsh-token-meter/client" {
  // Verbatim from packages/llm/token-meter/src/projection.ts.
  export interface TokenUsageProjection {
    uncachedInputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    cacheWriteTokens: number;
  }
}

declare module "@deepseek-ai/dsh-client-ui-session-status/client" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  import type { SnapshotSelectorHook } from "@deepseek-ai/dsh-client-store";
  // Verbatim from packages/client/ui-session-status/src/client/status.ts.
  // pendingInteraction's monorepo type is SessionPendingInteraction (the
  // declaration-merged union over SessionPendingInteractionMap, falling
  // back to the base when the map is empty); every map member extends
  // this base, which is the shape carried here.
  export interface SessionPendingInteractionBase {
    readonly key: string;
    readonly kind: string;
    readonly sessionId: SessionId;
  }
  export type SessionPendingInteraction = SessionPendingInteractionBase;
  export interface SessionStatus {
    running: boolean | undefined;
    pendingInteraction: SessionPendingInteraction | undefined;
    completionUnread: boolean;
    completionFailed: boolean;
  }
  export type SessionStatusSnapshot = ReadonlyMap<SessionId, SessionStatus>;
  export type UseSessionStatus = SnapshotSelectorHook<SessionStatusSnapshot>;
}
