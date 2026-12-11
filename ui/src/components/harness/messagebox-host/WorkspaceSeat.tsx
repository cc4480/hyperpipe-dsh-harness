"use client";

// Seat host for the cloned ui-workspace picker (../workspace): the folder
// button in the composer seat strip. The clone is untouched; this file is the
// host seam:
//
// - useWorkspaces / createWorkspace / t come from the workspace host binding,
//   which reads and writes the app's own registry (/api/workspaces): one
//   workspace per folder.
// - The directory-flow hole is OCCUPIED by ./FolderBrowser.tsx, so the menu
//   offers "Add workspace" and any folder on this machine can become one.
// - The button names the workspace of the thread on screen. In an open
//   thread, picking another workspace moves that thread (and its harness
//   session) there; in a new chat it stages where the chat will start
//   (remembered across reloads). Adding a folder from an open thread starts a
//   new chat in it rather than moving the thread you were reading.

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useThreadList } from "@openuidev/react-ui";
import type {
  WorkspaceId,
  WorkspaceView,
} from "@deepseek-ai/dsh-api-workspace-controller/client";
import { WorkspacePickFlow } from "../workspace/src/client/WorkspacePicker.tsx";
import type { DirectoryFlowOwnerProps } from "../workspace/src/client/contract/slots.ts";
import {
  refreshWorkspaceRegistry,
  useWorkspaces,
  workspaceActions,
  workspaceT,
} from "../workspace-host/binding.tsx";
import { moveThreadToWorkspace, threadWorkspaceId } from "@/lib/appStorage";
import { workspaceSeatStore } from "./workspace-seat-store.ts";
import { FolderBrowser } from "./FolderBrowser.tsx";
import css from "./seat.module.css";

/* Directory-flow hole: occupied by the folder browser. */
const occupied = {
  getSnapshot: (): boolean => true,
  subscribe: (): (() => void) => () => undefined,
};

function useDirectoryFlow<S>(selector: (state: boolean) => S): S {
  return useSyncExternalStore(
    occupied.subscribe,
    () => selector(occupied.getSnapshot()),
    () => selector(true),
  );
}

const renderDirectoryFlow = (owner: DirectoryFlowOwnerProps) => <FolderBrowser owner={owner} />;

export function WorkspaceSeat() {
  const [open, setOpen] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const justCreated = useRef<string | null>(null);
  const pickedId = useSyncExternalStore(
    workspaceSeatStore.subscribe,
    () => workspaceSeatStore.getSnapshot().pickedId,
    () => null,
  );
  const items = useWorkspaces((s) => s.items) as readonly WorkspaceView[];
  const selectedThreadId = useThreadList((s) => s.selectedThreadId);
  const threads = useThreadList((s) => s.threads);
  const loadThreads = useThreadList((s) => s.loadThreads);
  const switchToNewThread = useThreadList((s) => s.switchToNewThread);
  const thread = threads.find((t) => t.id === selectedThreadId && !t.isPending);

  // The thread on screen shows its own workspace; a new chat shows where it will start.
  const threadWs = thread ? threadWorkspaceId(thread) : null;
  const current = thread
    ? items.find((w) => w.workspaceId === threadWs)
    : items.find((w) => w.workspaceId === pickedId) ?? items[0];
  const label = current?.title || current?.path || (thread ? "No workspace" : "Workspace");

  const createWorkspace = useCallback(async (input: { path: string }) => {
    const ws = await workspaceActions.createWorkspace(input);
    justCreated.current = ws.workspaceId as string;
    return ws;
  }, []);

  const onPick = useCallback((workspaceId: WorkspaceId) => {
    const id = workspaceId as string;
    setOpen(false);
    setMoveError(null);
    workspaceSeatStore.set({ pickedId: id });
    const added = justCreated.current === id;
    justCreated.current = null;
    if (!thread) return; // a new chat: it will start in the picked workspace
    if (added) {
      switchToNewThread(); // a freshly added folder gets a fresh chat
      return;
    }
    if (threadWorkspaceId(thread) === id) return;
    void moveThreadToWorkspace(thread.id, id)
      .then(() => {
        loadThreads();
        refreshWorkspaceRegistry();
      })
      .catch((err: unknown) => setMoveError(err instanceof Error ? err.message : String(err)));
  }, [thread, loadThreads, switchToNewThread]);

  return (
    <>
      <button
        type="button"
        ref={anchorRef}
        className={css.wsButton}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        title={moveError ?? (current ? `${thread ? "This chat works in" : "New chats start in"} ${current.path}` : label)}
        data-workspace-state={moveError ? "error" : undefined}
      >
        {moveError ? "⚠ " : ""}{label} ▾
      </button>
      <WorkspacePickFlow
        t={workspaceT as never}
        open={open}
        anchorRef={anchorRef}
        useWorkspaces={useWorkspaces as never}
        createWorkspace={createWorkspace}
        useDirectoryFlow={useDirectoryFlow as never}
        renderDirectoryFlow={renderDirectoryFlow}
        onPick={onPick}
        onClose={() => setOpen(false)}
        side="top"
        selectedId={(current?.workspaceId ?? undefined) as WorkspaceId | undefined}
      />
    </>
  );
}
