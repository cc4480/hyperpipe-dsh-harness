/**
 * Fast syntax diagnostics returned inside an edit result, so a broken edit is
 * caught without another model turn.
 * @module @deepseek-ai/dsh-tool-fs-hashline/diagnostics
 */

import { extname } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-subprocess'

/** Python program reading source on stdin and printing `LINE\tMESSAGE` for a SyntaxError. */
const PYTHON_CHECK = [
  'import ast,sys',
  'try: ast.parse(sys.stdin.read())',
  'except SyntaxError as e: print(f"{e.lineno}\\t{e.msg}")',
].join('\n')

/** Options for {@link quickDiagnostics}. */
export interface DiagnosticsOptions {
  /** Caller cancellation. */
  signal: AbortSignal
  /** Directory the checker process runs in. */
  cwd: string
  /** Budget in ms; a check that exceeds it reports nothing. */
  timeoutMs: number
}

async function pythonDiagnostics(ctx: Context, content: string, options: DiagnosticsOptions): Promise<string[]> {
  const signal = AbortSignal.any([options.signal, AbortSignal.timeout(options.timeoutMs)])
  let output: string
  try {
    const handle = await ctx.subprocess.spawn({
      argv: ['python3', '-I', '-c', PYTHON_CHECK],
      cwd: options.cwd,
      stdio: { stdin: { data: content }, stdout: { maxBytes: 64 * 1024 }, stderr: { maxBytes: 16 * 1024 } },
      graceMs: 100,
      signal,
    })
    const outcome = await handle.done
    if (outcome.exitCode !== 0 || signal.aborted) return []
    output = handle.collected.stdout?.readFrom(0).text ?? ''
  } catch (error: unknown) {
    // A missing python3, a timeout or a spawn failure means no diagnostics, never a failed edit.
    void error
    return []
  }
  const [line, message] = output.trim().split('\t')
  return line === undefined || line.length === 0 ? [] : [`SyntaxError line ${line}: ${message ?? ''}`]
}

/**
 * Syntax-check new file content by its suffix: `.py` through `python3 -I`,
 * `.json` in process; other suffixes report nothing.
 * @param ctx - the plugin context; Python runs through `ctx.subprocess`.
 * @param displayPath - the file path, used for its suffix.
 * @param content - the new file content.
 * @param options - cancellation, working directory and time budget.
 * @returns diagnostic lines, empty when the content parses or cannot be checked.
 */
export async function quickDiagnostics(ctx: Context, displayPath: string, content: string, options: DiagnosticsOptions): Promise<string[]> {
  switch (extname(displayPath).toLowerCase()) {
    case '.py':
      return pythonDiagnostics(ctx, content, options)
    case '.json':
      try {
        JSON.parse(content)
        return []
      } catch (error: unknown) {
        return [`SyntaxError: ${(error as Error).message}`]
      }
    default:
      return []
  }
}
