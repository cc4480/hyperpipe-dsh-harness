"use client";

/**
 * Artifact browser integration for the OpenUI AgentInterface shell.
 *
 * Package: @openuidev/react-ui 0.20.3 (installed)
 * Slot:    src/openui/artifacts/
 *          - `ArtifactNav` (public, also `AgentInterface.ArtifactNav`)
 *          - `ArtifactBrowserPage` (internal page, reserved path `artifacts/{category}`)
 *          - `ArtifactViewPage` (internal page, reserved path `artifacts/{category}/{id}`)
 *
 * How the real OpenUI self-hosted template composes these: it does not mount
 * the pages at all. `<AgentInterface>` owns them:
 *
 * - the default sidebar renders `ArtifactNav` automatically whenever
 *   `storage.artifact` is configured (the app's `appStorage` already provides
 *   an `ArtifactStorage`, so the nav is already live);
 * - the reserved `artifacts/` path prefix is matched BEFORE user-defined
 *   `<Route>`s, and `AgentInterface` renders `ArtifactBrowserPage` for
 *   `artifacts/{category}` and `ArtifactViewPage` for `artifacts/{category}/{id}`;
 * - `artifactCategories` groups the nav and pre-filters the browser;
 * - `artifactRenderers` teach the browser/view pages how to draw each type.
 *
 * `ArtifactBrowserPage` and `ArtifactViewPage` are `@internal` and are NOT
 * exported by the package, so the app can never mount them directly, and it
 * should not: navigating the reserved paths is the supported composition. This
 * module therefore exposes the typed pieces the app *can* mount and use:
 * path helpers, a nav slot, a navigation hook, and a category/renderer builder.
 */

import {
  AgentInterface,
  artifactListPath,
  artifactViewPath,
  useNav,
  type AgentInterfaceLabels,
  type AgentInterfaceProps,
  type ArtifactCategory,
  type ArtifactNavProps,
  type ArtifactRendererConfig,
} from "@openuidev/react-ui";
import { useMemo, type ComponentProps, type ReactElement, type ReactNode } from "react";

// ── Reserved paths ───────────────────────────────────────────────────────────

/** Prefix reserved by AgentInterface for the artifact browser. */
export const ARTIFACTS_PATH_PREFIX = "artifacts/";

/** Category segment used when no `artifactCategories` are configured. */
export const UNCATEGORIZED_SEGMENT = "all";

export { artifactListPath, artifactViewPath };

/** Parsed form of a reserved artifact path. */
export type ParsedArtifactPath =
  | { kind: "list"; categoryName?: string }
  | { kind: "view"; categoryName?: string; artifactId: string };

/**
 * Parse a reserved artifact path, mirroring AgentInterface's internal
 * `parseArtifactPath`: `artifacts/{category}` is a list page and
 * `artifacts/{category}/{id}` a view page. `{category}` is URI-encoded, or the
 * literal `all` for the uncategorized list. Returns `null` for any other path.
 */
export function parseArtifactPath(path: string): ParsedArtifactPath | null {
  if (!path.startsWith(ARTIFACTS_PATH_PREFIX)) return null;
  const rest = path.slice(ARTIFACTS_PATH_PREFIX.length);
  if (!rest) return null;

  const [categorySegment, idSegment, ...extra] = rest.split("/");
  if (!categorySegment || extra.length > 0) return null;

  const categoryName =
    categorySegment === UNCATEGORIZED_SEGMENT ? undefined : decodeURIComponent(categorySegment);

  if (idSegment === undefined) return { kind: "list", categoryName };
  if (!idSegment) return null;
  return { kind: "view", categoryName, artifactId: decodeURIComponent(idSegment) };
}

// ── Navigation ──────────────────────────────────────────────────────────────

/** Typed handle over the reserved artifact paths, from inside `<AgentInterface>`. */
export interface ArtifactBrowser {
  /** Current path (`undefined` = thread view), straight from `useNav`. */
  path: string | undefined;
  /** Parsed artifact route, or `null` when the current path is not reserved. */
  current: ParsedArtifactPath | null;
  /** True while the browser or the artifact view page is showing. */
  isArtifactRoute: boolean;
  /** Open the searchable list for a category (`undefined` = all artifacts). */
  openList: (categoryName?: string) => void;
  /** Open one stored artifact in the full-page view. */
  openArtifact: (categoryName: string | undefined, artifactId: string) => void;
  /** Leave the artifact pages and return to the thread view. */
  close: () => void;
}

/**
 * Navigate the reserved artifact paths. Must be called inside
 * `<AgentInterface>` (it reads the nav context).
 *
 * Works in both nav modes: uncontrolled (AgentInterface owns the path) and
 * controlled (`path` + `onNavigate` - then these calls surface through
 * `onNavigate`, which must round-trip the reserved paths).
 */
export function useArtifactBrowser(): ArtifactBrowser {
  const { path, navigate } = useNav();
  const current = useMemo(() => (path === undefined ? null : parseArtifactPath(path)), [path]);

  return useMemo<ArtifactBrowser>(
    () => ({
      path,
      current,
      isArtifactRoute: current !== null,
      openList: (categoryName) => navigate(artifactListPath(categoryName)),
      openArtifact: (categoryName, artifactId) =>
        navigate(artifactViewPath(categoryName, artifactId)),
      close: () => navigate(undefined),
    }),
    [path, current, navigate],
  );
}

// ── Categories + renderers ──────────────────────────────────────────────────

/**
 * One artifact category and its renderers. Mirrors the upstream
 * `ArtifactCategoryGroup`, typed against `@openuidev/react-ui`.
 */
export interface ArtifactGroup {
  /** Display label and key, e.g. `"Reports"`. */
  name: string;
  /** Renderers belonging to this category (their `type`s become the filter). */
  renderers: ArtifactRendererConfig<any>[];
  /** Nav icon for the category. Defaults to the first renderer's icon. */
  icon?: ReactNode;
}

export interface ArtifactGroups {
  artifactRenderers: ArtifactRendererConfig<any>[];
  artifactCategories: ArtifactCategory[];
}

/**
 * Declare categories once and get both `<AgentInterface>` props back:
 * `artifactRenderers` (every group's renderers, de-duplicated by identity) and
 * `artifactCategories` (one per group, `filter.type` collected from its
 * renderers). This is the same contract as the headless
 * `defineArtifactCategories`, which 0.20.3 does not re-export from
 * `@openuidev/react-ui`.
 */
export function defineArtifactGroups(groups: readonly ArtifactGroup[]): ArtifactGroups {
  const artifactRenderers: ArtifactRendererConfig<any>[] = [];
  const seenRenderers = new Set<ArtifactRendererConfig<any>>();

  const artifactCategories = groups.map((group): ArtifactCategory => {
    const type: string[] = [];
    const seenTypes = new Set<string>();

    for (const renderer of group.renderers) {
      if (!seenRenderers.has(renderer)) {
        seenRenderers.add(renderer);
        artifactRenderers.push(renderer);
      }
      if (!seenTypes.has(renderer.type)) {
        seenTypes.add(renderer.type);
        type.push(renderer.type);
      }
    }

    return {
      name: group.name,
      filter: { type },
      icon: group.icon ?? group.renderers[0]?.icon,
    };
  });

  return { artifactRenderers, artifactCategories };
}

// ── Mountable pieces ────────────────────────────────────────────────────────

/**
 * The canonical artifact nav. Same component reference as
 * `AgentInterface.ArtifactNav`, which matters for slot matching.
 *
 * Already rendered by AgentInterface's DEFAULT sidebar when
 * `storage.artifact` is configured - mount this only inside a custom
 * `<AgentInterface.Sidebar>` (a second copy would duplicate the nav).
 */
export const ArtifactNav = AgentInterface.ArtifactNav;

export type { ArtifactNavProps };

/** Class AgentInterface puts on the nav in its default sidebar. */
export const ARTIFACT_NAV_CLASS = "openui-agent-sidebar-artifact-nav";

/**
 * Ready-to-mount nav slot: `ArtifactNav` with the default-sidebar class name.
 * For custom sidebars only (see {@link ArtifactNav}).
 */
export function ArtifactsNavSlot({
  className = ARTIFACT_NAV_CLASS,
  icon,
}: ArtifactNavProps): ReactElement {
  return <ArtifactNav className={className} icon={icon} />;
}

export type ArtifactsNavSlotProps = ComponentProps<typeof ArtifactsNavSlot>;

// ── Default configuration ──────────────────────────────────────────────────

/**
 * Labels for the artifact browser + workspace rail. `defaultCategory` is the
 * title used when no category is configured and the fallback name for the
 * uncategorized list.
 */
export const artifactLabels: AgentInterfaceLabels = {
  defaultCategory: "Artifacts",
  workspaceToggle: "Thread workspace",
  tabs: { all: "All", artifacts: "Artifacts", apps: "Apps" },
};

/**
 * Empty-but-typed artifact configuration: no categories (so the nav shows a
 * single "Artifacts" item) and no renderers. Stable module-level identity, so
 * it is safe to spread on every render.
 */
export const artifactIntegration: ArtifactGroups = defineArtifactGroups([]);

/** Convenience bundle to spread onto `<AgentInterface {...artifactInterfaceProps} />`. */
export const artifactInterfaceProps = {
  ...artifactIntegration,
  labels: artifactLabels,
} satisfies Pick<AgentInterfaceProps, "artifactRenderers" | "artifactCategories" | "labels">;
