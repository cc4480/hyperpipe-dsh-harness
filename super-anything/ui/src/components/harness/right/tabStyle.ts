"use client";

import { useCallback, useEffect, useState } from "react";

// ── Active tab (persisted per user preference) ───────────────────────────────

/** localStorage key remembering the user's last right-sidebar tab. */
export const RIGHT_TAB_STORAGE_KEY = "sa-right-tab";

/** Read the stored tab id. Storage can be blocked (private mode, sandboxed iframe) and throw. */
export function readStoredRightTab(): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(RIGHT_TAB_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Persist the active tab id. Failures are non-fatal: the tab still works this session. */
export function storeRightTab(id: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(RIGHT_TAB_STORAGE_KEY, id);
  } catch {
    /* Blocked or full storage: keep the in-memory selection only. */
  }
}

/**
 * Active right-sidebar tab, remembered across visits.
 * Unknown stored ids (e.g. a tab that was removed) fall back to `fallback`.
 */
export function useRightTab<T extends string>(ids: readonly T[], fallback: T): [T, (id: T) => void] {
  const [active, setActive] = useState<T>(fallback);

  // Restore after mount so the server and client render identical initial markup.
  useEffect(() => {
    const stored = readStoredRightTab();
    if (stored && (ids as readonly string[]).includes(stored)) setActive(stored as T);
    // The tab catalog is static; restore only once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = useCallback((id: T) => {
    setActive(id);
    storeRightTab(id);
  }, []);

  return [active, select];
}

// ── Tab strip ───────────────────────────────────────────────────────────────

/** Horizontal tab strip: scrolls instead of wrapping into rows. */
export const tabStripStyle = {
  display: "flex",
  alignItems: "center",
  flexWrap: "nowrap",
  gap: 4,
  flex: "1 1 auto",
  minWidth: 0,
  overflowX: "auto",
  overscrollBehaviorX: "contain",
  scrollbarWidth: "thin",
  padding: 0,
} as const;

/** One tab button: never shrink or wrap inside the strip. */
export const tabButtonStyle = { flex: "0 0 auto", whiteSpace: "nowrap" } as const;

/**
 * Mask that fades only the strip edges that can actually scroll,
 * so the strip hints at more tabs without hiding the first/last one.
 */
export function tabStripMask(canLeft: boolean, canRight: boolean) {
  const stops: string[] = [canLeft ? "transparent 0" : "black 0"];
  if (canLeft) stops.push("black 18px");
  if (canRight) stops.push("black calc(100% - 18px)");
  stops.push(canRight ? "transparent 100%" : "black 100%");
  const image = `linear-gradient(to right, ${stops.join(", ")})`;
  return { maskImage: image, WebkitMaskImage: image } as const;
}

/** Focus-visible ring for the strip and panel (globals.css has no generic focus style). */
export const rightSidebarCss = `
.sa-right-tab:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: 2px; }
.sa-right-body:focus-visible { outline: 2px solid var(--sa-accent); outline-offset: -2px; }
`;

// ── Shared tab-body styles ─────────────────────────────────────────────────
// Inline styles are house style here; keep the recurring shapes in one place
// so new tabs converge instead of each inventing its own spacing.

/** Root of a tab body: vertical stack with consistent rhythm. */
export const panelBody = { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } as const;

/** Section inside a tab body. */
export const panelSection = { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 } as const;

/** Row of controls (inputs + buttons). */
export const panelToolbar = { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" } as const;

/** Text input matching the harness panel inputs. */
export const panelInput = {
  flex: 1,
  minWidth: 0,
  background: "rgba(128,128,128,.12)",
  border: "1px solid rgba(128,128,128,.3)",
  borderRadius: 6,
  padding: "6px 8px",
  color: "inherit",
  font: "inherit",
} as const;

/** Error message. */
export const panelError = { color: "#f87171", fontSize: 12, whiteSpace: "pre-wrap" } as const;

/** Secondary/loading text. */
export const panelMuted = { opacity: 0.6, fontSize: 12 } as const;

/** Empty-state text. */
export const panelEmpty = { opacity: 0.6, fontSize: 12, padding: "10px 0" } as const;

/** Vertical list of rows. */
export const panelList = { display: "flex", flexDirection: "column", minHeight: 0 } as const;

/** Monospace block (file previews, command output). */
export const panelPre = {
  margin: 0,
  maxHeight: 320,
  overflow: "auto",
  whiteSpace: "pre-wrap",
  fontSize: 12,
  background: "rgba(128,128,128,.08)",
  padding: 8,
  borderRadius: 6,
} as const;

/** Separator above a detail section. */
export const panelDivider = { borderTop: "1px solid rgba(128,128,128,.25)", paddingTop: 8 } as const;
