export interface HotelListing {
    name: string;
    address?: string;
    city?: string;
    country?: string;
    pricePerNight?: number;
    priceText: string;
    currency?: string;
    starRating?: number;
    guestRating?: number;
    reviewCount?: number;
    amenities?: string[];
    roomType?: string;
    freeCancellation?: boolean;
    image?: string;
    latitude?: number;
    longitude?: number;
    url: string;
    provider: string;
    extractedVia: "json-state" | "rsc-payload" | "json-ld" | "html-cards" | "scaledown-extract-1" | "serp-snippet";
}
export declare function parseHotelPrice(rawPrice: string | number | undefined | null, countryCode?: string, explicitCurrency?: string): {
    pricePerNight?: number;
    priceText: string;
    currency: string;
};
export declare function extractHotelListingsFromHtml(html: string, pageUrl: string, countryCode?: string): HotelListing[];
/**
 * Booking.com property cards. District pages use `data-testid="card"`, search
 * results use `data-testid="property-card"`; both carry `data-testid="title"`,
 * a `titleLink`, an `image`, a star aria-label and a "guest rating" line.
 */
export declare function extractBookingCards(html: string, pageUrl: string, portal: string, countryCode?: string): HotelListing[];
export declare function extractHotelListingFromSerpResult(title: string, description: string, url: string, countryCode?: string): HotelListing | null;
export declare function dedupeHotelListings(hotels: HotelListing[], maxItems?: number): HotelListing[];
