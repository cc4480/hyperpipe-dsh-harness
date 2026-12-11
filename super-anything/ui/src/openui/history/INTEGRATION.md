# HistoryButton integration (`src/openui/history/`)

Package: `@openuidev/react-ui` **0.20.3** (installed in `ui/node_modules`)
Component: `AgentInterface.HistoryButton`
Source of truth: `openui-standalone/packages/react-ui/src/components/AgentInterface/HistoryButton.tsx`
Store: `useThreadList` from `@openuidev/react-headless` (re-exported by `@openuidev/react-ui`)

## Verdict

**APPLICABLE** for this React 19 / Next app. The button is part of the
`AgentInterface` shell the app already mounts in `src/app/page.tsx`, and the
app already provides the thread list store through `<AgentInterface storage={appStorage}>`.

## What the component is

`HistoryButton` is the collapsed-rail shortcut to the thread history:

- a clock icon button in the sidebar action rail;
- a Radix dropdown listing the threads of the chat store;
- picking a row calls `selectThread(id)` and clears the active route
  (`nav.navigate(undefined)`), so the thread view surfaces without expanding
  the sidebar;
- the selected row is highlighted; empty and loading states render
  "No chats yet" / "Loading…".

It renders **only on the collapsed desktop rail**: the component returns
`null` when `layout === "mobile"` (container width < 768px) or when the
sidebar is not collapsed. The expanded sidebar shows `ThreadList` instead.

## Store contract

The button reads this slice of the app's thread list store
(`HistoryButtonStoreSlice` in `index.tsx`):

| Field               | Source            | Used for                     |
| ------------------- | ----------------- | ---------------------------- |
| `threads`           | `ThreadListState` | dropdown rows (`id`, `title`) |
| `isLoadingThreads`  | `ThreadListState` | "Loading…" empty state       |
| `selectedThreadId`  | `ThreadListState` | selected row highlight       |
| `selectThread`      | `ThreadListActions` | switching on row select    |

In this app the store is the OpenUI chat store created by `ChatProvider` and
persisted through `appStorage` (`src/lib/appStorage.ts` → `/api/threads`).
`ThreadList` calls `loadThreads()` on mount, so the menu has data as long as
the default sidebar is mounted.

## Integration API (`index.tsx`)

```ts
HistoryButton            // === AgentInterface.HistoryButton (same reference)
toHistoryItems(threads, selectedThreadId) // Thread[] -> HistoryThreadItem[]
selectThreadHistorySnapshot(state)       // ThreadListState -> ThreadHistorySnapshot
pickThreadHistoryActions(state)          // ThreadListActions -> ThreadHistoryActions
useThreadHistorySnapshot() // typed, stable subscription
useThreadHistoryActions()  // typed, stable actions
useThreadHistory()         // snapshot + actions

type HistoryButtonProps
type HistoryButtonStoreSlice
type HistoryThread        // = react-headless Thread
type HistoryThreadItem    // { id, title, createdAt, isPending, isSelected }
type ThreadHistorySnapshot
type ThreadHistoryActions
type ThreadHistoryModel
```

`selectThreadHistorySnapshot` returns a new object, so it is meant for
non-reactive reads or inside `useMemo`; the hooks do the memoization and use
the store's shallow-stable slice.

## How to mount

The app currently does **not** pass an `AgentInterface.Sidebar` slot, so the
default sidebar already renders `HistoryButton` in its action rail (next to
`NewChatButton` and `ArtifactNav`). Nothing needs to be mounted for the
default behaviour.

If the app ever replaces the sidebar with a custom slot, render the module's
component inside it:

```tsx
import { HistoryButton } from "@/openui/history";

<AgentInterface …>
  <AgentInterface.Sidebar>
    <AgentInterface.SidebarHeader agentName={<AnythingWordmark />} />
    <div className="openui-agent-sidebar-actions">
      <HistoryButton />
    </div>
    <AgentInterface.SidebarContent>
      {/* ThreadList, or your own list driven by useThreadHistory() */}
    </AgentInterface.SidebarContent>
  </AgentInterface.Sidebar>
</AgentInterface>
```

Rules:

- Must be rendered **inside** `<AgentInterface>`: the button reads the
  AgentInterface shell store (throws outside its provider), the layout
  context, and the chat store (`useThreadList`).
- Use the exported reference directly; do not wrap it in `memo`/HOC if slot
  identity ever matters.
- No extra CSS import: `src/app/page.tsx` already imports
  `@openuidev/react-ui/styles/index.css`, which bundles the history button
  styles.

## Notes for this app

- Visibility is container-based, not viewport-based: in a narrow pane the
  button disappears even on a wide desktop.
- The dropdown is a convenience duplicate of `ThreadList`; both read the same
  store, so selecting in one is reflected in the other.
- If a custom sidebar is introduced, keep loading threads (`loadThreads` from
  `useThreadHistoryActions()`) or mount `ThreadList`, otherwise the history
  menu stays empty.

## Status

- **Status**: DONE
- **Files**: `src/openui/history/index.tsx`, `src/openui/history/INTEGRATION.md`
- **App must do to mount**: nothing for the default sidebar (already
  rendered); only a custom `AgentInterface.Sidebar` needs
  `<HistoryButton />` inside `<AgentInterface>`.
- **Summary**:
  1. `HistoryButton` is the collapsed-rail thread-history dropdown from
     `@openuidev/react-ui` 0.20.3, already rendered by the default sidebar.
  2. It reads `threads`, `isLoadingThreads`, `selectedThreadId` and
     `selectThread` from the app's OpenUI thread list store; the module
     exposes that contract plus typed snapshot/action hooks.
  3. Visibility is desktop-collapsed only (null on mobile or expanded
     sidebar), and it must stay inside `<AgentInterface>`.
