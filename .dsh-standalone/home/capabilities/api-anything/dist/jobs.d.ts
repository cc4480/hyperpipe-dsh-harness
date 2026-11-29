export interface Job<T> {
    id: string;
    /** what the pending answer says about it: what is running, and what not to do meanwhile */
    note: string;
    started: number;
    finished?: number;
    settled: Promise<T>;
}
/**
 * How many calls may run at once across every surface of one server (`serve`'s REST and MCP
 * sessions). Past `max` a new call is refused at once, never queued: a queue would hold a client's
 * request past its own timeout, and it would send the call again.
 */
export declare class Permits {
    readonly max: number;
    private used;
    constructor(max: number);
    /** `n` permits, or undefined when fewer are free; the release returned is safe to call twice. */
    take(n?: number): (() => void) | undefined;
}
export declare class Jobs<T> {
    readonly waitMs: number;
    private readonly byId;
    private readonly running;
    constructor(waitMs: number);
    /**
     * Runs `work` under `key`, or joins the job running under it; the result, or the job once `waitMs`
     * passes. A new job first asks `admit` for its permits, held until the work settles: none free is
     * `busy`, and nothing ran. Joining a running job needs none.
     */
    start(key: string, note: string, work: () => Promise<T>, admit?: () => (() => void) | undefined): Promise<{
        result: T;
    } | {
        job: Job<T>;
    } | {
        busy: true;
    }>;
    /** A job a pending answer named, until 15 minutes after it finished. */
    get(id: string): Job<T> | undefined;
    /** The result, once the job finishes within `ms`; else the job, which is from then on found by its id. */
    wait(job: Job<T>, ms: number): Promise<{
        result: T;
    } | {
        job: Job<T>;
    }>;
}
