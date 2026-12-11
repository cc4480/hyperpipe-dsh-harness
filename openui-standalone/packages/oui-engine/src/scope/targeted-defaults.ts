/**
 * Data copied in full from the user's gateway, codemode/scope.mjs. Callers use it to decide which
 * calls reach the scope gate and which argument names hold their targets.
 */

/** server -> tool -> target argument names (first present wins). Calls of kind "targeted". */
export const TARGETED_DEFAULTS: Readonly<
  Record<string, Readonly<Record<string, readonly string[]>>>
> = Object.freeze({
  "cli-bridge": Object.freeze({
    scan_ports: ["target"],
    fingerprint_web: ["url"],
    scan_web_server: ["url"],
    scan_templates: ["url"],
    fuzz_paths: ["url"],
    enum_paths: ["url"],
    scan_sqli: ["url"],
  }),
  webcrawl: Object.freeze({
    web_read: ["url"],
    web_map: ["url"],
    web_crawl: ["url"],
    web_extract: ["url"],
    web_parse: ["url"],
  }),
});

/**
 * server -> tool -> query/target argument names for search/fetch tools without a specific target.
 * Calls of kind "read" (they need `allow.read`, not `allow.targeted`).
 */
export const READ_DEFAULTS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> =
  Object.freeze({
    webcrawl: Object.freeze({ web_search: ["query"], web_rerank: ["query"] }),
    "cli-bridge": Object.freeze({ searx_search: ["query"], cli_hub_install: ["name"] }),
    "api-anything": Object.freeze({ find_sites: ["query"], list_sites: [] }),
    alterego: Object.freeze({ browser_navigate: ["url"], browser_snapshot: ["url_contains"] }),
  });

/** Binary names that reach the network: their interfaces get `network: true`. */
export const NETWORK_BINARIES: ReadonlySet<string> = new Set([
  "nmap",
  "nuclei",
  "ffuf",
  "gobuster",
  "sqlmap",
  "nikto",
  "whatweb",
  "gh",
  "yt-dlp",
]);
