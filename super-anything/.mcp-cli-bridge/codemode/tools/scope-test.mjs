import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { strict as assert } from 'node:assert'

const DIR = mkdtempSync(join(tmpdir(), 'scope-'))
process.env.CODEMODE_ENGAGEMENTS = DIR
process.env.CODEMODE_SCOPE_AUDIT = join(DIR, 'audit.jsonl')
const { checkScope } = await import('../scope.mjs?' + Date.now())

const deny = (v, why) => assert.equal(v.allow, false, why + ' should deny: ' + JSON.stringify(v))
const allow = (v, why) => assert.equal(v.allow, true, why + ' should allow: ' + JSON.stringify(v))

// No engagement: local runs, external is refused.
allow(checkScope('binbridge', 'run_binary', { name: 'jq', args: ['--version'] }), 'local jq')
deny(checkScope('cli-bridge', 'scan_ports', { target: '8.8.8.8' }), 'scan without engagement')
deny(checkScope('webcrawl', 'web_search', { query: 'anything' }), 'search without engagement')
deny(checkScope('binbridge', 'run_binary', { name: 'nmap', args: ['-p', '22', '10.1.2.3'] }), 'nmap without engagement')

// Active engagement covering a CIDR, a host and a suffix.
writeFileSync(join(DIR, 'client-x.json'), JSON.stringify({
  id: 'client-x', approved_by: 'celos', purpose: 'authorized test',
  created_at: new Date().toISOString(), expires_at: '2999-01-01T00:00:00Z',
  targets: ['10.0.0.0/8', 'example.com', '*.corp.test'],
  allow: { targeted: true, read: true },
}))
allow(checkScope('cli-bridge', 'scan_ports', { target: '10.1.2.3' }), 'CIDR-covered scan')
deny(checkScope('cli-bridge', 'scan_ports', { target: '8.8.8.8' }), 'uncovered scan')
allow(checkScope('webcrawl', 'web_read', { url: 'https://example.com/page' }), 'covered read')
allow(checkScope('binbridge', 'run_binary', { name: 'nmap', args: ['10.9.9.9'] }), 'covered nmap')
allow(checkScope('webcrawl', 'web_read', { url: 'https://api.corp.test/x' }), 'wildcard read')

// Expired engagements are ignored.
writeFileSync(join(DIR, 'expired.json'), JSON.stringify({
  id: 'expired', targets: ['old.example'], allow: { targeted: true, read: true },
  expires_at: '2000-01-01T00:00:00Z',
}))
deny(checkScope('webcrawl', 'web_read', { url: 'https://old.example/x' }), 'expired engagement')

// Read with no target needs an explicitly unrestricted read engagement.
writeFileSync(join(DIR, 'research.json'), JSON.stringify({
  id: 'research', targets: ['*'], unrestricted: true, allow: { read: true, targeted: false },
  expires_at: '2999-01-01T00:00:00Z',
}))
allow(checkScope('webcrawl', 'web_search', { query: 'anything' }), 'unrestricted read')
deny(checkScope('cli-bridge', 'scan_ports', { target: '8.8.8.8' }), 'unrestricted engagement does not permit targeted')

console.log('scope: ok — local allow, external deny, CIDR/host/wildcard/expiry/unrestricted all enforced')
rmSync(DIR, { recursive: true, force: true })
