/**
 * A host's site: its registrable domain by the Public Suffix List, private section included
 * (github.io, run.app, amazonaws.com hosts), so a cookie ref, a Set-Cookie Domain or a browser
 * import never reaches another site. An IP, localhost or a bare suffix is its own site.
 */
export declare const siteOf: (host: string) => string;
/** The name the registry gives a new site: its registrable domain with dots as dashes (crates.io: crates-io). */
export declare const slugOf: (host: string) => string;
