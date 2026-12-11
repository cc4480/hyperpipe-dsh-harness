/** The `web-search-brave` settings section layered over the composition entry. */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { liveConfig } from '../../../settings/settings/tests/live-config.ts'
import WebRuntime from '@deepseek-ai/dsh-web'
import * as bravePlugin from '../src/index.ts'
import { BRAVE_DEFAULT_BASE_URL } from '../src/provider.ts'

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

/** The smallest Brave-shaped answer the provider accepts — enough to observe the request. */
const ONE_RESULT = { web: { results: [{ url: 'https://a.test', title: 'A' }] } }

/** Mutable credential store the stub service reads; tests rotate values between searches. */
interface StubStore { values: Record<string, string> }

async function boot(initial: object = {}, store: StubStore = { values: { BRAVE_API_KEY: 'stored-key' } }) {
  const ctx = new Context()
  await ctx.plugin(WebRuntime, {})
  const stub = {
    resolve: vi.fn(async (ref: string) => {
      const value = store.values[ref]
      return value === undefined || value.length === 0 ? undefined : { value, source: 'env' }
    }),
    describe: vi.fn(async (ref: string) => ({ configured: (store.values[ref]?.length ?? 0) > 0, writable: true })),
  }
  ctx.provide('credentials', stub as never)
  const live = await liveConfig(ctx, bravePlugin, initial)
  return { ctx, live, stub, store }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/**
 * Run one search and answer the endpoint it reached with the headers it sent. A fresh `Response` per
 * call because a body can only be read once, and the call history is cleared because repeated
 * `spyOn` returns the same spy.
 * @param ctx - context whose `ctx.web` serves the search.
 * @returns the URL the provider fetched and the request init it sent.
 */
async function searchOnce(ctx: Context): Promise<{ url: string; init: RequestInit | undefined }> {
  const fetchSpy = vi.spyOn(globalThis, 'fetch')
    .mockImplementation(() => Promise.resolve(jsonResponse(ONE_RESULT)))
  fetchSpy.mockClear()
  await ctx.web.search({ query: 'anything' })
  const call = fetchSpy.mock.calls.at(-1)
  return { url: String(call?.[0] ?? ''), init: call?.[1] }
}

describe('web-search-brave settings section', () => {
  it('serves a stored endpoint to the next search without re-registering the provider', async () => {
    const bench = await boot({ apiKey: 'k', baseURL: 'https://first.test/res/v1' })
    expect((await searchOnce(bench.ctx)).url).toContain('https://first.test/res/v1/web/search')

    await bench.live.update({ baseURL: 'https://second.test/res/v1' })

    expect((await searchOnce(bench.ctx)).url).toContain('https://second.test/res/v1/web/search')
    expect(bench.ctx.web.listProviders().search).toHaveLength(1)
    await bench.ctx.fiber.dispose()
  })

  it('lists the provider with its title and description for the Search menu', async () => {
    const bench = await boot({ apiKey: 'k' })
    const listed = bench.ctx.web.listProviders().search.at(0)
    expect(listed).toMatchObject({ id: 'brave-search', title: 'Brave Search' })
    expect(listed?.description).toMatchObject({
      en: 'Independent web index via the Brave Search API. Requires a Brave API key (free tier available).',
      zh: '通过 Brave Search API 的独立网页索引。需要 Brave API 密钥（有免费额度）。',
    })
    await bench.ctx.fiber.dispose()
  })

  it('resolves the configured reference for each search and follows a rotated key', async () => {
    const bench = await boot({})
    bench.store.values.BRAVE_API_KEY = 'key-one'
    expect((await searchOnce(bench.ctx)).init?.headers).toMatchObject({ 'X-Subscription-Token': 'key-one' })
    bench.store.values.BRAVE_API_KEY = 'key-two'
    expect((await searchOnce(bench.ctx)).init?.headers).toMatchObject({ 'X-Subscription-Token': 'key-two' })
    expect(bench.stub.resolve).toHaveBeenCalledWith('BRAVE_API_KEY')
    await bench.ctx.fiber.dispose()
  })

  it('follows a changed apiKeyEnv reference', async () => {
    const bench = await boot({})
    expect((await searchOnce(bench.ctx)).init?.headers).toMatchObject({ 'X-Subscription-Token': 'stored-key' })
    bench.store.values.OTHER_BRAVE_KEY = 'other-key'
    await bench.live.update({ apiKeyEnv: 'OTHER_BRAVE_KEY' })
    expect((await searchOnce(bench.ctx)).init?.headers).toMatchObject({ 'X-Subscription-Token': 'other-key' })
    await bench.ctx.fiber.dispose()
  })

  it('a literal apiKey wins over the stored reference', async () => {
    const bench = await boot({ apiKey: 'literal' })
    expect((await searchOnce(bench.ctx)).init?.headers).toMatchObject({ 'X-Subscription-Token': 'literal' })
    expect(bench.stub.resolve).not.toHaveBeenCalled()
    await bench.ctx.fiber.dispose()
  })

  it('an empty literal apiKey falls back to the reference', async () => {
    const bench = await boot({ apiKey: '' })
    expect((await searchOnce(bench.ctx)).init?.headers).toMatchObject({ 'X-Subscription-Token': 'stored-key' })
    await bench.ctx.fiber.dispose()
  })

  it('an invalid apiKeyEnv leaves no usable provider', async () => {
    const bench = await boot({ apiKeyEnv: 'not a ref!' })
    await expect(bench.ctx.web.search({ query: 'q' }))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_UNAVAILABLE' }))
    await bench.ctx.fiber.dispose()
  })

  it('strips a trailing slash from the stored baseURL', async () => {
    const bench = await boot({ apiKey: 'k', baseURL: 'https://slash.test/res/v1/' })
    expect((await searchOnce(bench.ctx)).url).toBe('https://slash.test/res/v1/web/search?q=anything&count=10')
    await bench.ctx.fiber.dispose()
  })

  it('defaults to the official endpoint and BRAVE_API_KEY', async () => {
    const bench = await boot({})
    const { url, init } = await searchOnce(bench.ctx)
    expect(url).toBe(`${BRAVE_DEFAULT_BASE_URL}/web/search?q=anything&count=10`)
    expect(init?.headers).toMatchObject({ 'X-Subscription-Token': 'stored-key' })
    await bench.ctx.fiber.dispose()
  })

  it('searchReady reflects credential presence without a network call', async () => {
    const bench = await boot({}, { values: {} })
    await expect(bench.ctx.web.searchReady()).resolves.toBe(false)
    bench.store.values.BRAVE_API_KEY = 'k'
    await expect(bench.ctx.web.searchReady()).resolves.toBe(true)
    await bench.live.update({ apiKey: 'literal' })
    await expect(bench.ctx.web.searchReady()).resolves.toBe(true)
    await bench.ctx.fiber.dispose()
  })

  it('withdraws the registration when the plugin fiber disposes', async () => {
    const bench = await boot({ apiKey: 'k' })
    expect(bench.ctx.web.listProviders().search).toHaveLength(1)
    await bench.live.fiber.dispose()
    expect(bench.ctx.web.listProviders().search).toHaveLength(0)
    await expect(bench.ctx.web.search({ query: 'q' }))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_UNAVAILABLE' }))
    await bench.ctx.fiber.dispose()
  })
})
