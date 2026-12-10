// Type contract for `@deepseek-ai/dsh-client-ui-slots/client`.
// Regenerated wholesale from the alpha.4 monorepo sources
// (packages/client/ui-slots/src/client/index.ts + renderer.ts): every exported
// type declaration verbatim, functions as declare signatures. Cross-package
// names are imported from the sibling contracts/seams in this directory (the
// seam adaptation — the originals import them from their own packages).
import type { FunctionComponent, ReactNode } from 'react'
import type { ObservableSnapshot, SnapshotSelectorHook } from '../seam/store.ts'
import type { Context } from './cordis.d.ts'


/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Slot contract table. Owners extend via declaration merging; entries are {@link SlotEntryDef}. */
export interface SlotMap {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Reusable Component Factory contract table, extended through declaration merging. */
export interface SlotFactoryMap {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Locale namespace table. Dictionary owners extend via declaration merging
 * (exactly like {@link SlotMap}, and declared in this entry module for the
 * same lexical-merge reason): the key is the namespace string, the value is
 * the union of its dictionary keys. Register sites declare one of these
 * namespaces (`locale:`), which puts the typed `t` standard seat on the
 * component props.
 */
export interface LocaleNamespaceMap {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Resource protocol (URL scheme) → the value its provider streams. Declared
 * empty here, the zero-dependency merge point; each protocol owner merges its
 * own member (`file`, later `chat`), and `useResource<P>(address)` narrows its
 * value by `P`. The resource service itself lives in `dsh-client-resources`.
 */
export interface ResourceProtocolMap {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Translate a dictionary key with optional `{name}` template params.
 * `K` narrows the accepted keys to the owning namespace's dictionary union
 * (plus the shared common vocabulary where composed).
 */
export type Translate<K extends string = string> =
  (key: K, params?: Record<string, unknown>) => string

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * The shared `common` vocabulary keys as merged by the locale plugin;
 * resolves to `never` in programs without the merge (this package's tests),
 * keeping the union collapse harmless.
 */
export type CommonKeyOf = LocaleNamespaceMap extends { common: infer C } ? C & string : never

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Key domain of a namespace-bound translate: the namespace's own dictionary
 * union plus the shared common vocabulary (the lookup chain consults common
 * after the namespace misses).
 */
export type LocaleKeysOf<N extends keyof LocaleNamespaceMap & string> =
  (LocaleNamespaceMap[N] & string) | CommonKeyOf

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Namespace-addressed translate — the developer-facing alias over
 * {@link Translate}: `TranslateNS<'model'>` is the translate function of the
 * `model` namespace (key domain = its dictionary union plus the shared
 * common vocabulary), the exact type of the framework-injected `t` seat and
 * of the locale service's typed `bind`.
 */
export type TranslateNS<N extends keyof LocaleNamespaceMap & string> = Translate<LocaleKeysOf<N>>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Dictionary shape for a declared namespace: exactly the keys the namespace
 * merged into {@link LocaleNamespaceMap} — a missing or extra key at a typed
 * registration site is a compile error.
 */
export type LocaleDictOf<N extends keyof LocaleNamespaceMap & string> =
  Record<LocaleNamespaceMap[N] & string, string>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Locale share of the composed component props: the framework-injected `t`
 * seat, present exactly on entries whose registration declares `locale:`.
 */
export type PropsLocale<N> = N extends keyof LocaleNamespaceMap & string
  ? {
    /** Translate a dictionary key of the declared namespace (or the shared common vocabulary). */
    t: TranslateNS<N>
  }
  : object

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Slot cardinality: single occupant, ordered list, key-dispatched, selector-routed chain, or nested wrapper layers. */
export type SlotKind = 'single' | 'list' | 'keyed' | 'chain' | 'hoc'

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Slot data context: global, current-session-optional, or strict session-bound. */
export type SlotScope = 'root' | 'session-maybe' | 'session'

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Declaration-merged explicit target types for non-root scope Providers. */
export interface SlotScopeTargetMap {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * One SlotMap entry: kind/scope axes plus the optional owner-supplied props
 * share (`owner` is what the parent passes at its renderSlot call site; the
 * framework standard kit and the registrant's injected share never enter this
 * table — full component props compose at the component from the framework
 * shares, see {@link ComposedProps}).
 */
export interface SlotEntryDef {
  kind: SlotKind
  scope: SlotScope
  /** Use span anchors and error placeholders for inline content; omitted uses div. */
  inline?: true
  owner?: object
  /**
   * Optional keyed-entry prop table. A keyed registration contributes one
   * literal key and receives the corresponding prop share; ordinary owner
   * props remain common to every key.
   */
  keyProps?: Record<string, object>
  /**
   * Optional opaque context carried by one renderSlot occurrence. Only
   * function-valued members of the slot-level injected hooks compartment
   * receive it; the slot machinery never interprets the value.
   */
  hookContext?: unknown
  /**
   * Optional Slot-level inject face supplied by the parent registration's
   * child declaration. Every registered entry receives its bound component
   * face; child registrants do not own or replace this common capability.
   */
  inject?: object
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** One caller-selected Component position inside a reusable Factory. */
export interface FactoryLocalSlotDef {
  scope: SlotScope
  props?: object
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Complete static definition of one reusable Component Factory. */
export interface SlotFactoryDef {
  scope: SlotScope
  props?: object
  children?: ChildrenDecl
  store?: StoreDecl
  inject?: object
  locale?: keyof LocaleNamespaceMap & string
  slots?: Record<string, FactoryLocalSlotDef>
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Runtime dispatch spec for one slot, recorded from a register call's
 * `children` value. The literal is compile-time checked against the SlotMap
 * entry (`SlotSpec<SlotMap[P]>` in {@link ChildrenDecl}), so kind, scope, and
 * any common inject face are declared at one point and validate each other.
 */
export type SlotSpec<E extends SlotEntryDef> = {
  kind: E['kind']
  scope: E['scope']
  /** Use span anchors and error placeholders for inline content; omitted uses div. */
  inline?: true
} & ('inject' extends keyof E
  ? E extends { inject: infer Injected extends object }
    ? { inject: Injected }
    : { inject?: object }
  : { inject?: never })

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Child-slot declaration table for register(): keys are the declared (and
 * thereby render-authorized) slot names, values are their runtime dispatch
 * specs. Declaring is claiming: the registering entry becomes the only entry
 * allowed to render these keys.
 */
export type ChildrenDecl = { [P in keyof SlotMap & string]?: SlotSpec<SlotMap[P]> }

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Owner-supplied props share for a slot key ({} for entries declaring no `owner`). */
export type OwnerOf<K extends keyof SlotMap & string> =
  SlotMap[K] extends { owner: infer O extends object } ? O : object

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Registration/dispatch key domain of one keyed slot. */
export type EntryKeyOf<K extends keyof SlotMap & string> =
  SlotMap[K] extends { kind: 'keyed'; keyProps: infer P extends object }
    ? keyof P & string
    : string

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Key-dependent props supplied by the owner at one keyed dispatch site. */
export type KeyPropsOf<
  K extends keyof SlotMap & string,
  EntryKey extends EntryKeyOf<K>,
> = SlotMap[K] extends { kind: 'keyed'; keyProps: infer P extends object }
  ? EntryKey extends keyof P
    ? P[EntryKey] extends object ? P[EntryKey] : never
    : never
  : object

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Opaque per-render occurrence context declared by one slot. */
export type HookContextOf<K extends keyof SlotMap & string> =
  SlotMap[K] extends { hookContext: infer Context } ? Context : never

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Common render-occurrence inject face declared by one slot. */
export type SlotInjectOf<K extends keyof SlotMap & string> =
  SlotMap[K] extends { inject: infer Injected extends object } ? Injected : object

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Scope axis of a slot key's SlotMap entry. */
export type ScopeOf<K extends keyof SlotMap & string> = SlotMap[K]['scope']

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Framework standard kit delivered to every session-scope slot component.
 * Declared empty here (zero-dependency layer): `ui-session` merges the
 * Session lifecycle hook, projection hook, and Session identity; domain UI
 * adapters merge their own standard hooks exactly as consumers merge SlotMap keys.
 */
export interface SessionStandardProps {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Framework standard kit delivered to session-optional slots. Its hooks stay
 * callable while no session is selected and return `undefined` until one
 * becomes current; `ui-session` and domain UI adapters merge the concrete
 * members.
 */
export interface SessionMaybeStandardProps {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Framework standard kit delivered to EVERY slot component (the global seat).
 * Declared empty here; each owning UI adapter merges the global selector hooks
 * that shared page composition consumes.
 */
export interface GlobalStandardProps {}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * The session id type as `ui-session`'s SessionStandardProps merge declares it
 * (branded); falls back to `string` in programs without the merge (this
 * package's own tests).
 */
export type SessionIdOf = SessionStandardProps extends { sessionId: infer S } ? S : string

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Standard props selected by one declared scope. */
export type ScopeStandardProps<S extends SlotScope> =
  (S extends 'session' ? SessionStandardProps
    : S extends 'session-maybe' ? SessionMaybeStandardProps
      : object) & GlobalStandardProps

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Runtime props share for a slot key: owner share (parent's renderSlot call
 * site) + session standard kit (session scope only) + the global seat.
 */
export type PropsRuntime<
  K extends keyof SlotMap & string,
  EntryKey extends EntryKeyOf<K> = EntryKeyOf<K>,
> =
  OwnerOf<K> &
  KeyPropsOf<K, EntryKey> &
  SlotInjectFace<SlotInjectOf<K>> &
  ScopeStandardProps<ScopeOf<K>>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** renderSlot dispatch options: keyed dispatch key, list filtering, and empty fallback. */
export interface RenderOpts<EntryKey extends string = string> {
  hookContext?: unknown
  entryKey?: EntryKey
  only?: string
  fallback?: ReactNode
  /** Type-erased runtime seat; PropsRenderSlots narrows or removes it per slot declaration. */
  hookContext?: unknown
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** renderSlotChain dispatch options. */
export interface ChainRenderOpts {
  hookContext?: unknown
  /** The owner's fallback body, rendered when every entry's selector declines. */
  fallback?: ReactNode
  /** Render only the owner fallback without resolving or dispatching the chain's scope. */
  fallbackOnly?: boolean
  /**
   * Keep the fallback permanently mounted: an election hides it (wrapped,
   * display:none) instead of unmounting it, and the all-decline case shows it
   * as-is — fallback-held state (composer drafts, DOM state) survives a
   * takeover. Chain kind only; the sole consumer is the
   * `conversation.composer` chain.
   */
  overlay?: boolean
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * renderSlot options for a hoc slot. `children` is the owner's content; every
 * live layer for the dispatch wraps it, and the slot renders it unchanged when
 * no layer applies. Omitted content renders the layers around nothing.
 */
export interface HocRenderOpts<EntryKey extends string = string> {
  hookContext?: unknown
  /** Innermost content wrapped by the slot's layers. */
  children?: ReactNode
  /**
   * Dispatch key: layers registered with exactly this `key` join the wildcard
   * layers (registered without `key`); within one `id` the exact-key layer
   * replaces the wildcard one. Omitted, only wildcard layers apply.
   */
  entryKey?: EntryKey
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Chain-entry selector: the routing decision of one chain contribution.
 * Runs at render time in chain order (ascending `priority`, default 0, lower
 * tries first; ties keep registration = assembly order); the first non-null
 * return elects its entry
 * and becomes the component's `matched` prop; `null` passes to the next
 * entry; all-null falls to the owner's {@link ChainRenderOpts} fallback.
 * MUST be pure — a function of the owner props only, no external mutable
 * reads, no side effects (the decline decision lives here, never in a
 * mounted component probing its own props).
 */
export type ChainSelect<O extends object, M> = (owner: O) => M | null

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Keys of a slot-key union whose SlotMap entry is chain-kind (renderSlotChain's dispatch domain). */
export type ChainKeysOf<S extends keyof SlotMap & string> =
  S extends unknown ? (SlotMap[S]['kind'] extends 'chain' ? S : never) : never

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Keys of a slot-key union whose SlotMap entry is hoc-kind (renderSlot requires `children`). */
export type HocKeysOf<S extends keyof SlotMap & string> =
  S extends unknown ? (SlotMap[S]['kind'] extends 'hoc' ? S : never) : never

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Chain matched share: a chain-slot component receives its selector's
 * non-null result as the framework-injected `matched` prop; other kinds add
 * nothing to the composed constraint.
 */
export type MatchedShare<E extends SlotEntryDef, M> =
  E['kind'] extends 'chain' ? { matched: M } : object

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Hoc children share: a hoc-slot component receives the next inner layer, or
 * the owner's content at the innermost layer, as the framework-injected
 * `children` prop and renders it at most once; a layer that omits it replaces
 * everything inside it.
 */
export type HocShare<E extends SlotEntryDef> =
  E['kind'] extends 'hoc' ? { children: ReactNode } : object

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Props of the standard-kit SessionProvider seat. */
export interface SessionAreaProps {
  /**
   * Explicit Session-scope target. Omit this property to inherit the surrounding
   * binding; pass `undefined` to establish an explicitly absent binding.
   */
  readonly session?: SlotScopeTargetMap[keyof SlotScopeTargetMap & 'session'] | undefined
  /** No-session body (also covers a current id whose session cannot be resolved). */
  empty?: (() => ReactNode) | undefined
  /** Session body; scoped entries apply their declared remount semantics. */
  children: ReactNode
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Framework-wired session area component. `ui-session` supplies the current
 * Controller binding through the renderer scope adapter; entries that declare
 * `session` or `session-maybe` children receive this component without importing it.
 */
export type SessionProviderComponent = (props: SessionAreaProps) => ReactNode

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Child-slot render share: `renderSlot` statically narrowed to the entry's
 * declared children keys. Delegation is plain props passing (hand
 * `props.renderSlot` down); the authorizing identity stays the registering
 * entry. `__renders` is a phantom variance anchor (never materialized):
 * generic method signatures compare loosely across differing key unions, so
 * this contravariant marker is what actually enforces "component key set ⊆
 * children declaration" at the register call site.
 */
export type PropsRenderSlots<S extends keyof SlotMap & string> = {
  /**
   * Render a declared non-chain child slot (chain keys dispatch through
   * `renderSlotChain` — their routing lives in entry selectors). A hoc key
   * takes the content its entries wrap as `opts.children`.
   * @param key - declared child key.
   * @param owner - owner props share for that key (decided at the render site).
   * @param opts - kind dispatch options; `{ children }` for hoc keys.
   * @returns rendered node(s).
   */
  renderSlot: RenderSlotFn<Exclude<S, ChainKeysOf<S>>>
  readonly __renders?: ((key: S) => void) | undefined
} & ([ChainKeysOf<S>] extends [never] ? object : {
  /**
   * Render a declared chain child slot: entry selectors run in chain order
   * over `owner`; the first non-null match renders its component with the
   * selector result injected as `matched`; all-null renders `opts.fallback`.
   * @param key - declared chain child key.
   * @param owner - owner props share (the selectors' routing input).
   * @param opts - fallback body for the all-null case.
   * @returns rendered node(s).
   */
  renderSlotChain: <K extends ChainKeysOf<S>>(key: K, owner: OwnerOf<K>, opts?: ChainRenderOpts) => ReactNode
}) & ([Extract<ScopeOf<S>, 'session' | 'session-maybe'>] extends [never]
  ? object
  : { SessionProvider: SessionProviderComponent })

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Registration-position component shape: the bare call signature, so composed
 * constraints check through clean parameter contravariance (FC statics add
 * covariant noise rejecting legitimate narrowings). The return type is React's
 * function-component return type, so `FC`-annotated components are accepted.
 */
export type SlotComponent<P> = (props: P) => ReturnType<FunctionComponent>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Framework-derived props shared by a Factory definition and its local Components. */
export type FactoryRegistrationPropsOf<F extends keyof SlotFactoryMap & string> =
  FactoryRenderPropsOf<F>
  & PropsStore<FactoryStoreOf<F>>
  & InjectFace<FactoryInjectOf<F>>
  & PropsLocale<FactoryLocaleOf<F>>
  & PropsRenderFactories

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Complete props received by a registered Factory Component. */
export type FactoryComponentPropsOf<F extends keyof SlotFactoryMap & string> =
  FactoryInputPropsOf<F>
  & FactoryRegistrationPropsOf<F>
  & ScopeStandardProps<FactoryDefOf<F>['scope']>
  & { useFactorySlot: UseFactorySlot<F> }

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Complete props received by one caller-selected or fallback local Component. */
export type FactoryLocalComponentPropsOf<
  F extends keyof SlotFactoryMap & string,
  N extends FactoryLocalNameOf<F>,
> = FactoryLocalInputPropsOf<F, N>
  & FactoryRegistrationPropsOf<F>
  & ScopeStandardProps<FactoryLocalDefOf<F, N>['scope']>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Component accepted for one declared local Factory position. */
export type FactoryLocalComponent<
  F extends keyof SlotFactoryMap & string,
  N extends FactoryLocalNameOf<F>,
> = SlotComponent<FactoryLocalComponentPropsOf<F, N>>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Hook exposed only to a Factory definition for selecting a local Component.
 * @param name - declared local position.
 * @param fallback - Component used when the occurrence caller makes no selection.
 * @returns a stable Component accepting only the local occurrence props.
 */
export type UseFactorySlot<F extends keyof SlotFactoryMap & string> =
  <N extends FactoryLocalNameOf<F>>(
    name: N,
    fallback: FactoryLocalComponent<F, N>,
  ) => SlotComponent<FactoryLocalInputPropsOf<F, N>>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Render one independently keyed occurrence of a registered Factory.
 * @param name - declaration-merged Factory name.
 * @param props - caller-owned occurrence input.
 * @param options - local Component selections and the missing-definition fallback.
 * @returns the Factory occurrence or fallback.
 */
export type RenderFactorySlot = <F extends keyof SlotFactoryMap & string>(
  name: F,
  props: FactoryInputPropsOf<F>,
  options?: {
    slots?: Partial<{ [N in FactoryLocalNameOf<F>]: FactoryLocalComponent<F, N> }>
    fallback?: ReactNode
  },
) => ReactNode

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Factory rendering capability supplied to every renderer-created Component. */
export interface PropsRenderFactories {
  renderFactorySlot: RenderFactorySlot
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Registrant hooks compartment: bare observable sources (getSnapshot +
 * subscribe pairs) supplied under the reserved `hooks` key of an entry's
 * inject face. These retain the original source-to-selector binding and do
 * not participate in render-occurrence context.
 */
export type HooksSources = Record<string, HostObservable<unknown>>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Registrant keyed-hooks compartment: stable key-to-observable resolvers. */
export type KeyedHooksSources = Record<string, KeyedStandardSource>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Selector Hook over an open family of keyed observable sources. */
export type KeyedSnapshotSelectorHook<Snapshot> = {
  /** @param key - source key. @returns the current value, or absence when the source is unavailable. */
  (key: string): Snapshot | undefined
  /**
   * @param key - source key.
   * @param selector - projection over the current keyed value.
   * @param equal - optional selected-value equality.
   * @returns the selected value.
   */
  <Selected>(
    key: string,
    selector: (value: Snapshot | undefined) => Selected,
    equal?: (left: Selected, right: Selected) => boolean,
  ): Selected
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Framework-owned props visible while a slot-level contextual Hook is bound. */
export type StandardPropsOf<K extends keyof SlotMap & string> =
  (ScopeOf<K> extends 'session' ? SessionStandardProps
    : ScopeOf<K> extends 'session-maybe' ? SessionMaybeStandardProps
      : object) &
  GlobalStandardProps

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * One function-valued slot-level inject.hooks member. The factory is pure and
 * returns the actual custom Hook; it must not invoke a Hook while being bound.
 */
export type SlotHookFactory<
  K extends keyof SlotMap & string,
  Hook extends (...args: never[]) => unknown,
> = (
  standard: StandardPropsOf<K>,
  hookContext: HookContextOf<K>,
) => Hook

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Selector-hook share synthesized from a hooks compartment: each source
 * `name` becomes a `use<Name>` selector hook over its snapshot type.
 */
export type PropsSlotHooks<HS extends object> = {
  [N in keyof HS & string as `use${Capitalize<N>}`]:
  BoundHookOf<HS[N]>
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Component-side view of a slot dispatcher's common inject face. */
export type SlotInjectFace<I extends object> =
  I extends { hooks: infer HS extends object } ? Omit<I, 'hooks'> & PropsSlotHooks<HS> : I

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Selector-hook share synthesized from an entry inject hooks compartment. */
export type PropsHooks<HS extends HooksSources> = {
  [N in keyof HS & string as `use${Capitalize<N>}`]:
  SnapshotSelectorHook<HS[N] extends HostObservable<infer T> ? T : never>
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Selector-hook share synthesized from an entry inject keyed-hooks compartment. */
export type PropsKeyedHooks<HS extends KeyedHooksSources> = {
  [N in keyof HS & string as `use${Capitalize<N>}`]: KeyedSnapshotSelectorHook<
    HS[N] extends (key: string) => HostObservable<infer T> | undefined ? T : never
  >
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * The component-side view of an inject face: the reserved `hooks`
 * compartment (when declared) arrives as bound `use<Name>` selector hooks;
 * every other member passes through verbatim.
 */
export type InjectFace<I extends object> =
  I extends { hooks: infer HS extends HooksSources }
    ? I extends { keyedHooks: infer KS extends KeyedHooksSources }
      ? Omit<I, 'hooks' | 'keyedHooks'> & PropsHooks<HS> & PropsKeyedHooks<KS>
      : Omit<I, 'hooks'> & PropsHooks<HS>
    : I extends { keyedHooks: infer KS extends KeyedHooksSources }
      ? Omit<I, 'keyedHooks'> & PropsKeyedHooks<KS>
      : I

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * The composed component props intersection: runtime share (SlotMap) +
 * child-render share (children declaration) + store share (declared handle) +
 * the registrant's injected business face (its hooks compartment bound, see
 * {@link InjectFace}) + the locale `t` seat (declared namespace, see
 * {@link PropsLocale}). Each share derives from its single source of truth;
 * components reference this composition, never re-type it.
 */
export type ComposedProps<
  K extends keyof SlotMap & string,
  EntryKey extends EntryKeyOf<K>,
  S extends keyof SlotMap & string,
  H,
  I extends object,
  M = never,
  N = undefined,
> = PropsRuntime<K, EntryKey> & PropsRenderSlots<S> & PropsRenderFactories
  & PropsStore<H> & InjectFace<I> & MatchedShare<SlotMap[K], M> & HocShare<SlotMap[K]> & PropsLocale<N>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Inject factory parameter list, derived from the registration's declaration:
 * strict session slots receive a definite framework-resolved `sessionId`;
 * session-maybe slots receive the current id or `undefined`; a declared store
 * appends the baked `actions` (the same callbacks the component receives).
 * Business data access happens through the apply closure's ctx — no binding
 * object parameter exists.
 */
export type InjectParams<K extends keyof SlotMap & string, H> =
  ScopeOf<K> extends 'session'
    ? ([H] extends [StoreDecl] ? [sessionId: SessionIdOf, actions: BoundActions<HandleOf<H>>] : [sessionId: SessionIdOf])
    : ScopeOf<K> extends 'session-maybe'
      ? ([H] extends [StoreDecl]
        ? [sessionId: SessionIdOf | undefined, actions: BoundActions<HandleOf<H>> | undefined]
        : [sessionId: SessionIdOf | undefined])
      : ([H] extends [StoreDecl] ? [actions: BoundActions<HandleOf<H>>] : [])

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Factory inject parameters use the same scope/store matrix as ordinary registrations. */
export type FactoryInjectParams<F extends keyof SlotFactoryMap & string> =
  FactoryDefOf<F>['scope'] extends 'session'
    ? ([FactoryStoreOf<F>] extends [StoreDecl]
      ? [sessionId: SessionIdOf, actions: BoundActions<FactoryStoreOf<F>>]
      : [sessionId: SessionIdOf])
    : FactoryDefOf<F>['scope'] extends 'session-maybe'
      ? ([FactoryStoreOf<F>] extends [StoreDecl]
        ? [sessionId: SessionIdOf | undefined, actions: BoundActions<FactoryStoreOf<F>> | undefined]
        : [sessionId: SessionIdOf | undefined])
      : ([FactoryStoreOf<F>] extends [StoreDecl]
        ? [actions: BoundActions<FactoryStoreOf<F>>]
        : [])

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Registration options checked against the complete declaration-merged Factory definition. */
export type RegisterFactoryOptions<F extends keyof SlotFactoryMap & string> = {
  name: F
} & FactoryOutletSpec<FactoryDefOf<F>['scope']>
  & FactoryField<F, 'children', FactoryChildrenOf<F>>
  & FactoryField<F, 'store', FactoryStoreOf<F> | (() => FactoryStoreOf<F>)>
  & FactoryField<F, 'inject', (...args: FactoryInjectParams<F>) => FactoryInjectOf<F>>
  & FactoryField<F, 'locale', FactoryLocaleOf<F>>
  & FactoryField<F, 'slots', RuntimeFactorySlots<F>>
  & FactoryCollisionCheck<F>
  & FactoryChildrenCheck<F>

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Typed registration method implemented by the renderer-owned SlotRegistry service.
 * @param options - runtime values checked against the Factory declaration.
 * @param component - reusable definition Component.
 * @returns an idempotent definition disposer.
 */
export interface RegisterFactory {
  <F extends keyof SlotFactoryMap & string>(
    options: RegisterFactoryOptions<F>,
    component: SlotComponent<FactoryComponentPropsOf<F>>,
  ): () => void
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** Type-erased Factory definition stored by the runtime registry. */
export interface StoredFactory {
  readonly name: string
  readonly component: unknown
  readonly scope: SlotScope
  readonly inline?: true
  readonly children?: Readonly<Record<string, SlotSpec<SlotEntryDef>>> | undefined
  readonly store?: StoreDecl | undefined
  readonly inject?: ((...args: never[]) => Record<string, unknown>) | undefined
  readonly locale?: string | undefined
  readonly slots?: Readonly<Record<string, FactoryOutletSpec>> | undefined
  /** Diagnostics label of who registered the definition. */
  readonly registrant?: string | undefined
  /** Owning Loader package, absent for a definition registered outside a Loader entry. */
  readonly module?: string | undefined
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * A list-entry display label: a plain string, or a thunk re-evaluated per
 * read so registration-time text (nav rows, tabs) follows the active locale
 * without re-registration. Owners resolve through {@link resolveSlotLabel}.
 */
export type SlotLabel = string | (() => string)

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * Kind shape fields carried in register options (keyed dispatch key; list
 * id/order/label; hoc id/key/order; chain select/priority; for every other kind
 * priority is the cell shadowing rank, and hoc nesting follows order).
 */
export type KindOptions<
  K extends keyof SlotMap & string,
  EntryKey extends EntryKeyOf<K>,
  M = never,
> =
  SlotMap[K]['kind'] extends 'keyed' ? {
    key: EntryKey
    /** Cell shadowing rank (ascending, default 0, lowest renders; same key + same priority throws — see {@link SlotCore.register}). */
    priority?: number
  }
    : SlotMap[K]['kind'] extends 'list' ? {
      id: string
      order?: number
      label?: SlotLabel
      /** Cell shadowing rank (ascending, default 0, lowest renders; same id + same priority throws — see {@link SlotCore.register}). */
      priority?: number
    }
      : SlotMap[K]['kind'] extends 'chain' ? {
        /** Routing selector, mandatory on chain entries; `M` (the component's `matched` prop) infers from its return. */
        select: ChainSelect<SlotMap[K] extends { owner: infer O extends object } ? O : object, M>
        /** Explicit chain position (ascending, default 0, lower tries first); ties keep registration = assembly order. */
        priority?: number
      }
        : SlotMap[K]['kind'] extends 'hoc' ? {
          id: string
          /**
           * Dispatch key this layer serves; omitted, the layer serves every
           * dispatch (wildcard). Within one `id`, an exact-key layer replaces
           * the wildcard layer for that key.
           */
          key?: EntryKey
          /** Nesting position: ascending, default 0; the lowest order is the outermost layer. */
          order?: number
          /**
           * Cell shadowing rank (ascending, default 0, lowest renders; same key + id + priority throws — see {@link SlotCore.register}).
           */
          priority?: number
        }
          : {
            /**
             * Cell shadowing rank (ascending, default 0, lowest renders; a
             * same-priority second registration throws — see {@link SlotCore.register}).
             */
            priority?: number
          }

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/**
 * One stored registration, as recorded by the core and read by the render
 * machinery (type-erased at this boundary; the registration contract already proved
 * the shares against the component).
 */
export interface StoredEntry {
  component: unknown
  options: { key?: string; id?: string; order?: number; label?: SlotLabel; priority?: number }
  /** Chain routing selector (type-erased like `inject`; present exactly on chain-slot entries). */
  select?: ((owner: never) => unknown) | undefined
  /** Registrant business face; positional params derive from the declaration (sessionId?, actions?). */
  inject?: ((...args: never[]) => Record<string, unknown>) | undefined
  /** Child-slot declaration table (declaration + authorization + runtime spec in one). */
  children?: Readonly<Record<string, SlotSpec<SlotEntryDef>>> | undefined
  /** Declared store seat (instance resolution and lifecycle live with the host machinery). */
  store?: StoreDecl | undefined
  /** Declared dictionary namespace (the render machinery synthesizes the `t` seat from it). */
  locale?: string | undefined
  /** Diagnostics label of who registered. */
  registrant?: string | undefined
  /** Package name of the Loader entry that registered, absent outside a Loader entry. */
  module?: string | undefined
}

/* signature verbatim from packages/client/ui-slots/src/client/index.ts */
export declare function resolveSlotLabel(label: SlotLabel | undefined): string | undefined;

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** JSON-safe live occupant returned by slot inspection. */
export interface LiveSlotOccupant {
  /** Plugin or package that registered the entry, when known. */
  registrant?: string
  /** Keyed-slot cell. */
  key?: string
  /** List-slot cell. */
  id?: string
  /** List display order. */
  order?: number
  /** Shadowing or chain priority. */
  priority: number
  /** Whether the renderer currently selects this entry. */
  active: boolean
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** JSON-safe live Slot declaration tree. */
export interface LiveSlotNode {
  /** Discriminant for an ordinary Slot declaration. */
  type: 'slot'
  /** Exact SlotMap key. */
  name: string
  /** Slot cardinality. */
  kind: SlotKind
  /** Runtime data scope. */
  scope: SlotScope
  /** Diagnostic owner of this declaration. */
  declaredBy?: string
  /** Current registrations in ledger order. */
  occupants: LiveSlotOccupant[]
  /** Slots declared by entries mounted in this slot. */
  children: LiveSlotNode[]
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** JSON-safe live Factory definition with its ordinary child Slot tree. */
export interface LiveFactoryNode {
  /** Discriminant for a reusable Factory definition. */
  type: 'factory'
  /** Exact SlotFactoryMap key. */
  name: string
  /** Runtime data scope inherited by each occurrence. */
  scope: SlotScope
  /** Plugin or package that registered the definition, when known. */
  registrant?: string
  /** Ordinary Slots declared by the Factory definition. */
  children: LiveSlotNode[]
}

/* verbatim from packages/client/ui-slots/src/client/index.ts */
/** One root in the live Slot/Factory composition topology. */
export type LiveCompositionNode = LiveSlotNode | LiveFactoryNode

/* signature verbatim from packages/client/ui-slots/src/client/index.ts */
export declare function apply(): void;

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/**
 * The locale face the render machinery consumes: namespace binding plus an
 * observable revision (getSnapshot/subscribe pair — the same HostObservable
 * currency as every other standard-kit source). The revision moves on every
 * active-locale or registry change; the renderer re-derives each entry's `t`
 * from (namespace, revision), so a locale switch hands out NEW function
 * references and memoized components re-render naturally. Implemented by the
 * locale plugin, installed through the `ui-renderer` SlotRegistry.
 * Install before the first render that needs the seat: outlets bind their
 * revision subscription at mount, and a face appearing later has no channel
 * to notify already-mounted outlets (the locale plugin is immediately-tier
 * infrastructure, so normal compositions install during boot).
 */
export interface LocaleFace extends HostObservable<{ revision: number }> {
  /**
   * Bind a namespace to a translate function reading the active locale at
   * call time. Identity may be stable per namespace — freshness of rendered
   * text is carried by the renderer's (ns, revision) seat derivation, not by
   * this binding.
   * @param ns - dictionary namespace.
   * @returns the namespace-bound translate function.
   */
  bind(ns: string): Translate
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/** Observable currency shared by domain sources, stores, and the renderer. */
export type HostObservable<T> = ObservableSnapshot<T>

/* signature verbatim from packages/client/ui-slots/src/client/renderer.ts */
export declare function standardHookPropName(name: string): string;

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/**
 * Type-erased store instance face at the render boundary (the typed twin is
 * {@link StoreInstance}): a bare snapshot source plus the draft-stripped
 * action callbacks. No React hook crosses this boundary — the render machinery
 * binds `useStore` from the source at its own side (cached per instance);
 * typing lands at the component boundary via {@link PropsStore}.
 */
export interface StoreInstanceLike {
  getSnapshot(): unknown
  /**
   * Subscribe to state changes (uSES subscribe side).
   * @param fn - change callback.
   * @returns unsubscribe.
   */
  subscribe(fn: () => void): () => void
  readonly actions: Record<string, (...params: never[]) => void>
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/**
 * Resolve one member of an open-key standard hook family. `member` is present
 * only when the Hook is called as `useName(key, member)`; the resolver returns
 * the same source object for the same arguments while that source is live.
 */
export type KeyedStandardSource = (key: string, member?: string) => HostObservable<unknown> | undefined

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/**
 * Framework-neutral inputs from which the renderer materializes standard
 * props. A scope adapter keeps member names present while its binding is
 * absent so optional slots retain a stable Hook call order.
 */
export interface StandardSourceBinding {
  /** Scope identity; absent for root data and an optional scope with no selection. */
  readonly key: string | undefined
  /** Fixed-name sources; each `name` becomes a `useName` selector Hook. */
  readonly hooks: Readonly<Record<string, HostObservable<unknown> | undefined>>
  /**
   * Open-key source families; each `name` becomes a `useName(key, selector?, equal?)`
   * Hook, which also accepts `useName(key, member)` to read the resolver's
   * `(key, member)` source without a selector.
   */
  readonly keyedHooks: Readonly<Record<string, KeyedStandardSource | undefined>>
  /** Stable plain values copied into standard props. */
  readonly props: Readonly<Record<string, unknown>>
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/** Materialized binding for one live non-root scope. */
export interface ScopedStandardSourceBinding extends StandardSourceBinding {
  readonly key: string
  readonly ctx: Context
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/** One installed source of bindings for a non-root Slot scope. */
export interface SlotScopeAdapter {
  /** Default binding inherited by scoped entries, including its absent projection. */
  readonly current: HostObservable<StandardSourceBinding>
  /**
   * Resolve a stable observable for an explicit scope target or explicit absence.
   * @param target - domain-owned Provider target, or absence.
   * @returns the target's current standard-source binding.
   */
  bindingSource(target: SessionAreaProps['session']): HostObservable<StandardSourceBinding>
  /**
   * Render the scope owner's area seat over the current binding. The renderer
   * binds this function to the standard `SessionProvider` prop without owning
   * Session selection semantics.
   * @param binding - current scope binding, including its absent projection.
   * @param props - render-prop body and empty branch.
   * @returns rendered scope area.
   */
  renderArea?(binding: StandardSourceBinding, props: SessionAreaProps): ReactNode
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/** Root standard-source contribution installed by one domain UI package. */
export interface RootStandardSourceContribution {
  readonly hooks?: Readonly<Record<string, HostObservable<unknown>>>
  readonly keyedHooks?: Readonly<Record<string, KeyedStandardSource>>
  readonly props?: Readonly<Record<string, unknown>>
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/** Host API the `ui-renderer` SlotRegistry presents to its React renderer. */
export interface SlotRendererHost {
  /**
   * Subscribe to a key's registration changes (microtask-batched).
   * @param key - slot key.
   * @param fn - change callback.
   * @returns unsubscribe.
   */
  subscribe(key: string, fn: () => void): () => void
  /**
   * Monotonic version for uSES pairing.
   * @param key - slot key.
   * @returns current version.
   */
  getVersion(key: string): number
  /**
   * Snapshot the registered entries for a key (stable reference between mutations).
   * @param key - slot key.
   * @returns entries in registration (list: order) sequence.
   */
  entriesOf(key: string): readonly StoredEntry[]
  /**
   * Shadowing winners per cell for a key — the render read for single/keyed/
   * list dispatch: the first live (non-abdicated) entry of each cell in
   * priority order; chain keys pass through unchanged (election consumes
   * every entry). Fresh array per call — a render-body read, not a uSES
   * getSnapshot source.
   * @param key - slot key.
   * @returns the winning entry per occupied cell.
   */
  entriesOfSlot(key: string): readonly StoredEntry[]
  /**
   * Report an entry boundary crash. With `info.abdicate` (single, keyed, and
   * list) the entry retires from its cell, one-shot, so the next survivor
   * renders; chain and hoc crashes report without abdicating. The registration stays on the
   * ledger either way.
   * @param key - slot key the entry rendered under.
   * @param entry - the crashed entry.
   * @param error - the crash cause.
   * @param info - `abdicate`: whether the crash retires the entry from its cell.
   */
  reportEntryError(key: string, entry: StoredEntry, error: unknown, info: { abdicate: boolean }): void
  /**
   * Report a contained Factory occurrence crash without retiring its shared definition.
   * @param name - Factory name whose occurrence crashed.
   * @param registration - Factory definition or caller registration that owns the crashing Component.
   * @param error - the crash cause.
   */
  reportFactoryError(name: string, registration: StoredEntry | StoredFactory, error: unknown): void
  /**
   * Declared runtime spec from the declarations ledger.
   * @param key - slot key.
   * @returns the spec, or undefined while the key is undeclared (outlets render empty).
   */
  specOf(key: string): SlotSpec<SlotEntryDef> | undefined
  /**
   * Stale-authorization check: whether the entry is still in the ledger.
   * @param entry - a previously rendered entry.
   * @returns false once the entry's registration was disposed.
   */
  isLive(entry: StoredEntry): boolean
  /**
   * Resolve (create or return cached) the store instance for an entry's
   * declared handle under a scope key; lifecycle rides the ledger axis.
   * @param entry - entry whose declaration carries the handle.
   * @param scopeBinding - exact Session binding for scoped slots, undefined for root scope.
   * @returns the instance, or undefined when the entry declares no store.
   */
  storeOf(entry: StoredEntry, scopeBinding: ScopedStandardSourceBinding | undefined): StoreInstanceLike | undefined
  /**
   * Resolve a Factory Store for one render occurrence and inherited scope.
   * @param definition - live Factory definition.
   * @param scopeBinding - exact Session binding for scoped Factories, undefined for root scope.
   * @param occurrence - identity token owned by the render position.
   * @returns the occurrence Store instance, or undefined without a Store declaration.
   */
  factoryStoreOf(
    definition: StoredFactory,
    scopeBinding: ScopedStandardSourceBinding | undefined,
    occurrence: object,
  ): StoreInstanceLike | undefined
  /**
   * Retain an exclusive Factory Store occurrence after React commits it.
   * Repeated setup and cleanup preserve the occurrence's Store identity.
   * @param definition - the live Factory definition.
   * @param occurrence - identity token owned by the mounted render position.
   * @returns an idempotent cleanup function.
   */
  retainFactoryOccurrence(definition: StoredFactory, occurrence: object): () => void
  /**
   * Subscribe to one Factory definition's registration lifetime.
   * @param name - Factory name.
   * @param fn - change callback.
   * @returns the unsubscribe function.
   */
  subscribeFactory(name: string, fn: () => void): () => void
  /**
   * Read the monotonic version for one Factory definition.
   * @param name - Factory name.
   * @returns the current definition version.
   */
  getFactoryVersion(name: string): number
  /**
   * Read one live Factory definition.
   * @param name - Factory name.
   * @returns the definition, or undefined while unregistered.
   */
  factoryOf(name: string): StoredFactory | undefined
  /**
   * Check retained Factory render authority.
   * @param definition - a previously resolved Factory definition.
   * @returns whether that exact definition remains live.
   */
  isFactoryLive(definition: StoredFactory): boolean
  /** Root standard data assembled from domain-owned contributions. */
  readonly root: HostObservable<StandardSourceBinding>
  /** Monotonic source updated whenever the installed scope-adapter roster changes. */
  readonly scopeRevision: HostObservable<number>
  /**
   * Resolve the adapter installed for one non-root scope.
   * `session` and `session-maybe` intentionally resolve the same adapter.
   * @param scope - Slot scope.
   * @returns adapter, or `undefined` when the composition omitted its owner.
   */
  scope(scope: Exclude<SlotScope, 'root'>): SlotScopeAdapter | undefined
  /**
   * Installed locale face backing the `t` standard seat (absent until the
   * locale plugin installs one; rendering an entry that declared `locale:`
   * without it is an assembly failure).
   */
  locale?: LocaleFace | undefined
}

/* verbatim from packages/client/ui-slots/src/client/renderer.ts */
/** The installation contract between the `ui-renderer` SlotRegistry and its React renderer. */
export interface SlotRenderer {
  /**
   * Render the root slot tree over the host API (the only ctx-level entry).
   * @param host - the installing service's host API.
   * @param ownerProps - owner props from the shell's renderSlot('root', ...) call.
   * @returns the rendered tree.
   */
  renderRoot(host: SlotRendererHost, ownerProps: object): ReactNode
}
