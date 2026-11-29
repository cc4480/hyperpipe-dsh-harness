import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisAccessDeniedError, AnalysisArtifactChangedError, AnalysisCancelledError, AnalysisError, AnalysisProtocolError, AnalysisResourceConstraintError, err, init_analysisErrorBase, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { AnalysisCleanupLease, ArtifactReaderFailure, ArtifactResourceScope, NonRegularFileReadError, RegularFileChangedError, RegularFileCleanupFailure, RegularFileOperationCancelled, assertRegularFileActive, assertStableRegularFileIdentity, init_AnalysisCleanupLease, init_ArtifactReader, init_ArtifactResourceScope, init_OwnedRegularFile, init_RegularFile, regularFileCancellation, withOwnedRegularFile } from "./ArtifactResourceScope-4VmB4j-R.js";
import { init_BoundedFileBytes, readBoundedFileBytes } from "./BoundedFileBytes-DNoM_zCF.js";
import { ConfigurationError, fixedProducerInputAllowance, init_configurationErrors, init_fixedAllowanceRemediation } from "./configurationErrors-Bko07jGO.js";
import { init_inputIssueProjection, init_jsonRecord, jsonRecordSchema, projectInputIssues } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { init_binaryTargetTypes, isMachOFormat } from "./evidence-2hD2u_3t.js";
import { init_jsonValue, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { ProviderAdapterError, init_analysisErrorProjection, init_providerAdapterError, projectAnalysisError } from "./jsonLines-BlurkU3b.js";
import { analysisErrorWithCleanupFailure, init_analysisErrorCleanup } from "./analysisErrorCleanup-DPdg_BmF.js";
import { absoluteCallerPath, appendCallerPath, init_callerPath } from "./callerPath-DHbDi-k2.js";
import { ArtifactFileCleanupFailure, artifactFileCancellationCause, artifactFileCompletion, artifactFilePrimaryFacts, assertArtifactReadActive, bindArtifactFileCleanup, init_ArtifactFileOperation, mapArtifactFileFailure, withArtifactFileHandle, withArtifactRegularFile } from "./ArtifactFileOperation-wVMaLUwa.js";
import { ProviderCleanupError, init_providerCleanupError } from "./machoLoadCommands-D6Nqd4u1.js";
import { init_snapshotEnvironment, snapshotEnvironment } from "./asarHeaderAdmission-BxlkPIbH.js";
import { PrivateRuntimeRoot, init_PrivateRuntimeRoot, privateRuntimeRootCapability } from "./PrivateRuntimeRoot-B3pndHWi.js";
import { init_binaryTarget, parseExecutableHeader, readFatArchitectureFamilies } from "./binaryTarget-B9w-jYgi.js";
import { DarwinProcessOwnershipInspectionError, OwnedCommandFailure, boundedUtf8Text, init_DarwinProcessRunTokenReader, init_OwnedCommand, init_boundedUtf8Text, prepareOwnedCommand, runOwnedCommand } from "./readFileHandleChunks-C2v9unXi.js";
import { analysisClientFailureForOperation, init_AnalysisClientFailure, init_OwnedCommandCleanup, retainOwnedCommandCleanup } from "./ownedProcessAvailability-CG70x2ZR.js";
import { accessSync, constants, createReadStream, realpathSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, delimiter, dirname, isAbsolute, join, normalize, posix, win32 } from "node:path";
import { access, open, realpath, stat } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";

//#region dist/ghidra/GhidraJavaProperties.js
/** Join odd-backslash continuations while stripping leading continuation space. */
function* logicalPropertyLines(content) {
	let physicalStart = 0;
	let logical = "";
	let continuing = false;
	while (physicalStart <= content.length) {
		let physicalEnd = physicalStart;
		while (physicalEnd < content.length && content[physicalEnd] !== "\n" && content[physicalEnd] !== "\r") physicalEnd += 1;
		let line = content.slice(physicalStart, physicalEnd);
		let leading = 0;
		while (isPropertyWhitespace(line[leading])) leading += 1;
		const comment = !continuing && (line[leading] === "#" || line[leading] === "!");
		if (continuing) line = line.slice(leading);
		let continued = false;
		if (!comment) {
			let slashes = 0;
			for (let index = line.length - 1; index >= 0 && line[index] === "\\"; index -= 1) slashes += 1;
			continued = slashes % 2 === 1;
			logical += continued ? line.slice(0, -1) : line;
		}
		if (!continued) {
			yield logical;
			logical = "";
		}
		continuing = continued;
		if (physicalEnd === content.length) break;
		physicalStart = content[physicalEnd] === "\r" && content[physicalEnd + 1] === "\n" ? physicalEnd + 2 : physicalEnd + 1;
	}
	if (continuing) yield logical;
}
var parseGhidraJavaProperties, isPropertyWhitespace, decodePropertyEscapes;
function init_GhidraJavaProperties() {
	return (init_GhidraJavaProperties = __esmMin((() => {
		parseGhidraJavaProperties = (content) => {
			const values = new Map();
			for (const line of logicalPropertyLines(content)) {
				let start = 0;
				while (isPropertyWhitespace(line[start])) start += 1;
				if (start === line.length || line[start] === "#" || line[start] === "!") continue;
				let end = start;
				let escaped = false;
				while (end < line.length) {
					const character = line[end];
					if (!escaped && (character === "=" || character === ":" || isPropertyWhitespace(character))) break;
					if (character === "\\") escaped = !escaped;
					else escaped = false;
					end += 1;
				}
				let valueStart = end;
				while (isPropertyWhitespace(line[valueStart])) valueStart += 1;
				if (line[valueStart] === "=" || line[valueStart] === ":") valueStart += 1;
				while (isPropertyWhitespace(line[valueStart])) valueStart += 1;
				const key = decodePropertyEscapes(line.slice(start, end));
				if (!key.ok) return key;
				const value = decodePropertyEscapes(line.slice(valueStart));
				if (!value.ok) return value;
				values.set(key.value, value.value);
			}
			return {
				ok: true,
				value: values
			};
		};
		isPropertyWhitespace = (value) => value === " " || value === "	" || value === "\f";
		decodePropertyEscapes = (value) => {
			let result = "";
			for (let index = 0; index < value.length; index += 1) {
				const character = value[index];
				if (character !== "\\") {
					result += character;
					continue;
				}
				const escaped = value[++index];
				if (escaped === undefined) return {
					ok: false,
					error: "Trailing escape in Java properties value"
				};
				if (escaped === "t") result += "	";
				else if (escaped === "n") result += "\n";
				else if (escaped === "r") result += "\r";
				else if (escaped === "f") result += "\f";
				else if (escaped === "u") {
					const digits = value.slice(index + 1, index + 5);
					if (digits.length !== 4 || !/^[0-9a-f]{4}$/iu.test(digits)) return {
						ok: false,
						error: "Malformed Unicode escape in Java properties file"
					};
					result += String.fromCharCode(Number.parseInt(digits, 16));
					index += 4;
				} else result += escaped;
			}
			return {
				ok: true,
				value: result
			};
		};
	})))();
}

//#endregion
//#region dist/filesystem/readStableFileBytes.js
var RegularFileCapacityError, readStableFileBytes, readStableFilePrefix, readExtent;
function init_readStableFileBytes() {
	return (init_readStableFileBytes = __esmMin((() => {
		init_RegularFile();
		RegularFileCapacityError = class extends Error {
			path;
			maximumBytes;
			observedBytes;
			_tag = "RegularFileCapacityError";
			constructor(path, maximumBytes, observedBytes) {
				super(`Selected file must be at most ${maximumBytes} bytes: ${path}`);
				this.path = path;
				this.maximumBytes = maximumBytes;
				this.observedBytes = observedBytes;
				this.name = this._tag;
			}
		};
		readStableFileBytes = async (file, path, maximumBytes, options) => {
			if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 0) throw new RangeError("Maximum file bytes must be a nonnegative safe integer");
			assertRegularFileActive(options.signal);
			const before = await file.stat({ bigint: true });
			if (before.size > BigInt(maximumBytes)) throw new RegularFileCapacityError(path, maximumBytes, before.size);
			const bytes = await readExtent(file, path, Number(before.size), options.signal);
			assertRegularFileActive(options.signal);
			const extra = Buffer.alloc(1);
			if ((await file.read(extra, 0, 1, bytes.length)).bytesRead !== 0) throw new RegularFileChangedError(path);
			await assertStableRegularFileIdentity(file, path, before, options);
			return bytes;
		};
		readStableFilePrefix = async (file, path, maximumBytes, options) => {
			if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 0) throw new RangeError("Maximum prefix bytes must be a nonnegative safe integer");
			assertRegularFileActive(options.signal);
			const before = await file.stat({ bigint: true });
			const length = Number(before.size < BigInt(maximumBytes) ? before.size : BigInt(maximumBytes));
			const bytes = await readExtent(file, path, length, options.signal);
			await assertStableRegularFileIdentity(file, path, before, options);
			return {
				bytes,
				size: before.size
			};
		};
		readExtent = async (file, path, length, signal) => {
			assertRegularFileActive(signal);
			const bytes = Buffer.alloc(length);
			let offset = 0;
			while (offset < bytes.length) {
				assertRegularFileActive(signal);
				const read = await file.read({
					buffer: bytes,
					offset,
					length: bytes.length - offset,
					position: offset
				});
				if (read.bytesRead === 0) throw new RegularFileChangedError(path);
				offset += read.bytesRead;
			}
			assertRegularFileActive(signal);
			return bytes;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraFileArtifacts.js
var readGhidraProfileArtifact, writeGhidraProfileArtifact, ghidraFileFailure;
function init_GhidraFileArtifacts() {
	return (init_GhidraFileArtifacts = __esmMin((() => {
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_readStableFileBytes();
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_RegularFile();
		init_providerAdapterError();
		init_providerCleanupError();
		init_analysisErrorCleanup();
		readGhidraProfileArtifact = (path, maximumBytes, resources, signal, interpret) => withArtifactRegularFile(path, resources, signal, async ({ handle: file }) => {
			const bytes = await readStableFileBytes(file, path, maximumBytes, {
				symlinks: "reject",
				...signal === undefined ? {} : { signal }
			});
			return interpret(bytes);
		});
		writeGhidraProfileArtifact = async (path, bytes, resources, signal) => {
			assertArtifactReadActive(signal);
			const file = await open(path, "wx", 384);
			await withArtifactFileHandle(path, file, resources, signal, (handle) => handle.writeFile(bytes));
		};
		ghidraFileFailure = (cause, operation, diagnostics = {}) => {
			cause = mapArtifactFileFailure(cause, (primary) => {
				if (primary instanceof RegularFileCapacityError) return new AnalysisResourceConstraintError(operation, "file-size", primary.message, {
					maximum_bytes: primary.maximumBytes,
					observed_bytes: primary.observedBytes.toString()
				}, {
					cause: primary,
					diagnostics,
					retryable: false
				});
				if (primary instanceof RegularFileChangedError) return new AnalysisArtifactChangedError(operation, primary.path, primary.message, {
					cause: primary,
					diagnostics
				});
				if (primary instanceof Error && "code" in primary && (primary.code === "EACCES" || primary.code === "EPERM")) {
					const path = "path" in primary && typeof primary.path === "string" ? primary.path : diagnostics.path;
					if (typeof path === "string") return new AnalysisAccessDeniedError(operation, path, primary.code, {
						cause: primary,
						diagnostics
					});
				}
				return primary;
			});
			const { cause: primary, origin } = artifactFilePrimaryFacts(cause);
			const reason = primary instanceof Error ? primary.message : String(primary);
			const cleanup = cause instanceof ArtifactReaderFailure ? cause.cleanup : undefined;
			if (origin === "owned-or-classified" && primary instanceof AnalysisError) {
				if (cleanup === undefined) return primary;
				const failure = new ProviderCleanupError("ghidra", cleanup.resources, { reason: cleanup.reason }, { cause });
				bindArtifactFileCleanup(cause, failure);
				return analysisErrorWithCleanupFailure(primary, failure, operation).bindCleanupDependencies([...primary.cleanupIncomplete ? [primary] : [], failure]);
			}
			const error = cause instanceof ArtifactReaderFailure && cause.reason === "cancelled" ? new AnalysisCancelledError(operation, {
				cause: artifactFileCancellationCause(cause),
				cleanup,
				diagnostics
			}) : new ProviderAdapterError("ghidra", operation, {
				cause,
				cleanup,
				diagnostics: {
					...diagnostics,
					...primary instanceof Error && "code" in primary && typeof primary.code === "string" ? { system_code: primary.code } : {},
					...primary instanceof Error && "syscall" in primary && typeof primary.syscall === "string" ? { syscall: primary.syscall } : {},
					reason
				},
				userMessage: reason
			});
			bindArtifactFileCleanup(cause, error);
			return error;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraJavaProbe.js
var JAVA_PROBE_MAX_OUTPUT_BYTES, JAVA_DIAGNOSTIC_STREAM_BYTES, capturedProbeOutput, executablePath$1, probeGhidraJava, observeGhidraJava, systemCode, probeFailureError, parseGhidraJavaOutput, javaProperty, javaMajor;
function init_GhidraJavaProbe() {
	return (init_GhidraJavaProbe = __esmMin((() => {
		init_OwnedCommandCleanup();
		init_AnalysisClientFailure();
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_providerAdapterError();
		init_analysisErrorCleanup();
		init_jsonValue();
		init_DarwinProcessRunTokenReader();
		init_OwnedCommand();
		init_boundedUtf8Text();
		init_result();
		JAVA_PROBE_MAX_OUTPUT_BYTES = 1024 * 1024;
		JAVA_DIAGNOSTIC_STREAM_BYTES = 8192;
		capturedProbeOutput = (observed) => {
			const stdout = boundedUtf8Text(observed.stdout.text, JAVA_DIAGNOSTIC_STREAM_BYTES);
			const stderr = boundedUtf8Text(observed.stderr.text, JAVA_DIAGNOSTIC_STREAM_BYTES);
			return {
				stdout: stdout.text,
				stderr: stderr.text,
				truncated: stdout.truncated || stderr.truncated || observed.diagnosticTruncated === true || observed.outputIncomplete === true,
				stdout_bytes: observed.stdout.observedBytes,
				stderr_bytes: observed.stderr.observedBytes,
				exit_code: observed.exitCode ?? null,
				signal: observed.signal ?? null
			};
		};
		executablePath$1 = (path) => {
			try {
				accessSync(path, constants.X_OK);
				return statSync(path).isFile();
			} catch {
				return false;
			}
		};
		probeGhidraJava = async (command, environment, options) => {
			try {
				return await options.resourceOwner.run(() => observeGhidraJava(command, environment, options));
			} catch (cause) {
				return err(analysisClientFailureForOperation(cause, "ghidra", "ghidra:java"));
			}
		};
		observeGhidraJava = async (command, environment, options) => {
			let interpreted;
			try {
				await prepareOwnedCommand(options.signal);
				await runOwnedCommand({
					command,
					arguments: [
						"-Dstdout.encoding=UTF-8",
						"-Dstderr.encoding=UTF-8",
						"-Dsun.stdout.encoding=UTF-8",
						"-Dsun.stderr.encoding=UTF-8",
						"-XX:-UsePerfData",
						"-XshowSettings:properties",
						"-version"
					],
					runId: randomUUID(),
					expectedCommand: null,
					hostEnvironment: environment,
					sweepTokenOwnedProcesses: true
				}, {
					timeoutMs: options.timeoutMs ?? 5e3,
					diagnosticBytes: JAVA_PROBE_MAX_OUTPUT_BYTES,
					acceptNonZeroExit: true,
					observeCompleted: (snapshot) => {
						interpreted = parseGhidraJavaOutput(command, snapshot);
					}
				}, {
					signal: options.signal,
					...options.launcher === undefined ? {} : { launcher: options.launcher }
				});
				if (interpreted === undefined) throw new Error("Java command completed without an output observation");
				return interpreted;
			} catch (cause) {
				const commandFailure = cause instanceof OwnedCommandFailure ? cause : undefined;
				const preparation = commandFailure?.preparationFailure ?? (cause instanceof DarwinProcessOwnershipInspectionError ? cause : undefined);
				const output = commandFailure?.snapshot === undefined || commandFailure.snapshot === null ? preparation?.capturedOutput : capturedProbeOutput(commandFailure.snapshot);
				if (interpreted !== undefined && !interpreted.ok && commandFailure?.cancellation !== undefined) Object.defineProperty(interpreted.error, "cancellation", { value: commandFailure.cancellation });
				const cleanups = retainOwnedCommandCleanup(cause, options.resourceOwner, "ghidra", "ghidra:java");
				let primary;
				if (interpreted !== undefined && !interpreted.ok) {
					if (cleanups.length === 0) return interpreted;
					primary = probeFailureError(interpreted.error, cause);
				} else if (commandFailure?.reason === "cancelled" && commandFailure.cancellation !== undefined) {
					primary = new AnalysisCancelledError("ghidra:java", {
						cause: commandFailure.cancellation.reason,
						...output === undefined ? {} : { capturedOutput: output },
						...interpreted?.ok === true ? { diagnostics: { java_observation: jsonValueSchema.parse(interpreted.value) } } : {}
					});
				} else if (interpreted?.ok === true && commandFailure?.cleanupOwner !== undefined) {
					primary = new ProviderAdapterError("ghidra", "ghidra:java", {
						cause,
						...output === undefined ? {} : { capturedOutput: output },
						diagnostics: {
							java_observation: jsonValueSchema.parse(interpreted.value),
							stage: "cleanup",
							...commandFailure.cancellation === undefined ? {} : { cancellation_observed: true }
						}
					});
				} else if (preparation !== undefined) {
					primary = new ProviderAdapterError("ghidra", "ghidra:java", {
						cause,
						...output === undefined ? {} : { capturedOutput: output },
						diagnostics: {
							stage: "ownership_preparation",
							...preparation.compilerOutcome === undefined ? {} : { compiler_outcome: jsonValueSchema.parse(preparation.compilerOutcome) }
						}
					});
				} else if (cause instanceof AnalysisError) {
					primary = cause;
				}
				if (primary === undefined) {
					const code = commandFailure?.reason === "timeout" ? "ETIMEDOUT" : commandFailure?.reason === "output-limit" ? "ENOBUFS" : systemCode(commandFailure?.processError ?? cause);
					const failed = {
						_tag: "GhidraJavaProbeFailure",
						code: code === "ENOENT" ? "runtime_missing" : "runtime_unavailable",
						detail: `${command}: ${cause instanceof Error ? cause.message : String(cause)}`,
						...code === undefined ? {} : { processErrorCode: code },
						...output === undefined ? {} : { output }
					};
					if (commandFailure?.cancellation !== undefined) Object.defineProperty(failed, "cancellation", { value: commandFailure.cancellation });
					if (cleanups.length === 0) return err(failed);
					primary = probeFailureError(failed, cause);
				}
				for (const cleanup of cleanups) primary = analysisErrorWithCleanupFailure(primary, cleanup, "ghidra:java").bindCleanupDependencies([primary, cleanup]);
				return err(primary);
			}
		};
		systemCode = (cause) => cause instanceof Error && "code" in cause && typeof cause.code === "string" ? cause.code : undefined;
		probeFailureError = (failure, cause) => {
			const { output, ...facts } = failure;
			return new ProviderAdapterError("ghidra", "ghidra:java", {
				cause,
				...output === undefined ? {} : { capturedOutput: output },
				diagnostics: {
					java_probe_failure: jsonValueSchema.parse(facts),
					...failure.cancellation === undefined ? {} : { cancellation_observed: true }
				}
			});
		};
		parseGhidraJavaOutput = (command, observed) => {
			if (observed.exitCode !== 0 || observed.signal !== null) return err({
				_tag: "GhidraJavaProbeFailure",
				code: "runtime_unavailable",
				detail: `${command}: Java exited ${String(observed.exitCode)}${observed.signal == null ? "" : ` (${observed.signal})`}`,
				output: capturedProbeOutput(observed)
			});
			const output = `${observed.stdout.text}\n${observed.stderr.text}`;
			const version = javaProperty(output, "java.version") || null;
			const home = javaProperty(output, "java.home") || null;
			const vmName = javaProperty(output, "java.vm.name");
			const osArch = javaProperty(output, "os.arch");
			const osName = javaProperty(output, "os.name");
			const reportedBits = javaProperty(output, "sun.arch.data.model");
			const parsedBits = reportedBits !== null && /^\d+$/.test(reportedBits) ? Number(reportedBits) : null;
			const bits = parsedBits !== null && Number.isSafeInteger(parsedBits) ? parsedBits : null;
			const major = version === null ? undefined : javaMajor(version);
			if (version === null || home === null || major === undefined) return err({
				_tag: "GhidraJavaProbeFailure",
				code: "version_unresolved",
				detail: `${command}: successful Java probe did not establish a valid java.version and nonempty java.home`,
				output: capturedProbeOutput(observed),
				properties: {
					version,
					home,
					vmName,
					osArch,
					osName,
					bits
				}
			});
			return ok({
				version,
				major,
				home,
				...vmName === null ? {} : { vmName },
				...osArch === null ? {} : { osArch },
				...osName === null ? {} : { osName },
				bits,
				...reportedBits === null || bits !== null ? {} : { unparsedBits: reportedBits },
				runtime: executablePath$1((process.platform === "win32" ? win32 : posix).join(home, "bin", process.platform === "win32" ? "javac.exe" : "javac")) ? "jdk" : "jre"
			});
		};
		javaProperty = (output, name) => new RegExp(`^[ \\t]*${name.replaceAll(".", "\\.")} = ([^\\r\\n]*)\\r?$`, "mu").exec(output)?.[1] ?? null;
		javaMajor = (version) => {
			const legacy = /^1\.([1-8])(?:\.[0-9]+)*(?:_[0-9]+)?(?:-[-a-zA-Z0-9.]+)?$/u.exec(version);
			if (legacy?.[1] !== undefined) return Number(legacy[1]);
			const modern = /^(?<number>[1-9][0-9]*(?:(?:\.0)*\.[1-9][0-9]*)*)(?:(?:-[a-zA-Z0-9]+)?\+(?<build>0|[1-9][0-9]*)(?:-[-a-zA-Z0-9.]+)?|-[a-zA-Z0-9]+(?:-[-a-zA-Z0-9.]+)?|\+-[-a-zA-Z0-9.]+)?$/u.exec(version);
			const number = modern?.groups?.number;
			if (number === undefined) return undefined;
			const parts = number.split(".").map(Number);
			const build = modern?.groups?.build;
			if ([...parts, ...build === undefined ? [] : [Number(build)]].some((value) => !Number.isSafeInteger(value) || value > 2147483647)) return undefined;
			return parts[0];
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraExecutableHeader.js
var GHIDRA_EXECUTABLE_HEADER_BYTES, readGhidraExecutableHeader;
function init_GhidraExecutableHeader() {
	return (init_GhidraExecutableHeader = __esmMin((() => {
		init_result();
		init_analysisErrorCore();
		init_ArtifactFileOperation();
		init_readStableFileBytes();
		init_GhidraFileArtifacts();
		GHIDRA_EXECUTABLE_HEADER_BYTES = 4096;
		readGhidraExecutableHeader = async (path, options) => {
			let completedHeader;
			try {
				return ok(await options.resourceOwner.run(() => withArtifactRegularFile(path, { retain: (resource) => options.resourceOwner.retain({ close: () => resource.lease.release() }, resource.resource) }, options.signal, async ({ handle: file }) => {
					const observed = await readStableFilePrefix(file, path, GHIDRA_EXECUTABLE_HEADER_BYTES, {
						symlinks: "follow",
						...options.signal === undefined ? {} : { signal: options.signal }
					});
					if (observed.size > BigInt(Number.MAX_SAFE_INTEGER)) throw new AnalysisResourceConstraintError("ghidra:installation", "file-size", "Executable extent cannot be represented exactly by the header parser", {
						maximum_bytes: Number.MAX_SAFE_INTEGER,
						observed_bytes: observed.size.toString()
					}, {
						diagnostics: {
							path,
							stage: "native_decompiler_header"
						},
						retryable: false
					});
					completedHeader = {
						bytes: observed.bytes,
						size: Number(observed.size)
					};
					return completedHeader;
				}, "follow")));
			} catch (cause) {
				return err(ghidraFileFailure(cause, "ghidra:installation", {
					path,
					stage: "native_decompiler_header",
					...completedHeader === undefined ? {} : { completed_header: {
						file_bytes: completedHeader.size,
						examined_bytes: completedHeader.bytes.length,
						prefix_sha256: createHash("sha256").update(completedHeader.bytes).digest("hex")
					} }
				}));
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraReleasePolicy.js
var SUPPORTED_GHIDRA_VERSION, SUPPORTED_GHIDRA_JAVA_MAJOR, GHIDRA_RELEASE_PATTERN, ghidraReleaseCompatibility, unverifiedGhidraBuildLimitation, ghidraReleaseLine, ghidraVersionDetail, ghidraReleaseAccepted, verifiedGhidraRelease, parseGhidraRelease, ghidraConfigurationVersion, integerGroup;
function init_GhidraReleasePolicy() {
	return (init_GhidraReleasePolicy = __esmMin((() => {
		SUPPORTED_GHIDRA_VERSION = "12.1.4";
		SUPPORTED_GHIDRA_JAVA_MAJOR = 21;
		GHIDRA_RELEASE_PATTERN = /^(\d+)\.(\d+)(?:\.(\d+))?([-+].*)?$/u;
		ghidraReleaseCompatibility = (raw) => {
			if (raw === null || raw === undefined) return {
				status: "unresolved",
				raw: null
			};
			const version = parseGhidraRelease(raw);
			if (version === undefined) return {
				status: "unresolved",
				raw
			};
			if (raw === "12.1.4") return {
				status: "verified",
				version,
				raw
			};
			const verified = verifiedGhidraRelease();
			return version.major === verified.major && version.minor >= verified.minor ? {
				status: "compatible",
				version,
				raw
			} : {
				status: "unsupported",
				version,
				raw
			};
		};
		unverifiedGhidraBuildLimitation = (providerVersion) => {
			const compatibility = ghidraReleaseCompatibility(providerVersion);
			if (compatibility.status !== "compatible") return undefined;
			return `This session uses Ghidra ${providerVersion}. The bridge is verified against ${SUPPORTED_GHIDRA_VERSION}; other ${ghidraReleaseLine()} builds are accepted and the observed version is reported.`;
		};
		ghidraReleaseLine = () => {
			const verified = verifiedGhidraRelease();
			return `${String(verified.major)}.x (>=${String(verified.major)}.${String(verified.minor)})`;
		};
		ghidraVersionDetail = (raw) => {
			const compatibility = ghidraReleaseCompatibility(raw);
			switch (compatibility.status) {
				case "unresolved": return compatibility.raw ?? "unknown";
				case "verified": return compatibility.raw;
				case "compatible": return `${compatibility.raw}; compatible ${ghidraReleaseLine()} release (verified build ${SUPPORTED_GHIDRA_VERSION})`;
				case "unsupported": return `${compatibility.raw}; accepted releases are ${ghidraReleaseLine()} (verified build ${SUPPORTED_GHIDRA_VERSION})`;
				default: {
					const unreachable = compatibility;
					return unreachable;
				}
			}
		};
		ghidraReleaseAccepted = (raw) => {
			const status = ghidraReleaseCompatibility(raw).status;
			return status === "verified" || status === "compatible";
		};
		verifiedGhidraRelease = () => {
			const version = parseGhidraRelease(SUPPORTED_GHIDRA_VERSION);
			if (version === undefined) throw new TypeError(`SUPPORTED_GHIDRA_VERSION ${SUPPORTED_GHIDRA_VERSION} is not a Ghidra release`);
			return version;
		};
		parseGhidraRelease = (raw) => {
			const match = GHIDRA_RELEASE_PATTERN.exec(raw);
			const major = integerGroup(match?.[1]);
			const minor = integerGroup(match?.[2]);
			if (match === null || major === undefined || minor === undefined) return undefined;
			const patch = match[3] === undefined ? 0 : integerGroup(match[3]);
			return patch === undefined ? undefined : {
				major,
				minor,
				patch,
				suffix: match[4] ?? ""
			};
		};
		ghidraConfigurationVersion = (raw) => {
			const version = parseGhidraRelease(raw);
			if (version === undefined || version.suffix.startsWith("+")) return undefined;
			const patch = version.patch === 0 ? "" : `.${String(version.patch)}`;
			const suffix = version.suffix === "-" ? "" : version.suffix;
			return `${String(version.major)}.${String(version.minor)}${patch}${suffix}`;
		};
		integerGroup = (value) => {
			if (value === undefined) return undefined;
			const parsed = Number(value);
			return Number.isSafeInteger(parsed) ? parsed : undefined;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraInstallationPolicy.js
var ghidraApplicationProperties, ghidraJavaRequirement, ghidraJavaRangeLabel, ghidraJavaMajorAccepted, parseJavaBound, parseJavaMaximum, parseJavaInteger, javaDecimalDigit, unresolvedJavaRequirement;
function init_GhidraInstallationPolicy() {
	return (init_GhidraInstallationPolicy = __esmMin((() => {
		init_GhidraJavaProperties();
		init_GhidraReleasePolicy();
		ghidraApplicationProperties = (content) => {
			const parsed = parseGhidraJavaProperties(content);
			if (!parsed.ok) return {
				providerVersion: null,
				configurationDirectoryName: null,
				javaMinimum: {
					status: "unresolved",
					raw: parsed.error
				},
				javaMaximum: {
					status: "unresolved",
					raw: parsed.error
				},
				parseError: parsed.error
			};
			const providerVersion = parsed.value.get("application.version");
			const releaseName = parsed.value.get("application.release.name")?.replaceAll(/[ \t\n\r\f\v]/gu, "").toUpperCase();
			const configurationVersion = providerVersion === undefined ? undefined : ghidraConfigurationVersion(providerVersion);
			const configurationDirectoryName = providerVersion !== undefined && configurationVersion !== undefined && releaseName !== undefined && /^[A-Za-z0-9][A-Za-z0-9._+-]*$/u.test(providerVersion) && /^[A-Za-z0-9][A-Za-z0-9._-]*$/u.test(releaseName) ? `ghidra_${configurationVersion}_${releaseName}` : null;
			const minimum = parsed.value.get("application.java.min");
			const maximum = parsed.value.get("application.java.max");
			return {
				providerVersion: providerVersion ?? null,
				configurationDirectoryName,
				javaMinimum: minimum === undefined ? { status: "absent" } : parseJavaBound(minimum),
				javaMaximum: parseJavaMaximum(maximum),
				parseError: null
			};
		};
		ghidraJavaRequirement = (properties) => {
			if (properties?.parseError !== null && properties?.parseError !== undefined) return unresolvedJavaRequirement(`application.properties parse failed: ${properties.parseError}`);
			if (properties === undefined) return unresolvedJavaRequirement("application.properties is unavailable");
			const minimum = properties.javaMinimum;
			const maximum = properties.javaMaximum;
			if (minimum.status === "unresolved") return unresolvedJavaRequirement(`application.java.min=${minimum.raw}`);
			if (minimum.status === "absent") return unresolvedJavaRequirement("application.java.min is missing");
			if (maximum.status === "unresolved") return unresolvedJavaRequirement(`application.java.max=${maximum.raw}`);
			const minimumMajor = minimum.major;
			const maximumMajor = maximum.status === "major" ? maximum.major : null;
			if (maximumMajor !== null && maximumMajor < minimumMajor) return unresolvedJavaRequirement(`application.java.max=${String(maximumMajor)} is below application.java.min=${String(minimumMajor)}`);
			return {
				minimumMajor,
				maximumMajor,
				unresolved: null
			};
		};
		ghidraJavaRangeLabel = (requirement) => {
			if (requirement.unresolved !== null) return "a 64-bit full JDK matching the installation's declared Java bounds";
			if (requirement.maximumMajor === null) return `a 64-bit full JDK ${String(requirement.minimumMajor)} or newer`;
			if (requirement.maximumMajor === requirement.minimumMajor) return `a 64-bit full JDK ${String(requirement.minimumMajor)}`;
			return `a 64-bit full JDK ${String(requirement.minimumMajor)} through ${String(requirement.maximumMajor)}`;
		};
		ghidraJavaMajorAccepted = (major, requirement) => requirement.unresolved === null && major >= requirement.minimumMajor && (requirement.maximumMajor === null || major <= requirement.maximumMajor);
		parseJavaBound = (raw) => {
			const major = parseJavaInteger(raw);
			return major === undefined ? {
				status: "unresolved",
				raw
			} : {
				status: "major",
				major
			};
		};
		parseJavaMaximum = (raw) => {
			if (raw === undefined || raw === "") return { status: "absent" };
			const bound = parseJavaBound(raw);
			return bound.status === "major" && bound.major === 0 ? { status: "absent" } : bound;
		};
		parseJavaInteger = (raw) => {
			let index = 0;
			let sign = 1;
			if (raw[index] === "+" || raw[index] === "-") {
				if (raw[index] === "-") sign = -1;
				index += 1;
			}
			if (index === raw.length) return undefined;
			const limit = sign < 0 ? 2147483648 : 2147483647;
			let value = 0;
			for (; index < raw.length; index += 1) {
				const character = raw[index];
				if (character === undefined) return undefined;
				const digit = javaDecimalDigit(character);
				if (digit === undefined) return undefined;
				if (value > Math.floor((limit - digit) / 10)) return undefined;
				value = value * 10 + digit;
			}
			return sign * value;
		};
		javaDecimalDigit = (character) => {
			const code = character.charCodeAt(0);
			if (code >= 48 && code <= 57) return code - 48;
			if (!/^\p{Decimal_Number}$/u.test(character)) return undefined;
			let blockStart = code;
			while (blockStart > 0 && /^\p{Decimal_Number}$/u.test(String.fromCharCode(blockStart - 1))) blockStart -= 1;
			return (code - blockStart) % 10;
		};
		unresolvedJavaRequirement = (unresolved) => ({ unresolved });
	})))();
}

//#endregion
//#region dist/ghidra/GhidraInstallationProperties.js
var MAX_GHIDRA_INSTALLATION_PROPERTIES_BYTES, readGhidraInstallationProperties;
function init_GhidraInstallationProperties() {
	return (init_GhidraInstallationProperties = __esmMin((() => {
		init_ArtifactFileOperation();
		init_jsonValue();
		init_readStableFileBytes();
		init_analysisErrorCore();
		init_fixedAllowanceRemediation();
		init_RegularFile();
		init_GhidraInstallationPolicy();
		init_GhidraFileArtifacts();
		MAX_GHIDRA_INSTALLATION_PROPERTIES_BYTES = 1024 * 1024;
		readGhidraInstallationProperties = async (path, options) => {
			try {
				return await options.resourceOwner.run(() => withArtifactRegularFile(path, { retain: (resource) => options.resourceOwner.retain({ close: () => resource.lease.release() }, resource.resource) }, options.signal, async ({ handle: file }) => (await readStableFileBytes(file, path, MAX_GHIDRA_INSTALLATION_PROPERTIES_BYTES, {
					symlinks: "follow",
					...options.signal === undefined ? {} : { signal: options.signal }
				})).toString("latin1"), "follow"));
			} catch (cause) {
				const { cause: physical } = artifactFilePrimaryFacts(cause);
				if (!(cause instanceof ArtifactFileCleanupFailure) && physical instanceof Error && "code" in physical && "syscall" in physical && physical.syscall === "open" && (physical.code === "ENOENT" || physical.code === "ENOTDIR")) return undefined;
				const completed = artifactFileCompletion(cause)?.value;
				const diagnostics = {
					path,
					stage: "installation_properties",
					...physical instanceof NonRegularFileReadError ? { system_code: physical.code } : {},
					...typeof completed !== "string" ? {} : { completed_properties: {
						bytes: Buffer.byteLength(completed, "latin1"),
						sha256: createHash("sha256").update(completed, "latin1").digest("hex"),
						properties: jsonValueSchema.parse(ghidraApplicationProperties(completed))
					} }
				};
				const qualified = mapArtifactFileFailure(cause, (primary) => primary instanceof RegularFileCapacityError ? new AnalysisResourceConstraintError("ghidra:installation", "file-size", primary.message, {
					maximum_bytes: primary.maximumBytes,
					observed_bytes: primary.observedBytes.toString()
				}, {
					cause: primary,
					diagnostics,
					...fixedProducerInputAllowance(MAX_GHIDRA_INSTALLATION_PROPERTIES_BYTES, "The Ghidra installation-properties read allowance")
				}) : primary);
				throw ghidraFileFailure(qualified, "ghidra:installation", diagnostics);
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraInstallation.js
var NATIVE_PLATFORMS, NATIVE_TOOL_FORMATS, NATIVE_ARCHITECTURES, assessNativeDecompiler, inspectGhidraInstallation, availableInstallation, installationCoordinates, installationChecks, configurationCheck, ghidraInstallationDiagnostics, ghidraJavaEnvironment, installationCheck, nativeDecompilerCheck, jvmOsNameMatchesPlatform, jvmOsArchNativeDirectory, versionCheck, javaCheck, javaRemediation, systemGhidraInstallationHost, discoverGhidraInstallationOnPath, stableGhidraInstallationRoot, stableJavaHome, executablePath;
function init_GhidraInstallation() {
	return (init_GhidraInstallation = __esmMin((() => {
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_GhidraJavaProbe();
		init_result();
		init_analysisErrorProjection();
		init_GhidraExecutableHeader();
		init_snapshotEnvironment();
		init_callerPath();
		init_GhidraInstallationProperties();
		init_binaryTarget();
		init_binaryTargetTypes();
		init_GhidraInstallationPolicy();
		init_GhidraReleasePolicy();
		NATIVE_PLATFORMS = {
			linux: {
				x64: "linux_x86_64",
				arm64: "linux_arm_64"
			},
			darwin: {
				x64: "mac_x86_64",
				arm64: "mac_arm_64"
			},
			win32: { x64: "win_x86_64" }
		};
		NATIVE_TOOL_FORMATS = {
			linux: "elf",
			darwin: "mach-o",
			win32: "pe"
		};
		NATIVE_ARCHITECTURES = [
			{
				node: "x64",
				binary: "x86_64"
			},
			{
				node: "ia32",
				binary: "x86"
			},
			{
				node: "arm",
				binary: "arm"
			},
			{
				node: "arm64",
				binary: "arm64"
			}
		];
		assessNativeDecompiler = (path, platform, architecture, probe) => {
			const expectedFormat = NATIVE_TOOL_FORMATS[platform];
			const expectedArchitecture = NATIVE_ARCHITECTURES.find(({ node }) => node === architecture)?.binary;
			if (expectedFormat === undefined || expectedArchitecture === undefined) return {
				status: "unknown",
				detail: `${path} is executable, but no native tool format is defined for ${platform}/${architecture}`
			};
			const parsed = probe === undefined ? undefined : parseExecutableHeader(probe.bytes, architecture, probe.size);
			const families = probe !== undefined && parsed !== undefined && !parsed.ok ? readFatArchitectureFamilies(probe.bytes, probe.size) : null;
			const header = parsed?.ok ? parsed.value : families?.ok && !families.value.some((family) => family === expectedArchitecture) ? {
				format: "mach-o-universal",
				architecture: families.value.join("/") || "no supported architecture"
			} : undefined;
			if (header === undefined) return {
				status: "unknown",
				detail: `${path} is executable, but its executable format for ${platform}/${architecture} could not be established`
			};
			const observed = `${header.format} ${header.architecture}`;
			const expected = `${expectedFormat} ${expectedArchitecture}`;
			const formatMatches = isMachOFormat(expectedFormat) ? isMachOFormat(header.format) : header.format === expectedFormat;
			if (formatMatches && header.architecture === expectedArchitecture) return {
				status: "compatible",
				detail: `${path} reports ${observed}, which matches ${platform}/${architecture}`
			};
			const nativeDirectory = NATIVE_PLATFORMS[platform]?.[architecture];
			const executable = platform === "win32" ? "decompile.exe" : "decompile";
			return {
				status: "incompatible",
				detail: `${path} reports ${observed}, but ${platform}/${architecture} requires ${expected}`,
				remediation: `Provide an executable Ghidra/Features/Decompiler/os/${nativeDirectory ?? "<platform>"}/${executable} built for ${expected}, or its build/os equivalent. REA does not build or install native tools.`
			};
		};
		inspectGhidraInstallation = async (options, host = systemGhidraInstallationHost()) => {
			if (options.signal?.aborted) throw new AnalysisCancelledError("ghidra:installation", { cause: options.signal.reason });
			const platform = options.platform ?? process.platform;
			const architecture = options.architecture ?? process.arch;
			const coordinates = await installationCoordinates(options, platform, architecture, host);
			const checks = installationChecks({
				coordinates,
				platform,
				architecture,
				javaHome: options.javaHome,
				host
			});
			const failed = checks.find((check) => check.status === "failed");
			const javaObservation = coordinates.java ?? coordinates.javaProbeFailure?.properties;
			const observation = {
				platform,
				architecture,
				applicationPropertiesPath: coordinates.applicationPropertiesPath,
				configurationDirectoryName: coordinates.properties?.configurationDirectoryName ?? null,
				nativeDecompilerPath: coordinates.nativeDecompilerPath,
				...coordinates.nativeDecompilerHeader.ok ? {} : { nativeDecompilerHeaderFailure: coordinates.nativeDecompilerHeader.error },
				...coordinates.javaDiscoveryFailures === undefined ? {} : { javaDiscoveryFailures: coordinates.javaDiscoveryFailures },
				javaCommand: coordinates.javaCommand,
				...coordinates.javaProbeFailure === undefined ? {} : { javaProbeFailure: coordinates.javaProbeFailure },
				...javaObservation?.vmName == null ? {} : { javaVmName: javaObservation.vmName },
				...javaObservation?.osArch == null ? {} : { javaOsArch: javaObservation.osArch },
				...javaObservation?.osName == null ? {} : { javaOsName: javaObservation.osName },
				checks
			};
			if (failed !== undefined) return {
				status: "unavailable",
				...observation,
				installDir: coordinates.installDir,
				analyzeHeadlessPath: coordinates.analyzeHeadlessPath,
				providerVersion: coordinates.properties?.providerVersion ?? null,
				javaHome: javaObservation?.home ?? options.javaHome ?? null,
				javaVersion: javaObservation?.version ?? null,
				rejection: {
					code: failed.code,
					reason: failed.remediation
				}
			};
			if (options.signal?.aborted) throw new AnalysisCancelledError("ghidra:installation", {
				cause: options.signal.reason,
				diagnostics: ghidraInstallationDiagnostics(availableInstallation(coordinates, observation, options.javaHome))
			});
			return availableInstallation(coordinates, observation, options.javaHome);
		};
		availableInstallation = (coordinates, observation, selectedJavaHome) => {
			const providerVersion = coordinates.properties?.providerVersion;
			if (coordinates.installDir === null || coordinates.applicationPropertiesPath === null || coordinates.analyzeHeadlessPath === null || providerVersion === null || providerVersion === undefined || coordinates.java === undefined) throw new TypeError("Passing Ghidra installation checks produced incomplete coordinates");
			return {
				status: "available",
				...observation,
				installDir: coordinates.installDir,
				analyzeHeadlessPath: coordinates.analyzeHeadlessPath,
				applicationPropertiesPath: coordinates.applicationPropertiesPath,
				providerVersion,
				javaHome: stableJavaHome(coordinates.java.home, selectedJavaHome, observation.platform),
				javaVersion: coordinates.java.version
			};
		};
		installationCoordinates = async (options, platform, architecture, host) => {
			const path = platform === "win32" ? win32 : posix;
			const installDir = options.installDir ?? host.discoverInstallDirOnPath?.(options.environment, platform) ?? null;
			const applicationPropertiesPath = installDir === null ? null : appendCallerPath(installDir, "Ghidra/application.properties", platform);
			const analyzeHeadlessPath = installDir === null ? null : appendCallerPath(installDir, `support/${platform === "win32" ? "analyzeHeadless.bat" : "analyzeHeadless"}`, platform);
			const decompilerPlatform = NATIVE_PLATFORMS[platform]?.[architecture];
			const decompilerExecutable = platform === "win32" ? "decompile.exe" : "decompile";
			const nativeDecompilerPath = installDir === null || decompilerPlatform === undefined ? null : [appendCallerPath(installDir, `Ghidra/Features/Decompiler/os/${decompilerPlatform}/${decompilerExecutable}`, platform), appendCallerPath(installDir, `Ghidra/Features/Decompiler/build/os/${decompilerPlatform}/${decompilerExecutable}`, platform)].find((candidate) => host.executable(candidate)) ?? null;
			const properties = applicationPropertiesPath === null ? undefined : await host.readText(applicationPropertiesPath, {
				resourceOwner: options.resourceOwner,
				...options.signal === undefined ? {} : { signal: options.signal }
			});
			const nativeDecompilerHeader = nativeDecompilerPath === null || host.executableHeader === undefined ? ok(undefined) : await host.executableHeader(nativeDecompilerPath, {
				resourceOwner: options.resourceOwner,
				...options.signal === undefined ? {} : { signal: options.signal }
			});
			if (!nativeDecompilerHeader.ok && (nativeDecompilerHeader.error instanceof AnalysisCancelledError || nativeDecompilerHeader.error.cleanupIncomplete)) throw nativeDecompilerHeader.error;
			const homebrewJavaCandidates = () => (architecture === "arm64" ? ["/opt/homebrew", "/usr/local"] : ["/usr/local", "/opt/homebrew"]).map((prefix) => path.join(prefix, "opt/openjdk/libexec/openjdk.jdk/Contents/Home/bin/java")).filter((candidate) => host.executable(candidate));
			const selectedJava = (() => {
				if (options.javaHome !== undefined) return {
					source: "configured",
					command: appendCallerPath(options.javaHome, `bin/${platform === "win32" ? "java.exe" : "java"}`, platform)
				};
				if (platform !== "darwin") return {
					source: "default",
					command: platform === "win32" ? "java.exe" : "java"
				};
				const javaOnPath = options.environment.PATH?.split(":").filter((directory) => path.isAbsolute(directory)).map((directory) => absoluteCallerPath(`${directory}/java`, { platform })).find((candidate) => host.executable(candidate));
				if (javaOnPath !== undefined) return {
					source: "path",
					command: javaOnPath
				};
				const homebrew = homebrewJavaCandidates()[0];
				return homebrew === undefined ? {
					source: "default",
					command: "/usr/bin/java"
				} : {
					source: "homebrew",
					command: homebrew
				};
			})();
			let javaCommand = selectedJava.command;
			let javaProbe = installDir !== null && (options.javaHome === undefined || path.isAbsolute(options.javaHome)) ? await host.probeJava(javaCommand, ghidraJavaEnvironment(options.javaHome, options.environment, platform), {
				resourceOwner: options.resourceOwner,
				...options.signal === undefined ? {} : { signal: options.signal }
			}) : undefined;
			if (javaProbe !== undefined && !javaProbe.ok && javaProbe.error instanceof AnalysisError) throw javaProbe.error;
			const javaDiscoveryFailures = [];
			if (platform === "darwin" && options.javaHome === undefined && (selectedJava.source === "path" || selectedJava.source === "default") && javaProbe !== undefined && !javaProbe.ok && !(javaProbe.error instanceof AnalysisError) && javaProbe.error.code !== "version_unresolved" && javaProbe.error.cancellation === undefined && !options.signal?.aborted) {
				javaDiscoveryFailures.push({
					command: javaCommand,
					failure: javaProbe.error
				});
				for (const candidate of homebrewJavaCandidates()) {
					const fallback = await host.probeJava(candidate, ghidraJavaEnvironment(undefined, options.environment, platform), {
						resourceOwner: options.resourceOwner,
						...options.signal === undefined ? {} : { signal: options.signal }
					});
					if (fallback.ok) {
						javaCommand = candidate;
						javaProbe = fallback;
						break;
					}
					const failure = fallback.error;
					if (failure instanceof AnalysisError) throw failure;
					javaDiscoveryFailures.push({
						command: candidate,
						failure
					});
					if (failure.cancellation !== undefined || options.signal?.aborted) {
						javaCommand = candidate;
						javaProbe = fallback;
						break;
					}
				}
			}
			return {
				installDir,
				applicationPropertiesPath,
				analyzeHeadlessPath,
				nativeDecompilerPath,
				nativeDecompilerHeader,
				properties: properties === undefined ? undefined : ghidraApplicationProperties(properties),
				...javaDiscoveryFailures.length === 0 ? {} : { javaDiscoveryFailures },
				javaCommand,
				java: javaProbe?.ok === true ? javaProbe.value : undefined,
				javaProbeFailure: javaProbe !== undefined && !javaProbe.ok && !(javaProbe.error instanceof AnalysisError) ? javaProbe.error : undefined
			};
		};
		installationChecks = ({ coordinates, platform, architecture, javaHome, host }) => [
			configurationCheck(coordinates.installDir, javaHome, platform),
			installationCheck({
				name: "platform",
				passed: NATIVE_PLATFORMS[platform] !== undefined,
				code: "unsupported_host",
				detail: platform,
				remediation: "Use Linux or macOS x64/arm64, or Windows x64 with matching native Ghidra tools."
			}),
			installationCheck({
				name: "architecture",
				passed: NATIVE_PLATFORMS[platform]?.[architecture] !== undefined,
				code: "unsupported_host",
				detail: architecture,
				remediation: "Use x64/arm64 on Linux or macOS, or x64 on Windows."
			}),
			installationCheck({
				name: "installation",
				passed: coordinates.properties !== undefined,
				code: "executable_missing",
				detail: coordinates.applicationPropertiesPath ?? "Ghidra application properties unavailable",
				remediation: "Point GHIDRA_INSTALL_DIR at the root of an extracted official Ghidra release."
			}),
			versionCheck(coordinates.properties),
			installationCheck({
				name: "headless",
				passed: coordinates.analyzeHeadlessPath !== null && host.executable(coordinates.analyzeHeadlessPath),
				code: "executable_missing",
				detail: coordinates.analyzeHeadlessPath ?? "analyzeHeadless unavailable",
				remediation: "Restore support/analyzeHeadless or support/analyzeHeadless.bat from the official Ghidra release."
			}),
			nativeDecompilerCheck({
				coordinates,
				platform,
				architecture
			}),
			javaCheck(coordinates.java, coordinates.javaCommand, javaHome, coordinates.properties, platform, coordinates.javaProbeFailure)
		];
		configurationCheck = (installDir, javaHome, platform) => {
			const { isAbsolute } = platform === "win32" ? win32 : posix;
			const relative = [...installDir !== null && !isAbsolute(installDir) ? ["GHIDRA_INSTALL_DIR"] : [], ...javaHome !== undefined && !isAbsolute(javaHome) ? ["JAVA_HOME"] : []];
			if (installDir === null || relative.length === 0) return installationCheck({
				name: "configuration",
				passed: installDir !== null,
				code: "not_configured",
				detail: installDir ?? "GHIDRA_INSTALL_DIR is not set",
				remediation: `Set GHIDRA_INSTALL_DIR to an extracted Ghidra ${ghidraReleaseLine()} release directory.`
			});
			const settings = relative.join(" and ");
			return installationCheck({
				name: "configuration",
				passed: false,
				code: "not_configured",
				detail: `${settings} must be absolute`,
				remediation: `Set ${settings} to ${relative.length === 1 ? "an absolute path" : "absolute paths"}. REA's analysis and MCP server reject relative paths even when they resolve from the current directory.`
			});
		};
		ghidraInstallationDiagnostics = (inspection) => ({
			install_dir: inspection.installDir,
			analyze_headless_path: inspection.analyzeHeadlessPath,
			native_decompiler_path: inspection.nativeDecompilerPath,
			...inspection.nativeDecompilerHeaderFailure === undefined ? {} : { native_decompiler_header_failure: projectAnalysisError(inspection.nativeDecompilerHeaderFailure) },
			application_properties_path: inspection.applicationPropertiesPath,
			provider_version: inspection.providerVersion,
			java_command: inspection.javaCommand,
			...inspection.javaProbeFailure === undefined ? {} : { java_probe_failure: {
				code: inspection.javaProbeFailure.code,
				...inspection.javaProbeFailure.processErrorCode === undefined ? {} : { process_error_code: inspection.javaProbeFailure.processErrorCode },
				detail: inspection.javaProbeFailure.detail,
				...inspection.javaProbeFailure.cancellation === undefined ? {} : { cancellation_observed: true },
				...inspection.javaProbeFailure.properties === undefined ? {} : { properties: { ...inspection.javaProbeFailure.properties } },
				...inspection.javaProbeFailure.output === undefined ? {} : { output: { ...inspection.javaProbeFailure.output } }
			} },
			...inspection.javaDiscoveryFailures === undefined ? {} : { java_discovery_failures: inspection.javaDiscoveryFailures.map(({ command, failure }) => ({
				command,
				code: failure.code,
				detail: failure.detail,
				...failure.output === undefined ? {} : { output: { ...failure.output } },
				...failure.properties === undefined ? {} : { properties: { ...failure.properties } },
				...failure.cancellation === undefined ? {} : { cancellation_observed: true }
			})) },
			java_home: inspection.javaHome,
			java_version: inspection.javaVersion,
			java_vm_name: inspection.javaVmName ?? null,
			java_os_arch: inspection.javaOsArch ?? null,
			java_os_name: inspection.javaOsName ?? null,
			platform: inspection.platform,
			architecture: inspection.architecture,
			checks: inspection.checks.map((check) => ({
				name: check.name,
				ok: check.status === "passed",
				code: check.status === "failed" ? check.code : null,
				detail: check.detail
			}))
		});
		ghidraJavaEnvironment = (javaHome, environment, platform = process.platform) => {
			const selectedEnvironment = snapshotEnvironment(environment, platform);
			const boundedEnvironment = {
				...selectedEnvironment,
				_JAVA_OPTIONS: "",
				JAVA_TOOL_OPTIONS: "",
				JDK_JAVA_OPTIONS: "",
				GHIDRA_JAVA_OPTIONS: ""
			};
			return javaHome === undefined ? boundedEnvironment : {
				...boundedEnvironment,
				JAVA_HOME: javaHome,
				PATH: `${appendCallerPath(javaHome, "bin", platform)}${platform === "win32" ? win32.delimiter : posix.delimiter}${selectedEnvironment.PATH ?? ""}`
			};
		};
		installationCheck = (options) => options.passed ? {
			status: "passed",
			name: options.name,
			detail: options.detail
		} : {
			status: "failed",
			name: options.name,
			code: options.code,
			detail: options.detail,
			remediation: options.remediation
		};
		nativeDecompilerCheck = ({ coordinates, platform, architecture }) => {
			const path = coordinates.nativeDecompilerPath;
			const compatibility = path === null ? undefined : !coordinates.nativeDecompilerHeader.ok ? {
				status: "unknown",
				detail: `${path} header is unknown: ${coordinates.nativeDecompilerHeader.error.message}`
			} : assessNativeDecompiler(path, platform, architecture, coordinates.nativeDecompilerHeader.value);
			const osArch = coordinates.java?.osArch ?? coordinates.javaProbeFailure?.properties?.osArch ?? undefined;
			const osName = coordinates.java?.osName ?? coordinates.javaProbeFailure?.properties?.osName ?? undefined;
			const selectedDirectory = jvmOsArchNativeDirectory(platform, osArch);
			const validatedDirectory = NATIVE_PLATFORMS[platform]?.[architecture];
			if (coordinates.java !== undefined) {
				if (selectedDirectory === undefined) return installationCheck({
					name: "native_decompiler",
					passed: false,
					code: "executable_missing",
					detail: osArch === undefined ? "The Java probe did not report os.arch; the JVM-selected native decompiler directory is unknown and cannot be matched to the validated host directory" : `JVM reports unrecognized os.arch=${osArch}; its selected native decompiler directory is unknown and cannot be matched to the validated host directory`,
					remediation: `Point JAVA_HOME at a JDK whose reported architecture maps to the validated Ghidra decompiler (${validatedDirectory ?? "unsupported host"}). REA does not build or install native tools.`
				});
				if (validatedDirectory !== undefined && selectedDirectory !== validatedDirectory && path !== null) return installationCheck({
					name: "native_decompiler",
					passed: false,
					code: "executable_missing",
					detail: `JVM reports os.arch=${osArch}, so Ghidra selects its native decompiler from os/${selectedDirectory}, but the validated decompiler targets ${validatedDirectory} (host ${platform}/${architecture})`,
					remediation: `Point JAVA_HOME at a JDK whose architecture matches the built decompiler (${validatedDirectory}). REA does not build or install native tools.`
				});
				if (osName === undefined) return installationCheck({
					name: "native_decompiler",
					passed: false,
					code: "executable_missing",
					detail: "The Java probe did not report os.name; the JVM-selected native decompiler OS directory is unknown and cannot be matched to the validated host platform",
					remediation: `Point JAVA_HOME at a JDK whose reported operating system matches the host platform (${platform}). REA does not build or install native tools.`
				});
				if (!jvmOsNameMatchesPlatform(platform, osName) && path !== null) return installationCheck({
					name: "native_decompiler",
					passed: false,
					code: "executable_missing",
					detail: `JVM reports os.name=${osName}, which does not match the validated host platform ${platform} (host ${platform}/${architecture})`,
					remediation: `Point JAVA_HOME at a JDK whose reported operating system matches the host platform (${platform}). REA does not build or install native tools.`
				});
			}
			return installationCheck({
				name: "native_decompiler",
				passed: path !== null && compatibility?.status !== "incompatible",
				code: "executable_missing",
				detail: compatibility?.detail ?? `Matching native decompiler for ${platform}/${architecture} was not found`,
				remediation: compatibility?.status === "incompatible" ? compatibility.remediation : `Provide an executable Ghidra/Features/Decompiler/os/${NATIVE_PLATFORMS[platform]?.[architecture] ?? "<platform>"}/${platform === "win32" ? "decompile.exe" : "decompile"}, or its build/os equivalent. REA does not build or install native tools.`
			});
		};
		jvmOsNameMatchesPlatform = (platform, osName) => {
			const normalized = osName.toLowerCase();
			if (platform === "win32") return normalized.startsWith("windows");
			if (platform === "darwin") return normalized.startsWith("mac") || normalized.startsWith("darwin");
			if (platform === "linux") return normalized.startsWith("linux");
			return false;
		};
		jvmOsArchNativeDirectory = (platform, osArch) => {
			if (osArch === undefined) return undefined;
			const normalized = osArch.toLowerCase();
			const node = normalized === "x86_64" || normalized === "amd64" || normalized === "x64" ? "x64" : normalized === "aarch64" || normalized === "arm64" ? "arm64" : undefined;
			return node === undefined ? undefined : NATIVE_PLATFORMS[platform]?.[node];
		};
		versionCheck = (properties) => {
			const raw = properties?.providerVersion;
			const parseError = properties?.parseError;
			return installationCheck({
				name: "version",
				passed: parseError == null && ghidraReleaseAccepted(raw),
				code: parseError != null ? "version_unresolved" : ghidraReleaseCompatibility(raw).status === "unsupported" ? "unsupported_version" : "version_unresolved",
				detail: parseError == null ? ghidraVersionDetail(raw) : `application.properties could not be parsed: ${parseError}`,
				remediation: `Install a Ghidra ${ghidraReleaseLine()} release (verified with ${SUPPORTED_GHIDRA_VERSION}), or update REA for another Ghidra line.`
			});
		};
		javaCheck = (observation, command, configuredHome, properties, platform, failure) => {
			const requirement = ghidraJavaRequirement(properties);
			const range = ghidraJavaRangeLabel(requirement);
			const supported = observation !== undefined && ghidraJavaMajorAccepted(observation.major, requirement) && observation.bits === 64 && observation.runtime === "jdk";
			const bitness = observation === undefined ? undefined : observation.bits === null ? `bitness unknown${observation.unparsedBits === undefined ? "" : ` (sun.arch.data.model = ${JSON.stringify(observation.unparsedBits)})`}` : `${String(observation.bits)}-bit`;
			const knownMismatch = observation !== undefined && (!ghidraJavaMajorAccepted(observation.major, requirement) || observation.bits !== null && observation.bits !== 64 || observation.runtime !== "jdk");
			const detail = observation === undefined ? requirement.unresolved === null ? failure?.detail ?? `${command}: Java probe was not attempted` : `${failure?.detail ?? command}; ${requirement.unresolved}` : `${observation.version}; ${bitness}; ${observation.runtime === "jdk" ? "JDK" : "runtime only"}; ${observation.home}; accepted ${range}`;
			return installationCheck({
				name: "java",
				passed: supported,
				code: requirement.unresolved !== null ? "version_unresolved" : observation === undefined ? failure?.code ?? "version_unresolved" : knownMismatch ? "unsupported_version" : "version_unresolved",
				detail,
				remediation: javaRemediation(requirement, configuredHome, range, platform)
			});
		};
		javaRemediation = (requirement, configuredHome, range, platform) => {
			if (requirement.unresolved !== null) return `The Ghidra installation's Java bounds could not be read (${requirement.unresolved}). Install a 64-bit full JDK inside the declared application.java.min and application.java.max.`;
			return configuredHome === undefined ? `Select ${range} on PATH, or set JAVA_HOME to its installation root before starting REA.${platform === "darwin" ? " Homebrew OpenJDK can be keg-only: set JAVA_HOME to the selected formula's libexec/openjdk.jdk/Contents/Home (for example /opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home or /usr/local/opt/openjdk/libexec/openjdk.jdk/Contents/Home). The installed JDK must satisfy the declared Ghidra Java bounds." : ""}` : `Update JAVA_HOME to the root of ${range} installation.`;
		};
		systemGhidraInstallationHost = () => ({
			readText: readGhidraInstallationProperties,
			executableHeader: readGhidraExecutableHeader,
			executable(path) {
				try {
					accessSync(path, constants.X_OK);
					return statSync(path).isFile();
				} catch (cause) {
					void cause;
					return false;
				}
			},
			probeJava: probeGhidraJava,
			discoverInstallDirOnPath: discoverGhidraInstallationOnPath
		});
		discoverGhidraInstallationOnPath = (environment, platform) => {
			if (platform !== process.platform) return undefined;
			const path = platform === "win32" ? win32 : posix;
			const pathValue = environment.PATH;
			if (pathValue === undefined) return undefined;
			const launchers = platform === "win32" ? [
				"ghidra.bat",
				"ghidraRun.bat",
				"ghidra.exe",
				"ghidraRun.exe"
			] : ["ghidra", "ghidraRun"];
			for (const directory of pathValue.split(delimiter)) {
				if (directory.length === 0 && platform === "win32") continue;
				for (const launcher of launchers) {
					let resolved;
					try {
						const candidate = absoluteCallerPath(appendCallerPath(directory, launcher, platform), { platform });
						if (!executablePath(candidate)) continue;
						resolved = realpathSync.native(candidate);
					} catch (cause) {
						void cause;
						continue;
					}
					const root = dirname(resolved);
					const properties = path.join(root, "Ghidra", "application.properties");
					const headless = path.join(root, "support", platform === "win32" ? "analyzeHeadless.bat" : "analyzeHeadless");
					try {
						if (statSync(properties).isFile() && executablePath(headless)) return stableGhidraInstallationRoot(root, platform);
					} catch (cause) {
						void cause;
					}
				}
			}
			return undefined;
		};
		stableGhidraInstallationRoot = (root, platform) => {
			if (platform !== "darwin") return root;
			const parsed = posix.parse(root);
			const segments = root.slice(parsed.root.length).split(posix.sep);
			const cellarIndex = segments.length - 4;
			const formula = segments[cellarIndex + 1];
			const version = segments[cellarIndex + 2];
			if (cellarIndex < 0 || segments[cellarIndex] !== "Cellar" || formula === undefined || formula.length === 0 || version === undefined || version.length === 0 || segments[cellarIndex + 3] !== "libexec") return root;
			const prefix = posix.join(parsed.root, ...segments.slice(0, cellarIndex));
			const candidate = posix.join(prefix, "opt", formula, "libexec");
			try {
				return realpathSync.native(candidate) === root ? candidate : root;
			} catch (cause) {
				void cause;
				return root;
			}
		};
		stableJavaHome = (observedHome, selectedHome, platform) => {
			if (platform !== process.platform) return observedHome;
			const sameHome = (candidate) => {
				try {
					return realpathSync.native(candidate) === realpathSync.native(observedHome);
				} catch (cause) {
					void cause;
					return false;
				}
			};
			if (selectedHome !== undefined) return sameHome(selectedHome) ? selectedHome : observedHome;
			if (platform !== "darwin") return observedHome;
			const parsed = posix.parse(observedHome);
			const segments = observedHome.slice(parsed.root.length).split(posix.sep);
			const cellarIndex = segments.length - 7;
			const formula = segments[cellarIndex + 1];
			const version = segments[cellarIndex + 2];
			if (cellarIndex < 0 || segments[cellarIndex] !== "Cellar" || formula === undefined || formula.length === 0 || version === undefined || version.length === 0 || segments.slice(cellarIndex + 3).join("/") !== "libexec/openjdk.jdk/Contents/Home") return observedHome;
			const prefix = posix.join(parsed.root, ...segments.slice(0, cellarIndex));
			const candidate = posix.join(prefix, "opt", formula, "libexec/openjdk.jdk/Contents/Home");
			return sameHome(candidate) ? candidate : observedHome;
		};
		executablePath = (path) => {
			try {
				accessSync(path, constants.X_OK);
				return statSync(path).isFile();
			} catch (cause) {
				void cause;
				return false;
			}
		};
	})))();
}

//#endregion
//#region dist/ida/IdaConfiguration.js
var DEFAULT_IDA_REQUEST_TIMEOUT_MS, MIN_IDA_REQUEST_TIMEOUT_MS, MAX_IDA_REQUEST_TIMEOUT_MS, common, registrationSchema, registrationConstraint, IDA_COMPATIBILITY_PROFILES, idaCompatibilityProfile, readIdaConfiguration, MAXIMUM_REGISTRATION_BYTES, registrationTooLarge, idaRegistrationTimeoutGuidance, idaConfigurationError;
function init_IdaConfiguration() {
	return (init_IdaConfiguration = __esmMin((() => {
		init_jsonRecord();
		init_AnalysisCleanupLease();
		init_configurationErrors();
		init_analysisErrorCore();
		init_inputIssueProjection();
		init_result();
		init_OwnedRegularFile();
		init_RegularFile();
		init_BoundedFileBytes();
		DEFAULT_IDA_REQUEST_TIMEOUT_MS = 3e5;
		MIN_IDA_REQUEST_TIMEOUT_MS = 1;
		MAX_IDA_REQUEST_TIMEOUT_MS = 2147483647;
		common = {
			sensitive: z.strictObject({
				headers: z.array(z.string().min(1)).default([]),
				env: z.array(z.string().min(1)).default([])
			}).optional(),
			mode: z.enum(["attached", "headless"]).default("attached"),
			protocol: z.literal("native").optional(),
			timeoutMs: z.int().min(MIN_IDA_REQUEST_TIMEOUT_MS).max(MAX_IDA_REQUEST_TIMEOUT_MS).default(DEFAULT_IDA_REQUEST_TIMEOUT_MS),
			workspaceRoot: z.string().refine(isAbsolute, "workspaceRoot must be absolute on the REA host").optional()
		};
		registrationSchema = z.union([z.object({
			...common,
			type: z.literal("stdio").optional(),
			command: z.string().min(1),
			args: z.array(z.string()).default([]),
			env: jsonRecordSchema(z.string()).default({})
		}).strict(), z.object({
			...common,
			type: z.literal("http").optional(),
			url: z.url().refine((value) => {
				const url = new URL(value);
				return ["http:", "https:"].includes(url.protocol) && [
					"localhost",
					"127.0.0.1",
					"[::1]"
				].includes(url.hostname) && url.username === "" && url.password === "";
			}, "IDA MCP must use a local HTTP endpoint without URL credentials"),
			headers: jsonRecordSchema(z.string()).default({})
		}).strict()]).refine((config) => config.protocol !== "native" || config.mode === "attached", "The native IDA MCP protocol requires attached mode");
		registrationConstraint = (issue) => {
			if (issue.path.length === 1 && issue.path[0] === "timeoutMs") return `timeoutMs must be an integer from ${String(MIN_IDA_REQUEST_TIMEOUT_MS)} to ${String(MAX_IDA_REQUEST_TIMEOUT_MS)} milliseconds`;
			return issue.message === undefined ? undefined : `${issue.path.join(".") || "registration"}: ${issue.message}`;
		};
		IDA_COMPATIBILITY_PROFILES = {
			legacy: {
				protocol: "legacy",
				mode: "attached",
				identity: "legacy-1.4",
				diagnosticIdentity: "legacy-1.4",
				diagnosticLabel: "attached"
			},
			modern: {
				protocol: "modern",
				mode: "headless",
				identity: "database-supervisor",
				diagnosticIdentity: "database-supervisor",
				diagnosticLabel: "headless"
			},
			native: {
				protocol: "native",
				mode: "attached",
				identity: "native-ida-mcp",
				diagnosticIdentity: "native",
				diagnosticLabel: "native attached"
			}
		};
		idaCompatibilityProfile = (config) => IDA_COMPATIBILITY_PROFILES[config.protocol ?? (config.mode === "attached" ? "legacy" : "modern")];
		readIdaConfiguration = (path, options) => options.resourceScope.run(async () => {
			let closeLease;
			try {
				const text = await withOwnedRegularFile(path, {
					...options.signal === undefined ? {} : { signal: options.signal },
					retainFailedClose: (owner) => {
						closeLease = AnalysisCleanupLease.forCloseOwner(owner, path);
						options.resourceScope.retain({
							close: () => closeLease.release(),
							get cleanupResources() {
								return closeLease.cleanupResources;
							}
						}, path);
					}
				}, async ({ handle, initial: metadata }) => {
					if (metadata.size > MAXIMUM_REGISTRATION_BYTES) throw registrationTooLarge();
					const bytes = await readBoundedFileBytes(handle, MAXIMUM_REGISTRATION_BYTES, {
						signal: options.signal,
						cancellationFailure: (reason) => new RegularFileOperationCancelled(reason)
					});
					if (bytes === undefined) throw registrationTooLarge();
					return bytes.toString("utf8");
				});
				const input = JSON.parse(text);
				const envelope = z.object({ mcpServers: z.object({ "ida-pro-mcp": z.unknown() }) }).safeParse(input);
				const registration = envelope.success ? envelope.data.mcpServers["ida-pro-mcp"] : input;
				const parsed = registrationSchema.safeParse(registration);
				if (parsed.success) return ok(parsed.data);
				const constraints = projectInputIssues(parsed.error.issues, registration).flatMap((issue) => {
					const constraint = registrationConstraint(issue);
					return constraint === undefined ? [] : [constraint];
				});
				if (constraints.length === 0) return err(idaConfigurationError("REA_IDA_MCP_CONFIG must contain an IDA MCP command/args or local url registration; see docs/ida-provider.md.", parsed.error));
				return err(new ConfigurationError(`REA_IDA_MCP_CONFIG: ${constraints.join("; ")}. See docs/ida-provider.md.`, {
					cause: parsed.error,
					settings: constraints.map((constraint) => ({
						setting: "REA_IDA_MCP_CONFIG",
						constraint
					}))
				}));
			} catch (cause) {
				if (cause instanceof ConfigurationError) return err(cause);
				if (cause instanceof NonRegularFileReadError) return err(idaConfigurationError(`REA_IDA_MCP_CONFIG must select a regular JSON file: ${path}`, cause));
				if (cause instanceof AnalysisCancelledError) throw cause;
				const cancellation = regularFileCancellation(cause);
				if (cancellation !== undefined) {
					if (cause instanceof RegularFileCleanupFailure) {
						const error = new AnalysisCancelledError("ida:registration", {
							cause: cancellation.reason,
							cleanup: {
								reason: cause.cleanupCause instanceof Error ? cause.cleanupCause.message : String(cause.cleanupCause),
								resources: [path]
							}
						});
						closeLease?.bindCleanupError(error);
						throw error;
					}
					throw new AnalysisCancelledError("ida:registration", { cause: cancellation.reason });
				}
				if (cause instanceof RegularFileCleanupFailure) {
					const primary = cause.outcome.kind === "failed" ? cause.outcome.cause : cause.cleanupCause;
					const primaryMessage = cause.outcome.kind === "failed" ? primary instanceof ConfigurationError ? primary.message : primary instanceof NonRegularFileReadError ? `REA_IDA_MCP_CONFIG must select a regular JSON file: ${path}` : `Cannot read IDA MCP registration ${path}: ${primary instanceof Error ? primary.message : String(primary)}` : `Cannot close IDA MCP registration ${path}; provide a readable JSON configuration.`;
					const error = new ConfigurationError(primaryMessage, {
						cause,
						cleanup: {
							reason: cause.cleanupCause instanceof Error ? cause.cleanupCause.message : String(cause.cleanupCause),
							resources: [path]
						},
						settings: [{
							setting: "REA_IDA_MCP_CONFIG",
							constraint: `Close remains incomplete for ${path}`
						}]
					});
					closeLease?.bindCleanupError(error);
					return err(error);
				}
				return err(idaConfigurationError(`Cannot read IDA MCP registration ${path}; provide a readable JSON configuration.`, cause));
			}
		});
		MAXIMUM_REGISTRATION_BYTES = 65536;
		registrationTooLarge = () => idaConfigurationError("REA_IDA_MCP_CONFIG exceeds the 64 KiB registration size.");
		idaRegistrationTimeoutGuidance = (timeoutMs, phase, ceilingMs = timeoutMs) => ({
			userMessage: phase === "readiness" ? `IDA readiness reached its ${String(timeoutMs)} ms deadline while the headless worker was still busy (deadlineExpired).` : ceilingMs === timeoutMs ? `This IDA request reached the registration timeoutMs deadline of ${String(timeoutMs)} ms (deadlineExpired).` : `This IDA request reached its ${String(timeoutMs)} ms deadline (deadlineExpired), within the registration timeoutMs ceiling of ${String(ceilingMs)} ms.`,
			remediationAction: `Set timeoutMs in the JSON file named by REA_IDA_MCP_CONFIG to an integer from 1 to ${String(MAX_IDA_REQUEST_TIMEOUT_MS)} (omitted means ${String(DEFAULT_IDA_REQUEST_TIMEOUT_MS)}). REA applies the edited file on the next IDA connection after it re-reads the registration; an already open session keeps the timeout it connected with. Allow execution, cleanup and delivery headroom in the outer MCP client deadline. Confirm outstanding work and cleanup before retrying.`
		});
		idaConfigurationError = (constraint, cause) => new ConfigurationError(constraint, {
			...cause === undefined ? {} : { cause },
			settings: [{
				setting: "REA_IDA_MCP_CONFIG",
				constraint
			}]
		});
	})))();
}

//#endregion
//#region dist/ida/IdaWorkspace.js
var idaFileDigest, sameIdaHostPath, resolveIdaWorkspaceParent, IdaWorkspace;
function init_IdaWorkspace() {
	return (init_IdaWorkspace = __esmMin((() => {
		init_callerPath();
		init_analysisErrorCore();
		init_configurationErrors();
		init_analysisErrorBase();
		init_PrivateRuntimeRoot();
		init_ArtifactResourceScope();
		init_ArtifactFileOperation();
		idaFileDigest = async (path) => {
			const hash = createHash("sha256");
			for await (const chunk of createReadStream(path)) hash.update(chunk);
			return hash.digest("hex");
		};
		sameIdaHostPath = (left, right) => process.platform === "win32" ? normalize(left).toLowerCase() === normalize(right).toLowerCase() : isAbsolute(left) === isAbsolute(right) && absoluteCallerPath(left) === absoluteCallerPath(right);
		resolveIdaWorkspaceParent = async (root = tmpdir()) => {
			await stat(root);
			return realpath(root);
		};
		IdaWorkspace = class IdaWorkspace {
			runtime;
			inputPath;
			target;
			sessionId = `rea-${randomUUID()}`;
			#inputSha256;
			#files = new ArtifactResourceScope();
			constructor(runtime, inputPath, target) {
				this.runtime = runtime;
				this.inputPath = inputPath;
				this.target = target;
			}
			/** Filesystem root owned exclusively by this headless session. */
			get directory() {
				return this.runtime.path;
			}
			/** SHA-256 of the private input bytes copyInput admitted; undefined until prepared. */
			get inputSha256() {
				return this.#inputSha256;
			}
			/** Allocate a protected workspace so its owner can retain it before input preparation. */
			static async allocate(target, root = tmpdir()) {
				let runtime;
				try {
					runtime = await PrivateRuntimeRoot.create({
						parent: await resolveIdaWorkspaceParent(root),
						prefix: "rea-ida-"
					});
				} catch (cause) {
					if (cause instanceof AnalysisError) throw cause;
					throw new ConfigurationError("IDA workspaceRoot is not a usable private workspace parent.", {
						cause,
						settings: [{
							setting: "workspaceRoot",
							constraint: `Select an existing writable and searchable directory: ${cause instanceof Error ? cause.message : String(cause)}`
						}],
						diagnostics: { workspace_root: root }
					});
				}
				const inputPath = join(runtime.path, basename(target.path));
				return new IdaWorkspace(runtime, inputPath, target);
			}
			/**
			* Copy and verify admitted bytes after the session owns this workspace's
			* cleanup. Universal Mach-O containers are thinned to the selected slice so
			* the upstream engine analyzes the architecture admission reported; the
			* whole-source digest still anchors the copy against admission-time changes.
			*/
			copyInput(signal) {
				return this.#files.run(async () => {
					assertArtifactReadActive(signal);
					const source = await open(this.target.path, "r");
					await withArtifactFileHandle(this.target.path, source, this.#files, signal, async (source) => {
						assertArtifactReadActive(signal);
						const input = await open(this.inputPath, "wx");
						await withArtifactFileHandle(this.inputPath, input, this.#files, signal, (input) => this.#copyBytes(source, input, signal));
					});
				});
			}
			async #copyBytes(source, input, signal) {
				const slice = this.target.format === "mach-o-universal" ? this.target.universalSlice : undefined;
				const sourceHash = createHash("sha256");
				const inputHash = createHash("sha256");
				const chunk = Buffer.allocUnsafe(64 * 1024);
				let position = 0;
				for (;;) {
					assertArtifactReadActive(signal);
					const observed = await source.read(chunk, 0, chunk.length, position);
					if (observed.bytesRead === 0) break;
					assertArtifactReadActive(signal);
					const bytes = chunk.subarray(0, observed.bytesRead);
					sourceHash.update(bytes);
					const start = slice === undefined ? position : Math.max(position, slice.offset);
					const end = slice === undefined ? position + bytes.length : Math.min(position + bytes.length, slice.offset + slice.size);
					if (end > start) {
						const admitted = bytes.subarray(start - position, end - position);
						inputHash.update(admitted);
						let offset = 0;
						while (offset < admitted.length) {
							assertArtifactReadActive(signal);
							const { bytesWritten } = await input.write(admitted, offset, admitted.length - offset);
							if (bytesWritten === 0) throw new AnalysisProtocolError("IDA input copy write made no progress");
							offset += bytesWritten;
						}
						assertArtifactReadActive(signal);
					}
					position += observed.bytesRead;
				}
				if (sourceHash.digest("hex") !== this.target.sha256) throw new AnalysisProtocolError("IDA target changed between admission and the private input copy; reopen the target.");
				this.#inputSha256 = inputHash.digest("hex");
			}
			/** Delete only this object's privately allocated directory after worker cleanup. */
			async remove() {
				await this.#files.close();
				await this.runtime.close();
			}
		};
	})))();
}

//#endregion
//#region dist/ida/IdaWorkspaceReadiness.js
var inspectIdaWorkspaceReadiness;
function init_IdaWorkspaceReadiness() {
	return (init_IdaWorkspaceReadiness = __esmMin((() => {
		init_PrivateRuntimeRoot();
		init_IdaWorkspace();
		inspectIdaWorkspaceReadiness = async (root) => {
			const privacy = privateRuntimeRootCapability();
			let unusable;
			try {
				const parent = await resolveIdaWorkspaceParent(root);
				if (!(await stat(parent)).isDirectory()) unusable = `IDA workspaceRoot ${root ?? "the system temporary directory"} is not a directory.`;
				else await access(parent, constants.W_OK | constants.X_OK);
			} catch (cause) {
				unusable = `IDA workspaceRoot ${root ?? "the system temporary directory"} is not a usable directory: ${cause instanceof Error ? cause.message : String(cause)}`;
			}
			return {
				privacy,
				unusable
			};
		};
	})))();
}

//#endregion
export { IDA_COMPATIBILITY_PROFILES, IdaWorkspace, ghidraFileFailure, ghidraInstallationDiagnostics, ghidraJavaEnvironment, idaCompatibilityProfile, idaConfigurationError, idaFileDigest, idaRegistrationTimeoutGuidance, init_GhidraFileArtifacts, init_GhidraInstallation, init_GhidraJavaProperties, init_GhidraReleasePolicy, init_IdaConfiguration, init_IdaWorkspace, init_IdaWorkspaceReadiness, inspectGhidraInstallation, inspectIdaWorkspaceReadiness, parseGhidraJavaProperties, readGhidraProfileArtifact, readIdaConfiguration, sameIdaHostPath, unverifiedGhidraBuildLimitation, writeGhidraProfileArtifact };