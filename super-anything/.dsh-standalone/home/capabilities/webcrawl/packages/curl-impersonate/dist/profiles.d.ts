/**
 * Browser impersonation profiles for the lexiforest curl-impersonate binary.
 *
 * The binary ships presets as `--impersonate <target>`; the target names here
 * map 1:1 to the wrapper scripts in the release tarball (curl_chrome150 etc.).
 * Presets bundle TLS ciphers/curves/extensions, HTTP/2 settings + pseudo-header
 * order, and a default navigation header set — we override the UA/sec-ch-ua
 * headers ourselves so they stay coherent with `sec-ch-ua-platform`.
 */
export type ImpersonateProfile = "chrome142" | "chrome150" | "chrome151_macos" | "chrome152";
export declare const DEFAULT_IMPERSONATE_PROFILE: ImpersonateProfile;
/**
 * Fingerprint-coherent navigation headers for a profile: the UA, the
 * client hints, and the Sec-Fetch navigation set a real Chrome tab sends.
 * The binary replaces the TLS/HTTP2 layer; these headers keep the
 * application layer consistent with it.
 */
export declare function profileHeaders(profile?: ImpersonateProfile, extra?: Record<string, string>): Record<string, string>;
export declare function profileUserAgent(profile?: ImpersonateProfile): string;
