import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisCapabilityUnavailableError, err, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { init_dosMz, init_peCoffHeader, init_peOptionalHeader, observeMzWindowsHeader, readPeCoffHeader, readPeOptionalHeaderIdentity } from "./machoLoadCommands-D6Nqd4u1.js";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { z } from "zod";
import { fileURLToPath } from "node:url";
import { execFile, spawn } from "node:child_process";
import { PACKAGE_METADATA } from "../generatedPackageMetadata.js";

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
//#region dist/process/AbortablePromise.js
var ABORTED, waitForAbortable;
function init_AbortablePromise() {
	return (init_AbortablePromise = __esmMin((() => {
		ABORTED = Symbol("aborted");
		waitForAbortable = async (pending, signal) => {
			if (signal === undefined) return pending;
			let onAbort;
			const cancelled = new Promise((resolve) => {
				if (signal.aborted) {
					resolve(ABORTED);
					return;
				}
				onAbort = () => resolve(ABORTED);
				signal.addEventListener("abort", onAbort, { once: true });
			});
			try {
				return await Promise.race([cancelled, pending]);
			} finally {
				if (onAbort !== undefined) signal.removeEventListener("abort", onAbort);
			}
		};
	})))();
}

//#endregion
export { ABORTED, ExecFileOutputCancelledError, ProviderStartupDeadline, RuntimeControlUnavailableError, WINDOWS_NATIVE_LOAD_REFUSED_REMEDIATION, execFileBytes, execFileFailureCapturedOutput, execFileOutput, execFileOutputFailure, init_AbortablePromise, init_ExecFileOutput, init_ProviderDeadline, init_RuntimeControlUnavailableError, init_WindowsNativeLoader, requireWindowsNativeAuthority, runtimeControlCapabilityError, systemWindowsNativeAuthority, waitForAbortable, waitForAbortableDelay, windowsFileIdentitySchema, windowsHandleSchema };