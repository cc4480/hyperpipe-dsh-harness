# @openuidev/dashboard-library integration

- Slot: `src/openui/dashboard/`
- Package: `@openuidev/dashboard-library` v1.1.1 (source: `/home/celos/openui-standalone/packages/libraries/dashboard`)
- Target app: `/home/celos/super-anything/ui` (Next.js 16 + React 19.3, `@openuidev/react-lang` 1.3.0 and `@openuidev/react-components` 0.0.6 already installed)
- Verdict: **BLOCKED: dependency not installed** (no installs allowed in this wave)

## What the package is

An OpenUI component library for dashboards. It exports:

| Export | Kind | Purpose |
| --- | --- | --- |
| `library` | `Required<Library>` | `createLibrary({ root: "Dashboard", components: dashboardComponents, componentGroups })` |
| `dashboardComponents` | `DefinedComponent[]` | All 45 dashboard components in prompt order, "for use in another library" |
| `componentGroups` | `ComponentGroup[]` | Prompt groups + notes (`Dashboard` is the root; `Section`, `Row`, `Card`, filters, KPIs, tables, trends, comparison, composition, flow, relationships, maps) |
| `promptOptions`, `examples`, `additionalRules` | prompt helpers | Generation rules/examples for the openui-lang prompt |
| `ThemeProvider`, `ThemeProviderProps` | React component | Dashboard theme (light/dark + token overrides via `--openui-dashboard-*` CSS variables) |

Package is ESM+CJS with type declarations (`dist/index.mjs`, `dist/index.cjs`, `dist/index.d.mts`, `dist/index.d.cts`), `sideEffects: false`, no CSS files (styling is inline / CSS variables).

## Why this is BLOCKED

`@openuidev/dashboard-library` is **not** in `/home/celos/super-anything/ui/node_modules` (`ls ui/node_modules/@openuidev` shows only: cli, devtools, intelligent-ui-library, lang-core, observability, react-components, react-headless, react-lang, react-ui).

Its runtime dependencies are also missing from the app:

| Dependency | Required | In `ui/node_modules` |
| --- | --- | --- |
| `@openuidev/react-lang` | `>=1.2.0` (peer-ish) | 1.3.0 - OK |
| `@openuidev/react-components` | `>=0.0.5` | 0.0.6 - OK |
| `react` / `react-dom` / `zod` | peers | 19.3.1 / 19.3.1 / 4.6.7 - OK |
| `recharts` | `^3.8.0` | **missing** (imported by 10 dist modules) |
| `d3-geo` | `^3.1.2` | **missing** (maps) |
| `topojson-client` | `^3.1.0` | **missing** (maps) |
| `us-atlas` / `world-atlas` | `^3.0.1` / `^2.0.2` | **missing** (map geometry) |

Node is v22.23.5, which satisfies the package's `engines` (`^20.19.0 || >=22.12.0`), so the only blocker is installation.

## Exact wiring plan (to execute once installs are allowed)

### 1. Install

From `/home/celos/super-anything/ui`:

```sh
npm install @openuidev/dashboard-library@1.1.1
```

This pulls `recharts`, `d3-geo`, `topojson-client`, `us-atlas` and `world-atlas` transitively. Do **not** run this in the current wave.

### 2. Merge the dashboard grammar into the app library

`src/lib/library.ts` already composes `@openuidev/intelligent-ui-library` with the app's own components:

```ts
import {
  componentGroups as baseGroups,
  intelligentComponents,
  promptOptions as basePromptOptions,
} from "@openuidev/intelligent-ui-library";
import {
  componentGroups as dashboardGroups,
  dashboardComponents,
  promptOptions as dashboardPromptOptions,
} from "@openuidev/dashboard-library";
import { createLibrary, type Library } from "@openuidev/react-lang";

export const library: Required<Library> = createLibrary({
  root: "Col", // keep the app's root; the dashboard library's own root is "Dashboard"
  components: [
    ...intelligentComponents,
    ...dashboardComponents,
    CapabilityCard,
    ToolExecutionCard,
    AutonomyStatusPanel,
    SuperagentTicketCard,
  ],
  componentGroups: [...baseGroups, ...dashboardGroups, /* SuperAnything group */],
});

export const promptOptions = {
  ...basePromptOptions,
  additionalRules: [
    ...(basePromptOptions.additionalRules ?? []),
    ...(dashboardPromptOptions.additionalRules ?? []),
    // app-specific rules...
  ],
};
```

### 3. Resolve component-name collisions first (important)

`intelligent-ui-library` and `dashboard-library` both define **`Card`**, **`Row`** and **`Table`**, with different schemas:

- dashboard `Card`: `{ title, content[], width?, subtitle?, controls? }`; intelligent `Card`: `{ children, variant?, gap?, padding? }`
- dashboard `Row`: Cards on a 12-column grid with fixed heights; intelligent `Row`: generic flex layout
- both `Table`/`Column` grammars also differ

`createLibrary` in `@openuidev/lang-core` does not reject duplicates: `componentsRecord[comp.name] = comp` is last-wins, so spreading `dashboardComponents` after `intelligentComponents` **silently replaces** the app's primitives (and vice versa breaks the dashboard grammar). Choose one:

- **Recommended:** mount the dashboard as its own surface - a second `Renderer` with `library` imported from `@openuidev/dashboard-library` (inside its `ThemeProvider`) for dashboard-mode responses, leaving `AgentInterface`'s merged library untouched; or
- rename one side with a wrapper `defineComponent({ name: "DashboardCard", ... })`; or
- filter the colliding dashboard components out of the merge and accept that dashboard prompt examples referencing `Card`/`Row`/`Table` would emit the intelligent-ui schemas.

### 4. Theme provider name clash

`src/app/page.tsx` already imports `ThemeProvider` from `@openuidev/intelligent-ui-library`. The dashboard's `ThemeProvider` is a different provider; if both are used in one file, alias one:

```tsx
import { ThemeProvider as DashboardThemeProvider } from "@openuidev/dashboard-library";
```

### 5. Renderer mount

The app renders with `AgentInterface` from `@openuidev/react-ui` (`componentLibrary={library}` in `src/app/page.tsx`). For a dedicated dashboard surface:

```tsx
import { ThemeProvider, library as dashboardLibrary } from "@openuidev/dashboard-library";
import { Renderer } from "@openuidev/react-lang";

export function DashboardMessage({ response }: { response: string }) {
  return (
    <ThemeProvider mode="dark">
      <Renderer response={response} library={dashboardLibrary} />
    </ThemeProvider>
  );
}
```

### 6. Regenerate the prompt spec

```sh
npm run generate   # openui generate src/lib/library.ts --spec --out src/generated/spec.json
```

The system prompt must describe the dashboard grammar, otherwise the model will not emit `Dashboard`/`Section`/`Row`/`Card`.

## Files

- `src/openui/dashboard/INTEGRATION.md` (this file)
- No `index.ts` was written: it would import a package that is not installed and break `npx tsc --noEmit` for the app.

## Status

**BLOCKED** - dependency not installed. `@openuidev/dashboard-library@1.1.1` and its runtime deps (`recharts`, `d3-geo`, `topojson-client`, `us-atlas`, `world-atlas`) are absent from `ui/node_modules`; no installs are allowed in this wave. Compatible pieces already present: `@openuidev/react-lang` 1.3.0, `@openuidev/react-components` 0.0.6, React 19.3.1, zod 4.6.7, Node 22.23.5.

## Summary

- The dashboard library is designed to be merged into a host OpenUI library (or rendered standalone), but it is not installed in this app and neither are its chart/map dependencies.
- Wiring needs `npm install @openuidev/dashboard-library`, a `createLibrary` merge or a dedicated `Renderer`, prompt-option merging, and a regenerate of `src/generated/spec.json`.
- Before merging, resolve the `Card`/`Row`/`Table` name collisions with `intelligent-ui-library` - `createLibrary` is last-wins, not an error.
