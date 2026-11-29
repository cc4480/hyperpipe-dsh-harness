/**
 * Load the zero-key local engine that ships inside this package (`dist/core`).
 * Never falls back to webcrawl.app — callers must fail if this throws.
 */
import type { WebcrawlLikeClient } from "./server.js";
export declare const LOCAL_ENGINE_LOAD_ERROR: string;
export declare function loadLocalEngineClient(): Promise<WebcrawlLikeClient>;
