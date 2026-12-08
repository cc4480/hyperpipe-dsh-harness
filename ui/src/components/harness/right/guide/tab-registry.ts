// Vendored types from the alpha.4 monorepo:
// packages/client/ui-sidebar-right/src/client/tab-registry.ts
// Only the guide-entry interfaces are carried over; the registry class itself
// is framework machinery the host seam replaces (see ../registry.ts).

import type { ComponentType } from 'react'
import type { IconProps } from './primitives/index'
import type { ShortcutCommandId } from './seam/shortcuts'

/** One entry capsule the guide page offers, contributed by the type it opens (picking it opens that type as a page). */
export interface SidebarRightGuideEntry {
  /** Effective shortcut shown on this entry, when the provider registers one. */
  readonly commandId?: ShortcutCommandId
  /** Stable entry identity within its provider. */
  readonly id: string
  /** Ascending position among every registered type's entries. */
  readonly order: number
  /**
   * The capsule's title.
   * @returns the title in the current language.
   */
  readonly title: () => string
  /**
   * One line under the title on what picking the capsule opens. The guide shows
   * it only while it lists few enough entries to stay light; a crowded guide
   * falls back to titles alone, so a type must stand on its title.
   * @returns the description in the current language.
   */
  readonly description?: () => string
  /** Optional glyph, drawn before the title; without one the guide draws its cube placeholder. */
  readonly icon?: ComponentType<IconProps>
}

/** A guide entry as the registry lists it: with the kind of the type that contributed it, which is what picking it opens. */
export interface SidebarRightGuideBox extends SidebarRightGuideEntry {
  /** Active implementation identity used to dispatch the entry renderer. */
  readonly providerId: string
  readonly kind: string
}
