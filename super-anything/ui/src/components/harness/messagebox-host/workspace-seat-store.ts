// The seat's workspace pick for the next new thread. Re-exported from
// lib/workspacePick.ts (persisted across reloads, readable by lib/appStorage
// when it creates the thread). An existing thread's workspace is stored on
// the thread itself and changed with a PATCH (see ./WorkspaceSeat.tsx).
export { workspacePickStore as workspaceSeatStore, type WorkspacePickState as WorkspaceSeatState } from "@/lib/workspacePick";
