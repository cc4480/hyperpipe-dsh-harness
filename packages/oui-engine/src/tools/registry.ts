import { sanitizeName } from "./naming";
import type { CallContext, RegistryProblem, ToolDescriptor, ToolSource } from "./types";

const RESERVED_SOURCE_IDS = new Set(["search", "describe", "console", "SearchHit"]);

export class ToolRegistry {
  private readonly sources = new Map<string, ToolSource>();
  private tools = new Map<string, ToolDescriptor>();
  private owners = new Map<string, ToolSource>(); // path -> source

  add(source: ToolSource): void {
    if (this.sources.has(source.name)) {
      throw new Error(`tool source already registered: ${source.name}`);
    }
    this.sources.set(source.name, source);
  }

  /** Re-lists every source. A failing source becomes a problem; the others are kept. */
  async refresh(): Promise<RegistryProblem[]> {
    const problems: RegistryProblem[] = [];
    const next = new Map<string, ToolDescriptor>();
    const nextOwners = new Map<string, ToolSource>();
    const byId = new Map<string, ToolSource[]>();
    for (const source of this.sources.values()) {
      const id = sanitizeName(source.name);
      byId.set(id, [...(byId.get(id) ?? []), source]);
    }
    for (const source of this.sources.values()) {
      const sourceId = sanitizeName(source.name);
      const group = byId.get(sourceId) ?? [];
      if (group.length > 1) {
        const names = group.map((g) => `"${g.name}"`).join(" and ");
        problems.push({
          source: source.name,
          message: `sources ${names} both sanitize to "${sourceId}"`,
        });
        continue;
      }
      if (RESERVED_SOURCE_IDS.has(sourceId)) {
        problems.push({
          source: source.name,
          message: `source id "${sourceId}" is reserved for a sandbox global`,
        });
        continue;
      }
      const entries: ToolDescriptor[] = [];
      try {
        const listed = await source.list();
        const seen = new Map<string, string>(); // sanitized name -> original name
        for (const d of listed) {
          const original = d.originalName;
          if (typeof original !== "string") {
            throw new Error(`malformed tool descriptor: originalName is ${typeof original}`);
          }
          const name = sanitizeName(original);
          const prior = seen.get(name);
          if (prior !== undefined) {
            throw new Error(`tools "${prior}" and "${original}" both sanitize to "${name}"`);
          }
          seen.set(name, original);
          entries.push({ ...d, source: sourceId, name, path: `${sourceId}.${name}` });
        }
      } catch (err) {
        problems.push({ source: source.name, message: errorMessage(err) });
        continue;
      }
      for (const e of entries) {
        next.set(e.path, e);
        nextOwners.set(e.path, source);
      }
    }
    this.tools = next;
    this.owners = nextOwners;
    return problems;
  }

  list(): ToolDescriptor[] {
    return [...this.tools.values()];
  }

  get(path: string): ToolDescriptor | undefined {
    return this.tools.get(path);
  }

  async call(path: string, args: Record<string, unknown>, ctx: CallContext): Promise<unknown> {
    const d = this.tools.get(path);
    if (!d) throw new Error(`unknown tool: ${path}`);
    const source = this.owners.get(path);
    if (!source) throw new Error(`unknown tool source: ${d.source}`);
    return source.call(d.originalName, args, ctx);
  }

  async close(): Promise<void> {
    await Promise.allSettled([...this.sources.values()].map((s) => s.close?.()));
  }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
