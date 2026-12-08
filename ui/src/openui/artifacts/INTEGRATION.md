# @openuidev/react-ui - AgentInterface artifact browser slots

Package: `@openuidev/react-ui` v0.20.3 (installed in this app).
Components: `ArtifactNav` (public), `ArtifactBrowserPage` (internal), `ArtifactViewPage` (internal).
Slot: `src/openui/artifacts/`.

## What the package exposes

| Piece | Export | Where it renders |
| --- | --- | --- |
| `ArtifactNav` | public (`ArtifactNav` / `AgentInterface.ArtifactNav`) | Sidebar nav into the artifact browser |
| `ArtifactBrowserPage` | **internal**, not exported | Reserved path `artifacts/{category}` |
| `ArtifactViewPage` | **internal**, not exported | Reserved path `artifacts/{category}/{id}` |

The package's export map only exposes component barrels (`@openuidev/react-ui/*` →
`dist/components/*/index.js`), and the `AgentInterface` barrel deliberately does not
re-export the two pages. They cannot be imported or mounted by the app, and that is
by design: `<AgentInterface>` matches the reserved `artifacts/` prefix before any
user `<Route>` and renders them itself.

## How the real OpenUI self-hosted template composes them

`templates/openui-self-hosted/src/app/page.tsx` in the source repo mounts
`<AgentInterface llm componentLibrary logoUrl theme starters>` with the **default
sidebar** and no artifact props at all. In that arrangement:

- `ArtifactNav` is rendered automatically by the default sidebar as soon as
  `storage.artifact` is configured (the app's `appStorage` already provides an
  `ArtifactStorage`, so this app's nav is already live);
- the browser and view pages are reached only by navigating to the reserved paths;
- `artifactCategories` (optional) turns the single nav item into one item per
  category and pre-filters the browser;
- `artifactRenderers` (optional) lets the view page draw stored artifacts.

This app matches that template already: `src/app/page.tsx` uses the default sidebar
and passes `storage={appStorage}`, so the artifact nav, browser and view pages are
mounted by the library. What is missing is artifact content (the chat route never
writes artifacts yet) and any renderers/categories.

## What was built

`src/openui/artifacts/index.tsx` - a typed, self-contained module:

- **Path helpers** - re-exports `artifactListPath` / `artifactViewPath`; exports
  `ARTIFACTS_PATH_PREFIX`, `UNCATEGORIZED_SEGMENT`, and a public mirror of the
  internal parser, `parseArtifactPath(path)` → `{ kind: "list" | "view", categoryName?, artifactId? }`.
- **`useArtifactBrowser()`** - inside `<AgentInterface>`: `{ path, current, isArtifactRoute,
  openList(category?), openArtifact(category, id), close() }`, built on `useNav`.
- **`defineArtifactGroups(groups)`** - declare `{ name, renderers, icon? }` once and get
  `{ artifactRenderers, artifactCategories }` back (renderers de-duplicated by identity,
  filter types collected per category). Equivalent to the headless
  `defineArtifactCategories`, which v0.20.3 does not re-export from `react-ui`.
- **`ArtifactNav`** - same component reference as `AgentInterface.ArtifactNav`;
  **`ArtifactsNavSlot`** - the same nav with the default-sidebar class
  (`openui-agent-sidebar-artifact-nav`) for custom sidebars.
- **`artifactLabels`**, **`artifactIntegration`** (empty, stable identity) and
  **`artifactInterfaceProps`** - a ready-to-spread `{ artifactRenderers,
  artifactCategories, labels }` bundle.

## How to mount it in the app

The pages need no mounting - they already render. To keep the current behavior, do
nothing. To wire categories/renderers/labels, spread the bundle on the existing
`<AgentInterface>` in `src/app/page.tsx`:

```tsx
import { artifactInterfaceProps } from "@/openui/artifacts";

<AgentInterface llm={llm} componentLibrary={library} storage={appStorage} {...artifactInterfaceProps}>
```

To add a category once renderers exist:

```tsx
import { defineArtifactGroups } from "@/openui/artifacts";
import { defineArtifactRenderer } from "@openuidev/react-ui";

const reportRenderer = defineArtifactRenderer<{ title: string }>({
  type: "report",
  toolName: "create_report",
  parser: ({ response }, { isStreaming }) => {
    const data = response as { title: string } | null;
    return data ? { props: data, meta: isStreaming ? null : { id: "report:1", version: 1, heading: data.title } } : null;
  },
  preview: (props, controls) => <button onClick={controls.open}>{props.title}</button>,
  actual: (props) => <article>{props.title}</article>,
  icon: <FileText size="1em" />,
  label: "Report",
});

const artifacts = defineArtifactGroups([{ name: "Reports", renderers: [reportRenderer] }]);
```

To deep-link from elsewhere inside the shell (e.g. a harness panel), use the hook:

```tsx
const { openList, openArtifact, close } = useArtifactBrowser();
openList("Reports");          // -> artifacts/Reports
openArtifact("Reports", id);   // -> artifacts/Reports/{id}
close();                      // -> back to the thread view
```

Notes:

- Do **not** add `<ArtifactsNavSlot />` to the app as-is: the default sidebar already
  renders the nav. Use it only if the app switches to a custom
  `<AgentInterface.Sidebar>`.
- In controlled nav mode (`path` + `onNavigate`), `onNavigate` must round-trip the
  reserved `artifacts/...` strings unchanged.
- `ArtifactBrowserPage` searches/filters server-side through `storage.artifact.list`;
  the app's `/api/artifacts` route supports `name`, `type` and `order` but not
  `cursor`/`limit`, so no "Load more" button appears (the API returns no `nextCursor`).
- `ArtifactViewPage` shows "No renderer registered" until a renderer for the stored
  artifact's `type` is passed via `artifactRenderers`.

## Verification

`npx tsc --noEmit` in `/home/celos/super-anything/ui` reports no errors for
`src/openui/artifacts/index.tsx` (the only remaining errors are in
`src/openui/messages/index.tsx`, another concurrently edited slot).

---

**Status:** DONE

**Files:**
- `src/openui/artifacts/index.tsx` (new)
- `src/openui/artifacts/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** nothing for the browser/view pages - the
existing default-sidebar `<AgentInterface storage={appStorage}>` already mounts
`ArtifactNav` and the reserved `artifacts/` pages. Optionally spread
`artifactInterfaceProps` (or a `defineArtifactGroups(...)` result) onto
`<AgentInterface>` to add categories, renderers and labels; use
`useArtifactBrowser()` to navigate from app code.

**Summary:**
1. `ArtifactNav` is public, but `ArtifactBrowserPage`/`ArtifactViewPage` are internal and auto-mounted by `AgentInterface` on the reserved `artifacts/` paths - exactly how the self-hosted template composes them (it adds no artifact props at all).
2. The new module provides typed path parsing/helpers, a `useArtifactBrowser()` navigation hook, `defineArtifactGroups()`, a nav slot for custom sidebars, and a ready-to-spread `artifactInterfaceProps` bundle.
3. `npx tsc --noEmit` is clean for the module; no app file was modified.
