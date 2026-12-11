export interface OcrPage {
    /** 1-indexed. */
    page: number;
    markdown: string;
}
export interface OcrResult {
    provider: string;
    pages: OcrPage[];
}
export interface OcrInput {
    bytes: Uint8Array;
    mime: string;
    /** 1-indexed pages to read (PDF only). Omit for images or the whole file. */
    pages?: number[];
    signal?: AbortSignal;
}
export declare function ocrAvailable(): boolean;
export declare function mistralOcr(input: OcrInput): Promise<OcrResult>;
/** Splits "<<<PAGE n>>>" sections; keeps only pages that were asked for. */
export declare function splitPageMarkers(text: string, wanted?: number[]): OcrPage[];
export declare function geminiOcr(input: OcrInput): Promise<OcrResult>;
/** Tries Mistral, then Gemini. Throws only if every configured provider fails. */
export declare function runOcr(input: OcrInput): Promise<OcrResult & {
    warnings: string[];
}>;
