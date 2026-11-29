import type { Transform } from "node:stream";
import type { SendBudget } from "./budget.js";
import { type Session } from "./session.js";
import type { Match, Operation, Param, Request } from "./spec.js";
import type { StoredCookie } from "./types.js";
/**
 * The most of one tier-1 response body read from the network, and the most a zstd body this module
 * decodes may grow to. A shared spec may point at any public host, so the body is cut off while it
 * streams, before parsing and extraction see it. Decoding and parsing what is kept still allocate
 * more than this. 32 MiB is far above any page or JSON answer the bundled operations read.
 */
export declare const MAX_BODY_BYTES: number;
/** A response body past `MAX_BODY_BYTES`: the site gives the same answer again, so no retry or tier helps. */
export declare class BodyTooLarge extends Error {
}
export interface Sent {
    status: number;
    headers: Record<string, string>;
    body: string;
    /** final URL after redirects */
    url: string;
    ms: number;
    /** the first answer was a redirect: the server took the request (a write's POST ran); false when it was not */
    redirected?: boolean;
    /** cookies the answers set (every hop), for the jar */
    setCookies?: StoredCookie[];
    /** the body is the part of an event stream read before a bound: why it stopped (stream.ts) */
    truncated?: string;
}
/** `jar` with each of `set` in place of the cookie of its name, domain and path, as a browser keeps them. */
export declare function withCookies(jar: StoredCookie[], set: StoredCookie[]): StoredCookie[];
export interface SendOptions {
    /** pacing key; normally the site name */
    site: string;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
    /** gap between requests to one site, ±30% (default 1 s); 0 sends without pacing */
    minIntervalMs?: number;
    /**
     * someone else's spec, or a candidate verified in the background: the request and every redirect hop
     * must be https to a public host (`badAddress`) that resolves to no loopback, private, link-local,
     * CGNAT or unique-local address (`publicAddress`). Tiers 2 and 3 are the browser's, which this does
     * not reach.
     */
    publicOnly?: boolean;
    /** the call's seed for its gen slots (`buildRequest`) */
    gen?: string;
    /** the site's budget, checked and counted at the send (`pace`) */
    budget?: SendBudget;
}
/** How a public-only send resolves a host before connecting; tests replace it, since they stay off the network. */
export declare const resolver: {
    lookup: (host: string) => Promise<{
        address: string;
    }[]>;
};
/**
 * An address no public-only request may reach: this host (0/8, 127/8, ::, ::1), the private ranges
 * (10/8, 172.16/12, 192.168/16), link-local (169.254/16, fe80::/10), CGNAT (100.64/10), unique-local
 * (fc00::/7), multicast and reserved (224/3, ff00::/8); an IPv4-mapped or NAT64 IPv6 address by the
 * IPv4 address inside it.
 */
export declare function privateAddress(ip: string): boolean;
/**
 * Why a public-only request may not go to `url`, or undefined when it may: `badAddress`, then every
 * address the host resolves to. ponytail: fetch resolves the host again when it connects, so a DNS
 * answer that changes in between (rebinding) is not caught; pin the address in an undici dispatcher if
 * that is ever needed.
 */
export declare function publicAddress(url: string): Promise<string | undefined>;
/** A public-only request whose own address is not public: nothing was sent. */
export declare class AddressRefused extends Error {
}
/** Throws `AddressRefused` when `url`, the first address a public-only request of `op` goes to, is not public. */
export declare function refusePrivate(op: Operation, url: string): Promise<void>;
/** Throws `RedirectRefused` when the next hop of a public-only request is not public. */
export declare function refusePrivateHop(hop: Request, status: number): Promise<void>;
/** A slot a cookie or session value fills, whole or as a hole in its template. */
export declare const holdsRef: (s: Operation["slots"][number]) => boolean;
/**
 * The cookies `buildRequest` puts into `op`'s request through a `cookie:` ref, each with its value.
 * One can be a host-only cookie of another host of the site (`cookieValue`), which the request's
 * Cookie header never carries. Throws for a request address that is no URL.
 */
export declare function filledCookies(op: Pick<Operation, "request" | "slots">, session: Session): [string, string][];
/** The names of the stored, non-empty session values `buildRequest` puts into `op`'s request. */
export declare function filledValues(op: Pick<Operation, "request" | "slots">, session: Session): string[];
/** The args a call runs with at every tier: a param the caller left out takes its default. */
export declare function withDefaults(op: Operation, args: Record<string, unknown>): Record<string, unknown>;
/** Why the args name a param the op doesn't take, or undefined: a misspelled optional arg would silently fall back to its default. */
export declare function unknownArgs(op: Operation, args: Record<string, unknown>): string | undefined;
/** What a value the param does not allow should be instead (its pattern, enum or bounds), or undefined when it is allowed. */
export declare function refusal(p: Pick<Param, "pattern" | "hint" | "enum" | "min" | "max">, text: string): string | undefined;
/** The args as the request carries them: defaults filled, each coerced to its param's type and checked; throws when one cannot go. */
export declare function requestArgs(op: Operation, args: Record<string, unknown>): Record<string, unknown>;
/**
 * The fully materialized request: params, cookie/session refs, gen slots from `gen` (the call's
 * seed; without one each build makes new values), and the jar's Cookie header.
 */
export declare function buildRequest(op: Operation, args: Record<string, unknown>, session: Session, gen?: string): Request;
/**
 * A read whose filled request is a GraphQL mutation or subscription: a read never sends one, so none
 * was sent. The test is the document's shape (`writesGraphql`, `OPERATION`), which text typed into a search box
 * can have too, so the reason says what was read and what to change; it repeats no arg.
 */
export declare class ReadWrites extends Error {
    constructor(name: string);
}
/** A filled header whose value holds a line break or a NUL: no request can carry it, so none was sent. */
export declare class BadHeader extends Error {
    constructor(name: string);
}
/**
 * Reserve the next send slot for a site, then wait for it; concurrent callers, in any process, queue
 * up. Under a `budget` the reservation checks and counts it in the same locked step, and throws
 * `BudgetSpent` without reserving when the send would go over it.
 */
export declare function pace(site: string, minIntervalMs?: number, budget?: SendBudget): Promise<void>;
export declare const REDIRECT: Set<number>;
/**
 * How many redirects one request is taken through, per tier: what each took before redirects were
 * followed by hand. Tier 1 stopped after 5 (more would send a GET write, or carry a value, further
 * than it ever did); a page's fetch, and the rescan's, follow 20.
 */
export declare const TIER1_REDIRECTS = 5;
export declare const MAX_REDIRECTS = 20;
/**
 * A redirect the policy does not take: nothing was sent to its target. `kind`: it was one too many
 * ("limit"), or it would have sent a write a second time ("again").
 */
export declare class RedirectRefused extends Error {
    readonly kind?: "limit" | "again" | undefined;
    constructor(message: string, kind?: "limit" | "again" | undefined);
}
/** What tells an op's own request: its `match`, or with none its template's method and address. */
export declare const ownMatch: (op: Operation) => Match;
/**
 * The redirect policy of tiers 1 and 2: the request a redirect asks for next, or a refusal.
 * 303 after anything but a GET or HEAD, and 301/302 after a POST, make a bodiless GET. A write is
 * sent once, so no redirect is taken that would send it again: one that keeps its method and body
 * (307, 308; 301/302 after a PUT), or one that leads back to the op's own request. On an origin
 * change the credential headers go (authorization, cookie, every header a ref fills), since neither
 * undici nor a page's fetch() would keep a CSRF header from the other origin. A hop that would
 * still carry a session's value there is not taken: a body it re-sends when any ref slot lives in
 * the body (decided from the slots: a value can sit under any number of encoding layers, so
 * searching the bytes misses it), or a Location that repeats the value of any ref slot, wherever
 * the request carried it. `taken`: the redirects before this one; one past `limit` is refused
 * too, saying that it is the limit.
 */
export declare function nextHop(op: Operation, session: Session, from: Request, status: number, location: string, taken?: number, limit?: number): Request;
/**
 * `refuseCleartext` for a redirect's next hop: the request before it was sent (a write's POST ran),
 * so the refusal is the redirect's, as any other hop the policy does not take.
 */
export declare function refuseCleartextHop(url: string, carries: boolean, status: number): void;
/** Whether a request of `op` built from `session` holds one of its values: a `cookie:` or `session:` ref that resolves. */
export declare function carriesSessionRefs(op: Operation, session: Session): boolean;
/** Send the filled template. Redirects are followed by hand, each hop decided by `nextHop`. */
export declare function send(op: Operation, args: Record<string, unknown>, session: Session, opts: SendOptions): Promise<Sent>;
/** zlib's zstd decoders, where this Node has them (22.15 and later); a test takes them away. */
export declare const zstdCodec: {
    stream?: () => Transform;
    sync?: (buf: Uint8Array, o: {
        maxOutputLength: number;
    }) => Uint8Array;
};
/**
 * Where a zstd body's frames begin and end, read from their headers and block headers (RFC 8878),
 * without decoding: Node 22's decoder stops at the end of the first frame, and says nothing of the
 * rest. `push` answers each piece of a zstd frame in order, with `end` on the frame's last byte;
 * skippable frames are dropped. `done` says whether the body ended between frames.
 */
export declare class ZstdFrames {
    private buf;
    private state;
    private left;
    private last;
    private checksum;
    push(piece: Uint8Array): {
        bytes: Buffer;
        end: boolean;
    }[];
    get done(): boolean;
}
/** Decode with the declared charset (header, else an HTML <meta>), else UTF-8. A BOM is dropped. */
export declare function decodeBody(buf: Uint8Array, contentType: string): string;
