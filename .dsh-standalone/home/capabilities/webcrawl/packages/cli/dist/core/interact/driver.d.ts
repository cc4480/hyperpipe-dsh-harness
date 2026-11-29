import { CDP_PORT, type StepResultLine } from "./vm.js";
import { type RemoteProvider, type RemoteSessionCost } from "./remote.js";
/** Where STEP_SCRIPT runs when the browser itself is hosted by a remote provider. */
export type StepRunner = {
    kind: "sandbox";
    sandboxId: string;
} | {
    kind: "local";
    scriptPath: string;
    playwright: string;
};
export type BrowserHandle = {
    kind: "sandbox";
    sandboxId: string;
} | {
    kind: "local";
    cdp: string;
    pid: number;
    scriptPath: string;
    playwright: string;
} | {
    kind: "remote";
    provider: RemoteProvider;
    sessionId: string;
    cdpUrl: string;
    /** Headers the CDP websocket needs (e.g. Cloudflare bearer auth). */
    cdpHeaders?: Record<string, string>;
    startedAt: number;
    runner: StepRunner;
};
export type StepAction = Record<string, unknown> & {
    type: string;
};
/**
 * True when some browser backend can run. Checked before starting a run so we never fake success.
 * On Vercel (VERCEL=1) the OIDC token is not in env at request time: it arrives in the
 * `x-vercel-oidc-token` request header, which @vercel/sandbox reads via @vercel/oidc.
 */
export declare function interactBrowserAvailable(): boolean;
export declare function interactBackend(): "local" | "sandbox" | "none";
/**
 * Path to a real, user-installed Chrome when one exists, else null.
 * Anti-bot vendors (DataDome, Akamai) fingerprint the automation build of
 * Chromium and serve degraded pages to it, while the same engine driving a
 * real installed Chrome gets full content — practitioner reports confirm
 * this on DataDome-protected sites. Priority: explicit env override, then
 * the standard per-OS install locations.
 */
export declare function installedChromePath(): string | null;
export declare function startBrowser(opts?: {
    timeoutMs?: number;
    userAgent?: string;
    remote?: RemoteProvider | null;
    domain?: string;
    proxy?: string;
}): Promise<BrowserHandle>;
export declare function runBrowserStep(handle: BrowserHandle, action: StepAction): Promise<StepResultLine>;
/**
 * Stops the browser. For a remote provider, returns what the session cost (null
 * when unknown). With `keepWarm`, a sandbox browser is left running and
 * registered (domain + sandboxId + UA) so the next call reconnects to it via
 * `Sandbox.get` instead of cold-booting — the caller must pass `domain`.
 * Evicted warm entries (over the cap) are stopped here so idle compute
 * does not linger.
 */
export declare function stopBrowser(handle: BrowserHandle, opts?: {
    keepWarm?: boolean;
    domain?: string;
    userAgent?: string;
    cookieHeader?: string;
}): Promise<RemoteSessionCost | null>;
export { CDP_PORT };
