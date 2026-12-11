/** Pure helpers for the durable parse workflow: batch PDF pages, then merge results. */
import type { ParseMeta } from "./types.js";
export interface Chunk {
    title: string;
    markdown: string;
    meta: ParseMeta;
    cached: boolean;
}
/** Splits the pages to read into fixed-size batches. */
export declare function pdfBatches(pageCount: number, selected: number[] | undefined, size: number): number[][];
/** Merges per-batch PDF results back into one document, in page order. */
export declare function mergePdfChunks(chunks: Chunk[], info: {
    pageCount?: number;
    title?: string;
}): {
    title: string;
    markdown: string;
    meta: ParseMeta;
};
