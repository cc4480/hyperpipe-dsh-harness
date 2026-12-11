import type { ApiResponse, CrawlParams, ExtractParams, MapParams, MonitorParams, MonitorResponse, MonitorUpdateParams, ParseParams, ParseResponse, RerankParams, ScrapeParams, SearchParams, SearchResponse } from "./types.js";
export interface ClientOptions {
    apiKey?: string;
    baseUrl?: string;
    /** Per-request timeout in ms. Default 60s. */
    timeoutMs?: number;
    fetch?: typeof fetch;
    userAgent?: string;
    /** IANA timezone sent as `X-User-Timezone` so results are local. Defaults to this machine's. */
    timezone?: string;
}
export declare class WebcrawlClient {
    readonly baseUrl: string;
    private readonly apiKey?;
    private readonly timeoutMs;
    private readonly fetchImpl;
    private readonly hasCustomFetch;
    private readonly userAgent;
    private readonly timezone?;
    constructor(opts?: ClientOptions);
    request<T = ApiResponse>(method: "GET" | "POST" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<T>;
    search(p: SearchParams): Promise<SearchResponse>;
    scrape(p: ScrapeParams): Promise<ApiResponse>;
    /** PDF, DOCX/XLSX/PPTX, image or audio/video to Markdown. Long files: pass `async: true` and poll `run()`. */
    parse(p: ParseParams): Promise<ParseResponse>;
    /** Status, trace and (when finished) result of an async run. */
    run(id: string): Promise<ApiResponse>;
    map(p: MapParams): Promise<ApiResponse>;
    crawl(p: CrawlParams): Promise<ApiResponse>;
    extract(p: ExtractParams): Promise<ApiResponse>;
    rerank(p: RerankParams): Promise<ApiResponse>;
    categories(): Promise<ApiResponse>;
    targets(): Promise<ApiResponse>;
    usage(): Promise<ApiResponse>;
    /** List all web monitors on the account. */
    monitors(): Promise<MonitorResponse>;
    /** Fetch a single web monitor by ID, including its latest snapshot and per-URL state. */
    getMonitor(id: string): Promise<MonitorResponse>;
    /** Create a new web monitor (single page, multi-URL list, or whole website section) and run its initial check. */
    createMonitor(p: MonitorParams): Promise<MonitorResponse>;
    /** Trigger an immediate live check on an existing web monitor, evaluating its condition and diffing against the prior snapshot. */
    checkMonitor(id: string): Promise<MonitorResponse>;
    /** Update a monitor's status (`active` | `paused`), interval, watch goal, trigger condition, or notification channels. */
    updateMonitor(p: MonitorUpdateParams): Promise<MonitorResponse>;
    /** Delete a web monitor by ID. */
    deleteMonitor(id: string): Promise<MonitorResponse>;
    /** Send a 6-digit OTP verification code to an email address to sign up or log in (provisions 1,000 free monthly credits). */
    sendOtp(email: string): Promise<{
        success: boolean;
        email: string;
        expiresInSeconds: number;
        transport?: string;
        devCode?: string;
        error?: string;
    }>;
    /** Verify a 6-digit OTP code, creating the user account (with 1,000 monthly credits) if new, and return a `wc_live_...` API key. */
    verifyOtp(params: {
        email: string;
        code: string;
        name?: string;
    }): Promise<{
        success: boolean;
        isNewUser?: boolean;
        apiKey?: string;
        sessionToken?: string;
        user?: {
            id: string;
            email: string;
            name?: string | null;
            plan: string;
            creditsLimit: number;
            creditsUsed: number;
            creditsRemaining: number;
        };
        error?: string;
    }>;
    /** Fetch authenticated user profile & remaining credit balance. */
    me(): Promise<{
        success: boolean;
        authenticated: boolean;
        user?: {
            id: string;
            email: string;
            name?: string | null;
            plan: string;
            creditsLimit: number;
            creditsUsed: number;
            creditsRemaining: number;
        };
    }>;
}
export declare function createClient(opts?: ClientOptions): WebcrawlClient;
