import { describe, expect, it } from 'vitest'
import { deniedTargets, hostAllowed, resolveConfig, targetsOf, toolNameFor } from '../src/index.ts'

describe('targetsOf', () => {
  it('finds URL hosts, IPv4 targets and hostnames', () => {
    expect(targetsOf(['-sn', '10.0.0.0/24', 'https://Example.com:8443/x', 'scanme.nmap.org'])).toEqual(['10.0.0.0', 'example.com', 'scanme.nmap.org'])
  })
  it('reads option values after = and comma lists', () => {
    expect(targetsOf(['--url=http://a.test', '-t', 'b.test,c.test'])).toEqual(['a.test', 'b.test', 'c.test'])
  })
  it('skips options and file-like values', () => {
    expect(targetsOf(['--version', '-o', 'out.json', 'report.html', 'input.apk'])).toEqual([])
  })
})

describe('hostAllowed', () => {
  it('admits loopback and configured targets', () => {
    expect(hostAllowed('127.0.0.1', [])).toBe(true)
    expect(hostAllowed('localhost', [])).toBe(true)
    expect(hostAllowed('lab.test', ['lab.test'])).toBe(true)
    expect(hostAllowed('a.lab.test', ['.lab.test'])).toBe(true)
    expect(hostAllowed('lab.test', ['.lab.test'])).toBe(true)
  })
  it('refuses everything else', () => {
    expect(hostAllowed('8.8.8.8', [])).toBe(false)
    expect(hostAllowed('evil-lab.test', ['.lab.test'])).toBe(false)
  })
})

describe('deniedTargets', () => {
  it('lists only refused hosts', () => {
    expect(deniedTargets(['-sn', '127.0.0.1', 'scanme.nmap.org'], [])).toEqual(['scanme.nmap.org'])
    expect(deniedTargets(['-sn', '127.0.0.1'], [])).toEqual([])
  })
})

describe('resolveConfig', () => {
  const ok = (): boolean => true
  it('sanitizes tool names', () => {
    expect(toolNameFor('yt-dlp')).toBe('bin_yt_dlp')
  })
  it('applies defaults', () => {
    const r = resolveConfig({ binaries: [{ name: 'jq', path: '/usr/bin/jq', description: 'JSON.' }] }, ok)
    expect(r).toMatchObject({ defaultTimeoutMs: 120_000, maxTimeoutMs: 600_000, maxOutputBytes: 65_536, allowedTargets: [] })
    expect(r.binaries[0]?.network).toBe(false)
  })
  it('fails loud on a relative path, a missing binary, or a name collision', () => {
    expect(() => resolveConfig({ binaries: [{ name: 'jq', path: 'jq', description: '' }] }, ok)).toThrow(/absolute/)
    expect(() => resolveConfig({ binaries: [{ name: 'jq', path: '/nope/jq', description: '' }] }, () => false)).toThrow(/not found/)
    expect(() => resolveConfig({ binaries: [
      { name: 'yt-dlp', path: '/a', description: '' },
      { name: 'yt_dlp', path: '/b', description: '' },
    ] }, ok)).toThrow(/bin_yt_dlp/)
  })
  it('rejects a default budget above the maximum', () => {
    expect(() => resolveConfig({ binaries: [], defaultTimeoutMs: 10, maxTimeoutMs: 5 }, ok)).toThrow(/defaultTimeoutMs/)
  })
})
