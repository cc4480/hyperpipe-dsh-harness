/**
 * Host type contracts for the remote-connection clone (Agent AQ stage 2).
 *
 * Augmentations that give the byte-identical clone the same typed surface it
 * has in the alpha.4 monorepo, without editing any clone file:
 * - `TypertClientRemote['remoteConnection']`: the generated client face,
 *   signatures verbatim from the SDK's lib/typert.remote-client.d.ts.
 * - The `settings.section` slot entry + `SettingsSectionOwnerProps`, verbatim
 *   from @deepseek-ai/dsh-client-ui-settings' contract (the tree's existing
 *   ui-settings declaration predates the section entries).
 */
import type {
  PairingDecision,
  PairingDecisionResult,
  PairingRequestId,
  PairingRequestsValue,
  RemoteConnectionStatus,
  RemoteLoginId,
  RemoteLoginState,
  RemoteLoginTicket,
} from '../remote-connection/src/types.ts'

declare module '@deepseek-ai/dsh-typert-protocol' {
  interface TypertClientRemote {
    /** Owner-authenticated remote-connection methods (generated client face). */
    readonly remoteConnection: {
      status(id: RemoteLoginId | null): Promise<RemoteResult<RemoteConnectionStatus>>
      create(): Promise<RemoteResult<RemoteLoginTicket>>
      cancel(id: RemoteLoginId): Promise<RemoteResult<RemoteLoginState>>
      loginUrl(): Promise<RemoteResult<string>>
      pairingRequests(signal?: AbortSignal): Promise<RemoteResult<PairingRequestsValue>>
      decidePairing(
        id: PairingRequestId,
        decision: PairingDecision,
        signal?: AbortSignal,
      ): Promise<RemoteResult<PairingDecisionResult>>
    }
  }
}

declare module '@deepseek-ai/dsh-client-ui-settings/client' {
  /** Owner share of a settings section entry: the surface's leave action. */
  export interface SettingsSectionOwnerProps {
    /** Leave the page: close the settings panel. */
    close: () => void
  }
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface SlotMap {
    /** One settings section entry (nav id + order + label), rendered by the settings surface. */
    'settings.section': {
      kind: 'list'
      scope: 'root'
      owner: import('@deepseek-ai/dsh-client-ui-settings/client').SettingsSectionOwnerProps
    }
  }
}

declare module '@deepseek-ai/dsh-client-resources/client' {
  /** Where one resource stands: no provider, provider open, latest ok frame, latest failure frame. */
  export type ResourceStatus = 'none' | 'loading' | 'live' | 'failed'
  /** One address's current state, as `useResource` returns it. */
  export interface ResourceSnapshot<Value> {
    readonly status: ResourceStatus
    /** The latest `ok` frame's value; kept through a later failure frame, absent before the first. */
    readonly value: Value | undefined
    /** The latest frame's failure; present only while `status` is `failed`. */
    readonly failure: import('@deepseek-ai/dsh-typert-protocol').RemoteFailure | undefined
  }
  /** Every protocol some client package has declared. */
  export type ResourceProtocol =
    Extract<keyof import('@deepseek-ai/dsh-client-ui-slots/client').ResourceProtocolMap, string>
  /**
   * Global standard hook: the current state of one address, typed by the
   * protocol named as the type argument. Present on every slot component's
   * props, whatever its scope.
   */
  export type UseResource = <P extends ResourceProtocol>(
    address: string,
  ) => ResourceSnapshot<import('@deepseek-ai/dsh-client-ui-slots/client').ResourceProtocolMap[P]>
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface GlobalStandardProps {
    /** Live value of one address, resolved through the provider registered for its protocol. */
    useResource: import('@deepseek-ai/dsh-client-resources/client').UseResource
  }
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  /**
   * The bound form of one hooks-compartment member (verbatim from the SDK's
   * ui-slots contract): an observable source becomes its selector hook; a
   * hook factory becomes the hook it returns. The tree's slots contract uses
   * this name without defining it; supplying it here restores the typed
   * selector hooks every slot face is declared to receive.
   */
  export type BoundHookOf<Definition> =
    Definition extends import('../trajectory/seam/store.ts').ObservableSnapshot<infer Snapshot>
      ? import('../trajectory/seam/store.ts').SnapshotSelectorHook<Snapshot>
      : Definition extends (...args: never[]) => infer Hook
        ? Hook extends (...args: never[]) => unknown
          ? Hook
          : never
        : never
}
