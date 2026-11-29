/**
 * What counts as a credential, and the scan that finds one in a spec. Learning uses these to turn
 * credentials into references and to check none is left; the store uses them before a save or an export.
 * `redact` takes live values out of the messages a call returns and keeps.
 */
import { type Leaf, type Step } from "./codec.js";
import type { Session } from "./session.js";
import type { Operation, Request, Site, Trigger } from "./spec.js";
import type { CaptureResult, StoredCookie, TriggerStep } from "./types.js";
export declare const SESSION_HEADER: RegExp;
export declare const SESSION_FIELD: RegExp;
export declare const headerName: (at: Step[]) => string | undefined;
export declare const lastToken: (at: Step[]) => string;
/** The name a leaf goes by: its header, field, query key or JSON key. */
export declare const leafName: (at: Step[]) => string;
/** A key or header named like a credential, judged by its words (authToken -> auth, token; "author" is not). */
export declare function credentialName(name: string): boolean;
/**
 * The leaves of a request holding a literal the learner would have made a ref: a hand-written or
 * older spec's credential. `pub`: the lower-cased names the op lists as public. A header is judged
 * whole, JSON or not, as learning judges it: a JSON authorization header is one credential.
 */
export declare function literalCredentials(req: Request, pub: Set<string>): Leaf[];
/**
 * What `--strict-scan` reports: the leaves of a copy about to be shared that the scan lets through and
 * that may still be a credential (docs/DESIGN.md, the shapes after "It does not prove a spec holds no
 * credential"). Each test is the rule the leaf misses: a whole leaf equal to a live value of `session`
 * shorter than the 6 characters copies are looked for from; a number under a per-session or
 * credential-like name, since only text is judged by its name; text under a per-session name shorter
 * than the 8 its rule starts at; text under a credential-like name that is not random-looking; and
 * text beside a param under either kind of name that learning's rule for it does not refuse. A name
 * the op lists as public is one a human vouched for. Report-only: each message names a place, a name
 * and a length, never a value.
 */
export declare function borderlineCredentials(spec: Pick<Site, "operations">, session: Pick<Session, "cookies" | "values">): string[];
/**
 * The literal text of a slot's template between its holes, `{{` and `}}` read as braces. Cut where
 * the holes are, not on a marker character: the leaf's own text may hold any character, a NUL too.
 */
export declare function besideHoles(template: string): string[];
export declare const URLISH: RegExp;
/** JSON text: an object or an array, whose leaves are judged one by one and whose siblings are not copies. */
export declare const jsonContainer: (v: string) => boolean;
/** Random-looking: 16+ chars (`min`), no spaces, not a URL, two character classes, 3+ bits of entropy per char. */
export declare function highEntropy(v: string, min?: number): boolean;
/** A literal a spec must not hold: a per-session field or header, or a random value under a credential's name. */
export declare function isCredential(name: string, value: string): boolean;
/**
 * A token and nothing else, under any name: one unbroken run of 16+ characters of the hex or
 * URL-safe base64 alphabet that is random-looking. Words and numbers joined by - or _ are not one,
 * however long (a slug, page-1-sort-relevance), and any other character breaks the run: `:`, `/`,
 * `.`, `=` and `+` separate the parts of structured text.
 */
export declare function opaqueToken(text: string): boolean;
/** The tokens of an input's autocomplete that name a sign-in's secret: what the user types, never a spec. */
export declare const SIGN_IN_AUTOCOMPLETE: string[];
export declare const SIGN_IN_REFUSAL = "a sign-in is the user's: ask them to run api-anything login <site> (it imports the cookies of the browser they are signed in with, no password)";
/**
 * Fill steps that type a sign-in's secret: into a field the selector names as a password or a
 * one-time code, or a literal that is random-looking (a `{param}` the call fills is no literal).
 * The run refuses such a field by what the page says it is; this catches a hand-written step.
 */
export declare function signInFills(steps?: readonly TriggerStep[]): string[];
/** Decode every %XX run on its own, so one stray "%" doesn't hide the rest. */
export declare function pctDecode(s: string, plus: boolean): string;
/** Provider keys in `text` or its percent-decoding, each with a sample that names it without repeating it. */
export declare function providerKeys(text: string): {
    what: string;
    sample: string;
    public: boolean;
}[];
/**
 * An IP address anywhere in a leaf: the whole value, "ip:port", an x-forwarded-for list, "ip=.."
 * text. A version string is not one: "Chrome/120.0.0.0" follows a letter or "/", and ends in .0;
 * "1.3.6.68.gbe30f56" runs on into a word.
 */
export declare function ipIn(v: string): string | undefined;
/** The addresses an operation sends to or opens. */
export declare const opUrls: (op: {
    request: {
        url: string;
    };
    trigger: {
        url: string;
        softFrom?: string;
    };
}) => (string | undefined)[];
/**
 * Full page URLs the caller-supplied `trigger` opens when filled with each arg map in `argsList`.
 * Static URLs resolve even with no args; parameterized URLs only resolve when every hole has a
 * defined value so partially filled templates are never treated as opened URLs.
 */
export declare function triggerPages(trigger: Pick<Trigger, "url" | "softFrom" | "steps">, argsList?: readonly (Record<string, unknown> | undefined)[]): string[];
/**
 * Full trigger page URLs filled from an operation's stored param examples, unstripped request leaf
 * values, check args, and any extra arg maps supplied by the caller.
 */
export declare function opPages(op: Pick<Operation, "request" | "trigger" | "params" | "slots"> & Partial<Pick<Operation, "checks">>, extra?: readonly (Record<string, unknown> | undefined)[]): string[];
/** The origins of `urls` (`https://www.x.test`), the http(s) ones whose host is no template. */
export declare function originsOf(urls: readonly (string | undefined)[]): Set<string>;
/**
 * The session without the values that are one of the origins of `urls` (`https://www.x.test/`, the
 * last page an analytics cookie kept), one of their hosts or parent domains (`www.x.test`,
 * `.x.test`), a filled trigger `pages` URL (or an origin+segment prefix or relative path of one),
 * or a browser's User-Agent, raw, unquoted or URL-decoded. A spec spells the host it sends to and
 * opens (along with the filled trigger URLs the caller navigated to), and sends the browser's
 * headers, so such a value carries nothing the spec does not hold already, wherever a copy of it
 * is: it is no credential to look for, and nothing to make a ref of. Any other path, added query
 * or fragment, another host/port, or a URL carrying userinfo is still looked for.
 */
export declare function besideOrigins<S extends Pick<Session, "cookies" | "values">>(session: S, urls: readonly (string | undefined)[], pages?: readonly string[]): S;
export declare const REDACTED = "[redacted]";
/**
 * Whether `text` holds a live cookie or session value, exactly: in any layer `decodings` reads, or
 * base64-encoded at any byte offset. The values are the ones `redact` replaces (6+ chars, origins
 * left out); the shape heuristics of `scanSecrets` play no part, since they misfire.
 */
export declare const liveIn: (text: string, session: Pick<Session, "cookies" | "values">) => boolean;
/** What a redacted text says instead when a live value is left in it after the replacements. */
export declare const OMITTED = "[left out: it holds a session value]";
/**
 * `text` with every live cookie and session value in it replaced by `[redacted]`: each stored form
 * (as stored, unquoted, URL-decoded) as it is and percent-encoded, form-encoded, JSON-escaped,
 * HTML-escaped and base64-encoded at any byte offset. The text is otherwise left as it is: it can be
 * a body `inspect` shows. `cut`: the text was cut short (a body's snippet), so a value the cut split leaves its first
 * characters at the end: those go too. A value that is an origin (`https://www.x.test/`, an analytics
 * cookie's last page) is the site's address, not a credential, and is left (see `besideOrigins`).
 * `named`: each value is replaced by the ref that would stand there, `[cookie:x]` or `[session:x]`.
 *
 * It fails closed: a replacement cannot reach every encoding, so the result is then read the way
 * `scanSecrets` reads a spec (`liveIn`), and a text still holding a live value is replaced by
 * `OMITTED`, after its lead ("HTTP 401") when the lead holds none, `named` or not. Which value it was
 * is not said.
 */
export declare function redact(text: string, session: Pick<Session, "cookies" | "values">, o?: {
    cut?: boolean;
    named?: boolean;
}): string;
/**
 * What a capture holds live, for `redact` to take out of the URLs shown of it: the run's cookies and
 * web storage. `keep`: the user's own example values, which a URL shows as they are.
 */
export declare function captureLive(c: Pick<CaptureResult, "cookies" | "storage"> & {
    url?: string;
    softFrom?: string;
    steps?: TriggerStep[];
    args?: readonly (Record<string, unknown> | undefined)[];
}, keep?: readonly string[]): Pick<Session, "cookies" | "values">;
/**
 * What an operation, or a site, spells of its own accord: the hosts it sends to and opens, the page
 * address its trigger opens, its params' examples, what stands at a param's slot (a heal's request
 * keeps its call's args there) and its checks' args, each as it is and percent-decoded. A consent or
 * landing-page cookie keeps the address of the page a learn opened, the caller's values in it, and a
 * list of what was viewed keeps their ids: a cookie holding a piece of these says nothing of the spec,
 * as a cookie that is the site's origin does not (`besideOrigins`). The request's own path, query,
 * headers and body are not among them: a token the page put there is what is looked for.
 */
export declare function ownTexts(value: unknown): string[];
type Jar = readonly Pick<StoredCookie, "name" | "value">[];
/**
 * The tokens in `texts`, or in what they decode to, that one of `cookies` holds as a part of it
 * (`partTest`), each with its cookie's name: what learning makes a reference of.
 */
export declare function cookieTokens(texts: Iterable<string>, cookies: Jar, own?: readonly string[]): {
    token: string;
    cookie: string;
}[];
/**
 * `secrets`: exact hits of live jar/session values (6+ chars, raw, unquoted or URL-decoded). Each
 * is looked for in the text and in what the text decodes to (three layers of percent-encoding,
 * JSON escapes and whole base64 runs), and by its own base64 encoding at any byte offset, confirmed
 * by decoding there. A token a cookie holds as one part of it is a hit too (`partTest`), in the same
 * layers; an operation or a site in `value` is read for what it spells of its own accord (`ownTexts`),
 * and `own` adds to that for a value that is no such object (an upload's bytes). A hit is the value
 * itself, so callers fail closed. `warnings`: regex heuristics, which do misfire.
 * `allowed`: JSON paths a human marked public (an op's `public` headers); skipped.
 */
export declare function scanSecrets(value: unknown, session: Session, allowed?: Set<string>, own?: readonly string[]): {
    secrets: string[];
    warnings: string[];
};
/**
 * The session a save-time scan looks for. Learning records which of a site's session values are
 * settings (a theme, a locale: a ref keeps one fresh, it does not make it secret), and a recorded
 * setting is left out of the scan only when all four hold: it is no JSON container (one carries
 * credentials whose own refs were dropped, and a refresh can put a new one in); its own text is no
 * credential; no protected text holds it, in any encoding the scan reads (a setting also sent as a
 * bearer is a copy of that bearer); and it holds no protected value. Protected is every cookie and
 * every session value that is not itself a candidate: a credential classification of the same bytes
 * wins, and no later learn undoes one. A setting that loses its exemption is protected in turn, and
 * the last two tests are asked again against it until nothing more is protected: the scan reads a few
 * decoding layers, so a chain of settings would otherwise carry a credential further than any one of
 * them can. A name no learn classified, an older file's included, is scanned like a credential. This runs twice over:
 * once where a learn classifies what it stored, over everything it saw live, since a credential it did not store is
 * gone by the time a save-time scan asks, and a setting it did not store is entered there as a link in that chain
 * (`sessionRefs`); and at every session write, which records what it keeps
 * (`recordProtection`), so a rotation cannot take a protection apart.
 */
export declare function credentialsOf(session: Session): Session;
export {};
