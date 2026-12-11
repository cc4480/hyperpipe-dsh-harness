/** What the browser half registers, when, and that it all leaves with the fiber. */

import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import { resolveSlotLabel } from '@deepseek-ai/dsh-client-ui-slots/client'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { RemoteError, TestRemote } from '@deepseek-ai/dsh-client-test-runtime'
import { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import { apply as settingsApply, inject as settingsInject } from '@deepseek-ai/dsh-client-ui-settings/client'
import { apply, inject, NS } from '../src/client/index.ts'
import type { BraveSearchCardFace } from '../src/client/index.ts'
import { apply as hostApply } from '../src/index.ts'

/** One Host view of a served namespace. */
function view(ns: string, revision = 0) {
  return { ns, schema: {}, value: {}, applies: 'live', secrets: [], revision }
}

/** @param served - namespaces the Host describes; omitted answers a failed read. */
async function bench(served?: string[]) {
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  const locale = new LocaleRuntime(ctx)
  locale.setLocale('zh')
  ctx.provide('locale', locale)
  const describeSettings = vi.fn(() => Promise.resolve(served === undefined
    ? { ok: false, error: new RemoteError('gateway/internal', 'no provider', {}) }
    : { ok: true, value: { writable: true, hasDocument: true, namespaces: served.map(ns => view(ns)) } }))
  const describeCredentials = vi.fn((refs: readonly string[]) => Promise.resolve({
    ok: true as const, value: Object.fromEntries(refs.map(ref => [ref, { configured: false, writable: true }])),
  }))
  const setCredential = vi.fn(() => Promise.resolve({ ok: true as const, value: undefined }))
  const remote = new TestRemote(ctx, {
    settings: { describe: describeSettings },
    credentials: { describe: describeCredentials, set: setCredential },
  })
  await ctx.plugin({ inject: [...settingsInject], apply: settingsApply }).await()
  return { ctx, slots: ctx.get('slots') as SlotRegistry, describeSettings, describeCredentials, remote }
}

/** The Plugins page's item slot, as its owner declares it. */
function declareRoot(slots: SlotRegistry): () => void {
  return slots.register({
    name: 'root',
    children: { 'plugins.item': { kind: 'list', scope: 'root' } },
  } as never, () => null)
}

/** The one registered page entry, guarded for the indexed-access rule. */
function onlyEntry(slots: SlotRegistry) {
  const entry = slots.entries('plugins.item')[0]
  if (entry === undefined) throw new Error('expected one plugins.item entry')
  return entry
}

describe('ui-settings-brave-search apply', () => {
  it('keeps the host Loader entry inert', () => {
    expect(hostApply).not.toThrow()
  })

  it('declares the services it uses', () => {
    expect(inject).toEqual(['slots', 'locale', 'remote', 'remote.credentials', 'configForms'])
  })

  it('registers the page while the Host serves the namespace, titled in the active locale', async () => {
    const { ctx, slots } = await bench(['web-search-brave', 'shell'])
    declareRoot(slots)

    await ctx.plugin({ inject: [...inject], apply }).await()

    await vi.waitFor(() => { expect(slots.entries('plugins.item')).toHaveLength(1) })
    const entry = onlyEntry(slots)
    expect(entry.options).toMatchObject({ id: 'brave-search', order: 25 })
    expect(resolveSlotLabel(entry.options.label)).toBe('Brave 搜索')
    expect(entry.locale).toBe(NS)
    const face = (entry.inject as unknown as () => BraveSearchCardFace)()
    expect(Object.keys(face.hooks)).toEqual(['braveSearchCard'])
  })

  it('registers nothing while the namespace is not served, and withdraws the page when the Host stops serving it', async () => {
    const { ctx, slots, describeSettings, remote } = await bench(['shell'])
    declareRoot(slots)
    await ctx.plugin({ inject: [...inject], apply }).await()
    await vi.waitFor(() => { expect(describeSettings).toHaveBeenCalled() })
    expect(slots.entries('plugins.item')).toHaveLength(0)

    describeSettings.mockResolvedValue({
      ok: true, value: { writable: true, hasDocument: true, namespaces: [view('web-search-brave', 1)] },
    })
    remote.emit('settings/document-updated', ['web-search-brave', 1])
    await vi.waitFor(() => { expect(slots.entries('plugins.item')).toHaveLength(1) })

    describeSettings.mockResolvedValue({ ok: true, value: { writable: true, hasDocument: true, namespaces: [] } })
    remote.emit('settings/document-updated', ['web-search-brave', 2])
    await vi.waitFor(() => { expect(slots.entries('plugins.item')).toHaveLength(0) })
  })

  it('collapses the page on teardown', async () => {
    const { ctx, slots } = await bench(['web-search-brave'])
    declareRoot(slots)
    const fiber = ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    await vi.waitFor(() => { expect(slots.entries('plugins.item')).toHaveLength(1) })

    await fiber.dispose()

    expect(slots.entries('plugins.item')).toHaveLength(0)
  })

  it('re-reads the credential when the Host reports the watched reference updated', async () => {
    const { ctx, slots, describeSettings, describeCredentials, remote } = await bench(['web-search-brave'])
    declareRoot(slots)
    await ctx.plugin({ inject: [...inject], apply }).await()
    await vi.waitFor(() => { expect(slots.entries('plugins.item')).toHaveLength(1) })
    const face = (onlyEntry(slots).inject as unknown as () => BraveSearchCardFace)()
    expect(Object.keys(face.hooks)).toEqual(['braveSearchCard'])
    // A settings publication after the mount queues one credential read beside the eager mount read.
    describeSettings.mockResolvedValue({
      ok: true, value: { writable: true, hasDocument: true, namespaces: [view('web-search-brave', 1)] },
    })
    remote.emit('settings/document-updated', ['web-search-brave', 1])
    await vi.waitFor(() => { expect(describeCredentials.mock.calls.length).toBeGreaterThanOrEqual(2) })
    await Promise.resolve()
    const count = describeCredentials.mock.calls.length
    remote.emit('credentials/reference-updated', ['OTHER_KEY'])
    expect(describeCredentials).toHaveBeenCalledTimes(count)
    remote.emit('credentials/reference-updated', ['BRAVE_API_KEY'])
    await vi.waitFor(() => { expect(describeCredentials).toHaveBeenCalledTimes(count + 1) })
  })
})
