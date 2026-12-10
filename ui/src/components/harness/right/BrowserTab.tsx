"use client";
/**
 * Browser tab, mirroring the harness browser chrome (back, forward, reload,
 * address with go, open in system browser). Pages load directly in a
 * sandboxed iframe, the way the harness sidebar browser does it
 * (element.src = target URL, WEB_BROWSER_SANDBOX token set).
 */
import { ArrowLeft, ArrowRight, ExternalLink, Globe, Link2, Loader2, RotateCw } from "lucide-react";
import { useRef, useState } from "react";
import { BLOCKED_LOOPBACK_PORTS, QUICK_PORTS, normalizeUserUrl } from "./browserProxyShared";

type Entry = { url: string; key: number };

export default function BrowserTab() {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [nav, setNav] = useState<{ entries: Entry[]; index: number }>({ entries: [], index: -1 });
  const [reloadKey, setReloadKey] = useState(0);
  const [loadingFrame, setLoadingFrame] = useState(false);
  const seq = useRef(0);

  const current = nav.index >= 0 ? nav.entries[nav.index] : null;
  const src = current ? current.url : null;

  const goTo = (raw: string) => {
    const parsed = normalizeUserUrl(raw);
    if (!parsed.url) { setError(parsed.error ?? "Invalid URL"); return; }
    try {
      const target = new URL(parsed.url);
      const port = Number(target.port || (target.protocol === "https:" ? 443 : 80));
      if (BLOCKED_LOOPBACK_PORTS.includes(port)) { setError(`Port ${port} is blocked by the browser proxy`); return; }
    } catch { /* normalizeUserUrl already validated */ }
    const next = parsed.url;
    if (current?.url === next) { setError(null); setReloadKey((k) => k + 1); return; }
    setError(null);
    setInput(next);
    setLoadingFrame(true);
    setNav((s) => ({ entries: [...s.entries.slice(0, s.index + 1), { url: next, key: ++seq.current }], index: s.index + 1 }));
  };

  const step = (delta: number) => {
    const i = nav.index + delta;
    if (i < 0 || i >= nav.entries.length) return;
    setNav({ ...nav, index: i });
    setInput(nav.entries[i].url);
    setLoadingFrame(true);
  };

  const canBack = nav.index > 0;
  const canForward = nav.index >= 0 && nav.index < nav.entries.length - 1;

  return (
    <div className="sa-hpanel-body" style={{ maxWidth: "none", gap: 8 }}>
      <form onSubmit={(e) => { e.preventDefault(); goTo(input); }} style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <button type="button" className="sa-btn sa-btn-ghost" title="Back" aria-label="Back" disabled={!canBack} onClick={() => step(-1)}><ArrowLeft size={14} /></button>
        <button type="button" className="sa-btn sa-btn-ghost" title="Forward" aria-label="Forward" disabled={!canForward} onClick={() => step(1)}><ArrowRight size={14} /></button>
        <button type="button" className="sa-btn sa-btn-ghost" title="Reload" aria-label="Reload" disabled={!current} onClick={() => { setReloadKey((k) => k + 1); setLoadingFrame(true); }}><RotateCw size={14} /></button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter an HTTP(S) address"
          aria-label="Enter an HTTP(S) address"
          spellCheck={false}
          style={{ flex: 1, minWidth: 100 }}
        />
        <button type="submit" className="sa-btn sa-btn-ghost" title="Go" aria-label="Go" disabled={!input.trim()}><Link2 size={14} /></button>
        <button type="button" className="sa-btn sa-btn-ghost" title="Open in system browser" aria-label="Open in system browser" disabled={!current} onClick={() => { if (current) window.open(current.url, "_blank", "noopener,noreferrer"); }}>
          <ExternalLink size={14} />
        </button>
      </form>

      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <span className="sa-hmuted" style={{ fontSize: 11 }}>Quick ports:</span>
        {QUICK_PORTS.map((port) => (
          <button key={port} type="button" className="sa-btn sa-btn-ghost" title={`http://localhost:${port}`} onClick={() => goTo(`http://localhost:${port}`)} style={{ fontSize: 11 }}>
            :{port}
          </button>
        ))}
      </div>

      {error && <div role="alert" style={{ color: "#e5484d", fontSize: 12 }}>{error}</div>}

      {src ? (
        <div style={{ position: "relative", minHeight: 320 }}>
          {loadingFrame && <div className="sa-hmuted" style={{ position: "absolute", inset: "8px auto auto 8px", display: "flex", gap: 6, alignItems: "center", fontSize: 11, zIndex: 1 }}><Loader2 size={11} className="animate-spin" /> Opening…</div>}
          <iframe
            key={`${current?.key}:${reloadKey}`}
            src={src}
            title="Browser preview"
            sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            onLoad={() => setLoadingFrame(false)}
            onError={() => { setLoadingFrame(false); setError("The page could not be loaded"); }}
            style={{ width: "100%", height: "62vh", minHeight: 320, border: "1px solid rgba(128,128,128,.25)", borderRadius: 8, background: "#fff" }}
          />
        </div>
      ) : (
        <div className="sa-hmuted" style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Globe size={14} /> Enter an HTTP(S) address to start browsing
        </div>
      )}
    </div>
  );
}
