/** Pure address-bar helpers for BrowserTab. */
export const QUICK_PORTS = [3000, 5173, 8080] as const;
/** Loopback ports BrowserTab refuses to load: Studio itself and the harness backends. */
export const BLOCKED_LOOPBACK_PORTS = [3080, 3456, 3457, 7777];

/** Address-bar parsing: host without scheme -> https, bare port / localhost -> http://localhost. */
export function normalizeUserUrl(input: string): { url?: string; error?: string } {
  let s = input.trim();
  if (!s) return { error: "Enter a URL" };
  if (/^:?\d{2,5}$/.test(s)) s = `http://localhost:${s.replace(":", "")}`;
  else if (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?([/?#]|$)/i.test(s)) s = `http://${s}`;
  else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s)) {
    if (/^(javascript|data|blob|file|about|vbscript):/i.test(s)) return { error: "Only http(s) URLs are supported" };
    s = `https://${s}`;
  }
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return { error: "Malformed address" };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { error: "Only http(s) URLs are supported" };
  if (u.username || u.password) return { error: "Embedded credentials are not allowed" };
  return { url: u.href };
}
