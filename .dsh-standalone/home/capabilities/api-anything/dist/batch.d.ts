/** Bounded, ordered reads. Every attempt uses call()'s pacing, cool-downs and tier ladder. */
import { z } from "zod";
import { type CallOptions, type CallResult } from "./execute.js";
export declare const BATCH_MAX = 200;
export declare const BATCH_CONCURRENCY = 4;
export declare const BatchItemSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>>;
    site: z.ZodString;
    op: z.ZodString;
    args: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    view: z.ZodOptional<z.ZodObject<{
        fields: z.ZodOptional<z.ZodArray<z.ZodString>>;
        maxChars: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type BatchItem = z.infer<typeof BatchItemSchema>;
export type BatchResult = CallResult & {
    id: string | number;
    site: string;
    op: string;
};
export interface BatchOptions extends Pick<CallOptions, "fetchImpl" | "maxTier" | "timeoutMs" | "maxAgeMs" | "changes" | "changesOnly" | "watch"> {
    /** Default 1; at most 4, and only across different sites. */
    concurrency?: number;
    /** Default 200; may only lower the cap. The whole batch is checked before any call. */
    maxItems?: number;
}
/**
 * Yield one result per item, in input order; absent ids are 1-based positions. Invalid items fail
 * individually. Invalid bounds or an oversized batch throw before sending anything. Stopping
 * iteration starts no more calls, but lets the at most four already running finish.
 */
export declare function callReads(items: readonly BatchItem[], opts?: BatchOptions): AsyncGenerator<BatchResult>;
