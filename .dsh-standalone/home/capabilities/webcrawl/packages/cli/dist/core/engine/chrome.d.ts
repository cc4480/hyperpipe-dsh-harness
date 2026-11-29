export { DEFAULT_CONNECT_TIMEOUT_MS, DEFAULT_TIMEOUT_MS, VIRTUAL_TIME_MS, discoverChromeBinaries, findPlaywrightHeadlessShell, installedChromePath, isLocalChromeAvailable, parseDevToolsActivePort, chromeCdpArgs, chromeDumpDomArgs, killProcessGroup, resolveChromeConnectTimeoutMs, resolveChromeTimeoutMs, type ChromeHeadlessMode, } from "./chrome-launch.js";
export { ChromeConnectError } from "./chrome-cdp.js";
export interface ChromeRenderAttempt {
    ok: boolean;
    method: string;
    ms: number;
    error?: string;
}
export interface ChromeRenderResult {
    html: string | null;
    method?: string;
    error?: string;
    attempts: ChromeRenderAttempt[];
}
/**
 * Render `url` in local Chrome and return the hydrated HTML, or null when
 * Chrome is missing, times out, or produces nothing.
 */
export declare function renderViaLocalChrome(url: string, opts?: {
    timeoutMs?: number;
    connectTimeoutMs?: number;
    binaries?: string[];
}): Promise<string | null>;
/**
 * Same as `renderViaLocalChrome` but with the attempt log and an actionable
 * error when every driver fails. Callers that need to report honest JS-render
 * failures should use this.
 */
export declare function renderViaLocalChromeDetailed(url: string, opts?: {
    timeoutMs?: number;
    connectTimeoutMs?: number;
    binaries?: string[];
}): Promise<ChromeRenderResult>;
