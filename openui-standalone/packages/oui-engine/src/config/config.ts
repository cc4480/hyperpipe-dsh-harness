import { chmod, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { OuiPaths } from "./paths";

const sourcePolicy = z.enum(["allow", "deny"]);

const mcpSource = z.object({
  name: z.string().min(1),
  targets: z.record(z.string(), z.array(z.string())).optional(),
  transport: z.enum(["stdio", "streamable-http"]),
  command: z.string().optional(),
  args: z.array(z.string()).optional(),
  cwd: z.string().optional(),
  env: z.record(z.string(), z.string()).optional(),
  url: z.string().optional(),
  headers: z.record(z.string(), z.string()).optional(),
  enabled: z.boolean(),
  startupTimeoutMs: z.number().int().positive().default(30_000),
  toolLoading: z.enum(["eager", "on-demand"]).default("eager"),
  network: z.boolean().default(false),
  readWrite: z.array(z.string()).default([]),
  sandbox: z.boolean().default(true),
});

const ouiConfig = z.object({
  version: z.literal(1),
  workspace: z.string().optional(),
  folders: z.array(z.string()).default([]),
  mcp: z.array(mcpSource).default([]),
  policy: z.record(z.string(), sourcePolicy).default({}),
  unsandboxed: z.array(z.string()).default([]),
});

export type SourcePolicy = z.infer<typeof sourcePolicy>;
export type McpSourceConfig = z.infer<typeof mcpSource>;
export type OuiConfig = z.infer<typeof ouiConfig>;

const configFile = (paths: OuiPaths) => join(paths.config, "config.json");

export async function loadConfig(paths: OuiPaths): Promise<OuiConfig> {
  const file = configFile(paths);
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return ouiConfig.parse({ version: 1 });
    }
    throw err;
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid config ${file}: ${(err as Error).message}`);
  }
  const parsed = ouiConfig.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid config ${file}: ${issues}`);
  }
  return parsed.data;
}

export async function saveConfig(paths: OuiPaths, config: OuiConfig): Promise<void> {
  const file = configFile(paths);
  const valid = ouiConfig.parse(config);
  await mkdir(paths.config, { recursive: true });
  const tmp = `${file}.tmp`;
  await writeFile(tmp, `${JSON.stringify(valid, null, 2)}\n`, { mode: 0o600 });
  await chmod(tmp, 0o600);
  await rename(tmp, file);
}
