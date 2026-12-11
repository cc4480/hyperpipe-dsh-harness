/** Turn a response body into the compact value an agent sees: parse, extract, pick, cap. */
import { type HTMLElement } from "node-html-parser";
import type { ResponseSpec } from "./spec.js";
export declare const XSSI = ")]}'";
/** The XSSI prefix a body starts with, if any. */
export declare const xssiOf: (body: string) => string | undefined;
/** A Content-Type that names HTML: its media type alone, never a parameter (`text/event-stream; profile="html"`). */
export declare const isHtmlType: (contentType: string | null | undefined) => boolean;
/**
 * Strip the XSSI prefix and parse JSON losslessly. Google `rt=c` length-prefixed chunks, and
 * Meta-style bodies that repeat the prefix before each JSON value, become an array. A server-sent
 * event stream becomes its list of events (stream.ts `readsAsEventStream`: `contentType` decides
 * when the body came with one).
 */
export declare function parseBody(body: string, xssiPrefix?: string, contentType?: string): unknown;
/** A string holding JSON (Google's batchexecute nests payloads this way), parsed; else undefined. */
export declare function innerJson(s: string): unknown;
/**
 * Resolve "a.b[0].c", "[1][0][2]", `a["x.y"]`, stepping into JSON-encoded strings. Undefined if any step is missing.
 * `[*]` maps the rest of the path over an array and flattens one level, skipping items where it is
 * missing (`sections[*].items`: every section's items, whichever section holds them).
 */
export declare function getPath(obj: unknown, path?: string): unknown;
/** Whether a path maps over a list: a `[*]` step as getPath reads it, not one inside a quoted key (`["a[*]"]`). */
export declare const hasWildcard: (path: string) => boolean;
export type PathStep = {
    key: string;
} | {
    index: number;
} | {
    all: true;
};
/**
 * A path's steps exactly as `getPath` reads them, or undefined when it would skip part of the text
 * (a stray `.`, `]` or quote) or could not read a quoted key (`["\q"]`).
 */
export declare function parsePath(path: string): PathStep[] | undefined;
/** --pick fields: commas separate them, except inside [], {} or () of a regex, or escaped as \, */
export declare function splitPick(s: string): string[];
/** `path~regex` as its path and regex; the regex is everything after the first `~`. */
export declare function splitRegex(p: string): {
    path: string;
    regex?: string;
};
/** The key a pick entry gives its value, without compiling the entry's regex. */
export declare const pickName: (p: string) => string;
export declare function pickEntry(p: string): {
    name: string;
    path: string;
    re?: RegExp;
};
/** getPath, and with `path~regex` the part of the string there that the regex finds, as pick reads it. */
export declare function getPathRegex(obj: unknown, p: string): unknown;
/**
 * The keys an item of the result can carry, when the recipe names them: the pick's, else the fields
 * of an HTML recipe whose items come back as they are (no extract path reshaping them). Discovery
 * sends these, so a description never has to repeat (and misstate) them. A key the site leaves out
 * of an item is absent from it.
 */
export declare function returnedFields(r: Pick<ResponseSpec, "format" | "pick" | "html" | "extract">): string[] | undefined;
/**
 * Keep only the given paths, per item for arrays. `name=path` renames the output key, and
 * `name=path~regex` keeps the part of a string that the regex's group 1 (or whole match) finds
 * (`publicId=navigationUrl~/in/([^/?]+)`); a non-string or no match drops the field.
 */
export declare function pick(value: unknown, paths: string[], keepEmpty?: boolean): unknown;
/**
 * Each `<name...` in `body`: where it starts and its text up to its own `>`, however long its
 * attributes, or the rest of the body when nothing closes it. One pattern across the body
 * (`<input[^>]*name=`) rescans it from every tag that never closes; here the search for the next tag
 * goes on after this one's `>`, so each character is read once.
 */
export declare function tagsOf(body: string, name: string): Generator<{
    at: number;
    text: string;
}>;
/**
 * The most elements a page may hold, and the most closing tags, comments and CDATA sections: each of
 * those ends a run of text, which is a node too. The parsed tree keeps 0.7 to 1.3 KB of heap for an
 * element and 0.2 KB for a text node, so one tree takes at most 250 to 350 MiB: the body cap bounds
 * the bytes read, not what parsing them allocates.
 */
export declare const MAX_PAGE_ELEMENTS = 200000;
/** A page with more elements than are parsed. The site answers the same again: no retry, tier or heal helps. */
export declare class PageTooLarge extends Error {
}
/**
 * node-html-parser's parse of a site's page, which every one goes through. Refused past
 * MAX_PAGE_ELEMENTS before the tree is built. A page whose unclosed elements would take the parser
 * too long to repair (hundreds nested, or one holding thousands of children) keeps them where they
 * are, each holding what follows it, which takes time in line with the page's size; any other page
 * parses as the parser's default does.
 */
export declare function parsePage(body: string): HTMLElement;
/** The page parsed, without the elements it does not show; `<head>`'s `<base>` stays. */
export declare function parseShown(body: string): HTMLElement;
/** An html field as its parts: `all:` asks for every match, `@attr` for an attribute, and the rest is the selector. */
export declare function fieldSelector(field: string): {
    all: boolean;
    css: string;
    attr?: string;
};
/**
 * `fields` values are "<css>" (text) or "<css>@attr"; an empty css means the item itself.
 * An "all:" prefix returns every match as a list (a book's genres, a post's tags), [] when none.
 * `base` (the page's final address, redirects included) makes `@href`/`@src` values usable as-is:
 * a relative link is resolved against it (or the page's `<base href>`), a scheme-carrying value stays.
 */
export declare function extractHtml(body: string, recipe: {
    items: string;
    fields: Record<string, string>;
}, base?: string): Record<string, string | string[] | undefined>[];
/** JSON embedded in a document; the regex's group 1 marks where the JSON value starts. */
export declare function extractEmbedded(body: string, regex: string): unknown;
/**
 * Body -> extracted value per the op's response spec. Undefined when the extract path is missing.
 * `contentType`: the answer's, when it came with one (`parseBody`).
 */
export declare function extract(res: ResponseSpec, body: string, base?: string, contentType?: string): unknown;
/**
 * Hard cap on what goes back to the agent: the result is never over maxChars. Arrays are cut at an
 * item boundary, and an item too big on its own is cut rather than dropped, so the output never
 * reads as "no results". Strings are cut as strings; objects stay objects (their biggest members
 * shortened, then trailing members dropped), never cut JSON text. The note says what was cut.
 */
export declare function capOutput(value: unknown, maxChars?: number, hint?: string): {
    data: unknown;
    truncated?: string;
};
/**
 * Key paths -> types (first array item only; an id-keyed map as "*"), for drift detection.
 * `optional` (a learned answer's): a path of a first item that another item of its list lacks is
 * typed "null", as a value learned null is, so its absence later is no drift.
 */
export declare function inferShape(value: unknown, maxPaths?: number, optional?: boolean): Record<string, string>;
