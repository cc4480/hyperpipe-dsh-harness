/** One item of a list whose key is in both answers, with another value now. */
export interface ChangedItem {
    /** the item's key value as text (`#<hash>` for an item identified by itself) */
    key: string;
    /** the second or later item with the same key in the answer: which one */
    occurrence?: number;
    item: unknown;
    /** the paths in the item whose value differs, a path new in the item included */
    fields: string[];
    /** the earlier value at each of `fields` that the earlier item had */
    was: Record<string, unknown>;
}
export interface LeafChange {
    path: string;
    from?: unknown;
    to?: unknown;
}
/** This answer could not be kept as the watcher's baseline: the next call cannot say what changed since it. */
export interface NotRetained {
    retained?: false;
    reason?: string;
}
export type Changes = ({
    first: true;
} & NotRetained) | ({
    /** when the answer compared with was taken */
    since: string;
    /** a list: the items; one object: `{path, to}` */
    added: unknown[];
    /** a list: the earlier items; one object: `{path, from}` */
    removed: unknown[];
    changed: ChangedItem[] | LeafChange[];
    /** items (or an object's leaf paths) that are the same */
    unchanged: number;
    /** a list: the field items are told apart by; `hash` when none identifies them */
    key?: string;
    truncated?: string;
    /** the answer compared with was a stream cut at a bound (why): what it lacked shows as added */
    sinceTruncated?: string;
} & NotRetained);
/** Fields that name an item on most sites, tried in this order when the op declares no key. */
export declare const ID_FIELDS: string[];
/** JSON with sorted keys: two answers that differ only in key order are the same. */
export declare function canonical(v: unknown): string;
/** The field that tells the items apart: the declared one, else the first id-like one every item has, each value distinct. */
export declare function keyField(lists: unknown[][], declared?: string): string | undefined;
export interface Answer {
    /** the extracted answer, as kept */
    full: unknown;
    /** what the caller sees of it (its view's fields); for a list, one entry per item of `full` */
    shown: unknown;
}
/**
 * `after` against `before`. A list is compared item by item, each identified by a key read from the
 * full item (so a view without the key field still matches items), its shown part compared. Anything
 * else is compared by leaf path.
 */
export declare function changesOf(before: Answer, after: Answer, since: number, declared?: string): Changes;
/**
 * Changes whose JSON, the truncation note included, fits `maxChars`: the longest of added, removed
 * and changed loses its last entries until it fits, and `truncated` counts what went. What is cut is
 * not reported again: the next call compares with this answer.
 */
export declare function capChanges(c: Changes, maxChars?: number): Changes;
