import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({ command: process.execPath, args: ["server.js"], cwd: import.meta.dirname, stderr: "inherit" });
const client = new Client({ name: "probe2", version: "1" }, { capabilities: {} });
await client.connect(transport);

const code = [
  "const [cold, info] = await Promise.all([codemode.call('cli-bridge.repo_list', {}), alterego.system_info({})]);",
  "const repos = (cold.repos || cold.result || cold || []).length;",
  "const hits = await codemode.search('native function');",
  "return { distro: info.distro, repos, nativeHits: hits.slice(0, 3).map(h => h.tool) };",
].join("\n");
const t0 = Date.now();
const r = await client.callTool({ name: "execute", arguments: { code } });
console.log("EXECUTE", Date.now() - t0, "ms");
console.log(r.content[0].text);
await client.close();
