/** Hard cap on text returned by any tool so one call cannot flood the model context. */
export declare const MAX_OUTPUT_CHARS = 24000;
export declare function truncate(text: string, max?: number): string;
type Rec = Record<string, unknown>;
/** Compact, model-friendly digest of a search response. */
export declare function formatSearch(res: Rec): string;
export declare function formatCredits(res: Rec): string;
export declare function formatScrape(res: Rec): string;
/** Markdown plus a one-line note on how the file was read (and what was not). */
export declare function formatParse(res: Rec): string;
export declare function formatMap(res: Rec): string;
export declare function formatCrawl(res: Rec): string;
export declare function formatMonitor(res: Rec): string;
export {};
