import type { BusinessListing } from "./business.js";
import { type FlightOffer } from "./flights.js";
import { type HotelListing } from "./hotels.js";
import { type PropertyListing } from "./real-estate.js";
/**
 * Tier-2 ultra-cheap RLCD-class structured extraction using `scaledown/scaledown-extract-1`
 * via Vercel AI Gateway ($0.05 / 1M input tokens, $0.00 / 1M output tokens).
 * Extracts structured `PropertyListing[]` from clean page markdown or SERP snippets when
 * deterministic JSON-state / JSON-LD extraction yields insufficient results.
 */
export declare function extractPropertyListingsWithScaleDown(text: string, pageUrl: string, countryCode?: string, timeoutMs?: number): Promise<PropertyListing[]>;
export declare function extractFlightOffersWithScaleDown(text: string, pageUrl: string, countryCode?: string, timeoutMs?: number): Promise<FlightOffer[]>;
export declare function extractHotelListingsWithScaleDown(text: string, pageUrl: string, countryCode?: string, timeoutMs?: number): Promise<HotelListing[]>;
export declare function extractBusinessListingsWithScaleDown(text: string, pageUrl: string, countryCode?: string, timeoutMs?: number): Promise<BusinessListing[]>;
