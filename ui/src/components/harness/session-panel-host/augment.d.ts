// Augmentation contracts for the Session-panel stage-2 host (Agent AP,
// 2026-12-08): merges into DeepSeek specifiers that already carry a base
// declaration in this host (the seat contract's ambient blocks or the
// mapped trajectory contracts), covering what the cloned ui-subagent
// (Subagents section) and ui-agent-team (TeamBoard) packages import.
// This is a module file in the slots-augment.d.ts pattern: imports sit
// at the top and are referenced inside the augmentation blocks. Shapes
// are copied verbatim from the harness sources named in each block; the
// runtime behavior comes from session-panel-host/binding.tsx, never from
// these types. Brand-new specifiers live in modules.d.ts next to this
// file (a global declaration file), because an augmentation cannot
// create a module.

import type { FC, ReactNode } from "react";
import type { SessionId } from "@deepseek-ai/dsh-session/types";
import type { RemoteFailure } from "@deepseek-ai/dsh-typert-protocol";
import type { SessionProjectionMap as HostSessionProjectionMap } from "@deepseek-ai/dsh-session-projection/types";
import type {
  SubagentCatalogEntry,
  SubagentIdentityProjection,
  SubagentTimingProjection,
} from "@deepseek-ai/dsh-subagent/projection-types";
import type { TokenUsageProjection } from "@deepseek-ai/dsh-token-meter/client";
import type { UseSessionStatus } from "@deepseek-ai/dsh-client-ui-session-status/client";
import type { StateDotState } from "@deepseek-ai/dsh-client-ui-primitives/client";
import type { SubagentKey } from "../subagent/src/client/locales.ts";

declare module "@deepseek-ai/dsh-session-projection/types" {
  // Verbatim merges from packages/subagent/subagent/src/projection-types.ts
  // and packages/llm/token-meter/src/projection.ts (that file also merges
  // contextPressure/contextBreakdown behind the summary-excluded mark; no
  // consumer in this host reads them, so they are not carried).
  interface SessionProjectionMap {
    subagentCatalog: SubagentCatalogEntry[];
    subagentTiming: SubagentTimingProjection;
    subagent: SubagentIdentityProjection | null;
    tokenUsage: TokenUsageProjection;
  }
  // Host equivalent of the monorepo derived type
  // Omit<SessionProjectionViewValues, SessionProjectionSummaryExcludedKey>:
  // no entry in this host's map carries the summary-excluded mark, so the
  // summary values are the map's own values.
  export type SessionProjectionSummaryValues = {
    [K in keyof SessionProjectionMap]: SessionProjectionMap[K];
  };
}

declare module "@deepseek-ai/dsh-api-session-controller/client" {
  export type SessionProjectionMap = HostSessionProjectionMap;
  // Verbatim from packages/api/session-controller/src/client/sessions/manager.ts.
  export interface SessionProjectionSnapshot {
    values: Readonly<Partial<HostSessionProjectionMap>>;
    state: "idle" | "loading" | "ready" | "migration-required" | "error";
    error: RemoteFailure | null;
  }
  // Verbatim from packages/api/session-controller/src/client/sessions/service.ts.
  export type SessionListPhase = "pending" | "ready";
  export interface SessionListState {
    ids: readonly SessionId[];
    byId: Readonly<Record<SessionId, SessionSummary>>;
    phase: SessionListPhase;
    projectionsBySession: Readonly<Record<SessionId, SessionProjectionSnapshot>>;
  }
}

declare module "@deepseek-ai/dsh-client-ui-slots/client" {
  // Verbatim merges into GlobalStandardProps: useSessionStatus from
  // packages/client/ui-session-status/src/client/status.ts,
  // useDocumentPortal from packages/client/ui-renderer/src/client/index.ts,
  // useMobile/useMediaQuery from packages/client/ui-responsive/src/client/index.ts.
  // The subagent package's locale namespace (verbatim merge from
  // packages/subagent/subagent/src/client/index.ts).
  interface LocaleNamespaceMap {
    subagent: SubagentKey;
  }
  interface GlobalStandardProps {
    useSessionStatus: UseSessionStatus;
    useDocumentPortal: () => FC<DocumentPortalProps>;
    useMobile: () => boolean;
    useMediaQuery: (query: string) => boolean;
  }
  // Verbatim from packages/client/ui-renderer/src/client/document-portal.tsx.
  interface DocumentPortalProps {
    readonly children?: ReactNode;
    readonly onKeyDown?: (event: KeyboardEvent) => void;
    readonly onKeyDownCapture?: (event: KeyboardEvent) => void;
  }
}

declare module "@deepseek-ai/dsh-client-ui-session-panel/client" {
  // Verbatim from packages/client/ui-session-panel/src/client/slots.ts.
  export interface PanelDetailsProps {
    readonly title?: string | undefined;
    readonly lines?: readonly string[] | undefined;
    readonly status?: { readonly state: StateDotState; readonly label: string } | undefined;
    readonly facts?: readonly PanelDetailsFact[] | undefined;
  }
  export interface PanelDetailsFact {
    readonly kind: "tokens" | "duration";
    readonly label: string;
  }
  export interface PanelFoldProps {
    readonly expanded: boolean;
    readonly label: string;
    readonly name: string;
    readonly onToggle: () => void;
  }
  export type SessionPanelPresentation = "docked" | "overlay";
  export interface SessionPanelSectionOwnerProps {
    readonly presentation: SessionPanelPresentation;
    readonly dismissOverlay: () => void;
  }
  // Verbatim from packages/client/ui-session-panel/src/client/activities.ts.
  export type SessionActivityStatus =
    | "queued"
    | "running"
    | "stopping"
    | "done"
    | "failed"
    | "inactive";
  export interface SessionActivity {
    readonly id: string;
    readonly status: SessionActivityStatus;
  }
}

declare module "@deepseek-ai/dsh-client-ui-workspace/client" {
  // Verbatim from packages/client/ui-workspace/src/client/contract/slots.ts.
  export type SessionDragType = "application/x-dsh-session";
}

declare module "@deepseek-ai/dsh-client-ui-sidebar-right/client" {
  // PaneId verbatim is Branded<"PaneId"> from
  // packages/client/ui-dockkit/src/client/contract/types.ts (a branded
  // string); the brand is opaque to every consumer in this host, so the
  // contract carries the underlying string.
  export type PaneId = string;
  // Verbatim from packages/client/ui-sidebar-right/src/client/tab-registry.ts
  // (guide-entry and priority auxiliaries kept loose: no consumer in this
  // host reads them).
  export interface SidebarRightTabDefinition {
    readonly id: string;
    readonly kind: string;
    readonly multiple?: boolean;
    readonly keepMounted?: boolean;
    readonly patterns?: readonly string[];
    readonly priority?: string;
    readonly canOpen?: (address: string) => boolean;
    readonly title: (address: string) => string;
    readonly guide?: readonly unknown[];
  }
}
