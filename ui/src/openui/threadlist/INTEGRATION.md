# ThreadList integration (`src/openui/threadlist/`)

Package: `@openuidev/react-ui` **0.20.3** (installed in `ui/node_modules`)
Component: `AgentInterface.ThreadList`
Chat store: `useThreadList` from `@openuidev/react-headless` **0.20.3** (peer of react-ui, one copy installed)
Source of truth: `openui-standalone/packages/react-ui/src/components/AgentInterface/ThreadList.tsx`

## Verdict

**APPLICABLE** for this React 19 / Next app. The thread list is part of the
`AgentInterface` shell the app already mounts in `src/app/page.tsx`, and both
required packages (`@openuidev/react-ui`, `@openuidev/react-headless`) are
already installed. No install is needed.

## What the component is

`AgentInterface.ThreadList` is the chat history rail inside the sidebar. It:

- calls `loadThreads()` on mount and renders a skeleton while the store loads;
- renders one flat group labelled "Threads";
- renders each thread as a row (`MessageCircle` icon + title) with a
  Radix dropdown that offers **Rename** (dialog) and **Delete**;
- selects a thread through `selectThread(id)` and, on the mobile layout, also
  toggles the sidebar drawer (it reads the internal `useAgentInterfaceStore`);
- adds scroll masks at the top/bottom of the list.

The underlying state lives in the chat store from `@openuidev/react-headless`:

```ts
type Thread = { id: string; title: string; createdAt: string | number; isPending?: boolean };

type ThreadListState = {
  threads: Thread[];
  isLoadingThreads: boolean;
  threadListError: Error | null;
  selectedThreadId: string | null;
  hasMoreThreads: boolean;
};

type ThreadListActions = {
  loadThreads: () => void;
  loadMoreThreads: () => void;
  switchToNewThread: () => void;
  createThread: (firstMessage: UserMessage) => Promise<Thread>;
  selectThread: (threadId: string) => void;
  updateThread: (thread: Thread) => void;
  deleteThread: (threadId: string) => void;
};
```

## What this module adds

`ThreadListPanel` is a drop-in replacement for the stock list, built on the
same store contract but customized:

| Feature   | Behaviour |
| --------- | --------- |
| Search    | Case-insensitive, multi-term filter over titles (`"foo bar"` matches titles containing both terms). Uses `useDeferredValue` so typing stays responsive. Shows `n of m chats`, a clear button, and Escape clears/blurs. |
| Grouping  | Calendar-day buckets derived from `createdAt`: **Today**, **Yesterday**, **Previous 7 days**, **Previous 30 days**, **Older**. Each group shows its count. `grouping: "none"` renders one flat "All chats" group. |
| Sorting   | `"recent"` (default), `"oldest"` or `"title"`, deterministic tie-breaking; invalid dates sort last. |
| Actions   | Inline rename (Enter saves, Escape cancels), two-step delete (the second click confirms), new chat, "load older chats" when the store reports more, retry on load errors. |
| A11y      | Search landmark + labelled input, `role="menu"`/`menuitem` with arrow-key roving focus, Escape closes and restores focus, outside click closes, `aria-current` on the selected thread, `aria-busy` while a thread is pending. |

The stock `AgentInterface.ThreadList` is re-exported unchanged as
`BaseThreadList` (with `BaseThreadListProps`) so the app can fall back to it.

## Integration API (`index.tsx`)

```ts
// components
ThreadListPanel                 // the customized list (named export)
BaseThreadList                  // === AgentInterface.ThreadList (same reference)

// hook (inside an AgentInterface / ChatProvider tree)
useThreadListModel(options?)    // store state + model + actions
interface UseThreadListModelOptions {
  initialQuery?: string;
  sort?: ThreadSort;            // "recent" | "oldest" | "title"
  grouping?: ThreadGrouping;    // "recency" | "none"
  now?: Date | number | string;  // injectable clock for the buckets
  deferQuery?: boolean;         // useDeferredValue while typing
}

// pure model (no React, unit-testable; defined in model.ts and re-exported)
buildThreadListModel({ threads, query?, sort?, grouping?, now? })
filterThreads(threads, query)
sortThreads(threads, sort?)
groupThreadsByRecency(threads, now?)
groupKeyForDate(createdAt, now?)
threadMatchesQuery(thread, query)
searchTerms(query)
THREAD_GROUP_LABELS
THREAD_TIME_GROUP_ORDER

// types
Thread, ThreadListState, ThreadListActions   (re-exported from react-headless)
ThreadSort, ThreadGrouping, ThreadGroupKey, ThreadTimeGroupKey, ThreadGroup,
ThreadListModel, ThreadListModelOptions, ThreadListModelHandle,
UseThreadListModelOptions, ThreadListPanelProps, BaseThreadListProps
```

`ThreadListPanel` props: `className`, `title`, `searchPlaceholder`,
`defaultQuery`, `sort`, `grouping`, `showSearch`, `showNewChat`, `showLoadMore`,
`loadOnMount`, `now`, `emptyState`, `noResultsState`, `onSelectThread`,
`onNewThread`.

## How to mount

`ThreadListPanel` is **not** a slot marker: `AgentInterface` only recognises the
stock `ThreadList` reference, so the panel cannot replace it by being a direct
child. Mount it by composing the sidebar yourself (the `AgentInterface.Sidebar`
slot, "Mode C" in the package docs):

```tsx
import { AgentInterface } from "@openuidev/react-ui";
import { ThreadListPanel } from "@/openui/threadlist";

<AgentInterface llm={llm} componentLibrary={library} storage={appStorage} theme={{ mode }}>
  {/* replaces the whole default sidebar, so keep header/footer here */}
  <AgentInterface.Sidebar>
    <AgentInterface.SidebarHeader agentName={<AnythingWordmark mode={mode} />} />
    <AgentInterface.SidebarContent>
      <ThreadListPanel
        title="Chats"
        onSelectThread={() => {/* optional: close your own mobile drawer */}}
      />
    </AgentInterface.SidebarContent>
    <AgentInterface.SidebarFooter>{/* harness menu + theme toggle */}</AgentInterface.SidebarFooter>
  </AgentInterface.Sidebar>

  <AgentInterface.ThreadHeader>…</AgentInterface.ThreadHeader>
  <AgentInterface.Welcome … />
</AgentInterface>
```

The app currently passes `SidebarHeader` / `SidebarFooter` as direct children
(default sidebar branch). Once the `Sidebar` slot is provided, those direct
children are ignored, so move them inside it. The default sidebar also renders
`NewChatButton`, `HistoryButton` and `ArtifactNav`; the panel brings its own new
chat button, but add `AgentInterface.NewChatButton`, `AgentInterface.HistoryButton`
and `AgentInterface.ArtifactNav` inside the sidebar if those entry points should
stay.

It must render inside `<AgentInterface>` (or `<ChatProvider>`): the hook reads
the chat store context and throws outside it.

## Notes for this app

- The app already imports `@openuidev/react-ui/styles/index.css` in
  `src/app/page.tsx`, so the package primitives used here (`Button`,
  `IconButton`, `Input`, `Skeleton`) are styled. The panel's own styles are a
  scoped CSS module (`threadlist.module.css`) imported by `index.tsx`; no global
  CSS change is needed.
- The stock row closes the mobile sidebar drawer after selecting a thread by
  reaching into the internal `useAgentInterfaceStore`. That store is not
  exported by react-ui 0.20.3, so this panel cannot do it. Pass
  `onSelectThread` and close an app-owned drawer there, or accept that the
  drawer stays open on mobile until the user toggles it.
- `loadOnMount` defaults to `true` to mirror the stock list. Set it to `false`
  if the app loads threads elsewhere (e.g. it already renders the stock list in
  another spot) to avoid a duplicate `loadThreads()` request.
- Recency buckets use the local calendar day of the browser; pass a stable
  `now` in tests/stories for deterministic groups.

## Verification

A scoped `tsc --noEmit` over this slot (the app's tsconfig with only
`src/openui/threadlist/*` + `next-env.d.ts` included) exits 0. The CSS-module
import type-checks through Next's `next-env.d.ts` declarations, and the module
only uses packages already in `package.json` (`@openuidev/react-ui`,
`@openuidev/react-headless`, `lucide-react`, `react`, `react-dom`).

The full-project `npx tsc --noEmit` can show errors from other in-flight files
outside this slot (e.g. `src/components/harness/right/*` while they are being
edited); none of them involve this module.

The pure model in `model.ts` was also compiled standalone and exercised with
Node assertions covering: multi-term/case-insensitive search, calendar-day
bucket boundaries (today / yesterday / 7 / 30 days, future and invalid dates),
deterministic sorting, empty-bucket skipping, and the flat `"all"` grouping.
All checks passed.

## Status

- **Status**: DONE
- **Files**: `src/openui/threadlist/index.tsx`,
  `src/openui/threadlist/model.ts`,
  `src/openui/threadlist/threadlist.module.css`,
  `src/openui/threadlist/INTEGRATION.md`
- **App must do to mount**: compose the sidebar with
  `<AgentInterface.Sidebar>` and render `<ThreadListPanel />` inside
  `<AgentInterface.SidebarContent>` in `src/app/page.tsx` (moving the existing
  header/footer children into that slot).
- **Summary**:
  1. `ThreadListPanel` replaces the flat stock thread list with search, calendar-day grouping, counts, inline rename, two-step delete, new chat and load-more, all typed on the react-headless chat store.
  2. Pure `buildThreadListModel` helpers (`filterThreads`, `sortThreads`, `groupThreadsByRecency`, `groupKeyForDate`) are exported for reuse and tests without React.
  3. Mount it through the `AgentInterface.Sidebar` slot ("Mode C") inside `SidebarContent`; the stock `AgentInterface.ThreadList` stays available as `BaseThreadList`.
