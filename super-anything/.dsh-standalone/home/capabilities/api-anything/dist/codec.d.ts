/**
 * Read and write values inside a captured request through its decoded layers.
 *
 * A step path like ["form:f.req", "json:/1", "json:/0/1/0/0"] means: take form field f.req, parse it
 * as JSON, take /1 (a string), parse that as JSON, take /0/1/0/0. setAt re-encodes only the layers
 * on that path and splices the result back, so every other byte (key order, whitespace, RestLi
 * parens, big integers, the site's own percent-encoding) stays identical.
 *
 * Root steps: path:<i> (i-th segment after the leading slash), query:<key>, header:<name>,
 * form:<key> (urlencoded body), body. A repeated key's later occurrences are query[<n>]:<key> and
 * form[<n>]:<key> (n counts from 0). Below them json:<RFC 6901 pointer>, and b64 (the current
 * string is base64 of JSON, as some apps pack their state into one query param).
 */
import type { Request } from "./spec.js";
export type Step = string;
export interface Leaf {
    at: Step[];
    /** decoded text; JSON numbers/booleans/null as their source text */
    value: string;
    type: "string" | "number" | "boolean" | "null";
    /** the string was itself JSON and its leaves follow in the walk */
    container?: boolean;
    /** on a container: the keys objects in its JSON repeat. Step paths reach such a key's first occurrence only. */
    repeated?: Step[][];
}
/** Index just past the JSON value that starts at i. */
export declare function jsonValueEnd(s: string, i: number): number;
/** A body nested past the JSON reviver's stack depth: nothing here can walk it, and the depth is the answer's. */
export declare class BodyTooDeep extends Error {
    constructor();
}
/** JSON.parse that keeps integers beyond 2^53 as their exact digit strings. */
export declare function parseJson(text: string): unknown;
/** Text for a non-JSON layer (path, query, header, form, body). */
export declare function asText(v: unknown): string;
export declare function isFormBody(req: Request): boolean;
export declare function getAt(req: Request, steps: Step[]): unknown;
/** Return a copy of req with value written at steps. A whole JSON leaf keeps the value's native type. */
export declare function setAt(req: Request, steps: Step[], value: unknown): Request;
/**
 * Replace `{name}` for names present in vars; anything else (e.g. minified GraphQL `{id}`) stays.
 * `{{` and `}}` are literal braces, so a learned template can hold text like `{name}` verbatim.
 */
export declare function fillTemplate(template: string, vars: Record<string, unknown>): string;
/** The `{cookie:x}`/`{session:x}` holes of a template: a param's leaf can carry a credential too. */
export declare const templateRefs: (template: string) => string[];
/** Literal text as a template: every brace doubled. */
export declare const escapeTemplate: (text: string) => string;
/**
 * How a value is written inside a templated leaf: "url" percent-encodes it (the leaf is a URL, so
 * the arg sits one encoding layer deeper: a referer, a next= path), "json" escapes it for a JSON
 * string literal (an inline GraphQL `search(q: "{q}")`).
 */
export type Escape = "url" | "json";
export declare function escapeValue(v: unknown, escape: Escape | undefined): string;
/** fillTemplate with every var escaped for the leaf's encoding layer. */
export declare function fillSlotTemplate(template: string, vars: Record<string, unknown>, escape?: Escape): string;
/** Every decoded leaf of the request with its step path, including JSON inside strings, recursively. */
export declare function walk(req: Request): Leaf[];
