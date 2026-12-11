/**
 * DOCX / XLSX / PPTX -> Markdown, locally with officeparser (no network, no model).
 * Sheets and slides get their own headings so a reader can tell where content came from.
 */
import type { FileKind } from "./detect.js";
import type { ParsedFile } from "./types.js";
type OfficeKind = Extract<FileKind, "docx" | "xlsx" | "pptx">;
interface AstNode {
    type: string;
    metadata?: {
        sheetName?: string;
        slideNumber?: number;
    };
}
/** Removes YAML front matter and `{#anchor}` heading ids officeparser adds. */
export declare function cleanOfficeMarkdown(md: string): string;
/**
 * officeparser separates slides / sheets with `---` lines. Split on those so each
 * section can be labelled with the slide number or sheet name from the AST.
 */
export declare function splitSections(md: string): string[];
export declare function labelSections(kind: OfficeKind, sections: string[], nodes: AstNode[]): {
    markdown: string;
    units: number;
    empty: string[];
};
export declare function parseOffice(bytes: Uint8Array, kind: OfficeKind, mime: string): Promise<ParsedFile>;
export {};
