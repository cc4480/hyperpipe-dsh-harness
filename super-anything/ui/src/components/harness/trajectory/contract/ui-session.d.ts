// Type contract for `@deepseek-ai/dsh-client-ui-session/client`.
// Regenerated from packages/client/ui-session/src/client/index.ts (exported
// type declarations verbatim) plus its verbatim ui-slots augmentation block
// below. Cross-package names are imported from the sibling contracts/seams.
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type {
  RemoteEndpoint, SessionReference, SessionSnapshot, UseProjection, UseSessionRetainInfo, UseSessions,
} from './services.d.ts'
import type { MaybeSnapshotSelectorHook, SnapshotSelectorHook } from '../seam/store.ts'


/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Selector hook over the Session Controller list and current selection. */
export type UseSessions = SnapshotSelectorHook<SessionListState>

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Selector hook over one Session's lifecycle and control state. */
export type SessionSnapshotSelector = SnapshotSelectorHook<SessionSnapshot>

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Public name for the Session lifecycle selector hook. */
export type UseSession = SessionSnapshotSelector

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Common identity carried by every Session-scoped pending interaction. */
export interface SessionPendingInteractionBase {
  /** Opaque request identity; a replacement request must use a new key. */
  readonly key: string
  /** Domain-owned presentation discriminator. */
  readonly kind: string
  /** Session whose UI can answer this interaction. */
  readonly sessionId: SessionId
}

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Declaration-merged map of domain keys to their pending-interaction values. */
export interface SessionPendingInteractionMap {}

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Union of every pending-interaction value contributed by the assembled Client. */
export type SessionPendingInteraction =
  [keyof SessionPendingInteractionMap] extends [never]
    ? SessionPendingInteractionBase
    : SessionPendingInteractionMap[keyof SessionPendingInteractionMap]

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Selector hook for explicit or surrounding-Provider Session reference counts. */
export interface UseSessionRetainInfo {
  /**
   * Read the complete retain information for an explicit Session identity.
   * @param sessionId - Session identity to inspect without retaining it.
   * @returns current local reference counts, or absence while the source is unavailable.
   */
  (sessionId: SessionId): SessionRetainInfo | undefined
  /**
   * Select from the retain information for an explicit Session identity.
   * @param sessionId - Session identity to inspect without retaining it.
   * @param selector - projection over the current value.
   * @param equal - optional selected-value equality.
   * @returns selected value.
   */
  <Selected>(
    sessionId: SessionId,
    selector: (value: SessionRetainInfo | undefined) => Selected,
    equal?: (left: Selected, right: Selected) => boolean,
  ): Selected
  /**
   * Select from the surrounding Provider's Session retain information.
   * @param selector - projection receiving absence outside a Session binding.
   * @param equal - optional selected-value equality.
   * @returns selected value.
   */
  <Selected>(
    selector: (value: SessionRetainInfo | undefined) => Selected,
    equal?: (left: Selected, right: Selected) => boolean,
  ): Selected
}

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Publish one pending interaction and define how plugin teardown delegates it. */
export type PendingInteractionPublisher<T extends SessionPendingInteractionBase> = (
  interaction: T,
  delegate: () => Promise<void>,
) => () => void

/* verbatim from packages/client/ui-session/src/client/index.ts */
/**
 * Type of `ctx.uiSession`: the {@link UiSession} service plus the sub-services other Client packages provide beneath
 * it. A package declares its sub-service `x`, provided as the Cordis service `uiSession.x` and read as
 * `ctx.uiSession.x`, by merging a member into this interface; Typert analysis rejects members merged into the class.
 */
export interface UiSessionService extends UiSession {}

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Bare values produced by one Session-scoped source contribution. */
export interface SessionSourceContribution<
  Hooks extends SessionSourceRoster = SessionSourceRoster,
  KeyedHooks extends SessionSourceRoster = SessionSourceRoster,
  Props extends SessionSourceRoster = SessionSourceRoster,
> {
  readonly hooks?: SessionSourceRecord<Hooks, HostObservable<unknown>>
  readonly keyedHooks?: SessionSourceRecord<KeyedHooks, KeyedStandardSource>
  readonly props?: SessionSourceRecord<Props, unknown>
}

/* verbatim from packages/client/ui-session/src/client/index.ts */
/** Static roster and per-Session resolver for one standard-props contribution. */
export interface SessionSourceDescriptor<
  Hooks extends SessionSourceRoster = SessionSourceRoster,
  KeyedHooks extends SessionSourceRoster = SessionSourceRoster,
  Props extends SessionSourceRoster = SessionSourceRoster,
> {
  readonly hooks?: Hooks
  readonly keyedHooks?: KeyedHooks
  readonly props?: Props
  /**
   * Resolve every declared member for one Session binding.
   * @param binding - Controller-owned Session binding.
   * @returns all declared bare sources and stable props.
   */
  resolve(binding: SessionBinding): SessionSourceContribution<
    NoInfer<Hooks>,
    NoInfer<KeyedHooks>,
    NoInfer<Props>
  >
}

/* signature verbatim from packages/client/ui-session/src/client/index.ts */
export declare function apply(ctx: Context): void;

/* verbatim augmentation from packages/client/ui-session/src/client/index.ts */
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface SlotScopeTargetMap {
    session: SessionReference
  }

  interface GlobalStandardProps {
    /** Session list and current selection. */
    useSessions: UseSessions
    useSessionRetainInfo: UseSessionRetainInfo
    /** Whether the current Peer may call `action` on one Session resource. */
    useSessionAccess: (sessionId: string, action: RemoteEndpoint) => boolean
  }

  interface SessionStandardProps {
    /** Current Session lifecycle and control state. */
    useSession: SessionSnapshotSelector
    /** Current Session identity. */
    sessionId: SessionId
    /** Host-computed projection values addressed by projection key. */
    useProjection: UseProjection
    /** Whether the current Peer may call `action` on this Session resource. */
    useAccess: (action: RemoteEndpoint) => boolean
  }

  interface SessionMaybeStandardProps {
    /** Current Session state, absent while no Session is selected. */
    useSession: MaybeSnapshotSelectorHook<SessionSnapshot>
    /** Current Session identity, absent while no Session is selected. */
    sessionId: SessionId | undefined
    /** Host-computed projection values; every key is absent without a Session. */
    useProjection: UseProjection
    /** The bound Session's access answer; `undefined` without a Session, which callers treat as not allowed. */
    useAccess: (action: RemoteEndpoint) => boolean | undefined
  }
}
