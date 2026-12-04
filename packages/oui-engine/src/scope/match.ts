/**
 * Target normalisation and engagement-pattern matching, mirroring codemode/scope.mjs. Anything that
 * cannot be resolved returns null, and a null target never matches (fail closed).
 */

export type NormalTarget =
  | { type: "host"; host: string }
  | { type: "ipv6"; host: string }
  | { type: "ipv4"; host: string; first: number; last: number };

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const CIDR = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/;
// scope.mjs hostOf: a dotted name ending in an alphabetic label of two or more letters
const HOSTNAME = /^[a-z0-9.-]+\.[a-z]{2,}$/;
const IPV6 = /^[0-9a-f:.]+$/;
const SUFFIX = /^\.[a-z0-9-]+(?:\.[a-z0-9-]+)*$/;

function parseIpv4(value: string): number | null {
  const m = IPV4.exec(value);
  if (!m) return null;
  let n = 0;
  for (let i = 1; i <= 4; i++) {
    const octet = Number(m[i]);
    if (octet > 255) return null;
    n = n * 256 + octet;
  }
  return n;
}

function parseCidr(value: string): { first: number; last: number } | null {
  const m = CIDR.exec(value);
  if (!m) return null;
  const base = parseIpv4(m[1]!);
  const bits = Number(m[2]);
  if (base === null || bits > 32) return null;
  const size = 2 ** (32 - bits);
  const first = Math.floor(base / size) * size;
  return { first, last: first + size - 1 };
}

function ipv6(value: string): NormalTarget | null {
  const host = value.toLowerCase();
  if (!IPV6.test(host) || host.split(":").length < 3) return null;
  return { type: "ipv6", host };
}

function bare(value: string): NormalTarget | null {
  const raw = value.toLowerCase();
  if (raw.startsWith("[")) {
    const m = /^\[([^\]]+)\](?::\d+)?(?:\/.*)?$/.exec(raw);
    return m ? ipv6(m[1]!) : null;
  }
  if (raw.split(":").length > 2) return ipv6(raw);
  const range = parseCidr(raw);
  if (range) return { type: "ipv4", host: raw, ...range };
  // CIDR-shaped but invalid (prefix over 32, bad octet): never fall back to the bare address
  if (/^[\d.]+\/\d+$/.test(raw)) return null;
  const hostPort = raw.split("/")[0]!;
  const portMatch = /^(.*):(\d+)$/.exec(hostPort);
  const host = portMatch ? portMatch[1]! : hostPort;
  if (host.includes(":")) return null;
  const ip = parseIpv4(host);
  if (ip !== null) return { type: "ipv4", host, first: ip, last: ip };
  if (/^\d+(?:\.\d+)*$/.test(host)) return null;
  if (host === "localhost" || HOSTNAME.test(host)) return { type: "host", host };
  return null;
}

/** Resolve a host, host:port, URL, IPv4 address or IPv4 CIDR to one normalised target. */
export function normalizeTarget(value: string): NormalTarget | null {
  const raw = String(value ?? "").trim();
  if (!raw || /\s/.test(raw)) return null;
  if (/^https?:\/\//i.test(raw)) {
    let hostname: string;
    try {
      hostname = new URL(raw).hostname;
    } catch {
      return null;
    }
    if (hostname.startsWith("[")) return ipv6(hostname.slice(1, -1));
    return bare(hostname);
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return null; // other schemes are not resolved
  return bare(raw);
}

const LOOPBACK_FIRST = 127 * 2 ** 24;
const LOOPBACK_LAST = LOOPBACK_FIRST + 2 ** 24 - 1;

/** Loopback and bind-any addresses never need an engagement (scope.mjs isLocal). */
export function isLocalTarget(target: NormalTarget): boolean {
  switch (target.type) {
    case "host":
      return target.host === "localhost";
    case "ipv6":
      return target.host === "::1";
    case "ipv4":
      return (
        (target.first >= LOOPBACK_FIRST && target.last <= LOOPBACK_LAST) ||
        (target.first === 0 && target.last === 0)
      );
  }
}

/**
 * Does one engagement pattern cover a normalised target? `"*"` never matches here: only the gate
 * may honour it, and only for an unrestricted engagement.
 */
export function matchNormal(target: NormalTarget, pattern: string): boolean {
  const p = String(pattern).trim().toLowerCase();
  if (!p || p === "*") return false;
  if (p.startsWith("*.")) {
    const suffix = p.slice(1);
    return target.type === "host" && SUFFIX.test(suffix) && target.host.endsWith(suffix);
  }
  const range = parseCidr(p);
  if (range)
    return target.type === "ipv4" && target.first >= range.first && target.last <= range.last;
  const ip = parseIpv4(p);
  if (ip !== null) return target.type === "ipv4" && target.first === ip && target.last === ip;
  if (target.type === "ipv6") return p.replace(/^\[(.*)\]$/, "$1") === target.host;
  return target.type === "host" && p === target.host;
}

/** Does `pattern` (exact host, "*.suffix" or IPv4 CIDR) cover `target` (host, URL, IP or CIDR)? */
export function matchTarget(target: string, pattern: string): boolean {
  const normal = normalizeTarget(target);
  return normal !== null && matchNormal(normal, pattern);
}
