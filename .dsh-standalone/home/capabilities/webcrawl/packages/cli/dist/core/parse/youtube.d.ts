/**
 * YouTube link -> timestamped transcript from the video's own captions.
 * No audio download and no model call: we read the caption track YouTube already publishes.
 * Videos without captions return an error rather than an empty or invented transcript.
 */
import type { Segment } from "./media.js";
import type { ParsedFile } from "./types.js";
export declare class YouTubeError extends Error {
    readonly status: number;
    constructor(message: string, status?: number);
}
/** Returns the 11-character video id for watch, short, embed, shorts, live and youtu.be links. */
export declare function youtubeVideoId(input: string): string | undefined;
/** Parses YouTube's timedtext XML (`<p t= d=>` in ms, optional `<s>` children). */
export declare function parseTimedText(xml: string): Segment[];
export declare function parseYouTube(videoId: string, options?: {
    language?: string;
    signal?: AbortSignal;
}): Promise<ParsedFile>;
export interface YouTubeResult extends ParsedFile {
    contentHash: string;
    cached: boolean;
    cacheLayer: "memory" | "disk" | "postgres" | "miss";
}
/** Same transcript for the same video and language, so successful reads are kept for 24 hours. Failures are never cached. */
export declare function parseYouTubeCached(videoId: string, options?: {
    language?: string;
    signal?: AbortSignal;
    bypassCache?: boolean;
}): Promise<YouTubeResult>;
