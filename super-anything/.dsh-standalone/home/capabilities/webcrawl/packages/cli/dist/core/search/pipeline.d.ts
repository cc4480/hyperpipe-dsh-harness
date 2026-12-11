import { type SearchRequest, type SearchResponse } from "./catalog.js";
/**
 * High-speed Native Multi-Engine Web Search + 5-Stage Document & Decision Model Reranker (`/v1/search` & `/api/v1/search`).
 * Uses Hedged Quorum Racing + Weighted Reciprocal Rank Fusion (W-RRF) + Fielded BM25F+ + ColBERT Subword MaxSim +
 * Vercel AI Gateway Decision Models (`baseten/mammoth-1` & `convaiinnovations/laya`).
 */
export declare function searchWeb(req: SearchRequest): Promise<SearchResponse>;
