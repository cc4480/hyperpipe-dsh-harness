/** Configuration resolution for the HyperPipe context policy. */

import { deepFreeze } from '@deepseek-ai/dsh-util-values'
import z from '@deepseek-ai/schemastery'

/**
 * Raw plugin configuration accepted from cordis.yml.
 *
 * Every field is optional so a profile can mount the plugin with the
 * HyperPipe defaults.
 */
export interface Config {
  /** Completed turns always kept verbatim behind the masking horizon. Defaults to `4`. */
  keepRecent?: number
  /** Turns per epoch; observation masking lands only on the first turn of each epoch. Defaults to `7`. */
  epochInterval?: number
  /** Whether old tool observations are masked at all. Defaults to `true`. */
  maskObservations?: boolean
  /** Whether tool results are wrapped in `<untrusted_tool_output>` delimiters. Defaults to `true`. */
  wrapUntrustedOutput?: boolean
  /** Whether prefix drift and dynamic system markers throw instead of only being counted. Defaults to `false`. */
  strictFrozenPrefix?: boolean
}

/** Validated, detached, deeply immutable policy. */
export interface ResolvedConfig {
  readonly keepRecent: number
  readonly epochInterval: number
  readonly maskObservations: boolean
  readonly wrapUntrustedOutput: boolean
  readonly strictFrozenPrefix: boolean
}

/** Low-friction defaults matched to the HyperPipe-MCP3 v0.3 contract. */
export const DEFAULTS: ResolvedConfig = deepFreeze({
  keepRecent: 4,
  epochInterval: 7,
  maskObservations: true,
  wrapUntrustedOutput: true,
  strictFrozenPrefix: false,
})

/** Schemastery validation for {@link Config}. */
export const Config: z<Config> = z.object({
  keepRecent: z.number().step(1).min(0).default(DEFAULTS.keepRecent),
  epochInterval: z.number().step(1).min(1).default(DEFAULTS.epochInterval),
  maskObservations: z.boolean().default(DEFAULTS.maskObservations),
  wrapUntrustedOutput: z.boolean().default(DEFAULTS.wrapUntrustedOutput),
  strictFrozenPrefix: z.boolean().default(DEFAULTS.strictFrozenPrefix),
})

const CONFIG_KEYS: ReadonlySet<string> = new Set([
  'keepRecent',
  'epochInterval',
  'maskObservations',
  'wrapUntrustedOutput',
  'strictFrozenPrefix',
])

function assertNonNegativeInteger(name: string, value: number): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`HyperpipeContextConfig: ${name} (${String(value)}) must be a non-negative safe integer`)
  }
}

/**
 * Resolve and validate the masking and prefix policy.
 * @param config - raw plugin configuration.
 * @returns a detached deeply immutable configuration.
 * @throws when a field is unknown or a numeric budget is not a canonical integer.
 */
export function resolveConfig(config: Config = {}): ResolvedConfig {
  for (const key of Object.keys(config)) {
    if (!CONFIG_KEYS.has(key)) {
      throw new Error(
        `HyperpipeContextConfig: unknown key "${key}" `
        + `(allowed: ${[...CONFIG_KEYS].join(', ')})`,
      )
    }
  }
  const resolved: ResolvedConfig = {
    keepRecent: config.keepRecent ?? DEFAULTS.keepRecent,
    epochInterval: config.epochInterval ?? DEFAULTS.epochInterval,
    maskObservations: config.maskObservations ?? DEFAULTS.maskObservations,
    wrapUntrustedOutput: config.wrapUntrustedOutput ?? DEFAULTS.wrapUntrustedOutput,
    strictFrozenPrefix: config.strictFrozenPrefix ?? DEFAULTS.strictFrozenPrefix,
  }
  assertNonNegativeInteger('keepRecent', resolved.keepRecent)
  assertNonNegativeInteger('epochInterval', resolved.epochInterval)
  if (resolved.epochInterval < 1) {
    throw new Error(`HyperpipeContextConfig: epochInterval (${resolved.epochInterval}) must be a positive integer`)
  }
  return deepFreeze(structuredClone(resolved))
}
