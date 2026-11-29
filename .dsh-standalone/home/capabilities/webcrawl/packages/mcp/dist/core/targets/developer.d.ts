import type { CrawlTargetPlugin, TargetInspectResult } from "./types.js";
export interface GitHubTargetData {
    kind: "repository" | "issue" | "pull_request" | "release" | "discussion" | "unknown";
    owner: string;
    repo: string;
    number?: number;
    tag?: string;
    description?: string;
    stars?: number;
    forks?: number;
    language?: string;
    license?: string;
    topics: string[];
    readmeExcerpt?: string;
}
export declare function extractGitHubFromHtml(url: string, html: string): TargetInspectResult<GitHubTargetData>;
export interface ArxivPaperData {
    arxivId: string;
    title: string;
    authors: string[];
    abstract: string;
    primaryCategory?: string;
    publishedDate?: string;
    pdfUrl: string;
    doi?: string;
}
export declare function extractArxivFromHtml(url: string, html: string): TargetInspectResult<ArxivPaperData>;
export interface LlmsTxtData {
    title: string;
    summary?: string;
    sections: Array<{
        heading: string;
        links: Array<{
            title: string;
            url: string;
            description?: string;
        }>;
    }>;
    totalLinks: number;
}
export declare function extractLlmsTxt(url: string, text: string): TargetInspectResult<LlmsTxtData>;
export declare const githubTargetPlugin: CrawlTargetPlugin<GitHubTargetData>;
export declare const arxivTargetPlugin: CrawlTargetPlugin<ArxivPaperData>;
export declare const llmsTxtTargetPlugin: CrawlTargetPlugin<LlmsTxtData>;
