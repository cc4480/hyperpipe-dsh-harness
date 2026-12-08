// catalog.mjs — typed function stubs + ranked search over the tool catalog.

function tsType(schema) {
  if (!schema || typeof schema !== 'object') return 'any';
  if (Array.isArray(schema.anyOf)) {
    const parts = schema.anyOf.map(tsType).filter((t) => t !== 'null');
    return parts.length ? [...new Set(parts)].join(' | ') : 'any';
  }
  if (Array.isArray(schema.oneOf)) return schema.oneOf.map(tsType).join(' | ');
  switch (schema.type) {
    case 'string': return 'string';
    case 'integer':
    case 'number': return 'number';
    case 'boolean': return 'boolean';
    case 'array': return `${tsType(schema.items)}[]`;
    case 'object': return 'object';
    default: return 'any';
  }
}

// One tool -> one typed stub line, e.g.
//   async function read_file(args: { path: string }): Promise<any>  // Read a UTF-8 text file (<=1MB)…
// Native host tools use the uniform tools["name"](argv) call form instead:
//   tools["nmap"](argv: string[]): Promise<{ stdout; stderr; exit_code }>  // network tool on this host…
export function stubFor(tool) {
  if (tool.native) {
    const desc = (tool.description ?? '').replace(/\s+/g, ' ').trim();
    // One row per hit, not a typed signature per binary: the code-mode entry
    // is run(name, argv), and every catalog entry is callable.
    return `run(${JSON.stringify(tool.name)}, argv)  // [${tool.tier ?? 'local'}] ${desc}`;
  }
  const props = tool.inputSchema?.properties ?? {};
  const required = new Set(tool.inputSchema?.required ?? []);
  const fields = Object.entries(props).map(([name, schema]) => {
    const opt = required.has(name) ? '' : '?';
    return `${name}${opt}: ${tsType(schema)}`;
  });
  const desc = (tool.description ?? '').replace(/\s+/g, ' ').trim();
  return `async function ${tool.name}(args: { ${fields.join('; ')} }): Promise<any>  // ${desc}`;
}

function tokenize(s) {
  return String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

// Ranked search: name match weighs most, then description, then param names.
export function searchCatalog(tools, query, cap = 10) {
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];
  const scored = [];
  for (const tool of tools) {
    const nameTokens = tokenize(tool.name.replace(/_/g, ' '));
    const descTokens = tokenize(tool.description ?? '');
    const paramTokens = tokenize(Object.keys(tool.inputSchema?.properties ?? {}).join(' '));
    let score = 0;
    for (const q of qTokens) {
      if (nameTokens.includes(q)) score += 10;
      else if (nameTokens.some((t) => t.startsWith(q) || q.startsWith(t))) score += 5;
      if (descTokens.includes(q)) score += 3;
      if (paramTokens.includes(q)) score += 2;
    }
    // Whole-phrase bonus on the tool name.
    if (tool.name.toLowerCase().includes(query.toLowerCase().replace(/\s+/g, '_'))) score += 8;
    if (score > 0) scored.push({ tool, score });
  }
  scored.sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));
  return scored.slice(0, cap).map(({ tool, score }) => ({
    name: tool.name,
    score,
    stub: stubFor(tool),
  }));
}
