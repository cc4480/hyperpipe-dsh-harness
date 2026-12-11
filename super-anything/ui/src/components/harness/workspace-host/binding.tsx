"use client";

/**
 * Host binding for the cloned alpha.4 ui-workspace package (Agent AR,
 * Phase 3). The clone under ../workspace is bit-identical to
 * packages/client/ui-workspace; everything the framework would have
 * injected is fabricated here from real sources:
 *
 * - Sessions/status: the session-panel host's polled `session/list` source
 *   (../session-panel-host/binding) — the same data AP's panels render.
 * - Workspaces: the app's own registry, one workspace per folder —
 *   GET/POST /api/workspaces, PATCH/DELETE /api/workspaces/:id (reads and
 *   writes in one place; it used to read the Studio harness registry while
 *   writing to another harness over RPC, so nothing created ever showed up).
 *   Session pin/archive writes still go through the gateway's session remotes.
 * - The rail's directory-flow hole stays unoccupied (the rail is not
 *   mounted); the composer seat occupies its own with a folder browser
 *   (../messagebox-host/FolderBrowser.tsx), which is where workspaces are added.
 * - The context menu is host chrome (the clone's menu contributions were
 *   cordis registrations): same items, same callbacks.
 * - Toasts render through the clone's own WorkspaceToast presentation
 *   with the register layer's kind→text mapping.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type ReactNode,
} from "react";
import { useThreadList } from "@openuidev/react-ui";
import { createSnapshotStore } from "@deepseek-ai/dsh-client-store";
import type { SessionId } from "@deepseek-ai/dsh-session/types";
import type {
  WorkspaceSnapshot,
  WorkspaceView,
} from "@deepseek-ai/dsh-api-workspace-controller/client";
import { harness } from "../useHarness";
import {
  selectorHookFor,
  useSessions,
  useSessionStatus,
} from "../session-panel-host/binding";
import { WorkspaceBrowser } from "../workspace/src/client/rows/WorkspaceBrowser.tsx";
import { PinSessionRowButton } from "../workspace/src/client/session-actions/PinSession.tsx";
import {
  ArchiveSessionRowButton,
  SessionArchiveConfirmDialog,
} from "../workspace/src/client/session-actions/ArchiveSession.tsx";
import { SessionRenameDialog } from "../workspace/src/client/session-actions/RenameSession.tsx";
import { SessionMenu } from "../workspace/src/client/session-actions/SessionMenu.tsx";
import { WorkspaceToast } from "../workspace/src/client/toast/Toast.tsx";
import { createWorkspaceViewStore } from "../workspace/src/client/stores.ts";
import { createWorkspaceShortcutControls } from "../workspace/src/client/shortcuts.ts";
import { en } from "../workspace/src/client/locales.ts";
import type {
  RowToast,
  RowToastState,
  SessionArchiveConfirmRequest,
  SessionRenameTarget,
  WorkspaceActionRequest,
} from "../workspace/src/client/contract/slots.ts";

/* ------------------------------------------------------------------ */
/* Translate (the clone's own English dictionary)                      */
/* ------------------------------------------------------------------ */

type Dict = Record<string, string>;
const EN = en as unknown as Dict;

export function workspaceT(key: string, params?: Record<string, unknown>): string {
  let text = EN[key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

/* ------------------------------------------------------------------ */
/* Workspace registry source (polled)                                  */
/* ------------------------------------------------------------------ */

type WorkspaceData = WorkspaceSnapshot & { home: string };

const EMPTY_WS: WorkspaceData = {
  items: [],
  archivedSessionIds: [],
  pinnedSessionIds: [],
  state: "loading",
  phase: "pending",
  error: null,
  home: "",
};

let wsData: WorkspaceData = EMPTY_WS;
let wsJson = "";
const wsListeners = new Set<() => void>();
let wsTimer: ReturnType<typeof setInterval> | undefined;
let wsSubscribers = 0;

async function refreshWorkspaces(): Promise<void> {
  try {
    // The app owns the workspace registry (one workspace per folder): read and
    // write it through /api/workspaces, never a harness registry over RPC.
    const res = await fetch("/api/workspaces", { cache: "no-store" });
    const body = (await res.json()) as {
      ok?: boolean;
      items?: WorkspaceView[];
      archivedSessionIds?: string[];
      pinnedSessionIds?: string[];
      home?: string;
    };
    if (!body.ok) return;
    const json = JSON.stringify([body.items, body.archivedSessionIds, body.pinnedSessionIds]);
    if (json === wsJson && wsData.phase === "ready") return;
    wsJson = json;
    wsData = {
      items: body.items ?? [],
      archivedSessionIds: (body.archivedSessionIds ?? []) as SessionId[],
      pinnedSessionIds: (body.pinnedSessionIds ?? []) as SessionId[],
      state: "idle",
      phase: "ready",
      error: null,
      home: body.home ?? "",
    };
    for (const l of [...wsListeners]) l();
  } catch {
    /* keep the last good snapshot */
  }
}

const wsSource = {
  getSnapshot: () => wsData,
  subscribe(fn: () => void): () => void {
    wsListeners.add(fn);
    wsSubscribers += 1;
    if (wsSubscribers === 1) {
      void refreshWorkspaces();
      wsTimer = setInterval(() => void refreshWorkspaces(), 5000);
    }
    return () => {
      wsListeners.delete(fn);
      wsSubscribers -= 1;
      if (wsSubscribers === 0 && wsTimer) {
        clearInterval(wsTimer);
        wsTimer = undefined;
      }
    };
  },
};

export const useWorkspaces = selectorHookFor<WorkspaceData>(wsSource);

/** Re-read the registry now (after a write elsewhere, e.g. a thread moved workspace). */
export function refreshWorkspaceRegistry(): void {
  void refreshWorkspaces();
}
/**
 * A snapshot derived from `wsData` that keeps its identity until `wsData` is replaced.
 * useSyncExternalStore re-renders until getSnapshot returns the same value twice, so a
 * fresh object per call loops forever ("Maximum update depth exceeded").
 */
function fromWsData<T>(derive: (data: WorkspaceData) => T): () => T {
  let source: WorkspaceData | undefined;
  let value: T;
  return () => {
    if (source !== wsData) {
      source = wsData;
      value = derive(wsData);
    }
    return value;
  };
}
const useHostInfo = selectorHookFor<{ home: string }>({
  getSnapshot: fromWsData((data) => ({ home: data.home })),
  subscribe: (fn) => wsSource.subscribe(fn),
});
const usePinnedSet = selectorHookFor<ReadonlySet<SessionId>>({
  getSnapshot: fromWsData((data) => new Set(data.pinnedSessionIds)),
  subscribe: (fn) => wsSource.subscribe(fn),
});
const useArchivedSet = selectorHookFor<ReadonlySet<SessionId>>({
  getSnapshot: fromWsData((data) => new Set(data.archivedSessionIds)),
  subscribe: (fn) => wsSource.subscribe(fn),
});

/* ------------------------------------------------------------------ */
/* UI state stores (dialogs, toast, menu, action requests)             */
/* ------------------------------------------------------------------ */

const actionRequestStore = createSnapshotStore<WorkspaceActionRequest | null>(null);
const renameStore = createSnapshotStore<SessionRenameTarget | null>(null);
const archiveStore = createSnapshotStore<SessionArchiveConfirmRequest | null>(null);
const toastStore = createSnapshotStore<RowToastState | null>(null);
let toastSeq = 0;

function raiseToast(toast: RowToast): void {
  toastSeq += 1;
  toastStore.set({ ...toast, seq: toastSeq } as RowToastState);
}

const useWorkspaceActionRequest = selectorHookFor<WorkspaceActionRequest | null>({
  getSnapshot: () => actionRequestStore.getSnapshot(),
  subscribe: (fn) => actionRequestStore.subscribe(fn),
});
const useRenameRequest = selectorHookFor<SessionRenameTarget | null>({
  getSnapshot: () => renameStore.getSnapshot(),
  subscribe: (fn) => renameStore.subscribe(fn),
});
const useArchiveRequest = selectorHookFor<SessionArchiveConfirmRequest | null>({
  getSnapshot: () => archiveStore.getSnapshot(),
  subscribe: (fn) => archiveStore.subscribe(fn),
});
const useToastState = selectorHookFor<RowToastState | null>({
  getSnapshot: () => toastStore.getSnapshot(),
  subscribe: (fn) => toastStore.subscribe(fn),
});
const useDirectoryFlow = (() => false) as never;
const useShortcutsEmpty = (() => []) as never;
const useContextMenuOpenerState = createSnapshotStore<string | null>(null);
const useContextMenuOpener = selectorHookFor<string | null>({
  getSnapshot: () => useContextMenuOpenerState.getSnapshot(),
  subscribe: (fn) => useContextMenuOpenerState.subscribe(fn),
});

/* ------------------------------------------------------------------ */
/* Gateway writes (workspace/* and session/* remotes)                  */
/* ------------------------------------------------------------------ */

type RpcError = { code: string; message: string; details?: unknown };

async function rpc<T = unknown>(
  method: string,
  request: Record<string, unknown>,
): Promise<{ ok: true; value: T } | { ok: false; error: RpcError }> {
  const result = await harness<T>(method, { request });
  return result as { ok: true; value: T } | { ok: false; error: RpcError };
}

function afterWrite(): void {
  void refreshWorkspaces();
}

/** One call to the app's workspace registry; throws the server's own message. */
async function workspaceApi<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string } & T;
  if (!res.ok || json.ok === false) throw new Error(json.error ?? `request failed (${res.status})`);
  return json;
}

export const workspaceActions = {
  async createWorkspace(input: { path: string }): Promise<WorkspaceView> {
    const r = await workspaceApi<{ workspace: WorkspaceView }>("/api/workspaces", "POST", { path: input.path });
    afterWrite();
    return r.workspace;
  },
  async renameWorkspace(workspaceId: string, title: string): Promise<void> {
    await workspaceApi(`/api/workspaces/${encodeURIComponent(workspaceId)}`, "PATCH", { title });
    afterWrite();
  },
  async deleteWorkspace(workspaceId: string): Promise<void> {
    await workspaceApi(`/api/workspaces/${encodeURIComponent(workspaceId)}`, "DELETE");
    afterWrite();
  },
  async insertWorkspaceBefore(workspaceId: string, beforeWorkspaceId?: string): Promise<void> {
    await workspaceApi(`/api/workspaces/${encodeURIComponent(workspaceId)}`, "PATCH", {
      insertBefore: beforeWorkspaceId ?? null,
    });
    afterWrite();
  },
  async pinSession(sessionId: string): Promise<void> {
    const r = await rpc("workspace/pinSession", { sessionId });
    if (!r.ok) raiseToast({ kind: "pinFailed" });
    afterWrite();
  },
  async unpinSession(sessionId: string): Promise<void> {
    const r = await rpc("workspace/unpinSession", { sessionId });
    if (!r.ok) raiseToast({ kind: "unpinFailed" });
    afterWrite();
  },
  async archiveSession(sessionId: string, displayTitle: string): Promise<void> {
    const r = await rpc("workspace/archiveSession", { sessionId });
    if (r.ok) {
      raiseToast({ kind: "archived", sessionId: sessionId as SessionId });
      afterWrite();
      return;
    }
    if (r.error.code === "workspace/session-active") {
      const details = (r.error.details ?? {}) as { activity?: SessionArchiveConfirmRequest["activity"] };
      archiveStore.set({
        sessionId: sessionId as SessionId,
        displayTitle,
        activity: details.activity ?? [],
      });
      return;
    }
    raiseToast({ kind: "readingFailed" });
  },
  async stopAndArchiveSession(sessionId: string): Promise<void> {
    const r = await rpc("workspace/archiveSession", { sessionId, stopActivity: true });
    if (r.ok) raiseToast({ kind: "stoppedAndArchived", sessionId: sessionId as SessionId });
    afterWrite();
  },
  async unarchiveSession(sessionId: string): Promise<void> {
    const r = await rpc("workspace/unarchiveSession", { sessionId });
    if (!r.ok) raiseToast({ kind: "readingFailed" });
    afterWrite();
  },
  async archiveAllSessions(workspaceId: string): Promise<void> {
    const r = await rpc<{ newlyArchivedSessionIds?: string[] }>("workspace/archiveAllSessions", { workspaceId });
    if (r.ok) {
      raiseToast({
        kind: "workspaceSessionsArchived",
        count: r.value.newlyArchivedSessionIds?.length ?? 0,
      });
    } else if (r.error.code === "workspace/sessions-active") {
      const details = (r.error.details ?? {}) as { sessions?: unknown[] };
      raiseToast({ kind: "workspaceSessionsActive", count: details.sessions?.length ?? 0 });
    } else {
      raiseToast({ kind: "workspaceSessionsArchiveFailed" });
    }
    afterWrite();
  },
  async renameSession(sessionId: string, title: string): Promise<void> {
    const r = await rpc("session/rename", { sessionId, title });
    if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
  },
  async forkSession(sessionId: string): Promise<void> {
    const r = await rpc("session/fork", { sessionId });
    if (!r.ok) raiseToast({ kind: "shortcutForkFailed", reason: "failed" });
  },
  async copySessionId(sessionId: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(sessionId);
      raiseToast({ kind: "sessionIdCopied" });
    } catch {
      raiseToast({ kind: "sessionIdCopyFailed" });
    }
  },
};

/* ------------------------------------------------------------------ */
/* View store + shortcut controls (the clone's own factories)          */
/* ------------------------------------------------------------------ */

const viewStoreInstance = createWorkspaceViewStore().create();
const useViewStore = selectorHookFor({
  getSnapshot: () => viewStoreInstance.getSnapshot(),
  subscribe: (fn: () => void) => viewStoreInstance.subscribe(fn),
});

const shortcutControls = createWorkspaceShortcutControls();
const useWorkspaceShortcuts = selectorHookFor({
  getSnapshot: () => shortcutControls.state.getSnapshot(),
  subscribe: (fn: () => void) => shortcutControls.state.subscribe(fn),
});

/* ------------------------------------------------------------------ */
/* Context menu (host chrome; items mirror the clone's registrations)  */
/* ------------------------------------------------------------------ */

type MenuTarget =
  | { kind: "session"; value: { sessionId: string; displayTitle: string } }
  | { kind: "workspace"; value: { workspaceId: string; path: string; displayTitle: string } };
type MenuState = { target: MenuTarget; opener: string; x: number; y: number } | null;
const menuStore = createSnapshotStore<MenuState>(null);

function openMenu(target: unknown, opener: string | undefined, x: number, y: number): void {
  if (!target || typeof target !== "object") return;
  const t = target as MenuTarget;
  if (t.kind !== "session" && t.kind !== "workspace") return;
  menuStore.set({ target: t, opener: opener ?? "", x, y });
  useContextMenuOpenerState.set(opener ?? null);
}
function closeMenu(): void {
  menuStore.set(null);
  useContextMenuOpenerState.set(null);
}

const useContextMenu = () => ({
  getTriggerProps: (target: unknown, opts?: { onKeyDown?: (e: never) => void }, openerId?: string) => ({
    onContextMenu: (e: { preventDefault(): void; clientX: number; clientY: number }) => {
      e.preventDefault();
      openMenu(target, openerId, e.clientX, e.clientY);
    },
    onKeyDown: (e: {
      key: string;
      shiftKey: boolean;
      preventDefault(): void;
    }) => {
      (opts?.onKeyDown as ((ev: never) => void) | undefined)?.(e as never);
      if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
        e.preventDefault();
        openMenu(target, openerId, 0, 0);
      }
    },
  }),
});

/* ------------------------------------------------------------------ */
/* The host component                                                  */
/* ------------------------------------------------------------------ */

const PANEL_INFO = { wide: false, activePanelId: null };
const panelInfoSource = {
  getSnapshot: () => PANEL_INFO,
  subscribe: (): (() => void) => () => {},
};
const usePanelInfo = selectorHookFor(panelInfoSource);

export const WorkspaceHost: FC = () => {
  const threads = useThreadList((s) => (s as unknown as { threads?: { id?: string; thread_id?: string }[] }).threads);
  const selectThread = useThreadList((s) => (s as unknown as { selectThread?: (id: string) => void }).selectThread);
  const switchToNewThread = useThreadList((s) => s.switchToNewThread);
  const [notice, setNotice] = useState<string | null>(null);
  const menu = menuStore.getSnapshot();
  const [, forceMenu] = useState(0);
  useEffect(() => menuStore.subscribe(() => forceMenu((n) => n + 1)), []);
  const toast = useToastState((s) => s);
  const pinned = usePinnedSet((s) => s);
  const archived = useArchivedSet((s) => s);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(t);
  }, [notice]);

  const open = useCallback(
    async (sessionId: string) => {
      for (const th of threads ?? []) {
        const tid = th.thread_id ?? th.id;
        if (!tid) continue;
        try {
          const res = await fetch(`/api/harness/studio-session?threadId=${encodeURIComponent(tid)}`, {
            cache: "no-store",
          });
          if (!res.ok) continue;
          const body = (await res.json()) as { sessionId?: string };
          if (body.sessionId === sessionId) {
            selectThread?.(tid);
            return;
          }
        } catch {
          /* try the next thread */
        }
      }
      setNotice("That session was created outside the app and can't be opened in the chat view.");
    },
    [threads, selectThread],
  );

  const startSession = useCallback(
    (workspaceId?: string) => {
      if (workspaceId) {
        setNotice("New chats open in the app's own workspace — the picked workspace isn't applied to app threads.");
      }
      switchToNewThread();
    },
    [switchToNewThread],
  );

  const searchSessions = useCallback(
    async (query: string, signal: AbortSignal) => {
      const r = await harness<{ items?: { sessionId: string; snippet: string }[]; hasMore?: boolean }>(
        "session/search",
        { request: { query } },
      );
      if (!r.ok) return { items: [], hasMore: false };
      void signal;
      return { items: r.value.items ?? [], hasMore: r.value.hasMore ?? false };
    },
    [],
  );

  const globalKit = useMemo(
    () => ({
      useSessions,
      useSessionStatus,
      useWorkspaces,
      usePanelInfo,
      useContextMenu,
      useContextMenuOpener,
      useSessionAccess: () => true,
      useWorkspaceAccess: () => true,
      useSessionRetainInfo: (() => undefined) as never,
      useResource: (() => ({ state: "missing" })) as never,
      useDocumentPortal: (() => ({ children }: { children?: ReactNode }) => <>{children}</>) as never,
      useMobile: () => false,
      useMediaQuery: () => false,
    }),
    [],
  );

  const rowActionProps = useCallback(
    (owner: { sessionId: string; displayTitle: string }) => ({
      ...globalKit,
      t: workspaceT,
      sessionId: owner.sessionId as SessionId,
      displayTitle: owner.displayTitle,
    }),
    [globalKit],
  );

  const renderSlot = useCallback(
    (key: string, owner: never) => {
      if (key === "sidebar.workspaces.session.row.action") {
        const o = owner as unknown as { sessionId: string; displayTitle: string };
        return (
          <>
            <ArchiveSessionRowButton
              {...rowActionProps(o)}
              useArchived={useArchivedSet}
              archiveSession={(id: string) =>
                void workspaceActions.archiveSession(id, o.displayTitle)
              }
              unarchiveSession={(id: string) => void workspaceActions.unarchiveSession(id)}
            />
            <PinSessionRowButton
              {...rowActionProps(o)}
              usePinned={usePinnedSet}
              useArchived={useArchivedSet}
              pinSession={(id: string) => void workspaceActions.pinSession(id)}
              unpinSession={(id: string) => void workspaceActions.unpinSession(id)}
            />
          </>
        );
      }
      return null;
    },
    [rowActionProps],
  );

  const renderFactorySlot = useCallback(
    (key: string, props: never) => {
      if (key === "contextMenu.button") {
        const p = props as unknown as {
          target: MenuTarget;
          label: string;
          opener: string;
        };
        return (
          <button
            type="button"
            aria-label={p.label}
            data-context-menu-opener={p.opener}
            onClick={(e) => openMenu(p.target, p.opener, e.clientX, e.clientY)}
            onContextMenu={(e) => {
              e.preventDefault();
              openMenu(p.target, p.opener, e.clientX, e.clientY);
            }}
          >
            {"⋯"}
          </button>
        );
      }
      return null;
    },
    [],
  );

  type BrowserProps = React.ComponentProps<typeof WorkspaceBrowser>;
  const browserProps: BrowserProps = {
    ...globalKit,
    wide: false,
    expandSidebar: () => {},
    useSectionScroller: () => ({ bindScrollerRef: () => {} }),
    useStore: useViewStore,
    actions: viewStoreInstance.actions,
    t: workspaceT,
    renderSlot: renderSlot as never,
    renderFactorySlot: renderFactorySlot as never,
    // injected hooks
    useDirectoryFlow,
    useWorkspaceActionRequest,
    useContextMenuOpener,
    useHostInfo,
    useWorkspaceShortcuts,
    useShortcuts: useShortcutsEmpty,
    // injected actions
    settleWorkspaceAction: () => actionRequestStore.set(null),
    requestSearch: () => shortcutControls.search(),
    requestAddWorkspace: () => shortcutControls.add(),
    closeAddWorkspace: () => shortcutControls.closeAdd(),
    setDirectoryBusy: (busy: boolean) => shortcutControls.directoryBusy(busy),
    startSession,
    open,
    searchSessions,
    searchResultLimit: 50,
    requestSessionRename: (sessionId: string, currentTitle: string) =>
      renameStore.set({ sessionId: sessionId as SessionId, currentTitle }),
    notifyArchivedNotOpenable: () => raiseToast({ kind: "archivedNotOpenable" }),
    renameWorkspace: workspaceActions.renameWorkspace,
    deleteWorkspace: workspaceActions.deleteWorkspace,
    insertWorkspaceBefore: workspaceActions.insertWorkspaceBefore,
    unarchiveSession: (id: string) => workspaceActions.unarchiveSession(id),
    createWorkspace: workspaceActions.createWorkspace,
  };

  const toastView = useMemo(() => {
    if (!toast) return null;
    const dismiss = () => toastStore.set(null);
    let text: string;
    let tone: "success" | "warning" | "plain" = "success";
    let actions: { label: string; onClick: () => void }[] | undefined;
    switch (toast.kind) {
      case "archived":
      case "stoppedAndArchived":
        text = toast.message ?? workspaceT(`toast.${toast.kind}`);
        actions = [
          {
            label: workspaceT("toast.archivedUndo"),
            onClick: () => {
              dismiss();
              void workspaceActions.unarchiveSession(toast.sessionId);
            },
          },
        ];
        break;
      case "workspaceSessionsArchived":
        text = workspaceT(
          toast.count === 1
            ? "toast.workspaceSessionsArchived.one"
            : "toast.workspaceSessionsArchived.other",
          { n: toast.count },
        );
        break;
      case "workspaceSessionsActive":
        text = workspaceT(
          toast.count === 1
            ? "toast.workspaceSessionsActive.one"
            : "toast.workspaceSessionsActive.other",
          { n: toast.count },
        );
        tone = "warning";
        break;
      case "createFailed":
        text = workspaceT("toast.createFailed", { message: toast.message });
        tone = "warning";
        break;
      case "shortcutForkFailed":
        text = workspaceT(toast.reason === "unavailable" ? "shortcut.noCompletedTurn" : "shortcut.forkFailed");
        tone = "plain";
        break;
      case "forkRequiresOpen":
        text = workspaceT("toast.forkRequiresOpen");
        tone = "warning";
        actions = [
          {
            label: workspaceT("toast.openForkSource"),
            onClick: () => {
              dismiss();
              void open(toast.sessionId);
            },
          },
        ];
        break;
      case "defaultWorkspaceFailed":
        text = workspaceT("defaultWorkspace.failed");
        tone = "warning";
        break;
      default:
        text = workspaceT(`toast.${toast.kind}`);
        if (toast.kind !== "sessionIdCopied") tone = "warning";
    }
    return (
      <WorkspaceToast
        seq={toast.seq}
        text={text}
        tone={tone}
        holdMs={6000}
        actions={actions}
        onDone={dismiss}
      />
    );
  }, [toast, open]);

  return (
    <div className="sa-workspace-host">
      <WorkspaceBrowser {...browserProps} />
      <SessionRenameDialog
        {...({
          ...globalKit,
          t: workspaceT,
          useRenameRequest,
          settleSessionRename: () => renameStore.set(null),
          renameSession: workspaceActions.renameSession,
        } as React.ComponentProps<typeof SessionRenameDialog>)}
      />
      <SessionArchiveConfirmDialog
        {...({
          ...globalKit,
          t: workspaceT,
          useArchiveRequest,
          settleSessionArchive: () => archiveStore.set(null),
          stopAndArchiveSession: (id: string) =>
            workspaceActions.stopAndArchiveSession(id),
        } as React.ComponentProps<typeof SessionArchiveConfirmDialog>)}
      />
      {toastView}
      {notice && <div className="sa-workspace-notice" role="status">{notice}</div>}
      {menu && (
        <HostMenu
          menu={menu}
          pinned={pinned}
          archived={archived}
          onClose={closeMenu}
          onOpenSession={(id) => void open(id)}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */

const HostMenu: FC<{
  menu: NonNullable<MenuState>;
  pinned: ReadonlySet<SessionId>;
  archived: ReadonlySet<SessionId>;
  onClose: () => void;
  onOpenSession: (id: string) => void;
}> = ({ menu, pinned, archived, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const target = menu.target;
  const sv = target.kind === "session" ? target.value : null;
  const wv = target.kind === "workspace" ? target.value : null;

  const item = (label: string, fn: () => void) => (
    <button
      type="button"
      role="menuitem"
      key={label}
      onClick={() => {
        onClose();
        fn();
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      ref={ref}
      role="menu"
      className="sa-workspace-menu"
      style={{ position: "fixed", left: menu.x, top: menu.y, zIndex: 90 }}
    >
      {sv ? (
        <>
          {item(
            workspaceT(pinned.has(sv!.sessionId as SessionId) ? "menu.unpinSession" : "menu.pinSession"),
            () =>
              pinned.has(sv!.sessionId as SessionId)
                ? void workspaceActions.unpinSession(sv!.sessionId)
                : void workspaceActions.pinSession(sv!.sessionId),
          )}
          {item(workspaceT("rename"), () =>
            renameStore.set({
              sessionId: sv!.sessionId as SessionId,
              currentTitle: (menu.target as { value: { displayTitle: string } }).value.displayTitle,
            }),
          )}
          {item(workspaceT("menu.fork"), () => void workspaceActions.forkSession(sv!.sessionId))}
          {item(workspaceT("menu.sessionId"), () => void workspaceActions.copySessionId(sv!.sessionId))}
          {archived.has(sv!.sessionId as SessionId)
            ? item(workspaceT("menu.unarchiveSession"), () =>
                void workspaceActions.unarchiveSession(sv!.sessionId),
              )
            : item(workspaceT("menu.archiveSession"), () =>
                void workspaceActions.archiveSession(
                  sv!.sessionId,
                  (menu.target as { value: { displayTitle: string } }).value.displayTitle,
                ),
              )}
          <SessionMenu
            target={menu.target}
            dismiss={onClose}
            renderSlot={() => null}
          />
        </>
      ) : (
        <>
          {item(workspaceT("rename"), () =>
            actionRequestStore.set({
              action: "rename",
              workspaceId: wv!.workspaceId as never,
              displayTitle: (sv ?? wv)!.displayTitle,
              storedTitle: (sv ?? wv)!.displayTitle,
            }),
          )}
          {item(workspaceT("menu.archiveAllSessions"), () =>
            void workspaceActions.archiveAllSessions(wv!.workspaceId),
          )}
          {item(workspaceT("delete.workspace"), () =>
            actionRequestStore.set({
              action: "delete",
              workspaceId: wv!.workspaceId as never,
              displayTitle: (sv ?? wv)!.displayTitle,
              storedTitle: (sv ?? wv)!.displayTitle,
            }),
          )}
        </>
      )}
    </div>
  );
};
