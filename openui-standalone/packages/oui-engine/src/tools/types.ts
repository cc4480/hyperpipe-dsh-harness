export type JsonSchema = Record<string, unknown>;

export interface ToolDescriptor {
  source: string;
  name: string;
  originalName: string;
  path: string; // path = `${source}.${name}`
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  readOnly: boolean;
  sideEffects: boolean;
  network: boolean;
}

/** roots[0] is the primary folder; relative paths resolve against it. */
export interface CallContext {
  signal: AbortSignal;
  runId: string;
  roots: string[];
}

export interface ToolSource {
  readonly name: string;
  readonly kind: "binary" | "mcp" | "skill";
  list(): Promise<ToolDescriptor[]>;
  /** `tool` is the original, unsanitized name the source knows. */
  call(tool: string, args: Record<string, unknown>, ctx: CallContext): Promise<unknown>;
  close?(): Promise<void>;
}

export interface RegistryProblem {
  source: string;
  message: string;
}
