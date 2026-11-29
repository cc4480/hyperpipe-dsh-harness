import type { ParsedFile } from "./types.js";
export interface Segment {
    start: number;
    end: number;
    text: string;
}
export interface MediaParseOptions {
    fileName?: string;
    /** WebVTT or SRT text. Used instead of transcription when present. */
    captions?: string;
    /** BCP-47 / ISO-639-1 hint for Whisper, e.g. "en". */
    language?: string;
    /** Video only: add a short description of what is on screen. */
    describeVideo?: boolean;
    signal?: AbortSignal;
}
export declare function transcriptionAvailable(): boolean;
/** Transcribes through the Vercel AI Gateway (no extra provider key needed). */
export declare function gatewayTranscribe(bytes: Uint8Array, options?: {
    language?: string;
    signal?: AbortSignal;
}): Promise<{
    segments: Segment[];
    duration: number;
    language?: string;
}>;
/** 3725.4 -> "1:02:05"; 65 -> "1:05". */
export declare function formatTimestamp(seconds: number): string;
/** Parses WebVTT or SRT cues. Drops styling tags and repeated rolling-caption lines. */
export declare function parseCaptions(text: string): Segment[];
/** Groups segments into ~30 s paragraphs, each prefixed with its start time. */
export declare function transcriptMarkdown(segments: Segment[], paragraphSeconds?: number): string;
export declare function groqTranscribe(bytes: Uint8Array, mime: string, options?: {
    fileName?: string;
    language?: string;
    signal?: AbortSignal;
}): Promise<{
    segments: Segment[];
    duration: number;
    language?: string;
}>;
export declare function parseMedia(bytes: Uint8Array, kind: "audio" | "video", mime: string, options?: MediaParseOptions): Promise<ParsedFile>;
