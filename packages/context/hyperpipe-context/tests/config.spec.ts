import { describe, expect, it } from 'vitest'
import { Config, DEFAULTS, resolveConfig } from '../src/index.ts'

describe('hyperpipe context configuration', () => {
  it('resolves the HyperPipe defaults', () => {
    expect(resolveConfig()).toEqual(DEFAULTS)
    expect(DEFAULTS).toEqual({
      keepRecent: 4,
      epochInterval: 7,
      maskObservations: true,
      wrapUntrustedOutput: true,
      strictFrozenPrefix: false,
    })
    expect(Config({})).toMatchObject(DEFAULTS)
  })

  it('accepts overrides and returns a frozen detached copy', () => {
    const resolved = resolveConfig({ keepRecent: 2, epochInterval: 5, strictFrozenPrefix: true })
    expect(resolved).toMatchObject({ keepRecent: 2, epochInterval: 5, strictFrozenPrefix: true })
    expect(Object.isFrozen(resolved)).toBe(true)
    expect(resolved).not.toBe(DEFAULTS)
  })

  it('rejects unknown keys and invalid budgets', () => {
    expect(() => resolveConfig({ keepRecent: -1 })).toThrow(/keepRecent/)
    expect(() => resolveConfig({ epochInterval: 0 })).toThrow(/epochInterval/)
    expect(() => resolveConfig({ keepRecent: 1.5 })).toThrow(/keepRecent/)
    // @ts-expect-error unknown configuration keys are rejected at runtime
    expect(() => resolveConfig({ extra: true })).toThrow(/unknown key "extra"/)
  })
})
