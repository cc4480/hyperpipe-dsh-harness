// Host registry for the vendored alpha.4 guide (tabs/guide/GuideBody.tsx).
//
// In the monorepo the tab registry collects `definition.guide` entries from
// every registered right-sidebar tab type. The Anything app has no registry
// engine, so this module is that binding: each entry below carries the exact
// fields (id / order / title / description / icon / commandId) declared by
// its alpha.4 definition, with the definition's t() calls resolved to the
// package's English strings (the app's locale) and icons bound to the
// vendored artwork components.
//
// Sources (alpha.4 monorepo):
// - files:    packages/client/ui-sidebar-files/src/client/definition.tsx
// - terminal: packages/client/ui-sidebar-terminal/src/client/index.ts
// - browser:  packages/client/ui-sidebar-browser/src/client/definition.tsx
// - timeline: packages/experimental/timeline/src/client/index.ts
// - session-inspector: packages/experimental/session-inspector/src/client/views/index.ts
//
// One host-registered entry is NOT in the alpha.4 source registry:
// `capabilities` (order 40). The live harness deployment Carlos uses shows
// "Capabilities quick start" in this menu (it comes from the deployment's
// studio profile, not the monorepo), and it was the one working row of the
// previous dock; it is registered here through the same guide-entry mechanism
// and bound to the app's skills panel. Flagged as a deviation in the report.

import { Sparkles } from 'lucide-react'
import { GuideArtworkBrowser, GuideArtworkFiles, PluginArtworkTerminal } from './primitives/index'
import { TimelineIcon } from './timeline/TimelineIcon'
import { createGuidePins } from './tabs/guide/guide-pins'
import type { SidebarRightGuideBox } from './tab-registry'
import type { ObservableSnapshot } from './seam/store'
import type { ShortcutCatalogEntry } from './seam/shortcuts'

/** Pin store for the guide, from the vendored guide-pins module. */
export const guidePins = createGuidePins()

const GUIDE_BOXES: readonly SidebarRightGuideBox[] = [
  {
    providerId: '@deepseek-ai/dsh-client-ui-sidebar-files', kind: 'files',
    id: 'workspace', commandId: 'workspace.files', order: 10,
    title: () => 'Workspace files',
    description: () => "Browse files in this session's workspace",
    icon: GuideArtworkFiles,
  },
  {
    providerId: '@deepseek-ai/dsh-client-ui-sidebar-terminal', kind: 'terminal',
    id: 'new', order: 20,
    title: () => 'New terminal',
    description: () => 'Run commands in the Session workspace',
    icon: PluginArtworkTerminal,
  },
  {
    providerId: '@deepseek-ai/dsh-client-ui-sidebar-browser', kind: 'browser',
    id: 'new', commandId: 'browser.new', order: 30,
    title: () => 'Browser',
    description: () => 'Browse web pages',
    icon: GuideArtworkBrowser,
  },
  {
    providerId: 'anything-studio', kind: 'capabilities',
    id: 'quick-start', order: 40,
    title: () => 'Capabilities quick start',
    description: () => 'Skills & capabilities',
    icon: Sparkles,
  },
  {
    providerId: '@deepseek-ai/dsh-timeline', kind: 'timeline',
    id: 'timeline', order: 50,
    title: () => 'Timeline',
    description: () => 'Task trees and timed reports',
    icon: TimelineIcon,
  },
  {
    providerId: '@deepseek-ai/dsh-experimental-session-inspector', kind: 'session-inspector-log',
    id: 'open', order: 60,
    title: () => 'Session log',
    description: () => 'Analyze raw logs and grouped chat messages for the current session in the sidebar.',
  },
].sort((a, b) => a.order - b.order)

/** Static snapshot source: the app's guide registrations never change at runtime. */
function staticSource<T>(value: T): ObservableSnapshot<T> {
  return { getSnapshot: () => value, subscribe: () => () => {} }
}

/** Registry snapshot consumed by the guide (tabs.guide() in the monorepo). */
export const guideEntriesSource = staticSource(GUIDE_BOXES)

/** The app registers the guide.actions slot (EntryMenuContent), so More shows. */
export const entryActionsSource = staticSource(true)

/** The app has a Plugins panel, so EntryMenuContent's browse row shows. */
export const pluginNavigationSource = staticSource(true)

const NO_SHORTCUTS: readonly ShortcutCatalogEntry[] = []

/** The app keeps no dsh shortcut catalog; entries render without key chips. */
export const shortcutsSource = staticSource(NO_SHORTCUTS)
