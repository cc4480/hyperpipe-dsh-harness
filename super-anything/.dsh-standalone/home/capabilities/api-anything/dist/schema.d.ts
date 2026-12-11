import type { Operation } from "./spec.js";
export type JsonSchema = Record<string, unknown>;
export declare const NEXT_CALL_SCHEMA: JsonSchema;
/**
 * A call's result (`call()`'s CallResult; over MCP also a pending job's answer and a tool's own
 * failure, `{ok: false, error, next}`), with `data` unconstrained. Only `ok` is required. One
 * object, shared by every tool that answers with it.
 */
export declare const CALL_RESULT_SCHEMA: JsonSchema;
/**
 * `CALL_RESULT_SCHEMA`, with `data` described by `dataSchema` (as `opDataSchema` builds it) when one
 * is given. For documentation: never pass it to a client that validates (see the header).
 */
export declare function callResultSchema(dataSchema?: JsonSchema): JsonSchema;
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
export declare function opDataSchema(op: Pick<Operation, "response" | "readOnly">): JsonSchema;
/** call_batch: `{ok, results}`, each result a call's with the item's id, site and op; a pending job's answer; or the tool's own failure. */
export declare function callBatchSchema(): JsonSchema;
/** get_result: a slice of a kept answer, or why there is none; with encoding json, data is a fragment of its JSON text. */
export declare function getResultSchema(): JsonSchema;
/** get_job: the answer of the tool the job ran (a call, a batch, a login, a learn), or pending again. */
export declare function jobResultSchema(): JsonSchema;
/** list_operations: a site's ops; with prepare, a nextCall only. No field is in every answer. */
export declare function listOperationsSchema(): JsonSchema;
/** find_sites: matches, best first. */
export declare function findSitesSchema(): JsonSchema;
/** site_status: this machine's record of each site's ops. */
export declare function siteStatusSchema(): JsonSchema;
/** login: how a sign-in went, or a job while its window is open. `renewed` is a list in window mode, a boolean on an import. */
export declare function loginSchema(): JsonSchema;
/** learn_site: the user's answer in data, the new op's signature, and how it was chosen and proved; or a pending job's answer. */
export declare function learnSiteSchema(): JsonSchema;
