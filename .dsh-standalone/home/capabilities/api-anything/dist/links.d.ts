import type { Operation, OperationLink, Site } from "./spec.js";
/** What is wrong with an op's links: a target op or param the site lacks, a source field the op does not return, a transform outside the set. */
export declare function linkProblems(site: Site, op: Operation): string[];
/**
 * The next call a declared link makes of one chosen result item: the target's defaults, then `args`,
 * then the linked value. Nothing is sent, and the value is passed as the item holds it.
 */
export declare function prepareLink(site: Site, source: string, item: Record<string, unknown>, link: OperationLink, args?: Record<string, unknown>): {
    site: string;
    op: string;
    args: Record<string, unknown>;
};
