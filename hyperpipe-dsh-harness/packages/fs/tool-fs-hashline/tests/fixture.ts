import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import AgentRegistry from '@deepseek-ai/dsh-agent'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { provideWorkingDirectoryFixture, unsupportedInbox, unsupportedModel } from '@deepseek-ai/dsh-agent-loop-testkit'
import { brandString } from '@deepseek-ai/dsh-brand'
import LocalFileSystem from '@deepseek-ai/dsh-fs-local'
import SandboxedFileSystem from '@deepseek-ai/dsh-fs-sandbox'
import type { ToolCallId } from '@deepseek-ai/dsh-llm'
import SandboxPolicy from '@deepseek-ai/dsh-sandbox-policy'
import { buildSessionHeader, SessionLogOffset, type SessionId } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import { Session as SessionClass } from '@deepseek-ai/dsh-session-store'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import LocalSubprocessRuntime from '@deepseek-ai/dsh-subprocess-local'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import { executeToolFixture } from '@deepseek-ai/dsh-tool-testkit'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { afterEach } from 'vitest'
import * as FsPolicy from '@deepseek-ai/dsh-fs-observation-policy'
import * as ToolFsHashline from '@deepseek-ai/dsh-tool-fs-hashline'

const contexts: Context[] = []
const roots: string[] = []
let callNumber = 0

afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true })
})

async function registerAgent(ctx: Context, cwd: string): Promise<Agent> {
  const id = brandString<SessionId>(`hashline-owner-${++callNumber}`)
  const scope = ctx.plugin(() => {})
  const session = SessionClass.fromData(
    new ArraySessionData({
      header: buildSessionHeader(id, { createdAt: 0, cwd, isSeeded: false }),
      inheritedEventCount: SessionLogOffset(0),
      events: [],
    }),
    { mode: 'create' },
  )
  const value: Agent = {
    id,
    options: {},
    session,
    model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {},
    steer: () => ({ outcome: Promise.resolve({ status: 'rejected' as const }) }),
    inject: () => {},
    cancel() {},
    runMaintenance: task => task(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await ctx.agents.register(value)
  return value
}

/** Options for {@link setup}. */
export interface SetupOptions {
  sandboxMode?: 'read-only' | 'workspace-write'
  /** Mount the read-before-edit observation policy. */
  observationPolicy?: boolean
}

/** A context with a local or sandboxed filesystem, subprocesses, and the hashline tools over a temp root. */
export async function setup(config: ToolFsHashline.Config = {}, options: SetupOptions = {}) {
  const root = await mkdtemp(join(tmpdir(), 'dsh-tool-fs-hashline-'))
  roots.push(root)
  const ctx = new Context()
  contexts.push(ctx)
  provideWorkingDirectoryFixture(ctx, root)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin(NativeToolRegistry)
  await ctx.plugin(AgentRegistry)
  await ctx.plugin(LocalSubprocessRuntime)
  if (options.sandboxMode === undefined) {
    await ctx.plugin(LocalFileSystem, { cwd: root })
  } else {
    await ctx.plugin(SandboxPolicy, { mode: options.sandboxMode, workspaceRoot: root })
    await ctx.plugin(SandboxedFileSystem, { cwd: root })
  }
  if (options.observationPolicy === true) await ctx.plugin(FsPolicy)
  await ctx.plugin(ToolFsHashline, config)
  const owner = await registerAgent(ctx, root)
  function call(name: string, args: unknown, options: { withoutAgent?: boolean } = {}) {
    return executeToolFixture(ctx, {
      signal: new AbortController().signal,
      callId: brandString<ToolCallId>(`hashline-${++callNumber}`),
      name,
      arguments: args,
      ...options.withoutAgent === true ? {} : { agent: owner },
    })
  }
  return { ctx, root, owner, call }
}

/** Concatenated text blocks of a tool result. */
export function text(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}
