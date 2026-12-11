/**
 * Slow MCP tool calls as jobs. Many clients give up on a tool call after about a minute, and a call
 * that heals or runs the page in the browser, or a sign-in window the user is still using, can take
 * longer. A call still running at its deadline answers with a job id and keeps running; `wait`
 * reads its result later and never runs it again. Jobs live in this process's memory and end with it.
 * A call identical to one still running joins it: a second login opens no second window, and a
 * repeated write is not sent twice.
 */
import { randomBytes } from "node:crypto";
/**
 * How many calls may run at once across every surface of one server (`serve`'s REST and MCP
 * sessions). Past `max` a new call is refused at once, never queued: a queue would hold a client's
 * request past its own timeout, and it would send the call again.
 */
export class Permits {
    max;
    used = 0;
    constructor(max) {
        this.max = max;
    }
    /** `n` permits, or undefined when fewer are free; the release returned is safe to call twice. */
    take(n = 1) {
        if (this.used + n > this.max)
            return undefined;
        this.used += n;
        let held = true;
        return () => {
            if (held)
                this.used -= n;
            held = false;
        };
    }
}
/** A finished job's result stays readable this long. */
const KEEP_MS = 15 * 60_000;
export class Jobs {
    waitMs;
    byId = new Map();
    running = new Map();
    constructor(waitMs) {
        this.waitMs = waitMs;
    }
    /**
     * Runs `work` under `key`, or joins the job running under it; the result, or the job once `waitMs`
     * passes. A new job first asks `admit` for its permits, held until the work settles: none free is
     * `busy`, and nothing ran. Joining a running job needs none.
     */
    start(key, note, work, admit) {
        let job = this.running.get(key);
        if (!job) {
            const release = admit?.();
            if (admit && !release)
                return Promise.resolve({ busy: true });
            let id = randomBytes(4).toString("hex");
            while (this.byId.has(id))
                id = randomBytes(4).toString("hex");
            const settled = work();
            const started = { id, note, started: Date.now(), settled };
            this.running.set(key, started);
            // a rejection is read by whoever waits; with no one waiting it must not crash the server
            settled
                .catch(() => { })
                .finally(() => {
                release?.();
                started.finished = Date.now();
                this.running.delete(key);
            });
            job = started;
        }
        return this.wait(job, this.waitMs);
    }
    /** A job a pending answer named, until 15 minutes after it finished. */
    get(id) {
        for (const [k, j] of this.byId)
            if (j.finished !== undefined && Date.now() - j.finished > KEEP_MS)
                this.byId.delete(k);
        return this.byId.get(id);
    }
    /** The result, once the job finishes within `ms`; else the job, which is from then on found by its id. */
    async wait(job, ms) {
        let timer;
        const late = new Promise((resolve) => {
            timer = setTimeout(() => resolve("late"), ms);
        });
        try {
            const r = await Promise.race([job.settled.then((result) => ({ result })), late]);
            if (r !== "late")
                return r;
            this.byId.set(job.id, job);
            return { job };
        }
        finally {
            clearTimeout(timer);
        }
    }
}
