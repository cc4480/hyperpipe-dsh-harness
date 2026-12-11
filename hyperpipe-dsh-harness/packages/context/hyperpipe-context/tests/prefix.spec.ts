import { describe, expect, it } from 'vitest'
import { brandString } from '@deepseek-ai/dsh-brand'
import { createSystemMessage } from '@deepseek-ai/dsh-llm'
import { buildSessionHeader, SessionLogOffset, type Session, type SessionId } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import { Session as SessionClass } from '@deepseek-ai/dsh-session-store'
import { PrefixGuard, systemPrefixOf } from '../src/index.ts'

function createSession(id: string): Session {
  const sessionId = brandString<SessionId>(id)
  return SessionClass.fromData(
    new ArraySessionData({ header: buildSessionHeader(sessionId), inheritedEventCount: SessionLogOffset(0), events: [] }),
    { mode: 'create' },
  )
}

function appendSystem(session: Session, text: string): void {
  session.append('system/message', { turn: 1, step: 1, message: createSystemMessage(text) }, { surfaceOp: 'append' })
}

describe('frozen system prefix', () => {
  it('digests one stable prefix and counts a verification on every turn', () => {
    const session = createSession('stable-prefix')
    appendSystem(session, 'You are a coding agent. Follow the workspace rules.')
    const guard = new PrefixGuard()
    const first = guard.observe(session)
    expect(first.sha).toMatch(/^[0-9a-f]{64}$/)
    expect(first.variants).toBe(1)
    expect(first.verifications).toBe(1)
    expect(systemPrefixOf(session)?.sha).toBe(first.sha)

    for (let turn = 0; turn < 20; turn += 1) {
      const observation = guard.observe(session)
      expect(observation.sha).toBe(first.sha)
      expect(observation.variants).toBe(1)
    }
    const final = guard.observe(session)
    expect(final.verifications).toBe(22)
    expect(final.variants).toBe(1)
    expect(final.resets).toBe(0)
    expect(final.dynamicMarkers).toBe(0)
  })

  it('treats an appended system delta as drift and throws under strict mode', () => {
    const session = createSession('drifting-prefix')
    appendSystem(session, 'First frozen prompt.')
    const guard = new PrefixGuard()
    const first = guard.observe(session, true)
    expect(first.variants).toBe(1)

    appendSystem(session, 'Late route tag: provider=alpha')
    const drifted = guard.observe(session)
    expect(drifted.variants).toBe(2)
    expect(drifted.sha).not.toBe(first.sha)

    expect(() => guard.observe(session, true)).toThrow(/frozen system prefix changed/)
  })

  it('starts a new generation after a legitimate head replacement', () => {
    const session = createSession('rebuilt-prefix')
    appendSystem(session, 'Original prompt.')
    const guard = new PrefixGuard()
    const original = guard.observe(session, true)
    const headSeq = original.seq
    if (headSeq === undefined) throw new Error('expected a committed prefix')

    session.append('system/message', {
      turn: 2, step: 1, message: createSystemMessage('Compacted prompt.'),
    }, {
      surfaceOp: { op: 'replace', startSeq: headSeq, endSeq: headSeq },
      sourceEventSeqs: [headSeq],
    })
    const rebuilt = guard.observe(session, true)
    expect(rebuilt.seq).not.toBe(headSeq)
    expect(rebuilt.resets).toBe(1)
    expect(rebuilt.variants).toBe(1)
    expect(rebuilt.sha).not.toBe(original.sha)
  })

  it('detects timestamps and per-turn counters that must never enter the system prefix', () => {
    const session = createSession('dynamic-prefix')
    appendSystem(session, 'Time sampled while preparing turn 3, step 1: 2026-12-06T09:05')
    const guard = new PrefixGuard()
    const observation = guard.observe(session)
    expect(observation.dynamicMarkers).toBeGreaterThanOrEqual(2)
    expect(() => guard.observe(session, true)).toThrow(/dynamic marker/)
  })

  it('reports no prefix before the system prompt is committed', () => {
    const session = createSession('no-prefix')
    const guard = new PrefixGuard()
    const observation = guard.observe(session)
    expect(observation.sha).toBeUndefined()
    expect(observation.verifications).toBe(0)
    expect(observation.variants).toBe(0)
  })
})
