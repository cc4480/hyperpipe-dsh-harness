export interface BusinessListing {
    name: string;
    category?: string;
    description?: string;
    address?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    phone?: string;
    email?: string;
    website?: string;
    rating?: number;
    reviewCount?: number;
    priceRange?: string;
    openingHours?: string | string[];
    foundedYear?: number;
    employeeCount?: string;
    headquarters?: string;
    latitude?: number;
    longitude?: number;
    url: string;
    sourceDomain: string;
    extractedVia: "json-state" | "rsc-payload" | "json-ld" | "scaledown-extract-1" | "serp-snippet";
}
export declare function extractBusinessListingsFromHtml(html: string, pageUrl: string, countryCode?: string): BusinessListing[];
export declare function extractBusinessListingFromSerpResult(title: string, description: string, url: string, countryCode?: string): BusinessListing | null;
export declare function dedupeBusinessListings(businesses: BusinessListing[], maxItems?: number): BusinessListing[];
