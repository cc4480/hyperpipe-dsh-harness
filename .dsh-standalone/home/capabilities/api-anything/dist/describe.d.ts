import type { Operation, OperationLink, ResponseSpec, Site } from "./spec.js";
type JsonSchema = Record<string, unknown>;
export interface FieldHint {
    type?: string;
    source: "declared" | "observed" | "unknown";
}
export interface OutputHints {
    cardinality: "list" | "one" | "unknown";
    fields: Record<string, FieldHint>;
}
export interface OperationDescription {
    site: string;
    op: string;
    description?: string;
    readOnly: boolean;
    params: JsonSchema;
    output: OutputHints;
    links?: OperationLink[];
}
/** An op's args as a JSON Schema object: the description's `params`, MCP's `inputSchema`. */
export declare function inputSchema(op: Pick<Operation, "params">): JsonSchema;
export declare function outputOf(r: ResponseSpec): OutputHints;
/** What the spec says of one op: its args, its result's hints and its links. No request is sent. */
export declare function describeOperation(site: Site, name: string): OperationDescription;
export {};
