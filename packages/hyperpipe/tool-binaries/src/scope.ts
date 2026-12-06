/**
 * Target scope gate for network binaries: every host an argv names must be this
 * machine or a configured allowed target.
 * @module @deepseek-ai/dsh-tool-binaries/scope
 */

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/\d{1,2})?(?::\d+)?$/
const HOSTNAME = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?::\d+)?$/i
const FILE_SUFFIX = new RegExp(
  '\\.(?:txt|json|ya?ml|xml|csv|html?|js|ts|py|sh|conf|cfg|ini|log|md|' +
    'apk|dex|jar|zip|gz|zst|tar|png|jpe?g|gif|webp|mp[34]|mkv|wav|pdf|' +
    'docx?|xlsx?|pptx?|odt)$',
  'i',
)

/**
 * Hosts an argv names: URL hosts, IPv4 addresses or ranges, and bare hostnames.
 * Option names and values that look like file names are skipped.
 * @param argv - the argument array passed to the binary.
 * @returns lower-case host strings, without port or CIDR suffix.
 */
export function targetsOf(argv: readonly string[]): string[] {
  const found = new Set<string>()
  for (const raw of argv) {
    // `--url=https://x` and `-u https://x` both reach the value.
    const value = raw.startsWith('-') && raw.includes('=') ? raw.slice(raw.indexOf('=') + 1) : raw
    if (value.startsWith('-')) continue
    for (const part of value.split(',')) {
      const token = part.trim()
      if (token.length === 0) continue
      if (/^[a-z][a-z0-9+.-]*:\/\//i.test(token)) {
        try {
          found.add(new URL(token).hostname.replace(/^\[|\]$/g, '').toLowerCase())
        } catch (error: unknown) {
          // An unparsable URL names no host the gate can check; the binary rejects it itself.
          void error
        }
        continue
      }
      if (IPV4.test(token)) {
        found.add(token.replace(/[/:].*$/, ''))
        continue
      }
      if (HOSTNAME.test(token) && !FILE_SUFFIX.test(token)) found.add(token.replace(/:\d+$/, '').toLowerCase())
    }
  }
  return [...found]
}

/**
 * True when a host is this machine.
 * @param host - a lower-case host or address.
 * @returns whether the host is a loopback name or address.
 */
export function isLocalHost(host: string): boolean {
  return host === 'localhost' || host.endsWith('.localhost') || host === '::1' || /^127\./.test(host) || host === '0.0.0.0'
}

/**
 * True when a host is local or covered by an allowed target (exact host, or a
 * `.example.com` suffix entry covering its subdomains).
 * @param host - a lower-case host or address.
 * @param allowed - configured allowed targets.
 * @returns whether the gate admits the host.
 */
export function hostAllowed(host: string, allowed: readonly string[]): boolean {
  if (isLocalHost(host)) return true
  return allowed.some((entry) => {
    const rule = entry.toLowerCase()
    return rule.startsWith('.') ? host.endsWith(rule) || host === rule.slice(1) : host === rule
  })
}

/**
 * Hosts in an argv the gate refuses.
 * @param argv - the argument array.
 * @param allowed - configured allowed targets.
 * @returns the refused hosts; empty when every named host is admitted.
 */
export function deniedTargets(argv: readonly string[], allowed: readonly string[]): string[] {
  return targetsOf(argv).filter(host => !hostAllowed(host, allowed))
}
