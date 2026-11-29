export interface PropertyListing {
    title: string;
    address: string;
    suburb?: string;
    state?: string;
    postcode?: string;
    country?: string;
    price?: number;
    priceText: string;
    currency?: string;
    pricePeriod?: "total" | "week" | "month" | "year";
    listingType: "sale" | "rent" | "sold" | "unknown";
    propertyType?: string;
    bedrooms?: number;
    bathrooms?: number;
    parking?: number;
    landSize?: string;
    buildingSize?: string;
    url: string;
    portal: string;
    agency?: string;
    agent?: string;
    image?: string;
    latitude?: number;
    longitude?: number;
    extractedVia: "json-state" | "rsc-payload" | "json-ld" | "scaledown-extract-1" | "serp-snippet";
}
export declare function inferListingType(rawUrl: string, rawStatus?: string, rawPriceText?: string): "sale" | "rent" | "sold" | "unknown";
export declare function inferPricePeriod(rawPriceText: string, listingType: "sale" | "rent" | "sold" | "unknown"): "total" | "week" | "month" | "year";
export declare function parsePropertyPrice(rawPriceText: string | number | undefined | null, countryCode?: string, explicitCurrency?: string): {
    price?: number;
    priceText: string;
    currency: string;
};
export declare function resolveAbsoluteUrl(href: string | undefined, baseUrl: string): string;
/**
 * Extract structured real-estate property listings from any HTML page via:
 * 1. Generic recursive JSON-tree discovery over `<script id="__NEXT_DATA__">` and `<script type="application/json">`
 * 2. Next.js App Router Flight RSC payload (`self.__next_f.push`)
 * 3. Schema.org JSON-LD (`RealEstateListing`, `Residence`, `SingleFamilyResidence`, `Apartment`, `House`)
 */
export declare function extractPropertyListingsFromHtml(html: string, pageUrl: string, countryCode?: string): PropertyListing[];
/**
 * Schema.org `image` may be a URL string, an ImageObject (`url` / `contentUrl`),
 * or an array of either. Returns the first usable URL.
 */
export declare function ldImage(v: unknown): string | undefined;
/**
 * Fallback extractor for SERP result snippets when a real-estate result describes a property
 * or suburb listing summary in its title/description.
 */
export declare function extractPropertyListingFromSerpResult(title: string, description: string, url: string, countryCode?: string): PropertyListing | null;
export declare function dedupePropertyListings(listings: PropertyListing[], maxListings?: number): PropertyListing[];
