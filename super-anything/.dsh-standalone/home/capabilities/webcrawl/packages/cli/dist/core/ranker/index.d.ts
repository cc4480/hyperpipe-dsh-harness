export * from "./types.js";
export * from "./lexical.js";
export * from "./decision.js";
import type { RawCandidateDocument, RerankOptions, RerankResult } from "./types.js";
export declare function rankDocuments(query: string, rawCandidates: RawCandidateDocument[], options?: RerankOptions): Promise<RerankResult>;
