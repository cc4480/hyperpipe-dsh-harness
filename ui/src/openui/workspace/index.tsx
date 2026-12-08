"use client";

/**
 * Workspace rail integration for the OpenUI `AgentInterface` shell.
 *
 * Package: `@openuidev/react-ui` 0.20.3 (installed)
 * Slot:    `src/openui/workspace/` - `AgentInterface.Workspace`
 *
 * The Workspace is the per-thread artifact rail on the right edge of the
 * AgentInterface layout. It lists the artifacts registered by the active
 * thread's tool calls (through artifact renderers), groups them by the
 * `artifactCategories` passed to `<AgentInterface>`, and opens each entry's
 * DetailedView on click. It renders nothing while the thread registry is
 * empty, and its visibility is owned by the header workspace toggle
 * (`AgentInterfaceStore.isWorkspaceOpen`).
 *
 * The upstream component supports two composition modes:
 *
 * - **A - omit the slot**: the default rail above (already active today,
 *   because the app does not pass an `AgentInterface.Workspace` child).
 * - **C - pass children**: the children replace the rail entirely; the
 *   consumer owns the chrome and the visibility.
 *
 * `Workspace` below is the exact same function reference as
 * `AgentInterface.Workspace`. Slot detection compares references, so mount it
 * directly (never through `memo`/an HOC) and only as a child of
 * `<AgentInterface>`.
 *
 * See INTEGRATION.md in this directory for wiring, labels and gotchas.
 */

import {
  artifactViewId,
  useArtifactCategories,
  useArtifactList,
  type ArtifactCategory,
  type ArtifactEntry,
} from "@openuidev/react-headless";
import {
  AgentInterface,
  useActiveDetailedView,
  useDetailedView,
  useLayoutContext,
  type AgentInterfaceLabels,
  type WorkspaceProps,
  type WorkspaceTabLabels,
} from "@openuidev/react-ui";
import { useMemo, type ReactElement, type ReactNode } from "react";

/** Default heading of the built-in rail and of {@link WorkspaceRail}. */
export const DEFAULT_WORKSPACE_TITLE = "Thread workspace";

/**
 * The canonical Workspace slot component.
 *
 * Same reference as `AgentInterface.Workspace`, so it is recognized when
 * rendered as a direct child of `<AgentInterface>`.
 */
export const Workspace = AgentInterface.Workspace;

/** The upstream Workspace props: `className` and (Mode C) `children`. */
export type { WorkspaceProps };

/** Type of the Workspace slot component. */
export type WorkspaceComponent = typeof Workspace;

/**
 * Build a Workspace slot element.
 *
 * - `createWorkspace()` -> Mode A, the default rail.
 * - `createWorkspace({ children: <MyRail /> })` -> Mode C, a custom rail.
 */
export function createWorkspace(props: WorkspaceProps = {}): ReactElement {
  return <Workspace {...props} />;
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------

/**
 * Workspace-specific strings accepted by `<AgentInterface labels={...}>`.
 * Everything is optional; omitted values keep the package defaults.
 */
export interface WorkspaceLabelOverrides {
  /** Title of the rail and tooltip of its toggle. Default `"Thread workspace"`. */
  toggle?: string;
  /** `tabs.all` label. Only used by versions of the rail that render tabs. */
  all?: string;
  /** `tabs.artifacts` label. Only used by versions of the rail that render tabs. */
  artifacts?: string;
  /** `tabs.apps` label. Only used by versions of the rail that render tabs. */
  apps?: string;
}

/**
 * Merge workspace strings into an existing `AgentInterfaceLabels` object
 * without dropping unrelated labels (e.g. `defaultCategory`).
 */
export function withWorkspaceLabels(
  labels: AgentInterfaceLabels = {},
  overrides: WorkspaceLabelOverrides = {},
): AgentInterfaceLabels {
  const tabs: WorkspaceTabLabels = { ...labels.tabs };
  if (overrides.all !== undefined) tabs.all = overrides.all;
  if (overrides.artifacts !== undefined) tabs.artifacts = overrides.artifacts;
  if (overrides.apps !== undefined) tabs.apps = overrides.apps;

  const next: AgentInterfaceLabels = { ...labels };
  if (overrides.toggle !== undefined) next.workspaceToggle = overrides.toggle;
  if (Object.keys(tabs).length > 0) next.tabs = tabs;
  return next;
}

/** Build an `AgentInterfaceLabels` object containing only workspace strings. */
export function workspaceLabels(overrides: WorkspaceLabelOverrides = {}): AgentInterfaceLabels {
  return withWorkspaceLabels({}, overrides);
}

// ---------------------------------------------------------------------------
// Categories & grouping
// ---------------------------------------------------------------------------

/**
 * Declare one artifact category for the workspace sections (and for the
 * sidebar artifact nav / browser filters).
 */
export function workspaceCategory(
  name: string,
  types: readonly string[],
  icon?: ReactNode,
): ArtifactCategory {
  const category: ArtifactCategory = { name, filter: { type: [...types] } };
  if (icon !== undefined) category.icon = icon;
  return category;
}

/** One workspace section: a configured category, or the fallback bucket. */
export interface WorkspaceSection {
  /** Category name, or `null` for entries matching no configured category. */
  name: string | null;
  entries: ArtifactEntry[];
}

/** Latest registered version of every artifact, in registry order. */
export function latestWorkspaceEntries(
  registry: Readonly<Record<string, readonly ArtifactEntry[]>>,
): ArtifactEntry[] {
  return Object.values(registry)
    .map((versions) => versions[versions.length - 1])
    .filter((entry): entry is ArtifactEntry => entry !== undefined);
}

const matchesCategory = (entry: ArtifactEntry, category: ArtifactCategory): boolean =>
  category.filter.type.includes(entry.type);

/**
 * Pure grouping used by {@link useWorkspaceSections}. Mirrors the built-in
 * rail: one section per non-empty category (in `artifactCategories` order),
 * then a `null`-named section for entries that match no category. With no
 * categories at all, everything lands in a single `null` section.
 *
 * Note: like the built-in rail, an entry whose type belongs to two categories
 * is listed in both - keep category type filters disjoint.
 */
export function groupWorkspaceEntries(
  registry: Readonly<Record<string, readonly ArtifactEntry[]>>,
  categories: readonly ArtifactCategory[] = [],
): WorkspaceSection[] {
  const latest = latestWorkspaceEntries(registry);
  if (latest.length === 0) return [];
  if (categories.length === 0) return [{ name: null, entries: latest }];

  const sections: WorkspaceSection[] = [];
  for (const category of categories) {
    const entries = latest.filter((entry) => matchesCategory(entry, category));
    if (entries.length > 0) sections.push({ name: category.name, entries });
  }

  const uncategorized = latest.filter(
    (entry) => !categories.some((category) => matchesCategory(entry, category)),
  );
  if (uncategorized.length > 0) sections.push({ name: null, entries: uncategorized });
  return sections;
}

/**
 * Read the active thread's registered artifacts and group them by category.
 * Must be called inside `<AgentInterface>` (it needs `ChatProvider`).
 */
export function useWorkspaceSections(): WorkspaceSection[] {
  const categories = useArtifactCategories();
  const registry = useArtifactList();
  return useMemo(() => groupWorkspaceEntries(registry, categories), [registry, categories]);
}

// ---------------------------------------------------------------------------
// Formatting helpers (the upstream helpers are internal to react-ui)
// ---------------------------------------------------------------------------

/** `"th_dashboard"` -> `"Th Dashboard"`. Falls back to the raw id. */
export function prettifyArtifactType(type: string): string {
  return (
    type
      .replace(/[_-]+/g, " ")
      .trim()
      .replace(/\b\w/g, (character) => character.toUpperCase()) || type
  );
}

/** Format an artifact timestamp like the built-in browser/rail; `undefined` if invalid. */
export function formatArtifactUpdatedAt(
  updatedAt: ArtifactEntry["updatedAt"],
): string | undefined {
  if (updatedAt === undefined) return undefined;
  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

/** Generic inline artifact glyph used when no renderer icon is supplied. */
export function ArtifactGlyph(): ReactElement {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="2.25"
        y="1.75"
        width="11.5"
        height="12.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M5 5.25h6M5 8h6M5 10.75h3.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Mode C: a typed custom rail
// ---------------------------------------------------------------------------

/**
 * Props for {@link WorkspaceRail}, a self-contained Mode C replacement for
 * the default rail. It reuses the package's workspace CSS classes, so it
 * looks native without shipping any extra stylesheet.
 */
export interface WorkspaceRailProps {
  className?: string;
  /** Heading at the top of the rail. Default {@link DEFAULT_WORKSPACE_TITLE}. */
  title?: string;
  /** Rendered when the thread has no registered artifacts. Default `null`. */
  empty?: ReactNode;
  /** Heading for the fallback (uncategorized) section. Default `"Artifacts"`. */
  fallbackSectionLabel?: string;
  /** Per-category heading overrides, keyed by category name. */
  sectionLabels?: Readonly<Record<string, string>>;
  /**
   * Hide the rail while a DetailedView is open, mirroring the built-in rail.
   * Default `true`.
   */
  hideWhenDetailedViewActive?: boolean;
  /**
   * Hide the rail in the mobile layout. On mobile the workspace CSS turns the
   * rail into an absolutely positioned drawer with no dismiss affordance of
   * its own, and Mode C has no header toggle to close it - so by default this
   * rail steps aside and the artifact browser stays reachable from the
   * sidebar. Default `true`.
   */
  hideOnMobile?: boolean;
  /** Custom icon per entry. Defaults to {@link ArtifactGlyph}. */
  renderIcon?: (entry: ArtifactEntry) => ReactNode;
  /** Called on item click instead of opening the entry's DetailedView. */
  onSelect?: (entry: ArtifactEntry) => void;
}

interface WorkspaceRailItemProps {
  entry: ArtifactEntry;
  icon?: ReactNode;
  onSelect?: (entry: ArtifactEntry) => void;
}

/** Heading for a section: category name, override, or the fallback label. */
function workspaceSectionLabel(
  section: WorkspaceSection,
  sectionCount: number,
  fallbackSectionLabel: string,
  sectionLabels?: Readonly<Record<string, string>>,
): string | undefined {
  if (section.name === null) {
    return sectionCount === 1 ? undefined : fallbackSectionLabel;
  }
  return sectionLabels?.[section.name] ?? section.name;
}

function WorkspaceRailItem({ entry, icon, onSelect }: WorkspaceRailItemProps) {
  const viewId = artifactViewId(entry.id, entry.version);
  const { isActive, open } = useDetailedView(viewId);
  const updatedAt = formatArtifactUpdatedAt(entry.updatedAt);
  const metadata = [prettifyArtifactType(entry.type), updatedAt].filter(Boolean).join(" · ");

  return (
    <li>
      <button
        type="button"
        onClick={() => (onSelect ? onSelect(entry) : open())}
        aria-pressed={isActive}
        className={`openui-agent-workspace-sidebar__item${
          isActive ? " openui-agent-workspace-sidebar__item--active" : ""
        }`}
      >
        <span className="openui-agent-workspace-sidebar__item-icon">
          {icon ?? <ArtifactGlyph />}
        </span>
        <span className="openui-agent-workspace-sidebar__item-body">
          <span className="openui-agent-workspace-sidebar__item-label">{entry.heading}</span>
          {metadata && (
            <span className="openui-agent-workspace-sidebar__item-meta">{metadata}</span>
          )}
        </span>
      </button>
    </li>
  );
}

/**
 * A ready-to-mount Mode C rail: category-grouped artifact list whose items
 * open their DetailedView (or call `onSelect`). Render it through the slot:
 *
 * ```tsx
 * <AgentInterface.Workspace>
 *   <WorkspaceRail />
 * </AgentInterface.Workspace>
 * ```
 *
 * In Mode C the rail is always mounted; the header workspace toggle no longer
 * controls it. The two visibility rules it keeps from the built-in rail are
 * `hideWhenDetailedViewActive` and the mobile guard (`hideOnMobile`).
 */
export function WorkspaceRail({
  className,
  title = DEFAULT_WORKSPACE_TITLE,
  empty = null,
  fallbackSectionLabel = "Artifacts",
  sectionLabels,
  hideWhenDetailedViewActive = true,
  hideOnMobile = true,
  renderIcon,
  onSelect,
}: WorkspaceRailProps): ReactElement | null {
  const sections = useWorkspaceSections();
  const { isDetailedViewActive } = useActiveDetailedView();
  const { layout } = useLayoutContext();

  if (hideOnMobile && layout === "mobile") return null;
  if (hideWhenDetailedViewActive && isDetailedViewActive) return null;
  if (sections.length === 0) return <>{empty}</>;

  return (
    <div
      className={
        className
          ? `openui-agent-workspace-sidebar ${className}`
          : "openui-agent-workspace-sidebar"
      }
    >
      <div className="openui-agent-workspace-sidebar__header">
        <h2 className="openui-agent-workspace-sidebar__title">{title}</h2>
      </div>
      <div className="openui-agent-workspace-sidebar__content">
        {sections.map((section, index) => {
          const label = workspaceSectionLabel(
            section,
            sections.length,
            fallbackSectionLabel,
            sectionLabels,
          );
          return (
            <section key={section.name ?? `__fallback-${index}`} aria-label={label}>
              {label && <h3 className="openui-agent-workspace-sidebar__title">{label}</h3>}
              <ul className="openui-agent-workspace-sidebar__list">
                {section.entries.map((entry) => (
                  <WorkspaceRailItem
                    key={`${entry.id}:${entry.version}`}
                    entry={entry}
                    icon={renderIcon?.(entry)}
                    onSelect={onSelect}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
