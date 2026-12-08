"use client";

import { saveThreadMessages } from "@/lib/appStorage";
import { useThread, useThreadList } from "@openuidev/react-ui";
import { useCallback, useEffect, useRef } from "react";

const SAVE_DEBOUNCE_MS = 400;
const RETRY_MS = 4000;

/**
 * Renders nothing. When a run finishes, it saves the thread's full message
 * history to the server, so the thread and its messages come back after a
 * reload.
 *
 * The history is snapshotted when the run ends instead of being read when the
 * debounced save fires: the user may switch threads or start another run in
 * the meantime, and the finished thread must still keep its own messages.
 *
 * Saves for one thread are chained, so an older PUT can never land after a
 * newer one, and a failed save is retried with the newest snapshot instead of
 * being dropped. Empty snapshots are never queued: they would wipe a thread
 * whose messages simply have not loaded yet.
 */
export function ThreadPersistence() {
  const threadId = useThreadList((s) => s.selectedThreadId);
  const messages = useThread((s) => s.messages);
  const isRunning = useThread((s) => s.isRunning);

  // Latest store values, for effects that need them in the same commit.
  const latest = useRef({ threadId, messages });

  // The thread that owns the in-flight run, plus its newest history snapshot.
  // `selectedThreadId` can change mid-run: it is null until the first message
  // creates the thread, and the user can switch threads (which aborts the run).
  const runningThreadId = useRef<string | null>(null);
  const runningMessages = useRef<unknown[]>([]);

  const wasRunning = useRef(false);
  // Finished runs waiting for the debounce, keyed by thread so a quick
  // succession of runs never drops an earlier thread's history.
  const pending = useRef(new Map<string, unknown[]>());
  // The newest snapshot queued per thread. A failed older save is retried only
  // while it is still the newest, so a retry can never overwrite newer history.
  const newest = useRef(new Map<string, unknown[]>());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // One promise chain per thread: writes reach the server in snapshot order.
  const saveChains = useRef(new Map<string, Promise<void>>());
  const mounted = useRef(true);

  useEffect(() => {
    latest.current = { threadId, messages };
    // Mirror the running thread's history while it is still the selected one.
    // After a thread switch `messages` belongs to the new thread, so the last
    // snapshot of the old one is kept instead of being overwritten.
    if (runningThreadId.current !== null && threadId === runningThreadId.current) {
      runningMessages.current = messages;
      return;
    }
    // A message can land just after `isRunning` flips false. While the save is
    // still debounced, keep the queued snapshot up to date - but only grow it,
    // never replace it with a shorter (e.g. not-yet-loaded) history.
    if (threadId) {
      const queued = pending.current.get(threadId);
      if (queued && messages.length > queued.length) {
        pending.current.set(threadId, messages);
        newest.current.set(threadId, messages);
      }
    }
  }, [threadId, messages]);

  const flush = useCallback(() => {
    if (saveTimer.current !== null) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    if (pending.current.size === 0) return;
    const saves = [...pending.current];
    pending.current.clear();
    for (const [id, history] of saves) {
      if (history.length === 0) continue;
      // A newer snapshot was queued while this one waited: drop the old one.
      if (newest.current.get(id) !== history) continue;
      const previous = saveChains.current.get(id) ?? Promise.resolve();
      const save = previous
        .catch(() => undefined)
        .then(() => saveThreadMessages(id, history))
        .then(() => {
          if (newest.current.get(id) === history) newest.current.delete(id);
        })
        .catch((error: unknown) => {
          console.error("Could not save thread messages", error);
          // Retry only while this is still the newest snapshot; a stale retry
          // must never overwrite newer history.
          if (!mounted.current || newest.current.get(id) !== history) return;
          pending.current.set(id, history);
          if (saveTimer.current === null) saveTimer.current = setTimeout(flush, RETRY_MS);
        })
        .finally(() => {
          if (saveChains.current.get(id) === save) saveChains.current.delete(id);
        });
      saveChains.current.set(id, save);
    }
  }, []);

  useEffect(() => {
    if (isRunning) {
      if (!wasRunning.current) {
        runningThreadId.current = threadId;
        runningMessages.current = latest.current.messages;
      } else if (runningThreadId.current === null && threadId !== null) {
        // First message of a new chat: the thread is created after the run
        // starts, so pick it up as soon as its id appears.
        runningThreadId.current = threadId;
        runningMessages.current = latest.current.messages;
      }
      wasRunning.current = true;
      return;
    }

    wasRunning.current = false;
    const finished = runningThreadId.current;
    if (finished === null) return;
    runningThreadId.current = null;
    const history = runningMessages.current;
    runningMessages.current = [];

    // An empty history is not worth a PUT (and would wipe a thread whose
    // messages simply have not loaded yet). A shorter history never replaces a
    // longer queued one, so a partial snapshot cannot shrink the save.
    const queued = pending.current.get(finished);
    if (history.length > 0 && (!queued || history.length >= queued.length)) {
      pending.current.set(finished, history);
      newest.current.set(finished, history);
    }
    if (pending.current.size > 0 && saveTimer.current === null) {
      // A single timer serves the whole batch: every pending thread is written
      // when it fires, and a later run schedules a new one.
      saveTimer.current = setTimeout(flush, SAVE_DEBOUNCE_MS);
    }
  }, [isRunning, threadId, flush]);

  // Flush pending saves (and an in-progress run) when the component goes away.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const running = runningThreadId.current;
      if (running !== null) {
        const queued = pending.current.get(running);
        const history = runningMessages.current;
        if (history.length > 0 && (!queued || history.length >= queued.length)) {
          pending.current.set(running, history);
          newest.current.set(running, history);
        }
        runningThreadId.current = null;
        runningMessages.current = [];
      }
      flush();
    };
  }, [flush]);

  return null;
}
