/**
 * Derive ISO 4217 currency code from a raw price string and/or 2-letter ISO country code.
 * Uses standard currency symbols and ISO country conventions without hardcoded retailer lists.
 */
export declare function resolveCurrencyCode(rawPriceOrCurrency?: string, countryCode?: string): string;
/**
 * Parse a numeric price and currency from a human price string such as
 * "$360.41", "A$399.00", "£173.49", "1.299,00 €", "₹1,19,900", "₹1.45 Crores", "S$429", "7.490.000 ₫".
 */
export declare function parsePriceString(raw: string | number | undefined, countryCode?: string, explicitCurrency?: string, maxAllowedPrice?: number): {
    price: number;
    rawPrice: string;
    currency: string;
} | null;
export declare function extractDomainHost(url: string): string;
