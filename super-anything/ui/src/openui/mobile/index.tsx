"use client";

/**
 * Mobile header integration for the OpenUI AgentInterface shell.
 *
 * Package: @openuidev/react-ui 0.20.3 (installed)
 * Slot:    src/openui/mobile/  (AgentInterface.MobileHeader)
 *
 * AgentInterface measures its own container width and switches to a "mobile"
 * layout below 768px. In that layout `MobileHeader` is the top bar (menu
 * button, logo/agent name, new-chat, custom actions), the sidebar becomes an
 * off-canvas drawer that starts closed, and the thread header is hidden.
 * Above the breakpoint the header stays mounted but is `display: none`.
 *
 * See INTEGRATION.md in this directory for the full breakpoint table.
 */

import { AgentInterface, useLayoutContext } from "@openuidev/react-ui";
import type { ComponentProps, ReactElement } from "react";

/**
 * Width, in px, of the AgentInterface container at which the layout switches.
 * Measured on the container element (ResizeObserver), NOT on the viewport:
 * a narrow pane on a wide screen is still "mobile".
 */
export const AGENT_MOBILE_BREAKPOINT = 768;

/** Layout modes the AgentInterface shell can report (Container derives three of them). */
export type AgentLayout = ReturnType<typeof useLayoutContext>["layout"];

/**
 * Mirrors Container.tsx exactly:
 *   width > 0 && width < 768 -> "mobile"
 *   width > 768             -> "fullscreen"
 *   otherwise (0, or 768)   -> "tray"
 *
 * Exported so the app can reason about (or test) the breakpoint without
 * mounting the shell.
 */
export function layoutForWidth(width: number): AgentLayout {
  if (width > 0 && width < AGENT_MOBILE_BREAKPOINT) return "mobile";
  if (width > AGENT_MOBILE_BREAKPOINT) return "fullscreen";
  return "tray";
}

/** True when the shell is rendering its mobile chrome. */
export function isMobileLayout(layout: AgentLayout): boolean {
  return layout === "mobile";
}

/**
 * Read the layout mode AgentInterface derived from its measured width.
 * Must be called inside an `<AgentInterface>` tree (LayoutContext).
 */
export function useAgentLayout(): AgentLayout {
  return useLayoutContext().layout;
}

/**
 * The canonical mobile header.
 *
 * This is the SAME component reference as `AgentInterface.MobileHeader`, which
 * matters: AgentInterface matches slots by reference. Render it as a DIRECT
 * child of `<AgentInterface>` and it will be picked up as the `mobileHeader`
 * slot; wrap it in memo/HOC/another component and slot detection silently
 * falls back to the default header.
 */
export const MobileHeader = AgentInterface.MobileHeader;

export type MobileHeaderProps = ComponentProps<typeof MobileHeader>;

/**
 * Build the mobile-header slot element.
 *
 * `<AgentInterface>{createMobileHeader({ actions: <MyButton /> })}</AgentInterface>`
 *
 * Omit the slot entirely to keep the built-in header (which includes the
 * internal workspace-toggle action in the thread view).
 */
export function createMobileHeader(props: MobileHeaderProps = {}): ReactElement {
  return <MobileHeader {...props} />;
}
