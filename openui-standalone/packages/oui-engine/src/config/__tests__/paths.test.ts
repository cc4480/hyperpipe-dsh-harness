import { describe, expect, it } from "vitest";
import { resolvePaths } from "../paths";

describe("resolvePaths", () => {
  it("uses XDG dirs on linux", () => {
    const p = resolvePaths({ XDG_CONFIG_HOME: "/x/c", XDG_DATA_HOME: "/x/d" }, "linux", "/home/u");
    expect(p.config).toBe("/x/c/oui");
    expect(p.data).toBe("/x/d/oui");
    expect(p.db).toBe("/x/d/oui/oui.db");
    expect(p.binaries).toBe("/x/c/oui/binaries");
    expect(p.skills).toBe("/x/d/oui/skills");
  });

  it("falls back to ~/.config and ~/.local/share", () => {
    const p = resolvePaths({}, "linux", "/home/u");
    expect(p.config).toBe("/home/u/.config/oui");
    expect(p.data).toBe("/home/u/.local/share/oui");
  });

  it("uses Application Support on darwin", () => {
    const p = resolvePaths({}, "darwin", "/Users/u");
    expect(p.config).toBe("/Users/u/Library/Application Support/oui");
    expect(p.data).toBe(p.config);
  });

  it('workspace defaults to "<home>/OpenUI Workspace" and OUI_WORKSPACE overrides it', () => {
    expect(resolvePaths({}, "linux", "/home/u").workspace).toBe("/home/u/OpenUI Workspace");
    expect(resolvePaths({ OUI_WORKSPACE: "/w" }, "linux", "/home/u").workspace).toBe("/w");
  });

  it("puts engagements in <config>/engagements and the audit log at <data>/scope-audit.jsonl", () => {
    const p = resolvePaths({ XDG_CONFIG_HOME: "/x/c", XDG_DATA_HOME: "/x/d" }, "linux", "/h");
    expect(p.engagements).toBe("/x/c/oui/engagements");
    expect(p.scopeAudit).toBe("/x/d/oui/scope-audit.jsonl");
  });
});
