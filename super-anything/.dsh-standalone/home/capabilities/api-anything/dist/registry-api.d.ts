import type { Operation } from "./spec.js";
/** Production registry; API_ANYTHING_REGISTRY overrides it (https, or http to this machine for tests). */
export declare const REGISTRY_API = "https://api-anything-registry.forth-site.workers.dev";
/** Longest `GET /v1/search` q: a search answer repeats the query's words for each op it lists. */
export declare const MAX_SEARCH_QUERY = 200;
/**
 * - candidate: uploaded, served to others (marked) while no live version of the op exists
 * - live: confirmed by other installs; the default answer
 * - degraded: failing across installs; served only when nothing better exists
 * - review: outside the automatic rules (a login, a write, another site's host); served only to its uploader
 * - archived: a candidate or degraded version with no ok report in 30 days, or a degraded one a newer live version replaced; never served (a live version is never archived)
 * - blocked: a maintainer's kill switch; never served
 */
export type Status = "candidate" | "live" | "degraded" | "review" | "archived" | "blocked";
/** A call's outcome as a report: the class of `CallResult`, with `wrong` for data an agent saw contradict the page. */
export type Outcome = "ok" | "fail" | "wrong" | "auth" | "blocked" | "rate" | "input" | "error";
/** What a site is, shared by all its operations. A site's name is bound to its domain by the first upload. */
export interface SiteContext {
    /**
     * the site's short name, as `safeName` allows. A new site's is its domain with dots as dashes
     * (crates-io); a maintainer's seed may pick another (goodreads, google-flights)
     */
    name: string;
    /** the registrable domain of baseUrl (`siteOf`); the server computes it and refuses a mismatch */
    domain: string;
    baseUrl: string;
    /** a seed's title; the server stores the domain as the title of any other site */
    displayName?: string;
    description?: string;
    loginCookies?: string[];
    /** the site's request budget (spec.ts `pace`); the shared rules bound it (vet.ts LIMITS) */
    pace?: {
        minIntervalMs?: number;
        perHour?: number;
    };
    /** caller notes (the `<site>.md` text before `## Maintainer notes`), at most 8 KB */
    notes?: string;
    /**
     * other registrable domains the site is known by (spec.ts `aliases`), which a search by one matches.
     * A maintainer's word only, from a seed or the admin route: the registry never takes them from an upload.
     */
    aliases?: string[];
}
/** What the uploader's client proved before uploading (see learnsite.ts and share.ts). */
export interface Evidence {
    clientVersion: string;
    learnedLoggedIn: boolean;
    /**
     * the op replayed with no cookies and no session values at all. ok: it is public. blocked: a bot wall
     * answered (an Anubis or Cloudflare page): public data behind a wall, which each caller's browser tier
     * passes on its own, so it counts as public too.
     */
    cleanReplay: "ok" | "blocked" | "failed" | "skipped";
    /** a call with args used as neither example */
    holdout?: {
        args: Record<string, unknown>;
        ok: boolean;
        tier?: 1 | 2 | 3;
    };
    /** the tier the uploader's own successful calls answered at */
    tier?: 1 | 2 | 3;
    /** a heal: the version this one repairs */
    healedFrom?: string;
    /**
     * the registry's own clean replay of a version its uploader sent none for (registry/src/replay.ts):
     * set by the registry only, never taken from an upload. Evidence alone: no report, no promotion
     */
    registryReplay?: {
        at: string;
        outcome: "ok";
    };
}
/** POST /v1/versions (signed). The operation is stored as sent, keyed by its hash. */
export interface VersionUpload {
    site: SiteContext;
    operation: Operation;
    /** the version this one replaces (a heal, or a re-learn of the same op) */
    parent?: string;
    evidence: Evidence;
    /**
     * an op learned signed in, sent because enough installs claimed its fingerprint (`Claim`): the
     * fingerprint, which the operation (in its `anonymous` form) must hash to
     */
    claim?: string;
}
/**
 * POST /v1/claims (signed): an op learned signed in, by its fingerprint alone. Its body can encode the
 * person who learned it (an account id in a path, a literal they typed), so it stays on their machine
 * until installs on enough distinct networks claimed the same fingerprint: identical bytes from strangers
 * hold no one person's own value. `nameHash` lets the registry keep the op's name only if as many of
 * them chose it.
 */
export interface Claim {
    site: {
        name: string;
        domain: string;
    };
    /** sha256 hex of `fingerprintText` */
    fingerprint: string;
    /** sha256 hex of `nameHashText` */
    nameHash: string;
}
/**
 * The answer to POST and GET /v1/claims: this install's claims that enough installs hold, whose bodies the
 * registry asks for. `named`: as many of them gave the op the name this install did, so the body may carry
 * it; otherwise the body goes up as `op_<fingerprint>`, and this install's name never leaves it.
 */
export interface ClaimResult {
    wanted: {
        site: string;
        fingerprint: string;
        named: boolean;
    }[];
}
/**
 * An op as it leaves a machine on a claim: none of the words its learner wrote (description, param
 * descriptions and hints), no examples (their own args), no checks. What stays is the request, the
 * response recipe and the param names and types: what every install that learned it has alike.
 */
export declare function anonymous(op: Operation): Operation;
/** The text an op's fingerprint is taken over: its site, then its anonymous form without its name. */
export declare const fingerprintText: (site: string, op: Operation) => string;
export declare const nameHashText: (name: string) => string;
export interface UploadResult {
    /** sha256 hex of the canonical operation (see `versionHash`) */
    hash: string;
    status: Status;
    /** the same version was already there: this upload counted as a confirmation */
    duplicate: boolean;
    /** why it is `review`, or why it was refused (then the HTTP status is 4xx) */
    reasons?: string[];
}
/** The selected registry version's stored aggregate health. */
export interface RegistryHealth {
    /** the registry version these aggregates describe, not necessarily an installed local op */
    hash?: string;
    status: Status;
    confirmations: number;
    successRate?: number;
    lastOkAt?: string;
}
/** One op as the registry serves it: the best version of it. */
export interface ServedOp {
    hash: string;
    status: Status;
    /** distinct installs (not the uploader) that reported ok on this version */
    confirmations: number;
    /** ok / (ok + fail + wrong) over the recent window, distinct installs; absent with no reports */
    successRate?: number;
    lastOkAt?: string;
    registry?: RegistryHealth;
    operation: Operation;
}
/**
 * A site's own agent interface (an MCP server, an OpenAPI document) on its own registrable domain, which
 * installs on enough distinct networks reported. The agent may prefer it to a learned operation.
 */
export interface ServedInterface {
    kind: "mcp" | "openapi";
    url: string;
    /** distinct installs, one per network, that reported it */
    confirmations: number;
}
/** POST /v1/interfaces (signed): a site offers its own agent interface at `url`. */
export interface InterfaceReport {
    kind: "mcp" | "openapi";
    url: string;
}
/** GET /v1/sites/:name */
export interface ServedSite extends SiteContext {
    operations: ServedOp[];
    interfaces?: ServedInterface[];
}
/** One op in a search answer: enough to call it without another round trip. */
export interface FoundOp {
    name: string;
    /** `name(params) -> fields`, as `summarize` in registry.ts writes it */
    signature: string;
    description?: string;
    status: Status;
    confirmations: number;
    successRate?: number;
    lastOkAt?: string;
    registry?: RegistryHealth;
    matched?: string[];
    unmatched?: string[];
    login?: true;
    params: {
        name: string;
        type: string;
        required: boolean;
        description?: string;
        hint?: string;
        example?: unknown;
    }[];
}
/** GET /v1/search?q=&limit= */
export interface SearchMatch {
    name: string;
    domain: string;
    displayName?: string;
    description?: string;
    operations: FoundOp[];
    matched?: string[];
    unmatched?: string[];
    /** the site's own agent interfaces; a domain search finds a site that has only these, with no operations */
    interfaces?: ServedInterface[];
    /** other domains the site is known by: a domain search matches one too, below a site on that domain */
    aliases?: string[];
}
/**
 * A confirmed site of another region beside a domain search that matched nothing: its domain (or an alias)
 * differs from the asked one only in the public suffix (`relatedDomain`). Another site with other data: a
 * hint for the person, never an answer to call for the asked domain.
 */
export interface RelatedSite {
    name: string;
    /** the related domain: the site's own, or the alias of it that is related */
    domain: string;
    displayName?: string;
    /** says it does not cover the asked domain */
    note: string;
}
/** GET /v1/search: `related` only beside no match */
export interface SearchAnswer {
    matches: SearchMatch[];
    related?: RelatedSite[];
}
/** POST /v1/reports (signed), at most 50 per request */
export interface Report {
    hash: string;
    outcome: Outcome;
    tier?: 1 | 2 | 3;
    ms?: number;
}
/** GET /v1/verify-jobs?limit= (signed): candidates this install has not reported, with the args to call them with */
export interface VerifyJob {
    hash: string;
    site: string;
    op: string;
    args: Record<string, unknown>;
    /** the version itself, and its site's baseUrl: /v1/sites serves only each op's best version */
    operation?: Operation;
    baseUrl?: string;
}
/**
 * Request signing. An install's key is an Ed25519 key pair made at setup (identity.ts). A signed request
 * carries three headers:
 * - x-aa-key: the raw 32-byte public key, base64url
 * - x-aa-ts: milliseconds since the epoch; the server refuses one more than 5 minutes off
 * - x-aa-sig: base64url Ed25519 signature of `signingText`
 */
export declare const signingText: (method: string, path: string, ts: string, bodySha256Hex: string) => string;
/** The canonical form a version's hash is taken over: keys sorted at every level, no `learnedAt`. */
export declare function canonical(value: unknown): string;
/** The text a version's hash (sha256 hex) is taken over: its site's name, then the canonical operation. */
export declare const versionHashText: (site: string, operation: Operation) => string;
/**
 * The request an op sends, as the registry's review and a client taking a repair compare it: method,
 * origin, path and GraphQL operationName, read from the request and its slots. An op's `match` is its
 * author's word, so it lends only its wildcards (a rotating hash segment, which a heal changes). A path
 * segment a slot fills is `*`, whatever the stored one says, and so is a name a slot can change: a param's
 * default moves neither unseen. A URL that fetch would rewrite (dot segments, a backslash) equals only itself.
 */
export declare function requestSig(op: Pick<Operation, "request" | "slots" | "match">): string;
/**
 * What an op's browser runs open and do, compared wherever `requestSig` is: its trigger in canonical form.
 * A heal keeps its op's trigger (heal.ts), so a version with another one opens a page nobody approved.
 */
export declare const triggerSig: (op: Pick<Operation, "trigger">) => string;
