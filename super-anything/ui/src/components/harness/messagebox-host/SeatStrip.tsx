"use client";

// The composer model seat host: mounts the cloned DeepSeek-layout controls
// (messagebox model selection, agent-team toggle, agent-preset chip,
// permission select, plan chip) as ONE strip docked directly below the
// OpenUI composer, replicating alpha.4's InputBar row — left cluster:
// permission, plan, (agent-preset chip leading), right cluster: model
// select with the send action staying the library's own far-right button.
//
// The OpenUI AgentInterface exposes no composer toolbar slot, so the strip
// is portaled to immediately after the live message box: the welcome
// hero composer in the new-chat state, the thread composer otherwise
// (host seam; the clones are untouched).
//
// Bindings (all through the clones' own injected faces, wired the way the
// packages' own index/mount files wire them in alpha.4):
// - ModelSelect: directory over the merged catalog (see ./catalog.ts);
//   picks route to /api/config (langgraph lane) and mirror to a live
//   harness session; unroutable picks fail through the directory's own
//   error surface.
// - TeamModeToggle/Pane + TeamDisableConfirmation: verbatim mount.ts
//   wiring over remote.agentTeams.setEnabled; they render only when the
//   session's agentTeam projection exists (the clone's own rule).
// - AgentPresetSeat: the package's own AgentPresetSeatController over a
//   seam remote (agentPresets/list + select) and the thread's session
//   summary; picks stage for the next session or apply to a live blank
//   one — the controller's designed semantics.
// - PermissionSelect: catalog directory over the seam remote; select
//   submits through the session command writer exactly like the package's
//   index.ts (`/permission <preset>` via commands/execute).
// - PlanChip: exitPlanMode mirrors the plan package's index.ts
//   (`/plan off` via commands/execute).
import { useResourceNone } from "../resource-seam";
import {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useThread, useThreadList } from "@openuidev/react-ui";
import type { Context as ClientContext } from "@deepseek-ai/cordis";
import type {
  GlobalStandardProps,
  SessionMaybeStandardProps,
  SessionStandardProps,
} from "@deepseek-ai/dsh-client-ui-slots/client";
import {
  createSnapshotStore,
  type ObservableSnapshot,
  type SnapshotStore,
} from "./seam/store.ts";
import {
  developerToolsEnabledSnapshot,
  subscribeDeveloperTools,
} from "../trajectory-host/binding.ts";
import { ModelSelect } from "../messagebox/model-selection/src/client/ModelSelect.tsx";
import {
  TeamModeToggle,
  TeamModePane,
} from "../messagebox/agent-team/src/client/TeamModeToggle.tsx";
import {
  TeamDisableConfirmation,
  type TeamDisableRequest,
} from "../messagebox/agent-team/src/client/TeamDisableConfirmation.tsx";
import { AgentPresetSeat } from "../agent-preset/src/client/AgentPresetSeat.tsx";
import { AgentPresetSeatController } from "../agent-preset/src/client/seat-store.ts";
import { PermissionSelect } from "../permission-presets/src/client/PermissionSelect.tsx";
import { PermissionCatalogDirectory } from "../permission-presets/src/client/catalog.ts";
import { PlanChip } from "../plan/src/client/PlanModeControl.tsx";
import { WorkspaceSeat } from "./WorkspaceSeat.tsx";
import { useWorkspaces as useHostWorkspaces } from "../workspace-host/binding.tsx";
import type { ModelDirectory } from "../messagebox/model-selection/src/client/directory.ts";
import {
  createModelDirectory,
  createSeatSelectModel,
  SeatCatalog,
} from "./catalog.ts";
import { modelT, permissionT, planT, presetT, teamT } from "./locales.ts";
import { SEAT_TOKENS_CSS } from "./tokens.ts";
import { useSessionStatus as panelUseSessionStatus } from "../session-panel-host/binding.tsx";
import css from "./seat.module.css";

/* ------------------------------------------------------------------ */
/* Small host hooks over the seam stores.                              */
/* ------------------------------------------------------------------ */

type SelectorHook<T> = <S>(
  selector: (value: T) => S,
  eq?: (a: S, b: S) => boolean,
) => S;

function createSelectorHook<T>(source: ObservableSnapshot<T>): SelectorHook<T> {
  return function useSelector<S>(
    selector: (value: T) => S,
    eq?: (a: S, b: S) => boolean,
  ): S {
    const cache = useRef<{ input: T; output: S } | null>(null);
    return useSyncExternalStore(source.subscribe, () => {
      const input = source.getSnapshot();
      const hit = cache.current;
      if (hit && hit.input === input) return hit.output;
      const output = selector(input);
      if (hit && eq && eq(hit.output, output)) {
        cache.current = { input, output: hit.output };
        return hit.output;
      }
      cache.current = { input, output };
      return output;
    });
  };
}

type Projections = Record<string, unknown>;

function makeUseProjection(store: SnapshotStore<Projections>) {
  return function useProjection(
    key: string,
    selector?: (value: never) => unknown,
    eq?: (a: unknown, b: unknown) => boolean,
  ): unknown {
    const cache = useRef<{ input: unknown; output: unknown } | null>(null);
    return useSyncExternalStore(store.subscribe, () => {
      // A null map once crashed the whole chat view; remote.ts normalizes the
      // reply, and this read stays safe even if a null slips through again.
      const input = (store.getSnapshot() ?? {})[key];
      if (selector === undefined) return input;
      const hit = cache.current;
      if (hit && hit.input === input) return hit.output;
      const output = selector(input as never);
      if (hit && eq && eq(hit.output, output)) {
        cache.current = { input, output: hit.output };
        return hit.output;
      }
      cache.current = { input, output };
      return output;
    });
  };
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const useMobile = (): boolean => false;

function DocumentPortal({ children }: { children?: ReactNode }) {
  return createPortal(children, document.body);
}
const useDocumentPortal = (): typeof DocumentPortal => DocumentPortal;

/* Inert standard-kit members. The renderer's kit contract merges the
 * conversation/input/workspace hooks into every session slot's props;
 * the seat components hosted here never call them (only conversation
 * views do), so they are supplied over an empty snapshot — the same
 * treatment trajectory-host/binding.ts gives its unavailable input
 * actions. The input actions throw if ever invoked: no silent no-ops. */
const INERT_SNAPSHOT: unknown = {};
const inertSource = {
  getSnapshot: () => INERT_SNAPSHOT,
  subscribe: () => () => undefined,
};
const inertUseConversation = createSelectorHook(inertSource as never);
const inertUseInput = createSelectorHook(inertSource as never);
const inertUseWorkspaces = createSelectorHook(inertSource as never);
const inertUseTrajectory = createSelectorHook(inertSource as never);
function unavailableInputAction(): never {
  throw new Error("composer input actions are not hosted on the seat strip");
}
const inertInputActions = {
  insertQuote: unavailableInputAction,
  captureInsertion: unavailableInputAction,
  insertText: unavailableInputAction,
  setDraft: unavailableInputAction,
  persistDraft: unavailableInputAction,
  addAttachments: unavailableInputAction,
  removeAttachment: unavailableInputAction,
  pruneAttachments: unavailableInputAction,
  submit: unavailableInputAction,
};

const RETAIN_INFO = { retainedBy: { mainView: 1 } };

/* ------------------------------------------------------------------ */
/* The strip.                                                          */
/* ------------------------------------------------------------------ */

/**
 * @param children - chat status and token widgets shown as a second row under the
 *   composer controls; they render inside AgentInterface, so the chat store reaches them.
 */
export default function SeatStrip({ children }: { children?: ReactNode } = {}) {
  const threadId = useThreadList((s) => s.selectedThreadId) as string | null;
  const messages = useThread((s) => s.messages) as Array<{ role?: string }>;
  const isRunning = useThread((s) => s.isRunning) as boolean;
  const started = useMemo(
    () => messages.some((m) => m.role === "user"),
    [messages],
  );

  const [sessionId, setSessionId] = useState<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  sessionIdRef.current = sessionId;

  /* One shared seat catalog (clone ModelCatalogDirectory inside). */
  const seatCatalogRef = useRef<SeatCatalog | null>(null);
  if (seatCatalogRef.current === null) seatCatalogRef.current = new SeatCatalog();
  const seatCatalog = seatCatalogRef.current;
  const remote = seatCatalog.remote;

  /* Session resolution — the removed picker's own route: the harness
   * session behind the active thread, once a user message was stored. */
  useEffect(() => {
    setSessionId(null);
    if (!threadId || !started || isRunning) return;
    let live = true;
    fetch(
      `/api/harness/studio-session?threadId=${encodeURIComponent(threadId)}`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (live && j?.sessionId) setSessionId(j.sessionId as string);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [threadId, started, isRunning]);

  /* Projections feed for the current session. */
  const projectionsRef = useRef<SnapshotStore<Projections> | null>(null);
  if (projectionsRef.current === null) {
    projectionsRef.current = createSnapshotStore<Projections>({});
  }
  const projectionsStore = projectionsRef.current;

  const presetControllerRef = useRef<{
    key: string;
    controller: AgentPresetSeatController;
  } | null>(null);

  const refreshProjections = useCallback(async () => {
    const sid = sessionIdRef.current;
    if (!sid) return;
    const result = await remote.session.projections(sid);
    if (result.ok && sessionIdRef.current === sid) {
      projectionsStore.set(result.value);
      // A staged preset applies when its session appears (the controller's
      // own list-change applier role).
      void presetControllerRef.current?.controller.apply().catch(() => undefined);
    }
  }, [projectionsStore, remote]);

  useEffect(() => {
    projectionsStore.set({});
    if (!sessionId) return;
    void refreshProjections();
    const iv = setInterval(() => void refreshProjections(), 8000);
    return () => clearInterval(iv);
  }, [sessionId, projectionsStore, refreshProjections]);

  /* The model directory's projected-selection feed: the live session's
   * modelSelection projection when there is one, otherwise the selection
   * /api/config currently serves (so the trigger always names the model
   * that will answer the next turn). */
  const projectedRef = useRef<SnapshotStore<unknown> | null>(null);
  if (projectedRef.current === null) {
    projectedRef.current = createSnapshotStore<unknown>(undefined);
  }
  const projectedStore = projectedRef.current;

  const refreshProjected = useCallback(async () => {
    // The langgraph lane serves whatever /api/config names; a live
    // session's recorded selection can be stale after a seat pick (the
    // pick POSTs config and only best-effort mirrors the session), which
    // made the trigger snap back to the old model. Config is truth here.
    const cfg = await seatCatalog.currentConfig(true).catch(() => null);
    const isLanggraphLane =
      cfg !== null && (cfg as { backend?: string }).backend === "langgraph";
    const projections = projectionsStore.getSnapshot();
    if (!isLanggraphLane && sessionIdRef.current && projections.modelSelection !== undefined) {
      projectedStore.set(projections.modelSelection);
      return;
    }
    const selection = await seatCatalog.currentSelection();
    projectedStore.set(
      selection !== undefined
        ? { lastUsed: null, next: selection }
        : { lastUsed: null },
    );
  }, [projectionsStore, projectedStore, seatCatalog]);

  useEffect(() => {
    void refreshProjected();
    const unsub = projectionsStore.subscribe(() => void refreshProjected());
    const iv = setInterval(() => void refreshProjected(), 15000);
    return () => {
      unsub();
      clearInterval(iv);
    };
  }, [projectionsStore, refreshProjected]);

  const refresh = useCallback(() => {
    void refreshProjections();
    void refreshProjected();
  }, [refreshProjections, refreshProjected]);

  /* Per-thread clone ModelDirectory (rebuilt when the session changes). */
  const selectModelRef = useRef(
    createSeatSelectModel({
      seatCatalog,
      getSessionId: () => sessionIdRef.current,
      refresh,
    }),
  );
  const dirKey = sessionId ?? threadId ?? "new-thread";
  const modelDirectoryRef = useRef<{ key: string; directory: ModelDirectory } | null>(
    null,
  );
  if (modelDirectoryRef.current?.key !== dirKey) {
    modelDirectoryRef.current = {
      key: dirKey,
      directory: createModelDirectory({
        seatCatalog,
        sessionId: dirKey,
        projected: projectedStore,
        isBlank: () =>
          (projectionsStore.getSnapshot().sessionListMetadata as
            | { blank?: boolean }
            | undefined)?.blank === true,
        selectModel: selectModelRef.current,
      }),
    };
  }
  const modelDirectory = modelDirectoryRef.current.directory;

  useEffect(() => {
    void modelDirectory.load().catch(() => undefined);
  }, [modelDirectory]);

  /* Per-thread agent-preset seat controller (the package's own). */
  if (presetControllerRef.current?.key !== dirKey) {
    presetControllerRef.current = {
      key: dirKey,
      controller: new AgentPresetSeatController(
        { remote } as unknown as ClientContext,
        () => {
          const sid = sessionIdRef.current;
          if (!sid) return undefined;
          return {
            id: sid,
            blank:
              (projectionsStore.getSnapshot().sessionListMetadata as
                | { blank?: boolean }
                | undefined)?.blank === true,
            projectionValues: projectionsStore.getSnapshot(),
          };
        },
      ),
    };
  }
  const presetController = presetControllerRef.current.controller;

  /* Permission catalog directory (process-shared, the clone's own). */
  const permissionRef = useRef<{
    directory: PermissionCatalogDirectory;
    useCatalog: SelectorHook<{ value: unknown }>;
  } | null>(null);
  if (permissionRef.current === null) {
    const generation = createSnapshotStore<{ id: number } | null>({ id: 1 });
    const directory = new PermissionCatalogDirectory({
      get: (name: string) =>
        name === "connection" ? { generation } : undefined,
      remote,
    } as unknown as ClientContext);
    permissionRef.current = {
      directory,
      useCatalog: createSelectorHook(
        directory.store as unknown as ObservableSnapshot<{ value: unknown }>,
      ),
    };
  }
  const permissionDirectory = permissionRef.current.directory;
  const usePermissionCatalog = permissionRef.current.useCatalog;

  /* Team disable-confirmation request store (mount.ts wiring, verbatim). */
  const disableRequestRef = useRef<SnapshotStore<TeamDisableRequest | null> | null>(
    null,
  );
  if (disableRequestRef.current === null) {
    disableRequestRef.current =
      createSnapshotStore<TeamDisableRequest | null>(null);
  }
  const disableRequest = disableRequestRef.current;
  const useDisableRequest = useMemo(
    () => createSelectorHook(disableRequest),
    [disableRequest],
  );

  const selectTeamMode = useCallback(
    async (enabled: boolean): Promise<string | null> => {
      const sid = sessionIdRef.current;
      if (!sid) return "this session is not materialized yet";
      const result = await remote.agentTeams.setEnabled(sid, enabled);
      if (result.ok) void refreshProjections();
      return result.ok ? null : result.error.message;
    },
    [remote, refreshProjections],
  );

  /* Standard session hooks over the projections feed. */
  const useProjection = useMemo(
    () => makeUseProjection(projectionsStore),
    [projectionsStore],
  );
  const useSession = useCallback(
    (selector: (snapshot: never) => unknown) =>
      selector({ subagent: null } as never),
    [],
  );
  const useSessions = useCallback(
    (selector: (state: never) => unknown) =>
      selector({
        ids: sessionId ? [sessionId] : [],
        byId: sessionId
          ? { [sessionId]: { id: sessionId, origin: undefined } }
          : {},
        phase: "ready",
        projectionsBySession: {},
      } as never),
    [sessionId],
  );
  const retainStoreRef = useRef<SnapshotStore<typeof RETAIN_INFO> | null>(null);
  if (retainStoreRef.current === null) {
    retainStoreRef.current = createSnapshotStore(RETAIN_INFO);
  }
  const useSessionRetainInfo = useMemo(
    () => createSelectorHook(retainStoreRef.current!),
    [],
  );
  /* Access in this single-user local host is unconditional — the same
   * answer trajectory-host/binding.ts gives (no per-endpoint grants). */
  const useAccess = useCallback((_action?: unknown) => true, []);
  const useSessionAccess = useCallback(
    (_sid?: unknown, _action?: unknown) => true,
    [],
  );
  /* The full standard kits, merged exactly as alpha.4's renderer merges
   * them (owner props + standard kit) for every hosted seat component. */
  const sessionKit: SessionStandardProps = {
    useSession: useSession as never,
    sessionId: (sessionId ?? "") as never,
    useProjection: useProjection as never,
    useAccess: useAccess as never,
    useConversation: inertUseConversation as never,
    useInput: inertUseInput as never,
    inputActions: inertInputActions as never,
    useTrajectory: inertUseTrajectory as never,
    useMobile,
    useMediaQuery,
    useDocumentPortal,
  };
  const maybeKit: SessionMaybeStandardProps = {
    useSession: useSession as never,
    sessionId: (sessionId ?? undefined) as never,
    useProjection: useProjection as never,
    useAccess: useAccess as never,
    useConversation: inertUseConversation as never,
    useInput: inertUseInput as never,
    inputActions: inertInputActions as never,
    useMobile,
    useMediaQuery,
    useDocumentPortal,
  };
  const globalKit: GlobalStandardProps = {
    useSessions: useSessions as never,
    useSessionRetainInfo: useSessionRetainInfo as never,
    useSessionAccess: useSessionAccess as never,
    useWorkspaces: useHostWorkspaces as never,
    useSessionStatus: panelUseSessionStatus as never,
    usePanelInfo: (undefined as unknown) as never,
    useContextMenu: (undefined as unknown) as never,
    useContextMenuOpener: (undefined as unknown) as never,
    useWorkspaceAccess: (undefined as unknown) as never,
    useResource: useResourceNone,
    useDocumentPortal,
    useMobile,
    useMediaQuery,
  };
  const developerToolsSource = useMemo<ObservableSnapshot<boolean>>(
    () => ({
      getSnapshot: developerToolsEnabledSnapshot,
      subscribe: subscribeDeveloperTools,
    }),
    [],
  );
  const useDeveloperTools = useMemo(
    () => createSelectorHook(developerToolsSource),
    [developerToolsSource],
  );
  const useAgentPresetSeat = useMemo(
    () => createSelectorHook(presetController.store),
    [presetController],
  );

  /* ModelSelect slot contributions (alpha.4's renderer merges owner +
   * standard kit; the label slot has no contribution in this host). */
  const renderSlot = useCallback(
    (name: string, a: unknown, b?: unknown): ReactNode => {
      if (name === "conversation.input.model.options") {
        const controls = a as Record<string, unknown>;
        return createElement(TeamModeToggle as never, {
          ...controls,
          sessionId: sessionId ?? "",
          useSession,
          useSessions,
          useProjection,
          t: teamT,
        });
      }
      if (name === "conversation.input.model.pane") {
        const paneRef = a as { key: string };
        const controls = b as Record<string, unknown>;
        if (paneRef?.key !== "agent-team") return null;
        return createElement(TeamModePane as never, {
          ...controls,
          sessionId: sessionId ?? "",
          useSession,
          useSessions,
          useProjection,
          selectTeamMode,
          requestDisableConfirmation: () => {
            const sid = sessionIdRef.current;
            if (sid) disableRequest.set({ sessionId: sid });
          },
          t: teamT,
        });
      }
      // No contribution for this slot (the model label among them): render the caller's
      // fallback, as DSH's renderSlot does. Returning null blanked every model name in the
      // picker and the picker button's own label.
      if (b !== null && typeof b === "object" && "fallback" in b) {
        return (b as { fallback?: ReactNode }).fallback ?? null;
      }
      return null;
    },
    [sessionId, useSession, useSessions, useProjection, selectTeamMode, disableRequest],
  );

  const permissionSelect = useCallback(
    async (preset: string): Promise<boolean> => {
      const sid = sessionIdRef.current;
      if (!sid) throw new Error("this session is not materialized yet");
      const result = await remote.commands.execute(
        sid,
        `/permission ${preset}`,
        [],
      );
      if (!result.ok) {
        throw new Error(
          `permission switch failed: ${result.error.code}: ${result.error.message}`,
        );
      }
      if (result.value === undefined || !result.value.matched) {
        throw new Error("the host offers no /permission command");
      }
      void refreshProjections();
      return true;
    },
    [remote, refreshProjections],
  );

  const exitPlanMode = useCallback(async (): Promise<string | null> => {
    const sid = sessionIdRef.current;
    if (!sid) return "this session is not materialized yet";
    const result = await remote.commands.execute(sid, "/plan off", []);
    if (!result.ok) return `${result.error.message} (${result.error.code})`;
    if (result.value === undefined) return "unknown command: /plan off";
    void refreshProjections();
    return null;
  }, [remote, refreshProjections]);

  /* Portal the strip in directly below the message box, whichever of
   * the library's two boxes is live. The welcome (new-chat) state shows
   * the hero composer (.openui-agent-desktop-welcome-composer, inside
   * its __desktop-composer wrapper) while the thread composer sits
   * display:none in the bottom slot: anchoring to the thread composer
   * alone stranded the strip in that hidden slot. The welcome screen is
   * a grid whose rows are header, composer wrapper and starters; a host
   * placed beside the wrapper became an extra grid row under the
   * starters. So in the welcome state the host goes inside the wrapper,
   * after the composer, and tokens.ts stacks that wrapper as a column;
   * in the thread state it goes right after .openui-agent-thread-composer
   * in the composer slot. The observer stays connected for the strip's
   * lifetime: the two states swap subtrees, so the host relocates
   * whenever the live box changes. place() is idempotent (a relocation
   * re-triggers the observer once and the re-check then no-ops) and it
   * re-inserts the host if a library re-render drops it. In the thread
   * state the host carries data-anchor="thread" and takes the composer's
   * own box (tokens.ts), because the slot spans the full panel width
   * while the composer is a centred column. */
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const el = document.createElement("div");
    el.className = "sa-seat-strip-host";
    let placed = false;
    const place = (): void => {
      let after: HTMLElement | null = null;
      let anchor = "thread";
      const welcomeComposer = document.querySelector<HTMLElement>(
        ".openui-agent-desktop-welcome-composer",
      );
      if (welcomeComposer && welcomeComposer.getClientRects().length > 0) {
        after = welcomeComposer;
        anchor = "welcome";
      } else {
        after = document.querySelector<HTMLElement>(
          ".openui-agent-thread-composer",
        );
      }
      if (!after?.parentElement) return;
      if (el.dataset.anchor !== anchor) el.dataset.anchor = anchor;
      if (
        el.parentElement !== after.parentElement ||
        el.previousSibling !== after
      ) {
        after.after(el);
      }
      if (!placed) {
        placed = true;
        setPortalEl(el);
      }
    };
    place();
    const observer = new MutationObserver(place);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      el.remove();
      setPortalEl(null);
    };
  }, []);

  if (!portalEl) return null;

  const locked = isRunning;
  const strip = (
    <div className={css.strip} data-composer-card>
      <style>{SEAT_TOKENS_CSS}</style>
      <div className={css.left}>
        <PermissionSelect
          {...sessionKit}
          {...globalKit}
          locked={locked}
          select={permissionSelect}
          usePermissionCatalog={usePermissionCatalog as never}
          t={permissionT as never}
        />
        <PlanChip
          {...sessionKit}
          {...globalKit}
          locked={locked}
          exitPlanMode={exitPlanMode}
          t={planT as never}
        />
        <AgentPresetSeat
          {...maybeKit}
          {...globalKit}
          sessionId={(sessionId ?? undefined) as never}
          useSessionRetainInfo={useSessionRetainInfo as never}
          load={() => presetController.load()}
          select={async (id: string) => {
            const outcome = await presetController.select(id);
            return outcome.kind === "refused" ? outcome.reason : undefined;
          }}
          dismissRefusal={(error) => presetController.dismissRefusal(error)}
          introduced={() => presetController.introduced()}
          useAgentPresetSeat={useAgentPresetSeat as never}
          useDeveloperTools={useDeveloperTools as never}
          useMediaQuery={useMediaQuery}
          t={presetT as never}
        />
        <WorkspaceSeat />
      </div>
      <div className={css.right}>
        <ModelSelect
          locked={locked}
          available
          directory={modelDirectory.store}
          load={() => {
            void modelDirectory.load().catch(() => undefined);
          }}
          select={(selection) => modelDirectory.select(selection)}
          resolveText={(text) =>
            typeof text === "string"
              ? text
              : (text as Record<string, string>).en ??
                Object.values(text as Record<string, string>)[0] ??
                ""
          }
          t={modelT as never}
          renderSlot={renderSlot as never}
          useMobile={useMobile}
          useDocumentPortal={useDocumentPortal}
        />
      </div>
      <TeamDisableConfirmation
        {...globalKit}
        useDisableRequest={useDisableRequest as never}
        cancelDisable={(sid: string) => {
          if (disableRequest.getSnapshot()?.sessionId === sid) {
            disableRequest.set(null);
          }
        }}
        disableTeam={(sid: string) => selectTeamModeFor(sid, false)}
        t={teamT as never}
      />
    </div>
  );

  async function selectTeamModeFor(
    sid: string,
    enabled: boolean,
  ): Promise<string | null> {
    const result = await remote.agentTeams.setEnabled(sid, enabled);
    if (result.ok) void refreshProjections();
    return result.ok ? null : result.error.message;
  }

  return createPortal(
    <>
      {strip}
      {children ? <div className="sa-composer-status">{children}</div> : null}
    </>,
    portalEl,
  );
}
