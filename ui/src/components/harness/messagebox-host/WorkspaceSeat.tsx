"use client";

// Seat host for the cloned ui-workspace picker (../workspace): a folder
// button in the composer seat strip that opens the package's own
// WorkspacePickFlow over the workspace-host binding's polled registry
// (../workspace-host/binding.tsx — the same source the workspaces rail
// renders). The clone is untouched; this file is only the host seam:
//
// - useWorkspaces / createWorkspace / t come straight from the proven
//   workspace host binding (registry reads via /api/harness/workspaces,
//   writes via the real workspace/* gateway remotes).
// - The directory-flow hole is UNOCCUPIED, exactly as in the Phase-3 rail
//   host: no directory-picker package is composed in this app, so the
//   flow lists the registered workspaces and the add-via-directory
//   affordance stays hidden — the package's own contract behavior for
//   an empty hole.
// - A pick stages into ./workspace-seat-store.ts, mirroring how the
//   agent-preset seat stages a preset for the next session; the button
//   always names the staged folder. Consuming the staged workspace at
//   session creation is a coordinator action (see the seat report).

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  WorkspaceId,
  WorkspaceView,
} from "@deepseek-ai/dsh-api-workspace-controller/client";
import { WorkspacePickFlow } from "../workspace/src/client/WorkspacePicker.tsx";
import {
  useWorkspaces,
  workspaceActions,
  workspaceT,
} from "../workspace-host/binding.tsx";
import { workspaceSeatStore } from "./workspace-seat-store.ts";
import css from "./seat.module.css";

/* Directory-flow hole: permanently unoccupied in this host (see header). */
const directoryFlowSource = {
  getSnapshot: (): boolean => false,
  subscribe: (): (() => void) => () => undefined,
};

function useDirectoryFlow<S>(selector: (state: boolean) => S): S {
  return useSyncExternalStore(
    directoryFlowSource.subscribe,
    () => selector(directoryFlowSource.getSnapshot()),
    () => selector(false),
  );
}

const renderDirectoryFlow = (): ReactNode => null;

export function WorkspaceSeat() {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const pickedId = useSyncExternalStore(
    workspaceSeatStore.subscribe,
    () => workspaceSeatStore.getSnapshot().pickedId,
    () => null,
  );
  const items = useWorkspaces((s) => s.items) as readonly WorkspaceView[];
  const current = items.find((w) => w.workspaceId === pickedId) ?? items[0];
  const label = current?.title || current?.path || "Workspace";

  const onPick = useCallback((workspaceId: WorkspaceId) => {
    workspaceSeatStore.set({ pickedId: workspaceId as string });
    setOpen(false);
  }, []);

  return (
    <>
      <button
        type="button"
        ref={anchorRef}
        className={css.wsButton}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        title={current?.path ?? label}
      >
        {label} ▾
      </button>
      <WorkspacePickFlow
        t={workspaceT as never}
        open={open}
        anchorRef={anchorRef}
        useWorkspaces={useWorkspaces as never}
        createWorkspace={workspaceActions.createWorkspace}
        useDirectoryFlow={useDirectoryFlow as never}
        renderDirectoryFlow={renderDirectoryFlow}
        onPick={onPick}
        onClose={() => setOpen(false)}
        side="top"
        selectedId={(pickedId ?? undefined) as WorkspaceId | undefined}
      />
    </>
  );
}
