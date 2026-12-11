// Host adapter: batch port of the DeepSeek harness conversation assembler
// (packages/client/ui-conversation/src/client/conversation/assembler.ts),
// restricted to the replaceWindow path — this app has no live event stream,
// so every window change (initial page, loadOlder prepend) replays the whole
// loaded window exactly as the original's replaceWindow does: clear Contexts,
// rebuild the Location index, match every entry in seq order, replay
// dependencies, then build target nodes. The incremental paths (append,
// settleAssistant, pending matches, group targets, location-data phases) are
// not ported: no trajectory Definition implements buildLocationData, the
// trajectory view Definition has no group Definition, and there are no
// transient entries in a window fetched through session/page. Function bodies
// below follow the original line for line where they overlap.
import type {
  ConversationContextReader, ConversationLocation, ConversationLocationData,
  ConversationLocationDataScope, ConversationMatch, ConversationMatchResult,
  ConversationNodeContext, ConversationNodeDefinition, ConversationPreviousContext,
  ConversationStartMatch, ConversationViewNode,
} from '../trajectory/contract/conversation.d.ts'
import type {
  SessionEventLikeEntry,
} from '../trajectory/contract/services.d.ts'
import { ConversationLocationIndex } from './location-index.ts'

interface Dependency {
  readonly kind: string
  readonly key: string | undefined
  readonly revision: number | undefined
  readonly windowGap: boolean
}

interface InternalContext {
  readonly key: string
  readonly kind: string
  readonly id: string
  readonly definition: ConversationNodeDefinition
  startSeq: number | undefined
  start: ConversationStartMatch | undefined
  matches: ConversationMatch[]
  state: unknown
  revision: number
  readonly current: Map<string, ConversationViewNode | null>
  readonly locationData: Record<ConversationLocationDataScope, ConversationLocationData | null>
  dependencies: Map<string, Dependency>
}

function emptyLocationData(): Record<ConversationLocationDataScope, ConversationLocationData | null> {
  return { step: null, turn: null }
}

function startSeq(context: InternalContext): number | undefined {
  return context.startSeq
}

function insertionIndex(contexts: readonly InternalContext[], seq: number): number {
  let low = 0
  let high = contexts.length
  while (low < high) {
    const middle = low + Math.floor((high - low) / 2)
    const candidate = contexts[middle]
    if (candidate !== undefined && (candidate.startSeq as number) < seq) low = middle + 1
    else high = middle
  }
  return low
}

function contextSnapshot<State>(context: InternalContext): ConversationNodeContext<State> {
  return {
    key: context.key,
    kind: context.kind,
    id: context.id,
    matches: context.matches,
    start: context.start,
    state: context.state as State | undefined,
    current: context.current,
  }
}

function conversationMatch(
  input: SessionEventLikeEntry,
  role: ConversationMatch['role'],
  location: ConversationMatch['location'],
): ConversationMatch {
  return { event: input.event, role, location }
}

function requireState(
  definition: ConversationNodeDefinition,
  phase: 'start' | 'update',
  state: unknown,
): unknown {
  if (state === undefined) {
    throw new Error(`conversation Definition "${definition.kind}" returned undefined from ${phase}()`)
  }
  return state
}

/* verbatim from packages/client/ui-conversation/src/client/contract/conversation.ts */
export function conversationContextKey(kind: string, id: string): string {
  return `${kind.length}:${kind}${id}`
}

/**
 * Batch Conversation assembler for one Session window: the replaceWindow
 * subset of ConversationNodeAssembler, driven by the host's session/page
 * paging instead of the live Session event source.
 */
export class TrajectoryAssembler {
  private readonly contexts = new Map<string, InternalContext>()
  private readonly contextsByKind = new Map<string, InternalContext[]>()
  private readonly contextsBySeq = new Map<number, InternalContext[]>()
  private readonly contextsByTarget = new Map<string, Set<InternalContext>>()
  private readonly dependents = new Map<string, Set<InternalContext>>()
  private readonly revised = new Set<InternalContext>()
  private readonly locationIndex = new ConversationLocationIndex()
  private readonly matchedDefinitions: ConversationNodeDefinition[] = []
  private readonly matchedResults: ConversationMatchResult[] = []
  private hasMore = false

  constructor(private readonly definitions: readonly ConversationNodeDefinition[]) {}

  /**
   * Replace the complete loaded window, exactly as the original
   * assembler.replaceWindow does.
   * @param entries - complete contiguous window.
   * @param hasMore - whether older history remains outside the window.
   * @returns the built Trajectory view nodes and the timeline snapshot.
   */
  replaceWindow(
    entries: readonly SessionEventLikeEntry[],
    hasMore: boolean,
  ): { nodes: ConversationViewNode[]; timeline: ReturnType<ConversationLocationIndex['snapshot']> } {
    this.contexts.clear()
    this.contextsByKind.clear()
    this.contextsBySeq.clear()
    this.contextsByTarget.clear()
    this.revised.clear()
    this.dependents.clear()
    this.hasMore = hasMore
    const sorted = [...entries].sort((left, right) => left.event.seq - right.event.seq)
    this.locationIndex.rebuild(sorted)
    for (const entry of sorted) this.matchInput(entry)
    this.replayDependencies()
    this.revised.clear()
    return {
      nodes: this.buildTargetNodes('trajectory', this.contextsByTarget.get('trajectory')),
      timeline: this.locationIndex.snapshot(),
    }
  }

  private matchInput(input: SessionEventLikeEntry): void {
    this.dispatchInput(input, this.acceptMatch)
  }

  private dispatchInput(
    input: SessionEventLikeEntry,
    accept: (
      definition: ConversationNodeDefinition,
      id: string,
      match: ConversationMatch,
    ) => void,
  ): void {
    const event = input.event
    let startMatch: ConversationMatch | undefined
    let updateMatch: ConversationMatch | undefined
    let location: ConversationMatch['location'] | undefined
    const matchFor = (role: ConversationMatch['role']): ConversationMatch => {
      location ??= this.locationIndex.locationOf(event)
      return role === 'start'
        ? startMatch ??= conversationMatch(input, role, location)
        : updateMatch ??= conversationMatch(input, role, location)
    }
    const definitions = this.matchedDefinitions
    const results = this.matchedResults
    definitions.length = 0
    results.length = 0
    for (const definition of this.definitions) {
      const result = definition.match(event)
      if (result === null) continue
      definitions.push(definition)
      results.push(result)
    }
    // Claims are resolved before any acceptance, so the outcome does not depend on registration order.
    let claims: Map<string, string> | undefined
    for (let index = 0; index < results.length; index++) {
      if ((results[index] as ConversationMatchResult).exclusive !== true) continue
      const definition = definitions[index] as ConversationNodeDefinition
      const target = definition.target
      if (target === undefined) {
        throw new Error(`conversation Definition "${definition.kind}" claims ${event.type} at seq ${String(event.seq)} without a target`)
      }
      const claimant = claims?.get(target)
      if (claimant !== undefined) {
        throw new Error(`conversation Definitions "${claimant}" and "${definition.kind}" both claim ${event.type} at seq ${String(event.seq)} on target "${target}"`)
      }
      (claims ??= new Map()).set(target, definition.kind)
    }
    for (let index = 0; index < results.length; index++) {
      const definition = definitions[index] as ConversationNodeDefinition
      const result = results[index] as ConversationMatchResult
      const target = definition.target
      if (target !== undefined && result.exclusive !== true && claims?.has(target) === true) continue
      accept.call(this, definition, result.id, matchFor(result.role))
    }
  }

  private createContext(
    definition: ConversationNodeDefinition,
    id: string,
    key: string,
  ): InternalContext {
    const context: InternalContext = {
      key,
      kind: definition.kind,
      id,
      definition,
      startSeq: undefined,
      start: undefined,
      matches: [],
      state: undefined,
      revision: 0,
      current: new Map(),
      locationData: emptyLocationData(),
      dependencies: new Map(),
    }
    this.contexts.set(key, context)
    this.indexTargetContext(context)
    return context
  }

  private acceptMatch(
    definition: ConversationNodeDefinition,
    id: string,
    match: ConversationMatch,
  ): void {
    const latest = this.contextsByKind.get(definition.kind)?.at(-1)
    const key = latest?.id === id ? latest.key : conversationContextKey(definition.kind, id)
    let context = this.contexts.get(key)
    context ??= this.createContext(definition, id, key)
    const starting = match.role === 'start' && context.start === undefined
    const previous = context.matches.at(-1)
    if (previous !== undefined && previous.event.seq >= match.event.seq) {
      throw new Error(`conversation Context ${key} received non-appended Match ${match.event.seq}`)
    }
    if (starting && context.matches.length > 0) {
      throw new Error(`conversation Context ${key} received an update before its start Match`)
    }
    context.matches.push(match)
    if (starting) {
      context.startSeq = match.event.seq
      context.start = match
      this.indexStartedContext(context)
    }
    let owners = this.contextsBySeq.get(match.event.seq)
    if (owners === undefined) {
      owners = []
      this.contextsBySeq.set(match.event.seq, owners)
    }
    owners.push(context)

    if (starting) {
      this.replayContext(context)
    } else if (context.state !== undefined) {
      const typed = contextSnapshot(context) as ConversationNodeContext & { readonly state: unknown }
      context.state = requireState(definition, 'update', definition.update(typed, match))
      context.revision++
      this.revised.add(context)
    }
  }

  private replayContext(context: InternalContext): void {
    const start = context.start
    if (start === undefined) {
      context.state = undefined
      return
    }
    if (context.matches[0] !== start) {
      throw new Error(`conversation Context ${context.key} received an update before its start Match`)
    }
    const dependencies = new Map<string, Dependency>()
    const reader = this.readerFor(start.event.seq, dependencies)
    context.state = undefined
    context.state = requireState(
      context.definition,
      'start',
      context.definition.start(contextSnapshot(context), start, reader),
    )
    this.replaceDependencies(context, dependencies)
    for (let index = 1; index < context.matches.length; index++) {
      const match = context.matches[index]
      if (match === undefined) continue
      const typed = contextSnapshot(context) as ConversationNodeContext & { readonly state: unknown }
      context.state = requireState(
        context.definition,
        'update',
        context.definition.update(typed, match),
      )
    }
    context.revision++
    this.revised.add(context)
  }

  private indexTargetContext(context: InternalContext): void {
    const target = context.definition.target
    if (target === undefined) return
    const contexts = this.contextsByTarget.get(target) ?? new Set<InternalContext>()
    contexts.add(context)
    this.contextsByTarget.set(target, contexts)
  }

  private replaceDependencies(context: InternalContext, dependencies: Map<string, Dependency>): void {
    for (const dependency of context.dependencies.values()) {
      if (dependency.key === undefined) continue
      const current = this.dependents.get(dependency.key)
      current?.delete(context)
      if (current?.size === 0) this.dependents.delete(dependency.key)
    }
    context.dependencies = dependencies
    for (const dependency of dependencies.values()) {
      if (dependency.key === undefined) continue
      const current = this.dependents.get(dependency.key) ?? new Set()
      current.add(context)
      this.dependents.set(dependency.key, current)
    }
  }

  private readerFor(
    beforeSeq: number,
    dependencies: Map<string, Dependency>,
  ): ConversationContextReader {
    return {
      previous: <State>(kind: string): ConversationPreviousContext<State> | undefined => {
        const predecessor = this.previousContext(kind, beforeSeq)
        dependencies.set(kind, {
          kind,
          key: predecessor?.key,
          revision: predecessor?.revision,
          windowGap: predecessor === undefined && this.hasMore,
        })
        if (predecessor?.state === undefined) return undefined
        const seq = startSeq(predecessor)
        if (seq === undefined) return undefined
        return {
          key: predecessor.key,
          kind: predecessor.kind,
          id: predecessor.id,
          startSeq: seq,
          state: predecessor.state as Readonly<State>,
          matches: predecessor.matches,
        }
      },
    }
  }

  private previousContext(kind: string, beforeSeq: number): InternalContext | undefined {
    const candidates = this.contextsByKind.get(kind) ?? []
    const indexBefore = insertionIndex(candidates, beforeSeq)
    for (let index = indexBefore - 1; index >= 0; index--) {
      const candidate = candidates[index]
      if (candidate?.state !== undefined) return candidate
    }
    return undefined
  }

  /** Insert one newly discovered start into its Definition's ordered predecessor index. */
  private indexStartedContext(context: InternalContext): void {
    const seq = context.startSeq
    if (seq === undefined) return
    const candidates = this.contextsByKind.get(context.kind) ?? []
    const previous = candidates.at(-1)
    if (previous === undefined || (previous.startSeq as number) < seq) candidates.push(context)
    else candidates.splice(insertionIndex(candidates, seq), 0, context)
    this.contextsByKind.set(context.kind, candidates)
  }

  private replayDependencies(): boolean {
    let replayed = false
    const ordered = [...this.contexts.values()]
      .filter(context => startSeq(context) !== undefined)
      .sort((left, right) => (startSeq(left) as number) - (startSeq(right) as number))
    for (const context of ordered) {
      if (context.state === undefined || context.dependencies.size === 0) continue
      const before = startSeq(context)
      if (before === undefined) continue
      let changed = false
      for (const dependency of context.dependencies.values()) {
        const current = this.previousContext(dependency.kind, before)
        const windowGap = current === undefined && this.hasMore
        if (current?.key !== dependency.key
          || current?.revision !== dependency.revision
          || windowGap !== dependency.windowGap) {
          changed = true
          break
        }
      }
      if (changed) {
        this.replayContext(context)
        replayed = true
      }
    }
    return replayed
  }

  private buildNode(context: InternalContext, target: string): ConversationViewNode | null {
    if (context.definition.target !== target || context.definition.buildViewNode === undefined) return null
    const node = context.definition.buildViewNode(contextSnapshot(context))
    if (node === null) return null
    if (node.key !== context.key) {
      throw new Error(`conversation Definition "${context.kind}" returned unstable key "${node.key}"; expected "${context.key}"`)
    }
    if (node.target !== target) {
      throw new Error(`conversation Definition "${context.kind}" returned target "${node.target}" while building "${target}"`)
    }
    return node
  }

  private buildTargetNodes(
    target: string,
    contexts: Iterable<InternalContext> | undefined,
  ): ConversationViewNode[] {
    const nodes: ConversationViewNode[] = []
    for (const context of contexts ?? []) {
      const node = this.buildNode(context, target)
      context.current.set(target, node)
      if (node !== null) nodes.push(node)
    }
    return nodes
  }
}
