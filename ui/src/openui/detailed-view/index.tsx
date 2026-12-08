"use client";

/**
 * Detailed-view portal integration for tool renderers.
 *
 * Package: @openuidev/react-ui 0.20.3 + @openuidev/react-headless 0.20.3 (installed)
 * Slot:    src/openui/detailed-view/
 *
 * The detailed-view system turns a tool call's rich output into a side panel:
 * the headless store (provided by `ChatProvider`) tracks ONE active view id,
 * `useDetailedView(id)` binds a component to a specific view, and
 * `DetailedViewPanel` portals its children into the single DOM node registered
 * by `DetailedViewPortalTarget`.
 *
 * IMPORTANT - do not double-mount the portal target inside `<AgentInterface>`.
 * AgentInterface already mounts it internally (Thread.tsx: desktop resizable
 * detail panel when a view is active, mobile overlay). The store keeps exactly
 * one target node, so a second one would steal the panel from the built-in
 * layout. {@link DetailedViewPortalHost} is only for custom surfaces built
 * directly on `ChatProvider` (for example a hand-rolled chat + side panel).
 *
 * See INTEGRATION.md in this directory for the mount plan.
 */

import {
  DetailedViewPanel,
  DetailedViewPortalTarget,
  type DetailedViewPanelProps,
  type DetailedViewPortalTargetProps,
  type ToolDetailedViewPanel,
} from "@openuidev/react-ui";
import { useActiveDetailedView, useDetailedView } from "@openuidev/react-headless";
import type { ButtonHTMLAttributes, CSSProperties, ReactElement, ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/* Re-exports - the four primitives this slot integrates                       */
/* -------------------------------------------------------------------------- */

export { DetailedViewPanel, DetailedViewPortalTarget, useActiveDetailedView, useDetailedView };
export type { DetailedViewPanelProps, DetailedViewPortalTargetProps, ToolDetailedViewPanel };

/** Return shape of {@link useDetailedView} (per-view state + actions). */
export type DetailedViewState = ReturnType<typeof useDetailedView>;
/** Return shape of {@link useActiveDetailedView} (global activation state). */
export type ActiveDetailedViewState = ReturnType<typeof useActiveDetailedView>;

/* -------------------------------------------------------------------------- */
/* View ids                                                                   */
/* -------------------------------------------------------------------------- */

/** Prefix of the DOM id `DetailedViewPanel` gives its portalled container. */
export const DETAILED_VIEW_PANEL_ID_PREFIX = "openui-detailed-view-panel-";

/** DOM id of the panel container for `viewId` (matches the package markup). */
export function detailedViewPanelId(viewId: string): string {
  return `${DETAILED_VIEW_PANEL_ID_PREFIX}${viewId}`;
}

/** Prefix used by {@link toolDetailedViewId}. */
export const TOOL_DETAILED_VIEW_PREFIX = "tool:";

/**
 * Stable detailed-view id for a tool call.
 *
 * View ids are renderer-defined opaque strings; the built-in artifact renderers
 * use `"${artifactId}:${version}"`. A tool-call id has no version, so it gets
 * its own `tool:` namespace - distinct from artifact ids and stable across
 * re-renders of the same call.
 */
export function toolDetailedViewId(toolCallId: string): string {
  return `${TOOL_DETAILED_VIEW_PREFIX}${toolCallId}`;
}

/* -------------------------------------------------------------------------- */
/* Hooks                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Everything a component needs to drive one detailed view: per-view state and
 * actions from {@link useDetailedView}, plus global activity from
 * {@link useActiveDetailedView} (useful to close whichever view is open or to
 * hide surrounding chrome while any panel is showing).
 *
 * Must be called inside a `<ChatProvider>` (directly, or via AgentInterface).
 */
export interface DetailedViewControls {
  /** The view this handle is bound to. */
  viewId: string;
  /** True when THIS view is the active one. */
  isActive: boolean;
  /** True when ANY detailed view is active. */
  isAnyViewActive: boolean;
  /** Id of the active view, or `null`. */
  activeViewId: string | null;
  /** Activate this view. */
  open: () => void;
  /** Close this view (only if it is the active one). */
  close: () => void;
  /** Open if closed, close if open. */
  toggle: () => void;
  /** Close whichever view is active (no-op when none is). */
  closeActive: () => void;
}

/** Bind to a detailed view by id. See {@link DetailedViewControls}. */
export function useDetailedViewControls(viewId: string): DetailedViewControls {
  const { isActive, open, close, toggle } = useDetailedView(viewId);
  const { isDetailedViewActive, activeDetailedViewId, closeDetailedView } = useActiveDetailedView();

  return {
    viewId,
    isActive,
    isAnyViewActive: isDetailedViewActive,
    activeViewId: activeDetailedViewId,
    open,
    close,
    toggle,
    closeActive: closeDetailedView,
  };
}

/**
 * {@link useDetailedViewControls} keyed by tool-call id (see
 * {@link toolDetailedViewId}). Use it in a custom tool renderer's preview to
 * offer an expand/collapse button for the side panel.
 */
export function useToolDetailedView(toolCallId: string): DetailedViewControls {
  return useDetailedViewControls(toolDetailedViewId(toolCallId));
}

/* -------------------------------------------------------------------------- */
/* Tool renderer panel                                                        */
/* -------------------------------------------------------------------------- */

export interface ToolDetailedViewProps extends Omit<DetailedViewPanelProps, "viewId"> {
  /** Detailed-view id - must equal the id used to open the view. */
  viewId: string;
}

/**
 * `DetailedViewPanel` with tool-friendly defaults: a "Tool details" title and
 * the built-in header. Renders nothing until the view is active AND a portal
 * target is mounted, and wraps its children in an error boundary.
 */
export function ToolDetailedView({
  viewId,
  title = "Tool details",
  header = true,
  ...rest
}: ToolDetailedViewProps): ReactElement {
  return <DetailedViewPanel viewId={viewId} title={title} header={header} {...rest} />;
}

/**
 * Ready-to-use {@link ToolDetailedView} under the react-ui
 * `ToolDetailedViewPanel` contract - pass it as `detailedViewPanel` to
 * `ToolCallTimeline`, `ToolCallEntry`, `TimelineEntry` or
 * `ToolMessageRenderer`.
 */
export const toolDetailedViewPanel: ToolDetailedViewPanel = ToolDetailedView;

export interface ToolDetailedViewPanelDefaults {
  /** Fallback title when the renderer does not provide one. */
  title?: string;
  /** Fallback header when the renderer does not provide one. */
  header?: DetailedViewPanelProps["header"];
  /** Extra class on the panel container. */
  className?: string;
  /** Error-boundary fallback for children that throw. */
  errorFallback?: ReactNode;
}

/**
 * Build a `ToolDetailedViewPanel` with app-wide defaults, so every renderer in
 * a surface gets the same panel chrome without repeating props:
 *
 * ```tsx
 * const panel = createToolDetailedViewPanel({ title: "Details", className: "sa-detail" });
 * <ToolCallTimeline activities={activities} detailedViewPanel={panel} />
 * ```
 *
 * Renderer-supplied values win; defaults only fill gaps.
 */
export function createToolDetailedViewPanel(
  defaults: ToolDetailedViewPanelDefaults = {},
): ToolDetailedViewPanel {
  function ConfiguredToolDetailedView({
    viewId,
    title,
    header,
    children,
  }: {
    viewId: string;
    title?: string;
    header?: boolean;
    children: ReactNode;
  }) {
    return (
      <ToolDetailedView
        viewId={viewId}
        title={title ?? defaults.title}
        header={header ?? defaults.header}
        className={defaults.className}
        errorFallback={defaults.errorFallback}
      >
        {children}
      </ToolDetailedView>
    );
  }

  ConfiguredToolDetailedView.displayName = "ConfiguredToolDetailedView";
  return ConfiguredToolDetailedView;
}

/* -------------------------------------------------------------------------- */
/* Portal host (custom surfaces only)                                         */
/* -------------------------------------------------------------------------- */

export interface DetailedViewPortalHostProps extends DetailedViewPortalTargetProps {
  /** Extra class on the layout wrapper (the target only gets `className`). */
  hostClassName?: string;
  /** Inline styles merged over the wrapper defaults (full-height flex column). */
  style?: CSSProperties;
  /** Skip mounting the target while no view is active. Defaults to `false`. */
  unmountWhenInactive?: boolean;
}

/**
 * Mountable portal target for layouts that are NOT `<AgentInterface>`.
 *
 * Registers the target node the panels portal into and gives it a full-height
 * flex-column wrapper (the panel CSS expects a constrained-height parent).
 * Mount exactly ONE per app/`ChatProvider`; inside AgentInterface the target
 * already exists, so mounting this there would re-point the panel.
 *
 * ```tsx
 * <ChatProvider ...>
 *   <div className="my-layout">
 *     <Chat />
 *     <aside className="my-side-panel"><DetailedViewPortalHost /></aside>
 *   </div>
 * </ChatProvider>
 * ```
 */
export function DetailedViewPortalHost({
  className,
  hostClassName = "openui-detailed-view-host",
  style,
  unmountWhenInactive = false,
}: DetailedViewPortalHostProps): ReactElement | null {
  const { isDetailedViewActive } = useActiveDetailedView();

  if (unmountWhenInactive && !isDetailedViewActive) return null;

  return (
    <div
      className={hostClassName}
      data-detailed-view-active={isDetailedViewActive || undefined}
      style={{
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        minHeight: 0,
        height: "100%",
        ...style,
      }}
    >
      <DetailedViewPortalTarget className={className} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Trigger button                                                             */
/* -------------------------------------------------------------------------- */

export interface DetailedViewTriggerButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Detailed-view id to toggle. */
  viewId: string;
  /** Button content. Defaults to "Expand". */
  children?: ReactNode;
}

/**
 * Plain `<button>` that toggles a detailed view. Exposes `aria-expanded` and
 * `aria-controls` (pointing at the panel's DOM id while open) and
 * `data-detailed-view-active` for styling.
 *
 * Must render inside a `<ChatProvider>`.
 */
export function DetailedViewTriggerButton({
  viewId,
  children = "Expand",
  onClick,
  type = "button",
  ...rest
}: DetailedViewTriggerButtonProps): ReactElement {
  const { isActive, toggle } = useDetailedViewControls(viewId);

  return (
    <button
      {...rest}
      type={type}
      aria-expanded={isActive}
      aria-controls={isActive ? detailedViewPanelId(viewId) : undefined}
      data-detailed-view-active={isActive || undefined}
      onClick={(event) => {
        toggle();
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}
