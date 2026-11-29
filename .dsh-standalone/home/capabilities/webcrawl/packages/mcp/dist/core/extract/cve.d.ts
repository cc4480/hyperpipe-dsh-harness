export type CveSeverity = "critical" | "high" | "medium" | "low" | "none";
export interface CveAffected {
    vendor?: string;
    product: string;
    ecosystem?: string;
    /** Human range, e.g. ">=5.6.0 <5.6.2" or "5.6.0, 5.6.1" */
    versions?: string;
    fixed?: string;
}
export interface CveRecord {
    id: string;
    aliases?: string[];
    title?: string;
    summary: string;
    severity?: CveSeverity;
    /** 0-10, highest available of CVSS v4.0 / v3.1 / v3.0 / v2.0 */
    cvssScore?: number;
    cvssVector?: string;
    cvssVersion?: "4.0" | "3.1" | "3.0" | "2.0";
    cwe?: string[];
    affected?: CveAffected[];
    published?: string;
    modified?: string;
    /** Listed in CISA's Known Exploited Vulnerabilities catalog */
    kev?: boolean;
    references: string[];
    url: string;
    source: "nvd" | "osv" | "page";
}
export declare const SEVERITY_ORDER: Record<CveSeverity, number>;
/** CVSS v3.0/v3.1 base score from a vector string (FIRST spec). Undefined for v4 or malformed vectors. */
export declare function cvss3BaseScore(vector: string): number | undefined;
/** CVSS v3/v4 qualitative rating bands. */
export declare function severityFromScore(score: number | undefined): CveSeverity | undefined;
export declare function normalizeCveId(id: string): string;
/** Unique CVE ids in order of first appearance. */
export declare function extractCveIdsFromText(text: string, max?: number): string[];
export declare function extractGhsaIdsFromText(text: string, max?: number): string[];
export declare function looksLikeVulnId(query: string): boolean;
export declare const nvdUrl: (id: string) => string;
type Json = Record<string, any>;
/** One NVD `vulnerabilities[].cve` object (or the wrapper) -> CveRecord. */
export declare function parseNvdCve(input: Json): CveRecord | null;
/** NVD 2.0 response body -> records. */
export declare function parseNvdResponse(body: Json): CveRecord[];
/** One OSV vulnerability object -> CveRecord, keyed by its CVE alias when it has one. */
export declare function parseOsvVuln(v: Json): CveRecord | null;
/**
 * Merge records for the same vulnerability across sources (matched on id or any alias).
 * NVD wins for scores, CWE and KEV; OSV fills ecosystem packages and fixed versions.
 */
export declare function mergeCveRecords(records: CveRecord[], max?: number): CveRecord[];
/** Exact-id hits first, then KEV, then severity, then newest. */
export declare function sortCveRecords(records: CveRecord[], pinnedIds?: string[]): CveRecord[];
/** "9.8 Critical" / "High" for cards and MCP text. */
export declare function cveSeverityLabel(r: Pick<CveRecord, "cvssScore" | "severity">): string | undefined;
export {};
