"use client";
/**
 * Background jobs tab, mirroring the harness' Jobs section: live rows first
 * with a two-press stop, then a collapsible finished group with a clear action.
 * The harness exposes the roster as a Remote stream, which the HTTP RPC bridge
 * cannot open, so the roster is folded from the session's own job/registered and
 * job/settled events; output observation stays in the harness UI.
 */
import { Ban, CheckCircle2, ChevronDown, CircleStop, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, SessionBusyLine, StateDot, fmtDuration, useSessionRunning, type RpcError } from "./tabKit";

type JobStatus = "running" | "stopping" | "completed" | "killed" | "failed";
type Job = {
  id: string;
  kind: string;
  label: string;
  status: JobStatus;
  progress?: string;
  detail?: string;
  exitCode?: number;
  startedAt: number;
  finishedAt?: number;
};
type KillState = "idle" | "armed" | "pending" | "failed";

const FOLD_LIMIT = 5;
const KILL_ARM_MS = 3000;
const KILL_FAILED_MS = 4000;
const isLive = (job: Job) => job.status === "running" || job.status === "stopping";

const dotState = (job: Job): "ongoing" | "done" | "warning" | "error" => {
  if (job.status === "running") return "ongoing";
  if (job.status === "stopping" || job.status === "killed") return "warning";
  if (job.status === "failed") return "error";
  return job.exitCode === undefined || job.exitCode === 0 ? "done" : "warning";
};
const statusLabel = (status: JobStatus) => status === "killed" ? "cancelled" : status;

/** Fold one session's history into the visible job roster. */
function foldJobs(records: any[]): Job[] {
  const jobs = new Map<string, Job>();
  for (const rec of records) {
    const ev = rec?.event;
    const d = ev?.data;
    if (!ev || !d?.jobId) continue;
    if (ev.type === "job/registered") {
      jobs.set(String(d.jobId), {
        id: String(d.jobId), kind: String(d.kind ?? "job"), label: String(d.label ?? d.kind ?? "job"),
        status: "running", startedAt: Number(d.startedAt ?? ev.time ?? 0),
      });
    } else if (ev.type === "job/settled") {
      const prev = jobs.get(String(d.jobId));
      jobs.set(String(d.jobId), {
        id: String(d.jobId), kind: String(d.kind ?? prev?.kind ?? "job"), label: String(d.label ?? prev?.label ?? "job"),
        status: (d.status ?? "completed") as JobStatus, detail: d.detail === undefined ? prev?.detail : String(d.detail),
        exitCode: typeof d.exitCode === "number" ? d.exitCode : prev?.exitCode, startedAt: Number(d.startedAt ?? prev?.startedAt ?? 0),
        finishedAt: Number(d.finishedAt ?? ev.time ?? 0),
      });
    }
  }
  return [...jobs.values()];
}

function ordered(jobs: Job[]): Job[] {
  return [...jobs].sort((a, b) => {
    const liveA = isLive(a);
    if (liveA !== isLive(b)) return liveA ? -1 : 1;
    if (liveA) return b.startedAt - a.startedAt;
    const fin = (b.finishedAt ?? b.startedAt) - (a.finishedAt ?? a.startedAt);
    return fin !== 0 ? fin : a.startedAt - b.startedAt;
  });
}

export default function JobsTab() {
  const { sessionId, loading: sessionLoading, error: sessionError } = useStudioSessionId();
  const { running, checking, recheck } = useSessionRunning(sessionId);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [killPhase, setKillPhase] = useState<{ key: string; state: KillState } | null>(null);
  const [settledOpen, setSettledOpen] = useState<boolean | null>(null);
  const [cleared, setCleared] = useState<ReadonlySet<string>>(new Set());
  const [unfoldedLive, setUnfoldedLive] = useState(false);
  const [unfoldedSettled, setUnfoldedSettled] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  useEffect(() => { setCleared(new Set()); setSettledOpen(null); setKillPhase(null); }, [sessionId]);

  useEffect(() => {
    if (!sessionId) { setJobs([]); return; }
    let live = true;
    setLoading(true);
    setError(null);
    (async () => {
      const found: Job[] = [];
      let request: Record<string, unknown> = { address: { kind: "session", sessionId }, maxMessages: 300 };
      for (let page = 0; page < 5; page++) {
        const r = await harness<any>("session/page", { request });
        if (!live) return;
        if (!r.ok) { setError(r.error); setLoading(false); return; }
        const records: any[] = r.value?.records ?? [];
        found.push(...foldJobs(records));
        let oldest = Infinity;
        for (const rec of records) oldest = Math.min(oldest, Number(rec?.event?.seq ?? Infinity));
        if (!r.value?.hasMore || !Number.isFinite(oldest)) break;
        request = { ...request, beforeSeq: oldest };
      }
      if (!live) return;
      const merged = new Map<string, Job>();
      for (const job of found) {
        const prev = merged.get(job.id);
        merged.set(job.id, prev === undefined ? job : {
          ...prev, ...job,
          status: job.status === "running" && prev.finishedAt !== undefined ? prev.status : job.status,
          detail: job.detail ?? prev.detail, exitCode: job.exitCode ?? prev.exitCode, finishedAt: job.finishedAt ?? prev.finishedAt,
        });
      }
      setJobs([...merged.values()]);
      setLoading(false);
    })().catch((e: unknown) => {
      if (!live) return;
      setError({ code: "network", message: e instanceof Error ? e.message : String(e) });
      setLoading(false);
    });
    return () => { live = false; };
  }, [sessionId, tick]);

  const rows = useMemo(() => ordered(jobs), [jobs]);
  const liveRows = rows.filter(isLive);
  const settledRows = rows.filter((job) => !isLive(job) && !cleared.has(job.id));
  const settledExpanded = settledOpen ?? liveRows.length === 0;

  useEffect(() => {
    if (liveRows.length === 0) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [liveRows.length]);

  useEffect(() => {
    if (killPhase === null || killPhase.state === "pending") return;
    const timer = setTimeout(() => setKillPhase(null), killPhase.state === "armed" ? KILL_ARM_MS : KILL_FAILED_MS);
    return () => clearTimeout(timer);
  }, [killPhase]);

  const pressKill = async (job: Job) => {
    if (!sessionId || running) return;
    if (killPhase?.key !== job.id || killPhase.state !== "armed") { setKillPhase({ key: job.id, state: "armed" }); return; }
    setKillPhase({ key: job.id, state: "pending" });
    setError(null);
    const r = await harness("job/kill", { request: { sessionId, jobId: job.id } });
    if (!alive.current) return;
    if (!r.ok) {
      if (!(r.error.code === "session/writer-held" || /already owned by an active write handle/i.test(r.error.message))) {
        setKillPhase({ key: job.id, state: "failed" });
      } else setKillPhase(null);
      setError(r.error);
      return;
    }
    // Mark the row stopping locally; a read reload converges it once the
    // registry settles the job. The mutation itself is never retried.
    setJobs((prev) => prev.map((j) => j.id === job.id ? { ...j, status: "stopping" } : j));
    setTimeout(() => { if (alive.current) setTick((t) => t + 1); }, 1200);
  };

  const liveFoldable = liveRows.length > FOLD_LIMIT + 1;
  const shownLive = liveFoldable && !unfoldedLive ? liveRows.slice(0, FOLD_LIMIT) : liveRows;
  const settledFoldable = settledRows.length > FOLD_LIMIT + 1;
  const shownSettled = settledFoldable && !unfoldedSettled ? settledRows.slice(0, FOLD_LIMIT) : settledRows;

  const row = (job: Job) => {
    const isExpanded = expanded === job.id;
    const elapsed = (job.finishedAt ?? (isLive(job) ? now : job.startedAt)) - job.startedAt;
    const kill = job.status === "running"
      ? killPhase?.key === job.id ? killPhase.state : "idle"
      : undefined;
    const killTitle = kill === "armed" ? "Click again to confirm" : kill === "failed" ? "Stop failed" : "Stop task";
    return (
      <li key={job.id} style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--sa-line)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 2px", minWidth: 0 }}>
          <StateDot state={dotState(job)} />
          <button
            type="button"
            className="sa-btn sa-btn-ghost"
            aria-expanded={isExpanded}
            title={isExpanded ? `Hide details of ${job.label}` : `Show details of ${job.label}`}
            onClick={() => setExpanded(isExpanded ? null : job.id)}
            style={{ flex: 1, minWidth: 0, justifyContent: "flex-start", padding: 0, overflow: "hidden" }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{job.label}</span>
          </button>
          <span className="sa-hmuted" style={{ fontSize: 11, flex: "none" }}>{fmtDuration(elapsed)}</span>
          {kill !== undefined && (
            <button
              type="button"
              className={`sa-btn ${kill === "armed" ? "sa-btn-primary" : "sa-btn-ghost"}`}
              title={killTitle}
              data-kill-state={kill}
              disabled={kill === "pending" || running}
              onClick={() => void pressKill(job)}
              style={{ flex: "none", padding: "0 4px" }}
            >
              {kill === "pending" ? <Loader2 size={12} className="animate-spin" /> : <CircleStop size={12} />}
              {kill === "armed" ? "Confirm stop" : ""}
            </button>
          )}
          <ChevronDown size={12} style={{ transform: isExpanded ? "rotate(180deg)" : undefined, opacity: 0.5, flex: "none" }} aria-hidden />
        </div>
        {isExpanded && (
          <div style={{ padding: "2px 2px 8px 18px", display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="sa-hmuted" style={{ fontSize: 11 }}>
              id {job.id} · {job.kind} · {statusLabel(job.status)}
              {job.progress ? ` · ${job.progress}` : ""}
              {job.detail ? ` · ${job.detail}` : ""}
              {job.exitCode !== undefined ? ` · exit ${job.exitCode}` : ""}
            </div>
            <div className="sa-hmuted" style={{ fontSize: 11 }}>
              started {new Date(job.startedAt).toLocaleTimeString()}
              {job.finishedAt !== undefined ? ` · finished ${new Date(job.finishedAt).toLocaleTimeString()}` : ""}
            </div>
            <pre style={{ margin: 0, padding: 8, fontSize: 11, background: "rgba(128,128,128,.08)", borderRadius: 6, whiteSpace: "pre-wrap", maxHeight: 160, overflow: "auto" }}>
              {`$ ${job.label}\n${job.detail ?? statusLabel(job.status)}\n(no output captured: live job output needs the harness stream carrier)`}
            </pre>
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="sa-hpanel-body">
      <div className="sa-hrow">
        <div className="grow sa-hmuted">Background jobs of this session</div>
        <button className="sa-btn sa-btn-ghost" title="Refresh" disabled={!sessionId || loading} onClick={() => setTick((t) => t + 1)}>
          {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
        </button>
      </div>

      <SessionBusyLine running={running} checking={checking} onRecheck={recheck} />
      {sessionLoading && <div className="sa-hmuted">Resolving session…</div>}
      {sessionError && <div style={{ color: "#f87171", fontSize: 12 }}>{sessionError}</div>}
      {!sessionLoading && !sessionError && !sessionId && <div className="sa-hmuted">No session selected.</div>}
      {sessionId && loading && jobs.length === 0 && <div className="sa-hmuted"><Loader2 size={12} className="animate-spin" style={{ display: "inline" }} /> Loading jobs…</div>}
      {error && <RpcFailure error={error} running={running} onRecheck={recheck} />}
      {sessionId && !loading && !error && rows.length === 0 && <div className="sa-hmuted">No background jobs.</div>}

      <ul style={{ display: "flex", flexDirection: "column", margin: 0, padding: 0, listStyle: "none" }}>
        {shownLive.map(row)}
        {liveFoldable && (
          <li>
            <button type="button" className="sa-btn sa-btn-ghost" aria-expanded={unfoldedLive} onClick={() => setUnfoldedLive((v) => !v)}>
              {unfoldedLive ? "Show less" : `Show ${liveRows.length - FOLD_LIMIT} more running`}
            </button>
          </li>
        )}
        {settledRows.length > 0 && (
          <li style={{ display: "flex", alignItems: "center", borderTop: "1px solid var(--sa-line)", marginTop: 4, paddingTop: 2 }}>
            <button type="button" className="sa-btn sa-btn-ghost" aria-expanded={settledExpanded} onClick={() => setSettledOpen(!settledExpanded)} style={{ flex: 1, justifyContent: "flex-start" }}>
              <ChevronDown size={12} style={{ transform: settledExpanded ? undefined : "rotate(-90deg)" }} />
              Finished {settledRows.length}
            </button>
            <button type="button" className="sa-btn sa-btn-ghost" onClick={() => setCleared(new Set(settledRows.map((j) => j.id)))}>Clear</button>
          </li>
        )}
        {settledExpanded && shownSettled.map(row)}
        {settledExpanded && settledFoldable && (
          <li>
            <button type="button" className="sa-btn sa-btn-ghost" aria-expanded={unfoldedSettled} onClick={() => setUnfoldedSettled((v) => !v)}>
              {unfoldedSettled ? "Show less" : `Show ${settledRows.length - FOLD_LIMIT} more finished`}
            </button>
          </li>
        )}
      </ul>
      {rows.length === 0 && !loading && !error && (
        <div className="sa-hmuted" style={{ fontSize: 11 }}>Jobs appear here after the agent starts one in the background.</div>
      )}
      {settledRows.length > 0 && !settledExpanded && (
        <div className="sa-hmuted" style={{ fontSize: 11 }}>
          <CheckCircle2 size={11} style={{ display: "inline" }} /> {settledRows.filter((j) => j.status === "completed").length} completed
          {settledRows.some((j) => j.status === "failed") && <> · <XCircle size={11} style={{ display: "inline" }} /> {settledRows.filter((j) => j.status === "failed").length} failed</>}
          {settledRows.some((j) => j.status === "killed") && <> · <Ban size={11} style={{ display: "inline" }} /> {settledRows.filter((j) => j.status === "killed").length} cancelled</>}
        </div>
      )}
    </div>
  );
}
