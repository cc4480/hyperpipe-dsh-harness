import { sanitizeName } from "./naming";
import type { CallContext, RegistryProblem, ToolDescriptor, ToolSource } from "./types";

export class ToolRegistry {
  private readonly sources = new Map<string, ToolSource>();
  private tools = new Map<string, ToolDescriptor>();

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
    for (const source of this.sources.values()) {
      let listed: ToolDescriptor[];
      try {
        listed = await source.list();
      } catch (err) {
        problems.push({ source: source.name, message: errorMessage(err) });
        continue;
      }
      const seen = new Map<string, string>(); // sanitized name -> original name
      const entries: ToolDescriptor[] = [];
      let collision: string | undefined;
      for (const d of listed) {
        const original = d.originalName;
        const name = sanitizeName(original);
        const prior = seen.get(name);
        if (prior !== undefined) {
          collision = `tools "${prior}" and "${original}" both sanitize to "${name}"`;
          break;
        }
        seen.set(name, original);
        entries.push({ ...d, source: source.name, name, path: `${source.name}.${name}` });
      }
      if (collision !== undefined) {
        problems.push({ source: source.name, message: collision });
        continue;
      }
      for (const e of entries) next.set(e.path, e);
    }
    this.tools = next;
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
    const source = this.sources.get(d.source);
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
