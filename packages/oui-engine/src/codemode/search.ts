import type { ToolDescriptor } from "../tools/types";

/** Search result (B4). Re-exported by codemode.ts once that module exists. */
export interface SearchHit {
  path: string;
  description: string;
  score: number;
}

const NAME_WEIGHT = 3;
const DESCRIPTION_WEIGHT = 1;
const DEFAULT_LIMIT = 10;

/** Lowercase, split on non-alphanumerics and `_`, drop empties. */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t !== "");
}

interface Entry {
  path: string;
  description: string;
  nameTokens: Set<string>;
  descriptionTokens: Set<string>;
}

export function createIndex(tools: ToolDescriptor[]): {
  search(query: string, limit?: number): SearchHit[];
} {
  const entries: Entry[] = tools.map((t) => ({
    path: t.path,
    description: t.description,
    nameTokens: new Set([...tokenize(t.source), ...tokenize(t.name)]),
    descriptionTokens: new Set(tokenize(t.description)),
  }));

  return {
    search(query, limit = DEFAULT_LIMIT) {
      const queryTokens = [...new Set(tokenize(query))];
      if (queryTokens.length === 0 || limit <= 0) return [];
      const hits: SearchHit[] = [];
      for (const e of entries) {
        let score = 0;
        for (const q of queryTokens) {
          if (e.nameTokens.has(q)) score += NAME_WEIGHT;
          if (e.descriptionTokens.has(q)) score += DESCRIPTION_WEIGHT;
        }
        if (score > 0) hits.push({ path: e.path, description: e.description, score });
      }
      hits.sort((a, b) => b.score - a.score || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
      return hits.slice(0, limit);
    },
  };
}
