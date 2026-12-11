import { z } from "zod";
import { type Status } from "./registry-api.js";
import { type QueryMatch, summarize } from "./search.js";
import { type Operation, type Site } from "./spec.js";
export { summarize };
/** The registry's base URL: `API_ANYTHING_REGISTRY`, https (or http to this machine, for tests). */
export declare function registryBase(): string;
export declare class RegistryError extends Error {
    readonly status?: number | undefined;
    /** a 429's Retry-After, in ms */
    readonly retryAfterMs?: number | undefined;
    constructor(message: string, status?: number | undefined, 
    /** a 429's Retry-After, in ms */
    retryAfterMs?: number | undefined);
}
/** Local-only mode refused a request before anything was sent. */
export declare class LocalOnlyError extends RegistryError {
    constructor();
}
/**
 * One request to the registry, answered with JSON: no redirects (one could move it to any origin), a
 * timeout, the answer read while streaming so a huge one stops at `cap`. `signed` adds identity.ts's headers.
 * Every registry request goes through here, so local-only mode is enforced here: it throws
 * `LocalOnlyError` before any connection opens.
 */
export declare function registryRequest<T>(path: string, o?: {
    method?: "GET" | "POST";
    body?: unknown;
    signed?: boolean;
    cap?: number;
    timeoutMs?: number;
    signal?: AbortSignal;
}): Promise<T>;
export interface Pulled {
    site: string;
    from: string;
    sha256: string;
    operations: (ReturnType<typeof summarize> & {
        status?: string;
        registry: RegistryEvidence;
        local: LocalEvidence;
    })[];
    warnings: string[];
    /** on a pull again: ops that are new, changed or gone since the last one */
    changed?: {
        added: string[];
        changed: string[];
        removed: string[];
    };
    /** the user's own copy, which wins over the pulled one */
    shadowedBy?: string;
}
/**
 * `by` marks a pull no human ran. `"agent"`: an agent made it over MCP, so its writes stay hidden there
 * whatever the server allows, since page text may have steered the agent to it. `"upgrade"`: the
 * background replacement of a bundled site. Under either, a candidate stays out of the browser profile.
 */
export declare function pull(name: string, o?: {
    by?: "agent" | "upgrade";
    signal?: AbortSignal;
}): Promise<Pulled>;
/** How long a search waits on the catalog before answering with this machine's matches alone. */
export declare const SEARCH_TIMEOUT_MS = 8000;
/**
 * A drifted op of a pulled spec: the version the registry serves for it now, when that is another live
 * one with the same match (another install's repair, promoted, or the next best after this one
 * degraded), returned for the call to try: one request in place of a browser heal. Nothing is saved
 * until it answers (`adopt`). Undefined when the registry serves nothing else, cannot be reached in 3 s,
 * or serves something the shared rules refuse.
 */
export declare function servedNow(name: string, op: Operation, o?: {
    signal?: AbortSignal;
}): Promise<Operation | undefined>;
/** The registry's version answered in place of a drifted op: it replaces that op where this machine reads it, the rest of the spec untouched. */
export declare function adopt(name: string, op: Operation, next: Operation): void;
/**
 * A bundled site called with sharing on is replaced by the registry's copy, once, so its calls carry a
 * version and report. No agent mark: the package already trusted the site, so its writes stay visible
 * and its reviewed reads keep the session. Its own mark instead: nobody looked at this copy, and the
 * registry may serve a candidate where the seeded version degraded. An attempt is recorded, so a
 * registry without the site is asked again only after a week.
 */
export declare function upgradeBundled(name: string, o?: {
    signal?: AbortSignal;
}): Promise<boolean>;
export interface RegistryEvidence {
    hash?: string;
    status: Status | "unknown";
    confirmations: number | "unknown";
    successRate: number | "unknown";
    lastOkAt: string;
}
export interface LocalEvidence {
    status: "pass" | "fail" | "inconclusive" | "unknown";
    at?: string;
}
declare const FoundOpSchema: z.ZodObject<{
    name: z.ZodString;
    signature: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        archived: "archived";
        blocked: "blocked";
        candidate: "candidate";
        degraded: "degraded";
        live: "live";
        review: "review";
    }>;
    confirmations: z.ZodNumber;
    successRate: z.ZodOptional<z.ZodNumber>;
    lastOkAt: z.ZodOptional<z.ZodISODateTime>;
    registry: z.ZodOptional<z.ZodObject<{
        hash: z.ZodOptional<z.ZodString>;
        status: z.ZodEnum<{
            archived: "archived";
            blocked: "blocked";
            candidate: "candidate";
            degraded: "degraded";
            live: "live";
            review: "review";
        }>;
        confirmations: z.ZodNumber;
        successRate: z.ZodOptional<z.ZodNumber>;
        lastOkAt: z.ZodOptional<z.ZodISODateTime>;
    }, z.core.$strip>>;
    login: z.ZodOptional<z.ZodLiteral<true>>;
    params: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        required: z.ZodBoolean;
        description: z.ZodOptional<z.ZodString>;
        hint: z.ZodOptional<z.ZodString>;
        example: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean]>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
/**
 * What a search sends the registry: `sent`, absent when nothing of the query may go, and `dropped`, whether
 * part of it stayed here. A word goes as typed. Every other token is read as an address and goes as its
 * public registrable domain, which is all the registry reads of one (its path and query can hold a token),
 * or not at all: an IP, a host that is not public, or anything else that is no word (`node.js`, a file
 * path, `k=v`). The registry holds no such site, and would list the name as demand. A query over the
 * registry's limit loses whole tokens. Local matching keeps the whole query.
 */
export declare function registryQuery(query: string): {
    sent?: string;
    dropped: boolean;
};
/**
 * The name the registry already serves a site of `domain` under, if any: a seed keeps its own (goodreads.com
 * is goodreads, ycombinator.com is hacker-news), and a new op uploaded under another name on that domain
 * would go to review. Undefined when there is none or the registry cannot be reached.
 */
export declare function sharedName(domain: string, o?: {
    signal?: AbortSignal;
}): Promise<string | undefined>;
/** One op of a search answer: enough to call it. A local op that is no registry version has no status. */
export interface FoundOperation {
    name: string;
    signature: string;
    description?: string;
    status?: Status | string;
    confirmations?: number;
    successRate?: number;
    lastOkAt?: string;
    registry: RegistryEvidence;
    local: LocalEvidence;
    matched: string[];
    unmatched: string[];
    login?: true;
    write?: true;
    params: z.infer<typeof FoundOpSchema>["params"];
}
export interface Found extends QueryMatch {
    site: string;
    /** the registrable domain its operations call: what the agent checks is the site the user means */
    domain: string;
    displayName?: string;
    description?: string;
    /** on this machine already: its own spec, a pulled one or a bundled one */
    installed: boolean;
    operations: FoundOperation[];
    /**
     * agent interfaces (an MCP server, an OpenAPI document) other installs reported on this domain: data to
     * show the user, never spelled into `next`, and nothing checked that one is the site's own
     */
    interfaces?: {
        kind: "mcp" | "openapi";
        url: string;
        confirmations: number;
    }[];
    /** other domains it is known by: a domain search matched one of these when `matched` names it */
    aliases?: string[];
}
/**
 * Another region's site beside a domain search that matched nothing (registry-api.ts `RelatedSite`): a hint
 * to show the person, never an answer for the asked domain.
 */
export interface Related {
    site: string;
    domain: string;
    displayName?: string;
    installed: boolean;
    note: string;
}
/** What `next` says of `related`: a hint for the person, never a site to call for the asked domain. */
export declare const relatedNext: (related: Related[]) => string;
/**
 * The sites that answer a query, best first: the registry's matches merged with the specs on this machine
 * (a site learned here and never shared is found too; the local copy wins). The registry is sent
 * `registryQuery` of it, and is not asked when that is nothing. A registry that cannot be
 * reached leaves the local ones, with the reason in `registryError`; one that rate-limited the search
 * says how long to wait in `retryAfterMs`. A registry match that breaks the
 * limits is dropped, not the rest. Local-only mode searches this machine alone and says so in `localOnly`.
 * `notSent` says when the registry was sent only part of the query, or was not asked: its side of the answer is then partial.
 * `related`, beside no match for a domain or URL, names sites of another region (`relatedSites`).
 */
export declare function search(query: string, o?: {
    limit?: number;
    local?: Site[];
}): Promise<{
    matches: Found[];
    registryError?: string;
    retryAfterMs?: number;
    localOnly?: string;
    notSent?: string;
    related?: Related[];
}>;
/**
 * Tells the registry a site offers its own agent interface at `url` (an MCP server or an OpenAPI document,
 * https on the site's own domain). Once installs on enough networks said so, search lists it beside the
 * site's operations, and finds a site that has only it.
 */
export declare function reportInterface(kind: "mcp" | "openapi", url: string, o?: {
    signal?: AbortSignal;
}): Promise<{
    domain: string;
    served: boolean;
}>;
