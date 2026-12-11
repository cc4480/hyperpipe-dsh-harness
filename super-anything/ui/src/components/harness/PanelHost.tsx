"use client";
import { AlertTriangle, X } from "lucide-react";
import {
  Component,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { PANELS } from "./registry";
import { EmptyState, ErrorState, PanelHeader } from "./ui";

/** Layout effect in the browser (so the panel never paints at the wrong left edge), effect on the server. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Panels stay readable on ultrawide screens: same cap as .sa-hpanel-body. */
const CONTENT_MAX = 960;

const fadeBase: CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  height: 16,
  pointerEvents: "none",
  zIndex: 2,
};

const fadeTop: CSSProperties = {
  ...fadeBase,
  top: 0,
  background:
    "linear-gradient(to bottom, color-mix(in srgb, var(--sa-panel-bg) 92%, transparent), transparent)",
};

const fadeBottom: CSSProperties = {
  ...fadeBase,
  bottom: 0,
  background:
    "linear-gradient(to top, color-mix(in srgb, var(--sa-panel-bg) 92%, transparent), transparent)",
};

/** Thin, theme-aware scrollbars for the panel body (globals.css has no rule). */
const panelHostCss = `
.sa-hpanel-scroll {
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, currentColor 22%, transparent) transparent;
}
.sa-hpanel-scroll::-webkit-scrollbar { width: 10px; height: 10px; }
.sa-hpanel-scroll::-webkit-scrollbar-track { background: transparent; }
.sa-hpanel-scroll::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, currentColor 18%, transparent);
  border: 3px solid transparent;
  border-radius: 999px;
  background-clip: content-box;
}
.sa-hpanel-scroll::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, currentColor 30%, transparent);
  border: 3px solid transparent;
  background-clip: content-box;
}
.sa-hpanel-scroll:focus-visible {
  outline: 2px solid var(--sa-accent);
  outline-offset: -2px;
}
`;

/** "plugins-browse" style ids read as a subtitle: "Browse". */
function humanize(id: string): string {
  const words = id.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Shared chrome for a harness panel docked to the right of the Studio sidebar. */
function PanelShell({
  left,
  title,
  subtitle,
  onClose,
  wide,
  children,
}: {
  left: number;
  title: string;
  subtitle?: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });

  // Track which edges of the body can scroll so the fade only appears there.
  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const top = el.scrollTop > 2;
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 2;
    setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, []);

  // Content can change height without a resize: re-measure after every render.
  useEffect(measure);

  useEffect(() => {
    const el = scrollRef.current;
    const observer = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (el && observer) {
      observer.observe(el);
      // Async content grows the inner wrapper without resizing the scrollport,
      // so watch it too or the bottom fade can go stale.
      const content = el.firstElementChild;
      if (content) observer.observe(content);
    }
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <section className="sa-hpanel" style={{ left }} aria-labelledby={titleId}>
      <style>{panelHostCss}</style>
      <PanelHeader
        title={title}
        subtitle={subtitle}
        titleId={titleId}
        onClose={onClose}
        closeLabel="Close panel"
        closeIcon={<X size={14} aria-hidden="true" />}
      />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0 }}>
        <div
          ref={scrollRef}
          className="sa-hpanel-scroll"
          tabIndex={0}
          onScroll={measure}
          style={{
            flex: "1 1 auto",
            minHeight: 0,
            padding: "var(--sa-space-4) clamp(16px, 3vw, 24px) var(--sa-space-6)",
          }}
        >
          <div
            style={{ width: "100%", maxWidth: wide ? "none" : CONTENT_MAX, margin: "0 auto", minWidth: 0 }}
          >
            {children}
          </div>
        </div>
        {edges.top ? <div aria-hidden="true" style={fadeTop} /> : null}
        {edges.bottom ? <div aria-hidden="true" style={fadeBottom} /> : null}
      </div>
    </section>
  );
}

/**
 * Contain a crashing panel: one broken panel must not blank the whole Studio.
 * Keyed by panel id in PanelHost, so switching panels resets the error.
 */
class PanelErrorBoundary extends Component<
  { panel: string; onClose: () => void; children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`[harness panel "${this.props.panel}"]`, error);
  }

  private reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="sa-hpanel-body">
        <ErrorState
          message={
            <>
              <strong style={{ fontWeight: 650 }}>This panel failed to render.</strong>
              <div style={{ marginTop: 2, whiteSpace: "pre-wrap" }}>{error.message || String(error)}</div>
            </>
          }
          retry={this.reset}
          retryLabel="Try again"
        />
        <div className="sa-hmuted">
          The rest of the Studio still works. Pick another option from the Harness menu, or close this panel.
        </div>
        <div>
          <button type="button" className="sa-btn sa-btn-ghost" onClick={this.props.onClose}>
            Close panel
          </button>
        </div>
      </div>
    );
  }
}

/** Native harness panel rendered in the main area, to the right of the Studio sidebar. */
export function PanelHost({ panel, onClose }: { panel: string; onClose: () => void }) {
  const def = Object.hasOwn(PANELS, panel) ? PANELS[panel] : undefined;
  const [left, setLeft] = useState(0);
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const el = document.querySelector(".openui-agent-sidebar-container");
      setLeft(el ? Math.round(el.getBoundingClientRect().right) : 0);
    };
    measure();
    const el = document.querySelector(".openui-agent-sidebar-container");
    const ro = el ? new ResizeObserver(measure) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener("resize", measure);
    const t = setInterval(measure, 500);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      clearInterval(t);
    };
  }, []);

  if (!def) {
    return (
      <PanelShell left={left} title="Panel unavailable" subtitle={panel} onClose={onClose}>
        <EmptyState
          icon={<AlertTriangle size={16} />}
          title="No panel registered"
          hint={
            <>
              No harness panel is registered for <code>{panel}</code>. It may have been renamed or removed from the
              Harness menu.
            </>
          }
          action={
            <button type="button" className="sa-btn sa-btn-ghost" onClick={onClose}>
              Close panel
            </button>
          }
        />
      </PanelShell>
    );
  }

  const C = def.Component;
  return (
    <PanelShell
      left={left}
      title={def.title}
      subtitle={def.section ? humanize(def.section) : undefined}
      onClose={onClose}
      wide={def.wide}
    >
      <PanelErrorBoundary key={panel} panel={panel} onClose={onClose}>
        <C section={def.section} />
      </PanelErrorBoundary>
    </PanelShell>
  );
}
