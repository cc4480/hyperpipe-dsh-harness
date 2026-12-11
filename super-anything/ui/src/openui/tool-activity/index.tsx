"use client";

/**
 * OpenUI tool-activity slot.
 *
 * Typed integration for the tool-call rendering pipeline of
 * `@openuidev/react-ui` 0.20.3 (and the pairing selectors it re-exports from
 * `@openuidev/react-headless`):
 *
 * - `pairToolActivity`     - pure selector: assistant `toolCalls` + thread
 *                            `tool` messages -> typed `ToolActivity[]`
 * - `useToolActivities`    - memoized hook wrapper around the selector
 * - `ToolActivityRenderer` - runs one matched artifact renderer for one activity
 * - `ToolCallEntry`        - matched renderer xor the default tool card
 * - `ToolMessageRenderer`  - legacy single-call wrapper (deprecated upstream)
 * - `ToolCall`             - compound primitives (`Root`, `Trigger`, `Content`,
 *                            `StatusIcon`, `StatusText`, `ToolName`,
 *                            `Parameters`, `Result`)
 *
 * `pairToolActivity` is the single source of truth for a tool invocation: it
 * pairs calls to results **by `toolCallId`** (never by position) and returns a
 * discriminated union keyed on `status`
 * (`streaming | executing | complete | error`) so a consumer cannot read a
 * result before it exists or render an error as a success.
 *
 * Provider requirements:
 * - `useToolActivities`, `ToolCallEntry`, `ToolActivityRenderer` and
 *   `ToolMessageRenderer` must mount inside a react-headless `<ChatProvider>`
 *   (they read the thread / executing-tool-call / detailed-view stores).
 * - The `ToolCall.*` primitives are provider-free (an optional
 *   `ToolLabelsProvider` only overrides copy).
 *
 * Styles come from `@openuidev/react-ui/index.css` (class prefix
 * `openui-tool-call`); this module ships no CSS.
 */

import {
  ToolActivityRenderer,
  ToolCall,
  ToolCallEntry,
  ToolMessageRenderer,
  pairToolActivity,
  useToolActivities,
} from "@openuidev/react-ui";
import type {
  AssistantMessage,
  Message,
  ToolActivity,
  ToolCall as ToolCallMessage,
  ToolCallEntryProps,
  ToolCallStatus,
  ToolDetailedViewPanel,
  ToolMessage,
  ToolMessageRendererProps,
} from "@openuidev/react-ui";
import { Fragment, type ComponentProps, type ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/* Re-exports: the six package entry points                                    */
/* -------------------------------------------------------------------------- */

export {
  pairToolActivity,
  useToolActivities,
  ToolActivityRenderer,
  ToolCall,
  ToolCallEntry,
  ToolMessageRenderer,
};

export type {
  AssistantMessage,
  Message,
  ToolActivity,
  /** The AG-UI tool-call *message type* (react-headless), not the component. */
  ToolCallMessage,
  ToolCallEntryProps,
  ToolCallStatus,
  ToolDetailedViewPanel,
  ToolMessage,
  ToolMessageRendererProps,
};

/* -------------------------------------------------------------------------- */
/* Types derived from the installed package                                    */
/* -------------------------------------------------------------------------- */

/** Props accepted by `ToolCall.Root` (the compound primitive's context owner). */
export type ToolCallRootProps = ComponentProps<typeof ToolCall.Root>;

/** An activity whose call is still streaming or executing (no result yet). */
export type PendingToolActivity = Extract<ToolActivity, { status: "streaming" | "executing" }>;

/** An activity that has settled: either a successful or a failed result. */
export type SettledToolActivity = Extract<ToolActivity, { status: "complete" | "error" }>;

/* -------------------------------------------------------------------------- */
/* Narrowing helpers                                                          */
/* -------------------------------------------------------------------------- */

/**
 * True while the tool call is in flight (`streaming` args or `executing`).
 * Narrows to the members that carry no `result`/`toolMessage`.
 */
export function isToolActivityPending(
  activity: ToolActivity,
): activity is PendingToolActivity {
  return activity.status === "streaming" || activity.status === "executing";
}

/**
 * True once a result landed (`complete`) or failed (`error`).
 * Narrows to the members that always carry `result` and `toolMessage`.
 */
export function isToolActivitySettled(
  activity: ToolActivity,
): activity is SettledToolActivity {
  return activity.status === "complete" || activity.status === "error";
}

/* ---------------------------------------------------------------------------
 * ToolActivityList - pair an assistant message's tool calls with their
 * results and render one `ToolCallEntry` per activity.
 * ------------------------------------------------------------------------ */

export interface ToolActivityListProps {
  /** The assistant message owning the tool calls. */
  message: AssistantMessage;
  /** The full thread message list - results are paired out of it by id. */
  allMessages: Message[];
  /** Whether this message is the live (last) one - drives the running shimmer. */
  isLast?: boolean;
  /** Optional detailed-view panel for matched renderers. */
  detailedViewPanel?: ToolDetailedViewPanel;
  /** Wrapper class name. */
  className?: string;
  /** Rendered when the message has no tool activities. Defaults to `null`. */
  emptyFallback?: ReactNode;
  /** Replace the per-entry renderer (still keyed by the paired activity id). */
  renderEntry?: (activity: ToolActivity, index: number) => ReactNode;
}

/**
 * Pairs and renders every tool call on one assistant message.
 *
 * Uses `useToolActivities`, so it re-pairs only when the arguments, a result
 * or the store's executing set actually changes. Must mount inside a
 * `<ChatProvider>`.
 */
export function ToolActivityList({
  message,
  allMessages,
  isLast = false,
  detailedViewPanel,
  className,
  emptyFallback = null,
  renderEntry,
}: ToolActivityListProps) {
  const activities = useToolActivities(message, allMessages);
  if (activities.length === 0) return <>{emptyFallback}</>;

  return (
    <div className={className} data-tool-activity-count={activities.length}>
      {activities.map((activity, index) =>
        renderEntry ? (
          <Fragment key={activity.id}>{renderEntry(activity, index)}</Fragment>
        ) : (
          <ToolCallEntry
            key={activity.id}
            activity={activity}
            isLast={isLast}
            detailedViewPanel={detailedViewPanel}
          />
        ),
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * ToolActivityPrimitives - provider-free card composed from ToolCall parts.
 * ------------------------------------------------------------------------ */

export interface ToolActivityPrimitivesProps {
  /** The paired activity to render. */
  activity: ToolActivity;
  /** Whether this entry belongs to the live (last) message. */
  isLast?: boolean;
  /**
   * Whether the owning thread is still running. Gates the in-progress
   * animations; defaults to `true` for standalone use.
   */
  running?: boolean;
  /** Initial expand state when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled expand state. */
  open?: boolean;
  /** Called with the requested expand state; pair with `open`. */
  onOpenChange?: (open: boolean) => void;
  /** Root class name. */
  className?: string;
  /** Render the request panel. Defaults to `true`. */
  showParameters?: boolean;
  /** Render the result panel. Defaults to `true`. */
  showResult?: boolean;
}

/**
 * One tool activity rendered with the compound `ToolCall` primitives:
 * a trigger (status icon + humanized status label) and a collapsible panel
 * (request arguments + result). Needs no `ChatProvider` - useful in sidebars,
 * debug panels or tests where only the activity data is available.
 */
export function ToolActivityPrimitives({
  activity,
  isLast = false,
  running = true,
  defaultOpen,
  open,
  onOpenChange,
  className,
  showParameters = true,
  showResult = true,
}: ToolActivityPrimitivesProps) {
  return (
    <ToolCall.Root
      activity={activity}
      isLast={isLast}
      running={running}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={className}
    >
      <ToolCall.Trigger>
        <ToolCall.StatusIcon />
        <ToolCall.StatusText />
      </ToolCall.Trigger>
      <ToolCall.Content>
        {showParameters ? <ToolCall.Parameters /> : null}
        {showResult ? <ToolCall.Result /> : null}
      </ToolCall.Content>
    </ToolCall.Root>
  );
}
