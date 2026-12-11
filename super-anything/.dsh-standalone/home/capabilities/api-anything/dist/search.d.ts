import { z } from "zod";
import type { Operation, Site } from "./spec.js";
export declare const hostsOf: (op: Operation) => string[];
/** One op as the person deciding whether to run it needs to see it. */
export declare function summarize(op: Operation): {
    op: string;
    method: string;
    hosts: string[];
    write?: true | undefined;
    login?: true | undefined;
};
export declare const IndexOpSchema: z.ZodObject<{
    op: z.ZodString;
    method: z.ZodString;
    hosts: z.ZodArray<z.ZodString>;
    write: z.ZodOptional<z.ZodLiteral<true>>;
    login: z.ZodOptional<z.ZodLiteral<true>>;
    description: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const IndexEntrySchema: z.ZodObject<{
    site: z.ZodString;
    displayName: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    domains: z.ZodArray<z.ZodString>;
    aliases: z.ZodOptional<z.ZodArray<z.ZodString>>;
    sha256: z.ZodString;
    operations: z.ZodArray<z.ZodObject<{
        op: z.ZodString;
        method: z.ZodString;
        hosts: z.ZodArray<z.ZodString>;
        write: z.ZodOptional<z.ZodLiteral<true>>;
        login: z.ZodOptional<z.ZodLiteral<true>>;
        description: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const IndexSchema: z.ZodObject<{
    generated: z.ZodString;
    sites: z.ZodArray<z.ZodObject<{
        site: z.ZodString;
        displayName: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        domains: z.ZodArray<z.ZodString>;
        aliases: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sha256: z.ZodString;
        operations: z.ZodArray<z.ZodObject<{
            op: z.ZodString;
            method: z.ZodString;
            hosts: z.ZodArray<z.ZodString>;
            write: z.ZodOptional<z.ZodLiteral<true>>;
            login: z.ZodOptional<z.ZodLiteral<true>>;
            description: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type IndexEntry = z.infer<typeof IndexEntrySchema>;
export type RegistryIndex = z.infer<typeof IndexSchema>;
export declare function indexEntry(site: Site, text: string): IndexEntry;
export declare const STOP: Set<string>;
/** A text's search words: lower-cased, no stopword, none under 3 letters, a plural `s` dropped (not "news"). */
export declare const words: (text: string) => string[];
/** An op's signature, its camelCase names split: `searchBooks(q) -> avgRating` reads as search books ... rating. */
export declare const opWords: (text: string) => string[];
/** A query that names a domain or a URL, as its registrable domain. */
export declare function domainOf(query: string): string | undefined;
type SearchEntry = Pick<IndexEntry, "site" | "displayName" | "description" | "domains" | "aliases"> & {
    operations: {
        op: string;
        description?: string;
    }[];
};
export interface QueryMatch {
    matched: string[];
    unmatched: string[];
}
/** Query coverage in this op's own summary, not text about another op at the same site. */
export declare function operationMatch(op: SearchEntry["operations"][number], query: string): QueryMatch;
/** Shared lexical ranking and its explanation, for the client and Worker. */
export declare function matchQuery(e: SearchEntry, query: string): QueryMatch & {
    score: number;
};
export declare const score: (e: SearchEntry, query: string) => number;
/**
 * Whether two registrable domains are one brand in two regions: on ICANN public suffixes that differ, with
 * the same label before each (amazon.in and amazon.com, example.co.uk and example.com.au), by the Public
 * Suffix List. A domain on a private suffix (foo.github.io) is someone's own, related to nothing.
 */
export declare function relatedDomain(a: string, b: string): boolean;
export {};
