/**
 * `api-anything mcp --print-config`: how each MCP client adds this server. Absolute paths to node
 * and the CLI entry: a client started from the Dock or a menu does not get the shell's PATH, so a
 * bare `api-anything` (or an nvm node) is not found there.
 */
export interface Launch {
    /** absolute path of the node binary */
    command: string;
    args: string[];
    /** API_ANYTHING_* settings of this shell, which a client started elsewhere would not pass on */
    env: Record<string, string>;
}
/** The server's launch from where this CLI runs: the built entry, or the source through tsx's loader. */
export declare function launchOf(entry: string, flags: string[], env?: NodeJS.ProcessEnv): Launch;
/** The add command or config entry for each client, as text to copy. */
export declare function printConfig(l: Launch, name?: string): string;
