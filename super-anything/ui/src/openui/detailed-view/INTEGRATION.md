# Detailed-view portal for tool renderers

- Slot: `src/openui/detailed-view/`
- Packages: `@openuidev/react-ui` 0.20.3 and `@openuidev/react-headless` 0.20.3
  (source: `/home/celos/openui-standalone/packages/react-{ui,headless}`)
- Target app: `/home/celos/super-anything/ui` (Next.js 16, React 19.3)
- Installed? Yes - both are direct dependencies in `ui/package.json`.

## What the detailed-view system is

One shared Zustand store (created per `ChatProvider`) tracks a single active
view id. Components bind to a view with `useDetailedView(viewId)` and render
content with `DetailedViewPanel`, which `createPortal`s into the one DOM node
registered by `DetailedViewPortalTarget`.

| Primitive | Comes from | Role |
| --- | --- | --- |
| `useDetailedView(viewId)` | `@openuidev/react-headless` (also re-exported by react-ui) | Per-view `{ isActive, open, close, toggle }` |
| `useActiveDetailedView()` | `@openuidev/react-headless` (also re-exported by react-ui) | Global `{ isDetailedViewActive, activeDetailedViewId, closeDetailedView }` |
| `DetailedViewPortalTarget` | `@openuidev/react-ui` root export | Registers the portal node (`display: contents`) |
| `DetailedViewPanel` | `@openuidev/react-ui` root export | Portals `{ viewId, title, header, children }` into that node |

Related exports used by the package but not in this slot:
`useDetailedViewPortalTarget`, `useDetailedViewStore`, `DetailedViewContext`,
`artifactViewId` / `parseArtifactViewId` (all in `@openuidev/react-headless`).

Panel/overlay CSS ships in `@openuidev/react-ui/styles/index.css` - already
imported by `src/app/page.tsx`, so the panel chrome (`.openui-detailed-view-panel`)
is styled without touching `globals.css`.

## What is already wired in this app

`<AgentInterface>` owns the portal target internally (`Thread.tsx`):

- desktop: when `isDetailedViewActive`, a resizable
  `.openui-agent-thread-detailed-view-panel` containing `<DetailedViewPortalTarget />`;
- mobile (`layout === "mobile"`): `<DetailedViewOverlay />` in the chat panel,
  which mounts its own target with a slide-in/out animation.

It also passes its own `DetailedViewPanel` to every `TimelineEntry`, and artifact
renderers receive `controls = { isActive, isStreaming, open, close, toggle }`.
So **inside AgentInterface nothing needs mounting** - this module supplies the
typed pieces around that machinery.

> Do NOT mount `DetailedViewPortalHost` (or any `DetailedViewPortalTarget`)
> inside `<AgentInterface>`: the store holds exactly one target node, and a
> second one would capture the panel away from the built-in layout.

## What this module exports

`src/openui/detailed-view/index.tsx`:

- Re-exports: `DetailedViewPanel`, `DetailedViewPortalTarget`, `useDetailedView`,
  `useActiveDetailedView`, plus `DetailedViewPanelProps`,
  `DetailedViewPortalTargetProps`, `ToolDetailedViewPanel` and derived
  `DetailedViewState` / `ActiveDetailedViewState` types.
- `toolDetailedViewId(toolCallId)` / `TOOL_DETAILED_VIEW_PREFIX` - stable
  `tool:<id>` view ids (built-in artifacts use `<id>:<version>`).
- `detailedViewPanelId(viewId)` - the DOM id `DetailedViewPanel` renders.
- `useDetailedViewControls(viewId)` - per-view actions + global activity.
- `useToolDetailedView(toolCallId)` - the same, keyed by tool-call id.
- `ToolDetailedView` - `DetailedViewPanel` with tool defaults; also exported as
  `toolDetailedViewPanel`, typed against react-ui's `ToolDetailedViewPanel`.
- `createToolDetailedViewPanel(defaults)` - factory for app-wide panel chrome.
- `DetailedViewPortalHost` - target + full-height flex wrapper for custom
  (non-AgentInterface) layouts.
- `DetailedViewTriggerButton` - accessible toggle button (`aria-expanded`,
  `aria-controls`, `data-detailed-view-active`).

All hooks must render inside a `ChatProvider` (directly or via AgentInterface).

## How the app mounts it

### Inside AgentInterface (the normal case)

No host is needed. Pass the panel to a timeline and drive it from a renderer:

```tsx
import { ToolCallTimeline } from "@openuidev/react-ui";
import { toolDetailedViewPanel, useToolDetailedView } from "@/openui/detailed-view";

<ToolCallTimeline activities={activities} detailedViewPanel={toolDetailedViewPanel} />

function ToolPreview({ toolCallId }: { toolCallId: string }) {
  const { isActive, toggle } = useToolDetailedView(toolCallId);
  return <button onClick={toggle}>{isActive ? "Hide" : "Show"} details</button>;
}
```

`ToolDetailedView` renders the same panel content with the app's title/header
defaults; the panel still portals into AgentInterface's internal target.

### Custom surface outside AgentInterface

```tsx
import { ChatProvider } from "@openuidev/react-headless";
import {
  DetailedViewPortalHost,
  DetailedViewTriggerButton,
  ToolDetailedView,
} from "@/openui/detailed-view";

function App() {
  return (
    <ChatProvider /* llm, storage, ... */>
      <div style={{ display: "flex", height: "100dvh" }}>
        <main style={{ flex: 1 }}>{/* chat + tool renderers */}</main>
        <aside style={{ width: 420 }}>
          <DetailedViewPortalHost />
        </aside>
      </div>

      {activeToolCall && (
        <>
          <DetailedViewTriggerButton viewId={viewId} />
          <ToolDetailedView viewId={viewId} title="Tool details">
            {/* full tool output */}
          </ToolDetailedView>
        </>
      )}
    </ChatProvider>
  );
}
```

Notes:

- Mount exactly one host per `ChatProvider`; mount it before opening a view
  (`unmountWhenInactive` defaults to `false`, so the node stays registered).
- `DetailedViewPanel` renders only while its view is active AND a target exists;
  without a target it warns after 100 ms in development.
- Only one view is active at a time across artifacts, apps and custom views.
- `index.tsx` starts with `"use client"` - import it from client components
  (as `src/app/page.tsx` already is).

## Verification

`npx tsc --noEmit` in `ui/` passes with this module included.

---

**Status:** DONE

**Files:**
- `src/openui/detailed-view/index.tsx` (integration module)
- `src/openui/detailed-view/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** Inside AgentInterface, nothing for the
portal - pass `toolDetailedViewPanel` to a tool timeline or use
`useToolDetailedView` in a renderer. For a custom layout, wrap the tree in
`ChatProvider`, mount `<DetailedViewPortalHost />` once in the panel area, and
render `<ToolDetailedView viewId={...} />` for the active view.

**Summary (3 lines):**
1. The detailed-view side panel is a one-target portal: a view id in the chat store, a registered DOM node, and a panel that portals into it.
2. AgentInterface already mounts the target and panel internally, so this slot provides typed hooks, a tool-renderer panel, a configured-panel factory, a trigger button, and a host for custom surfaces only.
3. Everything imports the installed packages, is client-safe, and type-checks with `npx tsc --noEmit`.
