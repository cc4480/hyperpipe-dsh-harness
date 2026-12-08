/**
 * Host type seams for the cloned alpha.4 ui-deliverables package
 * (Agent AR, Phase 4). Data types are verbatim from the real packages
 * (dsh-workspace-changes/types, dsh-tool-present/types, ui-chat and
 * ui-tool contract slots); slot/locale registrations mirror the ones
 * the package's own client/index.ts performs in the real shell.
 */
import type { SessionId } from "@deepseek-ai/dsh-session/types";
import type { TurnLocation } from "@deepseek-ai/dsh-client-ui-conversation/client";
import type { DeliverablesKey } from "../../deliverables/src/client/locales.ts";
import type { PresentedAction } from "../../deliverables/src/presented.ts";

declare module "@deepseek-ai/dsh-client-ui-chat/client" {
  /** Owner currency of a closing turn's tail (verbatim, ui-chat contract). */
  export interface TurnTailOwnerProps {
    turn: TurnLocation;
    seq: number;
    openFile: (path: string) => void;
  }
}

declare module "@deepseek-ai/dsh-client-ui-context-menu/client" {
  /** DOM props a context-menu trigger spreads onto its element. */
  export interface ContextMenuTriggerProps {
    onContextMenu?: (event: {
      preventDefault(): void;
      clientX: number;
      clientY: number;
    }) => void;
    onKeyDown?: (event: {
      key: string;
      shiftKey: boolean;
      preventDefault(): void;
    }) => void;
  }
  export interface ContextMenuTargetMap {
    file: { sessionId: SessionId; path: string };
  }
}

declare module "@deepseek-ai/dsh-client-ui-slots/client" {
  interface LocaleNamespaceMap {
    deliverables: DeliverablesKey;
  }
  interface SlotMap {
    "conversation.chat.turnTail": {
      kind: "list";
      scope: "session";
      owner: import("@deepseek-ai/dsh-client-ui-chat/client").TurnTailOwnerProps;
    };
    "deliverables.file.actions": {
      kind: "list";
      scope: "session";
      owner: {
        actionUrl: string;
        available: boolean;
        pending: boolean;
        onAction: (action: PresentedAction, application?: string) => void;
      };
    };
    "deliverables.review.file.actions": {
      kind: "list";
      scope: "session";
      owner: {
        actionUrl: string;
        available: boolean;
        pending: boolean;
        onAction: (action: PresentedAction, application?: string) => void;
      };
    };
  }
}
