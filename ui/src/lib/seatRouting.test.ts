import { describe, expect, it } from 'vitest';
import { normalizeProjections, selectionForConfig, type MergedCatalog, type StudioConfig, type StudioPreset } from './seatRouting';

const qwen4: StudioPreset = {
  id: 'tokenplan-qwen4-max',
  label: 'Qwen4-Max (Token Plan)',
  providerName: 'Qwen (DashScope)',
  baseUrl: 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1',
  model: 'qwen4-max',
  requiresKey: true,
  description: '',
};

const merged: MergedCatalog = {
  catalog: {
    groups: [
      { id: 'qwen', name: 'Qwen', models: [{ id: 'qwen4-max', name: 'Qwen4-Max' }] },
      { id: 'meta', name: 'Meta', models: [{ id: 'muse-ember-1.1', name: 'Muse Ember 1.1' }] },
    ],
  } as unknown as MergedCatalog['catalog'],
  presetByEntry: new Map(),
};

const config = (baseUrl: string, model: string): StudioConfig => ({
  baseUrl,
  model,
  configured: true,
  backend: 'langgraph',
  presets: [qwen4],
});

describe('selectionForConfig (the model the seat shows as current)', () => {
  it('names a preset-backed model that is serving', () => {
    expect(selectionForConfig(merged, config(qwen4.baseUrl, 'qwen4-max'))).toEqual({ provider: 'qwen', model: 'qwen4-max' });
  });

  it('names a routed pick with no stored preset (Meta) instead of falling back to another model', () => {
    expect(selectionForConfig(merged, config('https://api.meta.ai/v1', 'muse-ember-1.1'))).toEqual({
      provider: 'meta',
      model: 'muse-ember-1.1',
    });
  });

  it('tolerates a trailing slash on the serving base URL', () => {
    expect(selectionForConfig(merged, config('https://api.meta.ai/v1/', 'muse-ember-1.1'))).toEqual({
      provider: 'meta',
      model: 'muse-ember-1.1',
    });
  });

  it('returns undefined when nothing in the catalog serves the config', () => {
    expect(selectionForConfig(merged, config('https://example.invalid/v1', 'mystery'))).toBeUndefined();
  });
});

describe('normalizeProjections (session/projections reply → seat map)', () => {
  it('maps a null reply (session unknown to the harness) to an empty map', () => {
    expect(normalizeProjections(null)).toEqual({});
    expect(normalizeProjections(undefined)).toEqual({});
  });
  it('unwraps the sequenced `values` envelope', () => {
    expect(normalizeProjections({ kind: 'sequenced', asOfSeq: 3, values: { permissions: 'ask' } })).toEqual({ permissions: 'ask' });
  });
  it('passes a bare projection map through', () => {
    expect(normalizeProjections({ permissions: 'ask' })).toEqual({ permissions: 'ask' });
  });
});
