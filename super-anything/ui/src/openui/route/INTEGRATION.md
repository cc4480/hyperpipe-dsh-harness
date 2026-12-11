# AgentInterface route navigation integration

Package: `@openuidev/react-ui` 0.20.3 (`AgentInterface.Route`, `useNav`, `artifactListPath`,
`artifactViewPath`) — already installed in `ui/node_modules`.

Source studied: `/home/celos/openui-standalone/packages/react-ui/src/components/AgentInterface/`
(`Route.tsx`, `AgentInterface.tsx`, `_shared/navContext.tsx`, `_shared/artifactPaths.ts`, README).

## What was built

`index.tsx` is a typed, self-contained route layer for `AgentInterface`:

- `RoutePath`, `RouteMode`, `ArtifactRoute`, `ArtifactRouteTarget`, `ResolvedRoute`,
  `ArtifactRouteSnapshot`, `RouteNavigation`, `RouteSpec` types.
- `parseArtifactPath` / `isArtifactPath` / `artifactPath` / `resolveRoute` (reserved
  `artifacts/...` paths first, then exact user routes, mirroring AgentInterface's view switch;
  malformed URI escapes survive instead of throwing).
- `useRouteNavigation({ path?, defaultPath?, onNavigate? })` — the same controlled/uncontrolled
  split as AgentInterface's internal `NavProvider` (`onNavigate` presence selects controlled),
  plus `openArtifact(target)` / `close()` and `agentInterfaceProps` to spread on the root.
- `useArtifactRoute(routePaths?)` — reads the live `NavContext` from inside the tree (works in
  both AgentInterface modes) and returns the parsed artifact route, resolved view, and typed
  navigation helpers.
- `defineRoute` / `routeElements` for typed `<AgentInterface.Route>` declarations, and a `Route`
  re-export that keeps the exact package reference (slot matching is by identity).

Verified: `npx tsc --noEmit` passes; pure path helpers were smoke-tested in node (round-trips,
invalid paths, malformed escapes, route precedence).

## How the app mounts it

Nothing existing was edited. In `src/app/page.tsx` (or a future wrapper):

```tsx
import { defineRoute, routeElements, useRouteNavigation } from "@/openui/route";

const routes = [defineRoute("/settings", <SettingsPage />)];

function Home() {
  // Uncontrolled. For Next.js sync pass:
  // { path: pathname || undefined, onNavigate: (next) => router.push(next ?? "/") }
  const route = useRouteNavigation();

  return (
    <AgentInterface {...route.agentInterfaceProps}>
      {/* <AgentInterface.SidebarItem path="/settings">Settings</AgentInterface.SidebarItem> */}
      {routeElements(routes)}
    </AgentInterface>
  );
}
```

Inside a route page use `useArtifactRoute(routes.map((r) => r.path))` for typed
`path` / `artifact` / `resolved` plus `navigate` / `openArtifact` / `close`.

## Status

- **Status:** DONE
- **Files:** `src/openui/route/index.tsx`, `src/openui/route/INTEGRATION.md`
- **Mount step:** spread `useRouteNavigation().agentInterfaceProps` on `<AgentInterface>` and render
  `routeElements(routes)` as direct children (do not wrap them in another component).
- **Summary:**
  Typed controlled/uncontrolled route state for AgentInterface, including the reserved artifact paths.
  Works as root state (`useRouteNavigation`) or inside the tree (`useArtifactRoute`).
  `tsc --noEmit` clean; no existing app files touched.
