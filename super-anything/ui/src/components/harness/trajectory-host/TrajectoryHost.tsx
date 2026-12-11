"use client";
// Host chrome for the cloned Trajectory view: the conversation view tab
// strip (Chat first, Trajectory second — alpha.4 conversation.view order
// 10), the Developer Tools gate on the Trajectory tab, the session bridge
// that carries the selected thread's harness Session id out of the chat
// provider, and the pane that mounts the cloned TrajectoryView with the
// adapter binding's props (trajectory-host/binding.ts).
//
// The pane also carries its own chrome, for two structural reasons:
// - the tab strip above lives inside the chat wrapper, and the page hides
//   that wrapper while this pane is selected — so the strip's Chat tab
//   cannot be the way back. The pane header below (PaneHead) is the exit
//   that is always on screen while the pane is.
// - the Timeline's task list (TodoTimeline) is the harness's own task
//   creator surface: the `todos` projection of the bound Session, rendered
//   by the copied TodoPanel. It sits above the event trajectory.
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { TrajectoryView } from "../trajectory/client/TrajectoryView.tsx";
import { useStudioSessionId } from "../useStudioSession";
import {
  createSource, refreshSessionList, selectorHook, trajectoryBinding,
  trajectoryDurationStore, trajectoryGlobalProps, trajectoryStringWrappingStore,
  trajectoryT, useDeveloperToolsEnabled,
} from "./binding.ts";
import { TRAJECTORY_PANE_CSS, TRAJECTORY_TOKENS_CSS } from "./tokens.ts";
import { TodoTimeline } from "./TodoTimeline.tsx";
import type {
  ConversationFocus,
  ConversationViewRequest,
} from "../trajectory/contract/conversation.d.ts";

export type ConvTab = "chat" | "trajectory";

const convTabSource = createSource<ConvTab>("chat");
const sessionSource = createSource<string | null>(null);

export function showTrajectoryTab(): void {
  convTabSource.set("trajectory");
}

export function showChatTab(): void {
  convTabSource.set("chat");
}

/* One-shot focus requests addressed to the Trajectory view — the host side
 * of alpha.4's ConversationStore.viewRequest. inspectCall / inspectRequest /
 * openView are the ConvViewOwnerProps producers: they select the view and
 * record the focus; the view consumes it and acknowledges via
 * completeViewRequest. */
let viewRequest: ConversationViewRequest | null = null;
const viewRequestListeners = new Set<() => void>();

function setViewRequest(next: ConversationViewRequest | null): void {
  if (viewRequest === next) return;
  viewRequest = next;
  viewRequestListeners.forEach((listener) => listener());
}

function useViewRequest(): ConversationViewRequest | null {
  return useSyncExternalStore(
    (listener) => {
      viewRequestListeners.add(listener);
      return () => {
        viewRequestListeners.delete(listener);
      };
    },
    () => viewRequest,
    () => null,
  );
}

function inspectCall(callId: string): void {
  showTrajectoryTab();
  setViewRequest({ view: "trajectory", focus: { kind: "tool-call", callId } });
}

function inspectRequest(turn: number, step: number): void {
  showTrajectoryTab();
  setViewRequest({ view: "trajectory", focus: { kind: "request", turn, step } });
}

function openView(view: string, focus: ConversationFocus): void {
  if (view === "trajectory") {
    showTrajectoryTab();
    setViewRequest({ view, focus });
  } else if (view === "chat") {
    showChatTab();
  }
}

export function useConvTab(): readonly [ConvTab, (tab: ConvTab) => void] {
  const tab = useSyncExternalStore(
    convTabSource.subscribe,
    convTabSource.getSnapshot,
    convTabSource.getSnapshot,
  );
  return [tab, (next: ConvTab) => convTabSource.set(next)] as const;
}

function useBridgedSessionId(): string | null {
  return useSyncExternalStore(
    sessionSource.subscribe,
    sessionSource.getSnapshot,
    sessionSource.getSnapshot,
  );
}

/**
 * Rendered inside AgentInterface (the chat provider): resolves the selected
 * thread's harness Session id and publishes it to the page-level host.
 * Renders nothing.
 */
export function TrajectorySessionBridge(): null {
  const { sessionId } = useStudioSessionId();
  useEffect(() => {
    sessionSource.set(sessionId);
  }, [sessionId]);
  return null;
}

/**
 * The conversation/session header tab strip: Chat, then Trajectory
 * (alpha.4 conversation.view order 10). The Trajectory tab exists only
 * while Developer Tools is enabled — the original's gate, read live from
 * the harness `ui-settings` namespace (see binding.ts).
 */
export function ConversationViewTabs() {
  const [tab, setTab] = useConvTab();
  const developerTools = useDeveloperToolsEnabled();
  return (
    <div className="sa-conv-tabs" role="tablist" aria-label="Conversation views">
      <button
        type="button"
        role="tab"
        className={`sa-conv-tab ${tab === "chat" ? "is-active" : ""}`}
        aria-selected={tab === "chat"}
        onClick={() => setTab("chat")}
      >
        Chat
      </button>
      {developerTools ? (
        <button
          type="button"
          role="tab"
          className={`sa-conv-tab ${tab === "trajectory" ? "is-active" : ""}`}
          aria-selected={tab === "trajectory"}
          onClick={() => setTab("trajectory")}
        >
          {trajectoryT("view.trajectory")}
        </button>
      ) : null}
    </div>
  );
}

/**
 * The pane's own header: the view title and the return-to-chat control.
 * It is rendered in every pane state because it is the one exit that is
 * always on screen — the tab strip that also offers Chat sits inside the
 * chat wrapper, which the page hides (display:none) while this pane is
 * selected, and every other navigation control (panel close, the view
 * switch) reveals this pane again rather than resetting it.
 */
function PaneHead() {
  return (
    <div className="sa-traj-pane-head">
      <span className="sa-traj-pane-title">{trajectoryT("view.trajectory")}</span>
      <button
        type="button"
        className="sa-traj-back"
        onClick={() => showChatTab()}
      >
        ← Chat
      </button>
    </div>
  );
}

/**
 * The Trajectory pane: replaces the conversation pane content while the
 * Trajectory tab is selected (the chat interface stays mounted, hidden,
 * so its state and streams survive the switch).
 */
export function TrajectoryHost() {
  const sessionId = useBridgedSessionId();
  const pendingViewRequest = useViewRequest();
  const binding = useMemo(
    () => (sessionId === null ? null : trajectoryBinding(sessionId)),
    [sessionId],
  );
  useEffect(() => {
    binding?.open();
    void refreshSessionList();
  }, [binding]);

  const useSession = useMemo(
    () => (binding === null ? null : selectorHook(binding.session)),
    [binding],
  );
  const useTrajectory = useMemo(
    () => (binding === null ? null : selectorHook(binding.trajectory)),
    [binding],
  );
  const useDuration = useMemo(() => selectorHook(trajectoryDurationStore), []);

  if (binding === null || useSession === null || useTrajectory === null) {
    return (
      <div className="sa-traj-pane">
        <style>{TRAJECTORY_TOKENS_CSS + TRAJECTORY_PANE_CSS}</style>
        <PaneHead />
        <div className="sa-traj-empty">
          No harness session for this thread yet — send a message first, then
          its trajectory will appear here.
        </div>
      </div>
    );
  }

  return (
    <div className="sa-traj-pane">
      <style>{TRAJECTORY_TOKENS_CSS + TRAJECTORY_PANE_CSS}</style>
      <PaneHead />
      {sessionId !== null ? <TodoTimeline sessionId={sessionId} /> : null}
      <TrajectoryView
        useSession={useSession}
        usePanelInfo={(undefined as unknown) as never}
        useContextMenu={(undefined as unknown) as never}
        useContextMenuOpener={(undefined as unknown) as never}
        useWorkspaceAccess={(undefined as unknown) as never}
        useTrajectory={useTrajectory}
        useDuration={useDuration}
        watchToolResult={binding.watchToolResult}
        loadOlder={() => binding.loadOlder()}
        loadImage={binding.loadImage}
        setActualDuration={(value: boolean) => trajectoryDurationStore.set(value)}
        jsonStringWrapping={{
          getDefault: () => trajectoryStringWrappingStore.getSnapshot(),
          setDefault: (value: boolean) => trajectoryStringWrappingStore.set(value),
        }}
        inspectCall={inspectCall}
        inspectRequest={inspectRequest}
        openView={openView}
        viewRequest={
          pendingViewRequest !== null && pendingViewRequest.view === "trajectory"
            ? pendingViewRequest
            : null
        }
        completeViewRequest={() => setViewRequest(null)}
        renderSlot={() => null}
        t={trajectoryT}
        {...binding.standardProps()}
        {...trajectoryGlobalProps()}
      />
    </div>
  );
}
