/**
 * Fetch a URL as bytes and parse it if it is a binary file (PDF, Office, image, media).
 * Returns null when the URL is HTML/text so callers fall back to the HTML pipeline.
 */
import { type FetchedResource } from "../engine/fetcher.js";
import { type FileKind } from "./detect.js";
import { type ParseFileOptions, type ParseFileResult } from "./index.js";
/** Cheap check before any network: does the URL path end in a binary file extension? */
export declare function looksLikeBinaryUrl(url: string): boolean;
/** Does a response content type mean we should take the binary path? */
export declare function isBinaryContentType(contentType: string | undefined): boolean;
export interface FetchedParse {
    resource: FetchedResource;
    kind: FileKind;
    result: ParseFileResult;
}
export declare function fetchAndParse(url: string, options?: ParseFileOptions & {
    timeoutMs?: number;
    resource?: FetchedResource;
}): Promise<FetchedParse | null>;
