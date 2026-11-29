import type { LaunchOptions } from "playwright-core";
export interface ProxyConfig {
    url: URL;
    /** API_ANYTHING_NO_PROXY's entries, lower-cased; `<-loopback>` included as written */
    noProxy: string[];
}
/** The proxy's address as it may be shown: host and port, never its credentials. */
export declare const shownProxy: (cfg: ProxyConfig) => string;
/** The configured proxy, or undefined. An unusable value throws, naming neither its credentials nor its text. */
export declare function proxyConfig(env?: NodeJS.ProcessEnv): ProxyConfig | undefined;
/** Whether a request to `url` goes through the proxy. */
export declare function proxied(url: string, cfg?: ProxyConfig | undefined): boolean;
/**
 * The same rules as Chrome's bypass list. Chrome reads `a.com` as that host alone, so a plain
 * domain entry becomes the host and `*.` its subdomains; CIDRs and wildcard patterns pass through
 * as written, each with its port when it named one.
 */
export declare function bypassList(noProxy: string[]): string;
/** Playwright's `proxy` launch option, or undefined when no proxy is set or every host bypasses it. */
export declare function browserProxy(cfg?: ProxyConfig | undefined): LaunchOptions["proxy"];
/** `text` with the proxy's URL and credentials taken out: undici can quote the URL it was given. */
export declare function redactProxy(text: string, cfg?: ProxyConfig | undefined): string;
/**
 * A request that would show this session to the proxy: plain http through it, carrying a cookie or a
 * session value. Over https the proxy sees only the host.
 */
export declare class CleartextRefused extends Error {
}
/** Throws `CleartextRefused` when `url` goes through the proxy over plain http and `carries` a session. */
export declare function refuseCleartext(url: string, carries: boolean, cfg?: ProxyConfig | undefined): void;
/**
 * `fetch` for a site: through the proxy when one is set and the host does not bypass it, Node's own
 * fetch otherwise. Registry and report traffic call `fetch` and never this.
 */
export declare function siteFetch(input: string | URL | Request, init?: RequestInit): Promise<Response>;
