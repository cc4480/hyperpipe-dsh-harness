"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const MONO = "var(--font-mono), ui-monospace, monospace";

/** Renders the bold and inline-code spans used by the guide strings. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} style={{ fontFamily: MONO, fontSize: "0.92em", background: "var(--sa-chip)", border: "1px solid var(--sa-line)", borderRadius: 4, padding: "1px 5px" }}>
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** Clipboard API first, hidden-textarea fallback for insecure (plain HTTP) origins. */
async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* fall through to execCommand */
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.cssText = "position:fixed;opacity:0";
  document.body.appendChild(area);
  area.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Copy failed");
  } finally {
    area.remove();
  }
}

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    if (timer.current) clearTimeout(timer.current);
    try {
      await copyText(text);
      setState("copied");
      timer.current = setTimeout(() => setState("idle"), 1500);
    } catch {
      setState("error");
    }
  };
  return (
    <button type="button" className="sa-btn sa-btn-ghost" style={{ fontSize: 11, padding: "3px 8px", flexShrink: 0 }} onClick={() => void copy()}>
      {state === "copied" ? "Copied" : state === "error" ? "Copy failed" : "Copy"}
    </button>
  );
}

/** Minimal markdown: ### headings, > prompt quotes (with Copy), paragraphs. */
function GuideMarkdown({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13, lineHeight: 1.55 }}>
      {text.trim().split(/\n\s*\n/).map((block, i) => {
        if (block.startsWith("### ")) {
          return <h4 key={i} style={{ margin: "6px 0 0", fontSize: 13, fontWeight: 600 }}><Inline text={block.slice(4)} /></h4>;
        }
        if (block.startsWith(">")) {
          const prompt = block.replace(/^>\s?/, "");
          return (
            <blockquote key={i} style={{ margin: 0, display: "flex", gap: 8, alignItems: "flex-start", padding: "8px 10px", borderLeft: "3px solid var(--sa-accent-line)", background: "var(--sa-chip)", borderRadius: "0 var(--sa-radius-sm) var(--sa-radius-sm) 0" }}>
              <div style={{ flex: 1, minWidth: 0, fontFamily: MONO, fontSize: 12, whiteSpace: "pre-wrap" }}><Inline text={prompt} /></div>
              <CopyButton text={prompt} />
            </blockquote>
          );
        }
        return <p key={i} style={{ margin: 0, whiteSpace: "pre-wrap" }}><Inline text={block} /></p>;
      })}
    </div>
  );
}

/** Overlay dialog that explains one agent preset ("Mode details" / "How to use"). */
export function PresetGuide({ title, intro, markdown, onClose }: { title: string; intro: string; markdown: string; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    const dialog = dialogRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      closeRef.current();
    };
    document.addEventListener("keydown", onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "rgba(4, 8, 12, 0.6)", backdropFilter: "blur(2px)" }}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        style={{ display: "flex", flexDirection: "column", width: "min(720px, 100%)", maxHeight: "85vh", background: "var(--sa-panel)", color: "var(--sa-text)", border: "1px solid var(--sa-line)", borderRadius: "var(--sa-radius-lg)", boxShadow: "0 24px 80px rgba(0, 0, 0, 0.45)", overflow: "hidden", outline: "none" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderBottom: "1px solid var(--sa-line)" }}>
          <h2 id={titleId} style={{ flex: 1, margin: 0, fontSize: 15, fontWeight: 600 }}>{title}</h2>
          <button type="button" className="sa-btn sa-btn-ghost" aria-label="Close" onClick={onClose}><X size={14} /></button>
        </div>
        <div style={{ overflowY: "auto", maxHeight: "70vh", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ color: "var(--sa-text-muted)", fontSize: 13, lineHeight: 1.55 }}>{intro}</div>
          <GuideMarkdown text={markdown} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default PresetGuide;
