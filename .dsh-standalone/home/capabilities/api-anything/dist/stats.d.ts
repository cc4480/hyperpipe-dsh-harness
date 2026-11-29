/**
 * The browser-agent time one ok call is counted as replacing, before its own time comes off. Below what
 * bench/ measured: on Google Flights (5 dates) the browser agent took 41.6 s and the API Anything agent
 * 21.1 s over 10 calls of about 1.2 s each, so about 3.2 s of browser time per call; on Goodreads (5
 * books) 182.5 s against 30.5 s.
 */
export declare const BROWSER_MS_PER_CALL = 2500;
export declare const ASSUMPTION: string;
export declare const REPO = "github.com/goodnight000/api-anything";
export interface Stats {
    ok: true;
    /** `firstCall`: the oldest call in the window, when it holds any */
    window: {
        days: number;
        since: string;
        until: string;
        firstCall?: string;
    };
    calls: number;
    /** share of calls answered ok, 0..1 */
    okRate: number;
    /** calls that sent a request: a cool-down's answer or refused args send nothing */
    sent: number;
    /** calls per tier that answered them; tier 1 is plain HTTP, 2 and 3 use Chrome */
    tiers: Partial<Record<"1" | "2" | "3", number>>;
    /** share of sent calls answered over plain HTTP, 0..1 */
    plainHttp: number;
    sites: number;
    ops: number;
    topSites: {
        site: string;
        calls: number;
        okRate: number;
    }[];
    /** of the calls that sent a request */
    medianMs?: number;
    /** calls that repaired a drifted request on the way */
    heals: number;
    writes: number;
    saved: {
        ms: number;
        minutes: number;
        counted: number;
        browserMsPerCall: number;
        assumption: string;
    };
}
export declare function stats(days?: number, now?: number): Stats;
/** A few plain lines for a post: what the calls did, the estimate with its assumption, and how to get it. */
export declare function card(s: Stats): string;
