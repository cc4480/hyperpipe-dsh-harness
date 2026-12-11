/**
 * Scripts that run inside the interact sandbox VM.
 *
 * Layout inside the VM:
 *   /opt/wc/node_modules/playwright   Playwright client (used over CDP only)
 *   /opt/wc/step.mjs                  runs ONE action against the live browser
 *   Chromium listens on 127.0.0.1:9222 (started detached, survives across commands)
 *
 * The step runner is plain JS so it can also run locally against a desktop
 * Chromium in tests (set WC_PLAYWRIGHT / WC_CDP).
 */
export declare const VM_ROOT = "/opt/wc";
export declare const CDP_PORT = 9222;
export declare const STEP_SCRIPT_PATH = "/opt/wc/step.mjs";
/** One-time VM setup. Baked into a snapshot; also used as a slow fallback. */
export declare const SETUP_SCRIPT: string;
export declare function chromeArgs(opts?: {
    userAgent?: string;
    width?: number;
    height?: number;
    proxy?: string;
}): string[];
/** Waits until the CDP endpoint answers. Exit 1 if it never does. */
export declare const WAIT_FOR_CDP_SCRIPT = "for i in $(seq 1 50); do curl -sf http://127.0.0.1:9222/json/version >/dev/null && echo up && exit 0; sleep 0.2; done; echo \"browser did not start\" >&2; exit 1";
/**
 * Step runner. Usage: node step.mjs '<json action>'
 * Prints exactly one line: `WCRESULT {"ok":true,...}`.
 * Never throws: failures are reported as { ok: false, error }.
 */
export declare const STEP_SCRIPT: string;
export type StepResultLine = {
    ok: boolean;
    url?: string;
    title?: string;
    error?: string;
    data?: {
        status?: number | null;
        html?: string;
        value?: unknown;
    };
};
/** Parses the WCRESULT line emitted by STEP_SCRIPT. */
export declare function parseStepOutput(stdout: string, stderr?: string): StepResultLine;
