/**
 * Client-safe helper (no Node imports): turn an external image URL into our
 * same-origin `/img` proxy URL. See `image-proxy.ts` for the server side.
 */
export declare function proxiedImage(src: string | undefined): string | undefined;
