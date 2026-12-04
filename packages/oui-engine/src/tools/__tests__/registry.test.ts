import { describe, expect, it } from "vitest";
import { ToolRegistry } from "../registry";
import type { CallContext, ToolDescriptor, ToolSource } from "../types";

function desc(source: string, originalName: string): ToolDescriptor {
  return {
    source,
    name: originalName,
    originalName,
    path: `${source}.${originalName}`,
    description: "",
    inputSchema: {},
    readOnly: true,
    sideEffects: false,
    network: false,
  };
}

function fake(
  name: string,
  tools: string[],
  calls: Array<{ tool: string; args: Record<string, unknown> }> = [],
): ToolSource {
  return {
    name,
    kind: "binary",
    list: async () => tools.map((t) => desc(name, t)),
    call: async (tool, args) => {
      calls.push({ tool, args });
      return { ok: true };
    },
  };
}

const ctx: CallContext = { signal: new AbortController().signal, runId: "r1", roots: ["/tmp/x"] };

describe("ToolRegistry", () => {
  it("lists tools with sanitized names and paths", async () => {
    const reg = new ToolRegistry();
    reg.add(fake("gh", ["list-pull.requests"]));
    expect(await reg.refresh()).toEqual([]);
    const d = reg.get("gh.list_pull_requests");
    expect(d?.originalName).toBe("list-pull.requests");
    expect(reg.list()).toHaveLength(1);
  });

  it("rejects two tools that collide after sanitizing", async () => {
    const reg = new ToolRegistry();
    reg.add(fake("gh", ["a-b", "a.b"]));
    const problems = await reg.refresh();
    expect(problems).toHaveLength(1);
    expect(problems[0]?.source).toBe("gh");
    expect(problems[0]?.message).toContain("a-b");
    expect(problems[0]?.message).toContain("a.b");
    expect(reg.list()).toEqual([]);
  });

  it("refresh records a throwing source as a problem and keeps the others", async () => {
    const reg = new ToolRegistry();
    reg.add({
      name: "bad",
      kind: "mcp",
      list: async () => {
        throw new Error("boom");
      },
      call: async () => null,
    });
    reg.add(fake("good", ["t"]));
    const problems = await reg.refresh();
    expect(problems).toEqual([{ source: "bad", message: expect.stringContaining("boom") }]);
    expect(reg.list().map((d) => d.path)).toEqual(["good.t"]);
  });

  it("records a source with malformed descriptors as a problem and keeps the others", async () => {
    const reg = new ToolRegistry();
    for (const bad of [undefined, 42]) {
      reg.add({
        name: `bad${String(bad)}`,
        kind: "mcp",
        list: async () => [{ ...desc("x", "t"), originalName: bad } as unknown as ToolDescriptor],
        call: async () => null,
      });
    }
    reg.add(fake("good", ["t"]));
    const problems = await reg.refresh();
    expect(problems.map((p) => p.source)).toEqual(["badundefined", "bad42"]);
    expect(reg.list().map((d) => d.path)).toEqual(["good.t"]);
  });

  it("sanitizes hyphenated source names into identifiers and routes calls", async () => {
    const calls: Array<{ tool: string; args: Record<string, unknown> }> = [];
    const reg = new ToolRegistry();
    reg.add(fake("cli-bridge", ["echo"], calls));
    expect(await reg.refresh()).toEqual([]);
    const d = reg.get("cli_bridge.echo");
    expect(d?.source).toBe("cli_bridge");
    expect(d?.path).toBe("cli_bridge.echo");
    await reg.call("cli_bridge.echo", {}, ctx);
    expect(calls).toEqual([{ tool: "echo", args: {} }]);
  });

  it("rejects sources whose ids collide, naming both raw names", async () => {
    const reg = new ToolRegistry();
    reg.add(fake("cli-bridge", ["a"]));
    reg.add(fake("cli_bridge", ["b"]));
    const problems = await reg.refresh();
    expect(problems.map((p) => p.source).sort()).toEqual(["cli-bridge", "cli_bridge"]);
    for (const p of problems) {
      expect(p.message).toContain("cli-bridge");
      expect(p.message).toContain("cli_bridge");
    }
    expect(reg.list()).toEqual([]);
  });

  it("rejects a source whose id is a reserved sandbox global", async () => {
    const reg = new ToolRegistry();
    reg.add(fake("console", ["log"]));
    reg.add(fake("good", ["t"]));
    const problems = await reg.refresh();
    expect(problems).toHaveLength(1);
    expect(problems[0]?.source).toBe("console");
    expect(reg.list().map((d) => d.path)).toEqual(["good.t"]);
  });

  it('call routes "src.tool" to the source with the original tool name', async () => {
    const calls: Array<{ tool: string; args: Record<string, unknown> }> = [];
    const reg = new ToolRegistry();
    reg.add(fake("src", ["my-tool"], calls));
    await reg.refresh();
    await reg.call("src.my_tool", { x: 1 }, ctx);
    expect(calls).toEqual([{ tool: "my-tool", args: { x: 1 } }]);
  });

  it("call throws for an unknown path", async () => {
    const reg = new ToolRegistry();
    await expect(reg.call("nope.x", {}, ctx)).rejects.toThrow(/nope\.x/);
  });

  it("close closes every source that supports it", async () => {
    let closed = 0;
    const reg = new ToolRegistry();
    reg.add({ ...fake("a", []), close: async () => void closed++ });
    reg.add(fake("b", []));
    await reg.close();
    expect(closed).toBe(1);
  });
});
