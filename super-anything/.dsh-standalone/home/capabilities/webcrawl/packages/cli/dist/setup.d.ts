export type SupportedAgentId = "claude" | "cursor" | "codex" | "gemini" | "windsurf";
export interface AgentTarget {
    id: SupportedAgentId;
    name: string;
    mcpConfigPath: (home: string, cwd: string) => string;
    skillPath: (home: string, cwd: string) => string;
}
export declare const SUPPORTED_AGENTS: AgentTarget[];
export declare const WEBCRAWL_SKILL_MD = "---\nname: webcrawl-anything\ndescription: Crawl, search, and extract structured evidence from any website, SPA, PDF, Office file, YouTube video, GitHub repo, ArXiv paper, shopping offer, travel fare, or CVE advisory.\n---\n\n# Webcrawl Anything \u2014 Agent Investigation Workflow\n\nUse **Webcrawl Anything** (`webcrawl` CLI or `webcrawl` MCP tools) whenever you need live web search, anti-bot page scraping, document/video parsing, or structured vertical extraction with provenance.\n\n## 1. Choose the Right Tool or Target\n\n1. **Structured Search (`web_search` / `webcrawl search`)**:\n   - Pass `category` when the query belongs to a vertical:\n     - `shopping`: Multi-retailer product prices, stock availability, ratings, shipping.\n     - `flights`: IATA routes, fares, airlines, stops, cabin class.\n     - `hotels`: Nightly rates, star ratings, guest reviews, amenities.\n     - `real-estate`: Property listings (`subcategory: \"buy\" | \"rent\" | \"sold\"`).\n     - `business`: Local businesses, clinics, phone numbers, hours, ratings.\n     - `security`: CVE / GHSA records with CVSS scores, CWEs, affected/fixed versions, and CISA KEV status.\n     - `academic`: ArXiv and research papers.\n     - `tech` / `news` / `general`: General and developer search.\n2. **Page & Developer Target Inspection (`web_read` / `webcrawl scrape <url>`)**:\n   - Works on any website, client-rendered SPA, GitHub repository/issue/release, ArXiv abstract page, or `llms.txt` manifest.\n3. **Binary Documents & Media (`web_parse` / `webcrawl scrape <pdf-or-youtube-url>`)**:\n   - Reads PDFs (native text + automatic OCR on scanned pages), Word (`.docx`), Excel (`.xlsx`), PowerPoint (`.pptx`), and YouTube URLs (timestamped transcripts).\n4. **Site Discovery & Multi-Page Crawl (`web_map` & `web_crawl`)**:\n   - Always run `web_map` first on unfamiliar domains to inspect available URLs before running `web_crawl` (capped at 25 pages).\n5. **Scheduled Web Monitors (`web_monitor` / `webcrawl monitor`)**:\n   - Watch a single page (`page`), a list of URLs (`urls`), or a whole website section (`site`) on a schedule with natural-language `watch_for` goals, trigger `condition` rules (e.g. `price < 50`, `content contains \"In Stock\"`, `added_urls_count > 0`), and email or webhook alerts.\n\n## 2. Verify Evidence & Provenance\n\n- Check the returned `evidence` block (`targetId`, `tier`, `contentHash`, `matchedSignals`, `limitations`) before stating claims as fact.\n- If `limitations` notes that a page was a client-rendered shell or blocked by a challenge in static mode, escalate to stealth browser or `webcrawl.app` cloud (`webcrawl login`).\n";
export interface SetupOptions {
    agents?: SupportedAgentId[];
    schemaProfile?: "compact" | "full";
    apiKey?: string;
    baseUrl?: string;
    homeDir?: string;
    cwd?: string;
}
export interface SetupResult {
    configuredAgents: Array<{
        id: SupportedAgentId;
        name: string;
        mcpConfigPath: string;
        backupPath?: string;
        skillPath: string;
    }>;
    schemaProfile: "compact" | "full";
}
export declare function runSetup(opts?: SetupOptions): SetupResult;
export interface DoctorCheck {
    name: string;
    status: "ok" | "optional" | "warn";
    detail: string;
}
export interface DoctorReport {
    mode: "local" | "cloud";
    checks: DoctorCheck[];
}
export declare function runDoctor(env?: NodeJS.ProcessEnv, effectiveMode?: "local" | "cloud", apiKeySource?: string): DoctorReport;
