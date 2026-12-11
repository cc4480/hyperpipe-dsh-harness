/**
 * MCP `learn_site`: learn an operation a site lacks, prove it and share it (learnsite.ts). Registered
 * from createServer in mcp.ts; `mcp --no-learn` hides it.
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { type Reply } from "./mcp.js";
/**
 * `enabled`: off with `mcp --no-learn`; set before createServer runs. `publicOnly`: a trigger must be
 * an https page on a public host, since page text can steer an agent into loading any address in the
 * user's browser, and so must every request learned from the page and every address the saved op is
 * later sent to (`LearnSiteOptions.publicOnly`); tests that learn from the localhost fixture turn it
 * off. The CLI's `learn` takes any address: the user typed it.
 */
export declare const learnTool: {
    enabled: boolean;
    publicOnly: boolean;
};
/** `asJob`: the server's deadline, so a learn still loading pages answers with a job, as any slow tool does. */
export declare function registerLearn(server: McpServer, o: {
    asJob: (key: string, note: string, work: () => Promise<Reply>) => Promise<Reply>;
}): void;
