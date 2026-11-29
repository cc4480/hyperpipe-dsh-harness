import type { ParsedFile, PdfParseOptions, SkippedPage } from "./types.js";
export interface PdfPlan {
    pageCount: number;
    /** 1-indexed pages to read natively. */
    native: number[];
    /** 1-indexed pages to OCR. */
    ocr: number[];
    skipped: SkippedPage[];
}
/**
 * Decides which pages go where. Pure, so it can be unit-tested without a PDF.
 */
export declare function planPdfPages(input: {
    pageCount: number;
    needsOcr: number[];
    options: PdfParseOptions;
    ocrConfigured: boolean;
}): PdfPlan;
/** First real-looking h1/h2 (skipping arXiv/DOI stamps and page furniture), else first h3. */
export declare function pickTitle(markdown: string): string;
/** Page count and pages needing OCR, without extracting text (cheap: ~1 ms/page). */
export declare function pdfPageInfo(bytes: Uint8Array): {
    pageCount: number;
    pagesNeedingOcr: number[];
    title?: string;
};
export declare function parsePdf(bytes: Uint8Array, options?: PdfParseOptions): Promise<ParsedFile>;
