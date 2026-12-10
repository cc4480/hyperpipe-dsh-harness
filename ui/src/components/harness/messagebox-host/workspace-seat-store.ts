// Host staging store for the seat's workspace pick (see ./WorkspaceSeat.tsx):
// the folder chosen at the composer seat, held until a session consumes it —
// the same staging shape the agent-preset seat uses for preset picks.
import { createSnapshotStore, type SnapshotStore } from "./seam/store.ts";

export interface WorkspaceSeatState {
  pickedId: string | null;
}

export const workspaceSeatStore: SnapshotStore<WorkspaceSeatState> =
  createSnapshotStore<WorkspaceSeatState>({ pickedId: null });
