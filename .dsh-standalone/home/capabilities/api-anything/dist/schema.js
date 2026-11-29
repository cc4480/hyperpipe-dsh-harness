import { outputOf } from "./describe.js";
import { hasWildcard, pickEntry, returnedFields } from "./extract.js";
/** `list` as an enum's values; tsc fails when T gains a member the list lacks. */
const every = () => (list) => [...list];
const str = { type: "string" };
const bool = { type: "boolean" };
const num = { type: "number" };
const strings = { type: "array", items: str };
const anyObject = { type: "object" };
const objects = { type: "array", items: anyObject };
const oneOf = (values) => ({
    type: typeof values[0] === "number" ? "integer" : "string",
    enum: values,
});
const object = (properties, required = []) => ({
    type: "object",
    properties,
    ...(required.length ? { required } : {}),
});
/** `base` with more properties: they win over the base's of the same name. */
const extend = (base, properties) => ({
    ...base,
    properties: { ...base.properties, ...properties },
});
/** Every class an answer can carry: call()'s, a write's refusals, and a job still running. */
const CLASS = oneOf(every()([
    "ok",
    "drift",
    "auth",
    "rate",
    "blocked",
    "input",
    "error",
    "refused",
    "duplicate",
    "pending",
]));
const WRITE = oneOf(every()(["not_sent", "not_applied", "accepted", "applied", "may_have_applied"]));
const RETRY = oneOf(every()(["no", "safe", "after_wait", "after_fix"]));
const TIER = oneOf(every()([1, 2, 3]));
/** `nextCall`: `next` as data. Over MCP it also names the tool and args that take the step; some name only those. */
// every field of NextCall, and MCP's tool and args: one left out here is a type error, not a schema a client rejects
const nextCallFields = {
    // call()'s steps, and MCP's get_job for a job still running
    action: oneOf(every()([
        "retry",
        "login",
        "sign_in_browser",
        "heal",
        "relearn",
        "fix_args",
        "list_sites",
        "check_site",
        "allow_writes",
        "raise_tier",
        "install_browser",
        "report",
        "get_job",
    ])),
    site: str,
    op: str,
    mode: oneOf(["window"]),
    url: str,
    tier: TIER,
    profile: str,
    tool: str,
    args: anyObject,
};
export const NEXT_CALL_SCHEMA = object(nextCallFields);
/** A cut answer's rest, kept locally: get_result takes it as it is. */
const MORE = object({
    resultId: str,
    offset: { type: "integer", minimum: 0 },
    format: oneOf(["json"]),
    fields: strings,
    maxChars: { type: "integer" },
}, ["resultId", "offset"]);
/**
 * A call's result (`call()`'s CallResult; over MCP also a pending job's answer and a tool's own
 * failure, `{ok: false, error, next}`), with `data` unconstrained. Only `ok` is required. One
 * object, shared by every tool that answers with it.
 */
export const CALL_RESULT_SCHEMA = object({
    ok: bool,
    class: CLASS,
    data: {},
    tier: TIER,
    ms: num,
    reason: str,
    next: str,
    warning: str,
    nextCall: NEXT_CALL_SCHEMA,
    retry: RETRY,
    retryAfterMs: num,
    write: WRITE,
    nextPage: { anyOf: [str, num] },
    hasMore: bool,
    truncated: str,
    resultId: str,
    more: MORE,
    healed: bool,
    heal: object({ strategy: oneOf(["rescan", "recapture", "registry"]), changes: strings }, ["strategy", "changes"]),
    server: bool,
    cooling: bool,
    wall: oneOf(["consent"]),
    job: str,
    error: str,
}, ["ok"]);
/**
 * `CALL_RESULT_SCHEMA`, with `data` described by `dataSchema` (as `opDataSchema` builds it) when one
 * is given. For documentation: never pass it to a client that validates (see the header).
 */
export function callResultSchema(dataSchema) {
    return dataSchema ? extend(CALL_RESULT_SCHEMA, { data: dataSchema }) : CALL_RESULT_SCHEMA;
}
/**
 * A description of a read's `data` on success, from its response recipe alone: never a sample and
 * never the learned shape, which one capture inferred. Descriptive, not a contract: no answer is
 * validated against it, and it describes the stored recipe's whole answer, not a `view.fields`
 * projection. A list when the recipe always makes one (an HTML recipe's items, an extract path
 * through a `[*]` step); the fields its pick or HTML recipe names, typed where the recipe fixes the
 * type (a regex's string, an HTML field's text or `all:` list, a path through `[*]`'s list). A field
 * the site leaves out is absent, so none is required, and a field two picks write is left untyped.
 * `{}` when the recipe names no fields and makes no list, and for a write, whose answer is the
 * site's acknowledgement (a 204 has none).
 */
export function opDataSchema(op) {
    if (!op.readOnly)
        return {};
    const r = op.response;
    const htmlItems = r.format === "html" && !!r.html && !r.extract;
    const list = htmlItems || (!!r.extract && hasWildcard(r.extract));
    const names = returnedFields(r);
    if (!names && !list)
        return {};
    const { fields } = outputOf(r);
    const writes = new Map();
    for (const p of r.pick ?? []) {
        const { name } = pickEntry(p);
        writes.set(name, (writes.get(name) ?? 0) + 1);
    }
    const properties = names
        ? Object.fromEntries([...new Set(names)].map((n) => {
            const hint = Object.hasOwn(fields, n) ? fields[n] : undefined;
            const typed = hint?.source === "declared" && hint.type && (writes.get(n) ?? 1) === 1;
            return [n, typed ? { type: hint.type } : {}];
        }))
        : undefined;
    // a pick keeps a non-object item as it is; only an HTML recipe's items are always objects
    const item = properties ? { ...(htmlItems ? { type: "object" } : {}), properties } : {};
    if (list)
        return { type: "array", items: item };
    // a pick applies to each item of a list, and to an object as a whole: no type, both described
    return { properties, items: item };
}
/** call_batch: `{ok, results}`, each result a call's with the item's id, site and op; a pending job's answer; or the tool's own failure. */
export function callBatchSchema() {
    const item = extend(CALL_RESULT_SCHEMA, { id: { anyOf: [str, num] }, site: str, op: str });
    return object({
        ok: bool,
        class: CLASS,
        results: { type: "array", items: { ...item, required: ["ok", "id", "site", "op"] } },
        job: str,
        reason: str,
        next: str,
        retry: RETRY,
        nextCall: NEXT_CALL_SCHEMA,
        error: str,
    }, ["ok"]);
}
/** get_result: a slice of a kept answer, or why there is none; with encoding json, data is a fragment of its JSON text. */
export function getResultSchema() {
    return object({
        ok: bool,
        class: CLASS,
        data: {},
        reason: str,
        truncated: str,
        resultId: str,
        more: MORE,
        encoding: oneOf(["json"]),
    }, ["ok"]);
}
/** get_job: the answer of the tool the job ran (a call, a batch, a login, a learn), or pending again. */
export function jobResultSchema() {
    return extend(CALL_RESULT_SCHEMA, { results: objects });
}
/** list_operations: a site's ops; with prepare, a nextCall only. No field is in every answer. */
export function listOperationsSchema() {
    const op = object({
        name: str,
        description: str,
        write: bool,
        status: str,
        returns: strings,
        pages: str,
        readback: str,
        inputSchema: anyObject,
        output: anyObject,
        links: objects,
    }, ["name", "inputSchema", "output"]);
    return object({
        site: str,
        pulled: object({ from: str, warnings: strings }),
        operations: { type: "array", items: op },
        shared: str,
        notes: str,
        nextCall: NEXT_CALL_SCHEMA,
        ok: bool,
        class: CLASS,
        reason: str,
        error: str,
        next: str,
        missing: bool,
    });
}
/** find_sites: matches, best first. */
export function findSitesSchema() {
    const match = object({
        site: str,
        domain: str,
        displayName: str,
        description: str,
        installed: bool,
        operations: objects,
        interfaces: objects,
        aliases: strings,
        matched: strings,
        unmatched: strings,
    });
    return object({
        matches: { type: "array", items: match },
        related: { type: "array", items: object({ site: str, domain: str, displayName: str, installed: bool, note: str }) },
        registryError: str,
        retryAfterMs: num,
        localOnly: str,
        notSent: str,
        shared: str,
        next: str,
        nextCall: NEXT_CALL_SCHEMA,
        ok: bool,
        error: str,
    });
}
/** site_status: this machine's record of each site's ops. */
export function siteStatusSchema() {
    return object({
        ok: bool,
        storage: anyObject,
        sites: { type: "array", items: object({ site: str, cooling: anyObject, ops: objects }) },
        problems: { type: "array", items: object({ site: str, op: str, problem: str, detail: str, next: str }) },
        error: str,
        next: str,
    }, ["ok"]);
}
/** login: how a sign-in went, or a job while its window is open. `renewed` is a list in window mode, a boolean on an import. */
export function loginSchema() {
    return object({
        ok: bool,
        site: str,
        source: str,
        profile: str,
        profileName: str,
        cookies: strings,
        loggedIn: bool,
        renewed: {},
        kept: strings,
        warning: str,
        error: str,
        reason: str,
        next: str,
        class: CLASS,
        job: str,
        retry: RETRY,
        nextCall: NEXT_CALL_SCHEMA,
    });
}
/** learn_site: the user's answer in data, the new op's signature, and how it was chosen and proved; or a pending job's answer. */
export function learnSiteSchema() {
    return object({
        ok: bool,
        class: CLASS,
        site: str,
        op: str,
        signature: str,
        data: {},
        truncated: str,
        chosen: anyObject,
        paging: anyObject,
        nextPage: { anyOf: [str, num] },
        hasMore: bool,
        alternatives: objects,
        proof: anyObject,
        shared: anyObject,
        reused: object({ site: str, op: str, status: str }),
        warnings: strings,
        captures: strings,
        saved: str,
        wall: oneOf(["consent"]),
        job: str,
        reason: str,
        retry: RETRY,
        error: str,
        next: str,
        nextCall: NEXT_CALL_SCHEMA,
    }, ["ok"]);
}
