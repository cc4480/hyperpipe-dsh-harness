import { loadSettings } from "./identity.js";
import { siteFetch } from "./proxy.js";
import { registryRequest, upgradeBundled } from "./registry.js";
const queue = [];
const MAX_QUEUE = 1000;
const BATCH = 50;
const pending = new Set();
/** aborted when the process stops waiting for background work, so no fetch holds it open */
let stopper = new AbortController();
/** A call's class as a report's outcome; a call refused before anything was sent reports nothing. */
export function outcomeOf(c) {
    if (c === "ok")
        return "ok";
    if (c === "drift" || c === "error")
        return "fail";
    if (c === "auth" || c === "blocked" || c === "rate" || c === "input")
        return c;
    return undefined;
}
export function queueReport(r) {
    if (queue.length < MAX_QUEUE)
        queue.push(r);
}
/** Run `task` in the background: a failure is dropped, and `settle` waits for it. */
export function background(task) {
    const signal = stopper.signal;
    const p = Promise.resolve()
        .then(() => task(signal))
        .catch(() => undefined)
        .finally(() => pending.delete(p));
    pending.add(p);
}
/** Send what is queued, signed, in batches; with sharing off it is dropped unsent. */
export async function flushReports(signal = stopper.signal) {
    const all = queue.splice(0);
    if (!all.length || !loadSettings().share)
        return;
    for (let i = 0; i < all.length; i += BATCH)
        await registryRequest("/v1/reports", {
            method: "POST",
            body: { reports: all.slice(i, i + BATCH) },
            signed: true,
            timeoutMs: 10_000,
            signal,
        }).catch(() => undefined);
}
/** Wait for the background work, then flush, for at most `ms`; what is left then is stopped. */
export async function settle(ms) {
    let timer;
    let finished = false;
    const done = (async () => {
        while (pending.size)
            await Promise.all(pending);
        await flushReports();
    })().finally(() => {
        finished = true;
    });
    await Promise.race([done, new Promise((r) => (timer = setTimeout(r, ms)))]);
    clearTimeout(timer);
    // a flush in flight has already emptied the queue, and is no pending task: stop it too
    if (!finished) {
        stopper.abort();
        stopper = new AbortController();
        queue.length = 0;
    }
}
/** How long `shutdown` gives background work (a bundled site's upgrade, queued reports) before stopping it. */
export const SHUTDOWN_MS = 2_000;
/**
 * Let a library caller's process exit: background registry work gets up to `SHUTDOWN_MS` to finish
 * and flush queued reports, then whatever is still in flight is aborted, and the browser is closed.
 */
export async function shutdown() {
    try {
        await settle(SHUTDOWN_MS);
    }
    finally {
        const { closeBrowser } = await import("./browser.js");
        await closeBrowser();
    }
}
/**
 * After a call of `op` (its spec as the call found it). A healed op is reported as a failure of the
 * version it was, whose stored request drifted, and its repair is shared back (share.ts healBack).
 * `args`: the call's own, which a heal learned from and its heal-back must not share a copy of.
 */
export function afterCall(site, op, source, r, o = {}) {
    try {
        // a consent page asks this visitor a question: it says nothing about the version or the bundled spec
        if (!loadSettings().share || r.wall)
            return;
        const version = op.version;
        if (version) {
            const outcome = r.healed ? "fail" : outcomeOf(r.class);
            if (outcome)
                queueReport({ hash: version.hash, outcome, ...(r.tier ? { tier: r.tier } : {}), ms: r.ms });
            if (r.healed)
                background(async (signal) => {
                    const { healBack } = await import("./share.js");
                    await healBack(site, op.name, version.hash, {
                        ...o,
                        fetchImpl: withSignal(o.fetchImpl ?? siteFetch, signal),
                        signal,
                    });
                });
        }
        else if (source === "bundled" && outcomeOf(r.class))
            background((signal) => upgradeBundled(site, { signal }));
    }
    catch {
        // ponytail: a report lost to an unreadable settings file is a report lost, never the call's answer
    }
}
/** `f`, stopped with `signal` too. */
export const withSignal = (f, signal) => (input, init) => f(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, signal]) : signal });
