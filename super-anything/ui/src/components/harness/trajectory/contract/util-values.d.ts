// Type/value contract for `@deepseek-ai/dsh-util-values`. JsonValue and the
// assertNever signature are verbatim from packages/util/values/src/index.ts;
// PartialArguments is a member-surface declaration (stage 2 vendors the real class).

/* verbatim from packages/util/values/src/index.ts */
export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue }

/**
 * Mark an unreachable closed-union branch.
 * @param value - impossible value;

/* signature verbatim from packages/util/values/src/index.ts */
export declare function assertNever(value: never, context?: string): never;
/* member surface from packages/util/values PartialArguments (stage-2 seam: vendor the real class) */
export declare class PartialArguments {
  static readonly EMPTY: PartialArguments
  static fromText(text: string): PartialArguments
  static fromObject(value: unknown): PartialArguments
  append(fragment: string): void
  settle(text: string): PartialArguments
  refresh(): boolean
  closed(): boolean
  keys(): readonly string[]
  has(key: string): boolean
  complete(key: string): boolean
  stringLength(key: string, options?: LengthReadOptions): number | undefined
  stringExceeds(key: string, maxLength: number): boolean
  text(key: string): string | undefined
  textPrefix(key: string, maxLength: number): string | undefined
  value(key: string): JsonValue | undefined
}
