/**
 * This install's identity and its sharing choices. The key is an Ed25519 pair made once (`ensureKey`)
 * and kept in `~/.api-anything/key.json` (0600); the registry knows an install only by its public key.
 * `settings.json` holds the answers to setup's questions: `QUESTION` (share), asked by setup or by
 * learn_site the first time something could be shared, and `VERIFY_QUESTION` (background verification),
 * asked by setup only after a yes. Until one was answered, nothing it covers is sent. `localOnly` stops
 * every request to the registry.
 */
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { signingText } from "./registry-api.js";
import { home, readJson, writePrivate } from "./session.js";
export const keyFile = () => join(home(), "key.json");
export const settingsFile = () => join(home(), "settings.json");
export function ensureKey() {
    if (existsSync(keyFile()))
        return readJson(keyFile(), undefined);
    const { privateKey } = generateKeyPairSync("ed25519");
    const k = {
        publicKey: createPublicKey(privateKey).export({ format: "jwk" }).x,
        privateKey: privateKey.export({ format: "pem", type: "pkcs8" }).toString(),
        createdAt: new Date().toISOString(),
    };
    writePrivate(keyFile(), `${JSON.stringify(k, null, 2)}\n`);
    return k;
}
/** The headers that sign a request to the registry (see `signingText`). */
export function signedHeaders(method, path, body, now = Date.now()) {
    const k = ensureKey();
    const ts = String(now);
    const text = signingText(method, path, ts, createHash("sha256").update(body).digest("hex"));
    const sig = sign(null, Buffer.from(text), createPrivateKey(k.privateKey)).toString("base64url");
    return { "x-aa-key": k.publicKey, "x-aa-ts": ts, "x-aa-sig": sig };
}
export const QUESTION = "Help build the shared catalog? Your agent will share operations it learns from public pages (never your cookies or logins) and report under this install's anonymous key whether calls work. Site searches go to the catalog either way, unless you choose local-only.";
export const VERIFY_QUESTION = "Also let an idle server test up to 20 new shared operations a day from your network? No cookies, public https hosts only.";
/** settings.json as stored, and when it exists but cannot be read or is not a JSON object, why. */
function readStored() {
    let v;
    try {
        v = readJson(settingsFile(), {});
    }
    catch (e) {
        // the reason only: the parser's own message can quote the file
        const code = e.code;
        return { s: {}, unreadable: code ? `cannot be read (${code})` : "is not valid JSON" };
    }
    if (!v || typeof v !== "object" || Array.isArray(v))
        return { s: {}, unreadable: "is not a JSON object" };
    return { s: v };
}
/** Why settings.json exists but cannot be read, naming the file; undefined when it reads (or is absent). */
export function settingsProblem() {
    const { unreadable } = readStored();
    return unreadable && `${settingsFile()} ${unreadable}`;
}
/** How the user gets a readable settings.json back, for a `next`. */
export const settingsFix = () => `fix or delete ${settingsFile()} (setup asks its questions again), or replace it: api-anything setup --local-only --share-only, or --no-local-only`;
/**
 * An install that answered the old question, which also said "test a few new operations a day from your
 * network", keeps the answer it gave for verification: written once, so no read infers it.
 */
function migrate(s) {
    if (!s.askedAt || s.verify !== undefined)
        return s;
    const next = {
        ...s,
        verify: s.share === true,
        verifyAskedAt: s.askedAt,
        verifyFrom: "migrated",
    };
    try {
        writePrivate(settingsFile(), `${JSON.stringify(next, null, 2)}\n`);
    }
    catch {
        // unwritable: the same answer is carried over on the next read
    }
    return next;
}
/** The stored answers as every caller sees them: a question never answered is off. */
function settingsOf(stored) {
    const s = migrate(stored);
    const share = s.share === true && !!s.askedAt;
    return {
        share,
        ...(s.askedAt ? { askedAt: s.askedAt } : {}),
        verify: share && s.verify === true && !!s.verifyAskedAt,
        ...(s.verifyAskedAt ? { verifyAskedAt: s.verifyAskedAt } : {}),
        ...(s.verifyFrom ? { verifyFrom: s.verifyFrom } : {}),
        ...(s.localOnly === true ? { localOnly: true } : {}),
    };
}
export const loadSettings = () => settingsOf(readStored().s);
/** `verify` is always written: a file without it is one an older version wrote, which `migrate` reads. */
export function saveSettings(s) {
    writePrivate(settingsFile(), `${JSON.stringify({ ...s, verify: s.verify ?? false }, null, 2)}\n`);
}
const now = () => new Date().toISOString();
/**
 * The stored answers, for a writer that keeps them. An unreadable file is not replaced: it may hold a
 * local-only choice, and a replacement would either drop it or write one the user never made. One read
 * only: a second one that failed (EIO, a write meanwhile) would hand back defaults without local-only.
 */
function current() {
    const { s, unreadable } = readStored();
    if (unreadable)
        throw new Error(`${settingsFile()} ${unreadable}, so the answer was not saved: ${settingsFix()}`);
    return settingsOf(s);
}
/**
 * Keeps the user's answer to `QUESTION`: it is not asked again. A no also turns verification off, since
 * its outcomes go to the catalog as reports. `verify` is always written, so the migration below never
 * mistakes this answer for one to the old question.
 */
export function answerShare(share) {
    saveSettings({ ...current(), share, askedAt: now(), ...(share ? {} : { verify: false }) });
}
/** Keeps the user's answer to `VERIFY_QUESTION`. */
export function answerVerify(verify) {
    saveSettings({ ...current(), verify, verifyAskedAt: now(), verifyFrom: "asked" });
}
/**
 * Turns local-only mode on or off in settings.json. The one writer that replaces an unreadable file: the
 * flag it cannot read back is the one the user is choosing now. The rest starts unanswered.
 */
export function setLocalOnly(on) {
    const { localOnly: _, ...s } = loadSettings();
    saveSettings({ ...s, ...(on ? { localOnly: true } : {}) });
}
const envLocalOnly = () => /^(1|true|yes|on)$/i.test(process.env.API_ANYTHING_LOCAL_ONLY ?? "");
/**
 * No request goes to the registry: `API_ANYTHING_LOCAL_ONLY=1`, or `setup --local-only`, or a
 * settings.json that cannot be read (fail closed; never written back, see `current`).
 */
export const localOnly = () => {
    if (envLocalOnly())
        return true;
    const { s, unreadable } = readStored();
    return !!unreadable || s.localOnly === true;
};
/** How the user turns local-only mode off, for a `next`. */
export const localOnlyOff = () => envLocalOnly()
    ? "unset API_ANYTHING_LOCAL_ONLY to reach the shared catalog"
    : "api-anything setup --no-local-only --share-only turns it off";
