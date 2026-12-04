import { describe, expect, it } from "vitest";
import type { ToolDescriptor } from "../../tools/types";
import { createIndex } from "../search";

function tool(source: string, name: string, description: string): ToolDescriptor {
  return {
    source,
    name,
    originalName: name,
    path: `${source}.${name}`,
    description,
    inputSchema: { type: "object" },
    readOnly: true,
    sideEffects: false,
    network: false,
  };
}

const tools = [
  tool("jq", "query", "Query JSON documents with a filter."),
  tool("ffmpeg", "convert", "Convert a video or audio file to another format."),
  tool("ffmpeg", "probe", "Inspect a media file."),
];

describe("createIndex", () => {
  it("ranks name and description matches above weaker ones", () => {
    const hits = createIndex(tools).search("convert video");
    expect(hits[0]?.path).toBe("ffmpeg.convert");
    expect(hits.map((h) => h.path)).not.toContain("jq.query");
    expect(hits[0]?.description).toBe("Convert a video or audio file to another format.");
    expect(hits[0]?.score).toBe(5);
  });

  it("matches source tokens and description tokens with different weights", () => {
    const hits = createIndex(tools).search("ffmpeg");
    expect(hits.map((h) => [h.path, h.score])).toEqual([
      ["ffmpeg.convert", 3],
      ["ffmpeg.probe", 3],
    ]);
    expect(createIndex(tools).search("json")[0]).toMatchObject({ path: "jq.query", score: 1 });
  });

  it("splits on underscores and non-alphanumerics, case-insensitively", () => {
    const idx = createIndex([tool("fs", "read_file", "Read.")]);
    expect(idx.search("FILE")[0]?.path).toBe("fs.read_file");
    expect(idx.search("read-file")[0]?.score).toBe(3 + 3 + 1);
  });

  it("defaults the limit to 10 and honours an explicit limit", () => {
    const many = Array.from({ length: 15 }, (_, i) => tool("s", `t${i}`, "common word"));
    const idx = createIndex(many);
    expect(idx.search("common")).toHaveLength(10);
    expect(idx.search("common", 3)).toHaveLength(3);
  });

  it("returns [] for an empty or punctuation-only query", () => {
    const idx = createIndex(tools);
    expect(idx.search("")).toEqual([]);
    expect(idx.search("  ,, ")).toEqual([]);
  });

  it("returns [] when nothing matches", () => {
    expect(createIndex(tools).search("zzz")).toEqual([]);
  });

  it("sorts ties by path", () => {
    const idx = createIndex([
      tool("b", "x", "same"),
      tool("a", "x", "same"),
      tool("c", "x", "same"),
    ]);
    expect(idx.search("same").map((h) => h.path)).toEqual(["a.x", "b.x", "c.x"]);
  });
});
