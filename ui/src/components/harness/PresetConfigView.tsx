"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Check, Copy, X } from "lucide-react";
import { LoadingRows } from "./ui";

const MONO = "var(--font-mono), ui-monospace, monospace";

/** Pretty-print JSON when it parses; otherwise keep the raw YAML/text source. */
function formatConfig(raw: string): { text: string; kind: "json" | "yaml" | "text" } {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return { text: JSON.stringify(JSON.parse(trimmed), null, 2), kind: "json" };
    } catch {
      /* not valid JSON; fall through */
    }
  }
  return { text: raw, kind: trimmed.startsWith("---") || /^[\w.-]+\s*:/m.test(trimmed) ? "yaml" : "text" };
}

/**
 * Copy text, falling back to the legacy execCommand path because the async
 * clipboard API is unavailable in insecure contexts such as plain-HTTP LAN.
 */
async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the textarea fallback */
    }
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Overlay dialog showing one agent preset's configuration source. Rendered
 * through a portal; Escape, the backdrop, or Close dismisses it.
 */
export function PresetConfigView({ presetId, content, error, loading, onClose }: {
  presetId: string;
  content?: string;
  error?: string;
  loading?: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  const formatted = useMemo(() => (content ? formatConfig(content) : undefined), [content]);
  const lines = useMemo(() => formatted?.text.split("\n") ?? [], [formatted]);
  const gutter = Math.max(2, String(lines.length).length);

  useEffect(() => setMounted(true), []);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (copyState === "idle") return;
    const t = window.setTimeout(() => setCopyState("idle"), 2000);
    return () => window.clearTimeout(t);
  }, [copyState]);

  // Focus the dialog on open, restore the trigger on close, handle Escape and Tab.
  useEffect(() => {
    if (!mounted) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      } else if (e.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), [tabindex]:not([tabindex='-1'])");
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [mounted]);

  const copy = async () => setCopyState((await copyText(formatted?.text ?? content ?? "")) ? "ok" : "fail");

  if (!mounted) return null;

  const meta = formatted && !loading && !error ? `${formatted.kind.toUpperCase()} · ${lines.length} lines` : null;
  return createPortal(
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(3px)" }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        style={{ width: "min(860px, 100%)", maxHeight: "92vh", display: "flex", flexDirection: "column", outline: "none", background: "var(--sa-surface)", color: "var(--sa-text)", border: "1px solid var(--sa-line)", borderRadius: "var(--sa-radius-lg)", boxShadow: "0 24px 70px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", padding: "12px 16px", borderBottom: "1px solid var(--sa-line)" }}>
          <div style={{ flex: 1, minWidth: 160 }}>
            <div id={titleId} style={{ fontSize: 14, fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              Configuration · <span className="sa-mono">{presetId}</span>
            </div>
            {meta ? <div className="sa-hmuted">{meta}</div> : null}
          </div>
          <button type="button" className="sa-btn sa-btn-ghost" onClick={() => void copy()} disabled={!content || loading || !!error} aria-live="polite">
            {copyState === "ok" ? <Check size={12} /> : copyState === "fail" ? <AlertTriangle size={12} /> : <Copy size={12} />}
            {copyState === "ok" ? "Copied" : copyState === "fail" ? "Copy failed" : "Copy"}
          </button>
          <button type="button" className="sa-btn sa-btn-ghost" onClick={onClose} aria-label="Close configuration dialog">
            <X size={13} /> Close
          </button>
        </div>

        <div style={{ padding: 16, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {error ? (
            <div role="alert" style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "12px 14px", borderRadius: "var(--sa-radius-md)", border: "1px solid color-mix(in srgb, var(--sa-danger) 40%, transparent)", background: "color-mix(in srgb, var(--sa-danger) 10%, transparent)", color: "var(--sa-danger)", fontSize: 12.5, lineHeight: 1.5 }}>
              <AlertTriangle size={15} style={{ flex: "none", marginTop: 1 }} />
              <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                <div style={{ fontWeight: 650, fontSize: 13 }}>Could not load the configuration</div>
                <div>{error}</div>
                <div className="sa-hmuted" style={{ marginTop: 6 }}>Retry: close this dialog and choose “View configuration” again.</div>
              </div>
            </div>
          ) : loading ? (
            <LoadingRows rows={7} label={`Loading configuration for ${presetId}…`} />
          ) : !formatted || formatted.text.length === 0 ? (
            <div className="sa-hmuted" role="status">No configuration content was returned for this preset.</div>
          ) : (
            <div style={{ maxHeight: "70vh", overflow: "auto", border: "1px solid var(--sa-line)", borderRadius: "var(--sa-radius-md)", background: "var(--sa-chip)" }}>
              <pre style={{ margin: 0, padding: "12px 0", fontFamily: MONO, fontSize: 12, lineHeight: 1.55, whiteSpace: "pre-wrap", overflowWrap: "anywhere", tabSize: 2 }}>
                {lines.map((line, i) => (
                  <div key={i} style={{ display: "flex", minWidth: "100%" }}>
                    <span aria-hidden="true" style={{ flex: "none", width: `${gutter + 2}ch`, paddingRight: 12, textAlign: "right", opacity: 0.45, userSelect: "none" }}>{i + 1}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>{line === "" ? "\u00a0" : line}</span>
                  </div>
                ))}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default PresetConfigView;
