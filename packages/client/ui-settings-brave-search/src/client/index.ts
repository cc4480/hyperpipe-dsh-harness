/**
 * The Brave Search settings page, browser half: the API key credential over
 * the `web-search-brave` namespace the provider registers. The page registers
 * into the Plugins page's `plugins.item` slot while the Host serves that
 * namespace, so a deployment that exposes no Brave Search settings shows no
 * trace of it.
 */

// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: the ctx.configForms Context merge. Cross-plugin collaboration
// goes through the service, never a value import (client bundle purity gate).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: the Plugins page's SlotMap merge (the 'plugins.item' entry).
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: the ctx.remote Context merge and the forwarded-event key face.
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { BraveSearchCard } from './BraveSearchCard.tsx'
import { BRAVE_SEARCH_NS, BraveSearchCardController } from './brave-search-card-controller.ts'
import { en, ja, es, fr, de, ru, pt, zh, type BraveSearchSettingsLocaleKey } from './locales.ts'

export type { BraveSearchCardProps } from './BraveSearchCard.tsx'
export type {
  BraveApiKeyState, BraveSearchCardFace, BraveSearchCardState, BraveSearchSettings,
} from './brave-search-card-controller.ts'
export type { BraveSearchSettingsLocaleKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Brave Search settings page copy. */
    'settings.braveSearch': BraveSearchSettingsLocaleKey
  }
}

/** Dictionary namespace owned by this plugin. */
export const NS = 'settings.braveSearch'

/** Required services (cordis fiber inject). */
export const inject = ['slots', 'locale', 'remote', 'remote.credentials', 'configForms']

/**
 * Mount the Brave Search settings page while the Host serves its namespace.
 * @param ctx - the browser plugin context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'ui-settings-brave-search: dictionaries')
  const t = ctx.locale.bind(NS)
  const card = new BraveSearchCardController(ctx.configForms.get(BRAVE_SEARCH_NS), ctx)
  ctx.effect(() => () => { card.dispose() }, 'ui-settings-brave-search: form subscription')
  // The credential the page reports is not part of any settings section, so
  // no scope publishes when one is written. This is the only signal
  // that a key written on another surface reached the Host.
  ctx.effect(
    () => ctx.remote.$on('credentials/reference-updated', (ref) => { card.refreshCredential(ref) }),
    'ui-settings-brave-search: credential invalidations',
  )
  ctx.effect(() => ctx.configForms.whileServed([BRAVE_SEARCH_NS], () => ctx.slots.inject('plugins.item', () => ctx.slots.register({
    name: 'plugins.item', id: 'brave-search', order: 25, label: () => t('title'), locale: NS, inject: () => card.inject(),
  }, BraveSearchCard))), 'ui-settings-brave-search: page')
}
