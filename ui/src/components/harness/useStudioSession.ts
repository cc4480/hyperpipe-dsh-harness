"use client";

import { useThreadList } from "@openuidev/react-ui";
import { useEffect, useState, useSyncExternalStore } from "react";
import { workspaceSeatStore } from "./messagebox-host/workspace-seat-store.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Resolution for one thread. `empty` is a thread without a user message yet:
 * it has no session, which is a normal state rather than an error.
 */
type SessionState =
  | { status: "idle" }
  | { status: "loading"; threadId: string }
  | { status: "ready"; threadId: string; sessionId: string }
  | { status: "empty"; threadId: string }
  | { status: "error"; threadId: string; message: string };

/**
 * The harness Session id backing the selected Studio thread.
 *
 * Studio maps a thread to exactly one harness session on the server
 * (/api/harness/studio-session, a hash of the thread's first user message).
 * Until that mapping exists there is no session: we never fall back to another
 * thread's `studio-*` session, because terminal, file and agent actions would
 * then run inside the wrong workspace.
 *
 * The resolved state is stamped with its thread id, so the render right after
 * a thread switch already reports `null` instead of briefly handing out the
 * previous thread's session.
 */
export function useStudioSessionId(): {
  sessionId: string | null;
  loading: boolean;
  error: string | null;
} {
  const threadId = useThreadList((s) => s.selectedThreadId);
  // The seat's staged workspace pick, forwarded to the studio-session
  // route: it is consumed when the thread's session is created (an
  // existing session keeps the workspace it was created in).
  const pickedWorkspaceId = useSyncExternalStore(
    workspaceSeatStore.subscribe,
    () => workspaceSeatStore.getSnapshot().pickedId,
    () => null,
  );
  const [state, setState] = useState<SessionState>({ status: "idle" });

  useEffect(() => {
    if (!threadId) {
      setState({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    const url =
      `/api/harness/studio-session?threadId=${encodeURIComponent(threadId)}` +
      (pickedWorkspaceId
        ? `&workspaceId=${encodeURIComponent(pickedWorkspaceId)}`
        : "");
    setState({ status: "loading", threadId });

    void (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        const body: unknown = await response.json().catch(() => null);
        if (controller.signal.aborted) return;

        if (!response.ok) {
          // A thread without a user message has no session yet.
          if (response.status === 404) {
            setState({ status: "empty", threadId });
            return;
          }
          const detail =
            isRecord(body) && typeof body.error === "string" ? `: ${body.error}` : "";
          setState({
            status: "error",
            threadId,
            message: `Could not resolve this thread's session (HTTP ${response.status})${detail}`,
          });
          return;
        }

        const sessionId =
          isRecord(body) && typeof body.sessionId === "string" && body.sessionId.length > 0
            ? body.sessionId
            : null;
        if (!sessionId) {
          setState({
            status: "error",
            threadId,
            message: "The server returned no session id for this thread",
          });
          return;
        }
        setState({ status: "ready", threadId, sessionId });
      } catch (cause) {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          threadId,
          message: cause instanceof Error ? cause.message : String(cause),
        });
      }
    })();

    return () => controller.abort();
  }, [threadId, pickedWorkspaceId]);

  // Only report state that belongs to the selected thread; anything else is
  // still loading for it (the effect above is about to run).
  const active: SessionState =
    state.status !== "idle" && state.threadId === threadId
      ? state
      : threadId
        ? { status: "loading", threadId }
        : { status: "idle" };

  return {
    sessionId: active.status === "ready" ? active.sessionId : null,
    loading: active.status === "loading",
    error: active.status === "error" ? active.message : null,
  };
}
