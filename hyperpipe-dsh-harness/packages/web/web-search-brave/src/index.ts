/**
 * Register a Brave Search provider in `ctx.web`. Each search is one GET to the Brave Search API
 * authenticated with a Brave API key: a non-empty literal `apiKey` wins, and otherwise the
 * `apiKeyEnv` credential reference resolves through `ctx.credentials` (or the launching
 * environment when no credentials service is mounted) once per search, so a stored or rotated
 * key reaches the next search without a restart. The provider reports itself not ready for a
 * model request whose search would have no credential.
 * @module @deepseek-ai/dsh-web-search-brave
 */
import type { Context, Volatile } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { credentialRef, isCredentialRefName } from '@deepseek-ai/dsh-credentials'
import type {} from '@deepseek-ai/dsh-web'
import { BraveSearchProvider, BRAVE_DEFAULT_BASE_URL } from './provider.ts'
import type { BraveSearchProviderOptions } from './provider.ts'

export {
  BraveSearchProvider,
  BRAVE_DEFAULT_BASE_URL,
  BRAVE_DEFAULT_COUNT,
  BRAVE_MAX_COUNT,
  BRAVE_PROVIDER_ID,
} from './provider.ts'
export type { BraveSearchProviderOptions, BraveSearchResponse, BraveWebResult } from './provider.ts'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'web-search-brave'

/** The web seam this provider registers into. */
export const inject = ['web']

const DEFAULT_API_KEY_ENV = 'BRAVE_API_KEY'

/** Plugin config (all optional — the schema carries the endpoint and key-reference defaults). */
export interface Config {
  /** Literal Brave API key; prefer {@link apiKeyEnv} so no secret enters configuration files. */
  apiKey: Volatile<string | undefined>
  /** Credential reference resolved for each search; defaults to `BRAVE_API_KEY`. */
  apiKeyEnv: Volatile<string>
  /** Brave Search API endpoint base; `/web/search` is appended. */
  baseURL: Volatile<string>
}

export const Config = z.object({
  apiKey: z.string().role('secret').volatile(),
  apiKeyEnv: z.string().role('credential-ref').default(DEFAULT_API_KEY_ENV).volatile(),
  // Declared here rather than only at the use site: a configuration surface
  // renders the resolved section, so a default the schema does not carry reads
  // there as no value at all.
  baseURL: z.string().default(BRAVE_DEFAULT_BASE_URL).volatile(),
})

/**
 * Project one resolved section into the options the provider serves its next search with.
 * An empty literal key and a reference name outside the credential grammar read as absent,
 * and a trailing slash on the base URL cannot double the appended path.
 * @param config - the currently authoritative section.
 * @returns options for one search.
 */
function resolveOptions(config: { [K in keyof Config]: ReturnType<Config[K]['get']> }): BraveSearchProviderOptions {
  const literalApiKey = config.apiKey !== undefined && config.apiKey.length > 0 ? config.apiKey : undefined
  const reference = isCredentialRefName(config.apiKeyEnv) ? credentialRef(config.apiKeyEnv) : undefined
  return {
    ...literalApiKey === undefined ? {} : { apiKey: literalApiKey },
    ...reference === undefined ? {} : { apiKeyEnv: reference },
    baseURL: config.baseURL.replace(/\/+$/u, ''),
  }
}

/**
 * Register the Brave search provider with `ctx.web` for this plugin fiber's lifetime.
 * Its `ready()` answers whether the next search would have a credential to send.
 */
export function apply(ctx: Context, config: Config): void {
  const provider = new BraveSearchProvider(ctx, () => resolveOptions({
    apiKey: config.apiKey.get(), apiKeyEnv: config.apiKeyEnv.get(), baseURL: config.baseURL.get(),
  }))
  ctx.effect(() => ctx.web.registerSearchProvider(provider))
}
