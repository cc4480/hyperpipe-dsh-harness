import { describe, expect, it } from 'vitest'
import { HANDLE_PATTERN, RETURN_CAP, HandleStore, UnknownHandleError, applyReturnCap, isHandle } from '../src/handles.ts'

describe('applyReturnCap', () => {
  it('never caps a payload at or under the limit', () => {
    const store = new HandleStore()
    expect(applyReturnCap('x'.repeat(RETURN_CAP), store)).toEqual({ text: 'x'.repeat(RETURN_CAP), capped: false, fullLength: RETURN_CAP })
    expect(store.size).toBe(0)
  })

  it('moves a payload one character over the cap behind a resolvable handle', () => {
    const store = new HandleStore()
    const full = `${'a'.repeat(RETURN_CAP)}b`
    const capped = applyReturnCap(full, store)
    expect(capped.capped).toBe(true)
    expect(capped.fullLength).toBe(full.length)
    expect(capped.text.length).toBeLessThanOrEqual(RETURN_CAP)
    expect(capped.handle).toMatch(HANDLE_PATTERN)
    expect(capped.handle).toMatch(/^hdl_[0-9a-f]{10}$/)
    expect(isHandle(capped.handle ?? '')).toBe(true)
    expect(capped.text).toContain(capped.handle ?? '')
    expect(store.resolve(capped.handle ?? '')).toBe(full)
  })

  it('stays inside a tiny limit and still resolves', () => {
    const store = new HandleStore()
    const full = 'y'.repeat(500)
    const capped = applyReturnCap(full, store, 40)
    expect(capped.text.length).toBeLessThanOrEqual(40)
    expect(store.resolve(capped.handle ?? '')).toBe(full)
  })

  it('never splits a surrogate pair', () => {
    const store = new HandleStore()
    const capped = applyReturnCap('😀'.repeat(400), store, 21)
    expect(capped.text.length).toBeLessThanOrEqual(21)
    expect(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(capped.text)).toBe(false)
  })

  it('rejects a non-positive cap', () => {
    expect(() => applyReturnCap('x', new HandleStore(), 0)).toThrow(RangeError)
  })
})

describe('HandleStore', () => {
  it('mints distinct handles and resolves exact payloads', () => {
    const store = new HandleStore()
    const first = store.put('one')
    const second = store.put('two')
    expect(first).not.toBe(second)
    expect(store.resolve(first)).toBe('one')
    expect(store.resolve(second)).toBe('two')
    expect(store.has(first)).toBe(true)
    expect(store.entry(first)?.length).toBe(3)
    expect(store.keys()).toEqual([first, second])
  })

  it('evicts oldest first at capacity', () => {
    const store = new HandleStore({ capacity: 2 })
    const first = store.put('one')
    store.put('two')
    store.put('three')
    expect(store.size).toBe(2)
    expect(store.has(first)).toBe(false)
    expect(() => store.resolve(first)).toThrow(UnknownHandleError)
    expect(() => store.resolve(first)).toThrow(expect.objectContaining({ code: 'E_UNKNOWN_HANDLE' }))
  })

  it('rejects an invalid capacity and clears on demand', () => {
    expect(() => new HandleStore({ capacity: 0 })).toThrow(RangeError)
    const store = new HandleStore()
    store.put('one')
    store.clear()
    expect(store.size).toBe(0)
  })
})
