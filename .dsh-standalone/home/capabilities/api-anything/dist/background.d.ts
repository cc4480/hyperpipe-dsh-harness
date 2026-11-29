export declare const DAILY_JOBS = 20;
/** One round: the jobs the registry has for this install, today's cap allowing. Never throws. */
export declare function verifyCandidates(o?: {
    fetchImpl?: typeof fetch;
    signal?: AbortSignal;
    now?: Date;
    minIntervalMs?: number;
}): Promise<number>;
/**
 * Runs `verifyCandidates` once the server has been idle for `idleMs`, then answers any claim the
 * registry asks for (`answerClaims`, at most every 6 hours), and flushes reports every
 * `everyMs`. `touch` marks activity; `stop` ends it and the round in flight.
 */
export declare function idleWork(o?: {
    idleMs?: number;
    everyMs?: number;
}): {
    touch: () => void;
    stop: () => void;
};
