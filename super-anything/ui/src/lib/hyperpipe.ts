/**
 * Server-side status of the HyperPipe layer, computed fresh on every call.
 *
 * Sources (all read-only, every read guarded):
 *   - <DSH_HOME>/profiles/<STUDIO_DSH_PROFILE>/cordis.patch.yml
 *       the studio profile's patch layer: the tool-binaries row (with its
 *       configured binaries) and the HyperPipe sandbox row.
 *   - the HyperPipe-MCP3 Python sidecar directory (worker + vendored modules).
 *   - bwrap on PATH.
 *
 * Nothing is cached and no raw YAML/config is ever returned: only the
 * whitelisted fields below leave this module, so credentials or other
 * profile settings cannot leak through this endpoint.
 */
import { constants as fsConstants, promises as fs } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, dirname, join, resolve } from "node:path";

const TOOL_BINARIES_PLUGIN = "@deepseek-ai/dsh-tool-binaries";
const SANDBOX_PLUGIN = "@deepseek-ai/dsh-hyperpipe-sandbox";
const DEFAULT_PROFILE = "studio";

/** Python files that make up the vendored HyperPipe-MCP3 sidecar. */
const MCP3_SIDECAR_FILES = [
  "hyperpipe_mcp3/__init__.py",
  "hyperpipe_mcp3/bridge.py",
  "hyperpipe_mcp3/context_mgr.py",
  "hyperpipe_mcp3/dag_executor.py",
  "hyperpipe_mcp3/harness.py",
  "hyperpipe_mcp3/hashline.py",
  "hyperpipe_mcp3/llm_client.py",
  "hyperpipe_mcp3/replay.py",
  "hyperpipe_mcp3/router.py",
  "hyperpipe_mcp3/sandbox_os.py",
  "hyperpipe_mcp3/speculator.py",
  "hyperpipe_worker.py",
] as const;

export interface HyperPipeBinaryStatus {
  name: string;
  path: string;
  exists: boolean;
  executable: boolean;
}

export interface HyperPipeStatus {
  generatedAt: string;
  /** The status read itself succeeded; layer readiness is in `summary`. */
  ok: true;
  profile: {
    name: string;
    patchPath: string;
    readable: boolean;
    parseError: string | null;
  };
  toolBinaries: {
    configured: boolean;
    rowId?: string;
    plugin?: string;
    binaries: HyperPipeBinaryStatus[];
  };
  sandbox: {
    configured: boolean;
    rowId?: string;
    plugin?: string;
    workerPath?: string;
    confinement?: string;
  };
  mcp3: {
    /** Every expected sidecar Python file exists. */
    present: boolean;
    root: string;
    files: Array<{ path: string; exists: boolean }>;
    missing: string[];
    /** Discovered harness entry command, if any. */
    entry?: string;
    entrySource?: string;
    workerEntry?: string;
  };
  bwrap: {
    /** The bwrap executable is installed and executable (not a confinement probe). */
    available: boolean;
    path?: string;
  };
  summary: {
    ready: number;
    total: number;
    layers: Array<{ name: string; ready: boolean }>;
  };
}

/* ------------------------------------------------------------------ */
/* Guarded filesystem helpers                                          */
/* ------------------------------------------------------------------ */

function errnoCode(error: unknown): string {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return typeof code === "string" ? code : "read-failed";
}

async function statSafe(path: string) {
  if (!path) return undefined;
  try {
    return await fs.stat(path);
  } catch {
    return undefined;
  }
}

async function isFile(path: string): Promise<boolean> {
  const stats = await statSafe(path);
  return Boolean(stats?.isFile());
}

async function isExecutableFile(path: string): Promise<boolean> {
  const stats = await statSafe(path);
  if (!stats?.isFile()) return false;
  try {
    await fs.access(path, fsConstants.X_OK);
    return true;
  } catch {
    return false;
  }
}

async function readTextFile(
  path: string,
): Promise<{ ok: true; text: string } | { ok: false; code: string }> {
  try {
    return { ok: true, text: await fs.readFile(path, "utf8") };
  } catch (error) {
    return { ok: false, code: errnoCode(error) };
  }
}

/** First executable `name` in PATH (plus the usual system bin dirs). */
async function findExecutable(name: string): Promise<string | undefined> {
  const seen = new Set<string>();
  const dirs = [
    ...(process.env.PATH ?? "").split(delimiter),
    "/usr/local/bin",
    "/usr/bin",
    "/bin",
    "/usr/sbin",
    "/sbin",
  ];
  for (const dir of dirs) {
    if (!dir || seen.has(dir)) continue;
    seen.add(dir);
    const candidate = join(dir, name);
    if (await isExecutableFile(candidate)) return candidate;
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* Minimal YAML subset parser (block maps/sequences + flow maps)       */
/* ------------------------------------------------------------------ */

type YamlMap = { [key: string]: YamlValue };
type YamlValue = string | YamlValue[] | YamlMap;

interface YamlLine {
  indent: number;
  text: string;
}

function isYamlMap(value: YamlValue | undefined): value is YamlMap {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function yamlString(value: YamlValue | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function isSequenceLine(text: string): boolean {
  return text === "-" || text.startsWith("- ");
}

/** Index of the `key:` separator, ignoring colons inside quotes/flow. */
function findMappingColon(text: string): number {
  let quote: "'" | '"' | null = null;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (quote === "'" && ch === "'") {
        if (text[i + 1] === "'") i++;
        else quote = null;
      } else if (quote === '"' && ch === '"' && text[i - 1] !== "\\") {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') quote = ch;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") depth = Math.max(0, depth - 1);
    else if (
      ch === ":" &&
      depth === 0 &&
      (i === text.length - 1 || /\s/.test(text[i + 1]))
    ) {
      return i;
    }
  }
  return -1;
}

function parseScalar(text: string): string {
  const value = text.trim();
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value
      .slice(1, -1)
      .replace(/\\(["\\nt])/g, (_, ch: string) => (ch === "n" ? "\n" : ch === "t" ? "\t" : ch));
  }
  return value;
}

/** Split on `separator` at flow depth 0, respecting quotes. */
function splitTopLevel(text: string, separator = ","): string[] {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (quote === "'" && ch === "'") {
        if (text[i + 1] === "'") i++;
        else quote = null;
      } else if (quote === '"' && ch === '"' && text[i - 1] !== "\\") {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') quote = ch;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === separator && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter((part) => part.length > 0);
}

function parseFlowValue(text: string): YamlValue {
  const value = text.trim();
  if (value.startsWith("{")) return parseFlowMap(value);
  if (value.startsWith("[")) return parseFlowSequence(value);
  return parseScalar(value);
}

function parseFlowMap(text: string): YamlMap {
  const value = text.trim();
  if (!value.startsWith("{") || !value.endsWith("}")) throw new Error("bad flow mapping");
  const body = value.slice(1, -1);
  const map: YamlMap = {};
  for (const part of splitTopLevel(body)) {
    const colon = findMappingColon(part);
    if (colon < 0) throw new Error("bad flow mapping");
    map[parseScalar(part.slice(0, colon))] = parseFlowValue(part.slice(colon + 1));
  }
  return map;
}

function parseFlowSequence(text: string): YamlValue[] {
  const value = text.trim();
  if (!value.startsWith("[") || !value.endsWith("]")) throw new Error("bad flow sequence");
  return splitTopLevel(value.slice(1, -1)).map(parseFlowValue);
}

/** Strip a YAML comment, honoring quotes and flow braces. */
function stripComment(line: string): string {
  let quote: "'" | '"' | null = null;
  let depth = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (quote === "'" && ch === "'") {
        if (line[i + 1] === "'") i++;
        else quote = null;
      } else if (quote === '"' && ch === '"' && line[i - 1] !== "\\") {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') quote = ch;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === "#" && depth === 0 && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

/** Unbalanced flow brackets on a line (so a wrapped flow map can be joined). */
function flowDepth(text: string): number {
  let quote: "'" | '"' | null = null;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (quote === "'" && ch === "'") {
        if (text[i + 1] === "'") i++;
        else quote = null;
      } else if (quote === '"' && ch === '"' && text[i - 1] !== "\\") {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') quote = ch;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") depth--;
  }
  return depth;
}

function tokenizeYaml(source: string): YamlLine[] {
  const raw = source.split(/\r?\n/);
  const lines: YamlLine[] = [];
  for (let index = 0; index < raw.length; index++) {
    let text = stripComment(raw[index]);
    if (!text.trim()) continue;
    if (text.trim() === "---" || text.trim() === "...") continue;
    // Join a flow collection that wraps across lines.
    while (flowDepth(text) > 0 && index + 1 < raw.length) {
      index++;
      const next = stripComment(raw[index]).trim();
      if (next) text += ` ${next}`;
    }
    if (flowDepth(text) !== 0) throw new Error("unterminated flow collection");
    const indent = text.length - text.trimStart().length;
    if (text.slice(0, indent).includes("\t")) throw new Error("tab indentation");
    lines.push({ indent, text: text.trim() });
  }
  return lines;
}

class YamlSubsetParser {
  private index = 0;

  constructor(private readonly lines: YamlLine[]) {}

  parseDocument(): YamlValue {
    if (this.lines.length === 0) return [];
    const value = this.parseBlock(this.lines[0].indent);
    if (this.index < this.lines.length) throw new Error("unexpected trailing YAML");
    return value;
  }

  private peek(): YamlLine | undefined {
    return this.lines[this.index];
  }

  private parseBlock(indent: number): YamlValue {
    const line = this.peek();
    if (!line) return "";
    if (isSequenceLine(line.text)) return this.parseSequence(indent);
    if (line.text.startsWith("{") || line.text.startsWith("[")) {
      this.index++;
      return parseFlowValue(line.text);
    }
    if (findMappingColon(line.text) < 0) {
      this.index++;
      return parseScalar(line.text);
    }
    return this.parseMapping(indent);
  }

  private parseSequence(indent: number): YamlValue[] {
    const items: YamlValue[] = [];
    while (this.index < this.lines.length) {
      const line = this.lines[this.index];
      if (line.indent !== indent || !isSequenceLine(line.text)) break;
      const rest = line.text === "-" ? "" : line.text.slice(2).trim();
      this.index++;
      if (!rest) {
        const next = this.peek();
        items.push(next && next.indent > indent ? this.parseBlock(next.indent) : "");
      } else {
        // Re-read the item body as a block at the item's content indent.
        this.lines.splice(this.index, 0, { indent: indent + 2, text: rest });
        items.push(this.parseBlock(indent + 2));
      }
    }
    return items;
  }

  private parseMapping(indent: number): YamlMap {
    const map: YamlMap = {};
    while (this.index < this.lines.length) {
      const line = this.lines[this.index];
      if (line.indent < indent) break;
      if (line.indent > indent) throw new Error("bad YAML indentation");
      if (isSequenceLine(line.text)) break;
      const colon = findMappingColon(line.text);
      if (colon < 0) throw new Error("bad YAML mapping");
      const key = parseScalar(line.text.slice(0, colon));
      const rest = line.text.slice(colon + 1).trim();
      this.index++;
      if (rest) {
        map[key] = parseFlowValue(rest);
      } else {
        const next = this.peek();
        if (
          next &&
          (next.indent > indent ||
            (next.indent === indent && isSequenceLine(next.text)))
        ) {
          map[key] = this.parseBlock(next.indent);
        } else {
          map[key] = "";
        }
      }
    }
    return map;
  }
}

function parseYamlSubset(source: string): YamlValue {
  return new YamlSubsetParser(tokenizeYaml(source)).parseDocument();
}

/* ------------------------------------------------------------------ */
/* Profile rows                                                        */
/* ------------------------------------------------------------------ */

interface ProfileRow {
  id?: string;
  name?: string;
  config: YamlMap;
}

/** Flatten the patch's top-level rows, descending into `insert:` wrappers. */
function collectProfileRows(document: YamlValue): ProfileRow[] {
  const rows: ProfileRow[] = [];
  const visit = (value: YamlValue): void => {
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (!isYamlMap(value)) return;
    if (Array.isArray(value.insert)) {
      visit(value.insert);
      return;
    }
    if (typeof value.id === "string" || typeof value.name === "string") {
      rows.push({
        id: yamlString(value.id),
        name: yamlString(value.name),
        config: isYamlMap(value.config) ? value.config : {},
      });
      return;
    }
    for (const child of Object.values(value)) visit(child);
  };
  visit(document);
  return rows;
}

function isToolBinariesRow(row: ProfileRow): boolean {
  const id = row.id ?? "";
  const name = row.name ?? "";
  return (
    name === TOOL_BINARIES_PLUGIN ||
    /tool-binaries/i.test(name) ||
    /tool-binaries/i.test(id)
  );
}

function isSandboxRow(row: ProfileRow): boolean {
  const id = row.id ?? "";
  const name = row.name ?? "";
  return (
    name === SANDBOX_PLUGIN ||
    /hyperpipe-sandbox/i.test(name) ||
    /hyperpipe-sandbox/i.test(id) ||
    /(^|-)sandbox$/.test(id)
  );
}

function configuredBinaries(config: YamlMap): Array<{ name: string; path: string }> {
  const list = config.binaries;
  if (!Array.isArray(list)) return [];
  const binaries: Array<{ name: string; path: string }> = [];
  for (const item of list) {
    if (!isYamlMap(item)) continue;
    const name = yamlString(item.name);
    const path = yamlString(item.path);
    if (!name && !path) continue;
    binaries.push({ name: name ?? "(unnamed)", path: path ?? "" });
  }
  return binaries;
}

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

function expandHome(path: string): string {
  if (path === "~") return homedir();
  if (path.startsWith("~/")) return join(homedir(), path.slice(2));
  return path;
}

function pythonCommand(): string {
  return process.env.HYPERPIPE_PYTHON ?? "python3";
}

/**
 * Sidecar root: explicit env override, else the sandbox row's worker path,
 * else the in-tree service directory.
 */
function resolveSidecarRoot(workerPath: string | undefined): string {
  const fromEnv = process.env.HYPERPIPE_SIDECAR_ROOT;
  if (fromEnv) return resolve(expandHome(fromEnv));
  if (workerPath && basename(workerPath) === "hyperpipe_worker.py") {
    return dirname(workerPath);
  }
  return join(homedir(), "hyperpipe-dsh", "deepseek-harness", "services", "hyperpipe-mcp3");
}

async function probeBinary(binary: { name: string; path: string }): Promise<HyperPipeBinaryStatus> {
  const stats = binary.path ? await statSafe(binary.path) : undefined;
  const exists = Boolean(stats?.isFile());
  let executable = false;
  if (exists) {
    try {
      await fs.access(binary.path, fsConstants.X_OK);
      executable = true;
    } catch {
      executable = false;
    }
  }
  return { name: binary.name, path: binary.path, exists, executable };
}

/** First `[project.scripts]` console script in a pyproject.toml. */
async function readConsoleScript(pyprojectPath: string): Promise<string | undefined> {
  const read = await readTextFile(pyprojectPath);
  if (!read.ok) return undefined;
  let inScripts = false;
  for (const line of read.text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^\[.*\]$/.test(trimmed)) {
      inScripts = trimmed === "[project.scripts]";
      continue;
    }
    if (!inScripts || !trimmed || trimmed.startsWith("#")) continue;
    const match = /^([A-Za-z0-9_.-]+)\s*=/.exec(trimmed);
    if (match) return match[1];
  }
  return undefined;
}

async function discoverHarnessEntry(
  sidecarRoot: string,
): Promise<{ entry?: string; source?: string }> {
  const python = pythonCommand();
  const sourceRoots = [
    process.env.HYPERPIPE_MCP3_SRC,
    join(homedir(), "hyperpipe-dsh", "hyperpipe-mcp3-v0.3"),
    sidecarRoot,
  ].filter((root): root is string => Boolean(root));
  for (const root of [...new Set(sourceRoots)]) {
    const cli = join(root, "run_agent.py");
    if (await isFile(cli)) return { entry: `${python} ${cli}`, source: "run_agent.py" };
  }
  const moduleMain = join(/*turbopackIgnore: true*/ sidecarRoot, "hyperpipe_mcp3", "__main__.py");
  if (await isFile(moduleMain)) return { entry: `${python} -m hyperpipe_mcp3`, source: "__main__.py" };
  const consoleScript = await readConsoleScript(join(/*turbopackIgnore: true*/ sidecarRoot, "pyproject.toml"));
  if (consoleScript) {
    return { entry: consoleScript, source: "pyproject.toml [project.scripts]" };
  }
  return {};
}

/**
 * Read every HyperPipe source of truth and report it. No caching: each call
 * re-reads the profile patch, stats the binaries, and re-scans the sidecar.
 */
export async function getHyperPipeStatus(): Promise<HyperPipeStatus> {
  const profileName = process.env.STUDIO_DSH_PROFILE ?? DEFAULT_PROFILE;
  const patchPath = join(
    process.env.DSH_HOME ?? join(homedir(), ".dsh"),
    "profiles",
    profileName,
    "cordis.patch.yml",
  );

  const patchRead = await readTextFile(patchPath);
  let rows: ProfileRow[] = [];
  let parseError: string | null = null;
  if (!patchRead.ok) parseError = patchRead.code;
  if (patchRead.ok) {
    try {
      rows = collectProfileRows(parseYamlSubset(patchRead.text));
    } catch {
      rows = [];
      parseError = "invalid-yaml";
    }
  }

  const toolRow = rows.find(isToolBinariesRow);
  const binaries = await Promise.all(
    configuredBinaries(toolRow?.config ?? {}).map(probeBinary),
  );

  const sandboxRow = rows.find(isSandboxRow);
  const sandboxWorkerPath = yamlString(sandboxRow?.config["workerPath"]);
  const sandboxConfinement = yamlString(sandboxRow?.config["confinement"]);

  const sidecarRoot = resolveSidecarRoot(sandboxWorkerPath);
  const sidecarFiles = await Promise.all(
    MCP3_SIDECAR_FILES.map(async (relative) => ({
      path: relative,
      exists: await isFile(join(/*turbopackIgnore: true*/ sidecarRoot, relative)),
    })),
  );
  const missing = sidecarFiles.filter((file) => !file.exists).map((file) => file.path);
  const harnessEntry = await discoverHarnessEntry(sidecarRoot);
  const workerPath =
    sandboxWorkerPath ??
    ((await isFile(join(/*turbopackIgnore: true*/ sidecarRoot, "hyperpipe_worker.py")))
      ? join(/*turbopackIgnore: true*/ sidecarRoot, "hyperpipe_worker.py")
      : undefined);

  const bwrapPath = await findExecutable("bwrap");

  const layers = [
    {
      name: "tool-binaries",
      ready:
        Boolean(toolRow) &&
        binaries.length > 0 &&
        binaries.every((binary) => binary.exists && binary.executable),
    },
    { name: "sandbox", ready: Boolean(sandboxRow) },
    { name: "mcp3-sidecar", ready: missing.length === 0 },
    { name: "bwrap", ready: Boolean(bwrapPath) },
  ];

  return {
    generatedAt: new Date().toISOString(),
    ok: true,
    profile: {
      name: profileName,
      patchPath,
      readable: patchRead.ok,
      parseError,
    },
    toolBinaries: {
      configured: Boolean(toolRow),
      rowId: toolRow?.id,
      plugin: toolRow?.name,
      binaries,
    },
    sandbox: {
      configured: Boolean(sandboxRow),
      rowId: sandboxRow?.id,
      plugin: sandboxRow?.name,
      workerPath: sandboxWorkerPath,
      confinement: sandboxConfinement,
    },
    mcp3: {
      present: missing.length === 0,
      root: sidecarRoot,
      files: sidecarFiles,
      missing,
      entry: harnessEntry.entry,
      entrySource: harnessEntry.source,
      workerEntry: workerPath ? `${pythonCommand()} ${workerPath}` : undefined,
    },
    bwrap: {
      available: Boolean(bwrapPath),
      path: bwrapPath,
    },
    summary: {
      ready: layers.filter((layer) => layer.ready).length,
      total: layers.length,
      layers,
    },
  };
}
