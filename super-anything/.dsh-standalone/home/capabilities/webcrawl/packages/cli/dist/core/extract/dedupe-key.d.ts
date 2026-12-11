/**
 * Canonical form of a result URL for duplicate detection: lower-case host without
 * `www.`, no hash, no tracking params, no trailing slash. Distinct paths/queries stay
 * distinct, so two listings on the same provider are never merged.
 */
export declare function canonicalResultUrl(rawUrl: string | undefined): string;
export declare function normalizeIdentity(text: string | undefined): string;
/**
 * Duplicate key = same URL AND same identity (address / name). Different URLs from the
 * same provider are kept, and so is one search-results URL that yields several items.
 */
export declare function resultDedupeKey(url: string | undefined, identity: string | undefined): string;
