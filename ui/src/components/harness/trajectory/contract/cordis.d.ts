// HAND-SHAPED stage-2 seam for `@deepseek-ai/cordis` (external published package;
// not part of the alpha.4 monorepo tree). The real Context is the cordis service
// container class; this interface declares exactly the member surface the
// trajectory clone touches (ctx.effect / locale / logger / remote / sessions /
// slots / uiConversation / uiSession). The Anything app has no cordis client
// runtime: stage 2 does NOT resurrect it — the host adapter replaces the plugin
// shell (client/index.ts) and mounts TrajectoryView directly. This file exists
// so the verbatim clone type-checks in the tree during stage 1.
import type { ObservableSnapshot } from '../../right/guide/seam/store.ts'
import type { ClientRemote } from './services.d.ts'
import type { SessionBinding } from './services.d.ts'
import type { SessionId, SessionEvent } from './session.d.ts'
import type { SessionBinding } from './services.d.ts'
import type { ObservableSnapshot as SessionObservable } from '../seam/store.ts'
import type { ImageAttachmentRef } from './attachment.d.ts'
import type {
  ConversationBinding, ConversationNodeDefinition, ConversationViewDefinition,
  ConversationPromptSnapshot, RequestInspectionSnapshot, RequestPromptInspection, SystemPromptNode, SystemPromptState,
} from './conversation.d.ts'

/** Cordis client context, narrowed to the members the trajectory clone uses. */
export interface Context {
  effect(run: () => unknown, name?: string): void
  locale: {
    register(ns: string, dicts: Record<string, Record<string, string>>): void
    bind(ns: string): (key: string) => string
    subscribe(listener: () => void): () => void
  }
  logger: {
    warn(message: string, ...args: unknown[]): void
  }
  remote: ClientRemote
  sessions: {
    binding(id: SessionId): SessionBinding | undefined
  }
  slots: {
    inject(name: string, factory: () => unknown): void
    register(...args: unknown[]): unknown
  }
  uiConversation: {
    binding(source: SessionBinding | SessionId): ConversationBinding
    events: { register(definition: ConversationNodeDefinition): unknown }
    views: { register(definition: ConversationViewDefinition): unknown }
    imageUrl(sessionId: SessionId, attachment: ImageAttachmentRef): Promise<string>
    peekImageUrl(sessionId: SessionId, attachment: ImageAttachmentRef): string | undefined
    inspectRequestPrompt(previous: ConversationPromptSnapshot | undefined, event: SessionEvent<'request/header'>, system: SystemPromptNode | undefined): RequestPromptInspection
    inspectSystemPrompt(previous: SystemPromptState | undefined, event: SessionEvent): SystemPromptState
  }
  uiSession: {
    provide(provider: SessionStandardSourceContribution): void
  }
}

/** Standard-source contribution shape ctx.uiSession.provide consumes
 * (packages/client/ui-session + ui-slots standard-source machinery, narrowed
 * to the trajectory plugin's call: hooks ['trajectory'] over a SessionBinding). */
export interface SessionStandardSourceContribution {
  readonly hooks: readonly string[]
  resolve(binding: SessionBinding): { readonly hooks: Readonly<Record<string, SessionObservable<unknown>>> }
}
