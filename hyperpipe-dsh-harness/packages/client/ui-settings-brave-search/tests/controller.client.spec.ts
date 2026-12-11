import { describe, expect, it, vi } from 'vitest'
import { RemoteError, stubConfigForm } from '@deepseek-ai/dsh-client-test-runtime'
import { BraveSearchCardController, type BraveSearchSettings } from '../src/client/brave-search-card-controller.ts'

/** The key's default reference. */
const DEFAULT_KEY = 'BRAVE_API_KEY'

/** The card plugin's context, scripted down to the namespace a card reaches. */
function ctxWith(namespaces: object) {
  return { remote: namespaces } as never
}

/** A credentials domain that answers every reference with the scripted configured state. */
function remoteApi(configured: boolean | Record<string, boolean>) {
  const answer = (ref: string) => typeof configured === 'boolean' ? configured : configured[ref] ?? false
  const describe = vi.fn((refs: readonly string[]) => Promise.resolve({
    ok: true as const,
    value: Object.fromEntries(refs.map(ref => [ref, { configured: answer(ref), writable: true }])),
  }))
  const set = vi.fn(() => Promise.resolve({ ok: true as const, value: undefined }))
  return { ctx: ctxWith({ credentials: { describe, set } }), describe, set }
}

/** Mount the controller over one stub scope and a scripted credentials domain. */
function bench(options: { configured?: boolean | Record<string, boolean>; ctx?: never } = {}) {
  const host = stubConfigForm<BraveSearchSettings>()
  const remote = remoteApi(options.configured ?? true)
  const controller = new BraveSearchCardController(host.scope, options.ctx ?? remote.ctx)
  const face = controller.inject()
  return { host, credentials: remote, controller, face, state: () => face.hooks.braveSearchCard.getSnapshot() }
}

/** Serve the namespace with the given settings section and no user layer. */
function serve(b: ReturnType<typeof bench>, settings: BraveSearchSettings = {}): void {
  b.host.publish({ status: 'ready', writable: true, value: settings, base: settings, user: {} })
}

/** One credential read's answer, for tests that hold reads pending. */
type CredentialAnswer = { ok: true; value: Record<string, { configured: boolean; writable: boolean }> }

describe('BraveSearchCardController', () => {
  it('describes the default reference on mount and renders the configured state', async () => {
    const b = bench()
    try {
      expect(b.credentials.describe).toHaveBeenCalledTimes(1)
      expect(b.credentials.describe).toHaveBeenLastCalledWith([DEFAULT_KEY])
      serve(b)
      await vi.waitFor(() => {
        expect(b.state().braveApiKey).toMatchObject({ text: '', configured: true, writable: true, ref: DEFAULT_KEY })
      })
      expect(b.state()).toMatchObject({ available: true, dirty: false })
    } finally { b.controller.dispose() }
  })

  it('addresses the reference the namespace declares', async () => {
    const b = bench()
    try {
      serve(b, { apiKeyEnv: 'TEAM_BRAVE_KEY' })
      await vi.waitFor(() => { expect(b.credentials.describe).toHaveBeenLastCalledWith(['TEAM_BRAVE_KEY']) })
      expect(b.state().braveApiKey.ref).toBe('TEAM_BRAVE_KEY')
    } finally { b.controller.dispose() }
  })

  it('falls back to the default reference when the namespace names none', async () => {
    const b = bench()
    try {
      serve(b, { apiKeyEnv: '' })
      await Promise.resolve()
      expect(b.credentials.describe).toHaveBeenLastCalledWith([DEFAULT_KEY])
      expect(b.state().braveApiKey.ref).toBe(DEFAULT_KEY)
    } finally { b.controller.dispose() }
  })

  it('stages a key draft without writing it', async () => {
    const b = bench()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.face.edit('braveApiKey', ' brave-secret ')
      expect(b.state()).toMatchObject({ dirty: true, braveApiKey: { text: ' brave-secret ' } })
      expect(b.credentials.set).not.toHaveBeenCalled()
      expect(b.host.mutate).not.toHaveBeenCalled()
    } finally { b.controller.dispose() }
  })

  it('saves the staged key through the credentials domain under the namespace reference and re-describes', async () => {
    const b = bench()
    try {
      serve(b, { apiKeyEnv: 'TEAM_BRAVE_KEY' })
      await vi.waitFor(() => { expect(b.state().braveApiKey.ref).toBe('TEAM_BRAVE_KEY') })
      b.face.edit('braveApiKey', ' brave-secret ')
      b.face.save()
      await vi.waitFor(() => { expect(b.credentials.set).toHaveBeenCalledWith('TEAM_BRAVE_KEY', 'brave-secret') })
      expect(b.host.mutate).not.toHaveBeenCalled()
      await vi.waitFor(() => {
        expect(b.state()).toMatchObject({ dirty: false, saving: false, failed: false, braveApiKey: { text: '', configured: true } })
      })
      expect(b.credentials.describe).toHaveBeenLastCalledWith(['TEAM_BRAVE_KEY'])
    } finally { b.controller.dispose() }
  })

  it('disables the control for a key the credentials domain will not write', async () => {
    const b = bench()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.credentials.describe.mockResolvedValue({ ok: true, value: { [DEFAULT_KEY]: { configured: true, writable: false } } })
      b.controller.refreshCredential(DEFAULT_KEY)
      await vi.waitFor(() => { expect(b.state().braveApiKey).toMatchObject({ configured: true, writable: false }) })
    } finally { b.controller.dispose() }
  })

  it('drops the key draft when the reference changes', async () => {
    const b = bench()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.face.edit('braveApiKey', 'must-not-save')
      expect(b.state().dirty).toBe(true)
      b.host.publish({ value: { apiKeyEnv: 'RENAMED_KEY' } })
      expect(b.state().braveApiKey).toMatchObject({ text: '', ref: 'RENAMED_KEY', configured: false })
      expect(b.state().dirty).toBe(false)
      await vi.waitFor(() => { expect(b.credentials.describe).toHaveBeenLastCalledWith(['RENAMED_KEY']) })
      b.face.save()
      expect(b.credentials.set).not.toHaveBeenCalled()
    } finally { b.controller.dispose() }
  })

  it('keeps the stored key when the draft is left blank', async () => {
    const b = bench()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.face.edit('braveApiKey', '   ')
      expect(b.state().dirty).toBe(false)
      b.face.save()
      expect(b.credentials.set).not.toHaveBeenCalled()
    } finally { b.controller.dispose() }
  })

  it('reports a key the Host did not store as a failed save', async () => {
    const b = bench({ configured: false })
    try {
      serve(b)
      b.face.edit('braveApiKey', 'brave-secret')
      b.face.save()
      await vi.waitFor(() => { expect(b.state()).toMatchObject({ failed: true, dirty: true }) })
      expect(b.state().braveApiKey.text).toBe('brave-secret')
    } finally { b.controller.dispose() }
  })

  it('keeps an unknown credential reference writable and unconfigured', async () => {
    const b = bench()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.credentials.describe.mockResolvedValue({ ok: true, value: {} })
      b.controller.refreshCredential(DEFAULT_KEY)
      await vi.waitFor(() => { expect(b.state().braveApiKey).toMatchObject({ configured: false, writable: true }) })
    } finally { b.controller.dispose() }
  })

  it('re-reads only when the Host reports the watched reference changed', async () => {
    const b = bench({ configured: false })
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.credentials.describe).toHaveBeenCalledTimes(2) })
      b.credentials.describe.mockClear()
      b.controller.refreshCredential('OTHER_KEY')
      expect(b.credentials.describe).not.toHaveBeenCalled()
      b.credentials.describe.mockImplementation((refs: readonly string[]) => Promise.resolve({
        ok: true as const, value: Object.fromEntries(refs.map(ref => [ref, { configured: true, writable: true }])),
      }))
      b.controller.refreshCredential(DEFAULT_KEY)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
    } finally { b.controller.dispose() }
  })

  it('coalesces one settings publication wave into one credential read', async () => {
    const b = bench()
    try {
      serve(b)
      await Promise.resolve()
      const count = b.credentials.describe.mock.calls.length
      serve(b, { apiKeyEnv: 'TEAM_BRAVE_KEY' })
      serve(b, { apiKeyEnv: 'TEAM_BRAVE_KEY' })
      await Promise.resolve()
      expect(b.credentials.describe).toHaveBeenCalledTimes(count + 1)
    } finally { b.controller.dispose() }
  })

  it('keeps the card usable when the credential read and write are refused', async () => {
    const refusal = () => Promise.resolve({
      ok: false as const, error: new RemoteError('credential/rejected', 'offline', { ref: DEFAULT_KEY }),
    })
    const describe = vi.fn(refusal)
    const set = vi.fn(refusal)
    const b = bench({ ctx: ctxWith({ credentials: { describe, set } }) })
    try {
      await vi.waitFor(() => { expect(describe).toHaveBeenCalled() })
      serve(b)
      b.face.edit('braveApiKey', 'brave-secret')
      b.face.save()
      await vi.waitFor(() => { expect(set).toHaveBeenCalled() })
      await vi.waitFor(() => {
        expect(b.state()).toMatchObject({ available: true, failed: true, braveApiKey: { configured: false, writable: true } })
      })
    } finally { b.controller.dispose() }
  })

  it('discards queued reads and late answers after disposal', async () => {
    const b = bench({ configured: false })
    const pending = Promise.withResolvers<CredentialAnswer>()
    const publish = vi.fn()
    const off = b.face.hooks.braveSearchCard.subscribe(publish)
    try {
      await Promise.resolve()
      serve(b)
      await Promise.resolve()
      b.credentials.describe.mockImplementationOnce(() => pending.promise)
      b.controller.refreshCredential(DEFAULT_KEY)
      serve(b)
      b.controller.dispose()
      const count = b.credentials.describe.mock.calls.length
      publish.mockClear()
      pending.resolve({ ok: true, value: { [DEFAULT_KEY]: { configured: true, writable: true } } })
      await Promise.resolve()
      expect(b.credentials.describe).toHaveBeenCalledTimes(count)
      expect(publish).not.toHaveBeenCalled()
      expect(b.state().braveApiKey.configured).toBe(false)
      b.controller.refreshCredential(DEFAULT_KEY)
      serve(b)
      await Promise.resolve()
      expect(b.credentials.describe).toHaveBeenCalledTimes(count)
    } finally {
      off()
      b.controller.dispose()
      pending.resolve({ ok: true, value: {} })
      await pending.promise
    }
  })

  it('clears a changed reference immediately and drops its previous pending answer', async () => {
    const b = bench()
    const previous = Promise.withResolvers<CredentialAnswer>()
    const renamed = Promise.withResolvers<CredentialAnswer>()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.credentials.describe.mockImplementationOnce(() => previous.promise)
      b.controller.refreshCredential(DEFAULT_KEY)
      b.credentials.describe.mockImplementation(() => renamed.promise)
      b.host.publish({ value: { apiKeyEnv: 'RENAMED_KEY' } })
      expect(b.state().braveApiKey).toMatchObject({ ref: 'RENAMED_KEY', configured: false })
      previous.resolve({ ok: true, value: { [DEFAULT_KEY]: { configured: true, writable: true } } })
      await Promise.resolve()
      expect(b.state().braveApiKey.configured).toBe(false)
      renamed.resolve({ ok: true, value: { RENAMED_KEY: { configured: true, writable: false } } })
      await vi.waitFor(() => { expect(b.state().braveApiKey).toMatchObject({ configured: true, writable: false }) })
    } finally {
      b.controller.dispose()
      previous.resolve({ ok: true, value: {} })
      renamed.resolve({ ok: true, value: {} })
      await Promise.all([previous.promise, renamed.promise])
    }
  })

  it('drops the answer for a reference renamed while the read was in flight', async () => {
    const b = bench()
    const pending = Promise.withResolvers<CredentialAnswer>()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      b.credentials.describe.mockImplementationOnce(() => pending.promise)
      b.controller.refreshCredential(DEFAULT_KEY)
      // Renames the reference without a publication, as a scope that changes outside its subscription would.
      const snapshot = b.host.scope.getSnapshot()
      vi.spyOn(b.host.scope, 'getSnapshot').mockReturnValue({ ...snapshot, value: { ...snapshot.value, apiKeyEnv: 'RENAMED_KEY' } })
      b.credentials.describe.mockImplementation((refs: readonly string[]) => Promise.resolve({
        ok: true as const, value: Object.fromEntries(refs.map(ref => [ref, { configured: false, writable: true }])),
      }))
      pending.resolve({ ok: true, value: { [DEFAULT_KEY]: { configured: true, writable: false } } })
      await vi.waitFor(() => { expect(b.credentials.describe).toHaveBeenLastCalledWith(['RENAMED_KEY']) })
      await vi.waitFor(() => { expect(b.state().braveApiKey).toMatchObject({ ref: 'RENAMED_KEY', configured: false, writable: true }) })
    } finally {
      b.controller.dispose()
      pending.resolve({ ok: true, value: {} })
      await pending.promise
    }
  })

  it('clears a reference renamed outside a publication when the next read starts', async () => {
    const b = bench()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      const snapshot = b.host.scope.getSnapshot()
      vi.spyOn(b.host.scope, 'getSnapshot').mockReturnValue({ ...snapshot, value: { ...snapshot.value, apiKeyEnv: 'RENAMED_KEY' } })
      b.controller.refreshCredential(DEFAULT_KEY)
      // The reset publishes synchronously, before the new reference's answer arrives.
      expect(b.state().braveApiKey).toMatchObject({ ref: 'RENAMED_KEY', configured: false })
      await vi.waitFor(() => { expect(b.credentials.describe).toHaveBeenLastCalledWith(['RENAMED_KEY']) })
    } finally { b.controller.dispose() }
  })

  it('accepts its successful key readback while a newer credential read is pending', async () => {
    const b = bench()
    const readback = Promise.withResolvers<CredentialAnswer>()
    const newer = Promise.withResolvers<CredentialAnswer>()
    try {
      serve(b)
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
      const count = b.credentials.describe.mock.calls.length
      b.credentials.describe.mockImplementationOnce(() => readback.promise)
      b.face.edit('braveApiKey', 'brave-secret')
      b.face.save()
      await vi.waitFor(() => { expect(b.credentials.describe).toHaveBeenCalledTimes(count + 1) })
      b.credentials.describe.mockImplementationOnce(() => newer.promise)
      b.controller.refreshCredential(DEFAULT_KEY)
      expect(b.credentials.describe).toHaveBeenCalledTimes(count + 2)
      readback.resolve({ ok: true, value: { [DEFAULT_KEY]: { configured: true, writable: true } } })
      await vi.waitFor(() => { expect(b.state()).toMatchObject({ dirty: false, saving: false, failed: false }) })
      newer.resolve({ ok: true, value: { [DEFAULT_KEY]: { configured: true, writable: true } } })
      await vi.waitFor(() => { expect(b.state().braveApiKey.configured).toBe(true) })
    } finally {
      b.controller.dispose()
      readback.resolve({ ok: true, value: {} })
      newer.resolve({ ok: true, value: {} })
      await Promise.all([readback.promise, newer.promise])
    }
  })
})
