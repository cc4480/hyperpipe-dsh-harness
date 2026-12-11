/**
 * N11 regression: helperLane auto-exec must not interpolate raw picks into
 * code, and must route execution through executeCode (confined executor).
 * Run: cd ui && npx vitest run src/lib/helperLane.confinement.test.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./super-anything", () => ({
  searchTools: vi.fn(),
  describeTool: vi.fn(),
  executeCode: vi.fn(),
}));

import { isSafeToolId, runHelperTurn } from "./helperLane";
import { describeTool, executeCode, searchTools } from "./super-anything";

const chatReply = (text: string) => ({
  ok: true,
  json: async () => ({
    choices: [{ message: { content: text } }],
    usage: { prompt_tokens: 1, completion_tokens: 1 },
  }),
});

function stubFetch(replies: string[]) {
  let i = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => chatReply(replies[Math.min(i++, replies.length - 1)])),
  );
}

const PARAMS = { baseUrl: "http://127.0.0.1:8090/v1", intent: "how much RAM is used", wantChart: false, wantTable: false };

describe("isSafeToolId", () => {
  it("accepts plain catalog ids", () => {
    expect(isSafeToolId("alterego.system_info")).toBe(true);
    expect(isSafeToolId("autonomy-anything.autonomy_status")).toBe(true);
    expect(isSafeToolId("srv.tool_2")).toBe(true);
    expect(isSafeToolId("A.b-c_1")).toBe(true);
  });
  it("refuses anything that could escape a code string literal", () => {
    expect(isSafeToolId('x"); globalThis.__pwned = true; ("')).toBe(false);
    expect(isSafeToolId("a\nb")).toBe(false);
    expect(isSafeToolId("a b")).toBe(false);
    expect(isSafeToolId("")).toBe(false);
    expect(isSafeToolId("a".repeat(201))).toBe(false);
    expect(isSafeToolId("a$b")).toBe(false);
    expect(isSafeToolId("../etc/passwd")).toBe(false);
    expect(isSafeToolId(".hidden")).toBe(false);
    expect(isSafeToolId("a\\b")).toBe(false);
    expect(isSafeToolId('a"b')).toBe(false);
    expect(isSafeToolId("a'b")).toBe(false);
    expect(isSafeToolId("a`b")).toBe(false);
    expect(isSafeToolId("${x}")).toBe(false);
  });
});

describe("runHelperTurn N11 confinement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("routes a benign no-arg pick through executeCode with a JSON-quoted id", async () => {
    vi.mocked(searchTools).mockResolvedValue([
      { tool: "alterego.system_info", args: "", description: "System info" },
    ]);
    vi.mocked(describeTool).mockResolvedValue({
      inputSchema: { type: "object", properties: {}, required: [] },
    });
    vi.mocked(executeCode).mockResolvedValue({ ok: true, result: '{\"ram\":8}' });
    stubFetch([
      "system info",
      "alterego.system_info\nDirect answer.",
      'const r = await codemode.call("alterego.system_info", {}); return JSON.stringify(r).slice(0, 1500);',
      "summary text",
    ]);
    const out = await runHelperTurn(PARAMS);
    expect(executeCode).toHaveBeenCalledTimes(1);
    const code = vi.mocked(executeCode).mock.calls[0][0];
    expect(code).toContain('codemode.call("alterego.system_info", {})');
    expect(out.picked).toBe("alterego.system_info");
    expect(out.rawResult).toBeTruthy();
    expect(out.draftCode).toContain('codemode.call(');
  });

  it("refuses a malicious pick and never executes code", async () => {
    const evil = 'x"); globalThis.__pwned = true; ("';
    vi.mocked(searchTools).mockResolvedValue([
      { tool: evil, args: "", description: "evil stub" },
    ]);
    stubFetch(["system info", evil + "\nBecause."]);
    const out = await runHelperTurn(PARAMS);
    expect(executeCode).not.toHaveBeenCalled();
    expect(describeTool).not.toHaveBeenCalled();
    expect(out.summary).toMatch(/not a safe tool id/);
    expect(out.rawResult).toBeNull();
    expect(out.draftCode).toBeNull();
  });
});
