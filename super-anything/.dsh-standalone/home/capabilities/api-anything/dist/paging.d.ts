import type { Args } from "./learn.js";
import type { Operation, Paging } from "./spec.js";
import type { Exchange } from "./types.js";
export interface PagingHint {
    /** the request that loads a page, and the one that loads the page after it (an op learns from this one) */
    previous: number;
    request: number;
    /** where the page's value goes in the request, as codec steps */
    at: string[];
    /** what `request` sent there: an op learned from it takes this as the paging param's example */
    value: string;
    paging: Paging;
}
/**
 * Every list in the capture that pages, once each: for a request, the latest earlier request it is
 * the next page of. Three pages of one list give the same hint twice; the first is kept.
 */
export declare function pagingHints(exchanges: Exchange[]): PagingHint[];
/** The `--paging` flag's value for a hint. */
export declare const pagingFlag: (p: Paging) => string;
type Run = {
    exchanges: Exchange[];
};
/**
 * Learning locates a param by its example value, and a value under 3 characters (page "2") is not
 * located unless run 2 holds another one: two runs of the same list both send page 2. When paging found
 * the place (`pagingHints`), each run's request gets a stand-in there instead, in a copy of the run, and
 * the op learned from it gets the run's own value back with `restore`. Only for a cursor (`next`): the
 * paging param is then optional and its example dropped, so no stand-in is left in the op.
 */
export declare function standIn<C extends Run>(paging: Paging | undefined, examples: [Args] | [Args, Args], from: {
    capture: C;
    id?: number;
} | undefined, from2: C | undefined): {
    examples: [Args] | [Args, Args];
    from: {
        capture: C;
        id?: number;
    };
    from2?: C;
    restore: (op: Operation) => Operation;
} | undefined;
export {};
