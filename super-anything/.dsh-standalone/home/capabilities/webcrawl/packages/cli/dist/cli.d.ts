export interface Io {
    out: (s: string) => void;
    err: (s: string) => void;
    /** Whole stdin as text (only called when needed). */
    readStdin: () => Promise<string>;
    isTTY: boolean;
}
export interface Deps {
    env?: NodeJS.ProcessEnv;
    fetch?: typeof fetch;
    /** Config file path override (tests). */
    configFile?: string;
    /** Browser opener override (tests). */
    openUrl?: (url: string) => void;
    /** Home directory override for `webcrawl setup` tests. */
    homeDir?: string;
    /** Working directory override for `webcrawl setup` tests. */
    cwd?: string;
    /** Override stdout TTY detection for the occasional star nudge (tests). */
    stdoutIsTTY?: boolean;
    /** Override star-prompt state file path (tests). */
    starPromptStateFile?: string;
    /** Override clock for star-prompt frequency (tests). */
    nowMs?: number;
}
export declare const HELP = "Webcrawl Anything: search, scrape, parse and crawl any target on the internet\n\nUsage: webcrawl <command> [options]\n\nCommands\n  search <query>      Search the web or verticals. -c category, --sub, -n limit, --site <domain>\n  scrape <url>        Inspect a URL (website, SPA, PDF, Office, YouTube, GitHub, ArXiv, llms.txt)\n  map <url>           List a site's URLs. --filter <text>, -n limit\n  crawl <url>         Read several pages. -n max pages (default 5, max 25)\n  extract <url>       Structured JSON. --prompt <text> or --schema <file.json>\n  rerank <query>      Rank documents. --doc <text> (repeatable), --file <path>, or lines on stdin. -n top\n  monitor [subcmd]    Watch pages/sites: create <url...>, list, get <id>, check <id>, pause <id>, resume <id>, delete <id>\n  targets             List all supported crawl & search targets and their requirements\n  categories          List search categories and vertical filters\n  setup               Register Webcrawl MCP server and Agent Skill (Claude, Cursor, Codex, Gemini, Windsurf)\n  doctor              Check local crawl engine, parsers, stealth browser, and cloud configuration\n  login / signup      Create an account or sign in in your browser (default), or --email <addr> [--code <6-digit>], or --key <key>\n  whoami              Show execution mode (local vs cloud), account email, key source, and credit balance\n\nOptions\n  --mode <m>          Execution mode: auto (default: local without key, cloud with key), local, or cloud\n  --email <addr>      Email address for CLI account creation / OTP sign-in (assigns 1,000 free credits)\n  --code <6-digit>    6-digit email verification code from `webcrawl login --email <addr>`\n  --name <name>       Optional display name when creating an account with `--email`\n  --web               Sign in via browser OAuth (default for login; no need to pass it)\n  --json              Print the raw JSON response\n  --api-key <key>     Override WEBCRAWL_API_KEY\n  --url <base>        Override WEBCRAWL_URL (default https://webcrawl.app)\n  --country, --city   Where to search from (default: this machine's timezone)\n  --no-cache          Skip cached pages (scrape)\n  --scope <s|u|w>     Monitor scope: page (default), urls, or site\n  --interval <mins>   Monitor check interval in minutes (default 60)\n  --watch-for <text>  What to watch for (e.g. \"Pricing tiers and discounts\")\n  --condition <expr>  Trigger rule expression (e.g. 'price < 50', 'content contains \"In Stock\"')\n  --notify-email <e>  Alert email address when triggered (or 'true' for account email)\n  --webhook <url>     Alert webhook URL when triggered\n  --agent <name>      Target agent for setup: claude, cursor, codex, gemini, windsurf, or all (repeatable)\n  --schema-profile    MCP schema profile for setup: compact (default) or full\n  -v, --version       Print the installed package version\n  -h, --help\n\nConfig order: flags, then WEBCRAWL_API_KEY / WEBCRAWL_URL / WEBCRAWL_MODE, then ~/.config/webcrawl/config.json\n  WEBCRAWL_NO_STAR_PROMPT=1   Opt out of the occasional GitHub star nudge on interactive runs";
/** Installed `webcrawl` version, read from package.json at runtime. */
export declare function packageVersion(): string;
/** Self-contained (no network assets) page served on the loopback callback. */
export declare function callbackPage(opts: {
    kind: "success" | "error" | "info";
    title: string;
    body: string;
    email?: string;
    credits?: string;
    tryIt?: string;
}): string;
export declare function main(argv: string[], io: Io, deps?: Deps): Promise<number>;
