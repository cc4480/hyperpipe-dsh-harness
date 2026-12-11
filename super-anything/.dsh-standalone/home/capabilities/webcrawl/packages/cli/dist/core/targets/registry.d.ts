import type { CrawlTargetPlugin, TargetInspectInput, TargetInspectResult, TargetMatch } from "./types.js";
export declare const webSpaTargetPlugin: CrawlTargetPlugin;
export declare const pdfOfficeTargetPlugin: CrawlTargetPlugin;
export declare const youtubeMediaTargetPlugin: CrawlTargetPlugin;
export declare const shoppingTargetPlugin: CrawlTargetPlugin;
export declare const flightsTargetPlugin: CrawlTargetPlugin;
export declare const hotelsTargetPlugin: CrawlTargetPlugin;
export declare const realEstateTargetPlugin: CrawlTargetPlugin;
export declare const localBusinessTargetPlugin: CrawlTargetPlugin;
export declare const cveSecurityTargetPlugin: CrawlTargetPlugin;
/** Default ordered registry of all built-in targets (specific targets first, generic web-spa last). */
export declare const BUILTIN_TARGETS: CrawlTargetPlugin[];
/** Register a custom or community target plugin at runtime. */
export declare function registerTarget(plugin: CrawlTargetPlugin): void;
/** List all registered target plugins (community overrides + built-ins). */
export declare function listTargets(): CrawlTargetPlugin[];
export declare function getTargetById(id: string): CrawlTargetPlugin | undefined;
/** Resolve the highest-confidence target plugin for a URL, query, or category. */
export declare function resolveTarget(input: {
    url?: string;
    query?: string;
    contentType?: string;
    category?: string;
}): {
    plugin: CrawlTargetPlugin;
    match: TargetMatch;
};
/** Run target-aware extraction on HTML/text and attach REA-style Evidence & Provenance. */
export declare function inspectTarget(input: TargetInspectInput & {
    targetId?: string;
    category?: string;
}): Promise<TargetInspectResult>;
