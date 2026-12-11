import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import { credentialRef } from '@deepseek-ai/dsh-credentials'
import { createLaunchEnvironmentSnapshot } from '@deepseek-ai/dsh-launch-environment'
import WebRuntime, { WebError } from '@deepseek-ai/dsh-web'
import * as bravePlugin from '../src/index.ts'
import { BraveSearchProvider, BRAVE_PROVIDER_ID, mapBraveResponse } from '../src/provider.ts'
import type { BraveSearchProviderOptions, BraveSearchResponse } from '../src/provider.ts'

/** Construct the provider over a fixed options value; production passes a live thunk. */
const searchProvider = (options: BraveSearchProviderOptions, ctx?: Context): BraveSearchProvider =>
  new BraveSearchProvider(ctx ?? stubContext(), () => options)

const BASE = 'https://brave.test/res/v1'
const KEY_OPTIONS: BraveSearchProviderOptions = { apiKey: 'brave-key', baseURL: BASE }
const REF_OPTIONS: BraveSearchProviderOptions = { apiKeyEnv: credentialRef('BRAVE_API_KEY'), baseURL: BASE }

/** Mutable credential store the stub service reads; tests rotate values between searches. */
interface StubStore { values: Record<string, string>; failReads?: boolean }

/** A credentials service stub answering resolve/describe from the store, as the local provider does. */
function credentialsStub(store: StubStore) {
  return {
    resolve: vi.fn(async (ref: string) => {
      if (store.failReads === true) throw new Error('store unavailable')
      const value = store.values[ref]
      return value === undefined || value.length === 0 ? undefined : { value, source: 'env' }
    }),
    describe: vi.fn(async (ref: string) => {
      if (store.failReads === true) throw new Error('store unavailable')
      const value = store.values[ref]
      return { configured: value !== undefined && value.length > 0, writable: true }
    }),
  }
}

/** A context with the stub credentials service and, optionally, a fixed launching environment. */
function stubContext(options: { store?: StubStore; env?: Record<string, string>; noStore?: boolean } = {}): Context {
  const ctx = new Context()
  if (options.env !== undefined) {
    ctx.provide('launchEnvironment', createLaunchEnvironmentSnapshot([{ source: 'process', values: options.env }]))
  }
  if (options.noStore !== true) ctx.provide('credentials', credentialsStub(options.store ?? { values: {} }) as never)
  return ctx
}

/** Return the provider's rejected WebError, or propagate an unexpected outcome. */
async function rejectedWebError(operation: Promise<unknown>): Promise<WebError> {
  try {
    await operation
  } catch (error: unknown) {
    if (error instanceof WebError) return error
    throw error
  }
  throw new Error('expected search operation to reject')
}

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' }, ...init })
}

/** The smallest Brave-shaped answer the provider accepts — enough to observe the request. */
const ONE_RESULT: BraveSearchResponse = {
  web: {
    results: [{
      url: 'https://a.test',
      title: 'A',
      description: 'excerpt A',
      extra_snippets: ['more A1', 'more A2'],
      page_age: '2026-02-02',
    }],
  },
}

const ONE_SOURCE = {
  url: 'https://a.test',
  title: 'A',
  snippet: 'excerpt A',
  summary: 'more A1\nmore A2',
  publishedAt: '2026-02-02',
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('mapBraveResponse', () => {
  it('maps url, title, description, extra_snippets, and page_age onto a source', () => {
    expect(mapBraveResponse(ONE_RESULT)).toEqual({ sources: [ONE_SOURCE], truncated: false })
  })

  it('keeps a URL-only item minimal', () => {
    expect(mapBraveResponse({ web: { results: [{ url: 'https://a.test' }] } }))
      .toEqual({ sources: [{ url: 'https://a.test' }], truncated: false })
  })

  it('returns no sources for an empty results array', () => {
    expect(mapBraveResponse({ web: { results: [] } })).toEqual({ sources: [], truncated: false })
  })

  it('skips items whose url is absent, empty, or not a string', () => {
    const body = { web: { results: [{ url: '' }, { title: 'x' }, { url: 42 }] } } as unknown as BraveSearchResponse
    expect(mapBraveResponse(body)).toEqual({ sources: [], truncated: false })
  })

  it('ignores non-string and empty optional fields and non-string extra snippets', () => {
    const body = { web: { results: [{
      url: 'https://a.test', title: '', description: 7, page_age: null, extra_snippets: ['ok', '', 5],
    }] } } as unknown as BraveSearchResponse
    expect(mapBraveResponse(body)).toEqual({ sources: [{ url: 'https://a.test', summary: 'ok' }], truncated: false })
  })

  it('omits summary when extra_snippets is absent, empty, or not an array', () => {
    const body = { web: { results: [
      { url: 'https://a.test' },
      { url: 'https://b.test', extra_snippets: [] },
      { url: 'https://c.test', extra_snippets: 'nope' },
    ] } } as unknown as BraveSearchResponse
    expect(mapBraveResponse(body).sources).toEqual([
      { url: 'https://a.test' }, { url: 'https://b.test' }, { url: 'https://c.test' },
    ])
  })

  it('throws WEB_PROVIDER_ERROR when web.results is missing or not an array', () => {
    expect(() => mapBraveResponse({})).toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_ERROR' }))
    expect(() => mapBraveResponse({ web: { results: 'x' } } as unknown as BraveSearchResponse))
      .toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_ERROR' }))
  })
})

describe('available', () => {
  it('is true with a literal key', () => {
    expect(searchProvider(KEY_OPTIONS).available()).toBe(true)
  })

  it('is true with only a credential reference', () => {
    expect(searchProvider(REF_OPTIONS).available()).toBe(true)
  })

  it('is false without a literal key or a reference', () => {
    expect(searchProvider({ baseURL: BASE }).available()).toBe(false)
  })

  it('is false with an empty literal key and no reference', () => {
    expect(searchProvider({ apiKey: '', baseURL: BASE }).available()).toBe(false)
  })

  it('is false for an unparseable baseURL', () => {
    expect(searchProvider({ apiKey: 'k', baseURL: 'not a url' }).available()).toBe(false)
  })

  it('is false for a baseURL embedding credentials', () => {
    expect(searchProvider({ apiKey: 'k', baseURL: 'https://user:pass@brave.test' }).available()).toBe(false)
  })
})

describe('ready', () => {
  it('is true with a literal key without reading the store', async () => {
    const ctx = stubContext({ store: { values: {}, failReads: true } })
    await expect(searchProvider(KEY_OPTIONS, ctx).ready()).resolves.toBe(true)
  })

  it('is true when the store describes the reference configured', async () => {
    const ctx = stubContext({ store: { values: { BRAVE_API_KEY: 'k' } } })
    await expect(searchProvider(REF_OPTIONS, ctx).ready()).resolves.toBe(true)
  })

  it('is false when the store describes the reference unconfigured', async () => {
    await expect(searchProvider(REF_OPTIONS).ready()).resolves.toBe(false)
  })

  it('is false without a literal key or a reference', async () => {
    await expect(searchProvider({ baseURL: BASE }).ready()).resolves.toBe(false)
  })

  it('is false when the store read fails', async () => {
    const ctx = stubContext({ store: { values: {}, failReads: true } })
    await expect(searchProvider(REF_OPTIONS, ctx).ready()).resolves.toBe(false)
  })

  it('reads the launching environment when no credentials service is mounted', async () => {
    const configured = stubContext({ noStore: true, env: { BRAVE_API_KEY: 'k' } })
    await expect(searchProvider(REF_OPTIONS, configured).ready()).resolves.toBe(true)
    const blank = stubContext({ noStore: true, env: { BRAVE_API_KEY: '' } })
    await expect(searchProvider(REF_OPTIONS, blank).ready()).resolves.toBe(false)
    const absent = stubContext({ noStore: true, env: {} })
    await expect(searchProvider(REF_OPTIONS, absent).ready()).resolves.toBe(false)
  })
})

describe('search', () => {
  it('sends one GET with the encoded query, default count, and key header', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    const result = await searchProvider(KEY_OPTIONS).search({ query: 'a b&c' })
    expect(result).toEqual({ sources: [ONE_SOURCE], truncated: false })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [input, init] = fetchMock.mock.calls.at(-1) ?? []
    expect(String(input)).toBe(`${BASE}/web/search?q=a%20b%26c&count=10`)
    expect(init?.headers).toEqual({ 'X-Subscription-Token': 'brave-key', Accept: 'application/json' })
    expect(init?.redirect).toBe('error')
    expect(init?.signal).toBeUndefined()
  })

  it('honors maxResults and caps count at 20', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    await searchProvider(KEY_OPTIONS).search({ query: 'q', maxResults: 5 })
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toBe(`${BASE}/web/search?q=q&count=5`)
    await searchProvider(KEY_OPTIONS).search({ query: 'q', maxResults: 50 })
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toBe(`${BASE}/web/search?q=q&count=20`)
  })

  it('prefers the literal key over the reference', async () => {
    const stub = credentialsStub({ values: { BRAVE_API_KEY: 'stored' } })
    const ctx = new Context()
    ctx.provide('credentials', stub as never)
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT)))
    const provider = searchProvider({ apiKey: 'literal', apiKeyEnv: credentialRef('BRAVE_API_KEY'), baseURL: BASE }, ctx)
    await provider.search({ query: 'q' })
    expect(stub.resolve).not.toHaveBeenCalled()
  })

  it('resolves the referenced key through the store for each search', async () => {
    const store: StubStore = { values: { BRAVE_API_KEY: 'key-one' } }
    const stub = credentialsStub(store)
    const ctx = new Context()
    ctx.provide('credentials', stub as never)
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    const provider = searchProvider(REF_OPTIONS, ctx)
    const controller = new AbortController()
    await provider.search({ query: 'q' }, controller.signal)
    expect(fetchMock.mock.calls.at(-1)?.[1]?.headers).toMatchObject({ 'X-Subscription-Token': 'key-one' })
    expect(fetchMock.mock.calls.at(-1)?.[1]?.signal).toBe(controller.signal)
    store.values.BRAVE_API_KEY = 'key-two'
    await provider.search({ query: 'q' })
    expect(fetchMock.mock.calls.at(-1)?.[1]?.headers).toMatchObject({ 'X-Subscription-Token': 'key-two' })
    expect(stub.resolve).toHaveBeenCalledTimes(2)
    expect(stub.resolve).toHaveBeenCalledWith(credentialRef('BRAVE_API_KEY'))
  })

  it('reads the key from the launching environment without a credentials service', async () => {
    const ctx = stubContext({ noStore: true, env: { BRAVE_API_KEY: 'env-key' } })
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    await searchProvider(REF_OPTIONS, ctx).search({ query: 'q' })
    expect(fetchMock.mock.calls.at(-1)?.[1]?.headers).toMatchObject({ 'X-Subscription-Token': 'env-key' })
  })

  it('falls back to the reference when the literal key is empty', async () => {
    const ctx = stubContext({ store: { values: { BRAVE_API_KEY: 'stored' } } })
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    await searchProvider({ apiKey: '', apiKeyEnv: credentialRef('BRAVE_API_KEY'), baseURL: BASE }, ctx).search({ query: 'q' })
    expect(fetchMock.mock.calls.at(-1)?.[1]?.headers).toMatchObject({ 'X-Subscription-Token': 'stored' })
  })

  it('fails WEB_PROVIDER_CREDENTIAL_MISSING without a key and never dispatches', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    const error = await rejectedWebError(searchProvider(REF_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_CREDENTIAL_MISSING')
    expect(error.message).toContain('BRAVE_API_KEY')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails with reference guidance when no valid reference is configured', async () => {
    const error = await rejectedWebError(searchProvider({ baseURL: BASE }).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_CREDENTIAL_MISSING')
    expect(error.message).toContain('apiKeyEnv')
  })

  it('maps 401 to a credential failure with key-replacement guidance', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      jsonResponse({ error: { message: 'invalid key' } }, { status: 401 })))
    const ctx = stubContext({ store: { values: { BRAVE_API_KEY: 'stored' } } })
    const error = await rejectedWebError(searchProvider(REF_OPTIONS, ctx).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_CREDENTIAL_MISSING')
    expect(error.message).toContain('Brave Search API error (HTTP 401): invalid key')
    expect(error.message).toContain('Brave rejected the Brave API key under "BRAVE_API_KEY"')
  })

  it('maps 403 with a literal key to the credential failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      jsonResponse({ message: 'forbidden' }, { status: 403 })))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_CREDENTIAL_MISSING')
    expect(error.message).toContain('HTTP 403')
    expect(error.message).toContain('forbidden')
    expect(error.message).toContain('the configured Brave API key')
  })

  it('maps 429 to WEB_PROVIDER_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      jsonResponse({ error: { message: 'rate limited' } }, { status: 429 })))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_ERROR')
    expect(error.message).toContain('Brave Search API error (HTTP 429): rate limited')
  })

  it('maps other HTTP failures with endpoint guidance, even without a JSON detail', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      new Response('gateway down', { status: 500 })))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_ERROR')
    expect(error.message).toContain('Brave Search API error (HTTP 500)')
    expect(error.message).toContain(`The web request used endpoint "${BASE}/web/search?q=q&count=10".`)
    expect(error.message).toContain('web-search-brave.baseURL')
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse({}, { status: 502 })))
    const bare = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(bare.message).toContain('Brave Search API error (HTTP 502)')
  })

  it('maps a network failure to WEB_PROVIDER_ERROR naming the endpoint', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('connection refused'))))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_ERROR')
    expect(error.message).toContain('Brave Search request failed')
    expect(error.message).toContain(`The web request used endpoint "${BASE}/web/search?q=q&count=10".`)
    expect(error.cause).toBeInstanceOf(TypeError)
  })

  it('maps a pre-aborted search to WEB_ABORTED without dispatching', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()
    controller.abort()
    await expect(searchProvider(KEY_OPTIONS).search({ query: 'q' }, controller.signal))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('maps an abort landing after the literal-key read to WEB_ABORTED before dispatch', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()
    const search = searchProvider(KEY_OPTIONS).search({ query: 'q' }, controller.signal)
    controller.abort()
    await expect(search).rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('maps a fetch AbortError to WEB_ABORTED', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new DOMException('aborted', 'AbortError'))))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_ABORTED')
    expect(error.cause).toBeInstanceOf(DOMException)
  })

  it('maps a custom abort reason during fetch to WEB_ABORTED', async () => {
    const controller = new AbortController()
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) =>
      await new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => { reject(new Error('custom abort reason')) }, { once: true })
      })))
    const search = searchProvider(KEY_OPTIONS).search({ query: 'q' }, controller.signal)
    await new Promise(resolve => setTimeout(resolve, 0))
    controller.abort(new Error('timeout reason'))
    const error = await rejectedWebError(search)
    expect(error.code).toBe('WEB_ABORTED')
    expect(error.cause).toMatchObject({ message: 'timeout reason' })
  })

  it('aborts a hanging credential read', async () => {
    const stub = credentialsStub({ values: {} })
    stub.resolve.mockImplementation(() => new Promise<{ value: string; source: string } | undefined>(() => {}))
    const ctx = new Context()
    ctx.provide('credentials', stub as never)
    const controller = new AbortController()
    const search = searchProvider(REF_OPTIONS, ctx).search({ query: 'q' }, controller.signal)
    await new Promise(resolve => setTimeout(resolve, 0))
    controller.abort()
    await expect(search).rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
  })

  it('observes a credential read that rejects after the abort', async () => {
    const stub = credentialsStub({ values: {} })
    stub.resolve.mockImplementation(() => new Promise<{ value: string; source: string } | undefined>((_resolve, reject) => {
      setTimeout(() => { reject(new Error('late read failure')) }, 20)
    }))
    const ctx = new Context()
    ctx.provide('credentials', stub as never)
    const controller = new AbortController()
    const search = searchProvider(REF_OPTIONS, ctx).search({ query: 'q' }, controller.signal)
    await new Promise(resolve => setTimeout(resolve, 0))
    controller.abort()
    await expect(search).rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
    await new Promise(resolve => setTimeout(resolve, 40))
  })

  it('never starts a credential read whose resolver aborts synchronously', async () => {
    const controller = new AbortController()
    const stub = credentialsStub({ values: {} })
    stub.resolve.mockImplementation(() => {
      controller.abort()
      return Promise.reject(new Error('late failure'))
    })
    const ctx = new Context()
    ctx.provide('credentials', stub as never)
    await expect(searchProvider(REF_OPTIONS, ctx).search({ query: 'q' }, controller.signal))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
    await new Promise(resolve => setTimeout(resolve, 5))
  })

  it('maps a credential store failure to WEB_PROVIDER_ERROR', async () => {
    const ctx = stubContext({ store: { values: {}, failReads: true } })
    const controller = new AbortController()
    const error = await rejectedWebError(searchProvider(REF_OPTIONS, ctx).search({ query: 'q' }, controller.signal))
    expect(error.code).toBe('WEB_PROVIDER_ERROR')
    expect(error.message).toContain('Brave Search credential resolution failed')
  })

  it('maps a credential read AbortError to WEB_ABORTED', async () => {
    const stub = credentialsStub({ values: {} })
    stub.resolve.mockImplementation(() => Promise.reject(new DOMException('aborted', 'AbortError')))
    const ctx = new Context()
    ctx.provide('credentials', stub as never)
    const controller = new AbortController()
    await expect(searchProvider(REF_OPTIONS, ctx).search({ query: 'q' }, controller.signal))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
  })

  it('maps an unparseable success body to WEB_PROVIDER_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('not json', { status: 200 })))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_ERROR')
    expect(error.message).toContain('unprocessable response body')
  })

  it('maps a well-formed body of the wrong shape to WEB_PROVIDER_ERROR, not a raw TypeError', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ web: {} }, { status: 200 })))
    const error = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(error.code).toBe('WEB_PROVIDER_ERROR')
    expect(error.message).toContain('no web.results array')
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ web: { results: [null] } }, { status: 200 })))
    const nullItem = await rejectedWebError(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
    expect(nullItem.code).toBe('WEB_PROVIDER_ERROR')
  })

  it('surfaces an abort during success-body parse as WEB_ABORTED', async () => {
    const body = new Response('', { status: 200 })
    vi.spyOn(body, 'json').mockRejectedValue(new DOMException('aborted', 'AbortError'))
    vi.stubGlobal('fetch', vi.fn(async () => body))
    await expect(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
  })

  it('surfaces an abort during error-body parse as WEB_ABORTED', async () => {
    const body = new Response('', { status: 500 })
    vi.spyOn(body, 'json').mockRejectedValue(new DOMException('aborted', 'AbortError'))
    vi.stubGlobal('fetch', vi.fn(async () => body))
    await expect(searchProvider(KEY_OPTIONS).search({ query: 'q' }))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_ABORTED' }))
  })
})

describe('web-search-brave plugin registration', () => {
  it('registers the provider into ctx.web (HMR-safe)', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(ONE_RESULT)))
    const ctx = new Context()
    await ctx.plugin(WebRuntime, { searchProvider: BRAVE_PROVIDER_ID })
    const fiber = await ctx.plugin(bravePlugin, { apiKey: 'brave-key' })
    await expect(ctx.web.search({ query: 'q' })).resolves.toMatchObject({ truncated: false })
    await fiber.dispose()
    await expect(ctx.web.search({ query: 'q' }))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_CONFIGURED_MISSING' }))
    await ctx.fiber.dispose()
  })

  it('has no default export (namespace plugin export shape)', () => {
    expect('default' in bravePlugin).toBe(false)
  })

  it('survives the real Loader unwrapExports path keeping name/inject/Config', () => {
    const loader = Object.create(Loader.prototype) as Loader
    const unwrapped = loader.unwrapExports(bravePlugin) as Record<string, unknown>
    expect(unwrapped).toBe(bravePlugin)
    expect(unwrapped.name).toBe('web-search-brave')
    expect(unwrapped.inject).toEqual(['web'])
    expect(typeof unwrapped.apply).toBe('function')
  })
})
