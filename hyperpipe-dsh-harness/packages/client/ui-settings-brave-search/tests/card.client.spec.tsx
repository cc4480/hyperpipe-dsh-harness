// @vitest-environment jsdom
/** The Brave Search page as the Plugins page renders it: its one-liner and its one key field. */

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { bindSnapshotSelector } from '@deepseek-ai/dsh-client-test-runtime'
import { createSnapshotStore } from '@deepseek-ai/dsh-client-store'
import type { SettingsFormShell } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { BraveSearchCard, type BraveSearchCardProps } from '../src/client/BraveSearchCard.tsx'
import type { BraveApiKeyState, BraveSearchCardState } from '../src/client/brave-search-card-controller.ts'
import { en } from '../src/client/locales.ts'

afterEach(cleanup)

const t = ((key: keyof typeof en, params?: Record<string, unknown>) =>
  en[key].replace(/\{(\w+)\}/g, (match, name: string) => params !== undefined && name in params ? String(params[name]) : match)) as BraveSearchCardProps['t']

const settled: SettingsFormShell = { available: true, writable: true, dirty: false, invalid: false, saving: false, failed: false }

function key(rest: Partial<BraveApiKeyState> = {}): BraveApiKeyState {
  return { text: '', overridden: false, invalid: false, configured: true, writable: true, ref: 'BRAVE_API_KEY', ...rest }
}

function renderCard(state: Partial<BraveSearchCardState> = {}, view: 'summary' | 'page' = 'page') {
  const store = createSnapshotStore<BraveSearchCardState>({ ...settled, braveApiKey: key(), ...state })
  const actions = { edit: vi.fn(), resetField: vi.fn(), save: vi.fn(), discard: vi.fn() }
  const props = { ...actions, view, t, useBraveSearchCard: bindSnapshotSelector(store) } as BraveSearchCardProps
  render(<BraveSearchCard {...props} />)
  return actions
}

describe('BraveSearchCard', () => {
  it('renders its one-liner alone in the summary view', () => {
    renderCard({}, 'summary')

    expect(document.body.textContent).toBe(en.description)
    expect(screen.queryByLabelText(en.apiKey)).toBeNull()
  })

  it('renders the configured key state, the reference hint, and where to get a key', () => {
    renderCard()

    expect(screen.getByLabelText(en.apiKey)).toHaveProperty('value', '')
    expect(screen.getByText(en.apiKeySet)).toBeTruthy()
    expect(screen.getByText(t('apiKeyHint', { ref: 'BRAVE_API_KEY' }))).toBeTruthy()
    expect(screen.getByText(en.getKey)).toBeTruthy()
  })

  it('says when no key is configured', () => {
    renderCard({ braveApiKey: key({ configured: false }) })

    expect(screen.getByText(en.apiKeyUnset)).toBeTruthy()
  })

  it('stages and saves the key it owns', () => {
    const actions = renderCard({ dirty: true })

    fireEvent.change(screen.getByLabelText(en.apiKey), { target: { value: 'brave-secret' } })
    fireEvent.click(screen.getByRole('button', { name: en.save }))

    expect(actions.edit).toHaveBeenCalledWith('braveApiKey', 'brave-secret')
    expect(actions.save).toHaveBeenCalledOnce()
  })

  it('disables the key for an unwritable credential and while a save is in flight', () => {
    renderCard({ braveApiKey: key({ writable: false }) })
    expect(screen.getByLabelText(en.apiKey)).toHaveProperty('disabled', true)
    cleanup()

    renderCard({ saving: true })
    expect(screen.getByLabelText(en.apiKey)).toHaveProperty('disabled', true)
    expect(screen.getByRole('button', { name: en.saving })).toHaveProperty('disabled', true)
  })

  it('reports the unavailable namespace and the read-only document without locking the credential', () => {
    renderCard({ available: false })
    expect(screen.getByRole('status').textContent).toBe(en.unavailable)
    cleanup()

    renderCard({ writable: false })
    expect(screen.getByRole('status').textContent).toBe(en.readOnly)
    expect(screen.getByLabelText(en.apiKey)).toHaveProperty('disabled', false)
    cleanup()

    renderCard({ failed: true })
    expect(screen.getByRole('status').textContent).toBe(en.saveFailed)
  })
})
