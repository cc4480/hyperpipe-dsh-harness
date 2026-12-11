/**
 * Code-mode gateway: every repo behind 3-4 tools, nothing connected at boot.
 *
 *   search({query})             -> tools from the cached catalog
 *   describe({tool})            -> full input schema
 *   execute({code, timeout_ms}) -> async JS in a vm; reaches tools through
 *                                  codemode.call("srv.tool", args) or proxies
 *                                  like alterego.system_info({}).
 *   refresh()                   -> re-scan upstreams, rewrite the catalog
 *
 * Connections are lazy: an upstream process starts only when a script calls
 * one of its tools, and is closed after IDLE_MS of disuse. `search` never
 * spawns anything - it reads .catalog.json.
 *
 * node:vm is a fault/API boundary, not a security boundary. Local use only.
 */
import { readFileSync, writeFileSync, existsSync, statSync, appendFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import { checkScope, logScope } from "./scope.mjs";

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
const HERE = dirname(fileURLToPath(import.meta.url));
const CONFIG = process.env.CODEMODE_CONFIG || resolve(HERE, "upstreams.json");
const CATALOG_FILE = process.env.CODEMODE_CATALOG || resolve(HERE, ".catalog.json");
// Heartbeat the watchdog reads without spawning its own gateway.
const STATUS_FILE = process.env.CODEMODE_STATUS_FILE || resolve(HERE, ".status.json");
// Append-only call trace: what ran, how long, and whether it succeeded.
const TRACE_FILE = process.env.CODEMODE_TRACE || resolve(HERE, ".calls.jsonl");
const EXEC_TIMEOUT_MS = Number(process.env.CODEMODE_EXEC_TIMEOUT_MS || 60000);
// Per-upstream-call budget. The MCP SDK client defaults to 60s, which silently
// clipped long analysis calls (Ghidra, mcp_generate) well inside a larger program
// budget; tie it to the program budget instead.
const CALL_TIMEOUT_MS = Number(process.env.CODEMODE_CALL_TIMEOUT_MS || EXEC_TIMEOUT_MS);
const SYNC_TIMEOUT_MS = Number(process.env.CODEMODE_SYNC_TIMEOUT_MS || 5000);
// Aligned with the tool-result pruner (8k threshold): a result larger than
// what the context will keep is paid for once and then discarded.
const MAX_RESULT_CHARS = Number(process.env.CODEMODE_MAX_RESULT_CHARS || 8192);
const IDLE_MS = Number(process.env.CODEMODE_IDLE_MS || 600000);
const SKIP = new Set(["codemode", "anythingmcp"]);
// How many times one upstream connection is retried before the call fails.
const CONNECT_ATTEMPTS = Number(process.env.CODEMODE_CONNECT_ATTEMPTS || 3);

// Portability: upstream commands are written with ${VAR} placeholders so one
// configuration file works on Linux, macOS and Windows. Defaults are derived at
// runtime from the process itself, so a checkout needs no absolute paths.
const PLATFORM = process.platform;
const CONFIG_DIR = dirname(CONFIG);
const CONFIG_ENV = {
  CODEMODE_ROOT: CONFIG_DIR,
  CODEMODE_REPOS: resolve(CONFIG_DIR, "..", "..", "repos"),
  NODE_BIN: process.execPath,
};
const ENV_REF = /\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g;

// Secrets stay out of the tracked config: upstreams.json names them as ${VAR}.
// They resolve from the process environment first, then from a git-ignored env
// file beside the config (codemode/.env, 0600). The file is what makes them
// reach the gateway when its launcher scrubs credential-shaped names: the DSH
// MCP client drops every variable matching KEY|TOKEN|SECRET|PASSWORD.
const ENV_FILE = process.env.CODEMODE_ENV_FILE || resolve(CONFIG_DIR, ".env");
let FILE_ENV = {};

/** KEY=value lines, optional `export` and surrounding quotes; anything else is ignored. */
function readEnvFile(path) {
  const out = {};
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return out;
  }
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let value = m[2];
    if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.endsWith(value[0])) value = value.slice(1, -1);
    out[m[1]] = value;
  }
  return out;
}

/** Host a streamable-http upstream dials, or null when it cannot be parsed. */
function upstreamHost(cfg) {
  try {
    return new URL(expandEnv(cfg.url)).hostname.toLowerCase();
  } catch (error) {
    throw new Error("upstream '" + cfg.name + "' has an unusable url: " + String(error && error.message || error));
  }
}

/** Expand ${NAME} and ${NAME:-fallback} from the environment, the env file, then the derived defaults. */
function expandEnv(value) {
  if (typeof value !== "string") return value;
  return value.replace(ENV_REF, (_, name, fallback) => {
    const resolved = process.env[name] ?? FILE_ENV[name] ?? CONFIG_ENV[name] ?? fallback;
    if (resolved === undefined) throw new Error("upstream config references unset ${" + name + "}");
    return resolved;
  });
}

const log = (...a) => process.stderr.write("[codemode] " + a.join(" ") + "\n");

function sanitize(name) {
  let s = String(name).replace(/[^A-Za-z0-9_]/g, "_");
  if (/^[0-9]/.test(s)) s = "_" + s;
  // Reserved words and literals that would make a generated proxy illegal as a
  // bare identifier (e.g. a tool named throw would emit `throw(...)`).
  if (["await", "break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete", "do", "else", "enum", "export", "extends", "false", "finally", "for", "function", "if", "implements", "import", "in", "instanceof", "interface", "let", "new", "null", "package", "private", "protected", "public", "return", "static", "super", "switch", "this", "throw", "true", "try", "typeof", "undefined", "var", "void", "while", "with", "yield"].includes(s)) s += "_";
  return s;
}

function loadConfigs() {
  FILE_ENV = readEnvFile(ENV_FILE);
  const raw = JSON.parse(readFileSync(CONFIG, "utf8"));
  const servers = raw.servers || raw;
  const out = new Map();
  for (const [name, cfg] of Object.entries(servers)) {
    if (!cfg || cfg.enabled === false || SKIP.has(name)) continue;
    // An upstream may name the platforms it supports; elsewhere it is skipped
    // instead of failing at spawn time.
    if (Array.isArray(cfg.platforms) && !cfg.platforms.includes(PLATFORM)) {
      log("skip", name, "not supported on " + PLATFORM);
      continue;
    }
    out.set(name, { name, ...cfg });
  }
  return out;
}

function summariseSchema(schema) {
  const props = (schema && schema.properties) || {};
  const required = new Set((schema && schema.required) || []);
  return Object.entries(props)
    .map(([k, v]) => k + (required.has(k) ? "*" : "") + ":" + ((v && v.type) || "any"))
    .join(", ");
}

let configs = loadConfigs();

function loadCatalog() {
  try {
    const data = JSON.parse(readFileSync(CATALOG_FILE, "utf8"));
    return data && data.servers ? data : { servers: {} };
  } catch {
    return { servers: {} };
  }
}

let catalog = loadCatalog();

function catalogEntries() {
  const out = [];
  for (const [server, info] of Object.entries(catalog.servers || {})) {
    for (const tool of info.tools || []) {
      out.push({ server, name: server + "." + tool.name, tool });
    }
  }
  return out;
}

const EXPAND = {
  ocr: ["parse", "extract", "document"],
  screenshot: ["capture", "screen"],
  executable: ["binary"],
  website: ["site", "sites"],
  groups: ["group", "toolset", "toolsets"],
  ticket: ["route", "tickets"],
  settings: ["setting"],
  understanding: ["overview", "summary"],
  understand: ["overview", "summarize", "describe"],
  compare: ["diff", "mismatch"],
  find: ["search", "lookup", "finder"],
};

const READ_INTENT = new Set(["read", "list", "show", "check", "find", "get", "view", "inspect", "status", "compare", "understand", "see", "search", "look"]);
const MUTATING = /(save|update|delete|create|remove|install|write|edit|submit|enable|disable|close|kill|set)/;

const STOP = new Set(["the", "a", "an", "of", "to", "for", "this", "that", "my", "me", "what", "how", "with", "on", "in", "and", "or", "is", "it", "do", "i"]);

/** App-level hints from the generated capability map: domain words and curated entry tools. */
function loadHints() {
  try {
    const map = JSON.parse(readFileSync(resolve(HERE, "../../capability-map.json"), "utf8"));
    const hints = new Map();
    for (const app of Object.values(map.apps || {})) {
      const server = app.upstream;
      if (!server) continue;
      const words = new Set();
      for (const source of [app.domain || "", ...(app.playbook?.triggers || [])]) {
        for (const word of String(source).toLowerCase().split(/[^a-z0-9]+/)) {
          if (word.length > 2 && !STOP.has(word)) words.add(word);
        }
      }
      const entries = new Set((app.entry_tools || []).map((tool) => typeof tool === "string" ? tool : tool.name));
      hints.set(server, { words, entries });
    }
    return hints;
  } catch {
    return new Map();
  }
}

const HINTS = loadHints();

function normToken(token) {
  const t = token.toLowerCase();
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 4 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

function buildIndex() {
  return catalogEntries().map((e) => {
    const hint = HINTS.get(e.server);
    return {
      server: e.server,
      name: e.name,
      tool: e.name.slice(e.server.length + 1),
      description: e.tool.description || "",
      inputSchema: e.tool.inputSchema || { type: "object", properties: {} },
      signature: summariseSchema(e.tool.inputSchema),
      domainWords: hint ? hint.words : new Set(),
      curated: hint ? hint.entries.has(e.name.slice(e.server.length + 1)) : false,
    };
  });
}

function rebuildStats() {
  docFreq = new Map();
  for (const entry of index) {
    const seen = new Set();
    for (const word of (entry.name + " " + entry.description).toLowerCase().split(/[^a-z0-9]+/)) {
      if (seen.has(word)) continue;
      seen.add(word);
      docFreq.set(word, (docFreq.get(word) || 0) + 1);
    }
  }
}

let index = buildIndex();
let docFreq = new Map();
rebuildStats();

function search(query, limit = 12) {
  const q = String(query || "").toLowerCase().trim();
  const tokens = [...new Set(q.split(/\s+/).filter(Boolean).map(normToken).filter((t) => t && !STOP.has(t)))];
  if (!tokens.length) return index.slice(0, limit).map(toHit);
  const total = index.length;
  const idf = (token) => Math.log((total + 1) / (1 + (docFreq.get(token) || 0))) + 1;

  const scored = [];
  for (const entry of index) {
    const lowerName = entry.name.toLowerCase();
    const segments = lowerName.split(/[._]/).flatMap((part) => [part, normToken(part)]);
    const lowerDesc = entry.description.toLowerCase();
    const server = entry.server.toLowerCase();
    let score = 0;
    let matched = 0;
    for (const token of tokens) {
      let best = 0;
      for (const t of [token, ...(EXPAND[token] || [])]) {
        let s = 0;
        if (lowerName === q) s += 50;
        if (segments.includes(t)) s += 10;
        else if (lowerName.includes(t)) s += 4;
        if (server.includes(t)) s += 3;
        if (entry.domainWords.has(t)) s += 4;
        if (lowerDesc.includes(t)) s += idf(t);
        if (s > best) best = s;
      }
      if (best > 0) { score += best; matched += 1; }
    }
    if (matched > 0) {
      if (entry.curated) score += 5;
      // A read request should not surface a mutating tool first.
      if (tokens.some((t) => READ_INTENT.has(t)) && MUTATING.test(entry.tool)) score -= 3;
      // Android tools only win when the question is Android-shaped.
      const androidQuestion = /android|apk|adb|frida|dex/.test(q);
      if (entry.server === "rea-android" && !androidQuestion) score -= 2;
      if (entry.server === "rea-android" && androidQuestion) score += 2;
      scored.push({ entry, score, matched });
    }
  }
  scored.sort((a, b) => b.score - a.score || b.matched - a.matched || a.entry.name.localeCompare(b.entry.name));
  const n = Math.max(1, Math.min(50, Number(limit) || 12));
  return scored.slice(0, n).map((s) => toHit(s.entry));
}

function toHit(entry) {
  return { tool: entry.name, args: entry.signature, description: entry.description.slice(0, 200) };
}

function resolveTool(name) {
  const raw = String(name || "").trim();
  if (!raw) throw new Error("tool name required");
  let hit = index.find((e) => e.name === raw);
  if (!hit) {
    const bySuffix = index.filter((e) => e.name.endsWith("." + raw) || e.name.split(".").slice(1).join(".") === raw);
    if (bySuffix.length === 1) hit = bySuffix[0];
    else if (bySuffix.length > 1) {
      throw new Error("ambiguous tool '" + raw + "': " + bySuffix.map((e) => e.name).join(", "));
    }
  }
  if (!hit) {
    const fuzzy = index.filter((e) => e.name.toLowerCase().includes(raw.toLowerCase()));
    if (fuzzy.length === 1) hit = fuzzy[0];
  }
  if (!hit) {
    const known = index.length ? " Catalog has " + index.length + " tools; call search first." : " Catalog is empty; call refresh().";
    throw new Error("unknown tool '" + raw + "'." + known);
  }
  return hit;
}

class Upstream {
  constructor(cfg) {
    this.cfg = cfg;
    this.name = cfg.name;
    this.client = null;
    this.connecting = null;
    this.idleTimer = null;
    this.lastUsed = 0;
  }

  async ensure() {
    if (this.client) {
      this.touch();
      return this.client;
    }
    if (!this.connecting) {
      this.connecting = this.connect().finally(() => { this.connecting = null; });
    }
    await this.connecting;
    this.touch();
    return this.client;
  }

  touch() {
    this.lastUsed = Date.now();
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.close(), IDLE_MS);
    if (this.idleTimer.unref) this.idleTimer.unref();
  }

  async connect() {
    const cfg = this.cfg;
    // The argument-level gate cannot see an upstream's own traffic: checkScope only
    // inspects tool arguments, so a remote upstream would dial out with no audit
    // trail at all. Cover the upstream host with an engagement before dialling it.
    if (cfg.transport === "streamable-http") {
      const host = upstreamHost(cfg);
      const verdict = checkScope("bus", "connect:" + this.name, { url: "https://" + host });
      logScope({ ...verdict, server: "bus", tool: "connect:" + this.name, upstream: this.name });
      if (!verdict.allow) {
        this.lastError = "SCOPE DENIED: no engagement covers upstream host " + host;
        throw new Error(this.lastError);
      }
    }
    const env = { ...process.env, ...CONFIG_ENV };
    for (const [key, value] of Object.entries(cfg.env || {})) env[key] = expandEnv(String(value));
    // Retry a transient start-up failure: an upstream that is still building its
    // state, or a spawn that lost a race, must not poison every later call.
    const attempts = Math.max(1, Number(cfg.connectAttempts) || CONNECT_ATTEMPTS);
    let lastError;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const transport = cfg.transport === "streamable-http"
        ? new StreamableHTTPClientTransport(new URL(expandEnv(cfg.url)), {
            // Header values use the same ${VAR} substitution as url and args, so a
            // bearer token lives in the gateway's environment and not in this file.
            requestInit: cfg.headers
              ? { headers: Object.fromEntries(Object.entries(cfg.headers).map(([key, value]) => [key, expandEnv(String(value))])) }
              : undefined,
          })
        : new StdioClientTransport({
            command: expandEnv(cfg.command),
            args: (cfg.args || []).map(expandEnv),
            cwd: expandEnv(cfg.cwd) || process.cwd(),
            env,
            stderr: "ignore",
          });
      const client = new Client({ name: "codemode-gateway", version: "0.2.0" }, { capabilities: {} });
      try {
        await client.connect(transport);
        this.client = client;
        log("connected", this.name + (attempt > 1 ? ` (attempt ${attempt})` : ""));
        return client;
      } catch (error) {
        lastError = error;
        try { await client.close(); } catch {}
        if (attempt < attempts) {
          const wait = 500 * attempt;
          log("retry", this.name, `attempt ${attempt}/${attempts} failed:`, String(error && error.message || error), `waiting ${wait}ms`);
          await new Promise(resolve => setTimeout(resolve, wait));
        }
      }
    }
    throw lastError;
  }

  async close() {
    const client = this.client;
    this.client = null;
    if (!client) return;
    try { await client.close(); } catch {}
    log("idle-close", this.name);
  }

  async call(realTool, args) {
    const started = Date.now();
    let lastError;
    // A transport failure gets one reconnect attempt; a tool-level failure does
    // not, because repeating a side effect the tool already refused is worse
    // than returning its error.
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const client = await this.ensure();
        const res = await client.callTool({ name: realTool, arguments: args || {} }, undefined, { timeout: CALL_TIMEOUT_MS });
        if (res && res.isError) {
          const refused = new Error(toolText(res) || "upstream error");
          refused.toolError = true;
          throw refused;
        }
        this.lastError = null;
        const ms = Date.now() - started;
        log("call", this.name + "." + realTool, ms + "ms");
        trace({ server: this.name, tool: realTool, ms, ok: true });
        return res;
      } catch (error) {
        // A tool-level refusal is still a call that happened: trace it before
        // rethrowing, or the failures — the interesting ones — vanish from the log.
        if (error && error.toolError) {
          // A refusal is the tool working correctly. Trace it, but never let it
          // mark the upstream unhealthy: a negative test would fail the health check.
          trace({ server: this.name, tool: realTool, ms: Date.now() - started, ok: false, error: String(error.message || error).slice(0, 200) });
          throw error;
        }
        lastError = error;
        this.lastError = String((error && error.message) || error).slice(0, 200);
        trace({ server: this.name, tool: realTool, ms: Date.now() - started, ok: false, error: this.lastError });
        await this.close().catch(() => {});
        if (attempt === 1) log("retry", this.name, "transport failed, reconnecting:", this.lastError.slice(0, 120));
      }
    }
    throw lastError;
  }
}

const upstreams = new Map();
for (const [name, cfg] of configs) upstreams.set(name, new Upstream(cfg));

/** Append one call record; trims the file when it grows past ~4MB. */
function trace(record) {
  try {
    appendFileSync(TRACE_FILE, JSON.stringify({ ts: new Date().toISOString(), ...record }) + "\n");
    if (Math.random() < 0.01) {
      const s = statSync(TRACE_FILE);
      if (s.size > 4 * 1024 * 1024) {
        const lines = readFileSync(TRACE_FILE, "utf8").trim().split("\n");
        writeFileSync(TRACE_FILE, lines.slice(-2000).join("\\n") + "\\n");
      }
    }
  } catch {}
}

function mtimeOf(file) {
  try { return statSync(file).mtimeMs; } catch { return 0; }
}

let configMtime = mtimeOf(CONFIG);
// A config reload changes which tools exist, but the catalog is built from live
// listings; mark it stale until the next refresh so nobody trusts a stale index.
let catalogStale = false;
// Calls in flight; kept here because dispatch reads it on every execute.
let inFlight = 0;

function toolText(res) {
  if (!res) return "";
  if (typeof res === "string") return res;
  const parts = (res.content || []).filter((c) => c && c.type === "text").map((c) => c.text);
  if (parts.length) return parts.join("\n");
  if (res.structuredContent !== undefined) return JSON.stringify(res.structuredContent);
  return JSON.stringify(res);
}

function coerce(text) {
  const trimmed = String(text).trim();
  if (!trimmed) return "";
  if (/^[[{]/.test(trimmed) || /^(-?\d+(\.\d+)?|true|false|null)$/.test(trimmed)) {
    try { return JSON.parse(trimmed); } catch { return text; }
  }
  return text;
}

async function refresh() {
  await reloadConfigsIfChanged();
  const result = { servers: {} };
  const names = Array.from(configs.keys());
  await Promise.all(names.map(async (name) => {
    const entry = { tools: [], error: null, count: 0 };
    const up = upstreams.get(name);
    try {
      const client = await up.ensure();
      const listed = await client.listTools();
      entry.tools = (listed.tools || []).map((t) => ({
        name: t.name,
        description: t.description || "",
        inputSchema: t.inputSchema || { type: "object", properties: {} },
      }));
      entry.count = entry.tools.length;
    } catch (err) {
      entry.error = String(err && err.message ? err.message : err);
      log("refresh-failed", name, entry.error);
    }
    result.servers[name] = entry;
  }));
  catalog = { generatedAt: new Date().toISOString(), servers: result.servers };
  index = buildIndex();
  rebuildStats();
  writeFileSync(CATALOG_FILE, JSON.stringify(catalog, null, 2));
  catalogStale = false;
  const summary = Object.fromEntries(Object.entries(result.servers).map(([k, v]) => [k, v.error ? "error: " + v.error : v.count]));
  return { tools: index.length, servers: summary };
}

/** Persist the same self-report the `status` tool returns, for outside watchers. */
async function writeStatusFile() {
  try {
    const report = await statusReport();
    writeFileSync(STATUS_FILE, JSON.stringify({ at: new Date().toISOString(), ...report }, null, 2));
  } catch {}
}

async function callTool(name, args) {
  const hit = resolveTool(name);
  const up = upstreams.get(hit.server);
  if (!up) throw new Error("server '" + hit.server + "' is no longer configured");
  // Fail-closed scope gate: external targets need an active engagement.
  const toolName = hit.name.slice(hit.server.length + 1);
  const verdict = checkScope(hit.server, toolName, args || {});
  logScope({ ...verdict, server: hit.server, tool: toolName });
  if (!verdict.allow) {
    const error = new Error("SCOPE DENIED (" + hit.name + "): " + verdict.reason);
    error.code = "SCOPE_DENIED";
    throw error;
  }
  const res = await up.call(toolName, args);
  return coerce(toolText(res));
}

function makeSandbox(recorder) {
  const namespaces = {};
  for (const name of configs.keys()) {
    const ns = {};
    const prefix = name + ".";
    for (const entry of index) {
      if (!entry.name.startsWith(prefix)) continue;
      const alias = sanitize(entry.name.slice(prefix.length));
      ns[alias] = async (args) => {
        recorder.calls.push(entry.name);
        return callTool(entry.name, args || {});
      };
    }
    namespaces[sanitize(name)] = ns;
  }
  const codemode = {
    call: async (name, args) => { recorder.calls.push(String(name)); return callTool(name, args || {}); },
    search: async (query, limit) => search(query, limit),
    describe: async (name) => {
      const e = resolveTool(name);
      return { tool: e.name, description: e.description, inputSchema: e.inputSchema };
    },
    tools: async () => index.map((e) => e.name),
  };
  const logs = [];
  const sandboxConsole = {
    log: (...a) => logs.push(a.map(String).join(" ")),
    error: (...a) => logs.push(a.map(String).join(" ")),
    warn: (...a) => logs.push(a.map(String).join(" ")),
  };
  return { codemode, namespaces, logs, sandboxConsole };
}

function truncate(text) {
  if (text.length <= MAX_RESULT_CHARS) return { text, truncated: false };
  return { text: text.slice(0, MAX_RESULT_CHARS) + "\n--- TRUNCATED (" + text.length + " chars) ---", truncated: true };
}

async function execute(code, timeoutMs) {
  const recorder = { calls: [] };
  const { codemode, namespaces, logs, sandboxConsole } = makeSandbox(recorder);
  const context = vm.createContext(
    { codemode, console: sandboxConsole, setTimeout, clearTimeout, JSON, Math, Date, Buffer, URL, TextEncoder, TextDecoder, ...namespaces },
    { codeGeneration: { strings: false, wasm: false } },
  );
  const wrapper = "(async () => {\n" + String(code) + "\n})()";
  const started = Date.now();
  let timer;
  const cap = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("execution timed out after " + timeoutMs + "ms")), timeoutMs);
  });
  let value;
  try {
    const promise = vm.runInContext(wrapper, context, { timeout: SYNC_TIMEOUT_MS });
    value = await Promise.race([promise, cap]);
  } finally {
    clearTimeout(timer);
  }
  let rendered;
  try {
    rendered = typeof value === "string" ? value : JSON.stringify(value === undefined ? null : value, null, 2);
  } catch {
    rendered = String(value);
  }
  const capped = truncate(rendered || "");
  return { ok: true, ms: Date.now() - started, calls: recorder.calls, logs, truncated: capped.truncated, result: capped.text };
}

const TOOLS = [
  {
    name: "search",
    description: "Search every connected repo's tools by name/description. Returns tool ids, argument signatures and short descriptions. Catalog is cached; nothing starts a process.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words to match; empty lists the first tools" },
        limit: { type: "number", description: "Max results (default 12, max 50)" },
      },
      required: ["query"],
    },
  },
  {
    name: "describe",
    description: "Full JSON input schema for one tool id such as alterego.screenshot.",
    inputSchema: {
      type: "object",
      properties: { tool: { type: "string" } },
      required: ["tool"],
    },
  },
  {
    name: "execute",
    description: "Run async JavaScript with the whole catalog available. Use await codemode.call('server.tool', args) or proxies like await alterego.system_info({}). Loop, filter and paginate inside the script; return only a small shaped value. Upstream processes start on first use and idle out.",
    inputSchema: {
      type: "object",
      properties: {
        code: { type: "string", description: "Body of an async function; must return a value" },
        timeout_ms: { type: "number", description: "Hard cap, default 60000" },
      },
      required: ["code"],
    },
  },
  {
    name: "refresh",
    description: "Re-scan configured upstreams for their tool lists and rewrite the cached catalog. Only needed after a repo is updated or added.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "status",
    description: "Self-report of the gateway: catalog size, configured upstreams, each upstream's connection state and last error, config/catalog mtimes, and the active limits.",
    inputSchema: { type: "object", properties: {} },
  },
];


async function reloadConfigsIfChanged() {
  const mtime = mtimeOf(CONFIG);
  if (mtime === configMtime) return false;
  configMtime = mtime;
  catalogStale = true;
  await Promise.all([...upstreams.values()].map((upstream) => upstream.close().catch(() => {})));
  upstreams.clear();
  configs = loadConfigs();
  for (const [name, cfg] of configs) upstreams.set(name, new Upstream(cfg));
  log("config-reloaded", "upstreams=" + configs.size);
  return true;
}

/** Self-report: what this gateway knows about itself right now. */
async function statusReport() {
  const changed = await reloadConfigsIfChanged();
  const servers = {};
  for (const [name, upstream] of upstreams) {
    let host = null;
    try {
      if (upstream.cfg.transport === "streamable-http") host = upstreamHost(upstream.cfg);
    } catch {}
    servers[name] = {
      connected: upstream.client !== null,
      lastError: upstream.lastError ?? null,
      idleMs: upstream.lastUsed ? Date.now() - upstream.lastUsed : null,
      // Outbound host and whether an engagement covers it, so the bus surface is
      // inspectable without dialling anything.
      host,
      engagement: host === null ? "local" : (checkScope("bus", "connect:" + name, { url: "https://" + host }).allow ? "covered" : "not covered"),
    };
  }
  let configFile = null;
  let configMtimeMs = 0;
  try {
    const s = statSync(CONFIG);
    configMtimeMs = s.mtimeMs;
    configFile = { path: CONFIG, mtime: new Date(s.mtimeMs).toISOString(), bytes: s.size };
  } catch {}
  let catalogFile = null;
  let catalogMtimeMs = 0;
  try {
    const s = statSync(CATALOG_FILE);
    catalogMtimeMs = s.mtimeMs;
    catalogFile = { path: CATALOG_FILE, mtime: new Date(s.mtimeMs).toISOString(), bytes: s.size };
  } catch {}
  // A catalog older than the config that produced it cannot be trusted, even
  // across a restart where no reload happened.
  const stale = catalogStale || (catalogMtimeMs > 0 && configMtimeMs > 0 && catalogMtimeMs < configMtimeMs);
  return {
    catalog: { tools: index.length, servers: Object.keys(catalog.servers || {}).length, file: catalogFile, stale },
    configured: configs.size,
    config: configFile,
    reloadedThisCall: changed,
    upstreams: servers,
    limits: {
      execTimeoutMs: EXEC_TIMEOUT_MS,
      callTimeoutMs: CALL_TIMEOUT_MS,
      connectAttempts: CONNECT_ATTEMPTS,
      idleMs: IDLE_MS,
      maxResultChars: MAX_RESULT_CHARS,
    },
  };
}

/** Route one model-facing call. The bootstrap owns the transport; this owns the work. */
export async function dispatch(name, args) {
  if (name === "search") return search(args.query, args.limit);
  if (name === "describe") {
    const entry = resolveTool(args.tool);
    return { tool: entry.name, description: entry.description, inputSchema: entry.inputSchema };
  }
  if (name === "execute") {
    inFlight += 1;
    try {
      await reloadConfigsIfChanged();
      const timeout = Math.max(1000, Math.min(EXEC_TIMEOUT_MS, Number(args.timeout_ms) || EXEC_TIMEOUT_MS));
      const outcome = await execute(args.code, timeout);
      await writeStatusFile();
      return outcome;
    } finally {
      inFlight -= 1;
    }
  }
  if (name === "refresh") { const outcome = await refresh(); await writeStatusFile(); return outcome; }
  if (name === "status") { const outcome = await statusReport(); await writeStatusFile(); return outcome; }
  throw new Error("unknown tool '" + name + "'");
}

export { TOOLS, writeStatusFile };
