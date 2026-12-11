"use client";

import { useThreadList } from "@openuidev/react-ui";
import { Bot, ChevronDown, ChevronUp, OctagonX, Pause, Send, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { harness } from "./useHarness";

type Status = "running" | "idle" | "done";
type Sub = { id: string; name: string; mode: string; createdAt: number; status: Status };
type Line = { key: string; role: "user" | "agent" | "tool" | "note"; text: string };

const POLL_MS = 2500;
const rid = () => `studio-sub-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
const strip = (s: string) => s.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim();

/** Fold session/page records into readable transcript lines. */
function toLines(records: any[]): Line[] {
  const out: Line[] = [];
  // One human message can appear twice in a log (inbox splice + surface append);
  // the message id is the same, so keep only the first.
  const seen = new Set<string>();
  const pushUser = (id: unknown, key: string, text: string) => {
    if (!text) return;
    if (typeof id === "string") {
      if (seen.has(id)) return;
      seen.add(id);
    }
    out.push({ key, role: "user", text });
  };
  for (const rec of records ?? []) {
    const ev = rec?.event;
    if (!ev) continue;
    const t = String(ev.type);
    const key = `${ev.seq}-${t}`;
    if (t === "user/message") {
      const parts = ev.data?.content;
      const text = Array.isArray(parts) ? strip(parts.filter((p: any) => p.type === "text").map((p: any) => p.text).join(" ")) : "";
      pushUser(ev.data?.id, key, text);
    } else if (t === "agent/inbox/spliced") {
      for (const ins of ev.data?.inserted ?? []) {
        const text = strip((ins.content ?? []).filter((p: any) => p.type === "text").map((p: any) => p.text).join(" "));
        pushUser(ins.id, key + out.length, text);
      }
    } else if (t === "assistant/attempt") {
      let text = "";
      const tools: string[] = [];
      for (const c of ev.data?.stream ?? []) {
        const ch = c?.chunk;
        if (ch?.type === "text-delta") text += ch.text;
        else if (ch?.type === "block-end" && ch.block?.type === "tool-call") tools.push(ch.block.name);
        else if (ch?.type === "finish" && ch.reason?.kind === "error") out.push({ key: key + "e", role: "note", text: `error: ${ch.reason.failure?.message ?? "failed"}` });
      }
      if (text.trim()) out.push({ key, role: "agent", text: text.trim() });
      for (const n of tools) out.push({ key: key + n + out.length, role: "tool", text: `tool: ${n}` });
    }
  }
  return out;
}

function statusOf(proj: any, mode: string): Status {
  const timing = proj?.values?.subagentTiming;
  if (timing?.active) return "running";
  if (mode === "one-shot" || timing?.lastTurnCompleted) return "done";
  return "idle";
}

const dot: Record<Status, string> = { running: "var(--sa-signal)", idle: "var(--sa-warn)", done: "var(--sa-muted)" };

function ChatWindow({ parent, sub, onClose, onChanged }: { parent: string; sub: Sub; onClose: () => void; onChanged: () => void }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [min, setMin] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const busyRef = useRef(false);
  const loadSeq = useRef(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    const my = ++loadSeq.current;
    const r = await harness<any>("session/page", {
      request: { address: { kind: "subagent", parentSessionId: parent, childSessionId: sub.id, mode: sub.mode }, maxMessages: 40 },
    });
    // Only the newest page may win: a slow poll must not overwrite fresher lines.
    if (!alive.current || my !== loadSeq.current) return;
    if (!r.ok) {
      setErr(r.error.message);
      return;
    }
    setErr(null);
    setLines(toLines(r.value?.records ?? []));
  }, [parent, sub.id, sub.mode]);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines.length, min]);

  const act = async (fn: () => ReturnType<typeof harness>): Promise<boolean> => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    try {
      const r = await fn();
      if (!alive.current) return false;
      setErr(r.ok ? null : r.error.message);
      void load();
      if (r.ok) onChanged();
      return r.ok;
    } finally {
      busyRef.current = false;
      if (alive.current) setBusy(false);
    }
  };
  const send = async (delivery: "steer" | "queue") => {
    const msg = text.trim();
    if (!msg) return;
    setText("");
    const ok = await act(() => harness("subagents/prompt", { request: { requestId: rid(), childSessionId: sub.id, delivery, content: [{ type: "text", text: msg }] } }));
    // Put the draft back when delivery failed instead of losing it.
    if (!ok && alive.current) setText((t) => t || msg);
  };

  const colors = { user: "var(--sa-signal)", agent: "var(--sa-fog)", tool: "var(--sa-muted)", note: "var(--sa-danger)" } as const;
  return (
    <div style={{ width: 300, background: "var(--sa-panel)", border: "1px solid var(--sa-line)", borderRadius: 10, display: "flex", flexDirection: "column", boxShadow: "0 6px 24px rgba(0,0,0,.45)", pointerEvents: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderBottom: min ? "none" : "1px solid var(--sa-line)" }}>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: dot[sub.status], flex: "none" }} />
        <span style={{ flex: 1, fontSize: 12, color: "var(--sa-fog)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={sub.id}>{sub.name}</span>
        <span className="sa-hmuted" style={{ fontSize: 11 }}>{sub.status}</span>
        {sub.status === "running" && (
          <>
            <button className="sa-btn sa-btn-ghost" title="Interrupt current turn" disabled={busy} onClick={() => void act(() => harness("subagents/interruptByUser", { childSessionId: sub.id }))}><Pause size={12} /></button>
            <button className="sa-btn sa-btn-ghost" title="Stop (cancel session)" disabled={busy} onClick={() => void act(() => harness("session/cancel", { request: { sessionId: sub.id } }))}><OctagonX size={12} /></button>
          </>
        )}
        <button className="sa-btn sa-btn-ghost" title={min ? "Expand" : "Minimize"} onClick={() => setMin(!min)}>{min ? <ChevronUp size={12} /> : <ChevronDown size={12} />}</button>
        <button className="sa-btn sa-btn-ghost" title="Close" onClick={onClose}><X size={12} /></button>
      </div>
      {!min && (
        <>
          <div ref={box} style={{ height: 200, overflowY: "auto", padding: 8, display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
            {lines.length === 0 && <div className="sa-hmuted">{err ? "" : "No messages yet."}</div>}
            {lines.map((l) => (
              <div key={l.key} style={{ color: colors[l.role], whiteSpace: "pre-wrap", wordBreak: "break-word", opacity: l.role === "tool" ? 0.8 : 1 }}>
                {l.role === "user" && <b>you: </b>}
                {l.text.slice(0, 1500)}
              </div>
            ))}
          </div>
          {err && <div style={{ color: "var(--sa-danger)", fontSize: 11, padding: "0 8px 4px" }}>{err}</div>}
          <form
            style={{ display: "flex", gap: 4, padding: 6, borderTop: "1px solid var(--sa-line)" }}
            onSubmit={(e) => {
              e.preventDefault();
              void send("steer");
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Steer this subagent…"
              style={{ flex: 1, minWidth: 0, fontSize: 12, background: "var(--sa-panel-2)", color: "var(--sa-fog)", border: "1px solid var(--sa-line)", borderRadius: 6, padding: "4px 6px" }}
            />
            <button className="sa-btn sa-btn-primary" type="submit" title="Steer (next step)" disabled={busy || !text.trim()}><Send size={12} /></button>
            <button className="sa-btn sa-btn-ghost" type="button" title="Queue for next turn" disabled={busy || !text.trim()} onClick={() => void send("queue")}>Queue</button>
          </form>
        </>
      )}
    </div>
  );
}

export default function SubagentDock() {
  const threadId = useThreadList((s) => s.selectedThreadId);
  const [resolved, setResolved] = useState<{ threadId: string; sessionId: string | null } | null>(null);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [open, setOpen] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(true);
  const [tick, setTick] = useState(0);
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);

  useEffect(() => {
    const f = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);

  // Only trust a session resolved for the selected thread, so a just-switched
  // thread never renders the previous thread's subagents.
  const session = resolved?.threadId === threadId ? resolved.sessionId : null;

  // Resolve the harness session for the active Studio thread.
  useEffect(() => {
    setSubs([]);
    setOpen([]);
    if (!threadId) return;
    let dead = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const go = async () => {
      try {
        const r = await fetch(`/api/harness/studio-session?threadId=${encodeURIComponent(threadId)}`);
        const j = await r.json();
        if (dead) return;
        const id = r.ok && j.sessionId ? j.sessionId : null;
        setResolved({ threadId, sessionId: id });
        // A new thread only gets a session after its first message; stop
        // retrying as soon as it resolves.
        if (id && timer) {
          clearInterval(timer);
          timer = undefined;
        }
      } catch {
        if (!dead) setResolved({ threadId, sessionId: null });
      }
    };
    timer = setInterval(() => void go(), 8000);
    void go();
    return () => {
      dead = true;
      if (timer) clearInterval(timer);
    };
  }, [threadId]);

  useEffect(() => {
    if (!session || !visible) return;
    let dead = false;
    let running = false;
    const poll = async () => {
      if (running) return;
      running = true;
      try {
        const r = await harness<any>("session/projections", { request: { sessionId: session } });
        if (dead || !r.ok) return;
        // External executions have no local child Session, so there is
        // nothing to open or steer for them.
        const cat: any[] = (r.value?.values?.subagentCatalog ?? []).filter((e: any) => e?.mode !== "external");
        const next = await Promise.all(
          cat.map(async (e, i): Promise<Sub> => {
            const p = await harness<any>("session/projections", { request: { sessionId: e.id } });
            return { id: e.id, mode: e.mode ?? "unknown", createdAt: e.createdAt ?? 0, name: e.name ?? e.label ?? `subagent ${i + 1}`, status: p.ok ? statusOf(p.value, e.mode) : "idle" };
          }),
        );
        if (!dead) setSubs(next);
      } finally {
        running = false;
      }
    };
    void poll();
    const t = setInterval(() => void poll(), POLL_MS);
    return () => {
      dead = true;
      clearInterval(t);
    };
  }, [session, visible, tick]);

  if (!session || subs.length === 0) return null;
  const running = subs.filter((s) => s.status === "running").length;
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const wins = open.map((id) => subs.find((s) => s.id === id)).filter(Boolean) as Sub[];

  return (
    <div style={{ position: "fixed", right: 16, bottom: 120, zIndex: 40, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, pointerEvents: "none", maxHeight: "calc(100vh - 160px)", overflowY: "auto" }}>
      {!collapsed && wins.map((s) => (
        <ChatWindow key={s.id} parent={session} sub={s} onClose={() => toggle(s.id)} onChanged={() => setTick((n) => n + 1)} />
      ))}
      {!collapsed && (
        <div style={{ width: 300, background: "var(--sa-panel)", border: "1px solid var(--sa-line)", borderRadius: 10, padding: 6, pointerEvents: "auto", maxHeight: 180, overflowY: "auto" }}>
          {subs.map((s) => (
            <button key={s.id} className="sa-hrow" onClick={() => toggle(s.id)} style={{ width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: 8, background: open.includes(s.id) ? "var(--sa-signal-dim)" : "transparent", border: 0, color: "var(--sa-fog)", fontSize: 12, padding: "4px 6px", borderRadius: 6, cursor: "pointer" }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: dot[s.status], flex: "none" }} />
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</span>
              <span className="sa-hmuted" style={{ fontSize: 11 }}>{s.status}</span>
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{ pointerEvents: "auto", display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", fontSize: 12, borderRadius: 999, background: "var(--sa-panel)", color: "var(--sa-fog)", border: "1px solid var(--sa-line)", cursor: "pointer" }}
      >
        <Bot size={13} /> Subagents
        <span className="sa-hmuted">{running ? `${running}/${subs.length} running` : subs.length}</span>
        {collapsed ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
    </div>
  );
}
