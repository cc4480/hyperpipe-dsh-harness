import { spawn } from 'node:child_process'

/**
 * Spawn one binary with an argument array. Never a shell.
 * Resolves with the outcome (including timeout) instead of throwing, so the
 * caller can report a useful result to the model.
 */
export function runBinary(command, args, options = {}) {
  const {
    timeoutMs = 120000,
    stdin = null,
    cwd = null,
    maxOutput = 12000,
  } = options

  return new Promise((resolve, reject) => {
    let child
    try {
      child = spawn(command[0], [...command.slice(1), ...args], {
        cwd: cwd || undefined,
        stdio: [stdin == null ? 'ignore' : 'pipe', 'pipe', 'pipe'],
        env: process.env,
      })
    } catch (err) {
      reject(err)
      return
    }

    const started = Date.now()
    let stdout = ''
    let stderr = ''
    let truncated = false
    let settled = false

    const finish = (value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ ...value, duration_ms: Date.now() - started, truncated })
    }

    const timer = setTimeout(() => {
      if (settled) return
      child.kill('SIGKILL')
      finish({ exit: null, stdout, stderr, timed_out: true })
    }, timeoutMs)

    child.stdout.on('data', (chunk) => {
      if (stdout.length < maxOutput) {
        stdout += chunk.toString()
        if (stdout.length > maxOutput) {
          stdout = stdout.slice(0, maxOutput)
          truncated = true
        }
      } else {
        truncated = true
      }
    })
    child.stderr.on('data', (chunk) => {
      if (stderr.length < maxOutput) {
        stderr += chunk.toString()
        if (stderr.length > maxOutput) {
          stderr = stderr.slice(0, maxOutput)
          truncated = true
        }
      } else {
        truncated = true
      }
    })
    child.on('error', (err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(err)
    })
    child.on('close', (code, signal) => {
      finish({ exit: code, signal: signal || null, stdout, stderr, timed_out: false })
    })
    if (stdin != null && child.stdin) {
      child.stdin.end(stdin)
    }
  })
}
