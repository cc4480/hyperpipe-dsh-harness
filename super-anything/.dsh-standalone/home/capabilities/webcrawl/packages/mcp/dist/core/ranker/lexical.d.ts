import type { RawCandidateDocument, SearchEngineSource, SearchFilterContext, UserLocationContext } from "./types.js";
/**
 * Canonicalize a URL for cross-engine deduplication and RRF fusion.
 */
export declare function canonicalizeUrl(rawUrl: string): string;
/**
 * Fast 32-bit FNV-1a integer hash for zero-allocation token/trigram comparison.
 */
export declare function fnv1a32(str: string): number;
/**
 * Ultra-fast Porter-style suffix stripper for English IR normalization.
 */
export declare function stemToken(word: string): string;
export interface TokenizedText {
    tokens: string[];
    hashes: Uint32Array;
    freqMap: Map<number, number>;
    trigramSet: Set<number>;
}
export declare function tokenizeAndHash(text: string, includeTrigrams?: boolean): TokenizedText;
/**
 * Stage 2: Weighted Reciprocal Rank Fusion (W-RRF) across heterogeneous engines.
 * Formula: RRF(d) = sum_{e in Engines} w_e / (k + rank_e(d))
 */
export declare function fuseWithWeightedRrf(rawCandidates: RawCandidateDocument[], rrfK?: number): {
    merged: Array<{
        doc: RawCandidateDocument;
        canonicalUrl: string;
        sources: SearchEngineSource[];
        engineRanks: Partial<Record<SearchEngineSource, number>>;
        rrfRaw: number;
    }>;
    enginesContributing: SearchEngineSource[];
};
/**
 * Extract headings (H1-H3) from Markdown text for fielded BM25F scoring.
 */
export declare function extractMarkdownHeadings(markdown?: string): string;
/**
 * Stage 4a: ColBERT-inspired Subword + Token MaxSim Passage Scorer & Highlight Extractor.
 * Splits document into semantic blocks and computes maximum late-interaction similarity
 * per query token + minimum window proximity.
 */
export declare function computePassageMaxSimAndHighlights(queryTok: TokenizedText, rawQueryLower: string, doc: RawCandidateDocument, maxHighlights?: number): {
    maxSimScore: number;
    highlights: string[];
};
/**
 * Stage 4b: Exact phrase, ordered bigram, and minimum window proximity score.
 */
export declare function computeProximityAndExactScore(queryTok: TokenizedText, rawQueryLower: string, titleTok: TokenizedText, descTok: TokenizedText, rawTitleLower: string, rawDescLower: string): number;
/**
 * Extract effective publisher/domain key for domain diversity.
 * For Google News RSS redirect URLs (`news.google.com/rss/articles/...`), extracts the
 * actual publisher (`[Publisher]` or `- Publisher` suffix) so distinct news outlets
 * aren't collapsed under `news.google.com`, while true same-publisher pages share a key.
 */
export declare function extractPublisherDomainKey(canonicalUrl: string, title: string, description: string): string;
/**
 * Compute token-set Jaccard + containment similarity in [0, 1] between two candidates
 * to detect near-duplicate headlines or syndicated wire stories.
 */
export declare function computeTokenSimilarity(setA: Set<number>, setB: Set<number>): number;
/**
 * Dynamically resolve an ISO 3166-1 alpha-2 country code (e.g. "AU", "GB", "JP", "BR")
 * into its full English name ("Australia", "United Kingdom", "Japan", "Brazil") using
 * standard runtime Intl.DisplayNames: zero hardcoded country tables.
 */
export declare function resolveCountryDisplayName(countryCode?: string): string | undefined;
/**
 * Stage 4d: Dynamic Geolocation & Filter Affinity score in [0, 1].
 * Zero hardcoded retailer/city/country lists:
 * - Resolves country display name dynamically via `Intl.DisplayNames`
 * - Matches any 2-letter ccTLD algorithmically (`.${cc}`, `.com.${cc}`, `.co.${cc}`, `.org.${cc}`, `.net.${cc}`, `.gov.${cc}`)
 * - Penalizes foreign 2-letter ccTLDs when `preferLocalDomains` or user country is set
 * - Evaluates dynamic `userLocation` (`city`, `region`, `countryName`) and agent `filterContext` (`boostTerms`, `mustIncludeTerms`, `excludeTerms`)
 */
export declare function computeGeoAffinityScore(doc: RawCandidateDocument, canonicalUrl: string, userLocation?: UserLocationContext, filterContext?: SearchFilterContext): number;
/**
 * Stage 4c: Freshness & Domain Authority score.
 */
export declare function computeFreshnessAndAuthorityScore(doc: RawCandidateDocument, canonicalUrl: string): number;
