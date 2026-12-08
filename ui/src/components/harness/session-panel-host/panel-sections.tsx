"use client";
/**
 * Session-panel stage-2 sections (Agent AP, 2026-12-08): hosts the
 * cloned Subagents section (ui-subagent, alpha.4 panel order 200) and
 * the cloned TeamBoard (ui-agent-team, alpha.4 panel order 250) inside
 * the app's Session tools panel, in that relative order.
 *
 * The clones render unmodified; every prop comes from the host binding
 * (session-panel-host/binding.tsx) fed by the gateway's own session
 * list/projections. Where alpha.4 opens a child Session in the main
 * conversation (openChild) or the right sidebar (openChildAside), this
 * app's Session panel is the side surface: both actions drill the
 * panel's viewed Session into the child, with a host back-bar — the
 * binding gap is recorded in the stage-2 report. When a Session has no
 * subagents / team mode is off, the clones render null by their own
 * design and the host shows one factual muted line instead — no roster
 * or board is ever fabricated.
 */
import { useResourceNone } from "../resource-seam";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { SessionId } from "@deepseek-ai/dsh-session/types";
import type {
  GlobalStandardProps,
  SessionStandardProps,
} from "../trajectory/contract/slots.d.ts";
import type {
  PanelDetailsProps,
  PanelFoldProps,
} from "@deepseek-ai/dsh-client-ui-session-panel/client";
import { StateDot } from "@deepseek-ai/dsh-client-ui-primitives/client";
import { SubagentsSection } from "../subagent/src/client/SubagentsSection.tsx";
import {
  createSubagentsSectionStore,
  type SubagentsSectionState,
} from "../subagent/src/client/subagents-store.ts";
import type { SubagentCatalogInjected } from "../subagent/src/client/SubagentCatalog.tsx";
import { TeamBoard } from "../agent-team/src/client/TeamBoard.tsx";
import {
  createTeamBoardStore,
  type TeamBoardState,
} from "../agent-team/src/client/team-board-store.ts";
import type {
  EngineStoreInstance,
  SnapshotSelectorHook,
} from "../messagebox-host/seam/store.ts";
import { SEAT_TOKENS_CSS } from "../messagebox-host/tokens.ts";
import { subagentT, teamBoardT } from "../messagebox-host/locales.ts";
import { ICON_SPRITE_HTML } from "../right/guide/sprite.ts";
import {
  preparePanelCatalog,
  refreshPanelProjection,
  useDocumentPortal,
  useMobile,
  useMediaQuery,
  usePanelSessionAccess,
  useProjectionFor,
  useSessionRetainInfo,
  useSessions,
  useSessionStatus,
  usePanelListState,
  selectorHookFor,
} from "./binding";

/* The clones' own store handles (declared in their store modules). */
const subagentsStoreHandle = createSubagentsSectionStore();
const teamStoreHandle = createTeamBoardStore();

type AnyStoreInstance = EngineStoreInstance<
  SubagentsSectionState | TeamBoardState,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>;
type StoreSeat = {
  useStore: SnapshotSelectorHook<SubagentsSectionState | TeamBoardState>;
  actions: AnyStoreInstance["actions"];
};
const storeCache = new Map<string, StoreSeat>();
function storeFor(
  handle: typeof subagentsStoreHandle | typeof teamStoreHandle,
  kind: string,
  sessionId: string,
): StoreSeat {
  const key = `${kind}:${sessionId}`;
  let seat = storeCache.get(key);
  if (seat === undefined) {
    const instance = handle.create(sessionId) as AnyStoreInstance;
    seat = {
      useStore: selectorHookFor(instance) as StoreSeat["useStore"],
      actions: instance.actions,
    };
    storeCache.set(key, seat);
  }
  return seat;
}

/** Inert kit members the two surfaces never call (seat-host pattern). */
const inertHook = (() => undefined) as never;
const inertActions = {} as never;

/**
 * The panel's factory seats: the row hover-card details and the list
 * fold control, rendered with the primitives the clones' own CSS
 * expects. Content is entirely the clones' own props.
 */
function renderPanelFactorySlot(name: string, props: unknown): ReactNode {
  if (name === "conversation.session.panel.details") {
    const details = props as PanelDetailsProps;
    return (
      <div data-panel-details="" style={{ display: "grid", gap: 2, maxWidth: 320 }}>
        {details.title !== undefined && <strong>{details.title}</strong>}
        {details.lines?.map((line, index) => (
          <span key={index} style={{ opacity: 0.75 }}>{line}</span>
        ))}
        {details.status !== undefined && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <StateDot state={details.status.state} />
            {details.status.label}
          </span>
        )}
        {details.facts !== undefined && details.facts.length > 0 && (
          <span style={{ opacity: 0.75 }}>
            {details.facts.map((fact) => fact.label).join(" · ")}
          </span>
        )}
      </div>
    );
  }
  if (name === "conversation.session.panel.fold") {
    const fold = props as PanelFoldProps;
    return (
      <button
        type="button"
        aria-label={fold.name}
        aria-expanded={fold.expanded}
        onClick={fold.onToggle}
        style={{
          background: "none",
          border: "none",
          color: "inherit",
          cursor: "pointer",
          font: "inherit",
          padding: 0,
          textAlign: "left",
        }}
      >
        {fold.label}
      </button>
    );
  }
  return null;
}

function usePanelKits(current: SessionId | null) {
  const useProjection = useProjectionFor(current);
  const sessionKit: SessionStandardProps = {
    useSession: inertHook,
    sessionId: (current ?? "") as never,
    useProjection: useProjection as never,
    useAccess: () => true,
    useConversation: inertHook,
    useInput: inertHook,
    inputActions: inertActions,
    useTrajectory: inertHook,
    useMobile,
    useMediaQuery,
    useDocumentPortal,
  };
  const globalKit: GlobalStandardProps = {
    useSessions: useSessions as never,
    useSessionRetainInfo: useSessionRetainInfo as never,
    useSessionAccess: usePanelSessionAccess as never,
    useWorkspaces: inertHook,
    useSessionStatus: useSessionStatus as never,
    usePanelInfo: (undefined as unknown) as never,
    useContextMenu: (undefined as unknown) as never,
    useContextMenuOpener: (undefined as unknown) as never,
    useWorkspaceAccess: (undefined as unknown) as never,
    useResource: useResourceNone,
    useDocumentPortal,
    useMobile,
    useMediaQuery,
  };
  return { sessionKit, globalKit };
}

function PanelChrome() {
  return (
    <>
      <style>{SEAT_TOKENS_CSS}</style>
      <svg
        aria-hidden="true"
        style={{ display: "none" }}
        dangerouslySetInnerHTML={{ __html: ICON_SPRITE_HTML }}
      />
    </>
  );
}

/** Subagents section (alpha.4 panel order 200). */
export function SubagentsPanelSection({ sessionId }: { sessionId: string | null }) {
  const [viewId, setViewId] = useState<string | null>(null);
  useEffect(() => setViewId(null), [sessionId]);
  const current = (viewId ?? sessionId) as SessionId | null;
  const { sessionKit, globalKit } = usePanelKits(current);
  const catalogState = usePanelListState((state) =>
    current === null
      ? undefined
      : {
          entries:
            state.projectionsBySession[current as SessionId]?.values
              .subagentCatalog?.length ?? 0,
          phase: state.phase,
          snapshot: state.projectionsBySession[current as SessionId]?.state,
        },
  );
  const injected = useMemo<SubagentCatalogInjected>(
    () => ({
      openChild: (address) => setViewId(address.childSessionId),
      openChildAside: (address) => setViewId(address.childSessionId),
      refreshProjection: (id) => {
        void refreshPanelProjection(id);
      },
      prepareCatalog: (id) => preparePanelCatalog(id),
    }),
    [],
  );
  if (sessionId === null || current === null) {
    return <div className="sa-hmuted">No session for the selected thread.</div>;
  }
  const store = storeFor(subagentsStoreHandle, "subagents", current);
  const sectionShows =
    catalogState?.snapshot === "error" || (catalogState?.entries ?? 0) > 0;
  return (
    <div data-session-panel-section="subagents">
      <PanelChrome />
      {viewId !== null && viewId !== sessionId && (
        <div className="sa-hrow" style={{ marginBottom: 8 }}>
          <span className="sa-hmuted">
            Viewing subagent session <code>{viewId}</code>
          </span>
          <button className="sa-btn sa-btn-ghost" onClick={() => setViewId(null)}>
            Back to parent session
          </button>
        </div>
      )}
      <SubagentsSection
        {...sessionKit}
        {...globalKit}
        presentation="docked"
        dismissOverlay={() => {}}
        useStore={store.useStore as never}
        actions={store.actions as never}
        {...injected}
        renderFactorySlot={renderPanelFactorySlot as never}
        t={subagentT as never}
      />
      {!sectionShows && (
        <div className="sa-hmuted">
          {catalogState === undefined || catalogState.phase === "pending"
            ? "Loading subagents…"
            : "No subagents recorded for this session."}
        </div>
      )}
    </div>
  );
}

/** Shared tasks / Agent Team board (alpha.4 panel order 250). */
export function SharedTasksPanelSection({ sessionId }: { sessionId: string | null }) {
  const { sessionKit, globalKit } = usePanelKits(sessionId as SessionId | null);
  const teamState = usePanelListState((state) =>
    sessionId === null
      ? undefined
      : state.projectionsBySession[sessionId as SessionId]?.values.agentTeam,
  );
  if (sessionId === null) {
    return <div className="sa-hmuted">No session for the selected thread.</div>;
  }
  const store = storeFor(teamStoreHandle, "team", sessionId);
  const enabled = teamState?.enabled === true;
  const taskCount = teamState?.tasks?.length ?? 0;
  return (
    <div data-session-panel-section="shared-tasks">
      <PanelChrome />
      <TeamBoard
        {...sessionKit}
        {...globalKit}
        presentation="docked"
        dismissOverlay={() => {}}
        useStore={store.useStore as never}
        actions={store.actions as never}
        renderFactorySlot={renderPanelFactorySlot as never}
        t={teamBoardT as never}
      />
      {!enabled && (
        <div className="sa-hmuted">
          Team mode is off for this session. Enable it from the composer’s
          Team toggle to share tasks across subagents.
        </div>
      )}
      {enabled && taskCount === 0 && (
        <div className="sa-hmuted">Team mode is on; no shared tasks yet.</div>
      )}
    </div>
  );
}
