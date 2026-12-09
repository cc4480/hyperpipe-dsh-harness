import { describe, expect, it } from 'vitest'
import { brandString } from '@deepseek-ai/dsh-brand'
import {
  createAssistantMessage, createSystemMessage, createToolResultMessage, createUserMessage,
  type ContentBlock, type ToolCallId,
} from '@deepseek-ai/dsh-llm'
import { buildSessionHeader, SessionLogOffset, type Session, type SessionId, type SessionMessageProjection } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import { foldSurface, Session as SessionClass } from '@deepseek-ai/dsh-session-store'
import {
  applyEpochMask, hyperpipeMaskProjection, maskPlaceholder, maskedObservationCount, messagesChars,
  observationHandle, planEpochMask, type ResolvedConfig,
} from '../src/index.ts'

const POLICY: ResolvedConfig = {
  keepRecent: 4,
  epochInterval: 7,
  maskObservations: true,
  wrapUntrustedOutput: true,
  strictFrozenPrefix: false,
}

const TURNS = 20
const USER_CHARS = 100
const ASSISTANT_CHARS = 160
const TOOL_CHARS = 5_000
const SYSTEM_CHARS = 800

function createSession(id: string, projections: readonly SessionMessageProjection[] = []): Session {
  const sessionId = brandString<SessionId>(id)
  return SessionClass.fromData(
    new ArraySessionData({ header: buildSessionHeader(sessionId), inheritedEventCount: SessionLogOffset(0), events: [] }),
    { mode: 'create', projections },
  )
}

function textBlock(text: string): ContentBlock {
  return { type: 'text', text }
}

/** A synthetic 20-turn coding conversation dominated by tool observations. */
function buildConversation(id: string, masked: boolean): { session: Session; decisions: number[] } {
  const session = createSession(id, [hyperpipeMaskProjection])
  session.append('system/message', {
    turn: 0, step: 0, message: createSystemMessage('s'.repeat(SYSTEM_CHARS)),
  }, { surfaceOp: 'append' })
  const decisions: number[] = []
  for (let turn = 1; turn <= TURNS; turn += 1) {
    if (masked) {
      const decision = applyEpochMask(session, turn, POLICY)
      if (decision !== undefined) decisions.push(turn)
    }
    session.append('user/message', createUserMessage({
      content: [textBlock(`user:${turn}:${'u'.repeat(USER_CHARS)}`)],
      source: { kind: 'user' },
    }), { surfaceOp: 'append' })
    session.append('assistant/message', {
      turn,
      step: 1,
      stream: [],
      message: createAssistantMessage({
        content: [textBlock(`assistant:${turn}:${'a'.repeat(ASSISTANT_CHARS)}`)],
        source: { provider: 'mock', model: 'mock' },
      }),
    }, { surfaceOp: 'append' })
    for (const resultIndex of [0, 1]) {
      session.append('tool/result', {
        turn,
        step: 1,
        message: createToolResultMessage({
          callId: brandString<ToolCallId>(`call-${turn}-${resultIndex}`),
          isError: false,
          content: [textBlock(`observation:${turn}:${resultIndex}:${'t'.repeat(TOOL_CHARS)}`)],
        }),
      }, { surfaceOp: 'append' })
    }
  }
  return { session, decisions }
}

function derivedTexts(session: Session): string[] {
  return session.deriveMessages().flatMap(message => message.content.flatMap(block => block.type === 'text' ? [block.text] : []))
}

describe('epoch observation masking', () => {
  it('reduces a twenty-turn conversation by roughly 46% and masks only on fixed epoch boundaries', () => {
    const baseline = buildConversation('baseline-20', false)
    const masked = buildConversation('masked-20', true)
    expect(masked.decisions).toEqual([1 + POLICY.epochInterval, 1 + 2 * POLICY.epochInterval])

    const before = messagesChars(baseline.session.deriveMessages())
    const after = messagesChars(masked.session.deriveMessages())
    const reduction = (before - after) / before
    // Target from the HyperPipe blueprint: about -46% context over 20 turns.
    expect(reduction).toBeGreaterThan(0.44)
    expect(reduction).toBeLessThan(0.48)
    expect(Math.abs(reduction - 0.46)).toBeLessThan(0.02)

    // 20 of the 40 observations are behind the keep-recent horizon at the last boundary.
    expect(maskedObservationCount(masked.session)).toBe(20)
    expect(masked.session.snapshotEvents().filter(event => event.type === 'tool/result')).toHaveLength(40)
  })

  it('changes nothing between boundaries and replays identically from the durable log', () => {
    const session = createSession('between-boundaries', [hyperpipeMaskProjection])
    session.append('system/message', {
      turn: 0, step: 0, message: createSystemMessage('stable system prefix'),
    }, { surfaceOp: 'append' })
    for (let turn = 1; turn <= 7; turn += 1) {
      session.append('user/message', createUserMessage({
        content: [textBlock(`ask ${turn}`)], source: { kind: 'user' },
      }), { surfaceOp: 'append' })
      session.append('tool/result', {
        turn,
        step: 1,
        message: createToolResultMessage({
          callId: brandString<ToolCallId>(`boundary-call-${turn}`),
          isError: false,
          content: [textBlock(`observation ${turn}`)],
        }),
      }, { surfaceOp: 'append' })
      // Turns 2..7 are not boundaries even though old observations exist.
      expect(planEpochMask(session, turn, POLICY)).toBeUndefined()
      expect(applyEpochMask(session, turn, POLICY)).toBeUndefined()
    }
    expect(session.snapshotEvents().filter(event => event.type === 'hyperpipe/context-mask')).toEqual([])

    const decision = applyEpochMask(session, 8, POLICY)
    expect(decision?.targets).toHaveLength(3)
    expect(decision?.targets.map(target => target.seq)).toEqual([2, 4, 6])

    const live = messagesChars(session.deriveMessages())
    const events = session.snapshotEvents()
    const replayed = createSession('between-boundaries-replay', [hyperpipeMaskProjection])
    // Rebuilding a session from the same seed must produce the same byte size.
    const seededId = brandString<SessionId>('seeded')
    const seeded = SessionClass.fromData(
      new ArraySessionData({ header: buildSessionHeader(seededId), inheritedEventCount: SessionLogOffset(0), events: [...events] }),
      { mode: 'create', projections: [hyperpipeMaskProjection] },
    )
    expect(messagesChars(seeded.deriveMessages())).toBe(live)
    expect(replayed.deriveMessages()).toEqual([])
    const fold = foldSurface(events, [hyperpipeMaskProjection])
    expect(fold.projectedMessages.size).toBe(3)
  })

  it('is idempotent: a repeated boundary appends nothing and derives identical content', () => {
    const { session } = buildConversation('idempotent', true)
    const before = derivedTexts(session)
    const eventsBefore = session.snapshotEvents().length

    expect(applyEpochMask(session, 8, POLICY)).toBeUndefined()
    expect(applyEpochMask(session, 15, POLICY)).toBeUndefined()

    expect(session.snapshotEvents()).toHaveLength(eventsBefore)
    expect(derivedTexts(session)).toEqual(before)
    // Re-derivation stays byte-identical and keeps message identities.
    const ids = session.deriveMessages().map(message => message.id)
    expect(session.deriveMessages().map(message => message.id)).toEqual(ids)

    // The next epoch boundary only masks what became eligible since turn 15.
    const later = applyEpochMask(session, 22, POLICY)
    expect(later?.targets).toHaveLength(14)
    expect(applyEpochMask(session, 22, POLICY)).toBeUndefined()
  })

  it('replaces masked content with a stable placeholder instead of deleting the message', () => {
    const { session } = buildConversation('placeholder', true)
    const [maskEvent] = session.snapshotEvents().filter(event => event.type === 'hyperpipe/context-mask')
    expect(maskEvent?.type).toBe('hyperpipe/context-mask')
    if (maskEvent?.type !== 'hyperpipe/context-mask') throw new Error('expected a mask decision')
    const target = maskEvent.data.targets[0]
    if (target === undefined) throw new Error('expected one masked target')

    const source = session.eventAt(target.seq)
    expect(source?.type).toBe('tool/result')
    if (source?.type !== 'tool/result') throw new Error('expected a tool result')
    // The durable event still holds the full untrusted observation.
    expect(JSON.stringify(source)).toContain('t'.repeat(100))

    const projected = session.deriveEventMessage(source)
    expect(projected?.id).toBe(source.data.message.id)
    expect(projected?.role).toBe('tool')
    expect(projected?.content).toEqual([{ type: 'text', text: maskPlaceholder(target.handle, maskEvent.data.epoch) }])
    expect(observationHandle(target.seq)).toBe(target.handle)
    // Deriving twice yields the same bytes (the placeholder is a pure function).
    expect(JSON.stringify(session.deriveEventMessage(source))).toBe(JSON.stringify(projected))
  })

  it('honours maskObservations=false and validates malformed durable decisions', () => {
    const session = createSession('disabled', [hyperpipeMaskProjection])
    session.append('system/message', {
      turn: 0, step: 0, message: createSystemMessage('stable'),
    }, { surfaceOp: 'append' })
    for (let turn = 1; turn <= 8; turn += 1) {
      session.append('tool/result', {
        turn,
        step: 1,
        message: createToolResultMessage({
          callId: brandString<ToolCallId>(`disabled-${turn}`),
          isError: false,
          content: [textBlock(`observation ${turn}`)],
        }),
      }, { surfaceOp: 'append' })
    }
    expect(applyEpochMask(session, 8, { ...POLICY, maskObservations: false })).toBeUndefined()

    const sourceSeq = session.surface.nodes.at(-1)!
    expect(() => session.append('hyperpipe/context-mask', {
      epoch: 1, boundaryTurn: 8, keepRecent: 4, targets: [],
    })).toThrow(/hyperpipe\/context-mask/)
    expect(() => session.append('hyperpipe/context-mask', {
      epoch: 1,
      boundaryTurn: 8,
      keepRecent: 4,
      targets: [{ seq: sourceSeq, handle: 'hdl_not-a-real-handle' }],
    })).toThrow(/hyperpipe\/context-mask/)
    expect(() => session.append('hyperpipe/context-mask', {
      epoch: 1,
      boundaryTurn: 8,
      keepRecent: 4,
      targets: [{ seq: sourceSeq, handle: observationHandle(sourceSeq) }, { seq: sourceSeq, handle: observationHandle(sourceSeq) }],
    })).toThrow(/duplicate target seq/)
  })
})
