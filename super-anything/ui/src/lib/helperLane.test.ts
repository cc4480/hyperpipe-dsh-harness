import { describe, expect, it } from "vitest";
import { cleanEmission, isHelperModel, wantsVisualKind } from "./helperLane";

describe("isHelperModel", () => {
  it("matches helper model on 8090", () => {
    expect(isHelperModel("helper-0.8b", "http://127.0.0.1:8090/v1")).toBe(true);
  });
  it("rejects other models and ports", () => {
    expect(isHelperModel("helper-0.8b", "http://127.0.0.1:3460/v1")).toBe(false);
    expect(isHelperModel("opencode/big-pickle", "http://127.0.0.1:8090/v1")).toBe(false);
    expect(isHelperModel("helper-0.8b", "https://api.deepseek.com/v1")).toBe(false);
  });
});

describe("cleanEmission", () => {
  it("strips javascript fences", () => {
    const out = cleanEmission("```javascript\nconst r = await x({});\nreturn \"ok\";\n```");
    expect(out).toContain("const r = await x({});");
    expect(out).not.toContain("```");
  });
  it("drops think preamble when answer follows", () => {
    const out = cleanEmission("<think>reasoning</think>\nroot = Col([t])");
    expect(out).toBe("root = Col([t])");
  });
  it("truncates looped repetition at second root", () => {
    const prog = 'root = Col([t])\nt = Title("A", "lg")';
    const out = cleanEmission(`${prog}\n${prog}`);
    expect(out).toBe(prog);
  });
  it("truncates repeated identical lines", () => {
    const line = 'chart = Chart("bar", [t], "x", ["n"])';
    const out = cleanEmission(`root = Col([c])\n${line}\n${line}\n${line}`);
    expect(out.split("\n")).toHaveLength(2);
  });
});

describe("wantsVisualKind", () => {
  it("detects chart and table intents", () => {
    expect(wantsVisualKind("show a bar chart of tools").chart).toBe(true);
    expect(wantsVisualKind("list them in a table").table).toBe(true);
    expect(wantsVisualKind("how much RAM is used")).toEqual({ chart: false, table: false });
  });
});
