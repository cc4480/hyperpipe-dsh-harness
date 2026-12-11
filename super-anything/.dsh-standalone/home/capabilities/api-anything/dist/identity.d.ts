interface KeyFile {
    /** the raw 32-byte public key, base64url */
    publicKey: string;
    /** PKCS#8 PEM */
    privateKey: string;
    createdAt: string;
}
export declare const keyFile: () => string;
export declare const settingsFile: () => string;
export declare function ensureKey(): KeyFile;
/** The headers that sign a request to the registry (see `signingText`). */
export declare function signedHeaders(method: string, path: string, body: string, now?: number): Record<string, string>;
export interface Settings {
    /** share public reads this install learns or heals, and report how calls go. Off until the user answered. */
    share: boolean;
    /** when the user answered `QUESTION`, ISO time; absent: never asked */
    askedAt?: string;
    /** an idle MCP server tests a few new shared operations a day from this network. Off unless answered yes. */
    verify: boolean;
    /** when `verify` was answered, ISO time; absent: never asked */
    verifyAskedAt?: string;
    /**
     * "migrated": `verify` was not asked, but carried over from a `share` answer given to the old
     * question, which also covered background verification.
     */
    verifyFrom?: "asked" | "migrated";
    /** no request goes to the registry at all (`setup --local-only`); `API_ANYTHING_LOCAL_ONLY=1` too */
    localOnly?: true;
}
export declare const QUESTION = "Help build the shared catalog? Your agent will share operations it learns from public pages (never your cookies or logins) and report under this install's anonymous key whether calls work. Site searches go to the catalog either way, unless you choose local-only.";
export declare const VERIFY_QUESTION = "Also let an idle server test up to 20 new shared operations a day from your network? No cookies, public https hosts only.";
/** Why settings.json exists but cannot be read, naming the file; undefined when it reads (or is absent). */
export declare function settingsProblem(): string | undefined;
/** How the user gets a readable settings.json back, for a `next`. */
export declare const settingsFix: () => string;
export declare const loadSettings: () => Settings;
/** `verify` is always written: a file without it is one an older version wrote, which `migrate` reads. */
export declare function saveSettings(s: Omit<Settings, "verify"> & {
    verify?: boolean;
}): void;
/**
 * Keeps the user's answer to `QUESTION`: it is not asked again. A no also turns verification off, since
 * its outcomes go to the catalog as reports. `verify` is always written, so the migration below never
 * mistakes this answer for one to the old question.
 */
export declare function answerShare(share: boolean): void;
/** Keeps the user's answer to `VERIFY_QUESTION`. */
export declare function answerVerify(verify: boolean): void;
/**
 * Turns local-only mode on or off in settings.json. The one writer that replaces an unreadable file: the
 * flag it cannot read back is the one the user is choosing now. The rest starts unanswered.
 */
export declare function setLocalOnly(on: boolean): void;
/**
 * No request goes to the registry: `API_ANYTHING_LOCAL_ONLY=1`, or `setup --local-only`, or a
 * settings.json that cannot be read (fail closed; never written back, see `current`).
 */
export declare const localOnly: () => boolean;
/** How the user turns local-only mode off, for a `next`. */
export declare const localOnlyOff: () => string;
export {};
