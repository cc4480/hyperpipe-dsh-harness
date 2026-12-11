/**
 * The artifacts page body: every file the model created or changed that the
 * Host saved, newest first. A row opens the saved copy in a new browser tab;
 * the header control reads the list again.
 */
import { useEffect } from 'react'
import type { ObservableSnapshot } from '@deepseek-ai/dsh-client-store'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { artifactFileUrl, type ArtifactRecord } from '../artifacts.ts'
import type { ArtifactsState, ArtifactsStore } from './artifacts-store.ts'
import type { NS } from './locales.ts'
import css from './ArtifactsTab.module.css'

/** The record list read and its reload, supplied by the plugin. */
export interface ArtifactsInjected {
  hooks: {
    artifacts: ObservableSnapshot<ArtifactsState>
  }
  loadArtifacts: ArtifactsStore['load']
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB'] as const

/**
 * Render one byte size for the row metadata.
 * @param size - the saved copy's byte size.
 * @returns the size with its unit.
 */
function formatSize(size: number): string {
  let value = size
  let unit = 0
  while (value >= 1024 && unit < SIZE_UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${SIZE_UNITS[unit]}`
}

/**
 * The artifacts page: a refresh control over the saved-record list.
 * @param props - the pane seat, the namespace translate, and the injected read face.
 * @returns the page body.
 */
export function ArtifactsTab(props: PropsRuntime<'sidebar.right.pane.tab'> & PropsLocale<typeof NS> & InjectFace<ArtifactsInjected>) {
  const { t, useArtifacts, loadArtifacts } = props
  const state = useArtifacts(value => value)
  const records: readonly ArtifactRecord[] | null = Array.isArray(state) ? state as readonly ArtifactRecord[] : null
  useEffect(() => {
    void loadArtifacts()
  }, [loadArtifacts])
  return (
    <div className={css.root}>
      <div className={css.header}>
        <span className={css.title}>{t('type.label')}</span>
        <button type="button" className={css.refresh} onClick={() => { void loadArtifacts(true) }}>
          {t('action.refresh')}
        </button>
      </div>
      {state === 'loading' ? <p className={css.note}>{t('list.loading')}</p> : null}
      {state === 'failed' ? <p className={css.note}>{t('list.failed')}</p> : null}
      {records !== null && records.length === 0 ? <p className={css.note}>{t('list.empty')}</p> : null}
      {records !== null
        ? (
          <ul className={css.list}>
            {records.map(record => (
              <li key={record.id}>
                <button
                  type="button"
                  className={css.row}
                  aria-label={t('action.open', { name: record.name })}
                  onClick={() => { window.open(artifactFileUrl(record.id), '_blank', 'noopener') }}
                >
                  <span className={css.name}>{record.name}</span>
                  <span className={css.meta}>
                    {`${record.sourcePath} · ${t('meta.turn', { turn: String(record.turn) })} · ${formatSize(record.size)} · ${record.savedAt.slice(0, 10)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )
        : null}
    </div>
  )
}
