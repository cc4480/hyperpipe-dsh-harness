import type { ParsedFile } from "./types.js";
export declare const VISION_PROVIDER = "gemini-flash-lite";
export declare function visionAvailable(): boolean;
/** Splits the model reply into description and text. Tolerates a missing TEXT marker. */
export declare function splitVisionReply(reply: string): {
    description: string;
    text: string;
};
export declare function imageMarkdown(description: string, text: string): string;
export declare function parseImage(bytes: Uint8Array, mime: string, options?: {
    fileName?: string;
    signal?: AbortSignal;
}): Promise<ParsedFile>;
