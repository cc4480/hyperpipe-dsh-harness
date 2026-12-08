"use client";

import {
  AgentInterface,
  useThreadList,
  type Thread,
  type ThreadListActions,
  type ThreadListState,
} from "@openuidev/react-ui";
import { useMemo, type ComponentProps } from "react";

// ── Component ────────────────────────────────────────────────────────────────
//
// `AgentInterface.HistoryButton` is the canonical reference the package
// renders on the collapsed desktop sidebar rail. Re-exporting that exact
// function object (not a wrapper) keeps any future slot matching working and
// guarantees the app gets the same dropdown behaviour as the built-in shell:
// it reads `threads`, `isLoadingThreads`, `selectedThreadId` and
// `selectThread` from the OpenUI thread list store.

export const HistoryButton = AgentInterface.HistoryButton;

export type HistoryButtonProps = ComponentProps<typeof HistoryButton>;

/**
 * The exact slice of the chat store that `HistoryButton` reads internally.
 * Kept here as the typed contract between the button and the app's thread
 * list store; if the upstream component starts reading more, this type is
 * the place to notice it.
 */
export type HistoryButtonStoreSlice = Pick<
  ThreadListState,
  "threads" | "isLoadingThreads" | "selectedThreadId"
> &
  Pick<ThreadListActions, "selectThread">;

// ── Thread list model ────────────────────────────────────────────────────────

/** A thread as stored in the OpenUI thread list (id + title + timestamps). */
export type HistoryThread = Thread;

/** A thread rendered as one row of the history menu. */
export interface HistoryThreadItem {
  id: string;
  title: string;
  createdAt: string | number;
  /** The store marked this thread as having a pending create/update/delete. */
  isPending: boolean;
  /** This is the thread currently open in the chat. */
  isSelected: boolean;
}

/** Map the raw thread list onto the rows the history UI shows. */
export function toHistoryItems(
  threads: readonly HistoryThread[],
  selectedThreadId: string | null,
): HistoryThreadItem[] {
  return threads.map((thread) => ({
    id: thread.id,
    title: thread.title,
    createdAt: thread.createdAt,
    isPending: thread.isPending ?? false,
    isSelected: thread.id === selectedThreadId,
  }));
}

/** Reactive view of the thread list, as consumed by the history button. */
export interface ThreadHistorySnapshot {
  threads: readonly HistoryThread[];
  items: readonly HistoryThreadItem[];
  selectedThreadId: string | null;
  selectedThread: HistoryThread | null;
  isLoadingThreads: boolean;
  threadListError: Error | null;
  hasMoreThreads: boolean;
  /** True before the first thread exists (or while the list is still empty). */
  isEmpty: boolean;
}

/** The thread list actions a history UI needs: switching, loading, mutating. */
export type ThreadHistoryActions = Pick<
  ThreadListActions,
  | "loadThreads"
  | "loadMoreThreads"
  | "switchToNewThread"
  | "createThread"
  | "selectThread"
  | "updateThread"
  | "deleteThread"
>;

export type ThreadHistoryModel = ThreadHistorySnapshot & ThreadHistoryActions;

/**
 * Pure selector over `ThreadListState`. Returns a fresh object, so do not
 * pass it directly to `useThreadList` (Object.is would re-render on every
 * store change) — use `useThreadHistorySnapshot()` for subscriptions.
 */
export function selectThreadHistorySnapshot(state: ThreadListState): ThreadHistorySnapshot {
  const { threads, selectedThreadId } = state;
  return {
    threads,
    items: toHistoryItems(threads, selectedThreadId),
    selectedThreadId,
    selectedThread: threads.find((thread) => thread.id === selectedThreadId) ?? null,
    isLoadingThreads: state.isLoadingThreads,
    threadListError: state.threadListError,
    hasMoreThreads: state.hasMoreThreads,
    isEmpty: threads.length === 0,
  };
}

/** Pick the subset of thread list actions a history UI may call. */
export function pickThreadHistoryActions(state: ThreadListActions): ThreadHistoryActions {
  return {
    loadThreads: state.loadThreads,
    loadMoreThreads: state.loadMoreThreads,
    switchToNewThread: state.switchToNewThread,
    createThread: state.createThread,
    selectThread: state.selectThread,
    updateThread: state.updateThread,
    deleteThread: state.deleteThread,
  };
}

// ── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Subscribe to the app's thread list store (the same store `HistoryButton`
 * uses) and return a stable, typed snapshot.
 */
export function useThreadHistorySnapshot(): ThreadHistorySnapshot {
  const state = useThreadList();
  return useMemo(
    () => selectThreadHistorySnapshot(state),
    [
      state.threads,
      state.selectedThreadId,
      state.isLoadingThreads,
      state.threadListError,
      state.hasMoreThreads,
    ],
  );
}

/** Subscribe to the thread list actions with a stable typed object. */
export function useThreadHistoryActions(): ThreadHistoryActions {
  const state = useThreadList();
  return useMemo(
    () => pickThreadHistoryActions(state),
    [
      state.loadThreads,
      state.loadMoreThreads,
      state.switchToNewThread,
      state.createThread,
      state.selectThread,
      state.updateThread,
      state.deleteThread,
    ],
  );
}

/** Snapshot + actions in one hook, for a history panel built on the store. */
export function useThreadHistory(): ThreadHistoryModel {
  const snapshot = useThreadHistorySnapshot();
  const actions = useThreadHistoryActions();
  return useMemo(() => ({ ...snapshot, ...actions }), [snapshot, actions]);
}
