/**
 * Runtime seam for `@deepseek-ai/dsh-session/types` (Agent AR, Phase 4).
 * The specifier previously resolved to type-only ambient declarations;
 * the deliverables clone imports one runtime predicate from it, so the
 * specifier now resolves here. The surface predicates are verbatim from
 * packages/core/session/src/surface.ts (the type list and the marker
 * rule are the whole logic); the event types are the seam's plain
 * shapes. Note the durable record carries no `surfaceOp` — the session
 * projection layer synthesizes it — so hosts feeding record events to
 * surface consumers stamp the marker themselves (see the deliverables
 * host binding).
 */
export type SessionId = string;
export type SessionSeq = number;

/** The seam's structural shape of a session event for surface checks. */
export interface SessionEventLike {
  type: string;
  seq: number;
  data: { [key: string]: any };
  surfaceOp?: unknown;
}

/** A session event (the seam structural shape; see SessionEventLike). */
export type SessionEvent = SessionEventLike;

const SURFACE_EVENT_TYPES = new Set<string>([
  "system/message",
  "developer/message",
  "user/message",
  "assistant/message",
  "tool/result",
]);

/** Whether an event type can join the model-visible surface (verbatim). */
export function isSurfaceEligibleType(type: string): boolean {
  return SURFACE_EVENT_TYPES.has(type);
}

/** Narrow an event to a surface-eligible event carrying its marker (verbatim). */
export function isSurfaceEvent(
  event: SessionEventLike,
): event is SessionEventLike & { surfaceOp: unknown } {
  if (!SURFACE_EVENT_TYPES.has(event.type)) return false;
  return event.surfaceOp !== undefined;
}

/** Narrow an event to an append-origin surface event (verbatim). */
export function isAppendSurfaceEvent(
  event: SessionEventLike,
): event is SessionEventLike & { surfaceOp: "append" } {
  return isSurfaceEvent(event) && event.surfaceOp === "append";
}

/** Narrow an event to a surface replacement (verbatim). */
export function isReplacementSurfaceEvent(
  event: SessionEventLike,
): event is SessionEventLike & { surfaceOp: unknown } {
  return isSurfaceEvent(event) && event.surfaceOp !== "append";
}
