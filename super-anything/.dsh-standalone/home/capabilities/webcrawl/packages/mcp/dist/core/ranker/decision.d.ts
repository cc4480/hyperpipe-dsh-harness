import type { DecisionModelId, SearchFilterContext, UserLocationContext } from "./types.js";
/** What `decisionModel: "auto"` resolves to. Set WEBCRAWL_DECISION_MODEL to change it in prod. */
export declare function defaultDecisionModel(): DecisionModelId;
/**
 * Stage 5: Vercel AI Gateway Decision Model Reranker (`baseten/mammoth-1` & `convaiinnovations/laya`).
 * Scores all top-N candidates in ONE shared-prefix round-trip via `experimental_decide`.
 */
export declare function runDecisionModelReranker(query: string, candidates: Array<{
    title: string;
    url: string;
    description: string;
    highlights: string[];
}>, modelOption: DecisionModelId, timeoutMs: number, userLocation?: UserLocationContext, filterContext?: SearchFilterContext): Promise<{
    scores: Map<number, {
        normalizedScore: number;
        rawScore: number;
        confidence: number;
    }>;
    modelUsed: string | null;
} | null>;
/**
 * Full 5-Stage Document & Passage Ranking Pipeline:
 * 1. Canonical URL Deduplication
 * 2. Weighted Reciprocal Rank Fusion (W-RRF, k=60) + Multi-Engine Consensus
 * 3. Fielded Okapi BM25F+ (title 3.5x, headings 2.2x, url 2.0x, description 1.5x, body 1.0x)
 * 4. ColBERT-inspired Subword + Token MaxSim Passage Scoring & Highlight Extraction
 * 5. Vercel AI Gateway Decision Model Reranking (`baseten/mammoth-1` / `convaiinnovations/laya`)
 */
