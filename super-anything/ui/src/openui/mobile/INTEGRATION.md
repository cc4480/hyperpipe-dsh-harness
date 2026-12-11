# MobileHeader integration (`src/openui/mobile/`)

Package: `@openuidev/react-ui` **0.20.3** (installed in `ui/node_modules`)
Component: `AgentInterface.MobileHeader`
Source of truth: `openui-standalone/packages/react-ui/src/components/AgentInterface/MobileHeader.tsx`

## Verdict

**APPLICABLE** for this React 19 / Next app. The mobile header is part of the
`AgentInterface` shell the app already mounts in `src/app/page.tsx`.

## What the component is

`MobileHeader` is the top bar of the AgentInterface thread view on narrow
containers:

- menu button that opens the sidebar drawer (`setIsSidebarOpen(true)`)
- logo + agent name (or `logo` / `agentName` overrides)
- new-chat button (`switchToNewThread`)
- an `actions` slot (the default header passes the internal workspace toggle)

It is always rendered in the thread view DOM; CSS decides whether it is
visible. `mobileHeader.scss` sets `display: none` and only flips to
`display: flex` under `.openui-agent-container--mobile`.

## Breakpoints (the important part)

AgentInterface does **not** use media queries for its chrome. `Container.tsx`
measures its own element width (`useElementSize`, a ResizeObserver) and sets a
layout class:

| Container width | Layout       | Class                              |
| --------------- | ------------ | ---------------------------------- |
| `0` (pre-measure / SSR) | `tray` | –                              |
| `1 – 767px`     | `mobile`     | `.openui-agent-container--mobile`   |
| exactly `768px` | `tray`       | – (1px edge case, no CSS)           |
| `769px+`        | `fullscreen` | –                                  |

Consequences:

- The breakpoint is **container-relative, not viewport-relative**. If the
  AgentInterface sits in a 700px pane on a 1440px screen, it is mobile.
- Everything responsive in the shell keys off
  `.openui-agent-container--mobile &`: the mobile header appears, the sidebar
  becomes an off-canvas drawer (closed by default on mobile), the thread
  header is hidden, and composer/welcome spacing adapts.
- Exactly 768px lands in `tray`, a 1px window with no dedicated CSS. Avoid
  designing around it.
- The `768` value is hardcoded in Container.tsx with a `// TODO: revisit`
  comment. `AGENT_MOBILE_BREAKPOINT` in `index.tsx` mirrors it; update both if
  the package changes.

Other `@media` queries inside AgentInterface are for `prefers-reduced-motion`
(or nested widgets such as the artifact browser at 560px). They are not part
of the shell breakpoint.

## Integration API (`index.tsx`)

```ts
AGENT_MOBILE_BREAKPOINT // 768
layoutForWidth(width)   // mirrors Container: "mobile" | "tray" | "fullscreen"
isMobileLayout(layout)
useAgentLayout()        // LayoutContext inside an <AgentInterface> tree
MobileHeader            // === AgentInterface.MobileHeader (same reference)
createMobileHeader(props) // element factory for the slot
type MobileHeaderProps  // ComponentProps<typeof MobileHeader>
```

`MobileHeaderProps`: `className`, `logo`, `agentName`, `menuButton` (or
`false`), `newChatButton` (or `false`), `actions`, `children`.

Modes:

- **A – omit the slot**: the default header renders (includes the workspace
  toggle in the thread view).
- **B – props**: `<MobileHeader actions={…} />` tweaks the default.
- **C – children**: `<MobileHeader>…</MobileHeader>` replaces the whole bar;
  dev builds warn if override props are also passed.

## How to mount

```tsx
import { MobileHeader, createMobileHeader } from "@/openui/mobile";

<AgentInterface …>
  {/* direct child of AgentInterface, not wrapped */}
  <MobileHeader actions={<MyActionButton />} />
  …
</AgentInterface>
```

Or: `{createMobileHeader({ actions: <MyActionButton /> })}` as a direct child.

Slot matching is by reference: `MobileHeader` here is the exact same function
object as `AgentInterface.MobileHeader`, so it matches. Do not wrap it in
`memo`, an HOC, or another component, and do not mount it outside
`<AgentInterface>`.

No extra CSS import is needed: the app already imports
`@openuidev/react-ui/styles/index.css` (page.tsx line 2), which bundles
`mobileHeader.scss`.

## Notes for this app

- The app currently has no mobile header slot, so the default one is already
  active below 768px. Mounting the slot explicitly is only needed to add app
  actions (e.g. a button that opens the right sidebar / harness panel).
- Passing the slot replaces the default `actions` (workspace toggle). The app
  does not mount `AgentInterface.Workspace`, so nothing is lost today.
- `useAgentLayout()` is available to children of AgentInterface if the app
  wants to conditionally render mobile-only chrome elsewhere.

## Status

- **Status**: DONE
- **Files**: `src/openui/mobile/index.tsx`, `src/openui/mobile/INTEGRATION.md`
- **App must do to mount**: render `<MobileHeader … />` (or
  `createMobileHeader(…)`) as a direct child of `<AgentInterface>` in
  `src/app/page.tsx`; optional, since the default header already works.
- **Summary**:
  1. MobileHeader is the AgentInterface top bar shown only under the mobile layout class.
  2. The breakpoint is container width `< 768px` (exactly 768 is a dead 1px `tray` window), not a media query or viewport size.
  3. The module re-exports the canonical component reference so slot matching keeps working; typed helpers mirror the breakpoint logic.
