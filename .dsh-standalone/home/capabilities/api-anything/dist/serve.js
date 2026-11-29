/**
 * `api-anything serve`: the MCP tools over HTTP, for whatever cannot start a local process. Three
 * surfaces on one port: MCP over Streamable HTTP at /mcp, plain JSON endpoints under /v1 and an
 * OpenAPI document. Every REST answer is a tool's answer, run through the very handler MCP runs
 * (mcp.ts `createToolset`), so the two cannot drift; REST takes its `data` as call() returned it
 * (records, not MCP's table) and adds `nextRequest`.
 *
 * It holds the user's sessions, so it is guarded like a key: a bearer token on every request but
 * the health check, no browser origin unless listed (a page the user visits cannot call it), and,
 * bound to loopback, no Host but the loopback names (DNS rebinding).
 */
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { chmodSync, linkSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer as httpServer } from "node:http";
import { join } from "node:path";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { idleWork } from "./background.js";
import { Jobs, Permits } from "./jobs.js";
import { BUSY_RETRY_MS, createServer, createToolset, isBusy, recordsAnswer, VERSION, } from "./mcp.js";
import { openApiDocument } from "./openapi.js";
import { ensureDir, home } from "./session.js";
export const DEFAULT_PORT = 8787;
export const BODY_MAX = 1024 * 1024;
/** MCP sessions kept at once; a new one past this closes the least recently used. */
const SESSIONS_MAX = 64;
/** How long a shutdown waits for answers still being written. */
const DRAIN_MS = 30_000;
const WAIT_MS = 25_000;
/** Calls running at once, across REST and every MCP session, unless --max-concurrent says otherwise. */
export const MAX_CONCURRENT = 8;
/** A socket that sends and receives nothing this long is closed (an MCP event stream excepted). */
const IDLE_MS = 120_000;
const LOOPBACK = /^(127\.\d+\.\d+\.\d+|::1|localhost)$/i;
export const isLoopback = (host) => LOOPBACK.test(host);
export const tokenFile = () => join(home(), "serve-token");
/**
 * The token every request but the health check carries: API_ANYTHING_TOKEN, else the one in
 * ~/.api-anything/serve-token, made on first start (32 random bytes, hex, readable by the user only).
 */
export function serveToken() {
    const fromEnv = process.env.API_ANYTHING_TOKEN?.trim();
    if (fromEnv)
        return { token: fromEnv };
    const file = tokenFile();
    const read = () => {
        const t = readFileSync(file, "utf8").trim();
        if (!t)
            throw new Error(`${file} is empty: delete it and start again`);
        chmodSync(file, 0o600);
        return t;
    };
    try {
        return { token: read(), file };
    }
    catch (e) {
        if (e.code !== "ENOENT")
            throw e;
    }
    ensureDir(home());
    // written whole under a name of its own, then linked into place: the link is atomic and fails
    // when the file exists, so two servers starting at once keep one token, and neither ever reads
    // the other's half-written file
    const tmp = `${file}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
    try {
        writeFileSync(tmp, `${randomBytes(32).toString("hex")}\n`, { mode: 0o600, flag: "wx" });
        linkSync(tmp, file);
    }
    catch (e) {
        if (e.code !== "EEXIST")
            throw e;
    }
    finally {
        rmSync(tmp, { force: true });
    }
    return { token: read(), file };
}
/** Equal tokens, in time that depends on neither: both are hashed to one length first. */
export function sameToken(given, token) {
    const h = (s) => createHash("sha256").update(s).digest();
    return timingSafeEqual(h(given), h(token));
}
/** A browser origin as a page sends it: scheme, host and port, nothing else. */
export function originOf(text) {
    if (text === "*")
        throw new Error("--cors takes origins, not *: any page could then use your sessions");
    let u;
    try {
        u = new URL(text);
    }
    catch {
        throw new Error(`--cors ${text}: not an origin, e.g. https://app.example.com`);
    }
    if (u.origin === "null")
        throw new Error(`--cors ${text}: not an http(s) origin`);
    return u.origin;
}
class HttpError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
/**
 * The request's JSON body, at most BODY_MAX bytes; an empty one is undefined. Past the cap it keeps
 * none of it but lets the rest arrive (node discards a body left unread once the answer is sent):
 * a socket closed under a client still sending makes it see a reset, never the 413.
 */
async function readBody(req) {
    const tooBig = new HttpError(413, `body over ${BODY_MAX} bytes`);
    if (Number(req.headers["content-length"] ?? 0) > BODY_MAX)
        throw tooBig;
    const chunks = [];
    let size = 0;
    await new Promise((resolve, reject) => {
        req.on("data", (chunk) => {
            size += chunk.length;
            if (size <= BODY_MAX)
                return void chunks.push(chunk);
            chunks.length = 0;
            reject(tooBig); // once settled, later calls do nothing
        });
        req.once("end", () => resolve());
        req.once("error", reject);
    });
    const text = Buffer.concat(chunks).toString("utf8");
    if (!text.trim())
        return undefined;
    try {
        return JSON.parse(text);
    }
    catch {
        throw new HttpError(400, "the body is not JSON");
    }
}
const seg = encodeURIComponent;
const isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
/** GET /v1/results for get_result's arguments (a cut answer's `more` as it is). */
function resultsRequest(a) {
    if (typeof a.resultId !== "string")
        return undefined;
    const q = new URLSearchParams();
    if (typeof a.offset === "number")
        q.set("offset", String(a.offset));
    if (Array.isArray(a.fields) && a.fields.length)
        q.set("fields", a.fields.join(","));
    if (typeof a.maxChars === "number")
        q.set("maxChars", String(a.maxChars));
    if (typeof a.format === "string")
        q.set("format", a.format);
    const query = q.toString();
    return { method: "GET", path: `/v1/results/${seg(a.resultId)}${query ? `?${query}` : ""}` };
}
/** The REST request taking the step a tool and its arguments name; undefined when no endpoint does. */
function requestFor(tool, args, has) {
    const a = isObject(args) ? args : {};
    const str = (k) => (typeof a[k] === "string" ? a[k] : undefined);
    const site = str("site");
    const op = str("op");
    switch (tool) {
        case "get_job":
            return str("job") ? { method: "GET", path: `/v1/jobs/${seg(str("job"))}` } : undefined;
        case "call_operation":
        case "call_write_operation": {
            if (!site || !op || (tool === "call_write_operation" && !has.writes))
                return undefined;
            const kind = tool === "call_operation" ? "call" : "write";
            const body = {
                args: isObject(a.args) ? a.args : {},
                ...(a.view !== undefined ? { view: a.view } : {}),
                ...(a.maxTier !== undefined ? { maxTier: a.maxTier } : {}),
            };
            return { method: "POST", path: `/v1/${kind}/${seg(site)}/${seg(op)}`, body };
        }
        case "list_operations":
            return site ? { method: "GET", path: `/v1/sites/${seg(site)}` } : undefined;
        case "list_sites":
            return { method: "GET", path: "/v1/sites" };
        case "find_sites":
            return str("query")
                ? { method: "GET", path: `/v1/find?${new URLSearchParams({ q: str("query") })}` }
                : undefined;
        case "get_result":
            return resultsRequest(a);
        case "learn_site":
            return has.learn ? { method: "POST", path: "/v1/learn", body: a } : undefined;
        default:
            return undefined;
    }
}
/**
 * `answer` with `nextRequest`: the REST request that takes its next step (nextCall's, a pending
 * job's, a cut answer's rest), when an endpoint does. `next` and `nextCall` stay as they are, in
 * MCP's terms. A batch's results each get theirs.
 */
export function withNextRequest(answer, has) {
    if (!isObject(answer))
        return answer;
    const nc = isObject(answer.nextCall) ? answer.nextCall : undefined;
    const nextRequest = requestFor(nc?.tool, nc?.args, has) ??
        (typeof answer.job === "string" ? requestFor("get_job", { job: answer.job }, has) : undefined) ??
        (isObject(answer.more) ? resultsRequest(answer.more) : undefined);
    return {
        ...answer,
        ...(Array.isArray(answer.results) ? { results: answer.results.map((r) => withNextRequest(r, has)) } : {}),
        ...(nextRequest ? { nextRequest } : {}),
    };
}
/** Logs an unhandled rejection instead of exiting: one request's bug must not end every other's. */
export function guardProcess(log = (l) => process.stderr.write(`${l}\n`)) {
    const onRejection = (e) => log(`serve: unhandled rejection: ${e?.stack ?? e}`);
    process.on("unhandledRejection", onRejection);
    return () => process.off("unhandledRejection", onRejection);
}
const objectBody = (v) => {
    if (v === undefined)
        return {};
    if (!v || typeof v !== "object" || Array.isArray(v))
        throw new HttpError(400, "the body must be a JSON object");
    return v;
};
const issues = (e) => e.issues.map((i) => `${i.path.length ? `${i.path.join(".")}: ` : ""}${i.message}`).join("; ");
/** A read's cache and comparison: call_operation's and call_batch's own schemas check them. */
const WATCH = {
    maxAgeMs: z.unknown().optional(),
    changes: z.unknown().optional(),
    changesOnly: z.unknown().optional(),
    watch: z.unknown().optional(),
};
const watchIn = (b) => Object.fromEntries(Object.keys(WATCH).flatMap((k) => (b[k] === undefined ? [] : [[k, b[k]]])));
const CallBody = z.strictObject({
    args: z.unknown().optional(),
    view: z.unknown().optional(),
    maxTier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    ...WATCH,
});
// a write is never cached or compared: the watch fields are taken, as in a read's body, and ignored
const WriteBody = CallBody.extend({ again: z.unknown().optional(), idempotencyKey: z.unknown().optional() });
const BatchBody = z.strictObject({ calls: z.unknown(), concurrency: z.unknown().optional(), ...WATCH });
function parse(schema, v) {
    const r = schema.safeParse(v);
    if (!r.success)
        throw new HttpError(400, issues(r.error));
    return r.data;
}
export async function serve(o = {}) {
    const host = o.host ?? "127.0.0.1";
    const allowWrites = !!o.allowWrites;
    const token = o.token ?? serveToken().token;
    const cors = new Set((o.cors ?? []).map(originOf));
    const publicUrl = o.publicUrl ? new URL(o.publicUrl) : undefined;
    const log = o.log ?? ((line) => process.stderr.write(`${line}\n`));
    const waitMs = o.waitMs ?? WAIT_MS;
    const idleMs = o.idleMs ?? IDLE_MS;
    // one job table: a job a REST call or any MCP session started is found and joined by every other
    const jobs = new Jobs(waitMs);
    const maxConcurrent = o.maxConcurrent ?? MAX_CONCURRENT;
    if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1)
        throw new Error(`maxConcurrent ${maxConcurrent}: give a whole number, at least 1`);
    // one limit for REST, every MCP session, batches and learns: a permit is held until its job settles
    const permits = new Permits(maxConcurrent);
    const serverOptions = {
        allowWrites,
        sites: o.sites ?? [],
        waitMs,
        jobs,
        permits,
        ...(o.run ? { run: o.run } : {}),
    };
    const tools = createToolset(serverOptions);
    // `serve --no-learn` turns learnTool off before this, as `mcp --no-learn` does
    const learn = !!tools.input("learn_site", {});
    const idle = idleWork();
    const sessions = new Map();
    let active = 0;
    let closing = false;
    let allowedHosts = new Set();
    let base = "";
    const send = (res, status, body, headers = {}) => {
        if (res.headersSent)
            return void res.end();
        const text = JSON.stringify(body);
        res.writeHead(status, {
            "content-type": "application/json",
            "content-length": Buffer.byteLength(text),
            ...headers,
        });
        res.end(text);
    };
    const fail = (res, status, error, headers) => send(res, status, { ok: false, error }, headers);
    /** a tool's input, or 400 with what its schema refused */
    const input = (name, value) => {
        const r = tools.input(name, value);
        if (!r)
            throw new HttpError(404, "not found");
        if ("invalid" in r)
            throw new HttpError(400, r.invalid);
        return r.value;
    };
    const has = { writes: allowWrites, learn };
    /** A tool's answer over REST: data as call() returns it, a nextRequest, and 429 for a full server. */
    const answer = (res, r) => isBusy(r)
        ? send(res, 429, recordsAnswer(r), { "retry-after": String(Math.ceil(BUSY_RETRY_MS / 1000)) })
        : send(res, 200, withNextRequest(recordsAnswer(r), has));
    const runTool = async (res, name, value) => answer(res, await tools.run(name, input(name, value)));
    async function mcp(req, res) {
        const sid = req.headers["mcp-session-id"];
        const body = req.method === "POST" ? await readBody(req) : undefined;
        if (typeof sid === "string") {
            const s = sessions.get(sid);
            if (!s)
                return send(res, 404, { jsonrpc: "2.0", error: { code: -32001, message: "no such session" }, id: null });
            s.used = Date.now();
            return s.transport.handleRequest(req, res, body);
        }
        if (req.method !== "POST" || !isInitializeRequest(body))
            return send(res, 400, {
                jsonrpc: "2.0",
                error: { code: -32000, message: "no mcp-session-id: start with an initialize request" },
                id: null,
            });
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (id) => {
                sessions.set(id, { transport, used: Date.now() });
                if (sessions.size <= SESSIONS_MAX)
                    return;
                const [oldest] = [...sessions.entries()].sort((a, b) => a[1].used - b[1].used);
                if (oldest)
                    void oldest[1].transport.close();
            },
        });
        transport.onclose = () => {
            if (transport.sessionId)
                sessions.delete(transport.sessionId);
        };
        // a server per session (one transport each), sharing the job table
        await createServer(serverOptions).connect(transport);
        await transport.handleRequest(req, res, body);
    }
    async function route(req, res, url) {
        const method = req.method ?? "GET";
        let parts;
        try {
            parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
        }
        catch {
            throw new HttpError(400, "the path is not valid percent-encoding");
        }
        const path = url.pathname;
        const only = (...methods) => {
            if (!methods.includes(method))
                throw new HttpError(405, `${path} takes ${methods.join(", ")}`);
        };
        if (path === "/mcp")
            return mcp(req, res);
        if (path === "/openapi.json") {
            only("GET");
            return send(res, 200, openApiDocument(tools, { url: base, version: VERSION, allowWrites, learn, sites: o.sites }));
        }
        if (parts[0] !== "v1")
            throw new HttpError(404, "not found");
        const [, what, a, b, ...rest] = parts;
        if (rest.length)
            throw new HttpError(404, "not found");
        if (what === "sites" && !b) {
            only("GET");
            return a ? runTool(res, "list_operations", { site: a }) : runTool(res, "list_sites", {});
        }
        if (what === "find" && !a) {
            only("GET");
            const q = url.searchParams.get("q");
            if (!q)
                throw new HttpError(400, "give q: words, a domain or a URL");
            return runTool(res, "find_sites", { query: q });
        }
        if ((what === "call" || what === "write") && a && b) {
            if (what === "write" && !tools.callWrite)
                throw new HttpError(404, "not found: writes need serve --allow-writes");
            only("POST");
            const raw = objectBody(await readBody(req));
            const parsed = parse(what === "write" ? WriteBody : CallBody, raw);
            const { maxTier, args, view, again, idempotencyKey } = parsed;
            const extra = maxTier ? { maxTier } : {};
            if (what === "call") {
                const value = input("call_operation", { site: a, op: b, args, view, ...watchIn(parsed) });
                return answer(res, await tools.callOperation(value, extra));
            }
            const value = input("call_write_operation", { site: a, op: b, args, view, again, idempotencyKey });
            return answer(res, await tools.callWrite(value, extra));
        }
        if (what === "batch" && !a) {
            only("POST");
            const body = parse(BatchBody, objectBody(await readBody(req)));
            return runTool(res, "call_batch", { items: body.calls, concurrency: body.concurrency, ...watchIn(body) });
        }
        if (what === "jobs" && a && !b) {
            only("GET");
            return runTool(res, "get_job", { job: a });
        }
        if (what === "results" && a && !b) {
            only("GET");
            const q = url.searchParams;
            const num = (k) => (q.has(k) ? Number(q.get(k)) : undefined);
            const fields = q
                .get("fields")
                ?.split(",")
                .map((f) => f.trim())
                .filter(Boolean);
            return runTool(res, "get_result", {
                resultId: a,
                ...(q.has("offset") ? { offset: num("offset") } : {}),
                ...(q.has("maxChars") ? { maxChars: num("maxChars") } : {}),
                ...(fields?.length ? { fields } : {}),
                ...(q.has("format") ? { format: q.get("format") } : {}),
            });
        }
        if (what === "learn" && !a && learn) {
            only("POST");
            return runTool(res, "learn_site", objectBody(await readBody(req)));
        }
        throw new HttpError(404, "not found");
    }
    /** Everything a request does is inside one boundary: a bad request is a 400, a bug a 500, never an exit. */
    const handle = async (req, res) => {
        const started = Date.now();
        let path = (req.url ?? "/").split("?")[0];
        let stream = false;
        active++;
        idle.touch();
        res.once("finish", () => log(`${req.method} ${path} ${res.statusCode} ${Date.now() - started}ms`));
        try {
            let url;
            try {
                url = new URL(req.url ?? "/", "http://localhost");
            }
            catch {
                throw new HttpError(400, "the request target is not a valid path");
            }
            path = url.pathname;
            // a GET /mcp is the server's event stream, open as long as the client stays: not an answer to
            // wait for at shutdown, and quiet for as long as the server has nothing to say
            stream = url.pathname === "/mcp" && req.method === "GET";
            if (stream)
                active--;
            req.socket.setTimeout(stream ? 0 : idleMs);
            const hostHeader = (req.headers.host ?? "").toLowerCase();
            if (allowedHosts.size && !allowedHosts.has(hostHeader))
                return fail(res, 403, `Host ${hostHeader || "(none)"} is not this server's`);
            const origin = req.headers.origin;
            const corsHeaders = {};
            if (origin !== undefined) {
                if (!cors.has(origin))
                    return fail(res, 403, `Origin ${origin} is not allowed: start serve with --cors ${origin}`);
                corsHeaders["access-control-allow-origin"] = origin;
                corsHeaders.vary = "Origin";
                corsHeaders["access-control-expose-headers"] = "mcp-session-id";
                for (const [k, v] of Object.entries(corsHeaders))
                    res.setHeader(k, v);
                if (req.method === "OPTIONS") {
                    res.writeHead(204, {
                        "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
                        "access-control-allow-headers": "authorization, content-type, mcp-session-id, mcp-protocol-version, last-event-id",
                        "access-control-max-age": "600",
                    });
                    return void res.end();
                }
            }
            if (closing)
                return fail(res, 503, "the server is shutting down", { connection: "close" });
            if (url.pathname === "/v1/health") {
                if (req.method !== "GET")
                    return fail(res, 405, "/v1/health takes GET");
                return send(res, 200, { ok: true, version: VERSION });
            }
            const auth = req.headers.authorization ?? "";
            const m = /^Bearer\s+(.+)$/i.exec(auth);
            if (!m || !sameToken(m[1].trim(), token))
                return fail(res, 401, m ? "wrong token" : "missing Authorization: Bearer <token>", {
                    "www-authenticate": "Bearer",
                });
            await route(req, res, url);
        }
        catch (e) {
            try {
                if (e instanceof HttpError)
                    return fail(res, e.status, e.message);
                log(`serve: ${req.method} ${path}: ${e?.stack ?? e}`);
                fail(res, 500, `internal error: ${String(e?.message ?? e).split("\n")[0]}`);
            }
            catch {
                res.destroy();
            }
        }
        finally {
            if (!stream)
                active--;
        }
    };
    const server = httpServer((req, res) => {
        handle(req, res).catch((e) => {
            log(`serve: ${req.method} ${req.url}: ${e?.stack ?? e}`);
            res.destroy();
        });
    });
    server.timeout = idleMs;
    await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(o.port ?? DEFAULT_PORT, host, () => {
            server.off("error", reject);
            resolve();
        });
    });
    const port = server.address().port;
    const hostPart = host.includes(":") ? `[${host}]` : host;
    base = publicUrl ? publicUrl.origin : `http://${hostPart}:${port}`;
    if (isLoopback(host)) {
        allowedHosts = new Set([`${hostPart}:${port}`, `127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`]);
        if (publicUrl)
            allowedHosts.add(publicUrl.host);
    }
    let closed;
    const close = () => (closed ??= (async () => {
        closing = true;
        server.close();
        server.closeIdleConnections();
        const until = Date.now() + DRAIN_MS;
        while (active > 0 && Date.now() < until)
            await new Promise((r) => setTimeout(r, 50));
        await Promise.all([...sessions.values()].map((s) => s.transport.close().catch(() => undefined)));
        server.closeAllConnections();
        idle.stop();
    })());
    return { server, host, port, url: `http://${hostPart}:${port}`, close };
}
