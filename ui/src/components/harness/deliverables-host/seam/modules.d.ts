/**
 * Ambient module surfaces for the cloned alpha.4 ui-deliverables package
 * (Agent AR, Phase 4) — modules this app has no other seam for. Data
 * types are verbatim from the real packages (dsh-workspace-changes/types,
 * dsh-tool-present/types, ui-tool contract slots). SessionId is the plain
 * string flavor of `@deepseek-ai/dsh-session/types`.
 */

declare module "@deepseek-ai/dsh-workspace-changes/types" {
  /** One file changed during a turn (verbatim, dsh-workspace-changes/types). */
  export interface WorkspaceChangedFile {
    path: string;
    display: string;
    added: number;
    deleted: number;
    binary?: true;
    oversized?: true;
  }
  /** Files changed during one top-level turn (verbatim). */
  export interface WorkspaceChangesSummary {
    turn: number;
    cwd: string;
    files: WorkspaceChangedFile[];
    total: number;
    added: number;
    deleted: number;
    snapshot?: { before: string; after: string };
  }
  /** One unified-diff hunk (verbatim). */
  export interface WorkspaceDiffHunk {
    oldStart: number;
    oldLines: number;
    newStart: number;
    newLines: number;
    lines: string[];
  }
  /** The comparison of one listed file (verbatim). */
  export type WorkspaceFileDiff =
    | {
        kind: "text";
        path: string;
        display: string;
        before: boolean;
        after: boolean;
        hunks: WorkspaceDiffHunk[];
        coarse: boolean;
      }
    | { kind: "binary"; path: string; display: string }
    | { kind: "oversized"; path: string; display: string };
  /** The Host service serving summaries and comparisons (verbatim). */
  export interface WorkspaceChanges {
    summary(sessionId: string, seq: number): WorkspaceChangesSummary | undefined;
    diff(
      sessionId: string,
      seq: number,
      index: number,
      signal: AbortSignal,
    ): Promise<WorkspaceFileDiff | undefined>;
  }
}

declare module "@deepseek-ai/dsh-tool-present/types" {
  /** A declared filesystem file (verbatim, dsh-tool-present/types). */
  export interface PresentedFile {
    path: string;
    description?: string;
  }
}

declare module "@deepseek-ai/dsh-client-ui-tool/client" {
  /** A block whose call is still being prepared. */
  export interface PreparingToolCall {
    argsRaw?: string;
  }
  /** A block whose call has started. */
  export interface StartedToolCall {
    argsRaw?: string;
  }
  /** One content item of a settled tool result. */
  export interface ToolResultContentItem {
    type: string;
    text?: string;
  }
  /** A settled tool-result node (the variant carrying `kind`). */
  export interface ToolResultNode {
    kind: string;
    call?: { argsRaw?: string };
    content: readonly ToolResultContentItem[];
    isError?: boolean;
    error?: { code: string; name: string };
  }
  /** Phase-keyed block union (shape verbatim from ui-tool contract slots). */
  export type ToolCallPhaseProps =
    | { readonly phase: "preparing"; readonly block: PreparingToolCall }
    | { readonly phase: "start"; readonly block: StartedToolCall }
    | { readonly phase: "result"; readonly block: ToolResultNode };
  /** Props every tool-call view receives regardless of phase. */
  export interface ToolCallCommonProps {
    useDisclosure: () => { open: boolean; toggle: () => void };
    callId: string;
    toolName: string;
    cwd?: string | undefined;
    inspect?: () => void;
  }
  export type ToolCallOwnerProps = ToolCallCommonProps & ToolCallPhaseProps;
  /** Full props of a registered atomic Tool view. */
  export type ToolCallViewProps = ToolCallOwnerProps;
  export type StartedToolCallViewProps = Exclude<
    ToolCallViewProps,
    { readonly phase: "preparing" }
  >;
}

declare module "@deepseek-ai/dsh-client-ui-dockkit/client" {
  /** A dock tab id (dsh-client-ui-dockkit contract). */
  export type TabId = string;
  /** A dock pane id (dsh-client-ui-dockkit contract). */
  export type PaneId = string;
}
