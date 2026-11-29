/** The version marker inside a sealed file's envelope; a later format gets another number. */
export declare const SEALED = "api-anything/1";
/**
 * The first line of every sealed file. It is not JSON on purpose: api-anything 0.3.2 and earlier read
 * a session file with JSON.parse and throw on anything else, so an older version refuses a sealed
 * file loudly instead of reading it as an empty session and saving plaintext over it.
 */
export declare const MAGIC = "#api-anything-sealed\n";
/**
 * Where the data key is kept. `get` answers undefined when the store holds none. A store that does
 * not exist on this machine throws `KeyUnavailable`; any other throw is a failure of a store that
 * does exist (a locked keychain, a timeout), which refuses the write.
 */
export interface KeyStore {
    /** shown in messages and recorded in each sealed file: "macos-keychain", "secret-tool", "dpapi" */
    readonly name: string;
    get(): Buffer | undefined;
    /** store a new key; may replace one another process stored meanwhile (creation is locked, and read back) */
    put(key: Buffer): void;
    /**
     * The file whose lock (`lockPath`) guards creating this store's key. A store shared by every home
     * of the user (Keychain, Secret Service) locks per user; by default, per home.
     */
    readonly lock?: string;
}
/** The key store this platform names is not here at all: no binary, no session bus, no keyring service. */
export declare class KeyUnavailable extends Error {
}
export declare class SealError extends Error {
    readonly next: string;
    constructor(message: string, next: string);
}
export type Sealing = {
    sealed: true;
    key: string;
} | {
    sealed: false;
    why: string;
    /** API_ANYTHING_PLAINTEXT=1: the user chose plaintext, so nothing warns */
    chosen: boolean;
};
/**
 * The lock for a store every home of this user shares: in the user's runtime directory (Linux) or
 * temporary directory (per user on macOS), never in one home, so two homes cannot each create a key.
 */
export declare const userKeyLock: () => string;
/**
 * The login Keychain through /usr/bin/security. An item `security` adds lists `security` itself as a
 * trusted application in its access control, so a later `find-generic-password` by the same binary
 * reads it without a dialog. The secret goes in on stdin (`security -i`), never on the command line.
 */
export declare const macosKeychain: (bin?: string) => KeyStore;
/** The Secret Service through libsecret's `secret-tool`, when it is installed and a session bus answers. */
export declare const secretTool: () => KeyStore;
/** Windows DPAPI (CurrentUser) through PowerShell; the protected blob is kept in the home folder. */
export declare const dpapi: () => KeyStore;
/** Tests: use this store (null: none), or the platform's again (undefined). Forgets every cached key. */
export declare function setKeyStore(store: KeyStore | null | undefined): void;
/** Told once per process when a credential file is written unsealed and the user did not choose that. */
export declare function onPlaintext(fn: (why: string) => void): void;
/**
 * Run fn holding the lock that guards creating a key: `withLock`'s lock, with a longer wait, since
 * its holder may wait on a keychain or Secret Service prompt.
 */
export declare function keyLock<T>(file: string, fn: () => T, waitMs?: number): T;
/** Whether credential files are sealed here, and if not, why. Makes the key on first need, as a save would. */
export declare function sealing(): Sealing;
/** Whether a file's text (all of it, or only its start) is sealed. */
export declare function isSealedText(text: string): boolean;
/**
 * A JSON file that may be sealed, or plaintext from before sealing (or from a home with no key).
 * `label` binds the file to what it is (`session:<site>`), so one cannot be swapped for another.
 */
export declare function readSealed<T>(file: string, fallback: T, label: string, next: string): T;
/** Write `text` sealed when there is a key, else as 0600 plaintext (and say so once); throws `SealError` when a key failed. */
export declare function writeSealed(file: string, text: string, label: string): void;
/** The warning a front end prints for `onPlaintext`. */
export declare const plaintextWarning: (why: string) => string;
/** The names of the plaintext files in sessions/ or captures/: what `status` reports. */
export declare function plaintextFiles(dir: "sessions" | "captures"): string[];
/** The plaintext session files under this home. */
export declare const plaintextSessions: () => string[];
