import { type Server } from "node:http";
import { type ServerOptions } from "./mcp.js";
export declare const DEFAULT_PORT = 8787;
export declare const BODY_MAX: number;
/** Calls running at once, across REST and every MCP session, unless --max-concurrent says otherwise. */
export declare const MAX_CONCURRENT = 8;
export interface ServeOptions extends Pick<ServerOptions, "allowWrites" | "sites" | "waitMs" | "run"> {
    /** calls running at once; one more is answered 429 at once. Default MAX_CONCURRENT */
    maxConcurrent?: number;
    /** how long an idle socket stays open; default 120 s */
    idleMs?: number;
    host?: string;
    /** 0 picks a free port */
    port?: number;
    /** browser origins allowed to call, exactly as a page sends them (https://app.example.com) */
    cors?: string[];
    /** the address clients reach this server at through a tunnel or proxy: its Host is accepted, and the OpenAPI document names it */
    publicUrl?: string;
    /** default: serveToken() */
    token?: string;
    /** where each request is logged; default stderr */
    log?: (line: string) => void;
}
export interface Served {
    server: Server;
    host: string;
    port: number;
    url: string;
    close(): Promise<void>;
}
export declare const isLoopback: (host: string) => boolean;
export declare const tokenFile: () => string;
/**
 * The token every request but the health check carries: API_ANYTHING_TOKEN, else the one in
 * ~/.api-anything/serve-token, made on first start (32 random bytes, hex, readable by the user only).
 */
export declare function serveToken(): {
    token: string;
    file?: string;
};
/** Equal tokens, in time that depends on neither: both are hashed to one length first. */
export declare function sameToken(given: string, token: string): boolean;
/** A browser origin as a page sends it: scheme, host and port, nothing else. */
export declare function originOf(text: string): string;
/** A REST endpoint's request: what `nextRequest` names. */
export interface NextRequest {
    method: "GET" | "POST";
    path: string;
    body?: Record<string, unknown>;
}
/**
 * `answer` with `nextRequest`: the REST request that takes its next step (nextCall's, a pending
 * job's, a cut answer's rest), when an endpoint does. `next` and `nextCall` stay as they are, in
 * MCP's terms. A batch's results each get theirs.
 */
export declare function withNextRequest(answer: unknown, has: {
    writes: boolean;
    learn: boolean;
}): unknown;
/** Logs an unhandled rejection instead of exiting: one request's bug must not end every other's. */
export declare function guardProcess(log?: (line: string) => void): () => void;
export declare function serve(o?: ServeOptions): Promise<Served>;
