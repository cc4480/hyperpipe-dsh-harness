// Ambient type contracts for the DeepSeek specifiers the cloned seat
// packages import (model-selection, agent-team, agent-preset,
// permission-presets, plan). The app has no monorepo package graph, so —
// exactly as the trajectory host does for its surface — these declarations
// state the shapes the clones compile against; the runtime behavior comes
// from messagebox-host/remote.ts + catalog.ts, never from these types.
// Shapes are copied from the harness sources named in each block.

declare module "@deepseek-ai/cordis" {
  import type {
    RemoteResult,
  } from "@deepseek-ai/dsh-typert-protocol";
  import type {
    ModelCatalog,
  } from "@deepseek-ai/dsh-api-settings-controller/types";
  import type {
    PermissionCatalog,
  } from "@deepseek-ai/dsh-permission-presets/client";
  import type {
    SessionEventPage,
    SessionSelectModelValue,
  } from "@deepseek-ai/dsh-api-remotes/client";
  import type {
    SessionAddress,
  } from "@deepseek-ai/dsh-api-session-controller/types";
  import type {
    SessionListState,
  } from "@deepseek-ai/dsh-api-session-controller/client";
  export interface RemoteErrorShape {
    code: string;
    message: string;
    details?: unknown;
  }
  export interface RemoteFace {
    models: { catalog(): Promise<RemoteResult<ModelCatalog>> };
    agentPresets: {
      list(): Promise<RemoteResult<{ presets: readonly any[] }>>;
      read(
        id: string,
      ): Promise<RemoteResult<{ name?: string; content: string }>>;
      select(
        agentId: string,
        preset: string,
      ): Promise<RemoteResult<string>>;
    };
    permissionPresets: {
      catalog(): Promise<RemoteResult<PermissionCatalog>>;
    };
    settings: {
      update(
        ns: string,
        value: unknown,
        expectedRevision?: number,
      ): Promise<RemoteResult<unknown>>;
      mutate(
        ns: string,
        ops: readonly unknown[],
        revision?: unknown,
      ): Promise<RemoteResult<unknown>>;
      describe(
        args: Record<string, never>,
      ): Promise<RemoteResult<unknown>>;
    };
    commands: {
      execute(
        agentId: string,
        line: string,
        submittedAttachments: readonly unknown[],
      ): Promise<RemoteResult<{ matched: boolean } | undefined>>;
    };
    agentTeams: {
      setEnabled(
        sessionId: string,
        enabled: boolean,
      ): Promise<RemoteResult<unknown>>;
    };
    session: {
      projections(args: {
        request: { sessionId: string };
      }): Promise<RemoteResult<unknown>>;
      selectModel(args: {
        sessionId: string;
        provider: string;
        model: string;
        reasoningEffort?: string;
      }): Promise<RemoteResult<SessionSelectModelValue>>;
      events(
        args: { address: SessionAddress },
        signal?: AbortSignal,
      ): Promise<RemoteResult<SessionEventPage>>;
      page(
        args: {
          address: SessionAddress;
          throughSeq?: number;
          beforeSeq?: number;
        },
        signal?: AbortSignal,
      ): Promise<RemoteResult<SessionEventPage>>;
      [key: string]: any;
    };
    subagents: {
      selectModelByUser(args: {
        childSessionId: string;
        provider: string;
        model: string;
        reasoningEffort?: string;
      }): Promise<RemoteResult<SessionSelectModelValue>>;
      [key: string]: any;
    };
    $on(event: string, listener: (...args: any[]) => void): () => void;
    [key: string]: any;
  }
  export class Service {
    ctx: Context;
    constructor(...args: any[]);
    [key: string]: any;
  }
  export interface SessionSummaryLike {
    id: string;
    blank: boolean;
    retainedBy: Record<string, number>;
    projectionValues?: {
      agentPreset?: string | null;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  }
  export interface SessionBindingLike {
    sessionId: string;
    ctx: Context;
    [key: string]: any;
  }
  export interface ConfigFormFace<T = any> {
    getSnapshot(): { value?: T; revision?: number; [key: string]: unknown };
    subscribe(listener: () => void): () => void;
    ensure(): Promise<void>;
    [key: string]: any;
  }
  export interface Context {
    remote: RemoteFace;
    sessions: {
      list: {
        // The monorepo list snapshot is the one SessionListState
        // (Agent AP alignment, 2026-12-08: the seat-era {byId, order}
        // shape hid projectionsBySession from the cloned subagent
        // package's own registration).
        getSnapshot(): SessionListState;
        subscribe(listener: () => void): () => void;
      };
      binding(id: string): SessionBindingLike | undefined;
      retainInfo(id: string): {
        getSnapshot(): { retainedBy: Record<string, number> };
      };
      [key: string]: any;
    };
    configForms: {
      get<T = any>(ns: string): ConfigFormFace<T>;
      developerTools: {
        enabled: {
          getSnapshot(): boolean;
          subscribe(listener: () => void): () => void;
        };
      };
      [key: string]: any;
    };
    get<T = any>(name: string): T;
    effect(fn: () => unknown, name?: string): unknown;
    inject(deps: readonly string[], fn: (scope: Context) => unknown): unknown;
    plugin(plugin: unknown): unknown;
    on(event: string, fn: (...args: any[]) => void): () => void;
    slots: {
      inject(name: string, factory: () => unknown): unknown;
      register(
        def: { inject?: (sessionId: string) => unknown; [key: string]: unknown },
        component?: unknown,
      ): () => void;
      [key: string]: any;
    };
    uiConversation: {
      events: { register(def: unknown): unknown };
      [key: string]: any;
    };
    resources: {
      register(provider: unknown): unknown;
      [key: string]: any;
    };
    sidebarRightTabs: {
      register(def: {
        id: string;
        kind: string;
        patterns: readonly string[];
        priority: string;
        canOpen: (address: string) => boolean;
        title: () => string;
        [key: string]: unknown;
      }): unknown;
      [key: string]: any;
    };
    locale: {
      register(ns: string, dicts: unknown): unknown;
      bind(ns: string): (key: string, params?: Record<string, unknown>) => string;
      [key: string]: any;
    };
    [key: string]: any;
  }
}

declare module "@deepseek-ai/dsh-typert-protocol" {
  // Verbatim field shape from packages/llm + typert usage in the clones:
  // a remote failure IS the flat error (failure.code / failure.message).
  export interface RemoteError {
    code: string;
    message: string;
    details: Record<string, unknown>;
  }
  export class RemoteError {
    constructor(code: string, message: string, details?: unknown);
  }
  export interface RemoteFailure {
    code: string;
    message: string;
    details: Record<string, unknown>;
  }
  export function remoteErrorOf(error: unknown): RemoteError;
  export type RemoteResult<T> =
    | { ok: true; value: T }
    | { ok: false; error: RemoteError };
  export interface RemoteStreamHandle<T> {
    [Symbol.asyncIterator](): AsyncIterator<RemoteResult<T>>;
  }
}

declare module "@deepseek-ai/dsh-session/types" {
  export type SessionId = string;
}

declare module "@deepseek-ai/dsh-session-projection/types" {
  // The projection map is declaration-merged by the owning packages in the
  // monorepo (agent-preset's registry types merge `agentPreset` from the
  // vendored seam file). The entries below are the ones the cloned seat
  // packages read, with their owners' verbatim shapes.
  import type { ModelSelectionProjection } from "@deepseek-ai/dsh-agent/types";
  import type { PermissionSelection } from "@deepseek-ai/dsh-permission-presets/client";
  import type { TeamProjection } from "@deepseek-ai/dsh-agent-team/client";
  /** Verbatim from packages/plan/plan-mode/src/types.ts. */
  export interface PlanProjection {
    active: boolean;
    pending: boolean;
  }
  export interface SessionProjectionMap {
    modelSelection: ModelSelectionProjection;
    permissions: PermissionSelection;
    plan: PlanProjection;
    agentTeam: TeamProjection;
  }
}

declare module "@deepseek-ai/dsh-package-manifest" {
  export type LocalizedText = string | Readonly<Record<string, string>>;
}

declare module "@deepseek-ai/dsh-api-remotes/client" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  export type RemoteEndpoint = string;
  export interface SettingsNamespaceView {
    ns: string;
    value: unknown;
    revision?: number;
    [key: string]: unknown;
  }
  export interface SessionListState {
    readonly ids: readonly string[];
    readonly byId: Readonly<Record<string, SessionSummary>>;
    readonly phase: string;
    readonly projectionsBySession: Readonly<Record<string, unknown>>;
  }
  export interface SessionBinding {
    [key: string]: any;
  }
  export interface SessionFace {
    id: SessionId;
    [key: string]: any;
  }
  export interface SessionControllerClient {
    list: {
      getSnapshot(): {
        byId: Record<string, SessionSummary>;
        order: readonly string[];
        [key: string]: unknown;
      };
      subscribe(listener: () => void): () => void;
      [key: string]: any;
    };
    binding(id: SessionId): SessionBinding | undefined;
    [key: string]: any;
  }
  export interface SessionSummary {
    id: SessionId;
    blank: boolean;
    retainedBy: Record<string, number>;
    [key: string]: unknown;
  }
  export interface SessionEventPage {
    records: readonly {
      seq: number;
      event: { type: string; data: unknown; seq: number; [key: string]: unknown };
      [key: string]: unknown;
    }[];
    hasMore: boolean;
    cursor: number;
  }
  export interface ModelSelection {
    provider: string;
    model: string;
    reasoningEffort?: string;
  }
  export interface SessionSelectModelValue {
    selection: ModelSelection;
  }
  export type { SessionId };
}

declare module "@deepseek-ai/dsh-api-settings-controller/types" {
  // Verbatim from packages/api/settings-controller/src/types.ts — the
  // wire model catalog (efforts are objects under model.reasoning).
  import type { LlmModelBadge } from "@deepseek-ai/dsh-llm/types";
  export interface ModelReasoningEffort {
    readonly id: string;
    readonly name: string;
    readonly description?: string;
  }
  export interface ModelReasoning {
    readonly efforts: readonly ModelReasoningEffort[];
    readonly defaultEffort?: string;
  }
  export interface ModelCatalogModel {
    readonly id: string;
    readonly name: string;
    readonly description?: string;
    readonly reasoning?: ModelReasoning;
    readonly badge?: LlmModelBadge;
  }
  export interface ModelProviderGroup {
    readonly id: string;
    readonly name: string;
    readonly models: readonly ModelCatalogModel[];
  }
  export interface ModelCatalogFailure {
    readonly id: string;
    readonly name: string;
    readonly message: string;
  }
  export interface ModelCatalogSelection {
    readonly provider: string;
    readonly model: string;
    readonly reasoningEffort?: string;
  }
  export interface ModelCatalog {
    readonly default: ModelCatalogSelection;
    readonly routableProviders: readonly string[];
    readonly groups: readonly ModelProviderGroup[];
    readonly failures: readonly ModelCatalogFailure[];
  }
}

declare module "@deepseek-ai/dsh-api-session-controller/client" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  import type { SessionProjectionSummaryValues } from "@deepseek-ai/dsh-session-projection/types";
  export interface SessionControllerClient {
    [key: string]: any;
  }
  export interface SessionBinding {
    [key: string]: any;
  }
  export interface SessionFace {
    id: SessionId;
    [key: string]: any;
  }
  // Verbatim from packages/api/session-controller/src/client/sessions/service.ts
  // (Agent AP alignment, 2026-12-08: the seat-era shape omitted the row
  // fields and carried an index signature the cloned section/catalog
  // cannot type against).
  export interface SessionSummary {
    id: SessionId;
    title?: string;
    displayTitle: string;
    cwd?: string;
    parentId?: SessionId;
    origin?: string;
    formatStatus?: string;
    running: boolean;
    retainedBy: Readonly<Record<string, number>>;
    blank: boolean;
    updatedAt: number;
    projectionValues?: Readonly<Partial<SessionProjectionSummaryValues>>;
  }
  export type { SessionId };
}

declare module "@deepseek-ai/dsh-api-session-controller/types" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  export interface SessionInfo {
    id: SessionId;
    [key: string]: unknown;
  }
  // plan.ts narrows on kind: sessions carry sessionId; subagents carry
  // parentSessionId/childSessionId/mode (all required, as in the source).
  export type SessionAddress =
    | { kind: "session"; sessionId: SessionId }
    | {
        kind: "subagent";
        sessionId?: SessionId;
        parentSessionId: SessionId;
        childSessionId: SessionId;
        mode: string;
      };
  export interface ModelSelection {
    provider: string;
    model: string;
    reasoningEffort?: string;
  }
  export interface SessionSelectModelValue {
    selection: ModelSelection;
  }
  export type { SessionId };
}

declare module "@deepseek-ai/dsh-agent/types" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  export interface ModelSelection {
    provider: string;
    model: string;
    reasoningEffort?: string;
  }
  export interface ModelSelectionProjection {
    lastUsed: ModelSelection | null;
    next: ModelSelection;
  }
  export type { SessionId };
}

declare module "@deepseek-ai/dsh-subagent/client" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  // Verbatim from packages/subagent/subagent/src/control-types.ts
  // (Agent AP alignment, 2026-12-08: the seat-era loose shape required a
  // sessionId the source type does not carry and left the address fields
  // optional, which the cloned sidebar-chat and catalog cannot compile
  // against).
  export type SubagentAddress = {
    parentSessionId: SessionId;
    childSessionId: SessionId;
  } & (
    | { mode: "one-shot" }
    | { mode: "continuable" }
    | { mode: "unknown" }
  );
}

declare module "@deepseek-ai/dsh-client-connection/client" {
  export interface ConnectionHandle {
    [key: string]: any;
  }
}

declare module "@deepseek-ai/dsh-permission-presets/client" {
  export interface PresetOption {
    value: string;
    name: string;
    description?: string;
    [key: string]: unknown;
  }
  // Verbatim from packages/interaction/permission-presets/src/types.ts.
  export interface PermissionCatalog {
    options: readonly PresetOption[];
    defaultOptions: readonly PresetOption[];
    defaultPreset: string;
  }
  export interface PermissionSelection {
    currentValue: string;
    [key: string]: unknown;
  }
}

declare module "@deepseek-ai/dsh-agent-team/client" {
  // Verbatim from packages/team/agent-team/src/types.ts (the branded id is
  // carried as its string base in this host contract).
  export type TeamTaskId = string;
  export type TeamTaskStatus =
    | "pending"
    | "in_progress"
    | "completed"
    | "deleted";
  export interface TeamTaskView {
    readonly id: TeamTaskId;
    readonly revision: number;
    readonly subject: string;
    readonly description: string;
    readonly status: TeamTaskStatus;
    readonly blockedBy: readonly TeamTaskId[];
    readonly writeScopes: readonly string[];
    readonly ownerId?: string;
    readonly ownerName?: string;
    readonly ready: boolean;
    readonly writeScopeWarnings: readonly string[];
  }
  export interface TeamProjection {
    readonly enabled: boolean;
    readonly tasks: readonly TeamTaskView[];
    readonly failure?: string;
  }
}

declare module "@deepseek-ai/dsh-product-analytics/client" {}

declare module "@deepseek-ai/dsh-client-product-analytics/client" {
  export type TrackProductEvent = (
    name: string,
    attributes?: Record<string, unknown>,
  ) => void;
  export type AnalyticsPreset = string;
}

declare module "@deepseek-ai/dsh-util-file-drag" {
  export interface DragFileName {
    readonly name: string;
    [key: string]: unknown;
  }
}

declare module "@deepseek-ai/dsh-client-ui-session/client" {}

declare module "@deepseek-ai/dsh-plan-mode/client" {}

declare module "@deepseek-ai/dsh-api-session-controller/remote" {}

declare module "@deepseek-ai/dsh-client-ui-user-questions/client" {}

declare module "@deepseek-ai/dsh-client-resources/client" {}

declare module "@deepseek-ai/dsh-client-ui-workspace/client" {}

declare module "@deepseek-ai/dsh-client-ui-plugin-manager/client" {}

declare module "@deepseek-ai/dsh-client-ui-layout/client" {}

declare module "@deepseek-ai/dsh-tool-registry-ptc/client" {}

declare module "@deepseek-ai/dsh-client-ui-responsive/client" {}

declare module "@deepseek-ai/dsh-client-ui-session-panel/client" {}

declare module "@deepseek-ai/dsh-client-ui-model-selection/client" {}

declare module "@deepseek-ai/dsh-agent" {}

declare module "@deepseek-ai/dsh-client-ui-renderer/client" {}

declare module "@deepseek-ai/dsh-client-ui-sidebar-right/client" {}

declare module "@deepseek-ai/dsh-client-resources/client" {
  import type { RemoteResult } from "@deepseek-ai/dsh-typert-protocol";
  export interface ResourceProvider<P extends string = string> {
    protocol: P;
    open(
      address: string,
      opts: { signal: AbortSignal },
    ): AsyncIterable<RemoteResult<unknown>>;
    [key: string]: any;
  }
}

declare module "@deepseek-ai/dsh-resources/client" {
  export type {
    ResourceProvider,
  } from "@deepseek-ai/dsh-client-resources/client";
}

declare module "@deepseek-ai/dsh-client-ui-chat/client" {
  // Node view of chat content; the plan package pattern-matches node kinds
  // structurally. Generic so plan-definition's ChatNode<...> resolves.
  export interface ChatNode<T = unknown> {
    kind?: string;
    [key: string]: any;
  }
}

declare module "@deepseek-ai/dsh-client-ui-commands/client" {
  import type { ClientSessionContext } from "@deepseek-ai/dsh-client-ui-input-trigger/client";
  export interface SelectOption {
    id: string;
    label?: string;
    description?: string;
    detail?: unknown;
    group?: string | { name: string; label: string };
    active?: boolean;
    disabled?: boolean;
    badge?: string;
    confirmation?: unknown;
    icon?: unknown;
    [key: string]: unknown;
  }
  export interface CommandUi {
    kind: string;
    options?: (
      session: ClientSessionContext,
    ) => Promise<readonly SelectOption[]>;
    onSelect?: (
      option: SelectOption,
      session: ClientSessionContext,
    ) => unknown;
    searchLabels?: () => {
      placeholder: string;
      empty: string;
      noResults: string;
    };
    [key: string]: unknown;
  }
  export interface CommandDefinition {
    name: string;
    label?: () => string;
    description?: () => string;
    icon?: unknown;
    available?: (session: ClientSessionContext) => boolean;
    ui: CommandUi;
    [key: string]: unknown;
  }
  export interface CommandDecoration {
    name: string;
    available?: (session: ClientSessionContext) => boolean;
    ui: CommandUi;
    [key: string]: unknown;
  }
  export interface CommandUiContract {
    register(definition: CommandDefinition): unknown;
    decorate(definition: CommandDecoration): unknown;
    [key: string]: any;
  }
}

declare module "@deepseek-ai/dsh-client-ui-input-trigger/client" {
  import type { SessionId } from "@deepseek-ai/dsh-session/types";
  export interface ClientSessionContext {
    sessionId: SessionId;
    [key: string]: unknown;
  }
}

declare module "@deepseek-ai/dsh-client-ui-settings/client" {
  // The shared settings mirror face the permission/agent-preset settings
  // controllers fold over (subscribe + ensure + snapshot reads). The
  // snapshot's view carries the namespace rows (keyed by `ns`, each with
  // its document value and revision) plus the writable flag; `error`
  // holds the last read failure's message or null.
  export interface SettingsNamespaceView {
    ns: string;
    value: unknown;
    revision: number;
    [key: string]: unknown;
  }
  export interface SettingsDescribeSnapshot {
    view?: {
      namespaces: readonly SettingsNamespaceView[];
      writable: boolean;
      [key: string]: unknown;
    };
    error: string | null;
  }
  export interface SettingsDescribeFace {
    subscribe(listener: () => void): () => void;
    ensure(): Promise<void>;
    getSnapshot(): SettingsDescribeSnapshot;
    [key: string]: any;
  }
  export interface SettingsController {
    describeFace: SettingsDescribeFace;
    [key: string]: any;
  }
}

declare module "@deepseek-ai/dsh-llm/types" {
  export type ToolCallId = string;
  export interface LlmModelBadge {
    text: string | Readonly<Record<string, string>>;
    tone: "neutral" | "info" | "success" | "warning";
  }
  export interface LlmModel {
    id: string;
    name: string;
    badge?: LlmModelBadge;
    efforts?: readonly string[];
    defaultEffort?: string;
    [key: string]: unknown;
  }
}

declare module "@deepseek-ai/dsh-util-crypto" {
  export function sha256Hex(input: string): Promise<string>;
  export function randomUUID(): string;
}
