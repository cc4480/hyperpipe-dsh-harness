// Typed seam over the vendored fuzzysort build (fuzzysort.js beside this
// file — the same single-file UMD the harness installs; the app has no
// fuzzysort dependency of its own). text-search.ts consumes the default
// export's prepare/go and the Prepared type; nothing else is surfaced.
import fuzzysortImpl from "./fuzzysort.js";

export interface Prepared {
  target: string;
  [key: string]: unknown;
}

export interface FuzzysortResult {
  score: number;
  target: string;
  indexes: readonly number[];
  [key: string]: unknown;
}

export interface Fuzzysort {
  prepare(target: string): Prepared;
  go(
    search: string,
    targets: readonly Prepared[],
    options?: { limit?: number; threshold?: number; all?: boolean },
  ): readonly FuzzysortResult[];
  single(search: string, target: Prepared): FuzzysortResult | null;
}

const fuzzysort = fuzzysortImpl as unknown as Fuzzysort;
export default fuzzysort;
