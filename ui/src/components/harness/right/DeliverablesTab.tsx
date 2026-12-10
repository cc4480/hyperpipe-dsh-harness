"use client";
/**
 * Deliverables tab, mirroring the harness' turn-tail file deliveries: per-turn
 * groups of presented-file cards with preview metadata, a fold after four
 * files, and an inline preview. Changed-file summaries need the workspace
 * changes stream, which the HTTP RPC bridge cannot open, so only declared
 * deliverables are listed.
 */
import { FileText, Image as ImageIcon, PackageOpen, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { harness } from "@/components/harness/useHarness";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { RpcFailure, type RpcError } from "./tabKit";

type Del = { key: string; path?: string; description?: string; updated: number; turn: number };
type Group = { turn: number; updated: number; items: Del[] };
type Preview = { key: string; path?: string; loading: boolean; text?: string; truncated?: boolean; error?: string };

const COLLAPSED = 4;
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|ico|avif)$/i;
const PDF_EXT = /\.pdf$/i;
const codeExt = (p: string) => (p.match(/\.([a-z0-9]+)$/i)?.[1] ?? "").toUpperCase();
const base = (p: string) => p.replace(/[\\/]+$/, "").split(/[\\/]/).pop() || p;
const docUrl = (path: string, mode: string) => `/api/harness/document?path=${encodeURIComponent(path)}&mode=${mode}`;
const when = (t: number) => (t ? new Date(t).toLocaleString() : "unknown");
/** The harness strips a trailing parenthetical from a card description. */
const cardDescription = (description: string | undefined, fallback: string) => {
  const trimmed = description?.replace(/\s*(?:\([^()]*\)|（[^（）]*）)\s*$/u, "").trim();
  return trimmed ? trimmed : fallback;
};

export default function DeliverablesTab() {
  const { sessionId, loading: resolving, error: resolveError } = useStudioSessionId();
  const [items, setItems] = useState<Del[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RpcError | null>(null);
  const [tick, setTick] = useState(0);
  const [expandedTurns, setExpandedTurns] = useState<ReadonlySet<number>>(new Set());
  const [preview, setPreview] = useState<Preview | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  useEffect(() => {
    if (!sessionId) { setItems([]); setHasMore(false); return; }
    let dead = false;
    setLoading(true);
    setError(null);
    void (async () => {
      const found = new Map<string, Del>();
      let request: Record<string, unknown> = { address: { kind: "session", sessionId }, maxMessages: 200 };
      let more = false;
      for (let page = 0; page < 4; page++) {
        const r = await harness<any>("session/page", { request });
        if (dead) return;
        if (!r.ok) { setError(r.error); setLoading(false); return; }
        const records: any[] = r.value?.records ?? [];
        let oldest = Infinity;
        for (const rec of records) {
          const ev = rec?.event;
          if (!ev) continue;
          oldest = Math.min(oldest, Number(ev.seq ?? Infinity));
          if (ev.type !== "deliverables/presented") continue;
          const files = Array.isArray(ev.data?.files) ? ev.data.files : [];
          files.forEach((f: any, i: number) => {
            const path = typeof f?.path === "string" && f.path.trim() ? f.path : undefined;
            const key = path ?? `${ev.seq}:${i}`;
            const prev = found.get(key);
            if (prev && prev.updated >= Number(ev.time ?? 0)) return;
            found.set(key, {
              key,
              path,
              description: typeof f?.description === "string" ? f.description : undefined,
              updated: Number(ev.time ?? 0),
              turn: Number(ev.data?.turn ?? 0),
            });
          });
        }
        more = !!r.value?.hasMore;
        if (!more || !Number.isFinite(oldest)) break;
        request = { ...request, beforeSeq: oldest };
      }
      if (dead) return;
      setItems([...found.values()].sort((a, b) => b.updated - a.updated));
      setHasMore(more);
      setLoading(false);
    })();
    return () => { dead = true; };
  }, [sessionId, tick]);

  const groups = useMemo<Group[]>(() => {
    const map = new Map<number, Group>();
    for (const item of items) {
      const group = map.get(item.turn) ?? { turn: item.turn, updated: item.updated, items: [] };
      group.items.push(item);
      group.updated = Math.max(group.updated, item.updated);
      map.set(item.turn, group);
    }
    return [...map.values()].sort((a, b) => b.updated - a.updated);
  }, [items]);

  const openDoc = async (d: Del) => {
    if (preview?.key === d.key && !preview.loading) { setPreview(null); return; }
    if (!d.path) { setPreview({ key: d.key, loading: false, error: "No file path; metadata only." }); return; }
    const path = d.path;
    setPreview({ key: d.key, path, loading: true });
    if (IMAGE_EXT.test(path) || PDF_EXT.test(path)) { setPreview({ key: d.key, path, loading: false }); return; }
    try {
      const res = await fetch(docUrl(path, "text"));
      const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      if (!alive.current) return;
      if (!res.ok) setPreview({ key: d.key, path, loading: false, error: body.error ?? `HTTP ${res.status}` });
      else setPreview({ key: d.key, path, loading: false, text: String(body.text ?? ""), truncated: !!body.truncated });
    } catch (e) {
      if (alive.current) setPreview({ key: d.key, path, loading: false, error: e instanceof Error ? e.message : String(e) });
    }
  };

  const shownError = resolveError ?? error;
  return (
    <div className="sa-hpanel-body">
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <PackageOpen size={14} />
        <strong>Deliverables</strong>
        <span className="sa-hmuted">{items.length}</span>
        <span style={{ flex: 1 }} />
        <button className="sa-btn sa-btn-ghost" title="Refresh" onClick={() => setTick((n) => n + 1)} disabled={loading}><RefreshCw size={13} /></button>
      </div>

      {(resolving || loading) && <div className="sa-hmuted">Loading deliverables…</div>}
      {shownError && (typeof shownError === "string" ? <div style={{ color: "#f87171", fontSize: 12 }}>{shownError}</div> : <RpcFailure error={shownError} />)}
      {!resolving && !sessionId && <div className="sa-hmuted">No session selected.</div>}
      {sessionId && !loading && !shownError && items.length === 0 && <div className="sa-hmuted">No deliverables in this session yet.</div>}

      {groups.map((group) => {
        const expanded = expandedTurns.has(group.turn);
        const foldable = group.items.length > COLLAPSED;
        const shown = foldable && !expanded ? group.items.slice(0, COLLAPSED) : group.items;
        return (
          <section key={group.turn} style={{ display: "flex", flexDirection: "column", gap: 4, borderTop: "1px solid var(--sa-line)", paddingTop: 6 }}>
            <div className="sa-hmuted" style={{ fontSize: 11, display: "flex", gap: 8 }}>
              <span>{group.turn > 0 ? `Turn ${group.turn}` : "Session"}</span>
              <span>{group.items.length} file{group.items.length === 1 ? "" : "s"}</span>
              <span style={{ marginLeft: "auto" }}>{when(group.updated)}</span>
            </div>
            {shown.map((d) => {
              const name = d.path ? base(d.path) : "deliverable";
              const isImage = d.path !== undefined && IMAGE_EXT.test(d.path);
              const pv = preview !== null && preview.key === d.key ? preview : null;
              return (
                <div key={d.key} style={{ border: "1px solid var(--sa-line)", borderRadius: 8, display: "flex", flexDirection: "column", gap: 2, padding: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                    {isImage ? <ImageIcon size={13} /> : <FileText size={13} />}
                    <button
                      type="button"
                      className="sa-btn sa-btn-ghost"
                      title={d.path ?? name}
                      onClick={() => void openDoc(d)}
                      style={{ flex: 1, minWidth: 0, justifyContent: "flex-start", padding: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    >
                      {name}
                    </button>
                    <span className="sa-hmuted" style={{ fontSize: 10.5, flex: "none" }}>{d.path ? codeExt(d.path) || "File" : "Inline"}</span>
                    {d.path && <a className="sa-btn sa-btn-ghost" style={{ textDecoration: "none", fontSize: 10.5, flex: "none" }} href={docUrl(d.path, "download")} title={`Download ${name}`}>Download</a>}
                  </div>
                  <div className="sa-hmuted" style={{ fontSize: 10.5, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span>{cardDescription(d.description, d.path ? "Preview in sidebar" : "No file path · metadata only")}</span>
                    {d.path && <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={d.path}>{d.path}</span>}
                  </div>
                  {pv !== null && (
                    <div style={{ marginTop: 2 }}>
                      {pv.loading && <div className="sa-hmuted" style={{ fontSize: 11 }}>Opening…</div>}
                      {pv.error && <div style={{ color: "#f87171", fontSize: 11 }}>{pv.error}</div>}
                      {!pv.loading && !pv.error && isImage && d.path !== undefined && <img src={docUrl(d.path, "raw")} alt={name} style={{ maxWidth: "100%", borderRadius: 6 }} />}
                      {/* PDF only, so no sandbox attribute: it would block Chromium's PDF viewer.
                          The document route's CSP sandbox still isolates anything else served here. */}
                      {!pv.loading && !pv.error && d.path !== undefined && PDF_EXT.test(d.path) && (
                        <iframe title={name} src={docUrl(d.path, "raw")} style={{ width: "100%", height: 320, border: "1px solid var(--sa-line)", borderRadius: 6, background: "#fff" }} />
                      )}
                      {!pv.loading && !pv.error && pv.text !== undefined && (
                        <>
                          <pre style={{ margin: 0, padding: 8, maxHeight: 300, overflow: "auto", fontSize: 11, background: "rgba(128,128,128,.08)", borderRadius: 6, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{pv.text || "(empty file)"}</pre>
                          {pv.truncated && <div className="sa-hmuted" style={{ fontSize: 10.5 }}>Preview truncated at 5 MB.</div>}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {foldable && (
              <button type="button" className="sa-btn sa-btn-ghost" aria-expanded={expanded} onClick={() => setExpandedTurns((prev) => {
                const next = new Set(prev);
                if (next.has(group.turn)) next.delete(group.turn); else next.add(group.turn);
                return next;
              })}>
                {expanded ? "Collapse" : `All ${group.items.length} files`}
              </button>
            )}
          </section>
        );
      })}
      {hasMore && <div className="sa-hmuted" style={{ fontSize: 11 }}>Older history may hold more deliverables.</div>}
    </div>
  );
}
