// audit.mjs — hash-chained audit log (MCP3-style receipts).
// Every entry carries the previous entry's hash; each entry's own hash
// covers its full body, so any later edit or deletion breaks the chain.
//
// The chain is fail-closed: an unreadable final entry refuses further
// appends rather than silently starting a new chain inside the same file.
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function sha256(s) {
  return createHash('sha256').update(s).digest('hex');
}

export class AuditChain {
  constructor(path) {
    this.path = path;
    this.seq = 0;
    this.prev = 'GENESIS';
    if (!existsSync(path)) return;
    const lines = readFileSync(path, 'utf8').split('\n').filter((l) => l.trim());
    if (!lines.length) return;
    let last;
    try {
      last = JSON.parse(lines[lines.length - 1]);
    } catch {
      throw new Error(
        `audit log ${path} ends with an unreadable entry; refusing to append ` +
        '(appending would leave a chain no verifier can interpret). Repair or rotate the log first.',
      );
    }
    if (typeof last.seq !== 'number' || typeof last.hash !== 'string' || typeof last.prev !== 'string') {
      throw new Error(`audit log ${path} ends with a non-chained entry; refusing to append`);
    }
    this.seq = last.seq;
    this.prev = last.hash;
  }

  append(entry) {
    const body = { seq: ++this.seq, ts: new Date().toISOString(), prev: this.prev, ...entry };
    const hash = sha256(JSON.stringify(body));
    const full = { ...body, hash };
    // mode 0o600 applies when the file is created; an existing file keeps its mode.
    appendFileSync(this.path, JSON.stringify(full) + '\n', { encoding: 'utf8', mode: 0o600 });
    this.prev = hash;
    return full;
  }
}

/**
 * Verify a chained log file. Strict: every line must be a chained entry with
 * the next sequence number and the previous hash. Any gap, reorder, edit or
 * unparseable line fails verification.
 * @returns {{ok: boolean, entries: number, head?: string, badSeq?: number, why?: string}}
 */
export function verifyChain(path) {
  const lines = readFileSync(path, 'utf8').split('\n').filter((l) => l.trim());
  let prev = 'GENESIS';
  let expectedSeq = 1;
  let chained = 0;
  for (const line of lines) {
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      return { ok: false, entries: chained, badSeq: expectedSeq, why: 'unparseable entry' };
    }
    if (typeof e.hash !== 'string' || typeof e.prev !== 'string' || typeof e.seq !== 'number') {
      return { ok: false, entries: chained, badSeq: expectedSeq, why: 'not a chained entry' };
    }
    if (e.seq !== expectedSeq) {
      return { ok: false, entries: chained, badSeq: e.seq, why: `sequence gap: expected ${expectedSeq}` };
    }
    if (e.prev !== prev) {
      return { ok: false, entries: chained, badSeq: e.seq, why: 'prev mismatch' };
    }
    const { hash, ...body } = e;
    if (sha256(JSON.stringify(body)) !== hash) {
      return { ok: false, entries: chained, badSeq: e.seq, why: 'hash mismatch' };
    }
    prev = hash;
    expectedSeq++;
    chained++;
  }
  return { ok: true, entries: chained, head: prev };
}

// CLI: node audit.mjs verify <audit.log>
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd !== 'verify' || !file) {
    console.error('usage: node audit.mjs verify <audit.log>');
    process.exit(2);
  }
  const result = verifyChain(file);
  console.log(JSON.stringify(result));
  process.exit(result.ok ? 0 : 1);
}
