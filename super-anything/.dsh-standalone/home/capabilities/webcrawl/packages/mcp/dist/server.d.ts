import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebcrawlClient } from "@webcrawl/client";
export type SchemaProfile = "compact" | "full";
export interface McpServerOptions {
    version?: string;
    schemaProfile?: SchemaProfile;
}
export type WebcrawlLikeClient = Pick<WebcrawlClient, "baseUrl" | "search" | "scrape" | "parse" | "run" | "map" | "crawl" | "extract" | "rerank" | "categories"> & {
    targets?: () => Promise<Record<string, unknown>>;
    monitors?: WebcrawlClient["monitors"];
    getMonitor?: WebcrawlClient["getMonitor"];
    createMonitor?: WebcrawlClient["createMonitor"];
    checkMonitor?: WebcrawlClient["checkMonitor"];
    updateMonitor?: WebcrawlClient["updateMonitor"];
    deleteMonitor?: WebcrawlClient["deleteMonitor"];
};
export declare function resolveSchemaProfile(env?: NodeJS.ProcessEnv): SchemaProfile;
/**
 * Builds the webcrawl MCP server around an API or local engine client. Shared by
 * the stdio binary (`npx webcrawl-mcp`) and the hosted Streamable HTTP endpoint (`webcrawl.app/mcp`).
 */
export declare function createWebcrawlMcpServer(client: WebcrawlLikeClient, versionOrOpts?: string | McpServerOptions): McpServer;
/** Back-compat alias used by the stdio binary. */
export declare const createServer: typeof createWebcrawlMcpServer;
