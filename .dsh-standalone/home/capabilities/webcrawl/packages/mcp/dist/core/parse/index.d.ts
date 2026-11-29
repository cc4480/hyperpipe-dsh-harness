import { type FileKind } from "./detect.js";
import type { ParsedFile, ParseMeta } from "./types.js";
export { detectFileKind, BINARY_KINDS, type FileKind } from "./detect.js";
export type { ParsedFile, ParseMeta } from "./types.js";
export interface ParseFileOptions {
    ocr?: "auto" | "force" | "off";
    pages?: number[];
    maxOcrPages?: number;
    captions?: string;
    language?: string;
    describeVideo?: boolean;
    bypassCache?: boolean;
    signal?: AbortSignal;
}
export interface ParseFileInput {
    bytes: Uint8Array;
    contentType?: string;
    fileName?: string;
}
export declare class FileTooLargeError extends Error {
    readonly kind: FileKind;
    readonly bytes: number;
    readonly maxBytes: number;
    constructor(kind: FileKind, bytes: number, maxBytes: number);
}
export declare class UnsupportedFileError extends Error {
    readonly kind: FileKind;
    constructor(kind: FileKind);
}
/** Converts parse metadata into billable usage. Cache hits are billed like the original parse. */
export declare function parseUsageFromMeta(meta: ParseMeta): {
    kind: FileKind;
    method: import("./types.js").ParseMethod;
    pagesNative: number | undefined;
    pagesOcr: number | undefined;
    durationSeconds: number | undefined;
    transcribed: boolean;
    transcriptProvider: string | undefined;
    videoDescribed: boolean;
    imageDescribed: boolean;
};
/** Public shape of `metadata.parse` in API responses. */
export declare function publicParseMeta(r: ParseFileResult): Record<string, unknown>;
export declare function isBinaryKind(kind: FileKind): boolean;
export declare function contentHash(bytes: Uint8Array): string;
/** Only options that change the output go into the cache key. */
export declare function parseCacheKey(hash: string, kind: FileKind, o: ParseFileOptions): string;
export interface ParseFileResult extends ParsedFile {
    contentHash: string;
    cached: boolean;
    cacheLayer: "memory" | "disk" | "postgres" | "miss";
}
export declare function parseFile(input: ParseFileInput, options?: ParseFileOptions): Promise<ParseFileResult>;
