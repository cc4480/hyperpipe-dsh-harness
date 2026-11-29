/**
 * Minimal Chrome DevTools Protocol client for local JS rendering.
 *
 * Drive a real Chrome over CDP instead of dump-dom, wait until the DOM is
 * actually ready, and always bound the session with a hard timeout. No
 * puppeteer/playwright dependency.
 */
import { spawn } from "node:child_process";
import { type ChromeHeadlessMode } from "./chrome-launch.js";
/** Chrome spawned but CDP never became ready. `hung` is true when the process was still alive. */
export declare class ChromeConnectError extends Error {
    readonly hung: boolean;
    constructor(message: string, hung?: boolean);
}
export interface CdpSnapshot {
    html: string;
    title: string;
    textLen: number;
    readyState: string;
}
export interface CdpRenderOptions {
    timeoutMs: number;
    /** CDP launch/connect budget. Defaults to 4s (`WEBCRAWL_CHROME_CONNECT_TIMEOUT_MS`). */
    connectTimeoutMs?: number;
    headless: ChromeHeadlessMode;
    /** Injected for tests. */
    spawnChrome?: typeof spawn;
}
export declare function renderUrlViaCdp(chromePath: string, url: string, opts: CdpRenderOptions): Promise<CdpSnapshot>;
