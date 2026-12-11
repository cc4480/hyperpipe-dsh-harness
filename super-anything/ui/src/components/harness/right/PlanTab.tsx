"use client";
/**
 * Plan & Goal tab, mirroring the harness' plan chip and GoalBar plus the
 * To-dos panel: plan-mode control, the goal strip with edit/clear/pause/resume,
 * and the session todo list. Plan mode toggles through /plan; goal actions use
 * the goals Remote family.
 */
import { Check, CheckCircle2, ChevronDown, ChevronUp, Circle, Goal, ListChecks, Loader2, Pause, Pencil, Play, RefreshCw, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, SessionBusyLine, useSessionRunning, type RpcError } from "./tabKit";

type PlanProjection = { active: boolean; pending: boolean };
type TodoStatus = "pending" | "in_progress" | "completed";
type TodoItem = { content: string; status: TodoStatus };
type GoalPhase = "active" | "paused" | "blocked" | "complete";
type GoalView = {
  id: string;
  revision: number;
  objective: string;
  phase: GoalPhase;
  blockedReason?: { code: string; message: string };
  maxGoalRounds: number;
  roundsStarted: number;
  activation?: "armed" | "disarmed";
};
type Projection = { values?: { plan?: PlanProjection; todos?: TodoItem[] | null } };
type CommandValue = { result: { kind: string; text?: string; message?: string } };

const PHASE_LABEL: Record<GoalPhase, string> = {
  active: "Ongoing Goal",
  paused: "Paused Goal",
  blocked: "Blocked Goal",
  complete: "Goal complete",
};
const todoLabel = (status: TodoStatus) => status === "completed" ? "Completed" : status === "in_progress" ? "In progress" : "Pending";

export default function PlanTab() {
  const { sessionId, loading: sessionLoading, error: sessionError } = useStudioSessionId();
  const { running, checking, recheck } = useSessionRunning(sessionId);
  const [plan, setPlan] = useState<PlanProjection | null>(null);
  const [todos, setTodos] = useState<TodoItem[] | null>(null);
  const [goal, setGoal] = useState<GoalView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState("");
  const [todosOpen, setTodosOpen] = useState(false);

  useEffect(() => {
    if (!sessionId) { setPlan(null); setTodos(null); setGoal(null); return; }
    let live = true;
    setLoading(true);
    setError(null);
    void (async () => {
      const [proj, goalResult] = await Promise.all([
        harness<Projection>("session/projections", { request: { sessionId } }),
        harness<GoalView | undefined>("goals/get", { agentId: sessionId }),
      ]);
      if (!live) return;
      if (proj.ok) {
        setPlan(proj.value?.values?.plan ?? null);
        setTodos(proj.value?.values?.todos ?? null);
      } else setError(proj.error);
      if (goalResult.ok) setGoal(goalResult.value ?? null);
      else setError((prev) => prev ?? goalResult.error);
      setLoading(false);
    })();
    return () => { live = false; };
  }, [sessionId, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  /** Run a native slash command, surfacing command failures and writer contention. */
  const runPlan = async (line: string) => {
    if (!sessionId || busy || running) return;
    setBusy(true); setError(null); setNote(null);
    const r = await harness<CommandValue>("commands/execute", { agentId: sessionId, line, submittedAttachments: [] });
    setBusy(false);
    if (!r.ok) setError(r.error);
    else {
      const res = r.value?.result;
      if (res === undefined) setError({ code: "command-failed", message: "The command returned no result." });
      else if (res.kind === "success") setNote(res.text ?? `${line}: done`);
      else {
        const message = res.text ?? res.message ?? res.kind;
        if (/already owned by an active write handle/i.test(message)) setError({ code: "session/writer-held", message });
        else setError({ code: "command-failed", message });
      }
    }
    reload();
  };

  /** Run one goal mutation against the current CAS revision, then reload. */
  const goalAction = async (fn: (ref: { id: string; revision: number }) => Promise<{ ok: boolean; value?: unknown; error?: RpcError }>, after?: () => void) => {
    if (!goal || busy || running) return;
    setBusy(true); setError(null); setNote(null);
    const r = await fn({ id: goal.id, revision: goal.revision });
    setBusy(false);
    if (!r.ok && r.error) setError(r.error);
    else {
      // The mutation returns the next GoalView (pause/resume/edit) or a bare
      // ref (clear): adopt it so the CAS revision is never stale.
      const value = r.value as GoalView | { id?: string } | undefined;
      if (value !== undefined && "phase" in value) setGoal(value as GoalView);
      else setGoal(null);
      after?.();
    }
    reload();
  };

  const createGoal = () => {
    const objective = draft.trim();
    if (!sessionId || !objective || running) return;
    void (async () => {
      setBusy(true); setError(null);
      const r = await harness("goals/create", { agentId: sessionId, request: { objective } });
      setBusy(false);
      if (!r.ok) setError(r.error); else setDraft("");
      reload();
    })();
  };
  const saveEdit = () => {
    const objective = editDraft.trim();
    if (!objective) return;
    void goalAction((ref) => harness("goals/edit", { agentId: sessionId, ref, request: { objective } }), () => setEditing(false));
  };

  const planProgress = useMemo(() => {
    const list = todos ?? [];
    const done = list.filter((t) => t.status === "completed").length;
    const active = list.filter((t) => t.status === "in_progress").length;
    const pending = list.length - done - active;
    return [
      ...(done ? [`${done} completed`] : []),
      ...(active ? [`${active} in progress`] : []),
      ...(pending ? [`${pending} pending`] : []),
    ].join(" · ");
  }, [todos]);

  const mutating = running || busy;
  const resumeGoal = goal !== null && (goal.phase !== "active" || goal.activation === "disarmed");

  return (
    <div className="sa-hpanel-body">
      <div className="sa-hrow">
        <div className="grow sa-hmuted">Plan mode, goal and todo list of this session</div>
        <button className="sa-btn sa-btn-ghost" title="Refresh" disabled={!sessionId || loading} onClick={reload}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
        </button>
      </div>

      <SessionBusyLine running={running} checking={checking} onRecheck={recheck} />
      {sessionLoading && <div className="sa-hmuted">Resolving session…</div>}
      {sessionError && <div style={{ color: "#f87171", fontSize: 12 }}>{sessionError}</div>}
      {!sessionLoading && !sessionError && !sessionId && <div className="sa-hmuted">No session selected.</div>}
      {error && <RpcFailure error={error} running={running} onRecheck={recheck} />}
      {note && <div className="sa-hmuted" style={{ whiteSpace: "pre-wrap", fontSize: 11 }}>{note}</div>}

      {sessionId && (
        <>
          {/* Plan mode: the harness shows its chip only while plan mode is on. */}
          <div className="sa-hrow" style={{ alignItems: "center" }}>
            <ListChecks size={13} />
            <b style={{ fontSize: 12 }}>Plan mode</b>
            <span className="sa-hmuted" style={{ flex: 1, fontSize: 11 }}>
              {plan === null ? "unknown" : plan.active ? "active" : "inactive"}
              {plan?.pending ? " · change pending" : ""}
            </span>
            {plan?.active ? (
              <button
                type="button"
                className="sa-btn sa-btn-primary"
                title="Plan mode on — click to turn off (/plan off)"
                aria-label="Plan mode on, press to turn off"
                disabled={mutating}
                onClick={() => void runPlan("/plan off")}
                style={{ fontSize: 11, padding: "1px 8px" }}
              >
                Plan <X size={11} />
              </button>
            ) : (
              <button type="button" className="sa-btn sa-btn-ghost" title="Enter plan mode (/plan)" disabled={mutating} onClick={() => void runPlan("/plan")} style={{ fontSize: 11 }}>
                Enter plan mode
              </button>
            )}
          </div>

          {/* Goal strip, following GoalBar's phases and actions. */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4, borderTop: "1px solid var(--sa-line)", paddingTop: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
              <Goal size={13} />
              <b style={{ fontSize: 12 }}>{goal === null ? "No goal" : PHASE_LABEL[goal.phase]}</b>
              {goal !== null && (
                <>
                  <span title={goal.blockedReason?.message} style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 12 }}>{goal.objective}</span>
                  <span className="sa-hmuted" style={{ fontSize: 10.5, flex: "none" }}>round {goal.roundsStarted}/{goal.maxGoalRounds}</span>
                  <button className="sa-btn sa-btn-ghost" title="Edit goal" aria-label="Edit goal" disabled={mutating} onClick={() => { setEditDraft(goal.objective); setEditing(true); }}><Pencil size={12} /></button>
                  <button className="sa-btn sa-btn-ghost" title="Clear goal" aria-label="Clear goal" disabled={mutating} onClick={() => void goalAction((ref) => harness("goals/clear", { agentId: sessionId, ref }))}><Trash2 size={12} /></button>
                  <button className="sa-btn sa-btn-ghost" title={resumeGoal ? "Resume goal" : "Pause goal"} aria-label={resumeGoal ? "Resume goal" : "Pause goal"} disabled={mutating || goal.phase === "complete"} onClick={() => void goalAction((ref) => harness(resumeGoal ? "goals/resume" : "goals/pause", { agentId: sessionId, ref }))}>
                    {resumeGoal ? <Play size={12} /> : <Pause size={12} />}
                  </button>
                </>
              )}
            </div>
            {goal !== null && goal.blockedReason && <div className="sa-hmuted" style={{ fontSize: 11 }}>{goal.blockedReason.message}</div>}
            {goal === null && (
              <div style={{ display: "flex", gap: 4 }}>
                <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Objective" aria-label="Goal objective" onKeyDown={(e) => { if (e.key === "Enter") createGoal(); }} style={{ flex: 1, minWidth: 0 }} />
                <button className="sa-btn sa-btn-primary" disabled={mutating || !draft.trim()} onClick={createGoal}>Set goal</button>
              </div>
            )}
            {goal !== null && editing && (
              <div style={{ display: "flex", gap: 4 }}>
                <input autoFocus value={editDraft} onChange={(e) => setEditDraft(e.target.value)} aria-label="Goal objective" onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditing(false); }} style={{ flex: 1, minWidth: 0 }} />
                <button className="sa-btn sa-btn-ghost" title="Save goal" aria-label="Save goal" disabled={mutating || !editDraft.trim()} onClick={saveEdit}><Check size={12} /></button>
                <button className="sa-btn sa-btn-ghost" title="Cancel edit" aria-label="Cancel edit" onClick={() => setEditing(false)}><X size={12} /></button>
              </div>
            )}
          </div>

          {/* To-dos: the harness panel folds by default and hides when empty. */}
          <div style={{ borderTop: "1px solid var(--sa-line)", paddingTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
            <button type="button" className="sa-btn sa-btn-ghost" aria-expanded={todosOpen} onClick={() => setTodosOpen((v) => !v)} style={{ justifyContent: "flex-start", gap: 6, fontSize: 12 }}>
              <ListChecks size={13} />
              <b>To-dos</b>
              <span className="sa-hmuted" style={{ flex: 1, textAlign: "left", fontWeight: 400, fontSize: 11 }}>{planProgress}</span>
              {todosOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            {todos === null ? (
              <div className="sa-hmuted" style={{ fontSize: 11 }}>No todo list for this session.</div>
            ) : todos.length === 0 ? (
              <div className="sa-hmuted" style={{ fontSize: 11 }}>Todo list is empty.</div>
            ) : todosOpen && (
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 3 }}>
                {todos.map((todo, index) => (
                  <li key={`${index}-${todo.content}`} style={{ display: "flex", gap: 6, alignItems: "flex-start", fontSize: 12 }}>
                    <span title={todoLabel(todo.status)} style={{ flex: "none", marginTop: 2 }} aria-label={todoLabel(todo.status)}>
                      {todo.status === "completed" ? <CheckCircle2 size={12} color="var(--sa-signal)" />
                        : todo.status === "in_progress" ? <Loader2 size={12} className="animate-spin" color="#60a5fa" />
                          : <Circle size={12} />}
                    </span>
                    <span style={{ textDecoration: todo.status === "completed" ? "line-through" : undefined, opacity: todo.status === "completed" ? 0.7 : 1 }}>{todo.content}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
