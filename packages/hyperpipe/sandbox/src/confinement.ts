/**
 * Two-layer confinement for the sandbox worker: argv construction and mode
 * detection, kept identical to `hyperpipe_mcp3/sandbox_os.py` so the Python
 * harness and this host agree on what a confined worker is.
 *
 * Layer 1 (inside the worker): `SAFE_BUILTINS` only, AST bans on `Import` /
 * `ImportFrom` and `__dunder__` attributes, `python3 -I -u`, stripped env.
 * Layer 2 (this module): `bwrap --unshare-net` on Linux, an isolated
 * subprocess everywhere else.
 * @module @deepseek-ai/dsh-hyperpipe-sandbox/confinement
 */

import { accessSync, constants } from 'node:fs'
import { delimiter, isAbsolute, join } from 'node:path'

/** Which layer-2 rung a worker runs on. Member names match the Python sidecar. */
export type ConfinementMode = 'os_bwrap_unshare_net' | 'subprocess_isolated'

/** Facts mode detection depends on, injectable for tests and for non-Node hosts. */
export interface ConfinementHost {
  /** `process.platform`. */
  readonly platform: NodeJS.Platform
  /** Resolved `bwrap` path, or undefined when it is not executable on `PATH`. */
  readonly bwrapPath?: string | undefined
}

/** The environment a worker is allowed to see: PATH plus two Python switches. */
export const WORKER_ENV_ALLOWLIST = ['PATH', 'PYTHONNOUSERSITE', 'PYTHONDONTWRITEBYTECODE'] as const

/**
 * Locate `bwrap` on `PATH`, the way `shutil.which` does for the Python sidecar.
 * @param env - environment carrying `PATH` (defaults to this process's).
 * @param platform - host platform; Windows has no `bwrap` rung.
 * @returns the absolute path, or undefined when no executable is found.
 */
export function whichBwrap(env: NodeJS.ProcessEnv = process.env, platform: NodeJS.Platform = process.platform): string | undefined {
  if (platform === 'win32') return undefined
  const path = env.PATH ?? ''
  for (const dir of path.split(delimiter)) {
    if (dir.length === 0) continue
    const candidate = join(dir, 'bwrap')
    try {
      accessSync(candidate, constants.X_OK)
      return candidate
    } catch {
      // Not here: `shutil.which` keeps scanning the remaining PATH entries.
    }
  }
  return undefined
}

/**
 * Pick the layer-2 rung: bwrap whenever Linux has an executable `bwrap`, else an
 * isolated subprocess. Mirrors `detect_confinement_mode()` exactly.
 * @param host - platform and resolved `bwrap` path (defaults to this process).
 * @returns the confinement mode name shared with the Python harness.
 */
export function detectConfinementMode(
  host: ConfinementHost = { platform: process.platform, bwrapPath: whichBwrap() },
): ConfinementMode {
  return host.platform === 'linux' && host.bwrapPath !== undefined
    ? 'os_bwrap_unshare_net'
    : 'subprocess_isolated'
}

/**
 * The argv prefix a mode adds in front of the interpreter.
 * @param mode - the detected rung.
 * @param bwrapPath - executable to use instead of a bare `bwrap` lookup.
 * @returns the layer-2 wrapper arguments; empty for the plain subprocess rung.
 */
export function confinementPrefix(mode: ConfinementMode, bwrapPath?: string): readonly string[] {
  if (mode === 'subprocess_isolated') return []
  return [
    bwrapPath ?? 'bwrap',
    '--unshare-net',
    '--ro-bind', '/', '/',
    '--dev', '/dev',
    '--proc', '/proc',
    '--tmpfs', '/tmp',
    '--die-with-parent',
  ]
}

/** Where and how to start one worker. */
export interface WorkerLaunch {
  /** Interpreter to run (`python3`, an absolute path, or a venv's python). */
  readonly pythonPath: string
  /** Absolute path of `hyperpipe_worker.py` from `services/hyperpipe-mcp3`. */
  readonly workerPath: string
  /** Layer-2 rung; defaults to {@link detectConfinementMode}. */
  readonly mode?: ConfinementMode
  /** Resolved `bwrap` path used when the mode is `os_bwrap_unshare_net`. */
  readonly bwrapPath?: string | undefined
}

/**
 * Build the complete worker argv, byte-compatible with `_build_command()`.
 * @param launch - interpreter, worker program and confinement facts.
 * @returns `argv` for the subprocess seam; `argv[0]` is the program.
 */
export function buildWorkerArgv(launch: WorkerLaunch): string[] {
  const mode = launch.mode ?? detectConfinementMode()
  return [
    ...confinementPrefix(mode, launch.bwrapPath),
    launch.pythonPath,
    '-I',
    '-u',
    launch.workerPath,
  ]
}

/**
 * The worker's complete environment: `PATH`, `PYTHONNOUSERSITE=1`,
 * `PYTHONDONTWRITEBYTECODE=1`, and nothing else.
 *
 * The subprocess seam merges explicit entries onto a scrubbed parent
 * environment, so every ambient name outside the allowlist is expressed as an
 * `undefined` tombstone — `spawn` skips undefined values, which removes the
 * variable instead of leaking it (notably `PYTHONPATH`, which would otherwise
 * defeat `-I`).
 * @param ambient - the environment whose names must be masked (defaults to this process's).
 * @returns entries to hand to the subprocess seam's `env`.
 */
export function strippedWorkerEnv(ambient: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {}
  for (const name of Object.keys(ambient)) {
    if ((WORKER_ENV_ALLOWLIST as readonly string[]).includes(name)) continue
    env[name] = undefined
  }
  env.PATH = ambient.PATH ?? '/usr/local/bin:/usr/bin:/bin'
  env.PYTHONNOUSERSITE = '1'
  env.PYTHONDONTWRITEBYTECODE = '1'
  return env
}

/**
 * Resolve the sidecar layout by walking up from a module location until a
 * directory owning `services/hyperpipe-mcp3/hyperpipe_worker.py` is found.
 * Works identically from `src/` (tests, source launch) and `lib/` (built).
 * @param start - directory to start from, normally the importing module's.
 * @returns the service root and the worker program path.
 * @throws Error when no ancestor carries the sidecar (the package was installed
 * out of tree without configuration).
 */
export function resolveSidecarRoot(start: string = import.meta.dirname): { root: string; workerPath: string } {
  let dir = isAbsolute(start) ? start : process.cwd()
  for (;;) {
    const candidate = join(dir, 'services', 'hyperpipe-mcp3')
    const workerPath = join(candidate, 'hyperpipe_worker.py')
    try {
      accessSync(workerPath, constants.R_OK)
      return { root: candidate, workerPath }
    } catch {
      // Keep walking: the package may be nested any number of levels below the checkout.
    }
    const parent = join(dir, '..')
    if (parent === dir) throw new Error(`hyperpipe-sandbox: no services/hyperpipe-mcp3 above ${start}`)
    dir = parent
  }
}
