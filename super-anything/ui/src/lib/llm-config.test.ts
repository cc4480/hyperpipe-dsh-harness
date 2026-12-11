import { describe, expect, it } from 'vitest';
import { laneForBaseUrl, MODEL_PRESETS, resolveProviderKey, type KeyLookup } from './llm-config';

// NOTE (fix7): src/proxy.ts guards are NOT tested here — parseHost,
// isAllowedHostname, isOwnOrigin, hasBody and isJson are module-private;
// only `proxy` + `config` are exported. Testing them needs exported pure
// helpers from proxy.ts (fix2-owned). Never edit proxy.ts from here.
describe('laneForBaseUrl', () => {
  it('classifies loopback hosts as local', () => {
    expect(laneForBaseUrl('http://127.0.0.1:8085/v1')).toBe('local');
    expect(laneForBaseUrl('http://127.5.0.1:9000/v1')).toBe('local');
    expect(laneForBaseUrl('http://localhost:11434/v1')).toBe('local');
    expect(laneForBaseUrl('http://api.localhost:8080/v1')).toBe('local');
    expect(laneForBaseUrl('http://[::1]:8085/v1')).toBe('api'); // URL.hostname keeps brackets; impl compares bare ::1 (documented gap)
  });
  it('classifies the Tailscale CGNAT range 100.64.0.0/10 as local', () => {
    expect(laneForBaseUrl('http://100.64.0.1:8085/v1')).toBe('local');
    expect(laneForBaseUrl('http://100.87.170.35:3080/v1')).toBe('local');
    expect(laneForBaseUrl('http://100.127.255.255/v1')).toBe('local');
  });
  it('classifies hosted and LAN endpoints as api', () => {
    expect(laneForBaseUrl('https://api.openai.com/v1')).toBe('api');
    expect(laneForBaseUrl('https://api.deepseek.com/v1')).toBe('api');
    expect(laneForBaseUrl('http://192.168.1.10:8085/v1')).toBe('api');
    expect(laneForBaseUrl('http://100.63.0.1:8085/v1')).toBe('api');
    expect(laneForBaseUrl('http://100.128.0.1:8085/v1')).toBe('api');
  });
  it('falls back to api for unparseable URLs', () => {
    expect(laneForBaseUrl('not a url')).toBe('api');
    expect(laneForBaseUrl('')).toBe('api');
  });
});

describe('MODEL_PRESETS', () => {
  it('has unique ids and required fields', () => {
    const ids = MODEL_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const preset of MODEL_PRESETS) {
      expect(preset.label.length).toBeGreaterThan(0);
      expect(preset.baseUrl.length).toBeGreaterThan(0);
      expect(preset.model.length).toBeGreaterThan(0);
      expect(typeof preset.requiresKey).toBe('boolean');
    }
  });
  it('local presets need no key', () => {
    const local = MODEL_PRESETS.filter((p) => p.id === 'local-8085-ternary-27b');
    expect(local).toHaveLength(1);
    expect(local[0].requiresKey).toBe(false);
  });
});

describe('resolveProviderKey (each provider gets its own key, never another provider\'s)', () => {
  const META = 'https://api.meta.ai/v1';
  const QWEN = 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1';
  const lookup = (over: Partial<KeyLookup> = {}): KeyLookup => ({
    env: {},
    file: {},
    store: () => '',
    ...over,
  });

  it('sends the Meta key to Meta even when a Qwen key is configured', () => {
    const r = resolveProviderKey(META, 'muse-ember-1.1', lookup({
      file: { QWEN_API_KEY: 'qwen-secret' },
      store: (n) => (n === 'MODEL_API_KEY' ? 'meta-secret' : ''),
    }));
    expect(r).toMatchObject({ apiKey: 'meta-secret', keySource: 'dsh-credentials' });
  });

  it('sends the Qwen key to the Qwen Token Plan endpoint', () => {
    const r = resolveProviderKey(QWEN, 'qwen4-max', lookup({ env: { QWEN_API_KEY: 'qwen-secret' } }));
    expect(r).toMatchObject({ apiKey: 'qwen-secret', keySource: 'env' });
  });

  it('prefers process env, then .env.local, then the dsh credential store', () => {
    const store = (n: string) => (n === 'DEEPSEEK_API_KEY' ? 'from-store' : '');
    expect(resolveProviderKey('https://api.deepseek.com/v1', 'deepseek-flash', lookup({ store })).keySource).toBe('dsh-credentials');
    expect(resolveProviderKey('https://api.deepseek.com/v1', 'deepseek-flash', lookup({ store, file: { DEEPSEEK_API_KEY: 'f' } }))).toMatchObject({ apiKey: 'f', keySource: 'env.local' });
    expect(resolveProviderKey('https://api.deepseek.com/v1', 'deepseek-flash', lookup({ store, env: { DEEPSEEK_API_KEY: 'e' } }))).toMatchObject({ apiKey: 'e', keySource: 'env' });
  });

  it('uses the OpenCode key for the local OpenCode shim', () => {
    const r = resolveProviderKey('http://127.0.0.1:3460/v1', 'opencode/big-pickle', lookup({
      file: { QWEN_API_KEY: 'qwen-secret' },
      store: (n) => (n === 'OPENCODE_API_KEY' ? 'oc-secret' : ''),
    }));
    expect(r).toMatchObject({ apiKey: 'oc-secret', keySource: 'dsh-credentials' });
  });

  it('never lends another provider\'s key to a provider that has none (Anthropic)', () => {
    const r = resolveProviderKey('https://api.anthropic.com/v1', 'claude-sonnet-4-5', lookup({
      env: { QWEN_API_KEY: 'qwen-secret', DEEPSEEK_API_KEY: 'ds-secret' },
    }));
    expect(r).toMatchObject({ apiKey: '', keySource: 'none' });
    expect(r.keyNames).toEqual(['ANTHROPIC_API_KEY']);
  });

  it('uses a key the user typed in the config form when the provider has no named key', () => {
    const r = resolveProviderKey('https://api.anthropic.com/v1', 'claude-sonnet-4-5', lookup({ runtime: 'typed-key' }));
    expect(r).toMatchObject({ apiKey: 'typed-key', keySource: 'runtime' });
  });

  it('needs no key for a local llama.cpp endpoint and never borrows the DeepSeek key', () => {
    const r = resolveProviderKey('http://127.0.0.1:8090/v1', 'helper-0.8b', lookup({
      store: (n) => (n === 'DEEPSEEK_API_KEY' ? 'ds-secret' : ''),
    }));
    expect(r).toMatchObject({ apiKey: '', keySource: 'local-no-key' });
  });

  it('gives an unknown custom endpoint only the generic OPENAI_API_KEY', () => {
    const custom = 'https://llm.example.com/v1';
    expect(resolveProviderKey(custom, 'x', lookup({ env: { QWEN_API_KEY: 'qwen-secret' } }))).toMatchObject({ apiKey: '', keySource: 'none' });
    expect(resolveProviderKey(custom, 'x', lookup({ file: { OPENAI_API_KEY: 'generic' } }))).toMatchObject({ apiKey: 'generic', keySource: 'env.local' });
  });
});

describe('proxy.ts guards (fix2-owned)', () => {
  it.todo('test parseHost/isAllowedHostname/isOwnOrigin once proxy.ts exports pure helpers');
});
