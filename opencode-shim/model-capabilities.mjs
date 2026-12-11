// Model capability detection: reads the upstream model catalog (OpenCode v2
// `GET /api/model`) and reports which input modalities each model accepts —
// text/image/audio/video/pdf — plus tool support and lifecycle status. Nothing
// is hardcoded; capabilities come from the server's own declarations.
//
// Consumers:
//   - the shim exposes `GET /v1/models` `capabilities` + `GET /v1/capabilities`
//   - sync-model-capabilities.mjs writes per-model `input` (text vs image)
//     into the app profile so clients only offer what a model can take.

export const KNOWN_MODALITIES = ['text', 'image', 'audio', 'video', 'pdf'];

function strList(value) {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : [];
}

export function extractCapabilities(info) {
  const id = String(info?.modelID ?? info?.id ?? '').trim();
  const input = strList(info?.capabilities?.input);
  const output = strList(info?.capabilities?.output);
  const safeInput = input.length ? input : ['text'];
  return {
    id,
    name: typeof info?.name === 'string' && info.name ? info.name : id,
    provider: String(info?.providerID ?? info?.canonical ?? 'opencode'),
    type: typeof info?.type === 'string' ? info.type : 'chat',
    status: typeof info?.status === 'string' ? info.status : 'active',
    tools: info?.capabilities?.tools === true,
    input: safeInput,
    output,
    vision: safeInput.includes('image'),
    image: safeInput.includes('image'),
    audio: safeInput.includes('audio'),
    video: safeInput.includes('video'),
    pdf: safeInput.includes('pdf'),
  };
}

export function modelSupportsImage(capabilities, id) {
  const c = capabilities instanceof Map ? capabilities.get(id) : capabilities?.[id];
  return !!c && c.image === true;
}

// Fetch the full catalog. Returns { models: [bareId,...], capabilities: {id: {...}} }.
export async function fetchModelCatalog(upstream, auth, { timeoutMs = 15_000, provider = 'opencode', fetchImpl = fetch } = {}) {
  const res = await fetchImpl(upstream + '/api/model', {
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error('GET /api/model -> HTTP ' + res.status);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { throw new Error('GET /api/model -> non-JSON response'); }
  const list = Array.isArray(json) ? json
    : Array.isArray(json?.data) ? json.data
    : Array.isArray(json?.models) ? json.models
    : [];
  const capabilities = {};
  for (const info of list) {
    const c = extractCapabilities(info);
    if (!c.id) continue;
    if (provider && c.provider !== provider) continue;
    if (c.type && c.type !== 'chat') continue;
    capabilities[c.id] = c;
  }
  return { models: Object.keys(capabilities), capabilities };
}
