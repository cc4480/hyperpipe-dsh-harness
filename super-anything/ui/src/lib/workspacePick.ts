// The workspace a NEW thread will be created in: the composer seat's pick,
// remembered across reloads so "New chat" starts where you last worked.
// An existing thread's workspace lives on the thread itself (store.json).

export interface WorkspacePickState {
  pickedId: string | null;
}

const KEY = "anything.workspacePick";

function load(): WorkspacePickState {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    return { pickedId: raw || null };
  } catch {
    return { pickedId: null };
  }
}

let state: WorkspacePickState = load();
const listeners = new Set<() => void>();

export const workspacePickStore = {
  getSnapshot: (): WorkspacePickState => state,
  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  set(next: WorkspacePickState): void {
    state = next;
    try {
      if (next.pickedId) window.localStorage.setItem(KEY, next.pickedId);
      else window.localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: keep the in-memory pick */
    }
    for (const fn of [...listeners]) fn();
  },
};

/** The picked workspace for the next new thread, or null to use the default. */
export function pickedWorkspaceId(): string | null {
  return state.pickedId;
}
