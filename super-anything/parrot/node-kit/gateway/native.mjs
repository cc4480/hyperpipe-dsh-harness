// native.mjs — native host tool catalog, scope gate, and argv-only runner.
// Distro-agnostic: the catalog is whatever binaries the host has installed.
// The agent calls a native tool with an argument array; the runner spawns
// the real binary (never through a shell), after the scope gate approves
// every target found in the arguments. Denials happen BEFORE spawn:
// an out-of-scope target means zero packets, and the denial is receipted.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import { sha256 } from './audit.mjs';
import { execEscape } from './exec-escape.mjs';

export const NATIVE_TIMEOUT_MS = 100_000; // harness tool-call timeout is 120s
const OUTPUT_CAP = 40_000; // Carlos's 10k-token slice rule (~4 chars/token)
const MAX_STDOUT_BYTES = 16 * 1024 * 1024;
const MAX_CONCURRENT = 4;

// Tools whose normal operation sends packets at a target. They must name at
// least one target, and a file-of-targets flag is refused because the gate
// cannot see inside the file.
const ACTIVE_TOOLS = new Set([
  'nmap', 'masscan', 'unicornscan', 'zmap', 'hping3', 'nping',
  'sqlmap', 'nikto', 'nuclei', 'ffuf', 'gobuster', 'feroxbuster', 'dirsearch',
  'wfuzz', 'dirb', 'whatweb', 'wafw00f', 'wpscan', 'joomscan', 'commix',
  'xsser', 'tplmap', 'searchsploit', 'routersploit', 'setoolkit',
  'hydra', 'medusa', 'ncrack', 'john', 'hashcat',
  'msfconsole', 'msfrpcd', 'msfvenom',
  'netexec', 'crackmapexec', 'evil-winrm', 'responder', 'bettercap', 'ettercap',
  'aircrack-ng', 'reaver', 'wash', 'bully', 'pixiewps', 'kismet',
  'dnsrecon', 'dnsenum', 'fierce', 'amass', 'subfinder', 'naabu', 'dnsx', 'httpx',
  'theharvester', 'recon-ng', 'sherlock', 'maigret', 'phoneinfoga', 'spiderfoot',
  'enum4linux', 'smbmap', 'kerbrute', 'certipy', 'ldapdomaindump',
  'psexec', 'wmiexec', 'smbexec', 'ntlmrelayx', 'secretsdump',
  'proxychains', 'chisel', 'ligolo', 'iodine', 'socat', 'nc', 'ncat', 'netcat',
  'curl', 'wget', 'ssh', 'scp', 'openssl',
]);

// Flags that read targets from a file or stdin. Refused for active tools: the
// gate cannot enumerate what is inside, so the call cannot be scoped.
//
// Long forms are unambiguous and refused for every active tool. Short forms
// collide with unrelated meanings (`curl -i` is "include headers", `curl -r`
// is "range"), so they are refused only for the tools where they mean a
// target list. Getting this wrong in the safe direction costs a retry;
// getting it wrong in the unsafe direction costs the control.
const TARGET_FILE_FLAGS_LONG = new Set([
  '--input-file', '--inputfile', '--targets-file', '--target-file',
  '--url-file', '--urls-file', '--url-list', '--list-file', '--hosts-file',
  '--domains-file', '--domain-list', '--includefile', '--excludefile',
  '--bulkfile', '--request-file', '--stdin',
]);

const TARGET_FILE_FLAGS_SHORT = {
  nmap: new Set(['-il', '-ir']),
  masscan: new Set(['-il']),
  sqlmap: new Set(['-r', '-m', '-l']),
  nuclei: new Set(['-l']),
  httpx: new Set(['-l']),
  naabu: new Set(['-l']),
  subfinder: new Set(['-dl']),
  amass: new Set(['-df']),
  dirsearch: new Set(['-l']),
  whatweb: new Set(['-i']),
  hydra: new Set(['-m']),
};

function isTargetFileFlag(flag, toolName) {
  if (TARGET_FILE_FLAGS_LONG.has(flag)) return true;
  const short = TARGET_FILE_FLAGS_SHORT[toolName];
  return Boolean(short && short.has(flag));
}

// Flags whose following word is written by the tool, never contacted.
const OUTPUT_FLAGS = new Set([
  '-on', '-ox', '-og', '-os', '-oa', '-ol', '-om', '-of', '-or',
  '--output', '--output-file', '--output-dir', '-o',
]);

const QUERY_FLAGS = new Set(['--version', '-v', '-version', '--help', '-h', '-help', '-hh']);

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const CIDR4 = /^\d{1,3}(\.\d{1,3}){3}\/\d{1,2}$/;
const IPV6 = /^(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}$/i;
const CIDR6 = /^(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}\/\d{1,3}$/i;
const HOSTNAME = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/;
const HOST_PORT = /^(\[[0-9a-f:]+\]|[a-zA-Z0-9][a-zA-Z0-9.-]*):(\d{1,5})$/i;

const KEYWORDS = {
  nmap: 'port scanner network discovery service detection os fingerprinting',
  masscan: 'fast port scanner internet-scale scanning',
  httpx: 'http probing web server fingerprinting',
  sqlmap: 'sql injection database exploitation',
  nikto: 'web server vulnerability scanner',
  gobuster: 'directory brute forcing enumeration',
  ffuf: 'web fuzzer content discovery',
  hydra: 'password brute force login cracker',
  hashcat: 'password hash cracking gpu',
  msfconsole: 'metasploit framework exploitation console',
  msfvenom: 'metasploit payload generator',
  tshark: 'packet capture network traffic analysis wireshark cli',
  'aircrack-ng': 'wireless wifi wpa cracking',
  bettercap: 'network attack mitm sniffing',
  responder: 'llmnr nbt-ns mdns poisoner credential capture',
  netexec: 'network exploitation active directory smb winrm',
  bloodhound: 'active directory attack path analysis',
  ghidra: 'reverse engineering disassembler nsa',
  gdb: 'debugger binary analysis',
  binwalk: 'firmware extraction embedded analysis',
  sherlock: 'username search osint social media',
  'recon-ng': 'reconnaissance framework osint',
  burpsuite: 'web proxy intercepting vulnerability testing',
  zaproxy: 'owasp zap web application scanner proxy',
  mitmproxy: 'intercepting http proxy mitm',
  setoolkit: 'social engineering toolkit phishing',
  'evil-winrm': 'winrm remote shell windows',
  wireshark: 'packet analyzer network traffic gui',
  exiftool: 'metadata reader exif files',
  lynis: 'security auditing system hardening scan',
  yara: 'malware pattern matching rules',
  tor: 'anonymity onion routing',
  proxychains: 'proxy chaining anonymity',
  socat: 'socket relay networking utility',
};

// GUI tools never exit on their own and hold no place in an agent surface
// until a headless story exists — same fail-closed treatment as the
// destructive class: explicit opt-in only.
const GUI_TOOLS = new Set(['burpsuite', 'zaproxy', 'wireshark', 'ghidra', 'starkiller']);

/** Safety tier shown to the model and receipted with every call. */
export function safetyTier(tool) {
  if (GUI_TOOLS.has(tool.name)) return 'gui';
  if (tool.risk === 'destructive-hint') return 'destructive';
  if (ACTIVE_TOOLS.has(tool.name)) return 'network';
  return 'local';
}

export function loadNativeCatalog(path) {
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  // v2 compact catalog: dirs + [name, dir, category, risk] rows. This is the
  // code-mode shape: no per-tool stub, no repeated path/category strings.
  if (raw && raw.v === 2 && Array.isArray(raw.tools) && Array.isArray(raw.tools[0])) {
    const dirs = raw.dirs ?? [];
    const cats = raw.categories ?? ['general'];
    return raw.tools.map(([name, di, ci, ri]) => {
      const category = cats[ci] ?? 'general';
      const risk = ri ? 'destructive-hint' : 'standard';
      const kw = KEYWORDS[name] ? ` - ${KEYWORDS[name]}` : '';
      return {
        name,
        path: `${dirs[di] ?? ''}/${name}`,
        version: '',
        category,
        risk,
        tier: safetyTier({ name, risk }),
        native: true,
        description: `${category} tool on this host${kw}`,
        inputSchema: {
          type: 'object',
          properties: { argv: { type: 'array', items: { type: 'string' } } },
          required: ['argv'],
        },
      };
    });
  }
  const list = raw.tools ?? raw.host_tools ?? [];
  return list.map((t) => {
    const category = t.category ?? 'general';
    const risk = t.risk ?? 'standard';
    const version = String(t.version ?? '').split('\n')[0].slice(0, 80);
    const kw = KEYWORDS[t.name] ? ` — ${KEYWORDS[t.name]}` : '';
    return {
      name: t.name,
      path: t.path,
      version: t.version ?? '',
      category,
      risk,
      tier: safetyTier({ name: t.name, risk }),
      native: true,
      description: `${category} tool on this host${kw}${version ? ` — ${version}` : ''}`,
      inputSchema: {
        type: 'object',
        properties: { argv: { type: 'array', items: { type: 'string' } } },
        required: ['argv'],
      },
    };
  });
}

// ---------- scope gate ----------

/** True for a token that is a filesystem path, not a target. */
function isPath(a) {
  return a.startsWith('/') || a.startsWith('./') || a.startsWith('../') || a.startsWith('~');
}

function stripBrackets(a) {
  return a.startsWith('[') && a.endsWith(']') ? a.slice(1, -1) : a;
}

function classifyTarget(a) {
  const v = stripBrackets(a);
  if (IPV4.test(v) || CIDR4.test(v) || IPV6.test(v) || CIDR6.test(v)) return v;
  const hp = HOST_PORT.exec(a);
  if (hp) {
    const host = stripBrackets(hp[1]);
    if (IPV4.test(host) || IPV6.test(host) || HOSTNAME.test(host)) return host;
  }
  // A URL names its host; the scheme and path are not targets.
  if (v.includes('://')) {
    try {
      const host = stripBrackets(new URL(v).hostname);
      if (IPV4.test(host) || IPV6.test(host) || HOSTNAME.test(host)) return host.toLowerCase();
    } catch { /* not a URL after all */ }
    return null;
  }
  if (HOSTNAME.test(v)) return v.toLowerCase().replace(/\.$/, '');
  return null;
}

/**
 * Parse argv into targets, refusing file-of-targets flags for active tools.
 * Handles `--flag=value`, bracketed IPv6, and host:port.
 * @param {string[]} argv
 * @param {string} toolName
 * @returns {{targets: string[], fileOfTargets?: string, queryOnly: boolean}}
 */
export function parseArgv(argv, toolName = '') {
  const active = ACTIVE_TOOLS.has(toolName);
  const targets = [];
  let queryOnly = argv.length === 0;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (typeof a !== 'string' || !a) continue;
    if (!QUERY_FLAGS.has(a.toLowerCase())) queryOnly = false;

    let flag = null;
    let value = a;
    if (a.startsWith('-')) {
      const eq = a.indexOf('=');
      if (eq > 0) {
        flag = a.slice(0, eq).toLowerCase();
        value = a.slice(eq + 1);
      } else {
        flag = a.toLowerCase();
      }
    }

    if (flag !== null) {
      if (active && isTargetFileFlag(flag, toolName)) return { targets, fileOfTargets: a, queryOnly: false };
      if (OUTPUT_FLAGS.has(flag)) {
        if (a.indexOf('=') < 0) i++; // skip the flag's value
        continue;
      }
      if (a.indexOf('=') < 0) continue; // bare flag
      // --flag=value: the value may still name a target.
      if (isPath(value)) continue;
      const t = classifyTarget(value);
      if (t) targets.push(t);
      continue;
    }

    if (isPath(a)) continue;
    const t = classifyTarget(a);
    if (t) targets.push(t);
  }
  return { targets: [...new Set(targets)], queryOnly };
}

/** Back-compat helper: targets only. */
export function extractTargets(argv, toolName = '') {
  return parseArgv(argv, toolName).targets;
}

function ipv4ToInt(ip) {
  return ip.split('.').reduce((acc, o) => (acc << 8) + Number(o), 0) >>> 0;
}

function inCidr(ip, cidr) {
  const [net, bits] = cidr.split('/');
  const n = Number(bits);
  if (!IPV4.test(ip) || !IPV4.test(net) || !(n >= 0 && n <= 32)) return false;
  if (n === 0) return true;
  const mask = (0xffffffff << (32 - n)) >>> 0;
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(net) & mask);
}

export function selfScope() {
  const scope = new Set(['localhost', 'localhost.localdomain', '127.0.0.1', '::1', os.hostname().toLowerCase()]);
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const i of ifaces ?? []) scope.add(i.address.toLowerCase());
  }
  return scope;
}

export function loadEngagements(file) {
  try {
    if (file && existsSync(file)) {
      const raw = JSON.parse(readFileSync(file, 'utf8'));
      const now = Date.now();
      return (raw.engagements ?? []).filter((e) => {
        if (!e || e.verified !== true || !Array.isArray(e.targets)) return false;
        if (typeof e.expires === 'string') {
          const t = Date.parse(e.expires);
          if (!Number.isFinite(t) || t <= now) return false; // expired or unparseable: fail closed
        }
        return true;
      });
    }
  } catch { /* a broken engagements file means no engagements: fail closed */ }
  return [];
}

export function targetInScope(target, engagements, self = selfScope()) {
  const t = String(target).toLowerCase().replace(/\.$/, '');
  if (self.has(t)) return { inScope: true, via: 'self' };
  for (const e of engagements) {
    for (const raw of e.targets) {
      const cand = String(raw).toLowerCase().replace(/\.$/, '');
      if (cand === t) return { inScope: true, via: `engagement ${e.id ?? '?'}` };
      if (CIDR4.test(cand) && IPV4.test(t) && inCidr(t, cand)) {
        return { inScope: true, via: `engagement ${e.id ?? '?'}` };
      }
      if (CIDR6.test(cand) && t.includes(':')) {
        const [net, bits] = cand.split('/');
        const prefix = Number(bits);
        const norm = (ip) => ip.toLowerCase().split(':');
        if (prefix === 128 && net === t) return { inScope: true, via: `engagement ${e.id ?? '?'}` };
        if (prefix === 0) return { inScope: true, via: `engagement ${e.id ?? '?'}` };
        // Conservative: only exact address matches for IPv6 CIDRs.
        if (net === t && norm(net).length === norm(t).length) {
          return { inScope: true, via: `engagement ${e.id ?? '?'}` };
        }
      }
    }
  }
  return { inScope: false, via: null };
}

// ---------- runner ----------

function capText(s) {
  const str = String(s ?? '');
  return str.length > OUTPUT_CAP
    ? str.slice(0, OUTPUT_CAP) + `\n…[truncated at ${OUTPUT_CAP} chars by the 10k-token slice rule]`
    : str;
}

/** Simple counting semaphore so a loop of scans cannot spawn unbounded children. */
class Semaphore {
  constructor(max) {
    this.max = max;
    this.active = 0;
    this.waiters = [];
  }
  async acquire() {
    if (this.active < this.max) {
      this.active++;
      return;
    }
    await new Promise((resolve) => this.waiters.push(resolve));
    this.active++;
  }
  release() {
    this.active--;
    const next = this.waiters.shift();
    if (next) next();
  }
}

const nativeSlots = new Semaphore(MAX_CONCURRENT);

// Audit P1 hardening: spawned binaries must not inherit gateway credentials.
// Credential-shaped names are stripped; tools that need auth use their own
// config files (e.g. gh's hosts.yml), not the gateway's environment.
const SECRETISH_ENV = /KEY|TOKEN|SECRET|PASSWORD|PASSWD|CREDENTIAL|SESSION|AUTH|COOKIE/i;
export function scrubToolEnv(env) {
  const out = {};
  for (const [k, v] of Object.entries(env)) {
    if (SECRETISH_ENV.test(k)) continue;
    out[k] = v;
  }
  return out;
}

/**
 * Spawn one binary with argv (no shell). On timeout the whole process group is
 * killed, so tools that fork do not survive the call.
 */
function runProcess(path, argv, timeoutMs) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(path, argv, {
        detached: true, // own process group, so a timeout can kill grandchildren
        stdio: ['ignore', 'pipe', 'pipe'],
        env: scrubToolEnv(process.env),
      });
    } catch (e) {
      return resolve({ stdout: '', stderr: '', exit_code: null, timed_out: false, spawn_error: e.code ?? String(e) });
    }
    let stdout = '';
    let stderr = '';
    let stdoutBytes = 0;
    let timedOut = false;

    const collect = (chunk, which) => {
      const text = chunk.toString('utf8');
      if (which === 'out') {
        if (stdoutBytes < MAX_STDOUT_BYTES) {
          stdout += text.slice(0, MAX_STDOUT_BYTES - stdoutBytes);
          stdoutBytes += Buffer.byteLength(text);
        }
      } else if (stderr.length < MAX_STDOUT_BYTES) {
        stderr += text;
      }
    };
    child.stdout.on('data', (c) => collect(c, 'out'));
    child.stderr.on('data', (c) => collect(c, 'err'));

    const timer = setTimeout(() => {
      timedOut = true;
      try { process.kill(-child.pid, 'SIGKILL'); } catch { /* already gone */ }
      try { child.kill('SIGKILL'); } catch { /* already gone */ }
    }, timeoutMs);

    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exit_code: null, timed_out: timedOut, spawn_error: e.code ?? String(e) });
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exit_code: typeof code === 'number' ? code : null, timed_out: timedOut, signal });
    });
  });
}

export class NativeRunner {
  constructor({ catalog, audit, engagementsFile, enableDestructive = false }) {
    this.byName = new Map(catalog.map((t) => [t.name, t]));
    this.audit = audit;
    this.engagementsFile = engagementsFile;
    this.enableDestructive = enableDestructive;
  }

  has(name) { return this.byName.has(name); }
  names() { return [...this.byName.keys()]; }

  async run(name, arg, timeoutMs = NATIVE_TIMEOUT_MS) {
    const tool = this.byName.get(name);
    if (!tool) throw new Error(`NativeToolUnknown: "${name}" is not in the native catalog`);
    const argv = Array.isArray(arg) ? arg : (Array.isArray(arg?.argv) ? arg.argv : null);
    if (!argv || argv.some((x) => typeof x !== 'string')) {
      throw new Error('NativeArgs: pass the tool arguments as an array of strings, e.g. ["--version"]');
    }
    const budget = Math.min(Math.max(Number(timeoutMs) || NATIVE_TIMEOUT_MS, 1000), 600000);
    const { targets, fileOfTargets, queryOnly } = parseArgv(argv, name);
    const engagements = loadEngagements(this.engagementsFile);
    const self = selfScope();
    const decisions = targets.map((t) => ({ target: t, ...targetInScope(t, engagements, self) }));
    const base = {
      event: 'native_call', tool: name, binary: tool.path, category: tool.category, risk: tool.risk,
      tier: tool.tier ?? safetyTier(tool),
      argv_sha256: sha256(JSON.stringify(argv)), argc: argv.length, targets: decisions,
    };

    // Exec-escape gate (audit P1): refuse arguments that turn an allowed
    // binary into arbitrary code execution, before any spawn. Local args
    // carry no target, so the engagement gate below would wave them through.
    const escape = execEscape(name, { args: argv });
    if (escape) {
      this.audit.append({ ...base, phase: 'deny', gate: 'deny', reason: 'exec-escape: ' + escape });
      throw new Error(`ScopeGate: refused: ${escape}. Nothing was run.`);
    }

    if ((tool.risk === 'destructive-hint' || GUI_TOOLS.has(name)) && !this.enableDestructive) {
      const kind = GUI_TOOLS.has(name) ? 'GUI-class' : 'destructive-class';
      this.audit.append({ ...base, phase: 'deny', gate: 'deny', reason: `${kind} tool; opt-in not enabled` });
      throw new Error(`ScopeGate: "${name}" is a ${kind} tool and is not enabled on this gateway. Nothing was run.`);
    }

    if (fileOfTargets) {
      this.audit.append({ ...base, phase: 'deny', gate: 'deny', reason: `file-of-targets flag ${fileOfTargets}` });
      throw new Error(
        `ScopeGate: "${fileOfTargets}" reads targets from a file, which the scope gate cannot verify. ` +
        'Name each target explicitly. Nothing was run.',
      );
    }

    const denied = decisions.filter((d) => !d.inScope);
    if (denied.length) {
      this.audit.append({
        ...base, phase: 'deny', gate: 'deny', reason: 'target out of scope',
        denied: denied.map((d) => d.target),
      });
      throw new Error(
        `ScopeGate: target(s) out of scope: ${denied.map((d) => d.target).join(', ')}. ` +
        'A verified engagement naming the target is required. Nothing was run — zero packets sent.',
      );
    }

    if (ACTIVE_TOOLS.has(name) && targets.length === 0 && !queryOnly) {
      this.audit.append({ ...base, phase: 'deny', gate: 'deny', reason: 'active tool with no verifiable target' });
      throw new Error(
        `ScopeGate: "${name}" is an active tool and named no target, so scope cannot be verified. ` +
        'Nothing was run — zero packets sent.',
      );
    }

    if (!existsSync(tool.path)) {
      this.audit.append({ ...base, phase: 'deny', gate: 'deny', error: `binary missing at ${tool.path}` });
      throw new Error(`NativeToolMissing: ${tool.path} is not present on this host`);
    }

    // Receipt the intent BEFORE the process starts: a crash mid-call must still
    // leave evidence that the call was authorized and launched.
    const start = this.audit.append({ ...base, phase: 'start', gate: 'allow' });
    const started = Date.now();

    await nativeSlots.acquire();
    let r;
    try {
      r = await runProcess(tool.path, argv, budget);
    } finally {
      nativeSlots.release();
    }

    const out = capText(r.stdout);
    const err = capText(r.stderr);
    this.audit.append({
      ...base, phase: 'end', start_seq: start.seq, gate: 'allow',
      exit_code: r.exit_code, timed_out: r.timed_out,
      duration_ms: Date.now() - started, result_sha256: sha256(out + '\n' + err),
    });
    if (r.spawn_error) throw new Error(`NativeSpawn: ${name} failed to start (${r.spawn_error})`);
    return { stdout: out, stderr: err, exit_code: r.exit_code, ...(r.timed_out ? { timed_out: true } : {}) };
  }
}
