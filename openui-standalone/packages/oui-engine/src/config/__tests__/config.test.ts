import { access, mkdir, mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadConfig, saveConfig, type OuiConfig } from "../config";
import { resolvePaths } from "../paths";

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "oui-config-"));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const paths = () =>
  resolvePaths({ XDG_CONFIG_HOME: join(root, "c"), XDG_DATA_HOME: join(root, "d") }, "linux", root);

describe("config", () => {
  it("loadConfig returns defaults when the file is missing", async () => {
    expect(await loadConfig(paths())).toEqual({
      version: 1,
      folders: [],
      mcp: [],
      policy: {},
      unsandboxed: [],
    });
  });

  it("saveConfig writes mode 0o600 and loadConfig round-trips", async () => {
    const p = paths();
    const cfg: OuiConfig = {
      version: 1,
      workspace: "/w",
      folders: ["/a"],
      mcp: [
        {
          name: "s",
          transport: "stdio",
          command: "node",
          args: ["x"],
          enabled: true,
          startupTimeoutMs: 30_000,
          toolLoading: "eager",
          network: false,
          readWrite: [],
          sandbox: true,
        },
      ],
      policy: { "s.*": "deny" },
      unsandboxed: ["nmap"],
    };
    await saveConfig(p, cfg);
    const st = await stat(join(p.config, "config.json"));
    expect(st.mode & 0o777).toBe(0o600);
    expect(await loadConfig(p)).toEqual(cfg);
  });

  it("loadConfig rejects version 2 with a message naming the file", async () => {
    const p = paths();
    await mkdir(p.config, { recursive: true });
    const file = join(p.config, "config.json");
    await writeFile(file, JSON.stringify({ version: 2 }));
    await expect(loadConfig(p)).rejects.toThrow(file);
  });

  it("saveConfig forces mode 0o600 even when a stale looser config.json.tmp exists", async () => {
    const p = paths();
    await mkdir(p.config, { recursive: true });
    const tmp = join(p.config, "config.json.tmp");
    await writeFile(tmp, "stale", { mode: 0o644 });
    await saveConfig(p, await loadConfig(p));
    const st = await stat(join(p.config, "config.json"));
    expect(st.mode & 0o777).toBe(0o600);
    await expect(access(tmp)).rejects.toThrow();
  });
});
