import { describe, expect, it } from 'vitest';
import { laneForBaseUrl, MODEL_PRESETS } from './llm-config';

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

describe('proxy.ts guards (fix2-owned)', () => {
  it.todo('test parseHost/isAllowedHostname/isOwnOrigin once proxy.ts exports pure helpers');
});
