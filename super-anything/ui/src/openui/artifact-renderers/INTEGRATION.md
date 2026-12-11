# Artifact renderers — integration

Packages (all already installed, none added):

- `@openuidev/react-headless` **0.20.3** — `defineArtifactRenderer`, `defineArtifactCategories`,
  `lookupArtifactRenderer`, `artifactViewId`, `parseArtifactViewId`,
  `useArtifactRendererRegistry` (+ types `ArtifactRendererConfig`, `ArtifactRendererControls`).
- `@openuidev/react-lang` **1.3.0** — `Renderer` for the saved-program artifact.
- `@openuidev/react-ui` **0.20.3** re-exports `defineArtifactRenderer` from headless; this module
  imports everything from `react-headless` so there is one source of truth.

Source of truth: `openui-standalone/packages/react-headless/src/store/`
(`artifactRendererTypes.ts`, `artifactCategories.ts`, `ArtifactRenderersContext.ts`,
`artifactViewId.ts`) and `docs/content/docs/agent/{core-concepts/artifacts,guides/custom-artifacts,reference/define-artifact-renderer}.mdx`.

## Verdict

**APPLICABLE** for this React 19 / Next app. The app already mounts `AgentInterface` with
`storage={appStorage}` whose `artifact` half talks to `/api/artifacts`; what was missing is the
renderer registry that tells OpenUI what a stored artifact contains and how to draw it.

## What the APIs are

An artifact is a first-class output of a conversation (a report, a dashboard, a small app), not a
chat message. A renderer describes one artifact *type*:

- `defineArtifactRenderer(config)` is an identity helper that preserves `Props` inference:
  `type` (storage key + category filter), `toolName` (tool-call matching), `parser`
  (`{ args, response, id? }, { isStreaming } → { props, meta } | null`), `preview` (inline chat
  card), `actual` (side panel / full artifact page), plus optional `panelHeader`, `icon`, `label`.
- `defineArtifactCategories(groups)` flattens `{ name, renderers, icon }` groups into
  `{ artifactRenderers, artifactCategories }` ready to spread onto `<AgentInterface>`.
- `lookupArtifactRenderer(registry, toolName)` resolves a renderer from the raw registry.
- `useArtifactRendererRegistry()` returns `{ byToolName, byType } | null` inside the provider.
- `artifactViewId(id, version)` / `parseArtifactViewId(viewId)` are the detailed-view id contract
  (`"<id>:<version>"`).

## The Studio's artifact types

Each type is grounded in an existing component/schema in `src/components/super-anything/`:

| `type`                  | content (validated with)              | tool names registered                          | category     |
| ----------------------- | ------------------------------------ | ---------------------------------------------- | ------------ |
| `capability_directory`  | `CapabilityCardSchema` per app       | `load_capability_skill`                        | Capabilities |
| `tool_execution_card`   | `ToolExecutionCardSchema`            | `codemode_execute`, `mcp__codemode__execute`   | Executions   |
| `autonomy_status_panel` | `AutonomyStatusPanelSchema`          | `autonomy-anything.autonomy_status`            | Autonomy     |
| `superagent_ticket_card`| `SuperagentTicketCardSchema`         | `orchestrator_read`                            | Tickets      |
| `openui_program`        | `{ title?, code, initialState? }`     | `openui_render` (reserved)                      | Apps         |

Parsers are defensive by contract: they JSON-decode string envelopes, normalize nested
`AutonomySnapshot` / capability-map / ticket shapes, tolerate partial args while streaming, and
never throw. While `isStreaming` is true they return `meta: null`, so an entry only lands in the
per-thread registry once the result exists. `meta.version` is a content hash, so an edit
re-registers the entry under the same id.

## What was built

`src/openui/artifact-renderers/index.tsx` (client module):

- Catalog: `ARTIFACT_TYPES`, `AppArtifactType`, `AppArtifactContentMap`,
  `AppArtifactContent<T>`, `APP_ARTIFACT_TYPES`, `isAppArtifactType`, `ARTIFACT_TOOL_NAMES`.
- Typed content aliases derived from the app's zod schemas
  (`CapabilityCardContent`, `ToolExecutionContent`, `AutonomyStatusContent`,
  `SuperagentTicketContent`) plus `CapabilityDirectoryContent` and `OpenUIProgramContent`.
- Five renderers: `capabilityDirectoryRenderer`, `toolExecutionRenderer`,
  `autonomyStatusRenderer`, `superagentTicketRenderer`, `openuiProgramRenderer`.
- `appArtifactRegistry = defineArtifactCategories([...])` and the stable destructured
  `artifactRenderers` / `artifactCategories`.
- Registry/view helpers: `useAppArtifactRegistry()` (wraps `useArtifactRendererRegistry` +
  `lookupArtifactRenderer` + type lookup), `artifactViewIdFor`, `artifactViewTarget`,
  `isArtifactViewOf`, and re-exports of `artifactViewId` / `parseArtifactViewId`.
- Program actions: the saved-program artifact renders through the Studio's own `library` with
  `<Renderer>`; any component action is re-dispatched as a `sa:openui-artifact-action` window
  event (`OPENUI_ARTIFACT_ACTION_EVENT`), and `onOpenUIArtifactAction(handler)` subscribes to it.

## Mounting in the app (later)

Spread the registry once onto `AgentInterface` in `src/app/page.tsx` (do not rebuild the object per
render — the SDK captures it at provider mount):

```tsx
import { artifactRenderers, artifactCategories } from "@/openui/artifact-renderers";

<AgentInterface
  llm={llm}
  componentLibrary={library}
  storage={appStorage}
  artifactRenderers={artifactRenderers}
  artifactCategories={artifactCategories}
  /* … */
>
```

Or spread the whole registry: `const appArtifactRegistry = defineArtifactCategories([...])` is
exported, and `{...appArtifactRegistry}` works too.

Routing program actions back into the chat (optional):

```tsx
import { onOpenUIArtifactAction } from "@/openui/artifact-renderers";

useEffect(
  () =>
    onOpenUIArtifactAction((event) => {
      // event carries the component, action and payload
    }),
  [],
);
```

Notes:

- The storage path already works: once an artifact row exists in `ui/.data/store.json` with one of
  these `type`s (the `/api/artifacts` routes currently expose list/get/update/delete but no create),
  the artifact browser renders it with its renderer.
- The tool-call path fires for the tool names in `ARTIFACT_TOOL_NAMES`. The two code-mode names
  and `load_capability_skill` are live; the domain names match only if a stream adapter surfaces
  those Super-Anything tools as standalone calls. `openui_render` is reserved for a future
  "save generated UI as an artifact" tool.
- `artifactRenderers` order is priority: first registration wins on duplicate `toolName`/`type`.
  The catalog has no duplicates.
- No CSS import is needed: the views use the existing `sa-*` classes from `src/app/globals.css`.

## Verification

`cd /home/celos/super-anything/ui && npx tsc --noEmit` → no errors in this module (a full run at
completion time was clean; other concurrent slots may temporarily report errors in the files they
are editing, which this module does not touch).

The six registry APIs were also smoke-checked against the installed build
(`node -e` requiring `@openuidev/react-headless/dist/index.cjs`): all are functions,
`defineArtifactCategories` produces `[{ name, filter: { type } }]`, and
`parseArtifactViewId(artifactViewId("art-1", 3))` round-trips to `{ id: "art-1", version: 3 }`.

---

**Status:** DONE

**Files:**
- `src/openui/artifact-renderers/index.tsx` (new)
- `src/openui/artifact-renderers/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** pass `artifactRenderers` and `artifactCategories`
(or spread `appArtifactRegistry`) to `<AgentInterface>` in `src/app/page.tsx`; optionally subscribe
to `onOpenUIArtifactAction` to route program actions into the chat. No package installation needed.

**Summary:**
1. Declares the Studio's artifact catalog (capability directory, tool execution, autonomy gate, superagent ticket, saved OpenUI program) with typed, defensive parsers and preview/actual views.
2. Uses `defineArtifactCategories` to export stable `artifactRenderers` / `artifactCategories` props, plus registry and view-id helpers (`useArtifactRendererRegistry`, `lookupArtifactRenderer`, `artifactViewId`, `parseArtifactViewId`).
3. Saved OpenUI programs re-render with the app's own component library and re-dispatch component actions as window events; `npx tsc --noEmit` reports no errors in this module.
