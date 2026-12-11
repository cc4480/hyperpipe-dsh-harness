/**
 * The explorer's scout: a compact summary of what one captured response holds, so an agent can
 * choose a request and a response recipe without reading the body. Deterministic, no LLM, no
 * site-specific rules: JSON outlines, JSON embedded in a page (JSON-LD, __NEXT_DATA__, state
 * assignments), and repeated HTML items that carry an example value.
 */
import type { HTMLElement } from "node-html-parser";
export type JsonOutline = {
    /** paths where an example value appears */
    at?: string[];
    /** suggested --extract */
    extract?: string;
    /** field path (under extract, per item) -> sample value, for --pick */
    fields: Record<string, string>;
    /** object keys on the way to an example that look like ids: a path through them won't generalize */
    varyingKeys?: string[];
};
export type HtmlList = {
    items: string;
    count: number;
    fields: Record<string, string>;
    sample: Record<string, string>;
};
export type Outline = {
    json?: JsonOutline;
    embedded?: (JsonOutline & {
        regex: string;
    })[];
    list?: HtmlList;
    /** a page with no repeated list: short labelled texts (css -> sample) for --html '{"items":"body",...}' */
    labels?: Record<string, string>;
};
/** `path` one key deeper, in getPath syntax */
export declare const step: (path: string, k: string) => string;
export declare function outlineJson(root: unknown, values: string[]): JsonOutline;
/** Regexes (for --embedded, group 1 at the JSON's start) for JSON blocks a page embeds. */
export declare function embeddedBlocks(body: string): string[];
/** A short selector for an element: its data-testid, else tag.firstStableClass, else tag. */
export declare function sig(el: HTMLElement): string;
/** The repeated item (3+ siblings alike) that holds an example value, as an --html recipe. */
export declare function outlineHtmlList(root: HTMLElement, values: string[]): HtmlList | undefined;
/** Outline a response body. `values` are the example values (matched case-insensitively). */
export declare function outline(contentType: string, body: string, examples: string[]): Outline | undefined;
