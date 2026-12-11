import type { DatabaseSync } from "node:sqlite";
/** Open a database read-only. */
export declare function openReadOnly(file: string): DatabaseSync;
/** Open a database read-write, creating it when missing. */
export declare function openReadWrite(file: string): DatabaseSync;
