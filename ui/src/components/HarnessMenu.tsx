"use client";

import {
  Activity,
  Blocks,
  Bot,
  CalendarClock,
  ChevronUp,
  Cpu,
  ExternalLink,
  FolderPlus,
  Keyboard,
  LogIn,
  MessageSquarePlus,
  MessageSquareText,
  MoreHorizontal,
  PackageSearch,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Item = { label: string; panel: string; icon: ReactNode };
type Group = { title?: string; items: Item[] };

const S = 13;
const mk = (label: string, panel: string, icon: ReactNode = <Wrench size={S} />): Item => ({ label, panel, icon });
const GROUPS: Group[] = [
  {
    items: [
      // "new-chat" is a chat-store action, not a panel: page.tsx switches to a
      // new thread and closes any open harness panel when it receives this id.
      mk("New Session", "new-chat", <MessageSquarePlus size={S} />),
      mk("Plugins", "plugins", <Blocks size={S} />),
      mk("Automation tasks", "automation", <CalendarClock size={S} />),
      mk("Superagent", "superagent", <Bot size={S} />),
    ],
  },
  {
    title: "More",
    items: [
      mk("Browse other plugins", "plugins-browse", <PackageSearch size={S} />),
      mk("Create your plugin", "plugins-create", <Wrench size={S} />),
    ],
  },
  {
    title: "Workspaces",
    items: [
      mk("Search sessions", "sessions", <Search size={S} />),
      mk("View options", "sessions-view", <SlidersHorizontal size={S} />),
      mk("Add workspace", "workspace-add", <FolderPlus size={S} />),
      mk("Choose workspace", "workspace-choose", <FolderPlus size={S} />),
    ],
  },
  {
    title: "Session tools",
    items: [
      mk("Agent preset", "tools-agent-preset"),
      mk("Access mode", "tools-access", <Settings size={S} />),
      mk("Model", "tools-model"),
      mk("Goal", "tools-goal"),
      mk("Plan", "tools-plan"),
      mk("Compact", "tools-compact"),
      mk("Permission", "tools-permission"),
      mk("Export session (ZIP)", "tools-export"),
    ],
  },
  {
    title: "Studio extras",
    items: [
      mk("Skills & capabilities", "skills", <Sparkles size={S} />),
      mk("HyperPipe", "hyperpipe", <Cpu size={S} />),
      mk("Self-check", "self-check", <Activity size={S} />),
      mk("Keyboard shortcuts", "shortcuts", <Keyboard size={S} />),
      mk("Harness UI (everything)", "harness-ui", <ExternalLink size={S} />),
    ],
  },
  {
    title: "Settings",
    items: [
      mk("General", "settings-general", <Settings size={S} />),
      mk("Models", "settings-models", <Settings size={S} />),
      mk("Plugins", "settings-plugins", <Settings size={S} />),
      mk("Agent loop", "settings-agent-loop", <Settings size={S} />),
      mk("Shell", "settings-shell", <Terminal size={S} />),
      mk("Subagent", "settings-subagent", <Bot size={S} />),
      mk("Web search & fetch", "settings-web-search", <Search size={S} />),
      mk("Agent presets", "settings-presets", <Settings size={S} />),
      mk("Remote connection", "settings-remote", <Settings size={S} />),
    ],
  },
  {
    title: "Account",
    items: [
      mk("Feedback", "feedback", <MessageSquareText size={S} />),
      mk("Sign in", "sign-in", <LogIn size={S} />),
      mk("Add API Key", "api-key", <LogIn size={S} />),
    ],
  },
];

const POPOVER_WIDTH = 280;
const POPOVER_GAP = 8;
const VIEWPORT_EDGE = 12;
/** The popover may use at most this share of the viewport height, however
 *  tall the space above the trigger is; the remaining items scroll inside
 *  the popover (.sa-harness-pop has overflow-y: auto). */
const POPOVER_MAX_HEIGHT_FRACTION = 0.6;

type PopoverPosition = { left: number; bottom: number; maxHeight: number };

/**
 * The popover is portaled to document.body, outside .sa-shell, so light-mode
 * tokens reach it only through its own data-mode attribute. Alias tokens
 * (--sa-text: var(--sa-fog)) were already resolved against the dark :root
 * values before that, so re-declare the alias on the popover itself.
 */
const POPOVER_VARS = { "--sa-text": "var(--sa-fog)" } as CSSProperties;

/** Sidebar menu mirroring the DeepSeek Harness; `onOpen` receives a panel id (see harness/registry) or the "new-chat" action. */
export function HarnessMenu({ onOpen }: { onOpen: (panel: string) => void }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<PopoverPosition | null>(null);
  const [mode, setMode] = useState<"light" | "dark">("dark");
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  function go(it: Item) {
    onOpen(it.panel);
    setOpen(false);
    // Menu pattern: focus returns to the trigger when the menu closes.
    buttonRef.current?.focus();
  }

  // Anchor the popover to the trigger: it opens upward, but its left edge
  // starts past the rail's right edge, so it flies out BESIDE the sidebar
  // instead of covering it. Position is measured because the rail can be
  // collapsed (68px) or expanded (272px).
  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    if (!button) return;

    const shell = button.closest(".sa-shell");
    setMode(shell?.getAttribute("data-mode") === "light" ? "light" : "dark");

    const place = () => {
      const rect = button.getBoundingClientRect();
      const width = Math.min(POPOVER_WIDTH, window.innerWidth - VIEWPORT_EDGE * 2);
      // Beside, not over: the left edge is the rail's right edge + gap
      // (280px expanded, 76px collapsed), clamped only so the popover stays
      // on-screen on narrow viewports where that no longer fits.
      const railEl = button.closest(".openui-agent-sidebar-container");
      const railRight = railEl ? railEl.getBoundingClientRect().right : rect.right;
      setPos({
        left: Math.max(
          VIEWPORT_EDGE,
          Math.min(
            Math.round(railRight) + POPOVER_GAP,
            window.innerWidth - width - VIEWPORT_EDGE,
          ),
        ),
        bottom: Math.max(VIEWPORT_EDGE, Math.round(window.innerHeight - rect.top + POPOVER_GAP)),
        maxHeight: Math.max(
          120,
          Math.min(
            Math.round(rect.top - POPOVER_GAP - VIEWPORT_EDGE),
            Math.round(window.innerHeight * POPOVER_MAX_HEIGHT_FRACTION),
          ),
        ),
      });
    };

    place();
    window.addEventListener("resize", place);
    // Re-anchor if any ancestor scrolls (the popover is position: fixed).
    window.addEventListener("scroll", place, true);
    // The rail animates between 32px and 272px; re-anchor while it resizes.
    const observer = new ResizeObserver(place);
    observer.observe(button);
    const rail = button.closest(".openui-agent-sidebar-container");
    if (rail) observer.observe(rail);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      observer.disconnect();
    };
  }, [open]);

  // Move focus into the menu once it is positioned, so arrow keys work
  // immediately and Tab does not have to traverse the whole page first.
  const focusedOnOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      focusedOnOpen.current = false;
      return;
    }
    if (!pos || focusedOnOpen.current) return;
    focusedOnOpen.current = true;
    popRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open, pos]);

  // Close on outside pointer-down and on Escape (returning focus to the trigger).
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Menu keyboard model: arrows cycle items, Home/End jump to the ends.
  function onMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = Array.from(
      popRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : event.key === "ArrowDown"
            ? (index + 1 + items.length) % items.length
            : (index - 1 + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <div ref={rootRef} className="sa-harness-menu">
      <button
        ref={buttonRef}
        type="button"
        className="sa-harness-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label="Harness menu"
        title="Harness menu"
        onClick={() => {
          setPos(null);
          setOpen((o) => !o);
        }}
      >
        <MoreHorizontal size={S} aria-hidden="true" />
        <span className="sa-harness-label">Harness menu</span>
        <ChevronUp
          className="sa-harness-chev"
          size={S}
          aria-hidden="true"
          style={{ transform: open ? "none" : "rotate(180deg)" }}
        />
      </button>
      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={popRef}
              id={menuId}
              role="menu"
              aria-label="Harness menu"
              className="sa-harness-pop"
              data-mode={mode}
              onKeyDown={onMenuKeyDown}
              style={{
                left: pos?.left,
                bottom: pos?.bottom,
                maxHeight: pos?.maxHeight,
                visibility: pos ? "visible" : "hidden",
                ...POPOVER_VARS,
              }}
            >
              {GROUPS.map((group, gi) => (
                <div
                  key={gi}
                  className="sa-harness-group"
                  role="group"
                  aria-label={group.title}
                >
                  {group.title && (
                    <div className="sa-harness-group-title" aria-hidden="true">
                      {group.title}
                    </div>
                  )}
                  {group.items.map((it) => (
                    <button
                      key={it.label}
                      type="button"
                      role="menuitem"
                      className="sa-harness-item"
                      onClick={() => go(it)}
                      title={it.label}
                      aria-label={it.label}
                    >
                      {it.icon}
                      <span className="sa-harness-item-label">{it.label}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
