/**
 * URL schemes that run script or read local files when a browser opens them.
 * `@OpenUrl(...)` arguments are written by the model, so a prompt-injected
 * program can try any of these.
 */
const DANGEROUS_SCHEME_RE = /^(?:javascript|data|vbscript|file)\s*:/i;

// Browsers drop ASCII control characters while parsing a scheme, so
// `java\tscript:` opens as `javascript:`. Strip them before checking.
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

/**
 * Returns the trimmed URL when it is safe to open, otherwise `undefined`.
 * Rejects `javascript:`, `data:`, `vbscript:` and `file:` URLs, including
 * control-character obfuscation. Relative URLs and other schemes pass.
 */
export function safeUrl(url: unknown): string | undefined {
  if (typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (DANGEROUS_SCHEME_RE.test(trimmed.replace(CONTROL_CHARS_RE, ""))) return undefined;
  return trimmed;
}
