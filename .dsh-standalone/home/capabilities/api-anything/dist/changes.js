/**
 * What changed between two answers of one read: items added, removed and changed in a list, told apart
 * by a key; or the leaf paths of an object. Pure: the answers come from `snapshots.ts`.
 */
import { createHash } from "node:crypto";
import { getPath, parsePath } from "./extract.js";
/** Fields that name an item on most sites, tried in this order when the op declares no key. */
export const ID_FIELDS = ["id", "_id", "uuid", "guid", "objectID", "key", "slug", "url", "link", "href", "permalink"];
/** JSON with sorted keys: two answers that differ only in key order are the same. */
export function canonical(v) {
    return JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x)
        ? Object.fromEntries(Object.keys(x)
            .sort()
            .map((k) => [k, x[k]]))
        : x);
}
const hashOf = (v) => createHash("sha256")
    .update(canonical(v) ?? "undefined")
    .digest("hex")
    .slice(0, 12);
/** A value that can name an item: a non-empty string or a finite number, as it is (1 and "1" are two). */
const id = (v) => (typeof v === "string" && v !== "") || (typeof v === "number" && Number.isFinite(v)) ? v : undefined;
/** A declared key read as the extractor reads paths; one it cannot read names nothing. */
const usable = (declared) => (declared && parsePath(declared) ? declared : undefined);
/** The field that tells the items apart: the declared one, else the first id-like one every item has, each value distinct. */
export function keyField(lists, declared) {
    const own = usable(declared);
    if (own)
        return own;
    const all = lists.flat();
    if (!all.length)
        return undefined;
    return ID_FIELDS.find((f) => lists.every((items) => {
        const seen = new Set();
        for (const it of items) {
            const v = id(getPath(it, f));
            if (v === undefined || seen.has(String(v)))
                return false;
            seen.add(String(v));
        }
        return true;
    }));
}
/** Each item's key: its field's value, else a hash of the item (in a namespace of its own); a repeat counts its occurrence. */
function keysOf(items, field) {
    const count = new Map();
    return items.map((it) => {
        const v = field !== undefined ? id(getPath(it, field)) : undefined;
        const base = v !== undefined ? ["key", v] : ["hash", hashOf(it)];
        const at = JSON.stringify(base);
        const n = (count.get(at) ?? 0) + 1;
        count.set(at, n);
        return {
            identity: JSON.stringify([...base, n]),
            shown: v !== undefined ? String(v) : `#${base[1]}`,
            occurrence: n,
        };
    });
}
const step = (path, k) => /^[A-Za-z_$][\w$-]*$/.test(k) ? (path ? `${path}.${k}` : k) : `${path}[${JSON.stringify(k)}]`;
/** An object's leaves by path; a list, a scalar or an empty object is one leaf. */
function leaves(v, path = "", out = new Map()) {
    if (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length) {
        for (const [k, x] of Object.entries(v))
            leaves(x, step(path, k), out);
    }
    else
        out.set(path || "$", v);
    return out;
}
function leafDiff(before, after) {
    const b = leaves(before);
    const a = leaves(after);
    const added = [];
    const removed = [];
    const changed = [];
    let unchanged = 0;
    for (const [path, to] of a) {
        if (!b.has(path))
            added.push({ path, to });
        else if (canonical(b.get(path)) !== canonical(to))
            changed.push({ path, from: b.get(path), to });
        else
            unchanged++;
    }
    for (const [path, from] of b)
        if (!a.has(path))
            removed.push({ path, from });
    return { added, removed, changed, unchanged };
}
/**
 * `after` against `before`. A list is compared item by item, each identified by a key read from the
 * full item (so a view without the key field still matches items), its shown part compared. Anything
 * else is compared by leaf path.
 */
export function changesOf(before, after, since, declared) {
    const at = new Date(since).toISOString();
    if (!Array.isArray(after.full) || !Array.isArray(before.full)) {
        return { since: at, ...leafDiff(before.shown, after.shown) };
    }
    const bFull = before.full;
    const aFull = after.full;
    const bShown = Array.isArray(before.shown) ? before.shown : bFull;
    const aShown = Array.isArray(after.shown) ? after.shown : aFull;
    const field = keyField([bFull, aFull], declared);
    const bKeys = keysOf(bFull, field);
    const aKeys = keysOf(aFull, field);
    const earlier = new Map(bKeys.map((k, i) => [k.identity, bShown[i]]));
    const now = new Set(aKeys.map((k) => k.identity));
    const added = [];
    const changed = [];
    let unchanged = 0;
    for (const [i, k] of aKeys.entries()) {
        const item = aShown[i];
        const was = earlier.get(k.identity);
        if (!earlier.has(k.identity))
            added.push(item);
        else if (canonical(was) === canonical(item))
            unchanged++;
        else {
            const d = leafDiff(was, item);
            const fields = [...d.changed, ...d.added, ...d.removed].map((c) => c.path);
            const old = Object.fromEntries([...d.changed, ...d.removed].map((c) => [c.path, c.from]));
            changed.push({ key: k.shown, ...(k.occurrence > 1 ? { occurrence: k.occurrence } : {}), item, fields, was: old });
        }
    }
    const removed = bKeys.flatMap((k, i) => (now.has(k.identity) ? [] : [bShown[i]]));
    return { since: at, added, removed, changed, unchanged, key: field ?? "hash" };
}
/**
 * Changes whose JSON, the truncation note included, fits `maxChars`: the longest of added, removed
 * and changed loses its last entries until it fits, and `truncated` counts what went. What is cut is
 * not reported again: the next call compares with this answer.
 */
export function capChanges(c, maxChars = 20_000) {
    if ("first" in c || JSON.stringify(c).length <= maxChars)
        return c;
    const names = ["added", "removed", "changed"];
    const lists = { added: [...c.added], removed: [...c.removed], changed: [...c.changed] };
    const sizes = Object.fromEntries(names.map((n) => [n, lists[n].map((x) => JSON.stringify(x).length + 1)]));
    const sums = Object.fromEntries(names.map((n) => [n, sizes[n].reduce((s, x) => s + x, 0)]));
    const cut = { added: 0, removed: 0, changed: 0 };
    const build = () => ({
        ...c,
        added: lists.added,
        removed: lists.removed,
        changed: lists.changed,
        truncated: `cut ${names
            .filter((n) => cut[n])
            .map((n) => `${cut[n]} ${n}`)
            .join(", ")} to fit maxChars; not reported again`,
    });
    /** the size of the entry it cut, 0 when nothing is left to cut */
    const drop = () => {
        const n = names.reduce((m, x) => (sums[x] > sums[m] ? x : m));
        const size = sizes[n].pop();
        if (size === undefined)
            return 0;
        sums[n] -= size;
        lists[n].pop();
        cut[n]++;
        return size;
    };
    // an estimate first, so a long list is not serialized once per entry; then exactly
    let total = JSON.stringify(build()).length;
    for (let size = 1; total > maxChars && size; total -= size)
        size = drop();
    while (JSON.stringify(build()).length > maxChars && drop())
        ;
    return build();
}
