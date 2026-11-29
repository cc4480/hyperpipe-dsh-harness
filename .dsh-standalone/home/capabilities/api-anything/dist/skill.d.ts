/** Where agents read user skills: Claude Code its own folder; Codex, Cursor, Gemini CLI and VS Code ~/.agents/skills. */
export declare const skillDirs: {
    claude: () => string;
    agents: () => string;
};
export type SkillStatus = "installed" | "updated" | "unchanged" | "kept" | "would install" | "would update";
export interface SkillResult {
    skill: SkillStatus;
    skillDir: string;
    /** where the copy it replaced went, when that copy was not one api-anything left untouched */
    skillBackup?: string;
    /** why a copy was kept */
    skillNote?: string;
}
/** The skill this package ships, and its hash. */
export declare function packageSkill(): {
    files: Map<string, string>;
    hash: string;
};
/** Positive when version `a` is newer than `b` (numeric parts, then a release over its prereleases). */
export declare function compareVersions(a: string, b: string): number;
/**
 * Puts this package's skill at `dir`. `setup` (the user ran it) installs a missing copy and replaces an
 * edited one after backing it up. `refresh` (nothing asked) touches only a copy that is there and is
 * either one api-anything installed and nobody edited, now an older version, or one from before stamps;
 * it never installs. Neither replaces a copy from a newer version, nor a link (a checkout someone points
 * at). Undefined: refresh found nothing to do it for.
 */
export declare function installSkill(dir: string, o: {
    mode: "setup" | "refresh";
    dryRun?: boolean;
}, packaged?: () => ReturnType<typeof packageSkill>): SkillResult | undefined;
/** Remembers the copies setup made, for `refreshSkills`. */
export declare function recordSkillDirs(dirs: string[]): void;
/**
 * Refreshes the copies this install's setup recorded. An install with its own API_ANYTHING_HOME (a test,
 * a second profile) touches only its own; the default one also takes the usual folders, where a setup
 * from before the record put its copies.
 */
export declare function refreshSkills(): SkillResult[];
