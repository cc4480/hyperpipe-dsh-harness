"use client";
// The Timeline's task list: the harness's internal task creator, wired to
// its real source. When the harness agent takes on a task it writes its own
// task list with the `todo/write` tool; the write lands as a session event
// and folds into the Session's `todos` projection (alpha.4:
// packages/todo/tool-todo/src/types.ts). The harness's own UI renders that
// projection through TodoDock -> TodoPanel (ui-conversation); this section
// is the same wiring for this pane: read the projection through the app's
// RPC transport (`session/projections`, the on-demand read the
// session-panel host also uses) and hand it to the copied TodoPanel.
//
// Existence is probed honestly: `session/page` on an unknown Session
// answers `session/not-found`. A thread whose id is only a derived
// `studio-*` mapping (the app chat backend never created a harness Session
// for it) therefore reports "no harness session" instead of a blank pane,
// and a real Session with no writes yet reports "no task list yet" — the
// two states are different facts and are shown differently.
import { useCallback, useEffect, useState } from "react";
import { harnessRpc } from "./remote.ts";
import { TodoPanel, todoT } from "./TodoPanel.tsx";
import type { TodoItem } from "../trajectory/contract/todo.d.ts";

type TodoState =
  | { kind: "loading" }
  | { kind: "ready"; todos: readonly TodoItem[] }
  | { kind: "empty" }
  | { kind: "no-session" }
  | { kind: "error"; message: string };

export function TodoTimeline({ sessionId }: { sessionId: string }) {
  const [state, setState] = useState<TodoState>({ kind: "loading" });
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    let live = true;
    setState({ kind: "loading" });
    void (async () => {
      const [proj, page] = await Promise.all([
        harnessRpc<{ values?: { todos?: TodoItem[] | null } }>(
          "session/projections",
          { request: { sessionId } },
        ),
        harnessRpc(
          "session/page",
          {
            request: {
              address: { kind: "session", sessionId },
              maxMessages: 1,
            },
          },
        ),
      ]);
      if (!live) return;
      if (!page.ok && page.error.code === "session/not-found") {
        setState({ kind: "no-session" });
        return;
      }
      if (!proj.ok) {
        setState({
          kind: "error",
          message: `${proj.error.code}: ${proj.error.message}`,
        });
        return;
      }
      const todos = proj.value?.values?.todos ?? null;
      setState(
        todos !== null && todos.length > 0
          ? { kind: "ready", todos }
          : { kind: "empty" },
      );
    })();
    return () => {
      live = false;
    };
  }, [sessionId, tick]);

  return (
    <div className="sa-traj-todo">
      <div className="sa-traj-todo-head">
        <span className="sa-traj-todo-label">Task list</span>
        <button
          type="button"
          className="sa-traj-todo-refresh"
          onClick={refresh}
        >
          Refresh
        </button>
      </div>
      {state.kind === "ready" ? (
        <TodoPanel todos={state.todos} t={todoT} />
      ) : state.kind === "no-session" ? (
        <p className="sa-traj-todo-note">
          This conversation has no harness session, so there is no task list
          to show. The task list lives on the harness Session — when the
          agent works inside one, the list it creates for itself appears
          here.
        </p>
      ) : state.kind === "empty" ? (
        <p className="sa-traj-todo-note">
          No task list yet — when the agent takes on a task, the list it
          creates for itself appears here.
        </p>
      ) : state.kind === "error" ? (
        <p className="sa-traj-todo-note">
          The task list could not be read ({state.message}).
        </p>
      ) : (
        <p className="sa-traj-todo-note">Loading the task list…</p>
      )}
    </div>
  );
}
