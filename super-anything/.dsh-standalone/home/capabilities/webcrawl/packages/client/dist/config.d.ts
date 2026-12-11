export declare const DEFAULT_BASE_URL = "https://webcrawl.app";
export type ExecutionMode = "local" | "cloud" | "auto";
export interface FileConfig {
    apiKey?: string;
    baseUrl?: string;
    mode?: ExecutionMode;
}
export interface ResolvedConfig {
    apiKey?: string;
    baseUrl: string;
    mode: ExecutionMode;
    effectiveMode: "local" | "cloud";
    source: {
        apiKey: "flag" | "env" | "file" | "none";
        baseUrl: "flag" | "env" | "file" | "default";
        mode: "flag" | "env" | "file" | "default";
    };
}
export declare function configPath(env?: NodeJS.ProcessEnv): string;
export declare function readConfigFile(path?: string): FileConfig;
export declare function writeConfigFile(cfg: FileConfig, path?: string): void;
/** Precedence: explicit flags > environment > config file > defaults. */
export declare function resolveConfig(flags?: {
    apiKey?: string;
    baseUrl?: string;
    mode?: string;
}, env?: NodeJS.ProcessEnv, file?: FileConfig): ResolvedConfig;
