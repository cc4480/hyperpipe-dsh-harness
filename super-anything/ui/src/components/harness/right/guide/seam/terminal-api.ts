// Host seam for `@deepseek-ai/dsh-api-terminal-controller/client` (types only).
// Both interfaces are copied verbatim from the alpha.4 monorepo
// (packages/api/terminal-controller/src/types.ts and src/client/index.ts).

/** One shell the Host can launch for a terminal. */
export interface TerminalShell {
  readonly path: string
  readonly args: readonly string[]
  readonly name: string
}

/** Shells offered to the guide's terminal launcher, with the remembered pick. */
export interface TerminalLaunchShells {
  readonly shells: readonly TerminalShell[]
  readonly selectedShell: string | undefined
}
