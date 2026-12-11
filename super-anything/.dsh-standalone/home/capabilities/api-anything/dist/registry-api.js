/**
 * The wire contract between the client and the registry service (registry/): what each endpoint takes
 * and answers. docs/REGISTRY.md says why. Both sides import these types; neither adds a field the other
 * does not read without making it optional.
 */
import { getAt } from "./codec.js";
/** Production registry; API_ANYTHING_REGISTRY overrides it (https, or http to this machine for tests). */
export const REGISTRY_API = "https://api-anything-registry.forth-site.workers.dev";
/** Longest `GET /v1/search` q: a search answer repeats the query's words for each op it lists. */
export const MAX_SEARCH_QUERY = 200;
/**
 * An op as it leaves a machine on a claim: none of the words its learner wrote (description, param
 * descriptions and hints), no examples (their own args), no checks. What stays is the request, the
 * response recipe and the param names and types: what every install that learned it has alike.
 */
export function anonymous(op) {
    const { description: _d, checks: _c, unproven: _u, version: _v, learnedAt: _l, publicOnly: _p, ...rest } = op;
    return {
        ...rest,
        params: op.params.map(({ description: _pd, hint: _h, example: _e, ...p }) => p),
    };
}
/** The text an op's fingerprint is taken over: its site, then its anonymous form without its name. */
export const fingerprintText = (site, op) => {
    const { name: _n, ...rest } = anonymous(op);
    return `${site}\n${canonical(rest)}`;
};
export const nameHashText = (name) => `name|${name}`;
/**
 * Request signing. An install's key is an Ed25519 key pair made at setup (identity.ts). A signed request
 * carries three headers:
 * - x-aa-key: the raw 32-byte public key, base64url
 * - x-aa-ts: milliseconds since the epoch; the server refuses one more than 5 minutes off
 * - x-aa-sig: base64url Ed25519 signature of `signingText`
 */
export const signingText = (method, path, ts, bodySha256Hex) => `${method.toUpperCase()}\n${path}\n${ts}\n${bodySha256Hex}`;
/** The canonical form a version's hash is taken over: keys sorted at every level, no `learnedAt`. */
export function canonical(value) {
    const sort = (v) => Array.isArray(v)
        ? v.map(sort)
        : v && typeof v === "object"
            ? Object.fromEntries(Object.keys(v)
                .filter((k) => k !== "learnedAt")
                .sort()
                .map((k) => [k, sort(v[k])]))
            : v;
    return JSON.stringify(sort(value));
}
/** The text a version's hash (sha256 hex) is taken over: its site's name, then the canonical operation. */
export const versionHashText = (site, operation) => `${site}\n${canonical(operation)}`;
const GQL_NAME = /(?:^|\})\s*(?:query|mutation|subscription)\s+([A-Za-z_]\w*)/;
const NAME_AT = [
    ["body", "json:/operationName"],
    ["body", "json:/0/operationName"],
    ["form:fb_api_req_friendly_name"],
    ["form:operationName"],
    ["query:operationName"],
    ["header:x-fb-friendly-name"],
];
const DOCUMENT_AT = [["body", "json:/query"], ["body", "json:/0/query"], ["form:query"], ["query:query"]];
/** The GraphQL operation name a request carries, read as learn.ts `operationNameOf` reads it (the Worker cannot import learn.ts). */
function nameOf(req) {
    const read = (at) => {
        try {
            return getAt(req, at);
        }
        catch {
            return undefined;
        }
    };
    for (const at of NAME_AT) {
        const v = read(at);
        if (typeof v === "string" && v)
            return v;
    }
    for (const at of DOCUMENT_AT) {
        const v = read(at);
        const m = typeof v === "string" ? GQL_NAME.exec(v) : null;
        if (m)
            return m[1];
    }
    return undefined;
}
// a slot's last step at a field that names the operation, and at the document or whole body that can
const FILLS_NAME = /^(json:(\/\d+)?\/operationName|(form|query)(\[\d+\])?:(operationName|fb_api_req_friendly_name)|header:x-fb-friendly-name)$/i;
const FILLS_DOCUMENT = /^(body|b64|json:(\/\d+)?(\/query)?|(form|query)(\[\d+\])?:query)$/;
/**
 * The request an op sends, as the registry's review and a client taking a repair compare it: method,
 * origin, path and GraphQL operationName, read from the request and its slots. An op's `match` is its
 * author's word, so it lends only its wildcards (a rotating hash segment, which a heal changes). A path
 * segment a slot fills is `*`, whatever the stored one says, and so is a name a slot can change: a param's
 * default moves neither unseen. A URL that fetch would rewrite (dot segments, a backslash) equals only itself.
 */
export function requestSig(op) {
    const method = op.request.method.toUpperCase();
    const last = op.slots.map((s) => s.at.at(-1) ?? "");
    const stored = nameOf(op.request);
    const name = last.some((st) => FILLS_NAME.test(st)) || (stored !== undefined && last.some((st) => FILLS_DOCUMENT.test(st)))
        ? "*"
        : (stored ?? "");
    const filled = new Set(op.slots.flatMap((s) => (/^path:\d+$/.test(s.at[0] ?? "") ? [Number(s.at[0].slice(5))] : [])));
    // as codec.ts splits a URL: the path is what comes before the first ? or #
    const base = op.request.url.split(/[?#]/)[0];
    const odd = JSON.stringify([method, "", base, name, [...filled].sort((a, b) => a - b)]);
    let u;
    try {
        u = new URL(op.request.url);
    }
    catch {
        return odd;
    }
    const have = u.pathname.split("/");
    // the codec counts segments in the stored text and fetch in the parsed URL: they must be the same ones
    const asStored = base === u.origin + u.pathname || base === u.origin;
    if (!asStored || [...filled].some((i) => i + 1 >= have.length))
        return odd;
    const declared = (op.match.path ?? "").split("/");
    const path = have
        .map((seg, i) => filled.has(i - 1) || (declared.length === have.length && declared[i] === "*") ? "*" : seg === "*" ? "%2A" : seg)
        .join("/");
    return JSON.stringify([method, u.origin, path, name]);
}
/**
 * What an op's browser runs open and do, compared wherever `requestSig` is: its trigger in canonical form.
 * A heal keeps its op's trigger (heal.ts), so a version with another one opens a page nobody approved.
 */
export const triggerSig = (op) => canonical(op.trigger);
