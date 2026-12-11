import { describe, expect, it } from "vitest";
import { safeUrl } from "../utils/url";

describe("safeUrl", () => {
  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    " javascript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "\u0000javascript:alert(1)",
    "javascript :alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
  ])("rejects %j", (url) => {
    expect(safeUrl(url)).toBeUndefined();
  });

  it.each([
    ["https://example.com/a?b=c", "https://example.com/a?b=c"],
    ["  http://example.com  ", "http://example.com"],
    ["mailto:team@example.com", "mailto:team@example.com"],
    ["/docs/getting-started", "/docs/getting-started"],
    ["u", "u"],
  ])("keeps %j", (url, expected) => {
    expect(safeUrl(url)).toBe(expected);
  });

  it("rejects empty and non-string values", () => {
    for (const url of ["", "   ", undefined, null, 42, {}]) expect(safeUrl(url)).toBeUndefined();
  });
});
