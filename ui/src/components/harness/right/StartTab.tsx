"use client";

// StartTab — host adapter for the vendored alpha.4 guide.
//
// The guide section itself is the alpha.4 code, vendored verbatim under
// ./guide/ (tabs/guide/GuideBody.tsx + GuideTitle + GuideMoreIcon +
// guide-pins, terminal/TerminalGuide.tsx, entry/EntryMenuContent.tsx, and the
// ui-primitives they consume). This file is ONLY the host binding the
// monorepo's slot framework would have supplied: it constructs the props the
// framework flattens into the components (tab info, registry snapshots,
// renderSlot dispatch, locale strings, shell loading) and binds their actions
// to the app's real surfaces:
//
// - openTab(kind)      → the dock's own tabs (files / terminal / browser /
//                        trajectory / output) or, for the host-registered
//                        `capabilities` entry, the skills panel
// - loadShells         → the app's harness RPC `terminal/shells`, with the
//                        vendored shell-preference (dsh.terminal.shell)
// - More menu actions  → the app's plugins-browse / plugins-create panels
//
// The --dsw-* design tokens the vendored CSS modules reference are supplied
// by ./guide/tokens.ts (values resolved from alpha.4's design-platform.css,
// dark theme), and the product-icon sprite the vendored icons reference is
// rendered once from ./guide/sprite.ts.

import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import { harness } from "@/components/harness/useHarness";
import { showTrajectoryTab } from "@/components/harness/trajectory-host/TrajectoryHost";
import { useStudioSessionId } from "@/components/harness/useStudioSession";
import { GuideBody } from "./guide/tabs/guide/GuideBody";
import { TerminalGuide } from "./guide/terminal/TerminalGuide";
import { EntryMenuContent } from "./guide/entry/EntryMenuContent";
import {
  entryActionsSource,
  guideEntriesSource,
  guidePins,
  pluginNavigationSource,
  shortcutsSource,
} from "./guide/registry";
import { ICON_SPRITE_HTML } from "./guide/sprite";
import { GUIDE_TOKENS_CSS } from "./guide/tokens";
import { preferredShell, rememberShell } from "./guide/seam/shell-preference";
import type { ObservableSnapshot, SnapshotSelectorHook } from "./guide/seam/store";
import type {
  GuideActionsOwnerProps,
  PropsRenderFactories,
  PropsRenderSlots,
  SidebarRightOpenTabOptions,
  TranslateFn,
  UseSidebarRightTabInfo,
} from "./guide/seam/slots";
import type { TerminalLaunchShells, TerminalShell } from "./guide/seam/terminal-api";

export interface StartTabProps {
  onNavigate: (tab: string) => void;
  onOpenPanel: (panelId: string) => void;
  onOpenDeck: () => void;
  onOpenTerminal?: (shellPath?: string) => void;
  terminalShell?: string;
  /** Shared tab-kit contract: the dock's tab list (unused by the guide). */
  dockTabs?: readonly { id: string; label: string }[];
}

/** Build a selector hook over a snapshot source (the framework's hook shape). */
function makeSelectorHook<T>(source: ObservableSnapshot<T>): SnapshotSelectorHook<T> {
  const useSelected = (sel: (s: T) => unknown, eq?: (a: unknown, b: unknown) => boolean): unknown => {
    const snapshot = useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot);
    const selected = sel(snapshot as T);
    const ref = useRef<{ value: unknown } | null>(null);
    if (ref.current !== null && eq !== undefined && eq(ref.current.value, selected)) return ref.current.value;
    ref.current = { value: selected };
    return selected;
  };
  return useSelected as SnapshotSelectorHook<T>;
}

/** `t(key, { name })` with `{name}` interpolation, over a fixed string table. */
function makeT(table: Record<string, string>): TranslateFn {
  return (key, params) => {
    const value = table[key] ?? key;
    if (!params) return value;
    return value.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match));
  };
}

// English strings, copied from each package's locales.ts `en` table.
const tSidebarRight = makeT({
  "tab.guide.title": "Start",
  "tab.guide.more": "More tools",
});
const tTerminal = makeT({
  shell: "Choose shell",
  shellLoading: "Loading shells…",
  shellEmpty: "No shells available",
  failed: "Terminal error: {message}",
  retry: "Retry",
});
const tEntryCustomization = makeT({
  install: "Browse other plugins",
  create: "Create your plugin",
  pinTooltip: "Pin to left sidebar",
  pin: "Pin {name} to sidebar",
});

export default function StartTab(props: StartTabProps) {
  const { onNavigate, onOpenPanel, onOpenTerminal } = props;
  const sessionId = useStudioSessionId();
  const sessionRef = useRef(sessionId);
  sessionRef.current = sessionId;

  const openTab = useCallback(
    (kind: string, options?: SidebarRightOpenTabOptions): void => {
      if (kind === "terminal") {
        if (onOpenTerminal) onOpenTerminal(options?.params?.shellPath);
        else onNavigate("terminal");
        return;
      }
      if (kind === "capabilities") {
        onOpenPanel("skills");
        return;
      }
      if (kind === "timeline") {
        // Trajectory lives in the conversation view tabs now (stage 2);
        // the retired right-dock trajectory tab no longer exists.
        showTrajectoryTab();
        return;
      }
      const map: Record<string, string> = {
        files: "files",
        browser: "browser",
        "session-inspector-log": "output",
      };
      onNavigate(map[kind] ?? kind);
    },
    [onNavigate, onOpenPanel, onOpenTerminal],
  );

  const useTabInfo = useMemo<UseSidebarRightTabInfo>(
    () => () => ({ tab: { title: tSidebarRight("tab.guide.title"), actions: { openTab, close: () => {} } } }),
    [openTab ],
  );

  const useGuideEntries = useMemo(() => makeSelectorHook(guideEntriesSource), []);
  const useEntryPins = useMemo(() => makeSelectorHook(guidePins.unpinned), []);
  const useEntryActions = useMemo(() => makeSelectorHook(entryActionsSource), []);
  const useShortcuts = useMemo(() => makeSelectorHook(shortcutsSource), []);
  const usePluginNavigation = useMemo(() => makeSelectorHook(pluginNavigationSource), []);

  // Mirrors the terminal controller's launchShells: Host discovery decides
  // whether the saved preference is usable; otherwise the first shell wins.
  const loadShells = useCallback(async (signal: AbortSignal): Promise<TerminalLaunchShells> => {
    const sid = sessionRef.current;
    if (!sid) throw new Error("Select a session first");
    const result = await harness<TerminalShell[]>("terminal/shells", { agentId: sid }, { signal });
    if (!result.ok) throw new Error(result.error.message);
    const previous = preferredShell();
    return {
      shells: result.value,
      selectedShell: result.value.find((shell) => shell.path === previous)?.path ?? result.value[0]?.path,
    };
  }, []);
  const selectShell = useCallback((path: string): void => { rememberShell(path); }, []);

  const browsePlugins = useCallback((): void => { onOpenPanel("plugins-browse"); }, [onOpenPanel]);
  const createPlugin = useCallback((): void => { onOpenPanel("plugins-create"); }, [onOpenPanel]);
  const renderFactorySlot = useCallback<PropsRenderFactories["renderFactorySlot"]>(() => null, []);

  const renderSlot = useCallback<PropsRenderSlots["renderSlot"]>(
    (name, ownerProps, options) => {
      if (name === "sidebar.right.tab.guide.entry") {
        if ((ownerProps as { kind?: string } | null)?.kind === "terminal") {
          const entry = ownerProps as { entryId: string; kind: string; title: string; description?: string };
          return (
            <TerminalGuide
              key={options?.entryKey}
              entryId={entry.entryId}
              kind={entry.kind}
              title={entry.title}
              description={entry.description}
              useTabInfo={useTabInfo}
              useShortcuts={useShortcuts}
              loadShells={loadShells}
              selectShell={selectShell}
              t={tTerminal}
            />
          );
        }
        return options?.fallback ?? null;
      }
      if (name === "sidebar.right.tab.guide.actions") {
        const actions = ownerProps as GuideActionsOwnerProps;
        return (
          <EntryMenuContent
            entries={actions.entries}
            onOpen={actions.onOpen}
            onPinnedChange={actions.onPinnedChange}
            onDismiss={actions.onDismiss}
            region="rightbar"
            usePluginNavigation={usePluginNavigation}
            browsePlugins={browsePlugins}
            createPlugin={createPlugin}
            t={tEntryCustomization}
            renderFactorySlot={renderFactorySlot}
          />
        );
      }
      return options?.fallback ?? null;
    },
    [useTabInfo, useShortcuts, loadShells, selectShell, usePluginNavigation, browsePlugins, createPlugin, renderFactorySlot],
  );
  const renderSlotChain = useCallback<PropsRenderSlots["renderSlotChain"]>(
    (_name, _ownerProps, options) => options?.fallback ?? null,
    [],
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100dvh - 96px)", minHeight: 0 }}>
      <style>{GUIDE_TOKENS_CSS}</style>
      <svg aria-hidden="true" focusable="false" style={{ display: "none" }} dangerouslySetInnerHTML={{ __html: ICON_SPRITE_HTML }} />
      <GuideBody
        useTabInfo={useTabInfo}
        useGuideEntries={useGuideEntries}
        renderSlot={renderSlot}
        renderSlotChain={renderSlotChain}
        useShortcuts={useShortcuts}
        useEntryPins={useEntryPins}
        useEntryActions={useEntryActions}
        setPinned={guidePins.setPinned}
        t={tSidebarRight}
      />
    </div>
  );
}
