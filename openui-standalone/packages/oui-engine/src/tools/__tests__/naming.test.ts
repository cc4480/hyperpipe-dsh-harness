import { describe, expect, it } from "vitest";
import { flatName, sanitizeName } from "../naming";

describe("sanitizeName", () => {
  it("follows Cloudflare's rules", () => {
    expect(sanitizeName("list-pull.requests")).toBe("list_pull_requests");
    expect(sanitizeName("3d-render")).toBe("_3d_render");
    expect(sanitizeName("delete")).toBe("delete_");
    expect(sanitizeName("already_ok")).toBe("already_ok");
  });
  it("suffixes the extra reserved words", () => {
    for (const w of ["arguments", "eval", "undefined", "NaN", "Infinity"]) {
      expect(sanitizeName(w)).toBe(`${w}_`);
    }
  });
  it("handles the empty string", () => {
    expect(sanitizeName("")).toBe("_");
  });
});

describe("flatName", () => {
  it("joins source and tool with a double underscore", () => {
    expect(flatName("ffmpeg", "convert")).toBe("ffmpeg__convert");
  });
});
