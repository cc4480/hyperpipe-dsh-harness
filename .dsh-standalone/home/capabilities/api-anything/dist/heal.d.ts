import { type Class } from "./classify.js";
import { type Args, unplaced } from "./learn.js";
export { unplaced };
import type { NextAction } from "./execute.js";
import { type Match, type Operation, type Paging, type Param, type ResponseSpec, type Site, type Trigger } from "./spec.js";
import { type HealRecord } from "./store.js";
import type { CaptureResult, Exchange, TriggerStep } from "./types.js";
export declare const profileDir: () => string;
/** One transport try, judged. `ambiguous`: no response came back, so a write may have run. */
export interface Attempt {
    tier: 1 | 2 | 3;
    class: Class;
    reason: string;
    status?: number;
    data?: unknown;
    /** see Judged.nextPage and Judged.hasMore */
    nextPage?: string | number;
    hasMore?: boolean;
    ambiguous?: boolean;
    /** the args may be the problem (data missing, or a bare 403); see Classified.missing */
    missing?: boolean;
    /** picked fields gone from an answer that has the rest (in `data`); see Classified.lost */
    lost?: string[];
    /** the server failed or could not be reached; see Classified.server */
    server?: boolean;
    /** the first answer was a redirect, so the server took the request (a write ran) */
    redirected?: boolean;
    /** a specific `next` for the agent (a local problem, not the site's) */
    hint?: string;
    /** what the caller should know whatever the outcome (a repeat of the write was stopped) */
    note?: string;
    /** why the session a tier-3 run captured could not be saved (TriggerRun.unsaved) */
    unsaved?: string;
    /** nothing reached the site (the browser profile was busy, the tier-2 origin page did not load) */
    unsent?: boolean;
    /** the site answered that it did not apply the write (a clear refusal in a 2xx body) */
    rejected?: boolean;
    /** rate: the wait the server asked for; see Classified.retryAfterMs */
    retryAfterMs?: number;
    /** the step `hint` asks for, when it is not the class's usual one; see CallResult.nextCall */
    step?: NextAction;
    /** the same-site page the request was sent to instead of its data; see Classified.unfinished */
    unfinished?: string;
    /** with `unfinished`: that page is the site's cookie-consent step */
    wall?: "consent";
    /** the data is from the part of an event stream read before a bound; see Observed.truncated */
    truncated?: string;
}
export declare const PROFILE_HINT = "another api-anything process (an MCP server?) holds the browser profile; it lets go after a few seconds idle: wait, or stop it, then retry once";
/** Fill `{param}` in a trigger. URL parts are percent-encoded; step values are typed as given. */
export declare function fillTrigger(t: Trigger, args: Args): Trigger;
/**
 * Why a trigger filled with these args is not opened, or undefined when it may be: an arg makes a
 * path segment of one of its addresses "." or "..". Percent-encoding leaves dots alone, and a URL
 * parser drops such a segment, ".." with the one before it, so the page opened would be another one
 * (`/u/{name}` with the name ".." is `/`). Asked where a page is about to be opened, not in
 * `fillTrigger`: a message about a call that already ran spells its page with it.
 */
export declare function triggerRefusal(t: Trigger, args: Args): string | undefined;
/**
 * While learning a write: abort every unsafe request, and once the UI steps run, every request
 * but stylesheets, fonts and media that are really assets (a "Follow" button may send a GET, an
 * upvote may be `new Image().src`). A known write's own match is aborted whatever its method.
 * WebSocket messages the page sends are dropped by the browser layer.
 * `url`: the page the run loads (its site); `args`: the example values.
 * ponytail: also aborts requests the page needs after the click; a narrower matcher would risk
 * letting the write itself through when the match is wrong.
 */
export declare const writeGuard: (m?: Match, o?: {
    url?: string;
    args?: Args;
}) => (e: Exchange, acting: boolean) => boolean;
/**
 * A read's trigger must not write either: a shared spec that says "read" but clicks a button that
 * POSTs. Once the steps run, unsafe requests other than the op's own are aborted. The op's own is
 * one with the method of the op's request that its match covers: a GET or HEAD read has none,
 * whatever its match names. Every hop of a redirect chain that started with the op's own unsafe
 * request (`via`) is the op's own too, on any origin, as Chrome itself would follow it (a signed
 * read the server checks elsewhere with a 307). The hops of any other chain are judged by their own
 * address: an asset sent on to a write stops.
 * ponytail: that includes a 307 of the op's own read to a write on its own site; the server chose
 * it, and nothing in the spec tells it from a check. `shared`: the spec is someone else's, and so
 * is its match. Its own request must also be the op's request (`sharedOwn`), and an unsafe hop of
 * that chain to another site is aborted, before the steps run too.
 */
export declare const readGuard: (op: Pick<Operation, "match" | "request" | "slots" | "volatile">, shared?: boolean) => (e: Exchange, acting: boolean, via?: Exchange) => boolean;
/** A request as a result names it: method and path, with the host when it is off `site`. Never the query. */
export declare function requestLabel(e: Exchange, site: string | undefined): string;
/**
 * A read being learned (`add`, `capture` without --write): once the steps run, an unsafe request is
 * stopped, since a click that places an order would otherwise place it on each run. It passes when
 * it is the op's own by `--match` (or a hop of that one's redirect), or a GraphQL query that carries
 * its document, which reads by GraphQL's own rules. While the page loads, nothing is stopped.
 */
export declare const learnGuard: (m?: Match) => (e: Exchange, acting: boolean, via?: Exchange) => boolean;
/**
 * The text a templated ref holds inside a leaf: the template's other holes match anything. A scan,
 * not a pattern: the leaf is the page's, and one lazy wildcard per hole takes time that grows with
 * the leaf's length to the power of the holes. Each hole ends at the first place the literal after
 * it stands, as a lazy wildcard would; the last runs to the template's closing text.
 */
export declare function refPart(template: string, ref: string, leaf: string, escape?: "url" | "json"): string | undefined;
export interface TriggerRun {
    capture: CaptureResult;
    /** the request matching op.match that answers this run (see pickHit) */
    matched?: Exchange;
    /** the session values this run captured (its cookies are `capture.cookies`), saved or not */
    values?: Record<string, string>;
    /** why the session this run captured, which differs from the stored one, could not be saved */
    unsaved?: string;
    /** the trigger landed on a sign-in page instead of the content */
    loginWall?: string;
    /** a read's trigger was redirected to the site's cookie-consent page, at this address, instead of the content */
    consent?: string;
    /** a write's own request was sent again by the page this many times, and stopped each time */
    repeats?: number;
    /** a write's own request was answered with a redirect that would have sent it again, and was stopped */
    resends?: number;
    /** a write's other unsafe requests once the steps ran, by `requestLabel`: those stopped, and those that left */
    others?: {
        stopped: string[];
        left: string[];
    };
}
/** The final page of a run, when it is a sign-in page the trigger was redirected to. */
export declare function loginWall(capture: CaptureResult, triggerUrl: string): string | undefined;
/**
 * The final page of a run, when the trigger was redirected to the site's cookie-consent step
 * (`consentStep`), by the tier-1 classifier's own test (`consentPage`): only a 2xx page that is no bot
 * challenge (and no sign-in page, which `consentStep` refuses); an outage or a challenge there stays what it is.
 */
export declare function consentWall(capture: CaptureResult, triggerUrl: string): string | undefined;
/** A read that ended on the site's cookie-consent page at `url`: an error, which nothing heals. */
export declare const consentAttempt: (tier: Attempt["tier"], url: string) => Attempt;
/** Run an op's trigger with args in the shared profile and refresh the session from it. */
export declare function runOpTrigger(site: string, op: Operation, args: Args, o?: {
    intercept?: boolean;
}): Promise<TriggerRun>;
/** The trigger page's own failure (a 5xx): its requests never fired, which says nothing about the op. */
export declare function pageDown(capture: CaptureResult): Attempt | undefined;
/**
 * Why a trigger run has no request of the op's: what the run saw as its wait ended, and the confirm
 * it dismissed when there was one, since the request may have been waiting on it.
 */
export declare function firedNothing(op: Operation, capture: CaptureResult): string;
/**
 * The run's time ran out in its steps, so the rest of them never ran: that the op's request is not
 * there says nothing about the op. An error, as any timeout is, so nothing heals from it.
 */
export declare function cutShort(op: Pick<Operation, "trigger" | "readOnly">, capture: CaptureResult): Attempt | undefined;
/** The run ended on a bot challenge that did not solve: its requests never fired, which says nothing about the op. */
export declare function challengePage(capture: CaptureResult): Attempt | undefined;
/** A tier-3 result: the site's own request, answered. Throws `DeadlineExceeded` when reading it runs past `DEADLINE.read`. */
export declare function judgeExchange(op: Operation, e: Exchange): Attempt | undefined;
export interface CaptureFile extends CaptureResult {
    id: string;
    at: string;
    url: string;
    steps?: TriggerStep[];
    softFrom?: string;
    /** writes were intercepted during this run */
    write?: boolean;
}
/** Run a page, keep everything it sent under ~/.api-anything/captures/<id>.json (sealed, 0600: it holds cookies). */
export declare function capturePage(o: {
    url: string;
    steps?: TriggerStep[];
    softFrom?: string;
    write?: boolean;
    args?: Args;
}): Promise<CaptureFile>;
/**
 * What a read's learning run stopped (`learnGuard`), by `requestLabel`: on the trigger page's site,
 * which may be the action the steps perform, and on others (an analytics beacon, most often).
 */
export declare function stoppedIn(run: CaptureResult, url: string): {
    site: string[];
    elsewhere: string[];
};
/** Said when a read's learning stopped requests the steps sent on the page's own site: what to do instead. */
export declare function stoppedHint(labels: string[], again: string): string;
/** A capture that is missing, past its lifetime, or unreadable; `next` says how to get a fresh one. */
export declare class CaptureUnavailable extends Error {
    readonly next: string;
    /** a fresh capture is the whole fix (missing, expired); false when `next` carries another step, such as a key */
    readonly recapture: boolean;
    constructor(message: string, next: string, 
    /** a fresh capture is the whole fix (missing, expired); false when `next` carries another step, such as a key */
    recapture?: boolean);
}
/**
 * A saved capture. It holds the run's cookies and authenticated headers, so one past its 24 h is
 * refused here, not only pruned when the next capture is saved.
 */
export declare function loadCapture(id: string, now?: number): CaptureFile;
/**
 * Delete every saved capture. `logout` calls it: a capture is a copy of its run's cookies, loadable
 * for 24 h, and learning from one puts them back in a session. Which site's cookies a capture holds
 * is inside the sealed file, and logout asks for no key, so all of them go.
 */
export declare function dropCaptures(): void;
export interface AddInput {
    site: string;
    op: string;
    /** url may be relative to an existing site's baseUrl; optional with `from` (derived from the capture) */
    trigger?: Trigger;
    examples: [Args] | [Args, Args];
    match?: Match;
    write?: boolean;
    description?: string;
    response?: Partial<Pick<ResponseSpec, "format" | "extract" | "pick" | "html" | "embedded">>;
    /** header names a human confirmed are public constants: kept literal instead of session refs */
    public?: string[];
    /** learn from a saved capture instead of running the trigger; id = the request to learn */
    from?: {
        capture: CaptureFile;
        id?: number;
    };
    /** a second saved capture, made with examples[1], for the two-run diff */
    from2?: CaptureFile;
    /** by param name: the values it allows, set on top of what the op had */
    allowed?: Record<string, Pick<Param, "enum" | "min" | "max">>;
    /** a read's paging, set on top of what the op had */
    paging?: Paging;
    fetchImpl?: typeof fetch;
    /** learn_site's: refuse (`NotARead`) a learned request `notARead` refuses, before anything is sent or saved */
    readsOnly?: boolean;
    /**
     * learn_site over MCP: the op is saved with `publicOnly`, and what this add itself sends goes only to
     * https addresses on public hosts, redirects included. Without it the op is saved with no mark.
     */
    publicOnly?: boolean;
}
/** A request learn_site may not save as a read (`notARead`): nothing was sent and nothing saved. */
export declare class NotARead extends Error {
}
export interface AddResult {
    operation: Operation;
    warnings: string[];
    path: string;
    /** the trigger runs, saved as captures (add --from <id> re-learns from them without Chrome) */
    captures: string[];
    /** what a call would have returned, judged on the captured response */
    preview?: {
        count?: number;
        first: unknown;
    };
    /** an op of that name existed and was overwritten */
    replaced: boolean;
}
/**
 * Put `{name}` back where an example value sits in a captured page URL: the query value under a key
 * named like the param, else every query value and path segment equal to it (however it was
 * encoded: + or %20, any case), else a substring of the path or query. The host stays literal.
 */
export declare function templatizeUrl(url: string, args: Args): string;
/** How a capture was made, as a trigger: `{name}` where the example values sit in its URL and steps. */
export declare function captureTrigger(c: CaptureFile, args: Args): Trigger;
export declare function putOperation(site: Site, op: Operation): Site;
export declare function addOperation(input: AddInput): Promise<AddResult>;
/**
 * Browserless heal: fetch the trigger document and the scripts it references, and swap in the
 * token of each volatile's shape nearest its anchor. Undefined when nothing new was found.
 * For a write, no address that is the write itself is fetched, at first or after a redirect (a GET
 * vote link is its own trigger): a plain fetch would perform it, with nothing to intercept it. The
 * rescan then finds nothing, and the recapture, which intercepts, does the work.
 */
export declare function rescan(site: string, op: Operation, args: Args, fetchImpl?: typeof fetch): Promise<{
    operation: Operation;
    diff: string;
} | undefined>;
/**
 * What changed in the wire template from `a` to `b`, one line each: the method, origin and path, then
 * every query, header, form and body leaf added, removed or changed (`header:x-app-version: "1" -> "2"`).
 */
export declare function templateChanges(a: Operation, b: Operation): string[];
export type HealResult = {
    outcome: "healed";
    strategy: "rescan" | "recapture";
    operation: Operation;
    attempt: Attempt;
    /** what changed in the template; see templateChanges */
    changes: string[];
} | {
    outcome: "identical" | "failed";
    reason: string;
    /** the last validation replay, if one ran */
    attempt?: Attempt;
    /** reads: the site's own response from the recapture run (the tier-3 answer) */
    fallback?: Attempt;
    /**
     * nothing was learned about the op: the site throttled or challenged the check, the session
     * is logged out, or the browser could not start. Not a reason to mark the op stale.
     */
    transient?: boolean;
};
export declare const learnedNothing: (a: Pick<Attempt, "class" | "server" | "unfinished">) => boolean;
/**
 * Put back the op as it was before its last heal that is not reverted yet, from heals.jsonl. Refused
 * when no heal kept it, or when the op changed since (learned again, edited): that is newer work. A
 * pulled spec's user copy keeps its `shared` record, and the op gets back the registry version it was.
 */
export declare function revertHeal(siteName: string, name: string): {
    site: string;
    reverted: HealRecord;
    changes: string[];
};
/**
 * Rescan, then recapture; a candidate is saved only after `validate` (a replay) says ok.
 * A write's validation is the write itself, so a write gets exactly one validation in total.
 * Recapture learns from the call's args (defaults filled) when they can be located, else from the
 * op's examples, so a short arg ("page=2") or an omitted optional one never loses a slot.
 */
export declare function healOperation(site: string, op: Operation, args: Args, o: {
    validate: (candidate: Operation) => Promise<Attempt>;
    fetchImpl?: typeof fetch;
    loginCookies?: string[];
    browser?: boolean;
}): Promise<HealResult>;
