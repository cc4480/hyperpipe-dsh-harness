"use client";
/**
 * Host binding for the Session-panel stage-2 surfaces (Agent AP,
 * 2026-12-08): the cloned Subagents section (ui-subagent) and TeamBoard
 * (ui-agent-team) read the harness Session list and its projections
 * through the standard props this module supplies.
 *
 * Data path: the app's own RPC pass-through (`harness()` over
 * /api/harness/rpc) — `session/list` polled every 8s (the seat's
 * precedent) and `session/projections` on demand. The list payload
 * already carries each Session's sequenced projection values
 * (`subagentCatalog`, `agentTeam`, `subagentTiming`, `tokenUsage`, …),
 * so the sections render from real gateway data. Nothing is fabricated:
 * a Session with no subagents has an empty catalog and the cloned
 * section renders null by its own design; a Session whose team mode is
 * off carries `agentTeam.enabled === false` and the cloned board
 * renders null by its own design.
 */
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type FC,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { SessionId } from "@deepseek-ai/dsh-session/types";
import type {
  SessionListState,
  SessionProjectionSnapshot,
  SessionSummary,
} from "@deepseek-ai/dsh-api-session-controller/client";
import type {
  SessionStatus,
  SessionStatusSnapshot,
  UseSessionStatus,
} from "@deepseek-ai/dsh-client-ui-session-status/client";
import type {
  UseProjection,
  UseSessionRetainInfo,
  UseSessions,
} from "../trajectory/contract/services.d.ts";
import type { SnapshotSelectorHook } from "../trajectory/seam/store.ts";
import { harness } from "../useHarness";

/* ------------------------------------------------------------------ */
/* Session list source (session/list, polled)                          */
/* ------------------------------------------------------------------ */

type ListItem = {
  sessionId?: string;
  title?: string;
  cwd?: string;
  parentId?: string;
  origin?: string;
  formatStatus?: string;
  running?: boolean;
  blank?: boolean;
  updatedAt?: number;
  projections?: {
    values?: Record<string, unknown>;
    state?: string;
  };
};

const EMPTY_LIST: SessionListState = {
  ids: [],
  byId: {},
  phase: "pending",
  projectionsBySession: {},
};
const EMPTY_STATUSES: SessionStatusSnapshot = new Map();

let listState: SessionListState = EMPTY_LIST;
let statusState: SessionStatusSnapshot = EMPTY_STATUSES;
let lastItemsJson = "";
const listeners = new Set<() => void>();
let pollTimer: ReturnType<typeof setInterval> | undefined;
let subscriberCount = 0;

function notify(): void {
  for (const listener of [...listeners]) listener();
}

function subscribeSource(listener: () => void): () => void {
  listeners.add(listener);
  subscriberCount += 1;
  if (subscriberCount === 1) {
    void refreshSessionList();
    pollTimer = setInterval(() => void refreshSessionList(), 8000);
  }
  return () => {
    listeners.delete(listener);
    subscriberCount -= 1;
    if (subscriberCount === 0 && pollTimer !== undefined) {
      clearInterval(pollTimer);
      pollTimer = undefined;
    }
  };
}

function summaryOf(item: ListItem, values: Record<string, unknown>): SessionSummary {
  const title =
    (typeof values.title === "string" && values.title) ||
    (typeof item.title === "string" && item.title) ||
    undefined;
  const cwd = typeof item.cwd === "string" ? item.cwd : undefined;
  const base = cwd?.split("/").filter(Boolean).at(-1);
  return {
    id: item.sessionId as SessionId,
    title,
    displayTitle: title ?? base ?? (item.sessionId as string),
    cwd,
    parentId: (typeof item.parentId === "string" ? item.parentId : undefined) as SessionId | undefined,
    origin: typeof item.origin === "string" ? item.origin : undefined,
    formatStatus: typeof item.formatStatus === "string" ? item.formatStatus : undefined,
    running: item.running === true,
    retainedBy: {},
    blank: item.blank === true,
    updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : 0,
    projectionValues: values as SessionSummary["projectionValues"],
  };
}

async function refreshSessionList(): Promise<void> {
  const result = await harness<{ items?: ListItem[] } | ListItem[]>(
    "session/list",
    { _request: {} },
  );
  if (!result.ok) return; // keep the last good snapshot; never fabricate
  const items = Array.isArray(result.value)
    ? result.value
    : (result.value?.items ?? []);
  const json = JSON.stringify(items);
  if (json === lastItemsJson && listState.phase === "ready") return;
  lastItemsJson = json;
  const byId: Record<SessionId, SessionSummary> = {};
  const projectionsBySession: Record<SessionId, SessionProjectionSnapshot> = {};
  const statuses = new Map<SessionId, SessionStatus>();
  const ids: SessionId[] = [];
  for (const item of items) {
    if (typeof item?.sessionId !== "string") continue;
    const id = item.sessionId as SessionId;
    const values = (item.projections?.values ?? {}) as Record<string, unknown>;
    ids.push(id);
    byId[id] = summaryOf(item, values);
    projectionsBySession[id] = {
      values: values as SessionProjectionSnapshot["values"],
      state:
        item.formatStatus === "migration-required"
          ? "migration-required"
          : item.projections
            ? "ready"
            : "idle",
      error: null,
    };
    statuses.set(id, {
      running: item.running === true,
      pendingInteraction: undefined,
      completionUnread: false,
      completionFailed: false,
    });
  }
  listState = { ids, byId, phase: "ready", projectionsBySession };
  statusState = statuses;
  notify();
}

/**
 * Refetch one Session's projections and fold them into the source (the
 * injected `refreshProjection` / catalog preparation path). A failed
 * read marks that Session's snapshot `error` with the gateway's own
 * failure, which is what the cloned section renders as its load error.
 */
export async function refreshPanelProjection(sessionId: SessionId): Promise<void> {
  const result = await harness<{
    projections?: { values?: Record<string, unknown> };
    values?: Record<string, unknown>;
  }>("session/projections", { request: { sessionId } });
  const current = listState.projectionsBySession[sessionId];
  if (!result.ok) {
    if (current !== undefined) {
      listState = {
        ...listState,
        projectionsBySession: {
          ...listState.projectionsBySession,
          [sessionId]: {
            values: current.values,
            state: "error",
            error: {
              code: result.error.code,
              message: result.error.message,
              details: {},
            },
          },
        },
      };
      notify();
    }
    return;
  }
  const values = (result.value?.projections?.values ??
    result.value?.values ??
    {}) as Record<string, unknown>;
  const summary = listState.byId[sessionId];
  listState = {
    ...listState,
    projectionsBySession: {
      ...listState.projectionsBySession,
      [sessionId]: {
        values: values as SessionProjectionSnapshot["values"],
        state: "ready",
        error: null,
      },
    },
    byId: summary
      ? {
          ...listState.byId,
          [sessionId]: {
            ...summary,
            projectionValues: values as SessionSummary["projectionValues"],
          },
        }
      : listState.byId,
  };
  notify();
}

/**
 * The cloned registration's own preparation cascade (ui-subagent
 * index.ts): refresh the parent's projections, then each non-external
 * child's, skipping any child already in migration or error.
 */
export async function preparePanelCatalog(parentSessionId: SessionId): Promise<void> {
  await refreshPanelProjection(parentSessionId);
  const parent = listState.projectionsBySession[parentSessionId];
  if (parent?.state !== "ready") return;
  const catalog =
    (parent.values as { subagentCatalog?: readonly { id: SessionId; mode: string }[] })
      .subagentCatalog ?? [];
  for (const entry of catalog) {
    if (entry.mode === "external") continue;
    const state = listState;
    if (
      state.byId[entry.id]?.formatStatus === "migration-required" ||
      state.projectionsBySession[entry.id]?.state === "migration-required" ||
      state.projectionsBySession[entry.id]?.state === "error"
    ) {
      continue;
    }
    await refreshPanelProjection(entry.id);
  }
}

/* ------------------------------------------------------------------ */
/* Selector hooks over the source                                      */
/* ------------------------------------------------------------------ */

function makeSelectorHook<T>(
  getSnapshot: () => T,
  subscribe: (listener: () => void) => () => void = subscribeSource,
): SnapshotSelectorHook<T> {
  return function useSelector<S>(
    selector: (snapshot: T) => S,
    equal?: (a: S, b: S) => boolean,
  ): S {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const selected = selector(snapshot);
    const held = useRef<S>(selected);
    const same = equal
      ? equal(held.current, selected)
      : Object.is(held.current, selected);
    if (!same) held.current = selected;
    return held.current;
  } as SnapshotSelectorHook<T>;
}

/** A selector hook over any snapshot source (e.g. a clone store instance). */
export function selectorHookFor<T>(source: {
  getSnapshot(): T;
  subscribe(fn: () => void): () => void;
}): SnapshotSelectorHook<T> {
  return makeSelectorHook<T>(
    () => source.getSnapshot(),
    (listener) => source.subscribe(listener),
  );
}

/** The session-list selector hook the cloned sections read. */
export const useSessions: UseSessions = makeSelectorHook<SessionListState>(
  () => listState,
) as UseSessions;

/** The list source viewed through the session-controller module's
 * SessionListState (string-keyed), for this host's own reads. */
export const usePanelListState: SnapshotSelectorHook<SessionListState> =
  makeSelectorHook<SessionListState>(() => listState);

/** The live-status selector hook the cloned sections read. */
export const useSessionStatus: UseSessionStatus = makeSelectorHook<SessionStatusSnapshot>(
  () => statusState,
) as UseSessionStatus;

/**
 * A `useProjection` hook bound to one Session: reads that Session's
 * projection values from the same list source.
 */
export function useProjectionFor(sessionId: SessionId | null): UseProjection {
  const useValues = makeSelectorHook<SessionListState>(() => listState);
  function useProjection(name: string, selector?: (value: unknown) => unknown): unknown {
    const values = useValues((state) =>
      sessionId === null
        ? undefined
        : state.projectionsBySession[sessionId]?.values,
    );
    const value = (values as Record<string, unknown> | undefined)?.[name];
    return selector !== undefined ? selector(value) : value;
  }
  return useProjection as UseProjection;
}

/* ------------------------------------------------------------------ */
/* Global standard-prop hooks the other hosts also seat                */
/* ------------------------------------------------------------------ */

type DocumentPortalProps = {
  readonly children?: ReactNode;
  readonly onKeyDown?: (event: KeyboardEvent) => void;
  readonly onKeyDownCapture?: (event: KeyboardEvent) => void;
};

const HostDocumentPortal: FC<DocumentPortalProps> = ({
  children,
  onKeyDown,
  onKeyDownCapture,
}) => {
  useEffect(() => {
    if (onKeyDown === undefined) return;
    const handler = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onKeyDown]);
  useEffect(() => {
    if (onKeyDownCapture === undefined) return;
    const handler = (event: KeyboardEvent) => onKeyDownCapture(event);
    document.addEventListener("keydown", handler, true);
    return () => document.removeEventListener("keydown", handler, true);
  }, [onKeyDownCapture]);
  return createPortal(children, document.body);
};

/** The document portal hook (ui-renderer's standard prop). */
export function useDocumentPortal(): FC<DocumentPortalProps> {
  return HostDocumentPortal;
}

/** Whether the user agent identifies a phone/tablet (ui-responsive). */
export function useMobile(): boolean {
  return useRef(
    typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),
  ).current;
}

/** Whether a CSS media query currently matches (ui-responsive). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/* ------------------------------------------------------------------ */
/* Inert standard-kit members                                          */
/*                                                                     */
/* The two cloned surfaces never call these; they are seated so the    */
/* standard kits type whole, exactly as the seat host seats its inert  */
/* members. They fail absent (undefined), never fabricated.            */
/* ------------------------------------------------------------------ */

/** Retain info is not tracked by this host's list source. */
export const useSessionRetainInfo: UseSessionRetainInfo = ((
  sessionId?: unknown,
) => undefined) as unknown as UseSessionRetainInfo;

/** Session access checks pass: the gateway remains the authority. */
export const usePanelSessionAccess = (
  _sessionId: SessionId,
  _action: string,
): boolean => true;
