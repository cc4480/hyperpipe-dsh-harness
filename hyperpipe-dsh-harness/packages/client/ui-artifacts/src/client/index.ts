/**
 * Artifacts plugin, browser half: registers the dictionaries, the `artifacts`
 * page type in the right Sidebar, and the page body that lists the saved
 * artifact records the Host store serves. Composing this plugin out removes
 * the page and its guide entry together; the Host half keeps saving.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import { ArtifactsStore } from './artifacts-store.ts'
import { ArtifactsTab, type ArtifactsInjected } from './ArtifactsTab.tsx'
import { ARTIFACTS_ID, artifactsDefinition } from './definition.ts'
import { de, en, es, fr, ja, NS, pt, ru, zh, type ArtifactsKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Saved-artifact page and guide copy. */
    'artifacts': ArtifactsKey
  }
}

/** Required services for the dictionary, page type, and page body registrations. */
export const inject = ['slots', 'locale', 'sidebarRightTabs']

/**
 * Client plugin body: register the dictionaries, the page type, and its body.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  const store = new ArtifactsStore()
  ctx.effect(() => () => { store.dispose() })
  ctx.on('connection/reset', () => {
    store.reset()
  })
  const t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'ui-artifacts: dictionaries')
  ctx.effect(() => ctx.sidebarRightTabs.register(artifactsDefinition(t)), 'ui-artifacts: artifacts type')
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
    {
      name: 'sidebar.right.pane.tab',
      key: ARTIFACTS_ID,
      locale: NS,
      inject: (): ArtifactsInjected => ({
        hooks: { artifacts: store.state },
        loadArtifacts: force => store.load(force),
      }),
    },
    ArtifactsTab,
  )), 'ui-artifacts: artifacts body')
}
