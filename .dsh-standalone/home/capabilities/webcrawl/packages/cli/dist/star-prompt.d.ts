/** Public repo URL used in the occasional CLI star nudge. */
export declare const STAR_REPO_URL = "https://github.com/brainfish-ai/webcrawl-anything";
/** One-line message printed to stderr (dim when color is allowed). */
export declare const STAR_PROMPT_MESSAGE = "like webcrawl? star us: https://github.com/brainfish-ai/webcrawl-anything";
/** Show at most once per day on eligible successful interactive runs. */
export declare const STAR_PROMPT_INTERVAL_MS: number;
export interface StarPromptState {
    lastShownAt: number;
}
export interface StarPromptGateInput {
    isStdoutTTY: boolean;
    env: NodeJS.ProcessEnv;
    jsonOutput: boolean;
    /** When true, never print (MCP stdio must stay clean). */
    mcpStdio?: boolean;
    nowMs: number;
    lastShownAtMs: number | null;
}
export declare function starPromptStatePath(env?: NodeJS.ProcessEnv): string;
/** True when CI is set to a truthy value (empty / 0 / false / no do not count). */
export declare function isCiEnv(env: NodeJS.ProcessEnv): boolean;
export declare function isStarPromptOptedOut(env: NodeJS.ProcessEnv): boolean;
/**
 * Pure gating for the occasional GitHub star nudge.
 * Never shows for MCP stdio, non-TTY stdout, JSON output, CI, opt-out, or within the interval.
 */
export declare function shouldShowStarPrompt(input: StarPromptGateInput): boolean;
export declare function formatStarPromptLine(useColor: boolean): string;
export declare function readStarPromptState(path: string): StarPromptState | null;
export declare function writeStarPromptState(path: string, state: StarPromptState): void;
export interface MaybeShowStarPromptOpts {
    isStdoutTTY: boolean;
    env: NodeJS.ProcessEnv;
    jsonOutput: boolean;
    mcpStdio?: boolean;
    /** Prefer stderr so piped stdout stays clean even if a gate is wrong. */
    write: (s: string) => void;
    stateFile?: string;
    nowMs?: number;
    readState?: () => StarPromptState | null;
    writeState?: (state: StarPromptState) => void;
}
/**
 * Optionally print the star nudge. Failures reading/writing state are swallowed.
 * Returns whether the message was printed.
 */
export declare function maybeShowStarPrompt(opts: MaybeShowStarPromptOpts): boolean;
