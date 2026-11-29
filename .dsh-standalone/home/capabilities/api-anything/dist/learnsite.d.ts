import { type NextCall } from "./execute.js";
import { type AddInput, type CaptureFile } from "./heal.js";
import { type Args } from "./learn.js";
import type { Evidence } from "./registry-api.js";
import { type ShareOutcome, shareOps } from "./share.js";
import { type Operation, type Paging } from "./spec.js";
import type { Exchange, TriggerStep } from "./types.js";
export type Recipe = Pick<NonNullable<AddInput["response"]>, "extract" | "pick" | "html" | "embedded">;
export interface LearnSiteInput {
    /** a site name; default: named from the trigger's host, as `login <url>` names one */
    site?: string;
    /** the operation's name; default: from the trigger's path */
    op?: string;
    /** the page URL with `{param}` placeholders */
    trigger: string;
    /** the user's own request: run 1, and the data returned */
    args: Args;
    /** another real value of the same kind: run 2, and the op's stored (published) example */
    args2: Args;
    /** a third: the holdout call, recorded as the op's check */
    args3: Args;
    /** what the op is for; becomes its description unless it holds one of the user's values */
    intent?: string;
    /** a request id from run 1 (`chosen` and `alternatives` list them) */
    pickRequest?: number;
    extract?: string;
    pick?: string[];
    html?: Recipe["html"];
    embedded?: string;
    /** an earlier result's `captures` (run 1, run 2): learn again with other choices and no browser */
    captures?: [string, string];
    /** learn the page anew even when an op someone shared answers for it (`reused` was not what the user wanted) */
    fresh?: boolean;
    /** refused: a write is learned with the CLI's `add --write`, which intercepts it */
    write?: boolean;
    /** UI steps after load, as `add --steps` takes them ({param} filled): a click on "Show more" loads page 2 */
    steps?: TriggerStep[];
    /**
     * the list pages, as `add --paging` says it. Without it, a list both runs load two pages of is
     * learned with the paging they show (`pagedOf`).
     */
    paging?: Paging;
}
export interface LearnSiteOptions {
    /** asks the user whether to share an op that needs their yes; undefined: they could not be asked */
    consent?: (message: string) => Promise<boolean | undefined>;
    minIntervalMs?: number;
    /**
     * MCP's address rule (`learnTool.publicOnly`): what is ranked, shown, learned, replayed and saved is
     * https on a public host, as the trigger is, and the saved op keeps the rule (`Operation.publicOnly`)
     */
    publicOnly?: boolean;
}
interface Choice {
    request: number;
    method: string;
    url: string;
    type?: string;
    carries?: string[];
    recipe?: Recipe;
    /** field -> sample, for a `pick` */
    fields?: Record<string, string>;
}
export interface LearnSiteResult {
    ok: boolean;
    class?: "refused";
    site?: string;
    op?: string;
    /** `name(params) -> fields` */
    signature?: string;
    /** the answer to the user's own request (run 1) */
    data?: unknown;
    truncated?: string;
    chosen?: Choice & {
        recipe: Recipe;
        auto: boolean;
    };
    /** the op's paging; auto: found in both runs, not given */
    paging?: Paging & {
        auto: boolean;
    };
    /** the page after `data`: pass it as the paging param (see CallResult.nextPage) */
    nextPage?: string | number;
    hasMore?: boolean;
    alternatives?: Choice[];
    proof?: {
        holdout: {
            args: Args;
            ok: boolean;
            class: string;
            tier?: 1 | 2 | 3;
            reason?: string;
        };
        cleanReplay: Evidence["cleanReplay"];
        cleanReason?: string;
    };
    shared?: ShareOutcome;
    /** an op someone shared for the same page answered: nothing was learned or uploaded */
    reused?: {
        site: string;
        op: string;
        status?: string;
    };
    warnings?: string[];
    captures?: string[];
    saved?: string;
    /** the trigger page was sent to the site's cookie-consent page: nothing was learned */
    wall?: "consent";
    error?: string;
    next?: string;
    nextCall?: NextCall;
}
/** Replaced by tests: the real shareOps belongs to the registry client. */
export declare const hooks: {
    share: typeof shareOps;
};
/**
 * `args` by `op`'s param names when its trigger is the same page as `trigger`: placeholders at the same
 * places, whatever their names, and every other part the same. Undefined when it is another page, or
 * the args leave a required param unset or name one the op lacks.
 */
export declare function sameTrigger(op: Operation, trigger: string, args: Args): Args | undefined;
interface Paged {
    paging: Paging;
    auto: boolean;
    /** run 1's requests for page 1 (the user's answer) and page 2 (the op is learned from it); none for numbered pages */
    page1?: number;
    page2?: number;
    examples: [Args, Args];
}
/**
 * How the chosen request's list pages. The agent's `paging`, else the paging both runs show for that
 * list (`pagingHints`, the same param, place and path in each): one run alone could be two unrelated
 * requests that happen to look like pages. A cursor op is learned from page 2's request with its cursor
 * as the example, as `add --paging` is. A string says why the agent's paging cannot be learned.
 */
export declare function pagedOf(input: LearnSiteInput, c1: CaptureFile, c2: CaptureFile, chosen: Exchange): Paged | string | undefined;
export declare function learnSite(input: LearnSiteInput, o?: LearnSiteOptions): Promise<LearnSiteResult>;
export {};
