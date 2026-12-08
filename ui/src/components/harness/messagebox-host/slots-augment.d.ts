// Module augmentations completing the trajectory slots contract for the
// seat packages. Two kinds of completion, both mirroring merges the real
// packages perform in the monorepo:
//
// 1. The standard-kit merges (packages/client/ui-responsive +
//    ui-layout): every session slot's standard props also carry the
//    responsive/layout hooks. The trajectory contract declares the kit
//    without them because its own surfaces never call them; the seat
//    clones (ModelSelect) do.
//
// 2. SlotMap entries for slots owned by packages the trajectory surface
//    never hosted (settings shell, plugins, sidebar-right, session panel,
//    plan review, chat turn tail, shell overlays). The trajectory contract
//    regenerated only the conversation slots; these entries declare the
//    remaining seats with the owner props their components destructure,
//    so the clones type-check unmodified. None of these slots is hosted
//    by the app yet — they are stage-2 surfaces, declared here so the
//    cloned packages compile whole.
import type { ComponentType, FC, ReactNode } from "react";
import type { SessionId } from "../trajectory/contract/session";
import type {
  BakedActions,
  SnapshotSelectorHook,
  StoreHandle,
} from "./seam/store.ts";
import type { ChatNode } from "@deepseek-ai/dsh-client-ui-chat/client";
import type {
  ChainRenderOpts,
  OwnerOf,
} from "@deepseek-ai/dsh-client-ui-slots/client";
import type { RemoteFailure } from "@deepseek-ai/dsh-typert-protocol";

declare module "@deepseek-ai/dsh-client-ui-slots/client" {
  // The trajectory regeneration uses RenderSlotFn in PropsRenderSlots
  // without defining it (its own surfaces never call renderSlot with a
  // typed owner, so the gap never surfaced). The monorepo definition:
  // dispatch on the child key, owner typed by that key's SlotMap entry.
  export type RenderSlotFn<S extends keyof SlotMap & string> = <K extends S>(
    key: K,
    owner: OwnerOf<K>,
    opts?: ChainRenderOpts & { children?: ReactNode; entryKey?: string },
  ) => ReactNode;

  // Verbatim from packages/client/store/src/client/contract.ts: the store
  // share a component receives is the selector hook + baked actions,
  // derived from the declared handle — never the instance itself.
  export type PropsStore<H> =
    H extends StoreHandle<infer T, infer A>
      ? { useStore: SnapshotSelectorHook<T>; actions: BakedActions<T, A> }
      : object;

  export interface SessionStandardProps {
    useMobile: () => boolean;
    useMediaQuery: (query: string) => boolean;
    useDocumentPortal: () => FC<{
      readonly children?: ReactNode;
      readonly onKeyDown?: (event: KeyboardEvent) => void;
      readonly onKeyDownCapture?: (event: KeyboardEvent) => void;
    }>;
  }
  export interface SessionMaybeStandardProps {
    useMobile: () => boolean;
    useMediaQuery: (query: string) => boolean;
    useDocumentPortal: () => FC<{
      readonly children?: ReactNode;
      readonly onKeyDown?: (event: KeyboardEvent) => void;
      readonly onKeyDownCapture?: (event: KeyboardEvent) => void;
    }>;
  }

  export interface SidebarTabOwnerProps {
    useTabInfo: () => {
      tab: {
        id: string;
        contentId: string;
        title?: string;
        signal: AbortSignal;
        actions: { openResource: (address: string) => void };
        navigation: {
          revision: number;
          address: string;
          params?: {
            planReview?: { title: string; markdown: string; callId?: string };
            [key: string]: unknown;
          };
        };
      };
    };
    useResource: <P extends string>(
      address: string,
    ) => {
      status: string;
      value: { title: string; markdown: string; callId?: string } | undefined;
      failure?: RemoteFailure;
      [key: string]: unknown;
    };
  }

  export interface SlotMap {
    "shell.overlay": {
      kind: "list";
      scope: "root";
      owner: { children?: never };
    };
    "conversation.session.panel.section": {
      kind: "list";
      scope: "session";
      // Verbatim SessionPanelSectionOwnerProps from
      // packages/client/ui-session-panel/src/client/slots.ts (Agent AP
      // alignment, 2026-12-08; the seat-era placeholder declared no owner
      // values, which the cloned Subagents section cannot compile against).
      owner: {
        presentation: "docked" | "overlay";
        dismissOverlay: () => void;
      };
    };
    "conversation.session.panel.section.actions": {
      kind: "keyed";
      scope: "session";
      owner: { children?: never };
    };
    "conversation.chat.commandview": {
      kind: "keyed";
      scope: "session";
      owner: {
        node: {
          kind: string;
          outcome: { kind: "success" | "error"; text?: string };
          [key: string]: any;
        };
      };
    };
    "conversation.plan-review.actions": {
      kind: "list";
      scope: "session";
      owner: {
        review: { callId?: string; plan: string };
        requestKey: string;
      };
    };
    "conversation.chat.turnTail": {
      kind: "keyed";
      scope: "session";
      owner: { turn: { turn: string | number } };
    };
    "settings.section": {
      kind: "single";
      scope: "root";
      owner: { close: () => void };
    };
    "plugins.add.actions": {
      kind: "list";
      scope: "root";
      owner: { onDismiss: () => void };
    };
    "settings.general.group.display.item": {
      kind: "single";
      scope: "root";
      owner: { children?: never };
    };
    "sidebar.right.pane.tab": {
      kind: "keyed";
      scope: "session";
      owner: SidebarTabOwnerProps;
    };
    "sidebar.right.pane.tab.title": {
      kind: "keyed";
      scope: "session";
      owner: SidebarTabOwnerProps;
    };
  }

  // Factories the Session panel board renders (owned by the session-panel
  // package in the monorepo; occurrence props verbatim from TeamBoard's
  // renderFactorySlot call sites).
  export interface SlotFactoryMap {
    "conversation.session.panel.details": {
      scope: "session";
      props: {
        // Verbatim PanelDetailsProps from
        // packages/client/ui-session-panel/src/client/slots.ts (Agent AP
        // alignment, 2026-12-08).
        title?: string | undefined;
        lines?: readonly string[] | undefined;
        status?: {
          state: "done" | "warning" | "ongoing" | "error" | "idle";
          label: string;
        } | undefined;
        facts?: readonly { kind: "tokens" | "duration"; label: string }[] | undefined;
      };
      inject: object;
    };
    "conversation.session.panel.fold": {
      scope: "session";
      props: {
        expanded: boolean;
        label: string;
        name: string;
        onToggle: () => void;
      };
      inject: object;
    };
  }
}

export type { SessionId };
