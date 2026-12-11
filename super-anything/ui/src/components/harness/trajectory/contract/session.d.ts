// Type contract for `@deepseek-ai/dsh-session/types` (+ the Branded helper from
// packages/util/brand). Blocks verbatim from packages/core/session/src/types.ts and
// packages/util/brand/src/index.ts. Stage-2 seam.

/* verbatim from packages/core/session/src/types.ts */
export type SessionEvent<T extends SessionEventType = SessionEventType> = {
  [K in SessionEventType]: {
    type: K
    /** Monotonic sequence number within the session. */
    seq: SessionSeq
    /** Unix epoch milliseconds. */
    time: number
    data: SessionEventMap[K]
    /**
     * Marks an event a reader may safely skip when it does not recognize
     * `type`. Absent means required: a reader meeting an unrecognized type
     * without this marker MUST refuse to reconstruct the session instead of
     * silently dropping the event, because an unrecognized required event may
     * change how the rest of the log is interpreted. A writer sets `true` only
     * on purely informational records whose loss cannot affect reconstruction;
     * defaulting to required means a forgotten marker over-refuses (an
     * inconvenience) rather than silently resuming a gutted session.
     */
    ignorable?: true
  } & (K extends SurfaceEventType ? SurfaceIntent<K> : {
    surfaceOp?: never
    sourceEventSeqs?: never
  })
}[T]

/**
 * Event type of an experimental plugin record: `plugin:` followed by
 * slash-separated segments of lowercase letters, digits, `.`, `_`, and `-`,
 * each starting with a letter or digit. A record type is never a
 * {@link SessionEventMap} member.
 */
export type PluginRecordType = `plugin:${string}`

/**
 * Payloads written by experimental packages, keyed by their `plugin:` record
 * names. Packages augment this map to type writes and enter the current plugin
 * record catalog;





/* verbatim from packages/core/session/src/types.ts */
export type SessionId = Branded<'SessionId'>

/* verbatim from packages/util/brand/src/index.ts */
declare const BRAND: unique symbol
export type Branded<B extends string> = string & { readonly [BRAND]: B }

/* Brand type from @deepseek-ai/dsh-session (SessionSeq brand factory). */
export type SessionSeq = number & { readonly [BRAND]: 'SessionSeq' }
