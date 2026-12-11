/** node:sqlite, loaded on first use with its one "experimental" warning dropped. */
import { createRequire } from "node:module";
let sqlite;
/** A static import of node:sqlite would warn before any filter could run. */
function load() {
    if (!sqlite) {
        const emit = process.emitWarning;
        process.emitWarning = ((warning, ...rest) => {
            const text = typeof warning === "string" ? warning : warning?.message;
            if (!text?.includes("SQLite is an experimental"))
                Reflect.apply(emit, process, [warning, ...rest]);
        });
        try {
            sqlite = createRequire(import.meta.url)("node:sqlite");
        }
        finally {
            process.emitWarning = emit;
        }
    }
    return sqlite;
}
/** Open a database read-only. */
export function openReadOnly(file) {
    return new (load().DatabaseSync)(file, { readOnly: true });
}
/** Open a database read-write, creating it when missing. */
export function openReadWrite(file) {
    return new (load().DatabaseSync)(file);
}
