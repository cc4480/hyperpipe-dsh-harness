#!/usr/bin/env node
/**
 * Code-mode gateway bootstrap: owns the MCP server and the transport, and loads
 * the implementation from core.mjs. When core.mjs changes, it is re-imported in
 * place, so code changes need neither a restart nor a process swap — the client
 * keeps one stable connection for the life of the session.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = resolve(HERE, "core.mjs");
const log = (...a) => process.stderr.write("[codemode] " + a.join(" ") + "\n");
const coreMtime = () => { try { return statSync(CORE).mtimeMs; } catch { return 0; } };

let loadedMtime = coreMtime();
let core = await import("./core.mjs?v=" + loadedMtime);

const server = new Server({ name: "codemode", version: "0.3.0" }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: core.TOOLS }));
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params || {};
  const text = (payload) => ({
    content: [{ type: "text", text: typeof payload === "string" ? payload : JSON.stringify(payload, null, 2) }],
  });
  try {
    return text(await core.dispatch(name, args));
  } catch (err) {
    return { content: [{ type: "text", text: "error: " + (err && err.message ? err.message : String(err)) }], isError: true };
  }
});

// Hot reload of the implementation only. A failed reload keeps the old core
// serving, because a broken edit must not take the whole gateway down.
if (process.env.CODEMODE_SELF_UPDATE !== "0") {
  const timer = setInterval(async () => {
    const mtime = coreMtime();
    if (mtime === loadedMtime) return;
    try {
      const fresh = await import("./core.mjs?v=" + mtime);
      core = fresh;
      loadedMtime = mtime;
      log("core-reloaded");
    } catch (error) {
      log("core-reload-failed", String(error && error.message || error).slice(0, 200));
    }
  }, 5000);
  if (timer.unref) timer.unref();
}

const transport = new StdioServerTransport();
await server.connect(transport);
// Publish a heartbeat at boot: without this a restarted service looks healthy
// only until someone happens to make a call.
if (typeof core.writeStatusFile === "function") await core.writeStatusFile();
log("listening", "tools=" + core.TOOLS.length, "core=" + new Date(loadedMtime).toISOString());
