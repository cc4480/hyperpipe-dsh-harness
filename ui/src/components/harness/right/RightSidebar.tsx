"use client";
import { Bot, FileText, Files, Globe, LayoutGrid, ListChecks, ListTree, PackageOpen, Terminal as TermIcon, Timer, Waypoints, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import StartTab, { type StartTabProps } from "./StartTab";
import AgentsTab from "./AgentsTab";
import BrowserTab from "./BrowserTab";
import DeliverablesTab from "./DeliverablesTab";
import DocumentTab from "./DocumentTab";
import FilesTab from "./FilesTab";
import JobsTab from "./JobsTab";
import OutputTab from "./OutputTab";
import PlanTab from "./PlanTab";
import TerminalTab from "./TerminalTab";
import TrajectoryTab from "./TrajectoryTab";
import { TabErrorBoundary } from "./TabErrorBoundary";
import { rightSidebarCss, tabButtonStyle, tabStripMask, tabStripStyle, useRightTab } from "./tabStyle";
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
  { id: "trajectory", label: "Trajectory", icon: <Waypoints size={S} />, Component: TrajectoryTab },
  { id: "agents", label: "Agents", icon: <Bot size={S} />, Component: AgentsTab },
];

const TAB_IDS = RIGHT_TABS.map((t) => t.id);
const tabDomId = (id: string) => `sa-right-tab-${id}`;
const panelDomId = (id: string) => `sa-right-panel-${id}`;

// ── Resizable dock ──────────────────────────────────────────────────────────
const WIDTH_STORAGE_KEY = "sa-right-width";
const MIN_WIDTH = 320;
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

/** Forget the stored dock width so the responsive default comes back. */
function clearStoredRightWidth(): void {
  try {
    window.localStorage.removeItem(WIDTH_STORAGE_KEY);
  } catch {
    /* Blocked storage: nothing to clear. */
  }
}

/**
 * Right-sidebar polish on top of globals.css:
 * - labels collapse to icons when the dock is narrow (container query),
 * - hover / active / focus read as three distinct states,
 * - the tab strip hints at overflow with a fade instead of a scrollbar.
 */
const rightSidebarPolishCss = `
.sa-right-tab {
  transition: background-color .15s ease, color .15s ease, opacity .15s ease, box-shadow .15s ease;
}
/* 32px control on the 8px grid; inactive tabs muted, active tabs in the signal accent. */
.sa-right .sa-right-tab {
  height: 32px;
  padding: 0 8px;
  gap: 4px;
  border-radius: var(--sa-radius-sm);
  color: var(--sa-muted);
  opacity: 1;
}
.sa-right .sa-right-tab:hover { background: var(--sa-hover); color: inherit; }
.sa-right .sa-right-tab.is-active {
  background: var(--sa-signal-dim, rgba(63,185,80,.18));
  color: var(--sa-accent, #3fb950);
  box-shadow: inset 0 0 0 1px var(--sa-accent-line, rgba(63,185,80,.4));
}
.sa-right .sa-right-tab:active { transform: translateY(0.5px); }
/* Close control matches the tabs: 32px square, 8px radius, aligned to the row. */
.sa-right-tabs .sa-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: var(--sa-radius-sm);
}
.sa-right [role="tablist"] { scrollbar-width: none; }
.sa-right [role="tablist"]::-webkit-scrollbar { display: none; }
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
@container (max-width: 430px) {
  .sa-right-tab .sa-tab-label { display: none; }
  .sa-right-tab { padding: 0 8px; }
}
`;

/** Harness right sidebar, native in the Studio: tabbed docked panel (Terminal, Browser, Files, ...). */
export function RightSidebar({
  onClose,
  onOpenPanel,
  onOpenDeck,
}: {
  onClose: () => void;
  onOpenPanel: (id: string) => void;
  onOpenDeck: () => void;
}) {
  const [active, selectTab] = useRightTab(TAB_IDS, "start");
  const tab = RIGHT_TABS.find((t) => t.id === active) ?? RIGHT_TABS[0];
  const C = tab.Component;

  // Resizable dock, like the left rail: drag the handle, width persisted and clamped to 320px..80vw.
  const [width, setWidth] = useState<number | null>(null);
  const [resizing, setResizing] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const resizeCleanup = useRef<(() => void) | null>(null);

  useEffect(() => {
    setWidth(readStoredRightWidth());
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
    };
    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      document.body.style.userSelect = previousUserSelect;
      document.body.style.cursor = previousCursor;
      setResizing(false);
      storeRightWidth(latest);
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
  }, []);

  const resetWidth = useCallback(() => {
    clearStoredRightWidth();
    setWidth(null);
  }, []);

  // Keyboard resizing mirrors the drag: left grows, right shrinks, Home/End hit the bounds.
  const onHandleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const current = width ?? Math.round(asideRef.current?.getBoundingClientRect().width ?? 520);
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

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [scrollable, setScrollable] = useState({ left: false, right: false });

  // Track which edges of the tab strip can scroll so the fade only appears there.
  const measureStrip = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setScrollable((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    measureStrip();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measureStrip);
    observer?.observe(el);
    window.addEventListener("resize", measureStrip);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measureStrip);
    };
  }, [measureStrip]);

  // Reveal a tab by nudging the strip's own scrollLeft; never scroll the page or ancestors.
  // Runs on explicit selection only, so the strip still starts at the first tab on mount.
  const revealTab = useCallback((id: string) => {
    const strip = stripRef.current;
    const node = tabRefs.current[id];
    if (!strip || !node) return;
    const stripRect = strip.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    if (nodeRect.left < stripRect.left) strip.scrollLeft -= stripRect.left - nodeRect.left + 4;
    else if (nodeRect.right > stripRect.right) strip.scrollLeft += nodeRect.right - stripRect.right + 4;
  }, []);

  const select = useCallback(
    (id: string, moveFocus = false) => {
      selectTab(id);
      if (moveFocus) tabRefs.current[id]?.focus();
      revealTab(id);
    },
    [selectTab, revealTab],
  );

  // Roving tabIndex: arrows move selection (and focus), Home/End jump to the edges.
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = RIGHT_TABS.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    select(RIGHT_TABS[next].id, true);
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
        <div
          ref={stripRef}
          role="tablist"
          aria-label="Right sidebar tabs"
          aria-orientation="horizontal"
          style={{ ...tabStripStyle, scrollbarWidth: "none", ...tabStripMask(scrollable.left, scrollable.right) }}
          onScroll={measureStrip}
        >
          {RIGHT_TABS.map((t, index) => {
            const selected = t.id === tab.id;
            return (
              <button
                key={t.id}
                ref={(node) => { tabRefs.current[t.id] = node; }}
                type="button"
                role="tab"
                id={tabDomId(t.id)}
                aria-selected={selected}
                aria-controls={panelDomId(t.id)}
                aria-label={t.label}
                tabIndex={selected ? 0 : -1}
                title={t.label}
                className={`sa-right-tab ${selected ? "is-active" : ""}`}
                style={tabButtonStyle}
                onClick={() => select(t.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {t.icon}
                <span className="sa-tab-label">{t.label}</span>
              </button>
            );
          })}
        </div>
      </PanelHeader>
      <div
        className="sa-right-body"
        role="tabpanel"
        id={panelDomId(tab.id)}
        aria-labelledby={tabDomId(tab.id)}
        tabIndex={0}
        style={{ padding: 12 }}
      >
        <div style={{ display: "flex", flexDirection: "column", minHeight: 220 }}>
          <TabErrorBoundary key={tab.id} tabId={tab.id} label={tab.label}>
            <C
              onNavigate={(id) => select(id)}
              onOpenPanel={onOpenPanel}
              onOpenDeck={onOpenDeck}
            />
          </TabErrorBoundary>
        </div>
      </div>
    </aside>
  );
}
