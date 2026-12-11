# Tool-activity rendering - integration

Packages: `@openuidev/react-ui` v0.20.3 + `@openuidev/react-headless` v0.20.3 (both installed).

## What the package is

The tool-call rendering pipeline of OpenUI:

- `pairToolActivity(message, allMessages, executingIds?)` pairs every tool call on an
  assistant message with its result **by `toolCallId`** - never positionally - and returns a
  typed discriminated union `ToolActivity` keyed on
  `status: "streaming" | "executing" | "complete" | "error"`. `input` is already
  `partialJSONParse`d once by the selector, and `result` / `errorText` only exist on the
  members that actually have them. Orphan tool results (a `role:"tool"` message whose call
  exists nowhere) are attributed to the assistant message they trail, keyed by tool-message id.
- `useToolActivities(message, allMessages)` is the memoized hook wrapper: it re-pairs only when
  an argument string grows, a result lands/changes, or the store's
  `executingToolCallIds` set changes.
- `ToolActivityRenderer` runs one matched artifact renderer for one activity via its
  `parser` contract (raw args string + result), registers the artifact in ThreadContext and
  renders the inline preview plus the detailed-view panel; a throwing renderer degrades to an
  inline fallback and a failed call skips the artifact preview.
- `ToolCallEntry` resolves the renderer for `activity.toolName` (exact → RegExp → `"*"`) and
  renders it **xor** the batteries-included default card.
- `ToolMessageRenderer` is the legacy single-call wrapper (`toolCall` + `toolMessage | null` +
  `fallback`); marked `@deprecated` upstream in favour of `useToolActivities` + `ToolCallEntry`.
- `ToolCall` is the compound primitive set: `ToolCall.Root` owns the typed activity and the
  expand state, and `Trigger`, `Content`, `StatusIcon`, `StatusText`, `ToolName`,
  `Parameters`, `Result` compose it (each part accepts a `render` escape hatch).

## What was built

`src/openui/tool-activity/index.tsx` - a self-contained, typed integration module:

- re-exports the six entry points (`pairToolActivity`, `useToolActivities`,
  `ToolActivityRenderer`, `ToolCall`, `ToolCallEntry`, `ToolMessageRenderer`) plus the
  public types (`ToolActivity`, `ToolCallStatus`, `ToolCallEntryProps`,
  `ToolMessageRendererProps`, `ToolDetailedViewPanel`, `ToolMessage`, ...). The AG-UI
  tool-call *message* type is re-exported as `ToolCallMessage` to avoid colliding with the
  `ToolCall` component, mirroring what `@openuidev/react-ui` does at its root;
- `PendingToolActivity` / `SettledToolActivity` types plus the
  `isToolActivityPending` / `isToolActivitySettled` type guards;
- `ToolActivityList` - pairs one assistant message's calls with results via
  `useToolActivities` and renders one `ToolCallEntry` per activity (stable React key =
  activity id), with `renderEntry`, `emptyFallback` and `detailedViewPanel` escape hatches;
- `ToolActivityPrimitives` - one activity rendered with the `ToolCall` compound parts
  (trigger: status icon + label; panel: parameters + result), controllable/uncontrolled
  expand state, no provider required;
- `ToolCallRootProps` derived from the installed signature with `ComponentProps`.

## Mounting in the app (later)

`ToolActivityList`, `ToolCallEntry`, `ToolActivityRenderer` and `useToolActivities` read the
thread / detailed-view stores, so they must mount inside a react-headless `<ChatProvider>`
(the app already gets one from its OpenUI chat tree). The `ToolCall.*` primitives and
`pairToolActivity` are provider-free.

```tsx
"use client";
import { ToolActivityList, ToolActivityPrimitives } from "@/openui/tool-activity";

// Inside a ChatProvider: pair + render every tool call of one assistant message.
<ToolActivityList message={assistantMessage} allMessages={messages} isLast={isLast} />;

// Provider-free card for a single activity (sidebar / debug panel).
<ToolActivityPrimitives activity={activity} />;
```

Import `@openuidev/react-ui/index.css` (once, in the app shell) for the `openui-tool-call`
styles - this module ships no CSS. No package installation is needed.

## Verification

`npx tsc --noEmit` in `/home/celos/super-anything/ui` - exit 0, no errors.

---

**Status:** DONE

**Files:**
- `src/openui/tool-activity/index.tsx` (new)
- `src/openui/tool-activity/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** import from `@/openui/tool-activity`; render
`ToolActivityList` (or `ToolCallEntry` directly) inside the existing `ChatProvider` tree for
each assistant message, and `ToolActivityPrimitives` anywhere for a provider-free card.
Ensure `@openuidev/react-ui/index.css` is loaded.

**Summary:**
1. Integrated the tool-call pairing pipeline: `pairToolActivity` / `useToolActivities` produce id-paired, status-discriminated `ToolActivity` values; `ToolCallEntry` / `ToolActivityRenderer` / `ToolMessageRenderer` and the `ToolCall` primitives render them.
2. Added `ToolActivityList`, a provider-free `ToolActivityPrimitives` card, status type guards and derived types on top of the six re-exported entry points.
3. No installs needed (both packages at 0.20.3); `npx tsc --noEmit` passes.
