"use client";
import { Bot, FileText, Files, Globe, LayoutGrid, ListChecks, ListTree, PackageOpen, PanelRight, Terminal as TermIcon, Timer, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import StartTab, { type StartTabProps } from "./StartTab";
import { CompassGlyph } from "./guide/tabs/guide/GuideTitle";
import AgentsTab from "./AgentsTab";
import BrowserTab from "./BrowserTab";
import DeliverablesTab from "./DeliverablesTab";
import DocumentTab from "./DocumentTab";
import FilesTab from "./FilesTab";
import JobsTab from "./JobsTab";
import OutputTab from "./OutputTab";
import PlanTab from "./PlanTab";
import TerminalTab from "./TerminalTab";
import { TabErrorBoundary } from "./TabErrorBoundary";
import { rightSidebarCss } from "./tabStyle";
import { PanelHeader } from "../ui";

type Tab = { id: string; label: string; icon: ReactNode; Component: ComponentType<StartTabProps> };
const S = 14;
export const RIGHT_TABS: Tab[] = [
  { id: "start", label: "Start", icon: <LayoutGrid size={S} />, Component: StartTab },
  { id: "terminal", label: "Terminal", icon: <TermIcon size={S} />, Component: TerminalTab },
  { id: "browser", label: "Browser", icon: <Globe size={S} />, Component: BrowserTab },
  { id: "files", label: "Files", icon: <Files size={S} />, Component: FilesTab },
  { id: "document", label: "Preview", icon: <FileText size={S} />, Component: DocumentTab },
  { id: "output", label: "Output", icon: <ListTree size={S} />, Component: OutputTab },
  { id: "deliverables", label: "Deliverables", icon: <PackageOpen size={S} />, Component: DeliverablesTab },
  { id: "plan", label: "Plan & Goal", icon: <ListChecks size={S} />, Component: PlanTab },
  { id: "jobs", label: "Jobs", icon: <Timer size={S} />, Component: JobsTab },
  { id: "agents", label: "Agents", icon: <Bot size={S} />, Component: AgentsTab },
];

// ── Resizable dock ──────────────────────────────────────────────────────────
const WIDTH_STORAGE_KEY = "sa-right-width";
const MIN_WIDTH = 240;
const MAX_WIDTH_RATIO = 0.8;
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;

/** Largest allowed dock width: 80% of the viewport (may be below MIN on tiny screens). */
function maxRightWidth(): number {
  return typeof window === "undefined" ? Number.POSITIVE_INFINITY : Math.round(window.innerWidth * MAX_WIDTH_RATIO);
}

/** Clamp a dock width to 320px..80vw so a stored or dragged value can never leave the viewport. */
function clampRightWidth(value: number): number {
  return Math.round(Math.min(maxRightWidth(), Math.max(MIN_WIDTH, value)));
}

/** Read the stored dock width. Storage can be blocked (private mode, sandboxed iframe) and throw. */
function readStoredRightWidth(): number | null {
  try {
    const raw = window.localStorage.getItem(WIDTH_STORAGE_KEY);
    const stored = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(stored) ? clampRightWidth(stored) : null;
  } catch {
    return null;
  }
}

/** Persist the dock width. Failures are non-fatal: the drag still works this session. */
function storeRightWidth(value: number): void {
  try {
    window.localStorage.setItem(WIDTH_STORAGE_KEY, String(Math.round(value)));
  } catch {
    /* Blocked or full storage: keep the in-memory width only. */
  }
}

const ACTIVE_TAB_STORAGE_KEY = "sa-right-active-tab";

/** Read the tab the dock last showed. Storage can be blocked and throw. */
function readStoredActiveTab(): string | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
    return raw !== null && RIGHT_TABS.some((t) => t.id === raw) ? raw : null;
  } catch {
    return null;
  }
}

/** Persist the shown tab so a close -> reopen lands back on it. Failures are non-fatal. */
function storeActiveTab(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, id);
  } catch {
    /* Blocked or full storage: reopening just lands on the Start guide. */
  }
}

/** Forget the stored dock width so the responsive default comes back. */
function clearStoredRightWidth(): void {
  try {
    window.localStorage.removeItem(WIDTH_STORAGE_KEY);
  } catch {
    /* Blocked storage: nothing to clear. */
  }
}

/**
 * Publish the dock width to the shell so the chat column follows the drag.
 * globals.css reads --sa-right-width for BOTH the dock's own width and the
 * chat container's right padding \u2014 one variable, two consumers, the left
 * rail's pattern (--openui-agent-sidebar-width inside the library's flex
 * container). The dock is position:fixed (pre-existing design, unchanged),
 * so the var is published on .sa-shell: the nearest ancestor shared by the
 * dock and the chat container. Null clears it back to the stylesheet
 * default (var(--sa-sidebar-width)).
 */
function publishRightWidth(from: HTMLElement | null, value: number | null): void {
  const shell = (from?.closest(".sa-shell") ?? document.querySelector(".sa-shell")) as HTMLElement | null;
  if (!shell) return;
  if (value === null) shell.style.removeProperty("--sa-right-width");
  else shell.style.setProperty("--sa-right-width", `${Math.round(value)}px`);
}

/**
 * Right-sidebar polish on top of globals.css. The header carries page chips
 * the way the DeepSeek harness's right sidebar does — one chip per open page
 * (the Start guide and the page it opened) — not a toolbar of every tab:
 * destinations live in the Start guide, so each function appears once.
 */
const rightSidebarPolishCss = `
.sa-right-chip {
  display: inline-flex; align-items: center; gap: 6px;
  height: 32px; padding: 0 10px; border: 0; border-radius: var(--sa-radius-sm);
  background: transparent; color: var(--sa-muted); font: inherit; font-size: 12.5px;
  white-space: nowrap;
  transition: background-color .15s ease, color .15s ease, box-shadow .15s ease;
}
button.sa-right-chip { cursor: pointer; }
button.sa-right-chip:hover { background: var(--sa-hover); color: inherit; }
.sa-right-chip.is-active {
  background: var(--sa-signal-dim, rgba(63,185,80,.18));
  color: var(--sa-accent, #3fb950);
  box-shadow: inset 0 0 0 1px var(--sa-accent-line, rgba(63,185,80,.4));
}
.sa-right-chip:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: 1px; }
.sa-right-chip:active { transform: translateY(0.5px); }
/* Close control matches the chips: 32px square, 8px radius, aligned to the row. */
.sa-right-tabs .sa-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: var(--sa-radius-sm);
}
.sa-right-resize { transition: background-color .15s ease; }
.sa-right-resize:hover,
.sa-right-resize:focus-visible,
.sa-right[data-resizing] .sa-right-resize { background: var(--sa-signal-dim); }
.sa-right-resize:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: -2px; }
.sa-right-body {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, currentColor 22%, transparent) transparent;
}
.sa-right-body::-webkit-scrollbar { width: 10px; height: 10px; }
.sa-right-body::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, currentColor 18%, transparent);
  border: 3px solid transparent;
  border-radius: 999px;
  background-clip: content-box;
}
`;

/** Harness right sidebar, native in the Studio: the Start guide is the home page; a picked destination replaces it in the pane. */
export function RightSidebar({
  onClose,
  onOpenPanel,
  onOpenDeck,
}: {
  onClose: () => void;
  onOpenPanel: (id: string) => void;
  onOpenDeck: () => void;
}) {
  // The dock opens on the Start guide (the harness seeds a fresh pane with
  // the guide); picking a destination swaps the pane to that page.
  const [active, setActive] = useState<string>(() => readStoredActiveTab() ?? "start");
  const tab = RIGHT_TABS.find((t) => t.id === active) ?? RIGHT_TABS[0];
  const C = tab.Component;

  // Shell chosen in the Start menu's terminal entry, handed to the Terminal tab.
  const [terminalShell, setTerminalShell] = useState<string | undefined>(undefined);
  const openTerminal = useCallback((shellPath?: string) => {
    setTerminalShell(shellPath);
    setActive("terminal");
  }, []);

  // Remember the shown tab: closing the dock unmounts it (page.tsx owns the
  // open state), and the left sidebar this mirrors never loses its place
  // because it stays mounted. The stored tab is the dock's equivalent.
  useEffect(() => {
    storeActiveTab(active);
  }, [active]);

  // Resizable dock, like the left rail: drag the handle, width persisted and clamped to 320px..80vw.
  const [width, setWidth] = useState<number | null>(null);
  const [resizing, setResizing] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const resizeCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    const stored = readStoredRightWidth();
    setWidth(stored);
    publishRightWidth(asideRef.current, stored);
    // Keep an explicit width inside the viewport when the window shrinks.
    const onWindowResize = () => setWidth((w) => (w === null ? w : clampRightWidth(w)));
    window.addEventListener("resize", onWindowResize);
    return () => window.removeEventListener("resize", onWindowResize);
  }, []);

  // End a drag that is still running when the sidebar unmounts (e.g. closed mid-drag).
  useEffect(() => () => resizeCleanup.current?.(), []);

  const startResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    resizeCleanup.current?.();
    const handle = event.currentTarget;
    const aside = handle.parentElement;
    if (!aside) return;
    const startX = event.clientX;
    const startWidth = aside.getBoundingClientRect().width;
    let latest = clampRightWidth(startWidth);
    const previousUserSelect = document.body.style.userSelect;
    const previousCursor = document.body.style.cursor;
    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";
    setResizing(true);
    try {
      // Capture so moves keep coming even over tabs that host iframes.
      handle.setPointerCapture(event.pointerId);
    } catch {
      /* Unsupported: the window listeners below still track a plain drag. */
    }
    const move = (e: PointerEvent) => {
      latest = clampRightWidth(startWidth + (startX - e.clientX));
      setWidth(latest);
      publishRightWidth(aside, latest);
    };
    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      document.body.style.userSelect = previousUserSelect;
      document.body.style.cursor = previousCursor;
      setResizing(false);
      storeRightWidth(latest);
      publishRightWidth(aside, latest);
      resizeCleanup.current = null;
    };
    resizeCleanup.current = finish;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  }, []);

  const applyWidth = useCallback((next: number) => {
    const clamped = clampRightWidth(next);
    setWidth(clamped);
    storeRightWidth(clamped);
    publishRightWidth(asideRef.current, clamped);
  }, []);

  const resetWidth = useCallback(() => {
    clearStoredRightWidth();
    setWidth(null);
    publishRightWidth(asideRef.current, null);
  }, []);

  // Keyboard resizing mirrors the drag: left grows, right shrinks, Home/End hit the bounds.
  const onHandleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const current = width ?? Math.round(asideRef.current?.getBoundingClientRect().width ?? 272);
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = current + step;
    else if (event.key === "ArrowRight") next = current - step;
    else if (event.key === "Home") next = MIN_WIDTH;
    else if (event.key === "End") next = maxRightWidth();
    else if (event.key === "Enter") {
      event.preventDefault();
      resetWidth();
      return;
    }
    if (next === null) return;
    event.preventDefault();
    applyWidth(next);
  };

  return (
    <aside
      ref={asideRef}
      className="sa-right"
      aria-label="Harness right sidebar"
      data-resizing={resizing || undefined}
      style={{ containerType: "inline-size", ...(width ? { width } : {}) }}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize right sidebar"
        aria-valuemin={MIN_WIDTH}
        aria-valuenow={width ?? undefined}
        tabIndex={0}
        title="Drag to resize · double-click to reset"
        className="sa-right-resize"
        onPointerDown={startResize}
        onKeyDown={onHandleKeyDown}
        onDoubleClick={resetWidth}
        style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, cursor: "col-resize", zIndex: 4, touchAction: "none", userSelect: "none" }}
      />
      <style>{rightSidebarCss}</style>
      <style>{rightSidebarPolishCss}</style>
      <PanelHeader
        dense
        divided={false}
        className="sa-right-tabs"
        style={{
          flexWrap: "nowrap",
          gap: 8,
          height: 48,
          minHeight: 48,
          padding: "0 12px",
          borderBottom: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
        }}
        onClose={onClose}
        closeLabel="Close right sidebar"
        closeIcon={<X size={S} aria-hidden="true" />}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "1 1 auto", minWidth: 0 }} aria-label="Open pages">
          {active === "start" ? (
            <span className="sa-right-chip is-active" aria-current="page">
              <CompassGlyph size={14} />
              Start
            </span>
          ) : (
            <>
              <button type="button" className="sa-right-chip" onClick={() => setActive("start")} title="Start">
                <CompassGlyph size={14} />
                Start
              </button>
              <span className="sa-right-chip is-active" aria-current="page">
                {tab.icon}
                {tab.label}
              </span>
            </>
          )}
        </div>
      </PanelHeader>
      <div
        className="sa-right-body"
        role="tabpanel"
        aria-label={tab.label}
        tabIndex={0}
        style={{ padding: 12 }}
      >
        <div style={{ display: "flex", flexDirection: "column", minHeight: 220 }}>
          <TabErrorBoundary key={tab.id} tabId={tab.id} label={tab.label}>
            <C
              onNavigate={(id) => setActive(id)}
              onOpenPanel={onOpenPanel}
              onOpenDeck={onOpenDeck}
              onOpenTerminal={openTerminal}
              terminalShell={terminalShell}
              dockTabs={RIGHT_TABS}
            />
          </TabErrorBoundary>
        </div>
      </div>
    </aside>
  );
}

// ── Collapsed dock: the edge rail ───────────────────────────────────────────
/**
 * The left sidebar never unmounts when it collapses: it shrinks to a 68px
 * rail (--sa-sidebar-width-collapsed, globals.css) and its header toggle
 * stays on the rail as the reopen button. The dock's open state lives in
 * page.tsx, which unmounts RightSidebar on close, so the mirror is a sibling
 * component rendered in the closed state: a slim strip on the right edge,
 * styled from the same tokens as .sa-right (fixed, full height, panel
 * background, left hairline, same z-index), carrying one reopen button at
 * the top where the open dock's header row sits.
 */
const rightSidebarRailCss = `
.sa-right-rail {
  position: fixed; top: 0; right: 0; bottom: 0;
  width: 68px; z-index: 25;
  display: flex; flex-direction: column; align-items: center;
  padding-top: 8px;
  background: var(--sa-panel-bg);
  border-left: 1px solid var(--sa-line);
  backdrop-filter: blur(12px);
}
.sa-right-rail-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; padding: 0;
  border: 0; border-radius: var(--sa-radius-sm);
  background: transparent; color: var(--sa-muted); font: inherit;
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
.sa-right-rail-btn:hover { background: var(--sa-hover); color: inherit; }
.sa-right-rail-btn:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: 1px; }
.sa-right-rail-btn:active { transform: translateY(0.5px); }
`;

/** Slim right-edge strip shown while the dock is closed; its button reopens the dock. */
export function RightSidebarRail({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="sa-right-rail">
      <style>{rightSidebarRailCss}</style>
      <button
        type="button"
        className="sa-right-rail-btn"
        onClick={onOpen}
        aria-label="Open right sidebar"
        title="Open right sidebar"
      >
        <PanelRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
