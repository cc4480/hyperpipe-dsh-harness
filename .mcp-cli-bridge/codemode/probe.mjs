import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["server.js"],
  cwd: import.meta.dirname,
  stderr: "inherit",
});
const client = new Client({ name: "probe", version: "1" }, { capabilities: {} });
await client.connect(transport);

const listed = await client.listTools();
console.log("TOOLS:", listed.tools.map((t) => t.name).join(", "));

const t0 = Date.now();
const refreshed = await client.callTool({ name: "refresh", arguments: {} });
const body = JSON.parse(refreshed.content[0].text);
console.log("REFRESH", Date.now() - t0, "ms ->", JSON.stringify(body));

const s = await client.callTool({ name: "search", arguments: { query: "screenshot" } });
console.log("SEARCH:", s.content[0].text.slice(0, 320));

const code = [
  "const info = await alterego.system_info({});",
  "const wins = await alterego.list_windows({ limit: 4 });",
  "const files = await codemode.call('alterego.list_dir', { path: '/home/celos' });",
  "const entries = (files.entries || files.items || []).slice(0, 3);",
  "return { distro: info.distro, kernel: info.release, windows: (wins.windows || []).length, dotfiles: entries.map(e => e.name) };",
].join("\n");
const e = await client.callTool({ name: "execute", arguments: { code } });
console.log("EXECUTE:", e.content[0].text.slice(0, 800));

await client.close();
