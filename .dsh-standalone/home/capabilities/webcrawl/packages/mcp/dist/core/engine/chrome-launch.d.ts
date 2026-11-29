import type { ChildProcess } from "node:child_process";
export declare const DUMP_MAX_BYTES: number;
/** Page navigation + DOM-wait budget once Chrome is answering over CDP. */
export declare const DEFAULT_TIMEOUT_MS = 18000;
/**
 * How long to wait for Chrome to accept CDP after spawn. Kept short and
 * separate from `DEFAULT_TIMEOUT_MS` so a hung binary fails fast while a
 * slow but working JS page (often ~7s) still has time to render.
 */
export declare const DEFAULT_CONNECT_TIMEOUT_MS = 4000;
export declare const VIRTUAL_TIME_MS = 10000;
/** `opts.timeoutMs`, else `WEBCRAWL_CHROME_TIMEOUT_MS`, else 18s. */
export declare function resolveChromeTimeoutMs(override?: number): number;
/** `opts.connectTimeoutMs`, else `WEBCRAWL_CHROME_CONNECT_TIMEOUT_MS`, else 4s. */
export declare function resolveChromeConnectTimeoutMs(override?: number): number;
export type ChromeHeadlessMode = "new" | "old" | "shell";
export declare function killProcessGroup(pid: number | undefined, child?: Pick<ChildProcess, "kill">): void;
export declare function headlessFlag(mode: ChromeHeadlessMode, binaryPath: string): string[];
export declare function chromeCdpArgs(opts: {
    port: number;
    profile: string;
    headless: ChromeHeadlessMode;
    binaryPath?: string;
}): string[];
export declare function chromeDumpDomArgs(opts: {
    profile: string;
    headless: ChromeHeadlessMode;
    url: string;
    timeoutMs: number;
    binaryPath?: string;
}): string[];
/**
 * First line of Chrome's DevToolsActivePort file is the chosen port when
 * `--remote-debugging-port=0`.
 */
export declare function parseDevToolsActivePort(text: string): number | null;
export declare function defaultChromeInstallPaths(): string[];
/** Playwright's chrome-headless-shell, if a previous `playwright install` left it on disk. */
export declare function findPlaywrightHeadlessShell(): string[];
/**
 * Path to a real installed Chrome/Chromium, or null.
 * Priority: WEBCRAWL_CHROME_PATH, INTERACT_CHROME_PATH, CHROME_PATH, then per-OS
 * defaults (same locations `webcrawl doctor` checks). Env overrides are returned
 * even if the file is missing so tests can point at a stub binary.
 */
export declare function installedChromePath(): string | null;
export declare function isLocalChromeAvailable(): boolean;
/** Distinct binaries to try, env override first, then system Chrome, then headless-shell. */
export declare function discoverChromeBinaries(): string[];
