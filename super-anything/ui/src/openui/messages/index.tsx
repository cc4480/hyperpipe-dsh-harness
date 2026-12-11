"use client";

/**
 * OpenUI messages slot.
 *
 * Typed integration for the message-area building blocks exposed as static
 * members of `AgentInterface` by `@openuidev/react-ui`:
 *
 * - `AgentInterface.Messages`       - the message list itself
 * - `AgentInterface.MessageLoading` - streaming loader row
 * - `AgentInterface.ScrollArea`     - auto-scroll container (`ScrollVariant`)
 *
 * All component types below are derived from the installed signatures with
 * `ComponentProps`, so they stay in sync with the package instead of being
 * hand-copied. Everything here must be mounted inside an `AgentInterface`
 * subtree (or a react-headless `ChatProvider`): `Messages` and `ScrollArea`
 * read the active thread via `useThread`.
 *
 * The app can mount the composite in a custom route without touching the
 * default thread view:
 *
 * ```tsx
 * <AgentInterface.Route path="thread/messages">
 *   <ThreadMessages scrollVariant="always" />
 * </AgentInterface.Route>
 * ```
 *
 * Message shapes: `@ag-ui/core` 0.0.53 declares its zod-derived message types
 * against zod 3, while this workspace pins zod 4, so `Message`,
 * `AssistantMessage` and `UserMessage` re-exported by `@openuidev/react-ui`
 * currently resolve to `unknown`. This module therefore exposes structural
 * message types ({@link MessageLike}, {@link AssistantMessageLike},
 * {@link UserMessageLike}) for custom renderers instead of leaking `unknown`.
 */

import { AgentInterface } from "@openuidev/react-ui";
import type { ComponentProps, ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/* Types derived from the installed package                                    */
/* -------------------------------------------------------------------------- */

/** Props accepted by `AgentInterface.ScrollArea`. */
export type ScrollAreaProps = ComponentProps<typeof AgentInterface.ScrollArea>;

/** Props accepted by `AgentInterface.Messages`. */
export type MessageListProps = ComponentProps<typeof AgentInterface.Messages>;

/** Props accepted by `AgentInterface.MessageLoading` (currently none). */
export type MessageLoadingProps = ComponentProps<typeof AgentInterface.MessageLoading>;

/**
 * Scroll behaviours supported by `ScrollArea`:
 * `"always" | "once" | "user-message-anchor"`.
 *
 * Derived from the package prop instead of re-declared, so a new variant in
 * `@openuidev/react-ui` shows up here as a type error until it is handled.
 */
export type ScrollVariant = NonNullable<ScrollAreaProps["scrollVariant"]>;

/** Signature the package expects for a custom assistant message renderer. */
export type AssistantMessageRenderer = NonNullable<MessageListProps["assistantMessage"]>;

/** Signature the package expects for a custom user message renderer. */
export type UserMessageRenderer = NonNullable<MessageListProps["userMessage"]>;

/** Signature the package expects for a custom tool-call timeline renderer. */
export type ToolCallTimelineRenderer = NonNullable<MessageListProps["toolCallTimeline"]>;

/* -------------------------------------------------------------------------- */
/* Scroll variants                                                            */
/* -------------------------------------------------------------------------- */

export interface ScrollVariantMeta {
  /** Short label for pickers/menus. */
  label: string;
  /** One-line explanation of the scroll behaviour. */
  description: string;
}

/**
 * Metadata for every scroll mode. `satisfies Record<ScrollVariant, ...>` makes
 * this exhaustive: if the package adds a variant, this object fails to
 * type-check until the new variant is described.
 */
export const SCROLL_VARIANT_META = {
  always: {
    label: "Always",
    description: "Follow new messages as they arrive, unless the user has scrolled up to read.",
  },
  once: {
    label: "Once",
    description: "Scroll to the newest message once, when it first appears.",
  },
  "user-message-anchor": {
    label: "Anchor on user message",
    description: "Keep the latest user message in view and follow the answer as it streams.",
  },
} satisfies Record<ScrollVariant, ScrollVariantMeta>;

/** The package default for `ScrollArea.scrollVariant`. */
export const DEFAULT_SCROLL_VARIANT: ScrollVariant = "user-message-anchor";

/** All supported scroll variants, in package order. */
export const SCROLL_VARIANTS = Object.keys(SCROLL_VARIANT_META) as readonly ScrollVariant[];

/** Narrow an arbitrary value (e.g. a URL param) to a `ScrollVariant`. */
export function isScrollVariant(value: unknown): value is ScrollVariant {
  return (
    typeof value === "string" && Object.prototype.hasOwnProperty.call(SCROLL_VARIANT_META, value)
  );
}

/* -------------------------------------------------------------------------- */
/* Structural message types                                                   */
/* -------------------------------------------------------------------------- */

/** Roles an AG-UI thread message can carry. */
export type MessageRole =
  | "developer"
  | "system"
  | "assistant"
  | "user"
  | "tool"
  | "activity"
  | "reasoning";

/** Minimal structural view of a thread message: the discriminant every role has. */
export interface MessageLike {
  role: MessageRole | (string & {});
}

/** Structural view of an assistant message, as handed to custom renderers. */
export interface AssistantMessageLike extends MessageLike {
  role: "assistant";
  id?: string;
  /** Streamed markdown/content of the answer. */
  content?: string;
  /** Tool calls emitted in this segment (shape owned by @ag-ui/core). */
  toolCalls?: readonly unknown[];
}

/** Structural view of a user message, as handed to custom renderers. */
export interface UserMessageLike extends MessageLike {
  role: "user";
  id?: string;
  /** Plain text or multimodal input parts (shape owned by @ag-ui/core). */
  content?: unknown;
}

/**
 * Safely view an `unknown` thread message as a {@link MessageLike}.
 * Returns `null` when the value has no string `role` discriminant.
 */
export function asMessageLike(message: unknown): MessageLike | null {
  if (
    typeof message === "object" &&
    message !== null &&
    "role" in message &&
    typeof (message as { role?: unknown }).role === "string"
  ) {
    return message as MessageLike;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

/** Streaming loader row (`AgentInterface.MessageLoading`). */
export const MessageLoading = AgentInterface.MessageLoading;

/** The raw message list (`AgentInterface.Messages`). */
export const MessageList = AgentInterface.Messages;

/**
 * `AgentInterface.ScrollArea` with the package defaults made explicit and the
 * variant typed from {@link ScrollVariant}. Renders its children in the
 * auto-scrolling thread viewport and appends the "scroll to latest" control.
 */
export function ScrollArea({
  children,
  scrollVariant = DEFAULT_SCROLL_VARIANT,
  ...rest
}: ScrollAreaProps) {
  return (
    <AgentInterface.ScrollArea scrollVariant={scrollVariant} {...rest}>
      {children}
    </AgentInterface.ScrollArea>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom message wrapper                                                     */
/* -------------------------------------------------------------------------- */

const MESSAGE_CONTAINER_CLASS = {
  assistant: "openui-agent-thread-message-assistant",
  user: "openui-agent-thread-message-user",
} as const;

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export interface MessageWrapperProps {
  /** Any thread message - the wrapper only reads `role`. */
  message: MessageLike;
  /** Marks a live assistant bubble (exposed as `data-streaming`). */
  isStreaming?: boolean;
  /** Extra classes merged onto the role container. */
  className?: string;
  /** Content rendered inside the message's content column. */
  children?: ReactNode;
}

/**
 * Role-aware container for custom message renderers.
 *
 * Reuses the exact container/content class names the default renderers emit,
 * so wrapped messages keep the package styling - including the user bubble's
 * multiline detection and send animation, which work on those class names.
 * Non-bubble roles (system, tool, developer, reasoning) render children bare.
 */
export function MessageWrapper({
  message,
  isStreaming = false,
  className,
  children,
}: MessageWrapperProps) {
  const role = message.role;
  const container =
    role === "assistant"
      ? MESSAGE_CONTAINER_CLASS.assistant
      : role === "user"
        ? MESSAGE_CONTAINER_CLASS.user
        : null;

  if (!container) {
    return <>{children}</>;
  }

  return (
    <div
      className={cx(container, className)}
      data-message-role={role}
      data-streaming={isStreaming || undefined}
    >
      <div className={`${container}__content`}>{children}</div>
    </div>
  );
}

/**
 * Build an `assistantMessage` renderer for `<MessageList>` that keeps the
 * default assistant container chrome and delegates its content to `render`.
 *
 * ```tsx
 * const AssistantMessage = createAssistantMessageRenderer(({ message, isStreaming }) => (
 *   <MyBubble text={message.content ?? ""} live={isStreaming} />
 * ));
 * ```
 */
export function createAssistantMessageRenderer(
  render: (props: { message: AssistantMessageLike; isStreaming: boolean }) => ReactNode,
): AssistantMessageRenderer {
  function AssistantMessageWrapper({
    message,
    isStreaming,
  }: {
    // The package types this prop as `unknown` (see the zod note in the file
    // header); at runtime it is an AG-UI AssistantMessage.
    message: unknown;
    isStreaming: boolean;
  }) {
    const assistant = message as AssistantMessageLike;
    return (
      <MessageWrapper message={assistant} isStreaming={isStreaming}>
        {render({ message: assistant, isStreaming })}
      </MessageWrapper>
    );
  }

  AssistantMessageWrapper.displayName = "AssistantMessageWrapper";
  return AssistantMessageWrapper;
}

/**
 * Build a `userMessage` renderer for `<MessageList>` that keeps the default
 * user bubble chrome and delegates its content to `render`.
 */
export function createUserMessageRenderer(
  render: (props: { message: UserMessageLike }) => ReactNode,
): UserMessageRenderer {
  function UserMessageWrapper({ message }: { message: unknown }) {
    const user = message as UserMessageLike;
    return <MessageWrapper message={user}>{render({ message: user })}</MessageWrapper>;
  }

  UserMessageWrapper.displayName = "UserMessageWrapper";
  return UserMessageWrapper;
}

/* -------------------------------------------------------------------------- */
/* Composite                                                                  */
/* -------------------------------------------------------------------------- */

export interface ThreadMessagesProps extends Omit<MessageListProps, "loader"> {
  /**
   * Loader row shown while the assistant is running. Defaults to
   * `<MessageLoading />`; pass `false` to render no loader content.
   */
  loader?: ReactNode | false;
  /** Scroll behaviour for the viewport. Defaults to {@link DEFAULT_SCROLL_VARIANT}. */
  scrollVariant?: ScrollVariant;
  /** Forwarded to `ScrollArea` - see the package docs. */
  scrollOnLoad?: boolean;
  /** Selector used by the `"user-message-anchor"` variant. */
  userMessageSelector?: string;
  /** Extra class applied to the scroll viewport. */
  scrollClassName?: string;
}

/**
 * Message area as one unit: `ScrollArea` > `Messages` > `MessageLoading`.
 * Equivalent to the package's own thread wiring, with every knob typed here.
 */
export function ThreadMessages({
  loader,
  scrollVariant = DEFAULT_SCROLL_VARIANT,
  scrollOnLoad,
  userMessageSelector,
  scrollClassName,
  className,
  ...messageProps
}: ThreadMessagesProps) {
  return (
    <ScrollArea
      className={scrollClassName}
      scrollVariant={scrollVariant}
      scrollOnLoad={scrollOnLoad}
      userMessageSelector={userMessageSelector}
    >
      <MessageList
        {...messageProps}
        className={className}
        loader={loader === false ? undefined : (loader ?? <MessageLoading />)}
      />
    </ScrollArea>
  );
}
