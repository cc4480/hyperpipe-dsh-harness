import type { FileKind } from "./detect.js";
/** Per-kind size caps. Override with WEBCRAWL_PARSE_MAX_{DOC,IMAGE,MEDIA}_MB. */
export declare function maxBytesFor(kind: FileKind): number;
/** Upper bound for any download before the kind is known. */
export declare function maxDownloadBytes(): number;
/** Jobs bigger than these run as a background workflow instead of inline. */
export declare const ASYNC_THRESHOLDS: {
    pdfPages: number;
    mediaSeconds: number;
    pdfBatchPages: number;
    mediaChunkSeconds: number;
};
