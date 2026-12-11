// Host seam for `@deepseek-ai/dsh-client-ui-slots/client`.
//
// In the alpha.4 monorepo these are framework generics resolved by the slot
// engine. The Anything app has no slot engine, so this seam declares the
// concrete prop shapes of exactly the slots the vendored guide section uses,
// with the same field names and semantics; the host (StartTab) constructs the
// props and the render functions directly. Type-level only — no logic.

import type { ReactNode } from 'react'
import type { ObservableSnapshot, SnapshotSelectorHook } from './store'

export type { ObservableSnapshot }

/** An observable snapshot source as injected into slot components. */
export type HostObservable<T> = ObservableSnapshot<T>

/** Options accepted when opening a right-sidebar tab (subset the guide uses). */
export interface SidebarRightOpenTabOptions {
  readonly replaceTab?: boolean
  readonly params?: { readonly shellPath?: string } & Record<string, unknown>
}

/** The right-sidebar tab face the guide reads: title plus navigation actions. */
export interface SidebarRightTabInfo {
  readonly title: string
  readonly actions: {
    openTab(kind: string, options?: SidebarRightOpenTabOptions): void
    close(): void
  }
}

/** Hook returning the current right-sidebar tab's info. */
export type UseSidebarRightTabInfo = () => { readonly tab: SidebarRightTabInfo }

/** Locale translate function: `t(key, { name })` interpolates `{name}`. */
export type TranslateFn = (key: string, params?: Record<string, string | number>) => string

/** Locale face of a slot component. */
export interface PropsLocale<_NS extends string = string> {
  readonly t: TranslateFn
}

/** Owner props shared by the guide's More-menu slot and the panel-list actions slot. */
export interface GuideActionsOwnerProps {
  readonly entries: readonly {
    readonly id: string
    readonly label: string
    readonly pinned: boolean
    readonly active?: boolean
  }[]
  readonly onOpen: (id: string) => void
  readonly onPinnedChange: (id: string, pinned: boolean) => void
  readonly onDismiss: () => void
}

/** Concrete owner/runtime props per slot name, for the slots this app hosts. */
export interface SlotOwnerPropsMap {
  'sidebar.right.pane.tab': { readonly useTabInfo: UseSidebarRightTabInfo }
  'sidebar.right.pane.tab.title': { readonly useTabInfo: UseSidebarRightTabInfo }
  'sidebar.right.tab.guide.entry': {
    readonly entryId: string
    readonly kind: string
    readonly title: string
    readonly description?: string
    readonly useTabInfo: UseSidebarRightTabInfo
  }
  'sidebar.panellist.actions': GuideActionsOwnerProps
}

/** Runtime props of a slot: its owner props plus its injected hook factories. */
export type PropsRuntime<S extends string> = S extends keyof SlotOwnerPropsMap ? SlotOwnerPropsMap[S] : Record<string, never>

/** Options for one renderSlot call. */
export interface RenderSlotOptions {
  readonly entryKey?: string
  readonly hookContext?: unknown
  readonly fallback?: ReactNode
}

/** Fallback-carrying options for a renderSlotChain call. */
export interface ChainRenderOpts {
  readonly fallback?: ReactNode
}

/** The hook context a slot chain receives; the guide chain gets the tab-info hook. */
export type HookContextOf<_S extends string = string> = UseSidebarRightTabInfo

/** Render faces of a slot component. */
export interface PropsRenderSlots<_S extends string = string> {
  renderSlot(name: string, ownerProps: any, options?: RenderSlotOptions): ReactNode
  renderSlotChain(name: string, ownerProps: any, options: ChainRenderOpts & { hookContext?: unknown }): ReactNode
}

/** Factory-slot render face (icon factories and similar). */
export interface PropsRenderFactories {
  renderFactorySlot(name: string, props: any, options?: any): ReactNode
}

type HooksOf<I> = I extends { hooks: infer H } ? H : {}

/**
 * Flatten an inject face into component props: each `hooks.x` snapshot source
 * becomes a `useX` selector hook; every other field passes through unchanged.
 */
export type InjectFace<I> = {
  [K in keyof HooksOf<I> as `use${Capitalize<string & K>}`]: SnapshotSelectorHook<HooksOf<I>[K] extends ObservableSnapshot<infer T> ? T : never>
} & Omit<I, 'hooks'>
