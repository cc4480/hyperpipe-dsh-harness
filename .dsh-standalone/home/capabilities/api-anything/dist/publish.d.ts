import { type Gate } from "./checks.js";
import type { Evidence, VersionUpload } from "./registry-api.js";
import { summarize } from "./search.js";
import { type Session } from "./session.js";
import type { Operation, Site } from "./spec.js";
import type { StoredCookie } from "./types.js";
export declare const CLIENT_VERSION: string;
/**
 * An email address, a UUID or an IP address in any string or key of `value`: what may be someone's
 * own, which no scan tells from a constant. Publish shows them to the publisher; the recorded site
 * fixtures (test/fixture/sites) must have none.
 */
export declare function personalIn(value: unknown, path?: string): string[];
/**
 * What in an upload may be the publisher's own, for them to look at: no scan tells an account id from
 * a constant. Every string and key of the op and the site's fields is read, and the notes.
 */
export declare function personal(u: VersionUpload): string[];
/**
 * The op as an upload carries it: a readback that names a read of the export carries that read
 * instead, since an upload holds one op. From the export, so the read's request holds `{param}`, not
 * the learner's example values; its params go without examples, descriptions and hints. A name that
 * is no read of it is left as it is: `readbackProblems` says why.
 */
export declare function embedReadback(spec: Site, op: Operation): Operation;
/** Every host an op sends to or opens, `goto` steps included: the run opens a goto's `value`, else its `selector`. */
export declare const hostsOfOp: (op: Operation) => string[];
/**
 * The live cookies of the site's own domain that may carry the user's account, by their names: every one
 * but a pinned login cookie's is cleared by positive evidence that a visitor holds it too
 * (`accountCookies`: an analytics, consent, bot-management or CSRF name, or a name a signed-out visit was
 * given). `guest`: the names a visit with no cookies is given now, beside the ones a login recorded. A
 * cookie of another site (an ad network's, in the same jar) is no sign-in to this one.
 */
export declare function accountMaybe(site: Site, session: Pick<Session, "cookies" | "guestCookies">, guest?: readonly string[]): StoredCookie[];
/**
 * Public: called with no cookies and no session values it answered, it was learned signed out, it reads,
 * it sends nowhere off its site, and it holds no `public` name (a shared bearer). Only such an op is
 * shared without the user's yes, and only such an op do reports promote.
 *
 * Signed out needs positive evidence: `learnedLoggedIn` knows a short list of login names (PHPSESSID,
 * JSESSIONID and connect.sid are not on it). So a `session` with a login on record (`source`) is never
 * a visitor's, whatever its cookies are called: a framework's session cookie has one name for a visitor
 * and a member. With none on record, no live cookie of the site may be one whose name could carry an
 * account (`accountMaybe`, with `guest`).
 */
export declare function isPublic(site: Site, op: Operation, evidence: Partial<Evidence>, session: Pick<Session, "cookies" | "source" | "guestCookies">, guest?: readonly string[]): boolean;
/**
 * The params of `args` with a value (3+ characters) that `value` still spells: as it is, percent- or
 * form-encoded, in a layer or base64 the secret scan reads (`liveIn`, 6+ characters), or as its words
 * joined another way (a slug: "Jane Doe" as jane-doe, jane_doe or JaneDoe). A heal learns from one run
 * made with its call's own args, with no second example to tell a copy of one from a constant, so
 * this reads wider than learn_site's check of its own upload. A number counts as a whole word only: its
 * digits inside a longer one (a timestamp, limit=1000) are not the arg. A hit may be chance ("api" in
 * /api/search): the op then stays here, which costs one upload.
 */
export declare function spelled(value: unknown, args: Record<string, unknown>): string[];
/**
 * The name a site goes up under. A name the registry already holds stays: a pulled site's, and a bundled
 * one's, which the registry was seeded with. Any other site is new there, and the registry names a new
 * site after its domain (`slugOf`), so it goes up under that whatever it is called here; the local name
 * is the user's.
 */
export declare function registryName(site: Site, dir?: string): string;
/**
 * `registryName`, asking the registry when the site is held under neither its own name nor the slug: a site
 * learned here under the name the registry serves for its domain (learn_site reuses it) goes up under it.
 */
export declare function uploadName(name: string, o?: {
    signal?: AbortSignal;
}): Promise<string>;
export interface OpPlan {
    op: string;
    upload: VersionUpload;
    public: boolean;
    /** each one refuses the upload */
    errors: string[];
    personal: string[];
    /** with `strict`: what `borderlineCredentials` reports of the operation uploaded, for a human to check */
    borderline: string[];
}
export interface Plan {
    site: string;
    /** the site's name in the registry, when it is not `site` (`registryName`) */
    as?: string;
    ops: OpPlan[];
    operations: ReturnType<typeof summarize>[];
    stripped: string[];
    /** every op's, and publish's own gate: verify's record */
    errors: string[];
    warnings: string[];
    /** to the publisher only: may be their own */
    personal: string[];
    /** each op's last verify on its current version */
    checks: Gate["rows"];
}
/**
 * The uploads of `ops` (all of the site's when empty), with the export's stripping and scans, the shared
 * rules, a live-secret scan no `public` name waives over the exact bytes sent, and the privacy checks.
 * `guest`: the cookie names a signed-out visit of the site is given now (`isPublic`). `strict`: each op's
 * `borderline`, in the warnings too. `spec`: the site as the caller read it, so the upload is built from
 * the very ops the caller ran (a clean replay), not from a later read of the store.
 */
export declare function plan(name: string, o?: {
    ops?: string[];
    evidence?: Partial<Evidence>;
    parent?: string;
    consent?: boolean;
    as?: string;
    guest?: readonly string[];
    strict?: boolean;
    spec?: Site;
}): Plan;
