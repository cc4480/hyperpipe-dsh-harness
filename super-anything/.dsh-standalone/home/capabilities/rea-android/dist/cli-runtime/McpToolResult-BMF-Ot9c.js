import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisProtocolError, init_analysisErrorCore } from "./analysisErrorCore-9vg61-rw.js";
import { init_jsonValue, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { init_snapshotEnvironment, snapshotEnvironment } from "./asarHeaderAdmission-BxlkPIbH.js";
import { win32 } from "node:path";
import { z } from "zod";
import { Client } from "@modelcontextprotocol/client";

//#region dist/process/PendingOperations.js
var PendingOperations;
function init_PendingOperations() {
	return (init_PendingOperations = __esmMin((() => {
		PendingOperations = class {
			#pending = new Map();
			/** Number of currently correlated operations. */
			get size() {
				return this.#pending.size;
			}
			/** Return whether an operation key is awaiting a protocol reply. */
			has(key) {
				return this.#pending.has(key);
			}
			/** Register one unique operation key and await its reply or cancellation. */
			wait(key, options) {
				if (this.#pending.has(key)) throw new Error("Pending operation key is already registered");
				if (options.signal?.aborted === true) return Promise.resolve(options.cancelledValue());
				return new Promise((resolve) => {
					const onAbort = options.signal === undefined ? undefined : () => this.#finish(key, options.cancelledValue());
					const timer = options.timeoutMs === undefined ? undefined : setTimeout(() => this.#finish(key, options.timeoutValue()), options.timeoutMs);
					this.#pending.set(key, {
						resolve,
						timer,
						signal: options.signal,
						onAbort
					});
					if (onAbort !== undefined) options.signal?.addEventListener("abort", onAbort, { once: true });
				});
			}
			/** Settle one correlated reply; returns false for late or unknown keys. */
			settle(key, value) {
				return this.#finish(key, value);
			}
			/** Fail every active operation while releasing all timers and listeners. */
			failAll(valueFor) {
				for (const key of this.#pending.keys()) this.#finish(key, valueFor(key));
			}
			#finish(key, value) {
				const pending = this.#pending.get(key);
				if (pending === undefined) return false;
				this.#pending.delete(key);
				if (pending.timer !== undefined) clearTimeout(pending.timer);
				if (pending.signal !== undefined && pending.onAbort !== undefined) pending.signal.removeEventListener("abort", pending.onAbort);
				pending.resolve(value);
				return true;
			}
		};
	})))();
}

//#endregion
//#region dist/process/WindowsBatchCommand.js
var WindowsBatchCommandError, isWindowsBatchFile, quoteWindowsBatchToken, windowsBatchCommand;
function init_WindowsBatchCommand() {
	return (init_WindowsBatchCommand = __esmMin((() => {
		init_snapshotEnvironment();
		WindowsBatchCommandError = class extends Error {
			reason;
			constructor(reason, message) {
				super(message);
				this.reason = reason;
				this.name = "WindowsBatchCommandError";
			}
		};
		isWindowsBatchFile = (command) => /\.(?:bat|cmd)$/iu.test(command);
		quoteWindowsBatchToken = (value) => {
			if (value.length === 0 || value.includes("\0") || value.includes("\r") || value.includes("\n") || /["%^!&|<>]/u.test(value)) throw new WindowsBatchCommandError("metacharacter", "Windows batch arguments cannot contain command-interpreter metacharacters");
			return `"${value}"`;
		};
		windowsBatchCommand = (options) => {
			const environment = snapshotEnvironment(options.environment, "win32");
			const systemRoot = environment.SYSTEMROOT;
			const comSpec = options.comSpec ?? environment.COMSPEC ?? (systemRoot === undefined ? "C:\\Windows\\System32\\cmd.exe" : win32.join(systemRoot, "System32", "cmd.exe"));
			if (!win32.isAbsolute(comSpec) || win32.basename(comSpec).toLowerCase() !== "cmd.exe") throw new WindowsBatchCommandError("invalid_comspec", "Windows ComSpec must be an absolute cmd.exe path");
			const tokens = [options.batchPath, ...options.arguments].map(quoteWindowsBatchToken);
			return {
				command: comSpec,
				arguments: [
					"/d",
					"/e:on",
					"/v:off",
					"/s",
					"/c",
					`"${tokens.join(" ")}"`
				]
			};
		};
	})))();
}

//#endregion
//#region dist/providers/StructuredContentMcpClient.js
var isSchema, StructuredContentMcpClient;
function init_StructuredContentMcpClient() {
	return (init_StructuredContentMcpClient = __esmMin((() => {
		isSchema = (value) => typeof value === "object" && value !== null && "~standard" in value;
		StructuredContentMcpClient = class extends Client {
			#toolResult = { "~standard": {
				version: 1,
				vendor: "rea-mcp-structured-content",
				validate: (input) => {
					const parsed = this._wireCodec().validateResult("tools/call", input);
					if (!parsed.ok) return { issues: [{ message: parsed.reason === "invalid" ? parsed.message : "not-in-era: tools/call" }] };
					if (typeof input === "object" && input !== null && Object.hasOwn(input, "structuredContent")) return { value: {
						...parsed.value,
						structuredContent: input.structuredContent
					} };
					return { value: parsed.value };
				}
			} };
			request(request, schemaOrOptions, options) {
				if (isSchema(schemaOrOptions)) return super.request(request, schemaOrOptions, options);
				if (request.method === "tools/call") return super.request(request, this.#toolResult, schemaOrOptions);
				return super.request(request, schemaOrOptions);
			}
		};
	})))();
}

//#endregion
//#region dist/providers/Utf8McpResponse.js
var McpHttpUtf8Error, validateMcpHttpResponse;
function init_Utf8McpResponse() {
	return (init_Utf8McpResponse = __esmMin((() => {
		init_analysisErrorCore();
		McpHttpUtf8Error = class extends AnalysisProtocolError {
			constructor(cause) {
				super("MCP HTTP response body omitted: not valid UTF-8.", { cause });
			}
		};
		validateMcpHttpResponse = (response, rejectTransport) => {
			if (!response.ok || response.body === null) return response;
			const decoder = new TextDecoder("utf-8", {
				fatal: true,
				ignoreBOM: true
			});
			const validate = (bytes) => {
				try {
					decoder.decode(bytes, { stream: bytes !== undefined });
				} catch (cause) {
					const failure = new McpHttpUtf8Error(cause);
					rejectTransport(failure);
					throw failure;
				}
			};
			const body = response.body.pipeThrough(new TransformStream({
				transform(bytes, controller) {
					validate(bytes);
					controller.enqueue(bytes);
				},
				flush() {
					validate();
				}
			}));
			const validated = new Response(body, {
				status: response.status,
				statusText: response.statusText,
				headers: response.headers
			});
			Object.defineProperties(validated, {
				url: { value: response.url },
				redirected: { value: response.redirected },
				type: { value: response.type }
			});
			return validated;
		};
	})))();
}

//#endregion
//#region dist/providers/McpToolResult.js
var structuredContentSchema, mcpToolResultSchema, mcpTextBlocks, parseMcpJsonOrText;
function init_McpToolResult() {
	return (init_McpToolResult = __esmMin((() => {
		init_jsonValue();
		structuredContentSchema = z.custom((value) => {
			if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
			const prototype = Object.getPrototypeOf(value);
			return prototype === Object.prototype || prototype === null;
		});
		mcpToolResultSchema = z.object({
			isError: z.boolean().optional(),
			structuredContent: structuredContentSchema.optional(),
			content: z.array(z.object({
				type: z.string(),
				text: z.string().optional()
			}).passthrough())
		});
		mcpTextBlocks = (content) => content.flatMap((block) => block.type === "text" && block.text !== undefined ? [block.text] : []);
		parseMcpJsonOrText = (text) => {
			let value;
			try {
				value = JSON.parse(text);
			} catch {
				return text;
			}
			return jsonValueSchema.parse(value);
		};
	})))();
}

//#endregion
export { McpHttpUtf8Error, PendingOperations, StructuredContentMcpClient, WindowsBatchCommandError, init_McpToolResult, init_PendingOperations, init_StructuredContentMcpClient, init_Utf8McpResponse, init_WindowsBatchCommand, isWindowsBatchFile, mcpTextBlocks, mcpToolResultSchema, parseMcpJsonOrText, quoteWindowsBatchToken, validateMcpHttpResponse, windowsBatchCommand };