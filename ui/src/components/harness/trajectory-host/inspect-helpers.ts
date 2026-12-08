// Host adapter helpers for the vendored prompt inspectors: the two pure
// functions inspect-system-prompt.ts needs from the llm/session packages,
// copied verbatim from their sources (noted per function).
import type { ContentBlock } from '../trajectory/contract/llm.d.ts'
import type { SessionEvent } from '../trajectory/contract/session.d.ts'

/* verbatim from packages/core/session/src/types.ts (@deepseek-ai/dsh-session/types) */
export type SurfaceOp =
  | 'append'
  | { op: 'replace'; startSeq: number; endSeq: number }

/* verbatim from packages/llm/llm/src/message.ts (@deepseek-ai/dsh-llm/message) */
export function extractTextContent(content: readonly ContentBlock[], options?: { separator?: string; trim?: boolean }): string {
  let texts = content.filter(block => block.type === 'text').map(block => block.text)
  if (options?.trim === true) texts = texts.map(text => text.trim()).filter(Boolean)
  return texts.join(options?.separator ?? '')
}

/* verbatim from packages/core/session/src/surface.ts (@deepseek-ai/dsh-session/types) */
const SURFACE_EVENT_TYPES = new Set<string>([
  'system/message',
  'developer/message',
  'user/message',
  'assistant/message',
  'tool/result',
])

/** A message-producing event carrying its surface placement marker. */
export type SurfaceEvent = SessionEvent & { readonly surfaceOp: SurfaceOp }

/* verbatim from packages/core/session/src/surface.ts (@deepseek-ai/dsh-session/types) */
export function isSurfaceEvent(event: SessionEvent): event is SurfaceEvent {
  if (!SURFACE_EVENT_TYPES.has(event.type)) return false
  const candidate: { surfaceOp?: unknown } = event as { surfaceOp?: unknown }
  return candidate.surfaceOp !== undefined
}
