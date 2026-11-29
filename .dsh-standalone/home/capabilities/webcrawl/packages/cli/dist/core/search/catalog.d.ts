import { type AggregatedProduct, type BusinessListing, type CveRecord, type FlightOffer, type HotelListing, type ProductOffer, type PropertyListing } from "../extract/index.js";
import type { DecisionModelId, DocumentScoreBreakdown, SearchEngineSource, UserLocationContext } from "../ranker/index.js";
export type { AggregatedProduct, BusinessListing, CveRecord, FlightOffer, HotelListing, ProductOffer, PropertyListing, } from "../extract/index.js";
export interface SearchAgentFilters {
    /** Restrict to these engines (overrides the category's default engine plan) */
    engines?: SearchEngineSource[];
    excludeEngines?: SearchEngineSource[];
    /** Prefer domains on the user's country-code TLD and demote other country TLDs */
    preferLocalDomains?: boolean;
    /** How to localize the upstream query: add city, country, region, or nothing. Default "auto" = per category policy */
    localizeBy?: "auto" | "city" | "country" | "region" | "none";
    mustIncludeTerms?: string[];
    excludeTerms?: string[];
    boostTerms?: string[];
    includeDomains?: string[];
    excludeDomains?: string[];
    /** Target specific retailer domains or URLs (e.g. ["jbhifi.com.au", "amazon.com.au"]) */
    sites?: string[];
    /** Enable structured product/offer extraction & grouping (default: true when category === "shopping") */
    productMode?: boolean;
    /** Allow headless browser / sandbox escalation on bot-gated candidate product pages (default: false) */
    allowBrowserEscalation?: boolean;
    /** Free-text ranking instruction passed to the decision model */
    customInstruction?: string;
    /** When true, mustIncludeTerms / excludeTerms hard-drop candidates instead of only lowering scores */
    strict?: boolean;
}
export declare const SEARCH_PROVIDER_CHOICES: readonly ["auto", "ddg", "jina", "serper", "brave"];
export type SearchProviderChoice = (typeof SEARCH_PROVIDER_CHOICES)[number];
/** Providers that bill an extra credit when they serve the search. */
export declare const PAID_SEARCH_PROVIDERS: ReadonlySet<string>;
export declare const SEARCH_PROVIDER_ENV_KEYS: Record<string, string>;
export interface SearchRequest {
    query: string;
    limit?: number;
    tbs?: string;
    lang?: string;
    country?: string;
    region?: string;
    city?: string;
    timezone?: string;
    location?: string | UserLocationContext;
    /** Any category string; see GET /v1/search/categories for the built-in catalog */
    category?: string;
    /** Any subcategory string(s) within the category */
    subcategory?: string | string[];
    /** Legacy multi-category list; first entry is used when `category` is unset */
    categories?: string[];
    filters?: SearchAgentFilters;
    includeDomains?: string[];
    excludeDomains?: string[];
    bypassCache?: boolean;
    /**
     * Pick one search provider and skip the default multi-engine pipeline.
     * `auto` (default) uses the free engines and falls back to a keyed provider when results are thin.
     */
    provider?: SearchProviderChoice;
    rankOptions?: {
        useDecisionModel?: boolean;
        decisionModel?: DecisionModelId;
        decisionTimeoutMs?: number;
        quorumTimeoutMs?: number;
        maxPerDomain?: number;
    };
    scrapeOptions?: {
        formats?: Array<"markdown" | "links" | "html">;
        retainImages?: "all" | "none";
        scrapeTimeoutMs?: number;
    };
}
export interface SearchResultItem {
    title: string;
    url: string;
    canonicalUrl?: string;
    description: string;
    markdown?: string;
    links?: string[];
    publishedDate?: string;
    score?: number;
    rank?: number;
    sources?: SearchEngineSource[];
    highlights?: string[];
    scoreBreakdown?: DocumentScoreBreakdown;
    offer?: ProductOffer;
    listings?: PropertyListing[];
    flights?: FlightOffer[];
    hotels?: HotelListing[];
    businesses?: BusinessListing[];
    /** CVE records this page is the record for, or mentions (category === "security") */
    cves?: CveRecord[];
}
export interface SearchResponse {
    success: boolean;
    data: SearchResultItem[];
    /** Structured product clusters with normalized multi-vendor offers and lowest-price `bestOffer` (populated by default when category === "shopping" or filters.productMode === true) */
    products?: AggregatedProduct[];
    /** Flat list of all extracted product offers across engines and candidate pages */
    offers?: ProductOffer[];
    /** Structured real-estate property listings with address, price, beds/baths/parking, propertyType, portal, and agency (populated when category === "real-estate") */
    listings?: PropertyListing[];
    /** Structured flight offers with airline, origin, destination, duration, stops, cabinClass, and fare price (populated when category === "flights") */
    flights?: FlightOffer[];
    /** Structured hotel and accommodation listings with nightly rate, star/guest ratings, address, and amenities (populated when category === "hotels") */
    hotels?: HotelListing[];
    /** Structured business and company listings with category, address, phone, rating, hours, and website (populated when category === "business") */
    businesses?: BusinessListing[];
    /** Structured CVE records from NVD and OSV: CVSS score and severity, CWE, affected products and versions, fixed versions, CISA KEV flag, dates and references (populated when category === "security") */
    cves?: CveRecord[];
    provider: "native-federated" | "brave" | "serper" | "jina" | "ddg-edge";
    /** Set when a keyless search returns no hits (engines blocked or empty). */
    error?: string;
    /** Set when the primary engines came back thin and a paid fallback engine filled in. */
    fallback?: "jina";
    cached?: boolean;
    latencyMs: number;
    userLocation?: UserLocationContext;
    rankingMetrics?: {
        totalCandidates: number;
        uniqueCandidates: number;
        lexicalLatencyMs: number;
        decisionLatencyMs: number;
        totalRankingLatencyMs: number;
        decisionModelUsed: string | null;
        enginesContributing: SearchEngineSource[];
    };
}
export interface CategoryDefinition {
    description: string;
    engines: SearchEngineSource[];
    /** Where to localize the upstream query by default */
    localizeBy: "city" | "country" | "none";
    preferLocalDomains: boolean;
    subcategories: Record<string, {
        description: string;
    }>;
}
/** Declarative category catalog. Categories/subcategories passed by agents are free-form; this is only the default engine plan. */
export declare const SEARCH_CATEGORY_CATALOG: Record<string, CategoryDefinition>;
export declare function resolveCategory(req: SearchRequest): string;
export declare function planEngines(category: string, filters?: SearchAgentFilters): SearchEngineSource[];
/** DuckDuckGo region param (`kl`) derived from ISO-3166 country + language. */
export declare function ddgRegion(country?: string, lang?: string): string | undefined;
export declare function getSearchCategoriesCatalog(): {
    categories: {
        subcategories: {
            description: string;
            id: string;
        }[];
        description: string;
        engines: SearchEngineSource[];
        /** Where to localize the upstream query by default */
        localizeBy: "city" | "country" | "none";
        preferLocalDomains: boolean;
        id: string;
    }[];
    notes: string;
    filters: {
        engines: string;
        excludeEngines: string;
        preferLocalDomains: string;
        localizeBy: string;
        mustIncludeTerms: string;
        excludeTerms: string;
        boostTerms: string;
        includeDomains: string;
        excludeDomains: string;
        sites: string;
        productMode: string;
        allowBrowserEscalation: string;
        customInstruction: string;
        strict: string;
    };
};
export declare function normalizeHostList(domainsOrUrls?: string[]): string[];
export declare function hostMatchesAny(urlOrHost: string, allowedHosts: string[]): boolean;
export declare function resolveUserLocation(req: SearchRequest): UserLocationContext;
