import { type SkillResult } from "./skill.js";
export interface Entry {
    command: string;
    args: string[];
    env?: Record<string, string>;
}
export declare const VERSION: string;
/** The npx entry, unpinned (`npx` fetches the newest release at each start) or pinned to this version. */
export declare const serverEntry: (pin?: boolean) => Entry;
/** The entry for agents that start from the user's shell (Claude Code, Codex) and so find npx on PATH. */
export declare const SERVER: Entry;
export declare const AGENTS: readonly ["claude-code", "codex", "cursor", "claude-desktop", "hermes", "gemini", "vscode"];
export type Agent = (typeof AGENTS)[number];
export declare const paths: {
    claudeJson: () => string;
    claudeSkill: () => string;
    codexHome: () => string;
    codexToml: () => string;
    agentsSkill: () => string;
    cursorJson: () => string;
    desktopJson: () => string;
    geminiJson: () => string;
    vscodeJson: () => string;
    hermesHome: () => string;
    hermesYaml: () => string;
    hermesSkill: () => string;
};
/** Whether `cmd` is an executable on PATH. */
export declare function onPath(cmd: string): string | undefined;
/**
 * The agents installed here: the command on PATH, or a file the agent writes itself. A bare directory
 * is no sign: one left behind (an uninstall, another tool's skills dir) would get a config the
 * machine never runs.
 */
export declare function detect(): Agent[];
/**
 * `added`: connected now. `unchanged`: already exactly this. `updated`: setup's npx entry, its pin moved
 * (`--pin`). `kept`: another api-anything entry is there, left as it is. `printed`: the config can't be
 * edited, the entry is printed for a person to add.
 */
type Status = "added" | "unchanged" | "updated" | "kept" | "would add" | "would update" | "printed" | "failed";
export interface AgentResult {
    agent: Agent;
    mcp: Status;
    /** the version the entry in the config is pinned to, when it is pinned */
    pinned?: string;
    /** how it was (or would be) added: the agent's own CLI, or an edit of its config file */
    via?: "cli" | "file";
    file: string;
    backup?: string;
    /** the existing entry, when it is kept */
    entry?: unknown;
    skill?: SkillResult["skill"];
    skillDir?: string;
    skillBackup?: string;
    skillNote?: string;
    error?: string;
}
/**
 * The entry for a GUI app (Cursor, Claude Desktop, VS Code). It starts with a minimal PATH, where npx from nvm or
 * Homebrew is not found: so the npx setup would run, by its absolute path, with node's directory on PATH
 * (npx is a node script).
 */
export declare function guiServer(pin?: boolean): Entry;
/**
 * Each agent whose config has an api-anything entry, and the version it is pinned to: `false` for the
 * unpinned npx entry (the newest release at each start), `"custom"` for an entry setup did not write.
 */
export declare function configPins(): {
    agent: Agent;
    file: string;
    pinned: string | false | "custom";
}[];
/** `named`: --agents. `asked`: the terminal question. `would ask`: a dry run on a terminal. `none`: no terminal and no --agents. */
export type Selection = "named" | "asked" | "would ask" | "none";
export interface SetupOptions {
    /** the agents to connect; "all" is each one found but Hermes. Absent: `choose` asks, else none is. */
    agents?: (Agent | "all")[];
    /** asks which of the agents found to connect; given only when a person can answer (a TTY) */
    choose?: (offer: Agent[], o: {
        hermes: boolean;
    }) => Promise<Agent[]>;
    dryRun?: boolean;
    /** the answer given by flag (--yes, --no-share) */
    share?: boolean;
    /** background verification by flag (--verify, --no-verify) */
    verify?: boolean;
    /** local-only by flag (--local-only, --no-local-only) */
    localOnly?: boolean;
    /** pin every entry written to this version (--pin) */
    pin?: boolean;
    /** asks a yes/no question with its default; given only when a person can answer (a TTY) */
    ask?: (question: string, yes: boolean) => Promise<boolean>;
}
export interface SetupResult {
    ok: boolean;
    dryRun?: true;
    /** the agents found on this machine */
    found: Agent[];
    selection: Selection;
    agents: AgentResult[];
    /** found, not connected by this run and without an entry already: why, and the command that connects it */
    notConnected: {
        agent: Agent;
        reason: string;
        command: string;
    }[];
    browser: {
        available: boolean;
        name?: string;
        note: string;
    };
    key: {
        file: string;
        created: boolean;
        publicKey?: string;
    } | {
        file: string;
        wouldCreate: true;
    };
    /** undefined: not asked yet (no TTY and no flag), so nothing is shared */
    share?: boolean;
    shareAsked: boolean;
    /** background verification; undefined: not asked yet, so it is off */
    verify?: boolean;
    localOnly: boolean;
    /** the version this run pins entries to (--pin) */
    pin?: string;
}
export declare function setup(o?: SetupOptions): Promise<SetupResult>;
/**
 * Records the answers given by flag, and asks the ones not answered yet when a person can answer:
 * sharing (default yes), then, only after a yes, background verification (default no).
 */
export declare function record(given: {
    share?: boolean;
    verify?: boolean;
}, o?: {
    dryRun?: boolean;
    ask?: SetupOptions["ask"];
}): Promise<{
    share?: boolean;
    shareAsked: boolean;
    verify?: boolean;
}>;
/** A yes/no on the terminal: Enter is `yes`, the default the question shows. */
export declare function askYesNo(question: string, yes?: boolean): Promise<boolean>;
/**
 * The agent picks of a typed answer, or undefined when it is none of: Enter (all of `offer`), numbers
 * like `1,3` or `1 3`, `n` (none).
 */
export declare function pickAgents(answer: string, offer: Agent[]): Agent[] | undefined;
/** Asks on the terminal which of the agents found to connect, once. */
export declare function askAgents(offer: Agent[], o: {
    hermes: boolean;
}): Promise<Agent[]>;
/** Sharing, verification and local-only, as the summary says them, each plainly on or off. */
export declare function answersSummary(r: {
    dryRun?: true;
    share?: boolean;
    verify?: boolean;
    localOnly: boolean;
}): string[];
export declare function summary(r: SetupResult): string;
export {};
