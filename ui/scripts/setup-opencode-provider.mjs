#!/usr/bin/env node
// Set up (or repair) the OpenCode free-model provider on the running harness
// through its RPC bridge, then verify routing with a throwaway session.
//
// The harness is reached at http://127.0.0.1:7777 (RPC via the app bridge at
// http://127.0.0.1:3456/api/harness/rpc). The OpenCode credential is read from
// the local OpenCode store and is NEVER printed: every output line goes through
// redact() and only presence/source/expiry are reported.
//
// Usage:
//   node setup-opencode-provider.mjs            # dry-run (default): inspect + print the plan
//   node setup-opencode-provider.mjs --apply    # mutate, then verify with a throwaway session
//
// Options:
//   --apply            perform settings/mutate + credentials/set and verify
//   --dry-run          explicit dry-run (default)
//   --no-network       do not query the OpenCode /models endpoint for metadata
//   --keep-session     do not archive the throwaway session
//   --dsh-home <path>  harness home holding the profiles (default $DSH_HOME or ~/.dsh)
//   --studio-profile <name>  profile the Studio SDK child runs (default studio)
//   --skip-studio-profile    only configure the running harness, not the profile file
//   --rpc <url>        RPC bridge URL (default http://127.0.0.1:3456/api/harness/rpc)
//   --timeout <ms>     per-RPC timeout (default 30000)
//   --wait-ms <ms>     how long to wait for the throwaway reply (default 60000)
//   --help             show this help

import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PROVIDER_ID = 'opencode';
const PROVIDER_NAME = 'OpenCode Free';
const SETTINGS_NS = 'llm-pi-ai';
const CREDENTIAL_REF = 'OPENCODE_API_KEY';
const BASE_URL = 'https://opencode.ai/inference/openai/v1';
const API_PROTOCOL = 'openai-completions';
const DEFAULT_RPC = 'http://127.0.0.1:3456/api/harness/rpc';
const DEFAULT_CONTEXT_WINDOW = 200_000;
const DEFAULT_MAX_TOKENS = 32_000;
const CONFLICT_CODE = 'settings/conflict';

// The free OpenCode model ids the Studio exposes (ui/src/lib/llm-config.ts).
// Keys are the ids as the inference endpoint expects them (bare, no provider
// prefix - the endpoint rejects "opencode/<id>" with "Model is unavailable").
const FREE_MODELS = [
  'subq-savant-1.4-free',
  'tinsel-alpha-free',
  'seaglass-alpha-free',
  'tidepool-alpha-free',
  'hy4-flash-free',
  'iceman-free',
  'flint-40b-free',
  'deepseek-v4.1-flash-free',
  'nemotron-3.5-super-vl-free',
  'mimo-v2.6-flash-free',
  'nemotron-3.5-lightning-free',
  'big-pickle',
];
const VERIFY_MODEL = 'deepseek-v4.1-flash-free';

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const argv = process.argv.slice(2);
function argValue(name) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === name && i + 1 < argv.length) return argv[i + 1];
    if (argv[i].startsWith(name + '=')) return argv[i].slice(name.length + 1);
  }
  return undefined;
}

if (argv.includes('--help') || argv.includes('-h')) {
  const text = readFileSync(new URL(import.meta.url), 'utf8');
  console.log(text.split('\n').slice(1, 24).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}

const APPLY = argv.includes('--apply');
const NO_NETWORK = argv.includes('--no-network');
const KEEP_SESSION = argv.includes('--keep-session');
const RPC_URL = argValue('--rpc') ?? process.env.HARNESS_RPC_URL ?? DEFAULT_RPC;
const RPC_TIMEOUT_MS = Number(argValue('--timeout') ?? 30_000);
const WAIT_MS = Number(argValue('--wait-ms') ?? 60_000);
const DSH_HOME = argValue('--dsh-home') ?? process.env.DSH_HOME ?? join(homedir(), '.dsh');
const STUDIO_PROFILE = argValue('--studio-profile') ?? process.env.STUDIO_DSH_PROFILE ?? 'studio';
const SKIP_STUDIO_PROFILE = argv.includes('--skip-studio-profile');

// ---------------------------------------------------------------------------
// Secret handling: the key lives in memory only and every output is redacted.
// ---------------------------------------------------------------------------

let secret = '';

function redact(input) {
  let out = String(input ?? '');
  if (secret) out = out.split(secret).join('[REDACTED]');
  return out;
}

function say(line = '') {
  console.log(redact(line));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------------------
// RPC bridge
// ---------------------------------------------------------------------------

class RpcError extends Error {
  constructor(method, error) {
    super(`${method}: ${error?.code ?? 'error'}${error?.message ? ` - ${error.message}` : ''}`);
    this.method = method;
    this.code = error?.code;
    this.details = error?.details;
  }
}

async function rpc(method, args = {}) {
  let response;
  try {
    response = await fetch(RPC_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ method, args }),
      signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(`cannot reach the RPC bridge at ${RPC_URL}: ${error?.message ?? error}`);
  }
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(`${method}: HTTP ${response.status} with a non-JSON body`);
  }
  if (!body.ok) throw new RpcError(method, body.error);
  return body.value;
}

// ---------------------------------------------------------------------------
// Local OpenCode credential (value stays in memory)
// ---------------------------------------------------------------------------

function parseCredential(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return { key: undefined, parsed: undefined };
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const key = parsed.access || parsed.apiKey || parsed.api_key || parsed.key || parsed.token;
      return { key: key ? String(key) : undefined, parsed };
    }
  } catch {
    // not JSON: a raw token
  }
  return { key: raw, parsed: undefined };
}

/** Read the OpenCode credential from the local OpenCode store (never printed). */
function readLocalOpenCodeKey() {
  const dbPath = process.env.OPENCODE_DB || join(homedir(), '.local/share/opencode/opencode.db');
  if (existsSync(dbPath)) {
    try {
      const db = new DatabaseSync(dbPath, { readOnly: true });
      try {
        const row = db
          .prepare(
            "SELECT value FROM credential WHERE integration_id = 'opencode' AND active = 1 ORDER BY time_updated DESC LIMIT 1",
          )
          .get();
        const { key, parsed } = parseCredential(row?.value);
        if (key) {
          return {
            key,
            source: `${dbPath} (credential table, integration "opencode")`,
            expires: typeof parsed?.expires === 'number' ? parsed.expires : undefined,
          };
        }
      } finally {
        db.close();
      }
    } catch {
      // fall through to service.json
    }
  }

  const servicePath = join(homedir(), '.config/opencode/service.json');
  if (existsSync(servicePath)) {
    try {
      const parsed = JSON.parse(readFileSync(servicePath, 'utf8'));
      const { key } = parseCredential(parsed.password || parsed.apiKey || parsed.key || parsed.token);
      if (key) return { key, source: servicePath };
    } catch {
      // ignore
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Model metadata from the inference endpoint (best effort)
// ---------------------------------------------------------------------------

async function fetchModelMetadata(key) {
  if (!key || NO_NETWORK) return new Map();
  try {
    const response = await fetch(`${BASE_URL}/models`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return new Map();
    const body = await response.json();
    return new Map((body?.data ?? []).map((model) => [model.id, model]));
  } catch {
    return new Map();
  }
}

function modelEntry(id, meta) {
  const entry = { id };
  if (meta?.name) entry.name = meta.name;
  const context = meta?.limit?.context;
  const output = meta?.limit?.output;
  entry.contextWindow = Number.isInteger(context) && context > 0 ? context : DEFAULT_CONTEXT_WINDOW;
  entry.maxTokens = Number.isInteger(output) && output > 0 ? output : DEFAULT_MAX_TOKENS;
  const modifiers = meta?.modalities?.input ?? [];
  const input = ['text'];
  if (modifiers.some((m) => String(m).startsWith('image/'))) input.push('image');
  entry.input = input;
  return entry;
}

// ---------------------------------------------------------------------------
// Catalog analysis
// ---------------------------------------------------------------------------

function catalogGroups(catalog) {
  return (catalog?.groups ?? []).map((group) => ({
    id: group.id,
    name: group.name,
    modelIds: (group.models ?? []).map((model) => model.id),
  }));
}

function summarizeCatalog(catalog) {
  const groups = catalogGroups(catalog);
  const failures = (catalog?.failures ?? []).map((f) => `  ${f.id} (${f.name}): FAILED - ${f.message}`);
  const lines = groups.map((g) => `  ${g.id} (${g.name}): ${g.modelIds.length} model(s)`);
  if (!lines.length && !failures.length) return '  (no providers)';
  return [...lines, ...failures].join('\n');
}

/**
 * Decide whether the opencode provider is missing, incomplete or misrouted.
 * A free model id that shows up under another provider (bare or prefixed) is
 * the misrouting symptom that sends the request to DeepSeek.
 */
function analyzeCatalog(catalog) {
  const groups = catalogGroups(catalog);
  const group = groups.find((g) => g.id === PROVIDER_ID);
  const present = new Set(group?.modelIds ?? []);
  const missing = FREE_MODELS.filter((id) => !present.has(id));
  const wrongForm = [...present].filter((id) => id.startsWith(`${PROVIDER_ID}/`));

  const misrouted = [];
  for (const other of groups) {
    if (other.id === PROVIDER_ID) continue;
    for (const modelId of other.modelIds) {
      const hit = FREE_MODELS.find(
        (id) => modelId === id || modelId === `${PROVIDER_ID}/${id}` || modelId.endsWith(`/${id}`),
      );
      if (hit) misrouted.push({ model: modelId, under: other.id });
    }
  }

  const declared = Boolean(group);
  return {
    declared,
    present,
    missing,
    wrongForm,
    misrouted,
    ok: declared && missing.length === 0 && wrongForm.length === 0 && misrouted.length === 0,
  };
}

// ---------------------------------------------------------------------------
// Provider profile
// ---------------------------------------------------------------------------

function buildModels(existingProfile, metadata) {
  const byId = new Map();
  for (const model of existingProfile?.models ?? []) {
    if (typeof model?.id !== 'string') continue;
    // Drop stale "opencode/<free-id>" entries: the endpoint wants bare ids.
    if (model.id.startsWith(`${PROVIDER_ID}/`) && FREE_MODELS.includes(model.id.slice(PROVIDER_ID.length + 1))) continue;
    byId.set(model.id, model);
  }
  for (const id of FREE_MODELS) {
    byId.set(id, { ...(byId.get(id) ?? {}), ...modelEntry(id, metadata.get(id)) });
  }
  return [...byId.values()];
}

function buildProfile(existingProfile, metadata) {
  return {
    ...(existingProfile ?? {}),
    displayName: existingProfile?.displayName || PROVIDER_NAME,
    api: API_PROTOCOL,
    baseURL: BASE_URL,
    apiKeyEnv: CREDENTIAL_REF,
    defaultContextWindow: existingProfile?.defaultContextWindow ?? DEFAULT_CONTEXT_WINDOW,
    defaultMaxTokens: existingProfile?.defaultMaxTokens ?? DEFAULT_MAX_TOKENS,
    models: buildModels(existingProfile, metadata),
  };
}

function summarizeProfile(profile) {
  const models = (profile.models ?? []).map((m) => m.id);
  return [
    `  displayName: ${profile.displayName}`,
    `  api: ${profile.api}`,
    `  baseURL: ${profile.baseURL}`,
    `  apiKeyEnv: ${profile.apiKeyEnv}`,
    `  defaultContextWindow: ${profile.defaultContextWindow}`,
    `  defaultMaxTokens: ${profile.defaultMaxTokens}`,
    `  models (${models.length}): ${models.join(', ')}`,
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Studio profile document
//
// Harness settings are PER PROFILE: the Models page writes the running web
// profile, while the Studio SDK child runs its own profile (default "studio").
// The provider must be declared there too, or the SDK child refuses the route
// with 'no adapter registered for provider "opencode"'.
// ---------------------------------------------------------------------------

const isPlainObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

function yamlScalar(value) {
  if (value === null) return 'null';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(String(value));
}

/** Minimal YAML emitter for the JSON-shaped provider profile (strings quoted). */
function yamlLines(value, indent) {
  const pad = ' '.repeat(indent);
  if (Array.isArray(value)) {
    if (!value.length) return [`${pad}[]`];
    const lines = [];
    for (const item of value) {
      if (isPlainObject(item) || Array.isArray(item)) {
        const sub = yamlLines(item, indent + 2);
        lines.push(`${pad}- ${sub[0].slice(indent + 2)}`);
        lines.push(...sub.slice(1));
      } else {
        lines.push(`${pad}- ${yamlScalar(item)}`);
      }
    }
    return lines;
  }
  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    if (!entries.length) return [`${pad}{}`];
    const lines = [];
    for (const [key, child] of entries) {
      const k = /^[A-Za-z0-9_.-]+$/.test(key) ? key : JSON.stringify(key);
      if (isPlainObject(child) || Array.isArray(child)) {
        lines.push(`${pad}${k}:`);
        lines.push(...yamlLines(child, indent + 2));
      } else {
        lines.push(`${pad}${k}: ${yamlScalar(child)}`);
      }
    }
    return lines;
  }
  return [`${pad}${yamlScalar(value)}`];
}

/** End of a `key:` block whose children sit at indent > `indent`. */
function childBlockEnd(lines, start, end, indent) {
  for (let i = start + 1; i < end; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.length - line.trimStart().length <= indent) return i;
  }
  return end;
}

/**
 * Insert or replace `providers.opencode` inside the profile's llm-pi-ai
 * entry. Text-level on purpose: the file is hand-maintained YAML and every
 * other line must survive byte for byte.
 */
function upsertStudioProvider(text, profile) {
  const lines = text.split('\n');
  const desired = yamlLines({ [PROVIDER_ID]: profile }, 6);
  const anchor = lines.findIndex((l) => /^- id:\s*llm-pi-ai\s*$/.test(l));
  if (anchor === -1) {
    const entry = [
      '- id: llm-pi-ai',
      "  name: '@deepseek-ai/dsh-llm-pi-ai'",
      '  config:',
      '    providers:',
      ...desired,
    ];
    const base = text.replace(/\s*$/, '');
    return { text: `${base}${base ? '\n' : ''}${entry.join('\n')}\n`, action: 'append' };
  }

  let end = lines.length;
  for (let i = anchor + 1; i < lines.length; i++) {
    if (/^- /.test(lines[i])) {
      end = i;
      break;
    }
  }
  const providersAt = lines.findIndex(
    (l, i) => i > anchor && i < end && /^    providers:\s*$/.test(l),
  );
  if (providersAt === -1) {
    const configAt = lines.findIndex((l, i) => i > anchor && i < end && /^  config:\s*$/.test(l));
    const insertAt = configAt === -1 ? anchor + 1 : configAt + 1;
    const block = configAt === -1 ? ['  config:', '    providers:', ...desired] : ['    providers:', ...desired];
    lines.splice(insertAt, 0, ...block);
    return { text: lines.join('\n'), action: 'insert' };
  }

  let opencodeAt = -1;
  for (let i = providersAt + 1; i < end; i++) {
    if (/^      opencode:\s*$/.test(lines[i])) {
      opencodeAt = i;
      break;
    }
  }
  if (opencodeAt === -1) {
    lines.splice(providersAt + 1, 0, ...desired);
    return { text: lines.join('\n'), action: 'insert' };
  }
  const blockEnd = childBlockEnd(lines, opencodeAt, end, 6);
  const current = lines.slice(opencodeAt, blockEnd).join('\n').replace(/\s+$/, '');
  if (current === desired.join('\n')) return { text, action: 'none' };
  lines.splice(opencodeAt, blockEnd - opencodeAt, ...desired, '');
  return { text: lines.join('\n'), action: 'replace' };
}

// ---------------------------------------------------------------------------
// Throwaway session
// ---------------------------------------------------------------------------

function requestId() {
  return `setup-opencode-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Fold session/page records into assistant text and error lines. */
function foldRecords(records) {
  let text = '';
  const errors = [];
  const eventTypes = new Set();
  for (const record of records ?? []) {
    const event = record?.event;
    if (!event) continue;
    eventTypes.add(String(event.type));
    if (event.type === 'assistant/attempt') {
      for (const chunk of event.data?.stream ?? []) {
        const c = chunk?.chunk;
        if (c?.type === 'text-delta') text += c.text;
        else if (c?.type === 'finish' && c.reason?.kind === 'error') {
          errors.push(c.reason.failure?.message ?? JSON.stringify(c.reason));
        }
      }
    }
    if (/error/i.test(String(event.type))) {
      const data = event.data ?? {};
      errors.push(data.message ?? data.error?.message ?? JSON.stringify(data).slice(0, 400));
    }
  }
  return { text: text.trim(), errors, eventTypes: [...eventTypes] };
}

function classifyOutcome(text, errors) {
  if (text) return { verdict: 'PASS', detail: text };
  const message = errors.join('; ');
  if (/Insufficient Balance/i.test(message)) {
    return { verdict: 'FAIL: routed to DeepSeek (Insufficient Balance)', detail: message };
  }
  if (/FreeUsageLimitError|Free usage limit|rate.?limit/i.test(message)) {
    return { verdict: 'ROUTED OK: upstream free-tier rate limit', detail: message };
  }
  if (/unauthor|invalid.*(api.?key|token)|401/i.test(message)) {
    return { verdict: 'FAIL: credential rejected', detail: message };
  }
  return { verdict: 'ERROR', detail: message || '(no reply captured)' };
}

async function verifyWithSession(provider, modelId) {
  const created = await rpc('session/create', { request: {} });
  const sessionId = created?.sessionId;
  if (!sessionId) throw new Error('session/create returned no sessionId');
  say(`session/create -> ${sessionId}`);

  try {
    const selection = await rpc('session/selectModel', { request: { sessionId, provider, model: modelId } });
    say(`session/selectModel ${provider}/${modelId} -> ok${selection ? ` (${JSON.stringify(selection).slice(0, 160)})` : ''}`);

    const prompted = await rpc('session/prompt', {
      request: {
        requestId: requestId(),
        sessionId,
        mode: 'queue',
        content: [{ type: 'text', text: 'Reply with exactly: ok' }],
      },
    });
    say(`session/prompt -> ok${prompted ? ` (${JSON.stringify(prompted).slice(0, 160)})` : ''}`);

    const deadline = Date.now() + WAIT_MS;
    let folded = { text: '', errors: [], eventTypes: [] };
    while (Date.now() < deadline) {
      const page = await rpc('session/page', {
        request: { address: { kind: 'session', sessionId }, maxMessages: 100 },
      });
      folded = foldRecords(page?.records);
      if (folded.text || folded.errors.length) break;
      await sleep(2000);
    }

    const { verdict, detail } = classifyOutcome(folded.text, folded.errors);
    say(`event types seen: ${folded.eventTypes.join(', ') || '(none)'}`);
    say(`reply/error: ${detail}`);
    return { sessionId, verdict, detail, ok: verdict === 'PASS' || verdict.startsWith('ROUTED OK') };
  } finally {
    if (!KEEP_SESSION) {
      try {
        await rpc('workspace/archiveSession', { request: { sessionId, stopActivity: true } });
        say(`workspace/archiveSession ${sessionId} -> archived`);
      } catch (error) {
        say(`workspace/archiveSession ${sessionId} -> FAILED: ${error?.message ?? error}`);
      }
    } else {
      say(`keeping throwaway session ${sessionId} (--keep-session)`);
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  say(`RPC bridge: ${RPC_URL}`);
  say(`Mode: ${APPLY ? 'APPLY' : 'DRY-RUN (pass --apply to mutate)'}`);

  // 1. Read-only inspection -------------------------------------------------
  const catalogBefore = await rpc('models/catalog');
  const describe = await rpc('settings/describe');
  const settingsNs = (describe?.namespaces ?? []).find((ns) => ns.ns === SETTINGS_NS);
  if (!settingsNs) throw new Error(`settings namespace "${SETTINGS_NS}" not found in settings/describe`);

  const providers = await rpc('llm/listProviders');
  const configurable = await rpc('llm/listConfigurableProviders');
  const opencodeConfigurable = (configurable ?? []).find((p) => p.provider === PROVIDER_ID);
  const credentials = await rpc('credentials/describe', { refs: [CREDENTIAL_REF, 'DEEPSEEK_API_KEY'] });

  const local = readLocalOpenCodeKey();
  if (local?.key) secret = local.key;

  const before = analyzeCatalog(catalogBefore);
  const existingProfile = settingsNs.value?.providers?.[PROVIDER_ID];

  say('');
  say('== 1. Harness state (before) ==');
  say(`provider map:\n${summarizeCatalog(catalogBefore)}`);
  say(`llm/listProviders: ${(providers ?? []).map((p) => `${p.id} (${p.name})`).join(', ')}`);
  say(
    `opencode is configurable: ${opencodeConfigurable ? `yes - settings ${opencodeConfigurable.settingsNs}.${opencodeConfigurable.settingsPath.join('.')}, env ${opencodeConfigurable.nativeAuth?.env?.join('|') ?? '-'}` : 'no'}`,
  );
  say(`opencode provider in catalog: ${before.declared ? 'YES' : 'NO'}`);
  if (before.declared) {
    say(`  opencode models: ${[...before.present].join(', ')}`);
    say(`  missing free models: ${before.missing.length ? before.missing.join(', ') : '(none)'}`);
    say(`  prefixed (wrong-form) ids: ${before.wrongForm.length ? before.wrongForm.join(', ') : '(none)'}`);
  }
  say(
    `  misrouted free models: ${
      before.misrouted.length ? before.misrouted.map((m) => `${m.model} under ${m.under}`).join(', ') : '(none)'
    }`,
  );
  say(`credential ${CREDENTIAL_REF}: configured=${credentials?.[CREDENTIAL_REF]?.configured === true}`);
  say(`credential DEEPSEEK_API_KEY: configured=${credentials?.DEEPSEEK_API_KEY?.configured === true}`);
  const profilePatchPath = join(DSH_HOME, 'profiles', STUDIO_PROFILE, 'cordis.patch.yml');
  const profilePatchExists = existsSync(profilePatchPath);
  say(
    `studio profile: ${
      SKIP_STUDIO_PROFILE
        ? 'skipped (--skip-studio-profile)'
        : profilePatchExists
          ? profilePatchPath
          : `${profilePatchPath} (NOT FOUND)`
    }`,
  );
  say(
    local
      ? `local OpenCode credential: found in ${local.source}${local.expires ? `, expires ${new Date(local.expires).toISOString()}` : ''} (value redacted)`
      : 'local OpenCode credential: NOT FOUND (~/.local/share/opencode/opencode.db integration "opencode", ~/.config/opencode/service.json)',
  );

  // 2. Decide --------------------------------------------------------------
  const credentialConfigured = credentials?.[CREDENTIAL_REF]?.configured === true;
  const providerFailure = (catalogBefore?.failures ?? []).find((f) => f.id === PROVIDER_ID);
  const credentialSuspect = Boolean(providerFailure && /credential|API key|OPENCODE_API_KEY/i.test(providerFailure.message ?? ''));
  const needsProvider = !before.ok;
  const needsCredential = Boolean(local?.key) && (!credentialConfigured || credentialSuspect);

  say('');
  say('== 2. Decision ==');
  say(`provider needs add/fix: ${needsProvider ? 'YES' : 'NO'}${before.ok ? '' : ` (${!before.declared && !providerFailure ? 'missing from catalog' : providerFailure ? 'provider failed to load' : before.misrouted.length ? 'misrouted' : before.wrongForm.length ? 'wrong model id form' : 'incomplete model list'})`}`);
  say(
    `credential needs set: ${needsCredential ? 'YES' : 'NO'}${
      credentialConfigured ? (credentialSuspect ? ' (configured value looks unusable - will rewrite from the local store)' : ' (already configured)') : ''
    }`,
  );

  if ((!credentialConfigured || credentialSuspect) && !local?.key) {
    say('');
    say(`MISSING: no usable OpenCode credential. ${CREDENTIAL_REF} is ${credentialConfigured ? 'configured but unusable' : 'not configured'} on the harness and no credential`);
    say('exists in the local OpenCode store. Sign in to OpenCode first, then re-run this script.');
    return 1;
  }

  // 3. Plan / mutate ---------------------------------------------------------
  const metadata = await fetchModelMetadata(local?.key);
  const profile = buildProfile(existingProfile, metadata);
  const operations = [];
  const studioPlan =
    !SKIP_STUDIO_PROFILE && profilePatchExists
      ? upsertStudioProvider(readFileSync(profilePatchPath, 'utf8'), profile)
      : null;
  const needsStudioProfile = studioPlan !== null && studioPlan.action !== 'none';

  if (needsProvider) {
    operations.push({
      method: 'settings/mutate',
      args: {
        ns: SETTINGS_NS,
        ops: [{ op: 'set', path: ['providers', PROVIDER_ID], value: profile }],
        expectedRevision: settingsNs.revision,
      },
    });
  }
  if (needsCredential) {
    operations.push({
      method: 'credentials/set',
      args: { ref: CREDENTIAL_REF, value: local.key },
      display: '<redacted: local OpenCode credential>',
    });
  }

  say('');
  say(`== 3. ${APPLY ? 'Mutations' : 'Plan (dry-run)'} ==`);
  if (!needsProvider && !needsCredential && !needsStudioProfile) {
    say('Nothing to do: the opencode provider is configured on the running harness, in the studio profile, and its credential is set.');
    return 0;
  }
  for (const operation of operations) {
    say(`${operation.method}:`);
    if (operation.method === 'settings/mutate') {
      say(`  ns: ${SETTINGS_NS} (revision ${operation.args.expectedRevision})`);
      say('  op: set providers.opencode =');
      say(summarizeProfile(profile));
    } else {
      say(`  ref: ${operation.args.ref}`);
      say(`  value: ${operation.display ?? '[REDACTED]'}`);
    }
  }
  if (!operations.length) say('  (nothing to mutate)');
  if (studioPlan) {
    if (studioPlan.action === 'none') {
      say(`studio profile (${profilePatchPath}): providers.opencode already present`);
    } else {
      say(`studio profile (${profilePatchPath}): ${studioPlan.action} llm-pi-ai providers.opencode`);
      say(summarizeProfile(profile));
    }
  }

  if (!APPLY) {
    say('');
    say('Dry-run only: re-run with --apply to perform the mutations and verify routing.');
    return 0;
  }

  for (const operation of operations) {
    if (operation.method === 'settings/mutate') {
      let revision = operation.args.expectedRevision;
      for (let attempt = 0; ; attempt++) {
        try {
          await rpc('settings/mutate', { ...operation.args, expectedRevision: revision });
          say(`settings/mutate ${SETTINGS_NS} -> ok`);
          break;
        } catch (error) {
          if (error.code === CONFLICT_CODE && attempt === 0) {
            const fresh = await rpc('settings/describe');
            revision = (fresh?.namespaces ?? []).find((ns) => ns.ns === SETTINGS_NS)?.revision;
            say(`settings/mutate -> conflict, retrying with revision ${revision}`);
            continue;
          }
          throw error;
        }
      }
    } else {
      await rpc(operation.args.method ?? 'credentials/set', operation.args);
      say(`credentials/set ${operation.args.ref} -> ok (value redacted)`);
    }
  }

  if (needsStudioProfile) {
    const tmp = `${profilePatchPath}.tmp-${process.pid}`;
    writeFileSync(tmp, studioPlan.text, 'utf8');
    renameSync(tmp, profilePatchPath);
    say(`studio profile ${profilePatchPath} -> ${studioPlan.action} ok`);
  }

  // 4. Verify the catalog ----------------------------------------------------
  say('');
  say('== 4. Verify catalog (after) ==');
  let after = before;
  for (let attempt = 0; attempt < 10; attempt++) {
    after = analyzeCatalog(await rpc('models/catalog'));
    if (after.ok) break;
    await sleep(1000);
  }
  const catalogAfter = await rpc('models/catalog');
  say(`provider map:\n${summarizeCatalog(catalogAfter)}`);
  const opencodeGroup = catalogGroups(catalogAfter).find((g) => g.id === PROVIDER_ID);
  say(`opencode provider present: ${opencodeGroup ? 'YES' : 'NO'}`);
  say(`opencode models: ${opencodeGroup ? opencodeGroup.modelIds.join(', ') : '(none)'}`);
  say(`missing free models: ${after.missing.length ? after.missing.join(', ') : '(none)'}`);
  say(`misrouted free models: ${after.misrouted.length ? after.misrouted.map((m) => `${m.model} under ${m.under}`).join(', ') : '(none)'}`);
  say(`catalog verification: ${after.ok ? 'PASS' : 'FAIL'}`);
  if (!after.ok) return 1;

  // 5. Throwaway session verification ---------------------------------------
  say('');
  say('== 5. Throwaway session ==');
  const result = await verifyWithSession(PROVIDER_ID, VERIFY_MODEL);
  say(`session verification: ${result.verdict}`);
  return result.ok ? 0 : 1;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(redact(`ERROR: ${error?.message ?? error}`));
    if (error?.details) console.error(redact(`details: ${JSON.stringify(error.details)}`));
    process.exitCode = 1;
  });
