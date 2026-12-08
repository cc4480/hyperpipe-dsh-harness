# AgentInterface.Workspace integration (`src/openui/workspace/`)

Package: `@openuidev/react-ui` **0.20.3** (installed in `ui/node_modules`)
Component: `AgentInterface.Workspace`
Source of truth: `openui-standalone/packages/react-ui/src/components/AgentInterface/Workspace.tsx`
Contract docs: same directory's `README.md` ("Artifacts, the Workspace rail & DetailedView")
Self-hosted template: `openui-standalone/templates/openui-self-hosted/`

## Verdict

**APPLICABLE** for this React 19 / Next app. The Workspace is a slot of the
`AgentInterface` shell the app already mounts in `src/app/page.tsx`, and the default
rail is already in the tree (the app does not pass a Workspace child).

## What the component is

`Workspace` is the per-thread artifact rail on the right edge of the
AgentInterface thread view:

- it lists the artifacts **registered by the active thread's tool calls** through
  the configured artifact renderers (`artifactRenderers` on `<AgentInterface>`);
- entries are grouped into one section per `artifactCategories` entry; with no
  categories everything is one "Artifacts" section;
- clicking an item activates that artifact version's **DetailedView** in the
  resizable side panel; the rail auto-closes while a DetailedView is open;
- it renders **nothing** while the registry is empty (drop-in users without
  artifact renderers never see it);
- visibility is controlled by the header's workspace toggle
  (`AgentInterfaceStore.isWorkspaceOpen`, default `false`), which itself only
  appears when artifacts exist;
- it is rendered only in the thread view (not on Route pages or the artifact
  browser). On the mobile layout it becomes an off-canvas drawer with an overlay.

Props (the whole public surface):

```ts
interface WorkspaceProps {
  className?: string;
  /** Mode C - replaces the entire rail (you own the chrome and visibility). */
  children?: ReactNode;
}
```

## Modes

| Mode | Usage | Behavior |
| --- | --- | --- |
| **A** | omit the slot (`<AgentInterface>` without a Workspace child) | default rail, header-toggle driven |
| **C** | `<AgentInterface.Workspace>{children}</AgentInterface.Workspace>` | children replace the rail; always mounted; consumer owns chrome/visibility |

There is no Mode B: the component only accepts `className` and `children`.

## Self-hosted template usage

`templates/openui-self-hosted/src/app/page.tsx` mounts the shell with slots:

```tsx
<AgentInterface llm={llm} componentLibrary={library} logoUrl={OPENUI_LOGO} theme={{ mode }} starters={STARTERS}>
  <AgentInterface.SidebarHeader agentName={<OpenUIWordmark mode={mode} />} />
  <AgentInterface.SidebarFooter>
    <AgentInterface.ThemeModeToggle mode={mode} onModeChange={setPreference} />
  </AgentInterface.SidebarFooter>
  <AgentInterface.ThreadHeader />
  <AgentInterface.Welcome ... />
</AgentInterface>
```

It never passes a Workspace child, so the template runs **Mode A**: the default
rail is mounted by the shell and stays invisible until some artifact renderer
registers an entry. The template also configures no artifact renderers and no
durable storage, so in practice it never shows. The template README confirms the
chat surface remains `AgentInterface` from `@openuidev/react-ui`.

This app (`src/app/page.tsx`) follows the same pattern: slots for
`SidebarHeader`, `SidebarFooter`, `ThreadHeader`, `Welcome`, plus a custom
`RightSidebar` in the `rest` children - and no Workspace slot. The app does have
artifact storage (`appStorage` -> `/api/artifacts`), but the Workspace rail reads
the **thread registry**, not storage, so it stays hidden until artifact
renderers are added.

## Integration API (`index.tsx`)

Slot:

```ts
Workspace                     // === AgentInterface.Workspace (same reference)
type WorkspaceProps           // upstream props
type WorkspaceComponent       // typeof Workspace
createWorkspace(props?)       // element factory: Mode A () or Mode C ({ children })
DEFAULT_WORKSPACE_TITLE       // "Thread workspace"
```

Labels:

```ts
type WorkspaceLabelOverrides  // { toggle?, all?, artifacts?, apps? }
workspaceLabels(overrides?)   // -> AgentInterfaceLabels with only workspace strings
withWorkspaceLabels(labels, overrides?) // merge into existing labels
```

Categories / data:

```ts
workspaceCategory(name, types, icon?)  // -> ArtifactCategory
type WorkspaceSection                 // { name: string | null; entries: ArtifactEntry[] }
latestWorkspaceEntries(registry)      // latest version per artifact id
groupWorkspaceEntries(registry, categories?) // pure grouping, mirrors the built-in rail
useWorkspaceSections()                // hook version (inside ChatProvider)
prettifyArtifactType(type)
formatArtifactUpdatedAt(updatedAt)
ArtifactGlyph                         // dependency-free fallback icon
```

Mode C rail:

```ts
type WorkspaceRailProps
WorkspaceRail                         // ready-made custom rail
```

`WorkspaceRail` reuses the package's `openui-agent-workspace-sidebar*` CSS classes,
groups entries exactly like the default rail, opens each entry's DetailedView on
click (or calls `onSelect`), and accepts `title`, `empty`, `sectionLabels`,
`fallbackSectionLabel`, `renderIcon`, `hideWhenDetailedViewActive` (default
`true`) and `hideOnMobile` (default `true` - on mobile the rail would otherwise be
a non-dismissible drawer, since Mode C has no header toggle).

## How to mount

Mode A needs no code change - the default rail is already rendered by
`<AgentInterface>`. To make it useful, pass renderers (and optionally
categories) in `src/app/page.tsx`:

```tsx
import { defineArtifactRenderer } from "@openuidev/react-ui";

const dashboardRenderer = defineArtifactRenderer({
  type: "th_dashboard",
  toolName: "dashboard:create",
  parser: ({ response }) => { /* -> { props, meta: { id, version, heading } } */ },
  preview: (props, controls) => <DashboardPreview {...props} onOpen={controls.open} />,
  actual: (props) => <Dashboard {...props} />,
});

<AgentInterface
  ...
  artifactRenderers={[dashboardRenderer]}
  artifactCategories={[{ name: "Apps", filter: { type: ["th_dashboard"] } }]}
  labels={workspaceLabels({ toggle: "Thread workspace" })}
/>
```

Custom rail (Mode C) - must be a direct child of `<AgentInterface>`:

```tsx
import { WorkspaceRail } from "@/openui/workspace";

<AgentInterface ...>
  ...
  <AgentInterface.Workspace>
    <WorkspaceRail title="Artifacts" />
  </AgentInterface.Workspace>
</AgentInterface>
```

Or via the factory: `{createWorkspace({ children: <WorkspaceRail /> })}`.

No CSS import is needed: `src/app/page.tsx` already imports
`@openuidev/react-ui/styles/index.css`, which bundles `workspaceSidebar.scss`.

## Gotchas

- **Slot identity**: slots are matched by reference. `Workspace` here is the exact
  same function object as `AgentInterface.Workspace`; never wrap it in
  `memo`/an HOC and never mount it outside `<AgentInterface>`. Only one Workspace
  slot is honored (dev warning on duplicates).
- **Mode C is always mounted**: the header workspace toggle only drives the
  built-in rail. A custom rail must own its visibility (the module's
  `WorkspaceRail` only keeps the detailed-view and mobile guards).
- **Entries come from renderers, not storage**: `storage.artifact` powers the
  global artifact browser; the rail lists what the thread's tool calls
  registered. No renderers -> empty rail -> nothing rendered.
- **`artifactAutoOpen` defaults to `true`**: a newly registered artifact opens
  its DetailedView, which closes the rail until the panel is dismissed.
- **Categories should be disjoint**: like the upstream rail, an entry matching
  two categories is listed in both sections.
- **Mobile is container-relative**: the shell switches to its mobile layout
  below 768px of its own width (not viewport). Mode A's drawer has an overlay;
  Mode C does not.
- **`tabs` labels are legacy**: the current rail has no tabs, so `tabs.*`
  overrides only affect builds of react-ui that still render them.

## Verification

`npx tsc --noEmit` in `/home/celos/super-anything/ui` - exit 0, no errors.

---

**Status:** DONE

**Files:**
- `src/openui/workspace/index.tsx` (new)
- `src/openui/workspace/INTEGRATION.md` (this file)

**What the app needs to do to mount it:** nothing for the default rail (it is
already rendered by `<AgentInterface>`); pass `artifactRenderers` (and optional
`artifactCategories`, `labels`) to `<AgentInterface>` in `src/app/page.tsx` so
entries register. For the custom rail, add
`<AgentInterface.Workspace><WorkspaceRail /></AgentInterface.Workspace>` as a
direct child of `<AgentInterface>`.

**Summary:**
1. Workspace is AgentInterface's per-thread artifact rail: empty until artifact renderers register entries, grouped by `artifactCategories`, opening DetailedView on click, toggle-driven in Mode A.
2. The module re-exports the canonical slot reference plus typed label/category/grouping helpers and a ready-made Mode C `WorkspaceRail` that reuses the package's native CSS and guards mobile/detailed-view cases.
3. No installs or app-file edits were needed; `npx tsc --noEmit` passes.
