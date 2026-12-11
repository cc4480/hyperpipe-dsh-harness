export interface FlightOffer {
    title: string;
    airline?: string;
    flightNumber?: string;
    origin?: string;
    destination?: string;
    departureTime?: string;
    arrivalTime?: string;
    duration?: string;
    stops?: number | string;
    cabinClass?: "economy" | "premium_economy" | "business" | "first";
    tripType?: "one_way" | "round_trip";
    price?: number;
    priceText: string;
    currency?: string;
    url: string;
    provider: string;
    extractedVia: "json-state" | "rsc-payload" | "json-ld" | "scaledown-extract-1" | "serp-snippet";
}
export declare function inferRouteFromText(text: string): {
    origin?: string;
    destination?: string;
};
export declare function inferCabinClass(text: string): "economy" | "premium_economy" | "business" | "first" | undefined;
export declare function inferTripType(text: string): "one_way" | "round_trip" | undefined;
export declare function inferDurationAndStops(text: string): {
    duration?: string;
    stops?: number | string;
};
export declare function parseFlightPrice(rawPrice: string | number | undefined | null, countryCode?: string, explicitCurrency?: string): {
    price?: number;
    priceText: string;
    currency: string;
};
export declare function extractFlightOffersFromHtml(html: string, pageUrl: string, countryCode?: string, queryHint?: string): FlightOffer[];
export declare function extractFlightOfferFromSerpResult(title: string, description: string, url: string, countryCode?: string, queryHint?: string): FlightOffer | null;
export declare function dedupeFlightOffers(offers: FlightOffer[], maxItems?: number): FlightOffer[];
