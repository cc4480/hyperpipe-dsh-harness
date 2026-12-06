/**
 * Path resolution shared by the hashline tools.
 * @module @deepseek-ai/dsh-tool-fs-hashline/paths
 */

import { isAbsolute } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { FsError } from '@deepseek-ai/dsh-fs'
import type { FsInfo, FsTarget } from '@deepseek-ai/dsh-fs'
import { ToolArgsError } from '@deepseek-ai/dsh-tools'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-working-directory'

/**
 * Resolve a model-supplied path. Relative paths resolve against the agent's
 * working directory, the same directory `pc_search_files` reports paths from.
 * @param ctx - the plugin context.
 * @param path - absolute or working-directory-relative path.
 * @param exec - the tool execution; supplies the agent and abort signal.
 * @returns the resolved filesystem target.
 * @throws ToolArgsError when `path` is blank.
 */
export async function resolveToolPath(ctx: Context, path: string, exec: ToolExecution): Promise<FsTarget> {
  if (path.trim().length === 0) throw new ToolArgsError(['path must be a non-empty string'])
  if (isAbsolute(path)) return ctx.fs.resolve(path, { signal: exec.signal })
  const cwd = exec.agent === undefined
    ? process.cwd()
    : await ctx.workingDirectory.ensure(exec.agent, exec.signal)
  return ctx.fs.resolve(path, { cwd, signal: exec.signal })
}

/**
 * Stat a target that must be an existing regular file, recording an absent observation otherwise.
 * @param ctx - the plugin context.
 * @param target - the resolved target.
 * @param exec - the tool execution.
 * @returns the file's info.
 * @throws FsError `FS_NOT_FOUND` or `FS_NOT_REGULAR_FILE`.
 */
export async function statRegularFile(ctx: Context, target: FsTarget, exec: ToolExecution): Promise<FsInfo> {
  const info = await ctx.fs.stat(target, exec.signal)
  if (info === undefined) {
    ctx.emit('fs/observed', target, { kind: 'absent' }, exec)
    throw new FsError(`The path ${target.displayPath} does not exist. Please provide a valid path.`, 'FS_NOT_FOUND')
  }
  if (info.type !== 'file') {
    throw new FsError(`The path ${target.displayPath} is not a regular file.`, 'FS_NOT_REGULAR_FILE')
  }
  return info
}
