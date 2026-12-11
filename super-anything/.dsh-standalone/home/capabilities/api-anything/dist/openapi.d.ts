import type { Toolset } from "./mcp.js";
import { type JsonSchema } from "./schema.js";
import type { Operation } from "./spec.js";
/** More concrete paths than this and the document is too big for a tool loader to read. */
export declare const MAX_OP_PATHS = 300;
/**
 * A read's 200 answer over REST: the shared call result, with `data` as opDataSchema describes it.
 * That schema is conservative (no field required, an item untyped unless the recipe makes it an
 * object), and REST's data is call()'s records, never MCP's table, so a real answer fits it.
 */
export declare function opResponseSchema(op: Operation): JsonSchema;
export interface OpenApiOptions {
    /** the server's base URL, as clients reach it */
    url: string;
    version: string;
    allowWrites: boolean;
    learn: boolean;
    /** the sites whose reads get a concrete path; default every installed site */
    sites?: string[];
}
/** The document: generic endpoints from the tools' own schemas, and the installed reads as paths. */
export declare function openApiDocument(tools: Toolset, o: OpenApiOptions): JsonSchema;
