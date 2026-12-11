"use client";

/**
 * Typed routing layer for `AgentInterface` from `@openuidev/react-ui`.
 *
 * AgentInterface keeps a single nav value, `path: string | undefined`
 * (`undefined` = the chat thread), with the usual controlled/uncontrolled split:
 *
 * - uncontrolled: pass `defaultPath` and let AgentInterface own the state;
 * - controlled:   pass `path` + `onNavigate` and own the state yourself.
 *
 * Two path spaces share that string:
 *
 * 1. Reserved artifact paths (matched before user routes):
 *      `artifacts/{category}`      -> artifact browser list
 *      `artifacts/{category}/{id}` -> full-page artifact view
 *    `{category}` is URI-encoded, or the literal `all` when no categories exist.
 * 2. User routes declared with `<AgentInterface.Route path="...">` (exact match).
 *
 * This module wraps that contract in typed models and hooks:
 *
 * - `useRouteNavigation` drives AgentInterface from app state (controlled or
 *   uncontrolled at the app level) and hands back ready-to-spread props.
 * - `useArtifactRoute` reads/parses the live route from anywhere inside the
 *   AgentInterface tree (works in both of AgentInterface's modes).
 * - `defineRoute` / `routeElements` declare typed `<AgentInterface.Route>`s.
 */

import { useCallback, useMemo, useState, type ReactElement, type ReactNode } from "react";
import {
  AgentInterface,
  artifactListPath,
  artifactViewPath,
  useNav,
  type NavContextValue,
  type RouteProps,
} from "@openuidev/react-ui";

// ---------------------------------------------------------------------------
// Path vocabulary
// ---------------------------------------------------------------------------

/** A nav path. `undefined` means the thread view (no route active). */
export type RoutePath = string | undefined;

/** Who owns the path state: the app (`controlled`) or this module (`uncontrolled`). */
export type RouteMode = "controlled" | "uncontrolled";

/**
 * Reserved nav-path prefix handled by AgentInterface before user routes.
 * Mirrors the constant in `@openuidev/react-ui` (not a public export there).
 */
export const ARTIFACTS_PATH_PREFIX = "artifacts/";

/** Category segment used when no artifact category is configured. */
export const UNCATEGORIZED_SEGMENT = "all";

export { artifactListPath, artifactViewPath };

/** Typed target for the reserved artifact browser paths. */
export type ArtifactRouteTarget =
  | { kind: "list"; categoryName?: string }
  | { kind: "view"; categoryName?: string; artifactId: string };

/** Build the reserved artifact path for a typed target. */
export function artifactPath(target: ArtifactRouteTarget): string {
  return target.kind === "list"
    ? artifactListPath(target.categoryName)
    : artifactViewPath(target.categoryName, target.artifactId);
}

/** A parsed reserved artifact path (the `path` field is the verbatim input). */
export type ArtifactRoute =
  | { kind: "list"; categoryName: string | undefined; path: string }
  | { kind: "view"; categoryName: string | undefined; artifactId: string; path: string };

/** True for any path inside the reserved `artifacts/` space. */
export function isArtifactPath(path: RoutePath): path is string {
  return path !== undefined && path.startsWith(ARTIFACTS_PATH_PREFIX);
}

function safeDecodeURIComponent(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    // Malformed escape (e.g. a bare `%` from an external router): keep it raw.
    return segment;
  }
}

/**
 * Parse a reserved artifact path, mirroring AgentInterface's internal parser.
 * Returns `null` for anything that is not a valid artifact list/view path.
 */
export function parseArtifactPath(path: string): ArtifactRoute | null {
  if (!path.startsWith(ARTIFACTS_PATH_PREFIX)) return null;

  const rest = path.slice(ARTIFACTS_PATH_PREFIX.length);
  if (!rest) return null;

  const segments = rest.split("/");
  if (segments.length > 2) return null;

  const categorySegment = segments[0]!;
  if (!categorySegment) return null;

  const idSegment = segments.length === 2 ? segments[1] : undefined;

  const categoryName =
    categorySegment === UNCATEGORIZED_SEGMENT
      ? undefined
      : safeDecodeURIComponent(categorySegment);

  if (idSegment === undefined) return { kind: "list", categoryName, path };
  if (!idSegment) return null;
  return { kind: "view", categoryName, artifactId: safeDecodeURIComponent(idSegment), path };
}

// ---------------------------------------------------------------------------
// Route resolution (mirrors AgentInterface's view switch priority)
// ---------------------------------------------------------------------------

/**
 * What AgentInterface renders for a path:
 * - `thread`     : thread view (`path === undefined`),
 * - `artifact`   : reserved artifact browser/view page,
 * - `route`      : a declared `<AgentInterface.Route path>` matched exactly,
 * - `unmatched`  : a path that matches nothing; AgentInterface falls back to
 *                  the thread view, but callers may want to redirect.
 */
export type ResolvedRoute =
  | { kind: "thread" }
  | { kind: "artifact"; artifact: ArtifactRoute }
  | { kind: "route"; path: string }
  | { kind: "unmatched"; path: string };

/**
 * Resolve a path the same way AgentInterface does: reserved artifact paths
 * first, then exact user-route matches, then the thread fallback.
 */
export function resolveRoute(
  path: RoutePath,
  routePaths: readonly string[] = [],
): ResolvedRoute {
  if (path === undefined) return { kind: "thread" };
  const artifact = parseArtifactPath(path);
  if (artifact) return { kind: "artifact", artifact };
  if (routePaths.includes(path)) return { kind: "route", path };
  return { kind: "unmatched", path };
}

// ---------------------------------------------------------------------------
// Declaring typed routes
// ---------------------------------------------------------------------------

export type { NavContextValue, RouteProps };

/**
 * The canonical `AgentInterface.Route` slot marker. Same reference as the
 * package's, so AgentInterface's slot extraction keeps recognizing it.
 */
export const Route = AgentInterface.Route;

/** A typed `<AgentInterface.Route>` declaration. */
export interface RouteSpec {
  /** Exact match path (no wildcards/params in AgentInterface v1). */
  path: string;
  children: ReactNode;
}

/** Declare a typed route. */
export function defineRoute(path: string, children: ReactNode): RouteSpec {
  return { path, children };
}

/**
 * Turn route specs into `<AgentInterface.Route>` elements. Spread the result
 * directly as AgentInterface children (do not wrap it in another component:
 * slots are matched by element type among the direct children).
 */
export function routeElements(routes: readonly RouteSpec[]): ReactElement[] {
  return routes.map((route) => (
    <AgentInterface.Route key={route.path} path={route.path}>
      {route.children}
    </AgentInterface.Route>
  ));
}

// ---------------------------------------------------------------------------
// useRouteNavigation: app-owned controlled/uncontrolled path state
// ---------------------------------------------------------------------------

export interface RouteNavigationOptions {
  /** Controlled current path. Source of truth when `onNavigate` is provided. */
  path?: RoutePath;
  /** Initial path for uncontrolled mode. Ignored when `onNavigate` is provided. */
  defaultPath?: RoutePath;
  /** Called on every navigation. Its presence selects controlled mode. */
  onNavigate?: (next: RoutePath) => void;
}

/** Props that bind `<AgentInterface>` to a `RouteNavigation`. */
export interface AgentInterfaceRouteProps {
  path: RoutePath;
  onNavigate: (next: RoutePath) => void;
}

export interface RouteNavigation {
  /** `controlled` when the app passed `onNavigate`, else `uncontrolled`. */
  mode: RouteMode;
  /** Current path (`undefined` = thread view). */
  path: RoutePath;
  /** Switch path; `undefined` clears back to the thread view. */
  navigate: (next: RoutePath) => void;
  /** Navigate to a typed artifact target. */
  openArtifact: (target: ArtifactRouteTarget) => void;
  /** Leave the current route and return to the thread view. */
  close: () => void;
  /** Parsed artifact route for the current path, if any. */
  artifact: ArtifactRoute | null;
  /**
   * Spread on `<AgentInterface {...agentInterfaceProps}>` so it follows this
   * hook. AgentInterface is always bound in controlled mode here; do not also
   * pass `defaultPath`.
   */
  agentInterfaceProps: AgentInterfaceRouteProps;
}

/**
 * Own the AgentInterface route path in app state with the same
 * controlled/uncontrolled split AgentInterface itself uses:
 *
 * - `onNavigate` provided -> controlled: `path` is the source of truth and
 *   every navigation is reported through `onNavigate`.
 * - otherwise -> uncontrolled: internal state starts at `defaultPath`.
 *
 * The returned `agentInterfaceProps` always bind AgentInterface in controlled
 * mode, so this hook stays the single source of truth in both modes.
 */
export function useRouteNavigation(options: RouteNavigationOptions = {}): RouteNavigation {
  const { path, defaultPath, onNavigate } = options;
  const isControlled = onNavigate !== undefined;
  const [internalPath, setInternalPath] = useState<RoutePath>(defaultPath);

  const currentPath = isControlled ? path : internalPath;

  const navigate = useCallback(
    (next: RoutePath) => {
      if (isControlled) {
        onNavigate?.(next);
      } else {
        setInternalPath(next);
      }
    },
    [isControlled, onNavigate],
  );

  const openArtifact = useCallback(
    (target: ArtifactRouteTarget) => navigate(artifactPath(target)),
    [navigate],
  );

  const close = useCallback(() => navigate(undefined), [navigate]);

  const artifact = useMemo(
    () => (currentPath === undefined ? null : parseArtifactPath(currentPath)),
    [currentPath],
  );

  const agentInterfaceProps = useMemo<AgentInterfaceRouteProps>(
    () => ({ path: currentPath, onNavigate: navigate }),
    [currentPath, navigate],
  );

  return useMemo<RouteNavigation>(
    () => ({
      mode: isControlled ? "controlled" : "uncontrolled",
      path: currentPath,
      navigate,
      openArtifact,
      close,
      artifact,
      agentInterfaceProps,
    }),
    [isControlled, currentPath, navigate, openArtifact, close, artifact, agentInterfaceProps],
  );
}

// ---------------------------------------------------------------------------
// useArtifactRoute: read the live route from inside <AgentInterface>
// ---------------------------------------------------------------------------

export interface ArtifactRouteSnapshot {
  /** Live nav path from AgentInterface's NavContext. */
  path: RoutePath;
  /** Parsed artifact route, or `null` when the path is not an artifact path. */
  artifact: ArtifactRoute | null;
  /** Full resolution against the given user route paths. */
  resolved: ResolvedRoute;
  /** Switch path; `undefined` clears back to the thread view. */
  navigate: (next: RoutePath) => void;
  /** Navigate to a typed artifact target. */
  openArtifact: (target: ArtifactRouteTarget) => void;
  /** Leave the current route and return to the thread view. */
  close: () => void;
}

/**
 * Read and drive the live route from inside `<AgentInterface>` (e.g. from a
 * `<AgentInterface.Route>` page or a custom sidebar item). Works whether the
 * root is controlled or uncontrolled because it reads NavContext directly.
 *
 * Must be rendered inside AgentInterface: `useNav()` throws otherwise.
 *
 * @param routePaths Paths of the sibling `<AgentInterface.Route>` declarations,
 *   used to classify the current path.
 */
export function useArtifactRoute(routePaths: readonly string[] = []): ArtifactRouteSnapshot {
  const { path, navigate }: NavContextValue = useNav();

  const artifact = useMemo(
    () => (path === undefined ? null : parseArtifactPath(path)),
    [path],
  );

  const resolved = useMemo(() => resolveRoute(path, routePaths), [path, routePaths]);

  const openArtifact = useCallback(
    (target: ArtifactRouteTarget) => navigate(artifactPath(target)),
    [navigate],
  );

  const close = useCallback(() => navigate(undefined), [navigate]);

  return useMemo<ArtifactRouteSnapshot>(
    () => ({ path, artifact, resolved, navigate, openArtifact, close }),
    [path, artifact, resolved, navigate, openArtifact, close],
  );
}
