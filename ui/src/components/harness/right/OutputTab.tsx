"use client";
/**
 * Tool output tab: the session's tool calls and command runs paired with their
 * results, newest first, rendered like the harness trajectory's tool rows
 * (kind tag, name, status, duration, summary and a Raw details pane).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, fmtDuration, type RpcError } from "./tabKit";

type Ev = { type: string; seq: number; time: number; data?: any };
type Page = { records?: Array<{ event?: Ev }>; hasMore?: boolean };
type Status = "running" | "completed" | "failed";
type Item = {
  key: string; seq: number; time: number; endTime?: number; kind: "tool" | "command"; name: string;
  status: Status; preview: string; raw: unknown; result?: unknown;
};

const textOf = (content: unknown): string => {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((b: any) => (b?.type === "text" ? String(b.text ?? "") : b?.type === "tool-call" ? `${b.name ?? "tool"}(${b.arguments ?? ""})` : ""))
    .join(" ")
    .trim();
};
const clip = (s: string, n = 220) => {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
};
const statusLabel = (s: Status) => s === "failed" ? "failed" : s === "running" ? "running" : "completed";
const tone = (s: Status) => s === "failed" ? "#e5484d" : s === "running" ? "var(--sa-warn, #fbbf24)" : "var(--sa-signal, #3fb950)";

/** Pair tool calls with results and command runs with settlements, newest first. */
function fold(events: Ev[]): Item[] {
  const items: Item[] = [];
  const calls = new Map<string, number>();
  const cmds = new Map<string, number>();
  for (const ev of [...events].sort((a, b) => a.seq - b.seq)) {
    const d = ev.data ?? {};
    if (ev.type === "tool/call") {
      calls.set(String(d.callId ?? ""), items.length);
      items.push({ key: `t${ev.seq}`, seq: ev.seq, time: ev.time, kind: "tool", name: String(d.name ?? "tool"), status: "running", preview: clip(String(d.arguments ?? "")), raw: ev });
    } else if (ev.type === "tool/result") {
      const at = calls.get(String(d.message?.toolCallId ?? ""));
      const base = at === undefined ? undefined : items[at];
      const item: Item = base ?? { key: `t${ev.seq}`, seq: ev.seq, time: ev.time, kind: "tool", name: "tool", status: "completed", preview: "", raw: ev };
      item.seq = ev.seq;
      item.endTime = ev.time;
      item.status = d.message?.isError === true || d.error !== undefined ? "failed" : "completed";
      item.preview = clip(textOf(d.message?.content) || String(d.error?.reason ?? d.error?.code ?? "")) || item.preview || "(no output)";
      item.raw = base ? { call: base.raw, result: ev } : ev;
      item.result = d.error ?? d.message ?? d;
      if (!base) items.push(item);
    } else if (ev.type === "command/run") {
      cmds.set(String(d.commandId ?? ""), items.length);
      items.push({ key: `c${ev.seq}`, seq: ev.seq, time: ev.time, kind: "command", name: `/${String(d.name ?? "command")}`, status: "running", preview: clip(String(d.args ?? "")), raw: ev });
    } else if (ev.type === "command/done") {
      const at = cmds.get(String(d.commandId ?? ""));
      const base = at === undefined ? undefined : items[at];
      const item: Item = base ?? { key: `c${ev.seq}`, seq: ev.seq, time: ev.time, kind: "command", name: "command", status: "completed", preview: "", raw: ev };
      item.seq = ev.seq;
      item.endTime = ev.time;
      item.status = d.kind === "error" ? "failed" : "completed";
      if (d.text) item.preview = clip(String(d.text));
      item.raw = base ? { run: base.raw, done: ev } : ev;
      item.result = d;
      if (!base) items.push(item);
    }
  }
  return items.sort((a, b) => b.seq - a.seq);
}

function Detail({ item }: { item: Item }) {
  const [tab, setTab] = useState<"summary" | "raw" | "result">("summary");
  const tabs: Array<"summary" | "raw" | "result"> = item.result === undefined ? ["summary", "raw"] : ["summary", "raw", "result"];
  return (
    <div style={{ padding: "4px 0 6px 8px", borderLeft: "2px solid var(--sa-line)", display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", gap: 4 }}>
        {tabs.map((t) => (
          <button key={t} type="button" className={`sa-btn ${tab === t ? "sa-btn-primary" : "sa-btn-ghost"}`} style={{ fontSize: 10, padding: "0 5px" }} onClick={() => setTab(t)}>
            {t === "summary" ? "Summary" : t === "raw" ? "Raw" : "Result"}
          </button>
        ))}
      </div>
      {tab === "summary" && (
        <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "1px 8px", margin: 0, fontSize: 11 }}>
          <dt className="sa-hmuted">Kind</dt><dd style={{ margin: 0 }}>{item.kind}</dd>
          <dt className="sa-hmuted">Status</dt><dd style={{ margin: 0 }}>{statusLabel(item.status)}</dd>
          <dt className="sa-hmuted">Started</dt><dd style={{ margin: 0 }}>{new Date(item.time).toLocaleTimeString()}</dd>
          {item.endTime !== undefined && <><dt className="sa-hmuted">Duration</dt><dd style={{ margin: 0 }}>{fmtDuration(Math.max(0, item.endTime - item.time))}</dd></>}
          <dt className="sa-hmuted">Seq</dt><dd style={{ margin: 0 }}>{item.seq}</dd>
        </dl>
      )}
      {tab === "raw" && <pre style={{ margin: 0, padding: 6, maxHeight: 200, overflow: "auto", fontSize: 10.5, background: "rgba(128,128,128,.08)", borderRadius: 6 }}>{JSON.stringify(item.raw, null, 2)}</pre>}
      {tab === "result" && <pre style={{ margin: 0, padding: 6, maxHeight: 200, overflow: "auto", fontSize: 10.5, background: "rgba(128,128,128,.08)", borderRadius: 6 }}>{JSON.stringify(item.result, null, 2)}</pre>}
    </div>
  );
}

export default function OutputTab() {
  const { sessionId, loading: resolving, error: idError } = useStudioSessionId();
  const [events, setEvents] = useState<Ev[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const gen = useRef(0);
  const nextBefore = useRef<number | null>(null);

  const load = useCallback(async (reset: boolean) => {
    if (!sessionId) return;
    const g = ++gen.current;
    const beforeSeq = reset ? undefined : nextBefore.current;
    setLoading(true);
    setError(null);
    const r = await harness<Page>("session/page", {
      request: { address: { kind: "session", sessionId }, maxMessages: 80, ...(beforeSeq === null || beforeSeq === undefined ? {} : { beforeSeq }) },
    });
    if (g !== gen.current) return;
    setLoading(false);
    if (!r.ok) { setError(r.error); return; }
    const incoming = (r.value.records ?? []).map((x) => x.event).filter((e): e is Ev => Boolean(e));
    setEvents((prev) => {
      const map = new Map<number, Ev>();
      for (const e of reset ? [] : prev) map.set(e.seq, e);
      for (const e of incoming) map.set(e.seq, e);
      return [...map.values()];
    });
    const oldest = incoming.reduce((m, e) => Math.min(m, e.seq), Number.POSITIVE_INFINITY);
    if (Number.isFinite(oldest)) nextBefore.current = oldest;
    setHasMore(Boolean(r.value.hasMore));
  }, [sessionId]);

  useEffect(() => {
    setEvents([]);
    setHasMore(false);
    setError(null);
    setSelected(null);
    nextBefore.current = null;
    void load(true);
    return () => { gen.current++; };
  }, [load]);

  const items = useMemo(() => fold(events), [events]);

  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <b style={{ fontSize: 13 }}>Tool output</b>
        <span className="sa-hmuted">{items.length} events</span>
        <button className="sa-btn sa-btn-ghost" title="Refresh" style={{ marginLeft: "auto" }} disabled={loading || !sessionId} onClick={() => void load(true)}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
        </button>
      </div>

      {(resolving || (loading && events.length === 0)) && <div className="sa-hmuted">{resolving ? "Resolving session…" : "Loading output…"}</div>}
      {idError && <div style={{ color: "#e5484d", fontSize: 12 }}>{idError}</div>}
      {error && <RpcFailure error={error} />}
      {!resolving && !idError && !loading && !error && items.length === 0 && (
        <div className="sa-hmuted">{sessionId ? "No tool or command output in this session yet." : "No session selected."}</div>
      )}

      {items.map((it) => (
        <div key={it.key} style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--sa-line)" }}>
          <button
            type="button"
            onClick={() => setSelected(selected === it.key ? null : it.key)}
            aria-expanded={selected === it.key}
            style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 12, background: "none", border: 0, color: "inherit", cursor: "pointer", padding: "4px 2px", textAlign: "left", width: "100%" }}
          >
            <span className="sa-hmuted" style={{ border: "1px solid rgba(128,128,128,.3)", borderRadius: 4, padding: "0 4px", fontSize: 9.5, textTransform: "uppercase" }}>{it.kind}</span>
            <b style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "50%" }}>{it.name}</b>
            <span style={{ color: tone(it.status), fontSize: 10.5 }}>{statusLabel(it.status)}</span>
            {it.status === "running" && <Loader2 size={10} className="animate-spin" />}
            {it.endTime !== undefined && <span className="sa-hmuted" style={{ fontSize: 10.5 }}>{fmtDuration(Math.max(0, it.endTime - it.time))}</span>}
            <span className="sa-hmuted" style={{ marginLeft: "auto", fontSize: 10.5 }}>{new Date(it.time).toLocaleTimeString()}</span>
          </button>
          <div style={{ fontSize: 12, whiteSpace: "pre-wrap", wordBreak: "break-word", opacity: 0.85, padding: "0 2px 4px 8px" }}>{it.preview || "(no output)"}</div>
          {selected === it.key && <Detail item={it} />}
        </div>
      ))}

      {hasMore && (
        <button className="sa-btn sa-btn-ghost" disabled={loading} onClick={() => void load(false)}>
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
