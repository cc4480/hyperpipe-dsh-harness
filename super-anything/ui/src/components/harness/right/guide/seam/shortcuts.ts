// Host seam for `@deepseek-ai/dsh-client-shortcuts/client` (types only).
//
// ShortcutCatalogEntry is copied from the alpha.4 monorepo
// (packages/client/shortcuts/src/client/types.ts). The app runs no shortcut
// catalog, so the guide's catalog snapshot is empty and no entry is ever
// constructed; `binding` / `issue` are typed opaquely because nothing in the
// vendored section reads them (only id / keys / aria are read).
//
// ShortcutCommandId is a branded string in the monorepo protocol; the brand is
// a framework nominal guard, so the seam uses the plain string type.

/** Branded command identity in the monorepo; plain string at this seam. */
export type ShortcutCommandId = string

/** One row of the user-facing shortcut catalog (contract copied from alpha.4). */
export interface ShortcutCatalogEntry {
  readonly id: ShortcutCommandId
  readonly label: string
  readonly aliases: readonly string[]
  readonly keys: readonly string[]
  readonly aria: string | undefined
  readonly binding: unknown
  readonly modified: boolean
  readonly conflicts: readonly ShortcutCommandId[]
  readonly issue: unknown
}
