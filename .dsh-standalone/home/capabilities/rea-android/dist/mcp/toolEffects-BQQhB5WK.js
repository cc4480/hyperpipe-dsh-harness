import { t as __esmMin } from "./rolldown-runtime-BjeaiXFo.js";
import { a as init_analysisErrorBase, i as AnalysisError, n as init_result, o as primaryAnalysisError, r as ok, s as resolvedAnalysisError, t as err } from "./result-BBv4F-rp.js";
import { i as init_configurationErrors, n as ConfigurationError, r as NoBinaryOpenError, t as BinaryTargetError } from "./configurationErrors-DXsmZU1F.js";
import { a as AnalysisInputError, c as AnalysisResourceConstraintError, d as init_analysisErrorCore, i as AnalysisCapabilityUnavailableError, l as AnalysisTimeoutError, n as AnalysisArtifactChangedError, o as AnalysisOutputError, r as AnalysisCancelledError, t as AnalysisAccessDeniedError, u as AnalysisUnsupportedTargetError } from "./analysisErrorCore-cA94rC9R.js";
import { createRequire } from "node:module";
import { basename, isAbsolute, posix, relative, sep, win32 } from "node:path";
import { fileURLToPath } from "node:url";
import { constants, readFileSync } from "node:fs";
import { z } from "zod";
import { constants as constants$1 } from "node:os";
import { lstat, open, stat } from "node:fs/promises";
import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { types } from "node:util";
import { isProxy } from "node:util/types";
import { PACKAGE_METADATA } from "../generatedPackageMetadata.js";

//#region dist/process/snapshotEnvironment.js
var mergeEnvironmentOverrides, snapshotEnvironment;
function init_snapshotEnvironment() {
	return (init_snapshotEnvironment = __esmMin((() => {
		mergeEnvironmentOverrides = (existing, overrides, platform = process.platform) => {
			const selected = new Map();
			for (const layer of [existing, overrides]) for (const [key, value] of Object.entries(layer)) selected.set(platform === "win32" ? key.toUpperCase() : key, [key, value]);
			return Object.freeze(Object.fromEntries(selected.values()));
		};
		snapshotEnvironment = (environment, platform = process.platform) => {
			const selected = mergeEnvironmentOverrides({}, environment, platform);
			if (platform !== "win32") return selected;
			return Object.freeze(Object.fromEntries(Object.entries(selected).map(([key, value]) => [key.toUpperCase(), value]).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)));
		};
	})))();
}

//#endregion
//#region dist/filesystem/callerPath.js
var appendCallerPath, absoluteCallerPath;
function init_callerPath() {
	return (init_callerPath = __esmMin((() => {
		appendCallerPath = (parent, child, platform = process.platform) => platform === "win32" ? win32.join(parent, child) : parent === "" ? child : `${parent.endsWith("/") ? parent : `${parent}/`}${child}`;
		absoluteCallerPath = (path, { cwd, platform = process.platform } = {}) => {
			if (platform === "win32") return win32.resolve(cwd ?? process.cwd(), path);
			if (!posix.isAbsolute(path)) {
				const selectedCwd = cwd ?? process.cwd();
				const base = posix.isAbsolute(selectedCwd) ? selectedCwd : absoluteCallerPath(selectedCwd, { platform });
				return absoluteCallerPath(`${base}/${path}`, { platform });
			}
			const segments = path.split("/").filter((segment) => segment !== "" && segment !== ".");
			const directory = /\/\.?$/u.test(path) && segments.length > 0;
			return `/${segments.join("/")}${directory ? "/" : ""}`;
		};
	})))();
}

//#endregion
//#region dist/domain/providerSelection.js
var analysisProviderIdSchema, analysisProviderSelectorSchema, PROVIDER_REJECTION_CODES;
function init_providerSelection() {
	return (init_providerSelection = __esmMin((() => {
		analysisProviderIdSchema = z.string().min(1).regex(/^[a-z][a-z0-9\x2d]*$/u).refine((value) => value !== "auto", { message: "auto is reserved for provider selection" });
		analysisProviderSelectorSchema = z.union([z.literal("auto"), analysisProviderIdSchema]);
		PROVIDER_REJECTION_CODES = [
			"not_configured",
			"executable_missing",
			"runtime_missing",
			"runtime_unavailable",
			"unsupported_host",
			"unsupported_version",
			"target_kind_unsupported",
			"target_format_unsupported",
			"architecture_unsupported",
			"target_role_unsupported",
			"managed_target_unsupported",
			"open_options_invalid",
			"version_unresolved"
		];
	})))();
}

//#endregion
//#region dist/domain/analysisResourceLimits.js
var DEFAULT_ASAR_MAX_HEADER_BYTES, MAXIMUM_ASAR_MAX_HEADER_BYTES, DEFAULT_NATIVE_MATCHING_REPRESENTATION_BYTES, MAXIMUM_NATIVE_MATCHING_REPRESENTATION_BYTES, DEFAULT_GHIDRA_STARTUP_TIMEOUT_MS, DEFAULT_HOPPER_STARTUP_TIMEOUT_MS, MAX_PROVIDER_STARTUP_TIMEOUT_MS, MAX_GHIDRA_DECOMPILE_TIMEOUT_SECONDS, DEFAULT_REGEX_MATCHING_DEADLINE_MS, MAXIMUM_REGEX_MATCHING_DEADLINE_MS, DEFAULT_REGEX_WORKER_HEAP_REQUEST_MIB, MINIMUM_REGEX_WORKER_HEAP_REQUEST_MIB, MAXIMUM_REGEX_WORKER_HEAP_REQUEST_MIB, DEFAULT_CAPTURE_DECODER_OLD_GENERATION_MIB, CAPTURE_DECODER_SEMI_SPACE_MIB, MAXIMUM_CAPTURE_DECODER_OLD_GENERATION_MIB, DEFAULT_JADX_OPERATION_TIMEOUT_MS;
function init_analysisResourceLimits() {
	return (init_analysisResourceLimits = __esmMin((() => {
		DEFAULT_ASAR_MAX_HEADER_BYTES = 16 * 1024 * 1024;
		MAXIMUM_ASAR_MAX_HEADER_BYTES = 256 * 1024 * 1024;
		DEFAULT_NATIVE_MATCHING_REPRESENTATION_BYTES = 96 * 1024 * 1024;
		MAXIMUM_NATIVE_MATCHING_REPRESENTATION_BYTES = 1024 * 1024 * 1024;
		DEFAULT_GHIDRA_STARTUP_TIMEOUT_MS = 33e4;
		DEFAULT_HOPPER_STARTUP_TIMEOUT_MS = 12e4;
		MAX_PROVIDER_STARTUP_TIMEOUT_MS = 2147483647;
		MAX_GHIDRA_DECOMPILE_TIMEOUT_SECONDS = Math.floor(MAX_PROVIDER_STARTUP_TIMEOUT_MS / 1e3);
		DEFAULT_REGEX_MATCHING_DEADLINE_MS = 5e3;
		MAXIMUM_REGEX_MATCHING_DEADLINE_MS = 2147483647;
		DEFAULT_REGEX_WORKER_HEAP_REQUEST_MIB = 128;
		MINIMUM_REGEX_WORKER_HEAP_REQUEST_MIB = 7;
		MAXIMUM_REGEX_WORKER_HEAP_REQUEST_MIB = 16384;
		DEFAULT_CAPTURE_DECODER_OLD_GENERATION_MIB = 192;
		CAPTURE_DECODER_SEMI_SPACE_MIB = 8;
		MAXIMUM_CAPTURE_DECODER_OLD_GENERATION_MIB = 16384;
		DEFAULT_JADX_OPERATION_TIMEOUT_MS = 12e4;
	})))();
}

//#endregion
//#region dist/config/providerStartupTimeout.js
var DEFAULT_SWIFTC_COMPILE_TIMEOUT_MS, ghidraDecompileTimeoutSchema, providerStartupTimeoutSchema;
function init_providerStartupTimeout() {
	return (init_providerStartupTimeout = __esmMin((() => {
		init_analysisResourceLimits();
		DEFAULT_SWIFTC_COMPILE_TIMEOUT_MS = 12e4;
		ghidraDecompileTimeoutSchema = z.string().regex(/^[1-9]\d*$/u, "must be a positive decimal integer").transform(Number).pipe(z.number().int().min(1).max(MAX_GHIDRA_DECOMPILE_TIMEOUT_SECONDS));
		providerStartupTimeoutSchema = z.string().regex(/^[1-9]\d*$/u, "must be a positive decimal integer").transform(Number).pipe(z.int().min(1).max(MAX_PROVIDER_STARTUP_TIMEOUT_MS));
	})))();
}

//#endregion
//#region dist/config/asarHeaderAdmission.js
var ASAR_HEADER_ADMISSION_SETTING, DEFAULT_ASAR_HEADER_ADMISSION, asarMaxHeaderBytesConstraint, asarMaxHeaderBytesSchema, parseAsarHeaderAdmission;
function init_asarHeaderAdmission() {
	return (init_asarHeaderAdmission = __esmMin((() => {
		init_analysisResourceLimits();
		init_configurationErrors();
		init_result();
		ASAR_HEADER_ADMISSION_SETTING = "REA_ASAR_MAX_HEADER_BYTES";
		DEFAULT_ASAR_HEADER_ADMISSION = {
			maximumBytes: DEFAULT_ASAR_MAX_HEADER_BYTES,
			source: "default"
		};
		asarMaxHeaderBytesConstraint = `${ASAR_HEADER_ADMISSION_SETTING} must be a positive decimal integer of at most ${String(MAXIMUM_ASAR_MAX_HEADER_BYTES)} bytes (256 MiB); the default is ${String(DEFAULT_ASAR_MAX_HEADER_BYTES)} bytes (16 MiB).`;
		asarMaxHeaderBytesSchema = z.string().regex(/^[1-9]\d*$/u, { error: asarMaxHeaderBytesConstraint }).transform(Number).pipe(z.number().int().max(MAXIMUM_ASAR_MAX_HEADER_BYTES, { error: asarMaxHeaderBytesConstraint }));
		parseAsarHeaderAdmission = (value) => {
			if (value === undefined) return ok(DEFAULT_ASAR_HEADER_ADMISSION);
			const parsed = asarMaxHeaderBytesSchema.safeParse(value);
			return parsed.success ? ok({
				maximumBytes: parsed.data,
				source: "setting"
			}) : err(new ConfigurationError(asarMaxHeaderBytesConstraint, { settings: [{
				setting: ASAR_HEADER_ADMISSION_SETTING,
				constraint: asarMaxHeaderBytesConstraint
			}] }));
		};
	})))();
}

//#endregion
//#region dist/domain/localPath.js
var nulFreeStringSchema, localPathStringSchema, windowsAbsolutePathPattern, absoluteLocalPathStringSchema, isPathWithinRoot;
function init_localPath() {
	return (init_localPath = __esmMin((() => {
		nulFreeStringSchema = z.string().regex(/^[^\x00]*$/u, "Local filesystem paths cannot contain NUL");
		localPathStringSchema = nulFreeStringSchema.min(1);
		windowsAbsolutePathPattern = /^(?:[\x5C\x2F]|[A-Za-z]:[\x5C\x2F])/u;
		absoluteLocalPathStringSchema = localPathStringSchema.regex(process.platform === "win32" ? windowsAbsolutePathPattern : /^\//u, "must be an absolute local filesystem path");
		isPathWithinRoot = (root, path) => {
			const value = relative(root, path);
			return value === "" || value !== ".." && !value.startsWith(`..${sep}`) && !isAbsolute(value);
		};
	})))();
}

//#endregion
//#region dist/domain/safeJson.js
var safeParseUtf8Json, safeParseJson;
function init_safeJson() {
	return (init_safeJson = __esmMin((() => {
		safeParseUtf8Json = (bytes) => {
			let text;
			try {
				text = new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(bytes);
			} catch (cause) {
				return {
					ok: false,
					error: cause instanceof Error ? cause.message : String(cause),
					cause
				};
			}
			return safeParseJson(text);
		};
		safeParseJson = (value, reviver) => {
			try {
				return {
					ok: true,
					value: JSON.parse(value, reviver)
				};
			} catch (cause) {
				return {
					ok: false,
					error: cause instanceof Error ? cause.message : String(cause),
					cause
				};
			}
		};
	})))();
}

//#endregion
//#region dist/domain/urlComponents.js
var urlDeclaresQueryOrFragment;
function init_urlComponents() {
	return (init_urlComponents = __esmMin((() => {
		urlDeclaresQueryOrFragment = (url) => url.href.includes("?") || url.href.includes("#");
	})))();
}

//#endregion
//#region dist/process/ExecFileOutput.js
var STOP_GRACE_MS, ExecFileOutputCancelledError, timeoutError, invalidTimeout, execFileOutputFailure, execFileFailureCapturedOutput, execFileBytes, startStoppableCommand, execFileOutput;
function init_ExecFileOutput() {
	return (init_ExecFileOutput = __esmMin((() => {
		STOP_GRACE_MS = 5e3;
		ExecFileOutputCancelledError = class extends Error {
			_tag = "ExecFileOutputCancelledError";
			code = "ABORT_ERR";
			constructor(reason) {
				super("The operation was aborted", { cause: reason });
				this.name = "AbortError";
			}
		};
		timeoutError = (command, timeout, exit) => {
			const error = new Error(`Command timed out after ${String(timeout)} ms: ${command}`, exit === null ? undefined : { cause: exit });
			Reflect.set(error, "code", "ETIMEDOUT");
			Reflect.set(error, "killed", true);
			Reflect.set(error, "signal", exit === null ? null : Reflect.get(exit, "signal") ?? null);
			return error;
		};
		invalidTimeout = (timeout) => {
			if (Number.isSafeInteger(timeout) && timeout >= 0) return undefined;
			const error = new RangeError(`The value of "timeout" is out of range. It must be an unsigned integer. Received ${String(timeout)}`);
			Reflect.set(error, "code", "ERR_OUT_OF_RANGE");
			return error;
		};
		execFileOutputFailure = (cause) => {
			if (!(cause instanceof Error)) return undefined;
			const stdout = Reflect.get(cause, "stdout");
			const stderr = Reflect.get(cause, "stderr");
			const code = Reflect.get(cause, "code");
			const signal = Reflect.get(cause, "signal");
			const killed = Reflect.get(cause, "killed");
			const outputTruncated = Reflect.get(cause, "outputTruncated");
			const stdoutBytes = Reflect.get(cause, "stdoutBytes");
			const stderrBytes = Reflect.get(cause, "stderrBytes");
			const collectionFailure = Reflect.get(cause, "collectionFailure");
			if (typeof stdout !== "string" || typeof stderr !== "string") return undefined;
			return {
				stdout,
				stderr,
				...typeof stdoutBytes === "number" && Number.isSafeInteger(stdoutBytes) && stdoutBytes >= 0 ? { stdoutBytes } : {},
				...typeof stderrBytes === "number" && Number.isSafeInteger(stderrBytes) && stderrBytes >= 0 ? { stderrBytes } : {},
				code: typeof code === "string" || typeof code === "number" ? code : null,
				signal: typeof signal === "string" ? signal : null,
				killed: killed === true,
				outputTruncated: outputTruncated === true || code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER",
				...collectionFailure === true ? { collectionFailure: true } : {}
			};
		};
		execFileFailureCapturedOutput = (failure) => ({
			stdout: failure.stdout,
			stderr: failure.stderr,
			...failure.stdoutBytes === undefined ? {} : { stdout_bytes: failure.stdoutBytes },
			...failure.stderrBytes === undefined ? {} : { stderr_bytes: failure.stderrBytes },
			exit_code: typeof failure.code === "number" ? failure.code : null,
			signal: failure.signal,
			truncated: failure.outputTruncated
		});
		execFileBytes = (command, arguments_, options = {}) => new Promise((resolve, reject) => {
			const { stopSignal, signal, timeout, lifetimePipe, ...execOptions } = options;
			if (lifetimePipe === true && stopSignal === undefined) {
				reject(new TypeError("lifetimePipe requires stopSignal"));
				return;
			}
			const invalid = timeout === undefined ? undefined : invalidTimeout(timeout);
			if (invalid !== undefined) {
				reject(invalid);
				return;
			}
			if (stopSignal !== undefined && signal?.aborted === true) {
				reject(new ExecFileOutputCancelledError(signal.reason));
				return;
			}
			const complete = (error, stdout, stderr) => {
				if (error !== null) {
					Reflect.set(error, "stdout", stdout.toString("utf8"));
					Reflect.set(error, "stderr", stderr.toString("utf8"));
					Reflect.set(error, "stdoutBytes", stdout.byteLength);
					Reflect.set(error, "stderrBytes", stderr.byteLength);
					reject(error);
					return;
				}
				resolve({
					stdout,
					stderr
				});
			};
			if (stopSignal === undefined) {
				const child = execFile(command, [...arguments_], {
					...execOptions,
					...signal === undefined ? {} : { signal },
					...timeout === undefined ? {} : { timeout },
					encoding: "buffer",
					maxBuffer: options.maxBuffer ?? Number.POSITIVE_INFINITY
				}, (error, stdout, stderr) => complete(error?.name === "AbortError" && error.code === "ABORT_ERR" ? new ExecFileOutputCancelledError(error.cause) : error, stdout, stderr));
				child.stdin?.end();
				return;
			}
			startStoppableCommand(command, arguments_, {
				...options,
				stopSignal
			}, complete);
		});
		startStoppableCommand = (command, arguments_, options, complete) => {
			const { stopSignal, signal, timeout, lifetimePipe, ...execOptions } = options;
			const maxBuffer = options.maxBuffer ?? Number.POSITIVE_INFINITY;
			if (typeof maxBuffer !== "number" || !(maxBuffer >= 0)) {
				const error = new RangeError("maxBuffer must be a nonnegative number");
				Reflect.set(error, "code", "ERR_OUT_OF_RANGE");
				throw error;
			}
			let stopped;
			let processError = null;
			let rootFailed = false;
			let outputError;
			let deadline;
			let grace;
			const child = spawn(command, [...arguments_], {
				...execOptions,
				stdio: lifetimePipe === true ? [
					"ignore",
					"pipe",
					"pipe",
					"pipe"
				] : [
					"ignore",
					"pipe",
					"pipe"
				],
				killSignal: stopSignal
			});
			if (lifetimePipe === true) {
				const pipe = child.stdio[3];
				if (pipe != null && "resume" in pipe) pipe.resume();
			}
			const stop = (reason) => {
				if (stopped !== undefined || rootFailed || processError !== null) return;
				stopped = reason;
				child.kill(stopSignal);
				grace = setTimeout(() => child.kill("SIGKILL"), STOP_GRACE_MS);
			};
			const onAbort = () => {
				stop("abort");
			};
			const capture = (stream, name) => {
				const chunks = [];
				let retained = 0;
				stream.on("data", (chunk) => {
					const remaining = Math.max(0, Math.floor(maxBuffer - retained));
					if (chunk.byteLength <= remaining) {
						chunks.push(chunk);
						retained += chunk.byteLength;
						return;
					}
					if (remaining > 0) {
						chunks.push(Buffer.from(chunk.subarray(0, remaining)));
						retained += remaining;
					}
					if (outputError === undefined) {
						outputError = new RangeError(`${name} maxBuffer length exceeded`);
						Reflect.set(outputError, "code", "ERR_CHILD_PROCESS_STDIO_MAXBUFFER");
						stop("output-limit");
					}
				});
				return () => Buffer.concat(chunks, retained);
			};
			const stdout = capture(child.stdout, "stdout");
			const stderr = capture(child.stderr, "stderr");
			child.on("error", (error) => {
				processError ??= error;
			});
			child.on("exit", (code, exitSignal) => {
				rootFailed = code !== 0 || exitSignal !== null;
			});
			child.on("close", (code, exitSignal) => {
				signal?.removeEventListener("abort", onAbort);
				clearTimeout(deadline);
				clearTimeout(grace);
				const out = stdout();
				const diagnostic = stderr();
				const invocation = [command, ...arguments_].join(" ");
				if (processError === null && (code !== 0 || exitSignal !== null)) {
					processError = new Error(`Command failed: ${invocation}\n${diagnostic.toString("utf8")}`);
					Reflect.set(processError, "code", code);
					Reflect.set(processError, "signal", exitSignal);
					Reflect.set(processError, "killed", child.killed);
				}
				if (processError !== null) Reflect.set(processError, "cmd", invocation);
				if (outputError !== undefined) Reflect.set(outputError, "cmd", invocation);
				const failure = stopped === "abort" && signal !== undefined ? new ExecFileOutputCancelledError(signal.reason) : stopped === "timeout" && timeout !== undefined ? timeoutError(command, timeout, processError) : rootFailed && stopped === undefined ? processError : outputError ?? processError;
				if (failure !== null && outputError !== undefined) Reflect.set(failure, "outputTruncated", true);
				complete(failure, out, diagnostic);
			});
			signal?.addEventListener("abort", onAbort, { once: true });
			if (timeout !== undefined && timeout > 0) deadline = setTimeout(() => {
				stop("timeout");
			}, timeout);
		};
		execFileOutput = (command, arguments_, options = {}) => execFileBytes(command, arguments_, options).then(({ stdout, stderr }) => ({
			stdout: stdout.toString("utf8"),
			stderr: stderr.toString("utf8"),
			stdoutBytes: stdout.byteLength,
			stderrBytes: stderr.byteLength
		}));
	})))();
}

//#endregion
//#region dist/domain/fixedAllowanceRemediation.js
var unchangedRequest, fixedAllowanceRemediation, fixedAllowanceOptions, fixedProducerInputAllowance;
function init_fixedAllowanceRemediation() {
	return (init_fixedAllowanceRemediation = __esmMin((() => {
		unchangedRequest = "Repeating the unchanged request fails the same way.";
		fixedAllowanceRemediation = (allowance, kind) => {
			switch (kind) {
				case "parser": return `${allowance} is a fixed allowance. Worker memory limits, inherited limits, and additional host memory do not raise it. Select another complete input within the allowance when that preserves the needed observation. ${unchangedRequest}`;
				case "count": return `${allowance} is a fixed count. Waiting for an active analysis to finish does not raise it. ${unchangedRequest}`;
				case "bytes": return `${allowance} is a fixed byte allowance. Waiting for an active analysis to finish does not raise it. ${unchangedRequest}`;
				case "report": return `${allowance} is a fixed report allowance. This refusal does not leave a completed report or Evidence record to retrieve, and complete CLI JSON does not raise it. ${unchangedRequest}`;
				case "input": return `Select a suitable complete artifact within ${allowance}. Increasing an evidence-reply file-size allowance does not admit this input. Do not truncate required bytes. ${unchangedRequest}`;
				case "capture": return `${allowance} is a fixed capture allowance. Worker memory limits, inherited limits, and additional host memory do not raise it. ${unchangedRequest}`;
				case "live": return `${allowance} is a fixed capture allowance. Worker memory limits, inherited limits, and additional host memory do not raise it. Capturing the same output exceeds the allowance again; live output may change between requests.`;
				case "work": return `${allowance} is a fixed work allowance. Worker CPU limits and additional CPU time do not raise it. Select another complete artifact within the allowance. ${unchangedRequest}`;
			}
		};
		fixedAllowanceOptions = (allowance, kind) => ({
			retryable: false,
			fixedAllowance: {
				name: allowance,
				kind
			}
		});
		fixedProducerInputAllowance = (bytes, allowance) => fixedAllowanceOptions(`${allowance} of ${String(bytes)} bytes (this release has no runtime override)`, "input");
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactReader.js
var sameArtifactSourceIdentity, copyArtifactEntry, sameArtifactEntry, sameDeclaredIntegrity, sameFormatMetadata, ArtifactReaderFailure, artifactFixedLimitFailure, combineCleanup, errorMessage, artifactPrimaryCleanupLeases, ArtifactEntryContentUnavailable;
function init_ArtifactReader() {
	return (init_ArtifactReader = __esmMin((() => {
		init_fixedAllowanceRemediation();
		init_analysisErrorBase();
		sameArtifactSourceIdentity = (expected, observed) => expected !== undefined && observed.dev === expected.device && observed.ino === expected.inode && observed.size === expected.size && observed.mode === expected.mode && observed.mtimeNs === expected.mtimeNs && observed.ctimeNs === expected.ctimeNs;
		copyArtifactEntry = (entry) => ({
			...entry,
			limitations: [...entry.limitations],
			declaredIntegrity: entry.declaredIntegrity === null ? null : { ...entry.declaredIntegrity },
			...entry.formatMetadata === undefined ? {} : { formatMetadata: structuredClone(entry.formatMetadata) },
			...entry.sourceIdentity === undefined ? {} : { sourceIdentity: { ...entry.sourceIdentity } }
		});
		sameArtifactEntry = (entry, produced) => entry.path === produced.path && entry.sourcePath === produced.sourcePath && entry.kind === produced.kind && entry.declaredSize === produced.declaredSize && entry.compressedSize === produced.compressedSize && entry.executable === produced.executable && entry.encrypted === produced.encrypted && entry.byteOffset === produced.byteOffset && entry.byteLength === produced.byteLength && sameDeclaredIntegrity(entry.declaredIntegrity, produced.declaredIntegrity) && sameFormatMetadata(entry.formatMetadata, produced.formatMetadata) && entry.unpacked === produced.unpacked && entry.adapterKey === produced.adapterKey && entry.limitations.length === produced.limitations.length && entry.limitations.every((limitation, index) => limitation === produced.limitations[index]) && entry.sourceIdentity?.device === produced.sourceIdentity?.device && entry.sourceIdentity?.inode === produced.sourceIdentity?.inode && entry.sourceIdentity?.size === produced.sourceIdentity?.size && entry.sourceIdentity?.mode === produced.sourceIdentity?.mode && entry.sourceIdentity?.mtimeNs === produced.sourceIdentity?.mtimeNs && entry.sourceIdentity?.ctimeNs === produced.sourceIdentity?.ctimeNs;
		sameDeclaredIntegrity = (left, right) => left === right || left !== null && left !== undefined && right !== null && right !== undefined && left.algorithm === right.algorithm && left.digest === right.digest;
		sameFormatMetadata = (left, right) => {
			if (left === right) return true;
			if (Array.isArray(left) || Array.isArray(right)) return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((value, index) => sameFormatMetadata(value, right[index]));
			if (left === null || right === null || typeof left !== "object" || typeof right !== "object") return false;
			return Object.keys(left).length === Object.keys(right).length && Object.entries(left).every(([key, value]) => Object.hasOwn(right, key) && sameFormatMetadata(value, Reflect.get(right, key)));
		};
		ArtifactReaderFailure = class ArtifactReaderFailure extends Error {
			reason;
			details;
			userMessage;
			cancellation;
			cleanup;
			cleanupLeases;
			partialObservation;
			/** The constrained bound for a `limit` reason, when the reader knows it. */
			boundary;
			/** Named admission for a limit whose public recovery is owned by the producer. */
			admission;
			constructor(reason, message, options, details) {
				super(message, options);
				this.reason = reason;
				this.details = details;
				this.name = "ArtifactReaderFailure";
				this.userMessage = options?.userMessage;
				this.cancellation = reason === "cancelled" ? options?.cancellation ?? { reason: options?.cause } : undefined;
				this.cleanup = options?.cleanup;
				this.cleanupLeases = options?.cleanupLeases ?? (this.cleanup === undefined ? [] : undefined);
				this.partialObservation = options?.partialObservation;
				this.boundary = options?.boundary;
				this.admission = options?.admission;
			}
			/** Retain completed facts when a later artifact step fails. */
			retainPartialObservation(observation) {
				this.partialObservation ??= observation;
				return this;
			}
			/** Preserve the primary failure and observation. Supplied leases must cover all merged cleanup. */
			static withCleanup(cause, cleanup, partialObservation, cleanupLeases) {
				const primary = cause instanceof ArtifactReaderFailure ? cause : new ArtifactReaderFailure("io", errorMessage(cause), {
					cause,
					...cause instanceof AnalysisError ? {
						partialObservation: cause.partialObservation,
						...cause.cleanupIncomplete ? { cleanup: ArtifactReaderFailure.cleanupObservation(cause, []) } : {}
					} : {}
				});
				const mergedObservation = partialObservation ?? primary.partialObservation;
				return new ArtifactReaderFailure(primary.reason, primary.message, {
					cause: primary,
					userMessage: primary.userMessage,
					cancellation: primary.cancellation,
					cleanup: combineCleanup(primary.cleanup, cleanup),
					cleanupLeases: cleanupLeases ?? (cleanup === primary.cleanup ? primary.cleanupLeases : undefined),
					...primary.boundary === undefined ? {} : { boundary: primary.boundary },
					...primary.admission === undefined ? {} : { admission: primary.admission },
					...mergedObservation === undefined ? {} : { partialObservation: mergedObservation }
				}, primary.details);
			}
			/** Give otherwise opaque cleanup failures a concrete owned resource. */
			static cleanupObservation(cause, resource) {
				if (cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) return cause.cleanup;
				if (cause instanceof AnalysisError && cause.cleanupIncomplete) return {
					reason: cause.cleanup?.reason ?? cause.message,
					resources: [...cause.cleanupResources]
				};
				return {
					reason: errorMessage(cause),
					resources: typeof resource === "string" ? [resource] : [...resource]
				};
			}
		};
		artifactFixedLimitFailure = (name, maximum, unit) => {
			const message = `${fixedAllowanceRemediation(`${name} of ${String(maximum)} ${unit}`, "parser")} This release has no runtime override. Summary delivery and pagination do not raise this input limit.`;
			return new ArtifactReaderFailure("limit", message, {
				boundary: "capacity",
				userMessage: message
			});
		};
		combineCleanup = (primary, cleanup) => primary === undefined || primary === cleanup ? cleanup : {
			reason: `${primary.reason}; ${cleanup.reason}`,
			resources: [...new Set([...primary.resources, ...cleanup.resources])]
		};
		errorMessage = (cause) => cause instanceof Error ? cause.message : String(cause);
		artifactPrimaryCleanupLeases = (cause) => cause instanceof ArtifactReaderFailure ? cause.cleanupLeases : cause instanceof AnalysisError && cause.cleanupIncomplete ? undefined : [];
		ArtifactEntryContentUnavailable = class extends ArtifactReaderFailure {
			limitation;
			traversal;
			constructor(message, limitation, options, details) {
				super("unavailable", message, options, details);
				this.limitation = limitation;
				this.traversal = options?.traversal;
			}
		};
	})))();
}

//#endregion
//#region dist/filesystem/OwnedFileHandle.js
var OwnedFileHandle;
function init_OwnedFileHandle() {
	return (init_OwnedFileHandle = __esmMin((() => {
		OwnedFileHandle = class {
			handle;
			#state = { kind: "open" };
			constructor(handle) {
				this.handle = handle;
			}
			/** Close the owned handle, retaining an unconfirmed close as a sticky failure. */
			close() {
				if (this.#state.kind === "closed") return Promise.resolve();
				if (this.#state.kind === "closing") return this.#state.attempt;
				if (this.#state.kind === "failed") return Promise.reject(this.#state.cause);
				if (this.handle.fd < 0) {
					const cause = new Error("File handle was invalidated before this owner confirmed its close");
					this.#state = {
						kind: "failed",
						cause
					};
					return Promise.reject(cause);
				}
				const attempt = Promise.resolve().then(() => this.#attemptClose());
				this.#state = {
					kind: "closing",
					attempt
				};
				return attempt;
			}
			async #attemptClose() {
				try {
					await this.handle.close();
					this.#state = { kind: "closed" };
				} catch (cause) {
					this.#state = this.handle.fd < 0 ? {
						kind: "failed",
						cause
					} : { kind: "open" };
					throw cause;
				}
			}
		};
	})))();
}

//#endregion
//#region dist/filesystem/RegularFile.js
var RegularFileOperationCancelled, assertRegularFileActive, NonRegularFileReadError, RegularFileAdmissionFailure, RegularFileChangedError, SELECTED_REGULAR_FILE_ERROR_CODES, isSelectedRegularFileError, openRegularFile, nonRegularOpenFailure, errnos, UNOPENABLE_FILE_TYPE_ERRNOS, isUnopenableFileTypeError, regularFileState, sameRegularFileState, assertStableRegularFileIdentity;
function init_RegularFile() {
	return (init_RegularFile = __esmMin((() => {
		init_OwnedFileHandle();
		RegularFileOperationCancelled = class extends Error {
			reason;
			_tag = "RegularFileOperationCancelled";
			constructor(reason) {
				super("Regular file operation cancelled", { cause: reason });
				this.reason = reason;
				this.name = this._tag;
			}
		};
		assertRegularFileActive = (signal) => {
			if (signal?.aborted === true) throw new RegularFileOperationCancelled(signal.reason);
		};
		NonRegularFileReadError = class extends Error {
			path;
			code;
			constructor(path, directory) {
				super(`Selected input must be a regular file: ${path}`);
				this.path = path;
				this.name = "NonRegularFileReadError";
				this.code = directory ? "EISDIR" : "ENOTFILE";
			}
		};
		RegularFileAdmissionFailure = class extends Error {
			path;
			cleanupCause;
			owner;
			cause;
			constructor(path, admissionCause, cleanupCause, owner) {
				super(`Selected input failed admission and its descriptor close failed: ${path}`);
				this.path = path;
				this.cleanupCause = cleanupCause;
				this.owner = owner;
				this.name = "RegularFileAdmissionFailure";
				this.cause = admissionCause;
			}
		};
		RegularFileChangedError = class extends Error {
			path;
			code = "ESTALE";
			constructor(path, options) {
				super(`Selected input changed while being read: ${path}`, options);
				this.path = path;
				this.name = "RegularFileChangedError";
			}
		};
		SELECTED_REGULAR_FILE_ERROR_CODES = new Set([
			"ENOENT",
			"ENOTDIR",
			"ELOOP",
			"ENAMETOOLONG",
			"EISDIR",
			"ENOTFILE",
			"ESTALE"
		]);
		isSelectedRegularFileError = (cause) => {
			if (!(cause instanceof Error)) return false;
			const code = Reflect.get(cause, "code");
			return typeof code === "string" && SELECTED_REGULAR_FILE_ERROR_CODES.has(code);
		};
		openRegularFile = async (path, options) => {
			assertRegularFileActive(options.signal);
			const handle = await open(path, constants.O_RDONLY | (constants.O_NONBLOCK ?? 0) | (constants.O_NOCTTY ?? 0) | (options.symlinks === "reject" ? constants.O_NOFOLLOW ?? 0 : 0)).catch(async (cause) => {
				const nonRegular = await nonRegularOpenFailure(path, options.symlinks, cause);
				if (nonRegular === undefined) throw cause;
				throw nonRegular;
			});
			const owner = new OwnedFileHandle(handle);
			try {
				assertRegularFileActive(options.signal);
				const metadata = await handle.stat();
				if (!metadata.isFile()) throw new NonRegularFileReadError(path, metadata.isDirectory());
				assertRegularFileActive(options.signal);
				if (options.symlinks === "reject" && (constants.O_NOFOLLOW ?? 0) === 0) {
					const named = await lstat(path);
					if (named.isSymbolicLink()) throw new NonRegularFileReadError(path, false);
					if (!sameRegularFileState(metadata, named)) throw new RegularFileChangedError(path);
					assertRegularFileActive(options.signal);
				}
				return {
					handle,
					initial: metadata
				};
			} catch (cause) {
				try {
					await owner.close();
				} catch (cleanupCause) {
					throw new RegularFileAdmissionFailure(path, cause, cleanupCause, owner);
				}
				throw cause;
			}
		};
		nonRegularOpenFailure = async (path, symlinks, cause) => {
			if (!isUnopenableFileTypeError(cause)) return undefined;
			const metadata = await (symlinks === "reject" ? lstat : stat)(path).catch(() => undefined);
			if (metadata === undefined || metadata.isFile()) return undefined;
			return new NonRegularFileReadError(path, metadata.isDirectory());
		};
		errnos = constants$1.errno;
		UNOPENABLE_FILE_TYPE_ERRNOS = new Set([
			errnos.ENXIO,
			errnos.EOPNOTSUPP,
			errnos.ENOTSUP
		].flatMap((errno) => errno === undefined ? [] : [-errno]));
		isUnopenableFileTypeError = (cause) => cause instanceof Error && "errno" in cause && typeof cause.errno === "number" && UNOPENABLE_FILE_TYPE_ERRNOS.has(cause.errno);
		regularFileState = (stats) => ({
			dev: stats.dev,
			ino: stats.ino,
			size: stats.size,
			mode: stats.mode,
			mtimeMs: stats.mtimeMs,
			ctimeMs: stats.ctimeMs
		});
		sameRegularFileState = (expected, observed) => observed.isFile() && expected.dev === observed.dev && expected.ino === observed.ino && expected.size === observed.size && expected.mode === observed.mode && ("mtimeNs" in expected && "mtimeNs" in observed ? expected.mtimeNs === observed.mtimeNs && expected.ctimeNs === observed.ctimeNs : expected.mtimeMs === observed.mtimeMs && expected.ctimeMs === observed.ctimeMs);
		assertStableRegularFileIdentity = async (file, path, before, options) => {
			assertRegularFileActive(options.signal);
			const bigint = typeof before.dev === "bigint";
			const named = async () => {
				try {
					const lookup = options.symlinks === "follow" ? stat : lstat;
					return bigint ? await lookup(path, { bigint: true }) : await lookup(path);
				} catch (cause) {
					if (isSelectedRegularFileError(cause)) throw new RegularFileChangedError(path, { cause });
					throw cause;
				}
			};
			if (!sameRegularFileState(before, await file.stat({ bigint })) || !sameRegularFileState(before, await named())) throw new RegularFileChangedError(path);
			assertRegularFileActive(options.signal);
		};
	})))();
}

//#endregion
//#region dist/filesystem/OwnedRegularFile.js
var OwnedRegularFileOperationFailure, RegularFileCancelled, RegularFileCleanupFailure, regularFileCancellation, withOwnedRegularFile, withOwnedFileHandle, retainOwner;
function init_OwnedRegularFile() {
	return (init_OwnedRegularFile = __esmMin((() => {
		init_OwnedFileHandle();
		init_RegularFile();
		OwnedRegularFileOperationFailure = class extends Error {
			operationCause;
			_tag = "OwnedRegularFileOperationFailure";
			constructor(operationCause) {
				super("Owned regular-file operation failed", { cause: operationCause });
				this.operationCause = operationCause;
				this.name = this._tag;
			}
		};
		RegularFileCancelled = class extends Error {
			path;
			owner;
			_tag = "RegularFileCancelled";
			outcome;
			reason;
			constructor(path, owner, completion) {
				super(`Regular file operation cancelled after closing ${path}`, { cause: completion.reason });
				this.path = path;
				this.owner = owner;
				this.name = this._tag;
				this.outcome = completion.outcome;
				this.reason = completion.reason;
			}
		};
		RegularFileCleanupFailure = class extends Error {
			path;
			owner;
			outcome;
			cleanupCause;
			retention;
			completionCancellation;
			operationFailure;
			constructor(facts) {
				const { path, owner, outcome, cleanupCause, retention = { kind: "not_requested" }, completionCancellation, operationFailure } = facts;
				super(`Regular file cleanup failed for ${path}`, { cause: new AggregateError([
					...outcome.kind === "failed" ? [outcome.cause] : [],
					cleanupCause,
					...retention.kind === "callback_threw" ? [retention.cause] : []
				], "File operation and cleanup failures") });
				this.name = "RegularFileCleanupFailure";
				this.path = path;
				this.owner = owner;
				this.outcome = outcome;
				this.cleanupCause = cleanupCause;
				this.retention = retention;
				this.completionCancellation = completionCancellation;
				this.operationFailure = operationFailure;
			}
		};
		regularFileCancellation = (cause) => {
			if (cause instanceof RegularFileCleanupFailure && cause.operationFailure !== undefined) return cause.outcome.kind === "completed" ? cause.completionCancellation : undefined;
			const primary = cause instanceof RegularFileCleanupFailure && cause.outcome.kind === "failed" ? cause.outcome.cause : cause;
			if (primary instanceof RegularFileOperationCancelled || primary instanceof RegularFileCancelled) return { reason: primary.reason };
			return cause instanceof RegularFileCleanupFailure && cause.outcome.kind === "completed" ? cause.completionCancellation : undefined;
		};
		withOwnedRegularFile = async (path, options, operation) => {
			const source = await openRegularFile(path, {
				symlinks: options.symlinks ?? "follow",
				signal: options.signal
			}).catch((cause) => {
				if (!(cause instanceof RegularFileAdmissionFailure)) throw cause;
				const retention = retainOwner(options.retainFailedClose, cause.owner);
				throw new RegularFileCleanupFailure({
					path,
					owner: cause.owner,
					outcome: {
						kind: "failed",
						cause: cause.cause
					},
					cleanupCause: cause.cleanupCause,
					retention
				});
			});
			return withOwnedFileHandle(path, new OwnedFileHandle(source.handle), options, () => operation(source));
		};
		withOwnedFileHandle = async (path, owner, options, operation) => {
			const handle = owner.handle;
			let outcome;
			try {
				assertRegularFileActive(options.signal);
				outcome = {
					kind: "completed",
					value: await operation(handle)
				};
			} catch (cause) {
				outcome = {
					kind: "failed",
					cause
				};
			}
			try {
				await owner.close();
			} catch (cleanupCause) {
				const operationFailure = outcome.kind === "failed" && outcome.cause instanceof OwnedRegularFileOperationFailure ? outcome.cause : undefined;
				const retainedOutcome = operationFailure === undefined ? outcome : {
					kind: "failed",
					cause: operationFailure.operationCause
				};
				const completionCancellation = outcome.kind === "completed" && options.signal?.aborted === true ? { reason: options.signal.reason } : undefined;
				throw new RegularFileCleanupFailure({
					path,
					owner,
					outcome: retainedOutcome,
					cleanupCause,
					retention: retainOwner(options.retainFailedClose, owner),
					completionCancellation,
					operationFailure
				});
			}
			if (outcome.kind === "failed") throw outcome.cause;
			if (options.signal?.aborted === true) throw new RegularFileCancelled(path, owner, {
				outcome,
				reason: options.signal.reason
			});
			return outcome.value;
		};
		retainOwner = (retain, owner) => {
			if (retain === undefined) return { kind: "not_requested" };
			try {
				retain(owner);
				return { kind: "callback_returned" };
			} catch (cause) {
				return {
					kind: "callback_threw",
					cause
				};
			}
		};
	})))();
}

//#endregion
//#region dist/domain/immutableJson.js
function* ownedTreeChildren(value) {
	if (Array.isArray(value)) {
		for (let index = 0; index < value.length; index++) {
			const descriptor = Object.getOwnPropertyDescriptor(value, index);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) throw new TypeError("Owned JSON trees require dense data arrays");
			yield descriptor.value;
		}
	} else {
		for (const key in value) {
			if (!Object.hasOwn(value, key)) continue;
			const descriptor = Object.getOwnPropertyDescriptor(value, key);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) throw new TypeError("Immutable JSON snapshots cannot contain accessors");
			yield descriptor.value;
		}
	}
}
/**
* Seal exclusively owned JSON in bounded steps, authenticating only completion.
* Abandonment or failure can leave the provisional input partly frozen.
*/
function* freezeOwnedJsonSnapshotSteps(value) {
	const pending = [{
		value,
		exiting: false
	}];
	const visited = new Set();
	const ancestors = new Set();
	let examined = 0;
	try {
		while (pending.length > 0) {
			if (examined++ === 4096) {
				examined = 0;
				yield;
			}
			const entry = pending.pop();
			if (entry === undefined) break;
			const item = entry.value;
			if (entry.exiting && typeof item === "object" && item !== null) {
				ancestors.delete(item);
				visited.add(item);
				continue;
			}
			if (isImmutableJsonSnapshot(item)) continue;
			if (typeof item !== "object" || item === null) throw new TypeError("Immutable JSON snapshots require JSON values");
			if (ancestors.has(item)) throw new TypeError("Immutable JSON snapshots cannot contain circular references");
			if (visited.has(item)) continue;
			ancestors.add(item);
			pending.push({
				value: item,
				exiting: true
			});
			pushSnapshotChildren(item, pending);
			Object.freeze(item);
		}
		if (typeof value === "object" && value !== null) immutableSnapshots.add(value);
		return value;
	} finally {
		pending.length = 0;
		visited.clear();
		ancestors.clear();
	}
}
var immutableSnapshots, isImmutableJsonSnapshot, immutableJsonSnapshotMember, canBorrowParsedJsonSnapshot, freezeJsonSnapshot, freezeOwnedJsonTreeSnapshot, pushSnapshotChildren;
function init_immutableJson() {
	return (init_immutableJson = __esmMin((() => {
		immutableSnapshots = new WeakSet();
		isImmutableJsonSnapshot = (value) => value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number" && Number.isFinite(value) || typeof value === "object" && immutableSnapshots.has(value);
		immutableJsonSnapshotMember = (snapshot, key) => {
			if (typeof snapshot !== "object" || snapshot === null || !immutableSnapshots.has(snapshot)) return undefined;
			const descriptor = Object.getOwnPropertyDescriptor(snapshot, key);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) return undefined;
			const member = descriptor.value;
			if (typeof member === "object" && member !== null) immutableSnapshots.add(member);
			return member;
		};
		canBorrowParsedJsonSnapshot = (source, parsed) => {
			if (!isImmutableJsonSnapshot(source)) return false;
			if (Object.is(source, parsed)) return true;
			const pending = [source, parsed];
			const compared = new Map();
			const sources = new Map();
			while (pending.length > 0) {
				const right = pending.pop();
				const left = pending.pop();
				if (typeof left !== "object" || left === null || typeof right !== "object" || right === null) {
					if (!Object.is(left, right)) return false;
					continue;
				}
				if (isProxy(right) || Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)) return false;
				const previous = compared.get(left);
				if (previous !== undefined) {
					if (previous !== right) return false;
					continue;
				}
				if (sources.has(right)) return false;
				compared.set(left, right);
				sources.set(right, left);
				const keys = Reflect.ownKeys(left);
				if (keys.length !== Reflect.ownKeys(right).length) return false;
				for (const key of keys) {
					if (typeof key !== "string") return false;
					const a = Object.getOwnPropertyDescriptor(left, key);
					const b = Object.getOwnPropertyDescriptor(right, key);
					if (a === undefined || b === undefined || !Object.hasOwn(a, "value") || !Object.hasOwn(b, "value") || a.enumerable !== b.enumerable) return false;
					pending.push(a.value, b.value);
				}
			}
			return true;
		};
		freezeJsonSnapshot = (value) => {
			const pending = [{
				value,
				exiting: false
			}];
			const visited = new Set();
			const ancestors = new Set();
			const objects = [];
			while (pending.length > 0) {
				const entry = pending.pop();
				if (entry === undefined) break;
				const item = entry.value;
				if (entry.exiting && typeof item === "object" && item !== null) {
					ancestors.delete(item);
					visited.add(item);
					objects.push(item);
					continue;
				}
				if (isImmutableJsonSnapshot(item)) continue;
				if (typeof item !== "object" || item === null) throw new TypeError("Immutable JSON snapshots require JSON values");
				if (ancestors.has(item)) throw new TypeError("Immutable JSON snapshots cannot contain circular references");
				if (visited.has(item)) continue;
				ancestors.add(item);
				pending.push({
					value: item,
					exiting: true
				});
				pushSnapshotChildren(item, pending);
			}
			for (const item of objects) Object.freeze(item);
			if (typeof value === "object" && value !== null) immutableSnapshots.add(value);
			return value;
		};
		freezeOwnedJsonTreeSnapshot = (value) => {
			const frames = [];
			const ancestors = new Set();
			const enter = (item) => {
				if (isImmutableJsonSnapshot(item)) return;
				if (typeof item !== "object" || item === null) throw new TypeError("Immutable JSON snapshots require JSON values");
				if (isProxy(item)) throw new TypeError("Immutable JSON snapshots cannot contain proxies");
				if (ancestors.has(item)) throw new TypeError("Immutable JSON snapshots cannot contain circular references");
				const prototype = Object.getPrototypeOf(item);
				if (!Array.isArray(item) && prototype !== Object.prototype && prototype !== null) throw new TypeError("Immutable JSON snapshots require ordinary objects");
				ancestors.add(item);
				frames.push({
					value: item,
					children: ownedTreeChildren(item)
				});
			};
			enter(value);
			while (frames.length > 0) {
				const frame = frames[frames.length - 1];
				const next = frame.children.next();
				if (!next.done) enter(next.value);
				else {
					Object.freeze(frame.value);
					ancestors.delete(frame.value);
					frames.pop();
				}
			}
			if (typeof value === "object" && value !== null) immutableSnapshots.add(value);
			return value;
		};
		pushSnapshotChildren = (item, pending) => {
			if (isProxy(item)) throw new TypeError("Immutable JSON snapshots cannot contain proxies");
			const prototype = Object.getPrototypeOf(item);
			if (!Array.isArray(item) && prototype !== Object.prototype && prototype !== null) throw new TypeError("Immutable JSON snapshots require ordinary objects");
			if (Array.isArray(item)) {
				for (let index = 0; index < item.length; index += 1) if (!Object.hasOwn(item, index)) throw new TypeError("Immutable JSON snapshots cannot contain sparse arrays");
			}
			for (const key of Object.getOwnPropertyNames(item)) {
				const descriptor = Object.getOwnPropertyDescriptor(item, key);
				if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) throw new TypeError("Immutable JSON snapshots cannot contain accessors");
				const child = descriptor.value;
				pending.push({
					value: child,
					exiting: false
				});
			}
		};
	})))();
}

//#endregion
//#region dist/domain/jsonValue.js
function* ownEnumerableKeys(value) {
	for (const key in value) if (Object.hasOwn(value, key)) yield key;
}
/** Validate JSON in bounded steps; cache only authenticated immutable roots. */
function* jsonValueValidationSteps(root) {
	const immutable = typeof root === "object" && root !== null && isImmutableJsonSnapshot(root) ? root : undefined;
	if (immutable !== undefined && immutableValidation.has(immutable)) return immutableValidation.get(immutable);
	const finish = (issue) => {
		if (immutable !== undefined) immutableValidation.set(immutable, issue);
		return issue;
	};
	const pending = [];
	let value = root;
	let depth = 0;
	let inspect = true;
	let examined = 0;
	for (;;) {
		if (inspect) {
			if (examined++ === 4096) {
				examined = 0;
				yield;
			}
			if (depth > 1e3) return finish(`JSON value exceeds maximum nesting depth of ${MAX_JSON_DEPTH}. This release has no runtime override.`);
			if (typeof value === "object" && value !== null && types.isProxy(value)) return finish("JSON values cannot contain proxies");
			if (value === null || typeof value === "string" || typeof value === "boolean") {
				inspect = false;
			} else if (typeof value === "number") {
				if (!Number.isFinite(value)) return finish("JSON numbers must be finite");
				inspect = false;
			} else if (Array.isArray(value)) {
				pending.push({
					kind: "array",
					value,
					depth,
					index: 0
				});
				inspect = false;
			} else if (isRecord(value)) {
				const prototype = Object.getPrototypeOf(value);
				if (prototype !== Object.prototype && prototype !== null) return finish("JSON objects require ordinary data properties");
				for (const key of Object.getOwnPropertySymbols(value)) if (Object.getOwnPropertyDescriptor(value, key)?.enumerable === true) return finish("JSON object keys must be strings");
				pending.push({
					kind: "object",
					value,
					depth,
					keys: ownEnumerableKeys(value)
				});
				inspect = false;
			} else return finish("Invalid JSON value");
			continue;
		}
		const frame = pending[pending.length - 1];
		if (frame === undefined) return finish(undefined);
		if (frame.kind === "array") {
			if (frame.index >= frame.value.length) {
				pending.pop();
				continue;
			}
			const index = frame.index++;
			const descriptor = Object.getOwnPropertyDescriptor(frame.value, index);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) return finish("JSON arrays require dense data properties without accessors");
			value = descriptor.value;
			depth = frame.depth + 1;
			inspect = true;
			continue;
		}
		const next = frame.keys.next();
		if (next.done) {
			pending.pop();
			continue;
		}
		const descriptor = Object.getOwnPropertyDescriptor(frame.value, next.value);
		if (descriptor?.enumerable !== true) continue;
		if (!Object.hasOwn(descriptor, "value")) return finish("JSON objects cannot contain accessors");
		value = descriptor.value;
		depth = frame.depth + 1;
		inspect = true;
	}
}
var MAX_JSON_DEPTH, isRecord, immutableValidation, jsonValueValidationIssue, preserveJsonValue, validatedJsonValue, jsonValueSchema, ownedJsonValueSchema, objectValidation, objectProjection, jsonObjectSchema, ownedJsonObjectSchema;
function init_jsonValue() {
	return (init_jsonValue = __esmMin((() => {
		init_immutableJson();
		MAX_JSON_DEPTH = 1e3;
		isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
		immutableValidation = new WeakMap();
		jsonValueValidationIssue = (root) => {
			const steps = jsonValueValidationSteps(root);
			for (;;) {
				const step = steps.next();
				if (step.done) return step.value;
			}
		};
		preserveJsonValue = (value) => {
			const immutableCandidate = value;
			if (isImmutableJsonSnapshot(immutableCandidate)) return value;
			if (Array.isArray(value)) {
				const copy = [];
				for (let index = 0; index < value.length; index += 1) copy.push(preserveJsonValue(value[index]));
				return copy;
			}
			if (value !== null && typeof value === "object") {
				const copy = {};
				for (const key of ownEnumerableKeys(value)) Object.defineProperty(copy, key, {
					value: preserveJsonValue(value[key]),
					enumerable: true,
					configurable: true,
					writable: true
				});
				return copy;
			}
			return value;
		};
		validatedJsonValue = z.unknown().superRefine((value, context) => {
			const issue = jsonValueValidationIssue(value);
			if (issue !== undefined) context.addIssue({
				code: "custom",
				message: issue,
				continue: false
			});
		}).transform((value) => value);
		validatedJsonValue._zod.toJSONSchema = () => ({});
		jsonValueSchema = z.unknown().nonoptional().pipe(validatedJsonValue).transform(preserveJsonValue);
		jsonValueSchema._zod.toJSONSchema = () => ({});
		ownedJsonValueSchema = z.unknown().nonoptional().pipe(validatedJsonValue);
		ownedJsonValueSchema._zod.toJSONSchema = () => ({});
		objectValidation = z.custom(isRecord, "Expected JSON object");
		objectProjection = () => ({
			type: "object",
			additionalProperties: {}
		});
		objectValidation._zod.toJSONSchema = objectProjection;
		jsonObjectSchema = jsonValueSchema.pipe(objectValidation);
		jsonObjectSchema._zod.toJSONSchema = objectProjection;
		ownedJsonObjectSchema = ownedJsonValueSchema.pipe(objectValidation);
		ownedJsonObjectSchema._zod.toJSONSchema = objectProjection;
	})))();
}

//#endregion
//#region dist/artifacts/AnalysisCleanupLease.js
var AnalysisCleanupLease, AnalysisCleanupLeaseGroup;
function init_AnalysisCleanupLease() {
	return (init_AnalysisCleanupLease = __esmMin((() => {
		AnalysisCleanupLease = class AnalysisCleanupLease {
			cleanup;
			#released = false;
			#releasePromise;
			#groups = new Set();
			/** Whether this exact owner has confirmed release. */
			get released() {
				return this.#released;
			}
			#resourceOwner;
			#resources;
			get cleanupResources() {
				return this.#resourceOwner === undefined ? this.#resources : this.#resourceOwner.cleanupResources;
			}
			/** Adopt exact close authority while retaining its live labels across retries. */
			static forCloseOwner(owner, resource) {
				return new AnalysisCleanupLease(() => owner.close(), !("cleanupResources" in owner) ? [resource] : { get cleanupResources() {
					return owner.cleanupResources;
				} });
			}
			constructor(cleanup, resources) {
				this.cleanup = cleanup;
				if (resources !== undefined && "cleanupResources" in resources) {
					this.#resourceOwner = resources;
					this.#resources = undefined;
				} else {
					this.#resourceOwner = undefined;
					this.#resources = resources === undefined ? undefined : [...resources];
				}
			}
			release() {
				if (this.#released) return Promise.resolve();
				if (this.#releasePromise !== undefined) return this.#releasePromise;
				const attempt = Promise.resolve().then(async () => {
					await this.cleanup();
					this.#released = true;
					for (const group of this.#groups) group.ownerReleased(this);
					this.#groups.clear();
				}).finally(() => {
					if (this.#releasePromise === attempt) this.#releasePromise = undefined;
				});
				this.#releasePromise = attempt;
				return attempt;
			}
			/** Binding can follow a concurrent retry that already confirmed release. */
			bindCleanupError(error) {
				new AnalysisCleanupLeaseGroup(error, [this], { preserveResourceAttribution: true });
			}
			/** Bind one aggregate error to every exact lease in a failed retry set. */
			bindCleanupGroup(group) {
				if (this.#released) {
					group.ownerReleased(this);
					return;
				}
				for (const retained of this.#groups) if (!retained.hasLiveError) this.#groups.delete(retained);
				this.#groups.add(group);
			}
		};
		AnalysisCleanupLeaseGroup = class {
			#error;
			#pending;
			constructor(error, owners, options = {}) {
				this.#error = new WeakRef(error);
				this.#pending = new Set(owners);
				if (this.#pending.size === 0) return;
				if (options.preserveResourceAttribution === true) error.bindCleanupCompletionOwner(this);
				else error.bindCleanupResourceOwner(this);
				for (const owner of this.#pending) owner.bindCleanupGroup(this);
			}
			/** Unlabelled owners keep attribution unknown; never match resources by text. */
			get cleanupResources() {
				if ([...this.#pending].some((owner) => owner.cleanupResources === undefined)) return undefined;
				return [...new Set([...this.#pending].flatMap((owner) => owner.cleanupResources ?? []))];
			}
			get hasLiveError() {
				return this.#error.deref() !== undefined;
			}
			ownerReleased(owner) {
				if (!this.#pending.delete(owner) || this.#pending.size > 0) return;
				this.#error.deref()?.resolveCleanup();
				this.#pending.clear();
			}
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactResourceScope.js
var ArtifactResourceRetryFailure, ArtifactResourceScope, cleanup;
function init_ArtifactResourceScope() {
	return (init_ArtifactResourceScope = __esmMin((() => {
		init_result();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		ArtifactResourceRetryFailure = class extends ArtifactReaderFailure {
			failedOwners;
			cleanupLeases;
			constructor(failures, message, options) {
				super("unavailable", message, options);
				this.failedOwners = failures.map(({ owner }) => owner);
				this.cleanupLeases = [...new Set(failures.map(({ lease }) => lease))];
			}
		};
		ArtifactResourceScope = class {
			#pending = new Set();
			#leases = new WeakMap();
			#active = new Set();
			#draining;
			#closeInFlight;
			#closeHooks = [];
			#closed = false;
			get hasPending() {
				return this.#pending.size > 0;
			}
			/** Labels come from the exact retained owners, never from diagnostic text. */
			get cleanupResources() {
				return [...new Set([...this.#pending].flatMap((owner) => {
					const lease = this.#lease(owner);
					return lease.released ? [] : lease.cleanupResources ?? [owner.resource];
				}))];
			}
			/** Admit a resource operation while the scope remains open. */
			async run(operation) {
				while (true) {
					if (this.#closed) throw new ArtifactReaderFailure("unavailable", "Artifact resource scope is closed");
					if (this.#draining !== undefined) await this.#draining;
					if (this.#closed) throw new ArtifactReaderFailure("unavailable", "Artifact resource scope is closed");
					if (this.#pending.size > 0) {
						await this.retryCleanup();
						continue;
					}
					const running = Promise.resolve().then(operation);
					this.#active.add(running);
					try {
						return await running;
					} finally {
						this.#active.delete(running);
					}
				}
			}
			/** Attempt cleanup now and retain the same owner if it fails. */
			async release(owner) {
				try {
					await this.#lease(owner).release();
					this.#pending.delete(owner);
					return { kind: "released" };
				} catch (cause) {
					this.#pending.add(owner);
					this.#observeCleanupFailure(owner, cause);
					return {
						kind: "failed",
						cause,
						owner,
						lease: this.#lease(owner)
					};
				}
			}
			/** Compose initial cleanup authority without confusing it with an independent primary. */
			cleanupFailure(outcome, failures, partialObservation) {
				const observations = failures.map(({ cause, owner }) => ArtifactReaderFailure.cleanupObservation(cause, owner.resource));
				const primary = outcome.kind === "failed" ? outcome.cause : failures[0].cause;
				const inherited = outcome.kind === "failed" ? artifactPrimaryCleanupLeases(primary) : [];
				return ArtifactReaderFailure.withCleanup(primary, {
					reason: observations.map(({ reason }) => reason).join("; "),
					resources: [...new Set(observations.flatMap(({ resources }) => resources))]
				}, partialObservation, inherited === undefined ? undefined : [...new Set([...inherited, ...failures.map(({ lease }) => lease)])]);
			}
			/** Adopt an owner after another boundary's cleanup attempt failed. */
			retain(owner) {
				this.#pending.add(owner);
			}
			/** Retry retained owners without closing resource admission. */
			retryCleanup() {
				if (this.#draining !== undefined) return this.#draining;
				this.#draining = this.#drainAndRetry().finally(() => {
					this.#draining = undefined;
				});
				return this.#draining;
			}
			/**
			* Run after retained owners are released. Hooks stay registered so a later
			* close retries them, and a failing hook does not skip the ones after it.
			* Concurrent closes share one in-flight attempt.
			*/
			addCloseHook(hook) {
				this.#closeHooks.push(hook);
			}
			/** Stop admission, wait for active operations, and retry every retained owner. */
			close() {
				this.#closed = true;
				if (this.#closeInFlight !== undefined) return this.#closeInFlight;
				const attempt = this.#finishClose();
				let published;
				published = attempt.finally(() => {
					if (this.#closeInFlight === published) this.#closeInFlight = undefined;
				});
				this.#closeInFlight = published;
				return published;
			}
			/** Every registered hook runs. One failure is returned unchanged; several are aggregated. */
			async #runCloseHooks() {
				const failures = [];
				for (const hook of this.#closeHooks) {
					try {
						await hook();
					} catch (cause) {
						failures.push(cause);
					}
				}
				if (failures.length === 0) return ok(undefined);
				if (failures.length === 1) return err(failures[0]);
				return err(new AggregateError(failures, failures.map((cause) => cause instanceof Error ? cause.message : String(cause)).join("; ")));
			}
			async #finishClose() {
				const cleanup = await this.retryCleanup().then(() => ok(undefined), (cause) => err(cause));
				const hooks = await this.#runCloseHooks();
				if (!cleanup.ok && !hooks.ok) throw this.#composeCloseFailures(cleanup.error, hooks.error);
				if (!hooks.ok) throw hooks.error;
				if (!cleanup.ok) throw cleanup.error;
			}
			/**
			* Report both outstanding owners. The pending set and the close hook stay
			* registered, so the next close retries each failed path.
			*/
			#composeCloseFailures(cleanup, hookFailure) {
				const retained = ArtifactReaderFailure.cleanupObservation(cleanup, "retained artifact cleanup");
				const hook = ArtifactReaderFailure.cleanupObservation(hookFailure, "close hook");
				const resources = [...new Set([...retained.resources, ...hook.resources])];
				const options = {
					cause: new AggregateError([cleanup, hookFailure], "Retained cleanup and a close hook both failed"),
					cleanup: {
						reason: `${retained.reason}; ${hook.reason}`,
						resources
					}
				};
				const message = `Artifact cleanup remains incomplete: ${resources.join(", ")}`;
				if (cleanup instanceof ArtifactResourceRetryFailure) return new ArtifactResourceRetryFailure(cleanup.failedOwners.map((owner) => ({
					owner,
					lease: this.#lease(owner)
				})), message, options);
				return new ArtifactReaderFailure("unavailable", message, options);
			}
			async #drainAndRetry() {
				while (this.#active.size > 0) await Promise.allSettled(this.#active);
				const failures = [];
				for (const owner of this.#pending) {
					try {
						await this.#lease(owner).release();
						this.#pending.delete(owner);
					} catch (cause) {
						this.#observeCleanupFailure(owner, cause);
						failures.push({
							owner,
							cause
						});
					}
				}
				if (failures.length === 0) return;
				const observations = failures.map(({ owner, cause }) => ArtifactReaderFailure.cleanupObservation(cause, owner.kind === "lease" && owner.lease instanceof AnalysisCleanupLease ? owner.lease.cleanupResources ?? owner.resource : owner.resource));
				const resources = [...new Set(observations.flatMap(({ resources }) => resources))];
				throw new ArtifactResourceRetryFailure(failures.map(({ owner }) => ({
					owner,
					lease: this.#lease(owner)
				})), `Artifact cleanup remains incomplete: ${resources.join(", ")}`, {
					cause: new AggregateError(failures.map(({ cause }) => cause), "One or more artifact resources remain owned"),
					cleanup: {
						reason: observations.map(({ reason }) => reason).join("; "),
						resources
					}
				});
			}
			/** This boundary owns the latest parsed child cleanup facts for a composite owner. */
			#observeCleanupFailure(owner, cause) {
				const retained = this.#leases.get(owner);
				if (retained !== undefined) retained.resources = [...ArtifactReaderFailure.cleanupObservation(cause, owner.resource).resources];
			}
			#lease(owner) {
				if (owner.kind === "lease" && owner.lease instanceof AnalysisCleanupLease) return owner.lease;
				const previous = this.#leases.get(owner);
				if (previous !== undefined) return previous.lease;
				const retained = {
					resources: [owner.resource],
					lease: new AnalysisCleanupLease(() => cleanup(owner), { get cleanupResources() {
						return retained.resources;
					} })
				};
				this.#leases.set(owner, retained);
				return retained.lease;
			}
		};
		cleanup = async (owner) => {
			switch (owner.kind) {
				case "lease":
					await owner.lease.release();
					return;
				case "javascript-source-analysis":
					await owner.analysis.close();
					return;
				case "reader":
					await owner.reader.close();
					return;
				case "file-handle":
				case "directory-handle":
					await owner.handle.close();
					return;
				case "output-tree":
					await owner.tree.rollback();
					return;
				case "staged-output":
					await owner.output.close();
					return;
				case "private-runtime-root": await owner.root.close();
			}
		};
	})))();
}

//#endregion
//#region dist/process/RuntimeControlUnavailableError.js
var RuntimeControlUnavailableError, runtimeControlCapabilityError;
function init_RuntimeControlUnavailableError() {
	return (init_RuntimeControlUnavailableError = __esmMin((() => {
		init_analysisErrorCore();
		RuntimeControlUnavailableError = class extends Error {
			retryable;
			/** Caller-facing recovery, when the owner knows a specific one. */
			remediationAction;
			constructor(message, options) {
				super(message, options);
				this.retryable = options?.retryable ?? false;
				this.remediationAction = options?.remediationAction;
			}
		};
		runtimeControlCapabilityError = (providerId, operation, cause) => new AnalysisCapabilityUnavailableError(providerId, operation, cause.message, {
			cause,
			retryable: cause.retryable,
			...cause.remediationAction === undefined ? {} : {
				userMessage: cause.message,
				remediationAction: cause.remediationAction
			}
		});
	})))();
}

//#endregion
//#region dist/domain/dosMz.js
var fixedDosMzDeclarations, readDosMzDeclarations, dosMzDeclaredImageByteLength, mzWindowsHeaderLayoutLimitation, observeMzWindowsHeader, observeWindowsHeader, windowsHeaderSignature, parseDosMzHeader, parseDeclaredDosMzHeader, parseMzHeaderEvidence, parseDeclaredMzHeaderEvidence, withMzWindowsHeaderSignature, readRelocations;
function init_dosMz() {
	return (init_dosMz = __esmMin((() => {
		init_result();
		fixedDosMzDeclarations = (bytes) => {
			const relocationCount = bytes.readUInt16LE(6);
			const relocationTableOffset = bytes.readUInt16LE(24);
			return {
				lastPageBytes: bytes.readUInt16LE(2),
				pages: bytes.readUInt16LE(4),
				headerBytes: bytes.readUInt16LE(8) * 16,
				relocationCount,
				relocationTableOffset,
				relocationTableEnd: relocationTableOffset + relocationCount * 4,
				entrySegment: bytes.readUInt16LE(22),
				entryOffset: bytes.readUInt16LE(20)
			};
		};
		readDosMzDeclarations = (bytes) => bytes.length < 28 || bytes.toString("latin1", 0, 2) !== "MZ" ? err("invalid or truncated DOS MZ header") : ok(fixedDosMzDeclarations(bytes));
		dosMzDeclaredImageByteLength = ({ pages, lastPageBytes }) => {
			if (pages === 0 || lastPageBytes > 511) return err("invalid DOS MZ page count or final-page size");
			return ok((pages - 1) * 512 + (lastPageBytes === 0 ? 512 : lastPageBytes));
		};
		mzWindowsHeaderLayoutLimitation = (header) => header.offset < 64 ? `Unsupported overlapping ${header.signature} header at file offset ${String(header.offset)}; this reader requires the Windows header outside the 64-byte DOS header` : undefined;
		observeMzWindowsHeader = (bytes, fileSize = bytes.length, signatureEvidence) => observeWindowsHeader(bytes, fileSize, signatureEvidence);
		observeWindowsHeader = (bytes, fileSize, signatureEvidence, declarations) => {
			if (bytes.length < 64) return fileSize >= 64 ? { state: "header-needed" } : { state: "absent" };
			const { headerBytes, relocationCount, relocationTableOffset: tableStart, relocationTableEnd: tableEnd } = declarations ?? fixedDosMzDeclarations(bytes);
			if (headerBytes !== 0 && relocationCount > 0 && tableStart < 64 && tableEnd > 60) return { state: "absent" };
			const offset = bytes.readUInt32LE(60);
			if (offset === 0) return { state: "absent" };
			const inlineSignature = offset < bytes.length ? bytes.subarray(offset, Math.min(offset + 4, bytes.length)) : undefined;
			const available = signatureEvidence?.offset === offset ? signatureEvidence.bytes : inlineSignature;
			const signature = windowsHeaderSignature(available);
			if (signature !== "other" && signature !== "unobserved") return {
				state: "declared",
				offset,
				signature
			};
			if (headerBytes >= 64 && relocationCount > 0 && tableEnd <= 60 && (signature === "other" || fileSize - offset < 2)) return { state: "absent" };
			if (headerBytes === 0 || headerBytes >= 64) {
				const remaining = fileSize - offset;
				const needsMore = available === undefined && remaining >= 2 || available !== undefined && available.length < 2 && remaining >= 2 || available !== undefined && available.length >= 2 && available.toString("latin1", 0, 2) === "PE" && available.length < 4 && remaining >= 4;
				if (needsMore && signatureEvidence?.offset !== offset) return {
					state: "signature-needed",
					offset
				};
				return {
					state: "candidate",
					offset,
					signature
				};
			}
			if (signature === "other") return { state: "absent" };
			const observedPePrefix = available !== undefined && available.length >= 2 && available.toString("latin1", 0, 2) === "PE";
			if (fileSize - offset < (observedPePrefix ? 4 : 2)) return { state: "absent" };
			return {
				state: "signature-needed",
				offset
			};
		};
		windowsHeaderSignature = (bytes) => {
			if (bytes === undefined || bytes.length < 2) return "unobserved";
			const first = bytes[0];
			const second = bytes[1];
			if (first === 78 && second === 69) return "NE";
			if (first === 76 && second === 69) return "LE";
			if (first === 76 && second === 88) return "LX";
			if (first !== 80 || second !== 69) return "other";
			if (bytes.length < 4) return "unobserved";
			return bytes[2] === 0 && bytes[3] === 0 ? "PE" : "other";
		};
		parseDosMzHeader = (bytes, fileSize = bytes.length) => parseDeclaredDosMzHeader(bytes, fileSize, readDosMzDeclarations(bytes));
		parseDeclaredDosMzHeader = (bytes, fileSize, declarations) => {
			if (!declarations.ok) return declarations;
			if (!Number.isSafeInteger(fileSize) || fileSize < bytes.length) return err("invalid DOS MZ file length");
			const extent = dosMzDeclaredImageByteLength(declarations.value);
			if (!extent.ok) return extent;
			const imageBytes = extent.value;
			const { headerBytes, relocationCount, relocationTableOffset, relocationTableEnd: tableEnd, entryOffset, entrySegment } = declarations.value;
			if (headerBytes < 28 || headerBytes >= imageBytes) return err("invalid DOS MZ header size or empty load module");
			if (imageBytes > fileSize) return err("truncated DOS MZ load module");
			if (relocationCount > 0 && (relocationTableOffset < 28 || tableEnd > headerBytes)) return err("DOS MZ relocation table lies outside its header");
			if (relocationCount > 0 && tableEnd > bytes.length) return err("truncated DOS MZ relocation table");
			const moduleBytes = imageBytes - headerBytes;
			const relocations = readRelocations(bytes, relocationTableOffset, relocationCount, headerBytes, moduleBytes);
			if (!relocations.ok) return relocations;
			if (entrySegment * 16 + entryOffset >= moduleBytes) return err("DOS MZ entry point lies outside its initialized load module");
			return ok({
				headerBytes,
				imageBytes,
				moduleBytes,
				overlayBytes: fileSize - imageBytes,
				relocationCount,
				relocationTableOffset,
				relocations: relocations.value,
				entrySegment,
				entryOffset
			});
		};
		parseMzHeaderEvidence = (bytes, fileSize = bytes.length, signatureEvidence) => parseDeclaredMzHeaderEvidence(bytes, fileSize, readDosMzDeclarations(bytes), signatureEvidence);
		parseDeclaredMzHeaderEvidence = (bytes, fileSize, declarations, signatureEvidence) => {
			const fields = declarations.ok ? declarations.value : undefined;
			const needed = fields !== undefined && Number.isSafeInteger(fileSize) && fileSize >= bytes.length && fields.relocationCount > 0 && fields.relocationTableEnd > bytes.length && fields.relocationTableEnd <= fields.headerBytes && fields.relocationTableEnd <= fileSize;
			return {
				declarations,
				...needed ? { relocationTableRead: {
					offset: 0,
					byteLength: fields.relocationTableEnd
				} } : {},
				dos: parseDeclaredDosMzHeader(bytes, fileSize, declarations),
				windowsHeader: observeWindowsHeader(bytes, fileSize, signatureEvidence, fields)
			};
		};
		withMzWindowsHeaderSignature = (bytes, fileSize, evidence, signature) => ({
			...evidence,
			windowsHeader: observeWindowsHeader(bytes, fileSize, signature, evidence.declarations.ok ? evidence.declarations.value : undefined)
		});
		readRelocations = (bytes, relocationTableOffset, relocationCount, headerBytes, moduleBytes) => {
			const relocations = [];
			for (let index = 0; index < relocationCount; index += 1) {
				const record = relocationTableOffset + index * 4;
				const offset = bytes.readUInt16LE(record);
				const segment = bytes.readUInt16LE(record + 2);
				const moduleOffset = segment * 16 + offset;
				if (moduleOffset + 2 > moduleBytes) return err(`DOS MZ relocation ${index} points outside its load module`);
				relocations.push({
					segment,
					offset,
					moduleOffset,
					fileOffset: headerBytes + moduleOffset
				});
			}
			return ok(relocations);
		};
	})))();
}

//#endregion
//#region dist/domain/peCoffHeader.js
var readPeCoffHeader;
function init_peCoffHeader() {
	return (init_peCoffHeader = __esmMin((() => {
		init_result();
		readPeCoffHeader = (bytes) => {
			if (bytes.length < 20) return err({
				kind: "malformed",
				message: "PE COFF header is truncated"
			});
			return ok({
				machine: bytes.readUInt16LE(0),
				sectionCount: bytes.readUInt16LE(2),
				optionalHeaderSize: bytes.readUInt16LE(16),
				characteristics: bytes.readUInt16LE(18)
			});
		};
	})))();
}

//#endregion
//#region dist/domain/peOptionalHeader.js
var readPeOptionalHeaderIdentity, readPeOptionalHeaderFixedFields, readDirectory, readPeOptionalHeaderDirectory, readPeOptionalHeaderStructure;
function init_peOptionalHeader() {
	return (init_peOptionalHeader = __esmMin((() => {
		init_result();
		readPeOptionalHeaderIdentity = (bytes) => {
			if (bytes.byteLength < 2) return err({
				kind: "malformed",
				reason: "truncated-magic",
				message: "truncated PE optional header"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const magic = view.getUint16(0, true);
			if (magic !== 267 && magic !== 523) return err({
				kind: "unsupported",
				reason: "unsupported-magic",
				message: "Only PE32 and PE32+ image optional headers are supported"
			});
			const bits = magic === 523 ? 64 : 32;
			return ok({
				magic,
				bits,
				format: bits === 64 ? "pe32-plus" : "pe32"
			});
		};
		readPeOptionalHeaderFixedFields = (bytes) => {
			const identity = readPeOptionalHeaderIdentity(bytes);
			if (!identity.ok) return identity;
			const { bits } = identity.value;
			const directoryOffset = bits === 64 ? 112 : 96;
			if (bytes.byteLength < 64) return err({
				kind: "malformed",
				reason: "truncated-fixed-fields",
				message: "truncated PE optional header"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			return ok({
				...identity.value,
				imageBase: bits === 64 ? view.getBigUint64(24, true) : BigInt(view.getUint32(28, true)),
				sectionAlignment: view.getUint32(32, true),
				fileAlignment: view.getUint32(36, true),
				sizeOfImage: view.getUint32(56, true),
				sizeOfHeaders: view.getUint32(60, true),
				directoryOffset,
				directoryCountOffset: directoryOffset - 4
			});
		};
		readDirectory = (view, offset) => ({
			address: view.getUint32(offset, true),
			size: view.getUint32(offset + 4, true),
			offset
		});
		readPeOptionalHeaderDirectory = (bytes, fixed, index) => {
			if (bytes.byteLength < fixed.directoryOffset) return { state: "count-unavailable" };
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const count = view.getUint32(fixed.directoryCountOffset, true);
			if (index >= count) return {
				state: "absent",
				count
			};
			const offset = fixed.directoryOffset + index * 8;
			if (offset > bytes.byteLength - 8) return {
				state: "truncated",
				count
			};
			return {
				state: "present",
				count,
				directory: readDirectory(view, offset)
			};
		};
		readPeOptionalHeaderStructure = (bytes) => {
			const parsed = readPeOptionalHeaderFixedFields(bytes);
			if (!parsed.ok) return parsed;
			const fixed = parsed.value;
			if (bytes.byteLength < fixed.directoryOffset) return err({
				kind: "malformed",
				reason: "truncated-fixed-fields",
				message: "truncated PE optional header"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const directoryCount = view.getUint32(fixed.directoryCountOffset, true);
			if (directoryCount > Math.floor((bytes.byteLength - fixed.directoryOffset) / 8)) return err({
				kind: "malformed",
				reason: "truncated-directory-table",
				message: "truncated PE data-directory table"
			});
			const dataDirectories = Array.from({ length: directoryCount }, (_, index) => readDirectory(view, fixed.directoryOffset + index * 8));
			return ok({
				...fixed,
				directoryCount,
				dataDirectories
			});
		};
	})))();
}

//#endregion
//#region dist/domain/windowsNativeArtifact.js
var WINDOWS_NATIVE_ARTIFACT, WindowsNativeArtifactError, parseWindowsNativeManifest, validateWindowsX64Artifact, validateWindowsNativeArtifact, createWindowsNativeManifest;
function init_windowsNativeArtifact() {
	return (init_windowsNativeArtifact = __esmMin((() => {
		init_dosMz();
		init_peCoffHeader();
		init_peOptionalHeader();
		init_result();
		WINDOWS_NATIVE_ARTIFACT = {
			platform: "win32",
			architecture: "x64",
			abiVersion: 1,
			nodeApiVersion: 8,
			artifact: "rea-windows-x64.node"
		};
		WindowsNativeArtifactError = class extends Error {
			_tag = "WindowsNativeArtifactError";
		};
		parseWindowsNativeManifest = (value, packageVersion) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) return err(new WindowsNativeArtifactError("Windows native artifact manifest must be an object"));
			const manifest = value;
			const keys = [
				"packageVersion",
				...Object.keys(WINDOWS_NATIVE_ARTIFACT),
				"artifactSha256"
			];
			if (Object.keys(manifest).length !== keys.length || keys.some((key) => !Object.hasOwn(manifest, key))) return err(new WindowsNativeArtifactError("Windows native artifact manifest has missing or unknown fields"));
			for (const [key, expected] of Object.entries(WINDOWS_NATIVE_ARTIFACT)) if (manifest[key] !== expected) return err(new WindowsNativeArtifactError(`Windows native artifact manifest has an invalid ${key}`));
			if (typeof manifest.packageVersion !== "string") return err(new WindowsNativeArtifactError("Windows native artifact manifest has an invalid packageVersion"));
			if (typeof manifest.artifactSha256 !== "string" || !/^[a-f0-9]{64}$/u.test(manifest.artifactSha256)) return err(new WindowsNativeArtifactError("Windows native artifact manifest has an invalid artifactSha256"));
			if (manifest.packageVersion !== packageVersion) return err(new WindowsNativeArtifactError("Windows native artifact belongs to another REA version"));
			return ok({
				...WINDOWS_NATIVE_ARTIFACT,
				packageVersion: manifest.packageVersion,
				artifactSha256: manifest.artifactSha256
			});
		};
		validateWindowsX64Artifact = (bytes) => {
			if (bytes.length < 64 || bytes.toString("latin1", 0, 2) !== "MZ") return err(new WindowsNativeArtifactError("Windows native artifact is not a PE image"));
			const observed = observeMzWindowsHeader(bytes);
			if (observed.state !== "declared" || observed.signature !== "PE") return err(new WindowsNativeArtifactError("Windows native artifact is not a Windows x64 PE32+ image"));
			const offset = observed.offset;
			const coff = readPeCoffHeader(bytes.subarray(offset + 4, offset + 24));
			if (!coff.ok || coff.value.machine !== 34404 || coff.value.optionalHeaderSize > bytes.length - offset - 24) return err(new WindowsNativeArtifactError("Windows native artifact is not a Windows x64 PE32+ image"));
			const optional = readPeOptionalHeaderIdentity(bytes.subarray(offset + 24, offset + 24 + coff.value.optionalHeaderSize));
			if (!optional.ok || optional.value.bits !== 64) return err(new WindowsNativeArtifactError("Windows native artifact is not a Windows x64 PE32+ image"));
			return ok(undefined);
		};
		validateWindowsNativeArtifact = (manifest, bytes) => {
			if (createHash("sha256").update(bytes).digest("hex") !== manifest.artifactSha256) return err(new WindowsNativeArtifactError("Windows native artifact SHA-256 does not match package metadata"));
			return validateWindowsX64Artifact(bytes);
		};
		createWindowsNativeManifest = (packageVersion, bytes) => {
			const valid = validateWindowsX64Artifact(bytes);
			if (!valid.ok) return valid;
			return parseWindowsNativeManifest({
				...WINDOWS_NATIVE_ARTIFACT,
				packageVersion,
				artifactSha256: createHash("sha256").update(bytes).digest("hex")
			}, packageVersion);
		};
	})))();
}

//#endregion
//#region dist/windows/WindowsNativeLoader.js
var windowsHandleSchema, windowsFileIdentitySchema, inspectionSchema, bindingSchema, missingWindowsNativeFileReason, WINDOWS_NATIVE_LOAD_REFUSED_REMEDIATION, readPackagedWindowsNativeFile, loadWindowsNativeAuthority, cached, systemWindowsNativeAuthority, requireWindowsNativeAuthority;
function init_WindowsNativeLoader() {
	return (init_WindowsNativeLoader = __esmMin((() => {
		init_windowsNativeArtifact();
		windowsHandleSchema = z.custom((value) => typeof value === "object" && value !== null && !Array.isArray(value));
		windowsFileIdentitySchema = z.strictObject({
			requestedPath: z.string(),
			finalPath: z.string(),
			filesystem: z.literal("NTFS"),
			volumeSerial: z.string().regex(/^[a-f0-9]{16}$/u),
			fileId: z.string().regex(/^[a-f0-9]{32}$/u),
			size: z.int().nonnegative().max(Number.MAX_SAFE_INTEGER),
			directory: z.boolean()
		});
		inspectionSchema = z.strictObject({
			abiVersion: z.literal(WINDOWS_NATIVE_ARTIFACT.abiVersion),
			nodeApiVersion: z.literal(WINDOWS_NATIVE_ARTIFACT.nodeApiVersion),
			architecture: z.literal(WINDOWS_NATIVE_ARTIFACT.architecture),
			filesystem: windowsFileIdentitySchema,
			privateDacl: z.literal(true),
			privateBridgeDescriptorAccess: z.literal(true),
			atomicJobAssignment: z.literal(true),
			killOnOwnerClose: z.literal(true),
			protocolStdin: z.boolean().optional(),
			/** Absent from artifacts built before owned Job Object commit limits. */
			jobMemoryLimit: z.literal(true).optional()
		});
		bindingSchema = z.strictObject({ call: z.custom((value) => typeof value === "function") });
		missingWindowsNativeFileReason = (file) => `Missing packaged Windows native file native/windows/build/${file} (ENOENT). Restore both native/windows/build/manifest.json and native/windows/build/rea-windows-x64.node from the rea-agents@${PACKAGE_METADATA.version} tarball or build them with native/windows/README.md; no native artifact was loaded.`;
		WINDOWS_NATIVE_LOAD_REFUSED_REMEDIATION = "The file matched the package manifest, so restoring or reinstalling it will not help. If Windows reports that an Application Control policy blocked the file, Smart App Control or an App Control for Business policy refused it. Windows native controls, which Ghidra and JADX need on Windows, stay unavailable; rea setup can still register clients. Run REA on a host whose policy allows this file, or ask the REA maintainers about a signed build.";
		readPackagedWindowsNativeFile = (file, read) => {
			try {
				return read();
			} catch (cause) {
				if (typeof cause === "object" && cause !== null && "code" in cause && cause.code === "ENOENT") throw new Error(missingWindowsNativeFileReason(file), { cause });
				throw cause;
			}
		};
		loadWindowsNativeAuthority = (host) => {
			if (host.platform !== "win32" || host.architecture !== "x64") return {
				available: false,
				failureStage: "host",
				reason: "REA Windows native controls require a Windows x64 host."
			};
			const nodeApiVersion = Number(host.nodeApiVersion);
			if (!Number.isSafeInteger(nodeApiVersion) || nodeApiVersion < WINDOWS_NATIVE_ARTIFACT.nodeApiVersion) return {
				available: false,
				failureStage: "host",
				reason: "REA Windows native controls require Node-API 8 or newer."
			};
			try {
				const manifest = parseWindowsNativeManifest(readPackagedWindowsNativeFile("manifest.json", () => host.readManifest()), host.packageVersion);
				if (!manifest.ok) throw manifest.error;
				const artifact = readPackagedWindowsNativeFile(WINDOWS_NATIVE_ARTIFACT.artifact, () => host.readArtifact());
				const valid = validateWindowsNativeArtifact(manifest.value, artifact);
				if (!valid.ok) throw valid.error;
				let loadedModule;
				try {
					loadedModule = host.loadArtifact();
				} catch (cause) {
					return {
						available: false,
						failureStage: "load",
						reason: `REA Windows native controls are unavailable: Windows refused to load the verified native/windows/build/rea-windows-x64.node: ${cause instanceof Error ? cause.message : String(cause)} ${WINDOWS_NATIVE_LOAD_REFUSED_REMEDIATION}`
					};
				}
				const binding = bindingSchema.parse(loadedModule);
				let observed;
				try {
					observed = binding.call("inspect", []);
				} catch (cause) {
					return {
						available: false,
						failureStage: "self-test",
						retryable: true,
						reason: `REA Windows native self-test failed: ${cause instanceof Error ? cause.message : String(cause)}`
					};
				}
				const parsed = inspectionSchema.safeParse(observed);
				if (!parsed.success) return {
					available: false,
					failureStage: "inspection",
					reason: `REA Windows native inspection is invalid: ${parsed.error.message}`
				};
				const inspection = parsed.data;
				return {
					available: true,
					authority: {
						call: binding.call,
						inspection
					}
				};
			} catch (cause) {
				return {
					available: false,
					failureStage: "artifact",
					reason: `REA Windows native controls are unavailable: ${cause instanceof Error ? cause.message : String(cause)}`
				};
			}
		};
		;
		systemWindowsNativeAuthority = () => {
			if (cached?.available === false && cached.retryable === true) cached = undefined;
			cached ??= loadWindowsNativeAuthority({
				platform: process.platform,
				architecture: process.arch,
				nodeApiVersion: process.versions.napi,
				packageVersion: PACKAGE_METADATA.version,
				readManifest: () => {
					const encoded = readFileSync(new URL("../../native/windows/build/manifest.json", new URL("../windows/WindowsNativeLoader.js", import.meta.url).href), "utf8");
					const value = JSON.parse(encoded);
					return value;
				},
				readArtifact: () => readFileSync(new URL("../../native/windows/build/rea-windows-x64.node", new URL("../windows/WindowsNativeLoader.js", import.meta.url).href)),
				loadArtifact: () => {
					const value = createRequire(new URL("../windows/WindowsNativeLoader.js", import.meta.url).href)(fileURLToPath(new URL("../../native/windows/build/rea-windows-x64.node", new URL("../windows/WindowsNativeLoader.js", import.meta.url).href)));
					return value;
				}
			});
			return cached;
		};
		requireWindowsNativeAuthority = () => {
			const loaded = systemWindowsNativeAuthority();
			if (!loaded.available) throw new Error(loaded.reason);
			return loaded.authority;
		};
	})))();
}

//#endregion
//#region dist/process/ProviderDeadline.js
var waitForAbortableDelay, ProviderStartupDeadline;
function init_ProviderDeadline() {
	return (init_ProviderDeadline = __esmMin((() => {
		waitForAbortableDelay = (milliseconds, signal) => {
			if (signal?.aborted === true) return Promise.resolve("aborted");
			return new Promise((resolve) => {
				const settle = (result) => {
					clearTimeout(timer);
					signal?.removeEventListener("abort", onAbort);
					resolve(result);
				};
				const onAbort = () => settle("aborted");
				const timer = setTimeout(() => settle("elapsed"), Math.max(0, milliseconds));
				signal?.addEventListener("abort", onAbort, { once: true });
			});
		};
		ProviderStartupDeadline = class {
			timeoutMs;
			#controller = new AbortController();
			#deadlineAt;
			#externalSignal;
			#onExternalAbort;
			#timer;
			#interruption;
			constructor(timeoutMs, signal) {
				this.timeoutMs = timeoutMs;
				if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new RangeError("Provider startup timeout must be positive");
				this.#deadlineAt = performance.now() + timeoutMs;
				this.#externalSignal = signal;
				this.#onExternalAbort = () => {
					if (this.#controller.signal.aborted) return;
					if (performance.now() >= this.#deadlineAt) {
						this.#interruption = "timeout";
						this.#abort(new DOMException("Provider startup deadline elapsed", "TimeoutError"));
						return;
					}
					this.#interruption = "cancelled";
					this.#abort(signal?.reason);
				};
				if (signal?.aborted === true) {
					this.#onExternalAbort();
					return;
				}
				signal?.addEventListener("abort", this.#onExternalAbort, { once: true });
				this.#armDeadlineTimer(timeoutMs);
			}
			/** Composite signal aborted by either the caller or the absolute deadline. */
			get signal() {
				return this.#controller.signal;
			}
			/** First control path that interrupted startup, if any. */
			get interruption() {
				return this.#interruption ?? (performance.now() >= this.#deadlineAt ? "timeout" : undefined);
			}
			/** Milliseconds still available to the next startup phase. */
			remainingMs() {
				if (this.#interruption === "timeout") return 0;
				return Math.max(0, Math.ceil(this.#deadlineAt - performance.now()));
			}
			/**
			* Wait for at most one polling interval under the shared deadline signal.
			*
			* Both timers may fire before their monotonic targets. Retain the earlier
			* of the polling target and deadline, and wait again for any residual time.
			*/
			wait(milliseconds) {
				const startedAt = performance.now();
				const targetAt = Math.min(startedAt + milliseconds, this.#deadlineAt);
				const poll = () => {
					const budget = this.remainingMs();
					const residual = Math.max(0, targetAt - performance.now());
					return waitForAbortableDelay(Math.min(residual, budget), this.signal).then((result) => {
						if (result === "aborted") return "aborted";
						const now = performance.now();
						if (now >= this.#deadlineAt) return "aborted";
						if (now >= targetAt) return "elapsed";
						return poll();
					});
				};
				return poll();
			}
			/** Release the deadline timer and external abort listener. */
			dispose() {
				this.#clearTimer();
				this.#externalSignal?.removeEventListener("abort", this.#onExternalAbort);
			}
			#abort(reason) {
				this.#clearTimer();
				this.#externalSignal?.removeEventListener("abort", this.#onExternalAbort);
				this.#controller.abort(reason);
			}
			#clearTimer() {
				if (this.#timer !== undefined) clearTimeout(this.#timer);
				this.#timer = undefined;
			}
			/**
			* Arm (or re-arm) the timer that expires the absolute monotonic deadline.
			*
			* Re-check the clock before classifying expiry, and retain the residual
			* budget when the timer arrives early.
			*/
			#armDeadlineTimer(milliseconds) {
				this.#timer = setTimeout(() => {
					this.#timer = undefined;
					if (this.#controller.signal.aborted) return;
					if (performance.now() >= this.#deadlineAt) {
						this.#interruption = "timeout";
						this.#abort(new DOMException("Provider startup deadline elapsed", "TimeoutError"));
						return;
					}
					this.#armDeadlineTimer(this.remainingMs());
				}, milliseconds);
			}
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactFileOperation.js
var ArtifactFileCleanupFailure, artifactSelectedPathErrno, mapArtifactFileFailure, artifactFilePrimaryFacts, ArtifactFileCancelled, artifactFileCompletion, bindArtifactFileCleanup, artifactFileCancellationCause, assertArtifactReadActive, withArtifactRegularFile, withArtifactFileHandle, artifactOperationCause;
function init_ArtifactFileOperation() {
	return (init_ArtifactFileOperation = __esmMin((() => {
		init_RegularFile();
		init_OwnedFileHandle();
		init_OwnedRegularFile();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		ArtifactFileCleanupFailure = class extends ArtifactReaderFailure {
			cleanupLease;
			cleanupLeases;
			fileCleanupFailure;
			constructor(fileCleanupFailure, cleanupLease) {
				const outcome = fileCleanupFailure.outcome;
				if (fileCleanupFailure.operationFailure === undefined && outcome.kind === "failed" && outcome.cause instanceof RegularFileOperationCancelled) fileCleanupFailure = new RegularFileCleanupFailure({
					...fileCleanupFailure,
					outcome: {
						kind: "failed",
						cause: artifactOperationCause(outcome.cause)
					}
				});
				const completionCancellation = fileCleanupFailure.completionCancellation;
				const primary = fileCleanupFailure.outcome.kind === "failed" ? fileCleanupFailure.outcome.cause : completionCancellation === undefined ? fileCleanupFailure.cleanupCause : new ArtifactReaderFailure("cancelled", "Artifact read cancelled during close", { cause: completionCancellation.reason });
				const projected = ArtifactReaderFailure.withCleanup(fileCleanupFailure.operationFailure !== undefined && fileCleanupFailure.outcome.kind === "failed" && Object.is(primary, fileCleanupFailure.operationFailure.operationCause) ? new ArtifactReaderFailure("io", primary instanceof Error ? primary.message : String(primary), { cause: primary }) : primary, ArtifactReaderFailure.cleanupObservation(fileCleanupFailure.cleanupCause, fileCleanupFailure.path));
				super(projected.reason, projected.message, {
					cause: fileCleanupFailure,
					cleanup: projected.cleanup,
					partialObservation: projected.partialObservation,
					cancellation: projected.cancellation,
					...projected.boundary === undefined ? {} : { boundary: projected.boundary }
				}, projected.details);
				this.cleanupLease = cleanupLease;
				this.fileCleanupFailure = fileCleanupFailure;
				const inherited = fileCleanupFailure.operationFailure === undefined && fileCleanupFailure.outcome.kind === "failed" ? artifactPrimaryCleanupLeases(fileCleanupFailure.outcome.cause) : [];
				this.cleanupLeases = inherited === undefined ? undefined : [...new Set([cleanupLease, ...inherited])];
			}
		};
		artifactSelectedPathErrno = (cause) => {
			if (!(cause instanceof Error) || !("code" in cause)) return undefined;
			switch (String(cause.code)) {
				case "ENOENT": return "ENOENT";
				case "ENOTDIR": return "ENOTDIR";
				case "ELOOP": return "ELOOP";
				case "ENAMETOOLONG": return "ENAMETOOLONG";
				default: return undefined;
			}
		};
		mapArtifactFileFailure = (cause, classify) => {
			if (!(cause instanceof ArtifactFileCleanupFailure)) return classify(cause);
			const physical = cause.fileCleanupFailure;
			if (physical.outcome.kind !== "failed") return cause;
			const primary = physical.operationFailure === undefined && physical.outcome.cause instanceof ArtifactFileCleanupFailure ? mapArtifactFileFailure(physical.outcome.cause, classify) : classify(physical.outcome.cause);
			if (Object.is(primary, physical.outcome.cause)) return cause;
			return new ArtifactFileCleanupFailure(new RegularFileCleanupFailure({
				...physical,
				outcome: {
					kind: "failed",
					cause: primary
				}
			}), cause.cleanupLease);
		};
		artifactFilePrimaryFacts = (cause) => {
			while (cause instanceof ArtifactFileCleanupFailure) {
				const physical = cause.fileCleanupFailure;
				if (physical.outcome.kind !== "failed") break;
				cause = physical.outcome.cause;
				if (physical.operationFailure !== undefined) return {
					cause,
					origin: Object.is(cause, physical.operationFailure.operationCause) ? "opaque-operation" : "owned-or-classified"
				};
			}
			return {
				cause,
				origin: "owned-or-classified"
			};
		};
		ArtifactFileCancelled = class extends ArtifactReaderFailure {
			fileCancellation;
			constructor(fileCancellation) {
				super("cancelled", "Artifact read cancelled", { cause: fileCancellation.reason });
				this.fileCancellation = fileCancellation;
			}
		};
		artifactFileCompletion = (cause) => {
			if (cause instanceof ArtifactFileCancelled) return {
				...cause.fileCancellation.outcome,
				cancellation: { reason: cause.fileCancellation.reason }
			};
			if (cause instanceof ArtifactFileCleanupFailure && cause.fileCleanupFailure.outcome.kind === "completed") return {
				...cause.fileCleanupFailure.outcome,
				cancellation: cause.fileCleanupFailure.completionCancellation
			};
			return undefined;
		};
		bindArtifactFileCleanup = (cause, error) => {
			const leases = cause instanceof ArtifactReaderFailure ? cause.cleanupLeases : undefined;
			if (leases !== undefined) new AnalysisCleanupLeaseGroup(error, leases);
		};
		artifactFileCancellationCause = (cause) => {
			return cause.cancellation === undefined ? cause.cause : cause.cancellation.reason;
		};
		assertArtifactReadActive = (signal) => {
			if (signal?.aborted) throw new ArtifactReaderFailure("cancelled", "Artifact read cancelled", { cause: signal.reason });
		};
		withArtifactRegularFile = async (path, resources, signal, operation, symlinks = "reject") => {
			let cleanupLease;
			assertArtifactReadActive(signal);
			try {
				const value = await withOwnedRegularFile(path, {
					symlinks,
					...signal === undefined ? {} : { signal },
					retainFailedClose: (owner) => {
						cleanupLease = new AnalysisCleanupLease(() => owner.close(), [path]);
						resources.retain({
							kind: "lease",
							resource: path,
							lease: cleanupLease
						});
					}
				}, async (source) => {
					assertArtifactReadActive(signal);
					return await operation(source);
				});
				return value;
			} catch (cause) {
				if (cause instanceof RegularFileCleanupFailure && cleanupLease !== undefined) throw new ArtifactFileCleanupFailure(cause, cleanupLease);
				if (cause instanceof RegularFileCancelled) throw new ArtifactFileCancelled(cause);
				throw artifactOperationCause(cause);
			}
		};
		withArtifactFileHandle = async (path, file, resources, signal, operation) => {
			const owner = new OwnedFileHandle(file);
			const cleanupLease = new AnalysisCleanupLease(() => owner.close(), [path]);
			try {
				return await withOwnedFileHandle(path, owner, {
					...signal === undefined ? {} : { signal },
					retainFailedClose: () => resources?.retain({
						kind: "lease",
						resource: path,
						lease: cleanupLease
					})
				}, operation);
			} catch (cause) {
				if (cause instanceof RegularFileCleanupFailure) throw new ArtifactFileCleanupFailure(cause, cleanupLease);
				if (cause instanceof RegularFileCancelled) throw new ArtifactFileCancelled(cause);
				throw artifactOperationCause(cause);
			}
		};
		artifactOperationCause = (cause) => cause instanceof RegularFileOperationCancelled ? new ArtifactReaderFailure("cancelled", "Artifact file operation cancelled", { cause: cause.reason }) : cause;
	})))();
}

//#endregion
//#region dist/domain/hopperStartupFailure.js
var failures, HOPPER_STARTUP_FAILURES, hopperStartupFailure, hopperStartupExitCode, isHopperStartupFailureCode;
function init_hopperStartupFailure() {
	return (init_hopperStartupFailure = __esmMin((() => {
		failures = [
			[
				70,
				"private_display_unavailable",
				"REA could not start its private Linux display. Install Xvfb, then rerun rea doctor."
			],
			[
				71,
				"x11_authorization_failed",
				"REA could not authorize its private Linux display. Install xauth, then rerun rea doctor."
			],
			[
				72,
				"unsupported_hopper_build",
				"This Hopper build is not supported for unattended Linux analysis. Unset HOPPER_LAUNCHER_PATH and rerun rea setup --yes --install-hopper, or update REA."
			],
			[
				73,
				"invalid_launch_command",
				"REA refused an unexpected Hopper launch command. Check HOPPER_LAUNCHER_PATH and rerun rea doctor."
			],
			[
				74,
				"process_ownership_mismatch",
				"REA could not verify ownership of the launched Hopper process and stopped safely. Close other Hopper sessions and retry."
			],
			[
				75,
				"hopper_exited_during_startup",
				"Hopper exited before the REA bridge was ready. In CI, run rea doctor --provider hopper --json; if Hopper showed a UI or license prompt, complete it in the runner user session, otherwise close stale Hopper sessions and retry."
			],
			[
				76,
				"unsupported_demo_dialog",
				"This Hopper demo dialog is not supported for unattended Linux analysis. Update REA or use a supported Hopper build."
			],
			[
				77,
				"unexpected_display_geometry",
				"REA's private Linux display did not match the validated layout. Close custom display overrides and retry."
			],
			[
				78,
				"x11_input_failed",
				"REA could not activate Hopper's validated demo control. Install the XTEST runtime, then rerun rea doctor."
			],
			[
				79,
				"runtime_dependency_unavailable",
				"A Linux demo-session dependency is unavailable. Rerun rea setup --yes --install-hopper, then rea doctor."
			],
			[
				80,
				"x11_socket_directory_unusable",
				"REA cannot use the host X11 socket directory for a private display. Run rea doctor --provider hopper for exact mount and namespace diagnostics."
			]
		];
		HOPPER_STARTUP_FAILURES = new Map(failures.map(([exitCode, code, message]) => [exitCode, {
			code,
			message
		}]));
		hopperStartupFailure = (exitCode) => exitCode === null ? undefined : HOPPER_STARTUP_FAILURES.get(exitCode);
		hopperStartupExitCode = (code) => failures.find(([, candidate]) => candidate === code)?.[0];
		isHopperStartupFailureCode = (value) => failures.some(([, candidate]) => candidate === value);
	})))();
}

//#endregion
//#region dist/domain/hopperErrors.js
var HopperError, HopperTimeoutError, HopperCancelledError, hopperCancelledBySignal, HopperProtocolError, HopperRemoteError, HopperProcessError, HopperStartError;
function init_hopperErrors() {
	return (init_hopperErrors = __esmMin((() => {
		init_analysisErrorBase();
		init_hopperStartupFailure();
		HopperError = class extends AnalysisError {};
		HopperTimeoutError = class extends HopperError {
			timeoutMs;
			operation;
			requestId;
			providerState;
			stage;
			launcherOutcome;
			_tag = "HopperTimeoutError";
			constructor(timeoutMs, operation, requestId, providerState = "not_started", stage = operation === undefined ? "launch" : "analysis", launcherOutcome, options = {}) {
				super(`Hopper ${operation === undefined ? "startup" : operation} timed out after ${String(timeoutMs)}ms`, options);
				this.timeoutMs = timeoutMs;
				this.operation = operation;
				this.requestId = requestId;
				this.providerState = providerState;
				this.stage = stage;
				this.launcherOutcome = launcherOutcome;
			}
		};
		HopperCancelledError = class extends HopperError {
			_tag = "HopperCancelledError";
			constructor(...parameters) {
				const errorOptions = { ...parameters[1] };
				if (parameters.length > 0) Object.defineProperty(errorOptions, "cause", {
					configurable: true,
					enumerable: true,
					value: parameters[0],
					writable: true
				});
				super("Hopper operation was cancelled", errorOptions);
			}
		};
		hopperCancelledBySignal = (signal) => signal?.aborted === true ? new HopperCancelledError(signal.reason) : new HopperCancelledError();
		HopperProtocolError = class extends HopperError {
			_tag = "HopperProtocolError";
		};
		HopperRemoteError = class extends HopperError {
			code;
			safeMessage;
			_tag = "HopperRemoteError";
			diagnosticType;
			operation;
			requestId;
			constructor(code, safeMessage, context = {}) {
				super(`Hopper request failed (${String(code)}): ${safeMessage}`, context);
				this.code = code;
				this.safeMessage = safeMessage;
				this.diagnosticType = context.diagnosticType ?? "remote";
				this.operation = context.operation;
				this.requestId = context.requestId;
			}
		};
		HopperProcessError = class extends HopperError {
			exitCode;
			_tag = "HopperProcessError";
			failureCode;
			userMessage;
			providerState;
			stage;
			diagnostic;
			operation;
			requestId;
			launcherFailure;
			constructor(exitCode, context = {}) {
				super(`Hopper bridge stopped unexpectedly with code ${String(exitCode)}`, context);
				this.exitCode = exitCode;
				this.diagnostic = context.diagnostic;
				this.operation = context.operation;
				this.requestId = context.requestId;
				this.launcherFailure = context.launcherFailure;
				const failure = hopperStartupFailure(exitCode);
				this.stage = context.stage ?? (failure === undefined ? context.operation === undefined ? "connection" : "analysis" : "launch");
				this.failureCode = failure?.code;
				this.userMessage = failure?.message;
				this.providerState = context.providerState ?? (exitCode === null ? "unknown" : "exited");
			}
		};
		HopperStartError = class extends HopperError {
			_tag = "HopperStartError";
			userMessage;
			ownerRunId;
			launcherFailure;
			launchRejection;
			constructor(options) {
				super("Hopper application bridge could not be started", options);
				this.userMessage = options?.userMessage;
				this.ownerRunId = options?.ownerRunId;
				this.launcherFailure = options?.launcherFailure;
				this.launchRejection = options?.launchRejection;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/artifactIntegrity.js
var sha256, md5, artifactIntegrityClaimSchema, artifactSha256PairSchema, artifactMd5PairSchema, artifactIntegrityPair, artifactIntegrityPairOf, artifactIntegrityDetails, projectArtifactIntegrityDetails;
function init_artifactIntegrity() {
	return (init_artifactIntegrity = __esmMin((() => {
		sha256 = z.string().regex(/^[a-f0-9]{64}$/u);
		md5 = z.string().regex(/^[a-f0-9]{32}$/u);
		artifactIntegrityClaimSchema = z.discriminatedUnion("algorithm", [z.strictObject({
			algorithm: z.literal("sha256"),
			digest: sha256
		}), z.strictObject({
			algorithm: z.literal("md5"),
			digest: md5
		})]);
		artifactSha256PairSchema = z.object({
			declared_sha256: sha256,
			observed_sha256: sha256
		});
		artifactMd5PairSchema = z.object({
			algorithm: z.literal("md5"),
			declared_md5: md5,
			observed_md5: md5
		});
		artifactIntegrityPair = (claim, observed) => claim.algorithm === "sha256" ? {
			declared_sha256: claim.digest,
			observed_sha256: observed
		} : {
			algorithm: "md5",
			declared_md5: claim.digest,
			observed_md5: observed
		};
		artifactIntegrityPairOf = (pair) => "declared_sha256" in pair ? {
			declared_sha256: pair.declared_sha256,
			observed_sha256: pair.observed_sha256
		} : {
			algorithm: pair.algorithm,
			declared_md5: pair.declared_md5,
			observed_md5: pair.observed_md5
		};
		artifactIntegrityDetails = (logicalPath, claim, observed, unpacked) => ({
			logicalPath,
			unpacked,
			...claim?.algorithm === "md5" ? {
				algorithm: "md5",
				declaredMd5: claim.digest,
				calculatedMd5: observed
			} : {
				declaredSha256: claim?.digest ?? null,
				calculatedSha256: observed
			}
		});
		projectArtifactIntegrityDetails = (details) => ({
			logical_path: details.logicalPath,
			..."declaredSha256" in details ? {
				declared_sha256: details.declaredSha256,
				calculated_sha256: details.calculatedSha256
			} : {
				algorithm: details.algorithm,
				declared_md5: details.declaredMd5,
				calculated_md5: details.calculatedMd5
			},
			unpacked: details.unpacked
		});
	})))();
}

//#endregion
//#region dist/domain/residualUnknownGraphError.js
var describeResidualUnknownGraphConstraint, InvalidResidualUnknownGraphError;
function init_residualUnknownGraphError() {
	return (init_residualUnknownGraphError = __esmMin((() => {
		describeResidualUnknownGraphConstraint = (constraint) => {
			switch (constraint.kind) {
				case "history_gap": return `Residual unknown ${constraint.unknown_id} revision history has a gap`;
				case "revision_chain": return `Residual unknown ${constraint.unknown_id} revision chain is broken`;
				case "missing_evidence": return `Residual unknown references missing evidence ${constraint.evidence_id}`;
				case "missing_unknown": return `Residual unknown references missing unknown ${constraint.related_unknown_id}`;
				case "contradicting_evidence": return `Residual unknown ${constraint.unknown_id} retains contradicting evidence`;
				case "resolution_unproven": return `Residual unknown ${constraint.unknown_id} has no qualifying resolution evidence`;
				case "dependency_cycle": return "Residual unknown dependency graph contains a cycle";
			}
		};
		InvalidResidualUnknownGraphError = class extends TypeError {
			constraint;
			constructor(constraint) {
				super(describeResidualUnknownGraphConstraint(constraint));
				this.constraint = constraint;
				this.name = "InvalidResidualUnknownGraphError";
			}
		};
	})))();
}

//#endregion
//#region dist/domain/artifactOperationError.js
var ArtifactOperationError, artifactDetailsMessage;
function init_artifactOperationError() {
	return (init_artifactOperationError = __esmMin((() => {
		init_artifactIntegrity();
		init_analysisErrorBase();
		ArtifactOperationError = class extends AnalysisError {
			operation;
			reason;
			artifactDetails;
			detail;
			_tag = "ArtifactOperationError";
			userMessage;
			admission;
			boundary;
			constructor(operation, reason, artifactDetails, detail, options) {
				super(artifactDetails === undefined ? `Artifact ${operation} failed: ${reason}` : artifactDetailsMessage(operation, reason, artifactDetails), options);
				this.operation = operation;
				this.reason = reason;
				this.artifactDetails = artifactDetails;
				this.detail = detail;
				this.admission = options?.admission;
				this.boundary = options?.boundary;
				this.userMessage = options?.userMessage ?? (options?.admission === undefined ? undefined : detail);
			}
		};
		artifactDetailsMessage = (operation, reason, details) => {
			const { logical_path, ...facts } = projectArtifactIntegrityDetails(details);
			const description = Object.entries(facts).map(([key, value]) => `${key}=${String(value ?? "unavailable")}`).join(", ");
			return `Artifact ${operation} failed: ${reason} at ${logical_path} (${description})`;
		};
	})))();
}

//#endregion
//#region dist/domain/browserObservationError.js
var browserCleanupObservation, BrowserObservationError, observationFailureMessage;
function init_browserObservationError() {
	return (init_browserObservationError = __esmMin((() => {
		init_analysisErrorBase();
		init_analysisErrorCore();
		browserCleanupObservation = (cause) => cause instanceof AnalysisError && cause.cleanup !== undefined ? cause.cleanup : {
			reason: cause instanceof Error ? cause.message : String(cause),
			resources: cause instanceof AnalysisError && cause.cleanupResources.length > 0 ? cause.cleanupResources : ["browser_transport"]
		};
		BrowserObservationError = class BrowserObservationError extends AnalysisError {
			operation;
			reason;
			_tag = "BrowserObservationError";
			cleanupIncomplete;
			userCategory;
			userMessage;
			/** Producer-supplied explanation; undefined selects the operation default. */
			detail;
			remediationAction;
			constructor(operation, reason, options) {
				super(`Browser observation ${operation} failed: ${reason}`, options);
				this.operation = operation;
				this.reason = reason;
				this.detail = options?.detail;
				this.userMessage = options?.detail ?? observationFailureMessage(operation, reason);
				this.remediationAction = options?.remediationAction;
				this.cleanupIncomplete = this.cleanup !== undefined || reason === "cleanup_failed";
				this.setCleanupResources(this.cleanup?.resources ?? (reason === "cleanup_failed" ? ["browser_transport"] : []));
				this.userCategory = reason === "cancelled" || options?.cause instanceof AnalysisCancelledError || options?.cause instanceof AnalysisError && options.cause.userCategory === "cancelled" ? "cancelled" : undefined;
			}
			/**
			* Attribute this failure to the caller's operation without discarding
			* producer facts; the original cause keeps the primary failure chain intact.
			*/
			forOperation(operation) {
				if (operation === this.operation) return this;
				return new BrowserObservationError(operation, this.reason, {
					cause: this.cause,
					...this.detail === undefined ? {} : { detail: this.detail },
					...this.remediationAction === undefined ? {} : { remediationAction: this.remediationAction },
					cleanupPrimary: this.cleanupPrimary,
					diagnostics: this.diagnostics,
					capturedOutput: this.capturedOutput,
					cleanup: this.cleanup,
					partialObservation: this.partialObservation
				});
			}
		};
		observationFailureMessage = (operation, reason) => {
			if (reason === "cancelled") return `${operation} was cancelled. Collected observations and cleanup status are reported when available.`;
			if (reason === "timeout") return `${operation} exceeded its execution deadline. Review the target's responsiveness and retained observations before retrying.`;
			if (reason === "endpoint_unreachable") return `${operation} could not reach the selected loopback debugging endpoint. Verify that the target process is running with debugging enabled and that the endpoint's port matches it, then retry.`;
			if (reason === "target_not_found") return `${operation} could not find the selected target at the debugging endpoint. Refresh target discovery for that endpoint and retry with a returned target ID.`;
			if (reason === "target_session_detached") return `${operation} lost its debugging session while the target may still exist. Refresh target discovery and attach to the selected target again.`;
			if (reason === "target_changed") return `${operation} could not retain a stable document because the target changed during observation. Retry after navigation settles; refresh target discovery if the selected page was replaced.`;
			if (reason === "service_worker_blocked") return `${operation} refused the selected page because it is controlled by or has a registered service worker while the service-worker policy is block. Set environment.service_workers to allow to permit observation, or remove the service worker registration through the browser.`;
			if (reason === "disconnected") return `${operation} lost its debugging connection. Verify that the target process is still running, refresh target discovery, and retry the observation.`;
			return undefined;
		};
	})))();
}

//#endregion
//#region dist/domain/evidenceErrors.js
var EvidenceIntegrityError, AnalysisSnapshotMismatchError, EvidenceReferenceError, EvidenceFileError;
function init_evidenceErrors() {
	return (init_evidenceErrors = __esmMin((() => {
		init_analysisErrorBase();
		EvidenceIntegrityError = class extends AnalysisError {
			_tag = "EvidenceIntegrityError";
			userMessage;
			constructor(message, options) {
				super(message, options);
				this.userMessage = options?.userMessage;
			}
		};
		AnalysisSnapshotMismatchError = class extends EvidenceIntegrityError {};
		EvidenceReferenceError = class extends EvidenceIntegrityError {
			evidenceId;
			reason;
			expected;
			actual;
			constructor(evidenceId, reason, expected, actual) {
				super(`Evidence reference ${reason}: ${evidenceId}`);
				this.evidenceId = evidenceId;
				this.reason = reason;
				this.expected = expected;
				this.actual = actual;
			}
		};
		EvidenceFileError = class extends AnalysisError {
			operation;
			reason;
			_tag = "EvidenceFileError";
			userMessage;
			/** Caller-selected path that failed, resolved against the working directory. */
			path;
			/** Present only when a write committed before cleanup failed. */
			published;
			/** Schema issues relative to the selected file's JSON root, never the request envelope. */
			contentIssues;
			constructor(operation, reason, options) {
				super(`Evidence bundle ${operation} failed: ${reason}`, options);
				this.operation = operation;
				this.reason = reason;
				this.path = options?.path;
				this.published = options?.published;
				this.userMessage = options?.userMessage;
				this.contentIssues = options?.contentIssues;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/providerSelectionError.js
var ProviderSelectionError, providerSelectionDiagnostic, providerAvailabilityOnly, providerSelectionUserMessage;
function init_providerSelectionError() {
	return (init_providerSelectionError = __esmMin((() => {
		init_analysisErrorBase();
		ProviderSelectionError = class extends AnalysisError {
			_tag = "ProviderSelectionError";
			operation;
			reason;
			requestedProviderId;
			candidateIds;
			rejections;
			remediationAction;
			userMessage;
			constructor(options) {
				const operation = options.operation ?? "open_binary";
				super(providerSelectionDiagnostic(options), {
					capturedOutput: options.capturedOutput,
					diagnostics: options.diagnostics,
					partialObservation: options.partialObservation,
					...options.cause === undefined ? {} : { cause: options.cause }
				});
				this.operation = operation;
				this.reason = options.reason;
				this.requestedProviderId = options.requestedProviderId;
				this.candidateIds = [...options.candidateIds];
				this.rejections = [...options.rejections ?? []].map((rejection) => ({
					...rejection,
					diagnostics: structuredClone(rejection.diagnostics)
				}));
				this.remediationAction = options.remediationAction;
				this.userMessage = options.userMessage ?? providerSelectionUserMessage(options);
			}
		};
		providerSelectionDiagnostic = (options) => {
			const candidates = options.candidateIds.length === 0 ? "none" : options.candidateIds.join(", ");
			return `Analysis provider selection failed (${options.reason}) for ${options.requestedProviderId}; candidates: ${candidates}`;
		};
		providerAvailabilityOnly = (rejections) => rejections !== undefined && rejections.length > 0 && rejections.every(({ origin }) => origin === "availability");
		providerSelectionUserMessage = (options) => {
			switch (options.reason) {
				case "ambiguous": return "Multiple analysis providers support this target. Choose one with provider_id, --provider, or REA_ANALYSIS_PROVIDER.";
				case "unknown_provider": return `The requested analysis provider is unknown. Choose one of: ${options.candidateIds.join(", ") || "no configured providers"}.`;
				case "provider_unavailable": return providerAvailabilityOnly(options.rejections) ? "Provider selection failed local readiness checks. No target-support refusal was reported. Review the local provider diagnostics or run `rea doctor`, then retry." : "The selected analysis provider is unavailable. Review the reported local diagnostics or run `rea doctor`, then retry.";
				case "target_unsupported": return "The selected analysis provider does not support this target. Choose another provider or open a supported extracted binary.";
				case "invalid_options": return "The analysis provider selection or open options are invalid. Correct them and try again.";
			}
		};
	})))();
}

//#endregion
//#region dist/domain/providerAdapterError.js
var ProviderAdapterError;
function init_providerAdapterError() {
	return (init_providerAdapterError = __esmMin((() => {
		init_analysisErrorBase();
		ProviderAdapterError = class extends AnalysisError {
			providerId;
			operation;
			_tag = "ProviderAdapterError";
			userMessage;
			remediationAction;
			constructor(providerId, operation, options = {}) {
				super(`Provider ${providerId} adapter failed during ${operation}`, options);
				this.providerId = providerId;
				this.operation = operation;
				this.userMessage = options.userMessage;
				this.remediationAction = options.remediationAction;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/unknownRegistryError.js
var UnknownRegistryError;
function init_unknownRegistryError() {
	return (init_unknownRegistryError = __esmMin((() => {
		init_analysisErrorBase();
		UnknownRegistryError = class extends AnalysisError {
			_tag = "UnknownRegistryError";
			constraint;
			reason;
			constructor(failure, options) {
				const reason = typeof failure === "string" ? failure : failure.kind === "history_gap" || failure.kind === "revision_chain" ? "integrity" : "constraint";
				super(`Residual unknown registry mutation failed: ${reason}`, options);
				this.reason = reason;
				this.constraint = typeof failure === "string" ? undefined : failure;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/providerOperationHealth.js
var PROVIDER_OPERATION_STATES, PROVIDER_RETRY_ACTIONS, PROVIDER_FAILURE_STAGES, providerRetryAction, sharedProviderFailureStage;
function init_providerOperationHealth() {
	return (init_providerOperationHealth = __esmMin((() => {
		PROVIDER_OPERATION_STATES = [
			"idle",
			"busy",
			"exited",
			"unreachable",
			"not_started",
			"unknown"
		];
		PROVIDER_RETRY_ACTIONS = [
			"retry",
			"wait",
			"restart_provider",
			"unknown"
		];
		PROVIDER_FAILURE_STAGES = [
			"launch",
			"connection",
			"analysis",
			"decompilation",
			"unknown"
		];
		providerRetryAction = (state, startupFailure = false) => {
			if (state === "idle") return null;
			if (startupFailure && state === "exited") return "retry";
			switch (state) {
				case "busy": return "wait";
				case "exited":
				case "unreachable": return "restart_provider";
				case "not_started": return "retry";
				case "unknown": return "unknown";
			}
		};
		sharedProviderFailureStage = (requests) => {
			const first = requests[0]?.stage;
			if (first === undefined) return null;
			return requests.every((request) => request.stage === first) ? first : "unknown";
		};
	})))();
}

//#endregion
//#region dist/domain/analysisErrorPresentation.js
var MCP_TRANSPORT_EVIDENCE_EXPORT, MCP_TRANSPORT_EVIDENCE_DISCOVERY, analysisErrorRemediationAction, analysisErrorCategory, browserErrorCategory, artifactErrorCategory, STATIC_ERROR_CATEGORIES, analysisErrorUserMessage, hopperErrorUserMessage, RESTART_OWNED_PROVIDER, RESTART_UNREACHABLE_HOPPER, hopperProcessRemediation, hopperProcessMessage, standardErrorMessage, timeoutUserMessage, timeoutRemediation, UNREADABLE_OUTPUT_TAGS, UNSUPPORTED_PROVIDER_TAGS, CANCELLED_TAGS, TIMEOUT_TAGS, ADAPTER_FAILURE_TAGS, START_FAILURE_TAGS, INTEGRITY_POLICY_OPERATIONS, artifactMessage, evidenceFileMessage, KNOWN_ERROR_TAGS, assertKnownAnalysisErrorTag;
function init_analysisErrorPresentation() {
	return (init_analysisErrorPresentation = __esmMin((() => {
		init_residualUnknownGraphError();
		init_analysisErrorCore();
		init_artifactOperationError();
		init_configurationErrors();
		init_browserObservationError();
		init_evidenceErrors();
		init_hopperErrors();
		init_providerSelectionError();
		init_providerAdapterError();
		init_unknownRegistryError();
		init_providerOperationHealth();
		init_fixedAllowanceRemediation();
		init_analysisErrorBase();
		MCP_TRANSPORT_EVIDENCE_EXPORT = "Export complete retained session evidence through export_evidence_bundle to a caller-selected path, or use complete CLI JSON output. The connection remains usable.";
		MCP_TRANSPORT_EVIDENCE_DISCOVERY = `Discover retained records with get_evidence_bundle and detail: summary, then inspect compatible records through inspect_analysis_view using an exact Evidence reference. ${MCP_TRANSPORT_EVIDENCE_EXPORT}`;
		analysisErrorRemediationAction = (error) => {
			error = resolvedAnalysisError(error);
			if ((error instanceof ProviderAdapterError || error instanceof AnalysisCapabilityUnavailableError) && error.remediationAction !== undefined) return error.remediationAction;
			if (error instanceof BrowserObservationError && error.remediationAction !== undefined) return error.remediationAction;
			if (error instanceof BrowserObservationError && error.reason === "service_worker_blocked") return "Set environment.service_workers to allow to permit this capture, or remove the service worker registration through the browser. REA never removes existing registrations.";
			if (error instanceof AnalysisCapabilityUnavailableError && error.retryable) return "Review details.reason, then retry the same analysis after the condition clears.";
			if (error instanceof EvidenceFileError && error.published !== undefined) return error.published.path === undefined ? "Resolve the reported staging cleanup failure. Publication completed; its path identity is excluded." : "Use the published file at details.published_path and resolve the reported staging cleanup failure.";
			if (error instanceof ProviderSelectionError && error.remediationAction !== undefined) return error.remediationAction;
			if (error instanceof AnalysisSnapshotMismatchError) return "Run analysis without this snapshot, then save a fresh snapshot using the intended artifact, provider, and analysis profile.";
			if (error instanceof AnalysisUnsupportedTargetError) return error.remediationAction ?? "Select a target supported by this operation or choose an operation supporting the reported target format.";
			if (error instanceof AnalysisResourceConstraintError) return error.remediationAction ?? (error.fixedAllowance !== undefined ? fixedAllowanceRemediation(error.fixedAllowance.name, error.fixedAllowance.kind) : error.resource === "capacity" ? "Wait for an active analysis to complete, then retry within the reported admission limits." : error.resource === "transport" ? MCP_TRANSPORT_EVIDENCE_DISCOVERY : error.resource === "cpu" ? "Review the reported worker CPU limits and observed signal. Retry with sufficient CPU time or a smaller artifact; REA retains tighter inherited limits." : error.resource === "file-size" ? "Review the reported worker file-size limits and write failure. Retry with a sufficient file-size allowance for the evidence reply; REA retains tighter inherited limits." : "Review the reported worker memory limits and available host memory. Retry with sufficient memory or a smaller artifact; REA retains tighter inherited limits.");
			if (error instanceof AnalysisTimeoutError && error.remediationAction !== undefined) return error.remediationAction;
			if (error instanceof AnalysisTimeoutError) return timeoutRemediation(error);
			if (error instanceof ArtifactOperationError && error.reason === "limit" && error.boundary === "capacity") return "Use an artifact within the capacity reported in details.detail. Changing output detail or retrying the unchanged input does not remove this boundary.";
			if (error instanceof HopperTimeoutError) return error.operation === undefined ? "Review details.launcher and inspect Hopper for ongoing initial analysis or a pending loader, demo, or license dialog. For a large target, use update_analysis_settings with setting hopper.startup_timeout_ms and action set for the next startup attempt without restarting REA, or increase REA_HOPPER_STARTUP_TIMEOUT_MS for future REA processes. Allow at least that long in the MCP client. Resolve retained cleanup before reopening." : error.providerState === "busy" ? "Check binary_session.analysis_activity, wait for the active Hopper request to finish, then retry." : "Check binary_session for Hopper health, then retry the operation.";
			if (error instanceof HopperProcessError) return hopperProcessRemediation(error);
			if (error instanceof HopperStartError) return error.ownerRunId === undefined ? "Check the Hopper launcher and target details, then retry opening the target." : `Use the active REA session ${error.ownerRunId} or close it before opening this target again.`;
			if (error instanceof HopperRemoteError) return error.diagnosticType === "invalid_request" ? "Correct the reported address, document, or arguments and retry." : "Review the Hopper diagnostic details and correct the request or target; run `rea doctor` if the provider itself is failing. Repeating the unchanged request is not expected to succeed.";
			if (error instanceof EvidenceReferenceError) return "Use an exact Evidence reference available from the selected source, supply the complete inline Evidence, re-run its producer, or select/import its Evidence bundle. close_binary clears a server session's retained records.";
			if (error instanceof BinaryTargetError && error.constraint === "directory_requires_file") return "For a JavaScript/Electron application directory, call analyze_javascript_application with input_path or run `rea analyze <directory>`. For binary analysis, select its executable file.";
			if (error instanceof BinaryTargetError && error.constraint === "load_selection_rejected") return "Correct the reported load argument (--target-format, --architecture, or --entry-point on the CLI; format, architecture, or entry_point through MCP) and retry.";
			if (error instanceof BinaryTargetError && error.constraint === "file_format_rejected") return "Review the reported file-format reason and select a supported, well-formed target.";
			if (error instanceof BinaryTargetError && error.constraint === "wasm_requires_static_inspection") return `For static inspection, call inspect_wasm_artifact with ${JSON.stringify({ path: error.path })} or run \`rea inspect-wasm-artifact <path> --format json\`. This separate lane requires caller-supplied WABT 1.0.42 via absolute REA_WABT_BIN_DIRECTORY; check its availability in binary_session. REA does not execute WASM or install tools, and the header alone does not establish that the complete module is valid.`;
			if (error instanceof AnalysisAccessDeniedError || error instanceof BinaryTargetError && error.systemCode !== undefined) return "Check the current process's read access to the selected path. Retry with a readable local file.";
			if (error instanceof AnalysisArtifactChangedError) return "Wait until the selected file is stable. For an active binary session, reopen the target with open_binary before retrying so REA acquires its current identity; for a CLI command or target-free tool, rerun the operation.";
			if (error instanceof ConfigurationError) return error.remediationAction ?? (error.settings.length > 0 ? `Correct ${[...new Set(error.settings.map(({ setting }) => setting))].join(", ")} in the environment that starts REA (your shell or the MCP client's registration), then rerun.` : analysisErrorUserMessage(error));
			if (error instanceof AnalysisInputError) return error.remediationAction ?? `Read the declared input schema or CLI usage for ${error.operation}; if using MCP and the catalog may be stale, call tools/list. Correct the listed fields, then retry. Do not repeat the unchanged call.`;
			if (error instanceof AnalysisOutputError && error.remediationAction !== undefined) return error.remediationAction;
			if (error instanceof UnknownRegistryError && error.reason === "constraint" && error.constraint !== undefined) {
				const suffix = " Do not repeat the unchanged call.";
				switch (error.constraint.kind) {
					case "missing_evidence": return "Use an Evidence ID retained in this session; obtain or import the missing Evidence before referencing it." + suffix;
					case "missing_unknown": return "Use an unknown_id retained in this session; create or import the related unknown before referencing it." + suffix;
					case "resolution_unproven": return "Supply supporting non-mutation Evidence matching the unknown's required authority, confidence and environment, or withdraw the unsupported resolution." + suffix;
					case "contradicting_evidence": return "Reconcile the contradicting Evidence before claiming a verified resolution." + suffix;
					case "dependency_cycle": return "Correct the depends-on relationships to remove the dependency cycle." + suffix;
					case "history_gap":
					case "revision_chain": break;
				}
			}
			if (error instanceof UnknownRegistryError && error.reason === "not-found") return "Check that the unknown_id belongs to this session, then retry.";
			return analysisErrorUserMessage(error);
		};
		analysisErrorCategory = (error) => {
			error = primaryAnalysisError(error);
			if (error instanceof AnalysisCapabilityUnavailableError && error.retryable) return "unavailable";
			if (error instanceof BinaryTargetError && error.constraint === "load_selection_rejected") return "invalid_input";
			if (error instanceof BinaryTargetError && (error.constraint === "wasm_requires_static_inspection" || error.constraint === "file_format_rejected")) return "unsupported_target";
			if (error instanceof ProviderSelectionError && error.reason === "provider_unavailable") return "unavailable";
			if (error._tag === "ProcessCaptureError") return error.userCategory ?? "execution_failure";
			if (error instanceof BrowserObservationError) return error.userCategory ?? browserErrorCategory(error.reason);
			if (error instanceof HopperRemoteError && error.diagnosticType === "invalid_request") return "invalid_input";
			if (error instanceof HopperRemoteError && error.diagnosticType === "authorization") return "unavailable";
			if (error instanceof HopperProcessError || error instanceof HopperStartError) return "unavailable";
			if (error instanceof ArtifactOperationError) return artifactErrorCategory(error.reason);
			if (error instanceof EvidenceFileError && error.reason === "path-limit") return "resource_constraint";
			if (error instanceof EvidenceFileError && (error.reason === "missing" || error.reason === "symlink-traversal" || error.reason === "not-file" || error.reason === "wrong-kind" || error.reason === "exists")) return "invalid_input";
			if (error instanceof UnknownRegistryError && (error.reason === "already-exists" || error.reason === "constraint")) return "invalid_input";
			return STATIC_ERROR_CATEGORIES[error._tag] ?? "execution_failure";
		};
		browserErrorCategory = (reason) => {
			if (reason === "cancelled") return "cancelled";
			if (reason === "timeout") return "timeout";
			if (reason === "payload_limit") return "truncated";
			if (reason === "target_not_found" || reason === "target_not_allowed" || reason === "service_worker_blocked" || reason === "target_changed" || reason === "target_session_detached" || reason === "endpoint_unreachable" || reason === "disconnected") return "unavailable";
			return "execution_failure";
		};
		artifactErrorCategory = (reason) => {
			if (reason === "integrity") return "integrity_mismatch";
			if (reason === "limit") return "truncated";
			if (reason === "cancelled") return "cancelled";
			if (reason === "unavailable") return "unavailable";
			return "execution_failure";
		};
		STATIC_ERROR_CATEGORIES = {
			ConfigurationError: "invalid_input",
			AnalysisInputError: "invalid_input",
			AnalysisAccessDeniedError: "unavailable",
			AnalysisArtifactChangedError: "integrity_mismatch",
			AnalysisCapabilityUnavailableError: "unsupported_provider",
			AnalysisUnsupportedTargetError: "unsupported_target",
			ProviderSelectionError: "unsupported_provider",
			EvidenceIntegrityError: "integrity_mismatch",
			AnalysisCancelledError: "cancelled",
			HopperCancelledError: "cancelled",
			AnalysisTimeoutError: "timeout",
			AnalysisResourceConstraintError: "resource_constraint",
			HopperTimeoutError: "timeout",
			NoBinaryOpenError: "unavailable",
			BinaryTargetError: "unavailable"
		};
		analysisErrorUserMessage = (error) => {
			error = resolvedAnalysisError(error);
			if (error instanceof AnalysisSnapshotMismatchError) return error.message;
			if (error instanceof AnalysisUnsupportedTargetError) return error.message;
			if (error instanceof AnalysisResourceConstraintError) return error.reason;
			if (error instanceof AnalysisAccessDeniedError) return "Host filesystem permissions denied read access to the selected path.";
			if (error instanceof AnalysisArtifactChangedError) return "The selected artifact changed during acquisition; no stable snapshot was decoded.";
			if (error instanceof AnalysisInputError) return error.userMessage ?? "Analysis input is invalid. Check the arguments and try again.";
			if (error instanceof AnalysisTimeoutError) return error.userMessage ?? timeoutUserMessage(error);
			const hopperMessage = hopperErrorUserMessage(error);
			if (hopperMessage !== undefined) return hopperMessage;
			if (error.userMessage !== undefined) return error.userMessage;
			if (error instanceof AnalysisCapabilityUnavailableError && error.retryable) return "Required runtime controls are unavailable for this attempt.";
			const standardMessage = standardErrorMessage(error._tag);
			if (standardMessage !== undefined) return standardMessage;
			if (error instanceof ArtifactOperationError) return artifactMessage(error);
			if (error instanceof EvidenceReferenceError) return error.reason === "missing" ? `Evidence ${error.evidenceId} is not available from the selected source. Supply complete inline Evidence, re-run its producer, or select/import its bundle before using this reference.` : `Evidence ${error.evidenceId} does not match the requested reference (${error.reason}). Check the expected and actual identity in the diagnostic details.`;
			if (error instanceof EvidenceIntegrityError) return "Evidence is invalid or has changed. Recreate or re-import it, then try again.";
			if (error instanceof EvidenceFileError) return evidenceFileMessage(error);
			if (error instanceof UnknownRegistryError && error.reason === "already-exists") return "This residual unknown already exists in the session. Reuse it or call update_unknown with its current expected_revision; do not repeat record_unknown.";
			if (error instanceof UnknownRegistryError && error.reason === "not-found") return "The requested residual unknown does not exist in this session. Check the unknown_id and try again.";
			if (error instanceof UnknownRegistryError && error.constraint !== undefined) return describeResidualUnknownGraphConstraint(error.constraint);
			if (error instanceof UnknownRegistryError) return "Evidence state changed before the update completed. Refresh the current state and try again.";
			if (error instanceof ConfigurationError) return error.settings.length === 0 ? "REA configuration is invalid. Run `rea doctor` and fix the reported setting." : `REA configuration is invalid: ${error.settings.map(({ setting, constraint }) => constraint.includes(setting) ? constraint.replace(/\.$/u, "") : `${setting}: ${constraint}`).join("; ")}.`;
			if (error instanceof NoBinaryOpenError) return error.message;
			if (error instanceof BinaryTargetError && error.constraint === "wasm_requires_static_inspection") return `${error.message}. Static WebAssembly inspection uses a separate optional WABT lane, not a native analysis engine.`;
			if (error instanceof BinaryTargetError) return error.constraint === "directory_requires_file" ? "open_binary accepts files and macOS app bundles. This target is a directory; JavaScript/Electron application directories can be analyzed directly with analyze_javascript_application or `rea analyze <directory>`." : error.constraint === "file_format_rejected" || error.constraint === "load_selection_rejected" ? `${error.message}.` : `${error.message}. Check that the path exists, is readable, and points to a supported file.`;
			if (error._tag === "ProcessCaptureError") return error.userMessage ?? "Process capture could not complete. Run `rea doctor`, then review capture policy and try again.";
			return "Analysis could not complete. Run `rea doctor`, then try again.";
		};
		hopperErrorUserMessage = (error) => {
			if (error instanceof HopperTimeoutError) {
				if (error.operation === undefined) return "REA timed out waiting for Hopper bridge readiness, which includes initial analysis. Hopper may still be analyzing the target or waiting for a loader, demo, or license dialog. Review the captured launcher outcome and resolve retained cleanup before retrying.";
				const request = error.operation;
				return error.providerState === "busy" ? `Hopper timed out during ${request} while the provider remained busy. Check binary_session.analysis_activity, wait for the active request to finish, then retry.` : `Hopper timed out during ${request} before it started. Check binary_session for provider health, then retry.`;
			}
			if (error instanceof HopperProcessError) return hopperProcessMessage(error);
			if (error instanceof HopperStartError) return error.userMessage ?? "Hopper could not start. Check the launcher and target details, then retry opening the target.";
			if (error instanceof HopperRemoteError) return `Hopper ${error.operation ?? "analysis"} failed (${String(error.code)}, ${error.diagnosticType}): ${error.safeMessage}`;
			return undefined;
		};
		RESTART_OWNED_PROVIDER = "Restart the owned provider by calling close_binary, then open the target again and retry.";
		RESTART_UNREACHABLE_HOPPER = `${RESTART_OWNED_PROVIDER} If Hopper may have exited, call export_evidence_bundle before close_binary; closing clears retained records.`;
		hopperProcessRemediation = (error) => {
			if (error.failureCode !== undefined && error.userMessage !== undefined) return error.userMessage;
			if (error.stage === "launch") return "Review the captured launcher diagnostics and Hopper setup, then retry opening the target.";
			if (error.providerState === "unreachable") return RESTART_UNREACHABLE_HOPPER;
			if (providerRetryAction(error.providerState) === "restart_provider") return RESTART_OWNED_PROVIDER;
			return "Read binary_session.provider_operation_health for this request before retrying or restarting the owned provider.";
		};
		hopperProcessMessage = (error) => {
			const stage = error.stage;
			const where = error.operation ?? stage;
			const request = error.requestId === undefined ? "" : ` Request id ${String(error.requestId)}.`;
			const startup = error.userMessage === undefined ? "" : ` ${error.userMessage}`;
			if (error.providerState === "exited") {
				const signal = error.launcherFailure?.signal;
				const exit = error.exitCode === null ? signal === undefined || signal === null ? "no exit code was observed" : `signal ${signal}` : `exit code ${String(error.exitCode)}`;
				const recovery = error.failureCode === undefined && stage !== "launch" ? ` ${RESTART_OWNED_PROVIDER}` : "";
				return `Hopper exited during ${where} (${exit}).${startup}${recovery}${request}`;
			}
			if (error.providerState === "unreachable") return `Hopper became unreachable during ${where}; its process exit was not observed. ${RESTART_UNREACHABLE_HOPPER}${startup}${request}`;
			return `Hopper failed during ${where} and REA could not determine whether the provider is busy, exited, or unreachable.${startup} Read binary_session.provider_operation_health for this request before retrying or restarting.${request}`;
		};
		standardErrorMessage = (tag) => {
			if (UNREADABLE_OUTPUT_TAGS.has(tag)) return "Analysis returned an unreadable result. Run `rea doctor` and review the reported details; repeating the unchanged request is not expected to succeed.";
			if (UNSUPPORTED_PROVIDER_TAGS.has(tag)) return "This analysis is unavailable for the current target. Choose another analysis or target.";
			if (CANCELLED_TAGS.has(tag)) return "Analysis was cancelled. Start it again when ready.";
			if (TIMEOUT_TAGS.has(tag)) return "Analysis took too long. Try a smaller request, then run `rea doctor` if it continues.";
			if (ADAPTER_FAILURE_TAGS.has(tag)) return "Analysis could not complete. Run `rea doctor` and review the reported details; repeating the unchanged request is not expected to succeed.";
			if (START_FAILURE_TAGS.has(tag)) return "Analysis could not start or stopped unexpectedly. Run `rea doctor`, then try again.";
			return undefined;
		};
		timeoutUserMessage = (error) => `REA's ${error.operation} operation reached its ${String(error.timeoutMs)}ms server/provider deadline. This is not a client-side timeout; extending only the MCP client's deadline does not change this budget.`;
		timeoutRemediation = (error) => `Inspect any partial Evidence, provider diagnostics and reported session/provider cleanup state for ${error.operation}. Reduce the request if supported, or resolve the reported provider condition before retrying. Do not repeat the unchanged call or retry while work or cleanup may still be active.`;
		UNREADABLE_OUTPUT_TAGS = new Set([
			"AnalysisProtocolError",
			"AnalysisOutputError",
			"HopperProtocolError"
		]);
		UNSUPPORTED_PROVIDER_TAGS = new Set(["AnalysisCapabilityUnavailableError", "ProviderSelectionError"]);
		CANCELLED_TAGS = new Set(["AnalysisCancelledError", "HopperCancelledError"]);
		TIMEOUT_TAGS = new Set(["AnalysisTimeoutError", "HopperTimeoutError"]);
		ADAPTER_FAILURE_TAGS = new Set(["ProviderAdapterError", "HopperRemoteError"]);
		START_FAILURE_TAGS = new Set(["HopperProcessError", "HopperStartError"]);
		INTEGRITY_POLICY_OPERATIONS = new Set([
			"inventory_artifact",
			"inspect_artifact",
			"extract_artifact",
			"analyze_javascript_application"
		]);
		artifactMessage = ({ operation, reason, artifactDetails: details, detail }) => {
			if (reason === "cancelled") return "Artifact operation was cancelled. Start it again when ready.";
			if (reason === "limit") return detail ?? "Artifact processing reached a resource limit. Select an artifact within the reported limits and retry.";
			if (reason === "path") return detail ?? "Artifact contains a conflicting internal path. Inspect the reported path before retrying.";
			if (reason === "unavailable" && details?.unpacked === true) return `ASAR unpacked companion bytes are unavailable for ${details.logicalPath}. Select the archive in place with its .unpacked directory beside it, then retry.`;
			if (reason === "unavailable") return "Artifact processing is unavailable. Review the reported availability reason and resolve that condition before retrying.";
			if (reason === "integrity" && details !== undefined && INTEGRITY_POLICY_OPERATIONS.has(operation)) return `${details?.unpacked === true && "calculatedSha256" in details && details.calculatedSha256 !== null ? `Declared ASAR integrity for unpacked entry ${details.logicalPath} contradicts its companion file; packaging tools commonly sign or strip unpacked native binaries after writing the archive.` : "Artifact bytes contradict declared integrity."} If expected, rerun ${operation === "inventory_artifact" ? "inspect_artifact" : operation} with integrity_policy=record-and-continue (CLI: --integrity-policy record-and-continue) to retain observed bytes as untrusted; otherwise get a fresh copy.`;
			if (reason === "format" || reason === "integrity") return "Artifact is invalid or has changed. Get a fresh copy and try again.";
			return "Artifact could not be read or written. Check file access and try again.";
		};
		evidenceFileMessage = ({ operation, reason, published }) => {
			if (published !== undefined) return "The output file was published, but staging cleanup remains incomplete.";
			if (reason === "path-limit") return "Filesystem path-length constraints prevented reading or atomic publication at the selected path. Choose a shorter local path.";
			if (reason === "symlink-traversal") return "The selected path cannot be resolved because its symbolic-link chain loops or exceeds the host traversal limit. Repair the chain or select another path.";
			if (reason === "missing") return operation === "read" ? "Evidence file does not exist at the selected path. Check the path and try again." : "Evidence output directory does not exist. Choose an existing directory and try again.";
			if (reason === "not-file") return "Evidence path does not point to a regular file. Choose a file and try again.";
			if (reason === "exists") return "Evidence file already exists. Choose another path or allow overwrite.";
			if (reason === "invalid-json") return "Evidence file is not valid JSON. Repair or recreate the file and try again.";
			return "Evidence file could not be accessed. Check file permissions and try again.";
		};
		KNOWN_ERROR_TAGS = {
			AnalysisProtocolError: true,
			AnalysisInputError: true,
			AnalysisAccessDeniedError: true,
			AnalysisArtifactChangedError: true,
			AnalysisOutputError: true,
			AnalysisCapabilityUnavailableError: true,
			AnalysisUnsupportedTargetError: true,
			AnalysisCancelledError: true,
			AnalysisTimeoutError: true,
			AnalysisResourceConstraintError: true,
			ProviderSelectionError: true,
			ProviderAdapterError: true,
			BrowserObservationError: true,
			ArtifactOperationError: true,
			ProcessCaptureError: true,
			EvidenceIntegrityError: true,
			EvidenceFileError: true,
			UnknownRegistryError: true,
			HopperTimeoutError: true,
			HopperCancelledError: true,
			HopperProtocolError: true,
			HopperRemoteError: true,
			HopperProcessError: true,
			HopperStartError: true,
			ConfigurationError: true,
			NoBinaryOpenError: true,
			BinaryTargetError: true
		};
		assertKnownAnalysisErrorTag = (tag) => {
			if (KNOWN_ERROR_TAGS[tag] !== true) throw new TypeError("Unknown analysis error tag");
		};
	})))();
}

//#endregion
//#region dist/domain/analysisErrorProjection.js
var projectAnalysisError, projectAnalysisErrorWithoutCapturedOutput, projectError, errorRecovery, underlyingErrorCode, BROWSER_ERROR_CODES, artifactOperationCode, evidenceFileCode, unknownRegistryCode, processCaptureCode, STATIC_ERROR_CODES, staticErrorCode, errorDetails, requestErrorDetails, artifactStateErrorDetails, providerErrorDetails, primaryBrowserFailureReason, lifecycleErrorDetails, RETRYABLE_CODES;
function init_analysisErrorProjection() {
	return (init_analysisErrorProjection = __esmMin((() => {
		init_artifactIntegrity();
		init_jsonValue();
		init_immutableJson();
		init_analysisErrorPresentation();
		init_analysisErrorCore();
		init_artifactOperationError();
		init_configurationErrors();
		init_browserObservationError();
		init_evidenceErrors();
		init_hopperErrors();
		init_providerAdapterError();
		init_providerSelectionError();
		init_unknownRegistryError();
		init_providerOperationHealth();
		init_analysisErrorBase();
		projectAnalysisError = (error) => projectError(error, true);
		projectAnalysisErrorWithoutCapturedOutput = (error) => projectError(error, false);
		projectError = (error, includeCapturedOutput) => {
			const composed = error;
			error = resolvedAnalysisError(error);
			let diagnosticSource = error;
			while (diagnosticSource.diagnostics === undefined && diagnosticSource.cleanupPrimary !== undefined) diagnosticSource = diagnosticSource.cleanupPrimary;
			const diagnostics = diagnosticSource.diagnostics;
			const capturedOutput = composed.capturedOutput ?? error.capturedOutput;
			const partialObservation = composed.partialObservation ?? error.partialObservation;
			let cleanupReport = composed.cleanupReport;
			for (let owner = composed.cleanupPrimary; cleanupReport === undefined && owner !== undefined; owner = owner.cleanupPrimary) cleanupReport = owner.cleanupReport;
			assertKnownAnalysisErrorTag(error._tag);
			const primary = primaryAnalysisError(error);
			assertKnownAnalysisErrorTag(primary._tag);
			const underlyingCode = underlyingErrorCode(primary);
			const code = error.cleanupIncomplete ? "cleanup_incomplete" : underlyingCode;
			const primaryDetails = errorDetails(primary);
			const details = {
				...primaryDetails,
				...primary.limit === undefined ? {} : { limit: { ...primary.limit } },
				...cleanupReport === undefined ? {} : { cleanup_report: jsonValueSchema.parse(cleanupReport) },
				...diagnostics === undefined ? {} : {
					diagnostics,
					...primaryDetails?.diagnostics === undefined ? {} : { provider_diagnostics: primaryDetails.diagnostics }
				},
				...composed === error || composed.diagnostics === undefined ? {} : { cleanup_history: composed.diagnostics },
				...error.cleanupIncomplete ? {
					cleanup: "incomplete",
					resources: [...error.cleanupResources],
					...error.cleanup === undefined ? {} : { cleanup_reason: error.cleanup.reason },
					execution_failure: primaryDetails?.execution_failure ?? underlyingCode
				} : {},
				...!includeCapturedOutput || capturedOutput === undefined ? {} : { captured_output: { ...capturedOutput } },
				...partialObservation === undefined ? {} : { partial_observation: isImmutableJsonSnapshot(partialObservation) ? partialObservation : jsonValueSchema.parse(partialObservation) }
			};
			const recovery = errorRecovery(error);
			return {
				code,
				category: analysisErrorCategory(error),
				message: analysisErrorUserMessage(error),
				retryable: RETRYABLE_CODES.has(code) || error instanceof AnalysisCapabilityUnavailableError && error.retryable || code === "resource_constraint" && error instanceof AnalysisResourceConstraintError && (error.retryable ?? error.resource === "capacity"),
				remediation: { action: analysisErrorRemediationAction(error) },
				...recovery === undefined ? {} : { recovery },
				...Object.keys(details).length === 0 ? {} : { details }
			};
		};
		errorRecovery = (error) => {
			if (error instanceof AnalysisInputError) return {
				kind: "inspect_input_contract",
				operation: error.operation
			};
			if (error instanceof AnalysisTimeoutError) return {
				kind: "inspect_timeout_state",
				operation: error.operation,
				timeout_ms: error.timeoutMs
			};
			return undefined;
		};
		underlyingErrorCode = (error) => {
			if (error instanceof HopperRemoteError && error.diagnosticType === "invalid_request") return "invalid_request";
			if (error instanceof ProviderSelectionError) return error.reason === "provider_unavailable" ? "provider_unavailable" : "capability_unavailable";
			if (error instanceof BrowserObservationError) return error.userCategory === "cancelled" ? "cancelled" : BROWSER_ERROR_CODES[error.reason];
			if (error instanceof ArtifactOperationError) return artifactOperationCode(error);
			if (error instanceof BinaryTargetError) return error.constraint === "load_selection_rejected" ? "invalid_request" : error.systemCode === undefined ? "target_unavailable" : "access_denied";
			if (error instanceof EvidenceFileError) return evidenceFileCode(error.reason);
			if (error instanceof UnknownRegistryError) return unknownRegistryCode(error.reason);
			if (error._tag === "ProcessCaptureError") return processCaptureCode(error);
			return staticErrorCode(error._tag);
		};
		BROWSER_ERROR_CODES = {
			endpoint_unreachable: "provider_unavailable",
			invalid_endpoint_response: "unreadable_output",
			target_not_found: "target_unavailable",
			target_not_allowed: "target_unavailable",
			service_worker_blocked: "target_unavailable",
			target_changed: "target_unavailable",
			target_session_detached: "target_unavailable",
			protocol_error: "unreadable_output",
			disconnected: "provider_unavailable",
			payload_limit: "truncated",
			window_not_found: "unreadable_output",
			window_metadata_missing: "unreadable_output",
			process_ownership_unavailable: "unreadable_output",
			cleanup_failed: "execution_failure",
			cancelled: "cancelled",
			timeout: "provider_timeout"
		};
		artifactOperationCode = (error) => {
			if (error.reason === "integrity" && error.artifactDetails !== undefined) return "artifact_integrity_mismatch";
			if (error.reason === "limit") return "truncated";
			if (error.reason === "cancelled") return "cancelled";
			return "artifact_operation_failed";
		};
		evidenceFileCode = (reason) => {
			if (reason === "invalid-json") return "evidence_integrity_mismatch";
			if (reason === "path-limit") return "resource_constraint";
			if (reason === "io") return "execution_failure";
			return "invalid_request";
		};
		unknownRegistryCode = (reason) => {
			if (reason === "revision-conflict") return "revision_conflict";
			if (reason === "already-exists" || reason === "constraint") return "invalid_request";
			if (reason === "limit") return "truncated";
			if (reason === "integrity") return "evidence_integrity_mismatch";
			return "execution_failure";
		};
		processCaptureCode = (error) => {
			if (error.cleanupIncomplete) return "cleanup_incomplete";
			if (error.userCategory === "cancelled") return "cancelled";
			return "process_capture_failed";
		};
		STATIC_ERROR_CODES = {
			AnalysisProtocolError: "unreadable_output",
			AnalysisOutputError: "unreadable_output",
			HopperProtocolError: "unreadable_output",
			AnalysisInputError: "invalid_request",
			AnalysisAccessDeniedError: "access_denied",
			AnalysisArtifactChangedError: "artifact_changed",
			AnalysisCapabilityUnavailableError: "capability_unavailable",
			AnalysisUnsupportedTargetError: "unsupported_target",
			AnalysisCancelledError: "cancelled",
			HopperCancelledError: "cancelled",
			AnalysisTimeoutError: "provider_timeout",
			AnalysisResourceConstraintError: "resource_constraint",
			HopperTimeoutError: "provider_timeout",
			HopperProcessError: "provider_unavailable",
			HopperStartError: "provider_unavailable",
			ConfigurationError: "configuration_invalid",
			NoBinaryOpenError: "target_unavailable",
			EvidenceIntegrityError: "evidence_integrity_mismatch",
			ProviderAdapterError: "execution_failure",
			HopperRemoteError: "execution_failure"
		};
		staticErrorCode = (tag) => {
			switch (tag) {
				case "ArtifactOperationError":
				case "BinaryTargetError":
				case "BrowserObservationError":
				case "EvidenceFileError":
				case "ProcessCaptureError":
				case "ProviderSelectionError":
				case "UnknownRegistryError": throw new TypeError(`Unhandled specialized analysis error: ${tag}`);
				default: return STATIC_ERROR_CODES[tag];
			}
		};
		errorDetails = (error) => requestErrorDetails(error) ?? artifactStateErrorDetails(error) ?? providerErrorDetails(error) ?? lifecycleErrorDetails(error);
		requestErrorDetails = (error) => {
			if (error instanceof AnalysisUnsupportedTargetError) return {
				operation: error.operation,
				path: error.path,
				reason: error.reason
			};
			if (error instanceof AnalysisResourceConstraintError) return {
				operation: error.operation,
				resource: error.resource,
				reason: error.reason,
				reported_limits: error.reportedLimits
			};
			if (error instanceof AnalysisArtifactChangedError) return {
				operation: error.operation,
				path: error.path,
				reason: error.reason,
				boundary: "stable-artifact-read"
			};
			if (error instanceof AnalysisAccessDeniedError) return {
				operation: error.operation,
				path: error.path,
				system_code: error.systemCode,
				boundary: "filesystem-read"
			};
			if (error instanceof AnalysisOutputError) return {
				operation: error.operation,
				reason: error.reason,
				...error.diagnostics === undefined ? {} : { diagnostics: error.diagnostics }
			};
			if (error instanceof AnalysisInputError && error.issues.length > 0) return {
				operation: error.operation,
				issues: error.issues.map((issue) => ({
					path: [...issue.path],
					reason: issue.reason,
					...issue.message === undefined ? {} : { message: issue.message },
					...issue.expected === undefined ? {} : { expected: issue.expected },
					...issue.observed === undefined ? {} : { observed: issue.observed },
					...issue.minimum === undefined ? {} : { minimum: issue.minimum },
					...issue.maximum === undefined ? {} : { maximum: issue.maximum }
				}))
			};
			if (error instanceof EvidenceReferenceError) return {
				evidence_id: error.evidenceId,
				reason: error.reason,
				expected: error.expected,
				actual: error.actual
			};
			if (error instanceof EvidenceIntegrityError) return { reason: error.message };
			return undefined;
		};
		artifactStateErrorDetails = (error) => {
			if (error instanceof ArtifactOperationError && error.artifactDetails) return projectArtifactIntegrityDetails(error.artifactDetails);
			if (error instanceof ArtifactOperationError) return {
				operation: error.operation,
				reason: error.reason,
				...error.reason === "limit" ? { truncated: true } : {},
				...error.detail === undefined ? {} : { detail: error.detail },
				...error.boundary === undefined ? {} : { boundary: error.boundary },
				...error.admission === undefined ? {} : {
					admission: error.admission.kind,
					maximum_header_bytes: error.admission.maximumBytes,
					maximum_header_bytes_source: error.admission.source,
					setting: "REA_ASAR_MAX_HEADER_BYTES"
				}
			};
			if (error instanceof UnknownRegistryError) return {
				reason: error.reason,
				...error.constraint === undefined ? {} : { constraint: error.constraint }
			};
			if (error instanceof EvidenceFileError) return {
				operation: error.operation,
				reason: error.reason,
				...error.reason === "path-limit" ? { boundary: "filesystem-path" } : {},
				...error.path === undefined ? {} : { path: error.path },
				...error.contentIssues === undefined ? {} : { content_issues: error.contentIssues.map((issue) => ({
					...issue,
					path: [...issue.path]
				})) },
				...error.published === undefined ? {} : {
					published: true,
					bytes: error.published.bytes,
					...error.published.path === undefined ? {} : { published_path: error.published.path }
				}
			};
			return undefined;
		};
		providerErrorDetails = (error) => {
			if (error instanceof AnalysisCapabilityUnavailableError) return {
				provider_id: error.providerId,
				operation: error.operation,
				reason: error.reason
			};
			if (error instanceof ProviderSelectionError) return {
				operation: error.operation,
				selection_reason: error.reason,
				requested_provider_id: error.requestedProviderId,
				candidate_ids: [...error.candidateIds],
				rejections: error.rejections.map((rejection) => ({
					provider_id: rejection.providerId,
					origin: rejection.origin,
					code: rejection.code,
					reason: rejection.reason,
					diagnostics: rejection.diagnostics
				}))
			};
			if (error instanceof ProviderAdapterError) return {
				provider_id: error.providerId,
				operation: error.operation,
				...error.cleanupIncomplete ? {
					cleanup: "incomplete",
					resources: [...error.cleanupResources]
				} : {}
			};
			if (error instanceof BrowserObservationError) {
				const primaryReason = primaryBrowserFailureReason(error);
				return {
					operation: error.operation,
					reason: error.reason,
					...error.cleanupIncomplete ? {
						cleanup: "incomplete",
						resources: [...error.cleanupResources],
						...primaryReason === undefined ? {} : { primary_reason: primaryReason }
					} : {}
				};
			}
			if (error instanceof HopperRemoteError) return {
				stage: "analysis",
				provider_code: error.code,
				diagnostic_type: error.diagnosticType,
				...error.operation === undefined ? {} : { operation: error.operation },
				...error.requestId === undefined ? {} : { request_id: error.requestId }
			};
			if (error instanceof HopperProcessError) {
				const stage = error.stage;
				return {
					exit_code: error.exitCode,
					stage,
					provider_state: error.providerState,
					retry_action: providerRetryAction(error.providerState, error.failureCode !== undefined || error.stage === "launch"),
					...error.failureCode === undefined ? {} : { failure_code: error.failureCode },
					...error.operation === undefined ? {} : { operation: error.operation },
					...error.requestId === undefined ? {} : { request_id: error.requestId },
					...error.diagnostic === undefined ? {} : { diagnostics: { ...error.diagnostic } },
					...error.launcherFailure === undefined ? {} : { launcher: error.launcherFailure }
				};
			}
			if (error instanceof HopperStartError) return {
				stage: "launch",
				provider_state: "unknown",
				...error.launchRejection === undefined ? {} : { launch_rejection: { ...error.launchRejection } },
				retry_action: error.ownerRunId === undefined ? "retry" : "unknown",
				...error.ownerRunId === undefined ? {} : { owner_run_id: error.ownerRunId },
				...error.launcherFailure === undefined ? {} : { launcher: error.launcherFailure }
			};
			return undefined;
		};
		primaryBrowserFailureReason = (error) => {
			const aggregate = error.cause instanceof AggregateError;
			const primary = error.cause instanceof AggregateError ? error.cause.errors[0] : error.cause;
			if (primary instanceof BrowserObservationError) return primary.reason;
			if (primary instanceof AnalysisCancelledError) return "cancelled";
			if (primary instanceof AnalysisTimeoutError) return "timeout";
			if (typeof primary === "object" && primary !== null && "_tag" in primary) return typeof primary._tag === "string" ? primary._tag : "execution_failure";
			return aggregate ? "execution_failure" : undefined;
		};
		lifecycleErrorDetails = (error) => {
			if (error instanceof AnalysisCancelledError) return {
				operation: error.operation,
				cleanup: error.cleanupIncomplete ? "incomplete" : "complete",
				...error.cleanup === undefined || !error.cleanupIncomplete ? {} : {
					cleanup_reason: error.cleanup.reason,
					resources: [...error.cleanup.resources],
					execution_failure: "cancelled"
				}
			};
			if (error instanceof HopperCancelledError) return {
				operation: "hopper",
				cleanup: "complete"
			};
			if (error instanceof AnalysisTimeoutError) return {
				operation: error.operation,
				timeout_ms: error.timeoutMs,
				...error.cleanup === undefined || !error.cleanupIncomplete ? {} : {
					cleanup: "incomplete",
					cleanup_reason: error.cleanup.reason,
					resources: [...error.cleanup.resources]
				}
			};
			if (error instanceof HopperTimeoutError) return {
				stage: error.operation === undefined ? "startup" : error.stage,
				timeout_ms: error.timeoutMs,
				...error.launcherOutcome === undefined ? {} : { launcher: error.launcherOutcome },
				provider_state: error.providerState,
				retry_action: error.providerState === "busy" ? "wait" : "retry",
				...error.operation === undefined ? {} : { operation: error.operation },
				...error.requestId === undefined ? {} : { request_id: error.requestId }
			};
			if (error._tag === "ProcessCaptureError" && error.cleanupIncomplete) return {
				cleanup: "incomplete",
				resources: [...error.cleanupResources],
				...error.cleanupReport === undefined ? {} : { cleanup_report: jsonValueSchema.parse(error.cleanupReport) },
				...error.executionFailure === undefined ? {} : { execution_failure: error.executionFailure }
			};
			if (error._tag === "ProcessCaptureError") {
				const details = {
					...error.userCategory === "cancelled" ? {
						operation: "process_capture",
						cleanup: "complete"
					} : {},
					...error.cleanupReport === undefined ? {} : { cleanup_report: jsonValueSchema.parse(error.cleanupReport) },
					...error.executionFailure === undefined ? {} : { execution_failure: error.executionFailure }
				};
				return Object.keys(details).length === 0 ? undefined : details;
			}
			if (error instanceof ConfigurationError && error.settings.length > 0) return { settings: error.settings.map(({ setting, constraint }) => ({
				setting,
				constraint
			})) };
			if (error instanceof BinaryTargetError) return {
				path: error.path,
				reason: error.reason,
				...error.constraint === undefined ? {} : { constraint: error.constraint },
				...error.systemCode === undefined ? {} : {
					system_code: error.systemCode,
					boundary: "filesystem-read"
				}
			};
			return undefined;
		};
		RETRYABLE_CODES = new Set([
			"artifact_changed",
			"provider_timeout",
			"cancelled",
			"revision_conflict",
			"provider_unavailable"
		]);
	})))();
}

//#endregion
//#region dist/domain/analysisErrorRecovery.js
var analysisErrorRecoverySchema;
function init_analysisErrorRecovery() {
	return (init_analysisErrorRecovery = __esmMin((() => {
		analysisErrorRecoverySchema = z.discriminatedUnion("kind", [z.object({
			kind: z.literal("inspect_input_contract"),
			operation: z.string().min(1)
		}).strict(), z.object({
			kind: z.literal("inspect_timeout_state"),
			operation: z.string().min(1),
			timeout_ms: z.number().int().positive()
		}).strict()]);
	})))();
}

//#endregion
//#region dist/contracts/errorSchemas.js
var categorySchema, remediationSchema, common, genericDetails, generic, analysisErrorProjectionSchema, analysisCliErrorEnvelopeSchema, analysisErrorJsonSchema;
function init_errorSchemas() {
	return (init_errorSchemas = __esmMin((() => {
		init_analysisErrorRecovery();
		init_jsonValue();
		categorySchema = z.enum([
			"invalid_input",
			"unsupported_provider",
			"unsupported_target",
			"integrity_mismatch",
			"truncated",
			"cancelled",
			"timeout",
			"resource_constraint",
			"unavailable",
			"execution_failure"
		]);
		remediationSchema = z.object({ action: z.string().min(1) }).strict();
		common = {
			category: categorySchema,
			message: z.string().min(1),
			retryable: z.boolean(),
			remediation: remediationSchema,
			recovery: analysisErrorRecoverySchema.optional()
		};
		genericDetails = z.record(z.string(), jsonValueSchema).optional();
		generic = (code) => z.object({
			code: z.literal(code),
			...common,
			details: genericDetails
		}).strict();
		analysisErrorProjectionSchema = z.discriminatedUnion("code", [
			generic("invalid_request"),
			generic("access_denied"),
			generic("artifact_changed"),
			generic("unreadable_output"),
			generic("capability_unavailable"),
			generic("unsupported_target"),
			generic("provider_unavailable"),
			generic("provider_timeout"),
			generic("resource_constraint"),
			generic("cancelled"),
			z.object({
				code: z.literal("artifact_integrity_mismatch"),
				...common,
				details: z.union([z.object({
					logical_path: z.string(),
					declared_sha256: z.string().nullable(),
					calculated_sha256: z.string().nullable(),
					unpacked: z.boolean()
				}).catchall(jsonValueSchema), z.object({
					logical_path: z.string(),
					algorithm: z.literal("md5"),
					declared_md5: z.string().regex(/^[a-f0-9]{32}$/u),
					calculated_md5: z.string().regex(/^[a-f0-9]{32}$/u).nullable(),
					unpacked: z.boolean()
				}).catchall(jsonValueSchema)])
			}).strict(),
			generic("artifact_operation_failed"),
			generic("evidence_integrity_mismatch"),
			generic("truncated"),
			generic("process_capture_failed"),
			generic("cleanup_incomplete"),
			generic("revision_conflict"),
			generic("configuration_invalid"),
			generic("target_unavailable"),
			generic("execution_failure")
		]);
		analysisCliErrorEnvelopeSchema = z.object({
			error: z.string().min(1),
			input_path: z.string().optional(),
			input_reason: z.enum([
				"invalid-json",
				"read-failed",
				"too-large"
			]).optional()
		}).passthrough().superRefine((value, context) => {
			const { error: _label, input_path: _inputPath, input_reason: _inputReason, ...projection } = value;
			const parsed = analysisErrorProjectionSchema.safeParse(projection);
			if (!parsed.success) {
				context.addIssue({
					code: "custom",
					message: "CLI error envelope must contain a canonical analysis error projection"
				});
			}
		});
		analysisErrorJsonSchema = z.toJSONSchema(analysisErrorProjectionSchema);
	})))();
}

//#endregion
//#region dist/domain/binaryTargetTypes.js
var BINARY_ARCHITECTURES, RAW_ONLY_ARCHITECTURES, ELF_METADATA_ARCHITECTURES, isElfMetadataArchitecture, isMachOFormat, artifactTargetSelectedPath;
function init_binaryTargetTypes() {
	return (init_binaryTargetTypes = __esmMin((() => {
		BINARY_ARCHITECTURES = [
			"x86",
			"x86_64",
			"arm",
			"arm64",
			"arm64_32",
			"mips",
			"6502",
			"riscv",
			"powerpc",
			"m68k",
			"hexagon"
		];
		RAW_ONLY_ARCHITECTURES = ["6502", "m68k"];
		ELF_METADATA_ARCHITECTURES = [
			"mips",
			"riscv",
			"powerpc"
		];
		isElfMetadataArchitecture = (architecture) => ELF_METADATA_ARCHITECTURES.includes(architecture);
		isMachOFormat = (format) => format === "mach-o" || format === "mach-o-universal";
		artifactTargetSelectedPath = (target) => target.kind === "archive" || target.kind === "artifact" ? target.artifactSelectedPath ?? target.sourcePath ?? target.path : target.sourcePath ?? target.path;
	})))();
}

//#endregion
//#region dist/domain/evidenceSubject.js
var evidenceSubjectFormatSchema, detectedEvidenceSubjectDeclaration, rawEvidenceSubjectDeclaration, gamecubeEvidenceSubjectDeclaration, withEvidenceSubjectDeclaration;
function init_evidenceSubject() {
	return (init_evidenceSubject = __esmMin((() => {
		init_binaryTargetTypes();
		evidenceSubjectFormatSchema = z.enum([
			"hopper",
			"analysis-database",
			"mach-o",
			"elf",
			"pe",
			"dos-mz",
			"dos-com",
			"raw-binary",
			"gamecube-dol",
			"zip",
			"ipa",
			"apk",
			"msix",
			"appx",
			"hap",
			"hsp",
			"app-pack",
			"asar",
			"godot-pck",
			"unityfs",
			"uimage",
			"dmg",
			"pkg",
			"plist",
			"javascript",
			"source-map",
			"directory",
			"file",
			"unknown",
			"mach-o-universal",
			"javascript-bundle",
			"entitlements",
			"pyinstaller",
			"node-sea",
			"dotnet-bundle",
			"intel-hex",
			"srec",
			"esp-image",
			"fit"
		]);
		detectedEvidenceSubjectDeclaration = {
			format: evidenceSubjectFormatSchema.exclude(["raw-binary", "gamecube-dol"]),
			architecture: z.enum(BINARY_ARCHITECTURES).exclude([...RAW_ONLY_ARCHITECTURES]).nullable()
		};
		rawEvidenceSubjectDeclaration = {
			format: z.literal("raw-binary"),
			architecture: z.enum(BINARY_ARCHITECTURES).nullable()
		};
		gamecubeEvidenceSubjectDeclaration = {
			format: z.literal("gamecube-dol"),
			architecture: z.literal("powerpc")
		};
		withEvidenceSubjectDeclaration = (base) => z.discriminatedUnion("format", [
			base.extend(detectedEvidenceSubjectDeclaration),
			base.extend(rawEvidenceSubjectDeclaration),
			base.extend(gamecubeEvidenceSubjectDeclaration)
		]);
	})))();
}

//#endregion
//#region dist/domain/canonicalDigest.js
var digestCanonicalValue, emitCanonical;
function init_canonicalDigest() {
	return (init_canonicalDigest = __esmMin((() => {
		digestCanonicalValue = (value, context = "Comparison") => {
			const hash = createHash("sha256");
			let buffered = "";
			const flush = () => {
				if (buffered.length === 0) return;
				hash.update(buffered);
				buffered = "";
			};
			const emit = (part) => {
				if (part.length >= 8192) {
					flush();
					hash.update(part);
					return;
				}
				buffered += part;
				if (buffered.length >= 8192) flush();
			};
			const encoded = emitCanonical(value, emit, new Set());
			if (!encoded) throw new TypeError(`${context} could not canonicalize data`);
			flush();
			return hash.digest("hex");
		};
		emitCanonical = (value, emit, ancestors) => {
			if (typeof value === "number" && !Number.isFinite(value)) throw new Error(Number.isNaN(value) ? "NaN is not allowed" : "Infinity is not allowed");
			if (value === null || typeof value !== "object") {
				const encoded = JSON.stringify(value);
				if (encoded === undefined) return false;
				emit(encoded);
				return true;
			}
			if (ancestors.has(value)) throw new Error("Circular reference detected");
			ancestors.add(value);
			try {
				if ("toJSON" in value && typeof value.toJSON === "function") {
					const normalized = value.toJSON();
					return emitCanonical(normalized, emit, ancestors);
				}
				if (Array.isArray(value)) {
					emit("[");
					const length = value.length;
					for (let index = 0; index < length; index += 1) {
						if (index > 0) emit(",");
						if (!(index in value)) continue;
						const item = value[index];
						emitCanonical(item === undefined || typeof item === "symbol" ? null : item, emit, ancestors);
					}
					emit("]");
				} else {
					emit("{");
					let first = true;
					for (const key of Object.keys(value).sort()) {
						if (Reflect.get(value, key) === undefined || typeof Reflect.get(value, key) === "symbol") continue;
						const item = Reflect.get(value, key);
						if (!first) emit(",");
						first = false;
						emit(JSON.stringify(key));
						emit(":");
						if (!emitCanonical(item, emit, ancestors)) emit("undefined");
					}
					emit("}");
				}
				return true;
			} finally {
				ancestors.delete(value);
			}
		};
	})))();
}

//#endregion
//#region dist/domain/canonicalJsonDigestSteps.js
/** Hash owned, validated JSON in bounded steps without a document-sized string. */
function* canonicalJsonDigestSteps(value) {
	const hash = createHash("sha256");
	const ancestors = new Set();
	const stack = [{
		kind: "value",
		value
	}];
	const encodedKeys = new Map();
	let remainingKeyCodeUnits = 8192;
	let buffered = "";
	let flushed = false;
	const emit = (part) => {
		buffered += part;
		if (buffered.length >= 8192) {
			hash.update(buffered);
			buffered = "";
			flushed = true;
		}
	};
	try {
		while (stack.length > 0) {
			if (flushed) {
				flushed = false;
				yield;
			}
			const frame = stack.pop();
			if (frame === undefined) break;
			if (frame.kind === "separator") {
				emit(":");
				continue;
			}
			if (frame.kind === "string") {
				if (frame.index === frame.value.length) {
					emit("\"");
					continue;
				}
				let end = Math.min(frame.index + 8192, frame.value.length);
				const last = frame.value.charCodeAt(end - 1);
				const next = frame.value.charCodeAt(end);
				if (end < frame.value.length && last >= 55296 && last <= 56319 && next >= 56320 && next <= 57343) end -= 1;
				emit(JSON.stringify(frame.value.slice(frame.index, end)).slice(1, -1));
				frame.index = end;
				stack.push(frame);
				continue;
			}
			let item;
			if (frame.kind === "array") {
				if (frame.index === frame.length) {
					emit("]");
					ancestors.delete(frame.value);
					continue;
				}
				const element = frame.value[frame.index];
				if (element === undefined) throw new TypeError("Canonical JSON digest requires dense JSON arrays");
				if (frame.index++ > 0) emit(",");
				stack.push(frame);
				item = element;
			} else if (frame.kind === "object") {
				if (frame.index === frame.keys.length) {
					emit("}");
					ancestors.delete(frame.value);
					continue;
				}
				const key = frame.keys[frame.index++];
				if (key === undefined) throw new TypeError("Canonical JSON object changed during hashing");
				const property = frame.value[key];
				if (property === undefined) {
					stack.push(frame);
					continue;
				}
				if (frame.written++ > 0) emit(",");
				if (key.length > 8192) {
					emit("\"");
					stack.push(frame, {
						kind: "value",
						value: property
					}, { kind: "separator" }, {
						kind: "string",
						value: key,
						index: 0
					});
					continue;
				}
				let encodedKey = encodedKeys.get(key);
				if (encodedKey === undefined) {
					encodedKey = JSON.stringify(key);
					if (encodedKey.length <= remainingKeyCodeUnits) {
						encodedKeys.set(key, encodedKey);
						remainingKeyCodeUnits -= encodedKey.length;
					}
				}
				emit(encodedKey);
				emit(":");
				stack.push(frame);
				item = property;
			} else {
				item = frame.value;
			}
			if (flushed) {
				flushed = false;
				yield;
			}
			if (typeof item === "string" && item.length > 8192) {
				emit("\"");
				stack.push({
					kind: "string",
					value: item,
					index: 0
				});
			} else if (item === null || typeof item !== "object") {
				if (typeof item === "number" && !Number.isFinite(item)) throw new Error(Number.isNaN(item) ? "NaN is not allowed" : "Infinity is not allowed");
				emit(JSON.stringify(item));
			} else {
				if (ancestors.has(item)) throw new Error("Circular reference detected");
				ancestors.add(item);
				if (Array.isArray(item)) {
					emit("[");
					stack.push({
						kind: "array",
						value: item,
						length: item.length,
						index: 0
					});
				} else {
					emit("{");
					stack.push({
						kind: "object",
						value: item,
						keys: Object.keys(item).sort(),
						index: 0,
						written: 0
					});
				}
			}
		}
		if (buffered !== "") hash.update(buffered);
		return hash.digest("hex");
	} finally {
		stack.length = 0;
		ancestors.clear();
		encodedKeys.clear();
		buffered = "";
	}
}
function init_canonicalJsonDigestSteps() {
	return (init_canonicalJsonDigestSteps = __esmMin((() => {})))();
}

//#endregion
//#region dist/domain/digests.js
var SHA256_PATTERN, digestSchema, prefixedDigestSchema, isDigest;
function init_digests() {
	return (init_digests = __esmMin((() => {
		SHA256_PATTERN = /^[a-f0-9]{64}$/u;
		digestSchema = z.string().regex(SHA256_PATTERN);
		prefixedDigestSchema = (prefix) => z.string().regex(new RegExp(`^${prefix}_[a-f0-9]{64}$`, "u"), `Expected a ${prefix}_ prefixed lowercase sha256 digest`);
		isDigest = (value) => typeof value === "string" && SHA256_PATTERN.test(value);
	})))();
}

//#endregion
//#region dist/domain/analysisProfile.js
var committedProviderSchema, unsignedAnalysisProfileSchema, analysisProfileSchema, createAnalysisProfile, committedProvidersEqual, analysisProfilesEqual, profileDigest;
function init_analysisProfile() {
	return (init_analysisProfile = __esmMin((() => {
		init_canonicalDigest();
		init_jsonValue();
		init_digests();
		committedProviderSchema = z.strictObject({
			id: z.string().min(1),
			name: z.string().min(1),
			version: z.string().min(1)
		});
		unsignedAnalysisProfileSchema = z.strictObject({
			provider: committedProviderSchema,
			parameters: jsonObjectSchema
		});
		analysisProfileSchema = unsignedAnalysisProfileSchema.extend({ digest: digestSchema }).superRefine((profile, context) => {
			const { digest: _digest, ...unsigned } = profile;
			if (profileDigest(unsigned) !== profile.digest) context.addIssue({
				code: "custom",
				path: ["digest"],
				message: "Analysis profile digest does not match its parameters"
			});
		});
		createAnalysisProfile = (provider, parameters) => {
			const unsigned = unsignedAnalysisProfileSchema.parse({
				provider: {
					id: provider.id,
					name: provider.name,
					version: provider.version
				},
				parameters
			});
			return analysisProfileSchema.parse({
				...unsigned,
				digest: profileDigest(unsigned)
			});
		};
		committedProvidersEqual = (left, right) => left.id === right.id && left.name === right.name && left.version === right.version;
		analysisProfilesEqual = (left, right) => left.digest === right.digest && committedProvidersEqual(left.provider, right.provider);
		profileDigest = (profile) => digestCanonicalValue(profile, "Analysis profile");
	})))();
}

//#endregion
//#region dist/domain/fixedTupleSchema.js
var fixedTupleSchema;
function init_fixedTupleSchema() {
	return (init_fixedTupleSchema = __esmMin((() => {
		fixedTupleSchema = (items) => z.tuple(items, z.union(items)).check(z.minLength(items.length), z.maxLength(items.length));
	})))();
}

//#endregion
//#region dist/domain/relationshipCoverage.js
var diagnostics, completeRelationshipCoverageSchema, limitedDirections, partialRelationshipCoverageSchema, unknownRelationshipCoverageSchema, relationshipCoverageSchema, relationshipCoverageLimitations;
function init_relationshipCoverage() {
	return (init_relationshipCoverage = __esmMin((() => {
		init_fixedTupleSchema();
		diagnostics = z.array(z.string().min(1)).min(1).exactOptional();
		completeRelationshipCoverageSchema = z.strictObject({
			status: z.literal("complete"),
			diagnostics
		});
		limitedDirections = z.union([
			fixedTupleSchema([z.literal("callers")]),
			fixedTupleSchema([z.literal("callees")]),
			fixedTupleSchema([z.literal("callers"), z.literal("callees")])
		]);
		partialRelationshipCoverageSchema = z.strictObject({
			status: z.literal("partial"),
			limitations: z.array(z.string().min(1)).min(1),
			limited_directions: limitedDirections.exactOptional(),
			diagnostics
		});
		unknownRelationshipCoverageSchema = z.strictObject({
			status: z.literal("unknown"),
			reason: z.string().min(1),
			limited_directions: limitedDirections.exactOptional(),
			diagnostics
		});
		relationshipCoverageSchema = z.discriminatedUnion("status", [
			completeRelationshipCoverageSchema,
			partialRelationshipCoverageSchema,
			unknownRelationshipCoverageSchema
		]);
		relationshipCoverageLimitations = (coverage) => {
			switch (coverage?.status) {
				case undefined: return ["Provider did not report relationship coverage."];
				case "complete": return [];
				case "partial": return coverage.limitations;
				case "unknown": return [coverage.reason];
			}
		};
	})))();
}

//#endregion
//#region dist/domain/evidence.js
/** Create Evidence from owned immutable JSON while exposing cooperative computation steps. */
function* createImmutableEvidenceSteps(target, provider, observation) {
	if (!isImmutableJsonSnapshot(observation.result)) throw new TypeError("Cooperative Evidence requires an authenticated immutable result");
	yield* jsonValueValidationSteps(observation.result);
	const { normalized } = normalizeEvidenceObservation(target, provider, observation);
	const digest = yield* canonicalJsonDigestSteps(evidenceSemanticContent(normalized));
	return rememberImmutableEvidence({
		...normalized,
		evidence_id: `ev_${digest}`
	});
}
var providerSchema, subjectBaseSchema, subjectSchema, evidenceLocationSchema, evidenceAuthoritySchema, executionEnvironmentSchema, evidenceBaseSchema, validateAnalysisProfileProvider, evidenceSchema, authenticatedEvidenceSchema, immutableEvidenceSnapshots, immutableResultSchema, rebindEvidenceSubjectTargetPath, evidenceSubjectIdentity, evidenceSemanticContent, computeEvidenceId, usesPre66NullCoverageIdentity, parseEvidence, tryParseEvidence, immutableEvidence, rebindEvidenceToTargetPath, withEvidenceCallerInputPath, rememberReboundEvidence, isImmutableEvidence, rememberImmutableEvidence, createEvidence, normalizeEvidenceObservation;
function init_evidence() {
	return (init_evidence = __esmMin((() => {
		init_evidenceSubject();
		init_canonicalDigest();
		init_canonicalJsonDigestSteps();
		init_localPath();
		init_analysisProfile();
		init_jsonValue();
		init_immutableJson();
		init_digests();
		init_relationshipCoverage();
		providerSchema = z.strictObject({
			id: z.string().min(1),
			name: z.string().min(1),
			version: z.string().nullable()
		});
		subjectBaseSchema = z.strictObject({
			name: z.string().min(1),
			digest: z.strictObject({ sha256: digestSchema }),
			local_path: nulFreeStringSchema
		});
		subjectSchema = withEvidenceSubjectDeclaration(subjectBaseSchema);
		evidenceLocationSchema = z.discriminatedUnion("kind", [
			z.strictObject({
				kind: z.literal("address"),
				address: z.string().min(1)
			}),
			z.strictObject({
				kind: z.literal("address-range"),
				start: z.string().min(1),
				end: z.string().min(1)
			}),
			z.strictObject({
				kind: z.literal("artifact-path"),
				path: z.string().min(1)
			}),
			z.strictObject({
				kind: z.literal("file-offset"),
				offset: z.int().min(0)
			}),
			z.strictObject({
				kind: z.literal("file-offset-range"),
				start: z.int().min(0),
				end: z.int().min(0)
			})
		]);
		evidenceAuthoritySchema = z.enum([
			"shipped-artifact",
			"controlled-replay",
			"historical-reference",
			"external-service",
			"analyst-inference"
		]);
		executionEnvironmentSchema = z.strictObject({
			id: z.string().min(1),
			platform: z.string().min(1),
			architecture: z.string().min(1),
			isolation: z.enum([
				"none",
				"process",
				"container",
				"virtual-machine"
			])
		});
		evidenceBaseSchema = z.object({
			evidence_id: prefixedDigestSchema("ev"),
			subject: subjectSchema.nullable(),
			provider: providerSchema,
			analysis_profile: analysisProfileSchema.nullable(),
			predicate_type: z.string().min(1),
			operation: z.string().min(1),
			parameters: jsonObjectSchema,
			/** Verbatim selected path for a direct request; absent on older records. */
			caller_input_path: nulFreeStringSchema.exactOptional().describe("Verbatim direct-request path; not part of semantic identity."),
			raw_result: jsonValueSchema.nullable(),
			normalized_result: jsonValueSchema,
			confidence: z.enum([
				"observed",
				"derived",
				"inferred"
			]),
			authority: evidenceAuthoritySchema,
			environment: executionEnvironmentSchema.nullable(),
			limitations: z.array(z.string()),
			relationship_coverage: relationshipCoverageSchema.nullable(),
			locations: z.array(evidenceLocationSchema),
			evidence_links: z.array(prefixedDigestSchema("ev"))
		}).strict();
		validateAnalysisProfileProvider = (evidence, context) => {
			const profile = evidence.analysis_profile;
			if (profile !== null && (profile.provider.id !== evidence.provider.id || profile.provider.name !== evidence.provider.name || profile.provider.version !== evidence.provider.version)) context.addIssue({
				code: "custom",
				path: ["analysis_profile", "provider"],
				message: "Analysis profile provider does not match Evidence provider"
			});
		};
		evidenceSchema = evidenceBaseSchema.superRefine(validateAnalysisProfileProvider);
		authenticatedEvidenceSchema = evidenceSchema.superRefine((evidence, context) => {
			const { evidence_id: evidenceId, ...withoutId } = evidence;
			if (computeEvidenceId(withoutId) !== evidenceId) context.addIssue({
				code: "custom",
				path: ["evidence_id"],
				message: usesPre66NullCoverageIdentity(withoutId, evidenceId) ? "Evidence uses an earlier relationship_coverage identity commitment: explicit null was omitted from that digest. Recreate this observation with the current REA release; re-exporting the old bundle cannot update its identity." : "Evidence semantic identifier does not match its record"
			});
		});
		immutableEvidenceSnapshots = new WeakMap();
		immutableResultSchema = z.custom(isImmutableJsonSnapshot).superRefine((value, context) => {
			const issue = jsonValueValidationIssue(value);
			if (issue !== undefined) context.addIssue({
				code: "custom",
				message: issue
			});
		});
		rebindEvidenceSubjectTargetPath = (subject, target) => subject.sha256 === target.sha256 && subject.format === target.format && (subject.architecture ?? null) === (target.architecture ?? null) ? {
			...subject,
			path: target.path
		} : subject;
		evidenceSubjectIdentity = (subject) => subject === null ? null : {
			digest: subject.digest,
			format: subject.format,
			architecture: subject.architecture
		};
		evidenceSemanticContent = (evidence) => ({
			subject: evidenceSubjectIdentity(evidence.subject),
			provider: evidence.provider,
			analysis_profile: evidence.analysis_profile,
			predicate_type: evidence.predicate_type,
			operation: evidence.operation,
			parameters: evidence.parameters,
			raw_result: evidence.raw_result,
			normalized_result: evidence.normalized_result,
			confidence: evidence.confidence,
			authority: evidence.authority,
			environment: evidence.environment,
			limitations: evidence.limitations,
			relationship_coverage: evidence.relationship_coverage,
			locations: evidence.locations,
			evidence_links: evidence.evidence_links
		});
		computeEvidenceId = (evidence) => `ev_${digestCanonicalValue(evidenceSemanticContent(evidence), "Evidence")}`;
		usesPre66NullCoverageIdentity = (evidence, evidenceId) => {
			if (evidence.relationship_coverage !== null) return false;
			const legacyProjection = evidenceSemanticContent(evidence);
			delete legacyProjection.relationship_coverage;
			return evidenceId === `ev_${digestCanonicalValue(legacyProjection, "Historical Evidence identity")}`;
		};
		parseEvidence = (input) => {
			const immutable = typeof input === "object" && input !== null ? immutableEvidenceSnapshots.get(input) : undefined;
			if (immutable !== undefined) return immutable;
			return authenticatedEvidenceSchema.parse(input);
		};
		tryParseEvidence = (input) => {
			if (typeof input !== "object" || input === null || !("evidence_id" in input)) return undefined;
			const immutable = immutableEvidenceSnapshots.get(input);
			if (immutable !== undefined) return immutable;
			const parsed = authenticatedEvidenceSchema.safeParse(input);
			return parsed.success ? parsed.data : undefined;
		};
		immutableEvidence = (input) => {
			const parsed = parseEvidence(input);
			return rememberImmutableEvidence(canBorrowParsedJsonSnapshot(input, parsed) ? input : parsed);
		};
		rebindEvidenceToTargetPath = (evidence, target) => {
			const subject = evidence.subject;
			if (subject === null) return evidence;
			const rebound = rebindEvidenceSubjectTargetPath({
				path: subject.local_path,
				sha256: subject.digest.sha256,
				format: subject.format,
				...subject.architecture === null ? {} : { architecture: subject.architecture }
			}, target);
			if (rebound.path === subject.local_path) return evidence;
			const reboundSubject = subjectSchema.parse({
				...subject,
				name: basename(target.path) || "artifact",
				local_path: target.path
			});
			const reboundEvidence = {
				...evidence,
				subject: reboundSubject
			};
			if (!isImmutableEvidence(evidence)) return immutableEvidence(reboundEvidence);
			return rememberReboundEvidence(evidence, reboundEvidence);
		};
		withEvidenceCallerInputPath = (evidence, rawPath) => {
			const callerInputPath = nulFreeStringSchema.parse(rawPath);
			const owned = immutableEvidence(evidence);
			if (owned.caller_input_path === callerInputPath) return owned;
			const rebound = {
				...owned,
				caller_input_path: callerInputPath
			};
			return rememberReboundEvidence(owned, rebound);
		};
		rememberReboundEvidence = (source, rebound) => {
			for (const key of Object.keys(source)) immutableJsonSnapshotMember(source, key);
			return rememberImmutableEvidence(rebound);
		};
		isImmutableEvidence = (evidence) => immutableEvidenceSnapshots.has(evidence);
		rememberImmutableEvidence = (evidence) => {
			freezeJsonSnapshot(evidence);
			immutableEvidenceSnapshots.set(evidence, evidence);
			return evidence;
		};
		createEvidence = (target, provider, observation, options) => {
			const { normalized, sharedResult } = normalizeEvidenceObservation(target, provider, observation);
			const evidence = {
				...normalized,
				evidence_id: computeEvidenceId(normalized)
			};
			if (sharedResult || options?.immutable === true) {
				freezeOwnedJsonTreeSnapshot(evidence);
				immutableEvidenceSnapshots.set(evidence, evidence);
			}
			return evidence;
		};
		normalizeEvidenceObservation = (target, provider, observation) => {
			const subject = target === undefined ? null : {
				name: basename(target.path) || "artifact",
				digest: { sha256: target.sha256 },
				format: target.format,
				architecture: target.architecture ?? null,
				local_path: target.path
			};
			const semantic = {
				subject: subject === null ? null : {
					digest: subject.digest,
					format: subject.format,
					architecture: subject.architecture
				},
				provider: {
					id: provider.id,
					name: provider.name,
					version: provider.version
				},
				analysis_profile: observation.analysisProfile ?? null,
				predicate_type: observation.predicateType ?? "rea.analysis",
				operation: observation.operation,
				parameters: observation.parameters,
				raw_result: observation.rawResult ?? null,
				normalized_result: observation.result,
				confidence: observation.confidence ?? "observed",
				authority: observation.authority ?? "shipped-artifact",
				environment: observation.environment ?? null,
				limitations: [...target === undefined ? [observation.subjectUnavailableReason ?? "Artifact identity is unavailable for this observation."] : [], ...observation.limitations ?? []],
				...observation.relationshipCoverage === undefined ? { relationship_coverage: null } : { relationship_coverage: observation.relationshipCoverage },
				locations: [...observation.locations ?? []],
				evidence_links: [...observation.evidenceLinks ?? []]
			};
			const sharedResult = typeof observation.result === "object" && observation.result !== null && isImmutableJsonSnapshot(observation.result);
			const selectedSchema = sharedResult ? evidenceSchema.safeExtend({ normalized_result: immutableResultSchema }) : evidenceSchema;
			const normalized = selectedSchema.parse({
				...semantic,
				evidence_id: `ev_${"0".repeat(64)}`,
				subject
			});
			return {
				normalized,
				sharedResult
			};
		};
	})))();
}

//#endregion
//#region dist/domain/inputIssueProjection.js
var analysisInputErrorFromIssues, analysisOperationInputErrorFromIssues, projectInputIssues, projectionBudgetExceeded, projectInputIssuesWithinBudget, projectInputIssueGroupsWithinBudget, chargeProjection, nestedIssue, projectIssue, uniqueIssues, valueAtPath, numericBound, isSafeExpected, safeExpected, boundedIssue;
function init_inputIssueProjection() {
	return (init_inputIssueProjection = __esmMin((() => {
		init_analysisErrorCore();
		analysisInputErrorFromIssues = (operation, issues, input, options = {}) => new AnalysisInputError(operation, {
			...options.cause === undefined ? {} : { cause: options.cause },
			...options.userMessage === undefined ? {} : { userMessage: options.userMessage }
		}, [...projectInputIssues(issues, input), ...options.additionalIssues ?? []]);
		analysisOperationInputErrorFromIssues = (operation, issues, input, cause) => new AnalysisInputError(operation, { cause }, projectInputIssues(issues, {
			operation,
			input
		}).map((issue) => issue.path[0] === "input" ? {
			...issue,
			path: issue.path.slice(1)
		} : issue));
		projectInputIssues = (issues, input) => issues.flatMap((issue) => projectIssue(issue, input));
		projectionBudgetExceeded = Symbol("input issue projection budget exceeded");
		projectInputIssuesWithinBudget = (issues, input, budgetBytes) => {
			return projectInputIssueGroupsWithinBudget(issues, input, budgetBytes)?.flat();
		};
		projectInputIssueGroupsWithinBudget = (issues, input, budgetBytes) => {
			const budget = { remaining: budgetBytes };
			try {
				const groups = [];
				for (const issue of issues) groups.push(projectIssue(issue, input, budget));
				return groups;
			} catch (error) {
				if (error === projectionBudgetExceeded) return undefined;
				throw error;
			}
		};
		chargeProjection = (issue, budget) => {
			const charge = (amount) => {
				budget.remaining -= amount;
				if (budget.remaining < 0) throw projectionBudgetExceeded;
			};
			charge(256);
			let pathCost = 0;
			for (const part of issue.path) {
				const cost = typeof part === "string" ? 6 * part.length + 16 : 32;
				pathCost += cost;
				charge(cost);
			}
			charge(6 * issue.message.length);
			if (issue.code === "invalid_union") {
				for (const branch of issue.errors) charge(32 + 32 * branch.length);
				if ("options" in issue && Array.isArray(issue.options)) for (const value of issue.options) charge(typeof value === "string" ? 6 * value.length + 32 : 32);
			}
			if (issue.code === "invalid_key") charge(32 * issue.issues.length);
			if (issue.code === "unrecognized_keys") for (const key of issue.keys) charge(256 + pathCost + 6 * key.length);
			if (issue.code === "invalid_value") for (const value of issue.values) charge(typeof value === "string" ? 6 * value.length + 32 : 32);
		};
		nestedIssue = (parent, child, budget) => {
			if (budget !== undefined) {
				budget.remaining -= 32 + 8 * (parent.path.length + child.path.length);
				if (budget.remaining < 0) throw projectionBudgetExceeded;
			}
			return {
				...child,
				path: [...parent.path, ...child.path]
			};
		};
		projectIssue = (issue, input, budget) => {
			if (budget !== undefined) chargeProjection(issue, budget);
			const path = issue.path.flatMap((part) => typeof part === "string" || typeof part === "number" ? [part] : []);
			if (issue.code === "invalid_union") {
				if (issue.errors.length === 0) {
					const expected = "options" in issue ? issue.options?.filter(isSafeExpected) : undefined;
					return [{
						path,
						reason: valueAtPath(input, path) === undefined ? "missing_argument" : "invalid_value",
						...expected === undefined ? {} : { expected }
					}];
				}
				return uniqueIssues(issue.errors.flatMap((branch) => branch.flatMap((branchIssue) => projectIssue(nestedIssue(issue, branchIssue, budget), input, budget))));
			}
			if (issue.code === "invalid_key") return issue.issues.flatMap((keyIssue) => projectIssue(nestedIssue(issue, keyIssue, budget), input, budget));
			if (issue.code === "unrecognized_keys") return issue.keys.map((key) => ({
				path: [...path, key],
				reason: "unknown_argument"
			}));
			if (issue.code === "invalid_type") return [{
				path,
				reason: valueAtPath(input, path) === undefined ? "missing_argument" : "invalid_type",
				expected: safeExpected(issue.expected)
			}];
			if (issue.code === "too_small") return [boundedIssue(path, "minimum", numericBound(issue.minimum))];
			if (issue.code === "too_big") return [boundedIssue(path, "maximum", numericBound(issue.maximum))];
			if (issue.code === "invalid_format") return [{
				path,
				reason: "invalid_format",
				expected: issue.format,
				...issue.format === "regex" && issue.message.length > 0 ? { message: issue.message } : {}
			}];
			if (issue.code === "invalid_value") return [{
				path,
				reason: "invalid_value",
				expected: issue.values.filter(isSafeExpected)
			}];
			return [{
				path,
				reason: "invalid_value",
				...issue.message.length > 0 ? { message: issue.message } : {}
			}];
		};
		uniqueIssues = (issues) => [...new Map(issues.map((issue) => [JSON.stringify(issue), issue])).values()];
		valueAtPath = (input, path) => {
			let current = input;
			for (const part of path) {
				if (typeof current !== "object" || current === null) return undefined;
				const next = Reflect.get(current, part);
				current = next;
			}
			return current;
		};
		numericBound = (value) => typeof value === "number" && Number.isFinite(value) ? value : undefined;
		isSafeExpected = (value) => value === null || [
			"string",
			"number",
			"boolean"
		].includes(typeof value);
		safeExpected = (value) => isSafeExpected(value) ? value : "schema-defined value";
		boundedIssue = (path, key, value) => ({
			path,
			reason: "out_of_range",
			...value === undefined ? {} : { [key]: value }
		});
	})))();
}

//#endregion
//#region dist/domain/validationFailure.js
var describeValidationFailure;
function init_validationFailure() {
	return (init_validationFailure = __esmMin((() => {
		describeValidationFailure = (cause) => {
			if (!(cause instanceof z.ZodError)) return cause instanceof Error ? cause.message : String(cause);
			const [first, ...rest] = cause.issues;
			const location = first === undefined || first.path.length === 0 ? "the document root" : first.path.map(String).join(".");
			return `at ${location}: ${first?.message ?? "invalid value"}${rest.length === 0 ? "" : ` (${String(rest.length)} more issues)`}`;
		};
	})))();
}

//#endregion
//#region dist/domain/evidenceValidation.js
var safeParseEvidence, safeParseImmutableEvidence, readEvidence, readImmutableEvidence, authenticateEvidence, readEvidencePayload, integrityFailure;
function init_evidenceValidation() {
	return (init_evidenceValidation = __esmMin((() => {
		init_evidence();
		init_evidenceErrors();
		init_validationFailure();
		init_result();
		safeParseEvidence = (input) => authenticateEvidence(input, parseEvidence);
		safeParseImmutableEvidence = (input) => authenticateEvidence(input, immutableEvidence);
		readEvidence = (input) => {
			const parsed = safeParseEvidence(input);
			return parsed.ok ? parsed : err(integrityFailure(parsed.error));
		};
		readImmutableEvidence = (input) => {
			const parsed = safeParseImmutableEvidence(input);
			return parsed.ok ? parsed : err(integrityFailure(parsed.error));
		};
		authenticateEvidence = (input, parse) => {
			try {
				return ok(parse(input));
			} catch (cause) {
				if (!(cause instanceof z.ZodError)) throw cause;
				return err(cause);
			}
		};
		readEvidencePayload = (schema, input) => {
			const parsed = schema.safeParse(input);
			return parsed.success ? ok(parsed.data) : err(integrityFailure(parsed.error));
		};
		integrityFailure = (cause) => {
			const message = `Evidence validation failed ${describeValidationFailure(cause)}`;
			return new EvidenceIntegrityError(message, {
				cause,
				userMessage: message
			});
		};
	})))();
}

//#endregion
//#region dist/domain/jsonSerialization.js
/** Encode ordinary JSON as bounded string parts without a document-sized allocation. */
function* jsonParts(value, pretty = false) {
	yield* encodeValue(value, pretty, false);
}
/** Encode validated JSON with canonical key ordering without allocating the whole document. */
function* canonicalJsonParts(value) {
	yield* encodeValue(value, false, true);
}
/** Buffer JSON parts while preserving complete UTF-16 surrogate pairs. */
function* bufferedJsonParts(parts) {
	let buffer = "";
	for (const part of parts) {
		if (buffer.length + part.length > 64 * 1024 && buffer !== "") {
			yield buffer;
			buffer = "";
		}
		buffer += part;
	}
	if (buffer !== "") yield buffer;
}
function* encodeString(value) {
	if (value.length <= 8192) {
		yield JSON.stringify(value);
		return;
	}
	yield "\"";
	for (let start = 0; start < value.length;) {
		let end = Math.min(start + 8192, value.length);
		const last = value.charCodeAt(end - 1);
		const next = value.charCodeAt(end);
		if (end < value.length && last >= 55296 && last <= 56319 && next >= 56320 && next <= 57343) end -= 1;
		yield JSON.stringify(value.slice(start, end)).slice(1, -1);
		start = end;
	}
	yield "\"";
}
/**
* Encode iteratively into bounded parts. Recursive `yield*` delegation passed
* every token through one generator frame per nesting level, which dominated
* the cost of writing large nested results.
*/
function* encodeValue(root, pretty, canonical) {
	const ancestors = new Set();
	const stack = [];
	let buffer = "";
	let pending = root;
	let hasPending = true;
	while (true) {
		if (hasPending) {
			hasPending = false;
			const text = scalarText(pending);
			if (text !== undefined) buffer += text;
			else if (typeof pending === "string") {
				if (buffer !== "") yield buffer;
				buffer = "";
				yield* encodeString(pending);
			} else {
				const frame = openContainer(pending, stack.length, ancestors, canonical);
				stack.push(frame);
				buffer += frame.array ? "[" : "{";
			}
		}
		if (buffer.length >= PART_CHARACTERS) {
			yield buffer;
			buffer = "";
		}
		const frame = stack.at(-1);
		if (frame === undefined) break;
		const member = nextMember(frame);
		if (member === undefined) {
			if (pretty && frame.written > 0) buffer += indent(frame.depth);
			buffer += frame.array ? "]" : "}";
			ancestors.delete(frame.value);
			stack.pop();
			continue;
		}
		if (frame.written > 0) buffer += ",";
		if (pretty) buffer += indent(frame.depth + 1);
		if (member.key !== undefined) {
			const key = scalarText(member.key);
			if (key !== undefined) buffer += key;
			else {
				if (buffer !== "") yield buffer;
				buffer = "";
				yield* encodeString(member.key);
			}
			buffer += pretty ? ": " : ":";
		}
		frame.written += 1;
		pending = member.item;
		hasPending = true;
	}
	if (buffer !== "") yield buffer;
}
var jsonStringCodeUnits, jsonByteLength, jsonTextCodeUnits, equalJsonText, PART_CHARACTERS, indentation, indent, scalarText, openContainer, nextMember;
function init_jsonSerialization() {
	return (init_jsonSerialization = __esmMin((() => {
		jsonStringCodeUnits = (value) => {
			let length = value.length + 2;
			for (let index = 0; index < value.length; index += 1) {
				const code = value.charCodeAt(index);
				if (code === 34 || code === 92) length += 1;
				else if (code < 32) length += code === 8 || code === 9 || code === 10 || code === 12 || code === 13 ? 1 : 5;
				else if (code >= 55296 && code <= 57343) {
					const next = value.charCodeAt(index + 1);
					if (code <= 56319 && next >= 56320 && next <= 57343) index += 1;
					else length += 5;
				}
			}
			return length;
		};
		jsonByteLength = (value) => {
			let bytes = 0;
			for (const part of jsonParts(value)) bytes += Buffer.byteLength(part, "utf8");
			return bytes;
		};
		jsonTextCodeUnits = (value) => {
			let length = 0;
			for (const part of jsonParts(value)) length += part.length;
			return length;
		};
		equalJsonText = (left, right) => {
			const a = jsonParts(left);
			const b = jsonParts(right);
			let x = a.next();
			let y = b.next();
			let i = 0;
			let j = 0;
			try {
				while (!x.done && !y.done) {
					const length = Math.min(x.value.length - i, y.value.length - j);
					if (x.value.slice(i, i + length) !== y.value.slice(j, j + length)) return false;
					i += length;
					j += length;
					if (i === x.value.length) {
						x = a.next();
						i = 0;
					}
					if (j === y.value.length) {
						y = b.next();
						j = 0;
					}
				}
				return x.done === true && y.done === true;
			} finally {
				a.return(undefined);
				b.return(undefined);
			}
		};
		PART_CHARACTERS = 16 * 1024;
		indentation = [];
		indent = (depth) => indentation[depth] ??= `\n${"  ".repeat(depth)}`;
		scalarText = (value) => {
			if (typeof value === "string") return value.length <= 8192 ? JSON.stringify(value) : undefined;
			if (value === null) return "null";
			if (typeof value === "boolean") return String(value);
			if (typeof value === "number" && Number.isFinite(value)) return String(value);
			return undefined;
		};
		openContainer = (value, depth, ancestors, canonical) => {
			if (typeof value !== "object" || value === null) throw new TypeError("JSON output requires ordinary JSON values");
			if (ancestors.has(value)) throw new TypeError("JSON output contains a circular reference");
			const array = Array.isArray(value);
			if (!array && Object.prototype.toString.call(value) !== "[object Object]") throw new TypeError("JSON output requires ordinary JSON objects");
			ancestors.add(value);
			const keys = array ? undefined : Object.keys(value);
			if (canonical) keys?.sort();
			const count = array ? value.length : keys?.length ?? 0;
			return {
				value,
				array,
				keys,
				count,
				depth,
				index: 0,
				written: 0
			};
		};
		nextMember = (frame) => {
			while (frame.index < frame.count) {
				const index = frame.index;
				frame.index += 1;
				if (frame.array) return {
					key: undefined,
					item: Reflect.get(frame.value, index)
				};
				const key = frame.keys?.[index];
				if (key === undefined) throw new TypeError("JSON object changed during serialization");
				const item = Reflect.get(frame.value, key);
				if (item !== undefined && typeof item !== "function" && typeof item !== "symbol") return {
					key,
					item
				};
			}
			return undefined;
		};
	})))();
}

//#endregion
//#region dist/contracts/toolEffects.js
var effects, evidence, nativeEvidence, browserEvidence, TOOL_EFFECTS, annotationsFromEffects, TARGET_CONTENT_FREE_TOOLS, toolReturnsTargetContent, toolContractMetadata;
function init_toolEffects() {
	return (init_toolEffects = __esmMin((() => {
		effects = (overrides = {}) => ({
			mutatesTarget: false,
			mutatesSession: false,
			writesFilesystem: false,
			launchesProcess: false,
			accessesNetwork: false,
			changesUiState: false,
			mayDiscardData: false,
			executesForeignCode: false,
			mutatesDevice: false,
			idempotent: true,
			...overrides
		});
		evidence = effects({ mutatesSession: true });
		nativeEvidence = effects({
			mutatesSession: true,
			launchesProcess: true
		});
		browserEvidence = effects({
			mutatesSession: true,
			accessesNetwork: true
		});
		TOOL_EFFECTS = {
			inspect_analysis_settings: effects(),
			update_analysis_settings: effects({ mutatesSession: true }),
			list_cutter_sessions: effects({ accessesNetwork: true }),
			cutter_command: effects({
				mutatesTarget: true,
				executesForeignCode: true,
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				changesUiState: true,
				idempotent: false
			}),
			inspect_with_objdump: effects({
				mutatesSession: true,
				launchesProcess: true
			}),
			start_gdb_session: effects({
				launchesProcess: true,
				mutatesSession: true,
				idempotent: false
			}),
			gdb_console: effects({
				mutatesTarget: true,
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				executesForeignCode: true,
				idempotent: false
			}),
			gdb_session_status: effects(),
			start_rizin_debug_session: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				executesForeignCode: true,
				idempotent: false
			}),
			rizin_debug_command: effects({
				mutatesTarget: true,
				mutatesSession: true,
				executesForeignCode: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				changesUiState: true,
				mayDiscardData: true,
				idempotent: false
			}),
			rizin_debug_session_status: effects({ mutatesSession: true }),
			close_rizin_debug_session: effects({
				mutatesSession: true,
				launchesProcess: true,
				mutatesTarget: true,
				executesForeignCode: true
			}),
			close_gdb_session: effects({
				launchesProcess: true,
				mutatesSession: true,
				mutatesTarget: true,
				executesForeignCode: true,
				idempotent: false
			}),
			execute_rizin_command: effects({
				mutatesTarget: true,
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				mayDiscardData: true,
				executesForeignCode: true,
				idempotent: false
			}),
			inspect_desktop_application: evidence,
			inspect_go_binary: evidence,
			inspect_il2cpp_metadata: evidence,
			inspect_model_artifact: evidence,
			inspect_gpu_code_objects: evidence,
			inspect_rust_binary: evidence,
			inspect_apk_signature: evidence,
			inspect_python_pyc: evidence,
			inspect_erlang_beam: evidence,
			inspect_sqlite_database: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			inspect_packet_fields: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_packet_capture: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_signal_decoders: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			decode_signal_recording: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_wasm_artifact: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			inspect_evm_interface: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			inspect_web_network_capture: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			observe_web_execution: effects({
				mutatesTarget: true,
				mutatesSession: true,
				accessesNetwork: true,
				mayDiscardData: true,
				idempotent: false
			}),
			inspect_web_event_listeners: browserEvidence,
			trace_web_source_location: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			trace_web_module_imports: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			inspect_recorded_crash: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			inspect_binary_layout: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			list_frida_devices: effects({
				launchesProcess: true,
				accessesNetwork: true
			}),
			list_frida_processes: effects({
				launchesProcess: true,
				accessesNetwork: true
			}),
			start_frida_session: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				idempotent: false
			}),
			load_frida_script: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				executesForeignCode: true,
				idempotent: false
			}),
			resume_frida_session: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				executesForeignCode: true,
				idempotent: false
			}),
			unload_frida_script: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				idempotent: false
			}),
			frida_session_status: evidence,
			close_frida_session: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				executesForeignCode: true,
				idempotent: false
			}),
			instrument_with_frida: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				executesForeignCode: true,
				idempotent: false
			}),
			inspect_byte_entropy: evidence,
			inspect_pe_resources: evidence,
			inspect_pe_certificates: evidence,
			inspect_pe_imports: evidence,
			inspect_native_exports: evidence,
			inspect_elf_notes: evidence,
			inspect_apple_ips: evidence,
			inspect_devicetree: evidence,
			inspect_kernel_module: evidence,
			inspect_pe_load_config: evidence,
			inspect_analysis_view: evidence,
			inspect_firmware_regions: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			extract_firmware: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				idempotent: false
			}),
			inspect_android_package: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_pcap_client: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_pcap_capture: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			identify_flutter_build: effects({
				mutatesSession: true,
				writesFilesystem: true
			}),
			inspect_dart_aot: effects({
				mutatesSession: true,
				writesFilesystem: true
			}),
			inspect_apktool_client: effects({
				mutatesSession: true,
				launchesProcess: true
			}),
			decode_android_resources: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_jeb_client: effects({
				mutatesSession: true,
				accessesNetwork: true
			}),
			open_jeb_project: effects({
				mutatesSession: true,
				accessesNetwork: true,
				idempotent: false
			}),
			list_jeb_units: effects({
				mutatesSession: true,
				accessesNetwork: true
			}),
			decompile_jeb_item: effects({
				mutatesSession: true,
				accessesNetwork: true
			}),
			inspect_adb_client: effects({
				mutatesSession: true,
				launchesProcess: true
			}),
			list_adb_devices: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			inspect_adb_device: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			list_adb_packages: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			pull_adb_package: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				accessesNetwork: true,
				idempotent: false
			}),
			read_adb_logcat: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			inspect_adb_package: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			pull_adb_file: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				accessesNetwork: true,
				idempotent: false
			}),
			push_adb_file: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				accessesNetwork: true,
				mutatesDevice: true,
				idempotent: false
			}),
			capture_adb_screen: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				accessesNetwork: true,
				idempotent: false
			}),
			list_adb_processes: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			list_adb_directory: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			list_adb_features: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			list_adb_services: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			inspect_adb_display: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			inspect_adb_window: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			read_adb_setting: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			collect_adb_bugreport: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				accessesNetwork: true,
				idempotent: false
			}),
			resolve_adb_packages: effects({
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true
			}),
			install_adb_package: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				mutatesDevice: true,
				idempotent: false
			}),
			uninstall_adb_package: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				mutatesDevice: true,
				idempotent: false
			}),
			start_adb_app: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				mutatesDevice: true,
				idempotent: false
			}),
			start_adb_activity: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				mutatesDevice: true,
				idempotent: false
			}),
			stop_adb_app: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				mutatesDevice: true,
				idempotent: false
			}),
			search_android_classes: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_android_class: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_android_method: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			inspect_android_jni_bindings: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			trace_android_references: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			annotate_native_function: effects({
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true,
				mayDiscardData: true
			}),
			inspect_native_load_image: evidence,
			inspect_native_dispatch_metadata: evidence,
			trace_native_ui_action: evidence,
			trace_native_values: evidence,
			address_name: evidence,
			comment: evidence,
			current_address: evidence,
			current_procedure: evidence,
			current_document: evidence,
			goto_address: effects({
				mutatesSession: true,
				changesUiState: true
			}),
			inline_comment: evidence,
			list_bookmarks: evidence,
			list_documents: evidence,
			list_names: evidence,
			list_procedures: evidence,
			list_segments: evidence,
			list_strings: evidence,
			next_address: evidence,
			prev_address: evidence,
			procedure_address: evidence,
			procedure_assembly: evidence,
			procedure_callees: evidence,
			procedure_callers: evidence,
			procedure_info: evidence,
			read_function_instructions: evidence,
			inspect_native_instruction: evidence,
			inspect_native_data_type: evidence,
			resolve_native_call_targets: evidence,
			read_bytes: evidence,
			search_bytes: evidence,
			address_to_file_offset: evidence,
			procedure_references: evidence,
			procedure_pseudo_code: evidence,
			resolve_containing_procedure: evidence,
			search_procedures: evidence,
			search_strings: evidence,
			set_address_name: effects({
				mutatesTarget: true,
				mutatesSession: true,
				mayDiscardData: true
			}),
			set_addresses_names: effects({
				mutatesTarget: true,
				mutatesSession: true,
				mayDiscardData: true
			}),
			set_bookmark: effects({
				mutatesTarget: true,
				mutatesSession: true,
				mayDiscardData: true
			}),
			set_comment: effects({
				mutatesTarget: true,
				mutatesSession: true,
				mayDiscardData: true
			}),
			set_inline_comment: effects({
				mutatesTarget: true,
				mutatesSession: true,
				mayDiscardData: true
			}),
			unset_bookmark: effects({
				mutatesTarget: true,
				mutatesSession: true,
				mayDiscardData: true
			}),
			xrefs: evidence,
			get_objc_classes: evidence,
			get_objc_protocols: evidence,
			batch_decompile: evidence,
			decompile_all: effects({
				mutatesSession: true,
				writesFilesystem: true,
				idempotent: false
			}),
			get_call_graph: evidence,
			analyze_swift_types: evidence,
			find_xrefs_to_name: evidence,
			binary_overview: evidence,
			analyze_function: evidence,
			inspect_native_api: effects({
				mutatesSession: true,
				idempotent: false
			}),
			trace_feature: effects({
				mutatesSession: true,
				idempotent: false
			}),
			trace_call_path: effects({
				mutatesSession: true,
				idempotent: false
			}),
			observe_native_ui: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			capture_native_ui_scenario: effects({
				writesFilesystem: true,
				mutatesTarget: true,
				mutatesSession: true,
				launchesProcess: true,
				accessesNetwork: true,
				changesUiState: true,
				mayDiscardData: true,
				executesForeignCode: true,
				idempotent: false
			}),
			observe_native_calls: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				changesUiState: true,
				executesForeignCode: true,
				idempotent: false
			}),
			inspect_macho: nativeEvidence,
			inspect_signature: {
				...nativeEvidence,
				writesFilesystem: true
			},
			inspect_plist: nativeEvidence,
			list_architectures: nativeEvidence,
			demangle_swift: nativeEvidence,
			inspect_artifact: effects({
				mutatesSession: true,
				launchesProcess: true,
				writesFilesystem: true
			}),
			extract_artifact: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				idempotent: false
			}),
			decode_interface_builder: evidence,
			inspect_asset_catalog: nativeEvidence,
			inspect_keyed_archive: evidence,
			trace_dylib_resolution: evidence,
			inspect_managed_artifact: evidence,
			inspect_managed_members: evidence,
			inspect_managed_native_boundaries: evidence,
			compare_managed_members: evidence,
			verify_managed_native_boundaries: evidence,
			import_managed_reconstruction: evidence,
			project_managed_application_graph: evidence,
			list_browser_targets: browserEvidence,
			inspect_web_page: browserEvidence,
			analyze_web_bundle: effects({
				...browserEvidence,
				launchesProcess: true,
				writesFilesystem: true
			}),
			observe_web_session: browserEvidence,
			discover_webmcp_tools: browserEvidence,
			compare_web_captures: evidence,
			capture_web_screenshot: browserEvidence,
			compare_web_screenshots: evidence,
			capture_browser_scenario: effects({
				mutatesTarget: true,
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				changesUiState: true,
				mayDiscardData: true,
				executesForeignCode: true,
				idempotent: false
			}),
			list_electron_targets: browserEvidence,
			inspect_electron_page: browserEvidence,
			capture_electron_scenario: effects({
				mutatesTarget: true,
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				changesUiState: true,
				mayDiscardData: true,
				executesForeignCode: true,
				idempotent: false
			}),
			list_javascript_runtime_targets: browserEvidence,
			observe_javascript_runtime: browserEvidence,
			analyze_javascript_application: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true
			}),
			inspect_electron_fuses: evidence,
			export_web_scripts: effects({
				mutatesSession: true,
				writesFilesystem: true,
				idempotent: false
			}),
			export_environment_bundle: effects({
				writesFilesystem: true,
				idempotent: false
			}),
			reconcile_javascript_runtime: evidence,
			recover_javascript_sources: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				idempotent: false
			}),
			trace_application_feature: evidence,
			trace_javascript_semantics: evidence,
			compare_application_versions: evidence,
			search_guidance: effects(),
			read_guidance_section: effects(),
			guided_workflows: effects(),
			compare_source_to_bundle: evidence,
			compare_javascript_export_shapes: evidence,
			build_reconstruction_obligation_ledger: evidence,
			evaluate_reconstruction_coverage: effects(),
			project_android_application_graph: evidence,
			project_apple_application_graph: evidence,
			project_harmony_application_graph: evidence,
			open_binary: effects({
				mutatesSession: true,
				launchesProcess: true
			}),
			open_bundle_resources: effects({ mutatesSession: true }),
			close_binary: effects({
				mutatesSession: true,
				writesFilesystem: true,
				mayDiscardData: true,
				idempotent: false
			}),
			binary_session: effects({ launchesProcess: true }),
			export_evidence_bundle: effects({
				writesFilesystem: true,
				mayDiscardData: true
			}),
			get_evidence_bundle: effects(),
			get_navigation_context: effects({ mutatesSession: true }),
			inspect_address_context: effects({ mutatesSession: true }),
			import_evidence_bundle: effects({ mutatesSession: true }),
			capture_process_scenario: effects({
				mutatesSession: true,
				writesFilesystem: true,
				launchesProcess: true,
				accessesNetwork: true,
				executesForeignCode: true,
				idempotent: false
			}),
			compare_process_captures: evidence,
			compare_artifacts: evidence,
			compare_wasm_interfaces: evidence,
			compare_functions: evidence,
			match_native_functions: evidence,
			compare_bundles: effects({ mutatesSession: true }),
			find_changed_behavior: evidence,
			build_call_path: evidence,
			correlate_static_and_runtime: evidence,
			verify_reconstruction: evidence,
			list_unknowns: effects(),
			record_unknown: effects({
				mutatesSession: true,
				idempotent: false
			}),
			update_unknown: effects({
				mutatesSession: true,
				idempotent: false
			}),
			verify_unknown_resolution: effects()
		};
		annotationsFromEffects = (value) => ({
			readOnlyHint: !(value.mutatesTarget || value.mutatesSession || value.writesFilesystem || value.launchesProcess || value.accessesNetwork || value.changesUiState || value.mayDiscardData || value.executesForeignCode || value.mutatesDevice),
			destructiveHint: value.mayDiscardData || value.executesForeignCode || value.mutatesDevice,
			idempotentHint: value.idempotent,
			openWorldHint: value.launchesProcess || value.accessesNetwork
		});
		TARGET_CONTENT_FREE_TOOLS = new Set([
			"inspect_analysis_settings",
			"update_analysis_settings",
			"export_evidence_bundle",
			"search_guidance",
			"read_guidance_section",
			"guided_workflows",
			"record_unknown"
		]);
		toolReturnsTargetContent = (name) => !TARGET_CONTENT_FREE_TOOLS.has(name);
		toolContractMetadata = (name) => {
			const audited = TOOL_EFFECTS[name];
			if (audited === undefined) throw new Error(`Missing effect audit for ${name}`);
			return {
				title: name.split("_").map((word) => word[0]?.toUpperCase() + word.slice(1)).join(" "),
				effects: audited,
				annotations: annotationsFromEffects(audited),
				returnsTargetContent: toolReturnsTargetContent(name)
			};
		};
	})))();
}

//#endregion
export { init_analysisProfile as $, ownedJsonValueSchema as $n, localPathStringSchema as $r, HopperProcessError as $t, evidenceSemanticContent as A, init_callerPath as Ai, readPeCoffHeader as An, artifactPrimaryCleanupLeases as Ar, init_unknownRegistryError as At, completeRelationshipCoverageSchema as B, init_RuntimeControlUnavailableError as Bn, execFileBytes as Br, BrowserObservationError as Bt, init_inputIssueProjection as C, init_analysisResourceLimits as Ci, windowsFileIdentitySchema as Cn, regularFileState as Cr, init_analysisErrorPresentation as Ct, evidenceAuthoritySchema as D, init_providerSelection as Di, readPeOptionalHeaderFixedFields as Dn, ArtifactEntryContentUnavailable as Dr, init_providerOperationHealth as Dt, createEvidence as E, analysisProviderSelectorSchema as Ei, readPeOptionalHeaderDirectory as En, init_OwnedFileHandle as Er, PROVIDER_RETRY_ACTIONS as Et, parseEvidence as F, parseDeclaredMzHeaderEvidence as Fn, fixedAllowanceOptions as Fr, AnalysisSnapshotMismatchError as Ft, unknownRelationshipCoverageSchema as G, AnalysisCleanupLease as Gn, init_urlComponents as Gr, init_residualUnknownGraphError as Gt, partialRelationshipCoverageSchema as H, ArtifactResourceRetryFailure as Hn, execFileOutput as Hr, ArtifactOperationError as Ht, providerSchema as I, parseMzHeaderEvidence as In, fixedAllowanceRemediation as Ir, EvidenceFileError as It, analysisProfileSchema as J, MAX_JSON_DEPTH as Jn, safeParseJson as Jr, artifactIntegrityPair as Jt, fixedTupleSchema as K, AnalysisCleanupLeaseGroup as Kn, urlDeclaresQueryOrFragment as Kr, artifactIntegrityClaimSchema as Kt, rebindEvidenceSubjectTargetPath as L, readDosMzDeclarations as Ln, fixedProducerInputAllowance as Lr, EvidenceIntegrityError as Lt, immutableEvidence as M, mergeEnvironmentOverrides as Mi, init_dosMz as Mn, init_ArtifactReader as Mr, init_providerAdapterError as Mt, init_evidence as N, snapshotEnvironment as Ni, mzWindowsHeaderLayoutLimitation as Nn, sameArtifactEntry as Nr, ProviderSelectionError as Nt, evidenceLocationSchema as O, absoluteCallerPath as Oi, readPeOptionalHeaderStructure as On, ArtifactReaderFailure as Or, providerRetryAction as Ot, isImmutableEvidence as P, observeMzWindowsHeader as Pn, sameArtifactSourceIdentity as Pr, init_providerSelectionError as Pt, createAnalysisProfile as Q, jsonValueValidationSteps as Qn, isPathWithinRoot as Qr, init_artifactIntegrity as Qt, rebindEvidenceToTargetPath as R, withMzWindowsHeaderSignature as Rn, init_fixedAllowanceRemediation as Rr, EvidenceReferenceError as Rt, analysisOperationInputErrorFromIssues as S, MAX_PROVIDER_STARTUP_TIMEOUT_MS as Si, systemWindowsNativeAuthority as Sn, openRegularFile as Sr, MCP_TRANSPORT_EVIDENCE_EXPORT as St, projectInputIssues as T, analysisProviderIdSchema as Ti, init_peOptionalHeader as Tn, OwnedFileHandle as Tr, PROVIDER_OPERATION_STATES as Tt, relationshipCoverageLimitations as U, ArtifactResourceScope as Un, execFileOutputFailure as Ur, init_artifactOperationError as Ut, init_relationshipCoverage as V, runtimeControlCapabilityError as Vn, execFileFailureCapturedOutput as Vr, init_browserObservationError as Vt, relationshipCoverageSchema as W, init_ArtifactResourceScope as Wn, init_ExecFileOutput as Wr, InvalidResidualUnknownGraphError as Wt, committedProviderSchema as X, jsonObjectSchema as Xn, absoluteLocalPathStringSchema as Xr, artifactMd5PairSchema as Xt, analysisProfilesEqual as Y, init_jsonValue as Yn, safeParseUtf8Json as Yr, artifactIntegrityPairOf as Yt, committedProvidersEqual as Z, jsonValueSchema as Zn, init_localPath as Zr, artifactSha256PairSchema as Zt, safeParseEvidence as _, MAXIMUM_CAPTURE_DECODER_OLD_GENERATION_MIB as _i, init_ProviderDeadline as _n, RegularFileOperationCancelled as _r, init_errorSchemas as _t, bufferedJsonParts as a, parseAsarHeaderAdmission as ai, ArtifactFileCleanupFailure as an, init_immutableJson as ar, digestCanonicalValue as at, init_validationFailure as b, MAXIMUM_REGEX_WORKER_HEAP_REQUEST_MIB as bi, init_WindowsNativeLoader as bn, init_RegularFile as br, projectAnalysisErrorWithoutCapturedOutput as bt, init_jsonSerialization as c, init_providerStartupTimeout as ci, artifactFilePrimaryFacts as cn, RegularFileCancelled as cr, withEvidenceSubjectDeclaration as ct, jsonStringCodeUnits as d, DEFAULT_GHIDRA_STARTUP_TIMEOUT_MS as di, bindArtifactFileCleanup as dn, regularFileCancellation as dr, RAW_ONLY_ARCHITECTURES as dt, nulFreeStringSchema as ei, HopperRemoteError as en, canBorrowParsedJsonSnapshot as er, digestSchema as et, jsonTextCodeUnits as f, DEFAULT_HOPPER_STARTUP_TIMEOUT_MS as fi, init_ArtifactFileOperation as fn, withOwnedFileHandle as fr, artifactTargetSelectedPath as ft, readImmutableEvidence as g, MAXIMUM_ASAR_MAX_HEADER_BYTES as gi, ProviderStartupDeadline as gn, RegularFileChangedError as gr, analysisErrorProjectionSchema as gt, readEvidencePayload as h, DEFAULT_REGEX_MATCHING_DEADLINE_MS as hi, withArtifactRegularFile as hn, RegularFileAdmissionFailure as hr, isMachOFormat as ht, toolReturnsTargetContent as i, init_asarHeaderAdmission as ii, ArtifactFileCancelled as in, immutableJsonSnapshotMember as ir, init_canonicalJsonDigestSteps as it, evidenceSubjectIdentity as j, init_snapshotEnvironment as ji, dosMzDeclaredImageByteLength as jn, copyArtifactEntry as jr, ProviderAdapterError as jt, evidenceSchema as k, appendCallerPath as ki, init_peCoffHeader as kn, artifactFixedLimitFailure as kr, UnknownRegistryError as kt, jsonByteLength as l, providerStartupTimeoutSchema as li, artifactSelectedPathErrno as ln, RegularFileCleanupFailure as lr, BINARY_ARCHITECTURES as lt, readEvidence as m, DEFAULT_NATIVE_MATCHING_REPRESENTATION_BYTES as mi, withArtifactFileHandle as mn, NonRegularFileReadError as mr, isElfMetadataArchitecture as mt, init_toolEffects as n, DEFAULT_ASAR_HEADER_ADMISSION as ni, HopperTimeoutError as nn, freezeOwnedJsonSnapshotSteps as nr, prefixedDigestSchema as nt, canonicalJsonParts as o, DEFAULT_SWIFTC_COMPILE_TIMEOUT_MS as oi, artifactFileCancellationCause as on, isImmutableJsonSnapshot as or, init_canonicalDigest as ot, init_evidenceValidation as p, DEFAULT_JADX_OPERATION_TIMEOUT_MS as pi, mapArtifactFileFailure as pn, withOwnedRegularFile as pr, init_binaryTargetTypes as pt, init_fixedTupleSchema as q, init_AnalysisCleanupLease as qn, init_safeJson as qr, artifactIntegrityDetails as qt, toolContractMetadata as r, asarMaxHeaderBytesSchema as ri, init_hopperErrors as rn, freezeOwnedJsonTreeSnapshot as rr, canonicalJsonDigestSteps as rt, equalJsonText as s, ghidraDecompileTimeoutSchema as si, artifactFileCompletion as sn, OwnedRegularFileOperationFailure as sr, init_evidenceSubject as st, annotationsFromEffects as t, ASAR_HEADER_ADMISSION_SETTING as ti, HopperStartError as tn, freezeJsonSnapshot as tr, init_digests as tt, jsonParts as u, DEFAULT_ASAR_MAX_HEADER_BYTES as ui, assertArtifactReadActive as un, init_OwnedRegularFile as ur, ELF_METADATA_ARCHITECTURES as ut, safeParseImmutableEvidence as v, MAXIMUM_NATIVE_MATCHING_REPRESENTATION_BYTES as vi, waitForAbortableDelay as vn, assertRegularFileActive as vr, init_analysisErrorProjection as vt, projectInputIssueGroupsWithinBudget as w, PROVIDER_REJECTION_CODES as wi, windowsHandleSchema as wn, sameRegularFileState as wr, PROVIDER_FAILURE_STAGES as wt, analysisInputErrorFromIssues as x, MAX_GHIDRA_DECOMPILE_TIMEOUT_SECONDS as xi, requireWindowsNativeAuthority as xn, isSelectedRegularFileError as xr, MCP_TRANSPORT_EVIDENCE_DISCOVERY as xt, describeValidationFailure as y, MAXIMUM_REGEX_MATCHING_DEADLINE_MS as yi, WINDOWS_NATIVE_LOAD_REFUSED_REMEDIATION as yn, assertStableRegularFileIdentity as yr, projectAnalysisError as yt, validateAnalysisProfileProvider as z, RuntimeControlUnavailableError as zn, ExecFileOutputCancelledError as zr, init_evidenceErrors as zt };