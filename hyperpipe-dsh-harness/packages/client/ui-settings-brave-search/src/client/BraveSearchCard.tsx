/** The Brave Search settings page: the one API key credential its provider uses. */

import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import { SettingsForm, SettingsSecretField } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { formLabels } from './locales.ts'
import styles from './BraveSearchCard.module.css'
import type { BraveSearchCardFace } from './brave-search-card-controller.ts'

/** Props the renderer binds for the Brave Search page. */
export type BraveSearchCardProps =
  PropsRuntime<'plugins.item'>
  & PropsLocale<'settings.braveSearch'>
  & InjectFace<BraveSearchCardFace>

/**
 * Render the Brave Search one-liner or its settings form, as the Plugins page asks.
 * @param props - the view asked for, locale copy, the form snapshot, and its actions.
 * @returns the one-liner, or the form.
 */
export function BraveSearchCard(props: BraveSearchCardProps) {
  const { t } = props
  const state = props.useBraveSearchCard(snapshot => snapshot)
  if (props.view === 'summary') return t('description')
  const key = state.braveApiKey
  return (
    <SettingsForm labels={formLabels(t)} state={state} onSave={props.save} onDiscard={props.discard}>
      <SettingsSecretField
        id="plugin-config-brave-search-key"
        label={t('apiKey')}
        hint={t('apiKeyHint', { ref: key.ref })}
        // The credentials domain accepts a key even when the settings document
        // itself is read-only; they are separate stores with separate refusals.
        // The key's own writability disables this control (a key sourced from
        // the process environment cannot be written from here), and so does a
        // save in flight, which would discard an edit made before it settles.
        disabled={!key.writable || state.saving}
        text={key.text}
        configured={key.configured}
        stateLabel={key.configured ? t('apiKeySet') : t('apiKeyUnset')}
        onEdit={(text) => { props.edit('braveApiKey', text) }}
      />
      <p className={styles.hint}>{t('getKey')}</p>
    </SettingsForm>
  )
}
