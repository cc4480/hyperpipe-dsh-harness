export interface ProductOffer {
    title: string;
    vendor: string;
    domain: string;
    url: string;
    price: number;
    rawPrice: string;
    currency: string;
    availability?: "in_stock" | "out_of_stock" | "preorder" | "unknown";
    rating?: number;
    reviewCount?: number;
    freeShipping?: boolean;
    shippingNote?: string;
    imageUrl?: string;
    source: "bing-shopping" | "google-shopping" | "json-ld" | "opengraph" | "serp-snippet";
}
export interface AggregatedProduct {
    name: string;
    bestOffer: ProductOffer;
    minPrice: number;
    maxPrice: number;
    currency: string;
    offerCount: number;
    vendors: string[];
    offers: ProductOffer[];
}
/**
 * Extract structured ProductOffer items from Bing Shopping HTML (`CustomData` JSON + `<li class="br-item">` seller/rating DOM).
 */
export declare function parseBingShoppingHtml(html: string, countryCode?: string): ProductOffer[];
/**
 * Extract structured ProductOffer items from arbitrary retailer or price-aggregator HTML
 * using Schema.org JSON-LD (`Product`, `Offer`, `AggregateOffer`), OpenGraph `product:price:*`, and microdata.
 */
export declare function extractOffersFromHtml(html: string, pageUrl: string, fallbackTitle?: string, countryCode?: string): ProductOffer[];
/**
 * Extract fallback price offer from a SERP result title/description when a snippet explicitly states a price
 * (e.g. "Buy Sony WH-1000XM5 from £173.49", "Sony WH-1000XM5 - $399.00 at JB Hi-Fi").
 */
export declare function extractOfferFromSerpSnippet(title: string, description: string, url: string, countryCode?: string): ProductOffer | null;
/**
 * Group extracted ProductOffer items into normalized AggregatedProduct clusters and compute `bestOffer` (lowest in-stock price).
 */
export declare function groupOffersIntoProducts(offers: ProductOffer[], query: string, maxProducts?: number): AggregatedProduct[];
