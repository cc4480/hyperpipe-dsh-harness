/**
 * Works out what kind of file a response or upload is, from magic bytes first,
 * then the declared content type, then the file extension.
 */
export type FileKind = "pdf" | "docx" | "xlsx" | "pptx" | "image" | "audio" | "video" | "html" | "text";
/** Kinds that go through the file parser instead of the HTML pipeline. */
export declare const BINARY_KINDS: ReadonlySet<FileKind>;
/** Content type to send to providers when the declared one is missing or generic. */
export declare const KIND_DEFAULT_MIME: Partial<Record<FileKind, string>>;
/** Returns the kind and a concrete mime from the first bytes, or null when unknown. */
export declare function sniffMagic(bytes: Uint8Array): {
    kind: FileKind;
    mime: string;
} | null;
export interface DetectInput {
    bytes?: Uint8Array;
    contentType?: string;
    fileName?: string;
}
export interface DetectedFile {
    kind: FileKind;
    /** Best concrete mime for the bytes (used when calling providers). */
    mime: string;
}
/**
 * Magic bytes win over the declared type (servers often send PDFs as
 * octet-stream or text/html); then the declared type; then the extension.
 */
export declare function detectFileKind({ bytes, contentType, fileName }: DetectInput): DetectedFile;
