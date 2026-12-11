"use client";
/**
 * Document preview tab, mirroring the harness' sidebar document preview:
 * a path entry, then the file's title row (type icon, size, mtime, reload,
 * auto refresh, wrap, download, PDF view) and a typed body (text, image, PDF,
 * HTML, office conversion) with the harness' preview copy.
 */
import { Download, FileText, Image as ImageIcon, Loader2, RefreshCw, WrapText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fmtBytes } from "./tabKit";

type Info = { path: string; name: string; ext: string; size: number; mtimeMs: number; office: boolean; convertible: boolean };
type View = "preview" | "raw" | "pdf";

const TEXT_EXTS = new Set([
  ".txt", ".md", ".markdown", ".json", ".jsonl", ".csv", ".tsv", ".log", ".xml", ".yaml", ".yml",
  ".toml", ".ini", ".cfg", ".conf", ".env", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".css", ".scss", ".py", ".rb", ".rs", ".go", ".java", ".kt", ".c", ".h", ".cpp", ".hpp",
  ".cs", ".php", ".sh", ".bash", ".zsh", ".sql", ".graphql", ".diff", ".patch",
]);
const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".bmp", ".ico", ".avif"]);
const docUrl = (path: string, mode: string) => `/api/harness/document?path=${encodeURIComponent(path)}&mode=${mode}`;
/**
 * Untrusted HTML/SVG previews run without Studio's origin (no allow-same-origin),
 * matching the route's CSP sandbox. Their links may open windows (allow-popups):
 * the desktop shell sends only http(s) URLs to the system browser, and popups
 * stay sandboxed (no allow-popups-to-escape-sandbox).
 * PDF iframes stay unsandboxed: Chromium blocks its PDF viewer inside a
 * sandboxed iframe.
 */
const PREVIEW_SANDBOX = "allow-scripts allow-forms allow-popups";

/** Map the document route's failures onto the harness preview copy. */
function previewFailure(message: string): string {
  if (/ENOENT|not found/i.test(message)) return "File not found. It may have been moved or deleted.";
  if (/not a file/i.test(message)) return "Not a regular file, nothing to display.";
  if (/outside allowed/i.test(message)) return "This path is outside the workspace roots the preview may read.";
  return `Read failed: ${message}`;
}

export default function DocumentTab() {
  const [path, setPath] = useState("");
  const [loaded, setLoaded] = useState<string | null>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [text, setText] = useState<{ text: string; truncated: boolean } | null>(null);
  const [view, setView] = useState<View>("preview");
  const [wrap, setWrap] = useState(true);
  const [auto, setAuto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  const get = async (target: string, mode: string) => {
    const res = await fetch(docUrl(target, mode));
    const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
    return body;
  };

  const load = async (raw?: string, quiet = false) => {
    const target = (raw ?? loaded ?? path).trim();
    if (!target || (loading && !quiet)) return;
    if (!quiet) { setLoading(true); setError(null); setInfo(null); setText(null); setLoaded(null); }
    try {
      const i: Info = await get(target, "info");
      if (!alive.current) return;
      setInfo(i);
      setLoaded(target);
      setPath(target);
      const textLike = TEXT_EXTS.has(i.ext);
      if (view !== "raw" || textLike) {
        if (textLike) {
          const t = await get(target, "text");
          if (!alive.current) return;
          setText({ text: t.text ?? "", truncated: !!t.truncated });
        } else setText(null);
      }
    } catch (e) {
      if (alive.current) setError((e as Error).message);
    } finally {
      if (alive.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (!auto || !loaded || loading) return;
    const timer = setInterval(() => { void load(loaded, true); }, 5000);
    return () => clearInterval(timer);
  }, [auto, loaded, loading]);

  const isText = info !== null && TEXT_EXTS.has(info.ext);
  const isImage = info !== null && IMAGE_EXTS.has(info.ext);
  const isPdf = info !== null && (info.ext === ".pdf" || info.convertible);
  const isHtml = info !== null && [".html", ".htm"].includes(info.ext);
  const canPreview = isText || isImage || isPdf || isHtml;

  return (
    <div className="sa-hpanel-body">
      <form style={{ display: "flex", gap: 6 }} onSubmit={(e) => { e.preventDefault(); void load(); }}>
        <input
          value={path}
          onChange={(e) => setPath(e.target.value)}
          placeholder="Path (absolute, or relative to the harness workspace)"
          aria-label="Document path"
          style={{ flex: 1, minWidth: 0 }}
        />
        <button className="sa-btn sa-btn-primary" type="submit" disabled={loading || !path.trim()}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : "Open"}
        </button>
      </form>
      <div className="sa-hmuted" style={{ fontSize: 11 }}>Open a file from the Files tab, or paste its path above.</div>

      {error && <div style={{ fontSize: 12, color: "#f87171" }}>{previewFailure(error)}</div>}
      {loading && !info && <div className="sa-hmuted">Rendering document...</div>}

      {info && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", fontSize: 12, borderTop: "1px solid var(--sa-line)", paddingTop: 6 }}>
          {isImage ? <ImageIcon size={14} /> : <FileText size={14} />}
          <b style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={info.path}>{info.name}</b>
          <span className="sa-hmuted">{info.ext ? info.ext.replace(".", "").toUpperCase() : "FILE"}</span>
          <span className="sa-hmuted">{fmtBytes(info.size)}</span>
          <span className="sa-hmuted">{new Date(info.mtimeMs).toLocaleString()}</span>
          <span style={{ flex: 1 }} />
          <button className="sa-btn sa-btn-ghost" type="button" title="Read the file again" aria-label="Reload" onClick={() => void load(loaded ?? path)}>
            <RefreshCw size={12} />
          </button>
          <button className={`sa-btn sa-btn-ghost`} type="button" title="Auto refresh" aria-pressed={auto} onClick={() => setAuto((v) => !v)} style={{ fontSize: 10.5 }}>Auto</button>
          {isText && <button className="sa-btn sa-btn-ghost" type="button" title={wrap ? "Turn off line wrap" : "Turn on line wrap"} aria-pressed={wrap} onClick={() => setWrap((v) => !v)}><WrapText size={12} /></button>}
          <a className="sa-btn sa-btn-ghost" style={{ textDecoration: "none" }} href={docUrl(info.path, "download")} title="Download"><Download size={12} /></a>
        </div>
      )}

      {info && (
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {(["preview", "raw"] as const).map((mode) => (
            <button key={mode} type="button" className={`sa-btn ${view === mode ? "sa-btn-primary" : "sa-btn-ghost"}`} style={{ fontSize: 10.5 }} onClick={() => setView(mode)}>
              {mode === "preview" ? "Preview" : "Raw"}
            </button>
          ))}
          {isPdf && <button type="button" className={`sa-btn ${view === "pdf" ? "sa-btn-primary" : "sa-btn-ghost"}`} style={{ fontSize: 10.5 }} onClick={() => setView("pdf")}>PDF</button>}
        </div>
      )}

      {info && view === "preview" && isText && !text && <div className="sa-hmuted">Loading text…</div>}
      {info && view === "preview" && isText && text && (
        <>
          <pre style={{ margin: 0, padding: 10, maxHeight: "60vh", overflow: "auto", fontSize: 12, lineHeight: 1.5, background: "rgba(128,128,128,.08)", border: "1px solid rgba(128,128,128,.2)", borderRadius: 8, whiteSpace: wrap ? "pre-wrap" : "pre", wordBreak: wrap ? "break-word" : "normal" }}>
            {text.text || "(empty file)"}
          </pre>
          {text.truncated && <div className="sa-hmuted">Preview truncated at 5 MB.</div>}
        </>
      )}
      {info && view === "preview" && isImage && <img src={docUrl(info.path, "raw")} alt={info.name} style={{ maxWidth: "100%", borderRadius: 8 }} />}
      {info && view === "preview" && !isText && !isImage && (
        canPreview
          ? <iframe title={info.name} src={docUrl(info.path, isPdf ? "pdf" : "raw")} sandbox={isPdf ? undefined : PREVIEW_SANDBOX} style={{ width: "100%", height: "60vh", border: "1px solid rgba(128,128,128,.25)", borderRadius: 8, background: "#fff" }} />
          : info.office
            ? <div className="sa-hmuted">Office previews are unavailable. Enable the document preview service on the computer running DeepSeek Harness.</div>
            : <div className="sa-hmuted">Preview is not available for this file type yet.</div>
      )}
      {info && view === "raw" && (
        isText && text
          ? <pre style={{ margin: 0, padding: 10, maxHeight: "60vh", overflow: "auto", fontSize: 12, background: "rgba(128,128,128,.08)", borderRadius: 8, whiteSpace: "pre" }}>{text.text}</pre>
          : <iframe title={`${info.name} raw`} src={docUrl(info.path, "raw")} sandbox={isPdf ? undefined : PREVIEW_SANDBOX} style={{ width: "100%", height: "60vh", border: "1px solid rgba(128,128,128,.25)", borderRadius: 8, background: "#fff" }} />
      )}
      {info && view === "pdf" && <iframe title={`${info.name} PDF`} src={docUrl(info.path, "pdf")} style={{ width: "100%", height: "60vh", border: "1px solid rgba(128,128,128,.25)", borderRadius: 8, background: "#fff" }} />}

      {!info && !loading && !error && <div className="sa-hmuted">No document loaded yet.</div>}
    </div>
  );
}
