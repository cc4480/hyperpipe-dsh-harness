export interface QuoteAuthor {
    text: string;
    author: string;
}
/** A bare property map or shorthand array becomes a JSON Schema. */
export declare function coerceExtractSchema(node: unknown): Record<string, unknown>;
/**
 * Root-array wrap: a top-level array becomes
 * `{ type: object, properties: { items: <array> } }`.
 */
export declare function normalizeExtractSchema(schema?: Record<string, unknown>): Record<string, unknown> | undefined;
export declare function schemaProperties(schema?: Record<string, unknown>): Record<string, unknown>;
export declare function hasCustomExtractRequest(prompt?: string, schema?: Record<string, unknown>): boolean;
/** Nested object/array field names that look like quote+author records. */
export declare function nestedQuoteAuthorFields(schema?: Record<string, unknown>): {
    arrayPath: string[];
    textKey: string;
    authorKey: string;
} | null;
export declare function wantsQuoteAuthorExtract(prompt?: string, schema?: Record<string, unknown>): boolean;
/** Strip script/style/template (including unclosed tags) before reading visible DOM. */
export declare function stripNonContentHtml(html: string): string;
/** Inline `document.write("... " + d['text'] + ...)` leftovers, not real quotes. */
export declare function isJsTemplateJunk(text: string): boolean;
export declare function isEmptyExtractResult(data: Record<string, unknown> | null | undefined): boolean;
/** Pull quote/author pairs from HTML (cards, microdata, `var data = [...]`) and markdown. */
export declare function extractQuoteAuthorPairs(html: string, markdown?: string): QuoteAuthor[];
export declare function shapeQuoteAuthors(pairs: QuoteAuthor[], schema?: Record<string, unknown>): Record<string, unknown>;
/**
 * Deterministic extract when the caller passed a prompt and/or JSON schema.
 * Returns null when this page/request has nothing this extractor can fill.
 */
export declare function extractByPromptAndSchema(html: string, markdown: string, prompt?: string, schema?: Record<string, unknown>): Record<string, unknown> | null;
