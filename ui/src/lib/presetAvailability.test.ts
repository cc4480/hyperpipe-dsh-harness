import { describe, expect, it } from 'vitest';
import { filterAvailablePresets, type AvailabilityProbes, type PresetLike } from './presetAvailability';

const p = (id: string, baseUrl: string, model: string, requiresKey = true): PresetLike => ({ id, baseUrl, model, requiresKey });

const claude = p('claude-sonnet-4-5', 'https://api.anthropic.com/v1', 'claude-sonnet-4-5');
const deepseek = p('deepseek-official', 'https://api.deepseek.com/v1', 'deepseek-flash');
const local8085 = p('local-8085-ternary-27b', 'http://127.0.0.1:8085/v1', 'openset-27b-ternary.gguf', false);
const helper = p('local-helper-0-8b', 'http://127.0.0.1:8090/v1', 'helper-0.8b', false);
const qwen = p('tokenplan-qwen4-max', 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1', 'qwen4-max');
const opencode = p('opencode-iceman-free', 'http://127.0.0.1:3460/v1', 'opencode/iceman-free');
const custom = p('custom-openai-compatible', 'https://api.openai.com/v1', 'gpt-4o');
const all = [claude, deepseek, local8085, helper, qwen, opencode, custom];

/** Probes for "this box today": only Qwen/OpenCode/DeepSeek keys, only :8090 and :3460 up, DeepSeek out of balance. */
const today = (over: Partial<AvailabilityProbes> = {}): AvailabilityProbes => ({
  keyFor: (preset) => {
    if (preset.baseUrl.includes('anthropic')) return { apiKey: '', keyNames: ['ANTHROPIC_API_KEY'] };
    if (preset.baseUrl.includes('127.0.0.1:8085') || preset.baseUrl.includes('127.0.0.1:8090')) return { apiKey: '', keyNames: [] };
    if (preset.id === 'custom-openai-compatible') return { apiKey: '', keyNames: null };
    return { apiKey: 'k', keyNames: ['SOME_KEY'] };
  },
  endpointUp: async (baseUrl) => !baseUrl.includes(':8085'),
  deepseekHasBalance: async () => false,
  ...over,
});
const none = { baseUrl: '', model: '' };

describe('filterAvailablePresets (the picker only lists models that can answer)', () => {
  it('hides a provider with no key, a local server that is down, and DeepSeek with no balance', async () => {
    const r = await filterAvailablePresets(all, none, today());
    expect(r.presets.map((x) => x.id)).toEqual(['local-helper-0-8b', 'tokenplan-qwen4-max', 'opencode-iceman-free', 'custom-openai-compatible']);
    expect(Object.fromEntries(r.hidden.map((h) => [h.id, h.reason]))).toEqual({
      'claude-sonnet-4-5': 'no API key (set ANTHROPIC_API_KEY)',
      'deepseek-official': 'the DeepSeek account has no available balance',
      'local-8085-ternary-27b': 'nothing is answering at 127.0.0.1:8085',
    });
  });

  it('brings each one back once its key, server or balance is there', async () => {
    const r = await filterAvailablePresets(all, none, today({
      keyFor: () => ({ apiKey: 'k', keyNames: ['ANY'] }),
      endpointUp: async () => true,
      deepseekHasBalance: async () => true,
    }));
    expect(r.hidden).toEqual([]);
    expect(r.presets).toHaveLength(all.length);
  });

  it('keeps DeepSeek listed when its balance cannot be checked', async () => {
    const r = await filterAvailablePresets([deepseek], none, today({ deepseekHasBalance: async () => null }));
    expect(r.presets.map((x) => x.id)).toEqual(['deepseek-official']);
  });

  it('never hides the model that is serving the chat right now', async () => {
    const r = await filterAvailablePresets(all, { baseUrl: 'https://api.anthropic.com/v1/', model: 'claude-sonnet-4-5' }, today());
    expect(r.presets.map((x) => x.id)).toContain('claude-sonnet-4-5');
    expect(r.hidden.map((h) => h.id)).not.toContain('claude-sonnet-4-5');
  });

  it('does not probe the network for presets it can rule out by key', async () => {
    let probes = 0;
    await filterAvailablePresets([claude], none, today({ endpointUp: async () => { probes++; return true; }, deepseekHasBalance: async () => { probes++; return true; } }));
    expect(probes).toBe(0);
  });
});
