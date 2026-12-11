export interface Limits {
  timeoutMs: number;
  maxCalls: number;
  memoryBytes: number;
  maxResultChars: number;
}

export const DEFAULT_LIMITS: Limits = {
  timeoutMs: 60_000,
  maxCalls: 256,
  memoryBytes: 256 * 1024 * 1024,
  maxResultChars: 65_536,
};
