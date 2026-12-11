#!/usr/bin/env node
/**
 * build-graph.mjs — deterministic knowledge-graph builder for this app.
 *
 * It is the "code mode" companion to the Understand-Anything MCP server: one
 * script produces .ua/knowledge-graph.json, which the already-wired
 * understand-anything upstream serves through the gateway (status / search /
 * explain / diff / onboard / dashboard).
 *
 * What is deterministic here: file inventory, tree-sitter structural
 * extraction (functions, imports), layers, edges, and summaries derived from
 * markdown headings, leading doc comments and hand-written overrides for the
 * gateway's core files. No LLM call, no network. Re-run at any time.
 *
 * Scope: the app's authored surface (gateway, skills, docs, site, plugins,
 * capability registry). Vendored capability repos and runtime state are
 * excluded on purpose.
 *
 * Usage: node .mcp-cli-bridge/understand/build-graph.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const SELF = fileURLToPath(import.meta.url);
const APP_ROOT = path.resolve(path.dirname(SELF), '../..');
const CAP_ROOT = path.join(APP_ROOT, '.dsh-standalone/home/capabilities/understand-anything');
const SKILL_SCRIPTS = path.join(CAP_ROOT, 'understand-anything-plugin/skills/understand');
const CORE_DIST = path.join(CAP_ROOT, 'understand-anything-plugin/packages/core/dist/index.js');
const UA_DIR = path.join(APP_ROOT, '.ua');
const TMP_DIR = path.join(UA_DIR, 'tmp');
const OUT = path.join(UA_DIR, 'knowledge-graph.json');

const LANG = {
  '.md': ['markdown', 'docs'],
  '.html': ['html', 'markup'],
  '.css': ['css', 'markup'],
  '.js': ['javascript', 'code'],
  '.mjs': ['javascript', 'code'],
  '.cjs': ['javascript', 'code'],
  '.py': ['python', 'code'],
  '.json': ['json', 'config'],
  '.yml': ['yaml', 'config'],
  '.yaml': ['yaml', 'config'],
  '.toml': ['toml', 'config'],
  '.sh': ['bash', 'script'],
};
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', 'asar-out', 'intermediate', 'tmp']);
const BRIDGE_FILES = [
  '.mcp-cli-bridge/manifest.json',
  '.mcp-cli-bridge/capability-map.json',
  '.mcp-cli-bridge/caps.mjs',
  '.mcp-cli-bridge/codemode/core.mjs',
  '.mcp-cli-bridge/codemode/server.js',
  '.mcp-cli-bridge/codemode/scope.mjs',
  '.mcp-cli-bridge/codemode/evals.mjs',
  '.mcp-cli-bridge/codemode/binbridge.mjs',
  '.mcp-cli-bridge/codemode/binaries.json',
  '.mcp-cli-bridge/understand/build-graph.mjs',
];
const ROOT_FILES = ['README.md', 'COVERAGE.md'];
const WALK_DIRS = ['docs', 'site', 'plugins'];

const OVERRIDES = {
  'README.md': {
    summary: 'Front door for the anything capability layer: 16 apps and 648 tools behind one code-mode gateway, one curated skill per app, generated configs, and a health loop. Explains routing, autonomy and how to add a capability.',
    tags: ['overview', 'capability-layer', 'code-mode', 'gateway', 'manifest'],
    complexity: 'simple',
  },
  'COVERAGE.md': {
    summary: 'Verdict table for every cloned repository: exposed as a capability, skipped with a stated reason, or explicitly not a capability. The rule is that a repo becomes an app only if it adds a callable surface the gateway does not already have.',
    tags: ['coverage', 'audit', 'verdicts', 'capabilities'],
    complexity: 'simple',
  },
  '.mcp-cli-bridge/manifest.json': {
    summary: 'Single source of truth for the gateway: upstream MCP servers (transport, command, cwd, env), wrapper tools that shell out, binary allowlists, and per-app guidance. `caps.mjs gen` renders upstreams.json, tools.json and binaries.json from this file.',
    tags: ['manifest', 'source-of-truth', 'upstreams', 'wrappers', 'config'],
    complexity: 'moderate',
  },
  '.mcp-cli-bridge/capability-map.json': {
    summary: 'Generated routing map: every wired app with its domain, skill, tool counts, entry tools, playbook and notes, plus the unwired verdicts. `caps.mjs map` rebuilds it from the live catalog so it cannot drift from what the gateway serves.',
    tags: ['capability-map', 'generated', 'routing', 'catalog'],
    complexity: 'moderate',
  },
  '.mcp-cli-bridge/caps.mjs': {
    summary: 'Manifest compiler and verifier. `gen` renders the three gateway configs, `verify` fails on drift, `map` regenerates capability-map plus every cap-* skill, `docs` writes the per-app pages, `doctor` probes upstreams, and `list`/`matrix`/`show` summarise the surface.',
    tags: ['gateway', 'compiler', 'drift-check', 'skills', 'docs'],
    complexity: 'complex',
  },
  '.mcp-cli-bridge/codemode/core.mjs': {
    summary: 'Code-mode gateway runtime. Exposes search / describe / execute / refresh / status over a cached catalog, spawns upstream MCP servers lazily over stdio, hot-reloads upstreams.json on change, gates calls through scope.mjs, and appends a call trace.',
    tags: ['code-mode', 'gateway', 'mcp-client', 'catalog', 'execution', 'scope'],
    complexity: 'complex',
  },
  '.mcp-cli-bridge/codemode/server.js': {
    summary: 'MCP stdio front for the code-mode gateway. Reloads core.mjs when its mtime changes, then forwards the five gateway tools to the shared transport.',
    tags: ['transport', 'stdio', 'mcp-server', 'hot-reload'],
    complexity: 'simple',
  },
  '.mcp-cli-bridge/codemode/scope.mjs': {
    summary: 'Scope gate for code-mode calls: classifies tool names as read or mutating and denies anything outside the configured policy, so a generated script cannot silently change the host.',
    tags: ['scope', 'policy', 'safety', 'mutations'],
    complexity: 'moderate',
  },
  '.mcp-cli-bridge/codemode/evals.mjs': {
    summary: 'Evaluation harness for the gateway: loads ranked task cases and scores tool routing and execution outcomes against the live catalog.',
    tags: ['evals', 'routing', 'quality', 'catalog'],
    complexity: 'moderate',
  },
  '.mcp-cli-bridge/codemode/binbridge.mjs': {
    summary: 'Bridge that turns the allowlisted local binaries in binaries.json into callable ops for the gateway.',
    tags: ['binaries', 'allowlist', 'bridge', 'execution'],
    complexity: 'moderate',
  },
  'docs/index.md': {
    summary: 'Documentation home: what anything is, the 16-app surface, the 648-tool count, and the reading order from quickstart to architecture.',
    tags: ['docs', 'index', 'overview'],
    complexity: 'simple',
  },
  'docs/architecture.md': {
    summary: 'How the pieces fit: manifest as source of truth, generated configs, the code-mode gateway, per-app skills, and the drift checks that keep them in sync.',
    tags: ['docs', 'architecture', 'gateway', 'manifest'],
    complexity: 'moderate',
  },
  'docs/quickstart.md': {
    summary: 'Five-minute path to a working call: start the gateway, search for a tool, describe it, then execute a short code-mode script.',
    tags: ['docs', 'quickstart', 'tutorial'],
    complexity: 'simple',
  },
  'site/index.html': {
    summary: 'Landing page for anything: hero, app grid, the code-mode explanation, and the brand palette.',
    tags: ['site', 'landing', 'html', 'marketing'],
    complexity: 'moderate',
  },
};
const SERVICE_OVERRIDES = {
  'understand-anything': 'Read-only codebase knowledge graphs: status, search, explain, diff, onboard and dashboard. This app is the first upstream that answers questions about a codebase instead of touching it.',
};

const STAMP = new Date().toISOString();
const AUTHORS = {};

function rel(p) { return p.split(path.sep).join('/'); }
function readText(abs, max = 400 * 1024) {
  try {
    const st = fs.statSync(abs);
    if (!st.isFile() || st.size > max) return null;
    return fs.readFileSync(abs, 'utf8');
  } catch { return null; }
}
function walk(absDir, acc, filter) {
  let entries;
  try { entries = fs.readdirSync(absDir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const abs = path.join(absDir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walk(abs, acc, filter);
    } else if (e.isFile()) {
      const ext = path.extname(e.name).toLowerCase();
      if (!LANG[ext]) continue;
      if (filter && !filter(abs)) continue;
      const text = readText(abs);
      if (text === null) continue;
      acc.push({ abs, rel: rel(path.relative(APP_ROOT, abs)), text, ext });
    }
  }
}

function collect() {
  const files = [];
  for (const r of ROOT_FILES) {
    const abs = path.join(APP_ROOT, r);
    const text = readText(abs);
    if (text !== null) files.push({ abs, rel: r, text, ext: path.extname(r).toLowerCase() });
  }
  for (const d of WALK_DIRS) walk(path.join(APP_ROOT, d), files);
  const skills = path.join(APP_ROOT, '.dsh-standalone/home/skills');
  let skillDirs = [];
  try { skillDirs = fs.readdirSync(skills, { withFileTypes: true }).filter(e => e.isDirectory() && (e.name.startsWith('cap-') || e.name === 'dsh-ops')); } catch {}
  for (const e of skillDirs) {
    const abs = path.join(skills, e.name, 'SKILL.md');
    const text = readText(abs);
    if (text !== null) files.push({ abs, rel: rel(path.relative(APP_ROOT, abs)), text, ext: '.md' });
  }
  for (const r of BRIDGE_FILES) {
    const abs = path.join(APP_ROOT, r);
    const text = readText(abs);
    if (text !== null) files.push({ abs, rel: r, text, ext: path.extname(r).toLowerCase() });
  }
  const seen = new Set();
  return files.filter(f => !seen.has(f.rel) && seen.add(f.rel)).sort((a, b) => a.rel.localeCompare(b.rel));
}

function firstSentence(s) {
  const m = String(s).replace(/\s+/g, ' ').trim().match(/^(.{20,}?[.!?])(\s|$)/);
  return (m ? m[1] : String(s).replace(/\s+/g, ' ').trim()).slice(0, 300);
}
function stripMd(s) {
  return String(s)
    .replace(/<!---?[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function mdSummary(text) {
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  const title = (body.match(/^#\s+(.+)$/m) || [])[1];
  const paras = body
    .split(/\n\s*\n/)
    .map(stripMd)
    .filter(p => p.length > 40 && !/^https?:/.test(p) && !/^\[!\[/.test(p));
  const lead = paras[0] || '';
  return { title: title ? stripMd(title) : '', summary: firstSentence(lead || title || 'Markdown document.') };
}
function codeSummary(text, relPath) {
  const src = text.replace(/^#![^\n]*\n/, '');
  const block = src.match(/^\s*\/\*\*?([\s\S]*?)\*\//);
  const lines = src.match(/^(?:\s*\/\/[^\n]*\n)+/);
  const hash = src.match(/^(?:#[^\n]*\n)+/);
  let raw = block ? block[1] : (lines ? lines[0] : (hash ? hash[0] : ''));
  raw = raw.replace(/^\s*\*?\s?/gm, ' ').replace(/\s+/g, ' ').trim();
  if (raw.length > 30) return firstSentence(raw);
  return null;
}
function htmlSummary(text) {
  const title = (text.match(/<title>([^<]+)<\/title>/i) || [])[1];
  const desc = (text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i) || [])[1];
  return firstSentence(desc || title || 'HTML page.');
}
function summarize(file) {
  const override = OVERRIDES[file.rel];
  if (override) return { summary: override.summary, tags: override.tags || [], complexity: override.complexity };
  if (file.ext === '.md') {
    const { summary } = mdSummary(file.text);
    return { summary: summary || 'Markdown document.', tags: [], complexity: 'simple' };
  }
  if (file.ext === '.html') return { summary: htmlSummary(file.text), tags: ['html', 'site'], complexity: 'moderate' };
  const code = codeSummary(file.text, file.rel);
  if (code) return { summary: code, tags: [], complexity: complexityFor(file.text) };
  return { summary: `${path.basename(file.rel)} — ${file.ext.slice(1)} file.`, tags: [], complexity: complexityFor(file.text) };
}
function complexityFor(text) {
  const n = text.split('\n').length;
  return n < 100 ? 'simple' : n < 350 ? 'moderate' : 'complex';
}
function autoTags(file) {
  const tags = new Set();
  const ext = file.ext.replace('.', '');
  tags.add(ext === 'mjs' ? 'javascript' : ext === 'md' ? 'markdown' : ext);
  for (const part of file.rel.split('/').slice(0, 2)) {
    if (/^[a-z0-9-]+$/.test(part) && !['lib', 'src', 'docs'].includes(part)) tags.add(part);
  }
  if (file.ext === '.md') {
    const body = file.text.replace(/^---\n[\s\S]*?\n---\n/, '');
    for (const m of body.matchAll(/^##\s+(.+)$/gm)) {
      const t = stripMd(m[1]).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
      if (t) tags.add(t.split(' ').slice(0, 3).join('-'));
      if (tags.size > 7) break;
    }
  }
  return [...tags].slice(0, 6);
}

function layerFor(node) {
  const p = node.filePath || '';
  if (p.startsWith('.mcp-cli-bridge/')) return 'layer:gateway';
  if (p.startsWith('.dsh-standalone/home/skills/')) return 'layer:playbooks';
  if (p.startsWith('site/')) return 'layer:site';
  if (p.startsWith('plugins/')) return 'layer:plugins';
  if (node.type === 'service' || node.type === 'concept') return 'layer:registry';
  return 'layer:docs';
}

function main() {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const files = collect();
  const manifest = JSON.parse(fs.readFileSync(path.join(APP_ROOT, '.mcp-cli-bridge/manifest.json'), 'utf8'));
  const gitCommitHash = execFileSync('git', ['-C', APP_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

  const batchFiles = files.map(f => {
    const [language, fileCategory] = LANG[f.ext];
    return { path: f.rel, language, sizeLines: f.text.split('\n').length, fileCategory };
  });

  const inputPath = path.join(TMP_DIR, 'extract-in.json');
  const outputPath = path.join(TMP_DIR, 'extract-out.json');
  fs.writeFileSync(inputPath, JSON.stringify({ projectRoot: APP_ROOT, batchFiles, batchImportData: {} }, null, 2));
  execFileSync(process.execPath, [path.join(SKILL_SCRIPTS, 'extract-structure.mjs'), inputPath, outputPath], { stdio: ['ignore', 'ignore', 'pipe'] });
  const extracted = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
  const results = new Map((extracted.results || []).map(r => [r.path, r]));

  const importInput = path.join(TMP_DIR, 'imports-in.json');
  const importOutput = path.join(TMP_DIR, 'imports-out.json');
  fs.writeFileSync(importInput, JSON.stringify({ projectRoot: APP_ROOT, files: batchFiles }, null, 2));
  let importMap = {};
  try {
    execFileSync(process.execPath, [path.join(SKILL_SCRIPTS, 'extract-import-map.mjs'), importInput, importOutput], { stdio: ['ignore', 'ignore', 'pipe'] });
    importMap = JSON.parse(fs.readFileSync(importOutput, 'utf8')).importMap || {};
  } catch (err) {
    process.stderr.write('warning: import map failed: ' + err.message + '\n');
  }

  const nodes = [];
  const edges = [];
  const edgeKeys = new Set();
  const addEdge = (source, target, type, weight = 0.5, description) => {
    if (!source || !target || source === target) return;
    const k = `${source}|${target}|${type}`;
    if (edgeKeys.has(k)) return;
    edgeKeys.add(k);
    edges.push({ source, target, type, direction: 'forward', weight, ...(description ? { description } : {}) });
  };

  for (const file of files) {
    const meta = summarize(file);
    const type = file.ext === '.md' || file.ext === '.html' ? 'document' : (file.ext === '.json' || file.ext === '.yml' || file.ext === '.yaml' || file.ext === '.toml' ? 'config' : 'file');
    const id = `${type}:${file.rel}`;
    const node = {
      id,
      type,
      name: file.rel.endsWith('/SKILL.md') ? file.rel.split('/').slice(-2, -1)[0] + ' skill' : path.basename(file.rel),
      filePath: file.rel,
      summary: meta.summary,
      tags: [...new Set([...(meta.tags || []), ...autoTags(file)])].slice(0, 7),
      complexity: meta.complexity || complexityFor(file.text),
    };
    nodes.push(node);

    const result = results.get(file.rel);
    const fns = (result?.functions || []).filter(f => f.name && !f.name.startsWith('_')).slice(0, 14);
    for (const fn of fns) {
      const sid = `function:${file.rel}:${fn.name}`;
      if (nodes.some(n => n.id === sid)) continue;
      nodes.push({
        id: sid,
        type: 'function',
        name: fn.name,
        filePath: file.rel,
        lineRange: [fn.startLine, fn.endLine || fn.startLine],
        summary: `${fn.name}() in ${path.basename(file.rel)} — lines ${fn.startLine}–${fn.endLine || fn.startLine}${fn.params?.length ? `, params: ${fn.params.join(', ')}` : ''}.`,
        tags: [file.ext === '.py' ? 'python' : 'javascript', 'function', ...autoTags(file).slice(0, 2)],
        complexity: (fn.endLine - fn.startLine) > 60 ? 'complex' : (fn.endLine - fn.startLine) > 20 ? 'moderate' : 'simple',
      });
      addEdge(id, sid, 'contains', 1, 'file contains symbol');
    }
  }

  const nodeIds = new Set(nodes.map(n => n.id));
  for (const [from, targets] of Object.entries(importMap)) {
    for (const to of targets || []) {
      const tid = `file:${to}`;
      if (!nodeIds.has(tid) || !nodeIds.has(`file:${from}`)) continue;
      addEdge(`file:${from}`, tid, 'imports', 0.7, 'resolved import');
    }
  }

  // Capability registry: one service node per wired upstream, plus the manifest edge.
  const guidance = manifest.guidance || {};
  const manifestId = 'config:.mcp-cli-bridge/manifest.json';
  for (const [appId, g] of Object.entries(guidance)) {
    if (!g.wired || !g.upstream) continue;
    const sid = `service:${g.upstream}`;
    if (nodeIds.has(sid)) continue;
    nodeIds.add(sid);
    nodes.push({
      id: sid,
      type: 'service',
      name: g.upstream,
      summary: SERVICE_OVERRIDES[g.upstream] || `${appId} capability — ${g.when_to_use}`,
      tags: [...new Set([g.domain, g.upstream, 'upstream', 'capability'].filter(Boolean))].slice(0, 6),
      complexity: 'moderate',
    });
    if (nodeIds.has(manifestId)) addEdge(manifestId, sid, 'configures', 0.8, 'manifest declares this upstream');
    const skillRel = `.dsh-standalone/home/skills/cap-${appId.toLowerCase()}/SKILL.md`;
    if (nodeIds.has(`document:${skillRel}`)) addEdge(`document:${skillRel}`, sid, 'documents', 0.7, 'playbook documents the capability');
  }

  const concept = (id, name, summary, tags) => {
    if (nodeIds.has(id)) return;
    nodeIds.add(id);
    nodes.push({ id, type: 'concept', name, summary, tags, complexity: 'simple' });
  };
  concept('concept:code-mode', 'Code mode', 'One execute tool instead of hundreds of schemas: the agent searches the catalog, describes one tool, then runs a short JS program that calls any upstream through codemode.call.', ['code-mode', 'gateway', 'context', 'execution']);
  concept('concept:capability', 'Capability', 'A repo becomes a capability only when it adds a callable surface: a manifest upstream entry, a generated cap-* skill, docs, and a row in the capability map. Overlap is a reason to skip.', ['capability', 'manifest', 'skill', 'coverage']);
  concept('concept:knowledge-graph', 'Knowledge graph', 'A file/function/class graph of a codebase with semantic summaries, served read-only by Understand-Anything: status, search, explain, diff, onboard and dashboard.', ['knowledge-graph', 'understand-anything', 'search', 'onboarding']);
  if (nodeIds.has('document:.dsh-standalone/home/skills/cap-routing/SKILL.md')) addEdge('concept:capability', 'document:.dsh-standalone/home/skills/cap-routing/SKILL.md', 'related', 0.6, 'routing table applies the concept');
  if (nodeIds.has('file:.mcp-cli-bridge/codemode/core.mjs')) addEdge('concept:code-mode', 'file:.mcp-cli-bridge/codemode/core.mjs', 'related', 0.6, 'runtime implements code mode');
  if (nodeIds.has('service:understand-anything')) addEdge('concept:knowledge-graph', 'service:understand-anything', 'related', 0.7, 'served by this upstream');

  // Docs mentioning concrete paths become "documents" edges.
  const targets = [...nodes].filter(n => n.filePath && n.type !== 'function');
  for (const file of files.filter(f => f.ext === '.md')) {
    const from = `document:${file.rel}`;
    if (!nodeIds.has(from)) continue;
    let count = 0;
    for (const t of targets) {
      if (t.filePath === file.rel) continue;
      const base = path.basename(t.filePath);
      const hit = file.text.includes(t.filePath) || (base.length >= 8 && file.text.includes(base));
      if (!hit) continue;
      addEdge(from, t.id, 'documents', 0.4, 'mentions the path');
      if (++count >= 8) break;
    }
  }

  const layers = [
    { id: 'layer:gateway', name: 'Gateway & code mode', description: 'Manifest, generator/verifier, and the code-mode runtime that fronts every upstream.' },
    { id: 'layer:playbooks', name: 'Agent playbooks', description: 'The cap-* skills that tell an agent when to use an app, what to call first, and the gates.' },
    { id: 'layer:docs', name: 'Documentation', description: 'README, coverage verdicts, and the guide set.' },
    { id: 'layer:site', name: 'Site', description: 'The landing page for the capability layer.' },
    { id: 'layer:plugins', name: 'Plugins', description: 'DSH plugin payloads shipped with the app.' },
    { id: 'layer:registry', name: 'Capability registry', description: 'One service node per wired upstream, plus the core concepts the app is built on.' },
  ];
  for (const layer of layers) layer.nodeIds = [];
  for (const n of nodes) {
    const lid = layerFor(n);
    const layer = layers.find(l => l.id === lid);
    if (layer) layer.nodeIds.push(n.id);
  }

  const tourSpec = [
    ['README.md', 'What anything is', 'Start with the pitch and the app/tool counts, then follow how a request is routed to a skill and a tool.'],
    ['COVERAGE.md', 'Every repo, with a verdict', 'The coverage table records why each repo became a capability or was skipped — the decision log for the whole suite.'],
    ['.mcp-cli-bridge/manifest.json', 'One source of truth', 'The manifest declares every upstream, wrapper and binary; everything else is generated from it.'],
    ['.mcp-cli-bridge/caps.mjs', 'The compiler and drift check', 'gen renders the gateway configs, verify fails when they drift, map regenerates skills, docs writes app pages.'],
    ['.mcp-cli-bridge/codemode/core.mjs', 'Code mode at runtime', 'search/describe/execute over a cached catalog with lazy stdio upstreams and a scope gate.'],
    ['.dsh-standalone/home/skills/cap-routing/SKILL.md', 'Routing to the right app', 'The generated routing table maps user phrases to an app, a skill and a first tool.'],
    ['docs/architecture.md', 'How the pieces fit', 'The architecture guide ties manifest, gateway, skills and checks together.'],
    ['site/index.html', 'The public face', 'The landing page shows the app grid and the code-mode explanation.'],
  ];
  const tour = [];
  for (const [relPath, title, description] of tourSpec) {
    const node = nodes.find(n => n.filePath === relPath);
    if (!node) continue;
    tour.push({ order: tour.length + 1, title, description, nodeIds: [node.id] });
  }
  const understanding = 'document:.dsh-standalone/home/skills/cap-understand-anything/SKILL.md';
  if (nodeIds.has(understanding)) {
    tour.push({ order: tour.length + 1, title: 'Understand the suite itself', description: 'The understand-anything playbook: query .ua/knowledge-graph.json for status, search, explain, diff, onboarding and the dashboard.', nodeIds: [understanding] });
  }

  const graph = {
    version: '1.0.0',
    kind: 'codebase',
    project: {
      name: 'anything',
      languages: ['JavaScript', 'Python', 'Markdown', 'HTML', 'CSS', 'JSON', 'YAML', 'Bash'],
      frameworks: ['DeepSeek Harness', 'Model Context Protocol', 'Node.js', 'code mode'],
      description: 'Open-source capability layer for agents: a code-mode gateway over MCP upstreams, one curated skill per app, generated configs and docs.',
      analyzedAt: STAMP,
      gitCommitHash,
    },
    nodes,
    edges,
    layers,
    tour,
  };

  fs.writeFileSync(OUT, JSON.stringify(graph, null, 2) + '\n');
  fs.writeFileSync(path.join(UA_DIR, 'config.json'), JSON.stringify({ autoUpdate: false, outputLanguage: 'en' }, null, 2) + '\n');
  fs.writeFileSync(path.join(UA_DIR, 'meta.json'), JSON.stringify({
    lastAnalyzedAt: STAMP,
    gitCommitHash,
    version: '1.0.0',
    analyzedFiles: files.length,
  }, null, 2) + '\n');

  return { graph, fileCount: files.length };
}

const { graph, fileCount } = main();

const { validateGraph } = await import(pathToFileURL(CORE_DIST).href);
const result = validateGraph(graph);
if (!result.success) {
  process.stderr.write('graph validation failed: ' + (result.fatal || 'unknown') + '\n');
  for (const issue of result.issues.filter(i => i.level === 'fatal').slice(0, 10)) process.stderr.write('- ' + issue.message + '\n');
  process.exit(1);
}
const counts = {};
for (const n of graph.nodes) counts[n.type] = (counts[n.type] || 0) + 1;
process.stdout.write(`built ${OUT}\n`);
process.stdout.write(`files=${fileCount} nodes=${graph.nodes.length} edges=${graph.edges.length} layers=${graph.layers.length} tour=${graph.tour.length}\n`);
process.stdout.write(`node types: ${Object.entries(counts).map(([k, v]) => k + ':' + v).join(', ')}\n`);
process.stdout.write(`validation: ok (${result.issues.length} auto-corrections)\n`);
fs.rmSync(TMP_DIR, { recursive: true, force: true });
