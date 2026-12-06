/**
 * The NDJSON contract itself (blueprint §3.1) and the confinement argv that
 * carries it, proved without spawning anything. The real-worker suites are
 * `sandbox.spec.ts` (service) and `pool.spec.ts` (pool mechanics).
 */
import { describe, expect, it } from 'vitest'
import {
  asPausedCall,
  buildWorkerArgv,
  confinementPrefix,
  detectConfinementMode,
  encodeFrame,
  parseWorkerFrame,
  PAUSED_MARKER,
  pausedFromErrorText,
  resolveSidecarRoot,
  SandboxProtocolError,
  strippedWorkerEnv,
  whichBwrap,
} from '../src/index.ts'

describe('host frames', () => {
  it('encodes exactly one NDJSON line per frame', () => {
    expect(encodeFrame({ code: 'return 1\n' })).toBe('{"code":"return 1\\n"}\n')
    expect(encodeFrame({ result: { ok: true } })).toBe('{"result":{"ok":true}}\n')
    expect(encodeFrame({ error: 'boom' })).toBe('{"error":"boom"}\n')
    const paused = encodeFrame({ paused: { seq: 2, tool: 'edit', arguments: { path: 'a' } } })
    expect(paused.endsWith('\n')).toBe(true)
    expect(paused.split('\n').filter(line => line !== '')).toHaveLength(1)
  })
})

describe('worker frames', () => {
  it('accepts the ready handshake', () => {
    expect(parseWorkerFrame('{"ready": true}\n')).toEqual({ ready: true })
  })

  it('accepts a tool call and defaults missing args', () => {
    expect(parseWorkerFrame('{"kind":"tool","name":"pc_search_files","args":{"pattern":"eval("}}'))
      .toEqual({ kind: 'tool', name: 'pc_search_files', args: { pattern: 'eval(' } })
    expect(parseWorkerFrame('{"kind":"tool","name":"ping"}'))
      .toEqual({ kind: 'tool', name: 'ping', args: {} })
  })

  it('accepts both terminal shapes', () => {
    expect(parseWorkerFrame('{"done": true, "result": 42}')).toEqual({ done: true, result: 42 })
    expect(parseWorkerFrame('{"done": true, "error": "ImportError: nope"}'))
      .toEqual({ done: true, error: 'ImportError: nope' })
    expect(parseWorkerFrame('{"done": true}')).toEqual({ done: true, result: undefined })
  })

  it('rejects anything outside the contract', () => {
    expect(() => parseWorkerFrame('   ')).toThrow(SandboxProtocolError)
    expect(() => parseWorkerFrame('not json')).toThrow(/not JSON/)
    expect(() => parseWorkerFrame('[1,2]')).toThrow(/JSON object/)
    expect(() => parseWorkerFrame('{"kind":"tool","name":""}')).toThrow(/non-empty string name/)
    expect(() => parseWorkerFrame('{"kind":"tool","name":"x","args":[1]}')).toThrow(/args must be an object/)
    expect(() => parseWorkerFrame('{"done":true,"error":{"nested":true}}')).toThrow(/error must be a string/)
    expect(() => parseWorkerFrame('{"kind":"progress"}')).toThrow(/unrecognised/)
  })

  it('carries the offending frame in the error for triage', () => {
    try {
      parseWorkerFrame('oops')
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(SandboxProtocolError)
      expect((error as SandboxProtocolError).line).toBe('oops')
      expect(String(error)).toContain('frame: oops')
    }
  })
})

describe('pause detection', () => {
  const pause = { seq: 3, tool: 'pc_edit_hashline', arguments: { path: 'a.ts', anchor: '1#AB' } }

  it('reads the pause out of the done.error the worker sends', () => {
    const error = JSON.stringify({ __paused__: pause })
    expect(pausedFromErrorText(error)).toEqual(pause)
    expect(PAUSED_MARKER).toBe('"__paused__"')
  })

  it('leaves ordinary failures alone', () => {
    expect(pausedFromErrorText('PermissionError: imports forbidden')).toBeUndefined()
    expect(pausedFromErrorText('{"__paused__": not json')).toBeUndefined()
    expect(pausedFromErrorText('{"__paused__": "scalar"}')).toBeUndefined()
    expect(pausedFromErrorText('{"__paused__": {"seq": -1, "tool": "x", "arguments": {}}}')).toBeUndefined()
    expect(pausedFromErrorText('{"__paused__": {"seq": 1, "tool": "", "arguments": {}}}')).toBeUndefined()
    expect(pausedFromErrorText('{"__paused__": {"seq": 1, "tool": "x", "arguments": []}}')).toBeUndefined()
    expect(pausedFromErrorText('[1,2]' + PAUSED_MARKER)).toBeUndefined()
  })

  it('normalizes a pause payload only when every field is present', () => {
    expect(asPausedCall(pause)).toEqual(pause)
    expect(asPausedCall(null)).toBeUndefined()
    expect(asPausedCall({ seq: 1.5, tool: 'x', arguments: {} })).toBeUndefined()
  })
})

describe('confinement detection', () => {
  it('selects bwrap only on Linux with an executable bwrap', () => {
    expect(detectConfinementMode({ platform: 'linux', bwrapPath: '/usr/bin/bwrap' })).toBe('os_bwrap_unshare_net')
    expect(detectConfinementMode({ platform: 'linux', bwrapPath: undefined })).toBe('subprocess_isolated')
    expect(detectConfinementMode({ platform: 'darwin', bwrapPath: '/usr/bin/bwrap' })).toBe('subprocess_isolated')
    expect(detectConfinementMode({ platform: 'win32', bwrapPath: '/usr/bin/bwrap' })).toBe('subprocess_isolated')
  })

  it('resolves bwrap from PATH the way shutil.which does', () => {
    expect(whichBwrap({ PATH: '/nonexistent' })).toBeUndefined()
    expect(whichBwrap({ PATH: '/usr/bin' }, 'win32')).toBeUndefined()
    const found = whichBwrap({ PATH: '/usr/bin:/bin' })
    if (found !== undefined) expect(found).toBe('/usr/bin/bwrap')
  })

  it('builds the exact layer-2 prefix from the blueprint', () => {
    expect(confinementPrefix('subprocess_isolated')).toEqual([])
    expect(confinementPrefix('os_bwrap_unshare_net', '/usr/bin/bwrap')).toEqual([
      '/usr/bin/bwrap',
      '--unshare-net',
      '--ro-bind', '/', '/',
      '--dev', '/dev',
      '--proc', '/proc',
      '--tmpfs', '/tmp',
      '--die-with-parent',
    ])
    expect(confinementPrefix('os_bwrap_unshare_net')[0]).toBe('bwrap')
  })

  it('builds a worker argv that runs python isolated and unbuffered', () => {
    expect(buildWorkerArgv({
      pythonPath: 'python3',
      workerPath: '/srv/hyperpipe_worker.py',
      mode: 'subprocess_isolated',
    })).toEqual(['python3', '-I', '-u', '/srv/hyperpipe_worker.py'])
    const confined = buildWorkerArgv({
      pythonPath: '/usr/bin/python3',
      workerPath: '/srv/hyperpipe_worker.py',
      mode: 'os_bwrap_unshare_net',
      bwrapPath: '/usr/bin/bwrap',
    })
    expect(confined.slice(0, 2)).toEqual(['/usr/bin/bwrap', '--unshare-net'])
    expect(confined.slice(-4)).toEqual(['/usr/bin/python3', '-I', '-u', '/srv/hyperpipe_worker.py'])
  })
})

describe('worker environment', () => {
  it('strips everything but PATH and the two Python switches', () => {
    const env = strippedWorkerEnv({
      PATH: '/usr/bin',
      PYTHONPATH: '/evil',
      HOME: '/root',
      DEEPSEEK_API_KEY: 'sk-secret',
      PYTHONNOUSERSITE: '0',
    })
    expect(env.PATH).toBe('/usr/bin')
    expect(env.PYTHONNOUSERSITE).toBe('1')
    expect(env.PYTHONDONTWRITEBYTECODE).toBe('1')
    // Tombstones: spawn skips undefined values, so these names never reach the child.
    expect(env.PYTHONPATH).toBeUndefined()
    expect(env.HOME).toBeUndefined()
    expect(env.DEEPSEEK_API_KEY).toBeUndefined()
    expect(Object.keys(env).filter(name => env[name] !== undefined).sort())
      .toEqual(['PATH', 'PYTHONDONTWRITEBYTECODE', 'PYTHONNOUSERSITE'])
  })

  it('falls back to a sane PATH when the parent has none', () => {
    expect(strippedWorkerEnv({}).PATH).toBe('/usr/local/bin:/usr/bin:/bin')
  })
})

describe('sidecar resolution', () => {
  it('finds the service from the package source directory', () => {
    const resolved = resolveSidecarRoot(import.meta.dirname)
    expect(resolved.workerPath.endsWith('services/hyperpipe-mcp3/hyperpipe_worker.py')).toBe(true)
    expect(resolved.root.endsWith('services/hyperpipe-mcp3')).toBe(true)
  })

  it('fails loud when no ancestor carries the sidecar', () => {
    expect(() => resolveSidecarRoot('/')).toThrow(/no services\/hyperpipe-mcp3/)
  })
})
