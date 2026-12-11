export declare class UnsafeUrlError extends Error {
    constructor(message?: string);
}
export declare function isPrivateAddress(ip: string): boolean;
/**
 * True for 198.18.0.0/15, the benchmarking range that fake-IP proxies
 * (Clash, Surge, sing-box, some VPN clients) hand out for every hostname.
 */
export declare function isFakeIpAddress(ip: string): boolean;
export declare const FAKE_IP_HINT: string;
export type HostResolver = (host: string) => Promise<string[]>;
/**
 * Throws `UnsafeUrlError` unless `raw` is an http(s) URL whose host resolves
 * only to public addresses. Call it before every request and every redirect hop.
 */
export declare function assertSafeUrl(raw: string, resolve?: HostResolver): Promise<URL>;
export declare const MAX_REDIRECTS = 8;
export interface HopResponse {
    status: number;
    headers: Record<string, string>;
}
/**
 * Runs `send` for `url` and follows redirects manually, validating every hop
 * with `assertSafeUrl`. `send` must NOT follow redirects itself.
 */
export declare function followSafely<T extends HopResponse>(url: string, send: (hopUrl: string) => Promise<T>, resolve?: HostResolver): Promise<{
    res: T;
    finalUrl: string;
}>;
