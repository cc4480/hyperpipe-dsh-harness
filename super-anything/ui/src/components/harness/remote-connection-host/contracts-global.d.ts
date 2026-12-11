/**
 * Host ambient contracts for the remote-connection clone (Agent AQ stage 2).
 *
 * Global (import-free) ambient module declarations for harness packages the
 * byte-identical clone references but which have no other declaration in this
 * app. Shapes follow the alpha.4 SDK's own published types; these files are
 * host seam — the clone under ../remote-connection/ is never edited.
 */

declare module '@deepseek-ai/dsh-brand' {
  /** Opaque branded string (packages/brand): a string carrying a phantom tag. */
  export type Branded<T extends string> = string & { readonly __brand?: T }
}

declare module '@deepseek-ai/dsh-api-remote-access/client' {
  /** Side-effect type surface only; the registration layer augments it. */
  export {}
}

declare module '@deepseek-ai/dsh-client-remote-connection/remote' {
  /**
   * The generated typert remote definition for the remoteConnection service.
   * Only the (unhosted) cordis registration in the clone's index.ts consumes
   * the value; the app host binds the same face directly (see ./seam.ts), so
   * the definition is typed opaquely here.
   */
  const definition: unknown
  export default definition
}
