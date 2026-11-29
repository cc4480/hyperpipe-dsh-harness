/**
 * `.lk`, not `.lock`: api-anything 0.4 and earlier keep O_EXCL `.lock` files (empty, or a pid) beside
 * the same files. SQLite refuses those as no database, and those versions delete a `.lock` they judge
 * stale, which here would leave a waiter holding a lock on a file nobody else opens.
 */
export declare const lockPath: (file: string) => string;
/** The lock stayed held by another process for the whole wait; fn did not run, and a retry may succeed. */
export declare class LockBusy extends Error {
    readonly file: string;
    readonly waitMs: number;
    readonly next: string;
    constructor(file: string, waitMs: number);
}
/**
 * Hold `file`'s lock until the returned function is called, for a hold across async work. The wait
 * (up to `waitMs`) polls, so it never blocks the event loop; undefined when the lock stayed held.
 */
export declare function claim(file: string, waitMs: number): Promise<(() => void) | undefined>;
/** Run fn holding `file`'s lock, waiting up to `waitMs` for it: undefined when it stayed held. */
export declare function hold<T>(file: string, waitMs: number, fn: () => T): {
    value: T;
} | undefined;
