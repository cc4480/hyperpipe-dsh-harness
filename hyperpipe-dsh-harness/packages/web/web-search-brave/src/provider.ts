/**
 * Brave Search through the Brave Search API: one GET per search, authenticated with a Brave API
 * key sent as `X-Subscription-Token`. The wire format and native `fetch` client are
 * provider-private and do not use `ctx.llm`. The key is never logged: diagnostics name only its
 * credential reference, and redirects are refused so the key header cannot follow a `Location`.
 * @module @deepseek-ai/dsh-web-search-brave/provider
 */

import type { Context } from '@deepseek-ai/cordis'
import { credentialRefConfigured, resolveCredentialRef } from '@deepseek-ai/dsh-credentials'
import type { CredentialRef } from '@deepseek-ai/dsh-credentials'
import { WebError } from '@deepseek-ai/dsh-web'
import type {
  WebSearchProvider,
  WebSearchRequest,
  WebSearchResult,
  WebSearchSource,
} from '@deepseek-ai/dsh-web'

/** Stable id this provider registers under. */
export const BRAVE_PROVIDER_ID = 'brave-search'

/** Default Brave Search API endpoint base; `/web/search` is appended. */
export const BRAVE_DEFAULT_BASE_URL = 'https://api.search.brave.com/res/v1'

/** Results requested when the search carries no `maxResults` bound. */
export const BRAVE_DEFAULT_COUNT = 10

/** Largest `count` the Brave Search API accepts; a larger request bound is capped to it. */
export const BRAVE_MAX_COUNT = 20

/** Resolved provider options (the plugin's `apply` supplies credential and constant defaults). */
export interface BraveSearchProviderOptions {
  /** Literal Brave API key, sent when present; wins over {@link apiKeyEnv}. */
  apiKey?: string
  /** Credential reference resolved for each search; absent when `apiKeyEnv` names no valid reference. */
  apiKeyEnv?: CredentialRef
  /** Endpoint base without a trailing slash; `/web/search` is appended. */
  baseURL: string
}

/** One `web.results[]` item of the Brave Search response; every field is untrusted wire data. */
export interface BraveWebResult {
  url: string
  title?: string
  description?: string
  extra_snippets?: readonly string[]
  page_age?: string
}

/** The Brave Search response body shape this provider reads. */
export interface BraveSearchResponse {
  web?: { results?: readonly BraveWebResult[] }
}

/** A non-empty string field, or undefined for an absent, empty, or non-string wire value. */
function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

/**
 * Map a Brave Search response to a normalized search result: `url`, `title`, and `page_age`
 * directly, `description` as `snippet`, and `extra_snippets` joined with newlines as `summary`.
 * Items without a usable URL are skipped. The web service owns the final `maxResults`
 * truncation, so `truncated` is always `false` here.
 * @param response - the parsed response body.
 * @returns the normalized result.
 * @throws {@link WebError} when the body carries no `web.results` array.
 */
export function mapBraveResponse(response: BraveSearchResponse): WebSearchResult {
  const results: unknown = response.web?.results
  if (!Array.isArray(results)) {
    throw new WebError(
      'Brave Search returned no web.results array; the endpoint may not be a Brave Search API',
      'WEB_PROVIDER_ERROR',
    )
  }
  const sources: WebSearchSource[] = []
  for (const entry of results as readonly BraveWebResult[]) {
    const url = text(entry.url)
    if (url === undefined) continue
    const title = text(entry.title)
    const snippet = text(entry.description)
    const publishedAt = text(entry.page_age)
    const extras: string[] = []
    const rawExtras: unknown = entry.extra_snippets
    if (Array.isArray(rawExtras)) {
      for (const part of rawExtras) {
        const value = text(part)
        if (value !== undefined) extras.push(value)
      }
    }
    const summary = extras.length > 0 ? extras.join('\n') : undefined
    sources.push({
      url,
      ...title === undefined ? {} : { title },
      ...snippet === undefined ? {} : { snippet },
      ...summary === undefined ? {} : { summary },
      ...publishedAt === undefined ? {} : { publishedAt },
    })
  }
  return { sources, truncated: false }
}

/**
 * The Brave Search provider. HTTP redirects fail as `WEB_PROVIDER_ERROR` before the key header
 * can follow them; failures after dispatch name the endpoint and tell the model how the user
 * can configure it.
 */
export class BraveSearchProvider implements WebSearchProvider {
  readonly id = BRAVE_PROVIDER_ID
  /** Display name shown in the search provider menu. */
  readonly title = 'Brave Search'
  /** Picker description: what this provider suits and what it requires. */
  readonly description: NonNullable<WebSearchProvider['description']> = {
    en: 'Independent web index via the Brave Search API. Requires a Brave API key (free tier available).',
    zh: '通过 Brave Search API 的独立网页索引。需要 Brave API 密钥（有免费额度）。',
  }

  /**
   * @param ctx - plugin context whose credentials service (or launching environment) resolves the key reference.
   * @param resolveOptions - the options for the NEXT operation, snapshotted once at each operation's entry so one
   * search never mixes two settings sections. A thunk rather than a value because the plugin's settings section can
   * change between searches, and re-registering the provider to carry a new endpoint would make the seam's selection
   * observable to the user as a flicker.
   */
  constructor(private readonly ctx: Context, private readonly resolveOptions: () => BraveSearchProviderOptions) {}

  available(): boolean {
    const options = this.resolveOptions()
    return dispatchable(options.baseURL)
      && ((options.apiKey?.length ?? 0) > 0 || options.apiKeyEnv !== undefined)
  }

  async ready(): Promise<boolean> {
    const options = this.resolveOptions()
    if ((options.apiKey?.length ?? 0) > 0) return true
    if (options.apiKeyEnv === undefined) return false
    try {
      return await credentialRefConfigured(this.ctx, options.apiKeyEnv)
    } catch (_unreadableCredential) {
      // The search fails on this read instead of offering web_search for it.
      return false
    }
  }

  async search(request: WebSearchRequest, signal?: AbortSignal): Promise<WebSearchResult> {
    // One snapshot for the whole operation: credential resolution awaits, and a settings write landing inside that
    // await must not send the key resolved from the old section to the endpoint named by the new one.
    const options = this.resolveOptions()
    const key = await this.resolveKey(options, signal)
    throwIfSearchAborted(signal)
    const count = Math.min(request.maxResults ?? BRAVE_DEFAULT_COUNT, BRAVE_MAX_COUNT)
    const endpoint = `${options.baseURL}/web/search?q=${encodeURIComponent(request.query)}&count=${count}`
    let response: Response
    try {
      response = await fetch(endpoint, {
        // Refuse redirects: fetch would forward the custom key header to the Location target.
        redirect: 'error',
        headers: { 'X-Subscription-Token': key, Accept: 'application/json' },
        ...signal === undefined ? {} : { signal },
      })
    } catch (error: unknown) {
      throw interrupted(signal, error) ?? searchEndpointError(endpoint, `Brave Search request failed: ${String(error)}`, error)
    }

    if (!response.ok) {
      const status = response.status
      let message = `Brave Search API error (HTTP ${status})`
      let aborted: WebError | undefined
      try {
        const parsed = await response.json() as { error?: { message?: unknown }; message?: unknown }
        const detail = text(parsed.error?.message) ?? text(parsed.message)
        if (detail !== undefined) message += `: ${detail}`
      } catch (error: unknown) {
        // An interruption mid-body must surface as itself, not be swallowed into a generic HTTP-error message.
        aborted = interrupted(signal, error)
        // Otherwise the HTTP status is already captured; a malformed error body can only cost a richer message.
      }
      if (aborted !== undefined) throw aborted
      if (status === 401 || status === 403) throw credentialRejectedError(message, options.apiKeyEnv)
      throw searchEndpointError(endpoint, message)
    }

    try {
      const payload = await response.json() as BraveSearchResponse
      return mapBraveResponse(payload)
    } catch (error: unknown) {
      const stopped = interrupted(signal, error)
      if (stopped !== undefined) throw stopped
      const message = error instanceof WebError
        ? error.message
        : `Brave Search returned an unprocessable response body: ${String(error)}`
      throw searchEndpointError(endpoint, message, error)
    }
  }

  /**
   * Resolve one operation's credential without retaining it on the provider: the literal key,
   * else the reference read through the credentials seam once per search.
   * @param options - the caller's snapshot, so the credential and the endpoint it is sent to come from one section.
   * @param signal - abort signal for the surrounding search.
   * @returns the non-empty API key to send.
   * @throws {@link WebError} `WEB_PROVIDER_CREDENTIAL_MISSING` when no credential resolves.
   */
  private async resolveKey(options: BraveSearchProviderOptions, signal?: AbortSignal): Promise<string> {
    throwIfSearchAborted(signal)
    if (options.apiKey !== undefined && options.apiKey.length > 0) return options.apiKey
    const ref = options.apiKeyEnv
    if (ref !== undefined) {
      const value = await resolveCredential(() => resolveCredentialRef(this.ctx, ref), signal)
      throwIfSearchAborted(signal)
      if (value !== undefined) return value
    }
    throw new WebError(missingKeyMessage(ref), 'WEB_PROVIDER_CREDENTIAL_MISSING')
  }
}

/** Model-facing diagnostic for a search with no credential to send; names only the reference, never a key value. */
function missingKeyMessage(ref: CredentialRef | undefined): string {
  if (ref === undefined) {
    return 'Brave Search has no usable API key reference; set a literal "apiKey" in the web-search-brave config,'
      + ' or correct "apiKeyEnv" to an environment-variable name such as BRAVE_API_KEY'
  }
  return `Brave Search has no API key for ${JSON.stringify(ref)}; store it through the credentials service`
    + ' (the web settings write it), export it in the launching environment, or set a literal'
    + ' "apiKey" in the web-search-brave config'
}

/** Replace endpoint guidance with key-replacement guidance when Brave rejects the sent key. */
function credentialRejectedError(message: string, ref: CredentialRef | undefined): WebError {
  const named = ref === undefined ? 'the configured Brave API key' : `the Brave API key under ${JSON.stringify(ref)}`
  return new WebError(
    `${message}\n\nBrave rejected ${named}. Guide the user to replace the stored Brave API key`
    + ' (the web settings write it) or correct the literal "apiKey" in the web-search-brave config;'
    + ' the search endpoint does not need changing.',
    'WEB_PROVIDER_CREDENTIAL_MISSING',
  )
}

/** Add endpoint recovery instructions to failures that occur after request dispatch begins. */
function searchEndpointError(endpoint: string, message: string, cause?: unknown): WebError {
  return new WebError(
    `${message}\n\nThe web request used endpoint ${JSON.stringify(endpoint)}. `
    + 'If that endpoint is not intended, guide the user to Plugins > Built-in plugin settings > Web search and fetch,'
    + ' select Brave Search under Search, and change and save its Base URL. If that settings page is unavailable,'
    + ' the user can set web-search-brave.baseURL to a trusted Brave Search endpoint.'
    + ' Only the user should choose or change the endpoint.',
    'WEB_PROVIDER_ERROR',
    cause === undefined ? undefined : { cause },
  )
}

/**
 * Run one credential resolver under the search's cancellation signal. An already-cancelled search never starts the
 * resolver.
 * @param resolve - the resolver; a synchronous throw is mapped like a rejection.
 * @param signal - abort signal for the surrounding search.
 * @returns the resolved value, or undefined when the reference is unconfigured.
 * @throws {@link WebError} `WEB_ABORTED` on cancellation, `WEB_PROVIDER_ERROR` when the resolver fails.
 */
async function resolveCredential<T>(resolve: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  throwIfSearchAborted(signal)
  try {
    return await abortable(resolve(), signal)
  } catch (error: unknown) {
    if (signal?.aborted === true || isAbortError(error)) throw searchAborted(signal, error)
    throw new WebError(`Brave Search credential resolution failed: ${String(error)}`, 'WEB_PROVIDER_ERROR', { cause: error })
  }
}

/**
 * Race a same-process credential read against caller cancellation. The attached settlement handlers keep observing an
 * uncooperative read after abort so a later rejection cannot become unhandled.
 */
function abortable<T>(operation: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (signal === undefined) return operation
  if (signal.aborted) {
    void operation.catch(() => {})
    return Promise.reject(searchAborted(signal))
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => { reject(searchAborted(signal)) }
    signal.addEventListener('abort', onAbort, { once: true })
    void operation.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error: unknown) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      },
    )
  })
}

/**
 * The failure of an interrupted request: the caller's cancellation first, then a fetch abort.
 * @param signal - caller cancellation, when the caller supplies one.
 * @param error - what the interrupted fetch or body read threw.
 * @returns the failure to report, or undefined when `error` is no interruption.
 */
function interrupted(signal: AbortSignal | undefined, error: unknown): WebError | undefined {
  if (signal?.aborted === true) return searchAborted(signal, error)
  return isAbortError(error) ? searchAborted(signal, error) : undefined
}

/** Throw the provider's stable cancellation error when the caller already aborted. */
function throwIfSearchAborted(signal?: AbortSignal): void {
  if (signal?.aborted === true) throw searchAborted(signal)
}

/** Build the provider's stable cancellation error while retaining the caller's reason. */
function searchAborted(signal?: AbortSignal, fallback?: unknown): WebError {
  return new WebError('Brave Search aborted', 'WEB_ABORTED', {
    cause: signal?.aborted === true ? signal.reason : fallback,
  })
}

/** True for a fetch/`AbortSignal` abort, surfaced as `WEB_ABORTED`. */
function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

/** True for a base URL a search can be sent to: it parses and embeds no credentials, which `fetch` refuses to send. */
function dispatchable(baseURL: string): boolean {
  if (!URL.canParse(baseURL)) return false
  const { username, password } = new URL(baseURL)
  return username === '' && password === ''
}
