/**
 * The Brave Search page's staged form over the `web-search-brave` settings
 * namespace. The page edits no section field: its one control writes the
 * Brave Search API key through the credentials domain, addressed by the
 * reference `web-search-brave.apiKeyEnv` names, so the key's literal never
 * rides a response and never lands in a configuration file. The page learns
 * only whether a key is configured and whether the credentials domain would
 * accept a write for it.
 *
 * A key draft belongs to the reference its control addressed when it was
 * typed: it is dropped when that reference changes, and a save writes it
 * under that reference even if the namespace renames it mid-save.
 */

import type { Context as ClientContext } from '@deepseek-ai/cordis'
// Type-only: pulls the ctx.remote merge into this program.
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { createSnapshotStore, type SnapshotStore } from '@deepseek-ai/dsh-client-store'
import {
  SettingsFormModel,
  type SettingsFieldState, type SettingsFormActions, type SettingsFormScope, type SettingsFormShell,
} from '@deepseek-ai/dsh-client-ui-primitives/client'

/**
 * Namespace of the Brave Search provider settings. Spelled here rather than
 * imported: a client package must not depend on a Host package.
 */
export const BRAVE_SEARCH_NS = 'web-search-brave'

/** Credential reference the provider resolves when its section names none. */
const DEFAULT_API_KEY_REF = 'BRAVE_API_KEY'

/** Form field the credential control stages under. */
const API_KEY_FIELD = 'braveApiKey'

/** The Brave Search fields this page reads. */
export interface BraveSearchSettings {
  /** Credential reference naming the environment key. */
  apiKeyEnv?: string
}

/** The key control. */
export interface BraveApiKeyState extends SettingsFieldState {
  /** Whether the Host reports a credential configured for the referenced key. */
  configured: boolean
  /** Whether the credentials domain accepts a write for it; false disables the control. */
  writable: boolean
  /** The credential reference the control writes: `web-search-brave.apiKeyEnv`, or its default. */
  ref: string
}

/** What the Brave Search page renders. */
export interface BraveSearchCardState extends SettingsFormShell {
  /** The API key control. */
  braveApiKey: BraveApiKeyState
}

/** The registration-side face the page's slot entry injects. */
export interface BraveSearchCardFace extends SettingsFormActions {
  hooks: {
    /** Page snapshot bound by the renderer as useBraveSearchCard. */
    braveSearchCard: SnapshotStore<BraveSearchCardState>
  }
}

/** What the credentials domain last reported for the key control. */
interface CredentialState {
  /** Reference this answer describes; a stale response for another one is dropped. */
  ref: string
  /** Whether any layer supplies a value for it. */
  configured: boolean
  /** Whether `credentials/set` can affect it; false disables the control. */
  writable: boolean
}

/** What `credentials/describe` answers, by reference. */
type CredentialViews = Readonly<Record<string, { configured: boolean; writable: boolean } | undefined>>

/** Bridges the settings scope and the credentials domain onto the page. */
export class BraveSearchCardController {
  private readonly form: SettingsFormModel<BraveSearchSettings>
  private readonly store: SnapshotStore<BraveSearchCardState>
  private readonly unsubscribe: (() => void)[]
  private credential: CredentialState
  private credentialReadQueued = false
  private credentialReadSequence = 0
  /** Reference the key draft was typed for; read only while that draft is non-empty. */
  private draftRef: string
  /** The draft reference the running or last save writes under. */
  private savingRef: string
  private droppingDraft = false
  private disposed = false

  /**
   * @param scope - the bound settings scope for the `web-search-brave` namespace.
   * @param ctx - the page plugin's context, whose `remote.credentials` namespace
   * answers for the credential the key control references.
   */
  constructor(
    private readonly scope: SettingsFormScope<BraveSearchSettings>,
    private readonly ctx: ClientContext,
  ) {
    this.credential = { ref: this.ref(), configured: false, writable: true }
    this.draftRef = this.ref()
    this.savingRef = this.draftRef
    this.form = new SettingsFormModel(scope, [], [{ field: API_KEY_FIELD, write: text => this.writeKey(text) }])
    this.store = createSnapshotStore(this.projection())
    this.unsubscribe = [
      this.form.bind(() => this.form.shell()).subscribe(() => { this.publish() }),
      scope.subscribe(() => { this.queueCredentialRead() }),
    ]
    void this.readCredential()
  }

  /**
   * Republish after a form or scope change. A scope change can rename the
   * reference itself, which drops the draft and resets the credential answer.
   */
  private publish(): void {
    // Dropping a draft stages an edit, which republishes; publish once after it.
    if (this.droppingDraft) return
    this.dropStaleKeyDraft()
    const ref = this.ref()
    if (ref !== this.credential.ref) {
      this.resetCredentialReference(ref)
      this.queueCredentialRead()
    }
    this.store.set(this.projection())
  }

  /** The reference the key control addresses, from the namespace settings or the default. */
  private ref(): string {
    return this.scope.getSnapshot().value?.apiKeyEnv || DEFAULT_API_KEY_REF
  }

  /**
   * Drop the key draft once the control addresses another reference, so a
   * draft is never written under a reference it was not typed for.
   */
  private dropStaleKeyDraft(): void {
    if (this.form.field(API_KEY_FIELD).text === '') return
    if (this.draftRef === this.ref()) return
    this.droppingDraft = true
    try {
      this.form.actions().edit(API_KEY_FIELD, '')
    } finally {
      this.droppingDraft = false
    }
  }

  private projection(): BraveSearchCardState {
    return { ...this.form.shell(), braveApiKey: { ...this.form.field(API_KEY_FIELD), ...this.credential } }
  }

  /** Clear the old reference's answer and invalidate its pending reads. */
  private resetCredentialReference(ref: string): void {
    this.credential = { ref, configured: false, writable: true }
    this.credentialReadSequence++
  }

  /** Combine settings publications, including connection-reset refreshes, into one credential read. */
  private queueCredentialRead(): void {
    if (this.credentialReadQueued) return
    this.credentialReadQueued = true
    queueMicrotask(() => {
      this.credentialReadQueued = false
      void this.readCredential()
    })
  }

  /**
   * Ask the credentials domain about the reference the key control currently names.
   *
   * Only the latest read publishes its answer, and only while its reference
   * is unchanged. A write's readback retains its own result even if
   * another read starts or the reference changes.
   * @param written - a reference a save just wrote, asked about in the same read.
   * @returns the answer by reference, or undefined after failure or disposal.
   */
  private async readCredential(written?: string): Promise<CredentialViews | undefined> {
    if (this.disposed) return
    const ref = this.ref()
    if (ref !== this.credential.ref) {
      // A new reference knows nothing yet; keeping the old answer would claim
      // the key is configured under a name nobody has checked.
      this.resetCredentialReference(ref)
      this.store.set(this.projection())
    }
    const sequence = ++this.credentialReadSequence
    const names = [...new Set([ref, ...written === undefined ? [] : [written]])]
    const response = await this.ctx.remote.credentials.describe(names)
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- dispose() can run during the await.
    if (this.disposed || !response.ok) return
    const views: CredentialViews = response.value
    if (sequence !== this.credentialReadSequence) return views
    if (ref !== this.ref()) {
      // The reference changed outside a publication: drop this answer and read the new one.
      this.publish()
      return views
    }
    const view = views[ref]
    // An unknown reference is treated as writable: the control stays usable
    // and the Host is what refuses, rather than the page guessing a refusal.
    const next: CredentialState = { ref, configured: view?.configured ?? false, writable: view?.writable ?? true }
    if (next.configured !== this.credential.configured || next.writable !== this.credential.writable) {
      this.credential = next
      this.publish()
    }
    return views
  }

  /**
   * Re-read after the Host reports a change to the reference this page watches.
   *
   * A key can be written from somewhere else, and no settings section changes
   * when it is, so without this the badge keeps reporting a state the Host
   * already replaced.
   * @param ref - the reference the Host reports as changed.
   */
  refreshCredential(ref: string): void {
    if (ref !== this.credential.ref) return
    void this.readCredential()
  }

  /**
   * Build the face the page's slot registration injects.
   * @returns the page's snapshot and its form actions.
   */
  inject(): BraveSearchCardFace {
    return {
      hooks: { braveSearchCard: this.store },
      ...this.form.actions(),
      // The form holds one field, the key: every edit belongs to the reference addressed now.
      edit: (field, text) => {
        this.draftRef = this.ref()
        this.form.actions().edit(field, text)
      },
      // Fix the draft reference before the save plans its writes, so a rename
      // during the save does not redirect a key the save already planned.
      save: () => {
        this.savingRef = this.draftRef
        void this.form.save()
      },
    }
  }

  /**
   * Write the staged key under the reference its draft belonged to when the
   * save started, then re-read whether the Host now holds it.
   * @param value - the staged credential literal.
   * @returns whether the Host reports a configured credential afterwards.
   */
  private async writeKey(value: string): Promise<boolean> {
    const ref = this.savingRef
    // Refusals surface through the re-read below: the Host is the only
    // authority on whether the key now exists.
    await this.ctx.remote.credentials.set(ref, value)
    return (await this.readCredential(ref))?.[ref]?.configured ?? false
  }

  /** Release subscriptions and prevent queued reads or late answers from publishing. */
  dispose(): void {
    this.disposed = true
    for (const off of this.unsubscribe) off()
    this.form.dispose()
  }
}
