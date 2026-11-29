import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisCancelledError, AnalysisError, AnalysisResourceConstraintError, AnalysisTimeoutError, err, init_analysisErrorBase, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { AnalysisCleanupLease, AnalysisCleanupLeaseGroup, ArtifactReaderFailure, RegularFileCancelled, RegularFileCleanupFailure, RegularFileOperationCancelled, assertRegularFileActive, init_AnalysisCleanupLease, init_ArtifactReader, init_OwnedRegularFile, init_RegularFile, regularFileCancellation } from "./ArtifactResourceScope-4VmB4j-R.js";
import { homeDirectoryFromEnvironment, init_homeDirectory } from "./SetupSkill-CPWEO2Kd.js";
import { init_safeJson, safeParseJson } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { init_jsonValue, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { ProviderAdapterError, hopperStartupExitCode, init_analysisErrorProjection, init_hopperStartupFailure, init_providerAdapterError, isHopperStartupFailureCode, projectAnalysisError } from "./jsonLines-BlurkU3b.js";
import { analysisErrorWithCleanupFailure, init_analysisErrorCleanup } from "./analysisErrorCleanup-DPdg_BmF.js";
import { appendCallerPath, init_callerPath } from "./callerPath-DHbDi-k2.js";
import { bindArtifactFileCleanup, init_ArtifactFileOperation } from "./ArtifactFileOperation-wVMaLUwa.js";
import { ProviderCleanupError, init_providerCleanupError } from "./machoLoadCommands-D6Nqd4u1.js";
import { init_providerStartupTimeout, providerStartupTimeoutSchema } from "./asarHeaderAdmission-BxlkPIbH.js";
import { init_LinuxHopperPython, inspectLinuxHopperPythonRuntime, linuxHopperPythonUnavailable } from "./parseConfig-74Mie3fw.js";
import { hashStableFile, init_StableFileHash, observeStableFile, stableFileHashCause } from "./StableFileHash-CmqYs7G9.js";
import { init_WindowsAuthority, inspectWindowsNativeReadiness } from "./PrivateRuntimeRoot-B3pndHWi.js";
import { OwnedCommandFailure, ProviderProcessSupervisor, cleanupOwnedProcessGroup, init_OwnedCommand, init_ProcessOwnership, init_ProviderProcess, runOwnedCommand, spawnOwnedProviderProcess } from "./readFileHandleChunks-C2v9unXi.js";
import { analysisClientFailureForOperation, init_AnalysisClientFailure, init_OwnedCommandCleanup, retainOwnedCommandCleanup } from "./ownedProcessAvailability-CG70x2ZR.js";
import { JADX_FAILURE_KINDS, init_JadxConfiguration, inspectJadxAvailability, projectJadxFailureOutcome } from "./JadxConfiguration-DcJW21_V.js";
import { init_Doctor, systemDoctorHost } from "./Doctor-DpfQLcmq.js";
import { defaultKunaCacheDirectory, init_kunaCacheDirectory } from "./kunaCacheDirectory-BIqNpCzF.js";
import { assertArtifactCommandPath, init_ArtifactCommandPath } from "./ArtifactCommandPath-DKmYjrPo.js";
import { init_GhidraInstallation, init_IdaConfiguration, init_IdaWorkspaceReadiness, inspectGhidraInstallation, inspectIdaWorkspaceReadiness, readIdaConfiguration } from "./IdaWorkspaceReadiness-De_7jtrM.js";
import { constants, createReadStream, createWriteStream } from "node:fs";
import { dirname, isAbsolute, posix, win32 } from "node:path";
import { access, lstat, realpath, stat } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { Transform } from "node:stream";

//#region dist/android/JadxDoctor.js
var inspectJadxProvider, optionalEntry, configurationCheck, windowsNativeFailureDetails, asFailureKind, probeDetails;
function init_JadxDoctor() {
	return (init_JadxDoctor = __esmMin((() => {
		init_JadxConfiguration();
		inspectJadxProvider = async (environment, resourceOwner, signal) => {
			const configured = environment.REA_JADX_MCP_JAR !== undefined;
			const availability = await inspectJadxAvailability(environment, {
				resourceOwner,
				signal
			});
			const jarPath = availability.status === "available" && typeof availability.diagnostics["jar_path"] === "string" ? availability.diagnostics["jar_path"] : undefined;
			const available = availability.status === "available" && jarPath !== undefined;
			const configuredJar = environment.REA_JADX_MCP_JAR;
			return {
				id: "jadx",
				configured,
				available,
				providerVersion: null,
				registrationEnvironment: jarPath === undefined || configuredJar === undefined ? {} : {
					REA_JADX_MCP_JAR: configuredJar,
					...optionalEntry("JAVA_HOME", environment.JAVA_HOME),
					...optionalEntry("REA_JADX_HEAP_MIB", environment.REA_JADX_HEAP_MIB),
					...optionalEntry("REA_JADX_ACTIVE_PROCESSOR_COUNT", environment.REA_JADX_ACTIVE_PROCESSOR_COUNT),
					...optionalEntry("REA_JADX_OPERATION_TIMEOUT_MS", environment.REA_JADX_OPERATION_TIMEOUT_MS)
				},
				checks: [configurationCheck(configured, availability, jarPath)]
			};
		};
		optionalEntry = (name, value) => value === undefined ? {} : { [name]: value };
		configurationCheck = (configured, availability, jarPath) => {
			const code = availability.status === "unavailable" ? availability.code : null;
			if (availability.status === "available" && jarPath !== undefined) {
				const operationTimeout = availability.diagnostics["operation_timeout_ms"];
				return {
					name: "configuration",
					ok: true,
					code: null,
					detail: `JADX MCP bridge JAR validated at ${jarPath}; its path is recorded for agent registrations. This checks configuration, not whether a selected APK fits in the worker's memory.`,
					remediation: null,
					classification: "config_drift",
					...typeof operationTimeout === "number" ? { details: { operation_timeout_ms: operationTimeout } } : {}
				};
			}
			const kind = availability.status === "unavailable" ? asFailureKind(availability.diagnostics["failure_kind"]) : null;
			const outcome = projectJadxFailureOutcome(kind, configured);
			return {
				name: "configuration",
				ok: false,
				code,
				detail: availability.status === "available" ? "Validated JADX configuration reported no JAR path." : availability.reason,
				remediation: outcome.remediation,
				classification: outcome.classification,
				...kind === "java_probe" && availability.status === "unavailable" ? { details: probeDetails(availability.diagnostics) } : kind !== null && kind.startsWith("windows_native_") && availability.status === "unavailable" ? { details: windowsNativeFailureDetails(availability.diagnostics) } : {}
			};
		};
		windowsNativeFailureDetails = (diagnostics) => {
			const details = {};
			for (const key of ["failure_stage", "remediation"]) {
				const value = diagnostics[key];
				if (value !== undefined) details[key] = value;
			}
			return details;
		};
		asFailureKind = (value) => typeof value === "string" && JADX_FAILURE_KINDS.includes(value) ? value : null;
		probeDetails = (diagnostics) => {
			const details = {};
			for (const key of [
				"java_executable",
				"failure",
				"output_truncated",
				"exit_code",
				"process_error_code",
				"signal",
				"killed",
				"output_limit_bytes",
				"deadline_ms",
				"jdk_compiler",
				"java_major"
			]) {
				const value = diagnostics[key];
				if (value !== undefined) details[key] = value;
			}
			return details;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraDoctor.js
var projectGhidraDoctorInspection, inspectSystemGhidraProvider, selectedChecks, projectCheck;
function init_GhidraDoctor() {
	return (init_GhidraDoctor = __esmMin((() => {
		init_analysisErrorProjection();
		init_AnalysisClientFailure();
		init_WindowsAuthority();
		init_GhidraInstallation();
		projectGhidraDoctorInspection = (inspection) => {
			const readiness = inspection.status === "available" && inspection.platform === "win32" ? inspectWindowsNativeReadiness(inspection.platform) : undefined;
			const windowsAuthorityUnavailable = readiness?.available === false;
			return {
				id: "ghidra",
				configured: inspection.installDir !== null,
				available: inspection.status === "available" && !windowsAuthorityUnavailable,
				providerVersion: inspection.providerVersion,
				registrationEnvironment: inspection.status === "available" ? {
					GHIDRA_INSTALL_DIR: inspection.installDir,
					JAVA_HOME: inspection.javaHome
				} : {},
				checks: [...selectedChecks(inspection).map((check) => projectCheck(check, inspection.installDir !== null, inspection.javaProbeFailure, inspection.nativeDecompilerHeaderFailure)), ...readiness !== undefined ? [{
					name: "native_authority",
					ok: !windowsAuthorityUnavailable,
					code: !readiness.available ? readiness.code : null,
					detail: !readiness.available ? readiness.reason : "Verified Windows native Job Object, private DACL, and reparse-safe handle controls; local NTFS only.",
					remediation: !readiness.available ? readiness.remediation : null,
					classification: !readiness.available && readiness.code === "runtime_unavailable" ? "runtime_failure" : !readiness.available && readiness.code === "runtime_missing" ? "missing_dependency" : "unsupported_host"
				}] : []]
			};
		};
		inspectSystemGhidraProvider = async (environment, resourceOwner, signal) => {
			try {
				return projectGhidraDoctorInspection(await inspectGhidraInstallation({
					environment,
					resourceOwner,
					...signal === undefined ? {} : { signal },
					...environment.GHIDRA_INSTALL_DIR === undefined ? {} : { installDir: environment.GHIDRA_INSTALL_DIR },
					...environment.JAVA_HOME === undefined ? {} : { javaHome: environment.JAVA_HOME }
				}));
			} catch (cause) {
				throw analysisClientFailureForOperation(cause, "ghidra", "doctor");
			}
		};
		selectedChecks = (inspection) => {
			const byName = new Map(inspection.checks.map((candidate) => [candidate.name, candidate]));
			const configuration = byName.get("configuration");
			if (configuration === undefined) return [];
			if (configuration.status === "failed") return [configuration];
			const installation = byName.get("installation");
			return [
				configuration,
				byName.get("platform"),
				byName.get("architecture"),
				installation,
				...installation?.status === "passed" ? [
					byName.get("version"),
					byName.get("headless"),
					byName.get("native_decompiler")
				] : [],
				byName.get("java")
			].filter((candidate) => Boolean(candidate));
		};
		projectCheck = (check, configured, javaFailure, headerFailure) => ({
			name: check.name,
			ok: check.status === "passed",
			code: check.status === "failed" ? check.code : null,
			detail: check.detail,
			...check.name === "java" && javaFailure?.output !== undefined ? { details: {
				output: { ...javaFailure.output },
				...javaFailure.processErrorCode === undefined ? {} : { process_error_code: javaFailure.processErrorCode },
				...javaFailure.properties === undefined ? {} : { properties: { ...javaFailure.properties } }
			} } : {},
			...check.name === "native_decompiler" && headerFailure !== undefined ? { details: { header_failure: projectAnalysisError(headerFailure) } } : {},
			remediation: check.status === "failed" ? check.remediation : null,
			classification: check.name === "platform" || check.name === "architecture" ? "unsupported_host" : check.name === "java" && check.status === "failed" && check.code === "runtime_missing" ? "missing_dependency" : check.name === "java" && check.status === "failed" && check.code === "runtime_unavailable" ? "runtime_failure" : configured ? "config_drift" : "missing_analysis_engine"
		});
	})))();
}

//#endregion
//#region dist/ida/IdaDoctor.js
var inspectIdaRegistration, inspectPrivateWorkspace;
function init_IdaDoctor() {
	return (init_IdaDoctor = __esmMin((() => {
		init_IdaConfiguration();
		init_IdaWorkspaceReadiness();
		inspectIdaRegistration = async (path, resourceScope, signal, registration) => {
			const parsed = path === undefined ? undefined : await (registration ?? readIdaConfiguration(path, {
				resourceScope,
				...signal === undefined ? {} : { signal }
			}));
			const valid = parsed?.ok === true;
			const workspaceChecks = parsed?.ok === true && parsed.value.mode === "headless" ? [await inspectPrivateWorkspace(parsed.value.workspaceRoot)] : [];
			return {
				id: "ida",
				configured: path !== undefined,
				available: valid && workspaceChecks.every(({ ok }) => ok),
				providerVersion: null,
				registrationEnvironment: valid && path !== undefined ? { REA_IDA_MCP_CONFIG: path } : {},
				checks: [{
					name: "registration",
					ok: valid,
					code: valid ? null : path === undefined ? "not_configured" : "invalid_configuration",
					detail: valid ? "IDA MCP registration is valid. Upstream availability, compatibility, and target binding are checked when analysis starts; no IDA process was launched." : parsed !== undefined && !parsed.ok ? parsed.error.message : "IDA MCP registration is not configured.",
					remediation: valid ? null : "Set REA_IDA_MCP_CONFIG to your upstream IDA MCP registration JSON; see docs/ida-provider.md.",
					classification: path === undefined ? "missing_analysis_engine" : "config_drift"
				}, ...workspaceChecks]
			};
		};
		inspectPrivateWorkspace = async (workspaceRoot) => {
			const { privacy, unusable } = await inspectIdaWorkspaceReadiness(workspaceRoot);
			return {
				name: "private_workspace",
				ok: privacy.available && unusable === undefined,
				code: !privacy.available ? privacy.code : unusable === undefined ? null : "invalid_configuration",
				detail: !privacy.available ? privacy.reason : unusable ?? `Private workspace authority is available (${privacy.proof}) under ${workspaceRoot ?? "the system temporary directory"}.`,
				remediation: !privacy.available ? privacy.remediation : unusable === undefined ? null : "Set workspaceRoot to an existing directory REA can create entries in, or omit it to use the system temporary directory; see docs/ida-provider.md.",
				classification: !privacy.available && privacy.code === "runtime_missing" ? "missing_dependency" : !privacy.available && privacy.code === "runtime_unavailable" ? "runtime_failure" : unusable !== undefined ? "config_drift" : "unsupported_host"
			};
		};
	})))();
}

//#endregion
//#region dist/kuna/KunaRelease.js
var KUNA_VERIFIED_VERSION, KUNA_PROVIDER_ID, KUNA_COMMAND_REMEDIATION, KUNA_UNSUPPORTED_HOST_REMEDIATION, KUNA_VERSION_PROBE_REMEDIATION;
function init_KunaRelease() {
	return (init_KunaRelease = __esmMin((() => {
		KUNA_VERIFIED_VERSION = "1.833";
		KUNA_PROVIDER_ID = "kuna";
		KUNA_COMMAND_REMEDIATION = `Set REA_KUNA_COMMAND to the absolute path of a caller-supplied kuna executable (verified with ${KUNA_VERIFIED_VERSION}). REA does not download, install or update Kuna.`;
		KUNA_UNSUPPORTED_HOST_REMEDIATION = "Use Linux or macOS for the Kuna provider. Windows process-tree ownership for Kuna is not verified.";
		KUNA_VERSION_PROBE_REMEDIATION = "Run the selected executable with --version: it must exit promptly and print `kuna <major>.<minor>`.";
	})))();
}

//#endregion
//#region dist/kuna/KunaConfiguration.js
var MAX_KUNA_JOBS, DEFAULT_PROJECT_TIMEOUT_MS, DEFAULT_FUNCTION_TIMEOUT_MS, DEFAULT_JOBS, DEFAULT_CACHE_MAX_BYTES, MIN_CACHE_MAX_BYTES, kunaFunctionDeadline, kunaProjectDeadline, failure$1, positiveInteger, readKunaConfiguration;
function init_KunaConfiguration() {
	return (init_KunaConfiguration = __esmMin((() => {
		init_kunaCacheDirectory();
		init_homeDirectory();
		init_providerStartupTimeout();
		init_result();
		init_KunaRelease();
		MAX_KUNA_JOBS = 32;
		DEFAULT_PROJECT_TIMEOUT_MS = 30 * 60 * 1e3;
		DEFAULT_FUNCTION_TIMEOUT_MS = 12e4;
		DEFAULT_JOBS = 1;
		DEFAULT_CACHE_MAX_BYTES = 4 * 1024 ** 3;
		MIN_CACHE_MAX_BYTES = 1024 ** 2;
		kunaFunctionDeadline = (configuration) => ({
			setting: "REA_KUNA_TIMEOUT_MS",
			ms: configuration.functionTimeoutMs
		});
		kunaProjectDeadline = (configuration) => ({
			setting: "REA_KUNA_PROJECT_TIMEOUT_MS",
			ms: configuration.projectTimeoutMs
		});
		failure$1 = (code, reason, setting = null) => err({
			code,
			reason,
			setting,
			remediation: code === "unsupported_host" ? KUNA_UNSUPPORTED_HOST_REMEDIATION : setting === null || setting === "REA_KUNA_COMMAND" ? KUNA_COMMAND_REMEDIATION : `Correct ${setting} to meet the reported constraint, or unset it to use its default. Restart REA after changing the environment.`
		});
		positiveInteger = (value) => /^[1-9]\d*$/u.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : undefined;
		readKunaConfiguration = (environment, platform = process.platform) => {
			const command = environment.REA_KUNA_COMMAND;
			if (command === undefined || command.length === 0) return failure$1("not_configured", KUNA_COMMAND_REMEDIATION);
			if (!isAbsolute(command)) return failure$1("open_options_invalid", `REA_KUNA_COMMAND must be an absolute path; received ${command}. ${KUNA_COMMAND_REMEDIATION}`, "REA_KUNA_COMMAND");
			if (platform !== "darwin" && platform !== "linux") return failure$1("unsupported_host", KUNA_UNSUPPORTED_HOST_REMEDIATION);
			const cacheRoot = environment.REA_KUNA_CACHE_DIR;
			if (cacheRoot !== undefined && !isAbsolute(cacheRoot)) return failure$1("open_options_invalid", `REA_KUNA_CACHE_DIR must be an absolute directory; received ${cacheRoot}.`, "REA_KUNA_CACHE_DIR");
			const rawMaxBytes = environment.REA_KUNA_CACHE_MAX_BYTES;
			const cacheMaxBytes = rawMaxBytes === undefined ? DEFAULT_CACHE_MAX_BYTES : positiveInteger(rawMaxBytes);
			if (cacheMaxBytes === undefined || cacheMaxBytes < MIN_CACHE_MAX_BYTES) return failure$1("open_options_invalid", `REA_KUNA_CACHE_MAX_BYTES must be a decimal byte count of at least ${String(MIN_CACHE_MAX_BYTES)}; received ${String(rawMaxBytes)}.`, "REA_KUNA_CACHE_MAX_BYTES");
			const rawTimeout = environment.REA_KUNA_PROJECT_TIMEOUT_MS;
			const timeout = rawTimeout === undefined ? undefined : providerStartupTimeoutSchema.safeParse(rawTimeout);
			if (timeout !== undefined && !timeout.success) return failure$1("open_options_invalid", `REA_KUNA_PROJECT_TIMEOUT_MS must be a decimal millisecond count from 1 to 2147483647; received ${String(rawTimeout)}.`, "REA_KUNA_PROJECT_TIMEOUT_MS");
			const rawFunctionTimeout = environment.REA_KUNA_TIMEOUT_MS;
			const functionTimeout = rawFunctionTimeout === undefined ? undefined : providerStartupTimeoutSchema.safeParse(rawFunctionTimeout);
			if (functionTimeout !== undefined && !functionTimeout.success) return failure$1("open_options_invalid", `REA_KUNA_TIMEOUT_MS must be a decimal millisecond count from 1 to 2147483647; received ${String(rawFunctionTimeout)}.`, "REA_KUNA_TIMEOUT_MS");
			const rawJobs = environment.REA_KUNA_JOBS;
			const jobs = rawJobs === undefined ? DEFAULT_JOBS : positiveInteger(rawJobs);
			if (jobs === undefined || jobs > MAX_KUNA_JOBS) return failure$1("open_options_invalid", `REA_KUNA_JOBS must be an integer from 1 to ${String(MAX_KUNA_JOBS)}; received ${String(rawJobs)}.`, "REA_KUNA_JOBS");
			return ok({
				command,
				cacheRoot: cacheRoot ?? defaultKunaCacheDirectory(homeDirectoryFromEnvironment(environment, platform), environment, platform),
				cacheMaxBytes,
				projectTimeoutMs: timeout?.data ?? DEFAULT_PROJECT_TIMEOUT_MS,
				functionTimeoutMs: functionTimeout?.data ?? DEFAULT_FUNCTION_TIMEOUT_MS,
				jobs
			});
		};
	})))();
}

//#endregion
//#region dist/kuna/KunaInstallation.js
var VERSION_PROBE_TIMEOUT_MS, VERSION_PROBE_MAX_OUTPUT_BYTES, VERSION_LINE, versionProbeOutput, versionProbeOutputDiagnostics, installationFailureDiagnostics, kunaInstallationFailureDiagnostics, kunaInstallationCancellation, createKunaResourceScope, kunaChildEnvironment, failure, message$1, recordPartialInstallationFileOperation, inspectKunaInstallation;
function init_KunaInstallation() {
	return (init_KunaInstallation = __esmMin((() => {
		init_RegularFile();
		init_callerPath();
		init_jsonValue();
		init_analysisErrorCore();
		init_result();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		init_StableFileHash();
		init_OwnedRegularFile();
		init_OwnedCommand();
		init_OwnedCommandCleanup();
		init_ArtifactCommandPath();
		init_KunaConfiguration();
		init_KunaRelease();
		VERSION_PROBE_TIMEOUT_MS = 1e4;
		VERSION_PROBE_MAX_OUTPUT_BYTES = 64 * 1024;
		VERSION_LINE = /^kuna (\d+\.\d+(?:\.\d+)?)\r?\n?$/u;
		versionProbeOutput = (snapshot) => ({
			stdout: snapshot?.stdout.text ?? "",
			stderr: snapshot?.stderr.text ?? "",
			exitCode: snapshot?.exitCode ?? null,
			signal: snapshot?.signal ?? null,
			stdoutBytes: snapshot?.stdout.bytes ?? 0,
			stdoutObservedBytes: snapshot?.stdout.observedBytes ?? 0,
			stderrBytes: snapshot?.stderr.bytes ?? 0,
			stderrObservedBytes: snapshot?.stderr.observedBytes ?? 0,
			stdoutInvalidUtf8: snapshot?.stdout.invalidUtf8 === true,
			stderrInvalidUtf8: snapshot?.stderr.invalidUtf8 === true,
			diagnosticTruncated: snapshot?.diagnosticTruncated === true,
			outputIncomplete: snapshot?.outputIncomplete === true,
			truncated: snapshot?.diagnosticTruncated === true || snapshot?.outputIncomplete === true || snapshot !== null && snapshot !== undefined && snapshot.stdout.bytes < snapshot.stdout.observedBytes
		});
		versionProbeOutputDiagnostics = (output) => ({
			stdout: output.stdout,
			stderr: output.stderr,
			exit_code: output.exitCode,
			signal: output.signal,
			stdout_bytes: output.stdoutBytes,
			stdout_observed_bytes: output.stdoutObservedBytes,
			stderr_bytes: output.stderrBytes,
			stderr_observed_bytes: output.stderrObservedBytes,
			...output.stdoutInvalidUtf8 ? { stdout_invalid_utf8: true } : {},
			...output.stderrInvalidUtf8 ? { stderr_invalid_utf8: true } : {},
			diagnostic_truncated: output.diagnosticTruncated,
			output_incomplete: output.outputIncomplete,
			output_truncated: output.truncated
		});
		installationFailureDiagnostics = new WeakMap();
		kunaInstallationFailureDiagnostics = (cause) => cause instanceof Error ? installationFailureDiagnostics.get(cause) : undefined;
		kunaInstallationCancellation = (cause) => {
			const cancellation = regularFileCancellation(cause);
			if (cancellation === undefined) return undefined;
			const diagnostics = kunaInstallationFailureDiagnostics(cause);
			return {
				reason: cancellation.reason,
				...diagnostics === undefined ? {} : { diagnostics }
			};
		};
		createKunaResourceScope = (parent) => {
			const leases = new Map();
			const pendingLeases = () => [...leases.values()].map(({ lease }) => lease).filter((lease) => !lease.released);
			const bindPendingFailure = (error) => {
				const retained = pendingLeases();
				if (retained.length > 0) new AnalysisCleanupLeaseGroup(error, retained);
			};
			const cleanupResources = (pending = pendingLeases()) => {
				if (pending.some((lease) => lease.cleanupResources === undefined)) return undefined;
				return [...new Set(pending.flatMap((lease) => lease.cleanupResources ?? []))];
			};
			return {
				get hasPending() {
					return pendingLeases().length > 0;
				},
				get cleanupResources() {
					return cleanupResources();
				},
				installationCancellationError: (cause, operation) => {
					const cancellation = kunaInstallationCancellation(cause);
					if (cancellation === undefined) return undefined;
					const pending = pendingLeases();
					const error = new AnalysisCancelledError(operation, {
						cause: cancellation.reason,
						diagnostics: cancellation.diagnostics,
						...pending.length === 0 ? {} : { cleanup: {
							reason: "Kuna version-probe process cleanup is unconfirmed.",
							resources: cleanupResources(pending) ?? []
						} }
					});
					bindPendingFailure(error);
					return error;
				},
				owner: {
					retain: (owner, resource) => {
						const lease = AnalysisCleanupLease.forCloseOwner(owner, resource);
						leases.set(owner, { lease });
						parent.retain({
							close: () => lease.release(),
							get cleanupResources() {
								return lease.cleanupResources;
							}
						}, resource);
					},
					run: (operation) => parent.run(operation)
				},
				bindFailure: (failure, error) => {
					if (leases.has(failure.owner)) bindPendingFailure(error);
				},
				bindRetainedFailure: bindPendingFailure
			};
		};
		kunaChildEnvironment = (configuration) => {
			const home = appendCallerPath(configuration.cacheRoot, "home");
			return {
				HOME: home,
				XDG_CACHE_HOME: appendCallerPath(home, ".cache"),
				NO_COLOR: "1"
			};
		};
		failure = (code, reason, diagnostics) => err({
			code,
			reason,
			diagnostics
		});
		message$1 = (cause) => cause instanceof Error ? cause.message : String(cause);
		recordPartialInstallationFileOperation = (cause, facts) => {
			const cancellation = regularFileCancellation(cause);
			if (!(cause instanceof Error) || !(cause instanceof RegularFileCleanupFailure) && cancellation === undefined) return false;
			const outcome = cause instanceof RegularFileCancelled || cause instanceof RegularFileCleanupFailure ? cause.outcome : undefined;
			const completed = outcome?.kind === "completed" ? outcome.value : undefined;
			const completedRecord = completed !== null && typeof completed === "object" && !Array.isArray(completed) ? completed : undefined;
			const completedFingerprint = facts.observed.phase === "fingerprint" ? completed : completedRecord === undefined ? undefined : {
				sha256: completedRecord["sha256"],
				bytes: completedRecord["bytes"]
			};
			const completedHash = facts.observed.completedHash ?? (outcome?.kind === "completed" && completedFingerprint !== undefined ? jsonValueSchema.parse(completedFingerprint) : undefined);
			const completedScript = facts.observed.script ?? (facts.observed.phase === "identity" && Buffer.isBuffer(completedRecord?.["prefix"]) ? completedRecord["prefix"].toString("latin1") === "#!" : undefined);
			installationFailureDiagnostics.set(cause, {
				kuna_installation: {
					status: "partial",
					command: facts.command,
					executable: facts.executable,
					...facts.version === undefined ? {} : {
						version: facts.version,
						verified: facts.version === KUNA_VERIFIED_VERSION
					},
					...completedHash === undefined ? {} : { completed_hash: completedHash },
					...completedScript === undefined ? {} : { script: completedScript },
					...facts.observed.beforeProbeFingerprint === undefined ? {} : {
						before_probe_sha256: facts.observed.beforeProbeFingerprint.sha256,
						before_probe_bytes: facts.observed.beforeProbeFingerprint.bytes
					}
				},
				...facts.observed.probe === undefined ? {} : { kuna_version_probe: {
					status: "completed",
					deadline_ms: facts.observed.probe.deadlineMs,
					...versionProbeOutputDiagnostics(facts.observed.probe.output)
				} }
			});
			return true;
		};
		inspectKunaInstallation = async (environment, options) => {
			const configuration = readKunaConfiguration(environment, options.platform);
			if (!configuration.ok) return err({
				code: configuration.error.code,
				reason: configuration.error.reason,
				remediation: configuration.error.remediation,
				diagnostics: {
					configured: configuration.error.code !== "not_configured",
					...configuration.error.setting === null ? {} : { setting: configuration.error.setting }
				}
			});
			const { command } = configuration.value;
			assertRegularFileActive(options.signal);
			let executable;
			try {
				executable = await realpath(command);
				await access(executable, constants.X_OK);
				if (!(await stat(executable)).isFile()) return failure("executable_missing", `REA_KUNA_COMMAND is not a regular file: ${command}. ${KUNA_COMMAND_REMEDIATION}`, { command });
			} catch (cause) {
				return failure("executable_missing", `Cannot execute REA_KUNA_COMMAND ${command}: ${message$1(cause)}. ${KUNA_COMMAND_REMEDIATION}`, { command });
			}
			assertRegularFileActive(options.signal);
			let beforeProbeFingerprint;
			const beforeProbeObservation = { phase: "fingerprint" };
			try {
				await assertArtifactCommandPath({
					invocationPath: command,
					resolvedPath: executable
				}, "kuna:installation");
				beforeProbeFingerprint = await options.resourceScope.run(() => hashStableFile(command, {
					...options.signal === undefined ? {} : { signal: options.signal },
					retainFailedClose: (owner) => options.resourceScope.retain(owner, command)
				}));
			} catch (cause) {
				if (cause instanceof ArtifactReaderFailure) throw cause;
				if (recordPartialInstallationFileOperation(cause, {
					command,
					executable,
					observed: beforeProbeObservation
				})) throw cause;
				return failure("executable_missing", `Cannot fingerprint ${executable}: ${message$1(stableFileHashCause(cause))}`, {
					command,
					executable
				});
			}
			const deadline = options.probeTimeoutMs ?? VERSION_PROBE_TIMEOUT_MS;
			let snapshot;
			try {
				snapshot = await options.resourceScope.run(() => runOwnedCommand({
					command,
					arguments: ["--version"],
					runId: `rea-kuna-version-${randomUUID()}`,
					expectedCommand: null,
					hostEnvironment: kunaChildEnvironment(configuration.value)
				}, {
					timeoutMs: deadline,
					diagnosticBytes: VERSION_PROBE_MAX_OUTPUT_BYTES
				}, {
					...options.signal === undefined ? {} : { signal: options.signal },
					...options.processLauncher === undefined ? {} : { launcher: options.processLauncher }
				}));
			} catch (cause) {
				if (cause instanceof ArtifactReaderFailure) throw cause;
				const retainedCleanup = retainOwnedCommandCleanup(cause, options.resourceScope, "kuna", "kuna:installation");
				const cleanupIncomplete = retainedCleanup.length > 0;
				if (cause instanceof OwnedCommandFailure) {
					const output = versionProbeOutput(cause.snapshot);
					if (cause.reason === "cancelled") {
						const cancellation = new RegularFileOperationCancelled(cause.cancellation?.reason);
						installationFailureDiagnostics.set(cancellation, { kuna_version_probe: {
							status: "partial",
							command,
							executable,
							deadline_ms: deadline,
							...versionProbeOutputDiagnostics(output),
							probe_failure_reason: cause.reason,
							cleanup_incomplete: cleanupIncomplete
						} });
						throw cancellation;
					}
					return failure("version_unresolved", `${executable} --version failed: ${output.stderr.trim() || cause.message}. ${KUNA_VERSION_PROBE_REMEDIATION}`, {
						command,
						executable,
						probe_failure_reason: cause.reason,
						cleanup_incomplete: cleanupIncomplete,
						deadline_ms: deadline,
						...versionProbeOutputDiagnostics(output)
					});
				}
				return failure("version_unresolved", `${executable} --version failed: ${message$1(cause)}. ${KUNA_VERSION_PROBE_REMEDIATION}`, {
					command,
					executable,
					exit_code: null,
					signal: null,
					cleanup_incomplete: cleanupIncomplete,
					deadline_ms: deadline
				});
			}
			const probeOutput = versionProbeOutput(snapshot);
			if (probeOutput.truncated) return failure("version_unresolved", `${executable} --version output was incomplete. ${KUNA_VERSION_PROBE_REMEDIATION}`, {
				command,
				executable,
				deadline_ms: deadline,
				output_truncated: true,
				stdout: probeOutput.stdout.slice(0, 256)
			});
			const version = VERSION_LINE.exec(probeOutput.stdout)?.[1];
			if (version === undefined) return failure("version_unresolved", `${executable} --version printed no recognizable Kuna version. ${KUNA_VERSION_PROBE_REMEDIATION}`, {
				command,
				executable,
				stdout: probeOutput.stdout.slice(0, 256)
			});
			let fingerprint;
			let script;
			const observed = {
				phase: "fingerprint",
				beforeProbeFingerprint,
				probe: {
					deadlineMs: deadline,
					output: probeOutput
				}
			};
			try {
				({fingerprint, script} = await options.resourceScope.run(async () => {
					observed.phase = "identity";
					await assertArtifactCommandPath({
						invocationPath: command,
						resolvedPath: executable
					}, "kuna:installation");
					const observation = await observeStableFile(command, {
						...options.signal === undefined ? {} : { signal: options.signal },
						retainFailedClose: (owner) => options.resourceScope.retain(owner, command)
					});
					const fingerprint = {
						sha256: observation.sha256,
						bytes: observation.bytes
					};
					const script = observation.prefix.length === 2 && observation.prefix.toString("latin1") === "#!";
					observed.completedHash = fingerprint;
					observed.script = script;
					assertRegularFileActive(options.signal);
					return {
						fingerprint,
						script
					};
				}));
			} catch (cause) {
				if (cause instanceof ArtifactReaderFailure) throw cause;
				if (recordPartialInstallationFileOperation(cause, {
					command,
					executable,
					version,
					observed
				})) {
					throw cause;
				}
				return failure("executable_missing", `Cannot observe ${executable} after its --version probe: ${message$1(stableFileHashCause(cause))}`, {
					command,
					executable,
					version,
					verified: version === KUNA_VERIFIED_VERSION,
					identity_observation_phase: "post_probe",
					identity_observation_failure: message$1(stableFileHashCause(cause)),
					before_probe_sha256: beforeProbeFingerprint.sha256,
					before_probe_bytes: beforeProbeFingerprint.bytes,
					deadline_ms: deadline,
					...versionProbeOutputDiagnostics(probeOutput)
				});
			}
			if (beforeProbeFingerprint.sha256 !== fingerprint.sha256 || beforeProbeFingerprint.bytes !== fingerprint.bytes) return failure("version_unresolved", `${executable} changed during the --version probe. ${KUNA_VERSION_PROBE_REMEDIATION}`, {
				command,
				executable,
				version,
				verified: version === KUNA_VERIFIED_VERSION,
				installation_identity_changed: true,
				before_sha256: beforeProbeFingerprint.sha256,
				before_bytes: beforeProbeFingerprint.bytes,
				after_sha256: fingerprint.sha256,
				after_bytes: fingerprint.bytes,
				deadline_ms: deadline,
				...versionProbeOutputDiagnostics(probeOutput)
			});
			return ok({
				configuration: configuration.value,
				executable,
				version,
				verified: version === KUNA_VERIFIED_VERSION,
				...fingerprint,
				script
			});
		};
	})))();
}

//#endregion
//#region dist/kuna/KunaCommand.js
var KUNA_INVENTORY_OUTPUT_BYTES, message, kunaFileCleanupError, kunaRetainedResourceCleanupError, verifiedExecutables, verifyExecutable, runKunaCommand, copyAndHash, commandFailure;
function init_KunaCommand() {
	return (init_KunaCommand = __esmMin((() => {
		init_analysisErrorBase();
		init_analysisErrorCleanup();
		init_analysisErrorCore();
		init_providerAdapterError();
		init_providerCleanupError();
		init_ArtifactFileOperation();
		init_ArtifactReader();
		init_OwnedCommand();
		init_StableFileHash();
		init_ArtifactCommandPath();
		init_OwnedRegularFile();
		init_KunaInstallation();
		init_KunaRelease();
		KUNA_INVENTORY_OUTPUT_BYTES = 128 * 1024 * 1024;
		message = (cause) => cause instanceof Error ? cause.message : String(cause);
		kunaFileCleanupError = (failure, operation) => {
			const diagnostics = kunaInstallationFailureDiagnostics(failure);
			const cancellation = regularFileCancellation(failure);
			if (cancellation !== undefined) return new AnalysisCancelledError(operation, {
				cause: cancellation.reason,
				diagnostics,
				cleanup: {
					reason: message(failure.cleanupCause),
					resources: [failure.path]
				}
			});
			const cleanup = new ProviderCleanupError(KUNA_PROVIDER_ID, [failure.path], {
				reason: message(failure.cleanupCause),
				...diagnostics
			}, {
				cause: failure,
				operation
			});
			if (failure.outcome.kind === "completed") return cleanup;
			const primaryCause = failure.outcome.cause;
			const primary = primaryCause instanceof AnalysisError ? primaryCause : new ProviderAdapterError(KUNA_PROVIDER_ID, operation, {
				cause: primaryCause,
				diagnostics,
				userMessage: `Kuna ${operation} failed: ${message(primaryCause)}`
			});
			return analysisErrorWithCleanupFailure(primary, cleanup, operation);
		};
		kunaRetainedResourceCleanupError = (cause, operation) => {
			if (!(cause instanceof ArtifactReaderFailure) || cause.cleanupLeases === undefined || cause.cleanupLeases.length === 0) return undefined;
			const cleanup = new ProviderCleanupError(KUNA_PROVIDER_ID, cause.cleanup?.resources ?? [], { reason: message(cause) }, {
				cause,
				operation
			});
			bindArtifactFileCleanup(cause, cleanup);
			return cleanup;
		};
		verifiedExecutables = new Map();
		verifyExecutable = async (installation, signal, operation, retainFailedFileClose) => {
			const invocationPath = installation.configuration.command;
			await assertArtifactCommandPath({
				invocationPath,
				resolvedPath: installation.executable
			}, operation);
			const status = await stat(invocationPath, { bigint: true });
			const identity = [
				status.dev,
				status.ino,
				status.size,
				status.mtimeNs,
				status.ctimeNs
			].join(":");
			const known = verifiedExecutables.get(invocationPath);
			let sha256 = known?.identity === identity ? known.sha256 : undefined;
			if (sha256 === undefined) {
				sha256 = (await hashStableFile(invocationPath, {
					signal,
					retainFailedClose: (owner) => retainFailedFileClose(owner, invocationPath)
				})).sha256;
				verifiedExecutables.set(invocationPath, {
					identity,
					sha256
				});
			}
			return sha256 === installation.sha256 ? undefined : sha256;
		};
		runKunaCommand = async (request) => {
			const { installation } = request;
			try {
				const changed = await verifyExecutable(installation, request.signal, request.operation, request.retainFailedFileClose);
				if (changed !== undefined) return {
					kind: "failed",
					error: new ProviderAdapterError(KUNA_PROVIDER_ID, request.operation, {
						userMessage: `${installation.executable} changed after this target was opened; reopen the target so REA probes the current Kuna executable.`,
						diagnostics: {
							expected_sha256: installation.sha256,
							observed_sha256: changed
						}
					})
				};
			} catch (cause) {
				if (cause instanceof RegularFileCleanupFailure) {
					return {
						kind: "failed",
						error: kunaFileCleanupError(cause, request.operation),
						fileCleanupFailure: cause
					};
				}
				const cancellation = regularFileCancellation(cause);
				return {
					kind: "failed",
					error: cause instanceof AnalysisError ? cause : cancellation !== undefined ? new AnalysisCancelledError(request.operation, { cause: cancellation.reason }) : new ProviderAdapterError(KUNA_PROVIDER_ID, request.operation, {
						cause,
						userMessage: `Cannot verify ${installation.executable}: ${message(cause)}`
					})
				};
			}
			try {
				const snapshot = await runOwnedCommand({
					command: installation.configuration.command,
					arguments: request.arguments,
					runId: `rea-kuna-${randomUUID()}`,
					...installation.script ? { expectedCommand: null } : {},
					cwd: request.workspace,
					hostEnvironment: kunaChildEnvironment(installation.configuration),
					env: { TMPDIR: request.workspace }
				}, {
					timeoutMs: Math.max(1, request.timeoutMs),
					diagnosticBytes: request.outputBytes,
					...request.stdout === undefined ? {} : { stdout: request.stdout }
				}, {
					signal: request.signal,
					...request.launcher === undefined ? {} : { launcher: request.launcher }
				});
				return {
					kind: "ok",
					snapshot
				};
			} catch (cause) {
				return commandFailure(cause, request);
			}
		};
		copyAndHash = async (source, destination, signal) => {
			const hash = createHash("sha256");
			await pipeline(createReadStream(source), new Transform({ transform(chunk, _encoding, callback) {
				hash.update(chunk);
				callback(null, chunk);
			} }), createWriteStream(destination, {
				flags: "wx",
				mode: 384
			}), { signal });
			return hash.digest("hex");
		};
		commandFailure = (cause, request) => {
			const { operation } = request;
			const subcommand = request.arguments[0] ?? "";
			if (!(cause instanceof OwnedCommandFailure)) return {
				kind: "failed",
				error: new ProviderAdapterError(KUNA_PROVIDER_ID, operation, {
					cause,
					userMessage: `Cannot run ${request.installation.executable}: ${message(cause)}`
				})
			};
			const snapshot = cause.snapshot;
			const capturedOutput = snapshot === null ? undefined : {
				stdout: cause.reason === "output-limit" ? "" : snapshot.stdout.text.slice(-4096),
				stderr: snapshot.stderr.text,
				truncated: snapshot.diagnosticTruncated === true || snapshot.outputIncomplete === true || snapshot.stdout.text.length > 4096,
				exit_code: snapshot.exitCode ?? null,
				signal: snapshot.signal ?? null
			};
			const details = {
				cause,
				...capturedOutput === undefined ? {} : { capturedOutput }
			};
			let primary;
			if (cause.reason === "cancelled") primary = new AnalysisCancelledError(operation, {
				...details,
				cause: cause.cancellation?.reason
			});
			else if (cause.reason === "timeout") {
				const { setting, ms } = request.deadline;
				primary = new AnalysisTimeoutError(operation, ms, {
					...details,
					userMessage: `kuna ${subcommand} did not finish within ${setting} (${String(ms)} ms).`,
					remediationAction: `Raise ${setting} in the environment that starts REA, then restart REA; it reads Kuna settings when it starts.${subcommand === "decompile" ? " Within a session, pseudocode is also read from the project export once it finishes." : ""}`
				});
			} else if (cause.reason === "output-limit") primary = new AnalysisResourceConstraintError(operation, "memory", `kuna ${subcommand} wrote more than ${String(request.outputBytes)} bytes of output.`, { output_limit_bytes: request.outputBytes }, {
				...details,
				remediationAction: `REA buffers at most ${String(request.outputBytes)} bytes of kuna ${subcommand} output, so repeating this request for this target fails the same way. Use another provider for it.`
			});
			else {
				const exitCode = capturedOutput?.exit_code;
				primary = new ProviderAdapterError(KUNA_PROVIDER_ID, operation, {
					...details,
					userMessage: `kuna ${subcommand} failed${exitCode === undefined || exitCode === null ? "" : ` with exit code ${String(exitCode)}`}: ${capturedOutput?.stderr.trim().split("\n").at(-1) || cause.message}`
				});
			}
			if (cause.cleanupFailure !== null) return {
				kind: "retained",
				processResources: cause.resources,
				error: new ProviderCleanupError(KUNA_PROVIDER_ID, [...cause.resources, request.workspace], { reason: cause.cleanupFailure }, {
					...details,
					operation,
					cleanupPrimary: primary
				}),
				owner: cause.cleanupOwner
			};
			return {
				kind: "failed",
				error: primary
			};
		};
	})))();
}

//#endregion
//#region dist/kuna/KunaDoctor.js
var REGISTRATION_SETTINGS, inspectKunaProvider, installationFailure, cacheCheck, nearestDirectoryWritable, isMissing, entryAbsent, cacheRootWithoutTrailingSeparator;
function init_KunaDoctor() {
	return (init_KunaDoctor = __esmMin((() => {
		init_KunaConfiguration();
		init_OwnedRegularFile();
		init_KunaCommand();
		init_KunaInstallation();
		init_KunaRelease();
		REGISTRATION_SETTINGS = [
			"REA_KUNA_COMMAND",
			"REA_KUNA_CACHE_DIR",
			"REA_KUNA_CACHE_MAX_BYTES",
			"REA_KUNA_PROJECT_TIMEOUT_MS",
			"REA_KUNA_TIMEOUT_MS",
			"REA_KUNA_JOBS"
		];
		inspectKunaProvider = async (environment, platform = process.platform, options) => {
			const kunaResources = createKunaResourceScope(options.resourceScope);
			let installation;
			try {
				installation = await inspectKunaInstallation(environment, {
					platform,
					resourceScope: kunaResources.owner,
					...options.signal === undefined ? {} : { signal: options.signal }
				});
			} catch (cause) {
				const retainedCleanup = kunaRetainedResourceCleanupError(cause, "doctor");
				if (retainedCleanup !== undefined) return {
					id: KUNA_PROVIDER_ID,
					configured: environment.REA_KUNA_COMMAND !== undefined,
					available: false,
					providerVersion: null,
					registrationEnvironment: {},
					checks: [{
						name: "installation",
						ok: false,
						code: "cleanup_incomplete",
						detail: retainedCleanup.message,
						remediation: null,
						classification: "config_drift",
						details: {
							cleanup_incomplete: true,
							cleanup_resources: [...retainedCleanup.cleanupResources]
						}
					}]
				};
				if (!(cause instanceof RegularFileCleanupFailure)) {
					const cancellation = kunaResources.installationCancellationError(cause, "doctor");
					if (cancellation !== undefined) throw cancellation;
					throw cause;
				}
				return {
					id: KUNA_PROVIDER_ID,
					configured: environment.REA_KUNA_COMMAND !== undefined,
					available: false,
					providerVersion: null,
					registrationEnvironment: {},
					checks: [{
						name: "installation",
						ok: false,
						code: "cleanup_incomplete",
						detail: `Kuna installation inspection could not confirm file cleanup: ${cause instanceof Error ? cause.message : String(cause)}`,
						remediation: null,
						classification: "config_drift",
						details: {
							cleanup_incomplete: true,
							...kunaInstallationFailureDiagnostics(cause)
						}
					}]
				};
			}
			const configured = environment.REA_KUNA_COMMAND !== undefined && environment.REA_KUNA_COMMAND.length > 0;
			const base = {
				id: KUNA_PROVIDER_ID,
				configured,
				available: false,
				providerVersion: null,
				registrationEnvironment: {}
			};
			if (!installation.ok) {
				const check = installationFailure(installation.error, configured);
				const cleanupResources = kunaResources.cleanupResources;
				if (!kunaResources.hasPending) return {
					...base,
					checks: [check]
				};
				return {
					...base,
					checks: [{
						...check,
						code: "cleanup_incomplete",
						details: {
							...installation.error.diagnostics,
							cleanup_incomplete: true,
							...cleanupResources === undefined ? {} : { cleanup_resources: [...cleanupResources] }
						}
					}]
				};
			}
			const { value } = installation;
			const cache = await cacheCheck(environment, platform);
			return {
				id: KUNA_PROVIDER_ID,
				configured,
				available: cache.ok,
				providerVersion: value.version,
				registrationEnvironment: Object.fromEntries(REGISTRATION_SETTINGS.flatMap((name) => {
					const setting = environment[name];
					return setting === undefined ? [] : [[name, setting]];
				})),
				checks: [{
					name: "installation",
					ok: true,
					code: null,
					detail: `${value.executable} reports Kuna ${value.version} (sha256 ${value.sha256})${value.verified ? "." : `; REA verified ${KUNA_VERIFIED_VERSION}, so this release's project layout is unverified.`}`,
					remediation: null,
					classification: "config_drift",
					details: {
						executable: value.executable,
						version: value.version,
						verified_version: KUNA_VERIFIED_VERSION,
						sha256: value.sha256
					}
				}, cache]
			};
		};
		installationFailure = (failure, configured) => ({
			name: "installation",
			ok: false,
			code: failure.code,
			detail: failure.reason,
			remediation: failure.remediation ?? (failure.code === "unsupported_host" ? "Use Linux or macOS for the Kuna provider. Windows process-tree ownership for Kuna is not verified." : failure.code === "version_unresolved" ? "Run the selected executable with --version: it must exit promptly and print `kuna <major>.<minor>`." : KUNA_COMMAND_REMEDIATION),
			classification: failure.code === "unsupported_host" ? "unsupported_host" : configured ? "config_drift" : "missing_analysis_engine",
			details: failure.diagnostics
		});
		cacheCheck = async (environment, platform) => {
			const configuration = readKunaConfiguration(environment, platform);
			if (!configuration.ok) return {
				name: "cache",
				ok: false,
				code: configuration.error.code,
				detail: configuration.error.reason,
				remediation: KUNA_COMMAND_REMEDIATION,
				classification: "config_drift"
			};
			const { cacheRoot, cacheMaxBytes } = configuration.value;
			const details = {
				cache_root: cacheRoot,
				cache_max_bytes: cacheMaxBytes
			};
			const inspected = cacheRootWithoutTrailingSeparator(cacheRoot, platform);
			try {
				if (!(await stat(inspected)).isDirectory()) return {
					name: "cache",
					ok: false,
					code: "open_options_invalid",
					detail: `The Kuna cache root ${cacheRoot} exists but is not a directory.`,
					remediation: "Set REA_KUNA_CACHE_DIR to a directory REA may own, or remove the conflicting file.",
					classification: "config_drift",
					details
				};
				await access(inspected, constants.W_OK | constants.X_OK);
			} catch (cause) {
				if (isMissing(cause)) {
					const creatable = await nearestDirectoryWritable(inspected);
					return creatable.ok ? {
						name: "cache",
						ok: true,
						code: null,
						detail: `REA creates the Kuna project cache at ${cacheRoot} on first use.`,
						remediation: null,
						classification: "config_drift",
						details
					} : {
						name: "cache",
						ok: false,
						code: "open_options_invalid",
						detail: `REA cannot create the Kuna cache root ${cacheRoot}: ${creatable.reason}`,
						remediation: "Set REA_KUNA_CACHE_DIR to a directory the REA process user can create or write.",
						classification: "config_drift",
						details
					};
				}
				return {
					name: "cache",
					ok: false,
					code: "open_options_invalid",
					detail: `REA cannot write the Kuna cache root ${cacheRoot}: ${cause instanceof Error ? cause.message : String(cause)}`,
					remediation: "Set REA_KUNA_CACHE_DIR to a directory the REA process user can write.",
					classification: "config_drift",
					details
				};
			}
			return {
				name: "cache",
				ok: true,
				code: null,
				detail: `Kuna project exports are cached in ${cacheRoot} (at most ${String(cacheMaxBytes)} bytes).`,
				remediation: null,
				classification: "config_drift",
				details
			};
		};
		nearestDirectoryWritable = async (path) => {
			let candidate = path;
			for (;;) {
				try {
					if (!(await stat(candidate)).isDirectory()) return {
						ok: false,
						reason: `${candidate} is not a directory.`
					};
					await access(candidate, constants.W_OK | constants.X_OK);
					return { ok: true };
				} catch (cause) {
					const parent = dirname(candidate);
					const absent = isMissing(cause) ? await entryAbsent(candidate) : false;
					if (absent !== true || parent === candidate) return {
						ok: false,
						reason: typeof absent === "string" ? absent : `${candidate} is not writable: ${cause instanceof Error ? cause.message : String(cause)}`
					};
					candidate = parent;
				}
			}
		};
		isMissing = (cause) => cause instanceof Error && "code" in cause && cause.code === "ENOENT";
		entryAbsent = async (path) => {
			try {
				return (await lstat(path)).isSymbolicLink() ? `${path} is a symbolic link whose target does not exist.` : `${path} exists but cannot be resolved.`;
			} catch (cause) {
				return isMissing(cause) ? true : `${path} cannot be inspected: ${cause instanceof Error ? cause.message : String(cause)}`;
			}
		};
		cacheRootWithoutTrailingSeparator = (cacheRoot, platform) => {
			const pathApi = platform === "win32" ? win32 : posix;
			const root = pathApi.parse(cacheRoot).root;
			const separator = pathApi.sep.charCodeAt(0);
			let end = cacheRoot.length;
			while (end > root.length && cacheRoot.charCodeAt(end - 1) === separator) end -= 1;
			return end === cacheRoot.length ? cacheRoot : cacheRoot.slice(0, end);
		};
	})))();
}

//#endregion
//#region dist/hopper/LinuxPrivateDisplayDiagnostic.js
var LINUX_PRIVATE_DISPLAY_DIAGNOSTIC_PREFIX, diagnosticContextSchema, failureCodeSchema, diagnosticSchema, parseLinuxPrivateDisplayDiagnostic;
function init_LinuxPrivateDisplayDiagnostic() {
	return (init_LinuxPrivateDisplayDiagnostic = __esmMin((() => {
		init_hopperStartupFailure();
		init_safeJson();
		LINUX_PRIVATE_DISPLAY_DIAGNOSTIC_PREFIX = "REA_X11_DIAGNOSTIC=";
		diagnosticContextSchema = z.object({
			component: z.literal("hopper_private_display"),
			operation: z.enum(["probe", "launch"]),
			reason: z.string().regex(/^[a-z0-9_]+$/u),
			socket_directory: z.literal("/tmp/.X11-unix"),
			socket_directory_mode: z.string().regex(/^[0-7]{4}$/u).nullable(),
			mount_read_only: z.boolean().nullable(),
			effective_socket_directory_mode: z.string().regex(/^[0-7]{4}$/u).nullable(),
			effective_mount_read_only: z.boolean().nullable(),
			wsl: z.boolean(),
			strategy: z.enum([
				"direct",
				"user-mount-namespace",
				"unavailable"
			]),
			fallback_reason: z.string().regex(/^[a-z0-9_]+$/u).nullable(),
			xvfb_stderr_bytes: z.int().nonnegative().safe()
		});
		failureCodeSchema = z.string().transform((value, context) => {
			if (isHopperStartupFailureCode(value)) return value;
			context.addIssue({
				code: "custom",
				message: "Unknown startup failure code"
			});
			return z.NEVER;
		});
		diagnosticSchema = z.discriminatedUnion("status", [diagnosticContextSchema.extend({
			status: z.literal("ready"),
			failure_code: z.null()
		}).strict(), diagnosticContextSchema.extend({
			status: z.literal("error"),
			failure_code: failureCodeSchema
		}).strict()]);
		parseLinuxPrivateDisplayDiagnostic = (stderr) => {
			const records = stderr.split("\n").filter((line) => line.startsWith(LINUX_PRIVATE_DISPLAY_DIAGNOSTIC_PREFIX));
			if (records.length === 0) return {
				ok: false,
				reason: "diagnostic_missing"
			};
			if (records.length !== 1) return {
				ok: false,
				reason: "diagnostic_multiple"
			};
			const record = records[0];
			if (record === undefined) return {
				ok: false,
				reason: "diagnostic_missing"
			};
			const decoded = safeParseJson(record.slice(LINUX_PRIVATE_DISPLAY_DIAGNOSTIC_PREFIX.length));
			if (!decoded.ok) return {
				ok: false,
				reason: "diagnostic_malformed"
			};
			const parsed = diagnosticSchema.safeParse(decoded.value);
			if (!parsed.success) return {
				ok: false,
				reason: "diagnostic_malformed"
			};
			return {
				ok: true,
				value: parsed.data
			};
		};
	})))();
}

//#endregion
//#region dist/hopper/LinuxPrivateDisplayProbe.js
var PYTHON_PATH, UNSHARE_PATH, DEFAULT_PROBE_TIMEOUT_MS, isAborted, selectLinuxPrivateDisplayStrategy, runLinuxPrivateDisplayProbe, privateDisplayProbeCommand, evaluatedProbe, exitMatchesDiagnostic, syntheticDiagnostic, unavailable, emptyProcessResult, waitForProbeOutputClose;
function init_LinuxPrivateDisplayProbe() {
	return (init_LinuxPrivateDisplayProbe = __esmMin((() => {
		init_AnalysisCleanupLease();
		init_hopperStartupFailure();
		init_ProcessOwnership();
		init_ProviderProcess();
		init_LinuxPrivateDisplayDiagnostic();
		PYTHON_PATH = "/usr/bin/python3";
		UNSHARE_PATH = "/usr/bin/unshare";
		DEFAULT_PROBE_TIMEOUT_MS = 5e3;
		isAborted = (signal) => signal?.aborted === true;
		selectLinuxPrivateDisplayStrategy = async (options) => {
			const timeoutMs = options.timeoutMs ?? DEFAULT_PROBE_TIMEOUT_MS;
			const runner = options.runProbe ?? runLinuxPrivateDisplayProbe;
			const direct = await evaluatedProbe("direct", options, timeoutMs, runner);
			if (direct.ok) return direct;
			if (direct.diagnostic.failure_code !== "x11_socket_directory_unusable") return unavailable(direct.diagnostic, direct.cleanup);
			const isolated = await evaluatedProbe("user-mount-namespace", options, timeoutMs, runner);
			if (!isolated.ok) return unavailable({
				...direct.diagnostic,
				strategy: "unavailable",
				reason: "namespace_unavailable",
				fallback_reason: isolated.diagnostic.reason,
				effective_socket_directory_mode: isolated.diagnostic.effective_socket_directory_mode,
				effective_mount_read_only: isolated.diagnostic.effective_mount_read_only,
				xvfb_stderr_bytes: isolated.diagnostic.xvfb_stderr_bytes
			}, isolated.cleanup);
			return {
				ok: true,
				strategy: "user-mount-namespace",
				diagnostic: {
					...isolated.diagnostic,
					socket_directory_mode: direct.diagnostic.socket_directory_mode,
					mount_read_only: direct.diagnostic.mount_read_only,
					fallback_reason: null
				}
			};
		};
		runLinuxPrivateDisplayProbe = async (strategy, options) => {
			if (isAborted(options.signal)) return emptyProcessResult("cancelled");
			const command = privateDisplayProbeCommand(options.helperPath, strategy);
			let started;
			try {
				started = await spawnOwnedProviderProcess({
					command: command.command,
					arguments: command.arguments,
					runId: randomUUID(),
					expectedCommand: null,
					...options.environment === undefined ? {} : { hostEnvironment: options.environment },
					...options.signal === undefined ? {} : { signal: options.signal }
				});
			} catch (cause) {
				void cause;
				return emptyProcessResult(isAborted(options.signal) ? "cancelled" : "launch-failed");
			}
			const launch = {
				process: started.process,
				ownsProcessLifetime: true,
				cleanup: () => cleanupOwnedProcessGroup(started.ownership)
			};
			const supervisor = new ProviderProcessSupervisor(launch);
			const outcome = await waitForProbeOutputClose(supervisor, options.timeoutMs, options.signal);
			let cleanup = { status: "released" };
			const lease = new AnalysisCleanupLease(async () => {
				const stopped = await supervisor.stop();
				if (stopped.status === "incomplete") throw new Error(stopped.reason);
				if (stopped.status === "not-owned") throw new Error("Private-display probe ownership remains unresolved");
				supervisor.dispose();
			}, [`hopper-private-display-probe:${started.ownership.runId}`]);
			try {
				await lease.release();
			} catch (cause) {
				cleanup = {
					status: "pending",
					lease,
					reason: cause instanceof Error ? cause.message : String(cause)
				};
			}
			const snapshot = supervisor.snapshot();
			return {
				outcome: outcome === "exit" ? "exited" : outcome === "timeout" ? "timed-out" : "cancelled",
				exitCode: snapshot.exitCode,
				stderr: snapshot.stderr.text,
				stderrBytes: snapshot.stderr.bytes,
				cleanup
			};
		};
		privateDisplayProbeCommand = (helperPath, strategy) => strategy === "direct" ? {
			command: PYTHON_PATH,
			arguments: [
				helperPath,
				"--probe",
				"--strategy",
				"direct"
			]
		} : {
			command: UNSHARE_PATH,
			arguments: [
				"--user",
				"--map-root-user",
				"--mount",
				"--propagation",
				"private",
				PYTHON_PATH,
				helperPath,
				"--probe",
				"--strategy",
				"user-mount-namespace",
				"--mount-private-x11"
			]
		};
		evaluatedProbe = async (strategy, options, timeoutMs, runner) => {
			let processResult;
			try {
				processResult = await runner(strategy, {
					helperPath: options.helperPath,
					...options.environment === undefined ? {} : { environment: options.environment },
					timeoutMs,
					...options.signal === undefined ? {} : { signal: options.signal }
				});
			} catch (cause) {
				void cause;
				return {
					ok: false,
					diagnostic: syntheticDiagnostic(strategy, "probe_failed")
				};
			}
			const cleanup = processResult.cleanup.status === "pending" ? processResult.cleanup : undefined;
			const failed = (reason) => ({
				ok: false,
				diagnostic: syntheticDiagnostic(strategy, reason),
				...cleanup === undefined ? {} : { cleanup }
			});
			if (processResult.outcome === "cancelled") return failed("cancelled");
			if (processResult.outcome === "timed-out") return failed("probe_timeout");
			if (processResult.outcome === "launch-failed") return failed("probe_failed");
			if (cleanup !== undefined) return failed("cleanup_incomplete");
			const parsed = parseLinuxPrivateDisplayDiagnostic(processResult.stderr);
			if (!parsed.ok) return {
				ok: false,
				diagnostic: syntheticDiagnostic(strategy, parsed.reason)
			};
			const diagnostic = parsed.value;
			if (diagnostic.strategy !== strategy || diagnostic.operation !== "probe" || !exitMatchesDiagnostic(processResult.exitCode, diagnostic)) return {
				ok: false,
				diagnostic: syntheticDiagnostic(strategy, "diagnostic_malformed")
			};
			return diagnostic.status === "ready" ? {
				ok: true,
				strategy,
				diagnostic
			} : {
				ok: false,
				diagnostic
			};
		};
		exitMatchesDiagnostic = (exitCode, diagnostic) => diagnostic.status === "ready" ? exitCode === 0 : hopperStartupExitCode(diagnostic.failure_code) === exitCode;
		syntheticDiagnostic = (strategy, reason, failureCode = "private_display_unavailable") => ({
			component: "hopper_private_display",
			operation: "probe",
			status: "error",
			failure_code: failureCode,
			reason,
			socket_directory: "/tmp/.X11-unix",
			socket_directory_mode: null,
			mount_read_only: null,
			effective_socket_directory_mode: null,
			effective_mount_read_only: null,
			wsl: false,
			strategy,
			fallback_reason: null,
			xvfb_stderr_bytes: 0
		});
		unavailable = (diagnostic, cleanup) => ({
			ok: false,
			strategy: "unavailable",
			exitCode: hopperStartupExitCode(diagnostic.failure_code) ?? 70,
			diagnostic: {
				...diagnostic,
				strategy: "unavailable"
			},
			...cleanup === undefined ? {} : { cleanup }
		});
		emptyProcessResult = (outcome) => ({
			outcome,
			exitCode: undefined,
			stderr: "",
			stderrBytes: 0,
			cleanup: { status: "released" }
		});
		waitForProbeOutputClose = async (supervisor, timeoutMs, signal) => {
			if (signal?.aborted === true) return "cancelled";
			const closed = await supervisor.waitForOutputClose(Math.max(1, timeoutMs), signal);
			return closed ? "exit" : isAborted(signal) ? "cancelled" : "timeout";
		};
	})))();
}

//#endregion
//#region dist/doctorRuntime.js
var createSystemDoctorHost, HOPPER_DEMO_HELPER_PATH, inspectLinuxHopperDemoRuntime;
function init_doctorRuntime() {
	return (init_doctorRuntime = __esmMin((() => {
		init_Doctor();
		init_JadxDoctor();
		init_GhidraDoctor();
		init_IdaDoctor();
		init_KunaDoctor();
		init_IdaConfiguration();
		init_LinuxPrivateDisplayProbe();
		init_result();
		init_analysisErrorCore();
		init_providerCleanupError();
		init_AnalysisCleanupLease();
		init_LinuxHopperPython();
		createSystemDoctorHost = (environment = process.env, signal) => {
			const registrationReads = new WeakMap();
			const readRegistration = (path, resourceScope, inspectionSignal) => {
				let byPath = registrationReads.get(resourceScope);
				if (byPath === undefined) {
					byPath = new Map();
					registrationReads.set(resourceScope, byPath);
				}
				let registration = byPath.get(path);
				if (registration === undefined) {
					registration = readIdaConfiguration(path, {
						resourceScope,
						signal: inspectionSignal
					});
					byPath.set(path, registration);
				}
				return registration;
			};
			return systemDoctorHost({
				environment,
				...signal === undefined ? {} : { signal },
				resolveProviderRequestBudget: async (analysisProvider, registrationEnvironment, resourceScope, inspectionSignal) => {
					if (analysisProvider !== "ida" && analysisProvider !== "auto") return ok(undefined);
					const path = registrationEnvironment.REA_IDA_MCP_CONFIG;
					if (path === undefined) return ok(undefined);
					const registration = await readRegistration(path, resourceScope, inspectionSignal);
					if (registration.ok) return ok(registration.value.timeoutMs);
					return analysisProvider === "ida" ? registration : ok(undefined);
				},
				providerInspections: async (resourceScope, inspectionSignal) => [
					await inspectSystemGhidraProvider(environment, resourceScope, inspectionSignal),
					await inspectIdaRegistration(environment.REA_IDA_MCP_CONFIG, resourceScope, inspectionSignal, environment.REA_IDA_MCP_CONFIG === undefined ? undefined : readRegistration(environment.REA_IDA_MCP_CONFIG, resourceScope, inspectionSignal)),
					await inspectJadxProvider(environment, resourceScope, inspectionSignal),
					await inspectKunaProvider(environment, process.platform, {
						resourceScope,
						signal: inspectionSignal
					})
				],
				linuxDemoRuntimeCheck: (resourceScope, inspectionSignal) => inspectLinuxHopperDemoRuntime(environment, resourceScope, inspectionSignal)
			});
		};
		HOPPER_DEMO_HELPER_PATH = fileURLToPath(new URL("../scripts/hopper-demo-x11.py", new URL("../doctorRuntime.js", import.meta.url).href));
		inspectLinuxHopperDemoRuntime = async (environment, resourceScope, signal) => {
			const selection = await selectLinuxPrivateDisplayStrategy({
				helperPath: HOPPER_DEMO_HELPER_PATH,
				environment,
				...signal === undefined ? {} : { signal }
			});
			if (!selection.ok && selection.cleanup !== undefined) {
				const { lease, reason } = selection.cleanup;
				resourceScope.retain({
					close: () => lease.release(),
					get cleanupResources() {
						return lease.cleanupResources;
					}
				}, "hopper-private-display-probe");
				const cleanup = {
					reason,
					resources: [...lease.cleanupResources ?? ["hopper-private-display-probe"]]
				};
				const diagnostics = { hopper_demo_runtime: { private_display: { ...selection.diagnostic } } };
				const failure = signal?.aborted === true ? new AnalysisCancelledError("doctor", {
					cause: signal.reason,
					cleanup,
					diagnostics
				}) : new ProviderCleanupError("hopper", cleanup.resources, {
					reason,
					...diagnostics
				}, { operation: "doctor" });
				new AnalysisCleanupLeaseGroup(failure, [lease]);
				throw failure;
			}
			if (signal?.aborted === true) throw new AnalysisCancelledError("doctor", {
				cause: signal.reason,
				diagnostics: { hopper_demo_runtime: { private_display: { ...selection.diagnostic } } }
			});
			const python = await inspectLinuxHopperPythonRuntime(environment, signal);
			const pythonFailure = !python.ok ? python.error : python.value.library.status !== "loadable" ? linuxHopperPythonUnavailable(python.value.library) : undefined;
			const pythonDiagnostic = {
				scope: "system_interpreter",
				hopper_interpreter: "unknown",
				...python.ok ? {
					status: "observed",
					...python.value
				} : {
					status: "unknown",
					reason: python.error.reason,
					message: python.error.message
				}
			};
			const value = selection.diagnostic;
			const detail = [
				`strategy=${selection.strategy}`,
				`socket_directory=${value.socket_directory}`,
				`mode=${value.socket_directory_mode ?? "unknown"}`,
				`mount_read_only=${String(value.mount_read_only)}`,
				`effective_mode=${value.effective_socket_directory_mode ?? "unknown"}`,
				`effective_mount_read_only=${String(value.effective_mount_read_only)}`,
				`wsl=${String(value.wsl)}`,
				`system_python=${python.ok ? python.value.library.status : "unknown"}`
			].join("; ");
			const details = {
				private_display: { ...value },
				embedded_python: pythonDiagnostic
			};
			if (!python.ok && python.error.reason === "cancelled") throw new AnalysisCancelledError("doctor", {
				cause: python.error.cause,
				diagnostics: { hopper_demo_runtime: details }
			});
			if (selection.ok && pythonFailure === undefined) return {
				name: "hopper-demo-runtime",
				ok: true,
				classification: "healthy",
				detail,
				details
			};
			const missingDependency = value.failure_code === "runtime_dependency_unavailable" || value.failure_code === "x11_authorization_failed" || python.ok && python.value.library.status === "unavailable";
			const pythonRemediation = pythonFailure === undefined ? undefined : pythonFailure.reason === "runtime_unavailable" ? pythonFailure.message + " On a supported system run rea setup --install-hopper, then rerun rea doctor --provider hopper. This checks the system interpreter; a custom Hopper Python interpreter needs its own matching shared runtime." : pythonFailure.reason === "configuration_unknown" ? pythonFailure.message + " Inspect this interpreter's shared-runtime configuration, then rerun rea doctor --provider hopper." : pythonFailure.message + " Retry rea doctor --provider hopper and inspect /usr/bin/python3 if its runtime remains unknown.";
			const displayRemediation = selection.ok ? undefined : value.failure_code === "x11_socket_directory_unusable" ? "Enable unprivileged user and mount namespaces, or provide a writable mode-1777 /tmp/.X11-unix directory. Do not mutate the current host mount with sudo; then rerun rea doctor --provider hopper." : value.failure_code === "runtime_dependency_unavailable" || value.failure_code === "x11_authorization_failed" ? "Install Xvfb, xauth, Python 3, libX11, and libXtst, then rerun rea doctor --provider hopper." : "Inspect the private-display diagnostic, correct the reported local condition, and rerun rea doctor --provider hopper.";
			return {
				name: "hopper-demo-runtime",
				ok: false,
				classification: missingDependency ? "missing_dependency" : selection.ok ? "unknown" : "config_drift",
				detail,
				details,
				remediation: [pythonRemediation, displayRemediation].filter((message) => message !== undefined).join(" ")
			};
		};
	})))();
}

//#endregion
init_doctorRuntime();
export { createSystemDoctorHost };