/**
 * What the `artifacts` tab type IS: a page, not a viewer — it claims no
 * address and is opened by kind from the sidebar guide. The page lists every
 * file the model created or changed that the Host saved into the durable
 * artifact store.
 */
import type { SidebarRightTabDefinition } from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type { TranslateNS } from '@deepseek-ai/dsh-client-locale/client'
import { GuideArtworkFiles } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { NS } from './locales.ts'

/** The tab kind this package owns. */
export const ARTIFACTS_KIND = 'artifacts'

/** This implementation's identity in the tab system, and the key its body registers under. */
export const ARTIFACTS_ID = '@deepseek-ai/dsh-client-ui-artifacts'

/**
 * The artifacts type's registry definition.
 * @param t - namespace-bound translate, read fresh on every title call.
 * @returns the definition to register.
 */
export function artifactsDefinition(t: TranslateNS<typeof NS>): SidebarRightTabDefinition {
  return {
    id: ARTIFACTS_ID,
    kind: ARTIFACTS_KIND,
    priority: 'builtin',
    title: () => t('type.label'),
    guide: [{
      id: 'artifacts',
      order: 60,
      title: () => t('guide.title'),
      description: () => t('guide.description'),
      icon: GuideArtworkFiles,
    }],
  }
}
