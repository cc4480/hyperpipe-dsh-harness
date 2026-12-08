// Host seam (Agent AR, Phase 3): small type surfaces for framework packages
// the ui-workspace clone references type-only and that no earlier clone had
// declared. Shapes follow the alpha.4 packages' own declarations; the host
// binding supplies all runtime values. (dsh-session/types, cordis,
// dsh-client-ui-session-status, dsh-api-remotes and
// dsh-api-session-controller were already declared by the messagebox /
// session-panel seams and are extended — not repeated — in augment.d.ts.)

declare module '@deepseek-ai/dsh-api-remote-access/client' {
  export interface RemoteEndpoint {
    readonly [key: string]: unknown
  }
  export type AccessEffect = unknown
  export type ClientRemoteAccess = unknown
}

declare module '@deepseek-ai/dsh-client-shortcuts/client' {
  // Verbatim shape from packages/client/shortcuts/src/client/types.ts
  // (binding/issue internals carried loosely — no clone consumer reads them).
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
  export type ShortcutCommandId = string
  export type ShortcutProfile = string
  export type ShortcutBinding = unknown
  export type ShortcutRegion = string
  export interface ShortcutContext {
    readonly [key: string]: unknown
  }
  export interface ShortcutResolution {
    readonly [key: string]: unknown
  }
  // Verbatim shape from packages/client/shortcuts/src/client/types.ts.
  export interface ShortcutCommand {
    readonly id: ShortcutCommandId
    readonly label: () => string
    readonly aliases: readonly string[]
    readonly defaults: Readonly<Partial<Record<ShortcutProfile, ShortcutBinding>>>
    readonly regions: readonly ShortcutRegion[]
    readonly modals: readonly string[]
    resolve(context: ShortcutContext): ShortcutResolution
  }
}

declare module '@deepseek-ai/dsh-subagent/client' {
  import type { SessionId } from '@deepseek-ai/dsh-session/types'
  // Verbatim from packages/subagent/subagent/src/control-types.ts.
  export type SubagentAddress =
    & { readonly parentSessionId: SessionId; readonly childSessionId: SessionId }
    & (
      | { readonly mode: 'one-shot' }
      | { readonly mode: 'continuable' }
      | { readonly mode: 'unknown' }
    )
}

declare module '@deepseek-ai/dsh-client-ui-context-menu/client' {
  export interface ContextMenuTargetMap {}
  export interface MenuAction {
    readonly id: string
    readonly [key: string]: unknown
  }
  export interface MenuContribution {
    readonly [key: string]: unknown
  }
}

declare module '@deepseek-ai/dsh-client-ui-layout/client' {}
declare module '@deepseek-ai/dsh-client-ui-sidebar/client' {}
declare module '@deepseek-ai/dsh-client-ui-session/client' {}
declare module '@deepseek-ai/dsh-client-ui-renderer/client' {}
declare module '@deepseek-ai/dsh-client-product-analytics/client' {}
declare module '@deepseek-ai/dsh-agent/types' {}
declare module '@deepseek-ai/dsh-schedule/client' {}
declare module '@deepseek-ai/dsh-jobs/view' {}
declare module '@deepseek-ai/dsh-client-config/types' {
  export type SyncedConfig = Record<string, unknown>
}
declare module '@deepseek-ai/schemastery' {
  const Schemastery: unknown
  export default Schemastery
}
