export type WebcrawlErrorKind = "auth" | "credits" | "rate_limit" | "bad_request" | "not_found" | "server" | "network" | "timeout";
export declare class WebcrawlError extends Error {
    readonly kind: WebcrawlErrorKind;
    readonly status?: number;
    /** Seconds to wait before retrying, from `Retry-After` on 429. */
    readonly retryAfter?: number;
    readonly body?: unknown;
    constructor(kind: WebcrawlErrorKind, message: string, opts?: {
        status?: number;
        retryAfter?: number;
        body?: unknown;
    });
}
export declare function kindForStatus(status: number): WebcrawlErrorKind;
/** One actionable sentence for people (and models) reading the error. */
export declare function describeError(err: unknown, baseUrl?: string): string;
