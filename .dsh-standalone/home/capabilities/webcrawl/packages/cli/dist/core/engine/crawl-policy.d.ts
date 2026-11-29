/**
 * Crawl politeness helpers: robots.txt rules, adaptive concurrency (AIMD) and retries.
 * Pure and dependency-free so they are easy to test.
 */
export interface RobotsRules {
    allows(url: string): boolean;
    /** Crawl-delay in ms for our agent (or `*`), 0 when unset. */
    crawlDelayMs: number;
}
/** Parses robots.txt. Our own group wins over `*`; longest matching rule wins; Allow beats Disallow on ties. */
export declare function parseRobots(text: string | null | undefined): RobotsRules;
/** Additive-increase / multiplicative-decrease concurrency controller. */
export declare class AdaptiveConcurrency {
    private readonly min;
    private readonly max;
    private target;
    constructor(min?: number, max?: number, initial?: number);
    get current(): number;
    /** Feed the outcome of a finished wave. */
    record(outcome: {
        ok: number;
        failed: number;
        throttled: boolean;
    }): number;
}
export declare const sleep: (ms: number) => Promise<void>;
export declare function backoffDelayMs(attempt: number, baseMs?: number, capMs?: number, rand?: () => number): number;
export declare function isRetryableStatus(status: number): boolean;
/** Retries transient failures (network errors, 408/425/429/5xx) with jittered exponential backoff. */
export declare function withRetries<T extends {
    status: number;
}>(run: () => Promise<T>, opts?: {
    retries?: number;
    baseMs?: number;
    sleepFn?: (ms: number) => Promise<void>;
}): Promise<T>;
