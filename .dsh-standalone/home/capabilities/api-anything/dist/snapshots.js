/**
 * A read's kept `ok` answers, in `~/.api-anything/snapshots/<hash>.json`: a cache entry (what
 * `maxAgeMs` answers from) and, apart from it, each watcher's baseline (what `changes` compares
 * with). Kept only for a call that asked for one of them. The answer can hold the user's own data, so
 * each file is sealed like a session (seal.ts) and 0600, its name says nothing of the args or the
 * session, and one unused for 30 days is removed.
 */
import { createHash, createHmac, randomBytes } from "node:crypto";
import { readdirSync, rmSync, statSync, utimesSync } from "node:fs";
import { basename, join } from "node:path";
import { canonical } from "./changes.js";
import { asText } from "./codec.js";
import { filledCookies, filledValues, requestArgs } from "./http.js";
import { readSealed, writeSealed } from "./seal.js";
import { cookiesFor, home, mayCarryAccount, readJson, withLock, writePrivate } from "./session.js";
export const KEEP_SNAPSHOT_MS = 30 * 24 * 60 * 60_000;
/** an answer larger than this is not kept */
export const SNAPSHOT_BYTES = 16 * 1024 * 1024;
/** the watcher a `changes` call without `watch` compares for */
export const DEFAULT_WATCH = "default";
const PRUNE_EVERY_MS = 60 * 60_000;
let prunedAt = 0;
/** When a kept answer was taken and how old it is: tests move it on rather than sleep. */
export const clock = { now: () => Date.now() };
const dir = () => join(home(), "snapshots");
const sha = (text) => createHash("sha256").update(text).digest("hex");
/* ------------------------------------------------------------- identities */
const saltFile = () => join(home(), "snapshot-salt");
let ownSalt;
const salts = new Map();
/** A random local secret, kept beside (never inside) the snapshots: a home that cannot keep one gets this process's own. */
function salt() {
    const file = saltFile();
    const known = salts.get(file);
    if (known)
        return known;
    try {
        const s = withLock(file, () => {
            const kept = readJson(saltFile(), {});
            if (typeof kept?.salt === "string" && /^[0-9a-f]{64}$/.test(kept.salt))
                return kept.salt;
            const fresh = randomBytes(32).toString("hex");
            writePrivate(saltFile(), JSON.stringify({ salt: fresh }));
            return fresh;
        });
        salts.set(file, s);
        return s;
    }
    catch {
        ownSalt ??= randomBytes(32).toString("hex");
        return ownSalt;
    }
}
/**
 * Who the answer was for, without saying it: an HMAC under the local salt of the cookies the op's
 * request carries (in its Cookie header, or filled into it by a `cookie:` ref) and the session
 * values it fills, or `signed-out` when it carries none. A cookie
 * known by its name to carry no account (`ANONYMOUS_COOKIE`: analytics, bot management, CSRF) is left
 * out, since several of them rotate on every answer and would make each call a new identity. A name a
 * signed-out visit is given (`guestCookies`) stays in: a site may sign the user in under that cookie.
 */
export function sessionPrint(op, session, loginCookies) {
    let cookies = [];
    try {
        const sent = cookiesFor(session.cookies, op.request.url).map((c) => [c.name, c.value]);
        // a cookie: ref may put a cookie of another host of the site in a header or the body, where the
        // Cookie header does not show it: that request is an account's too
        const filled = filledCookies(op, session).filter(([n, v]) => !sent.some(([m, w]) => m === n && w === v));
        cookies = [...sent, ...filled]
            .filter(([name, value]) => value && mayCarryAccount(name, loginCookies))
            .sort(([a, x], [b, y]) => (a === b ? (x < y ? -1 : 1) : a < b ? -1 : 1));
    }
    catch {
        cookies = session.cookies.map((c) => [c.name, c.value]).sort();
    }
    const values = filledValues(op, session)
        .sort()
        .map((k) => [k, session.values[k]]);
    if (!cookies.length && !values.length)
        return "signed-out";
    return createHmac("sha256", salt())
        .update(JSON.stringify([cookies, values]))
        .digest("hex");
}
/** The args as the request takes them (`requestArgs`: defaults filled, coerced, checked), as text; throws for args no request can carry. */
export function argsText(op, args) {
    const vals = requestArgs(op, args);
    return Object.keys(vals)
        .sort()
        .map((k) => {
        const v = vals[k];
        return [k, v && typeof v === "object" ? canonical(v) : asText(v)];
    });
}
/** The cache entry's file name: site, op, args and session, hashed; none of them is written in it. */
export const cacheKey = (id) => sha(JSON.stringify(["cache", id.site, id.op.name, argsText(id.op, id.args), id.session])).slice(0, 32);
/** A watcher's baseline: its own file, apart from the cache and from every other watcher's. */
export const watchKey = (id, watch) => sha(JSON.stringify(["watch", watch, id.site, id.op.name, argsText(id.op, id.args), id.session])).slice(0, 32);
/** What answers the op: its request, slots, params, recipe, tier and address. A cache entry of another op is no hit. */
export const opPrint = (site, op) => sha(canonical({
    baseUrl: site.baseUrl,
    request: op.request,
    slots: op.slots,
    volatile: op.volatile,
    params: op.params,
    public: op.public,
    trigger: op.trigger,
    match: op.match,
    response: { ...op.response, shape: undefined },
    minTier: op.minTier,
    paging: op.paging,
}) ?? "").slice(0, 32);
/** The op's response recipe: a baseline survives a heal of the request, not a changed answer's shape. */
export const recipeOf = (op) => sha(canonical({ ...op.response, shape: undefined }) ?? "").slice(0, 16);
/* ------------------------------------------------------------------ files */
const fileOf = (key) => join(dir(), `${key}.json`);
// Every snapshot goes to and from disk through these two, sealed. A key error is a miss on read, and
// on save an answer not kept (`Saved.reason`), never one kept in plaintext.
const label = (file) => `snapshot:${basename(file, ".json")}`;
const put = (file, text) => writeSealed(file, text, label(file));
const get = (file) => readSealed(file, undefined, label(file), `delete ${file}`);
/** The kept answer, if any; reading it counts as use for the 30 days. */
export function loadSnapshot(key, now = Date.now()) {
    const file = fileOf(key);
    try {
        const s = get(file);
        if (!s || typeof s !== "object" || typeof s.at !== "number" || typeof s.op !== "string")
            return undefined;
        try {
            utimesSync(file, new Date(now), new Date(now));
        }
        catch {
            /* a read-only home still answers */
        }
        return s;
    }
    catch {
        return undefined;
    }
}
/** Keep `s` in place of the last; when it could not be, why (too large, or a home that cannot be written). */
export function saveSnapshot(key, s, now = Date.now()) {
    try {
        const text = JSON.stringify(s);
        const file = fileOf(key);
        const bytes = Buffer.byteLength(text);
        if (bytes > SNAPSHOT_BYTES) {
            rmSync(file, { force: true });
            return { kept: false, reason: `the answer is ${bytes} bytes, over the ${SNAPSHOT_BYTES} kept` };
        }
        put(file, text);
        if (now - prunedAt > PRUNE_EVERY_MS)
            prune(now);
        return { kept: true };
    }
    catch (e) {
        return { kept: false, reason: `it could not be written (${e.message.split("\n")[0]})` };
    }
}
/**
 * Read the last answer and keep the next one under the file's lock, so concurrent calls compare in
 * turn. `saved`: whether `next` was kept (undefined when there was none to keep). Without the lock
 * (busy, or a home that cannot be written) fn still compares with the last answer, and nothing is kept.
 */
export function swapSnapshot(key, fn) {
    let ran = false;
    try {
        return withLock(fileOf(key), () => {
            ran = true;
            const r = fn(loadSnapshot(key));
            return { out: r.out, ...(r.next ? { saved: saveSnapshot(key, r.next) } : {}) };
        });
    }
    catch (e) {
        if (ran)
            throw e;
        const r = fn(loadSnapshot(key));
        const reason = `its lock could not be taken (${e.message.split("\n")[0]})`;
        return { out: r.out, ...(r.next ? { saved: { kept: false, reason } } : {}) };
    }
}
/**
 * Remove what nobody read or wrote for 30 days: old answers, and the temp and old-format lock files of
 * a crashed process. A `.lk` lock is kept: its mtime never moves, and removing one a process holds or
 * waits on would let another take a second lock on a new file (lock.ts). It is empty.
 */
export function prune(now = Date.now()) {
    prunedAt = now;
    let names;
    try {
        names = readdirSync(dir());
    }
    catch {
        return;
    }
    for (const name of names) {
        if (name.endsWith(".lk"))
            continue;
        const file = join(dir(), name);
        try {
            if (now - statSync(file).mtimeMs > KEEP_SNAPSHOT_MS)
                rmSync(file, { force: true });
        }
        catch {
            /* removed meanwhile */
        }
    }
}
