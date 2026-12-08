"use client";
import {
  ChevronRight,
  Files,
  LayoutDashboard,
  ListTree,
  Sparkles,
  Terminal,
  Waypoints,
} from "lucide-react";
import type { ReactNode } from "react";

export interface StartTabProps {
  /** Switch the right dock to one of its own tabs. */
  onNavigate: (tabId: string) => void;
  /** Open a Harness menu panel (PanelHost) by registry id. */
  onOpenPanel: (panelId: string) => void;
  /** Switch the main view to the Command Deck (the full tool catalog). */
  onOpenDeck: () => void;
}

interface StartAction {
  label: string;
  hint: string;
  icon: ReactNode;
  run: (p: StartTabProps) => void;
}

/**
 * The DeepSeek harness's right-side "Start" menu, ported to the Studio's
 * right dock: a vertical stack of full-width launch buttons. Every button
 * opens a real surface in this app — no placeholders:
 * - Workspace files → the dock's Files tab (workspace file browser)
 * - New terminal → the dock's Terminal tab (web terminals)
 * - Capabilities quick start → the Skills & capabilities panel
 * - Timeline → the dock's Trajectory tab (session timeline)
 * - Session log → the dock's Output tab (tool calls & command runs)
 * - More tools → the Command Deck (all 16 apps / 656 tools, searchable)
 */
const ACTIONS: StartAction[] = [
  {
    label: "Workspace files",
    hint: "Browse the session workspace",
    icon: <Files size={16} />,
    run: (p) => p.onNavigate("files"),
  },
  {
    label: "New terminal",
    hint: "Open a web terminal",
    icon: <Terminal size={16} />,
    run: (p) => p.onNavigate("terminal"),
  },
  {
    label: "Capabilities quick start",
    hint: "Skills & capabilities",
    icon: <Sparkles size={16} />,
    run: (p) => p.onOpenPanel("skills"),
  },
  {
    label: "Timeline",
    hint: "Session trajectory, step by step",
    icon: <Waypoints size={16} />,
    run: (p) => p.onNavigate("trajectory"),
  },
  {
    label: "Session log",
    hint: "Tool calls and command runs",
    icon: <ListTree size={16} />,
    run: (p) => p.onNavigate("output"),
  },
  {
    label: "More tools",
    hint: "Command Deck: every app & tool",
    icon: <LayoutDashboard size={16} />,
    run: (p) => p.onOpenDeck(),
  },
];

const startCss = `
.sa-start-stack { display: flex; flex-direction: column; gap: 8px; }
.sa-start-btn {
  display: flex; align-items: center; gap: 10px; width: 100%;
  padding: 12px; text-align: left; cursor: pointer;
  border: 1px solid var(--sa-line); border-radius: var(--sa-radius-card);
  background: var(--sa-chip); color: inherit;
  transition: background-color .15s ease, border-color .15s ease;
}
.sa-start-btn:hover { background: var(--sa-hover); border-color: var(--sa-accent-line); }
.sa-start-btn:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: 1px; }
.sa-start-btn .sa-start-icon { display: inline-flex; flex: none; color: var(--sa-accent); }
.sa-start-btn .sa-start-text { flex: 1 1 auto; min-width: 0; }
.sa-start-btn .sa-start-label { display: block; font-size: 13.5px; font-weight: 600; line-height: 1.25; }
.sa-start-btn .sa-start-hint { display: block; font-size: 12px; color: var(--sa-muted); margin-top: 1px; }
.sa-start-btn .sa-start-chevron { flex: none; color: var(--sa-muted); }
`;

export default function StartTab(props: StartTabProps) {
  return (
    <div>
      <style>{startCss}</style>
      <div className="sa-start-stack">
        {ACTIONS.map((a) => (
          <button key={a.label} type="button" className="sa-start-btn" onClick={() => a.run(props)}>
            <span className="sa-start-icon" aria-hidden="true">
              {a.icon}
            </span>
            <span className="sa-start-text">
              <span className="sa-start-label">{a.label}</span>
              <span className="sa-start-hint">{a.hint}</span>
            </span>
            <ChevronRight size={14} className="sa-start-chevron" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
