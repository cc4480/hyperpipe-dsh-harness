import { __esmMin, __exportAll } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisAccessDeniedError, AnalysisArtifactChangedError, AnalysisCancelledError, AnalysisCapabilityUnavailableError, AnalysisError, AnalysisInputError, AnalysisOutputError, AnalysisProtocolError, AnalysisResourceConstraintError, AnalysisTimeoutError, AnalysisUnsupportedTargetError, err, init_analysisErrorBase, init_analysisErrorCore, init_result, ok, primaryAnalysisError, resourceConstraintRecovery } from "./analysisErrorCore-9vg61-rw.js";
import { AnalysisCleanupLease, ArtifactReaderFailure, ArtifactResourceScope, NonRegularFileReadError, RegularFileChangedError, RegularFileCleanupFailure, RegularFileOperationCancelled, assertRegularFileActive, init_AnalysisCleanupLease, init_ArtifactReader, init_ArtifactResourceScope, init_OwnedRegularFile, init_RegularFile, regularFileCancellation, sameRegularFileState } from "./ArtifactResourceScope-4VmB4j-R.js";
import { init_BoundedFileBytes, readBoundedFileBytes } from "./BoundedFileBytes-DNoM_zCF.js";
import { ConfigurationError, NoBinaryOpenError, fixedAllowanceOptions, init_configurationErrors, init_fixedAllowanceRemediation } from "./configurationErrors-Bko07jGO.js";
import { bindRegularFileCleanup, init_RegularFileRead, withRegularFileCompletion } from "./RegularFileRead-BJjoEO6p.js";
import { DEFAULT_GHIDRA_STARTUP_TIMEOUT_MS, analysisInputErrorFromIssues, analysisProviderIdSchema, analysisProviderSelectorSchema, analysisSettingLimit, availableFunctionBodySchema, availableNativeApiBoundarySchema, availableNativeValueFlowSchema, availableReferenceKindSchema, evidenceBundleForTarget, functionBodyEntryAgrees, functionDossierSchema, functionInstructionWindowSchema, init_analysisResourceLimits, init_analysisSettingDefinitions, init_evidenceBundle, init_functionBody, init_functionDossier, init_inputIssueProjection, init_jsonRecord, init_jsonStringByteLength, init_jsonValueByteLength, init_managedArtifact, init_nativeAddress, init_nativeApiBoundary, init_nativeReference, init_nativeSymbol, init_nativeValueFlow, init_procedureInfo, init_providerSelection, init_swiftStringLiteral, jsonRecordSchema, jsonStringByteLength, jsonValueByteLength, managedArtifactInspectionSchema, managedMemberInspectionSchema, managedNativeBoundaryInspectionSchema, nativeAddressCoordinateInputSchema, nativeAddressObservationSchema, nativePcodeOperationSchema, nativeSymbolMetadataSchema, nativeVarnodeSchema, procedureIdentitySchema, procedureInfoSchema, projectInputIssues, swiftLargeStringLiteralOmissionSchema, swiftLargeStringLiteralSchema, swiftSmallStringLiteralOmissionSchema, swiftSmallStringLiteralSchema, unavailableNativeApiBoundarySchema, unavailableNativeValueFlowSchema, unresolvedCallSchema } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { compareUnicodeCodePoints, init_unicodeCodePointOrder } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { init_nativeMatchingAllowance, parseNativeMatchingAllowance } from "./nativeMatchingAllowance-C3gzP9Hy.js";
import { analysisProfileSchema, analysisProfilesEqual, artifactTargetSelectedPath, createAnalysisProfile, createEvidence, digestCanonicalValue, init_analysisProfile, init_binaryTargetTypes, init_canonicalDigest, init_evidence, init_relationshipCoverage, isElfMetadataArchitecture, isMachOFormat, relationshipCoverageSchema } from "./evidence-2hD2u_3t.js";
import { init_jsonValue, jsonObjectSchema, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { AnalysisSnapshotMismatchError, EvidenceIntegrityError, init_evidenceErrors } from "./evidenceErrors-KDTmlFA4.js";
import { ProviderAdapterError, ProviderSelectionError, bufferedJsonParts, init_analysisErrorProjection, init_jsonSerialization, init_providerAdapterError, init_providerOperationHealth, init_providerSelectionError, projectAnalysisError, providerRetryAction } from "./jsonLines-BlurkU3b.js";
import { analysisErrorWithCleanupFailure, init_analysisErrorCleanup } from "./analysisErrorCleanup-DPdg_BmF.js";
import { appendCallerPath, init_callerPath } from "./callerPath-DHbDi-k2.js";
import { MAX_BYTE_SEARCH_MATCHES, analysisSearchPredicate, analysisSearchQuerySchema, bytePatternFields, byteSearchResultSchema, init_analysisSearch, init_bytePattern, init_nativeByteRead, init_nativeLoadImage, init_nativeMetadataRecovery, init_nativeSearch, literalSubstringPredicate, nativeByteReadSchema, nativeLoadImageObservationSchema, nativeLoadImagePartialObservationSchema, nativeLoadImageSchema, nativeMetadataRecoverySummarySchema, nativeSearchFields, normalizeNativeLoadImageObservation, validateBytePattern } from "./pngHeader-BES9fmIF.js";
import { combineFunctionRelationshipCoverage, init_dosCom, init_functionCallCoverage, validateDosComLength } from "./dosCom-DqZYG2tJ.js";
import { init_JsonFiles, readJsonObjectMembersFile, writeTextFile } from "./JsonFiles-Dog-ruw4.js";
import { artifactFileCancellationCause, artifactFilePrimaryFacts, assertArtifactReadActive, bindArtifactFileCleanup, init_ArtifactFileOperation, mapArtifactFileFailure, withArtifactFileHandle, withArtifactRegularFile } from "./ArtifactFileOperation-wVMaLUwa.js";
import { ProviderCleanupError, dosMzDeclaredImageByteLength, init_dosMz, init_peCoffHeader, init_peOptionalHeader, init_providerCleanupError, observeMzWindowsHeader, parseDeclaredMzHeaderEvidence, readDosMzDeclarations, readPeCoffHeader, readPeOptionalHeaderDirectory, readPeOptionalHeaderFixedFields, withMzWindowsHeaderSignature } from "./machoLoadCommands-D6Nqd4u1.js";
import { fileSnapshotPartialObservationSchema, init_fileSnapshotObservation, init_readArtifactFileChunks, readArtifactFileChunks } from "./readArtifactFileChunks-BYEJ76Td.js";
import { ARTIFACT_GRAPH_PROVIDER, MANAGED_STATIC_PROVIDER, init_investigationProviders } from "./investigationProviders-D99iB-K4.js";
import { createAnalysisExecutionEvidence, init_analysisObservation } from "./analysisObservation-BOuB34iq.js";
import { createAnalysisExecution, init_AnalysisProvider } from "./AnalysisProvider-MGe0qnSR.js";
import { init_asarHeaderAdmission, init_snapshotEnvironment, parseAsarHeaderAdmission, snapshotEnvironment } from "./asarHeaderAdmission-BxlkPIbH.js";
import { DEFAULT_BRIDGE_MAX_REQUEST, DEFAULT_REGEX_MATCHING_DEADLINE, DEFAULT_REGEX_WORKER_HEAP_REQUEST, REGEX_MATCHING_DEADLINE_SETTING, REGEX_WORKER_HEAP_REQUEST_SETTING, bridgeRequestOversizeError, ghidraProgramNameSchema, init_bridgeMaxRequestBytes, init_ghidraDisabledAnalyzers, init_ghidraExistingProject, init_regexMatchingDeadline, init_regexWorkerHeapRequest, regexMatchingDeadlineRecovery, regexWorkerHeapRequestRecovery } from "./regexWorkerHeapRequest-IkmrN4JW.js";
import { init_captureDecoderHeap, resolveCaptureDecoderHeap } from "./captureDecoderHeap-BrpMgyUY.js";
import { ABORTED, ExecFileOutputCancelledError, ProviderStartupDeadline, execFileFailureCapturedOutput, execFileOutput, execFileOutputFailure, init_AbortablePromise, init_ExecFileOutput, init_ProviderDeadline, waitForAbortable } from "./AbortablePromise-Bg1tBAev.js";
import { PrivateRuntimeRoot, WindowsSnapshotCancelledError, init_PrivateRuntimeRoot, init_WindowsAuthority, init_WindowsPrivateRuntime, inspectWindowsNativeReadiness, readWindowsPrivateRuntimeFile, windowsNativeCapabilities, windowsPrivateRuntime } from "./PrivateRuntimeRoot-B3pndHWi.js";
import { decodePeMachine, init_peMachine, init_peSectionHeader, readPeSectionHeader } from "./binaryTarget-B9w-jYgi.js";
import { DarwinProcessOwnershipInspectionError, ProviderProcessSupervisor, boundedUtf8Text, cleanupOwnedProcessGroup, init_DarwinProcessRunTokenReader, init_ProcessOwnership, init_ProcessOwnershipObservation, init_ProviderProcess, init_boundedUtf8Text, observeOwnedProcessLineage, spawnOwnedProviderProcess } from "./readFileHandleChunks-C2v9unXi.js";
import { McpHttpUtf8Error, PendingOperations, StructuredContentMcpClient, WindowsBatchCommandError, init_McpToolResult, init_PendingOperations, init_StructuredContentMcpClient, init_Utf8McpResponse, init_WindowsBatchCommand, mcpTextBlocks, mcpToolResultSchema, parseMcpJsonOrText, quoteWindowsBatchToken, validateMcpHttpResponse, windowsBatchCommand } from "./McpToolResult-BMF-Ot9c.js";
import { classifyBinaryTargetFilesystemFailure, init_AppBundleExecutable, init_BinaryTargetResolver, parseBinaryTarget, resolveAppBundleResourceRoot } from "./BinaryTargetResolver-5pgYYFMl.js";
import { init_logger, silentLogger } from "./logger-CYsWF45U.js";
import { decodeXmlPlistText, init_propertyListXmlText, init_xmlDocument, parseXmlDocument } from "./propertyListKeys-D0Vad3W5.js";
import { analysisClientFailureContext, analysisClientFailureForOperation, init_AnalysisClientFailure, init_ownedProcessAvailability, ownedProcessPrerequisiteAvailability } from "./ownedProcessAvailability-CG70x2ZR.js";
import { OwnedDirectoryHandle, init_OwnedDirectoryHandle } from "./OwnedDirectoryHandle-Cq1F1Ded.js";
import { STARTUP_OWNER_CLOSED, SharedStartupAttempt, init_SharedStartupAttempt } from "./SharedStartupAttempt-CrC1RYQH.js";
import { TOOL_CONTRACTS, init_toolContracts } from "./toolContracts-B_KFp-gJ.js";
import { ARTIFACT_ANALYSIS_OPERATIONS, createFunctionCoordinateContext, init_artifactToolContracts, init_functionCoordinateContext, init_managedMemberInstructionFacts, init_nativeDataType, init_nativeFunctionAnnotations, isManagedMemberReferenceInstruction, nativeDataTypeSchema, nativeFunctionAnnotationsInputSchema, nativeFunctionAnnotationsSchema } from "./artifactToolContracts-Cj6G1IHx.js";
import { init_nativeInstruction, nativeCallTargetsSchema, nativeInstructionSchema } from "./decompileDirectory-BIUTUIT-.js";
import { AnalysisSnapshotCache, BUNDLE_RESOURCE_OPERATIONS, EvidenceLedger, MANAGED_TOOL_CONTRACTS, closeAnalysisClient, hasOnlyProfilelessNativeDispatchEntries, init_AnalysisClientCleanup, init_AnalysisSnapshotCache, init_BundleResourceSession, init_EvidenceLedger, init_ProfilelessNativeWorkflowSnapshot, init_SessionProviderPolicy, init_WorkflowAnalysisProfile, init_analysisSnapshot, init_managedToolContracts, init_recordEvidenceSources, isProfilelessNativeDispatchSnapshot, isSnapshotCacheable, managedMembersInputSchema, managedTargetInputSchema, parsePreparedAnalysisSnapshot, prepareSnapshotEntry, profilelessNativeDispatchProfile, recordEvidenceSources, requiresNativeSourceAdmissionBeforeReplay, routeAllowsSnapshotReplay, routeProviderIdentity, serializeAnalysisSnapshot, snapshotMatchesBinding, snapshotMatchesTarget, snapshotTarget, workflowAnalysisProfile } from "./BundleResourceSession-ior5EqvJ.js";
import { binarySessionStatus, init_BinarySessionStatus } from "./BinarySessionStatus-DheEhHZI.js";
import { init_nativeSegments, projectBinaryOverview } from "./nativeSegments-DlgQOfvb.js";
import { analysisErrorWithCancellation, init_analysisErrorCancellation } from "./analysisErrorCancellation-5p-hSZ-Q.js";
import { IDA_COMPATIBILITY_PROFILES, IdaWorkspace, ghidraFileFailure, ghidraInstallationDiagnostics, ghidraJavaEnvironment, idaCompatibilityProfile, idaConfigurationError, idaFileDigest, idaRegistrationTimeoutGuidance, init_GhidraFileArtifacts, init_GhidraInstallation, init_GhidraJavaProperties, init_GhidraReleasePolicy, init_IdaConfiguration, init_IdaWorkspace, init_IdaWorkspaceReadiness, inspectGhidraInstallation, inspectIdaWorkspaceReadiness, parseGhidraJavaProperties, readGhidraProfileArtifact, readIdaConfiguration, sameIdaHostPath, unverifiedGhidraBuildLimitation, writeGhidraProfileArtifact } from "./IdaWorkspaceReadiness-De_7jtrM.js";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, isAbsolute, join, posix, relative, resolve, sep, win32 } from "node:path";
import { access, cp, lstat, mkdir, open, opendir, readFile, readdir, realpath, stat } from "node:fs/promises";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { setImmediate, setTimeout as setTimeout$1 } from "node:timers/promises";
import { ZodError, z } from "zod";
import { MIMEType, isDeepStrictEqual } from "node:util";
import { constants as constants$2 } from "node:buffer";
import { fileURLToPath } from "node:url";
import { ChildProcess } from "node:child_process";
import { Socket, createConnection } from "node:net";
import { ProtocolError, SdkError, SdkErrorCode, SdkHttpError, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { DEFAULT_INHERITED_ENV_VARS, StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { createScanner } from "jsonc-parser";
import writeFileAtomic from "write-file-atomic";
import { Worker } from "node:worker_threads";

//#region dist/config/runtimeAnalysisSettings.js
var runtimeAnalysisConfig, runtimeAsarHeaderAdmission, runtimeCaptureDecoderHeap, runtimeNativeMatchingAllowance;
function init_runtimeAnalysisSettings() {
	return (init_runtimeAnalysisSettings = __esmMin((() => {
		init_result();
		init_asarHeaderAdmission();
		init_captureDecoderHeap();
		init_nativeMatchingAllowance();
		runtimeAnalysisConfig = (config, read) => {
			if (read === undefined) return config;
			const deadline = config.regexMatchingDeadline;
			const heap = config.regexWorkerHeapRequest;
			return {
				...config,
				get ghidraStartupTimeoutMs() {
					return read().overrides["ghidra.startup_timeout_ms"] ?? config.ghidraStartupTimeoutMs;
				},
				get hopperStartupTimeoutMs() {
					return read().overrides["hopper.startup_timeout_ms"] ?? config.hopperStartupTimeoutMs;
				},
				get ghidraDecompileTimeoutSeconds() {
					const value = read().overrides["ghidra.decompile_timeout_seconds"];
					return value === undefined ? config.ghidraDecompileTimeoutSeconds : value === null ? undefined : value;
				},
				regexMatchingDeadline: {
					get deadlineMs() {
						return read().overrides["regex.matching_deadline_ms"] ?? deadline.deadlineMs;
					},
					get source() {
						return read().overrides["regex.matching_deadline_ms"] === undefined ? deadline.source : "runtime";
					}
				},
				regexWorkerHeapRequest: {
					get heapMiB() {
						return read().overrides["regex.worker_heap_request_mib"] ?? heap.heapMiB;
					},
					get source() {
						return read().overrides["regex.worker_heap_request_mib"] === undefined ? heap.source : "runtime";
					}
				}
			};
		};
		runtimeAsarHeaderAdmission = (environment, read) => {
			const parsed = parseAsarHeaderAdmission(environment.REA_ASAR_MAX_HEADER_BYTES);
			if (!parsed.ok) throw parsed.error;
			const baseline = parsed.value;
			return read === undefined ? baseline : {
				get maximumBytes() {
					return read().overrides["asar.max_header_bytes"] ?? baseline.maximumBytes;
				},
				get source() {
					return read().overrides["asar.max_header_bytes"] === undefined ? baseline.source : "runtime";
				}
			};
		};
		runtimeCaptureDecoderHeap = (environment, read) => {
			const baseline = resolveCaptureDecoderHeap(environment);
			return read === undefined ? baseline : {
				get oldGenerationMiB() {
					return read().overrides["capture.decoder_old_generation_mib"] ?? baseline.oldGenerationMiB;
				},
				get source() {
					return read().overrides["capture.decoder_old_generation_mib"] === undefined ? baseline.source : "runtime";
				}
			};
		};
		runtimeNativeMatchingAllowance = (environment, read) => () => {
			const override = read?.().overrides["native.matching_representation_bytes"];
			return override === undefined ? parseNativeMatchingAllowance(environment) : ok({
				maximumBytes: override,
				source: "runtime"
			});
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactProviderMetadata.js
var artifactCapabilities;
function init_ArtifactProviderMetadata() {
	return (init_ArtifactProviderMetadata = __esmMin((() => {
		init_investigationProviders();
		init_artifactToolContracts();
		artifactCapabilities = (platform = process.platform) => Object.freeze(ARTIFACT_ANALYSIS_OPERATIONS.map((operation) => {
			const common = {
				provider: ARTIFACT_GRAPH_PROVIDER,
				operation,
				effects: Object.freeze({
					mutatesArtifact: false,
					launchesProcess: operation !== "decode_interface_builder" && operation !== "inspect_keyed_archive" && operation !== "trace_dylib_resolution",
					mayShowUi: false,
					mayAccessNetwork: false,
					mayWriteFilesystem: operation === "extract_artifact" || operation === "inspect_artifact" || operation === "inventory_artifact",
					changesPermissions: false,
					requiresRoot: false
				}),
				limitations: Object.freeze(["DMG child inventory automatically uses a read-only native macOS mount; PKG remains root-hash-only.", "ASAR files discovered in filesystem-backed inventories are expanded without bulk extraction; other nested containers remain recorded only."])
			};
			return Object.freeze(operation === "inspect_asset_catalog" && platform !== "darwin" ? {
				...common,
				available: false,
				availabilityCode: "unsupported_host",
				reason: "Apple asset catalogs require macOS assetutil."
			} : {
				...common,
				available: true,
				reason: null
			});
		}));
	})))();
}

//#endregion
//#region dist/ghidra/GhidraDisabledAnalyzers.js
var GHIDRA_DISABLED_ANALYZER_REPORT_FORMAT, ghidraDisabledAnalyzerReportSchema, ghidraDisabledAnalyzerPreset, ghidraDisabledAnalyzerFailure, ghidraDisabledAnalyzerLimitations;
function init_GhidraDisabledAnalyzers() {
	return (init_GhidraDisabledAnalyzers = __esmMin((() => {
		init_ghidraDisabledAnalyzers();
		init_providerAdapterError();
		GHIDRA_DISABLED_ANALYZER_REPORT_FORMAT = "rea-ghidra-disabled-analyzers-v1";
		ghidraDisabledAnalyzerReportSchema = z.strictObject({
			format: z.literal(GHIDRA_DISABLED_ANALYZER_REPORT_FORMAT),
			analyzers: z.array(z.strictObject({
				name: z.string().min(1).max(120),
				status: z.enum(["disabled", "not_applicable"])
			})).min(1).max(32)
		});
		ghidraDisabledAnalyzerPreset = (entries) => `ghidra-default+disabled:${entries.join(",")}`;
		ghidraDisabledAnalyzerFailure = (committed, report, operation) => {
			if (committed === undefined && report === undefined) return undefined;
			const reason = committed === undefined ? "The Ghidra session reported REA_GHIDRA_DISABLED_ANALYZERS outcomes that the profile did not commit." : report === undefined ? "The Ghidra session did not report the outcome of the committed REA_GHIDRA_DISABLED_ANALYZERS." : report.analyzers.length !== committed.length || report.analyzers.some(({ name }, index) => name !== committed[index]) ? "The Ghidra session reported REA_GHIDRA_DISABLED_ANALYZERS outcomes for analyzers that differ from the committed profile." : undefined;
			return reason === undefined ? undefined : new ProviderAdapterError("ghidra", operation, { diagnostics: { reason } });
		};
		ghidraDisabledAnalyzerLimitations = (report) => report?.analyzers.some(({ status }) => status === "not_applicable") === true ? [`Applied analyzer preset: ${ghidraDisabledAnalyzerPreset(report.analyzers.map(({ name, status }) => status === "not_applicable" ? `${name}(n/a)` : name))}. Ghidra did not register the (n/a) analyzers for this program, so REA_GHIDRA_DISABLED_ANALYZERS had nothing to disable for them; the analysis profile still commits every configured name.`] : [];
	})))();
}

//#endregion
//#region dist/ghidra/GhidraMipsProfile.js
var MIPS_FP_ABI_SOFT, MIPS_ET_REL, MIPS_ET_EXEC, MIPS_ET_DYN, MIPS16_HEADER_ASE, MIPS_ARCH_1, MIPS_ARCH_32, MIPS_ARCH_32R2, isGhidraMips16SharedTarget, ghidraMipsLanguageOverride, hasLegacyMipsHeaderShape, ghidraMipsIncompleteDeclarationsReason, ghidraMipsGnuAttributesUnsupportedReason, ghidraMipsUnsupportedReason, isLegacyMipsAdmission, isMips1Header, isMips1LegacyAdmission, ghidraMips1Limitations, GHIDRA_MIPS_SOFT_FLOAT_STORAGE, isGhidraMipsSoftFloatTarget, ghidraMipsSoftFloatFailure, ghidraMipsSoftFloatLimitations, ghidraMipsRelocatableLimitations, ghidraMipsSharedLimitations, ghidraMipsProfileParameters, ghidraMipsProfileMismatchReason, ghidraPinnedMipsLanguage;
function init_GhidraMipsProfile() {
	return (init_GhidraMipsProfile = __esmMin((() => {
		MIPS_FP_ABI_SOFT = 3;
		MIPS_ET_REL = 1;
		MIPS_ET_EXEC = 2;
		MIPS_ET_DYN = 3;
		MIPS16_HEADER_ASE = 67108864;
		MIPS_ARCH_1 = 0;
		MIPS_ARCH_32 = 1342177280;
		MIPS_ARCH_32R2 = 1879048192;
		isGhidraMips16SharedTarget = (target) => target.kind === "executable" && target.architecture === "mips" && target.mips.type === MIPS_ET_DYN && (target.mips.flags & 251658240) === MIPS16_HEADER_ASE;
		ghidraMipsLanguageOverride = (target) => (isGhidraMips16SharedTarget(target) || hasLegacyMipsHeaderShape(target)) && ghidraMipsUnsupportedReason(target) === null && target.architecture === "mips" ? {
			languageId: `MIPS:${target.mips.byteOrder === "little" ? "LE" : "BE"}:32:default`,
			compilerSpecId: "default"
		} : undefined;
		hasLegacyMipsHeaderShape = (target) => {
			if (target.kind !== "executable" || target.architecture !== "mips" || target.format !== "elf" || target.mips === undefined) return false;
			const { flags, abiFlags, limitations } = target.mips;
			const arch = flags & 4026531840;
			return target.mips.elfClass === 32 && target.mips.type === MIPS_ET_EXEC && (arch === MIPS_ARCH_1 || arch === MIPS_ARCH_32 || arch === MIPS_ARCH_32R2) && (flags & 61440) === 0 && (flags & 32) === 0 && (flags & 64) === 0 && (flags & 256) === 0 && abiFlags === null && (limitations === undefined || limitations.length === 0);
		};
		ghidraMipsIncompleteDeclarationsReason = (metadata) => (metadata.limitations?.length ?? 0) > 0 ? ["MIPS ABI declaration inspection is incomplete; unsupported attributes or conflicting declaration sources may remain unknown.", ...metadata.limitations ?? []].join(" ") : null;
		ghidraMipsGnuAttributesUnsupportedReason = (metadata) => {
			const attributes = metadata.gnuAttributes;
			if (attributes === undefined) return "GNU MIPS ABI attribute inspection is unavailable; provider selection cannot treat it as absent.";
			if (attributes === null) return null;
			if (attributes.msa !== null && attributes.msa !== 0) return "The GNU MIPS MSA ABI attribute declares an unsupported or unknown vector argument ABI.";
			if (metadata.abiFlags === null && attributes.fpAbi !== null && attributes.fpAbi !== 0 && attributes.fpAbi !== 1 && attributes.fpAbi !== 5) return "Without a MIPS ABI flags record, the GNU floating-point ABI attribute must be absent, any, double-precision, or FPXX for the verified recordless lane.";
			return null;
		};
		ghidraMipsUnsupportedReason = (target) => {
			if (target.kind !== "executable" || target.architecture !== "mips") return null;
			const metadata = target.mips;
			if (target.format !== "elf" || metadata === undefined) return "MIPS analysis requires ELF header metadata; a family name alone does not select an ISA or ABI.";
			const shared = isGhidraMips16SharedTarget(target);
			if (metadata.elfClass !== 32) return "This Ghidra MIPS lane supports ELF32 only; MIPS64 and n64 remain unsupported.";
			const gnuAttributesReason = ghidraMipsGnuAttributesUnsupportedReason(metadata);
			if (gnuAttributesReason !== null) return gnuAttributesReason;
			if (metadata.type !== MIPS_ET_EXEC && metadata.type !== MIPS_ET_REL && !shared) return "This Ghidra MIPS lane supports ET_EXEC and ET_REL only; shared images and PSP PRX need separate load verification.";
			if ((metadata.flags & 251658240) !== 0 && !shared) return "MIPS16, microMIPS and other ASE encodings are outside this standard-instruction MIPS lane.";
			if ((metadata.flags & 16711680) !== 0) return "Machine-specific MIPS variants, including PSP Allegrex, need a separately supported processor profile.";
			const arch = metadata.flags & 4026531840;
			if (arch !== MIPS_ARCH_1 && arch !== MIPS_ARCH_32 && arch !== MIPS_ARCH_32R2) return "This Ghidra MIPS lane requires EF_MIPS_ARCH_32R2, or a recordless legacy EF_MIPS_ARCH_1 (MIPS-I) or EF_MIPS_ARCH_32 header; other ISA revisions need separate verification.";
			const recordlessShape = (metadata.flags & 61440) === 0 && (metadata.flags & 32) === 0 && metadata.abiFlags === null;
			if (recordlessShape) {
				if ((metadata.flags & 256) !== 0) return "EF_MIPS_32BITMODE declares code for a 64-bit processor in 32-bit mode; it is outside the recordless MIPS32 admission.";
				if ((metadata.flags & 64) !== 0) return "EF_MIPS_ABI_ON32 declares the n32 ABI; recordless headers carrying it are outside the recordless legacy admission.";
				if ((metadata.flags & 512) !== 0) return "EF_MIPS_FP64 requires separate verification of 64-bit floating-point register semantics in this Ghidra lane.";
				if ((metadata.flags & 1024) !== 0) return "EF_MIPS_NAN2008 requires separate verification of NaN encoding semantics in this Ghidra lane.";
				if (hasLegacyMipsHeaderShape(target)) return null;
				if (metadata.type !== MIPS_ET_EXEC) return "The recordless legacy admission covers ET_EXEC firmware images only; recordless relocatable objects need their own verified build, and the declared-ABI lane requires an ABI flags record.";
				return ["This recordless legacy admission requires a complete ABI-record inspection; ABI declarations in unavailable headers remain unknown.", ...metadata.limitations ?? []].join(" ");
			}
			if ((metadata.flags & 61440) !== 4096 || (metadata.flags & 32) !== 0) return "This Ghidra MIPS lane requires an explicit o32 ABI or a recordless legacy header with an unspecified ABI; n32, EABI and mixed declarations remain unsupported.";
			if (arch !== MIPS_ARCH_32R2) return "This Ghidra MIPS lane requires EF_MIPS_ARCH_32R2 for headers that declare an ABI; EF_MIPS_ARCH_1 (MIPS-I) and EF_MIPS_ARCH_32 headers are admitted only through the recordless legacy admission.";
			if ((metadata.flags & 512) !== 0) return "EF_MIPS_FP64 requires separate verification of 64-bit floating-point register semantics in this Ghidra lane.";
			if ((metadata.flags & 1024) !== 0) return "EF_MIPS_NAN2008 requires separate verification of NaN encoding semantics in this Ghidra lane.";
			if (shared) {
				if ((metadata.flags & 64) !== 0) return "EF_MIPS_ABI_ON32 declares an unverified ABI for the MIPS16 shared-image lane.";
				const load = metadata.sharedLoad;
				if (load === undefined || load.status !== "complete") return `MIPS16 shared images require complete dynamic relocation inspection. ${load?.reason ?? "The source declarations have not been inspected."}`;
				if (load.relocationTypes.some((type) => type !== 0 && type !== 3)) return "This MIPS16 shared-image lane verifies R_MIPS_NONE and R_MIPS_REL32 only; other dynamic relocation types require separate verification.";
				if (load.symbolRelativeCount !== 0) return "Symbol-bearing R_MIPS_REL32 is unsupported: Ghidra normalizes MIPS16 function addresses and can lose the source function-pointer mode tag. Symbol-index-zero REL32 is verified separately.";
			}
			const incomplete = ghidraMipsIncompleteDeclarationsReason(metadata);
			if (incomplete !== null) return incomplete;
			const abi = metadata.abiFlags;
			if (shared && abi === null && (metadata.limitations?.length ?? 0) === 0) return null;
			if (abi === undefined || abi === null) return ["This Ghidra MIPS lane requires an inspected ABI flags record; header flags alone do not establish the floating-point ABI.", ...metadata.limitations ?? []].join(" ");
			if (abi.version !== 0) return "This Ghidra MIPS lane requires ABI flags version 0; newer record semantics are unsupported.";
			if (abi.isaLevel !== 32 || abi.isaRevision !== 2) return "MIPS ABI flags must agree with the declared MIPS32r2 ISA.";
			if (abi.gprSize !== 1 || abi.cpr2Size !== 0) return "This Ghidra MIPS lane requires 32-bit GPRs and no CPR2; other register modes need separate verification.";
			const hardFloat = abi.cpr1Size === 1 && (abi.fpAbi === 1 || abi.fpAbi === 5);
			const softFloat = abi.cpr1Size === 0 && abi.fpAbi === MIPS_FP_ABI_SOFT;
			if (!hardFloat && !softFloat) return "This Ghidra MIPS lane admits double-precision or FPXX ABI declarations with 32-bit CPR1, or soft-float without CPR1; single-float, FP64 and unspecified modes need separate verification.";
			if (abi.isaExtension !== 0 || abi.ases !== (shared ? 1024 : 0)) return "MIPS ABI flags declare an ISA extension or ASE outside this profile's verified instruction declarations.";
			if ((abi.flags1 & ~1) !== 0 || abi.flags2 !== 0) return "MIPS ABI flags contain unsupported general flags.";
			return null;
		};
		isLegacyMipsAdmission = (target) => hasLegacyMipsHeaderShape(target) && ghidraMipsUnsupportedReason(target) === null;
		isMips1Header = (target) => target.architecture === "mips" && target.mips !== undefined && (target.mips.flags & 4026531840) === MIPS_ARCH_1;
		isMips1LegacyAdmission = (target) => isMips1Header(target) && isLegacyMipsAdmission(target);
		ghidraMips1Limitations = (target, importLanguage, providerPinned = false) => {
			if (!isMips1LegacyAdmission(target)) return [];
			const consequence = "conformance to the MIPS-I subset is not established from the header alone.";
			if (providerPinned) return [`The ELF header declares the MIPS-I ISA. REA pins the generic 32-bit MIPS language, which also decodes later MIPS32 instructions; ${consequence}`];
			return [importLanguage === undefined ? `The ELF header declares the MIPS-I ISA. No import language is committed to the profile, so the decoder's MIPS-I conformance is not established from the header alone.` : `The ELF header declares the MIPS-I ISA. REA imports it with the caller-selected ${importLanguage.languageId} language, which may decode instructions outside the MIPS-I subset; ${consequence}`];
		};
		GHIDRA_MIPS_SOFT_FLOAT_STORAGE = "o32-soft-float-prototype-v1";
		isGhidraMipsSoftFloatTarget = (target) => target.kind === "executable" && target.architecture === "mips" && target.mips?.abiFlags?.cpr1Size === 0 && target.mips.abiFlags.fpAbi === MIPS_FP_ABI_SOFT;
		ghidraMipsSoftFloatFailure = (expected, report) => expected === (report !== undefined) ? undefined : expected ? "The Ghidra session did not report the committed MIPS soft-float prototype." : "The Ghidra session reported MIPS soft-float storage that the profile did not commit.";
		ghidraMipsSoftFloatLimitations = (expected, report) => expected ? ["Soft-float o32: Ghidra's MIPS32 compiler specifications model hard-float o32 only. After analysis REA installs a program-specific `__rea_soft_float` prototype, derived from the default o32 model without its floating-point registers and rules, and assigns it to every function, external function and function-pointer definition whose declared types use float or double, so those values keep their types and use integer registers and stack slots.", ...report === undefined ? [] : [`Soft-float prototype outcome: ${report.functions} functions and ${report.definitions} function-pointer definitions use __rea_soft_float.`]] : [];
		ghidraMipsRelocatableLimitations = (target) => target.kind === "executable" && target.architecture === "mips" && target.mips?.type === MIPS_ET_REL ? ["Relocatable MIPS ELF: Ghidra assigns each allocated section an analysis address and applies the object's relocations there. Returned addresses are analysis coordinates, not the addresses a kernel or linker would choose at load time.", "Undefined symbols (for example kernel exports used by a module) are placed in Ghidra's EXTERNAL block; their definitions are outside this artifact. inspect_native_load_image reports each relocation with Ghidra's status; HI16 entries report PARTIAL because Ghidra applies them together with their paired LO16."] : [];
		ghidraMipsSharedLimitations = (target) => isGhidraMips16SharedTarget(target) && target.architecture === "mips" ? [
			"MIPS16 shared ELF: the endian-matched generic MIPS32 language uses the provider's per-address ISA_MODE context. The program language variant is not the instruction's encoding mode.",
			"Shared-image addresses are Ghidra analysis coordinates, not runtime addresses. The source bytes remain unchanged; inspect_native_load_image retains original relocation bytes, loaded memory bytes and provider relocation status. External GOT bindings remain unverified without their defining images.",
			...target.mips.abiFlags === null ? ["No MIPS ABI flags record was found in the completely examined declaration tables. The header declares o32 but does not establish the floating-point ABI; the default compiler specification does not verify floating-point argument or return storage."] : []
		] : [];
		ghidraMipsProfileParameters = (target, languageOverride) => {
			if (target.kind !== "executable" || target.architecture !== "mips" || target.mips === undefined) return {};
			const abi = target.mips.abiFlags;
			const legacy = isLegacyMipsAdmission(target);
			const language = ghidraMipsLanguageOverride(target);
			const pinnedLanguage = legacy && languageOverride === undefined && language !== undefined ? {
				language_id: language.languageId,
				compiler_spec_id: language.compilerSpecId ?? "default",
				language_selection: "provider-pinned-v1"
			} : {};
			return {
				mips_elf: {
					elf_class: target.mips.elfClass,
					byte_order: target.mips.byteOrder,
					type: target.mips.type,
					flags: target.mips.flags,
					...target.mips.limitations === undefined ? {} : { abi_flags_limitations: [...target.mips.limitations] },
					abi_flags: abi === undefined || abi === null ? null : {
						version: abi.version,
						isa_level: abi.isaLevel,
						isa_revision: abi.isaRevision,
						gpr_size: abi.gprSize,
						cpr1_size: abi.cpr1Size,
						cpr2_size: abi.cpr2Size,
						fp_abi: abi.fpAbi,
						isa_extension: abi.isaExtension,
						ases: abi.ases,
						flags1: abi.flags1,
						flags2: abi.flags2
					},
					...target.mips.gnuAttributes === undefined ? {} : { gnu_attributes: target.mips.gnuAttributes === null ? null : {
						fp_abi: target.mips.gnuAttributes.fpAbi,
						msa: target.mips.gnuAttributes.msa
					} },
					...target.mips.sharedLoad === undefined ? {} : { shared_load: target.mips.sharedLoad.status === "complete" ? {
						status: "complete",
						relocation_count: target.mips.sharedLoad.relocationCount,
						relocation_types: [...target.mips.sharedLoad.relocationTypes],
						symbol_relative_count: target.mips.sharedLoad.symbolRelativeCount
					} : {
						status: "unavailable",
						reason: target.mips.sharedLoad.reason
					} }
				},
				...isGhidraMipsSoftFloatTarget(target) ? { mips_soft_float_storage: GHIDRA_MIPS_SOFT_FLOAT_STORAGE } : {},
				instruction_context_evidence: "per-address-isa-mode-v1",
				mips_support_lane: legacy ? isMips1Header(target) ? "elf32-exec-mips1-legacy-pinned-v1" : "elf32-exec-arch32-legacy-pinned-v1" : isGhidraMips16SharedTarget(target) ? "elf32-dyn-o32-arch32r2-mips16-local-rel32-v1" : target.mips.type === MIPS_ET_REL ? "elf32-rel-o32-arch32r2-standard-v1" : "elf32-exec-o32-arch32r2-standard-v3",
				...legacy ? { mips_abi_basis: "inferred-o32-assumption-v1" } : {},
				...pinnedLanguage
			};
		};
		ghidraMipsProfileMismatchReason = (target, parameters) => {
			if (target.architecture !== "mips" || target.mips === undefined) return null;
			const expected = ghidraMipsProfileParameters(target);
			const pspLane = "psp-elf32-exec-eabi32-allegrex-v2";
			const committedLane = parameters.mips_support_lane;
			const expectedLane = committedLane === pspLane ? pspLane : expected.mips_support_lane;
			const expectedBasis = committedLane === pspLane ? undefined : expected.mips_abi_basis;
			if (expectedLane !== undefined && (committedLane !== expectedLane || parameters.mips_abi_basis !== expectedBasis)) return "The committed MIPS analysis lane was resolved for a different target; reopen the target to resolve a new profile.";
			if (expected.mips_elf !== undefined && !isDeepStrictEqual(parameters.mips_elf, expected.mips_elf)) return "The committed MIPS ELF metadata does not match the current target; reopen the target to resolve a new profile.";
			return null;
		};
		ghidraPinnedMipsLanguage = (parameters) => {
			if (parameters.language_selection !== "provider-pinned-v1") return undefined;
			const languageId = parameters.language_id;
			const compilerSpecId = parameters.compiler_spec_id;
			if (typeof languageId !== "string" || typeof compilerSpecId !== "string") return undefined;
			return compilerSpecId === "language-default" ? { languageId } : {
				languageId,
				compilerSpecId
			};
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraRiscvProfile.js
var EF_RISCV_RVC, EF_RISCV_FLOAT_ABI, EF_RISCV_FLOAT_ABI_DOUBLE, EF_RISCV_RVE, EF_RISCV_TSO, ET_REL, ET_EXEC, ET_DYN, EF_RISCV_DECLARED_BITS, riscvUnsupportedFloatAbi, ghidraRiscvUnsupportedReason, ghidraRiscvLanguageOverride, ghidraRiscvProfileParameters, ghidraRiscvLimitations;
function init_GhidraRiscvProfile() {
	return (init_GhidraRiscvProfile = __esmMin((() => {
		EF_RISCV_RVC = 1;
		EF_RISCV_FLOAT_ABI = 6;
		EF_RISCV_FLOAT_ABI_DOUBLE = 4;
		EF_RISCV_RVE = 8;
		EF_RISCV_TSO = 16;
		ET_REL = 1;
		ET_EXEC = 2;
		ET_DYN = 3;
		EF_RISCV_DECLARED_BITS = EF_RISCV_RVC | EF_RISCV_FLOAT_ABI;
		riscvUnsupportedFloatAbi = (abi) => abi === 0 ? "unspecified (soft-float convention)" : abi === 2 ? "single-float" : "quad-float";
		ghidraRiscvUnsupportedReason = (target) => {
			if (target.kind !== "executable" || target.architecture !== "riscv") return null;
			const metadata = target.riscv;
			if (target.format !== "elf") return "RISC-V analysis requires ELF header metadata; a family name alone does not select an ISA or ABI.";
			if (metadata.byteOrder !== "little") return "This Ghidra RISC-V lane supports little-endian images only; Ghidra 12.1.4 ships no big-endian RISC-V language.";
			if (metadata.elfClass !== 32 && metadata.elfClass !== 64) return "This Ghidra RISC-V lane requires ELF32 or ELF64; the class decides which generic language is pinned.";
			if ((metadata.flags & EF_RISCV_RVE) !== 0) return "EF_RISCV_RVE declares the embedded 15-register ABI, which needs its own processor specification and compiler verification.";
			if ((metadata.flags & EF_RISCV_TSO) !== 0) return "EF_RISCV_TSO declares the total-store-order memory model; this lane verifies the baseline model only.";
			if (metadata.type !== ET_EXEC) return `This Ghidra RISC-V lane supports fixed-address ET_EXEC only; ${metadata.type === ET_REL ? "relocatable" : metadata.type === ET_DYN ? "shared and position-independent" : `e_type ${metadata.type}`} images need separate load verification. ET_EXEC alone does not establish static linkage, which this lane does not inspect.`;
			const abi = metadata.flags & EF_RISCV_FLOAT_ABI;
			if (abi !== EF_RISCV_FLOAT_ABI_DOUBLE) return `This Ghidra RISC-V lane requires the EF_RISCV_FLOAT_ABI_DOUBLE declaration (${riscvUnsupportedFloatAbi(abi)} observed); the pinned generic language uses the double-float compiler specification.`;
			const unsupportedFlags = (metadata.flags & ~EF_RISCV_DECLARED_BITS) >>> 0;
			if (unsupportedFlags !== 0) return `RISC-V e_flags declares bits outside the verified lane (0x${unsupportedFlags.toString(16)}); reserved or newer declarations are not treated as compatible with this profile.`;
			return null;
		};
		ghidraRiscvLanguageOverride = (target) => target.kind === "executable" && target.architecture === "riscv" && ghidraRiscvUnsupportedReason(target) === null ? {
			languageId: `RISCV:LE:${target.riscv.elfClass}:default`,
			compilerSpecId: "gcc"
		} : undefined;
		ghidraRiscvProfileParameters = (target) => target.kind === "executable" && target.architecture === "riscv" && target.riscv !== undefined ? {
			riscv_elf: {
				elf_class: target.riscv.elfClass,
				byte_order: target.riscv.byteOrder,
				type: target.riscv.type,
				flags: target.riscv.flags,
				float_abi_double: (target.riscv.flags & EF_RISCV_FLOAT_ABI) === EF_RISCV_FLOAT_ABI_DOUBLE,
				rvc_declared: (target.riscv.flags & EF_RISCV_RVC) !== 0,
				rve_declared: (target.riscv.flags & EF_RISCV_RVE) !== 0,
				tso_declared: (target.riscv.flags & EF_RISCV_TSO) !== 0
			},
			riscv_support_lane: target.riscv.elfClass === 32 ? "elf32-exec-le-double-float-generic-v1" : "elf64-exec-le-double-float-generic-v1"
		} : {};
		ghidraRiscvLimitations = (target) => target.kind === "executable" && target.architecture === "riscv" ? [
			`RISC-V ELF: REA pins Ghidra's generic \`RISCV:LE:${target.riscv.elfClass}:default\` language with the \`gcc\` compiler specification instead of accepting the loader's header-based choice, which selects \`RISCV:LE:32:AndeStar_v5\` for ordinary RV32 images on Ghidra 12.1.4.`,
			"The pinned generic language models the double-float ABI declared by `e_flags`; the declaration is recorded as an ELF fact and is not evidence of the original compiler or of verified instruction semantics.",
			"Admission reads `e_type` only: a fixed-address ET_EXEC declaration does not establish static linkage, and program headers (`PT_INTERP`, dynamic dependencies) are not inspected by this lane."
		] : [];
	})))();
}

//#endregion
//#region dist/ghidra/GhidraPowerPcProfile.js
var GHIDRA_POWERPC_LANGUAGE, ghidraPowerPcUnsupportedReason, ghidraPowerPcLanguage, ghidraPowerPcProfileParameters;
function init_GhidraPowerPcProfile() {
	return (init_GhidraPowerPcProfile = __esmMin((() => {
		GHIDRA_POWERPC_LANGUAGE = {
			languageId: "PowerPC:BE:32:default",
			compilerSpecId: "default"
		};
		ghidraPowerPcUnsupportedReason = (target) => {
			if (target.kind !== "executable" || target.architecture !== "powerpc") return null;
			const missingMetadata = "PowerPC analysis requires ELF header metadata; a family name alone does not select a processor variant.";
			if (target.format !== "elf") return missingMetadata;
			const metadata = target.powerpc;
			if (metadata === undefined) return missingMetadata;
			if (metadata.elfClass !== 32) return "This Ghidra PowerPC lane supports ELF32 only; PPC64 remains unsupported.";
			if (metadata.byteOrder !== "big") return "This Ghidra PowerPC lane supports big-endian ELF32 only; little-endian PowerPC needs separate verification.";
			if (metadata.type !== 2) return "This Ghidra PowerPC lane supports ET_EXEC only; relocatable objects and shared images need separate load verification.";
			if ((metadata.flags & 2147483648) !== 0) return "EF_PPC_EMB declares an embedded PowerPC variant that needs a separately supported processor profile.";
			return null;
		};
		ghidraPowerPcLanguage = (target) => target.kind === "executable" && target.architecture === "powerpc" ? GHIDRA_POWERPC_LANGUAGE : undefined;
		ghidraPowerPcProfileParameters = (target) => {
			if (target.kind !== "executable" || target.architecture !== "powerpc" || target.format !== "elf" || target.powerpc === undefined) return {};
			return {
				powerpc_elf: {
					elf_class: target.powerpc.elfClass,
					byte_order: target.powerpc.byteOrder,
					type: target.powerpc.type,
					flags: target.powerpc.flags
				},
				powerpc_support_lane: "elf32-be-exec-generic-v1"
			};
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraRawBinaryLanguage.js
var ghidraRawBinaryLanguage;
function init_GhidraRawBinaryLanguage() {
	return (init_GhidraRawBinaryLanguage = __esmMin((() => {
		ghidraRawBinaryLanguage = (architecture) => {
			switch (architecture) {
				case "6502": return {
					languageId: "6502:LE:16:default",
					compilerSpecId: "default",
					defaultAddressSpace: "RAM"
				};
				case "m68k": return {
					languageId: "68000:BE:32:default",
					compilerSpecId: "default",
					defaultAddressSpace: "ram"
				};
				case "x86": return {
					languageId: "x86:LE:32:default",
					compilerSpecId: "gcc",
					defaultAddressSpace: "ram"
				};
				case "x86_64": return {
					languageId: "x86:LE:64:default",
					compilerSpecId: "gcc",
					defaultAddressSpace: "ram"
				};
				case "arm": return {
					languageId: "ARM:LE:32:v7",
					compilerSpecId: "default",
					defaultAddressSpace: "ram"
				};
				case "arm64": return {
					languageId: "AARCH64:LE:64:v8A",
					compilerSpecId: "default",
					defaultAddressSpace: "ram"
				};
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraDolProfile.js
var GHIDRA_GAMECUBE_DOL_LANGUAGE, DOL_LANGUAGE_PREFIX, ghidraDolLanguageUnsupportedReason, ghidraDolLanguage, hex$2, ghidraDolSectionFile, ghidraDolProfileParameters;
function init_GhidraDolProfile() {
	return (init_GhidraDolProfile = __esmMin((() => {
		GHIDRA_GAMECUBE_DOL_LANGUAGE = {
			languageId: "PowerPC:BE:32:default",
			compilerSpecId: "default"
		};
		DOL_LANGUAGE_PREFIX = "PowerPC:BE:32:";
		ghidraDolLanguageUnsupportedReason = (override) => override === undefined || override.languageId.startsWith(DOL_LANGUAGE_PREFIX) ? null : `A GameCube DOL import requires a ${DOL_LANGUAGE_PREFIX}* language; ${override.languageId} is not a big-endian 32-bit PowerPC variant.`;
		ghidraDolLanguage = (override) => override ?? GHIDRA_GAMECUBE_DOL_LANGUAGE;
		hex$2 = (value) => `0x${value.toString(16)}`;
		ghidraDolSectionFile = (header) => [
			`plan 2 ${String(header.sections.length)} ${String(header.bssGaps.length)}`,
			...header.sections.map((section) => `section ${section.kind} ${section.index} ${hex$2(section.fileOffset)} ${hex$2(section.address)} ${hex$2(section.size)}`),
			...header.bssGaps.map((gap) => `bss-gap ${hex$2(gap.address)} ${hex$2(gap.size)}`),
			`entry ${hex$2(header.entryPoint)}`
		].join("\n") + "\n";
		ghidraDolProfileParameters = (header) => ({
			dol_import: "binary-loader-sections-v2",
			dol_sections: header.sections.map((section) => ({
				kind: section.kind,
				index: section.index,
				file_offset: hex$2(section.fileOffset),
				address: hex$2(section.address),
				size: hex$2(section.size)
			})),
			dol_bss: {
				address: hex$2(header.bss.address),
				size: hex$2(header.bss.size)
			},
			dol_bss_overlaps: [...header.bssOverlaps]
		});
	})))();
}

//#endregion
//#region dist/ghidra/GhidraPspProfile.js
var isGhidraPspTarget, ghidraProcessorUnsupportedReason, GHIDRA_PSP_LIMITATIONS;
function init_GhidraPspProfile() {
	return (init_GhidraPspProfile = __esmMin((() => {
		init_GhidraMipsProfile();
		init_GhidraPowerPcProfile();
		init_GhidraRiscvProfile();
		isGhidraPspTarget = (target) => target.kind === "executable" && target.format === "elf" && target.architecture === "mips" && target.mips !== undefined && (target.mips.flags & 16711680) === 10616832;
		ghidraProcessorUnsupportedReason = (target) => {
			if (target.kind === "executable" && target.format === "gamecube-dol") return null;
			if (target.kind === "executable" && target.architecture === "powerpc") return ghidraPowerPcUnsupportedReason(target);
			if (target.kind === "executable" && target.architecture === "riscv") return ghidraRiscvUnsupportedReason(target);
			if (target.kind !== "executable" || target.architecture !== "mips" || !isGhidraPspTarget(target)) return ghidraMipsUnsupportedReason(target);
			const metadata = target.mips;
			if (metadata === undefined) return "PSP analysis requires ELF metadata.";
			const gnuAttributesReason = ghidraMipsGnuAttributesUnsupportedReason(metadata);
			if (gnuAttributesReason !== null) return gnuAttributesReason;
			const incomplete = ghidraMipsIncompleteDeclarationsReason(metadata);
			if (incomplete !== null) return incomplete;
			if (metadata.elfClass !== 32 || metadata.byteOrder !== "little") return "The PSP Allegrex profile requires little-endian ELF32.";
			if (metadata.type !== 2) return "The PSP Allegrex profile supports static ET_EXEC only; PRX, shared and relocatable images require separate verification.";
			if (metadata.flags !== 279064577) return "The PSP Allegrex profile requires the verified PSPSDK ELF declaration 0x10a23001; other ISA/ABI/ASE flags are not inferred.";
			const abi = metadata.abiFlags;
			if (abi === undefined || abi === null) return "The PSP Allegrex profile requires an inspected separate MIPS ABI flags record; missing declarations are not inferred.";
			if (abi.version !== 0 || abi.isaLevel !== 2 || abi.isaRevision !== 0 || abi.gprSize !== 1 || abi.cpr1Size !== 1 || abi.cpr2Size !== 0 || abi.fpAbi !== 2 || abi.isaExtension !== 0 || abi.ases !== 0 || abi.flags1 !== 1 || abi.flags2 !== 0) return "The separate MIPS ABI flags record does not match the verified PSP MIPS-II/32-bit/single-float declaration; other versions, register modes and extension flags require separate verification.";
			return null;
		};
		GHIDRA_PSP_LIMITATIONS = [
			"PSP/Allegrex analysis uses the caller-installed ghidra-allegrex extension. ELF declarations and selected instruction checks are not proof of runtime semantics.",
			"ghidra-allegrex does not model VFPU prefix effects completely in decompiled output. Verify vector behavior independently; pseudocode is not an execution oracle.",
			"This PSP profile covers static ELF32 ET_EXEC only. PRX relocations, PBP/ISO containers, live overlays and PSP emulation are outside this verified lane."
		];
	})))();
}

//#endregion
//#region dist/ghidra/GhidraPspExtension.js
var ghidraPspExtensionSchema, MAX_ENTRIES, MAX_BYTES, MAX_DEPTH, REQUIRED, inspectGhidraPspExtension, fingerprint, resolveGhidraPspExtension, ghidraPspInspectionError, readChildren;
function init_GhidraPspExtension() {
	return (init_GhidraPspExtension = __esmMin((() => {
		init_RegularFile();
		init_analysisErrorCore();
		init_analysisErrorBase();
		init_result();
		init_GhidraJavaProperties();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		init_OwnedDirectoryHandle();
		init_ArtifactFileOperation();
		ghidraPspExtensionSchema = z.strictObject({
			id: z.literal("ghidra-allegrex"),
			root: z.string().refine(isAbsolute),
			ghidra_version: z.string().min(1),
			sha256: z.string().regex(/^[a-f0-9]{64}$/u)
		});
		MAX_ENTRIES = 1024;
		MAX_BYTES = 64 * 1024 * 1024;
		MAX_DEPTH = 16;
		REQUIRED = [
			"Module.manifest",
			"extension.properties",
			"data/languages/allegrex.ldefs",
			"data/languages/allegrex.sla",
			"data/languages/allegrex.pspec",
			"data/languages/allegrex.cspec"
		];
		inspectGhidraPspExtension = async (root, ghidraVersion, resources, signal) => {
			try {
				return await resources.run(() => fingerprint(root, ghidraVersion, resources, signal));
			} catch (cause) {
				throw ghidraPspInspectionError(cause);
			}
		};
		fingerprint = async (root, ghidraVersion, resources, signal) => {
			assertArtifactReadActive(signal);
			if (!isAbsolute(root) || await realpath(root) !== root) throw new Error("The installed Allegrex directory must be a canonical non-symlink path.");
			const files = [];
			let entries = 1;
			const visit = async (relative, depth) => {
				assertArtifactReadActive(signal);
				if (depth > MAX_DEPTH) throw new Error("Allegrex extension directory nesting exceeds the inspection limit.");
				const path = join(root, relative);
				const metadata = await lstat(path);
				if (metadata.isDirectory()) {
					const children = await readChildren(path, MAX_ENTRIES - entries, resources, signal);
					entries += children.length;
					children.sort();
					for (const child of children) await visit(relative === "" ? child : `${relative}/${child}`, depth + 1);
				} else if (metadata.isFile()) {
					files.push(relative);
				} else throw new Error(`Allegrex extension entries must be regular files or directories: ${relative}`);
			};
			await visit("", 0);
			for (const required of REQUIRED) if (!files.includes(required)) throw new Error(`Missing installed Allegrex component: ${required}`);
			if (!files.some((path) => path.startsWith("lib/") && path.endsWith(".jar"))) throw new Error("The installed Allegrex extension has no loader JAR.");
			const hash = createHash("sha256");
			let bytesRead = 0;
			let properties = Buffer.alloc(0);
			for (const relative of files) {
				assertArtifactReadActive(signal);
				const path = join(root, relative);
				await withArtifactRegularFile(path, resources, signal, async ({ handle, initial: before }) => {
					if (!Number.isSafeInteger(before.size) || before.size > MAX_BYTES - bytesRead) throw new Error("Allegrex extension bytes exceed the inspection limit.");
					if (relative === "extension.properties" && before.size > 65536) throw new Error("Allegrex extension properties exceed the inspection limit.");
					hash.update(JSON.stringify([relative, before.size]));
					const buffer = Buffer.alloc(Math.min(65536, before.size + 1));
					let offset = 0;
					const chunks = [];
					while (offset <= before.size) {
						assertArtifactReadActive(signal);
						const { bytesRead } = await handle.read(buffer, 0, Math.min(buffer.length, before.size - offset + 1), offset);
						assertArtifactReadActive(signal);
						if (bytesRead === 0) break;
						offset += bytesRead;
						if (offset > before.size) throw new Error(`Allegrex component changed during inspection: ${relative}`);
						const chunk = buffer.subarray(0, bytesRead);
						hash.update(chunk);
						if (relative === "extension.properties") chunks.push(Buffer.from(chunk));
					}
					if (offset !== before.size) throw new Error(`Truncated Allegrex component: ${relative}`);
					if (!sameRegularFileState(before, await handle.stat()) || !sameRegularFileState(before, await lstat(path))) throw new Error(`Allegrex component changed during inspection: ${relative}`);
					bytesRead += before.size;
					if (relative === "extension.properties") properties = Buffer.concat(chunks);
				});
			}
			const parsedProperties = parseGhidraJavaProperties(properties.toString("latin1"));
			if (!parsedProperties.ok) throw new Error(`Invalid Allegrex extension properties: ${parsedProperties.error}`);
			const property = (name) => parsedProperties.value.get(name);
			if (property("name") !== "ghidra-allegrex" || property("version") !== ghidraVersion) throw new Error(`Allegrex extension metadata does not match the selected Ghidra ${ghidraVersion}; install or rebuild a compatible extension.`);
			assertArtifactReadActive(signal);
			return {
				id: "ghidra-allegrex",
				root,
				ghidra_version: ghidraVersion,
				sha256: hash.digest("hex")
			};
		};
		resolveGhidraPspExtension = async (installation, resources, signal) => {
			try {
				assertArtifactReadActive(signal);
				if (installation.status !== "available" || installation.platform !== "linux" || installation.architecture !== "x64") throw new Error("The initial PSP profile requires a supported Linux x64 Ghidra installation.");
				const root = join(await realpath(installation.installDir), "Ghidra", "Extensions", "ghidra-allegrex");
				return ok(await inspectGhidraPspExtension(root, installation.providerVersion, resources, signal));
			} catch (cause) {
				return err(ghidraPspInspectionError(cause));
			}
		};
		ghidraPspInspectionError = (cause) => {
			if (cause instanceof AnalysisError) return cause;
			const cleanup = cause instanceof ArtifactReaderFailure ? cause.cleanup : undefined;
			const { cause: primary } = artifactFilePrimaryFacts(cause);
			const reason = `PSP_EXTENSION_UNAVAILABLE: ${primary instanceof Error ? primary.message : String(primary)} Use a compatible caller-installed ghidra-allegrex under GHIDRA_INSTALL_DIR/Ghidra/Extensions; REA does not install it.`;
			const error = cause instanceof ArtifactReaderFailure && cause.reason === "cancelled" ? new AnalysisCancelledError("resolve_analysis_profile", {
				cause: artifactFileCancellationCause(cause),
				cleanup
			}) : new AnalysisCapabilityUnavailableError("ghidra", "resolve_analysis_profile", reason, {
				cause,
				userMessage: reason,
				cleanup
			});
			bindArtifactFileCleanup(cause, error);
			return error;
		};
		readChildren = async (path, remainingEntries, resources, signal) => {
			assertArtifactReadActive(signal);
			const owner = new OwnedDirectoryHandle(await opendir(path));
			let outcome;
			try {
				const names = [];
				for (;;) {
					assertArtifactReadActive(signal);
					const child = await owner.handle.read();
					assertArtifactReadActive(signal);
					if (child === null) break;
					if (names.length >= remainingEntries) throw new Error("Allegrex extension inventory exceeds the inspection limit.");
					names.push(child.name);
				}
				outcome = {
					kind: "completed",
					names
				};
			} catch (cause) {
				outcome = {
					kind: "failed",
					cause
				};
			}
			const lease = new AnalysisCleanupLease(() => owner.close(), [path]);
			const attempt = await resources.release({
				kind: "lease",
				resource: path,
				lease
			});
			if (attempt.kind === "failed") {
				const primary = outcome.kind === "failed" ? outcome.cause : signal?.aborted ? new ArtifactReaderFailure("cancelled", "PSP inspection cancelled during directory close", { cause: signal.reason }) : attempt.cause;
				const error = ghidraPspInspectionError(ArtifactReaderFailure.withCleanup(primary, ArtifactReaderFailure.cleanupObservation(attempt.cause, path)));
				lease.bindCleanupError(error);
				throw error;
			}
			if (outcome.kind === "failed") throw outcome.cause;
			assertArtifactReadActive(signal);
			return outcome.names;
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeAotPe.js
var RTR_SIGNATURE, RTR_ROW_SIZE, RTR_ROW_TYPE, DEHYDRATED_DATA, FROZEN_OBJECT_REGION, NATIVE_AOT_MAX_SOURCE_BYTES, NATIVE_AOT_MAX_REPORT_BYTES, NATIVE_AOT_MAX_WORK_UNITS, NATIVE_AOT_MAX_WORKING_MEMORY_BYTES, NATIVE_AOT_PROFILE_CONTRACT_REVISION, DEFAULT_NATIVE_AOT_PARSER_LIMITS, NativeAotParserBudget, NativeAotSnapshotIdentityError, NativeAotParserBudgetError, parserBudgetExhausted, NATIVE_AOT_PARSER_BUDGET_RECOVERY, nativeAotHydrationFailure, virtualExtent, fileBackedVirtualExtent, METHOD_TABLE_RECORD_BYTES, MethodTableIndex, nativeAotSnapshotOverCapacity, assertNativeAotReportFits, parsedSummary, PeImage, hex$1, readU64, readU32, notApplicable, findDirectory, parseMethodTable, readRelativePointer, jsonUtf16StringBytes, hydrate, discoverTables, parseNativeAotPe;
function init_nativeAotPe() {
	return (init_nativeAotPe = __esmMin((() => {
		init_dosMz();
		init_peOptionalHeader();
		init_peCoffHeader();
		init_peSectionHeader();
		RTR_SIGNATURE = 5395538;
		RTR_ROW_SIZE = 24;
		RTR_ROW_TYPE = 1;
		DEHYDRATED_DATA = 207;
		FROZEN_OBJECT_REGION = 206;
		NATIVE_AOT_MAX_SOURCE_BYTES = 128 * 1024 * 1024;
		NATIVE_AOT_MAX_REPORT_BYTES = 4 * 1024 * 1024;
		NATIVE_AOT_MAX_WORK_UNITS = 64 * 1024 * 1024;
		NATIVE_AOT_MAX_WORKING_MEMORY_BYTES = 64 * 1024 * 1024;
		NATIVE_AOT_PROFILE_CONTRACT_REVISION = "rtr-9.1-x64-pe-read-only-v8";
		DEFAULT_NATIVE_AOT_PARSER_LIMITS = {
			sourceBytes: NATIVE_AOT_MAX_SOURCE_BYTES,
			workUnits: NATIVE_AOT_MAX_WORK_UNITS,
			workingMemoryBytes: NATIVE_AOT_MAX_WORKING_MEMORY_BYTES
		};
		NativeAotParserBudget = class {
			limits;
			workUnits = 0;
			workingMemoryBytes = 0;
			workingMemoryBytesPeak = 0;
			truncationReason;
			constructor(limits) {
				this.limits = limits;
			}
			consumeWork(bytes) {
				if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > this.limits.workUnits - this.workUnits) {
					this.truncationReason ??= "work-unit-budget";
					return false;
				}
				this.workUnits += bytes;
				return true;
			}
			reserveWorkingMemory(bytes) {
				if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > this.limits.workingMemoryBytes - this.workingMemoryBytes) {
					this.truncationReason ??= "working-memory-budget";
					return false;
				}
				this.workingMemoryBytes += bytes;
				this.workingMemoryBytesPeak = Math.max(this.workingMemoryBytesPeak, this.workingMemoryBytes);
				return true;
			}
			releaseWorkingMemory(bytes) {
				this.workingMemoryBytes = Math.max(0, this.workingMemoryBytes - bytes);
			}
		};
		NativeAotSnapshotIdentityError = class extends Error {
			expectedSha256;
			observedSha256;
			constructor(expectedSha256, observedSha256) {
				super(`NativeAOT snapshot digest does not match the admitted artifact identity: expected ${expectedSha256}, observed ${observedSha256}`);
				this.expectedSha256 = expectedSha256;
				this.observedSha256 = observedSha256;
				this.name = "NativeAotSnapshotIdentityError";
			}
		};
		NativeAotParserBudgetError = class extends Error {
			budget;
			constructor(budget) {
				super(budget === "work" ? "NativeAOT parser work budget is exhausted" : "NativeAOT working-memory budget is exhausted");
				this.budget = budget;
				this.name = "NativeAotParserBudgetError";
			}
		};
		parserBudgetExhausted = (budget) => {
			throw new NativeAotParserBudgetError(budget);
		};
		NATIVE_AOT_PARSER_BUDGET_RECOVERY = "This release has no runtime override for that NativeAOT parser budget. Repeating the unchanged request fails the same way.";
		nativeAotHydrationFailure = (cause) => cause instanceof NativeAotParserBudgetError ? `${cause.message}. ${NATIVE_AOT_PARSER_BUDGET_RECOVERY}` : cause instanceof Error ? cause.message : "DEHYDRATED_DATA could not be hydrated";
		virtualExtent = (section) => section.virtualSize === 0 ? section.rawSize : section.virtualSize;
		fileBackedVirtualExtent = (section) => Math.min(virtualExtent(section), section.rawSize);
		METHOD_TABLE_RECORD_BYTES = 32;
		MethodTableIndex = class {
			budget;
			#records = Buffer.alloc(0);
			#count = 0;
			#includedCount = 0;
			constructor(budget) {
				this.budget = budget;
			}
			get count() {
				return this.#count;
			}
			get includedCount() {
				return this.#includedCount;
			}
			append(table) {
				if (!this.#ensureCapacity(this.#count + 1)) return false;
				const offset = this.#count * METHOD_TABLE_RECORD_BYTES;
				this.#records.writeBigUInt64LE(table.address, offset);
				this.#records.writeUInt32LE(table.flags, offset + 8);
				this.#records.writeUInt32LE(table.baseSize, offset + 12);
				this.#records.writeBigUInt64LE(table.related, offset + 16);
				this.#records.writeUInt16LE(table.slotsCount, offset + 24);
				this.#records.writeUInt16LE(table.interfacesCount, offset + 26);
				this.#records.writeUInt8(0, offset + 28);
				this.#records.writeUInt8(0, offset + 29);
				this.#records.writeUInt16LE(0, offset + 30);
				this.#count++;
				return true;
			}
			at(index) {
				if (!Number.isSafeInteger(index) || index < 0 || index >= this.#count) return undefined;
				const offset = index * METHOD_TABLE_RECORD_BYTES;
				return {
					address: this.#records.readBigUInt64LE(offset),
					flags: this.#records.readUInt32LE(offset + 8),
					baseSize: this.#records.readUInt32LE(offset + 12),
					related: this.#records.readBigUInt64LE(offset + 16),
					slotsCount: this.#records.readUInt16LE(offset + 24),
					interfacesCount: this.#records.readUInt16LE(offset + 26)
				};
			}
			isIncluded(index) {
				return index >= 0 && index < this.#count && this.#records.readUInt8(index * METHOD_TABLE_RECORD_BYTES + 28) !== 0;
			}
			include(index) {
				if (!this.isIncluded(index)) {
					this.#records.writeUInt8(1, index * METHOD_TABLE_RECORD_BYTES + 28);
					this.#includedCount++;
				}
			}
			/** Index validated related pointers once, then visit every reachable table once. */
			includeReachable(root, image) {
				const storageBytes = this.#count * 3 * Int32Array.BYTES_PER_ELEMENT;
				if (!this.budget.reserveWorkingMemory(storageBytes)) return false;
				try {
					if (!this.budget.consumeWork(this.#count * 8)) return false;
					const storage = new Int32Array(this.#count * 3);
					const children = storage.subarray(0, this.#count).fill(-1);
					const next = storage.subarray(this.#count, this.#count * 2).fill(-1);
					const queue = storage.subarray(this.#count * 2);
					for (let index = 0; index < this.#count; index += 1) {
						const related = this.#records.readBigUInt64LE(index * METHOD_TABLE_RECORD_BYTES + 16);
						if (related === 0n) continue;
						const parent = this.find(related, this.budget);
						if (this.budget.truncationReason !== undefined) return false;
						if (parent >= 0) {
							next[index] = children[parent] ?? -1;
							children[parent] = index;
						}
					}
					let read = 0;
					let write = 0;
					const include = (index) => {
						if (this.isIncluded(index)) return;
						this.include(index);
						queue[write++] = index;
					};
					include(root);
					while (read < write) {
						const baseIndex = queue[read++] ?? -1;
						const base = this.at(baseIndex);
						if (base === undefined) continue;
						for (let child = children[baseIndex] ?? -1; child >= 0; child = next[child] ?? -1) {
							if (!this.budget.consumeWork(8)) return false;
							include(child);
						}
						for (let index = 0; index < base.interfacesCount; index += 1) {
							if (!this.budget.consumeWork(8)) return false;
							const address = readU64(image.read(base.address + 24n + BigInt((base.slotsCount + index) * 8), 8));
							if (address === null) continue;
							const interfaceIndex = this.find(address, this.budget);
							if (this.budget.truncationReason !== undefined) return false;
							if (interfaceIndex >= 0) include(interfaceIndex);
						}
					}
					return true;
				} finally {
					this.budget.releaseWorkingMemory(storageBytes);
				}
			}
			find(address, budget) {
				let low = 0;
				let high = this.#count;
				while (low < high) {
					if (!budget.consumeWork(8)) return -1;
					const middle = low + (high - low >>> 1);
					const record = middle * METHOD_TABLE_RECORD_BYTES;
					const candidate = this.#records.readBigUInt64LE(record);
					if (candidate < address) low = middle + 1;
					else high = middle;
				}
				return low < this.#count && this.#records.readBigUInt64LE(low * METHOD_TABLE_RECORD_BYTES) === address ? low : -1;
			}
			forEach(callback) {
				for (let index = 0; index < this.#count; index++) {
					const table = this.at(index);
					if (table !== undefined) callback(table, index);
				}
			}
			forEachIncluded(callback) {
				for (let index = 0; index < this.#count; index++) {
					if (!this.isIncluded(index)) continue;
					const table = this.at(index);
					if (table !== undefined) callback(table, index);
				}
			}
			#ensureCapacity(requiredRecords) {
				const requiredBytes = requiredRecords * METHOD_TABLE_RECORD_BYTES;
				if (requiredBytes <= this.#records.byteLength) return true;
				const capacityBytes = Math.min(this.budget.limits.workingMemoryBytes, Math.max(requiredBytes, this.#records.byteLength * 2 || 4096));
				if (capacityBytes < requiredBytes || !this.budget.reserveWorkingMemory(capacityBytes)) return false;
				const expanded = Buffer.allocUnsafe(capacityBytes);
				this.#records.copy(expanded, 0, 0, this.#count * METHOD_TABLE_RECORD_BYTES);
				this.budget.releaseWorkingMemory(this.#records.byteLength);
				this.#records = expanded;
				return true;
			}
		};
		nativeAotSnapshotOverCapacity = (sha256, sourceBytesAtLeast, maximumSummaryBytes, limits = DEFAULT_NATIVE_AOT_PARSER_LIMITS) => assertNativeAotReportFits({
			format: "dotnet-nativeaot",
			status: "partial",
			reason: `The captured PE exceeds the read-only NativeAOT snapshot byte budget of ${String(limits.sourceBytes)} bytes. This release has no runtime override.`,
			analysis_artifact_sha256: sha256,
			analysis_mode: "read-only-derived-overlay",
			header_address: null,
			discovery: null,
			format_major: null,
			format_minor: null,
			method_tables: 0,
			types: [],
			frozen_strings: [],
			truncated: true,
			types_omitted: 0,
			frozen_strings_omitted: 0,
			output_budget_bytes: maximumSummaryBytes,
			derived_overlay: null,
			derived_memory: null,
			coverage: {
				pointer_candidates_examined: 0,
				scan_bytes_examined: 0,
				scan_bytes_omitted: 0,
				method_table_validation_items_examined: 0,
				work_units_examined: 0,
				method_tables_recovered: 0,
				frozen_string_candidates: 0,
				frozen_scan_bytes_examined: 0,
				frozen_scan_bytes_omitted: 0,
				frozen_string_data_bytes_examined: 0,
				source_bytes_examined: 0,
				work_budget_units: limits.workUnits,
				source_byte_budget_bytes: limits.sourceBytes,
				working_memory_budget_bytes: limits.workingMemoryBytes,
				working_memory_bytes_peak: 0,
				truncation_reason: "source-byte-budget",
				basis: "unsupported-layout"
			},
			diagnostics: [`The private snapshot was observed to contain at least ${sourceBytesAtLeast} bytes, above the ${limits.sourceBytes} byte NativeAOT source limit; no parser snapshot was admitted.`],
			limitations: [
				"NativeAOT metadata was not inspected because the captured snapshot exceeded the local source-byte budget.",
				"The artifact digest identifies the selected target; no metadata facts are inferred from the omitted snapshot.",
				"No Ghidra database types, labels, functions, or bytes are created or changed."
			]
		}, maximumSummaryBytes);
		assertNativeAotReportFits = (report, maximumBytes) => {
			if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 0 || Buffer.byteLength(JSON.stringify(report)) > maximumBytes) throw new Error("NativeAOT report-byte budget is too small for the minimum truthful report");
			return report;
		};
		parsedSummary = (summary, maximumBytes) => ({
			summary: assertNativeAotReportFits(summary, maximumBytes),
			readTypeDetail: () => undefined
		});
		PeImage = class {
			imageBase;
			sizeOfImage;
			sections;
			#bytes;
			#sizeOfHeaders;
			#machine;
			#overlays = [];
			#budget;
			constructor(bytes) {
				this.#bytes = bytes;
				if (bytes.length < 64 || bytes.toString("latin1", 0, 2) !== "MZ") throw new Error("Not a PE image");
				const observed = observeMzWindowsHeader(bytes);
				if (observed.state !== "declared" || observed.signature !== "PE") throw new Error("MZ header does not declare a PE image");
				const peOffset = observed.offset;
				if (peOffset < 64) throw new Error("PE header overlaps the DOS header");
				this.#range(peOffset, 24);
				const coff = readPeCoffHeader(bytes.subarray(peOffset + 4, peOffset + 24));
				if (!coff.ok) throw new Error(coff.error.message);
				this.#machine = coff.value.machine;
				const { sectionCount: count, optionalHeaderSize: optionalSize } = coff.value;
				if (count > 96) throw new Error("PE image exceeds the Windows 96-section limit");
				const optional = peOffset + 24;
				this.#range(optional, optionalSize);
				if (optionalSize < 64) throw new Error("PE optional header is too short for image mapping fields");
				const fixed = readPeOptionalHeaderFixedFields(bytes.subarray(optional, optional + optionalSize));
				if (!fixed.ok || fixed.value.magic !== 523 || this.#machine !== 34404) throw new Error("Only x64 PE32+ is supported");
				this.imageBase = fixed.value.imageBase;
				this.sizeOfImage = fixed.value.sizeOfImage;
				this.#sizeOfHeaders = fixed.value.sizeOfHeaders;
				if (count < 1 || this.sizeOfImage === 0) throw new Error("Unsupported PE image extent");
				if (this.imageBase + BigInt(this.sizeOfImage) > 1n << 64n) throw new Error("PE image exceeds the 64-bit address domain");
				const sectionOffset = optional + optionalSize;
				this.#range(sectionOffset, count * 40);
				if (this.#sizeOfHeaders < sectionOffset + count * 40 || this.#sizeOfHeaders > this.#bytes.length || this.#sizeOfHeaders > this.sizeOfImage) throw new Error("PE declared headers do not fit the captured image layout");
				this.sections = Array.from({ length: count }, (_, index) => {
					const p = sectionOffset + index * 40;
					const parsed = readPeSectionHeader(bytes.subarray(p, p + 40));
					if (!parsed.ok) throw new Error(parsed.error.message);
					const section = parsed.value;
					return {
						virtualSize: section.virtual_size,
						rva: section.virtual_address,
						rawSize: section.raw_size,
						rawOffset: section.offset,
						characteristics: section.characteristics
					};
				});
				for (const section of this.sections) {
					this.#range(section.rawOffset, section.rawSize);
					if (section.rva + virtualExtent(section) > this.sizeOfImage) throw new Error("PE section exceeds the declared image extent");
				}
				const mapped = this.sections.filter((section) => virtualExtent(section) > 0).sort((left, right) => left.rva - right.rva);
				let mappedEnd = this.#sizeOfHeaders;
				for (const section of mapped) {
					if (section.rva < mappedEnd) throw new Error("PE virtual section overlaps headers or another section");
					mappedEnd = section.rva + virtualExtent(section);
				}
			}
			addressForRva(rva) {
				return this.imageBase + BigInt(rva);
			}
			setBudget(budget) {
				this.#budget = budget;
			}
			hasImageRange(start, end) {
				return end >= start && start >= this.imageBase && end - this.imageBase <= BigInt(this.sizeOfImage);
			}
			read(address, size) {
				if (address < this.imageBase || !Number.isSafeInteger(size) || size < 0) return null;
				for (const overlay of this.#overlays) {
					const offset = address - overlay.base;
					if (offset >= 0n && offset <= BigInt(overlay.sizeBytes - size)) {
						const start = Number(offset);
						return overlay.bytes.subarray(start, start + size);
					}
				}
				const rva = address - this.imageBase;
				if (rva > BigInt(Number.MAX_SAFE_INTEGER)) return null;
				const relative = Number(rva);
				if (relative < this.#sizeOfHeaders) {
					if (size > this.#sizeOfHeaders - relative || relative > this.#bytes.length - size) return null;
					return this.#bytes.subarray(relative, relative + size);
				}
				for (const section of this.sections) {
					if (this.#budget !== undefined && !this.#budget.consumeWork(1)) return null;
					const extent = virtualExtent(section);
					if (relative < section.rva || relative - section.rva > extent - size) continue;
					const delta = relative - section.rva;
					if (delta > section.rawSize - size) return null;
					const offset = section.rawOffset + delta;
					return this.#bytes.subarray(offset, offset + size);
				}
				return null;
			}
			isExecutable(address) {
				if (address < this.imageBase) return false;
				const rva = address - this.imageBase;
				for (const section of this.sections) {
					if (this.#budget !== undefined && !this.#budget.consumeWork(1)) return false;
					if ((section.characteristics & 536870912) !== 0 && rva >= BigInt(section.rva) && rva < BigInt(section.rva + virtualExtent(section))) return true;
				}
				return false;
			}
			addOverlay(overlay) {
				this.#overlays.push(overlay);
			}
			virtualBytesRemaining(address) {
				if (address < this.imageBase) return 0;
				const rva = address - this.imageBase;
				let section;
				for (const candidate of this.sections) {
					if (this.#budget !== undefined && !this.#budget.consumeWork(1)) return 0;
					if (rva >= BigInt(candidate.rva) && rva < BigInt(candidate.rva + virtualExtent(candidate))) {
						section = candidate;
						break;
					}
				}
				return section === undefined ? 0 : section.rva + virtualExtent(section) - Number(rva);
			}
			#range(offset, size) {
				if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || offset < 0 || size < 0 || offset > this.#bytes.length - size) throw new Error("PE field leaves the captured file");
			}
		};
		hex$1 = (value) => `0x${value.toString(16)}`;
		readU64 = (bytes, offset = 0) => bytes === null || offset > bytes.length - 8 ? null : bytes.readBigUInt64LE(offset);
		readU32 = (bytes, offset = 0) => bytes === null || offset > bytes.length - 4 ? null : bytes.readUInt32LE(offset);
		notApplicable = (sha, reason, basis) => ({
			format: "dotnet-nativeaot",
			status: "not_applicable",
			reason,
			analysis_artifact_sha256: sha,
			analysis_mode: "read-only-derived-overlay",
			header_address: null,
			discovery: null,
			format_major: null,
			format_minor: null,
			method_tables: 0,
			types: [],
			frozen_strings: [],
			derived_overlay: null,
			derived_memory: null,
			coverage: {
				pointer_candidates_examined: 0,
				method_tables_recovered: 0,
				frozen_string_candidates: 0,
				basis
			},
			diagnostics: [],
			limitations: ["This report is derived from the admitted file snapshot; it does not define or annotate Ghidra database types."]
		});
		findDirectory = (image, bytes, budget) => {
			let found = null;
			let matches = 0;
			let scanBytesExamined = 0;
			const ranges = image.sections.flatMap((section) => {
				if ((section.characteristics & 1073741824) === 0 || (section.characteristics & 536870912) !== 0) return [];
				const begin = section.rawOffset;
				const end = begin + fileBackedVirtualExtent(section);
				const first = begin + 7 & ~7;
				const candidateBytes = first <= end - 16 ? (Math.floor((end - 16 - first) / 8) + 1) * 8 : 0;
				return [{
					section,
					begin,
					end,
					first,
					candidateBytes
				}];
			});
			const totalScanBytes = ranges.reduce((total, range) => total + range.candidateBytes, 0);
			let truncated = false;
			scan: for (const { section, begin, end, first } of ranges) {
				for (let offset = first; offset <= end - 16; offset += 8) {
					if (!budget.consumeWork(8)) {
						truncated = true;
						break scan;
					}
					scanBytesExamined += 8;
					if (bytes.readUInt32LE(offset) !== RTR_SIGNATURE) continue;
					if (!budget.consumeWork(16)) {
						truncated = true;
						break scan;
					}
					const count = bytes.readUInt16LE(offset + 12);
					if (bytes.readUInt8(offset + 14) !== RTR_ROW_SIZE || bytes.readUInt8(offset + 15) !== RTR_ROW_TYPE || count < 1 || offset > end - (16 + count * RTR_ROW_SIZE)) continue;
					const rows = [];
					let valid = true;
					for (let row = 0; row < count; row++) {
						if (!budget.consumeWork(RTR_ROW_SIZE)) {
							truncated = true;
							break scan;
						}
						const p = offset + 16 + row * RTR_ROW_SIZE;
						const type = bytes.readUInt32LE(p);
						const start = bytes.readBigUInt64LE(p + 8);
						const finish = bytes.readBigUInt64LE(p + 16);
						const isConsumedRange = type === FROZEN_OBJECT_REGION || type === DEHYDRATED_DATA;
						const isTypeManagerIndirection = type === 204;
						if (isConsumedRange && finish !== start && !image.hasImageRange(start, finish)) {
							valid = false;
							break;
						}
						if (isTypeManagerIndirection && start !== 0n && image.read(start, 8) === null) {
							valid = false;
							break;
						}
						if (isConsumedRange || isTypeManagerIndirection) {
							if (rows.some((existing) => existing.type === type)) {
								valid = false;
								break;
							}
							rows.push({
								type,
								flags: bytes.readUInt32LE(p + 4),
								start,
								end: finish
							});
						}
					}
					if (valid) {
						matches++;
						if (found === null) found = {
							address: image.addressForRva(section.rva + offset - begin),
							major: bytes.readUInt16LE(offset + 4),
							minor: bytes.readUInt16LE(offset + 6),
							sections: rows
						};
					}
				}
			}
			return {
				directory: found,
				matches,
				scanBytesExamined,
				scanBytesOmitted: Math.max(0, totalScanBytes - scanBytesExamined),
				truncated
			};
		};
		parseMethodTable = (image, address, budget, validation) => {
			const header = image.read(address, 24);
			if (header === null) return null;
			const flags = header.readUInt32LE(0), baseSize = header.readUInt32LE(4), related = header.readBigUInt64LE(8);
			const elementType = (flags & 2080374784) >>> 26;
			if (elementType !== 20 && elementType !== 21 || baseSize < 16 || baseSize > 268435456 || related !== 0n && image.read(related, 24) === null) return null;
			const slotsCount = header.readUInt16LE(16), interfacesCount = header.readUInt16LE(18);
			const tableBytes = 24 + (slotsCount + interfacesCount) * 8;
			const table = image.read(address, tableBytes);
			if (table === null) return null;
			for (let slot = 0; slot < slotsCount; slot++) {
				if (!budget.consumeWork(8)) return null;
				validation.itemsExamined++;
				const target = table.readBigUInt64LE(24 + slot * 8);
				if (target !== 0n && !image.isExecutable(target)) return null;
			}
			for (let index = 0; index < interfacesCount; index++) {
				if (!budget.consumeWork(8)) return null;
				validation.itemsExamined++;
				const iface = table.readBigUInt64LE(24 + (slotsCount + index) * 8);
				if (iface !== 0n && image.read(iface, 20) === null) return null;
			}
			return {
				address,
				flags,
				baseSize,
				related,
				slotsCount,
				interfacesCount
			};
		};
		readRelativePointer = (image, address) => {
			const raw = image.read(address, 4);
			return raw === null ? null : address + BigInt(raw.readInt32LE(0));
		};
		jsonUtf16StringBytes = (bytes, codeUnits) => {
			let total = 2;
			for (let index = 0; index < codeUnits; index++) {
				const value = bytes.readUInt16LE(index * 2);
				if (value === 34 || value === 92) total += 2;
				else if (value < 32) total += value === 8 || value === 9 || value === 10 || value === 12 || value === 13 ? 2 : 6;
				else if (value >= 55296 && value <= 56319) {
					const next = index + 1 < codeUnits ? bytes.readUInt16LE((index + 1) * 2) : 0;
					if (next >= 56320 && next <= 57343) {
						total += 4;
						index++;
					} else total += 6;
				} else if (value >= 56320 && value <= 57343) total += 6;
				else if (value <= 127) total++;
				else if (value <= 2047) total += 2;
				else total += 3;
			}
			return total;
		};
		hydrate = (image, dehydrated, budget) => {
			const length = dehydrated.end - dehydrated.start;
			if (length < 5n || length > BigInt(image.virtualBytesRemaining(dehydrated.start))) throw new Error("DEHYDRATED_DATA length is outside its mapped section");
			const first = image.read(dehydrated.start, Number(length));
			if (first === null) throw new Error("DEHYDRATED_DATA leaves captured PE sections");
			const base = readRelativePointer(image, dehydrated.start);
			if (base === null) throw new Error("DEHYDRATED_DATA has no hydration base pointer");
			const outputLimit = Math.min(image.virtualBytesRemaining(base), budget.limits.workUnits - budget.workUnits, budget.limits.workingMemoryBytes - budget.workingMemoryBytes);
			if (outputLimit === 0) throw new Error("DEHYDRATED_DATA hydration base is outside mapped PE sections");
			let output = Buffer.alloc(Math.min(outputLimit, 64 * 1024));
			if (!budget.reserveWorkingMemory(output.byteLength)) parserBudgetExhausted("working-memory");
			let outputLength = 0;
			let cursor = 4;
			/** Reserve the next output bytes and return a view of the retained buffer.
			* Writers must use only this view: growth replaces `output`, so a reference
			* taken before reserving would write into the superseded buffer. Every byte
			* of the view must be written because growth leaves new capacity
			* uninitialized. */
			const reserveOutput = (length) => {
				if (!Number.isSafeInteger(length) || length < 0 || length > outputLimit - outputLength) {
					if (length > budget.limits.workUnits - budget.workUnits) parserBudgetExhausted("work");
					throw new Error("Hydrated metadata exceeds its mapped PE section");
				}
				const start = outputLength;
				const required = start + length;
				if (required > output.length) {
					const capacity = Math.min(outputLimit, Math.max(required, Math.min(outputLimit, output.length * 2 || 64 * 1024)));
					if (!budget.reserveWorkingMemory(capacity)) parserBudgetExhausted("working-memory");
					const expanded = Buffer.allocUnsafe(capacity);
					output.copy(expanded, 0, 0, outputLength);
					budget.releaseWorkingMemory(output.byteLength);
					output = expanded;
				}
				outputLength = required;
				return output.subarray(start, required);
			};
			const append = (chunk) => {
				if (!budget.consumeWork(chunk.length)) parserBudgetExhausted("work");
				chunk.copy(reserveOutput(chunk.length));
			};
			const appendZero = (length) => {
				if (!budget.consumeWork(length)) parserBudgetExhausted("work");
				reserveOutput(length).fill(0);
			};
			const appendRel = (target) => {
				if (!budget.consumeWork(4)) parserBudgetExhausted("work");
				const delta = target - (base + BigInt(outputLength));
				if (delta < -2147483648n || delta > 2147483647n) throw new Error("Hydrated relative pointer does not fit int32");
				reserveOutput(4).writeInt32LE(Number(delta), 0);
			};
			const appendPtr = (target) => {
				if (!budget.consumeWork(8)) parserBudgetExhausted("work");
				reserveOutput(8).writeBigUInt64LE(target, 0);
			};
			const readFixup = (index) => {
				const fixupLocation = dehydrated.end + BigInt(index * 4);
				const target = readRelativePointer(image, fixupLocation);
				if (target === null) throw new Error("DEHYDRATED_DATA fixup leaves captured PE sections");
				return target;
			};
			try {
				while (cursor < first.length) {
					if (!budget.consumeWork(1)) parserBudgetExhausted("work");
					const encoded = first[cursor];
					if (encoded === undefined) break;
					cursor++;
					const command = encoded & 7;
					let payload = encoded >>> 3;
					const extraBytes = payload - 28;
					if (extraBytes > 0) {
						if (extraBytes > 3 || cursor > first.length - extraBytes) throw new Error("Invalid DEHYDRATED_DATA payload encoding");
						payload = 0;
						for (let i = 0; i < extraBytes; i++) payload += (first[cursor++] ?? 0) * 2 ** (8 * i);
						payload += 28;
					}
					switch (command) {
						case 0: {
							if (cursor > first.length - payload) throw new Error("DEHYDRATED_DATA COPY leaves its section");
							append(first.subarray(cursor, cursor + payload));
							cursor += payload;
							break;
						}
						case 1:
							appendZero(payload);
							break;
						case 2:
							appendRel(readFixup(payload));
							break;
						case 3:
							appendPtr(readFixup(payload));
							break;
						case 4:
							if (!budget.consumeWork(payload * 4)) parserBudgetExhausted("work");
							if (payload > Math.floor((first.length - cursor) / 4) || payload > Math.floor((outputLimit - outputLength) / 4)) throw new Error("Inline relative fixups leave DEHYDRATED_DATA");
							for (let i = 0; i < payload; i++) {
								const target = readRelativePointer(image, dehydrated.start + BigInt(cursor));
								if (target === null) throw new Error("Invalid inline relative pointer");
								cursor += 4;
								appendRel(target);
							}
							break;
						case 5:
							if (!budget.consumeWork(payload * 4)) parserBudgetExhausted("work");
							if (payload > Math.floor((first.length - cursor) / 4) || payload > Math.floor((outputLimit - outputLength) / 8)) throw new Error("Inline pointer fixups leave DEHYDRATED_DATA");
							for (let i = 0; i < payload; i++) {
								const target = readRelativePointer(image, dehydrated.start + BigInt(cursor));
								if (target === null) throw new Error("Invalid inline pointer");
								cursor += 4;
								appendPtr(target);
							}
							break;
						default: throw new Error(`Unsupported DEHYDRATED_DATA command ${command}`);
					}
				}
			} catch (cause) {
				budget.releaseWorkingMemory(output.byteLength);
				throw cause;
			}
			const hydrated = output.subarray(0, outputLength);
			const sha256 = createHash("sha256").update(hydrated).digest("hex");
			image.addOverlay({
				base,
				sizeBytes: outputLength,
				sha256,
				bytes: hydrated
			});
			return {
				base,
				sizeBytes: outputLength,
				sha256
			};
		};
		discoverTables = (image, hydrated, budget) => {
			const ranges = [];
			for (const section of image.sections) {
				if ((section.characteristics & 1073741824) === 0 || (section.characteristics & 536870912) !== 0) continue;
				const extent = fileBackedVirtualExtent(section);
				if (extent > 0) {
					ranges.push({
						start: image.addressForRva(section.rva),
						end: image.addressForRva(section.rva + extent)
					});
				}
			}
			if (hydrated !== null) {
				const section = image.sections.find((candidate) => (candidate.characteristics & 1073741824) !== 0 && (candidate.characteristics & 536870912) === 0 && hydrated.base >= image.addressForRva(candidate.rva) && hydrated.base + BigInt(hydrated.sizeBytes) <= image.addressForRva(candidate.rva + virtualExtent(candidate)));
				if (section !== undefined) ranges.push({
					start: hydrated.base,
					end: hydrated.base + BigInt(hydrated.sizeBytes)
				});
			}
			ranges.sort((left, right) => left.start < right.start ? -1 : 1);
			const merged = [];
			for (const range of ranges) {
				const previous = merged.at(-1);
				if (previous !== undefined && range.start <= previous.end) {
					if (range.end > previous.end) previous.end = range.end;
				} else {
					merged.push({ ...range });
				}
			}
			const totalScanBytes = merged.reduce((total, range) => total + Number(range.end - range.start), 0);
			let pointerCount = 0, pointerSlotsExamined = 0, scanBytesExamined = 0, truncated = false;
			const validation = { itemsExamined: 0 };
			const candidates = new MethodTableIndex(budget);
			scan: for (const range of merged) {
				let address = range.start + 7n & ~7n;
				while (address + 8n <= range.end) {
					if (!budget.consumeWork(8)) {
						truncated = true;
						break scan;
					}
					const value = readU64(image.read(address, 8));
					if (budget.truncationReason !== undefined) {
						truncated = true;
						break scan;
					}
					pointerSlotsExamined++;
					scanBytesExamined += 8;
					if (value !== null && value !== 0n) pointerCount++;
					const candidateAddress = address - 8n;
					const candidate = parseMethodTable(image, candidateAddress, budget, validation);
					if (budget.truncationReason !== undefined) {
						truncated = true;
						break scan;
					}
					if (candidate !== null && !candidates.append(candidate)) {
						truncated = true;
						break scan;
					}
					address += 8n;
				}
			}
			let objectRoot = -1;
			let objectCount = 0;
			candidates.forEach((candidate, index) => {
				if (candidate.flags !== 1342177280 || candidate.baseSize !== 24 || candidate.related !== 0n || candidate.slotsCount !== 3 || candidate.interfacesCount !== 0) return;
				if (!budget.consumeWork(32)) {
					truncated = true;
					return;
				}
				const vtable = image.read(candidate.address + 24n, 32);
				if (vtable !== null && image.isExecutable(vtable.readBigUInt64LE(0)) && image.isExecutable(vtable.readBigUInt64LE(8)) && image.isExecutable(vtable.readBigUInt64LE(16)) && !image.isExecutable(vtable.readBigUInt64LE(24))) {
					objectRoot = index;
					objectCount++;
				}
			});
			truncated ||= budget.truncationReason !== undefined;
			if (objectCount !== 1 || objectRoot < 0 || truncated) return {
				tables: candidates,
				pointerCount,
				pointerSlotsExamined,
				scanBytesExamined,
				scanBytesOmitted: Math.max(0, totalScanBytes - scanBytesExamined),
				methodTableValidationItemsExamined: validation.itemsExamined,
				truncated
			};
			truncated = !candidates.includeReachable(objectRoot, image);
			return {
				tables: candidates,
				pointerCount,
				pointerSlotsExamined,
				scanBytesExamined,
				scanBytesOmitted: Math.max(0, totalScanBytes - scanBytesExamined),
				methodTableValidationItemsExamined: validation.itemsExamined,
				truncated
			};
		};
		parseNativeAotPe = (bytes, expectedSha256, maximumSummaryBytes, loadedImageBase, limits = DEFAULT_NATIVE_AOT_PARSER_LIMITS) => {
			if (!Number.isSafeInteger(maximumSummaryBytes) || maximumSummaryBytes < 0) throw new Error("NativeAOT summary budget must be a non-negative safe integer");
			for (const limit of Object.values(limits)) if (!Number.isSafeInteger(limit) || limit < 0) throw new Error("NativeAOT parser limits must be non-negative safe integers");
			if (bytes.byteLength > limits.sourceBytes) return parsedSummary(nativeAotSnapshotOverCapacity(expectedSha256, bytes.byteLength, maximumSummaryBytes, limits), maximumSummaryBytes);
			const sha256 = createHash("sha256").update(bytes).digest("hex");
			if (sha256 !== expectedSha256) throw new NativeAotSnapshotIdentityError(expectedSha256, sha256);
			let image;
			try {
				image = new PeImage(bytes);
			} catch (cause) {
				return parsedSummary(notApplicable(sha256, cause instanceof Error ? cause.message : "Unsupported PE image", "unsupported-layout"), maximumSummaryBytes);
			}
			if (loadedImageBase !== undefined && BigInt(loadedImageBase) !== image.imageBase) return parsedSummary(notApplicable(sha256, "Ghidra loaded the PE at a base different from its preferred image base; relocation-aware metadata mapping is not implemented.", "unsupported-layout"), maximumSummaryBytes);
			const budget = new NativeAotParserBudget(limits);
			image.setBudget(budget);
			const directorySearch = findDirectory(image, bytes, budget);
			if (directorySearch.truncated) return parsedSummary({
				...notApplicable(sha256, "RTR signature scanning reached the NativeAOT parser work budget; a unique ReadyToRun directory was not established.", "no-rtr-header"),
				status: "partial",
				truncated: true,
				output_budget_bytes: maximumSummaryBytes,
				coverage: {
					pointer_candidates_examined: 0,
					pointer_slots_examined: 0,
					scan_bytes_examined: directorySearch.scanBytesExamined,
					scan_bytes_omitted: directorySearch.scanBytesOmitted,
					rtr_signature_scan_bytes_examined: directorySearch.scanBytesExamined,
					rtr_signature_scan_bytes_omitted: directorySearch.scanBytesOmitted,
					method_tables_recovered: 0,
					frozen_string_candidates: 0,
					work_units_examined: budget.workUnits,
					work_budget_units: budget.limits.workUnits,
					source_byte_budget_bytes: budget.limits.sourceBytes,
					working_memory_budget_bytes: budget.limits.workingMemoryBytes,
					working_memory_bytes_peak: budget.workingMemoryBytesPeak,
					...budget.truncationReason === undefined ? {} : { truncation_reason: budget.truncationReason },
					basis: "no-rtr-header"
				},
				diagnostics: ["No metadata hydration was attempted because signature coverage was incomplete."]
			}, maximumSummaryBytes);
			if (directorySearch.directory === null && directorySearch.matches === 0) return parsedSummary(notApplicable(sha256, "No supported ReadyToRun directory signature was found in initialized non-executable PE sections.", "no-rtr-header"), maximumSummaryBytes);
			if (directorySearch.matches !== 1 || directorySearch.directory === null) return parsedSummary(notApplicable(sha256, "Multiple plausible ReadyToRun directories were found; metadata identity is ambiguous.", "unsupported-layout"), maximumSummaryBytes);
			const directory = directorySearch.directory;
			if (directory.major !== 9 || directory.minor !== 1) return parsedSummary({
				...notApplicable(sha256, `RTR ${directory.major}.${directory.minor} is detected but this parser supports only the .NET 8 RTR 9.1 method-table layout.`, "unsupported-layout"),
				status: "partial",
				header_address: hex$1(directory.address),
				discovery: "signature-heuristic",
				format_major: directory.major,
				format_minor: directory.minor
			}, maximumSummaryBytes);
			const dehydrated = directory.sections.filter((section) => section.type === DEHYDRATED_DATA);
			if (dehydrated.length !== 1) return parsedSummary({
				...notApplicable(sha256, "RTR 9.1 directory does not contain exactly one DEHYDRATED_DATA section; metadata recovery is incomplete.", "unsupported-layout"),
				status: "partial",
				header_address: hex$1(directory.address),
				discovery: "signature-heuristic",
				format_major: directory.major,
				format_minor: directory.minor
			}, maximumSummaryBytes);
			let overlay = null;
			let hydrationError = null;
			let hydrationBudgetLimited = false;
			try {
				overlay = hydrate(image, dehydrated[0], budget);
			} catch (cause) {
				hydrationBudgetLimited = cause instanceof NativeAotParserBudgetError;
				hydrationError = nativeAotHydrationFailure(cause);
			}
			const discovered = discoverTables(image, overlay, budget);
			const frozen = directory.sections.find((section) => section.type === FROZEN_OBJECT_REGION);
			const isRecoveredStringTable = (address) => {
				const index = discovered.tables.find(address, budget);
				if (budget.truncationReason !== undefined || index < 0 || !discovered.tables.isIncluded(index)) return false;
				const table = discovered.tables.at(index);
				if (table === undefined || (table.flags & 2080374784) >>> 26 !== 20 || table.baseSize !== 22 || table.related === 0n) return false;
				const related = discovered.tables.find(table.related, budget);
				if (budget.truncationReason !== undefined) return false;
				return related >= 0 && discovered.tables.isIncluded(related);
			};
			const types = [];
			const frozenStrings = [];
			let frozenCandidates = 0;
			let frozenStringsOmitted = 0;
			let frozenScanBytesExamined = 0;
			let frozenStringDataBytesExamined = 0;
			let frozenScanTruncated = false;
			const frozenFirstCandidate = frozen === undefined ? 0n : frozen.start + 7n & ~7n;
			const frozenCandidateBound = frozen === undefined || frozen.end < frozenFirstCandidate + 14n ? 0 : Number((frozen.end - 14n - frozenFirstCandidate) / 8n + 1n);
			const discoveryReason = discovered.truncated && discovered.tables.includedCount === 0 ? "RTR 9.1 was found, but method-table discovery reached its resource budget before determining whether a unique System.Object root exists." : discovered.tables.includedCount === 0 ? "RTR 9.1 was found, but no unique System.Object method-table root could be recovered from the fully examined image pointers." : hydrationError;
			const recoveryReason = hydrationBudgetLimited && hydrationError !== null && discoveryReason !== hydrationError ? `${discoveryReason} ${hydrationError}` : discoveryReason;
			const reportLimitations = [
				"Only x64 PE32+ with RTR 9.1 is supported.",
				"No Ghidra database types, labels, functions, or bytes are created or changed.",
				"Names are address identities; original managed type names are unavailable.",
				"Metadata rows omitted to fit the NativeAOT report-byte budget are counted explicitly.",
				"Parser work, parser-owned typed buffers, NativeAOT report JSON, and MCP delivery have separate byte budgets; incomplete scans report examined and unexamined coverage.",
				...frozen === undefined ? ["The RTR directory has no FROZEN_OBJECT_REGION section."] : []
			];
			const reportFacts = {
				format: "dotnet-nativeaot",
				reason: recoveryReason,
				analysis_artifact_sha256: sha256,
				analysis_mode: "read-only-derived-overlay",
				header_address: hex$1(directory.address),
				discovery: "signature-heuristic",
				format_major: directory.major,
				format_minor: directory.minor,
				method_tables: discovered.tables.includedCount,
				output_budget_bytes: maximumSummaryBytes,
				derived_overlay: overlay === null ? null : {
					address: hex$1(overlay.base),
					size_bytes: overlay.sizeBytes,
					sha256: overlay.sha256
				},
				derived_memory: null,
				diagnostics: hydrationError === null ? [] : [`Read-only hydration stopped: ${hydrationError}`],
				limitations: reportLimitations
			};
			const coverageFacts = {
				pointer_candidates_examined: discovered.pointerCount,
				pointer_slots_examined: discovered.pointerSlotsExamined,
				scan_bytes_examined: discovered.scanBytesExamined,
				scan_bytes_omitted: discovered.scanBytesOmitted,
				rtr_signature_scan_bytes_examined: directorySearch.scanBytesExamined,
				rtr_signature_scan_bytes_omitted: directorySearch.scanBytesOmitted,
				method_table_validation_items_examined: discovered.methodTableValidationItemsExamined,
				work_budget_units: budget.limits.workUnits,
				source_byte_budget_bytes: budget.limits.sourceBytes,
				working_memory_budget_bytes: budget.limits.workingMemoryBytes,
				method_tables_recovered: discovered.tables.includedCount,
				basis: overlay === null ? "raw-image-pointer-scan" : "raw-image-and-rehydrated-pointer-scan"
			};
			const budgetSkeleton = {
				...reportFacts,
				status: "complete",
				types: [],
				frozen_strings: [],
				truncated: true,
				types_omitted: discovered.tables.includedCount,
				frozen_strings_omitted: frozenCandidateBound,
				coverage: {
					...coverageFacts,
					work_units_examined: budget.limits.workUnits,
					working_memory_bytes_peak: budget.limits.workingMemoryBytes,
					truncation_reason: "response-budget",
					frozen_string_candidates: 0,
					frozen_scan_bytes_examined: frozenCandidateBound * 8,
					frozen_string_data_bytes_examined: frozen === undefined ? 0 : Number(frozen.end - frozen.start),
					frozen_scan_bytes_omitted: frozenCandidateBound * 8
				}
			};
			let remainingSummaryBytes = maximumSummaryBytes - Buffer.byteLength(JSON.stringify(budgetSkeleton));
			if (remainingSummaryBytes < 0) throw new Error("NativeAOT metadata summary exceeds its report-byte budget");
			let typesOmitted = 0;
			discovered.tables.forEachIncluded((table) => {
				const row = {
					address: hex$1(table.address),
					type: null
				};
				const rowBytes = Buffer.byteLength(JSON.stringify(row)) + (types.length > 0 ? 1 : 0);
				if (rowBytes > remainingSummaryBytes) {
					typesOmitted++;
					return;
				}
				types.push(row);
				remainingSummaryBytes -= rowBytes;
			});
			if (frozen !== undefined) {
				let address = frozenFirstCandidate;
				while (address + 14n <= frozen.end) {
					if (!budget.consumeWork(8)) {
						frozenScanTruncated = true;
						break;
					}
					frozenScanBytesExamined += 8;
					const table = readU64(image.read(address, 8));
					if (table === null || !isRecoveredStringTable(table)) {
						address += 8n;
						continue;
					}
					frozenCandidates++;
					const length = readU32(image.read(address + 8n, 4));
					if (length === null || address + 14n + BigInt(length) * 2n > frozen.end) {
						address += 8n;
						continue;
					}
					const stringBytes = length * 2 + 2;
					if (!budget.consumeWork(stringBytes)) {
						frozenScanTruncated = true;
						break;
					}
					frozenStringDataBytesExamined += stringBytes;
					const raw = image.read(address + 12n, stringBytes);
					if (raw === null || raw.readUInt16LE(length * 2) !== 0) {
						address += 8n;
						continue;
					}
					if (!budget.consumeWork(stringBytes)) {
						frozenScanTruncated = true;
						break;
					}
					const rowPrefixBytes = Buffer.byteLength(JSON.stringify({
						address: hex$1(address),
						value: ""
					}));
					const rowBytes = rowPrefixBytes - 2 + jsonUtf16StringBytes(raw, length) + (frozenStrings.length > 0 ? 1 : 0);
					if (rowBytes > remainingSummaryBytes) {
						frozenStringsOmitted++;
						address += 8n;
						continue;
					}
					const row = {
						address: hex$1(address),
						value: raw.toString("utf16le", 0, length * 2)
					};
					frozenStrings.push(row);
					remainingSummaryBytes -= rowBytes;
					address += 8n;
				}
			}
			const truncated = discovered.truncated || frozenScanTruncated || typesOmitted > 0 || frozenStringsOmitted > 0;
			const truncationReason = budget.truncationReason ?? (typesOmitted > 0 || frozenStringsOmitted > 0 ? "response-budget" : undefined);
			const summary = {
				...reportFacts,
				status: truncated || hydrationError !== null || discovered.tables.includedCount === 0 ? "partial" : "complete",
				types,
				frozen_strings: frozenStrings,
				truncated,
				types_omitted: typesOmitted,
				frozen_strings_omitted: frozenStringsOmitted,
				coverage: {
					...coverageFacts,
					work_units_examined: budget.workUnits,
					working_memory_bytes_peak: budget.workingMemoryBytesPeak,
					...truncationReason === undefined ? {} : { truncation_reason: truncationReason },
					frozen_string_candidates: frozenCandidates,
					frozen_scan_bytes_examined: frozenScanBytesExamined,
					frozen_string_data_bytes_examined: frozenStringDataBytesExamined,
					frozen_scan_bytes_omitted: Math.max(0, frozenCandidateBound * 8 - frozenScanBytesExamined)
				}
			};
			if (Buffer.byteLength(JSON.stringify(summary)) > maximumSummaryBytes) throw new Error("NativeAOT metadata summary exceeded its report-byte budget after serialization");
			const readTypeDetail = (address, maximumBytes) => {
				if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 0) return undefined;
				if (!/^0x[0-9a-f]+$/iu.test(address)) return undefined;
				let tableAddress;
				try {
					tableAddress = BigInt(address);
				} catch {
					return undefined;
				}
				const detailBudget = new NativeAotParserBudget(limits);
				const tableIndex = discovered.tables.find(tableAddress, detailBudget);
				if (tableIndex < 0 || !discovered.tables.isIncluded(tableIndex)) return undefined;
				const table = discovered.tables.at(tableIndex);
				if (table === undefined) return undefined;
				const metadata = {
					source: "read-only-derived-overlay",
					format: "dotnet-nativeaot",
					status: "complete",
					header_address: hex$1(directory.address),
					format_major: directory.major,
					format_minor: directory.minor,
					method_table_address: hex$1(table.address),
					name_origin: "generated",
					original_name: null,
					base_size_bytes: table.baseSize,
					related_type: table.related === 0n ? null : {
						address: hex$1(table.related),
						type: null
					},
					interfaces: [],
					virtual_slots: [],
					derived_memory: null,
					truncated: true,
					virtual_slots_omitted: table.slotsCount,
					interfaces_omitted: table.interfacesCount,
					output_budget_bytes: maximumBytes,
					diagnostics: [],
					limitations: [
						"Address-derived MethodTable identity; no original managed type name is available.",
						"This result is parser-derived and does not claim that Ghidra defined a database DataType.",
						"Slot and interface details are generated only for the requested address and bounded by the NativeAOT report-byte budget."
					]
				};
				let remaining = maximumBytes - Buffer.byteLength(JSON.stringify(metadata));
				if (remaining < 0) {
					metadata.diagnostics.push("The NativeAOT detail report budget is too small for the requested MethodTable summary.");
					metadata.truncated = true;
					metadata.status = "partial";
					return Buffer.byteLength(JSON.stringify(metadata)) <= maximumBytes ? metadata : undefined;
				}
				const maxInterfaceRowBytes = Buffer.byteLength(JSON.stringify({
					address: `0x${"f".repeat(16)}`,
					type: null
				}));
				let interfacesOmitted = 0;
				for (let index = 0; index < table.interfacesCount; index++) {
					if (remaining < maxInterfaceRowBytes) {
						interfacesOmitted += table.interfacesCount - index;
						break;
					}
					if (!detailBudget.consumeWork(8)) {
						interfacesOmitted += table.interfacesCount - index;
						break;
					}
					const row = {
						address: hex$1(table.address),
						type: null
					};
					const value = readU64(image.read(table.address + 24n + BigInt((table.slotsCount + index) * 8), 8));
					if (value === null) {
						interfacesOmitted += table.interfacesCount - index;
						break;
					}
					row.address = hex$1(value);
					const rowBytes = Buffer.byteLength(JSON.stringify(row)) + (metadata.interfaces.length > 0 ? 1 : 0);
					if (rowBytes > remaining) {
						interfacesOmitted++;
						continue;
					}
					metadata.interfaces.push(row);
					remaining -= rowBytes;
				}
				const maxVirtualSlotRowBytes = Buffer.byteLength(JSON.stringify({
					slot: 65535,
					slot_address: `0x${"f".repeat(16)}`,
					target_address: `0x${"f".repeat(16)}`,
					procedure_name: null,
					basis: "method-table-pointer"
				}));
				let slotsOmitted = 0;
				for (let slot = 0; slot < table.slotsCount; slot++) {
					if (remaining < maxVirtualSlotRowBytes) {
						slotsOmitted += table.slotsCount - slot;
						break;
					}
					if (!detailBudget.consumeWork(8)) {
						slotsOmitted += table.slotsCount - slot;
						break;
					}
					const value = readU64(image.read(table.address + 24n + BigInt(slot * 8), 8));
					if (value === null) {
						slotsOmitted += table.slotsCount - slot;
						break;
					}
					const row = {
						slot,
						slot_address: hex$1(table.address + 24n + BigInt(slot * 8)),
						target_address: value === 0n ? null : hex$1(value),
						procedure_name: null,
						basis: "method-table-pointer"
					};
					const rowBytes = Buffer.byteLength(JSON.stringify(row)) + (metadata.virtual_slots.length > 0 ? 1 : 0);
					if (rowBytes > remaining) {
						slotsOmitted++;
						continue;
					}
					metadata.virtual_slots.push(row);
					remaining -= rowBytes;
				}
				const tableBytes = 24 + (table.slotsCount + table.interfacesCount) * 8;
				const descriptor = {
					address: hex$1(table.address),
					size_bytes: tableBytes,
					sha256: "0".repeat(64),
					file_offset: null
				};
				const withDescriptor = {
					...metadata,
					derived_memory: descriptor
				};
				const descriptorBytes = Buffer.byteLength(JSON.stringify(withDescriptor)) - Buffer.byteLength(JSON.stringify(metadata));
				if (descriptorBytes <= remaining && detailBudget.consumeWork(tableBytes)) {
					const raw = image.read(table.address, tableBytes);
					if (raw !== null) {
						metadata.derived_memory = {
							...descriptor,
							sha256: createHash("sha256").update(raw).digest("hex")
						};
						remaining -= descriptorBytes;
					}
				}
				if (detailBudget.truncationReason !== undefined) metadata.diagnostics.push("MethodTable memory hashing stopped at the parser work budget.");
				metadata.interfaces_omitted = interfacesOmitted;
				metadata.virtual_slots_omitted = slotsOmitted;
				metadata.truncated = discovered.truncated || hydrationError !== null || detailBudget.truncationReason !== undefined || interfacesOmitted > 0 || slotsOmitted > 0 || metadata.derived_memory === null;
				if (metadata.truncated) metadata.status = "partial";
				if (Buffer.byteLength(JSON.stringify(metadata)) > maximumBytes) {
					metadata.derived_memory = null;
					metadata.interfaces_omitted += metadata.interfaces.length;
					metadata.interfaces.length = 0;
					metadata.virtual_slots_omitted += metadata.virtual_slots.length;
					metadata.virtual_slots.length = 0;
					metadata.diagnostics.push("MethodTable detail rows were omitted because the final serialized report exceeded its byte budget.");
					metadata.truncated = true;
					metadata.status = "partial";
					if (Buffer.byteLength(JSON.stringify(metadata)) > maximumBytes) return undefined;
				}
				return metadata;
			};
			return {
				summary,
				readTypeDetail
			};
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraAnalysisProfile.js
var sharedAnalysisSemantics, ghidraPinnedLanguage, languageOverrideConflict, binaryLoaderPolicy, resolveGhidraAnalysisProfile, ghidraProfileLanguageOverride, sameGhidraLanguageOverride, ghidraProfileDisabledAnalyzers, sameGhidraDisabledAnalyzers, createGhidraProfile, existingGhidraAnalysisProfile;
function init_GhidraAnalysisProfile() {
	return (init_GhidraAnalysisProfile = __esmMin((() => {
		init_functionCoordinateContext();
		init_analysisProfile();
		init_analysisErrorCore();
		init_configurationErrors();
		init_providerAdapterError();
		init_result();
		init_GhidraDisabledAnalyzers();
		init_GhidraMipsProfile();
		init_GhidraRiscvProfile();
		init_GhidraPowerPcProfile();
		init_GhidraRawBinaryLanguage();
		init_GhidraDolProfile();
		init_GhidraPspProfile();
		init_GhidraPspExtension();
		init_nativeAotPe();
		sharedAnalysisSemantics = {
			annotation_policy: "atomic-function-entry-metadata-v1",
			load_image_observations: "source-mappings-entry-context-v2",
			function_body_evidence: "complete-inclusive-ranges-v1",
			function_references: "complete-body-and-entry-reference-manager-v2",
			call_relationship_coverage: "function-body-call-coverage-v5",
			function_dossier_coverage: "observed-facets-and-call-relationships-v1",
			string_inventory_evidence: "defined-data-coverage-v1",
			location_resolution: "explicit-address-exact-entry-symbol-first-v3",
			procedure_file_offset_resolution: "address-first-unique-target-source-mapping-v2",
			instruction_flow_evidence: "decoded-return-pcode-v1",
			instruction_status: "unlisted-address-without-decode-v1",
			instruction_references: "exact-address-incoming-without-synthetic-entry-v2",
			function_boundary_observations: "ghidra-function-boundary-limitations-v4"
		};
		ghidraPinnedLanguage = (target) => ghidraMipsLanguageOverride(target) ?? ghidraRiscvLanguageOverride(target) ?? ghidraPowerPcLanguage(target);
		languageOverrideConflict = (override, constraint, pinned) => new ConfigurationError(constraint, { settings: [...pinned?.languageId === override.languageId ? [] : [{
			setting: "REA_GHIDRA_LANGUAGE_ID",
			constraint
		}], ...override.compilerSpecId === undefined || pinned?.compilerSpecId === override.compilerSpecId ? [] : [{
			setting: "REA_GHIDRA_COMPILER_SPEC_ID",
			constraint
		}]] });
		binaryLoaderPolicy = (target, installation) => ({
			target_kind: target.kind,
			target_format: target.format,
			architecture: target.architecture,
			available_architectures: [...target.availableArchitectures].sort(),
			import_mode: "ephemeral-source-immutable",
			...sharedAnalysisSemantics,
			no_return_repair: installation.platform === "win32" ? "disabled-windows-p0" : "returning-imports-decoded-return-v2",
			process_launch: installation.platform === "win32" ? "official-headless-script-v1" : "inspected-jvm-launch-support-v1",
			jump_table_evidence: "typed-case-default-blocks-v1",
			decompiler_jump_loads: true
		});
		resolveGhidraAnalysisProfile = async (target, identity, installation, resources, signal, languageOverride, disabledAnalyzers) => {
			if (signal?.aborted === true) return Promise.resolve(err(new AnalysisCancelledError("open_binary", { cause: signal.reason })));
			if (target.kind !== "executable") return Promise.resolve(ok({ profile: null }));
			if (installation.status === "unavailable") return Promise.resolve(err(new ProviderAdapterError(identity.id, "resolve_analysis_profile")));
			const mipsReason = ghidraProcessorUnsupportedReason(target);
			if (mipsReason !== null) return Promise.resolve(err(new AnalysisUnsupportedTargetError("resolve_analysis_profile", target.path, mipsReason)));
			if (isGhidraPspTarget(target) && languageOverride !== undefined) return err(languageOverrideConflict(languageOverride, "The bounded PSP Allegrex profile does not accept processor or compiler specification overrides."));
			const pspExtension = isGhidraPspTarget(target) ? await resolveGhidraPspExtension(installation, resources, signal) : null;
			if (pspExtension !== null && !pspExtension.ok) return pspExtension;
			const provider = {
				...identity,
				version: installation.providerVersion
			};
			const createProfile = (parameters) => createGhidraProfile(provider, parameters, target);
			const analyzerParameters = disabledAnalyzers === undefined || disabledAnalyzers.length === 0 ? { analyzer_preset: "ghidra-default" } : {
				analyzer_preset: ghidraDisabledAnalyzerPreset(disabledAnalyzers),
				analysis_options: { disabled_analyzers: [...disabledAnalyzers] }
			};
			if (target.format === "gamecube-dol") {
				const reason = ghidraDolLanguageUnsupportedReason(languageOverride);
				if (reason !== null && languageOverride !== undefined) return Promise.resolve(err(languageOverrideConflict(languageOverride, reason, {
					languageId: GHIDRA_GAMECUBE_DOL_LANGUAGE.languageId,
					...languageOverride.compilerSpecId === undefined ? {} : { compilerSpecId: languageOverride.compilerSpecId }
				})));
				const language = ghidraDolLanguage(languageOverride);
				return Promise.resolve(ok({ profile: createProfile({
					...binaryLoaderPolicy(target, installation),
					load_image_evidence: "independent-dol-section-mapping-v1",
					loader: "BinaryLoader",
					language_id: language.languageId,
					compiler_spec_id: language.compilerSpecId ?? "language-default",
					language_selection: languageOverride === undefined ? "provider-pinned-v1" : "configured-v1",
					entry_point: target.entryPoint,
					entry_seed: "external-entry-and-function-before-analysis-v1",
					...ghidraDolProfileParameters(target.dol),
					...analyzerParameters
				}) }));
			}
			if (target.format === "raw-binary") {
				if (languageOverride !== undefined) return Promise.resolve(err(languageOverrideConflict(languageOverride, "Processor or compiler specification overrides cannot replace the admitted raw-binary import.")));
				const language = ghidraRawBinaryLanguage(target.architecture);
				return Promise.resolve(ok({ profile: createProfile({
					...binaryLoaderPolicy(target, installation),
					load_image_evidence: "independent-raw-mapping-context-v4",
					loader: "BinaryLoader",
					language_id: language.languageId,
					compiler_spec_id: language.compilerSpecId,
					language_selection: "caller-supplied-v1",
					entry_point: target.entryPoint,
					entry_seed: "external-entry-and-function-before-analysis-v1",
					...analyzerParameters
				}) }));
			}
			const dosMz = target.format === "dos-mz";
			const dosCom = target.format === "dos-com";
			const dos = dosMz || dosCom;
			const pinnedLanguage = ghidraPinnedLanguage(target);
			const callerMaySelectLegacyMipsLanguage = target.architecture === "mips" && isLegacyMipsAdmission(target);
			if (pinnedLanguage !== undefined && target.architecture !== "powerpc" && !callerMaySelectLegacyMipsLanguage && languageOverride !== undefined && (languageOverride.languageId !== pinnedLanguage.languageId || languageOverride.compilerSpecId !== undefined && languageOverride.compilerSpecId !== pinnedLanguage.compilerSpecId)) return err(languageOverrideConflict(languageOverride, `The caller-selected processor or compiler specification is outside the verified ${target.architecture === "riscv" ? "generic little-endian RISC-V" : "endian-matched MIPS32"} profile. The requested override has not been changed.`, pinnedLanguage));
			const selectedLanguage = languageOverride ?? pinnedLanguage;
			if (dos && languageOverride !== undefined) return Promise.resolve(err(languageOverrideConflict(languageOverride, "Processor or compiler specification overrides cannot replace the admitted DOS real-mode import.")));
			return Promise.resolve(ok({ profile: createProfile({
				target_kind: target.kind,
				target_format: target.format,
				...target.format === "pe" ? {
					executable_role: target.executableRole ?? null,
					managed: target.managed ?? null,
					native_aot_metadata: {
						contract_revision: NATIVE_AOT_PROFILE_CONTRACT_REVISION,
						source_bytes: NATIVE_AOT_MAX_SOURCE_BYTES,
						work_units: NATIVE_AOT_MAX_WORK_UNITS,
						working_memory_bytes: NATIVE_AOT_MAX_WORKING_MEMORY_BYTES,
						report_bytes: NATIVE_AOT_MAX_REPORT_BYTES
					}
				} : {},
				architecture: target.architecture ?? null,
				available_architectures: [...target.availableArchitectures ?? []].sort(),
				import_mode: "ephemeral-source-immutable",
				...target.format === "pe" ? { pdb_observations: "program-info-v5" } : {},
				...installation.platform === "win32" && target.format === "pe" && (target.architecture === "arm" || target.architecture === "arm64") ? {
					windows_arm_pe_import: selectedLanguage === undefined ? "loader-selected-language-v1" : "explicit-language-v1",
					windows_arm_pe_machine: target.peMachine ?? null
				} : {},
				...sharedAnalysisSemantics,
				no_return_repair: installation.platform === "win32" ? "disabled-windows-p0" : "returning-imports-decoded-return-v2",
				process_launch: installation.platform === "win32" ? "official-headless-script-v1" : "inspected-jvm-launch-support-v1",
				...dos ? { load_image_evidence: dosCom ? "independent-com-mapping-context-v1" : "independent-mz-mapping-relocations-v2" } : {},
				jump_table_evidence: "typed-case-default-blocks-v1",
				decompiler_jump_loads: true,
				loader: dosMz ? "MzLoader" : dosCom ? "BinaryLoader" : "auto-from-header",
				language_id: dos ? "x86:LE:16:Real Mode" : selectedLanguage?.languageId ?? "auto-from-header",
				compiler_spec_id: dos ? "default" : selectedLanguage === undefined ? "auto-default" : selectedLanguage.compilerSpecId ?? "language-default",
				...languageOverride === undefined ? pinnedLanguage === undefined ? {} : { language_selection: "provider-pinned-v1" } : { language_selection: "configured-v1" },
				...dos ? {
					load_segment: "0x1000",
					address_coordinates: "linear-byte-offset"
				} : {},
				...dosCom ? {
					entry_offset: "0x100",
					register_context: {
						CS: "0x1000",
						DS: "0x1000",
						ES: "0x1000",
						SS: "0x1000"
					},
					entry_seed: "external-entry-and-function-before-analysis-v1"
				} : {},
				...analyzerParameters,
				...ghidraMipsProfileParameters(target, languageOverride),
				...ghidraRiscvProfileParameters(target),
				...ghidraPowerPcProfileParameters(target),
				...pspExtension?.ok === true ? {
					mips_support_lane: "psp-elf32-exec-eabi32-allegrex-v2",
					loader: "PspElfLoader",
					language_id: "Allegrex:LE:32:default",
					compiler_spec_id: "default",
					psp_extension: { ...pspExtension.value }
				} : {}
			}) }));
		};
		ghidraProfileLanguageOverride = (parameters) => {
			if (parameters.language_selection !== "configured-v1" && parameters.language_selection !== "provider-pinned-v1") return undefined;
			const languageId = parameters.language_id;
			const compilerSpecId = parameters.compiler_spec_id;
			if (typeof languageId !== "string" || typeof compilerSpecId !== "string") return undefined;
			return compilerSpecId === "language-default" ? { languageId } : {
				languageId,
				compilerSpecId
			};
		};
		sameGhidraLanguageOverride = (left, right) => left?.languageId === right?.languageId && left?.compilerSpecId === right?.compilerSpecId;
		ghidraProfileDisabledAnalyzers = (parameters) => {
			const options = parameters.analysis_options;
			if (typeof options !== "object" || options === null) return undefined;
			const disabled = options.disabled_analyzers;
			if (!Array.isArray(disabled)) return undefined;
			return disabled.every((name) => typeof name === "string") ? disabled : undefined;
		};
		sameGhidraDisabledAnalyzers = (left, right) => left === undefined || right === undefined ? left === right : left.length === right.length && left.every((name, index) => name === right[index]);
		createGhidraProfile = (provider, parameters, target) => createAnalysisProfile(provider, {
			...parameters,
			...target.kind === "executable" && target.format !== "mach-o-universal" ? { function_coordinate_context: createFunctionCoordinateContext({
				loader: parameters.loader ?? null,
				language_id: parameters.language_id ?? null,
				compiler_spec_id: parameters.compiler_spec_id ?? null,
				load_segment: parameters.load_segment ?? null,
				address_coordinates: parameters.address_coordinates ?? null,
				entry_point: parameters.entry_point ?? null
			}) } : {}
		});
		existingGhidraAnalysisProfile = (target, provider, project) => createAnalysisProfile(provider, {
			target_kind: target.kind,
			target_format: target.format,
			architecture: target.architecture ?? null,
			import_mode: "existing-project-private-copy-v1",
			...sharedAnalysisSemantics,
			annotation_policy: "read-only-existing-project-v1",
			existing_project: project,
			original_analysis: {
				completeness: "unknown",
				settings: "unknown"
			},
			no_return_repair: "disabled-existing-project",
			process_launch: "inspected-jvm-launch-support-v1"
		});
	})))();
}

//#endregion
//#region dist/ghidra/GhidraProjectSnapshot.js
var projectFileOperation, ghidraProjectCommitmentSchema, selectionFailure, entriesFor, absentProjectEntry, validateProject, visitProject, fingerprintGhidraProject, resolveGhidraProject, pathsOverlap, copyExistingGhidraProject;
function init_GhidraProjectSnapshot() {
	return (init_GhidraProjectSnapshot = __esmMin((() => {
		init_analysisErrorBase();
		init_GhidraFileArtifacts();
		init_ArtifactFileOperation();
		init_RegularFile();
		init_configurationErrors();
		init_unicodeCodePointOrder();
		init_ghidraExistingProject();
		projectFileOperation = async (path, operation, work) => {
			try {
				return await work();
			} catch (cause) {
				if (cause instanceof AnalysisError) throw cause;
				throw ghidraFileFailure(cause, operation, { path });
			}
		};
		ghidraProjectCommitmentSchema = z.strictObject({
			configured_path: z.string().refine(isAbsolute),
			project_path: z.string().refine(isAbsolute),
			project_name: z.string().min(1).refine((name) => basename(name) === name),
			program_name: ghidraProgramNameSchema,
			sha256: z.string().regex(/^[a-f0-9]{64}$/u)
		});
		selectionFailure = (message, setting = "REA_GHIDRA_PROJECT_PATH", diagnostics) => new ConfigurationError(message, {
			settings: [{
				setting,
				constraint: message
			}],
			...diagnostics === undefined ? {} : { diagnostics }
		});
		entriesFor = (name) => [`${name}.gpr`, `${name}.rep`];
		absentProjectEntry = (cause) => {
			if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return undefined;
			throw cause;
		};
		validateProject = async (root, name) => {
			if (!(await lstat(root).catch(absentProjectEntry))?.isDirectory()) throw selectionFailure(`Existing Ghidra project directory does not exist: ${root}`);
			const [markerName, dataName] = entriesFor(name);
			const marker = await lstat(join(root, markerName)).catch(absentProjectEntry);
			const data = await lstat(join(root, dataName)).catch(absentProjectEntry);
			if (!marker?.isFile() || !data?.isDirectory()) throw selectionFailure(`Existing Ghidra project requires a regular ${name}.gpr marker and ${name}.rep directory; restore saved .grez archives before selecting the project: ${root}`);
		};
		visitProject = async (root, name, visit, signal) => {
			const walk = async (path) => {
				assertArtifactReadActive(signal);
				const metadata = await lstat(join(root, path));
				if (!metadata.isFile() && !metadata.isDirectory()) throw selectionFailure(`Existing Ghidra project contains a symbolic link or non-regular entry: ${join(root, path)}`);
				await visit(path, metadata.isDirectory());
				if (metadata.isDirectory()) for (const child of (await readdir(join(root, path))).sort(compareUnicodeCodePoints)) await walk(join(path, child));
			};
			for (const entry of entriesFor(name)) await walk(entry);
		};
		fingerprintGhidraProject = async (root, name, resources, signal) => {
			assertArtifactReadActive(signal);
			await validateProject(root, name);
			const hash = createHash("sha256");
			const buffer = Buffer.allocUnsafe(64 * 1024);
			await visitProject(root, name, async (path, directory) => {
				hash.update(JSON.stringify([path.split(sep).join("/"), directory ? "directory" : "file"]) + "\n");
				if (directory) return;
				const file = join(root, path);
				await withArtifactRegularFile(file, resources, signal, async ({ handle, initial }) => {
					hash.update(String(initial.size) + "\n");
					for (let offset = 0; offset < initial.size;) {
						assertArtifactReadActive(signal);
						const { bytesRead } = await handle.read(buffer, 0, Math.min(buffer.length, initial.size - offset), offset);
						if (bytesRead === 0) throw new RegularFileChangedError(file);
						hash.update(buffer.subarray(0, bytesRead));
						offset += bytesRead;
					}
					if (!sameRegularFileState(initial, await handle.stat())) throw new RegularFileChangedError(file);
				});
			}, signal);
			return hash.digest("hex");
		};
		resolveGhidraProject = async (selection, target, resources, signal) => {
			return projectFileOperation(selection.path, "resolve_analysis_profile", async () => {
				assertArtifactReadActive(signal);
				const marker = await lstat(selection.path).catch(absentProjectEntry);
				if (marker === undefined) throw selectionFailure(`Existing Ghidra project marker does not exist: ${selection.path}`, "REA_GHIDRA_PROJECT_PATH", {
					system_code: "ENOENT",
					syscall: "lstat"
				});
				if (!marker.isFile()) throw selectionFailure(`Existing Ghidra project marker must be a regular file: ${selection.path}`);
				const projectName = basename(selection.path, ".gpr");
				const projectPath = await realpath(dirname(selection.path));
				const program = ghidraProgramNameSchema.safeParse(selection.programName ?? basename(target.path));
				if (!program.success) throw selectionFailure(program.error.message, "REA_GHIDRA_PROGRAM_NAME");
				const programName = program.data;
				return {
					configured_path: selection.path,
					project_path: projectPath,
					project_name: projectName,
					program_name: programName,
					sha256: await fingerprintGhidraProject(projectPath, projectName, resources, signal)
				};
			});
		};
		pathsOverlap = (first, second) => {
			const contains = (ancestor, descendant) => {
				const rel = relative(ancestor, descendant);
				return rel === "" || !isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${process.platform === "win32" ? "\\" : "/"}`);
			};
			return contains(first, second) || contains(second, first);
		};
		copyExistingGhidraProject = async (sourcePath, destinationRoot, options = {}) => {
			return projectFileOperation(sourcePath, "open_binary", async () => {
				const { signal, projectName = "rea-project", expectedSha256, resources } = options;
				assertArtifactReadActive(signal);
				const source = await realpath(sourcePath).catch(absentProjectEntry);
				const runtime = await realpath(dirname(destinationRoot)).catch(absentProjectEntry) ?? resolve(dirname(destinationRoot));
				if (source !== undefined && entriesFor(projectName).some((entry) => pathsOverlap(join(source, entry), runtime))) throw selectionFailure(`Existing Ghidra project directory overlaps the REA runtime directory; select a project outside the runtime: ${sourcePath}`);
				if (source === undefined) throw selectionFailure(`Existing Ghidra project directory does not exist: ${sourcePath}`);
				await validateProject(source, projectName);
				await visitProject(source, projectName, async (path, directory) => {
					const destination = join(destinationRoot, path);
					if (directory) await mkdir(destination, { mode: 448 });
					else await cp(join(source, path), destination, {
						dereference: true,
						errorOnExist: true,
						force: false
					});
					assertArtifactReadActive(signal);
				}, signal);
				if (expectedSha256 !== undefined) {
					if (resources === undefined) throw selectionFailure("Existing project verification requires an owned resource scope.");
					if (await fingerprintGhidraProject(destinationRoot, projectName, resources, signal) !== expectedSha256) throw new RegularFileChangedError(sourcePath);
				}
			});
		};
	})))();
}

//#endregion
//#region dist/providers/AnalysisClientCreation.js
var AnalysisClientCreation;
function init_AnalysisClientCreation() {
	return (init_AnalysisClientCreation = __esmMin((() => {
		init_AnalysisClientFailure();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_AnalysisCleanupLease();
		init_providerCleanupError();
		init_analysisErrorProjection();
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_providerAdapterError();
		init_analysisErrorCleanup();
		init_result();
		init_SharedStartupAttempt();
		init_AnalysisClientCleanup();
		AnalysisClientCreation = class {
			providerId;
			create;
			#inspectionResources = new ArtifactResourceScope();
			#inspectionOwner = {
				retain: (owner, resource) => this.#inspectionResources.retain({
					kind: "lease",
					resource,
					lease: AnalysisCleanupLease.forCloseOwner(owner, resource)
				}),
				run: (operation) => this.#inspectionResources.run(operation)
			};
			#attempt;
			#client;
			#failure;
			#closed = false;
			#clientLease;
			#closing;
			#closeOptions;
			constructor(providerId, create) {
				this.providerId = providerId;
				this.create = create;
			}
			get ownedClient() {
				return this.#client;
			}
			get readyClient() {
				return this.#closed || this.#attempt !== undefined || this.#failure !== undefined ? undefined : this.#client;
			}
			get reusable() {
				return !this.#closed && this.#attempt === undefined && this.#failure === undefined && this.#clientLease?.released !== true;
			}
			async acquire(operation, signal) {
				if (signal?.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
				if (this.#closed) return err(new ProviderAdapterError(this.providerId, operation, { diagnostics: { reason: "client_closed" } }));
				if (this.#failure?.cleanupIncomplete) return err(analysisClientFailureForOperation(this.#failure, this.providerId, operation));
				const ready = this.readyClient;
				if (ready !== undefined && this.#clientLease?.released !== true) return ok(ready);
				if (this.#clientLease?.released === true) {
					this.#client = undefined;
					this.#clientLease = undefined;
				}
				let attempt = this.#attempt;
				if (attempt === undefined) {
					this.#failure = undefined;
					attempt = new SharedStartupAttempt((ownerSignal) => Promise.resolve().then(() => this.#createOwned(ownerSignal)));
					const owned = attempt;
					this.#attempt = owned;
					void owned.promise.then((result) => {
						if (!result.ok) this.#failure = result.error;
						if (this.#attempt === owned) this.#attempt = undefined;
					});
				}
				const waited = await attempt.wait(signal);
				if (waited.status === "cancelled") return err(new AnalysisCancelledError(operation, { cause: signal?.reason }));
				if (!waited.value.ok) return err(analysisClientFailureForOperation(waited.value.error, this.providerId, operation));
				if (signal?.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
				return waited.value;
			}
			async #createOwned(signal) {
				if (signal.aborted) return err(new AnalysisCancelledError("create_analysis_client", { cause: signal.reason }));
				let primary;
				try {
					this.#client = await this.create(signal, this.#inspectionOwner);
				} catch (cause) {
					primary = cause instanceof AnalysisError ? cause : new ProviderAdapterError(this.providerId, "create_analysis_client", { cause });
				}
				const inspections = await this.#cleanupInspectionResources(() => this.#inspectionResources.retryCleanup());
				if (signal.aborted && primary === undefined) primary = new AnalysisCancelledError("create_analysis_client", { cause: signal.reason });
				if (!inspections.ok) primary = primary === undefined ? inspections.error : analysisErrorWithCleanupFailure(primary, inspections.error, "create_analysis_client").bindCleanupDependencies([primary, inspections.error]);
				if (primary !== undefined) {
					const closed = await this.#releaseClient(this.#closeOptions);
					return err(closed.ok ? primary : analysisErrorWithCleanupFailure(primary, closed.error, "create_analysis_client").bindCleanupDependencies([primary, closed.error]));
				}
				if (this.#client === undefined) throw new Error("Client creation completed without a client");
				return ok(this.#client);
			}
			async #cleanupInspectionResources(cleanup) {
				try {
					await cleanup();
					return ok(null);
				} catch (cause) {
					const observation = ArtifactReaderFailure.cleanupObservation(cause, "client prerequisite resources");
					const failure = new ProviderCleanupError(this.providerId, observation.resources, { reason: observation.reason }, {
						cause,
						operation: "create_analysis_client"
					});
					bindArtifactFileCleanup(cause, failure);
					return err(failure);
				}
			}
			close(options) {
				this.#closed = true;
				this.#closeOptions = options;
				this.#attempt?.close();
				this.#closing ??= Promise.resolve().then(async () => {
					await this.#attempt?.promise;
					const inspections = await this.#cleanupInspectionResources(() => this.#inspectionResources.close());
					const inspectionFailure = inspections.ok ? undefined : inspections.error;
					const closed = await this.#releaseClient(options);
					if (!closed.ok && inspectionFailure !== undefined) return err(analysisErrorWithCleanupFailure(closed.error, inspectionFailure, "create_analysis_client").bindCleanupDependencies([closed.error, inspectionFailure]));
					if (!closed.ok) return closed;
					if (inspectionFailure !== undefined) return err(inspectionFailure);
					return this.#failure?.cleanupIncomplete ? err(this.#failure) : ok(null);
				}).finally(() => {
					this.#closing = undefined;
				});
				return this.#closing;
			}
			async #releaseClient(options) {
				if (this.#client === undefined) return ok(null);
				const client = this.#client;
				this.#closeOptions = options;
				this.#clientLease ??= new AnalysisCleanupLease(async () => {
					const result = await closeAnalysisClient(client, this.providerId, this.#closeOptions);
					if (!result.ok) throw result.error;
				});
				try {
					await this.#clientLease.release();
					return ok(null);
				} catch (cause) {
					const failure = new ProviderCleanupError(this.providerId, cause instanceof AnalysisError && cause.cleanupResources.length > 0 ? cause.cleanupResources : ["provider-client"], {
						reason: "Client creation retains its exact client until close confirms release",
						...cause instanceof AnalysisError ? { client_close_failure: projectAnalysisError(cause) } : {}
					}, {
						cause,
						operation: "create_analysis_client"
					});
					failure.bindCleanupResourceOwner(this.#clientLease);
					this.#clientLease.bindCleanupError(failure);
					return err(failure);
				}
			}
		};
	})))();
}

//#endregion
//#region dist/providers/DeferredAnalysisClient.js
var DeferredAnalysisClient;
function init_DeferredAnalysisClient() {
	return (init_DeferredAnalysisClient = __esmMin((() => {
		init_analysisErrorBase();
		init_providerAdapterError();
		init_result();
		init_AnalysisClientCreation();
		DeferredAnalysisClient = class {
			#creation;
			#providerId;
			executeIfReady = (operation, parameters, options) => this.#creation.readyClient?.executeIfReady?.(operation, parameters, options) ?? Promise.resolve(undefined);
			constructor(loadClient, providerId) {
				this.#creation = new AnalysisClientCreation(providerId, loadClient);
				this.#providerId = providerId;
			}
			execute = async (operation, parameters, options) => {
				try {
					const loaded = await this.#creation.acquire(operation, options?.signal);
					if (!loaded.ok) return loaded;
					if (this.#creation.readyClient !== loaded.value) return err(new ProviderAdapterError(this.#providerId, operation, { diagnostics: { reason: "client_closed" } }));
					return await loaded.value.execute(operation, parameters, options);
				} catch (cause) {
					if (cause instanceof AnalysisError) return err(cause);
					return err(new ProviderAdapterError(this.#providerId, operation, { cause }));
				}
			};
			runtimeLineageSnapshots() {
				return this.#creation.ownedClient?.runtimeLineageSnapshots?.() ?? [];
			}
			requestActivitySnapshots() {
				return this.#creation.ownedClient?.requestActivitySnapshots?.() ?? [];
			}
			reuseReadiness() {
				if (!this.#creation.reusable || this.#creation.readyClient === undefined) return "blocked";
				return this.#creation.readyClient.reuseReadiness?.() ?? "unknown";
			}
			operationHealthSnapshot() {
				return this.#creation.ownedClient?.operationHealthSnapshot?.();
			}
			close = (options) => this.#creation.close(options);
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraLiteralSearch.js
var ghidraAsciiLiteralCandidate, filterGhidraLiteralCandidates;
function init_GhidraLiteralSearch() {
	return (init_GhidraLiteralSearch = __esmMin((() => {
		init_analysisSearch();
		ghidraAsciiLiteralCandidate = (pattern) => {
			const equivalents = new Map();
			let candidate = "";
			for (const character of pattern) {
				if (character.charCodeAt(0) < 128) {
					candidate += character.toLowerCase();
					continue;
				}
				let equivalent = equivalents.get(character);
				if (equivalent === undefined) {
					const matches = literalSubstringPredicate(character, false);
					equivalent = null;
					for (let ascii = 0; ascii < 128; ascii++) {
						const value = String.fromCharCode(ascii);
						if (matches(value)) {
							equivalent = value.toLowerCase();
							break;
						}
					}
					equivalents.set(character, equivalent);
				}
				if (equivalent === null) return null;
				candidate += equivalent;
			}
			return candidate;
		};
		filterGhidraLiteralCandidates = (value, pattern) => {
			if (!Array.isArray(value)) return value;
			const matches = literalSubstringPredicate(pattern, false);
			return value.filter((item) => item === null || typeof item !== "object" || Array.isArray(item) || typeof item.value !== "string" || matches(item.value));
		};
	})))();
}

//#endregion
//#region dist/process/LinuxCgroupMemory.js
var KERNEL_FILE_BYTES, MOUNT_INFO_BYTES, parseLinuxCgroupV2Path, parseLinuxCgroupOomKills, parseLinuxCgroupMemoryMax, mountInfoField, parseLinuxCgroup2Mounts, linuxCgroupDirectory, readLinuxCgroupMemoryState, readKernelFile;
function init_LinuxCgroupMemory() {
	return (init_LinuxCgroupMemory = __esmMin((() => {
		KERNEL_FILE_BYTES = 16 * 1024;
		MOUNT_INFO_BYTES = 4 * 1024 * 1024;
		parseLinuxCgroupV2Path = (value) => {
			let path;
			for (const line of value.split("\n")) {
				if (!line.startsWith("0::")) continue;
				if (path !== undefined) return undefined;
				path = line.slice(3);
			}
			if (path === undefined || !path.startsWith("/")) return undefined;
			return path.split("/").includes("..") ? undefined : path;
		};
		parseLinuxCgroupOomKills = (value) => {
			let count;
			for (const line of value.split("\n")) {
				const match = /^oom_kill ([0-9]+)$/u.exec(line);
				if (match === null) continue;
				if (count !== undefined) return undefined;
				count = Number(match[1]);
			}
			return count !== undefined && Number.isSafeInteger(count) ? count : undefined;
		};
		parseLinuxCgroupMemoryMax = (value) => {
			const token = value.trim();
			if (token === "max") return "max";
			if (!/^[0-9]+$/u.test(token)) return undefined;
			const bytes = Number(token);
			return Number.isSafeInteger(bytes) ? bytes : undefined;
		};
		mountInfoField = (value) => value.replace(/\\([0-7]{3})/gu, (_match, code) => String.fromCharCode(Number.parseInt(code, 8)));
		parseLinuxCgroup2Mounts = (value) => value.split("\n").flatMap((line) => {
			const fields = line.split(" ");
			const separator = fields.indexOf("-");
			const root = fields[3];
			const mountPoint = fields[4];
			if (separator < 6 || fields[separator + 1] !== "cgroup2" || root === undefined || mountPoint === undefined) return [];
			return [{
				root: mountInfoField(root),
				mountPoint: mountInfoField(mountPoint)
			}];
		});
		linuxCgroupDirectory = (mounts, path) => {
			let selected;
			for (const mount of mounts) {
				const rest = mount.root === "/" ? path : path === mount.root ? "/" : path.startsWith(`${mount.root}/`) ? path.slice(mount.root.length) : undefined;
				if (rest === undefined) continue;
				if (selected === undefined || mount.root.length > selected.mount.root.length) selected = {
					mount,
					rest
				};
			}
			return selected === undefined ? undefined : posix.resolve(selected.mount.mountPoint, `.${selected.rest}`);
		};
		readLinuxCgroupMemoryState = async (options = {}) => {
			if ((options.platform ?? process.platform) !== "linux") return undefined;
			const membership = await readKernelFile(options.procCgroupPath ?? "/proc/self/cgroup");
			const path = membership === undefined ? undefined : parseLinuxCgroupV2Path(membership);
			if (path === undefined) return undefined;
			const mountInfo = await readKernelFile(options.procMountInfoPath ?? "/proc/self/mountinfo", MOUNT_INFO_BYTES);
			const group = mountInfo === undefined ? undefined : linuxCgroupDirectory(parseLinuxCgroup2Mounts(mountInfo), path);
			if (group === undefined) return undefined;
			const events = await readKernelFile(posix.join(group, "memory.events"));
			const oomKills = events === undefined ? undefined : parseLinuxCgroupOomKills(events);
			if (oomKills === undefined) return undefined;
			const limit = await readKernelFile(posix.join(group, "memory.max"));
			return {
				path,
				oomKills,
				memoryMax: limit === undefined ? null : parseLinuxCgroupMemoryMax(limit) ?? null
			};
		};
		readKernelFile = async (path, maxBytes = KERNEL_FILE_BYTES) => {
			try {
				const handle = await open(path, "r");
				try {
					const buffer = Buffer.alloc(maxBytes + 1);
					let length = 0;
					for (;;) {
						const { bytesRead } = await handle.read(buffer, length, buffer.length - length, null);
						if (bytesRead === 0) break;
						length += bytesRead;
						if (length > maxBytes) return undefined;
					}
					return buffer.subarray(0, length).toString("utf8");
				} finally {
					await handle.close();
				}
			} catch {
				return undefined;
			}
		};
	})))();
}

//#endregion
//#region dist/process/DecodedNdjsonLineBuffer.js
var DecodedNdjsonLineBuffer;
function init_DecodedNdjsonLineBuffer() {
	return (init_DecodedNdjsonLineBuffer = __esmMin((() => {
		DecodedNdjsonLineBuffer = class {
			#buffer = "";
			#fragments = [];
			/**
			* Consume a chunk and yield each complete, trimmed, nonblank line.
			* Unconsumed complete lines remain buffered if iteration stops early.
			*/
			*push(chunk) {
				this.#fragments.push(chunk);
				if (!chunk.includes("\n")) return;
				this.#buffer += this.#fragments.join("");
				this.#fragments = [];
				let newline = this.#buffer.indexOf("\n");
				while (newline >= 0) {
					const encodedLine = this.#buffer.slice(0, newline);
					this.#buffer = this.#buffer.slice(newline + 1);
					const line = encodedLine.trim();
					if (line.length > 0) yield line;
					newline = this.#buffer.indexOf("\n");
				}
			}
			/** Drop incomplete and unconsumed lines when a session closes. */
			reset() {
				this.#buffer = "";
				this.#fragments = [];
			}
		};
	})))();
}

//#endregion
//#region dist/process/ProviderRunLineage.js
var ProviderRunLineage;
function init_ProviderRunLineage() {
	return (init_ProviderRunLineage = __esmMin((() => {
		init_ProcessOwnershipObservation();
		ProviderRunLineage = class {
			#observation = null;
			/** Clear stale lineage before a new launch attempt. */
			reset() {
				this.#observation = null;
			}
			/** Observe a token-owned launcher without signaling it. */
			async observe(launch) {
				if (launch?.ownership === undefined) return;
				this.#observation = await observeOwnedProcessLineage(launch.ownership);
			}
			/** Return a detached copy suitable for caller-visible status. */
			snapshot() {
				return this.#observation === null ? null : structuredClone(this.#observation);
			}
		};
	})))();
}

//#endregion
//#region dist/process/ProviderDiagnosticRedaction.js
var redactCapturedTransportCredential;
function init_ProviderDiagnosticRedaction() {
	return (init_ProviderDiagnosticRedaction = __esmMin((() => {
		redactCapturedTransportCredential = (stream, token, replacement) => {
			if (token === undefined || token.length === 0) return stream.text;
			const { text } = stream;
			const cutOff = stream.observedBytes > stream.bytes;
			if (cutOff && !text.endsWith(token)) {
				const maximumPrefixLength = Math.min(text.length, token.length - 1);
				for (let prefixLength = maximumPrefixLength; prefixLength > 0; prefixLength -= 1) {
					if (text.endsWith(token.slice(0, prefixLength))) return `${text.slice(0, text.length - prefixLength).replaceAll(token, replacement)}${replacement}`;
				}
			}
			return text.replaceAll(token, replacement);
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraDiagnostics.js
var GHIDRA_PROCESS_DIAGNOSTIC_BYTES, GHIDRA_JVM_OOME_MARKER, createGhidraDiagnostics, ghidraFailureOutput, ghidraDiagnosticStream;
function init_GhidraDiagnostics() {
	return (init_GhidraDiagnostics = __esmMin((() => {
		init_ProviderDiagnosticRedaction();
		GHIDRA_PROCESS_DIAGNOSTIC_BYTES = 8 * 1024 * 1024;
		GHIDRA_JVM_OOME_MARKER = "java.lang.OutOfMemoryError";
		createGhidraDiagnostics = (options) => {
			if (options.runtimeRoot === undefined && options.launch === undefined && Object.keys(options.previous).length > 0) {
				const history = { ...options.previous };
				delete history.failure_output;
				if (options.scope === "request") {
					delete history.stdout;
					delete history.stderr;
					delete history.launch_support;
					history.diagnostic_scope = "request";
				}
				return history;
			}
			return {
				...options.scope === "request" ? { diagnostic_scope: "request" } : {},
				target_path: options.targetPath,
				target_sha256: options.targetSha256,
				...options.targetAdmission === undefined ? {} : { target_admission: options.targetAdmission },
				transport: options.transport,
				provider_version: options.providerVersion,
				profile_digest: options.profileDigest,
				...options.runId === undefined ? {} : { run_id: options.runId },
				...options.runtimeRoot === undefined ? {} : { runtime_root: options.runtimeRoot },
				...options.socketRoot === undefined ? {} : { socket_root: options.socketRoot },
				...options.endpointPath === undefined ? {} : { endpoint_path: options.endpointPath },
				...options.launch === undefined ? {} : {
					project_root: options.launch.projectRoot,
					ghidra_log_path: options.launch.ghidraLogPath,
					script_log_path: options.launch.scriptLogPath,
					process_id: options.launch.process.pid ?? null,
					...options.scope === "request" || options.launch.launchSupport === undefined ? {} : { launch_support: options.launch.launchSupport.map((output) => ({ ...output })) }
				},
				...options.launch?.configuredMaxHeap === undefined ? {} : { configured_jvm_max_heap: options.launch.configuredMaxHeap },
				...options.snapshot === undefined ? {} : {
					exit_code: options.snapshot.exitCode ?? null,
					exit_signal: options.snapshot.signal ?? null,
					stop_requested: options.snapshot.stopRequested === true,
					diagnostic_truncated: options.snapshot.diagnosticTruncated === true,
					output_incomplete: options.snapshot.outputIncomplete === true,
					...options.scope === "request" ? {} : {
						stdout: ghidraDiagnosticStream(options.snapshot.stdout, options.token),
						stderr: ghidraDiagnosticStream(options.snapshot.stderr, options.token)
					}
				},
				...options.failure_output === undefined ? {} : { failure_output: options.failure_output }
			};
		};
		ghidraFailureOutput = (scoped, token, drainIncomplete) => ({
			stdout: ghidraDiagnosticStream(scoped.snapshot.stdout, token),
			stderr: ghidraDiagnosticStream(scoped.snapshot.stderr, token),
			complete: scoped.complete && !drainIncomplete,
			observed_oome: (scoped.markers ?? []).map((marker) => {
				const bytes = Buffer.byteLength(marker.line, "utf8");
				return {
					stream: marker.stream,
					offset: marker.offset,
					line: redactCapturedTransportCredential({
						text: marker.line,
						bytes,
						observedBytes: marker.trailingContextIncomplete === true ? bytes + 1 : bytes
					}, token, "[REDACTED]"),
					line_complete: marker.trailingContextIncomplete !== true,
					...marker.truncated ? { truncated: true } : {},
					...marker.invalidUtf8 === true ? { invalid_utf8: true } : {}
				};
			})
		});
		ghidraDiagnosticStream = (stream, token) => ({
			text: redactCapturedTransportCredential(stream, token, "[REDACTED]"),
			bytes: stream.observedBytes,
			retained_bytes: stream.bytes,
			...stream.invalidUtf8 === true ? { invalid_utf8: true } : {}
		});
	})))();
}

//#endregion
//#region dist/ghidra/GhidraBridgeSources.js
var GHIDRA_BRIDGE_SOURCES;
function init_GhidraBridgeSources() {
	return (init_GhidraBridgeSources = __esmMin((() => {
		GHIDRA_BRIDGE_SOURCES = Object.freeze({
			bridge: "ReaGhidraBridge.java",
			bundleActivator: "ReaGhidraBundleActivator.java",
			extensions: "ReaGhidraExtensions.java",
			prepareCom: "ReaGhidraPrepareCom.java",
			prepareRaw: "ReaGhidraPrepareRaw.java",
			prepareDol: "ReaGhidraPrepareDol.java",
			applySeeds: "ReaGhidraApplySeeds.java",
			analysisOptions: "ReaGhidraAnalysisOptions.java",
			noReturnFix: "ReaGhidraNoReturnFix.java",
			mipsSoftFloat: "ReaGhidraMipsSoftFloat.java"
		});
	})))();
}

//#endregion
//#region dist/ghidra/GhidraAnalysisSeeds.js
var GHIDRA_SEED_FORMAT, MAX_GHIDRA_SEED_BYTES, MAX_GHIDRA_SEED_ENTRIES, MAX_GHIDRA_SEED_NAME_LENGTH, digest$1, count, ghidraSeedCommitmentSchema, ghidraSeedReportSchema, seedLineError, parseGhidraSeeds, normalizedSeeds, sha256$1, readSeeds, resolveSeedPath, resolveGhidraAnalysisSeeds, snapshotGhidraAnalysisSeeds, totalEntries, ghidraSeedFailure, ghidraSeedLimitations;
function init_GhidraAnalysisSeeds() {
	return (init_GhidraAnalysisSeeds = __esmMin((() => {
		init_configurationErrors();
		init_providerAdapterError();
		init_GhidraFileArtifacts();
		init_RegularFile();
		init_result();
		GHIDRA_SEED_FORMAT = "rea-ghidra-seeds-v1";
		MAX_GHIDRA_SEED_BYTES = 32 * 1024 * 1024;
		MAX_GHIDRA_SEED_ENTRIES = 1e6;
		MAX_GHIDRA_SEED_NAME_LENGTH = 2e3;
		digest$1 = z.string().regex(/^[a-f0-9]{64}$/u);
		count = z.int().nonnegative();
		ghidraSeedCommitmentSchema = z.strictObject({
			format: z.literal(GHIDRA_SEED_FORMAT),
			path: z.string().refine(isAbsolute, "Seed path must be absolute"),
			configured_path: z.string().refine(isAbsolute, "Seed path must be absolute"),
			sha256: digest$1,
			entries: z.strictObject({
				function: count,
				code: count,
				label: count
			})
		});
		ghidraSeedReportSchema = z.strictObject({
			format: z.literal(GHIDRA_SEED_FORMAT),
			sha256: digest$1,
			entries: count,
			function_created: count,
			function_existing: count,
			function_failed: count,
			code_decoded: count,
			code_failed: count,
			label_applied: count,
			label_failed: count,
			unmapped: count
		});
		seedLineError = (line, constraint) => new ConfigurationError("Invalid REA environment configuration", { settings: [{
			setting: "REA_GHIDRA_SEED_FILE",
			constraint: `line ${line}: ${constraint}`
		}] });
		parseGhidraSeeds = (text) => {
			const entries = [];
			const seen = new Set();
			const lines = text.split("\n");
			for (const [index, raw] of lines.entries()) {
				const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
				if (line.trim() === "" || line.startsWith("#")) continue;
				const number = index + 1;
				const fields = line.split("	");
				if (fields.length < 2 || fields.length > 3) return err(seedLineError(number, "expected address<TAB>kind[<TAB>name]"));
				const [address, kind, name] = fields;
				if (address === undefined || !/^0x[0-9a-fA-F]{1,16}$/u.test(address)) return err(seedLineError(number, "address must be 0x-prefixed hex"));
				if (kind !== "function" && kind !== "code" && kind !== "label") return err(seedLineError(number, "kind must be function, code or label"));
				if (name !== undefined && (name.length === 0 || name.length > 2e3 || /[\s\0]/u.test(name))) return err(seedLineError(number, `name must be 1..${MAX_GHIDRA_SEED_NAME_LENGTH} characters without whitespace`));
				if (kind === "label" && name === undefined) return err(seedLineError(number, "a label seed requires a name"));
				if (kind === "code" && name !== undefined) return err(seedLineError(number, "a code seed takes no name; add a label seed"));
				const value = BigInt(address);
				const key = `${value.toString(16)}:${kind}`;
				if (seen.has(key)) return err(seedLineError(number, `duplicate ${kind} seed at ${address}`));
				seen.add(key);
				entries.push({
					address: value,
					kind,
					...name === undefined ? {} : { name }
				});
				if (entries.length > 1e6) return err(seedLineError(number, `more than ${MAX_GHIDRA_SEED_ENTRIES} seed entries`));
			}
			return ok(entries);
		};
		normalizedSeeds = (entries) => entries.map((entry) => `0x${entry.address.toString(16)}\t${entry.kind}${entry.name === undefined ? "" : `\t${entry.name}`}\n`).join("");
		sha256$1 = (bytes) => createHash("sha256").update(bytes).digest("hex");
		readSeeds = (path, resources, signal) => readGhidraProfileArtifact(path, MAX_GHIDRA_SEED_BYTES, resources, signal, (bytes) => {
			let text;
			try {
				text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
			} catch {
				throw seedLineError(0, "file is not valid UTF-8");
			}
			const parsed = parseGhidraSeeds(text);
			if (!parsed.ok) throw parsed.error;
			return parsed.value;
		});
		resolveSeedPath = async (configured) => {
			const selected = await stat(configured);
			if (!selected.isFile()) throw new NonRegularFileReadError(configured, selected.isDirectory());
			return realpath(configured);
		};
		resolveGhidraAnalysisSeeds = async (configured, resources, signal) => resources.run(async () => {
			if (configured === undefined) return ok(undefined);
			let entries;
			let path;
			try {
				path = await resolveSeedPath(configured);
				entries = await readSeeds(path, resources, signal);
			} catch (cause) {
				return err(ghidraFileFailure(cause, "resolve_analysis_profile", {
					setting: "REA_GHIDRA_SEED_FILE",
					path: configured
				}));
			}
			const normalized = normalizedSeeds(entries);
			const tally = {
				function: 0,
				code: 0,
				label: 0
			};
			for (const entry of entries) tally[entry.kind] += 1;
			return ok({
				format: GHIDRA_SEED_FORMAT,
				path,
				configured_path: configured,
				sha256: sha256$1(normalized),
				entries: tally
			});
		}).catch((cause) => err(ghidraFileFailure(cause, "resolve_analysis_profile", { setting: "REA_GHIDRA_SEED_FILE" })));
		snapshotGhidraAnalysisSeeds = async (commitment, runtimeRoot, resources, signal) => resources.run(async () => {
			ghidraSeedCommitmentSchema.parse(commitment);
			if (await resolveSeedPath(commitment.configured_path) !== commitment.path) throw new Error("Ghidra seed file resolved path differs from explicit configuration");
			const entries = await readSeeds(commitment.path, resources, signal);
			const normalized = normalizedSeeds(entries);
			if (sha256$1(normalized) !== commitment.sha256) throw new Error(`Ghidra seed file changed after the analysis profile was committed: ${commitment.path}`);
			const directory = join(runtimeRoot, "seeds");
			await mkdir(directory, { mode: 448 });
			const path = join(directory, "seeds.tsv");
			await writeGhidraProfileArtifact(path, normalized, resources, signal);
			return path;
		}).catch((cause) => {
			throw ghidraFileFailure(cause, "open_binary", {
				setting: "REA_GHIDRA_SEED_FILE",
				path: commitment.path
			});
		});
		totalEntries = (commitment) => commitment.entries.function + commitment.entries.code + commitment.entries.label;
		ghidraSeedFailure = (commitment, report, operation) => {
			if (commitment === undefined && report === undefined) return undefined;
			const reason = commitment === undefined ? "The Ghidra session reported analysis seeds that the profile did not commit." : report === undefined ? "The Ghidra session did not report the committed analysis seeds." : report.sha256 !== commitment.sha256 || report.entries !== totalEntries(commitment) ? "The Ghidra session applied analysis seeds that differ from the committed profile." : undefined;
			return reason === undefined ? undefined : new ProviderAdapterError("ghidra", operation, { diagnostics: { reason } });
		};
		ghidraSeedLimitations = (commitment, report) => commitment === undefined ? [] : [`Ghidra analysis was seeded before auto-analysis from ${commitment.path} (sha256 ${commitment.sha256}: ${commitment.entries.function} function, ${commitment.entries.code} code, ${commitment.entries.label} label entries). Seeded functions, code and names are caller assertions, not Ghidra discoveries.`, ...report === undefined ? [] : [`Seed outcome: ${report.function_created} functions created, ${report.function_existing} already present, ${report.function_failed} failed; ${report.code_decoded} code seeds decoded, ${report.code_failed} failed; ${report.label_applied} labels applied, ${report.label_failed} failed; ${report.unmapped} seeds outside initialized memory.`]];
	})))();
}

//#endregion
//#region dist/ghidra/GhidraRuntimeFile.js
var writeGhidraRuntimeFile;
function init_GhidraRuntimeFile() {
	return (init_GhidraRuntimeFile = __esmMin((() => {
		init_WindowsPrivateRuntime();
		writeGhidraRuntimeFile = async (path, content, platform) => {
			if (platform === "win32") {
				windowsPrivateRuntime(dirname(path)).writeFile(basename(path), content);
				return;
			}
			await writeFileAtomic(path, content, {
				encoding: "utf8",
				mode: 384
			});
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraJavaOptions.js
var OPTIONS_BYTES, jvmEnvironmentArguments, rejectJvmPlatformOverrides, argumentFileTokens, fileReference, environmentToken, readArgumentFile, prepareJdkJavaOptions;
function init_GhidraJavaOptions() {
	return (init_GhidraJavaOptions = __esmMin((() => {
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_RegularFile();
		init_BoundedFileBytes();
		init_GhidraRuntimeFile();
		OPTIONS_BYTES = 64 * 1024;
		jvmEnvironmentArguments = (value) => {
			const args = [];
			let token = "";
			let active = false;
			let quote;
			for (const character of value) {
				if (quote !== undefined) {
					if (character === quote) quote = undefined;
					else token += character;
				} else if (character === "'" || character === "\"") {
					quote = character;
					active = true;
				} else if (/[ \t\n\r\f\v]/u.test(character)) {
					if (active) args.push(token);
					token = "";
					active = false;
				} else {
					token += character;
					active = true;
				}
			}
			if (quote !== undefined) throw new Error("Invalid quoted Ghidra LaunchSupport JVM environment option");
			if (active) args.push(token);
			return args;
		};
		rejectJvmPlatformOverrides = (args) => {
			if (args.some((argument) => /^-Dos\.(?:arch|name)(?:=|$)/u.test(argument))) throw new Error("Ghidra LaunchSupport may not override os.arch or os.name; the native decompiler was validated for the inspected JVM platform.");
		};
		argumentFileTokens = (value) => {
			const args = [];
			let prefix = "", segment = "";
			let quote;
			let comment = false, active = false;
			const finish = () => {
				if (active) args.push(prefix + segment);
				prefix = "";
				segment = "";
				active = false;
				quote = undefined;
			};
			for (let index = 0; index < value.length; index += 1) {
				const character = value[index];
				if (comment) {
					if (character === "\r" || character === "\n") comment = false;
					continue;
				}
				if (quote !== undefined && character === "\\") {
					const next = value[++index];
					if (next === undefined) {
						active = false;
						break;
					}
					prefix += segment;
					segment = "";
					if (next === "\n" || next === "\r") {
						while (/[ \t\n\r\f]/u.test(value[index + 1] ?? "")) index += 1;
						if (index + 1 === value.length) {
							active = false;
							break;
						}
					} else prefix += {
						n: "\n",
						r: "\r",
						t: "	",
						f: "\f"
					}[next] ?? next;
				} else if (character === "\r" || character === "\n" || quote === undefined && /[ \t\f]/u.test(character)) {
					if (active) finish();
				} else if (quote === undefined && character === "#") {
					segment = "";
					active = false;
					comment = true;
				} else if ((character === "'" || character === "\"") && (quote === undefined || quote === character)) {
					prefix += segment;
					segment = "";
					active = true;
					quote = quote === undefined ? character : undefined;
				} else {
					segment += character;
					active = true;
				}
			}
			finish();
			return args;
		};
		fileReference = (value) => value.startsWith("@") && !value.startsWith("@@");
		environmentToken = (value) => value.split("'").map((part) => `'${part}'`).join("\"'\"");
		readArgumentFile = (path, resources, signal, remainingBytes) => withArtifactRegularFile(path, resources, signal, async ({ handle: file }) => {
			const data = await readBoundedFileBytes(file, remainingBytes, {
				signal,
				cancellationFailure: (reason) => new RegularFileOperationCancelled(reason)
			});
			if (data === undefined) throw new Error(`JDK_JAVA_OPTIONS argument files exceed the ${String(OPTIONS_BYTES)}-byte cumulative admission bound.`);
			const text = new TextDecoder("utf-8", {
				fatal: true,
				ignoreBOM: true
			}).decode(data);
			const tokens = argumentFileTokens(text);
			if (tokens.some(fileReference)) throw new Error("Ghidra LaunchSupport JDK_JAVA_OPTIONS argument files may not nest @ references.");
			rejectJvmPlatformOverrides(tokens);
			return {
				text,
				bytes: data.length,
				disablesExpansion: tokens.includes("--disable-@files")
			};
		}, "follow").catch((cause) => {
			if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") throw new Error(`Ghidra LaunchSupport JDK_JAVA_OPTIONS argument file is unreadable: ${path}`, { cause });
			throw cause;
		});
		prepareJdkJavaOptions = async (value, options) => {
			const assertActive = () => {
				if (options.signal?.aborted === true) throw new ArtifactReaderFailure("cancelled", "JDK_JAVA_OPTIONS preparation cancelled", { cause: options.signal.reason });
			};
			assertActive();
			const args = jvmEnvironmentArguments(value);
			rejectJvmPlatformOverrides(args);
			const disabledAt = args.indexOf("--disable-@files");
			if (!args.some((argument, index) => fileReference(argument) && (disabledAt < 0 || index < disabledAt))) return undefined;
			const resources = options.resources;
			const directory = options.directory;
			if (resources === undefined || directory === undefined) throw new Error("JDK_JAVA_OPTIONS argument files require a caller-owned resource scope and runtime root.");
			const snapshots = new Map();
			const prepared = [];
			let expansionEnabled = true;
			let bytes = 0, encodedBytes = 0;
			for (const argument of args) {
				assertActive();
				if (argument === "--disable-@files") expansionEnabled = false;
				let replacement = argument;
				if (expansionEnabled && fileReference(argument)) {
					const path = argument.slice(1);
					let snapshot = snapshots.get(path);
					if (snapshot === undefined) {
						if (path === "" || path.includes("\0")) throw new Error("Ghidra LaunchSupport JDK_JAVA_OPTIONS argument file is unreadable.");
						const content = await readArgumentFile(path, resources, options.signal, OPTIONS_BYTES - bytes);
						bytes += content.bytes;
						snapshot = {
							path: join(directory, `rea-jdk-options-${randomUUID()}.args`),
							bytes: content.bytes,
							disablesExpansion: content.disablesExpansion
						};
						await writeGhidraRuntimeFile(snapshot.path, content.text, options.platform);
						snapshots.set(path, snapshot);
					} else {
						bytes += snapshot.bytes;
						if (bytes > OPTIONS_BYTES) throw new Error(`JDK_JAVA_OPTIONS argument files exceed the ${String(OPTIONS_BYTES)}-byte cumulative admission bound.`);
					}
					replacement = `@${snapshot.path}`;
					if (snapshot.disablesExpansion) expansionEnabled = false;
				}
				const encoded = environmentToken(replacement);
				encodedBytes += Buffer.byteLength(encoded) + (prepared.length === 0 ? 0 : 1);
				if (encodedBytes > OPTIONS_BYTES) throw new Error(`Prepared JDK_JAVA_OPTIONS exceeds the ${String(OPTIONS_BYTES)}-byte environment admission bound.`);
				prepared.push(encoded);
			}
			assertActive();
			return prepared.join(" ");
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraJavaLaunch.js
var GHIDRA_LAUNCH_SUPPORT_CAPTURE_BYTES, GhidraLaunchSupportError, ghidraJavaLaunch;
function init_GhidraJavaLaunch() {
	return (init_GhidraJavaLaunch = __esmMin((() => {
		init_snapshotEnvironment();
		init_callerPath();
		init_ArtifactReader();
		init_GhidraJavaOptions();
		init_ExecFileOutput();
		GHIDRA_LAUNCH_SUPPORT_CAPTURE_BYTES = 64 * 1024;
		GhidraLaunchSupportError = class extends Error {
			outcome;
			cancellation;
			constructor(phase, cause) {
				super(`Ghidra LaunchSupport ${phase} failed`, { cause });
				this.name = "GhidraLaunchSupportError";
				this.cancellation = cause instanceof ExecFileOutputCancelledError ? { reason: cause.cause } : cause instanceof ArtifactReaderFailure ? cause.cancellation : undefined;
				const outcome = execFileOutputFailure(cause);
				this.outcome = outcome === undefined ? undefined : {
					...outcome,
					killed: this.cancellation === undefined ? outcome.killed : null,
					outputTruncated: this.cancellation === undefined ? outcome.outputTruncated : null
				};
			}
		};
		ghidraJavaLaunch = async (options) => {
			const supportRoot = dirname(options.analyzeHeadlessPath);
			const installRoot = dirname(supportRoot);
			const selectedJavaHome = options.javaHome ?? options.environment.JAVA_HOME;
			const command = selectedJavaHome === undefined ? options.platform === "win32" ? "java.exe" : "java" : appendCallerPath(selectedJavaHome, `bin/${options.platform === "win32" ? "java.exe" : "java"}`, options.platform);
			const isolatedProperties = [`-Duser.home=${options.homeRoot}`, `-Djava.io.tmpdir=${options.tempRoot}`];
			const supportArguments = [
				...isolatedProperties,
				.../^(?:OpenJDK|Java HotSpot\(TM\)) (?:64-Bit )?(?:Server|Client|Zero) VM$/u.test(options.javaVmName ?? "") ? ["-Xlog:disable", "-Xlog:all=warning:stderr"] : [],
				"-cp",
				appendCallerPath(supportRoot, "LaunchSupport.jar", options.platform),
				"LaunchSupport",
				installRoot
			];
			const environment = { ...snapshotEnvironment(options.environment, options.platform) };
			const supportOutput = async (phase) => {
				try {
					return await execFileOutput(command, [...supportArguments, phase], {
						env: environment,
						maxBuffer: GHIDRA_LAUNCH_SUPPORT_CAPTURE_BYTES,
						stopSignal: "SIGTERM",
						...options.signal === undefined ? {} : { signal: options.signal }
					});
				} catch (cause) {
					throw new GhidraLaunchSupportError(phase, cause);
				}
			};
			const configuredEnvironment = await supportOutput("-envvars");
			options.onStderr("-envvars", configuredEnvironment.stderr);
			for (const line of configuredEnvironment.stdout.split(/\r?\n/u)) {
				if (line === "") continue;
				const separator = line.indexOf("=");
				const sourceKey = line.slice(0, separator);
				const key = options.platform === "win32" ? sourceKey.toUpperCase() : sourceKey;
				if (separator < 1 || !/^[A-Za-z_][A-Za-z0-9_]*$/u.test(key)) throw new Error(`Invalid Ghidra LaunchSupport environment entry: ${line}`);
				if ((environment[key] ?? "") === "") environment[key] = line.slice(separator + 1);
			}
			const configuredMaxHeap = environment.GHIDRA_HEADLESS_MAXMEM || environment.GHIDRA_MAXMEM || "2G";
			for (const key of ["JAVA_TOOL_OPTIONS", "_JAVA_OPTIONS"]) rejectJvmPlatformOverrides(jvmEnvironmentArguments(environment[key] ?? ""));
			const preparedJdkJavaOptions = await prepareJdkJavaOptions(environment.JDK_JAVA_OPTIONS ?? "", {
				...options.resourceScope === undefined ? {} : { resources: options.resourceScope },
				...options.signal === undefined ? {} : { signal: options.signal },
				...options.argumentFileRoot === undefined ? {} : { directory: options.argumentFileRoot },
				platform: options.platform
			}).catch((cause) => {
				if (cause instanceof ArtifactReaderFailure) throw new GhidraLaunchSupportError("JDK_JAVA_OPTIONS", cause);
				throw cause;
			});
			if (preparedJdkJavaOptions !== undefined) environment.JDK_JAVA_OPTIONS = preparedJdkJavaOptions;
			const configuredArguments = await supportOutput("-vmargs");
			options.onStderr("-vmargs", configuredArguments.stderr);
			const vmArguments = configuredArguments.stdout.split(/\r?\n/u).filter((line) => line !== "");
			if (vmArguments.some((argument) => !argument.startsWith("-") || argument.includes("\0"))) throw new Error("Invalid Ghidra LaunchSupport JVM argument");
			rejectJvmPlatformOverrides(vmArguments);
			return {
				command,
				environment,
				configuredMaxHeap,
				...preparedJdkJavaOptions === undefined ? {} : { preparedJdkJavaOptions },
				arguments: [
					...vmArguments,
					...options.platform === "darwin" ? ["-Xdock:name=Ghidra-Headless"] : [],
					`-Xmx${configuredMaxHeap}`,
					"-XX:ParallelGCThreads=2",
					"-XX:CICompilerCount=2",
					"-Djava.awt.headless=true",
					...isolatedProperties,
					"-showversion",
					"-cp",
					appendCallerPath(installRoot, "Ghidra/Framework/Utility/lib/Utility.jar", options.platform),
					"ghidra.Ghidra",
					"ghidra.app.util.headless.AnalyzeHeadless",
					...options.arguments
				]
			};
		};
	})))();
}

//#endregion
//#region dist/ghidra/extensions/nativeaot/NativeAotReport.js
var report, validateNonRecoveryMetadata, validateNativeAotReport, validateRecoveredMetadata;
function init_NativeAotReport() {
	return (init_NativeAotReport = __esmMin((() => {
		report = z.object({
			id: z.literal("nativeaot"),
			integration_api: z.literal(1),
			source_revision: z.literal("effeb734fc570c32650f88b159608979dc7b423e"),
			source_revision_authority: z.literal("build-reported-unattested"),
			status: z.enum([
				"complete",
				"partial",
				"not_applicable",
				"unsupported",
				"failed"
			]),
			reason: z.string().nullable(),
			method_tables: z.int().nonnegative(),
			diagnostics: z.array(z.string()),
			header_address: z.string().regex(/^0x[0-9a-f]+$/u).optional(),
			discovery: z.enum(["symbol", "signature-heuristic"]).optional(),
			format_major: z.int().optional(),
			format_minor: z.int().optional(),
			derived_memory: z.object({
				address: z.string().regex(/^0x[0-9a-f]+$/u),
				size_bytes: z.int().nonnegative(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u),
				file_offset: z.null()
			}).optional(),
			coverage: z.strictObject({
				frozen_object_candidates: z.int().nonnegative(),
				frozen_objects_annotated: z.int().nonnegative(),
				basis: z.literal("rehydrated-pointer-candidates-and-committed-instance-types")
			}).optional(),
			types: z.array(z.object({
				address: z.string().regex(/^0x[0-9a-f]+$/u),
				type: z.string().min(1)
			})).optional()
		}).strict();
		validateNonRecoveryMetadata = (value, recovered) => {
			if (recovered) return null;
			if (value.reason === null || value.reason.trim().length === 0) return "NativeAOT non-recovery status omits its required reason.";
			return value.method_tables !== 0 || value.types !== undefined || value.derived_memory !== undefined || value.coverage !== undefined ? "NativeAOT non-recovery status carries recovered metadata." : null;
		};
		validateNativeAotReport = (value) => {
			if (value.status === "failed" && typeof value.result.loader_failure === "string" && value.result.loader_failure === value.reason) return null;
			const parsed = report.safeParse(value.result);
			if (!parsed.success || parsed.data.status !== value.status || parsed.data.reason !== value.reason) return "NativeAOT extension returned a malformed or inconsistent producer report.";
			return validateRecoveredMetadata(parsed.data);
		};
		validateRecoveredMetadata = (value) => {
			const recovered = ["complete", "partial"].includes(value.status);
			if (recovered && (value.method_tables === 0 || value.format_major !== 9 || value.format_minor !== 1 || value.types?.length !== value.method_tables || value.derived_memory === undefined || value.header_address === undefined || value.discovery === undefined || value.coverage === undefined || value.reason !== null)) return "NativeAOT recovery omitted its supported format, method-table inventory or derived-memory identity.";
			const nonRecoveryInvalid = validateNonRecoveryMetadata(value, recovered);
			if (nonRecoveryInvalid !== null) return nonRecoveryInvalid;
			const coverage = value.coverage;
			if (coverage !== undefined && (coverage.frozen_objects_annotated > coverage.frozen_object_candidates || value.status === "complete" && coverage.frozen_objects_annotated !== coverage.frozen_object_candidates)) return "NativeAOT recovery coverage contradicts its reported completion status.";
			const types = value.types ?? [];
			if (new Set(types.map((type) => type.address)).size !== types.length) return "NativeAOT recovery repeated a method-table identity.";
			return null;
		};
	})))();
}

//#endregion
//#region dist/ghidra/extensions/nativeaot/NativeAotAdapter.js
var nativeAotAdapter;
function init_NativeAotAdapter() {
	return (init_NativeAotAdapter = __esmMin((() => {
		init_NativeAotReport();
		nativeAotAdapter = {
			id: "nativeaot",
			entryClass: "rea.extensions.nativeaot.NativeAotExtension",
			configuredPath: (config) => config.ghidraNativeAotJar,
			unsupportedReason: (target, platform) => platform !== "linux" ? {
				constraint: "host",
				reason: "NativeAOT recovery is verified on Linux only; omit REA_GHIDRA_NATIVEAOT_JAR for ordinary native analysis."
			} : !["elf", "pe"].includes(target.format) || target.architecture !== "x86_64" || target.managed === true ? {
				constraint: "target",
				reason: "NativeAOT recovery requires an x86-64 ELF or native PE target on Linux; PE/CLI and ReadyToRun assemblies use inspect_managed_artifact; omit REA_GHIDRA_NATIVEAOT_JAR for ordinary native analysis."
			} : null,
			validate: validateNativeAotReport,
			limitations: [
				"Optional NativeAOT recovery is verified for .NET 8.0.22 RTR 9.1 Linux x64 ELF and Windows x64 PE targets on a Linux host. Other runtime layouts, target architectures and hosts are unsupported.",
				"Type names and relationships use recovery heuristics; original C# source and custom field layouts are not recovered. Rehydrated analysis-memory bytes are derived, without original file offsets or runtime observations.",
				"Method prototypes are Ghidra inferences, not original signatures. Pre-recovery conventions are retained; new functions use the loaded compiler default. Verify parameter roles against instructions and call sites.",
				"The configured extension retains its actual JAR digest. Its reported source revision is not an attestation of caller-supplied build bytes."
			]
		};
	})))();
}

//#endregion
//#region dist/ghidra/extensions/GhidraExtensions.js
var digest, ghidraExtensionSchema, ghidraExtensionResultSchema, adapters, MAX_EXTENSION_BYTES, readJar, resolveGhidraExtensions, validateGhidraExtensionProfile, extensionRefusalError, snapshotGhidraExtensions, validateGhidraExtensionResults, ghidraExtensionLimitations;
function init_GhidraExtensions() {
	return (init_GhidraExtensions = __esmMin((() => {
		init_analysisErrorCore();
		init_ArtifactFileOperation();
		init_GhidraFileArtifacts();
		init_jsonValue();
		init_result();
		init_NativeAotAdapter();
		digest = z.string().regex(/^[a-f0-9]{64}$/u);
		ghidraExtensionSchema = z.strictObject({
			id: z.string().regex(/^[a-z][a-z0-9\x2d]*$/u),
			path: z.string().refine(isAbsolute, "Extension path must be absolute"),
			configured_path: z.string().refine(isAbsolute, "Extension path must be absolute"),
			sha256: digest,
			entry_class: z.string().min(1),
			integration_api: z.literal(1)
		});
		ghidraExtensionResultSchema = z.strictObject({
			id: z.string().min(1),
			sha256: digest,
			status: z.enum([
				"complete",
				"partial",
				"not_applicable",
				"unsupported",
				"failed"
			]),
			reason: z.string().nullable(),
			result: jsonObjectSchema
		});
		adapters = [nativeAotAdapter];
		MAX_EXTENSION_BYTES = 8 * 1024 * 1024;
		readJar = (path, resources, signal) => readGhidraProfileArtifact(path, MAX_EXTENSION_BYTES, resources, signal, (bytes) => {
			if (bytes.length < 4 || bytes.readUInt32LE(0) !== 67324752) throw new Error(`Ghidra extension is not a JAR: ${path}`);
			return bytes;
		});
		resolveGhidraExtensions = async (config, target, platform, resources, signal) => resources.run(async () => {
			const extensions = [];
			for (const adapter of adapters) {
				if (signal?.aborted) return err(new AnalysisCancelledError("open_binary", { cause: signal.reason }));
				const configured = adapter.configuredPath(config);
				if (configured === undefined) continue;
				const refusal = adapter.unsupportedReason(target, platform);
				if (refusal !== null) return err(extensionRefusalError(refusal, target));
				try {
					const path = await realpath(configured);
					const bytes = await readJar(path, resources, signal);
					extensions.push({
						id: adapter.id,
						path,
						configured_path: configured,
						sha256: createHash("sha256").update(bytes).digest("hex"),
						entry_class: adapter.entryClass,
						integration_api: 1
					});
				} catch (cause) {
					return err(ghidraFileFailure(cause, "resolve_analysis_profile", {
						extension: adapter.id,
						path: configured
					}));
				}
			}
			if (signal?.aborted) return err(new AnalysisCancelledError("open_binary", { cause: signal.reason }));
			return ok(extensions);
		}).catch((cause) => err(ghidraFileFailure(cause, "resolve_analysis_profile")));
		validateGhidraExtensionProfile = (extensions, config, target, platform) => {
			const enabled = adapters.filter((adapter) => adapter.configuredPath(config) !== undefined);
			if (enabled.length !== extensions.length || new Set(extensions.map((extension) => extension.id)).size !== extensions.length) return "Configured Ghidra extension inventory differs from the resolved analysis profile.";
			for (const extension of extensions) {
				const adapter = enabled.find((value) => value.id === extension.id);
				if (adapter === undefined || adapter.entryClass !== extension.entry_class || adapter.configuredPath(config) !== extension.configured_path) return `Ghidra extension profile lacks matching explicit local configuration: ${extension.id}`;
				const refusal = adapter.unsupportedReason(target, platform);
				if (refusal !== null) return refusal.reason;
			}
			return null;
		};
		extensionRefusalError = (refusal, target) => refusal.constraint === "host" ? new AnalysisCapabilityUnavailableError("ghidra", "resolve_analysis_profile", refusal.reason, { userMessage: refusal.reason }) : new AnalysisUnsupportedTargetError("resolve_analysis_profile", target.path, refusal.reason, { remediationAction: refusal.reason });
		snapshotGhidraExtensions = async (extensions, runtimeRoot, resources, signal) => resources.run(async () => {
			assertArtifactReadActive(signal);
			if (extensions.length === 0) return [];
			for (const extension of extensions) {
				ghidraExtensionSchema.parse(extension);
				const adapter = adapters.find((value) => value.id === extension.id);
				if (adapter === undefined || adapter.entryClass !== extension.entry_class) throw new Error(`Unregistered Ghidra extension identity: ${extension.id}`);
				if (await realpath(extension.configured_path) !== extension.path) throw new Error(`Ghidra extension resolved path differs from explicit configuration: ${extension.id}`);
			}
			const directory = join(runtimeRoot, "extensions");
			await mkdir(directory, { mode: 448 });
			const result = [];
			for (const extension of extensions) {
				const bytes = await readJar(extension.path, resources, signal);
				if (createHash("sha256").update(bytes).digest("hex") !== extension.sha256) throw new Error(`Ghidra extension digest differs from committed profile: ${extension.id} (${extension.path})`);
				const path = join(directory, `${extension.id}.jar`);
				await writeGhidraProfileArtifact(path, bytes, resources, signal);
				result.push({
					...extension,
					path
				});
			}
			return result;
		}).catch((cause) => {
			throw ghidraFileFailure(cause, "open_binary");
		});
		validateGhidraExtensionResults = (expected, results) => {
			if (results.length !== expected.length || new Set(results.map((result) => result.id)).size !== results.length) return "Ghidra extension result inventory differs from its committed profile.";
			for (const extension of expected) {
				const result = results.find((value) => value.id === extension.id);
				const adapter = adapters.find((value) => value.id === extension.id);
				if (result === undefined || adapter === undefined || result.sha256 !== extension.sha256) return `Ghidra extension identity mismatch: ${extension.id}`;
				const invalid = adapter.validate(result);
				if (invalid !== null) return invalid;
			}
			return null;
		};
		ghidraExtensionLimitations = (extensions) => adapters.filter((adapter) => extensions.some((extension) => extension.id === adapter.id)).flatMap((adapter) => adapter.limitations);
	})))();
}

//#endregion
//#region dist/ghidra/GhidraLauncher.js
var GHIDRA_LAUNCH_COMMAND_OUTPUT_BYTES, GhidraLaunchError, ghidraLaunchCommandOutput, GhidraHeadlessLauncher, ownedGhidraLaunch, ownedGhidraProcess, ghidraHeadlessCommand, ghidraBatchStep, cleanupStartedProcess, validateExistingProjectOptions, ghidraHeadlessArguments, ghidraRuntimePaths, createGhidraRuntimeDirectories, ghidraLaunchEnvironment, ghidraHeadlessJavaOptions, isAborted$1;
function init_GhidraLauncher() {
	return (init_GhidraLauncher = __esmMin((() => {
		init_GhidraProjectSnapshot();
		init_GhidraBridgeSources();
		init_GhidraAnalysisSeeds();
		init_snapshotEnvironment();
		init_GhidraRuntimeFile();
		init_WindowsPrivateRuntime();
		init_WindowsBatchCommand();
		init_analysisErrorBase();
		init_analysisErrorCleanup();
		init_DarwinProcessRunTokenReader();
		init_analysisErrorCore();
		init_result();
		init_ExecFileOutput();
		init_boundedUtf8Text();
		init_ProviderDiagnosticRedaction();
		init_ProcessOwnership();
		init_ProviderProcess();
		init_GhidraInstallation();
		init_GhidraJavaLaunch();
		init_GhidraExtensions();
		init_GhidraPspExtension();
		GHIDRA_LAUNCH_COMMAND_OUTPUT_BYTES = 8 * 1024;
		GhidraLaunchError = class GhidraLaunchError extends Error {
			#partialLaunch;
			#capturedOutput;
			launchSupport;
			rollbackFailure;
			cleanupFailure;
			/** Known producer outcome, independent of a signal that changes during finalization. */
			primaryFailure;
			constructor(message, options) {
				const { partialLaunch, capturedOutput, launchSupport, rollbackFailure, cleanupFailure, primaryFailure, ...errorOptions } = options ?? {};
				super(message, errorOptions);
				this.name = "GhidraLaunchError";
				this.#partialLaunch = partialLaunch;
				this.rollbackFailure = rollbackFailure;
				this.primaryFailure = primaryFailure ?? (errorOptions.cause instanceof AnalysisError ? errorOptions.cause : errorOptions.cause instanceof GhidraLaunchError ? errorOptions.cause.primaryFailure : undefined);
				const inherited = errorOptions.cause instanceof DarwinProcessOwnershipInspectionError || errorOptions.cause instanceof GhidraLaunchError ? errorOptions.cause.cleanupFailure : errorOptions.cause instanceof AnalysisError && errorOptions.cause.cleanupIncomplete ? errorOptions.cause : undefined;
				this.cleanupFailure = cleanupFailure === undefined ? inherited : inherited === undefined || inherited === cleanupFailure ? cleanupFailure : analysisErrorWithCleanupFailure(inherited, cleanupFailure).bindCleanupDependencies([inherited, cleanupFailure]);
				const output = capturedOutput ?? (errorOptions.cause instanceof DarwinProcessOwnershipInspectionError || errorOptions.cause instanceof GhidraLaunchError ? errorOptions.cause.capturedOutput : undefined);
				this.#capturedOutput = output === undefined ? undefined : { ...output };
				this.launchSupport = (launchSupport ?? []).map((output) => ({ ...output }));
			}
			/** Process ownership retained for the client to retry an incomplete rollback. */
			get partialLaunch() {
				return this.#partialLaunch;
			}
			/** Launcher command outcome retained when a launch command reported one. */
			get capturedOutput() {
				return this.#capturedOutput === undefined ? undefined : { ...this.#capturedOutput };
			}
		};
		ghidraLaunchCommandOutput = (cause) => {
			if (cause instanceof DarwinProcessOwnershipInspectionError) return cause.capturedOutput;
			const failure = execFileOutputFailure(cause);
			if (failure === undefined) return undefined;
			return execFileFailureCapturedOutput(failure);
		};
		GhidraHeadlessLauncher = class {
			options;
			constructor(options) {
				this.options = {
					...options,
					environment: snapshotEnvironment(options.environment, options.platform)
				};
			}
			async launch(session, options = {}) {
				if (isAborted$1(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const paths = ghidraRuntimePaths(session.runtimeRoot);
				const platform = this.options.platform ?? process.platform;
				const existingProject = this.options.existingProject;
				let started;
				let configuredMaxHeap;
				const launchSupport = [];
				try {
					if (this.options.configurationDirectoryName === null) throw new GhidraLaunchError("Ghidra configuration directory identity is unresolved; restore application.version and application.release.name in the selected installation's application.properties.");
					const psp = this.options.pspExtension;
					validateExistingProjectOptions({
						...this.options,
						platform,
						...psp === undefined ? {} : { psp: true }
					});
					if (psp !== undefined) {
						const installedRoot = await realpath(join(dirname(this.options.analyzeHeadlessPath), "..", "Ghidra", "Extensions", "ghidra-allegrex"));
						if (installedRoot !== psp.root) throw new GhidraLaunchError("Allegrex profile does not belong to the selected Ghidra installation.");
						if (options.resourceScope === undefined) throw new GhidraLaunchError("PSP inspection requires a caller-owned resource scope.");
						const inspected = await inspectGhidraPspExtension(psp.root, psp.ghidra_version, options.resourceScope, options.signal);
						if (inspected.sha256 !== psp.sha256) throw new GhidraLaunchError("Installed Allegrex content changed since profile resolution; reopen the target to resolve a fresh profile.");
					}
					await createGhidraRuntimeDirectories(paths, platform, this.options.configurationDirectoryName);
					if (existingProject !== undefined) await copyExistingGhidraProject(existingProject.projectPath, paths.projectRoot, {
						signal: options.signal,
						projectName: existingProject.projectName,
						expectedSha256: existingProject.sha256,
						resources: options.resourceScope
					});
					let seedPath;
					let gamecubeDolSectionPath;
					let extensions = [];
					if (this.options.analysisSeeds !== undefined || (this.options.analysisExtensions?.length ?? 0) > 0) {
						if (options.resourceScope === undefined) throw new GhidraLaunchError("Configured Ghidra artifacts require a caller-owned resource scope.");
						if (this.options.analysisSeeds !== undefined) seedPath = await snapshotGhidraAnalysisSeeds(this.options.analysisSeeds, session.runtimeRoot, options.resourceScope, options.signal);
						extensions = await snapshotGhidraExtensions(this.options.analysisExtensions ?? [], session.runtimeRoot, options.resourceScope, options.signal);
					}
					await writeGhidraRuntimeFile(paths.descriptorPath, `${JSON.stringify({
						transport: session.transport,
						endpoint_path: session.endpointPath,
						token: session.token,
						run_id: session.runId,
						target_sha256: session.targetSha256,
						provider_version: session.providerVersion,
						profile_digest: session.profileDigest,
						...existingProject === undefined ? {} : { existing_project: true },
						...this.options.decompileTimeoutSeconds === undefined ? {} : { decompile_timeout_seconds: this.options.decompileTimeoutSeconds },
						...extensions.length === 0 ? {} : { analysis_extensions: extensions }
					})}\n`, platform);
					if (this.options.gamecubeDol !== undefined) {
						gamecubeDolSectionPath = join(dirname(paths.descriptorPath), "gamecube-dol-sections.txt");
						await writeGhidraRuntimeFile(gamecubeDolSectionPath, this.options.gamecubeDol.sectionFile, platform);
					}
					if (isAborted$1(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
					const headlessArguments = ghidraHeadlessArguments({
						platform,
						...psp === undefined ? {} : { psp: true },
						...this.options.mipsSoftFloat === undefined ? {} : { mipsSoftFloat: this.options.mipsSoftFloat },
						projectRoot: paths.projectRoot,
						targetPath: session.targetPath,
						...existingProject === undefined ? {} : { existingProject },
						bridgeScriptPath: this.options.bridgeScriptPath,
						descriptorPath: paths.descriptorPath,
						ghidraLogPath: paths.ghidraLogPath,
						scriptLogPath: paths.scriptLogPath,
						...this.options.dosCom === undefined ? {} : { dosCom: this.options.dosCom },
						...this.options.dosMz === undefined ? {} : { dosMz: this.options.dosMz },
						...this.options.rawBinary === undefined ? {} : { rawBinary: this.options.rawBinary },
						...this.options.gamecubeDol === undefined || gamecubeDolSectionPath === undefined ? {} : { gamecubeDol: {
							languageId: this.options.gamecubeDol.languageId,
							...this.options.gamecubeDol.compilerSpecId === undefined ? {} : { compilerSpecId: this.options.gamecubeDol.compilerSpecId },
							sectionFilePath: gamecubeDolSectionPath
						} },
						...this.options.languageOverride === undefined ? {} : { languageOverride: this.options.languageOverride },
						...seedPath === undefined ? {} : { seedPath },
						...this.options.disabledAnalyzers === undefined ? {} : { disabledAnalyzers: this.options.disabledAnalyzers }
					});
					const scriptCommand = ghidraHeadlessCommand({
						environment: this.options.environment,
						platform,
						analyzeHeadlessPath: this.options.analyzeHeadlessPath,
						arguments: headlessArguments,
						...this.options.comSpec === undefined ? {} : { comSpec: this.options.comSpec }
					});
					const environment = ghidraLaunchEnvironment(paths, this.options.javaHome, platform, scriptCommand.command, this.options.environment);
					if (platform !== "win32" && this.options.javaHome === undefined) throw new GhidraLaunchError("POSIX Ghidra requires its inspected JDK home");
					const inspectedJavaLaunch = await (this.options.javaLaunch ?? ghidraJavaLaunch)({
						platform,
						analyzeHeadlessPath: this.options.analyzeHeadlessPath,
						...this.options.javaHome === undefined ? {} : { javaHome: this.options.javaHome },
						...this.options.javaVmName === undefined ? {} : { javaVmName: this.options.javaVmName },
						homeRoot: paths.homeRoot,
						tempRoot: paths.tempRoot,
						argumentFileRoot: session.runtimeRoot,
						...options.resourceScope === undefined ? {} : { resourceScope: options.resourceScope },
						arguments: headlessArguments,
						environment,
						onStderr: (mode, stderr) => {
							if (stderr === "") return;
							const bytes = Buffer.byteLength(stderr);
							const redacted = redactCapturedTransportCredential({
								text: stderr,
								bytes,
								observedBytes: bytes
							}, session.token, "[REDACTED]");
							const bounded = boundedUtf8Text(redacted, GHIDRA_LAUNCH_COMMAND_OUTPUT_BYTES);
							launchSupport.push({
								mode,
								stderr: bounded.text,
								stderr_bytes: bytes,
								stderr_truncated: bounded.truncated
							});
						},
						...options.signal === undefined ? {} : { signal: options.signal }
					});
					configuredMaxHeap = platform === "win32" ? undefined : inspectedJavaLaunch.configuredMaxHeap;
					const command = platform === "win32" ? {
						...scriptCommand,
						environment: {
							...environment,
							...inspectedJavaLaunch.preparedJdkJavaOptions === undefined ? {} : { JDK_JAVA_OPTIONS: inspectedJavaLaunch.preparedJdkJavaOptions }
						}
					} : inspectedJavaLaunch;
					started = await (this.options.spawnProcess ?? spawnOwnedProviderProcess)({
						command: command.command,
						arguments: command.arguments,
						runId: session.runId,
						expectedCommand: platform !== "win32" ? command.command : null,
						windowsVerbatimArguments: platform === "win32",
						platform,
						env: command.environment,
						hostEnvironment: {},
						...options.signal === undefined ? {} : { signal: options.signal }
					}).catch((cause) => {
						if (options.signal?.aborted === true && cause === options.signal.reason) throw new AnalysisCancelledError("open_binary", { cause });
						throw cause;
					});
					const partialLaunch = ownedGhidraLaunch(started, paths, platform, launchSupport, configuredMaxHeap);
					await writeGhidraRuntimeFile(paths.ownershipPath, `${JSON.stringify({
						run_id: session.runId,
						transport: session.transport,
						endpoint_path: session.endpointPath,
						pid: started.ownership.leaderPid,
						process_group_id: started.ownership.processGroupId,
						parent_pid: process.pid,
						ownership_kind: platform === "win32" ? "windows-job-object" : "posix-process-group",
						launcher: command.command,
						headless_script: this.options.analyzeHeadlessPath,
						created_at: new Date().toISOString()
					})}\n`, platform);
					if (isAborted$1(options.signal)) {
						throw new AnalysisCancelledError("open_binary", { cause: options.signal?.reason });
					}
					return ok(partialLaunch);
				} catch (cause) {
					const cancellation = cause instanceof AnalysisCancelledError ? cause : (cause instanceof GhidraLaunchSupportError || cause instanceof DarwinProcessOwnershipInspectionError) && cause.cancellation !== undefined ? new AnalysisCancelledError("open_binary", { cause: cause.cancellation.reason }) : undefined;
					const capturedOutput = ghidraLaunchCommandOutput(cause);
					const launchFailure = new GhidraLaunchError("Ghidra headless launch failed", {
						cause,
						...cancellation === undefined ? {} : { primaryFailure: cancellation },
						launchSupport,
						...capturedOutput === undefined ? {} : { capturedOutput }
					});
					if (started === undefined) return err(launchFailure);
					const cleanupOwner = started;
					const rollback = await Promise.resolve().then(() => cleanupStartedProcess(cleanupOwner, platform)).then((result) => result.cleaned ? ok(null) : err({
						kind: "incomplete",
						result
					}), (cause) => err({
						kind: "rejected",
						cause
					}));
					if (!rollback.ok) {
						const partialLaunch = ownedGhidraLaunch(started, paths, platform, launchSupport, configuredMaxHeap);
						const primaryMessage = cancellation !== undefined ? cancellation.message : `Ghidra headless launch failed: ${cause instanceof Error ? cause.message : String(cause)}`;
						return err(new GhidraLaunchError(`${primaryMessage}; process cleanup remains incomplete`, {
							cause: new AggregateError([launchFailure, rollback.error.kind === "rejected" ? rollback.error.cause : rollback.error.result], "Ghidra launch rollback did not release its process", { cause: launchFailure }),
							partialLaunch,
							...launchFailure.primaryFailure === undefined ? {} : { primaryFailure: launchFailure.primaryFailure },
							rollbackFailure: rollback.error,
							...launchFailure.cleanupFailure === undefined ? {} : { cleanupFailure: launchFailure.cleanupFailure },
							launchSupport,
							...capturedOutput === undefined ? {} : { capturedOutput }
						}));
					}
					return err(launchFailure);
				}
			}
		};
		ownedGhidraLaunch = (spawned, paths, platform, launchSupport, configuredMaxHeap) => ({
			...ownedGhidraProcess(spawned, platform),
			projectRoot: paths.projectRoot,
			ghidraLogPath: paths.ghidraLogPath,
			scriptLogPath: paths.scriptLogPath,
			...configuredMaxHeap === undefined ? {} : { configuredMaxHeap },
			...launchSupport.length === 0 ? {} : { launchSupport: [...launchSupport] }
		});
		ownedGhidraProcess = (spawned, platform) => ({
			process: spawned.process,
			ownsProcessLifetime: true,
			ownership: spawned.ownership,
			cleanup: () => cleanupStartedProcess(spawned, platform)
		});
		ghidraHeadlessCommand = (options) => {
			if (options.platform !== "win32") return {
				command: options.analyzeHeadlessPath,
				arguments: [...options.arguments]
			};
			const command = ghidraBatchStep(() => windowsBatchCommand({
				environment: options.environment,
				batchPath: options.analyzeHeadlessPath,
				arguments: options.arguments,
				...options.comSpec === undefined ? {} : { comSpec: options.comSpec }
			}));
			if ((command.arguments.at(-1)?.length ?? 0) > 3e4) throw new GhidraLaunchError("Windows Ghidra command exceeds the P0 length limit");
			return command;
		};
		ghidraBatchStep = (step) => {
			try {
				return step();
			} catch (cause) {
				if (!(cause instanceof WindowsBatchCommandError)) throw cause;
				throw new GhidraLaunchError(cause.reason === "metacharacter" ? "Windows Ghidra P0 paths cannot contain command-interpreter metacharacters" : cause.message, { cause });
			}
		};
		cleanupStartedProcess = (started, platform) => started.cleanup !== undefined ? started.cleanup() : platform === "win32" ? Promise.resolve({
			cleaned: false,
			reason: "Windows Ghidra process has no owned cleanup capability"
		}) : cleanupOwnedProcessGroup(started.ownership);
		validateExistingProjectOptions = (options) => {
			const existing = options.existingProject;
			const rawBinary = options.rawBinary;
			const override = options.languageOverride;
			if (existing !== undefined) {
				if ((options.platform ?? process.platform) === "win32") throw new Error("An existing Ghidra project cannot be opened on the Windows launch path.");
				if (existing.programName.trim() === "") throw new Error("An existing Ghidra project requires a program name for -process.");
				if (options.psp === true) throw new Error("An existing Ghidra project cannot be combined with a PSP ELF import.");
				if (options.dosMz === true || options.dosCom === true) throw new Error("An existing Ghidra project cannot be combined with a DOS import.");
				if (rawBinary !== undefined) throw new Error("An existing Ghidra project cannot be combined with a raw-binary import.");
				if (override !== undefined) throw new Error("A Ghidra language override cannot be combined with an existing project.");
				if (options.mipsSoftFloat === true) throw new Error("MIPS soft-float storage applies only to a fresh import.");
				if (options.seedPath !== undefined || options.analysisSeeds !== undefined || (options.disabledAnalyzers?.length ?? 0) > 0) throw new Error("An existing project opens without analysis; analysis seeds and analyzer overrides do not apply.");
			}
		};
		ghidraHeadlessArguments = (options) => {
			const scriptPath = (options.platform ?? process.platform) === "win32" ? win32 : posix;
			const bridgeDirectory = scriptPath.dirname(options.bridgeScriptPath);
			const override = options.languageOverride;
			const rawBinary = options.rawBinary;
			const existing = options.existingProject;
			const gamecubeDol = options.gamecubeDol;
			validateExistingProjectOptions(options);
			if (gamecubeDol !== undefined && (options.psp === true || options.dosMz === true || options.dosCom === true || options.mipsSoftFloat === true || rawBinary !== undefined || override !== undefined)) throw new Error("A GameCube DOL import cannot be combined with another loader, language override, or analysis lane; its language is committed in the gamecubeDol option.");
			if (options.psp === true && (options.dosMz === true || options.dosCom === true || override !== undefined)) throw new Error("A PSP ELF import cannot be combined with DOS or a generic Ghidra language override.");
			if (options.psp === true && rawBinary !== undefined) throw new Error("A PSP ELF import cannot be combined with a raw-binary import.");
			if (options.mipsSoftFloat === true && (options.psp === true || options.dosMz === true || options.dosCom === true || rawBinary !== undefined)) throw new Error("MIPS soft-float storage applies only to a generic MIPS ELF import.");
			if (override !== undefined && (options.dosMz === true || options.dosCom === true)) throw new Error("A Ghidra language override cannot be combined with a DOS import.");
			if (override !== undefined && rawBinary !== undefined) throw new Error("A Ghidra language override cannot be combined with a raw-binary import.");
			if (rawBinary !== undefined && (options.dosMz === true || options.dosCom === true)) throw new Error("A raw-binary import cannot be combined with a DOS import.");
			return [
				options.projectRoot,
				existing?.projectName ?? "rea-project",
				...existing === undefined ? [
					"-import",
					options.targetPath,
					...gamecubeDol !== undefined ? [
						"-loader",
						"BinaryLoader",
						"-loader-baseAddr",
						"0x0",
						"-processor",
						gamecubeDol.languageId,
						...gamecubeDol.compilerSpecId === undefined ? [] : ["-cspec", gamecubeDol.compilerSpecId]
					] : options.dosMz === true ? [
						"-loader",
						"MzLoader",
						"-processor",
						"x86:LE:16:Real Mode",
						"-cspec",
						"default"
					] : options.dosCom === true ? [
						"-loader",
						"BinaryLoader",
						"-loader-baseAddr",
						"1000:0100",
						"-processor",
						"x86:LE:16:Real Mode",
						"-cspec",
						"default"
					] : rawBinary === undefined ? options.psp === true ? [
						"-loader",
						"PspElfLoader",
						"-processor",
						"Allegrex:LE:32:default",
						"-cspec",
						"default"
					] : override !== undefined ? [
						"-processor",
						override.languageId,
						...override.compilerSpecId === undefined ? [] : ["-cspec", override.compilerSpecId]
					] : [] : [
						"-loader",
						"BinaryLoader",
						"-loader-baseAddr",
						rawBinary.baseAddr,
						"-processor",
						rawBinary.languageId,
						"-cspec",
						rawBinary.compilerSpecId
					]
				] : ["-process", existing.programName],
				...existing === undefined ? ["-readOnly", "-deleteProject"] : ["-noanalysis", "-readOnly"],
				"-log",
				options.ghidraLogPath,
				"-scriptlog",
				options.scriptLogPath,
				"-scriptPath",
				bridgeDirectory,
				...options.dosCom === true ? ["-preScript", scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.prepareCom)] : [],
				...rawBinary === undefined ? [] : [
					"-preScript",
					scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.prepareRaw),
					rawBinary.languageId,
					rawBinary.baseAddr
				],
				...gamecubeDol === undefined ? [] : [
					"-preScript",
					scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.prepareDol),
					gamecubeDol.sectionFilePath
				],
				...options.seedPath === undefined ? [] : [
					"-preScript",
					scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.applySeeds),
					options.seedPath
				],
				...options.disabledAnalyzers === undefined || options.disabledAnalyzers.length === 0 ? [] : [
					"-preScript",
					scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.analysisOptions),
					options.disabledAnalyzers.join(",")
				],
				...existing !== undefined || (options.platform ?? process.platform) === "win32" ? [] : ["-postScript", scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.noReturnFix)],
				...options.mipsSoftFloat === true ? ["-postScript", scriptPath.join(bridgeDirectory, GHIDRA_BRIDGE_SOURCES.mipsSoftFloat)] : [],
				"-postScript",
				options.bridgeScriptPath,
				options.descriptorPath
			];
		};
		ghidraRuntimePaths = (runtimeRoot) => ({
			projectRoot: join(runtimeRoot, "project"),
			homeRoot: join(runtimeRoot, "home"),
			tempRoot: join(runtimeRoot, "tmp"),
			cacheRoot: join(runtimeRoot, "cache"),
			configRoot: join(runtimeRoot, "config"),
			dataRoot: join(runtimeRoot, "data"),
			descriptorPath: join(runtimeRoot, "session.json"),
			ownershipPath: join(runtimeRoot, "ownership.json"),
			ghidraLogPath: join(runtimeRoot, "ghidra.log"),
			scriptLogPath: join(runtimeRoot, "script.log")
		});
		createGhidraRuntimeDirectories = async (paths, platform, configReleaseDirectory) => {
			if (platform === "win32") {
				const runtime = windowsPrivateRuntime(dirname(paths.projectRoot));
				for (const path of [
					paths.projectRoot,
					paths.homeRoot,
					paths.tempRoot,
					paths.cacheRoot,
					paths.configRoot,
					paths.dataRoot
				]) runtime.mkdir(basename(path));
				const configRoot = basename(paths.configRoot);
				runtime.mkdir(win32.join(configRoot, "ghidra"));
				runtime.mkdir(win32.join(configRoot, "ghidra", configReleaseDirectory));
				return;
			}
			await Promise.all([
				paths.projectRoot,
				paths.homeRoot,
				paths.tempRoot,
				paths.cacheRoot,
				paths.configRoot,
				paths.dataRoot,
				join(paths.configRoot, "ghidra", configReleaseDirectory)
			].map((path) => mkdir(path, {
				recursive: true,
				mode: 448
			})));
		};
		ghidraLaunchEnvironment = (paths, javaHome, platform, executable, selectedEnvironment) => {
			return {
				...ghidraJavaEnvironment(javaHome, selectedEnvironment, platform),
				...ghidraHeadlessJavaOptions(paths.homeRoot, paths.tempRoot, platform),
				HOME: paths.homeRoot,
				TMPDIR: paths.tempRoot,
				...platform === "win32" ? {
					ComSpec: executable.replaceAll("/", "\\"),
					USERPROFILE: paths.homeRoot,
					APPDATA: paths.configRoot,
					LOCALAPPDATA: paths.cacheRoot,
					TEMP: paths.tempRoot,
					TMP: paths.tempRoot
				} : {},
				XDG_CACHE_HOME: paths.cacheRoot,
				XDG_CONFIG_HOME: paths.configRoot,
				XDG_DATA_HOME: paths.dataRoot
			};
		};
		ghidraHeadlessJavaOptions = (homeRoot, tempRoot, platform) => {
			const options = [`-Duser.home=${homeRoot}`, `-Djava.io.tmpdir=${tempRoot}`];
			if (platform === "win32") return {
				JDK_JAVA_OPTIONS: [...options, "-XX:-UsePerfData"].map((option) => ghidraBatchStep(() => quoteWindowsBatchToken(option))).join(" "),
				GHIDRA_HEADLESS_JAVA_OPTIONS: ""
			};
			return {
				JDK_JAVA_OPTIONS: "",
				GHIDRA_HEADLESS_JAVA_OPTIONS: ""
			};
		};
		isAborted$1 = (signal) => signal?.aborted === true;
	})))();
}

//#endregion
//#region dist/ghidra/protocol.js
var responseSchema, GhidraRemoteError, parseGhidraResponseLine, ghidraResponseResult;
function init_protocol() {
	return (init_protocol = __esmMin((() => {
		init_jsonValue();
		init_result();
		responseSchema = z.discriminatedUnion("ok", [z.strictObject({
			id: z.int().positive(),
			ok: z.literal(true),
			result: jsonValueSchema
		}), z.strictObject({
			id: z.int().positive(),
			ok: z.literal(false),
			error: z.object({
				code: z.string().min(1),
				message: z.string().min(1)
			}).strict()
		})]);
		GhidraRemoteError = class extends Error {
			code;
			constructor(code, message) {
				super(message);
				this.code = code;
				this.name = "GhidraRemoteError";
			}
		};
		parseGhidraResponseLine = (line) => {
			try {
				const parsed = JSON.parse(line);
				const response = responseSchema.safeParse(parsed);
				return response.success ? ok(response.data) : err(new Error("Ghidra bridge response has an invalid shape"));
			} catch (cause) {
				return err(new Error("Ghidra bridge response is not valid JSON", { cause }));
			}
		};
		ghidraResponseResult = (response) => response.ok ? ok(response.result) : err(new GhidraRemoteError(response.error.code, response.error.message));
	})))();
}

//#endregion
//#region dist/ghidra/GhidraResponseRouter.js
var GhidraResponseRouter;
function init_GhidraResponseRouter() {
	return (init_GhidraResponseRouter = __esmMin((() => {
		init_result();
		init_protocol();
		GhidraResponseRouter = class {
			#options;
			constructor(options) {
				this.#options = options;
			}
			/** Parse and settle one complete response line. */
			route(line) {
				const parsed = parseGhidraResponseLine(line);
				if (!parsed.ok) {
					this.#options.protocolFailure(parsed.error.message, parsed.error);
					return;
				}
				if (!this.#options.pending.has(parsed.value.id)) {
					if (parsed.value.id >= this.#options.nextId()) this.#options.protocolFailure("Ghidra returned an unknown response id");
					return;
				}
				const result = ghidraResponseResult(parsed.value);
				this.#options.pending.settle(parsed.value.id, result.ok ? result : err(this.#options.remoteFailure(result.error)));
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraSessionError.js
var _a, MAX_CAUSE_DEPTH, MAX_CAUSE_MESSAGE_BYTES, MAX_CAUSE_FIELD_BYTES, MAX_COMPILER_STDERR_BYTES, MAX_COMMAND_OUTPUT_BYTES, GHIDRA_STARTUP_DEADLINE_ELAPSED, GhidraSessionError, createGhidraSessionError, isGhidraInputFailureCode, bindGhidraSessionFailure, describeCause, describeErrorCause, causeCommandOutcome, causeCode, causeSignal, causeCompilerOutcome, boundedCompilerField, causeLaunchRollback, causeLaunchOutcome, nestedErrorCause;
function init_GhidraSessionError() {
	return (init_GhidraSessionError = __esmMin((() => {
		init_analysisErrorCleanup();
		init_analysisErrorBase();
		init_DarwinProcessRunTokenReader();
		init_boundedUtf8Text();
		init_GhidraJavaLaunch();
		init_GhidraLauncher();
		;
		MAX_CAUSE_DEPTH = 3;
		MAX_CAUSE_MESSAGE_BYTES = 2 * 1024;
		MAX_CAUSE_FIELD_BYTES = 1024;
		MAX_COMPILER_STDERR_BYTES = 8 * 1024;
		MAX_COMMAND_OUTPUT_BYTES = 8 * 1024;
		GHIDRA_STARTUP_DEADLINE_ELAPSED = "Ghidra startup deadline elapsed";
		GhidraSessionError = class extends Error {
			kind;
			diagnostics;
			timeoutMs;
			remoteCode;
			cleanupFailure;
			cancellation;
			partialObservation;
			concurrentCancellation;
			constructor(kind, message, diagnostics = {}, options = {}) {
				super(message, options);
				this.kind = kind;
				this.name = "GhidraSessionError";
				this.diagnostics = structuredClone(diagnostics);
				this.timeoutMs = options.timeoutMs;
				this.remoteCode = options.remoteCode;
				this.cleanupFailure = options.cleanupFailure;
				this.cancellation = options.cancellation;
				this.partialObservation = options.partialObservation;
				this.concurrentCancellation = options.concurrentCancellation;
			}
			/** Refresh diagnostics without discarding owned failure or cleanup facts. */
			withDiagnostics(diagnostics, message = this.message) {
				return this.#copy(diagnostics, this.cleanupFailure, message);
			}
			/** Join cleanup uncertainty, following both exact owners through later retry. */
			withCleanupFailure(cleanup, diagnostics = this.diagnostics) {
				const combined = this.cleanupFailure === undefined || this.cleanupFailure === cleanup ? cleanup : analysisErrorWithCleanupFailure(this.cleanupFailure, cleanup).bindCleanupDependencies([this.cleanupFailure, cleanup]);
				return this.#copy(diagnostics, combined);
			}
			/** Retain caller-safe completed facts without serializing snapshot byte buffers. */
			withPartialObservation(observation) {
				return this.#copy(this.diagnostics, this.cleanupFailure, this.message, observation);
			}
			/**
			* Keep this failure primary while recording that caller cancellation closed
			* the session before it settled, so projections do not promise reuse.
			*/
			withConcurrentCancellation(cancellation) {
				return this.#copy({
					...this.diagnostics,
					session_closed_by_cancellation: true
				}, this.cleanupFailure, this.message, this.partialObservation, cancellation);
			}
			#copy(diagnostics, cleanupFailure, message = this.message, partialObservation = this.partialObservation, concurrentCancellation = this.concurrentCancellation) {
				return new _a(this.kind, message, diagnostics, {
					...Object.hasOwn(this, "cause") ? { cause: this.cause } : {},
					...this.cancellation === undefined ? {} : { cancellation: this.cancellation },
					...this.timeoutMs === undefined ? {} : { timeoutMs: this.timeoutMs },
					...this.remoteCode === undefined ? {} : { remoteCode: this.remoteCode },
					...cleanupFailure === undefined ? {} : { cleanupFailure },
					...partialObservation === undefined ? {} : { partialObservation },
					...concurrentCancellation === undefined ? {} : { concurrentCancellation }
				});
			}
		};
		_a = GhidraSessionError;
		createGhidraSessionError = (failure) => new GhidraSessionError(failure.kind, failure.message, {
			...failure.diagnostics,
			failure_kind: failure.kind,
			failure_message: failure.message,
			...failure.remoteCode === undefined ? {} : {
				remote_code: failure.redact(failure.remoteCode),
				remote_message: failure.message
			}
		}, {
			...failure.cancellation === undefined ? {} : { cancellation: failure.cancellation },
			...failure.cause === undefined ? {} : { cause: failure.cause },
			...failure.timeoutMs === undefined ? {} : { timeoutMs: failure.timeoutMs },
			...failure.remoteCode === undefined ? {} : { remoteCode: failure.remoteCode }
		});
		isGhidraInputFailureCode = (code) => code === "invalid_request" || code === "not_found" || code === "ambiguous";
		bindGhidraSessionFailure = (diagnostics, redact = (value) => value) => (kind, message, cause, options = {}) => {
			const failure = createGhidraSessionError({
				kind,
				message: redact(message),
				diagnostics: {
					...diagnostics(kind === "remote" && (isGhidraInputFailureCode(options.remoteCode) || options.remoteCode === "invalid_function_name") ? "request" : "session"),
					...cause === undefined ? {} : { failure_cause: describeCause(cause, redact) }
				},
				redact,
				...cause === undefined ? {} : { cause },
				...options
			});
			const cleanup = cause instanceof DarwinProcessOwnershipInspectionError || cause instanceof GhidraLaunchError ? cause.cleanupFailure : cause instanceof AnalysisError && cause.cleanupIncomplete ? cause : undefined;
			return cleanup === undefined ? failure : failure.withCleanupFailure(cleanup);
		};
		describeCause = (cause, redact, depth = 0) => {
			if (cause instanceof Error) {
				return describeErrorCause(cause, redact, depth);
			}
			if (typeof cause === "string") {
				const message = boundedUtf8Text(redact(cause), MAX_CAUSE_MESSAGE_BYTES);
				return {
					type: "string",
					message: message.text,
					...message.truncated ? { message_truncated: true } : {}
				};
			}
			if (cause === null || typeof cause === "boolean") return {
				type: cause === null ? "null" : "boolean",
				value: cause
			};
			if (typeof cause === "number" && Number.isFinite(cause)) return {
				type: "number",
				value: cause
			};
			return { type: typeof cause };
		};
		describeErrorCause = (cause, redact, depth) => {
			const message = boundedUtf8Text(redact(cause.message), MAX_CAUSE_MESSAGE_BYTES);
			const name = boundedUtf8Text(redact(cause.name), MAX_CAUSE_FIELD_BYTES);
			return {
				name: name.text,
				...name.truncated ? { name_truncated: true } : {},
				message: message.text,
				...message.truncated ? { message_truncated: true } : {},
				...causeCode(cause, redact),
				...causeSignal(cause, redact),
				...causeCommandOutcome(cause, redact),
				...causeCompilerOutcome(cause, redact),
				...causeLaunchOutcome(cause, redact),
				...causeLaunchRollback(cause, redact, depth),
				...nestedErrorCause(cause, redact, depth)
			};
		};
		causeCommandOutcome = (cause, redact) => {
			if (!(cause instanceof GhidraLaunchSupportError)) return {};
			const outcome = cause.outcome;
			if (outcome === undefined) return {};
			const stdout = boundedUtf8Text(redact(outcome.stdout, outcome.outputTruncated !== false), MAX_COMMAND_OUTPUT_BYTES);
			const stderr = boundedUtf8Text(redact(outcome.stderr, outcome.outputTruncated !== false), MAX_COMMAND_OUTPUT_BYTES);
			return { command_outcome: {
				stdout: stdout.text,
				stderr: stderr.text,
				stdoutBytes: outcome.stdoutBytes ?? Buffer.byteLength(outcome.stdout),
				stderrBytes: outcome.stderrBytes ?? Buffer.byteLength(outcome.stderr),
				stdoutTruncated: stdout.truncated,
				stderrTruncated: stderr.truncated,
				outputTruncated: outcome.outputTruncated,
				killed: outcome.killed
			} };
		};
		causeCode = (cause, redact) => {
			const code = "code" in cause ? cause.code : undefined;
			if (typeof code === "string") {
				const bounded = boundedUtf8Text(redact(code), MAX_CAUSE_FIELD_BYTES);
				return {
					code: bounded.text,
					...bounded.truncated ? { code_truncated: true } : {}
				};
			}
			if (typeof code === "number" && Number.isFinite(code)) return { code };
			return {};
		};
		causeSignal = (cause, redact) => {
			const signal = "signal" in cause ? cause.signal : undefined;
			if (typeof signal === "string") {
				const bounded = boundedUtf8Text(redact(signal), MAX_CAUSE_FIELD_BYTES);
				return {
					signal: bounded.text,
					...bounded.truncated ? { signal_truncated: true } : {}
				};
			}
			if (signal === null) return { signal: null };
			return {};
		};
		causeCompilerOutcome = (cause, redact) => {
			if (!(cause instanceof DarwinProcessOwnershipInspectionError)) return {};
			const outcome = cause.compilerOutcome;
			if (outcome === undefined) return {};
			const stderr = boundedUtf8Text(redact(outcome.stderr), MAX_COMPILER_STDERR_BYTES);
			const code = boundedCompilerField(outcome.code, redact);
			const signal = boundedCompilerField(outcome.signal, redact);
			return { compiler_outcome: {
				...outcome,
				code: code.value,
				signal: signal.value,
				stderr: stderr.text,
				stderrTruncated: outcome.stderrTruncated || stderr.truncated,
				...code.truncated ? { codeTruncated: true } : {},
				...signal.truncated ? { signalTruncated: true } : {}
			} };
		};
		boundedCompilerField = (value, redact) => {
			if (typeof value !== "string") return {
				value,
				truncated: false
			};
			const bounded = boundedUtf8Text(redact(value), MAX_CAUSE_FIELD_BYTES);
			return {
				value: bounded.text,
				truncated: bounded.truncated
			};
		};
		causeLaunchRollback = (cause, redact, depth) => {
			if (!(cause instanceof GhidraLaunchError) || cause.rollbackFailure === undefined) return {};
			const rollback = cause.rollbackFailure;
			if (rollback.kind === "rejected") return { rollback_failure: {
				kind: rollback.kind,
				...depth >= MAX_CAUSE_DEPTH ? { cause_truncated: true } : { cause: describeCause(rollback.cause, redact, depth + 1) }
			} };
			const result = rollback.result;
			const reason = boundedUtf8Text(redact(result.reason), MAX_CAUSE_MESSAGE_BYTES);
			const diagnostic = (value) => {
				if (value === undefined) return {};
				const bounded = boundedUtf8Text(redact(value), MAX_CAUSE_MESSAGE_BYTES);
				return {
					diagnostic: bounded.text,
					...bounded.truncated ? { diagnostic_truncated: true } : {}
				};
			};
			let remainingBytes = GHIDRA_LAUNCH_COMMAND_OUTPUT_BYTES;
			const members = (values, project) => {
				const rows = [];
				for (const value of values) {
					const row = project(value);
					const bytes = Buffer.byteLength(JSON.stringify(row)) + (rows.length === 0 ? 0 : 1);
					if (bytes > remainingBytes) break;
					remainingBytes -= bytes;
					rows.push(row);
				}
				return {
					rows,
					omitted: values.length - rows.length
				};
			};
			const failures = result.failures === undefined ? undefined : members(result.failures, (failure) => ({
				pid: failure.pid,
				reason: failure.reason,
				...diagnostic(failure.diagnostic)
			}));
			const unverified = result.unverified === undefined ? undefined : members(result.unverified, (member) => ({
				pid: member.pid,
				...diagnostic(member.diagnostic)
			}));
			return { rollback_failure: {
				kind: rollback.kind,
				result: {
					cleaned: false,
					reason: reason.text,
					...reason.truncated ? { reason_truncated: true } : {},
					...failures === undefined ? {} : {
						failures: failures.rows,
						...failures.omitted === 0 ? {} : { failures_omitted: failures.omitted }
					},
					...unverified === undefined ? {} : {
						unverified: unverified.rows,
						...unverified.omitted === 0 ? {} : { unverified_omitted: unverified.omitted }
					}
				}
			} };
		};
		causeLaunchOutcome = (cause, redact) => {
			if (!(cause instanceof GhidraLaunchError)) return {};
			const launchSupport = cause.launchSupport.length === 0 ? {} : { launch_support: cause.launchSupport.map((output) => ({
				...output,
				stderr: redact(output.stderr)
			})) };
			if (cause.cause instanceof GhidraLaunchSupportError) return launchSupport;
			const output = cause.capturedOutput;
			if (output === undefined) return launchSupport;
			const stdout = boundedUtf8Text(redact(output.stdout), GHIDRA_LAUNCH_COMMAND_OUTPUT_BYTES);
			const stderr = boundedUtf8Text(redact(output.stderr), GHIDRA_LAUNCH_COMMAND_OUTPUT_BYTES);
			const truncated = output.truncated || stdout.truncated || stderr.truncated;
			return {
				...launchSupport,
				launch_outcome: {
					stdout: stdout.text,
					stderr: stderr.text,
					truncated,
					...output.stdout_bytes === undefined ? {} : { stdout_bytes: output.stdout_bytes },
					...output.stderr_bytes === undefined ? {} : { stderr_bytes: output.stderr_bytes },
					...output.exit_code === undefined ? {} : { exit_code: output.exit_code },
					...output.signal === undefined ? {} : { signal: output.signal }
				}
			};
		};
		nestedErrorCause = (cause, redact, depth) => {
			if (!("cause" in cause)) return {};
			if (depth >= MAX_CAUSE_DEPTH) return { cause_truncated: true };
			return { cause: describeCause(cause.cause, redact, depth + 1) };
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraRequestQueue.js
var GhidraRequestQueue;
function init_GhidraRequestQueue() {
	return (init_GhidraRequestQueue = __esmMin((() => {
		init_providerCleanupError();
		init_result();
		init_GhidraSessionError();
		GhidraRequestQueue = class {
			execute;
			failure;
			onActiveCancellation;
			#queue = [];
			#active = false;
			#closedFailure;
			constructor(execute, failure, onActiveCancellation) {
				this.execute = execute;
				this.failure = failure;
				this.onActiveCancellation = onActiveCancellation;
			}
			/** Queue one request until it completes, is cancelled, or the session closes. */
			run(method, parameters, options) {
				if (this.#closedFailure !== undefined) return Promise.resolve(err(this.#closedFailure));
				if (options.signal?.aborted === true) return Promise.resolve(err(this.#cancelled(options.signal)));
				return new Promise((resolve) => {
					let entry;
					const onAbort = options.signal === undefined ? undefined : () => this.#rejectQueued(entry, err(this.#cancelled(options.signal)));
					entry = {
						method,
						parameters,
						options,
						resolve,
						onAbort
					};
					this.#queue.push(entry);
					if (onAbort !== undefined) options.signal?.addEventListener("abort", onAbort, { once: true });
					this.#drain();
				});
			}
			/** Fail requests that have not crossed the socket during session cleanup. */
			failQueued(failure) {
				this.#closedFailure = failure;
				for (const entry of this.#queue.splice(0)) {
					this.#release(entry);
					entry.resolve(err(failure));
				}
			}
			/** Admit requests after the owning client completes a new session startup. */
			reopen() {
				this.#closedFailure = undefined;
			}
			#drain() {
				if (this.#active) return;
				const entry = this.#queue.shift();
				if (entry === undefined) return;
				this.#release(entry);
				if (entry.options.signal?.aborted === true) {
					entry.resolve(err(this.#cancelled(entry.options.signal)));
					this.#drain();
					return;
				}
				this.#active = true;
				void this.#executeEntry(entry).then(entry.resolve).finally(() => {
					this.#active = false;
					if (this.#closedFailure === undefined) this.#drain();
				});
			}
			async #executeEntry(entry) {
				let cancellation;
				const onAbort = () => {
					this.failQueued(this.failure("process", "Ghidra session closed after active request cancellation"));
					cancellation = {
						failure: this.#cancelled(entry.options.signal),
						cleanup: Promise.resolve().then(() => this.onActiveCancellation()).then((value) => ({
							kind: "returned",
							value
						}), (cause) => ({
							kind: "rejected",
							cause
						}))
					};
				};
				entry.options.signal?.addEventListener("abort", onAbort, { once: true });
				try {
					let result;
					try {
						result = await this.execute(entry.method, entry.parameters, entry.options);
					} catch (cause) {
						result = err(cause instanceof GhidraSessionError ? cause : this.failure("protocol", "Ghidra serial request execution rejected unexpectedly", cause));
					}
					if (cancellation === undefined) return result;
					const primary = result.ok ? cancellation.failure : result.error.kind === "remote" ? result.error.withConcurrentCancellation({ reason: entry.options.signal?.reason }) : result.error;
					const cleanup = await cancellation.cleanup;
					if (cleanup.kind === "rejected") return err(this.#withUnexpectedCleanupRejection(primary, cleanup.cause));
					return err(cleanup.value.ok ? primary : primary.withCleanupFailure(cleanup.value.error));
				} finally {
					entry.options.signal?.removeEventListener("abort", onAbort);
				}
			}
			#cancelled(signal) {
				return this.failure("cancelled", "Ghidra request was cancelled", signal?.reason, signal === undefined ? {} : { cancellation: { reason: signal.reason } });
			}
			#rejectQueued(entry, result) {
				const index = this.#queue.indexOf(entry);
				if (index < 0) return;
				this.#queue.splice(index, 1);
				this.#release(entry);
				entry.resolve(result);
			}
			#withUnexpectedCleanupRejection(primary, cause) {
				const described = this.failure(primary.kind, primary.message, cause);
				const rejection = described.diagnostics.failure_cause;
				const cleanupFailure = new ProviderCleanupError("ghidra", ["Ghidra cancellation cleanup"], {
					reason: "Cancellation cleanup rejected before release was confirmed",
					unexpected_cleanup_rejection: rejection ?? { type: typeof cause }
				}, { cause });
				return primary.withCleanupFailure(cleanupFailure, {
					...primary.diagnostics,
					unexpected_cleanup_rejection: rejection ?? { type: typeof cause }
				});
			}
			#release(entry) {
				if (entry.options.signal !== undefined && entry.onAbort !== undefined) entry.options.signal.removeEventListener("abort", entry.onAbort);
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraInventoryValues.js
function parseGhidraInventoryResult(operation, value) {
	if (operation === "inspect_native_load_image") {
		const parsed = resultSchemas$1.inspect_native_load_image.safeParse(value);
		return parsed.success ? ok({ value: normalizeNativeLoadImageObservation(parsed.data) }) : err(inventoryOutputFailure(operation, parsed.error));
	}
	const parsed = resultSchemas$1[operation].safeParse(value);
	return parsed.success ? ok({
		value: jsonValueSchema.parse(parsed.data),
		...operation === "read_binary_inventory_summary" ? { rawResult: value } : {}
	}) : err(inventoryOutputFailure(operation, parsed.error));
}
var GHIDRA_INVENTORY_OPERATIONS, GHIDRA_NAMING_OPERATIONS, operationSet$2, isGhidraInventoryOperation, ghidraIdentifierSchema, identifier, document$1, ghidraInputAddressSchema, explicitAddress, filteredAddress, searchInput, inputSchemas$1, parseGhidraInventoryInput, symbolFacts, procedureFacts, ghidraFunctionClassificationSchema, ghidraFunctionBodySchema, ghidraFunctionIdentitySchema, ghidraProcedureIdentitySchema, stringFacts, baseItem, symbolItem, addressedItem, procedureItem, stringItem, availablePermissions, memoryRegion, segment, containingProcedure, byteMatch, canonicalByteMatch, byteCoverage, canonicalByteCoverage, resultSchemas$1, inventoryOutputFailure;
function init_GhidraInventoryValues() {
	return (init_GhidraInventoryValues = __esmMin((() => {
		init_nativeSearch();
		init_nativeSymbol();
		init_nativeAddress();
		init_nativeByteRead();
		init_jsonRecord();
		init_bytePattern();
		init_nativeLoadImage();
		init_analysisErrorCore();
		init_nativeSegments();
		init_functionBody();
		init_procedureInfo();
		init_jsonValue();
		init_result();
		init_inputIssueProjection();
		GHIDRA_INVENTORY_OPERATIONS = [
			"read_binary_inventory_summary",
			"inspect_native_load_image",
			"read_bytes",
			"search_bytes",
			"address_to_file_offset",
			"address_name",
			"list_documents",
			"list_names",
			"list_procedures",
			"list_segments",
			"list_strings",
			"procedure_address",
			"resolve_containing_procedure",
			"search_procedures",
			"search_strings",
			"set_address_name",
			"set_addresses_names"
		];
		GHIDRA_NAMING_OPERATIONS = ["set_address_name", "set_addresses_names"];
		operationSet$2 = new Set(GHIDRA_INVENTORY_OPERATIONS);
		isGhidraInventoryOperation = (operation) => operationSet$2.has(operation);
		ghidraIdentifierSchema = z.string().min(1);
		identifier = ghidraIdentifierSchema;
		document$1 = identifier.nullable().default(null);
		ghidraInputAddressSchema = z.string().regex(/^(?:(?:0[xX])?[0-9a-fA-F]+|(?:[A-Za-z0-9._~-]|%[0-9a-fA-F]{2})+:0[xX][0-9a-fA-F]+)$/u, "Use hexadecimal digits, optionally prefixed with 0x, or an encoded address-space name followed by :0x and hexadecimal digits");
		explicitAddress = ghidraInputAddressSchema;
		filteredAddress = explicitAddress.nullable().default(null);
		searchInput = {
			...nativeSearchFields,
			document: document$1
		};
		inputSchemas$1 = {
			read_binary_inventory_summary: z.strictObject({}),
			search_bytes: z.strictObject({
				...bytePatternFields,
				document: document$1,
				start: explicitAddress.optional(),
				end: explicitAddress.optional(),
				limit: z.int().min(1).max(MAX_BYTE_SEARCH_MATCHES).default(100),
				cursor: z.string().min(1).optional()
			}).superRefine(validateBytePattern),
			inspect_native_load_image: z.strictObject({}),
			read_bytes: z.strictObject({
				document: document$1,
				address: explicitAddress,
				length: z.int().min(1).max(Number.MAX_SAFE_INTEGER).default(256)
			}),
			address_to_file_offset: z.strictObject({
				document: document$1,
				address: explicitAddress
			}),
			address_name: z.object({
				document: document$1,
				address: explicitAddress
			}).strict(),
			list_documents: z.object({}).strict(),
			list_names: z.object({
				document: document$1,
				address: filteredAddress
			}).strict(),
			list_procedures: z.object({ document: document$1 }).strict(),
			list_segments: z.object({ document: document$1 }).strict(),
			list_strings: z.object({
				document: document$1,
				address: filteredAddress
			}).strict(),
			procedure_address: z.object({
				document: document$1,
				procedure: identifier
			}).strict(),
			resolve_containing_procedure: z.object({
				document: document$1,
				address: explicitAddress
			}).strict(),
			search_procedures: z.object(searchInput).strict(),
			search_strings: z.object(searchInput).strict(),
			set_address_name: z.object({
				document: document$1,
				address: explicitAddress,
				name: z.string().min(1)
			}).strict(),
			set_addresses_names: z.object({
				document: document$1,
				names: jsonRecordSchema(z.string().min(1), explicitAddress)
			}).strict().refine((value) => Object.keys(value.names).length > 0, "Supply at least one address name")
		};
		parseGhidraInventoryInput = (operation, value) => {
			const parsed = inputSchemas$1[operation].safeParse(value);
			if (!parsed.success) return err(analysisInputErrorFromIssues(operation, parsed.error.issues, value, { cause: parsed.error }));
			return ok(parsed.data);
		};
		symbolFacts = z.object({
			primary: z.boolean(),
			dynamic: z.boolean(),
			external: z.boolean(),
			type: z.string().min(1),
			source: z.enum([
				"default",
				"analysis",
				"ai",
				"imported",
				"user_defined"
			])
		}).strict();
		procedureFacts = z.object({
			external: z.boolean(),
			thunk: z.boolean(),
			thunk_target: nativeAddressObservationSchema.nullable()
		}).strict();
		ghidraFunctionClassificationSchema = procedureFacts.extend({ provenance: z.literal("ghidra-function-manager") }).strict();
		ghidraFunctionBodySchema = availableFunctionBodySchema.safeExtend({
			provenance: z.literal("ghidra-function-body-address-set"),
			ranges: z.array(availableFunctionBodySchema.shape.ranges.element.extend({
				start: nativeAddressObservationSchema,
				end: nativeAddressObservationSchema
			}))
		});
		ghidraFunctionIdentitySchema = procedureIdentitySchema.safeExtend({
			address: nativeAddressObservationSchema,
			classification: ghidraFunctionClassificationSchema,
			body: ghidraFunctionBodySchema
		}).superRefine((value, context) => {
			if (!value.classification.external && !value.body.contains_entry) context.addIssue({
				code: "custom",
				message: "Ghidra function body disagrees with its entry point"
			});
		});
		ghidraProcedureIdentitySchema = ghidraFunctionIdentitySchema.safeExtend({
			name: z.string().min(1),
			symbol: nativeSymbolMetadataSchema.nullable()
		});
		stringFacts = z.object({
			encoding: z.string().min(1),
			termination: z.enum(["missing", "present_or_not_required"]),
			byte_length: z.int().min(0)
		}).strict();
		baseItem = {
			address: nativeAddressObservationSchema,
			value: z.string()
		};
		symbolItem = z.object({
			...baseItem,
			symbol: symbolFacts
		}).strict();
		addressedItem = z.object({
			...baseItem,
			symbol: symbolFacts.exactOptional()
		}).strict();
		procedureItem = addressedItem.extend({ procedure: procedureFacts });
		stringItem = z.object({
			...baseItem,
			string: stringFacts
		}).strict();
		availablePermissions = z.object({
			available: z.literal(true),
			source: z.literal("ghidra-memory-block")
		}).strict();
		memoryRegion = z.object({
			name: z.string(),
			start: nativeAddressObservationSchema,
			end: nativeAddressObservationSchema,
			readable: z.boolean(),
			writable: z.boolean(),
			executable: z.boolean(),
			permissions: availablePermissions,
			provenance: z.literal("ghidra-memory-block"),
			address_space: z.string().min(1),
			image_base: nativeAddressObservationSchema,
			initialized: z.boolean(),
			overlay: z.boolean()
		}).strict();
		segment = memoryRegion.extend({ sections: z.array(memoryRegion) }).strict();
		containingProcedure = z.discriminatedUnion("found", [z.object({
			query_address: nativeAddressObservationSchema,
			found: z.literal(true),
			procedure: ghidraProcedureIdentitySchema
		}).strict().superRefine((value, context) => {
			const body = value.procedure.body;
			const exactExternalEntry = value.procedure.classification.external && value.query_address === value.procedure.address;
			if (!exactExternalEntry && body.available && !functionBodyEntryAgrees({
				...body,
				contains_entry: true
			}, value.query_address)) context.addIssue({
				code: "custom",
				message: "Found containing procedure body does not contain the query address"
			});
		}), z.object({
			query_address: nativeAddressObservationSchema,
			found: z.literal(false),
			procedure: z.null(),
			reason: z.enum(["outside_segments", "not_in_procedure"])
		}).strict()]);
		byteMatch = byteSearchResultSchema.shape.matches.element;
		canonicalByteMatch = byteMatch.safeExtend({
			address: nativeAddressObservationSchema,
			procedure: byteMatch.shape.procedure.unwrap().safeExtend({ address: nativeAddressObservationSchema }).nullable()
		});
		byteCoverage = byteSearchResultSchema.shape.searched.shape;
		canonicalByteCoverage = byteCoverage.blocks.element.safeExtend({
			start: nativeAddressObservationSchema,
			end: nativeAddressObservationSchema
		});
		resultSchemas$1 = {
			read_binary_inventory_summary: z.strictObject({
				document: identifier,
				segments: z.array(segment),
				procedure_count: z.int().min(0).max(Number.MAX_SAFE_INTEGER),
				string_count: z.int().min(0).max(Number.MAX_SAFE_INTEGER)
			}).transform(projectBinaryOverview),
			search_bytes: byteSearchResultSchema.safeExtend({
				matches: z.array(canonicalByteMatch).max(MAX_BYTE_SEARCH_MATCHES),
				searched: byteSearchResultSchema.shape.searched.safeExtend({
					blocks: z.array(canonicalByteCoverage),
					skipped_uninitialized: z.array(canonicalByteCoverage),
					skipped_not_loaded: z.array(canonicalByteCoverage)
				})
			}),
			inspect_native_load_image: nativeLoadImageObservationSchema,
			read_bytes: nativeByteReadSchema.safeExtend({ address: nativeAddressObservationSchema }).strict(),
			address_to_file_offset: z.strictObject({
				address: nativeAddressObservationSchema,
				file_offset: z.int().min(0).max(Number.MAX_SAFE_INTEGER)
			}),
			address_name: z.string().nullable(),
			list_documents: z.array(z.string().min(1)).length(1),
			list_names: z.array(symbolItem),
			list_procedures: z.array(procedureItem),
			list_segments: z.array(segment),
			list_strings: z.array(stringItem),
			procedure_address: nativeAddressObservationSchema,
			resolve_containing_procedure: containingProcedure,
			search_procedures: z.array(addressedItem),
			search_strings: z.array(addressedItem),
			set_address_name: z.boolean(),
			set_addresses_names: z.record(z.string(), z.boolean())
		};
		inventoryOutputFailure = (operation, cause) => new AnalysisOutputError(operation, "Ghidra bridge output did not match the inventory contract", { cause });
	})))();
}

//#endregion
//#region dist/ghidra/GhidraNativeAnalysisValues.js
var jumpTable, ghidraJumpTable, ghidraNativeApiBoundary, ghidraVarnode, ghidraPcodeOperation, ghidraNativeValueFlow;
function init_GhidraNativeAnalysisValues() {
	return (init_GhidraNativeAnalysisValues = __esmMin((() => {
		init_nativeAddress();
		init_nativeApiBoundary();
		init_nativeValueFlow();
		jumpTable = availableNativeApiBoundarySchema.shape.jump_tables.element;
		ghidraJumpTable = jumpTable.extend({
			dispatch_address: nativeAddressObservationSchema,
			data_sources: z.array(jumpTable.shape.data_sources.element.extend({ address: nativeAddressObservationSchema })),
			mappings: z.array(jumpTable.shape.mappings.element.extend({ target_address: nativeAddressObservationSchema })),
			default_targets: z.array(jumpTable.shape.default_targets.element.extend({ target_address: nativeAddressObservationSchema }))
		});
		ghidraNativeApiBoundary = z.discriminatedUnion("available", [unavailableNativeApiBoundarySchema, availableNativeApiBoundarySchema.extend({
			provenance: z.literal("ghidra-high-function"),
			jump_tables: z.array(ghidraJumpTable)
		})]);
		ghidraVarnode = nativeVarnodeSchema.extend({ location: nativeAddressObservationSchema.nullable() });
		ghidraPcodeOperation = nativePcodeOperationSchema.extend({
			address: nativeAddressObservationSchema,
			inputs: z.array(ghidraVarnode),
			output: ghidraVarnode.nullable()
		});
		ghidraNativeValueFlow = z.discriminatedUnion("available", [unavailableNativeValueFlowSchema, availableNativeValueFlowSchema.extend({ operations: z.array(ghidraPcodeOperation) }).superRefine((value, context) => {
			const { operations } = value;
			const operationIds = new Set(operations.map(({ id }) => id));
			if (operationIds.size !== operations.length) context.addIssue({
				code: "custom",
				message: "Ghidra p-code operation identifiers are not unique"
			});
			if (value.def_use.some(({ definition, use }) => !operationIds.has(definition) || !operationIds.has(use)) || value.effects.some(({ operation }) => !operationIds.has(operation))) context.addIssue({
				code: "custom",
				message: "Ghidra p-code relationship references a missing operation"
			});
			if (value.truncated !== (value.omitted_operations_lower_bound > 0 || value.known_omitted_inputs > 0 || value.known_omitted_edges > 0)) context.addIssue({
				code: "custom",
				message: "Ghidra p-code truncation flag contradicts omitted counts"
			});
		})]);
	})))();
}

//#endregion
//#region dist/ghidra/GhidraFunctionValues.js
var GHIDRA_FUNCTION_OPERATIONS, operationSet$1, isGhidraFunctionOperation, document, procedure, directProcedure, inputSchemas, parseGhidraFunctionInput, localVariable, referenceKind, referenceEdge, procedureReferences, procedureInfo, dossierReferenceEdge, ghidraFunctionDossier, ghidraFunctionInstructionWindow, resultSchemas, functionBoundaryObservationOperations, functionObservationEnvelope, parseGhidraFunctionResult;
function init_GhidraFunctionValues() {
	return (init_GhidraFunctionValues = __esmMin((() => {
		init_nativeAddress();
		init_procedureInfo();
		init_GhidraNativeAnalysisValues();
		init_nativeFunctionAnnotations();
		init_nativeDataType();
		init_nativeInstruction();
		init_analysisErrorCore();
		init_functionDossier();
		init_nativeReference();
		init_swiftStringLiteral();
		init_functionBody();
		init_jsonValue();
		init_relationshipCoverage();
		init_result();
		init_inputIssueProjection();
		init_GhidraInventoryValues();
		GHIDRA_FUNCTION_OPERATIONS = [
			"annotate_native_function",
			"inspect_native_data_type",
			"inspect_native_instruction",
			"resolve_native_call_targets",
			"analyze_function",
			"procedure_assembly",
			"procedure_callees",
			"procedure_callers",
			"procedure_info",
			"procedure_pseudo_code",
			"read_function_instructions",
			"procedure_references",
			"xrefs"
		];
		operationSet$1 = new Set(GHIDRA_FUNCTION_OPERATIONS);
		isGhidraFunctionOperation = (operation) => operationSet$1.has(operation);
		document = ghidraIdentifierSchema.nullable().default(null);
		procedure = ghidraIdentifierSchema;
		directProcedure = {
			document,
			procedure
		};
		inputSchemas = {
			annotate_native_function: nativeFunctionAnnotationsInputSchema,
			inspect_native_data_type: z.object({
				document,
				type: z.string().min(1).nullable().default(null),
				address: ghidraInputAddressSchema.nullable().default(null)
			}).strict().refine((value) => value.type === null !== (value.address === null), "Supply exactly one of type or address"),
			inspect_native_instruction: z.object({
				document,
				address: ghidraInputAddressSchema
			}).strict(),
			resolve_native_call_targets: z.object({
				document,
				address: ghidraInputAddressSchema
			}).strict(),
			analyze_function: z.object({ procedure }).strict(),
			procedure_assembly: z.object(directProcedure).strict(),
			procedure_callees: z.object(directProcedure).strict(),
			procedure_callers: z.object(directProcedure).strict(),
			procedure_info: z.object(directProcedure).strict(),
			procedure_pseudo_code: z.object(directProcedure).strict(),
			read_function_instructions: z.object(directProcedure).strict(),
			procedure_references: z.object({
				...directProcedure,
				direction: z.enum(["incoming", "outgoing"]).default("outgoing")
			}).strict(),
			xrefs: z.object({
				document,
				address: ghidraInputAddressSchema
			}).strict()
		};
		parseGhidraFunctionInput = (operation, value) => {
			const parsed = inputSchemas[operation].safeParse(value);
			return parsed.success ? ok(jsonObjectSchema.parse(Object.fromEntries(Object.entries(parsed.data).filter(([, value]) => value !== undefined)))) : err(analysisInputErrorFromIssues(operation, parsed.error.issues, value, { cause: parsed.error }));
		};
		localVariable = z.object({
			description: z.string(),
			provenance: z.literal("ghidra-function-database")
		}).strict();
		referenceKind = availableReferenceKindSchema.safeExtend({
			provenance: z.literal("ghidra-reference-manager"),
			type: z.string().min(1)
		});
		referenceEdge = z.object({
			source_address: nativeAddressObservationSchema,
			target_address: nativeAddressObservationSchema,
			source_procedure: ghidraProcedureIdentitySchema.nullable(),
			target_procedure: ghidraProcedureIdentitySchema.nullable(),
			kind: referenceKind
		}).strict();
		procedureReferences = z.object({
			procedure: ghidraProcedureIdentitySchema,
			direction: z.enum(["incoming", "outgoing"]),
			references: z.array(referenceEdge),
			reference_kinds_available: z.boolean(),
			unresolved_calls: z.array(z.strictObject({
				address: nativeAddressObservationSchema,
				reason: z.string()
			}))
		}).strict();
		procedureInfo = procedureInfoSchema.safeExtend({
			name: z.string().min(1),
			entrypoint: nativeAddressObservationSchema,
			length: z.int().min(0),
			locals: z.array(localVariable),
			classification: ghidraFunctionClassificationSchema,
			body: ghidraFunctionBodySchema
		}).strict().superRefine((value, context) => {
			if (!functionBodyEntryAgrees(value.body, value.entrypoint) || value.body.available && (value.length !== value.body.total_bytes || !value.classification.external && !value.body.contains_entry)) context.addIssue({
				code: "custom",
				message: "Ghidra function body disagrees with entry point or length"
			});
		});
		dossierReferenceEdge = functionDossierSchema.shape.incoming_references.element.extend({
			source_address: nativeAddressObservationSchema,
			target_address: nativeAddressObservationSchema,
			source_procedure: ghidraFunctionIdentitySchema.nullable(),
			target_procedure: ghidraFunctionIdentitySchema.nullable(),
			kind: referenceKind
		});
		ghidraFunctionDossier = functionDossierSchema.extend({
			procedure: ghidraFunctionIdentitySchema.safeExtend({
				signature: functionDossierSchema.shape.procedure.shape.signature,
				locals: z.array(localVariable)
			}),
			comments: z.array(functionDossierSchema.shape.comments.element.extend({ address: nativeAddressObservationSchema })),
			callers: z.array(ghidraFunctionIdentitySchema),
			callees: z.array(ghidraFunctionIdentitySchema),
			incoming_references: z.array(dossierReferenceEdge),
			outgoing_references: z.array(dossierReferenceEdge),
			unresolved_calls: z.array(unresolvedCallSchema.extend({ address: nativeAddressObservationSchema })).exactOptional(),
			referenced_strings: z.array(functionDossierSchema.shape.referenced_strings.element.extend({
				address: nativeAddressObservationSchema,
				source_address: nativeAddressObservationSchema
			})),
			referenced_names: z.array(functionDossierSchema.shape.referenced_names.element.extend({
				address: nativeAddressObservationSchema,
				source_address: nativeAddressObservationSchema
			})),
			swift_string_literals: z.array(z.discriminatedUnion("representation", [swiftSmallStringLiteralSchema.extend({ source_address: nativeAddressObservationSchema }), swiftLargeStringLiteralSchema.extend({
				source_address: nativeAddressObservationSchema,
				address: nativeAddressObservationSchema
			})])).exactOptional(),
			swift_string_literal_omissions: z.array(z.discriminatedUnion("representation", [swiftSmallStringLiteralOmissionSchema.extend({ source_address: nativeAddressObservationSchema }), swiftLargeStringLiteralOmissionSchema.extend({
				source_address: nativeAddressObservationSchema,
				address: nativeAddressObservationSchema
			})])).exactOptional(),
			basic_blocks: z.array(functionDossierSchema.shape.basic_blocks.element.extend({
				start: nativeAddressObservationSchema,
				end: nativeAddressObservationSchema,
				successors: z.array(nativeAddressObservationSchema)
			})),
			native_api: ghidraNativeApiBoundary,
			native_value_flow: ghidraNativeValueFlow
		}).strict().superRefine((value, context) => {
			if (value.swift_string_literals === undefined !== (value.swift_string_literal_omissions === undefined)) context.addIssue({
				code: "custom",
				message: "Ghidra dossier must record Swift literals and their omissions together"
			});
			if (!value.limitations.some((item) => /indirect|computed/u.test(item)) || !value.limitations.some((item) => /provider|Ghidra|Hopper/u.test(item))) context.addIssue({
				code: "custom",
				message: "Ghidra dossier omitted required uncertainty limitations"
			});
		});
		ghidraFunctionInstructionWindow = functionInstructionWindowSchema.extend({ procedure: ghidraProcedureIdentitySchema }).strict();
		resultSchemas = {
			annotate_native_function: nativeFunctionAnnotationsSchema.safeExtend({ dossier: ghidraFunctionDossier }),
			analyze_function: ghidraFunctionDossier,
			procedure_assembly: z.string(),
			procedure_callees: z.array(nativeAddressObservationSchema),
			procedure_callers: z.array(nativeAddressObservationSchema),
			procedure_info: procedureInfo,
			procedure_pseudo_code: z.string().nullable(),
			read_function_instructions: ghidraFunctionInstructionWindow,
			inspect_native_instruction: nativeInstructionSchema,
			inspect_native_data_type: nativeDataTypeSchema,
			resolve_native_call_targets: nativeCallTargetsSchema,
			procedure_references: procedureReferences,
			xrefs: z.array(nativeAddressObservationSchema)
		};
		functionBoundaryObservationOperations = new Set([
			"analyze_function",
			"procedure_assembly",
			"procedure_callees",
			"procedure_callers",
			"procedure_info",
			"procedure_pseudo_code",
			"procedure_references",
			"read_function_instructions"
		]);
		functionObservationEnvelope = z.strictObject({
			value: z.unknown(),
			limitations: z.array(z.string()),
			cache_policy: z.literal("live").exactOptional(),
			relationship_coverage: relationshipCoverageSchema.exactOptional(),
			selection: z.strictObject({
				file_offset: z.int().min(0).max(Number.MAX_SAFE_INTEGER),
				mapped_address: nativeAddressObservationSchema,
				procedure_address: nativeAddressObservationSchema
			}).exactOptional()
		});
		parseGhidraFunctionResult = (operation, value) => {
			let observation;
			if (functionBoundaryObservationOperations.has(operation)) {
				const envelope = functionObservationEnvelope.safeParse(value);
				if (!envelope.success || operation !== "analyze_function" && envelope.data.cache_policy !== undefined || operation !== "analyze_function" && operation !== "procedure_callers" && operation !== "procedure_callees" && envelope.data.relationship_coverage !== undefined || operation !== "procedure_pseudo_code" && envelope.data.selection !== undefined) return err(new AnalysisOutputError(operation, "Ghidra bridge returned an invalid function observation envelope for this operation", envelope.success ? undefined : { cause: envelope.error }));
				observation = envelope.data;
			} else {
				observation = {
					value,
					limitations: []
				};
			}
			const parsed = resultSchemas[operation].safeParse(observation.value);
			return parsed.success ? ok({
				value: jsonValueSchema.parse(parsed.data),
				limitations: observation.limitations,
				...observation.cache_policy === undefined ? {} : { cachePolicy: observation.cache_policy },
				...observation.relationship_coverage === undefined ? {} : { relationshipCoverage: observation.relationship_coverage },
				...observation.selection === undefined ? {} : {
					rawResult: value,
					locations: [
						{
							kind: "file-offset",
							offset: observation.selection.file_offset
						},
						{
							kind: "address",
							address: observation.selection.mapped_address
						},
						{
							kind: "address",
							address: observation.selection.procedure_address
						}
					]
				}
			}) : err(new AnalysisOutputError(operation, "Ghidra bridge output did not match the function-analysis contract", { cause: parsed.error }));
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraSessionValues.js
var GHIDRA_SESSION_CAPABILITIES, GHIDRA_MUTATING_OPERATIONS, PDB_ATTRIBUTE_UTF16_BUDGET, pdbAttributeSchema, capabilitySchema, sessionInfoSchema, ghidraPdbLimitations, parseGhidraSessionInfo, isGhidraShutdownAcknowledgement;
function init_GhidraSessionValues() {
	return (init_GhidraSessionValues = __esmMin((() => {
		init_GhidraAnalysisSeeds();
		init_GhidraDisabledAnalyzers();
		init_result();
		init_GhidraInventoryValues();
		init_GhidraFunctionValues();
		init_GhidraExtensions();
		init_GhidraMipsProfile();
		GHIDRA_SESSION_CAPABILITIES = [
			"ping",
			"shutdown",
			...GHIDRA_INVENTORY_OPERATIONS,
			...GHIDRA_FUNCTION_OPERATIONS
		];
		GHIDRA_MUTATING_OPERATIONS = new Set(["annotate_native_function", ...GHIDRA_NAMING_OPERATIONS]);
		PDB_ATTRIBUTE_UTF16_BUDGET = 4096;
		pdbAttributeSchema = z.string().max(PDB_ATTRIBUTE_UTF16_BUDGET).nullable();
		capabilitySchema = z.enum(GHIDRA_SESSION_CAPABILITIES);
		sessionInfoSchema = z.object({
			name: z.literal("REA Ghidra bridge"),
			run_id: z.string().uuid(),
			profile_digest: z.string().regex(/^[a-f0-9]{64}$/u),
			provider: z.object({
				id: z.literal("ghidra"),
				version: z.string().min(1)
			}).strict(),
			read_only: z.boolean(),
			analysis_complete: z.boolean().nullable(),
			existing_project: z.literal(true).optional(),
			analysis_timed_out: z.boolean(),
			/** Program Information attributes; absent load state remains unknown. */
			pdb: z.strictObject({
				file: pdbAttributeSchema,
				guid: pdbAttributeSchema,
				/** Ghidra stores CodeView age as a hexadecimal string. */
				age: pdbAttributeSchema,
				signature: pdbAttributeSchema,
				version: pdbAttributeSchema,
				loaded: z.boolean().nullable(),
				resource_limit: z.strictObject({
					utf16_budget: z.literal(PDB_ATTRIBUTE_UTF16_BUDGET),
					omitted_attributes: z.array(z.enum([
						"file",
						"guid",
						"age",
						"signature",
						"version"
					])).min(1).max(5)
				}).optional()
			}).refine((pdb) => [
				pdb.file,
				pdb.guid,
				pdb.age,
				pdb.signature,
				pdb.version
			].reduce((sum, value) => sum + (value?.length ?? 0), 0) <= PDB_ATTRIBUTE_UTF16_BUDGET, "PDB attributes exceed the aggregate wire budget").optional(),
			analysis_extensions: z.array(ghidraExtensionResultSchema).optional(),
			analysis_seeds: ghidraSeedReportSchema.optional(),
			disabled_analyzers: ghidraDisabledAnalyzerReportSchema.optional(),
			mips_soft_float_storage: z.object({
				policy: z.literal(GHIDRA_MIPS_SOFT_FLOAT_STORAGE),
				functions: z.int().nonnegative(),
				definitions: z.int().nonnegative()
			}).strict().optional(),
			capabilities: z.array(capabilitySchema),
			target: z.object({
				name: z.string().min(1),
				language_id: z.string().min(1),
				compiler_spec_id: z.string().min(1),
				image_base: z.string().regex(/^0x[0-9a-f]+$/u),
				default_address_space: z.string().min(1),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u)
			}).strict()
		}).strict();
		ghidraPdbLimitations = (pdb) => {
			if (pdb === undefined) return ["Ghidra did not report PDB attributes; debug-symbol coverage is unknown."];
			const limitations = [];
			if (pdb.resource_limit !== undefined) limitations.push(`PDB attributes ${pdb.resource_limit.omitted_attributes.join(", ")} were omitted because the handshake's ${pdb.resource_limit.utf16_budget}-UTF-16-unit PDB attribute budget was exhausted. Omitted values remain unknown; they were not truncated or reported as absent.`);
			const hasReference = [
				pdb.file,
				pdb.guid,
				pdb.age,
				pdb.signature,
				pdb.version
			].some((value) => value !== null);
			const reference = hasReference ? `The Ghidra Program references PDB ${pdb.file ?? "(file unknown)"} (GUID ${pdb.guid ?? "unknown"}, age (hex) ${pdb.age ?? "unknown"}, signature ${pdb.signature ?? "unknown"}, version ${pdb.version ?? "unknown"}); ` : "";
			if (pdb.loaded === true) return [...limitations, `${reference}Ghidra reports a loaded PDB; this is not an independent PDB identity or complete symbol/type-coverage attestation. Original names and types may still be missing; an empty name search does not prove a procedure is absent. Use list_procedures and address-based analysis to inspect recovered functions.`];
			if (!hasReference) return limitations;
			const state = pdb.loaded === false ? "not loaded" : "load state unknown";
			return [...limitations, `${reference}Ghidra reports ${state}. Original names and types may be missing; an empty name search does not prove a procedure is absent. Use list_procedures and address-based analysis to inspect recovered functions. REA does not admit a caller-selected PDB companion.`];
		};
		parseGhidraSessionInfo = (value, expected) => {
			const parsed = sessionInfoSchema.safeParse(value);
			const readOnly = expected.expectedReadOnly ?? false;
			const expectedCapabilities = GHIDRA_SESSION_CAPABILITIES.filter((capability) => !readOnly || !GHIDRA_MUTATING_OPERATIONS.has(capability));
			if (!parsed.success || parsed.data.run_id !== expected.runId || parsed.data.read_only !== readOnly || parsed.data.capabilities.length !== expectedCapabilities.length || parsed.data.provider.version !== expected.providerVersion || parsed.data.profile_digest !== expected.profileDigest || parsed.data.target.sha256 !== expected.targetSha256 || expected.expectedLanguageId !== undefined && parsed.data.target.language_id !== expected.expectedLanguageId || expected.expectedCompilerSpecId !== undefined && parsed.data.target.compiler_spec_id !== expected.expectedCompilerSpecId || new Set(parsed.data.capabilities).size !== expectedCapabilities.length || expectedCapabilities.some((capability) => !parsed.data.capabilities.includes(capability)) || (expected.expectedExistingProject === true ? parsed.data.existing_project !== true || parsed.data.analysis_complete !== null || parsed.data.analysis_timed_out : parsed.data.existing_project !== undefined || parsed.data.analysis_complete === null || parsed.data.analysis_complete === parsed.data.analysis_timed_out)) return err(new Error("Ghidra bridge handshake identity is invalid"));
			return ok(parsed.data);
		};
		isGhidraShutdownAcknowledgement = (value) => typeof value === "object" && value !== null && !Array.isArray(value) && value.shutdown === true && value.project_ephemeral === true;
	})))();
}

//#endregion
//#region dist/ghidra/GhidraTargetSnapshot.js
var createGhidraTargetSnapshot, classifySnapshotFailure, safeExtension;
function init_GhidraTargetSnapshot() {
	return (init_GhidraTargetSnapshot = __esmMin((() => {
		init_ArtifactFileOperation();
		init_ArtifactResourceScope();
		init_readArtifactFileChunks();
		init_RegularFile();
		init_analysisErrorCore();
		init_ArtifactReader();
		init_WindowsPrivateRuntime();
		createGhidraTargetSnapshot = async (sourcePath, runtimeRoot, expectedSha256, options = {}) => {
			if (!/^[a-f0-9]{64}$/u.test(expectedSha256)) throw new TypeError("Ghidra target SHA-256 commitment is invalid");
			const suffix = safeExtension(sourcePath);
			const snapshotPath = join(runtimeRoot, `target-${expectedSha256.slice(0, 12)}${suffix}`);
			if ((options.platform ?? process.platform) === "win32") {
				const observed = await windowsPrivateRuntime(runtimeRoot).snapshot(sourcePath, `target-${expectedSha256.slice(0, 12)}${suffix}`, options.signal).catch((cause) => {
					if (cause instanceof WindowsSnapshotCancelledError) throw new ArtifactReaderFailure("cancelled", cause.message, {
						cause,
						cancellation: { reason: cause.reason }
					});
					throw cause;
				});
				if (observed.sha256 !== expectedSha256) throw new AnalysisArtifactChangedError("open_binary", sourcePath, `Ghidra target snapshot digest mismatch: expected ${expectedSha256}, observed ${observed.sha256}`);
				return {
					path: snapshotPath,
					sha256: observed.sha256,
					admission: {
						source: observed.source,
						snapshot: observed.snapshot
					}
				};
			}
			const resources = options.resourceScope ?? new ArtifactResourceScope();
			try {
				return await resources.run(() => withArtifactRegularFile(sourcePath, resources, options.signal, async ({ handle: source }) => {
					const initial = await source.stat({ bigint: true });
					assertArtifactReadActive(options.signal);
					return await withArtifactFileHandle(snapshotPath, await open(snapshotPath, "wx", 384), resources, options.signal, async (destination) => {
						await destination.chmod(384);
						const hash = createHash("sha256");
						const input = readArtifactFileChunks(source, {
							end: initial.size,
							signal: options.signal
						});
						for await (const chunk of input) {
							assertArtifactReadActive(options.signal);
							await destination.writeFile(chunk);
							hash.update(chunk);
							assertArtifactReadActive(options.signal);
						}
						const coverage = input.readCoverage();
						const observed = hash.digest("hex");
						const after = await source.stat({ bigint: true });
						if (coverage.kind !== "complete" || coverage.bytes !== initial.size || !sameRegularFileState(initial, after) || observed !== expectedSha256) throw new AnalysisArtifactChangedError("open_binary", sourcePath, `Ghidra target snapshot digest or source identity changed: expected ${expectedSha256}, observed ${observed}`);
						assertArtifactReadActive(options.signal);
						return {
							path: snapshotPath,
							sha256: observed
						};
					});
				}, "follow"));
			} catch (cause) {
				throw mapArtifactFileFailure(cause, classifySnapshotFailure);
			}
		};
		classifySnapshotFailure = (cause) => {
			if (cause instanceof NonRegularFileReadError) return new AnalysisArtifactChangedError("open_binary", cause.path, "The selected Ghidra source is no longer a regular file", { cause });
			if (!(cause instanceof Error) || !("code" in cause)) return cause;
			const path = "path" in cause && typeof cause.path === "string" ? cause.path : "Ghidra snapshot file";
			if (cause.code === "EACCES" || cause.code === "EPERM") return new AnalysisAccessDeniedError("open_binary", path, cause.code, { cause });
			if (cause.code === "ENOENT" || cause.code === "ENOTDIR" || cause.code === "ELOOP") return new AnalysisArtifactChangedError("open_binary", path, `The selected Ghidra file could not be opened (${cause.code})`, { cause });
			return cause;
		};
		safeExtension = (path) => {
			const extension = extname(path);
			return /^\.[A-Za-z0-9]{1,12}$/u.test(extension) ? extension : ".bin";
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraLoadImageValues.js
var sha256, address, limitations, createLoadImageChecks, prepareGhidraDosLoadImage, attestGhidraDosLoadImage, checkMappings, attestGhidraDosComLoadImage, hexAddress, attestGhidraRawBinaryLoadImage;
function init_GhidraLoadImageValues() {
	return (init_GhidraLoadImageValues = __esmMin((() => {
		init_nativeLoadImage();
		init_dosCom();
		init_result();
		init_GhidraRawBinaryLanguage();
		sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
		address = (offset) => `0x${offset.toString(16)}`;
		limitations = [
			"Verification covers original/modified FileBytes, every initialized target-backed header/module mapping, relocation records and the external entry point. Mapping ends are inclusive.",
			"Appended overlay bytes are identified by file extent and included in FileBytes identity; they must not be mapped as initialized header/module memory. Uninitialized allocations are reported but their contents and DOS runtime behavior are not verified.",
			"The fixed load segment 0x1000 describes Ghidra's analysis image, not a running DOS process. Verified import does not establish original source ownership or recovered program behavior.",
			"A mismatching memory digest identifies the reported source range; it does not locate the first differing byte inside that range."
		];
		createLoadImageChecks = () => {
			const checks = [];
			const check = (name, expected, observed, fileOffset = null, location = null) => {
				checks.push({
					name,
					matched: JSON.stringify(expected) === JSON.stringify(observed),
					expected,
					observed,
					file_offset: fileOffset,
					address: location
				});
			};
			return {
				checks,
				check
			};
		};
		prepareGhidraDosLoadImage = (bytes, evidence) => {
			if (evidence.windowsHeader.state === "candidate") return err("MZ Windows new-header candidate is unresolved");
			if (evidence.windowsHeader.state === "header-needed") return err("MZ Windows new-header pointer is outside the bounded prefix");
			if (evidence.windowsHeader.state === "signature-needed") return err("MZ Windows new-header signature is outside the bounded prefix");
			if (evidence.windowsHeader.state === "declared") return err("MZ declares a Windows new header; it is not a DOS-only image");
			const parsed = evidence.dos;
			if (!parsed.ok) return parsed;
			const header = parsed.value;
			if (header.imageBytes > bytes.length) return err("DOS MZ initialized image was not completely captured");
			const loadSegment = 4096;
			const modified = Buffer.from(bytes.subarray(0, header.imageBytes));
			const applied = [];
			for (const { segment, offset, moduleOffset, fileOffset } of header.relocations) {
				const original = modified.subarray(fileOffset, fileOffset + 2).toString("hex");
				const relocated = modified.readUInt16LE(fileOffset) + loadSegment & 65535;
				modified.writeUInt16LE(relocated, fileOffset);
				applied.push({
					segment,
					offset,
					moduleOffset,
					fileOffset,
					original,
					relocated
				});
			}
			const expectedRelocations = applied.map(({ segment, offset, moduleOffset, fileOffset, original, relocated }) => ({
				address: address(loadSegment * 16 + moduleOffset),
				segment: loadSegment + segment & 65535,
				offset,
				status: "APPLIED",
				type: 0,
				values: [
					segment,
					offset,
					relocated
				],
				original_bytes_hex: original,
				memory_bytes_hex: modified.subarray(fileOffset, fileOffset + 2).toString("hex")
			}));
			return ok({
				header,
				loadSegment,
				modified,
				expectedRelocations
			});
		};
		attestGhidraDosLoadImage = (source, targetSha256, observations) => {
			if (source.sha256 !== targetSha256) return err("Ghidra load-image snapshot digest does not match the admitted target");
			const { header, loadSegment, modified, expectedRelocations } = source.image;
			const { checks, check } = createLoadImageChecks();
			check("executable_format", "Old-style DOS Executable (MZ)", observations.executable_format);
			check("language_id", "x86:LE:16:Real Mode", observations.language_id);
			check("compiler_spec_id", "default", observations.compiler_spec_id);
			check("image_base", "0x0", observations.image_base);
			check("default_address_space", "ram", observations.default_address_space);
			check("source_file_count", 1, observations.source_files.length);
			const observedSource = observations.source_files[0];
			check("source_file_size", source.fileBytes, observedSource?.size ?? null);
			check("original_file_sha256", targetSha256, observedSource?.original_sha256 ?? null);
			check("modified_file_sha256", source.modifiedSha256, observedSource?.modified_sha256 ?? null);
			const entryAddress = address((loadSegment + header.entrySegment & 65535) * 16 + header.entryOffset);
			check("entry_points", [entryAddress], [...observations.entry_points].sort());
			const rows = (values) => values.map(({ segment: _segment, offset: _offset, ...value }) => JSON.stringify(value)).sort();
			check("relocation_address_aliases", [], observations.relocations.filter((row) => row.segment === null || row.offset === null || address(row.segment * 16 + row.offset) !== row.address));
			check("relocation_records", rows(expectedRelocations), rows(observations.relocations));
			checkMappings(header, loadSegment * 16, modified, observations, check);
			return ok(nativeLoadImageSchema.parse({
				status: checks.every((item) => item.matched) ? "verified" : "mismatch",
				format: "dos-mz",
				target_sha256: targetSha256,
				load_segment: loadSegment,
				header_bytes: header.headerBytes,
				module_bytes: header.moduleBytes,
				overlay_bytes: header.overlayBytes,
				entry: {
					relative_segment: header.entrySegment,
					offset: header.entryOffset,
					linear_address: entryAddress
				},
				observations,
				checks,
				limitations
			}));
		};
		checkMappings = (header, loadBase, modified, observations, check) => {
			const backed = observations.mappings.filter((mapping) => mapping.source_file_index !== null);
			const sorted = [...backed].sort((left, right) => (left.file_offset ?? -1) - (right.file_offset ?? -1));
			let covered = 0;
			for (let index = 0; index < sorted.length; index += 1) {
				const mapping = sorted[index];
				if (mapping === undefined) continue;
				const start = mapping.file_offset;
				const end = start === null ? null : start + mapping.length;
				const headerMapping = start !== null && end !== null && start >= 0 && end <= header.headerBytes;
				const moduleMapping = start !== null && end !== null && start >= header.headerBytes && end <= header.imageBytes;
				const at = `mapping[${index}]`;
				check(`${at}.source_file_index`, 0, mapping.source_file_index, start, mapping.start);
				check(`${at}.file_coverage_start`, covered, start, start, mapping.start);
				check(`${at}.partition`, true, headerMapping || moduleMapping, start, mapping.start);
				check(`${at}.initialized`, true, mapping.initialized, start, mapping.start);
				check(`${at}.loaded`, moduleMapping, mapping.loaded, start, mapping.start);
				check(`${at}.overlay`, headerMapping, mapping.overlay, start, mapping.start);
				check(`${at}.address_space`, headerMapping ? "HEADER" : observations.default_address_space, mapping.address_space, start, mapping.start);
				const expectedStart = start === null ? null : headerMapping ? `HEADER:${address(start)}` : address(loadBase + start - header.headerBytes);
				const expectedEnd = start === null ? null : headerMapping ? `HEADER:${address(start + mapping.length - 1)}` : address(loadBase + start - header.headerBytes + mapping.length - 1);
				check(`${at}.start`, expectedStart, mapping.start, start, mapping.start);
				check(`${at}.end`, expectedEnd, mapping.end, start, mapping.end);
				check(`${at}.memory_sha256`, start !== null && end !== null && end <= modified.length ? sha256(modified.subarray(start, end)) : null, mapping.sha256, start, mapping.start);
				covered = end ?? covered;
			}
			check("initialized_file_coverage_end", header.imageBytes, covered);
			check("initialized_unbacked_mappings", [], observations.mappings.filter((mapping) => mapping.initialized && mapping.source_file_index === null).map((mapping) => ({
				...mapping,
				readable: mapping.readable ?? null,
				writable: mapping.writable ?? null,
				executable: mapping.executable ?? null
			})));
		};
		attestGhidraDosComLoadImage = (bytes, targetSha256, observations) => {
			if (sha256(bytes) !== targetSha256) return err("Ghidra COM snapshot digest does not match the admitted target");
			const length = validateDosComLength(bytes.length);
			if (!length.ok) return length;
			const { checks, check } = createLoadImageChecks();
			const source = observations.source_files[0];
			check("executable_format", "Raw Binary", observations.executable_format);
			check("language_id", "x86:LE:16:Real Mode", observations.language_id);
			check("compiler_spec_id", "default", observations.compiler_spec_id);
			check("image_base", "0x0", observations.image_base);
			check("default_address_space", "ram", observations.default_address_space);
			check("source_file_count", 1, observations.source_files.length);
			check("source_file_size", bytes.length, source?.size ?? null);
			check("original_file_sha256", targetSha256, source?.original_sha256 ?? null);
			check("modified_file_sha256", targetSha256, source?.modified_sha256 ?? null);
			check("entry_points", ["0x10100"], [...observations.entry_points].sort());
			check("entry_context", [{
				address: "0x10100",
				registers: [
					"CS",
					"DS",
					"ES",
					"SS"
				].map((name) => ({
					name,
					value_hex: "0x1000"
				}))
			}], observations.entry_context);
			check("relocation_records", [], observations.relocations);
			checkMappings({
				headerBytes: 0,
				imageBytes: bytes.length
			}, 65792, bytes, observations, check);
			return ok(nativeLoadImageSchema.parse({
				status: checks.every((item) => item.matched) ? "verified" : "mismatch",
				format: "dos-com",
				target_sha256: targetSha256,
				load_segment: 4096,
				header_bytes: 0,
				module_bytes: bytes.length,
				overlay_bytes: 0,
				entry: {
					relative_segment: 0,
					offset: 256,
					linear_address: "0x10100"
				},
				observations,
				checks,
				limitations: [
					"DOS COM is a headerless interpretation explicitly selected by the caller, not format identification from file bytes.",
					"Verification covers complete original/modified source identity, mapped file bytes, entry and measured CS/DS/ES/SS entry context. Context 0x1000 is imposed for analysis; it is not an observed running process.",
					"The PSP, initial stack contents/registers, DOS interrupts, PC-98 devices and runtime behavior are not modeled or verified. No original executable bytes are changed.",
					"Mapping ends are inclusive; a mismatching digest identifies its source range, not the first differing byte."
				]
			}));
		};
		hexAddress = (value) => `0x${value.toString(16)}`;
		attestGhidraRawBinaryLoadImage = (snapshot, target, observations) => {
			if (snapshot.sha256 !== target.sha256) return err("Ghidra raw-binary snapshot digest does not match the admitted target");
			const language = ghidraRawBinaryLanguage(target.architecture);
			const base = BigInt(target.entryPoint);
			const last = hexAddress(base + BigInt(snapshot.bytes) - 1n);
			const { checks, check } = createLoadImageChecks();
			const source = observations.source_files[0];
			const fileMappings = observations.mappings.filter((item) => item.source_file_index !== null);
			const mapping = fileMappings[0];
			check("executable_format", "Raw Binary", observations.executable_format);
			check("language_id", language.languageId, observations.language_id);
			check("compiler_spec_id", language.compilerSpecId, observations.compiler_spec_id);
			check("image_base", "0x0", observations.image_base);
			check("default_address_space", language.defaultAddressSpace, observations.default_address_space);
			check("source_file_count", 1, observations.source_files.length);
			check("source_file_size", snapshot.bytes, source?.size ?? null);
			check("original_file_sha256", target.sha256, source?.original_sha256 ?? null);
			check("modified_file_sha256", target.sha256, source?.modified_sha256 ?? null);
			check("mapping_count", 1, fileMappings.length);
			check("initialized_unbacked_mappings", 0, observations.mappings.filter((item) => item.initialized && item.source_file_index === null).length);
			check("mapping.source_file_index", 0, mapping?.source_file_index ?? null);
			check("mapping.initialized", true, mapping?.initialized ?? null);
			check("mapping.loaded", true, mapping?.loaded ?? null);
			check("mapping.overlay", false, mapping?.overlay ?? null);
			check("mapping.address_space", observations.default_address_space, mapping?.address_space ?? null);
			check("mapping.file_offset", 0, mapping?.file_offset ?? null, 0, mapping?.start ?? null);
			check("mapping.start", target.entryPoint, mapping?.start ?? null, 0, mapping?.start ?? null);
			check("mapping.end", last, mapping?.end ?? null, 0, mapping?.end ?? null);
			check("mapping.length", snapshot.bytes, mapping?.length ?? null, 0, mapping?.start ?? null);
			check("mapping.sha256", snapshot.sha256, mapping?.sha256 ?? null, 0, mapping?.start ?? null);
			check("entry_point", target.entryPoint, observations.entry_points.find((entry) => entry === target.entryPoint) ?? null);
			check("relocation_records", [], observations.relocations);
			return ok(nativeLoadImageSchema.parse({
				status: checks.every((item) => item.matched) ? "verified" : "mismatch",
				format: "raw-binary",
				target_sha256: target.sha256,
				architecture: target.architecture,
				language_id: language.languageId,
				compiler_spec_id: language.compilerSpecId,
				base_address: target.entryPoint,
				file_bytes: snapshot.bytes,
				entry: {
					address: target.entryPoint,
					file_offset: 0
				},
				observations,
				checks,
				limitations: [
					"Raw binary is a headerless interpretation explicitly selected by the caller, not format identification from file bytes.",
					"Verification covers complete original/modified source identity, initialized and loaded non-overlay file bytes in the default address space, the caller-supplied entry, and the bound Ghidra language with its fixed byte order. File offset 0 is mapped at the entry address.",
					"Ghidra may report additional language-defined external entries outside the mapped image. They are preserved as observations; verification requires the caller-supplied entry and does not attest other entries.",
					"Language-defined uninitialized memory, such as 6502 zero page and stack, is preserved as observations but is not attested as file-backed bytes.",
					"Reset vectors, memory-mapped I/O, alternate-endian and Thumb-only variants, and runtime boot behavior are not modeled or verified. No original executable bytes are changed.",
					"Mapping ends are inclusive; a mismatching digest identifies its source range, not the first differing byte."
				]
			}));
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraDosSnapshot.js
var cancelled, attestGhidraDosSnapshot;
function init_GhidraDosSnapshot() {
	return (init_GhidraDosSnapshot = __esmMin((() => {
		init_readArtifactFileChunks();
		init_ArtifactReader();
		init_dosMz();
		init_result();
		init_BoundedFileBytes();
		init_RegularFile();
		init_GhidraLoadImageValues();
		cancelled = (reason) => new ArtifactReaderFailure("cancelled", "DOS snapshot read cancelled", { cause: reason });
		attestGhidraDosSnapshot = async (handle, fileBytes, path, targetSha256, observations, signal) => {
			const headerBytes = Math.min(fileBytes, 64);
			const header = await readBoundedFileBytes(handle, headerBytes, {
				signal,
				expectedSize: headerBytes,
				cancellationFailure: cancelled
			});
			if (header === undefined || header.length !== headerBytes) throw new RegularFileChangedError(path);
			const declarations = readDosMzDeclarations(header);
			if (!declarations.ok) return declarations;
			const extent = dosMzDeclaredImageByteLength(declarations.value);
			if (!extent.ok) return extent;
			if (extent.value > fileBytes) return err("truncated DOS MZ load module");
			const captureBytes = Math.max(headerBytes, extent.value);
			const prefix = Buffer.allocUnsafe(captureBytes);
			header.copy(prefix);
			let captured = header.length;
			if (captured < captureBytes) {
				for await (const chunk of readArtifactFileChunks(handle, {
					start: captured,
					end: captureBytes - 1,
					signal
				})) {
					chunk.copy(prefix, captured);
					captured += chunk.length;
				}
			}
			if (captured !== captureBytes) throw new RegularFileChangedError(path);
			let evidence = parseDeclaredMzHeaderEvidence(prefix, fileBytes, declarations);
			const { windowsHeader } = evidence;
			let signature;
			if (windowsHeader.state === "signature-needed") {
				const size = Math.min(4, fileBytes - windowsHeader.offset);
				const signatureBytes = Buffer.allocUnsafe(size);
				let read = 0;
				while (read < size) {
					if (signal?.aborted) throw cancelled(signal.reason);
					const { bytesRead } = await handle.read(signatureBytes, read, size - read, windowsHeader.offset + read);
					if (bytesRead === 0) throw new RegularFileChangedError(path);
					read += bytesRead;
				}
				signature = {
					offset: windowsHeader.offset,
					bytes: signatureBytes
				};
			}
			if (signature !== undefined) evidence = withMzWindowsHeaderSignature(prefix, fileBytes, evidence, signature);
			const prepared = prepareGhidraDosLoadImage(prefix, evidence);
			if (!prepared.ok) return prepared;
			const originalHash = createHash("sha256").update(prefix);
			const modifiedHash = createHash("sha256").update(prepared.value.modified).update(prefix.subarray(prepared.value.header.imageBytes));
			let read = prefix.length;
			if (read < fileBytes) {
				for await (const chunk of readArtifactFileChunks(handle, {
					start: read,
					end: fileBytes - 1,
					signal
				})) {
					originalHash.update(chunk);
					modifiedHash.update(chunk);
					read += chunk.length;
				}
			}
			if (read !== fileBytes) throw new RegularFileChangedError(path);
			return attestGhidraDosLoadImage({
				sha256: originalHash.digest("hex"),
				fileBytes,
				modifiedSha256: modifiedHash.digest("hex"),
				image: prepared.value
			}, targetSha256, observations);
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraTransport.js
var createGhidraEndpoint, tcpEndpointSchema, MAX_TCP_ENDPOINT_BYTES, observeGhidraEndpoint, parseTcpEndpoint, observationFailure, endpointFailure, isMissing, isWindowsEndpointWriterBusy;
function init_GhidraTransport() {
	return (init_GhidraTransport = __esmMin((() => {
		init_PrivateRuntimeRoot();
		init_WindowsPrivateRuntime();
		init_result();
		init_providerCleanupError();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_readArtifactFileChunks();
		init_RegularFile();
		init_GhidraSessionError();
		createGhidraEndpoint = async (runtimeRoot, transport, platform) => {
			const path = join(runtimeRoot, transport === "unix-socket" ? "bridge.sock" : "bridge-endpoint.json");
			const maximumPathBytes = platform === "darwin" ? 103 : 107;
			if (transport !== "unix-socket" || Buffer.byteLength(path, "utf8") <= maximumPathBytes) return { endpoint: {
				transport,
				path
			} };
			const socketRoot = await PrivateRuntimeRoot.create({
				parent: "/tmp",
				prefix: "rea-ghidra-socket-",
				platform
			});
			return {
				endpoint: {
					transport,
					path: join(socketRoot.path, "s")
				},
				socketRoot
			};
		};
		tcpEndpointSchema = z.strictObject({
			host: z.literal("127.0.0.1"),
			port: z.number().int().min(1).max(65535)
		});
		MAX_TCP_ENDPOINT_BYTES = Buffer.byteLength(JSON.stringify({
			host: "127.0.0.1",
			port: 65535
		}) + "\n");
		observeGhidraEndpoint = async (endpoint, options = {}) => {
			const resources = options.resourceScope ?? new ArtifactResourceScope();
			try {
				const target = await resources.run(async () => {
					assertArtifactReadActive(options.signal);
					if (endpoint.transport === "unix-socket") {
						await access(endpoint.path);
						assertArtifactReadActive(options.signal);
						return { path: endpoint.path };
					}
					if (process.platform === "win32") {
						const encoded = readWindowsPrivateRuntimeFile(endpoint.path);
						assertArtifactReadActive(options.signal);
						return parseTcpEndpoint(endpoint, encoded);
					}
					return withArtifactRegularFile(endpoint.path, resources, options.signal, async ({ handle: file }) => {
						const initial = await file.stat({ bigint: true });
						assertArtifactReadActive(options.signal);
						if (initial.size > BigInt(MAX_TCP_ENDPOINT_BYTES)) throw endpointFailure(endpoint, "Ghidra TCP endpoint is invalid", new ArtifactReaderFailure("limit", `Ghidra endpoint record exceeds its compact publication bound (${initial.size} > ${MAX_TCP_ENDPOINT_BYTES} bytes)`));
						const input = readArtifactFileChunks(file, {
							end: initial.size,
							signal: options.signal
						});
						const chunks = [];
						for await (const chunk of input) chunks.push(Buffer.from(chunk));
						const coverage = input.readCoverage();
						const after = await file.stat({ bigint: true });
						const named = await lstat(endpoint.path, { bigint: true }).catch((cause) => {
							throw endpointFailure(endpoint, "Ghidra TCP endpoint changed during observation", cause);
						});
						if (coverage.kind !== "complete" || coverage.bytes !== initial.size || !sameRegularFileState(initial, after) || !sameRegularFileState(initial, named)) throw endpointFailure(endpoint, "Ghidra TCP endpoint changed during observation");
						assertArtifactReadActive(options.signal);
						return parseTcpEndpoint(endpoint, Buffer.concat(chunks).toString("utf8"));
					});
				});
				return ok(target);
			} catch (cause) {
				if (isMissing(cause) || process.platform === "win32" && isWindowsEndpointWriterBusy(cause)) return ok(null);
				return err(observationFailure(endpoint, cause));
			}
		};
		parseTcpEndpoint = (endpoint, encoded) => {
			try {
				return tcpEndpointSchema.parse(JSON.parse(encoded));
			} catch (cause) {
				throw endpointFailure(endpoint, "Ghidra TCP endpoint is invalid", cause);
			}
		};
		observationFailure = (endpoint, cause) => {
			const { cause: primary, origin } = artifactFilePrimaryFacts(cause);
			let failure = origin === "owned-or-classified" && primary instanceof GhidraSessionError ? primary : cause instanceof ArtifactReaderFailure && cause.reason === "cancelled" ? bindGhidraSessionFailure(() => ({
				transport: endpoint.transport,
				endpoint_path: endpoint.path
			}))("cancelled", "Ghidra endpoint observation was cancelled", cause, { cancellation: { reason: artifactFileCancellationCause(cause) } }) : endpointFailure(endpoint, "Ghidra endpoint observation failed", cause);
			if (cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) {
				const cleanup = new ProviderCleanupError("ghidra", cause.cleanup.resources, { reason: "Ghidra endpoint descriptor cleanup remains incomplete" }, { cause });
				bindArtifactFileCleanup(cause, cleanup);
				failure = failure.withCleanupFailure(cleanup);
			}
			return failure;
		};
		endpointFailure = (endpoint, message, cause) => bindGhidraSessionFailure(() => ({
			transport: endpoint.transport,
			endpoint_path: endpoint.path
		}))("start", message, cause);
		isMissing = (cause) => cause instanceof Error && "code" in cause && cause.code === "ENOENT";
		isWindowsEndpointWriterBusy = (cause) => cause instanceof Error && "win32Code" in cause && cause.win32Code === 32;
	})))();
}

//#endregion
//#region dist/ghidra/GhidraSocketConnection.js
var attachGhidraSocket, connectGhidraSocket, connectGhidraSocketOnce, interruptionFailure$1;
function init_GhidraSocketConnection() {
	return (init_GhidraSocketConnection = __esmMin((() => {
		init_result();
		init_GhidraSessionError();
		init_GhidraTransport();
		attachGhidraSocket = (socket, handlers) => {
			socket.setEncoding("utf8");
			socket.on("data", handlers.data);
			socket.on("error", handlers.error);
			socket.on("close", handlers.close);
			return () => {
				socket.off("data", handlers.data);
				socket.off("error", handlers.error);
				socket.off("close", handlers.close);
			};
		};
		connectGhidraSocket = async (options) => {
			while (options.deadline.remainingMs() > 0) {
				if (options.deadline.signal.aborted) return err(interruptionFailure$1(options));
				if (options.isClosed()) return err(options.failure("cancelled", "Ghidra startup was closed"));
				if (options.processExited()) return err(options.failure("process", "Ghidra exited before bridge startup"));
				const observed = await observeGhidraEndpoint(options.endpoint, {
					signal: options.deadline.signal,
					resourceScope: options.resourceScope
				});
				if (!observed.ok) {
					if (observed.error.kind !== "cancelled" || options.deadline.interruption === undefined) return observed;
					return err(interruptionFailure$1(options, observed.error));
				}
				if (observed.value === null) {
					if (await options.deadline.wait(50) === "aborted") return err(interruptionFailure$1(options));
					continue;
				}
				const connected = await connectGhidraSocketOnce(observed.value, options.deadline.signal);
				if (connected.ok) {
					const detach = attachGhidraSocket(connected.value, options.handlers);
					return ok({
						socket: connected.value,
						detach
					});
				}
				if (await options.deadline.wait(50) === "aborted") return err(interruptionFailure$1(options));
			}
			return err(options.failure("timeout", GHIDRA_STARTUP_DEADLINE_ELAPSED, undefined, { timeoutMs: options.startupTimeoutMs }));
		};
		connectGhidraSocketOnce = (target, signal) => new Promise((resolve) => {
			const socket = "path" in target ? createConnection(target.path) : createConnection({
				host: target.host,
				port: target.port
			});
			const detach = () => {
				socket.off("connect", onConnect);
				socket.off("error", onError);
				signal.removeEventListener("abort", onAbort);
			};
			const onConnect = () => {
				detach();
				resolve(ok(socket));
			};
			const onError = (cause) => {
				detach();
				socket.destroy();
				resolve(err(new GhidraSessionError("start", "Ghidra bridge connection failed", {
					endpoint: target,
					error: cause.message
				})));
			};
			const onAbort = () => {
				detach();
				socket.destroy();
				resolve(err(new GhidraSessionError("cancelled", "Ghidra bridge connection was cancelled", { endpoint: target }, {
					cause: signal.reason,
					cancellation: { reason: signal.reason }
				})));
			};
			socket.once("connect", onConnect);
			socket.once("error", onError);
			signal.addEventListener("abort", onAbort, { once: true });
			if (signal.aborted) onAbort();
		});
		interruptionFailure$1 = (options, cause) => {
			const failure = options.deadline.interruption === "cancelled" ? options.failure("cancelled", "Ghidra startup was cancelled", cause, { cancellation: { reason: options.deadline.signal.reason } }) : options.failure("timeout", GHIDRA_STARTUP_DEADLINE_ELAPSED, cause, { timeoutMs: options.startupTimeoutMs });
			return cause?.cleanupFailure === undefined ? failure : failure.withCleanupFailure(cause.cleanupFailure);
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraClientWire.js
var GhidraWire;
function init_GhidraClientWire() {
	return (init_GhidraClientWire = __esmMin((() => {
		init_bridgeMaxRequestBytes();
		init_jsonValueByteLength();
		init_result();
		GhidraWire = class {
			#options;
			constructor(options) {
				this.#options = options;
			}
			/** Write one authenticated request and return its correlated reply. */
			async request(method, params, options) {
				const socket = this.#options.getSocket();
				const token = this.#options.getToken();
				if (socket === undefined || socket.destroyed || token === undefined) return err(this.#options.failure("process", "Ghidra bridge is unavailable"));
				if (options.signal?.aborted === true) return err(this.#cancelled(options.signal));
				const id = this.#options.nextId();
				if (options.timeoutMs !== undefined && options.timeoutMs <= 0) return err(this.#options.failure("timeout", "Ghidra request deadline elapsed", undefined, { timeoutMs: options.timeoutMs }));
				const timeoutMs = options.timeoutMs;
				const payloadValue = {
					id,
					token,
					method,
					params,
					...options.decompileTimeoutSeconds === undefined ? {} : { decompile_timeout_seconds: options.decompileTimeoutSeconds }
				};
				const payloadBytes = jsonValueByteLength(payloadValue);
				if (payloadBytes > this.#options.bridgeMaxRequestBytes.maximumBytes) {
					const oversize = bridgeRequestOversizeError(method, this.#options.bridgeMaxRequestBytes, payloadBytes, "Ghidra");
					return err(this.#options.failure("admission", oversize.message, oversize));
				}
				const payload = JSON.stringify(payloadValue);
				const response = this.#options.pending.wait(id, {
					...timeoutMs === undefined ? {} : {
						timeoutMs,
						timeoutValue: () => err(this.#options.failure("timeout", "Ghidra bridge request timed out", undefined, { timeoutMs }))
					},
					...options.signal === undefined ? {} : { signal: options.signal },
					cancelledValue: () => err(this.#cancelled(options.signal))
				});
				socket.write(`${payload}\n`, (cause) => {
					if (cause !== undefined && cause !== null) this.#options.pending.settle(id, err(this.#options.failure("process", "Ghidra bridge write failed", cause)));
				});
				const result = await response;
				this.#options.logger[result.ok ? "debug" : "warn"]({
					method,
					status: result.ok ? "ok" : "error"
				}, "Ghidra bridge request completed");
				return result;
			}
			#cancelled(signal) {
				return this.#options.failure("cancelled", "Ghidra request was cancelled", signal?.reason, signal === undefined ? {} : { cancellation: { reason: signal.reason } });
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraClientStartup.js
/** Ping and validate the bridge after its socket is attached. */
async function completeGhidraStartupHandshake(options) {
	const ping = await options.request("ping", {}, {
		signal: options.deadline.signal,
		timeoutMs: options.deadline.remainingMs()
	});
	if (!ping.ok) {
		const failure = ping.error.kind === "cancelled" && options.deadline.interruption !== undefined ? interruptionFailure(options) : ping.error;
		return err(failure);
	}
	const parsed = options.parseSessionInfo(ping.value);
	if (!parsed.ok || parsed.value.analysis_timed_out) {
		const failure = parsed.ok ? options.failure("analysis_timeout", "Ghidra auto-analysis reached its per-file deadline") : parsed.error;
		return err(failure);
	}
	return parsed;
}
var interruptionFailure;
function init_GhidraClientStartup() {
	return (init_GhidraClientStartup = __esmMin((() => {
		init_result();
		init_GhidraSessionError();
		interruptionFailure = (options) => options.deadline.interruption === "cancelled" ? options.failure("cancelled", "Ghidra startup was cancelled", options.deadline.signal.reason, { cancellation: { reason: options.deadline.signal.reason } }) : options.failure("timeout", GHIDRA_STARTUP_DEADLINE_ELAPSED, undefined, { timeoutMs: options.startupTimeoutMs });
	})))();
}

//#endregion
//#region dist/ghidra/GhidraSessionRoot.js
var hasDotPrefixElement, nearestSafeAncestor, ghidraSessionRoot;
function init_GhidraSessionRoot() {
	return (init_GhidraSessionRoot = __esmMin((() => {
		hasDotPrefixElement = (directory) => resolve(directory).split(sep).some((element) => element.startsWith("."));
		nearestSafeAncestor = (directory) => {
			let current = resolve(directory);
			for (;;) {
				if (!hasDotPrefixElement(current)) return current;
				const parent = dirname(current);
				if (parent === current) return undefined;
				current = parent;
			}
		};
		ghidraSessionRoot = (options = {}) => {
			const base = resolve(options.base ?? tmpdir());
			if (!hasDotPrefixElement(base)) return base;
			const platform = options.platform ?? process.platform;
			const fallback = options.fallback ?? (platform === "win32" ? undefined : "/tmp");
			if (fallback !== undefined && isAbsolute(fallback) && !hasDotPrefixElement(fallback)) return resolve(fallback);
			return nearestSafeAncestor(base) ?? base;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraClient.js
var SHUTDOWN_TIMEOUT_MS, SESSION_ROOT, GhidraClient;
function init_GhidraClient() {
	return (init_GhidraClient = __esmMin((() => {
		init_GhidraLiteralSearch();
		init_fileSnapshotObservation();
		init_analysisErrorCore();
		init_analysisErrorBase();
		init_providerCleanupError();
		init_providerOperationHealth();
		init_result();
		init_logger();
		init_LinuxCgroupMemory();
		init_PendingOperations();
		init_DecodedNdjsonLineBuffer();
		init_AbortablePromise();
		init_SharedStartupAttempt();
		init_PrivateRuntimeRoot();
		init_ProviderDeadline();
		init_ProviderRunLineage();
		init_ProviderProcess();
		init_analysisResourceLimits();
		init_bridgeMaxRequestBytes();
		init_GhidraDiagnostics();
		init_GhidraLauncher();
		init_GhidraResponseRouter();
		init_GhidraRequestQueue();
		init_GhidraSessionError();
		init_GhidraSessionValues();
		init_GhidraTargetSnapshot();
		init_GhidraDosSnapshot();
		init_nativeLoadImage();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_readArtifactFileChunks();
		init_BoundedFileBytes();
		init_RegularFile();
		init_ProviderDiagnosticRedaction();
		init_GhidraSocketConnection();
		init_GhidraTransport();
		init_GhidraClientWire();
		init_GhidraClientStartup();
		init_GhidraSessionRoot();
		SHUTDOWN_TIMEOUT_MS = 1e4;
		SESSION_ROOT = ghidraSessionRoot();
		GhidraClient = class {
			#options;
			#logger;
			#pending = new PendingOperations();
			#socket;
			#detachSocket;
			#launch;
			#process;
			#runtimeRoot;
			#socketRoot;
			#endpointPath;
			#snapshotPath;
			#memoryCgroupBaseline;
			#fileResources = new ArtifactResourceScope();
			#cleanupFailures = new Set();
			#targetAdmission;
			#token;
			#authenticationTokens = new Set();
			#runId;
			#lineage = new ProviderRunLineage();
			#nextId = 1;
			#closing = false;
			#processSnapshot;
			#startupOutputCheckpoint;
			#activeOutputCheckpoint;
			#outputDrainPromise;
			#outputDrainIncomplete = false;
			#lastDiagnostics = {};
			#startupAttempt;
			#closePromise;
			#failure = bindGhidraSessionFailure((scope) => this.#diagnostics(scope), (value, incomplete) => this.#redactAuthentication(value, incomplete));
			#wire;
			#requestQueue;
			#responseRouter = new GhidraResponseRouter({
				pending: this.#pending,
				nextId: () => this.#nextId,
				remoteFailure: (failure) => this.#failure("remote", failure.message, failure, { remoteCode: failure.code }),
				protocolFailure: (message, cause) => this.#abortProtocol(message, cause)
			});
			#responseLines = new DecodedNdjsonLineBuffer();
			#onSocketData = (chunk) => {
				for (const line of this.#responseLines.push(chunk)) this.#responseRouter.route(line);
			};
			#onSocketError = () => {
				this.#failAll(this.#failure("process", "Ghidra bridge socket failed"));
			};
			#onSocketClose = () => {
				if (!this.#closing) this.#failAll(this.#failure("process", "Ghidra bridge socket closed"));
			};
			constructor(options) {
				this.#options = {
					...options,
					startupTimeoutMs: options.startupTimeoutMs ?? 33e4,
					platform: options.platform ?? process.platform,
					transport: options.transport ?? "unix-socket"
				};
				this.#logger = options.logger ?? silentLogger;
				this.#wire = new GhidraWire({
					getSocket: () => this.#socket,
					getToken: () => this.#token,
					nextId: () => this.#nextId++,
					pending: this.#pending,
					logger: this.#logger,
					failure: this.#failure,
					bridgeMaxRequestBytes: options.bridgeMaxRequestBytes ?? DEFAULT_BRIDGE_MAX_REQUEST
				});
				this.#requestQueue = new GhidraRequestQueue(async (method, parameters, requestOptions) => {
					const owner = this.#process;
					const checkpoint = owner?.checkpointOutput();
					const token = this.#token;
					this.#activeOutputCheckpoint = checkpoint;
					try {
						const result = await this.#wire.request(method, parameters, requestOptions);
						if (!result.ok && (result.error.kind === "process" || result.error.kind === "protocol")) {
							const drained = await this.#drainOutputBounded(requestOptions.signal);
							return err(await this.#withMemoryCgroupEvidence(this.#refreshProcessFailure(result.error, owner, checkpoint, token, !drained)));
						}
						return result;
					} finally {
						if (this.#activeOutputCheckpoint === checkpoint) this.#activeOutputCheckpoint = undefined;
					}
				}, this.#failure, () => this.#stopAfterActiveCancellation());
			}
			/** Launch Ghidra once and require its exact post-analysis handshake. */
			start(signal, progress) {
				if (progress !== undefined) return this.#reportStartupWait(this.start(signal), signal, progress);
				if (signal?.aborted === true) return Promise.resolve(err(this.#startupWaitCancellation(signal)));
				if (this.#closePromise !== undefined) return waitForAbortable(this.#closePromise, signal).then((closed) => closed === ABORTED ? err(this.#startupWaitCancellation(signal)) : this.start(signal), (cause) => err(new GhidraSessionError("process", "Ghidra cleanup remains incomplete", this.#diagnostics(), {
					cause,
					cleanupFailure: this.#cleanupError(cause)
				})));
				const current = this.#startupAttempt;
				if (current !== undefined) {
					if (current.signal.aborted) return this.#retryAfterAbortedStartup(current, signal);
					return this.#waitForStartup(current, signal);
				}
				const attempt = new SharedStartupAttempt((signal) => this.#start(signal));
				const { promise } = attempt;
				this.#startupAttempt = attempt;
				void promise.then((result) => {
					if (!result.ok && this.#startupAttempt === attempt && result.error.cleanupFailure === undefined) this.#startupAttempt = undefined;
				}, (cause) => {
					this.#logger.debug({ error: cause instanceof Error ? cause.message : String(cause) }, "Ghidra startup promise rejected during bookkeeping");
					if (this.#startupAttempt === attempt) this.#startupAttempt = undefined;
				});
				return this.#waitForStartup(attempt, signal);
			}
			/** Preserve cleanup failures for the last caller leaving shared startup. */
			async #waitForStartup(attempt, signal) {
				const waited = await attempt.wait(signal);
				if (waited.status === "completed") return waited.value;
				if (waited.status === "stopped" && !waited.value.ok) return waited.value;
				return err(this.#startupWaitCancellation(signal));
			}
			/** Wait for abandoned startup cleanup before retrying under the new caller. */
			async #retryAfterAbortedStartup(attempt, signal) {
				const signalAborted = () => signal?.aborted === true;
				if (signalAborted()) return err(this.#startupWaitCancellation(signal));
				const waited = await waitForAbortable(attempt.promise, signal);
				if (waited === ABORTED || waited.ok && signalAborted()) return err(this.#startupWaitCancellation(signal));
				if (waited.ok || waited.error.cleanupFailure !== undefined) return waited;
				return this.start(signal);
			}
			async #reportStartupWait(started, signal, progress) {
				const startedAt = performance.now();
				let active = true;
				let reporting = false;
				const timer = setInterval(() => {
					if (!active || reporting || signal?.aborted) return;
					reporting = true;
					void Promise.resolve().then(() => {
						if (!active || signal?.aborted) return;
						return progress.report({
							phase: "ghidra_startup",
							completed: 0,
							total: null,
							message: `Waiting for Ghidra startup (${String(Math.floor((performance.now() - startedAt) / 1e3))}s elapsed); import, auto-analysis and bridge readiness may still be pending`
						});
					}).catch(() => {}).finally(() => {
						reporting = false;
					});
				}, 1e4);
				try {
					return await started;
				} finally {
					active = false;
					clearInterval(timer);
				}
			}
			/** Revalidate live bridge, provider, run, and profile metadata. */
			async ping(options = {}) {
				const started = await this.start(options.signal);
				if (!started.ok) return started;
				const result = await this.#requestQueue.run("ping", {}, options);
				if (!result.ok) return result;
				return this.#parseSessionInfo(result.value);
			}
			/** Execute one admitted operation through the serial per-Program queue.
			* Insensitive literal searches return conservative native candidates; the
			* inventory adapter owns shared matching and retains these raw source rows.
			*/
			async callTool(operation, parameters, options = {}) {
				const started = await this.start(options.signal, options.progress);
				if (!started.ok) return started;
				return this.#callTool(operation, parameters, options);
			}
			/** Dispatch against the connected bridge without invoking startup or retry. */
			callToolIfReady(operation, parameters, options = {}) {
				if (!this.isReady()) return Promise.resolve(undefined);
				return this.#callTool(operation, parameters, options);
			}
			async #callTool(operation, parameters, options) {
				const pattern = (operation === "search_procedures" || operation === "search_strings") && parameters.mode === "literal" && parameters.case_sensitive === false && typeof parameters.pattern === "string" ? parameters.pattern : undefined;
				return this.#requestQueue.run(operation, pattern !== undefined ? {
					...parameters,
					literal_ascii_candidate: ghidraAsciiLiteralCandidate(pattern)
				} : parameters, {
					...options.signal === undefined ? {} : { signal: options.signal },
					...options.decompileTimeoutSeconds === undefined ? {} : { decompileTimeoutSeconds: options.decompileTimeoutSeconds }
				});
			}
			/** Read the private immutable source for format parsers that require captured bytes. */
			readTargetSnapshot(maximumBytes, signal) {
				return this.#withTargetSnapshot(async (handle, initial, path) => {
					if (maximumBytes !== undefined && (!Number.isSafeInteger(maximumBytes) || maximumBytes < 0)) throw new RangeError("Snapshot byte limit must be a safe integer");
					if (maximumBytes !== undefined && initial.size > maximumBytes) return {
						kind: "over-capacity",
						sourceBytesAtLeast: initial.size,
						maximumBytes
					};
					const bytes = await readBoundedFileBytes(handle, maximumBytes ?? initial.size, {
						signal,
						expectedSize: initial.size,
						cancellationFailure: (reason) => new ArtifactReaderFailure("cancelled", "Snapshot read cancelled", { cause: reason })
					});
					if (bytes === undefined || bytes.length !== initial.size) throw new RegularFileChangedError(path);
					return {
						kind: "captured",
						bytes
					};
				}, (value, path) => fileSnapshotPartialObservationSchema.parse({
					kind: "file-snapshot-read",
					path,
					admitted_sha256: this.#options.targetSha256,
					capture: value.kind === "captured" ? {
						status: "captured",
						bytes: value.bytes.length
					} : {
						status: "over-capacity",
						source_bytes_at_least: value.sourceBytesAtLeast,
						maximum_bytes: value.maximumBytes
					}
				}), signal);
			}
			/** Measure the complete snapshot identity without retaining its bytes in memory. */
			hashTargetSnapshot(signal) {
				return this.#withTargetSnapshot(async (handle, initial, path) => {
					const hash = createHash("sha256");
					let bytes = 0;
					for await (const chunk of readArtifactFileChunks(handle, {
						end: initial.size,
						signal
					})) {
						bytes += chunk.length;
						if (bytes > initial.size) throw new RegularFileChangedError(path);
						hash.update(chunk);
					}
					if (bytes !== initial.size) throw new RegularFileChangedError(path);
					return {
						sha256: hash.digest("hex"),
						bytes
					};
				}, (value, path) => fileSnapshotPartialObservationSchema.parse({
					kind: "file-snapshot-hash",
					path,
					...value
				}), signal);
			}
			/**
			* Hash the immutable snapshot and each byte range in one streamed pass, so a
			* DOL section is verified without retaining the whole file in memory.
			*/
			hashTargetSnapshotRanges(ranges, signal) {
				return this.#withTargetSnapshot(async (handle, initial, path) => {
					for (const range of ranges) if (!Number.isSafeInteger(range.start) || !Number.isSafeInteger(range.end) || range.start < 0 || range.end < range.start || range.end > initial.size) throw new RangeError("Snapshot range must lie within the target");
					const hash = createHash("sha256");
					const rangeHashes = ranges.map(() => createHash("sha256"));
					let position = 0;
					for await (const chunk of readArtifactFileChunks(handle, {
						end: initial.size,
						signal
					})) {
						const chunkEnd = position + chunk.length;
						if (chunkEnd > initial.size) throw new RegularFileChangedError(path);
						hash.update(chunk);
						ranges.forEach((range, index) => {
							const start = Math.max(range.start, position);
							const end = Math.min(range.end, chunkEnd);
							if (start < end) rangeHashes[index]?.update(chunk.subarray(start - position, end - position));
						});
						position = chunkEnd;
					}
					if (position !== initial.size) throw new RegularFileChangedError(path);
					return {
						sha256: hash.digest("hex"),
						bytes: position,
						rangeSha256: rangeHashes.map((rangeHash) => rangeHash.digest("hex"))
					};
				}, (value, path) => fileSnapshotPartialObservationSchema.parse({
					kind: "file-snapshot-hash",
					path,
					sha256: value.sha256,
					bytes: value.bytes
				}), signal);
			}
			/** Compare MZ source identity without retaining unbounded appended overlays. */
			attestDosTargetSnapshot(observations, signal) {
				return this.#withTargetSnapshot(async (handle, initial, path) => {
					const result = await attestGhidraDosSnapshot(handle, initial.size, path, this.#options.targetSha256, observations, signal);
					if (!result.ok) throw this.#failure("protocol", result.error);
					return result.value;
				}, (result) => nativeLoadImagePartialObservationSchema.parse({
					kind: "native-load-image",
					stage: "completed",
					result
				}), signal);
			}
			async #withTargetSnapshot(read, observe, signal) {
				let completedObservation;
				try {
					return await this.#fileResources.run(async () => {
						const path = this.#snapshotPath;
						if (path === undefined || this.#closing || this.#closePromise !== undefined) return err(this.#failure("protocol", "Ghidra target snapshot is unavailable before startup or after close"));
						return ok(await withArtifactRegularFile(path, this.#fileResources, signal, async ({ handle, initial }) => {
							assertRegularFileActive(signal);
							if (!Number.isSafeInteger(initial.size) || initial.size < 0) throw new RangeError("Snapshot size must be a safe integer");
							const value = await read(handle, initial, path);
							assertRegularFileActive(signal);
							const after = await handle.stat();
							assertRegularFileActive(signal);
							if (!sameRegularFileState(initial, after)) throw new RegularFileChangedError(path);
							completedObservation = observe(value, path);
							return value;
						}));
					});
				} catch (cause) {
					const cancellation = cause instanceof ArtifactReaderFailure && cause.reason === "cancelled" ? { reason: artifactFileCancellationCause(cause) } : undefined;
					const { cause: primary, origin } = artifactFilePrimaryFacts(cause);
					let failure = origin === "owned-or-classified" && primary instanceof GhidraSessionError ? primary : this.#failure(cancellation === undefined ? "protocol" : "cancelled", "Ghidra target snapshot read or finalization did not complete", cause, cancellation === undefined ? {} : { cancellation });
					if (completedObservation !== undefined) failure = failure.withPartialObservation(completedObservation);
					if (cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) {
						const cleanup = new ProviderCleanupError("ghidra", cause.cleanup.resources, { reason: this.#redactAuthentication(cause.cleanup.reason) }, {
							operation: "read_target_snapshot",
							cause,
							partialObservation: completedObservation
						});
						bindArtifactFileCleanup(cause, cleanup);
						failure = failure.withCleanupFailure(cleanup);
					}
					return err(failure);
				}
			}
			/** This waiter owns its cancellation reason, independently of shared startup. */
			#startupWaitCancellation(signal) {
				return this.#failure("cancelled", "Ghidra startup wait was cancelled", signal?.reason, signal === undefined ? {} : { cancellation: { reason: signal.reason } });
			}
			/** Stop the owned process group and remove all project/runtime artifacts. */
			async close() {
				try {
					await this.#requestClose(false);
					return ok(null);
				} catch (cause) {
					return err(this.#cleanupError(cause));
				}
			}
			/** Read completion from the current attempt; no independent readiness flag. */
			#startupSucceeded() {
				const startup = this.#startupAttempt?.settlement;
				return startup?.status === "completed" && startup.value.ok;
			}
			/** True only after the authenticated startup handshake has completed. */
			isReady() {
				return this.#startupSucceeded() && this.#socket !== undefined && !this.#socket.destroyed && !this.#closing && this.#closePromise === undefined;
			}
			#cleanupError(cause) {
				if (cause instanceof AnalysisError && cause.cleanupIncomplete) return this.#retainCleanupFailure(cause);
				const failure = new ProviderCleanupError("ghidra", [
					...this.#process === undefined ? [] : ["ghidra-process"],
					...cause instanceof ArtifactReaderFailure ? cause.cleanup?.resources ?? [] : [],
					...this.#fileResources.cleanupResources,
					...[this.#runtimeRoot, this.#socketRoot].flatMap((root) => root === undefined ? [] : [root.path])
				], {
					reason: cause instanceof Error ? cause.message : String(cause),
					diagnostics: this.#diagnostics()
				}, { cause });
				return this.#retainCleanupFailure(failure);
			}
			async #startupFailure(primary, deadline) {
				await this.#drainOutputBounded(deadline?.signal);
				const refreshed = this.#failure(primary.kind, primary.message, primary.cause, {
					...primary.cancellation === undefined ? {} : { cancellation: primary.cancellation },
					...primary.timeoutMs === undefined ? {} : { timeoutMs: primary.timeoutMs },
					...primary.remoteCode === undefined ? {} : { remoteCode: primary.remoteCode }
				});
				primary = await this.#withMemoryCgroupEvidence(primary.withDiagnostics(refreshed.diagnostics, refreshed.message));
				try {
					await this.#cleanup();
					return err(primary);
				} catch (cause) {
					return err(primary.withCleanupFailure(this.#cleanupError(cause)));
				}
			}
			#requestClose(forceStop) {
				const starting = this.#startupAttempt;
				starting?.close();
				this.#closePromise ??= Promise.resolve().then(() => this.#close(starting, forceStop));
				return this.#closePromise;
			}
			#stopAfterActiveCancellation() {
				return this.#requestClose(true).then(() => ok(null), (cause) => {
					this.#logger.error({ error: cause instanceof Error ? cause.message : String(cause) }, "Ghidra cleanup after active request cancellation failed");
					return err(this.#cleanupError(cause));
				});
			}
			#retainCleanupFailure(failure) {
				const client = this;
				failure.bindCleanupResourceOwner({ get cleanupResources() {
					return [
						...client.#process === undefined ? [] : ["ghidra-process"],
						...client.#fileResources.cleanupResources,
						...[client.#runtimeRoot, client.#socketRoot].flatMap((root) => root === undefined ? [] : [root.path])
					];
				} });
				this.#cleanupFailures.add(failure);
				return failure;
			}
			/** Observed failures that prevent a retained session from being reused. */
			operationHealthSnapshot() {
				const exit = this.#process?.observedExit();
				const state = exit !== undefined ? "exited" : this.#socket?.destroyed === true ? "unreachable" : !this.#startupSucceeded() && (this.#startupAttempt === undefined || this.#startupAttempt.settled) && this.#hasOwnedResources() ? "unknown" : undefined;
				if (state === undefined) return undefined;
				return {
					state,
					stage: null,
					retryAction: providerRetryAction(state),
					exitCode: exit?.code ?? null,
					requests: []
				};
			}
			/** Latest bounded local diagnostics, with bearer material redacted. */
			diagnostics() {
				return structuredClone(this.#diagnostics());
			}
			/** Latest token-verified launcher lineage for the active run. */
			runtimeLineage() {
				return this.#lineage.snapshot();
			}
			async #start(signal) {
				if (signal.aborted) return err(this.#startupWaitCancellation(signal));
				if (this.#hasOwnedResources()) return err(this.#failure("protocol", "Ghidra client is already started"));
				this.#lastDiagnostics = {};
				this.#processSnapshot = undefined;
				this.#startupOutputCheckpoint = undefined;
				this.#activeOutputCheckpoint = undefined;
				this.#outputDrainPromise = undefined;
				this.#outputDrainIncomplete = false;
				const deadline = new ProviderStartupDeadline(this.#options.readStartupTimeoutMs?.() ?? this.#options.startupTimeoutMs, signal);
				try {
					const result = await this.#startWithin(deadline);
					return result.ok && deadline.signal.aborted ? await this.#startupInterrupted(deadline) : result;
				} catch (cause) {
					if (cause instanceof GhidraSessionError) return err(cause);
					throw cause;
				} finally {
					deadline.dispose();
				}
			}
			/** Every retained cleanup capability blocks replacement by a new startup. */
			#hasOwnedResources() {
				return this.#process !== undefined || this.#launch !== undefined || this.#socket !== undefined || this.#runtimeRoot !== undefined || this.#socketRoot !== undefined || this.#fileResources.hasPending;
			}
			async #startWithin(deadline) {
				try {
					this.#runtimeRoot = await PrivateRuntimeRoot.create({
						parent: SESSION_ROOT,
						prefix: "rea-ghidra-",
						platform: this.#options.platform
					});
				} catch (cause) {
					return err(this.#failure("start", "Ghidra runtime root creation failed", cause));
				}
				if (deadline.signal.aborted) return this.#startupInterrupted(deadline);
				let endpoint;
				try {
					const allocated = await createGhidraEndpoint(this.#runtimeRoot.path, this.#options.transport, this.#options.platform);
					endpoint = allocated.endpoint;
					this.#socketRoot = allocated.socketRoot;
					this.#endpointPath = endpoint.path;
				} catch (cause) {
					const failure = this.#failure("start", "Ghidra private endpoint allocation failed", cause);
					return this.#startupFailure(failure, deadline);
				}
				try {
					const snapshot = await createGhidraTargetSnapshot(this.#options.targetPath, this.#runtimeRoot.path, this.#options.targetSha256, {
						signal: deadline.signal,
						platform: this.#options.platform,
						resourceScope: this.#fileResources
					});
					this.#snapshotPath = snapshot.path;
					this.#targetAdmission = snapshot.admission;
				} catch (cause) {
					const failure = cause instanceof ArtifactReaderFailure && cause.reason === "cancelled" ? this.#interruptionFailure(deadline, artifactFileCancellationCause(cause)) : this.#failure("start", "Ghidra target snapshot failed admission", cause);
					return this.#startupFailure(failure);
				}
				if (deadline.signal.aborted) return this.#startupInterrupted(deadline);
				this.#token = randomBytes(32).toString("hex");
				this.#authenticationTokens.add(this.#token);
				this.#lineage.reset();
				this.#runId = this.#options.runId ?? randomUUID();
				this.#memoryCgroupBaseline = await this.#readMemoryCgroup();
				const launched = await this.#options.launcher.launch({
					runtimeRoot: this.#runtimeRoot.path,
					transport: endpoint.transport,
					endpointPath: endpoint.path,
					token: this.#token,
					runId: this.#runId,
					targetPath: this.#snapshotPath,
					targetSha256: this.#options.targetSha256,
					providerVersion: this.#options.providerVersion,
					profileDigest: this.#options.profileDigest
				}, {
					signal: deadline.signal,
					resourceScope: this.#fileResources
				}).catch((cause) => err(this.#failure("start", "Ghidra launcher failed", cause)));
				if (!launched.ok) {
					const partialLaunch = launched.error instanceof GhidraLaunchError ? launched.error.partialLaunch : undefined;
					if (partialLaunch !== undefined) {
						this.#launch = partialLaunch;
						this.#process = new ProviderProcessSupervisor(partialLaunch, {
							maxDiagnosticBytes: GHIDRA_PROCESS_DIAGNOSTIC_BYTES,
							outputToken: GHIDRA_JVM_OOME_MARKER,
							onDiagnostic: (event) => this.#onProcessDiagnostic(event)
						});
						this.#startupOutputCheckpoint = this.#process.checkpointOutput();
					}
					const producerFailure = launched.error instanceof AnalysisCancelledError ? launched.error : launched.error instanceof GhidraLaunchError ? launched.error.primaryFailure : undefined;
					const failure = producerFailure instanceof AnalysisCancelledError ? this.#interruptionFailure(deadline, launched.error, { reason: producerFailure.cause }) : launched.error instanceof GhidraSessionError ? launched.error : this.#failure("start", launched.error.message, launched.error);
					return this.#startupFailure(failure, deadline);
				}
				this.#launch = launched.value;
				this.#process = new ProviderProcessSupervisor(launched.value, {
					maxDiagnosticBytes: GHIDRA_PROCESS_DIAGNOSTIC_BYTES,
					outputToken: GHIDRA_JVM_OOME_MARKER,
					onDiagnostic: (event) => this.#onProcessDiagnostic(event)
				});
				this.#startupOutputCheckpoint = this.#process.checkpointOutput();
				const completed = await this.#connectAndHandshake(endpoint, deadline);
				if (!completed.ok) return this.#startupFailure(completed.error, deadline);
				try {
					await this.#lineage.observe(this.#launch);
				} catch (cause) {
					return this.#startupFailure(this.#failure("start", "Ghidra process lineage observation failed", cause), deadline);
				}
				if (deadline.signal.aborted) return this.#startupInterrupted(deadline);
				this.#startupOutputCheckpoint = undefined;
				this.#requestQueue.reopen();
				return completed;
			}
			async #connectAndHandshake(endpoint, deadline) {
				for (let attempt = 0;; attempt += 1) {
					const connected = await this.#connect(endpoint, deadline);
					if (!connected.ok) return connected;
					const completed = await completeGhidraStartupHandshake({
						deadline,
						request: (method, params, requestOptions) => this.#wire.request(method, params, requestOptions),
						parseSessionInfo: (value) => this.#parseSessionInfo(value),
						failure: this.#failure,
						startupTimeoutMs: deadline.timeoutMs
					});
					if (completed.ok || completed.error.kind !== "process" || endpoint.transport !== "authenticated-loopback-tcp" || attempt >= 2 || deadline.signal.aborted || this.#closing || this.#process?.observedExit() !== undefined) return completed;
					this.#detachSocket?.();
					this.#detachSocket = undefined;
					this.#socket?.destroy();
					this.#socket = undefined;
					this.#responseLines.reset();
				}
			}
			async #connect(endpoint, deadline) {
				const connected = await connectGhidraSocket({
					endpoint,
					deadline,
					resourceScope: this.#fileResources,
					failure: this.#failure,
					isClosed: () => this.#closing,
					processExited: () => this.#process?.observedExit() !== undefined,
					startupTimeoutMs: deadline.timeoutMs,
					handlers: {
						data: this.#onSocketData,
						error: this.#onSocketError,
						close: this.#onSocketClose
					}
				});
				if (!connected.ok) return connected;
				this.#socket = connected.value.socket;
				this.#detachSocket = connected.value.detach;
				return ok(undefined);
			}
			#parseSessionInfo(value) {
				const runId = this.#runId;
				if (runId === undefined) return err(this.#failure("protocol", "Ghidra run identity is missing"));
				const parsed = parseGhidraSessionInfo(value, {
					runId,
					expectedReadOnly: this.#options.existingProject === true || this.#options.transport === "authenticated-loopback-tcp",
					expectedExistingProject: this.#options.existingProject === true,
					providerVersion: this.#options.providerVersion,
					profileDigest: this.#options.profileDigest,
					targetSha256: this.#options.targetSha256,
					...this.#targetAdmission === undefined ? {} : { targetAdmission: this.#targetAdmission },
					...this.#options.expectedLanguageId === undefined ? {} : { expectedLanguageId: this.#options.expectedLanguageId },
					...this.#options.expectedCompilerSpecId === undefined ? {} : { expectedCompilerSpecId: this.#options.expectedCompilerSpecId }
				});
				if (parsed.ok) return parsed;
				return err(this.#failure("protocol", "Ghidra bridge handshake is invalid", parsed.error));
			}
			async #close(starting, forceStop) {
				try {
					await starting?.promise.catch(() => undefined);
					await this.#cleanup(forceStop);
				} finally {
					if (this.#startupAttempt === starting) this.#startupAttempt = undefined;
					this.#closePromise = undefined;
				}
			}
			async #cleanup(forceStop = false) {
				this.#closing = true;
				let forcedStopFailure;
				try {
					this.#requestQueue.failQueued(this.#failure("process", "Ghidra session closed"));
					const socket = this.#socket;
					if (!forceStop && socket !== undefined && !socket.destroyed) {
						const shutdown = await this.#wire.request("shutdown", {}, { timeoutMs: SHUTDOWN_TIMEOUT_MS }).catch((cause) => err(this.#failure("process", "Ghidra shutdown request failed", cause)));
						if (!shutdown.ok || !isGhidraShutdownAcknowledgement(shutdown.value)) this.#logger.warn({
							status: shutdown.ok ? "invalid-acknowledgement" : "failed",
							...shutdown.ok ? {} : {
								kind: shutdown.error.kind,
								message: shutdown.error.message,
								diagnostics: shutdown.error.diagnostics
							}
						}, "Ghidra bridge shutdown was not confirmed");
					}
					this.#failAll(this.#failure("process", "Ghidra session closed"));
					this.#detachSocket?.();
					this.#detachSocket = undefined;
					socket?.destroy();
					this.#socket = undefined;
					if (this.#process !== undefined) {
						await this.#process.waitForExit(500);
						this.#processSnapshot = this.#process.snapshot();
						const stopped = await this.#process.stop();
						this.#processSnapshot = this.#process.snapshot();
						if (stopped.status === "incomplete") {
							this.#options.onDiagnostic?.({
								type: "cleanup-incomplete",
								reason: stopped.reason
							});
							this.#logger.warn({ reason: stopped.reason }, "Ghidra process cleanup failed closed");
							throw this.#failure("process", `Ghidra process cleanup was incomplete: ${stopped.reason}`);
						}
					}
					this.#lastDiagnostics = this.#diagnostics();
					this.#process = undefined;
					this.#launch = undefined;
					await this.#fileResources.retryCleanup();
					try {
						await this.#removeRuntimeRoots();
					} catch (cause) {
						if (forceStop) forcedStopFailure = { cause };
						else throw cause;
					}
					this.#snapshotPath = undefined;
					this.#endpointPath = undefined;
					this.#token = undefined;
					this.#runId = undefined;
					this.#responseLines.reset();
					if (forcedStopFailure !== undefined) throw forcedStopFailure.cause;
					for (const failure of this.#cleanupFailures) failure.resolveCleanup();
					this.#cleanupFailures.clear();
				} finally {
					this.#closing = false;
				}
			}
			/**
			* Remove the runtime and socket roots, keeping each one that could not be
			* removed so a later close retries it rather than reporting success.
			*/
			async #removeRuntimeRoots() {
				const roots = [{
					root: this.#runtimeRoot,
					release: () => this.#runtimeRoot = undefined
				}, {
					root: this.#socketRoot,
					release: () => this.#socketRoot = undefined
				}];
				const leftovers = [];
				let firstCause;
				for (const { root, release } of roots) {
					if (root === undefined) continue;
					try {
						await root.close();
						release();
					} catch (cause) {
						firstCause ??= cause;
						leftovers.push({
							path: root.path,
							reason: cause instanceof Error ? cause.message : String(cause)
						});
					}
				}
				if (leftovers.length > 0) {
					const failure = new ProviderCleanupError("ghidra", leftovers.map(({ path }) => path), {
						reason: "Ghidra's private runtime directory could not be removed; it is retained for a later close.",
						leftover_paths: leftovers.map(({ path }) => path),
						failures: leftovers.map(({ path, reason }) => `${path}: ${reason}`)
					}, { cause: firstCause });
					this.#retainCleanupFailure(failure);
					throw failure;
				}
			}
			#redactAuthentication(value, incomplete = false) {
				for (const token of this.#authenticationTokens) {
					const bytes = Buffer.byteLength(value);
					value = redactCapturedTransportCredential({
						text: value,
						bytes,
						observedBytes: bytes + (incomplete ? 1 : 0)
					}, token, "[REDACTED]");
				}
				return value;
			}
			#onProcessDiagnostic(event) {
				if (event.type === "output") {
					this.#options.onDiagnostic?.({
						type: "launcher-output",
						stream: event.stream,
						bytes: event.bytes,
						totalBytes: event.totalBytes
					});
					return;
				}
				if (event.type === "error") {
					this.#logger.warn({ message: event.message }, "Ghidra process emitted an error");
					return;
				}
				this.#processSnapshot = event.snapshot;
				if (event.type === "output-close") return;
				this.#options.onDiagnostic?.({
					type: "launcher-exit",
					code: event.code,
					signal: event.signal
				});
				if (!this.#closing) this.#failAll(this.#failure("process", "Ghidra process exited"));
			}
			#abortProtocol(message, cause) {
				this.#failAll(this.#failure("protocol", message, cause));
				this.#socket?.destroy();
			}
			#failAll(error) {
				this.#pending.failAll(() => err(error));
			}
			async #startupInterrupted(deadline) {
				const failure = this.#interruptionFailure(deadline);
				return this.#startupFailure(failure, deadline);
			}
			#interruptionFailure(deadline, cause, cancellation) {
				if (cancellation !== undefined && !(deadline.signal.aborted && cancellation.reason === deadline.signal.reason)) return this.#failure("cancelled", "Ghidra startup was cancelled", cause, { cancellation });
				if (deadline.signal.reason === STARTUP_OWNER_CLOSED) return this.#failure("process", "Ghidra session closed during startup", cause);
				return deadline.interruption === "cancelled" ? this.#failure("cancelled", "Ghidra startup was cancelled", cause, { cancellation: { reason: deadline.signal.reason } }) : this.#failure("timeout", GHIDRA_STARTUP_DEADLINE_ELAPSED, cause, { timeoutMs: deadline.timeoutMs });
			}
			#diagnostics(requestedScope = "session") {
				const scope = requestedScope === "request" && this.#startupSucceeded() && this.#activeOutputCheckpoint !== undefined ? "request" : "session";
				const currentSnapshot = this.#process?.snapshot() ?? this.#processSnapshot;
				const snapshot = this.#outputDrainIncomplete && currentSnapshot !== undefined ? {
					...currentSnapshot,
					diagnosticTruncated: true,
					outputIncomplete: true
				} : currentSnapshot;
				const checkpoint = scope === "request" ? this.#activeOutputCheckpoint : this.#activeOutputCheckpoint ?? this.#startupOutputCheckpoint;
				const scoped = checkpoint === undefined ? undefined : this.#process?.snapshotOutputSince(checkpoint);
				const failureOutput = scoped === undefined ? undefined : ghidraFailureOutput(scoped, this.#token, this.#outputDrainIncomplete);
				return createGhidraDiagnostics({
					scope,
					targetPath: this.#options.targetPath,
					targetSha256: this.#options.targetSha256,
					...this.#targetAdmission === undefined ? {} : { targetAdmission: this.#targetAdmission },
					transport: this.#options.transport,
					providerVersion: this.#options.providerVersion,
					profileDigest: this.#options.profileDigest,
					...this.#runId === undefined ? {} : { runId: this.#runId },
					...this.#runtimeRoot === undefined ? {} : { runtimeRoot: this.#runtimeRoot.path },
					...this.#socketRoot === undefined ? {} : { socketRoot: this.#socketRoot.path },
					...this.#endpointPath === undefined ? {} : { endpointPath: this.#endpointPath },
					...this.#launch === undefined ? {} : { launch: this.#launch },
					...snapshot === undefined ? {} : { snapshot },
					...this.#token === undefined ? {} : { token: this.#token },
					previous: this.#lastDiagnostics,
					...failureOutput === undefined ? {} : { failure_output: failureOutput }
				});
			}
			#refreshProcessFailure(failure, owner, checkpoint, token, drainIncomplete) {
				if (owner === undefined || checkpoint === undefined) return failure;
				const snapshot = owner.snapshot();
				const scoped = owner.snapshotOutputSince(checkpoint);
				const incomplete = drainIncomplete || !scoped.complete;
				return failure.withDiagnostics({
					...failure.diagnostics,
					exit_code: snapshot.exitCode ?? null,
					exit_signal: snapshot.signal ?? null,
					stop_requested: snapshot.stopRequested === true,
					diagnostic_truncated: snapshot.diagnosticTruncated === true || incomplete,
					output_incomplete: snapshot.outputIncomplete === true || drainIncomplete,
					stdout: ghidraDiagnosticStream(snapshot.stdout, token),
					stderr: ghidraDiagnosticStream(snapshot.stderr, token),
					failure_output: ghidraFailureOutput(scoped, token, drainIncomplete)
				});
			}
			#readMemoryCgroup() {
				return (this.#options.readMemoryCgroup ?? readLinuxCgroupMemoryState)();
			}
			/**
			* Compare REA's memory cgroup with its pre-launch observation once Ghidra is
			* known to have died by SIGKILL, so a kernel OOM kill becomes evidence.
			*/
			async #withMemoryCgroupEvidence(failure) {
				const before = this.#memoryCgroupBaseline;
				if (before === undefined || failure.diagnostics.exit_signal !== "SIGKILL" || failure.diagnostics.stop_requested !== false) return failure;
				const after = await this.#readMemoryCgroup();
				if (after === undefined || after.path !== before.path) return failure;
				return failure.withDiagnostics({
					...failure.diagnostics,
					memory_cgroup: {
						path: after.path,
						oom_kill_before: before.oomKills,
						oom_kill_after: after.oomKills,
						memory_max: after.memoryMax
					}
				});
			}
			#drainOutputBounded(signal) {
				if (this.#outputDrainPromise !== undefined) return this.#outputDrainPromise;
				const process = this.#process;
				if (process === undefined) return Promise.resolve(true);
				const pending = process.waitForOutputClose(1e3, signal).then((closed) => {
					if (this.#process !== process) return;
					if (!closed) this.#outputDrainIncomplete = true;
					const snapshot = process.snapshot();
					this.#processSnapshot = this.#outputDrainIncomplete ? {
						...snapshot,
						diagnosticTruncated: true,
						outputIncomplete: true
					} : snapshot;
					return closed;
				});
				this.#outputDrainPromise = pending.then((closed) => closed ?? false);
				return this.#outputDrainPromise;
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraLanguageCatalog.js
var MAX_LDEFS_BYTES, LANGUAGE_ROOTS, parseGhidraLanguageDefinitions, languageDirectories, readLanguageDefinitionFile, readGhidraLanguageCatalog, admitGhidraLanguageOverride;
function init_GhidraLanguageCatalog() {
	return (init_GhidraLanguageCatalog = __esmMin((() => {
		init_xmlDocument();
		init_propertyListXmlText();
		init_ArtifactFileOperation();
		init_configurationErrors();
		init_RegularFile();
		init_BoundedFileBytes();
		MAX_LDEFS_BYTES = 4 * 1024 * 1024;
		LANGUAGE_ROOTS = ["Ghidra/Processors", "Ghidra/Extensions"];
		parseGhidraLanguageDefinitions = (text) => {
			const definitions = [];
			const parsed = parseXmlDocument(text, {
				doctype: "allow",
				lineEndings: "normalize"
			});
			if (!parsed.ok) throw parsed.error;
			const document = parsed.value;
			const root = document.documentElement;
			if (root?.tagName !== "language_definitions") throw new SyntaxError("Expected Ghidra language_definitions XML root");
			for (const language of Array.from(root.getElementsByTagName("language"))) {
				if (language.parentNode !== root) continue;
				const id = language.getAttribute("id");
				if (id === null) continue;
				const compilerSpecIds = [];
				for (const compiler of Array.from(language.getElementsByTagName("compiler"))) {
					if (compiler.parentNode !== language) continue;
					const compilerId = compiler.getAttribute("id");
					if (compilerId !== null) compilerSpecIds.push(compilerId);
				}
				definitions.push({
					id,
					compilerSpecIds
				});
			}
			return definitions;
		};
		languageDirectories = async (installDir) => {
			const directories = [];
			for (const root of LANGUAGE_ROOTS) {
				let modules;
				try {
					modules = await readdir(join(installDir, root));
				} catch (cause) {
					if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") continue;
					throw cause;
				}
				for (const module of modules.sort()) directories.push(join(installDir, root, module, "data", "languages"));
			}
			return directories;
		};
		readLanguageDefinitionFile = (path, resources, signal) => withArtifactRegularFile(path, resources, signal, async ({ handle: file }) => {
			const bytes = await readBoundedFileBytes(file, MAX_LDEFS_BYTES, {
				signal,
				cancellationFailure: (reason) => new RegularFileOperationCancelled(reason)
			});
			return bytes === undefined ? [] : parseGhidraLanguageDefinitions(decodeXmlPlistText(bytes));
		}, "follow");
		readGhidraLanguageCatalog = (installDir, resources, signal) => resources.run(async () => {
			const definitions = [];
			for (const directory of await languageDirectories(installDir)) {
				let entries;
				try {
					entries = await readdir(directory);
				} catch (cause) {
					if (cause instanceof Error && "code" in cause && (cause.code === "ENOENT" || cause.code === "ENOTDIR")) continue;
					throw cause;
				}
				for (const entry of entries.sort()) {
					if (!entry.endsWith(".ldefs")) continue;
					definitions.push(...await readLanguageDefinitionFile(join(directory, entry), resources, signal));
				}
			}
			return definitions;
		});
		admitGhidraLanguageOverride = (override, catalog, providerVersion) => {
			const language = catalog.find((value) => value.id === override.languageId);
			if (language === undefined) return new ConfigurationError("Invalid REA environment configuration", { settings: [{
				setting: "REA_GHIDRA_LANGUAGE_ID",
				constraint: `is not a language defined by Ghidra ${providerVersion}`
			}] });
			if (override.compilerSpecId !== undefined && !language.compilerSpecIds.includes(override.compilerSpecId)) return new ConfigurationError("Invalid REA environment configuration", { settings: [{
				setting: "REA_GHIDRA_COMPILER_SPEC_ID",
				constraint: `must be one of the selected language's compiler specs: ${language.compilerSpecIds.join(", ")}`
			}] });
			return null;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraProviderCapabilities.js
var WINDOWS_P0_NATIVE_PE_ARCHITECTURES, GHIDRA_PROVIDER_IDENTITY, providerOperations, GHIDRA_OPERATIONS, healthLimitations, windowsP0Limitations, ghidraHealthLimitations, stringInventoryLimitation, searchLimitation, limitationsFor$1, CAPABILITIES, EXISTING_PROJECT_WINDOWS_UNAVAILABLE, existingProjectCapabilities, windowsP0Capabilities;
function init_GhidraProviderCapabilities() {
	return (init_GhidraProviderCapabilities = __esmMin((() => {
		init_WindowsAuthority();
		init_GhidraFunctionValues();
		init_GhidraInventoryValues();
		init_GhidraSessionValues();
		WINDOWS_P0_NATIVE_PE_ARCHITECTURES = Object.freeze([
			"x86",
			"x86_64",
			"arm",
			"arm64"
		]);
		GHIDRA_PROVIDER_IDENTITY = Object.freeze({
			id: "ghidra",
			name: "Ghidra",
			version: null
		});
		providerOperations = Object.freeze([...GHIDRA_INVENTORY_OPERATIONS, ...GHIDRA_FUNCTION_OPERATIONS]);
		GHIDRA_OPERATIONS = Object.freeze(providerOperations.map((operation) => operation === "read_binary_inventory_summary" ? "binary_overview" : operation));
		healthLimitations = Object.freeze([
			"The session serves operations only after Ghidra reports default auto-analysis complete; incomplete analysis does not expose partial results.",
			"The imported Program and temporary project are ephemeral and deleted on close. Annotation operations edit session database metadata; original executable bytes are never written.",
			"Cancelling an active Ghidra request terminates its ephemeral database and discards session annotations. The selected target remains open; the next provider query imports the original artifact again."
		]);
		windowsP0Limitations = Object.freeze([
			"Windows Ghidra P0 accepts native x86, x86-64, ARMNT (Thumb-2) and ARM64 PE applications and DLLs, and explicitly selected raw 6502 images; managed, hostile, sensitive, and mutable-path targets are unsupported.",
			"The Windows bridge uses authenticated IPv4 loopback because Node path-based IPC does not expose Java AF_UNIX sockets; the endpoint file contains no bearer token.",
			"Windows sessions require the matching packaged Windows x64 native addon, local NTFS targets and runtimes, and Windows 10 or later. Native handles enforce path admission, private DACLs, and Job Object ownership automatically."
		]);
		ghidraHealthLimitations = (existingProject = false) => existingProject ? [
			"This session opens a caller-selected existing Ghidra project through a private copy, without import, auto-analysis or repair scripts. Original analysis completeness and settings are unknown.",
			"The original project is never opened by Ghidra or modified. The private copy is read-only to bridge operations and deleted on close; original executable bytes are never written.",
			"The analysis profile records the selected project content fingerprint and program name. The imported program SHA-256 must match the admitted target; the project may contain caller annotations or earlier edits, which are not fresh REA discoveries."
		] : healthLimitations;
		stringInventoryLimitation = "Only Ghidra-defined string Data is observed; packed or undefined string bytes may be absent. Completeness applies to that inventory, and an empty search does not establish that text is absent from the artifact. If an address is known, use read_bytes and xrefs to inspect bytes and references.";
		searchLimitation = "Regex mode uses Java Pattern semantics. Matcher or compiler stack exhaustion returns a resource constraint without closing the session; literal mode avoids regex recursion and returns complete matching values.";
		limitationsFor$1 = (operation, existingProject = false) => {
			const common = [...ghidraHealthLimitations(existingProject), "Default-space addresses use lowercase 0x-prefixed hexadecimal; other address spaces use <percent-encoded-space>:0x<hex>."];
			switch (operation) {
				case "read_binary_inventory_summary": return [
					...common,
					stringInventoryLimitation,
					"Counts use the complete defined-string inventory and the same local/external function inventory as list_strings and list_procedures. They do not establish discovery of undefined strings or unidentified functions.",
					"Memory-block end addresses are exclusive; segment lengths use those observed address coordinates."
				];
				case "annotate_native_function": return [
					...common,
					"Names use Ghidra USER_DEFINED source. Name writes accept a leaf name or a fully qualified name within the existing namespace; readback uses the fully qualified name and can be reused without adding namespace prefixes. Edits retain the current namespace; other namespace-like text remains literal leaf-name text. Regular comments map to PRE and inline comments to EOL at the exact function entry. Changes commit together after readback and refreshed analysis; failure rolls them all back.",
					"Annotation text rejects NUL and unpaired Unicode surrogates before mutation, with the field and UTF-16 index in the error. Supported Unicode and line endings are preserved.",
					"Metadata edits invalidate immutable analysis snapshots and are discarded on close. CLI returns the updated dossier before session cleanup; this is not a saved Ghidra project."
				];
				case "set_address_name":
				case "set_addresses_names": return [
					...common,
					"Names use Ghidra USER_DEFINED source. A local function entry renames that function; any other mapped address receives a new or renamed primary label. Existing symbols retain their namespace and accept leaf names or qualified names within that namespace; qualified readback can be reused without adding namespace prefixes. Readback compares the primary symbol name.",
					"set_addresses_names applies each address in its own transaction and reports per-address success; invalid names, unmapped addresses, and readback mismatches roll back only that address.",
					"Metadata edits invalidate immutable analysis snapshots and are discarded on close; this is not a saved Ghidra project."
				];
				case "inspect_native_load_image": return [...common, "Independent verification covers admitted DOS MZ, explicitly selected COM with measured entry context, and caller-supplied raw-binary imports. Measured source mappings use inclusive end addresses and complete region digests; no target execution or project mutation occurs."];
				case "read_bytes": return [...common, "Bytes reflect Ghidra's initialized memory, including loader fixups. Reads stop at an unmapped or uninitialized byte and report completeness explicitly."];
				case "search_bytes": return [...common, "Searches initialized loader-adjusted memory independently per block, in provider address order. Bounds and page coverage ends are inclusive. Uninitialized blocks are listed separately. Overlapping matches are included; patterns never cross block boundaries. A cursor resumes the same target, profile and query. Cancellation discards the active search and returns no successful partial page."];
				case "address_to_file_offset": return [...common, "Offsets come from Ghidra source-byte mappings, not virtual-address arithmetic. Uninitialized memory, missing mappings and ambiguous mappings fail explicitly."];
				case "list_documents": return [...common, "A headless Ghidra session contains exactly one imported Program, unlike Hopper's multi-document GUI session."];
				case "list_names": return [...common, "The symbol inventory includes memory and external symbols, including dynamic symbols, but excludes variable and no-address namespace records."];
				case "list_procedures":
				case "procedure_address": return [...common, "External functions and local thunks are distinct; procedure metadata identifies both and preserves a thunk target when Ghidra resolves one."];
				case "list_strings": return [
					...common,
					stringInventoryLimitation,
					"Charset is reported, while a non-missing terminator cannot distinguish a present terminator from a fixed or Pascal layout."
				];
				case "resolve_containing_procedure": return [...common, "An exact external entry resolves to its observed function identity even when its body is empty. This does not establish mapped executable bytes or containment of nearby external addresses."];
				case "list_segments": return [...common, "Memory-block end addresses are exclusive; permissions come from Ghidra MemoryBlock flags rather than inference from section names."];
				case "search_procedures": return [...common, searchLimitation];
				case "search_strings": return [
					...common,
					stringInventoryLimitation,
					searchLimitation
				];
				case "procedure_pseudo_code": return [
					...common,
					"Pseudocode is Ghidra decompiler output, not original source and not text-equivalent to Hopper output.",
					"External functions and functions without an analyzable body return null; other decompiler failures remain explicit."
				];
				case "read_function_instructions": return [
					...common,
					"This fast path reads only the requested function and does not invoke the decompiler or whole-program string/name inventories.",
					"Instruction text is Ghidra-specific and does not claim textual equivalence with Hopper output."
				];
				case "procedure_assembly": return [...common, "Assembly is Ghidra Listing text and does not claim textual equivalence with Hopper output."];
				case "procedure_callers":
				case "procedure_callees": return common;
				case "xrefs": return [
					...common,
					"The direct address list projects exact Ghidra references to one address but does not expose their kinds; procedure_references and analyze_function preserve available kind metadata.",
					"Synthetic Ghidra entry-point references without actionable memory sources are omitted."
				];
				case "procedure_references": return [
					...common,
					"References cover the complete Ghidra function-body AddressSet and exact entry, including instruction-interior destinations and embedded-data sources; an enclosing address span does not establish function ownership.",
					"Reference kinds are direct Ghidra ReferenceManager observations; unresolved computed flows without a target are absent and remain unknown.",
					"Synthetic Ghidra entry-point references without actionable memory sources are omitted."
				];
				case "analyze_function": return [
					...common,
					"References cover the complete Ghidra function-body AddressSet and exact entry. Dossier incoming edges omit sources owned by that function; procedure_references also retains those internal edges.",
					"The dossier combines Ghidra FunctionManager, Listing, ReferenceManager, BasicBlockModel, and decompiler observations; provider-specific pseudocode and assembly are not cross-provider text invariants.",
					"Resolved reference metadata identifies computed, indirect, external, call, jump, and data edges; unresolved targetless flows remain unknown, and function classifications distinguish thunks and externals.",
					"Synthetic Ghidra entry-point references without actionable memory sources are omitted.",
					"The Java bridge serializes one function request per Program. Decompilation runs until completion or caller cancellation unless REA_GHIDRA_DECOMPILE_TIMEOUT_SECONDS sets a per-function limit. That limit stops the requested decompile without requesting session closure; caller cancellation requests session closure."
				];
				default: return common;
			}
		};
		CAPABILITIES = Object.freeze(providerOperations.map((operation) => {
			return Object.freeze({
				provider: GHIDRA_PROVIDER_IDENTITY,
				operation,
				available: true,
				reason: null,
				...GHIDRA_MUTATING_OPERATIONS.has(operation) || operation === "list_documents" ? {} : { cachePolicy: "snapshot" },
				effects: Object.freeze({
					mutatesArtifact: GHIDRA_MUTATING_OPERATIONS.has(operation),
					launchesProcess: true,
					mayShowUi: false,
					mayAccessNetwork: false,
					mayWriteFilesystem: true,
					changesPermissions: false,
					requiresRoot: false
				}),
				limitations: Object.freeze(limitationsFor$1(operation))
			});
		}));
		EXISTING_PROJECT_WINDOWS_UNAVAILABLE = "An existing Ghidra project cannot be opened on the Windows launch path.";
		existingProjectCapabilities = (platform) => CAPABILITIES.map((capability) => {
			const limitations = limitationsFor$1(capability.operation === "binary_overview" ? "read_binary_inventory_summary" : capability.operation, true);
			if (platform === "win32") return {
				...capability,
				limitations,
				available: false,
				reason: EXISTING_PROJECT_WINDOWS_UNAVAILABLE,
				availabilityCode: "unsupported_host"
			};
			if (capability.effects.mutatesArtifact) return {
				...capability,
				limitations,
				available: false,
				reason: "Existing Ghidra project sessions are read-only.",
				availabilityCode: "open_options_invalid"
			};
			return {
				...capability,
				limitations
			};
		});
		windowsP0Capabilities = (readiness = inspectWindowsNativeReadiness("win32")) => {
			return Object.freeze(CAPABILITIES.map((capability) => {
				const limitations = Object.freeze([...capability.limitations, ...windowsP0Limitations]);
				if (capability.effects.mutatesArtifact) return Object.freeze({
					...capability,
					available: false,
					reason: "Windows Ghidra P0 does not admit database mutation.",
					availabilityCode: "unsupported_host",
					limitations
				});
				return readiness.available ? Object.freeze({
					...capability,
					limitations
				}) : Object.freeze({
					...capability,
					available: false,
					reason: readiness.reason,
					availabilityCode: readiness.code,
					limitations
				});
			}));
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraProjectHistory.js
var ghidraProjectHistoryEvidence;
function init_GhidraProjectHistory() {
	return (init_GhidraProjectHistory = __esmMin((() => {
		init_evidence();
		ghidraProjectHistoryEvidence = (target, profile, info) => {
			const reports = {
				...info.analysis_seeds === undefined ? {} : { analysis_seeds: info.analysis_seeds },
				...info.disabled_analyzers === undefined ? {} : { disabled_analyzers: info.disabled_analyzers },
				...info.mips_soft_float_storage === undefined ? {} : { mips_soft_float_storage: info.mips_soft_float_storage }
			};
			if (Object.keys(reports).length === 0) return undefined;
			return createEvidence(target, profile.provider, {
				operation: "health",
				parameters: { facet: "historical-project-analysis-reports" },
				analysisProfile: profile,
				result: {
					origin: "caller-project",
					...reports
				},
				confidence: "observed",
				limitations: ["These reports were already stored in the caller's project. This session did not apply them; original analysis completeness and the remaining settings are unknown."]
			}, { immutable: true });
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraPeProfile.js
var PDB_LOCATOR_INLINE_BYTE_BUDGET, reportedPdbMatchesDeclaration, pdbLocatorFitsInlineBudget, ghidraPePdbLimitations;
function init_GhidraPeProfile() {
	return (init_GhidraPeProfile = __esmMin((() => {
		init_jsonStringByteLength();
		init_GhidraSessionValues();
		PDB_LOCATOR_INLINE_BYTE_BUDGET = 1024;
		reportedPdbMatchesDeclaration = (declared, reported) => {
			if (reported.resource_limit?.omitted_attributes.some((attribute) => attribute === "file" || attribute === "guid" || attribute === "age") || reported.file !== declared.pdbPath && reported.file !== declared.pdbFileName || reported.age === null || !/^(?:0x)?[0-9a-f]+$/iu.test(reported.age) || Number.parseInt(reported.age, 16) !== declared.age) return false;
			if (declared.guid === null) return reported.guid === null;
			if (reported.guid === null) return false;
			let guid = reported.guid;
			if (guid.startsWith("{") && guid.endsWith("}")) guid = guid.slice(1, -1);
			if (!/^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/iu.test(guid)) return false;
			return guid.replaceAll("-", "").toLowerCase() === declared.guid.replaceAll("-", "").toLowerCase();
		};
		pdbLocatorFitsInlineBudget = (value) => {
			if (value.length * 6 + 2 <= PDB_LOCATOR_INLINE_BYTE_BUDGET) return true;
			if (value.length + 2 > PDB_LOCATOR_INLINE_BYTE_BUDGET) return false;
			return jsonStringByteLength(value) <= PDB_LOCATOR_INLINE_BYTE_BUDGET;
		};
		ghidraPePdbLimitations = (target, pdb) => {
			if (target.format !== "pe") return [];
			const reported = ghidraPdbLimitations(pdb);
			if (target.codeView === undefined || pdb !== undefined && reportedPdbMatchesDeclaration(target.codeView, pdb)) return reported;
			const { pdbFileName, guid, age } = target.codeView;
			const locator = pdbLocatorFitsInlineBudget(pdbFileName) ? JSON.stringify(pdbFileName) : `(declared locator omitted from this inline caveat: ${PDB_LOCATOR_INLINE_BYTE_BUDGET}-byte resource budget)`;
			const identity = guid === null ? `age (decimal) ${age}` : `GUID ${guid}, age (decimal) ${age}`;
			const state = pdb === undefined ? "Ghidra did not report PDB attributes; load state unknown" : pdb.loaded === false ? "Ghidra reports not loaded" : pdb.loaded === true ? "Ghidra reports a loaded PDB; this declared identity is not an independent matching-PDB attestation" : "Ghidra reports load state unknown";
			const comparison = pdb !== undefined && [
				pdb.file,
				pdb.guid,
				pdb.age
			].some((value) => value !== null) ? " Reported and declared PDB observations are retained separately; equivalence is not established." : "";
			const declared = `The PE CodeView record references PDB ${locator} (${identity}); ${state}.${comparison} Original PDB names and types may be missing. Use list_procedures and address-based analysis to inspect recovered functions. REA does not admit a caller-selected PDB companion.`;
			return pdb === undefined ? [declared] : [...reported, declared];
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraDolLoadImage.js
var TEXT_PERMISSIONS, DATA_PERMISSIONS, hex, byStart, attestGhidraDolLoadImage;
function init_GhidraDolLoadImage() {
	return (init_GhidraDolLoadImage = __esmMin((() => {
		init_nativeAddress();
		init_nativeLoadImage();
		init_result();
		init_GhidraDolProfile();
		TEXT_PERMISSIONS = {
			readable: true,
			writable: false,
			executable: true
		};
		DATA_PERMISSIONS = {
			readable: true,
			writable: true,
			executable: false
		};
		hex = (value) => `0x${value.toString(16)}`;
		byStart = (left, right) => left.address_space === right.address_space ? Number(nativeAddressCoordinateInputSchema.parse(left.start).offset - nativeAddressCoordinateInputSchema.parse(right.start).offset) : left.address_space < right.address_space ? -1 : 1;
		attestGhidraDolLoadImage = (snapshot, target, observations, languageOverride) => {
			if (snapshot.sha256 !== target.sha256) return err("Ghidra DOL snapshot digest does not match the admitted target");
			const header = target.dol;
			if (snapshot.sectionSha256.length !== header.sections.length) return err("Ghidra DOL snapshot section digests do not match the header");
			const language = ghidraDolLanguage(languageOverride);
			const checks = [];
			const check = (name, expected, observed, fileOffset = null, location = null) => {
				checks.push({
					name,
					matched: JSON.stringify(expected) === JSON.stringify(observed),
					expected,
					observed,
					file_offset: fileOffset,
					address: location
				});
			};
			const fileFacts = (mapping) => ({
				start: mapping.start,
				end: mapping.end,
				length: mapping.length,
				file_offset: mapping.file_offset,
				sha256: mapping.sha256,
				source_file_index: mapping.source_file_index,
				initialized: mapping.initialized,
				loaded: mapping.loaded,
				overlay: mapping.overlay,
				address_space: mapping.address_space,
				readable: mapping.readable ?? null,
				writable: mapping.writable ?? null,
				executable: mapping.executable ?? null
			});
			const bssFacts = (mapping) => ({
				start: mapping.start,
				end: mapping.end,
				length: mapping.length,
				initialized: mapping.initialized,
				loaded: mapping.loaded,
				overlay: mapping.overlay,
				address_space: mapping.address_space,
				readable: mapping.readable ?? null,
				writable: mapping.writable ?? null,
				executable: mapping.executable ?? null
			});
			const expectedFileMappings = header.sections.map((section, index) => {
				const permissions = section.kind === "text" ? TEXT_PERMISSIONS : DATA_PERMISSIONS;
				return {
					start: hex(section.address),
					end: hex(section.address + section.size - 1),
					length: section.size,
					file_offset: section.fileOffset,
					sha256: snapshot.sectionSha256[index] ?? null,
					source_file_index: 0,
					initialized: true,
					loaded: true,
					overlay: false,
					address_space: observations.default_address_space,
					...permissions
				};
			}).sort(byStart);
			const observedFileMappings = observations.mappings.filter((mapping) => mapping.source_file_index !== null).map((mapping) => fileFacts(mapping)).sort(byStart);
			const bssRange = {
				start: header.bss.address,
				end: header.bss.address + header.bss.size
			};
			const inBss = (address) => {
				const offset = nativeAddressCoordinateInputSchema.parse(address).offset;
				return offset >= BigInt(bssRange.start) && offset < BigInt(bssRange.end);
			};
			const expectedBss = header.bssGaps.map((gap) => ({
				start: hex(gap.address),
				end: hex(gap.address + gap.size - 1),
				length: gap.size,
				initialized: false,
				loaded: true,
				overlay: false,
				address_space: observations.default_address_space,
				...DATA_PERMISSIONS
			}));
			const observedBssBlocks = observations.mappings.filter((mapping) => mapping.source_file_index === null && !mapping.initialized && mapping.address_space === observations.default_address_space && inBss(mapping.start));
			const observedBss = observedBssBlocks.map((mapping) => bssFacts(mapping)).sort(byStart);
			const unmeasured = observations.mappings.filter((mapping) => (mapping.source_file_index !== null || observedBssBlocks.includes(mapping)) && (mapping.readable === undefined || mapping.writable === undefined || mapping.executable === undefined)).map((mapping) => mapping.block);
			const source = observations.source_files[0];
			check("executable_format", "Raw Binary", observations.executable_format);
			check("language_id", language.languageId, observations.language_id);
			if (language.compilerSpecId !== undefined) check("compiler_spec_id", language.compilerSpecId, observations.compiler_spec_id);
			check("image_base", "0x0", observations.image_base);
			check("source_file_count", 1, observations.source_files.length);
			check("source_file_size", snapshot.bytes, source?.size ?? null);
			check("original_file_sha256", target.sha256, source?.original_sha256 ?? null);
			check("modified_file_sha256", target.sha256, source?.modified_sha256 ?? null);
			check("file_backed_mappings", expectedFileMappings, observedFileMappings);
			check("bss_mappings", expectedBss, observedBss);
			for (const mapping of observations.mappings) {
				if (mapping.source_file_index !== null) {
					check(`block ${mapping.block} at ${mapping.start}`, expectedFileMappings.find((expected) => expected.start === mapping.start) ?? null, fileFacts(mapping), mapping.file_offset, mapping.start);
				} else if (observedBssBlocks.includes(mapping)) {
					check(`block ${mapping.block} at ${mapping.start}`, expectedBss.find((expected) => expected.start === mapping.start) ?? null, bssFacts(mapping), null, mapping.start);
				}
			}
			check("initialized_unbacked_mappings", 0, observations.mappings.filter((mapping) => mapping.initialized && mapping.source_file_index === null).length);
			check("entry_point", hex(header.entryPoint), observations.entry_points.find((entry) => entry === hex(header.entryPoint)) ?? null);
			if (unmeasured.length > 0) check("block_permissions_measured", [], unmeasured);
			check("relocation_records", [], observations.relocations);
			return ok(nativeLoadImageSchema.parse({
				status: checks.every((item) => item.matched) ? "verified" : "mismatch",
				format: "gamecube-dol",
				target_sha256: target.sha256,
				architecture: "powerpc",
				language_id: observations.language_id,
				compiler_spec_id: observations.compiler_spec_id,
				file_bytes: snapshot.bytes,
				entry: { address: hex(header.entryPoint) },
				sections: header.sections.map((section) => ({
					kind: section.kind,
					index: section.index,
					file_offset: hex(section.fileOffset),
					address: hex(section.address),
					size: hex(section.size)
				})),
				bss: {
					address: hex(header.bss.address),
					size: hex(header.bss.size)
				},
				observations,
				checks,
				limitations: [
					"GameCube DOL is a header interpretation explicitly selected by the caller; the format is not identified from file bytes.",
					"Admission covers cached MEM1 addresses 0x80000000..0x81800000 only; Wii MEM2 and uncached aliases are not supported by this lane.",
					"Verification covers original/modified FileBytes identity, every used text and data section at its load address with exact file-byte digests, BSS as uninitialized gaps outside data sections, and the header entry. Each block is checked for address space, initialized/loaded/overlay state and read/write/execute permissions (text r-x, data and BSS rw-). Mapping ends are inclusive.",
					"The 256-byte header and any bytes between sections are not mapped and are not verified. Language-defined uninitialized blocks outside BSS are preserved as observations and not attested.",
					"A mismatching digest identifies its source range, not the first differing byte. No runtime, boot, or hardware state is modeled."
				]
			}));
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraLoadImageAttest.js
var attestGhidraNativeLoadImage, comparisonFailure, compareLoadImage;
function init_GhidraLoadImageAttest() {
	return (init_GhidraLoadImageAttest = __esmMin((() => {
		init_jsonValue();
		init_analysisErrorCore();
		init_nativeLoadImage();
		init_providerAdapterError();
		init_result();
		init_GhidraLoadImageValues();
		init_GhidraDolLoadImage();
		attestGhidraNativeLoadImage = async (input) => {
			const result = await compareLoadImage(input);
			if (!result.ok) return result;
			return input.signal?.aborted ? err(new AnalysisCancelledError(input.operation, {
				cause: input.signal.reason,
				partialObservation: {
					kind: "native-load-image",
					stage: "completed",
					result: result.value
				}
			})) : result;
		};
		comparisonFailure = (input, reason, cause) => new ProviderAdapterError("ghidra", input.operation, {
			diagnostics: { reason },
			...cause === undefined ? {} : { cause },
			partialObservation: {
				kind: "native-load-image",
				stage: "measured",
				observations: input.measured
			}
		});
		compareLoadImage = async (input) => {
			const { target, operation, measured: observations, client, mapSessionError, nativeAotResult, signal } = input;
			if (target.format === "pe" || ![
				"dos-mz",
				"dos-com",
				"raw-binary",
				"gamecube-dol"
			].includes(target.format)) {
				if (target.format === "pe" && nativeAotResult === undefined) return err(comparisonFailure(input, "The Ghidra provider did not produce read-only NativeAOT metadata for this admitted PE snapshot."));
				const represented = nativeLoadImageSchema.safeParse({
					status: "unsupported",
					reason: "Independent load-image verification currently supports DOS MZ, explicit DOS COM, and caller-supplied raw-binary targets only.",
					observations: target.format !== "pe" || nativeAotResult === undefined ? observations : {
						...observations,
						metadata_recovery: [...observations.metadata_recovery ?? [], nativeAotResult.summary]
					},
					limitations: [target.format === "pe" ? "Load-image verification is not performed for PE targets; NativeAOT metadata observations are derived separately from the exact admitted snapshot." : "Other formats expose measured mappings and source identities; no format-specific verification was performed."]
				});
				return represented.success ? ok(represented.data) : err(comparisonFailure(input, "Load-image observations could not be represented in the result", represented.error));
			}
			if (signal?.aborted) return err(new AnalysisCancelledError(operation, {
				cause: signal.reason,
				partialObservation: {
					kind: "native-load-image",
					stage: "measured",
					observations
				}
			}));
			const sourceFailure = (failure) => mapSessionError(failure.withDiagnostics({
				...failure.diagnostics,
				load_image_observations: jsonValueSchema.parse(observations)
			}));
			if (target.format === "gamecube-dol") {
				if (client.hashTargetSnapshotRanges === undefined) return err(comparisonFailure(input, "The Ghidra client does not expose its immutable target snapshot ranges for independent DOL load-image verification."));
				const snapshot = await client.hashTargetSnapshotRanges(target.dol.sections.map((section) => ({
					start: section.fileOffset,
					end: section.fileOffset + section.size
				})), signal);
				if (!snapshot.ok) return err(sourceFailure(snapshot.error));
				const attested = attestGhidraDolLoadImage({
					sha256: snapshot.value.sha256,
					bytes: snapshot.value.bytes,
					sectionSha256: snapshot.value.rangeSha256
				}, target, observations, input.languageOverride);
				return attested.ok ? attested : err(comparisonFailure(input, attested.error));
			}
			if (target.format === "raw-binary") {
				if (client.hashTargetSnapshot === undefined) return err(comparisonFailure(input, "The Ghidra client does not expose its immutable target snapshot identity for independent raw-binary load-image verification."));
				const snapshot = await client.hashTargetSnapshot(signal);
				if (!snapshot.ok) return err(sourceFailure(snapshot.error));
				const attested = attestGhidraRawBinaryLoadImage(snapshot.value, target, observations);
				return attested.ok ? attested : err(comparisonFailure(input, attested.error));
			}
			if (target.format === "dos-mz") {
				if (client.attestDosTargetSnapshot === undefined) return err(comparisonFailure(input, "The Ghidra client does not expose its bounded DOS target snapshot comparison."));
				const compared = await client.attestDosTargetSnapshot(observations, signal);
				return compared.ok ? compared : err(sourceFailure(compared.error));
			}
			if (client.readTargetSnapshot === undefined) return err(comparisonFailure(input, "The Ghidra client does not expose its immutable target snapshot for independent load-image verification."));
			const snapshot = await client.readTargetSnapshot(undefined, signal);
			if (!snapshot.ok) return err(sourceFailure(snapshot.error));
			if (snapshot.value.kind !== "captured") return err(comparisonFailure(input, "The uncapped load-image snapshot was unexpectedly not captured."));
			const attested = attestGhidraDosComLoadImage(snapshot.value.bytes, target.sha256, observations);
			return attested.ok ? attested : err(comparisonFailure(input, attested.error));
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeAotSnapshotObservation.js
var bytes, nativeAotSnapshotObservationSchema;
function init_nativeAotSnapshotObservation() {
	return (init_nativeAotSnapshotObservation = __esmMin((() => {
		init_nativeMetadataRecovery();
		bytes = z.number().int().nonnegative().safe();
		nativeAotSnapshotObservationSchema = z.strictObject({
			kind: z.literal("native-aot-snapshot"),
			analysis_artifact_sha256: z.string().regex(/^[a-f0-9]{64}$/u),
			image_base: z.string().regex(/^0x[0-9a-f]+$/u),
			capture: z.discriminatedUnion("status", [z.strictObject({
				status: z.literal("captured"),
				bytes
			}), z.strictObject({
				status: z.literal("over-capacity"),
				source_bytes_at_least: bytes,
				maximum_bytes: bytes
			})]),
			metadata_recovery: nativeMetadataRecoverySummarySchema.optional()
		});
	})))();
}

//#endregion
//#region dist/ghidra/GhidraNativeAotSnapshotOwner.js
var GhidraNativeAotSnapshotOwner;
function init_GhidraNativeAotSnapshotOwner() {
	return (init_GhidraNativeAotSnapshotOwner = __esmMin((() => {
		init_analysisErrorCleanup();
		init_analysisErrorCore();
		init_nativeAotPe();
		init_nativeAotSnapshotObservation();
		init_providerAdapterError();
		init_result();
		init_SharedStartupAttempt();
		init_GhidraSessionError();
		GhidraNativeAotSnapshotOwner = class {
			input;
			#base;
			#conflict;
			#closed = false;
			#cached;
			#attempt;
			#failure;
			#capture;
			constructor(input) {
				this.input = input;
			}
			get cleanupFailure() {
				const cleanup = this.#failure?.cleanupFailure;
				return cleanup?.cleanupIncomplete ? cleanup : undefined;
			}
			async derive(imageBase, operation, callerSignal, observations) {
				if (callerSignal?.aborted) return err(this.#cancelled(operation, callerSignal.reason, observations));
				if (this.#closed) return err(this.#cancelled(operation, STARTUP_OWNER_CLOSED, observations));
				if (this.#conflict !== undefined) return err(this.#identityError(operation, imageBase, observations));
				let normalized;
				try {
					const base = BigInt(imageBase);
					if (base < 0n) throw new RangeError("Loaded image base must be nonnegative");
					normalized = `0x${base.toString(16)}`;
				} catch (cause) {
					return err(new ProviderAdapterError("ghidra", operation, {
						diagnostics: {
							reason: "Ghidra returned an invalid loaded image base for NativeAOT identity binding.",
							observed_image_base: imageBase,
							measured_observation: observations
						},
						cause
					}));
				}
				if (this.#base !== undefined && this.#base !== normalized) {
					this.#conflict = {
						imageBase,
						observations
					};
					this.#cached = undefined;
					this.#attempt?.close();
					return err(this.#identityError(operation, imageBase, observations));
				}
				this.#base ??= normalized;
				if (this.cleanupFailure !== undefined && this.#failure !== undefined) return err(this.#projectFailure(operation, this.#failure, imageBase, observations));
				if (this.#cached !== undefined) {
					const cached = this.#cached;
					await Promise.resolve();
					if (this.#conflict !== undefined) return err(this.#identityError(operation, imageBase, observations));
					return this.#closed || callerSignal?.aborted ? err(this.#cancelled(operation, callerSignal?.aborted ? callerSignal.reason : STARTUP_OWNER_CLOSED, observations, this.#observation(cached))) : ok(cached);
				}
				const draining = this.#attempt;
				if (draining?.signal.aborted) {
					const waited = await draining.wait(callerSignal);
					if (waited.status !== "cancelled" && !waited.value.ok && (waited.value.error.kind !== "cancelled" || waited.value.error.cleanupFailure?.cleanupIncomplete)) return err(this.#projectFailure(operation, waited.value.error, imageBase, observations));
					if (waited.status === "cancelled") return err(this.#cancelled(operation, callerSignal?.reason, observations));
					if (callerSignal?.aborted) return err(waited.value.ok ? this.#cancelled(operation, callerSignal.reason, observations, this.#observation(waited.value.value)) : this.#cancelled(operation, callerSignal.reason, observations, waited.value.error.partialObservation));
					return this.derive(imageBase, operation, callerSignal, observations);
				}
				const attempt = this.#attempt ?? this.#start(normalized);
				const waited = await attempt.wait(callerSignal);
				if (waited.status === "cancelled") return err(this.#cancelled(operation, callerSignal?.reason, observations));
				const settled = waited.value;
				if (!settled.ok) {
					return err(this.#projectFailure(operation, settled.error, imageBase, observations));
				}
				if (this.#conflict !== undefined) return err(this.#identityError(operation, imageBase, observations));
				if (this.#closed || attempt.signal.aborted || callerSignal?.aborted) return err(this.#cancelled(operation, callerSignal?.aborted ? callerSignal.reason : this.#closed ? STARTUP_OWNER_CLOSED : attempt.signal.reason, observations, this.#observation(settled.value)));
				return settled;
			}
			readTypeDetail(address) {
				return this.#closed || this.#conflict !== undefined ? undefined : this.#cached?.readTypeDetail(address, NATIVE_AOT_MAX_REPORT_BYTES);
			}
			#projectFailure(operation, failure, imageBase, observations) {
				if (failure.cause instanceof NativeAotSnapshotIdentityError) {
					const mismatch = failure.cause;
					const primary = new AnalysisArtifactChangedError(operation, this.input.targetPath, mismatch.message, {
						cause: mismatch,
						diagnostics: {
							expected_sha256: mismatch.expectedSha256,
							observed_sha256: mismatch.observedSha256
						},
						partialObservation: failure.partialObservation
					});
					return failure.cleanupFailure?.cleanupIncomplete ? analysisErrorWithCleanupFailure(primary, failure.cleanupFailure, operation).bindCleanupDependencies([primary, failure.cleanupFailure]) : primary;
				}
				if (failure.kind !== "cancelled" || this.#conflict === undefined) return this.input.projectFailure(operation, failure.withDiagnostics({
					...failure.diagnostics,
					measured_observation: observations
				}));
				return this.#identityError(operation, imageBase, observations, failure);
			}
			async close() {
				this.#closed = true;
				this.#cached = undefined;
				const attempt = this.#attempt;
				attempt?.close();
				await attempt?.promise;
			}
			#start(imageBase) {
				this.#failure = undefined;
				this.#capture = undefined;
				const attempt = new SharedStartupAttempt((signal) => this.#read(imageBase, signal));
				this.#attempt = attempt;
				void attempt.promise.then((settled) => {
					if (this.#attempt !== attempt) return;
					this.#attempt = undefined;
					if (!settled.ok) this.#failure = settled.error;
					else if (!this.#closed && this.#conflict === undefined && !attempt.signal.aborted) this.#cached = settled.value;
				});
				return attempt;
			}
			async #read(imageBase, signal) {
				try {
					if (this.input.readSnapshot === undefined) return err(new GhidraSessionError("protocol", "The Ghidra client does not expose its immutable target snapshot for NativeAOT metadata inspection."));
					const snapshot = await this.input.readSnapshot(NATIVE_AOT_MAX_SOURCE_BYTES, signal);
					if (!snapshot.ok) return snapshot;
					this.#capture = this.#captureFacts(snapshot.value);
					const partialObservation = this.#observation();
					if (signal.aborted) return err(new GhidraSessionError("cancelled", "NativeAOT snapshot derivation stopped", {}, {
						cause: signal.reason,
						cancellation: { reason: signal.reason },
						...partialObservation === undefined ? {} : { partialObservation }
					}));
					const parsed = snapshot.value.kind === "over-capacity" ? {
						summary: nativeAotSnapshotOverCapacity(this.input.targetSha256, snapshot.value.sourceBytesAtLeast, NATIVE_AOT_MAX_REPORT_BYTES),
						readTypeDetail: () => undefined
					} : parseNativeAotPe(snapshot.value.bytes, this.input.targetSha256, NATIVE_AOT_MAX_REPORT_BYTES, imageBase);
					return ok(parsed);
				} catch (cause) {
					const partialObservation = this.#observation();
					return err(new GhidraSessionError("protocol", "NativeAOT metadata could not be derived from the captured target snapshot.", {}, {
						cause,
						...partialObservation === undefined ? {} : { partialObservation }
					}));
				}
			}
			#captureFacts(snapshot) {
				return snapshot.kind === "captured" ? {
					status: "captured",
					bytes: snapshot.bytes.length
				} : {
					status: "over-capacity",
					source_bytes_at_least: snapshot.sourceBytesAtLeast,
					maximum_bytes: snapshot.maximumBytes
				};
			}
			#observation(result) {
				if (this.#capture === undefined || this.#base === undefined) return undefined;
				return nativeAotSnapshotObservationSchema.parse({
					kind: "native-aot-snapshot",
					analysis_artifact_sha256: this.input.targetSha256,
					image_base: this.#base,
					capture: this.#capture,
					...result === undefined ? {} : { metadata_recovery: result.summary }
				});
			}
			#cancelled(operation, reason, observations, partialObservation) {
				return new AnalysisCancelledError(operation, {
					cause: reason,
					diagnostics: { measured_observation: observations },
					partialObservation
				});
			}
			#identityError(operation, imageBase, observations, source = this.#failure) {
				const primary = new ProviderAdapterError("ghidra", operation, {
					partialObservation: source?.partialObservation ?? this.#observation(),
					diagnostics: {
						reason: "The Ghidra session reported conflicting loaded image bases (a different loaded image base after binding); reopen the analysis session to establish a new identity.",
						artifact_sha256: this.input.targetSha256,
						bound_image_base: this.#base ?? null,
						observed_image_base: imageBase,
						measured_observation: observations,
						conflicting_image_base: this.#conflict?.imageBase ?? null,
						conflicting_observation: this.#conflict?.observations ?? null
					}
				});
				const cleanup = source?.cleanupFailure ?? this.cleanupFailure;
				return cleanup?.cleanupIncomplete ? analysisErrorWithCleanupFailure(primary, cleanup, operation).bindCleanupDependencies([primary, cleanup]) : primary;
			}
		};
	})))();
}

//#endregion
//#region dist/ghidra/extensions/GhidraExtensionFailures.js
var ghidraExtensionFailure;
function init_GhidraExtensionFailures() {
	return (init_GhidraExtensionFailures = __esmMin((() => {
		init_analysisErrorCore();
		init_providerAdapterError();
		init_jsonValue();
		init_GhidraExtensions();
		ghidraExtensionFailure = (extensions, results, operation) => {
			const reports = results;
			const invalid = validateGhidraExtensionResults(extensions, reports);
			const failed = reports.find((value) => value.status === "unsupported" || value.status === "failed");
			if (invalid === null && failed === undefined) return undefined;
			return invalid === null && failed?.status === "unsupported" ? new AnalysisCapabilityUnavailableError("ghidra", operation, `${failed.id}: ${failed.reason}. Omit REA_GHIDRA_NATIVEAOT_JAR to continue ordinary native analysis.`) : new ProviderAdapterError("ghidra", operation, { diagnostics: {
				reason: invalid ?? failed?.reason ?? "Ghidra extension failed",
				analysis_extensions: jsonValueSchema.parse(reports)
			} });
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraProviderClient.js
var createGhidraProviderClient, admitGhidraClient, ghidraClientPrerequisites, projectSessionError, projectPrimarySessionError, observedJvmFailureSchema, readGhidraFailureOutput, projectObservedJvmMemoryFailure, ghidraSessionContinuationMessage, memoryCgroupSchema, GHIDRA_PROCESS_TREE_MEMORY_ACTION, projectSigkill, ghidraStartupTimeoutGuidance, exitedProviderMessage;
function init_GhidraProviderClient() {
	return (init_GhidraProviderClient = __esmMin((() => {
		init_GhidraLiteralSearch();
		init_GhidraProjectHistory();
		init_GhidraProjectSnapshot();
		init_analysisSettingDefinitions();
		init_analysisErrorCleanup();
		init_ArtifactFileOperation();
		init_GhidraBridgeSources();
		init_AnalysisProvider();
		init_GhidraAnalysisSeeds();
		init_GhidraAnalysisProfile();
		init_GhidraDisabledAnalyzers();
		init_GhidraMipsProfile();
		init_analysisErrorCore();
		init_providerOperationHealth();
		init_jsonValue();
		init_providerAdapterError();
		init_result();
		init_GhidraClient();
		init_GhidraFunctionValues();
		init_GhidraInventoryValues();
		init_GhidraInstallation();
		init_GhidraPspProfile();
		init_GhidraPspExtension();
		init_GhidraRiscvProfile();
		init_GhidraPeProfile();
		init_GhidraReleasePolicy();
		init_GhidraLauncher();
		init_GhidraLoadImageAttest();
		init_GhidraNativeAotSnapshotOwner();
		init_GhidraProviderCapabilities();
		init_GhidraSessionError();
		init_GhidraExtensionFailures();
		init_GhidraExtensions();
		init_WindowsAuthority();
		init_GhidraRawBinaryLanguage();
		init_GhidraDolProfile();
		createGhidraProviderClient = (input) => {
			const { config, logger, clientFactory, context, installation } = input;
			const { target, profile } = input.admission;
			const prerequisites = ghidraClientPrerequisites(profile, installation);
			if (!prerequisites.ok) return err(prerequisites.error);
			const committedProfile = prerequisites.value.profile;
			const psp = isGhidraPspTarget(target);
			const pspExtension = psp ? ghidraPspExtensionSchema.safeParse(committedProfile.parameters.psp_extension) : null;
			if (pspExtension !== null && (!pspExtension.success || committedProfile.parameters.language_id !== "Allegrex:LE:32:default" || committedProfile.parameters.loader !== "PspElfLoader")) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "Resolve the supported PSP profile and installed Allegrex extension before opening the session." } }));
			const softFloat = isGhidraMipsSoftFloatTarget(target);
			if (softFloat !== (committedProfile.parameters.mips_soft_float_storage === "o32-soft-float-prototype-v1")) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "Resolve the soft-float MIPS storage policy into the analysis profile before opening the session." } }));
			const extensionProfile = ghidraExtensionSchema.array().safeParse(committedProfile.parameters.analysis_extensions ?? []);
			if (!extensionProfile.success || config.ghidraNativeAotJar !== undefined && extensionProfile.data.length === 0) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "Resolve the configured Ghidra extensions into an analysis profile before opening the session." } }));
			const extensions = extensionProfile.data;
			const projectProfile = ghidraProjectCommitmentSchema.optional().safeParse(committedProfile.parameters.existing_project);
			if (!projectProfile.success || config.ghidraExistingProject === undefined !== (projectProfile.data === undefined) || projectProfile.data !== undefined && (projectProfile.data.configured_path !== config.ghidraExistingProject?.path || config.ghidraExistingProject?.programName !== undefined && config.ghidraExistingProject.programName !== projectProfile.data.program_name)) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "Resolve the selected Ghidra project into a fresh analysis profile before opening the session." } }));
			const project = projectProfile.data;
			const seedProfile = ghidraSeedCommitmentSchema.optional().safeParse(committedProfile.parameters.analysis_seeds);
			if (!seedProfile.success || config.ghidraSeedFile === undefined !== (seedProfile.data === undefined)) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "Resolve REA_GHIDRA_SEED_FILE into an analysis profile before opening the session." } }));
			const seeds = seedProfile.data;
			const parameterLanguage = ghidraProfileLanguageOverride(committedProfile.parameters);
			const pinnedLanguage = ghidraPinnedMipsLanguage(committedProfile.parameters);
			const targetLanguage = ghidraPinnedLanguage(target);
			if (pinnedLanguage !== undefined && targetLanguage === undefined) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "The committed profile pins a MIPS language that the current target does not establish; reopen an admitted target to resolve a new profile." } }));
			if (pinnedLanguage !== undefined && config.ghidraLanguageOverride !== undefined) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "The committed legacy MIPS profile pins its import language; REA_GHIDRA_LANGUAGE_ID/REA_GHIDRA_COMPILER_SPEC_ID cannot be combined with it. Reopen the target without the override." } }));
			if (!sameGhidraLanguageOverride(parameterLanguage, config.ghidraLanguageOverride ?? targetLanguage)) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "The committed analysis profile and REA_GHIDRA_LANGUAGE_ID/REA_GHIDRA_COMPILER_SPEC_ID differ; reopen the target to resolve a new profile." } }));
			const mipsProfileMismatch = ghidraMipsProfileMismatchReason(target, committedProfile.parameters);
			if (mipsProfileMismatch !== null) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: mipsProfileMismatch } }));
			const importLanguage = parameterLanguage;
			const disabledAnalyzers = ghidraProfileDisabledAnalyzers(committedProfile.parameters);
			if (!sameGhidraDisabledAnalyzers(disabledAnalyzers, config.ghidraDisabledAnalyzers)) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: "The committed analysis profile and REA_GHIDRA_DISABLED_ANALYZERS differ; reopen the target to resolve a new profile." } }));
			const invalidProfile = validateGhidraExtensionProfile(extensions, config, target, installation.platform);
			if (invalidProfile !== null) return err(new ProviderAdapterError("ghidra", "open_binary", { diagnostics: { reason: invalidProfile } }));
			let extensionFailure;
			const seedLimitations = [...ghidraSeedLimitations(seeds)];
			const pdbLimitations = [];
			const softFloatLimitations = [...ghidraMipsSoftFloatLimitations(softFloat)];
			const disabledAnalyzerLimitations = [];
			const rawLanguage = target.format === "raw-binary" ? ghidraRawBinaryLanguage(target.architecture) : undefined;
			const targetLimitations = [
				...target.format === "dos-mz" ? ["DOS MZ uses 16-bit x86 real mode with the Ghidra load segment 0x1000. Returned addresses are linear byte coordinates; they do not identify a unique segment:offset alias.", "Static DOS analysis does not emulate BIOS, DOS interrupts, device ports, or self-modifying unpacking code. Packed targets require a separately identified unpacked artifact for original-program analysis; appended overlays are not the initialized load module."] : [],
				...target.format === "gamecube-dol" ? [
					"GameCube DOL analysis maps the header's text and data sections at their load addresses; file bytes outside those sections (the 256-byte header and any padding) are not mapped.",
					"The default language is stock Ghidra PowerPC:BE:32:default. Broadway-specific paired-single and Gekko instructions are not decoded unless REA_GHIDRA_LANGUAGE_ID selects an installed variant such as PowerPC:BE:32:Gekko_Broadway.",
					"BSS is mapped uninitialized only outside the data sections it overlaps. The DOL header is not an identification of the producing SDK, and no runtime initialization, OS, or hardware state is modeled."
				] : [],
				...target.format === "raw-binary" ? [
					"Headerless raw-binary analysis uses the caller-supplied architecture and entry address; file offset 0 is mapped at that address. Headers are not discovered from file bytes.",
					"Little-endian generic Ghidra languages are used for x86, x86_64, arm, arm64, and NMOS 6502; m68k uses the big-endian 68000 default language, which decodes the 68040 superset. Big-endian ARM, Thumb-only, Cortex-M, 65C02, 65816, separate 68020/68030/CPU32/ColdFire variants, and other processor variants are unsupported in this increment.",
					"Static analysis does not emulate reset vectors, memory-mapped I/O, or firmware boot sequences."
				] : [],
				...target.architecture === "mips" ? target.mips.limitations ?? [] : [],
				...committedProfile.parameters.mips_abi_basis === "inferred-o32-assumption-v1" ? ["The ELF header declares no ABI field and no ABI flags record was observed; o32 calling conventions are an analysis assumption of this lane, not a declared fact.", "Floating-point ABI semantics are unverified for this recordless legacy admission."] : [],
				...ghidraMips1Limitations(target, importLanguage, pinnedLanguage !== undefined),
				...ghidraMipsRelocatableLimitations(target),
				...ghidraMipsSharedLimitations(target),
				...ghidraRiscvLimitations(target)
			];
			const providerLimitations = installation.platform === "win32" ? windowsP0Limitations : installation.platform === "darwin" ? ["macOS sessions require a matching executable Ghidra native decompiler; REA checks for it but does not build native components or change Gatekeeper quarantine state."] : [];
			if (input.signal.aborted) return err(new AnalysisCancelledError("create_analysis_client", {
				cause: input.signal.reason,
				diagnostics: ghidraInstallationDiagnostics(installation)
			}));
			const client = clientFactory({
				startupTimeoutMs: config.ghidraStartupTimeoutMs,
				readStartupTimeoutMs: () => config.ghidraStartupTimeoutMs,
				bridgeMaxRequestBytes: config.bridgeMaxRequestBytes,
				platform: installation.platform,
				...project === undefined ? {} : { existingProject: true },
				launcher: new GhidraHeadlessLauncher({
					...project === undefined ? {} : { existingProject: {
						projectPath: project.project_path,
						projectName: project.project_name,
						programName: project.program_name,
						sha256: project.sha256
					} },
					environment: input.environment,
					analyzeHeadlessPath: prerequisites.value.analyzeHeadlessPath,
					configurationDirectoryName: prerequisites.value.configurationDirectoryName,
					javaHome: prerequisites.value.javaHome,
					...installation.javaVmName === undefined ? {} : { javaVmName: installation.javaVmName },
					bridgeScriptPath: fileURLToPath(new URL(`../../bridge/ghidra/${GHIDRA_BRIDGE_SOURCES.bridge}`, new URL("../ghidra/GhidraProviderClient.js", import.meta.url).href)),
					...pspExtension?.success === true ? { pspExtension: pspExtension.data } : {},
					...softFloat ? { mipsSoftFloat: true } : {},
					...target.format === "dos-mz" ? { dosMz: true } : {},
					...target.format === "dos-com" ? { dosCom: true } : {},
					...rawLanguage === undefined || target.format !== "raw-binary" ? {} : { rawBinary: {
						languageId: rawLanguage.languageId,
						compilerSpecId: rawLanguage.compilerSpecId,
						baseAddr: target.entryPoint
					} },
					...target.format === "gamecube-dol" ? { gamecubeDol: {
						...ghidraDolLanguage(importLanguage),
						sectionFile: ghidraDolSectionFile(target.dol)
					} } : importLanguage === undefined ? {} : { languageOverride: importLanguage },
					...config.ghidraDisabledAnalyzers === undefined ? {} : { disabledAnalyzers: config.ghidraDisabledAnalyzers },
					...config.ghidraDecompileTimeoutSeconds === undefined ? {} : { decompileTimeoutSeconds: config.ghidraDecompileTimeoutSeconds },
					...seeds === undefined ? {} : { analysisSeeds: seeds },
					platform: installation.platform,
					...extensions.length === 0 ? {} : { analysisExtensions: extensions }
				}),
				targetPath: installation.platform === "win32" ? target.sourcePath ?? target.path : target.path,
				targetSha256: target.sha256,
				transport: installation.platform === "win32" ? "authenticated-loopback-tcp" : "unix-socket",
				providerVersion: prerequisites.value.providerVersion,
				profileDigest: committedProfile.digest,
				...["dos-mz", "dos-com"].includes(target.format) ? {
					expectedLanguageId: "x86:LE:16:Real Mode",
					expectedCompilerSpecId: "default"
				} : rawLanguage === undefined ? importLanguage === undefined ? {} : {
					expectedLanguageId: importLanguage.languageId,
					...importLanguage.compilerSpecId === undefined ? {} : { expectedCompilerSpecId: importLanguage.compilerSpecId }
				} : {
					expectedLanguageId: rawLanguage.languageId,
					expectedCompilerSpecId: rawLanguage.compilerSpecId
				},
				...psp ? {
					expectedLanguageId: "Allegrex:LE:32:default",
					expectedCompilerSpecId: "default"
				} : {},
				...context === undefined ? {} : { runId: context.runId },
				logger: logger.child({ layer: "ghidra-bridge" })
			});
			let providerStarted = false;
			const lostProviderHealth = () => providerStarted ? client.operationHealthSnapshot?.() : undefined;
			let projectHistory;
			const checkSessionObservations = async (operation, info) => {
				if (target.format === "pe") {
					pdbLimitations.splice(0, pdbLimitations.length, ...ghidraPePdbLimitations(target, info.pdb));
				}
				if (project !== undefined) {
					extensionFailure = ghidraExtensionFailure(extensions, info.analysis_extensions ?? [], operation);
					if (extensionFailure === undefined) projectHistory ??= ghidraProjectHistoryEvidence(target, committedProfile, info);
				} else {
					const softFloatReason = ghidraMipsSoftFloatFailure(softFloat, info.mips_soft_float_storage);
					extensionFailure = ghidraExtensionFailure(extensions, info.analysis_extensions ?? [], operation) ?? ghidraSeedFailure(seeds, info.analysis_seeds, operation) ?? ghidraDisabledAnalyzerFailure(disabledAnalyzers, info.disabled_analyzers, operation) ?? (softFloatReason === undefined ? undefined : new ProviderAdapterError("ghidra", operation, { diagnostics: { reason: softFloatReason } }));
					if (extensionFailure === undefined && info.analysis_seeds !== undefined) seedLimitations.splice(0, seedLimitations.length, ...ghidraSeedLimitations(seeds, info.analysis_seeds));
					if (extensionFailure === undefined) softFloatLimitations.splice(0, softFloatLimitations.length, ...ghidraMipsSoftFloatLimitations(softFloat, info.mips_soft_float_storage));
					if (extensionFailure === undefined) disabledAnalyzerLimitations.splice(0, disabledAnalyzerLimitations.length, ...ghidraDisabledAnalyzerLimitations(info.disabled_analyzers));
				}
				if (extensionFailure === undefined) return undefined;
				const closed = await client.close();
				return closed.ok ? extensionFailure : analysisErrorWithCleanupFailure(extensionFailure, closed.error, operation).bindCleanupDependencies([extensionFailure, closed.error]);
			};
			const startSession = async (operation, options) => {
				const started = await client.start(options?.signal, options?.progress);
				if (!started.ok) return err(projectSessionError(operation, started.error, config, lostProviderHealth()));
				providerStarted = true;
				const failed = await checkSessionObservations(operation, started.value);
				return failed === undefined ? started : err(failed);
			};
			const releaseLimitation = unverifiedGhidraBuildLimitation(prerequisites.value.providerVersion);
			const sessionLimitations = () => [
				...providerLimitations,
				...targetLimitations,
				...psp ? GHIDRA_PSP_LIMITATIONS : [],
				...softFloatLimitations,
				...ghidraExtensionLimitations(extensions),
				...seedLimitations,
				...disabledAnalyzerLimitations,
				...pdbLimitations,
				...releaseLimitation === undefined ? [] : [releaseLimitation]
			];
			const nativeAotOwner = target.format === "pe" ? new GhidraNativeAotSnapshotOwner({
				targetSha256: target.sha256,
				targetPath: target.path,
				readSnapshot: client.readTargetSnapshot?.bind(client),
				projectFailure: (operation, failure) => projectSessionError(operation, failure, config)
			}) : undefined;
			const projectExecution = (operation, normalized, observation = {}) => {
				return createAnalysisExecution(normalized, committedProfile.provider, {
					...observation,
					...projectHistory === undefined ? {} : { sourceEvidence: [...observation.sourceEvidence ?? [], projectHistory] },
					analysisProfile: committedProfile,
					limitations: [
						...limitationsFor$1(operation, project !== undefined),
						...observation.limitations ?? [],
						...sessionLimitations()
					]
				});
			};
			const inventoryExecution = (operation, called) => {
				if (!called.ok) return err(projectSessionError(operation, called.error, config, lostProviderHealth()));
				const parsed = parseGhidraInventoryResult(operation, called.value);
				if (!parsed.ok) return parsed;
				const { value, ...observation } = parsed.value;
				return ok(projectExecution(operation, value, observation));
			};
			const loadImageExecution = async (raw, signal) => {
				const operation = "inspect_native_load_image";
				const measured = parseGhidraInventoryResult(operation, raw);
				if (!measured.ok) return measured;
				const { value: observed, ...observation } = measured.value;
				let derived;
				if (target.format === "pe") {
					if (nativeAotOwner === undefined) return err(new ProviderAdapterError("ghidra", operation, { diagnostics: { reason: "The admitted PE session has no read-only NativeAOT snapshot owner." } }));
					const result = await nativeAotOwner.derive(observed.image_base, operation, signal, raw);
					if (!result.ok) return result;
					derived = result.value;
				}
				const attested = await attestGhidraNativeLoadImage({
					target,
					operation,
					measured: observed,
					client,
					languageOverride: importLanguage,
					mapSessionError: (failure) => projectSessionError(operation, failure, config, lostProviderHealth()),
					nativeAotResult: derived,
					signal
				});
				return attested.ok ? ok(projectExecution(operation, jsonValueSchema.parse(attested.value), observation)) : attested;
			};
			return ok({
				execute: async (operation, parameters, options) => {
					if (extensionFailure !== undefined) return err(extensionFailure);
					if (operation !== "health" && !isGhidraInventoryOperation(operation) && !isGhidraFunctionOperation(operation)) return err(new AnalysisCapabilityUnavailableError(GHIDRA_PROVIDER_IDENTITY.id, operation, "The Ghidra adapter does not declare this operation."));
					if (operation === "health") {
						const started = await startSession(operation, options);
						if (!started.ok) return started;
						return ok(createAnalysisExecution(started.value, committedProfile.provider, {
							analysisProfile: committedProfile,
							limitations: [...ghidraHealthLimitations(project !== undefined), ...sessionLimitations()]
						}));
					}
					const input = isGhidraFunctionOperation(operation) ? parseGhidraFunctionInput(operation, parameters) : parseGhidraInventoryInput(operation, parameters);
					if (!input.ok) return input;
					if (project !== undefined || target.format === "pe" || extensions.length > 0 || seeds !== undefined || disabledAnalyzers !== undefined || softFloat) {
						const started = await startSession(operation, options);
						if (!started.ok) return started;
					}
					const called = await client.callTool(operation, input.value, {
						decompileTimeoutSeconds: config.ghidraDecompileTimeoutSeconds ?? null,
						...options?.signal === undefined ? {} : { signal: options.signal },
						...options?.progress === undefined ? {} : { progress: options.progress }
					});
					if (called.ok) providerStarted = true;
					if (operation === "list_documents" || operation === "list_procedures") return inventoryExecution(operation, called);
					if (!called.ok) return err(projectSessionError(operation, called.error, config, lostProviderHealth()));
					if (operation === "inspect_native_load_image") return loadImageExecution(called.value, options?.signal);
					const result = isGhidraFunctionOperation(operation) ? parseGhidraFunctionResult(operation, called.value) : parseGhidraInventoryResult(operation, called.value);
					if (!result.ok) return result;
					let { value: normalized, ...observation } = result.value;
					if ((operation === "search_procedures" || operation === "search_strings") && input.value.mode === "literal" && input.value.case_sensitive === false && typeof input.value.pattern === "string") {
						normalized = filterGhidraLiteralCandidates(normalized, input.value.pattern);
						observation = {
							...observation,
							rawResult: called.value
						};
					}
					if (operation === "inspect_native_data_type" && normalized !== null && typeof normalized === "object" && !Array.isArray(normalized) && normalized.metadata_recovery === undefined) {
						const address = normalized.address;
						if (typeof address === "string") {
							if (target.format === "pe" && nativeAotOwner !== undefined) {
								const started = await client.start(options?.signal, options?.progress);
								if (!started.ok) return err(projectSessionError(operation, started.error, config, lostProviderHealth()));
								const derived = await nativeAotOwner.derive(started.value.target.image_base, operation, options?.signal, normalized);
								if (!derived.ok) return derived;
							}
							const metadata = nativeAotOwner?.readTypeDetail(address);
							if (metadata !== undefined) {
								observation = {
									...observation,
									rawResult: called.value
								};
								normalized = jsonValueSchema.parse({
									...normalized,
									metadata_recovery: metadata
								});
							}
						}
					}
					return ok(projectExecution(operation, normalized, observation));
				},
				executeIfReady: async (operation, parameters, options) => {
					if (operation !== "list_documents" && operation !== "list_procedures") return undefined;
					if (extensionFailure !== undefined) return err(extensionFailure);
					const input = parseGhidraInventoryInput(operation, parameters);
					if (!input.ok) return input;
					if (client.callToolIfReady === undefined) return undefined;
					const called = await client.callToolIfReady(operation, input.value, options?.signal === undefined ? {} : { signal: options.signal });
					if (called === undefined) return undefined;
					return inventoryExecution(operation, called);
				},
				operationHealthSnapshot: () => client.operationHealthSnapshot?.(),
				runtimeLineageSnapshots: () => {
					const observation = client.runtimeLineage?.() ?? null;
					return observation === null ? [] : [{
						provider: committedProfile.provider,
						observation
					}];
				},
				close: async () => {
					await nativeAotOwner?.close();
					const closed = await client.close();
					const retained = nativeAotOwner?.cleanupFailure;
					if (retained === undefined) return closed;
					return closed.ok ? err(retained) : err(analysisErrorWithCleanupFailure(closed.error, retained).bindCleanupDependencies([closed.error, retained]));
				}
			});
		};
		admitGhidraClient = (target, profile, platform) => {
			if (target.kind !== "executable") return err(new AnalysisCapabilityUnavailableError("ghidra", "health", `Ghidra cannot import ${target.kind} targets through this adapter.`));
			if (platform === "win32") {
				const readiness = inspectWindowsNativeReadiness(platform);
				if (!readiness.available) return err(new AnalysisCapabilityUnavailableError("ghidra", "health", readiness.reason));
			}
			if (profile === undefined || profile.provider.id !== "ghidra") return err(new ProviderAdapterError("ghidra", "health"));
			return ok({
				target,
				profile
			});
		};
		ghidraClientPrerequisites = (profile, installation) => {
			if (installation.status === "unavailable") return err(new ProviderAdapterError("ghidra", "health", { diagnostics: ghidraInstallationDiagnostics(installation) }));
			const readiness = installation.platform === "win32" ? inspectWindowsNativeReadiness(installation.platform) : undefined;
			if (readiness?.available === false) return err(new AnalysisCapabilityUnavailableError("ghidra", "health", readiness.reason));
			if (profile.provider.version !== installation.providerVersion) return err(new ProviderAdapterError("ghidra", "health", { diagnostics: {
				reason: "The current installation version differs from the selected analysis profile; resolve the profile again.",
				selected_provider_version: profile.provider.version,
				current_installation: ghidraInstallationDiagnostics(installation)
			} }));
			return ok({
				analyzeHeadlessPath: installation.analyzeHeadlessPath,
				configurationDirectoryName: installation.configurationDirectoryName,
				javaHome: installation.javaHome,
				providerVersion: installation.providerVersion,
				profile
			});
		};
		projectSessionError = (operation, failure, limits, health) => {
			const primary = projectPrimarySessionError(operation, failure, limits, health);
			return failure.cleanupFailure === undefined ? primary : analysisErrorWithCleanupFailure(primary, failure.cleanupFailure, operation).bindCleanupDependencies([primary, failure.cleanupFailure]);
		};
		projectPrimarySessionError = (operation, failure, limits, health) => {
			const startupTimeoutMs = limits.ghidraStartupTimeoutMs;
			const context = {
				cause: failure,
				diagnostics: failure.diagnostics,
				...failure.partialObservation === undefined ? {} : { partialObservation: failure.partialObservation }
			};
			const { cause: physicalCause, origin } = artifactFilePrimaryFacts(failure.cause);
			if (physicalCause instanceof AnalysisResourceConstraintError) return new AnalysisResourceConstraintError(operation, physicalCause.resource, physicalCause.reason, physicalCause.reportedLimits, {
				...context,
				...resourceConstraintRecovery(physicalCause)
			});
			if (origin === "owned-or-classified" && physicalCause instanceof AnalysisAccessDeniedError) return new AnalysisAccessDeniedError(operation, physicalCause.path, physicalCause.systemCode, context);
			if (origin === "owned-or-classified" && physicalCause instanceof AnalysisArtifactChangedError) return new AnalysisArtifactChangedError(operation, physicalCause.path, physicalCause.reason, context);
			if (operation === "annotate_native_function" && failure.kind === "remote" && failure.remoteCode === "invalid_function_name") return new AnalysisInputError(operation, context, [{
				path: ["name"],
				reason: "invalid_value",
				message: failure.message
			}]);
			if (failure.kind === "cancelled" || failure.kind === "remote" && failure.remoteCode === "decompile_cancelled") return new AnalysisCancelledError(operation, {
				...context,
				cause: failure.cancellation === undefined ? failure : failure.cancellation.reason
			});
			if (failure.kind === "remote" && failure.remoteCode === "decompile_failed") return new ProviderAdapterError("ghidra", operation, {
				...context,
				userMessage: `${failure.message.trim().replace(/\.$/u, "")}. ${ghidraSessionContinuationMessage(failure, "Only the decompiler failed for this procedure; the Ghidra session remains usable.")}`,
				remediationAction: "Call analyze_function (CLI: `rea function`) for the same procedure. It returns assembly, callers, callees, references and basic blocks from the Ghidra listing and records this decompiler failure under facet_availability.pseudocode. Repeating the unchanged decompile request is not expected to succeed."
			});
			if (failure.kind === "remote" && failure.remoteCode === "decompile_timed_out" && limits.ghidraDecompileTimeoutSeconds !== undefined) return new AnalysisTimeoutError(operation, limits.ghidraDecompileTimeoutSeconds * 1e3, {
				...context,
				limit: analysisSettingLimit("ghidra.decompile_timeout_seconds", limits.ghidraDecompileTimeoutSeconds, undefined),
				userMessage: `${failure.message.trim().replace(/\.$/u, "")}. ${ghidraSessionContinuationMessage(failure, "Only this procedure's decompilation was stopped; the Ghidra session remains usable.")}`,
				remediationAction: "Use analyze_function (CLI: `rea function`) for listing facts. Call update_analysis_settings with setting ghidra.decompile_timeout_seconds and action set to raise the per-function deadline for the next operation on this Program. For CLI or future REA processes, set REA_GHIDRA_DECOMPILE_TIMEOUT_SECONDS. Set the MCP tool-call deadline to cover startup and the full call; earlier cancellation closes the session. `rea setup` estimates deadlines for new Codex/Kimi registrations and preserves existing positive values; edit existing deadlines yourself."
			});
			if (failure.kind === "analysis_timeout") return new AnalysisTimeoutError(operation, failure.timeoutMs ?? startupTimeoutMs, context);
			if (failure.kind === "remote" && failure.remoteCode === "regex_stack_exhausted") return new AnalysisResourceConstraintError(operation, "memory", `${failure.message.trim().replace(/\.$/u, "")}. ${ghidraSessionContinuationMessage(failure, "The active analysis session and annotations remain available.")}`, null, {
				...context,
				remediationAction: "Retry this search in literal mode or simplify the regex."
			});
			if (failure.kind === "remote" && isGhidraInputFailureCode(failure.remoteCode)) return new AnalysisInputError(operation, context, [{
				path: [],
				reason: "invalid_value",
				message: failure.message
			}]);
			if (failure.kind === "remote" && failure.remoteCode === "method_unavailable") return new AnalysisCapabilityUnavailableError("ghidra", operation, failure.message, context);
			const output = failure.kind === "start" || failure.kind === "process" || failure.kind === "protocol" || failure.kind === "timeout" ? readGhidraFailureOutput(failure.diagnostics.failure_output) : undefined;
			const memoryFailure = projectObservedJvmMemoryFailure(operation, failure, context, output);
			const uncertainty = output?.complete === false ? "Ghidra's output for this operation is incomplete. No OutOfMemoryError was confirmed; a memory cause cannot be ruled out." : undefined;
			if (memoryFailure !== undefined) return memoryFailure;
			const killed = projectSigkill(operation, failure, context, {
				restart: exitedProviderMessage(operation, failure, health),
				uncertainty
			});
			if (killed !== undefined) return killed;
			if (failure.kind === "timeout") {
				const timeoutMs = failure.timeoutMs ?? startupTimeoutMs;
				const guidance = failure.message === "Ghidra startup deadline elapsed" ? ghidraStartupTimeoutGuidance(timeoutMs) : undefined;
				return new AnalysisTimeoutError(operation, timeoutMs, {
					...context,
					...guidance,
					...uncertainty === undefined ? {} : { userMessage: `${guidance?.userMessage ?? `Ghidra did not finish within its ${String(timeoutMs)} ms deadline.`} ${uncertainty}` }
				});
			}
			const exited = exitedProviderMessage(operation, failure, health);
			if (exited !== undefined) return new ProviderAdapterError("ghidra", operation, {
				...context,
				userMessage: uncertainty === undefined ? exited : `${exited} ${uncertainty}`
			});
			return new ProviderAdapterError("ghidra", operation, {
				...context,
				...uncertainty === undefined ? {} : {
					userMessage: uncertainty,
					remediationAction: "Review the retained Ghidra diagnostics and capture complete launcher output before choosing resource-specific recovery."
				}
			});
		};
		observedJvmFailureSchema = z.object({
			stream: z.enum(["stdout", "stderr"]),
			offset: z.number().int().nonnegative(),
			line: z.string().min(1)
		});
		readGhidraFailureOutput = (scoped) => {
			if (scoped === null || typeof scoped !== "object" || Array.isArray(scoped)) return undefined;
			const observedLines = Array.isArray(scoped.observed_oome) ? scoped.observed_oome.flatMap((observed) => {
				const parsed = observedJvmFailureSchema.safeParse(observed);
				return parsed.success ? [parsed.data.line] : [];
			}) : [];
			return {
				oomText: observedLines.length === 0 ? undefined : observedLines.join("\n"),
				complete: typeof scoped.complete === "boolean" ? scoped.complete : undefined
			};
		};
		projectObservedJvmMemoryFailure = (operation, failure, context, scoped) => {
			const output = scoped?.oomText;
			if (output === undefined) return undefined;
			const threadCapacity = /unable to create native thread/iu.test(output);
			const heapExhaustion = /Java heap space|GC overhead limit exceeded/iu.test(output);
			const detail = [
				"Java heap space",
				"GC overhead limit exceeded",
				"Metaspace",
				"Requested array size exceeds VM limit",
				"unable to create native thread"
			].find((candidate) => output.includes(candidate));
			if (threadCapacity) return new AnalysisResourceConstraintError(operation, "capacity", "Ghidra's process output reports an OutOfMemoryError while creating a native thread. This is observed capacity evidence; it does not establish a process limit or the precise cause.", null, {
				...context,
				remediationAction: "Reduce concurrent analysis processes or review the host's available thread and process capacity, then retry."
			});
			const configuredHeap = failure.diagnostics.configured_jvm_max_heap;
			const reportedLimits = heapExhaustion ? { configured_jvm_max_heap: typeof configuredHeap === "string" ? configuredHeap : null } : null;
			return new AnalysisResourceConstraintError(operation, "memory", `Ghidra's operation-scoped process output reports java.lang.OutOfMemoryError${detail === undefined ? "" : `: ${detail}`}. This is reported evidence and does not prove the exact allocation failure.`, reportedLimits, {
				...context,
				...heapExhaustion ? { remediationAction: "If the host has available memory, consider increasing GHIDRA_HEADLESS_MAXMEM or disabling expensive analyzers with REA_GHIDRA_DISABLED_ANALYZERS, then retry." } : {}
			});
		};
		ghidraSessionContinuationMessage = (failure, healthyMessage) => {
			if (failure.concurrentCancellation === undefined) return healthyMessage;
			return failure.cleanupFailure === undefined ? "The request was also cancelled before the failure settled, so REA closed the Ghidra session; the next request starts a new session and repeats import and analysis." : "The request was also cancelled, and Ghidra session shutdown left cleanup unconfirmed. Close the target to retry retained cleanup before starting another Ghidra session.";
		};
		memoryCgroupSchema = z.object({
			path: z.string(),
			oom_kill_before: z.number().int().nonnegative(),
			oom_kill_after: z.number().int().nonnegative(),
			memory_max: z.union([z.number().int().nonnegative(), z.literal("max")]).nullable()
		});
		GHIDRA_PROCESS_TREE_MEMORY_ACTION = "A memory limit covers Ghidra's native decompiler processes as well as its Java heap, and their number follows the available CPUs, so a larger GHIDRA_HEADLESS_MAXMEM does not help. Raise the container or host memory limit, or allow fewer CPUs with a longer REA_GHIDRA_STARTUP_TIMEOUT_MS.";
		projectSigkill = (operation, failure, context, guidance) => {
			if (failure.kind !== "start" && failure.kind !== "process" && failure.kind !== "protocol" || failure.diagnostics.exit_signal !== "SIGKILL") return undefined;
			const retry = guidance.restart ?? "Then retry.";
			const cgroup = memoryCgroupSchema.safeParse(failure.diagnostics.memory_cgroup);
			if ((failure.kind === "process" || failure.kind === "protocol") && failure.diagnostics.stop_requested === false && cgroup.success && cgroup.data.oom_kill_after > cgroup.data.oom_kill_before) {
				const configuredHeap = failure.diagnostics.configured_jvm_max_heap;
				return new AnalysisResourceConstraintError(operation, "memory", `Ghidra was killed by SIGKILL while the oom_kill count of REA's cgroup ${cgroup.data.path} rose from ${String(cgroup.data.oom_kill_before)} to ${String(cgroup.data.oom_kill_after)}, so the kernel OOM killer ended a process in that cgroup or one of its child groups. The Java heap need not have been full.`, {
					cgroup_memory_max: cgroup.data.memory_max,
					configured_jvm_max_heap: typeof configuredHeap === "string" ? configuredHeap : null
				}, {
					...context,
					remediationAction: `${GHIDRA_PROCESS_TREE_MEMORY_ACTION} ${retry}`
				});
			}
			return new ProviderAdapterError("ghidra", operation, {
				...context,
				userMessage: `Ghidra process diagnostics report termination by SIGKILL. The signal alone does not establish its cause or an out-of-memory failure.${guidance.uncertainty === undefined ? "" : ` ${guidance.uncertainty}`}`,
				remediationAction: "Review the retained process output and host or container termination records before choosing a resource-specific remedy. Export useful Evidence, close the binary and resolve any cleanup failure, then call open_binary for the same target to start a new Ghidra session. Session-only annotations are not retained."
			});
		};
		ghidraStartupTimeoutGuidance = (timeoutMs) => ({
			limit: analysisSettingLimit("ghidra.startup_timeout_ms", timeoutMs, undefined),
			userMessage: `Ghidra did not finish importing and analyzing the target within its configured ${String(timeoutMs)} ms startup deadline (REA_GHIDRA_STARTUP_TIMEOUT_MS).`,
			remediationAction: `Large binaries can need longer: use update_analysis_settings with setting ghidra.startup_timeout_ms and action set above ${String(timeoutMs)}, or set REA_GHIDRA_STARTUP_TIMEOUT_MS in the launch environment for future REA processes; REA_GHIDRA_DISABLED_ANALYZERS can skip selected expensive analyzers with reduced coverage. Export useful Evidence and resolve any retained cleanup before starting a new provider attempt. Runtime updates apply to the next startup attempt without restarting REA. Reopening repeats import from scratch. The MCP client's tool-call deadline must also allow startup and the query.`
		});
		exitedProviderMessage = (operation, failure, health) => {
			if (failure.kind !== "process" && failure.kind !== "protocol") return undefined;
			if (health === undefined || providerRetryAction(health.state) !== "restart_provider") return undefined;
			const observed = health.state === "exited" ? `exited${health.exitCode === null ? "" : ` with code ${String(health.exitCode)}`}` : "became unreachable";
			return `The Ghidra provider for this session ${observed} before ${operation} could complete. Call open_binary for the same target to start a new Ghidra session, then retry; session-only annotations from the previous provider are not retained.`;
		};
	})))();
}

//#endregion
//#region dist/ghidra/GhidraProvider.js
var SUPPORTED_ARCHITECTURES, GhidraProvider, existingProjectUnsupported, providerFailureText, inspectWindowsP0TargetSupport;
function init_GhidraProvider() {
	return (init_GhidraProvider = __esmMin((() => {
		init_GhidraAnalysisProfile();
		init_configurationErrors();
		init_GhidraProjectSnapshot();
		init_DeferredAnalysisClient();
		init_AnalysisClientFailure();
		init_AnalysisCleanupLease();
		init_SharedStartupAttempt();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_snapshotEnvironment();
		init_analysisProfile();
		init_binaryTargetTypes();
		init_jsonValue();
		init_result();
		init_analysisErrorBase();
		init_providerCleanupError();
		init_GhidraClient();
		init_GhidraInstallation();
		init_analysisErrorCore();
		init_GhidraAnalysisSeeds();
		init_GhidraLanguageCatalog();
		init_GhidraFileArtifacts();
		init_GhidraPspProfile();
		init_GhidraExtensions();
		init_GhidraProviderCapabilities();
		init_GhidraProviderClient();
		init_WindowsAuthority();
		SUPPORTED_ARCHITECTURES = new Set([
			"x86",
			"x86_64",
			"arm",
			"arm64",
			"mips",
			"6502",
			"riscv",
			"powerpc",
			"m68k",
			"hexagon"
		]);
		GhidraProvider = class {
			config;
			logger;
			installationHost;
			clientFactory;
			#inspectionResources = new ArtifactResourceScope();
			#inspectionWork = new Set();
			#lifetime = new AbortController();
			#observations = new WeakMap();
			#inspectionAttempt;
			#inspectionOwner = {
				retain: (owner, resource) => this.#inspectionResources.retain({
					kind: "lease",
					resource,
					lease: AnalysisCleanupLease.forCloseOwner(owner, resource)
				}),
				run: (operation) => this.#inspectionResources.run(operation)
			};
			#closing;
			environment;
			constructor(config, logger, environment, installationHost, clientFactory = (options) => new GhidraClient(options)) {
				this.config = config;
				this.logger = logger;
				this.installationHost = installationHost;
				this.clientFactory = clientFactory;
				this.environment = snapshotEnvironment(environment, installationHost?.platform);
			}
			identity() {
				return GHIDRA_PROVIDER_IDENTITY;
			}
			capabilities() {
				const platform = this.installationHost?.platform ?? process.platform;
				return this.config.ghidraExistingProject !== undefined ? existingProjectCapabilities(platform) : platform === "win32" ? windowsP0Capabilities() : CAPABILITIES;
			}
			async inspectAvailability(options = {}) {
				return (await this.inspectReadinessSnapshot(options)).availability;
			}
			inspectReadinessSnapshot(options = {}) {
				return this.#runInspectionWork((signal) => this.#readinessSnapshot(signal, options.scope), options.signal);
			}
			async #readinessSnapshot(signal, scope) {
				const installation = await this.#inspectInstallation(signal, "binary_session", scope);
				const readiness = installation.platform === "win32" ? inspectWindowsNativeReadiness(installation.platform) : undefined;
				const availability = this.#availability(installation, readiness);
				if (availability.status === "available" && signal.aborted) throw new AnalysisCancelledError("binary_session", {
					cause: signal.reason,
					diagnostics: availability.diagnostics
				});
				return {
					availability,
					capabilities: this.config.ghidraExistingProject !== undefined ? existingProjectCapabilities(installation.platform) : readiness === undefined ? CAPABILITIES : windowsP0Capabilities(readiness)
				};
			}
			#availability(installation, readiness) {
				const diagnostics = ghidraInstallationDiagnostics(installation);
				if (this.config.ghidraExistingProject !== undefined && installation.platform === "win32") return {
					status: "unavailable",
					code: "unsupported_host",
					reason: EXISTING_PROJECT_WINDOWS_UNAVAILABLE,
					diagnostics
				};
				if (installation.status === "available" && readiness?.available === false) return {
					status: "unavailable",
					code: readiness.code,
					reason: readiness.reason,
					diagnostics: {
						...diagnostics,
						windows_security: jsonObjectSchema.parse(windowsNativeCapabilities(installation.platform, readiness)),
						windows_native_failure: {
							stage: readiness.failureStage,
							remediation: readiness.remediation
						}
					}
				};
				return installation.status === "available" ? {
					status: "available",
					code: null,
					reason: null,
					diagnostics
				} : {
					status: "unavailable",
					code: installation.rejection.code,
					reason: installation.rejection.reason,
					diagnostics
				};
			}
			inspectTargetSupport(target) {
				const hostPlatform = this.installationHost?.platform ?? process.platform;
				const diagnostics = {
					host_platform: hostPlatform,
					target_kind: target.kind,
					target_format: target.format,
					architecture: target.architecture ?? null,
					available_architectures: target.kind === "executable" ? [...target.availableArchitectures] : null,
					executable_role: target.executableRole ?? null,
					managed: target.managed ?? null
				};
				if (target.kind !== "executable") return {
					status: "unsupported",
					code: "target_kind_unsupported",
					reason: `Ghidra v1 imports executable targets, not ${target.kind} targets.`,
					diagnostics
				};
				if (hostPlatform === "win32") return inspectWindowsP0TargetSupport(target, diagnostics);
				const mipsReason = isGhidraPspTarget(target) && (hostPlatform !== "linux" || (this.installationHost?.architecture ?? process.arch) !== "x64") ? "The initial PSP Allegrex profile is verified on Linux x64 only." : ghidraProcessorUnsupportedReason(target);
				if (mipsReason !== null) return {
					status: "unsupported",
					code: "architecture_unsupported",
					reason: mipsReason,
					diagnostics
				};
				if (isMachOFormat(target.format) && target.availableArchitectures.length > 1) return {
					status: "unsupported",
					code: "architecture_unsupported",
					reason: "Ghidra v1 cannot enforce the selected architecture when importing a universal Mach-O; analyze a thinned Mach-O slice instead.",
					diagnostics
				};
				if (!SUPPORTED_ARCHITECTURES.has(target.architecture)) return {
					status: "unsupported",
					code: "architecture_unsupported",
					reason: "Ghidra v1 requires a supported x86, x86_64, arm, arm64, MIPS, RISC-V, raw 6502, or raw m68k target profile.",
					diagnostics
				};
				return {
					status: "supported",
					code: null,
					reason: null,
					diagnostics
				};
			}
			hasPendingOwnedResources() {
				return this.#inspectionWork.size > 0 || this.#inspectionAttempt !== undefined || this.#inspectionResources.hasPending;
			}
			closeOwnedResources() {
				this.#closing ??= Promise.resolve().then(async () => {
					this.#lifetime.abort(STARTUP_OWNER_CLOSED);
					this.#inspectionAttempt?.close();
					await Promise.allSettled([...this.#inspectionWork, ...this.#inspectionAttempt === undefined ? [] : [this.#inspectionAttempt.promise]]);
					return this.#closeInspectionResources();
				}).finally(() => {
					this.#lifetime = new AbortController();
					this.#closing = undefined;
				});
				return this.#closing;
			}
			async #closeInspectionResources() {
				try {
					await this.#inspectionResources.retryCleanup();
					return ok(null);
				} catch (cause) {
					const error = new ProviderCleanupError("ghidra", cause instanceof ArtifactReaderFailure ? cause.cleanup?.resources ?? [] : [], { reason: providerFailureText(cause) }, { cause });
					bindArtifactFileCleanup(cause, error);
					return err(error);
				}
			}
			async resolveAnalysisProfile(target, options) {
				try {
					return await this.#runInspectionWork(async (signal) => {
						const result = await this.#resolveProfile(target, {
							...options,
							signal
						});
						if (!result.ok && result.error instanceof AnalysisCancelledError) return err(analysisClientFailureForOperation(result.error, "ghidra", "open_binary"));
						if (result.ok && signal.aborted) return err(new AnalysisCancelledError("open_binary", {
							cause: signal.reason,
							diagnostics: { completed_profile_digest: result.value.profile?.digest ?? null }
						}));
						return result;
					}, options?.signal);
				} catch (cause) {
					return err(analysisClientFailureForOperation(cause, "ghidra", cause instanceof AnalysisCancelledError ? "open_binary" : "resolve_analysis_profile"));
				}
			}
			async #resolveProfile(target, options) {
				const installation = await this.#inspectInstallation(options?.signal, "resolve_analysis_profile", options?.scope);
				if (this.config.ghidraExistingProject !== undefined && target.kind === "executable" && installation.status === "available") {
					if (installation.platform === "win32" || ghidraPinnedLanguage(target) !== undefined || !(target.format === "elf" || target.format === "pe" || isMachOFormat(target.format))) return err(existingProjectUnsupported());
					const project = await resolveGhidraProject(this.config.ghidraExistingProject, target, this.#inspectionResources, options?.signal);
					return ok({ profile: existingGhidraAnalysisProfile(target, {
						...GHIDRA_PROVIDER_IDENTITY,
						version: installation.providerVersion
					}, jsonValueSchema.parse(project)) });
				}
				const resolved = await resolveGhidraAnalysisProfile(target, GHIDRA_PROVIDER_IDENTITY, installation, this.#inspectionResources, options?.signal, this.config.ghidraLanguageOverride, this.config.ghidraDisabledAnalyzers);
				if (!resolved.ok || resolved.value.profile === null) return resolved;
				const override = this.config.ghidraLanguageOverride;
				if (override !== undefined && installation.status === "available") {
					let catalog;
					try {
						catalog = await readGhidraLanguageCatalog(installation.installDir, this.#inspectionResources, options?.signal);
					} catch (cause) {
						return err(ghidraFileFailure(cause, "resolve_analysis_profile", { setting: "REA_GHIDRA_LANGUAGE_ID" }));
					}
					const refused = admitGhidraLanguageOverride(override, catalog, installation.providerVersion);
					if (refused !== null) return err(refused);
				}
				const extensions = await resolveGhidraExtensions(this.config, target, installation.platform, this.#inspectionResources, options?.signal);
				if (!extensions.ok) return extensions;
				if (options?.signal?.aborted === true) return err(new AnalysisCancelledError("open_binary", { cause: options.signal.reason }));
				const seeds = await resolveGhidraAnalysisSeeds(this.config.ghidraSeedFile, this.#inspectionResources, options?.signal);
				if (!seeds.ok) return seeds;
				if (extensions.value.length === 0 && seeds.value === undefined) return resolved;
				return ok({
					...resolved.value,
					profile: createAnalysisProfile(resolved.value.profile.provider, {
						...resolved.value.profile.parameters,
						...extensions.value.length === 0 ? {} : { analysis_extensions: jsonValueSchema.parse(extensions.value) },
						...seeds.value === undefined ? {} : { analysis_seeds: jsonValueSchema.parse(seeds.value) }
					})
				});
			}
			createClient(target, profile, context) {
				return new DeferredAnalysisClient(async (signal, resourceOwner) => {
					const admitted = admitGhidraClient(target, profile, this.installationHost?.platform ?? process.platform);
					if (!admitted.ok) throw admitted.error;
					const installation = await this.#observeInstallation(signal, resourceOwner);
					const created = createGhidraProviderClient({
						config: this.config,
						environment: this.environment,
						logger: this.logger,
						clientFactory: this.clientFactory,
						admission: admitted.value,
						...context === undefined ? {} : { context },
						installation,
						signal
					});
					if (!created.ok) throw created.error;
					return created.value;
				}, "ghidra");
			}
			async #runInspectionWork(operation, callerSignal) {
				if (this.#closing !== undefined) {
					const closed = await this.#closing;
					if (!closed.ok) throw closed.error;
				}
				const signal = callerSignal === undefined ? this.#lifetime.signal : AbortSignal.any([callerSignal, this.#lifetime.signal]);
				if (signal.aborted) throw new AnalysisCancelledError("ghidra:inspection", { cause: signal.reason });
				const work = Promise.resolve().then(() => operation(signal));
				this.#inspectionWork.add(work);
				try {
					return await work;
				} finally {
					this.#inspectionWork.delete(work);
				}
			}
			async #inspectInstallation(callerSignal, operation, scope) {
				if (callerSignal?.aborted) throw new AnalysisCancelledError(operation, { cause: callerSignal.reason });
				if (scope?.active) {
					const observed = this.#observations.get(scope);
					if (observed?.lifetime === this.#lifetime.signal) return observed.installation;
				}
				let attempt = this.#inspectionAttempt;
				if (attempt === undefined) {
					attempt = new SharedStartupAttempt((signal) => Promise.resolve().then(async () => {
						try {
							return ok(await this.#observeInstallation(signal));
						} catch (cause) {
							return err(analysisClientFailureForOperation(cause, "ghidra", "ghidra:inspection"));
						}
					}), this.#lifetime.signal);
					const owned = attempt;
					this.#inspectionAttempt = owned;
					void owned.promise.then(() => {
						if (this.#inspectionAttempt === owned) this.#inspectionAttempt = undefined;
					}, () => {
						if (this.#inspectionAttempt === owned) this.#inspectionAttempt = undefined;
					});
				}
				const waited = await attempt.wait(callerSignal);
				if (waited.status === "cancelled") throw new AnalysisCancelledError(operation, { cause: callerSignal?.reason });
				if (!waited.value.ok) throw analysisClientFailureForOperation(waited.value.error, "ghidra", operation);
				if (waited.value.value.status === "available" && (callerSignal?.aborted || attempt.signal.aborted)) throw new AnalysisCancelledError(operation, {
					cause: callerSignal?.aborted ? callerSignal.reason : attempt.signal.reason,
					diagnostics: ghidraInstallationDiagnostics(waited.value.value)
				});
				if (scope?.active && !callerSignal?.aborted && !attempt.signal.aborted) this.#observations.set(scope, {
					lifetime: this.#lifetime.signal,
					installation: waited.value.value
				});
				return waited.value.value;
			}
			#observeInstallation(signal, resourceOwner = this.#inspectionOwner) {
				const options = {
					resourceOwner,
					signal,
					environment: this.environment,
					...this.config.ghidraInstallDir === undefined ? {} : { installDir: this.config.ghidraInstallDir },
					...this.config.ghidraJavaHome === undefined ? {} : { javaHome: this.config.ghidraJavaHome },
					...this.installationHost?.platform === undefined ? {} : { platform: this.installationHost.platform },
					...this.installationHost?.architecture === undefined ? {} : { architecture: this.installationHost.architecture }
				};
				return this.installationHost === undefined ? inspectGhidraInstallation(options) : inspectGhidraInstallation(options, this.installationHost);
			}
		};
		existingProjectUnsupported = () => {
			const constraint = "Existing-project mode supports native ELF/PE/Mach-O programs on POSIX without fresh-import loader preparation or pinned language overrides; unset REA_GHIDRA_PROJECT_PATH to use fresh import for this target/host.";
			return new ConfigurationError(constraint, { settings: [{
				setting: "REA_GHIDRA_PROJECT_PATH",
				constraint
			}] });
		};
		providerFailureText = (cause) => cause instanceof Error ? cause.message : String(cause);
		inspectWindowsP0TargetSupport = (target, diagnostics) => {
			if (target.format === "raw-binary" && target.architecture === "6502") return {
				status: "supported",
				code: null,
				reason: null,
				diagnostics
			};
			if (target.format === "gamecube-dol") return {
				status: "unsupported",
				code: "target_format_unsupported",
				reason: "GameCube DOL analysis is not part of Windows Ghidra P0; it is verified on POSIX hosts only.",
				diagnostics
			};
			if (target.format !== "pe") return {
				status: "unsupported",
				code: "target_format_unsupported",
				reason: "Windows Ghidra P0 accepts native PE and explicitly selected raw 6502 targets only.",
				diagnostics
			};
			if (!WINDOWS_P0_NATIVE_PE_ARCHITECTURES.includes(target.architecture)) return {
				status: "unsupported",
				code: "architecture_unsupported",
				reason: "Windows Ghidra P0 accepts x86, x86-64, ARM and ARM64 PE targets only.",
				diagnostics
			};
			if (target.executableRole !== "application" && target.executableRole !== "shared-library") return {
				status: "unsupported",
				code: "target_role_unsupported",
				reason: "Windows Ghidra P0 accepts PE applications and DLLs, not non-executable or unclassified images.",
				diagnostics
			};
			if (target.managed !== false) return {
				status: "unsupported",
				code: "managed_target_unsupported",
				reason: "Windows Ghidra P0 accepts native PE applications and DLLs; managed or unclassified PE targets are unsupported.",
				diagnostics
			};
			if (target.architecture === "arm" && target.peMachine !== 452 || target.architecture === "arm64" && target.peMachine !== 43620) return {
				status: "unsupported",
				code: "architecture_unsupported",
				reason: "Windows Ghidra P0 ARM PE targets require observed ARMNT (0x01c4) or ARM64 (0xaa64) COFF machines; legacy ARM/Thumb and unknown machines are unsupported.",
				diagnostics: {
					...diagnostics,
					pe_machine: target.peMachine ?? null
				}
			};
			return {
				status: "supported",
				code: null,
				reason: null,
				diagnostics
			};
		};
	})))();
}

//#endregion
//#region dist/process/RegexMatcher.js
var OLD_SPACE_FLAG, OLD_SPACE_PERCENT_FLAG, MAX_HEAP_FLAG, ENV_FILE_FLAG, CONFIG_FILE_FLAG, nodeOptionsArgv, parsedFlagMiB, resolveRegexWorkerHeap, nodeOptionsKey, nodeOptionsFromEnviron, readLaunchNodeOptions, VALUE_OPTION_NAMES, FLAG_OPTION_NAMES, VALUE_OPTIONS, FLAG_OPTIONS, commandLineTokens, normalizedOption, ENTRY_OPTIONS, execArgvFromCommandLine, readLaunchExecArgv, resolveLaunchRegexWorkerHeap, launchExecArgv, launchNodeOptions, launchRegexWorkerHeap, heapBound, regexMatchingLimitation, launchRegexMatchingLimitation, REGEX_MATCHING_LIMITATION, regexMatchingDeadlineError, regexWorkerHeapError, replySchema, WORKER_SOURCE, matchRegexValues;
function init_RegexMatcher() {
	return (init_RegexMatcher = __esmMin((() => {
		init_analysisSettingDefinitions();
		init_analysisErrorCore();
		init_result();
		init_regexMatchingDeadline();
		init_regexWorkerHeapRequest();
		OLD_SPACE_FLAG = /^--max[-_]old[-_]space[-_]size(?:=(.*))?$/u;
		OLD_SPACE_PERCENT_FLAG = /^--max[-_]old[-_]space[-_]size[-_]percentage(?:=.*)?$/u;
		MAX_HEAP_FLAG = /^--max[-_]heap[-_]size(?:=(.*))?$/u;
		ENV_FILE_FLAG = /^--env-file(?:-if-exists)?(?:=.*)?$/u;
		CONFIG_FILE_FLAG = /^--experimental-(?:default-)?config-file(?:=.*)?$/u;
		nodeOptionsArgv = (nodeOptions) => {
			const argv = [];
			let inString = false;
			let startNew = true;
			for (let index = 0; index < nodeOptions.length; index += 1) {
				let character = nodeOptions.charAt(index);
				if (character === "\\" && inString) {
					if (index + 1 >= nodeOptions.length) return undefined;
					index += 1;
					character = nodeOptions.charAt(index);
				} else if (character === " " && !inString) {
					startNew = true;
					continue;
				} else if (character === "\"") {
					inString = !inString;
					continue;
				}
				if (startNew) {
					argv.push(character);
					startNew = false;
				} else {
					const last = argv.length - 1;
					argv[last] = `${argv[last] ?? ""}${character}`;
				}
			}
			return inString ? undefined : argv;
		};
		parsedFlagMiB = (token, flag) => {
			const match = flag.exec(token);
			if (match === null) return "absent";
			const raw = match[1];
			if (raw === undefined) return "unrecognized";
			if (raw === "") return 0;
			if (!/^\+?\d+$/u.test(raw)) return "unrecognized";
			const mib = Number(raw);
			return Number.isSafeInteger(mib) ? mib : "unrecognized";
		};
		resolveRegexWorkerHeap = (execArgv, nodeOptions, request = DEFAULT_REGEX_WORKER_HEAP_REQUEST) => {
			const requestedHeap = {
				kind: "effective",
				mib: request.heapMiB,
				overridden: false
			};
			const fromEnvironment = nodeOptions === undefined ? [] : nodeOptionsArgv(nodeOptions);
			const tokens = [...fromEnvironment ?? [], ...execArgv];
			if (tokens.some((token) => CONFIG_FILE_FLAG.test(token)) || nodeOptions === undefined && tokens.some((token) => ENV_FILE_FLAG.test(token))) return { kind: "unknown" };
			let limit = fromEnvironment === undefined ? { kind: "unknown" } : requestedHeap;
			let percentage = false;
			let maxHeap = "clear";
			for (const token of tokens) {
				if (OLD_SPACE_PERCENT_FLAG.test(token)) {
					percentage = true;
					limit = { kind: "unknown" };
					continue;
				}
				if (percentage) continue;
				const totalHeap = parsedFlagMiB(token, MAX_HEAP_FLAG);
				if (totalHeap === "unrecognized") {
					maxHeap = "unrecognized";
					continue;
				}
				if (totalHeap !== "absent") {
					if (maxHeap !== "unrecognized") maxHeap = totalHeap > 0 ? "positive" : "clear";
					continue;
				}
				const parsed = parsedFlagMiB(token, OLD_SPACE_FLAG);
				if (parsed === "absent") continue;
				if (parsed === "unrecognized") {
					limit = { kind: "unknown" };
					continue;
				}
				limit = parsed > 0 ? {
					kind: "effective",
					mib: parsed,
					overridden: true
				} : requestedHeap;
			}
			return maxHeap === "clear" ? limit : { kind: "unknown" };
		};
		nodeOptionsKey = Buffer.from("NODE_OPTIONS=");
		nodeOptionsFromEnviron = (raw) => {
			let offset = 0;
			while (offset < raw.length) {
				const end = raw.indexOf(0, offset);
				const entryEnd = end === -1 ? raw.length : end;
				const entry = raw.subarray(offset, entryEnd);
				if (entry.length >= nodeOptionsKey.length && entry.subarray(0, nodeOptionsKey.length).equals(nodeOptionsKey)) {
					try {
						return new TextDecoder("utf-8", { fatal: true }).decode(entry.subarray(nodeOptionsKey.length));
					} catch {
						return "invalid";
					}
				}
				if (end === -1) break;
				offset = end + 1;
			}
			return undefined;
		};
		readLaunchNodeOptions = () => {
			if (process.platform !== "linux") return { kind: "unrecoverable" };
			let raw;
			try {
				raw = readFileSync("/proc/self/environ");
			} catch {
				return { kind: "unrecoverable" };
			}
			const value = nodeOptionsFromEnviron(raw);
			return value === "invalid" ? { kind: "unrecoverable" } : {
				kind: "recovered",
				value
			};
		};
		VALUE_OPTION_NAMES = "--allow-fs-read,--allow-fs-write,--build-sea,--build-snapshot-config,--conditions,--cpu-prof-dir,--cpu-prof-interval,--cpu-prof-name,--debug-port,--diagnostic-dir,--disable-proto,--disable-warning,--dns-result-order,--env-file,--env-file-if-exists,--eval,--experimental-config-file,--experimental-default-type,--experimental-loader,--experimental-sea-config,--experimental-test-isolation,--heap-prof-dir,--heap-prof-interval,--heap-prof-name,--heapsnapshot-near-heap-limit,--heapsnapshot-signal,--icu-data-dir,--import,--input-type,--inspect-port,--inspect-publish-uid,--loader,--localstorage-file,--max-http-header-size,--max-old-space-size-percentage,--network-family-autoselection-attempt-timeout,--openssl-config,--print,--redirect-warnings,--report-dir,--report-directory,--report-filename,--report-signal,--require,--run,--secure-heap,--secure-heap-min,--snapshot-blob,--test-concurrency,--test-coverage-branches,--test-coverage-exclude,--test-coverage-functions,--test-coverage-include,--test-coverage-lines,--test-global-setup,--test-isolation,--test-name-pattern,--test-reporter,--test-reporter-destination,--test-shard,--test-skip-pattern,--test-timeout,--title,--tls-cipher-list,--tls-keylog,--trace-event-categories,--trace-event-file-pattern,--trace-require-module,--unhandled-rejections,--use-largepages,--v8-pool-size,--watch-kill-signal,--watch-path,-C,-e,-p,-pe,-r";
		FLAG_OPTION_NAMES = "--abort-on-uncaught-exception,--allow-addons,--allow-child-process,--allow-inspector,--allow-net,--allow-wasi,--allow-worker,--build-snapshot,--check,--completion-bash,--cpu-prof,--disable-sigusr1,--disable-wasm-trap-handler,--disallow-code-generation-from-strings,--enable-etw-stack-walking,--enable-fips,--enable-network-family-autoselection,--enable-source-maps,--entry-url,--experimental-addon-modules,--experimental-async-context-frame,--experimental-default-config-file,--experimental-eventsource,--experimental-import-meta-resolve,--experimental-inspector-network-resource,--experimental-network-inspection,--experimental-permission,--experimental-print-required-tla,--experimental-quic,--experimental-storage-inspection,--experimental-stream-iter,--experimental-test-coverage,--experimental-test-module-mocks,--experimental-transform-types,--experimental-vm-modules,--experimental-webstorage,--experimental-worker-inspection,--expose-gc,--force-context-aware,--force-fips,--force-node-api-uncaught-exceptions-policy,--frozen-intrinsics,--heap-prof,--heap-snapshot-on-oom,--help,--huge-max-old-generation-size,--insecure-http-parser,--inspect,--inspect-brk,--inspect-wait,--interactive,--interpreted-frames-native-stack,--jitless,--max-heap-size,--max-old-space-size,--max-semi-space-size,--no-addons,--no-async-context-frame,--no-deprecation,--no-experimental-detect-module,--no-experimental-fetch,--no-experimental-global-customevent,--no-experimental-global-navigator,--no-experimental-global-webcrypto,--no-experimental-repl-await,--no-experimental-require-module,--no-experimental-sqlite,--no-experimental-strip-types,--no-experimental-websocket,--no-experimental-webstorage,--no-extra-info-on-fatal-exception,--no-force-async-hooks-checks,--no-global-search-paths,--no-network-family-autoselection,--no-require-module,--no-strip-types,--no-warnings,--node-memory-debug,--openssl-legacy-provider,--openssl-shared-config,--pending-deprecation,--permission,--permission-audit,--preserve-symlinks,--preserve-symlinks-main,--prof,--prof-process,--report-compact,--report-exclude-env,--report-exclude-network,--report-on-fatalerror,--report-on-signal,--report-uncaught-exception,--test,--test-force-exit,--test-only,--test-rerun-failures,--test-update-snapshots,--throw-deprecation,--tls-max-v1.2,--tls-max-v1.3,--tls-min-v1.0,--tls-min-v1.1,--tls-min-v1.2,--tls-min-v1.3,--trace-atomics-wait,--trace-deprecation,--trace-env,--trace-env-js-stack,--trace-env-native-stack,--trace-exit,--trace-promises,--trace-sigint,--trace-sync-io,--trace-tls,--trace-uncaught,--trace-warnings,--track-heap-objects,--use-bundled-ca,--use-env-proxy,--use-openssl-ca,--use-system-ca,--v8-options,--version,--watch,--watch-preserve-output,--zero-fill-buffers,-c,-h,-i,-v";
		VALUE_OPTIONS = new Set(VALUE_OPTION_NAMES.split(","));
		FLAG_OPTIONS = new Set(FLAG_OPTION_NAMES.split(","));
		commandLineTokens = (raw) => {
			if (raw.length === 0) return "invalid";
			const end = raw[raw.length - 1] === 0 ? raw.length - 1 : raw.length;
			const tokens = [];
			const decoder = new TextDecoder("utf-8", { fatal: true });
			let offset = 0;
			while (offset < end) {
				const next = raw.indexOf(0, offset);
				const tokenEnd = next === -1 || next > end ? end : next;
				try {
					tokens.push(decoder.decode(raw.subarray(offset, tokenEnd)));
				} catch {
					return "invalid";
				}
				if (next === -1 || next >= end) break;
				offset = next + 1;
			}
			return tokens.length === 0 ? "invalid" : tokens;
		};
		normalizedOption = (token) => {
			if (!token.startsWith("--")) return {
				name: token,
				inline: false
			};
			const equals = token.indexOf("=");
			const rawName = equals === -1 ? token : token.slice(0, equals);
			return {
				name: `${rawName.slice(0, 2)}${rawName.slice(2).replaceAll("_", "-")}`,
				inline: equals !== -1
			};
		};
		ENTRY_OPTIONS = new Set([
			"-e",
			"--eval",
			"-p",
			"--print",
			"-pe"
		]);
		execArgvFromCommandLine = (raw) => {
			const tokens = commandLineTokens(raw);
			if (tokens === "invalid" || tokens.length === 0 || tokens[0] === "") return { kind: "unrecoverable" };
			const exec = [];
			let sawEntry = false;
			for (let index = 1; index < tokens.length; index += 1) {
				const token = tokens[index] ?? "";
				if (token.length === 0) return { kind: "unrecoverable" };
				if (token === "--") {
					const entry = tokens[index + 1];
					if (entry === undefined || entry.length === 0) return { kind: "unrecoverable" };
					sawEntry = true;
					break;
				}
				if (token === "-" || !token.startsWith("-")) {
					sawEntry = true;
					break;
				}
				exec.push(token);
				const option = normalizedOption(token);
				const entryOption = ENTRY_OPTIONS.has(option.name);
				if (option.inline) {
					if (entryOption) sawEntry = true;
					continue;
				}
				if (VALUE_OPTIONS.has(option.name)) {
					const value = tokens[index + 1];
					if (value === undefined || value.length === 0 || value.startsWith("-")) return { kind: "unrecoverable" };
					exec.push(value);
					index += 1;
					if (entryOption) sawEntry = true;
					continue;
				}
				if (FLAG_OPTIONS.has(option.name)) continue;
				const next = tokens[index + 1];
				if (next !== undefined && (next.length === 0 || !next.startsWith("-"))) return { kind: "unrecoverable" };
			}
			if (!sawEntry) return { kind: "unrecoverable" };
			return {
				kind: "recovered",
				value: exec
			};
		};
		readLaunchExecArgv = () => {
			if (process.platform !== "linux") return { kind: "unrecoverable" };
			let raw;
			try {
				raw = readFileSync("/proc/self/cmdline");
			} catch {
				return { kind: "unrecoverable" };
			}
			return execArgvFromCommandLine(raw);
		};
		resolveLaunchRegexWorkerHeap = (launchExecArgv, launchNodeOptions, request = DEFAULT_REGEX_WORKER_HEAP_REQUEST) => launchExecArgv.kind === "unrecoverable" || launchNodeOptions.kind === "unrecoverable" ? { kind: "unknown" } : resolveRegexWorkerHeap(launchExecArgv.value, launchNodeOptions.value, request);
		launchExecArgv = readLaunchExecArgv();
		launchNodeOptions = readLaunchNodeOptions();
		launchRegexWorkerHeap = resolveLaunchRegexWorkerHeap(launchExecArgv, launchNodeOptions);
		heapBound = (heap, request) => {
			const recovery = regexWorkerHeapRequestRecovery(request);
			if (heap.kind === "unknown") return `The worker requests ${String(request.heapMiB)} MiB. The effective old-generation heap was not established from the launch flags. --max-old-space-size, --max-old-space-size-percentage, --max-heap-size, --env-file, --env-file-if-exists, --experimental-config-file, and --experimental-default-config-file can change that request. ${recovery}`;
			const override = `A positive Node --max-old-space-size, including NODE_OPTIONS, overrides the ${String(request.heapMiB)} MiB worker request`;
			return heap.overridden ? `${override} and sets this process's effective heap to ${String(heap.mib)} MiB. ${recovery}` : `${override}. This process has no positive override, so the effective heap is ${String(heap.mib)} MiB. ${recovery}`;
		};
		regexMatchingLimitation = (heap, deadline = DEFAULT_REGEX_MATCHING_DEADLINE, request = DEFAULT_REGEX_WORKER_HEAP_REQUEST) => {
			const requested = `${String(request.heapMiB)} MiB worker heap request (source ${request.source})`;
			const heapText = heap.kind === "unknown" ? `a ${requested}; launch heap flags can change the effective old-generation heap, which was not established` : heap.overridden ? `an effective ${String(heap.mib)} MiB old-generation heap set by a positive Node --max-old-space-size over its ${requested}` : `an effective ${String(heap.mib)} MiB old-generation heap from its ${requested}`;
			return `Regex mode uses ECMAScript Unicode semantics in a cancellable worker with a ${String(deadline.deadlineMs)} ms matching deadline (source ${deadline.source}) and ${heapText}. inspect_analysis_settings and update_analysis_settings read and change regex.matching_deadline_ms and regex.worker_heap_request_mib; ${REGEX_MATCHING_DEADLINE_SETTING} and ${REGEX_WORKER_HEAP_REQUEST_SETTING} seed them at launch. Deadline and heap errors report the bounds and recovery. Matching failure leaves the service available.`;
		};
		launchRegexMatchingLimitation = (deadline = DEFAULT_REGEX_MATCHING_DEADLINE, request = DEFAULT_REGEX_WORKER_HEAP_REQUEST) => regexMatchingLimitation(resolveLaunchRegexWorkerHeap(launchExecArgv, launchNodeOptions, request), deadline, request);
		REGEX_MATCHING_LIMITATION = launchRegexMatchingLimitation();
		regexMatchingDeadlineError = (operation, deadline = DEFAULT_REGEX_MATCHING_DEADLINE) => new AnalysisResourceConstraintError(operation, "cpu", `Regex matching exceeded its supervised deadline of ${String(deadline.deadlineMs)} ms (source ${deadline.source}). ${regexMatchingDeadlineRecovery(deadline)} The service remains available.`, {
			matching_deadline_ms: deadline.deadlineMs,
			matching_deadline_source: deadline.source
		}, {
			limit: analysisSettingLimit("regex.matching_deadline_ms", deadline.deadlineMs, deadline.source),
			remediationAction: `${regexMatchingDeadlineRecovery(deadline)} Simplify the ECMAScript Unicode regex or use literal mode, then retry in the same session.`
		});
		regexWorkerHeapError = (operation, cause, heap = launchRegexWorkerHeap, request = DEFAULT_REGEX_WORKER_HEAP_REQUEST) => new AnalysisResourceConstraintError(operation, "memory", heap.kind === "effective" ? `Regex worker exhausted its effective ${String(heap.mib)} MiB old-generation heap.` : "Regex worker exhausted its old-generation heap. The effective heap was not established.", heap.kind === "effective" ? {
			worker_heap_mib: heap.mib,
			requested_worker_heap_mib: request.heapMiB,
			requested_worker_heap_source: request.source
		} : {
			requested_worker_heap_mib: request.heapMiB,
			requested_worker_heap_source: request.source
		}, {
			cause,
			...heap.kind === "effective" && !heap.overridden ? { limit: analysisSettingLimit("regex.worker_heap_request_mib", request.heapMiB, request.source) } : {},
			remediationAction: `${heapBound(heap, request)} Use update_analysis_settings with setting regex.worker_heap_request_mib to change the request for the next worker; launch heap flags can override it. Restart REA after changing --max-old-space-size or ${REGEX_WORKER_HEAP_REQUEST_SETTING} in the launch environment. A launch --max-old-space-size-percentage takes precedence over that flag in either order. Simplify the pattern or use literal mode.`
		});
		replySchema = z.discriminatedUnion("status", [z.strictObject({
			status: z.literal("matched"),
			indices: z.array(z.int().nonnegative())
		}), z.strictObject({
			status: z.literal("invalid_pattern"),
			reason: z.string()
		})]);
		WORKER_SOURCE = String.raw`
(async () => {
const { parentPort, workerData } = await import("node:worker_threads");
let expression;
try {
  expression = new RegExp(workerData.pattern, workerData.caseSensitive ? "u" : "iu");
} catch (cause) {
  parentPort.postMessage({ status: "invalid_pattern", reason: cause instanceof Error ? cause.message : String(cause) });
}
if (expression !== undefined) {
  const indices = [];
  for (const [index, value] of workerData.values.entries())
    if (expression.test(value)) indices.push(index);
  parentPort.postMessage({ status: "matched", indices });
}
})();
`;
		matchRegexValues = async (input) => {
			const deadline = input.deadline ?? DEFAULT_REGEX_MATCHING_DEADLINE;
			const heapRequest = input.heapRequest ?? DEFAULT_REGEX_WORKER_HEAP_REQUEST;
			if (input.signal?.aborted) return err(new AnalysisCancelledError(input.operation, { cause: input.signal.reason }));
			let worker;
			try {
				worker = new Worker(WORKER_SOURCE, {
					eval: true,
					workerData: {
						pattern: input.pattern,
						caseSensitive: input.caseSensitive,
						values: input.values
					},
					resourceLimits: { maxOldGenerationSizeMb: heapRequest.heapMiB }
				});
			} catch (cause) {
				return err(new AnalysisOutputError(input.operation, "Cannot start regex worker", { cause }));
			}
			try {
				return await new Promise((resolve) => {
					let settled = false;
					const finish = (result) => {
						if (settled) return;
						settled = true;
						clearTimeout(timer);
						input.signal?.removeEventListener("abort", onAbort);
						resolve(result);
					};
					const onAbort = () => finish(err(new AnalysisCancelledError(input.operation, { cause: input.signal?.reason })));
					const timer = setTimeout(() => finish(err(regexMatchingDeadlineError(input.operation, deadline))), deadline.deadlineMs);
					input.signal?.addEventListener("abort", onAbort, { once: true });
					if (input.signal?.aborted) onAbort();
					worker.once("message", (message) => {
						const reply = replySchema.safeParse(message);
						if (!reply.success) return finish(err(new AnalysisOutputError(input.operation, "Regex worker reply is malformed")));
						if (reply.data.status === "invalid_pattern") return finish(err(input.invalidPattern?.(reply.data.reason) ?? new AnalysisInputError(input.operation, { userMessage: `Invalid regex pattern: ${reply.data.reason}` }, [{
							path: ["pattern"],
							reason: "invalid_format",
							message: "Supply a valid regular expression."
						}])));
						if (reply.data.indices.some((index, position, indices) => index >= input.values.length || position > 0 && index <= (indices[position - 1] ?? -1))) return finish(err(new AnalysisOutputError(input.operation, "Regex worker returned invalid inventory indices")));
						finish(ok(reply.data.indices));
					});
					worker.once("error", (cause) => finish(err(cause.code === "ERR_WORKER_OUT_OF_MEMORY" ? regexWorkerHeapError(input.operation, cause, resolveLaunchRegexWorkerHeap(launchExecArgv, launchNodeOptions, heapRequest), heapRequest) : new AnalysisOutputError(input.operation, `Regex worker failed: ${cause.message}`, { cause }))));
					worker.once("exit", (code) => finish(err(new AnalysisOutputError(input.operation, `Regex worker exited without a result (${String(code)})`))));
				});
			} finally {
				await worker.terminate();
			}
		};
	})))();
}

//#endregion
//#region dist/ida/IdaRegistrationIdentity.js
var isIdaAuthenticationHeader, isSensitiveHeader, idaExplicitSensitiveValues, idaRegistrationDigest;
function init_IdaRegistrationIdentity() {
	return (init_IdaRegistrationIdentity = __esmMin((() => {
		init_canonicalDigest();
		isIdaAuthenticationHeader = (name) => [
			"authorization",
			"proxy-authorization",
			"cookie"
		].includes(name.toLowerCase());
		isSensitiveHeader = (config, name) => isIdaAuthenticationHeader(name) || (config.sensitive?.headers.some((selected) => selected.toLowerCase() === name.toLowerCase()) ?? false);
		idaExplicitSensitiveValues = (config) => {
			if (config === undefined) return [];
			return "headers" in config ? Object.entries(config.headers).filter(([name]) => config.sensitive?.headers.some((selected) => selected.toLowerCase() === name.toLowerCase())).map(([, value]) => value) : Object.entries(config.env).filter(([name]) => config.sensitive?.env.includes(name)).map(([, value]) => value);
		};
		idaRegistrationDigest = (config) => digestCanonicalValue("headers" in config ? {
			...config,
			headers: Object.fromEntries(Object.entries(config.headers).map(([name, value]) => [name, isSensitiveHeader(config, name) ? null : value]))
		} : {
			...config,
			env: Object.fromEntries(Object.entries(config.env).map(([name, value]) => [name, config.sensitive?.env.includes(name) ? null : value]))
		}, "IDA registration analysis identity");
	})))();
}

//#endregion
//#region dist/domain/jsonStringSourceSpans.js
/** Map parsed string facts back to their original, validated JSON spelling.
* `encoded` excludes the quotes; callers own JSON decoding and span validity.
*/
function* jsonStringSourceSpans(encoded, offset, spans) {
	let sourceCursor = 0;
	let decodedCursor = 0;
	const sourceOffset = (boundary) => {
		while (decodedCursor < boundary) {
			sourceCursor += encoded[sourceCursor] === "\\" ? encoded[sourceCursor + 1] === "u" ? 6 : 2 : 1;
			decodedCursor++;
		}
		return offset + sourceCursor;
	};
	for (const span of spans) yield {
		start: sourceOffset(span.start),
		end: sourceOffset(span.end)
	};
}
function init_jsonStringSourceSpans() {
	return (init_jsonStringSourceSpans = __esmMin((() => {})))();
}

//#endregion
//#region dist/ida/IdaDiagnosticWriter.js
var IDA_REDACTION_MARKER, IdaDiagnosticResourceError, joinIdaDiagnosticParts, writeIdaDiagnostic;
function init_IdaDiagnosticWriter() {
	return (init_IdaDiagnosticWriter = __esmMin((() => {
		init_analysisErrorCore();
		init_jsonSerialization();
		IDA_REDACTION_MARKER = "[redacted transport credential]";
		IdaDiagnosticResourceError = class extends AnalysisResourceConstraintError {
			constructor(inputCodeUnits, representedCodeUnits, representation = "redacted-output") {
				super("ida_diagnostic_redaction", "memory", representation === "redacted-output" ? "Redacted IDA diagnostics exceed the runtime's maximum string length." : "Temporary IDA diagnostic JSON character decoding exceeds the runtime's maximum string length.", {
					boundary: "ida-diagnostic-redaction",
					representation,
					input_code_units: inputCodeUnits,
					...representation === "redacted-output" ? { output_code_units_at_least: representedCodeUnits } : { json_decoding_code_units_at_least: representedCodeUnits },
					max_string_code_units: constants$2.MAX_STRING_LENGTH
				});
			}
		};
		joinIdaDiagnosticParts = (parts, inputCodeUnits) => {
			function* checkedParts() {
				let outputCodeUnits = 0;
				for (const part of parts) {
					outputCodeUnits += part.length;
					if (outputCodeUnits > constants$2.MAX_STRING_LENGTH) throw new IdaDiagnosticResourceError(inputCodeUnits, outputCodeUnits);
					yield part;
				}
			}
			return [...bufferedJsonParts(checkedParts())].join("");
		};
		writeIdaDiagnostic = (text, matches, replacement = IDA_REDACTION_MARKER) => {
			function* parts() {
				let cursor = 0;
				let pending;
				for (const match of matches) {
					if (pending !== undefined && match.start < pending.end) {
						pending = {
							start: pending.start,
							end: Math.max(pending.end, match.end)
						};
						continue;
					}
					if (pending !== undefined) {
						yield text.slice(cursor, pending.start);
						yield replacement;
						cursor = pending.end;
					}
					pending = match;
				}
				if (pending !== undefined) {
					yield text.slice(cursor, pending.start);
					yield replacement;
					cursor = pending.end;
				}
				yield text.slice(cursor);
			}
			return joinIdaDiagnosticParts(parts(), text.length);
		};
	})))();
}

//#endregion
//#region dist/ida/IdaJsonDiagnostic.js
function* characterRunMatches(encoded, offset, matches, inputCodeUnits) {
	for (const run of encoded.matchAll(JSON_CHARACTER_RUN)) {
		const decodingCodeUnits = run[0].length + 2;
		if (decodingCodeUnits > constants$2.MAX_STRING_LENGTH) throw new IdaDiagnosticResourceError(inputCodeUnits, decodingCodeUnits, "json-character-run");
		const decoded = JSON.parse("\"" + run[0] + "\"");
		if (typeof decoded !== "string") throw new TypeError("A JSON character run did not decode to a string.");
		yield* jsonStringSourceSpans(run[0], offset + run.index, matches(decoded));
	}
}
function* decodedMatches(text, matches) {
	let scannedEnd = 0;
	const scanner = createScanner(text);
	while (scanner.scan() !== JSON_EOF) {
		if (scanner.getToken() !== JSON_STRING_LITERAL) continue;
		const start = scanner.getTokenOffset();
		const end = start + scanner.getTokenLength();
		if (scannedEnd < start) yield* characterRunMatches(text.slice(scannedEnd, start), scannedEnd, matches, text.length);
		if (scanner.getTokenError() === JSON_NO_ERROR) yield* jsonStringSourceSpans(text.slice(start + 1, end - 1), start + 1, matches(scanner.getTokenValue()));
		else yield* characterRunMatches(text.slice(start + 1, end), start + 1, matches, text.length);
		scannedEnd = end;
	}
	yield* characterRunMatches(text.slice(scannedEnd), scannedEnd, matches, text.length);
}
function* literalMatches(text, matches, validDocument) {
	if (!validDocument) {
		yield* matches(text);
		return;
	}
	const scanner = createScanner(text);
	let complete;
	let ended = false;
	for (const match of matches(text)) {
		while (!ended && (complete === undefined || complete.end <= match.start)) {
			complete = undefined;
			while (scanner.scan() !== JSON_EOF) {
				if (scanner.getToken() !== JSON_STRING_LITERAL) continue;
				const start = scanner.getTokenOffset();
				complete = {
					start,
					end: start + scanner.getTokenLength()
				};
				break;
			}
			if (complete === undefined) ended = true;
		}
		if (complete === undefined || match.start < complete.start || match.end > complete.end) yield match;
	}
}
function* mergeMatches(left, right) {
	const leftIterator = left[Symbol.iterator]();
	const rightIterator = right[Symbol.iterator]();
	try {
		let leftMatch = leftIterator.next();
		let rightMatch = rightIterator.next();
		while (!leftMatch.done || !rightMatch.done) {
			if (rightMatch.done || !leftMatch.done && leftMatch.value.start <= rightMatch.value.start) {
				if (leftMatch.done) break;
				yield leftMatch.value;
				leftMatch = leftIterator.next();
			} else {
				yield rightMatch.value;
				rightMatch = rightIterator.next();
			}
		}
	} finally {
		try {
			leftIterator.return?.();
		} finally {
			rightIterator.return?.();
		}
	}
}
var JSON_STRING_LITERAL, JSON_EOF, JSON_NO_ERROR, JSON_CHARACTER_RUN, redactIdaJsonDiagnostic, redactIdaUnclassifiedDiagnostic;
function init_IdaJsonDiagnostic() {
	return (init_IdaJsonDiagnostic = __esmMin((() => {
		init_IdaDiagnosticWriter();
		JSON_STRING_LITERAL = 10;
		JSON_EOF = 17;
		JSON_NO_ERROR = 0;
		JSON_CHARACTER_RUN = /(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[\dA-Fa-f]{4}))+/gu;
		redactIdaJsonDiagnostic = (text, matches, replacement = IDA_REDACTION_MARKER) => {
			let validDocument = false;
			try {
				JSON.parse(text);
				validDocument = true;
			} catch {}
			return writeIdaDiagnostic(text, mergeMatches(literalMatches(text, matches, validDocument), decodedMatches(text, matches)), replacement);
		};
		redactIdaUnclassifiedDiagnostic = (text, matches, replacement = IDA_REDACTION_MARKER) => writeIdaDiagnostic(text, mergeMatches(matches(text), decodedMatches(text, matches)), replacement);
	})))();
}

//#endregion
//#region dist/ida/IdaDiagnosticRedactor.js
var IDA_DIAGNOSTIC_SOURCE_BYTES, omittedDiagnostic, boundedDiagnostic, basicPayloads, authorizationPayloads, cookiePayloads, redactionMarker, createIdaDiagnosticRedactor;
function init_IdaDiagnosticRedactor() {
	return (init_IdaDiagnosticRedactor = __esmMin((() => {
		init_IdaJsonDiagnostic();
		init_IdaDiagnosticWriter();
		init_IdaRegistrationIdentity();
		init_analysisErrorCore();
		IDA_DIAGNOSTIC_SOURCE_BYTES = 64 * 1024;
		omittedDiagnostic = "[IDA diagnostic omitted: exceeds 65536 UTF-8 bytes]";
		boundedDiagnostic = (redact) => (message) => Buffer.byteLength(message, "utf8") > 65536 ? redact(omittedDiagnostic) : redact(message);
		basicPayloads = (payload) => {
			if (!/^[A-Za-z\d+/]+={0,2}$/u.test(payload)) return [];
			const octets = Buffer.from(payload, "base64");
			const canonical = octets.toString("base64");
			if (canonical.replace(/=+$/u, "") !== payload.replace(/=+$/u, "") || octets.indexOf(58) < 0) return [];
			if (octets.some((value) => value < 32 || value === 127)) return [];
			const candidates = [octets.toString("latin1")];
			try {
				candidates.push(new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(octets));
			} catch {}
			return [
				canonical,
				canonical.replace(/=+$/u, ""),
				...candidates.flatMap((pair) => {
					const separator = pair.indexOf(":");
					return [pair, pair.slice(separator + 1)].filter((value) => value.length > 0);
				})
			];
		};
		authorizationPayloads = (header) => {
			const credentials = header.match(/^([!#$%&'*+.^_`|~\dA-Za-z-]+)[ \t]+([\s\S]+)$/u);
			const payload = credentials?.[2];
			if (payload === undefined) return [];
			if (credentials?.[1]?.toLowerCase() === "basic") return [payload, ...basicPayloads(payload)];
			const values = [payload];
			const parameter = /[ \t,]*[!#$%&'*+.^_`|~\dA-Za-z-]+[ \t]*=[ \t]*("(?:[^"\\\r\n]|\\[^\r\n])*"|[!#$%&'*+.^_`|~\dA-Za-z-]+)[ \t]*(?:,|$)/uy;
			let cursor = 0;
			while (cursor < payload.length) {
				parameter.lastIndex = cursor;
				const match = parameter.exec(payload);
				if (match === null) break;
				cursor = parameter.lastIndex;
				const value = match[1] ?? "";
				if (!value.startsWith("\"")) {
					values.push(value);
					continue;
				}
				const quoted = value.slice(1, -1);
				if (quoted.length > 0) values.push(value, quoted, quoted.replace(/\\([^\r\n])/gu, "$1"));
			}
			return values;
		};
		cookiePayloads = (header) => header.split(";").flatMap((pair) => {
			const value = pair.match(/^[ \t]*[!#$%&'*+.^_`|~\dA-Za-z-]+[ \t]*=[ \t]*(.*?)[ \t]*$/u)?.[1];
			if (value === undefined) return [];
			const payload = value.startsWith("\"") && value.endsWith("\"") ? value.slice(1, -1) : value;
			if (!/^[\x21\x23-\x2b\x2d-\x3a\x3c-\x5b\x5d-\x7e]+$/u.test(payload)) return [];
			return [value, payload];
		});
		redactionMarker = (secrets) => {
			if (secrets.every((secret) => !secret.includes("[") && !secret.includes("]") && !"[redacted transport credential]".includes(secret))) return IDA_REDACTION_MARKER;
			const characters = new Set();
			for (const secret of secrets) for (const character of secret) characters.add(character);
			const graphic = /[\p{L}\p{N}\p{P}\p{S}]/u;
			for (let point = 9247; point <= 1114111; point++) {
				if (point >= 55296 && point <= 57343) continue;
				const character = String.fromCodePoint(point);
				if (graphic.test(character) && !characters.has(character)) return character;
			}
			throw new AnalysisProtocolError("Configured IDA credentials leave no available diagnostic redaction character.");
		};
		createIdaDiagnosticRedactor = (config) => {
			const headers = config !== undefined && "headers" in config ? Object.entries(config.headers) : [];
			const values = headers.flatMap(([name, value]) => {
				if (!isIdaAuthenticationHeader(name)) return [];
				const normalized = value.replace(/^[ \t\r\n]+|[ \t\r\n]+$/gu, "");
				if (normalized.length === 0) return [];
				return [
					value,
					normalized,
					...name.toLowerCase() === "cookie" ? cookiePayloads(normalized) : authorizationPayloads(normalized)
				];
			});
			const secrets = [...new Set([...values, ...idaExplicitSensitiveValues(config)].filter((value) => value.length > 0))].sort((left, right) => right.length - left.length);
			const replacement = secrets.length === 0 ? IDA_REDACTION_MARKER : redactionMarker(secrets);
			const alternatives = secrets.map((secret) => secret.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|");
			const pattern = alternatives.length === 0 ? undefined : new RegExp("(?=(" + alternatives + "))", "gu");
			const matches = function* (value) {
				if (pattern === undefined) return;
				let pending;
				for (const match of value.matchAll(pattern)) {
					const credential = match[1];
					if (credential === undefined || credential.length === 0) throw new AnalysisProtocolError("IDA diagnostic matching omitted its credential span.");
					const span = {
						start: match.index,
						end: match.index + credential.length
					};
					if (pending !== undefined && span.start < pending.end) {
						pending = {
							start: pending.start,
							end: Math.max(pending.end, span.end)
						};
					} else {
						if (pending !== undefined) yield pending;
						pending = span;
					}
				}
				if (pending !== undefined) yield pending;
			};
			const text = boundedDiagnostic((message) => writeIdaDiagnostic(message, matches(message), replacement));
			const json = boundedDiagnostic((message) => secrets.length === 0 ? message : redactIdaJsonDiagnostic(message, matches, replacement));
			const url = boundedDiagnostic((message) => {
				let decoded = "";
				const spans = [];
				const query = message.indexOf("?");
				const fragment = message.indexOf("#", query + 1);
				for (let index = 0; index < message.length;) {
					const first = message.slice(index, index + 3);
					const byte = /^%[\dA-Fa-f]{2}$/u.test(first) ? Number.parseInt(first.slice(1), 16) : undefined;
					const width = byte === undefined ? 0 : byte < 128 ? 1 : byte >= 194 && byte <= 223 ? 2 : byte >= 224 && byte <= 239 ? 3 : byte >= 240 && byte <= 244 ? 4 : 0;
					const encoded = width === 0 ? undefined : message.slice(index, index + width * 3);
					if (encoded !== undefined && /^(?:%[\dA-Fa-f]{2})+$/u.test(encoded)) {
						try {
							const value = decodeURIComponent(encoded);
							let offset = index;
							for (const scalar of value) {
								const end = offset + Buffer.byteLength(scalar, "utf8") * 3;
								decoded += scalar;
								for (let unit = 0; unit < scalar.length; unit++) spans.push({
									start: offset,
									end
								});
								offset = end;
							}
							index += encoded.length;
							continue;
						} catch {}
					}
					const scalar = String.fromCodePoint(message.codePointAt(index));
					const end = index + scalar.length;
					decoded += scalar === "+" && query >= 0 && index > query && (fragment < 0 || index < fragment) ? " " : scalar;
					for (let unit = 0; unit < scalar.length; unit++) spans.push({
						start: index,
						end
					});
					index = end;
				}
				const decodedSpans = [...matches(decoded)].map((match) => ({
					start: spans[match.start].start,
					end: spans[match.end - 1].end
				}));
				const all = [...matches(message), ...decodedSpans].sort((left, right) => left.start - right.start || left.end - right.end);
				return writeIdaDiagnostic(message, all, replacement);
			});
			return {
				text,
				url,
				json,
				blocks(messages) {
					let bytes = 0;
					let sourceUnits = 0;
					for (let index = 0; index < messages.length; index++) {
						const value = messages[index];
						bytes += Buffer.byteLength(value, "utf8") + (index === 0 ? 0 : 1);
						sourceUnits += value.length + (index === 0 ? 0 : 1);
						if (bytes > 65536) return text(omittedDiagnostic);
					}
					function* parts() {
						for (let index = 0; index < messages.length; index++) {
							if (index > 0) yield "\n";
							const value = messages[index];
							yield secrets.length === 0 || value.length === 0 ? value : redactIdaUnclassifiedDiagnostic(value, matches, replacement);
						}
					}
					return joinIdaDiagnosticParts(parts(), sourceUnits);
				},
				message(prefix, ownedBody) {
					return joinIdaDiagnosticParts([
						text(prefix),
						"\n",
						ownedBody
					], prefix.length + 1 + ownedBody.length);
				}
			};
		};
	})))();
}

//#endregion
//#region dist/ida/IdaMcpConnection.js
var toolResultSchema, IDA_STDIO_MAX_MESSAGE_BYTES, parseIdaJsonText, decodeIdaToolResult, IdaHttpJsonError, httpQuotedOctet, parseIdaContentType, httpErrorBody, readBoundedResponseText, diagnosticFetch, retainedTransportCause, createIdaMcpConnection, decodeIdaJsonResource;
function init_IdaMcpConnection() {
	return (init_IdaMcpConnection = __esmMin((() => {
		init_McpToolResult();
		init_StructuredContentMcpClient();
		init_IdaDiagnosticRedactor();
		init_IdaDiagnosticWriter();
		init_snapshotEnvironment();
		init_IdaConfiguration();
		init_jsonValue();
		init_result();
		init_analysisErrorCore();
		init_providerAdapterError();
		init_Utf8McpResponse();
		toolResultSchema = mcpToolResultSchema.extend({ _meta: z.object({ ida_mcp: z.object({
			output_truncated: z.boolean().optional(),
			download_hint: z.string().optional()
		}).passthrough().optional() }).passthrough().optional() });
		IDA_STDIO_MAX_MESSAGE_BYTES = 64 * 1024 * 1024;
		parseIdaJsonText = (text) => {
			let value;
			try {
				value = JSON.parse(text);
			} catch {
				throw new AnalysisProtocolError("IDA MCP returned malformed JSON text.");
			}
			return jsonValueSchema.parse(value);
		};
		decodeIdaToolResult = (input, protocol, diagnostic = createIdaDiagnosticRedactor()) => {
			const result = toolResultSchema.parse(input);
			const blocks = mcpTextBlocks(result.content);
			if (result.isError === true) {
				const reason = diagnostic.blocks(blocks);
				throw new AnalysisProtocolError(diagnostic.message("IDA MCP tool failed: ", reason), { diagnostics: { reason } });
			}
			if (result._meta?.ida_mcp?.output_truncated === true) throw new AnalysisProtocolError(diagnostic.message("IDA MCP truncated its output; the preview cannot establish a complete observation. ", diagnostic.blocks([result._meta.ida_mcp.download_hint ?? "Use the upstream output download workflow to retrieve the full result."])));
			const text = blocks.length === 1 ? blocks[0] : undefined;
			if (protocol === "native") {
				if (text === undefined) throw new AnalysisProtocolError("Native IDA MCP omitted its complete JSON text result.");
				return parseIdaJsonText(text);
			}
			if (result.structuredContent !== undefined) {
				const value = jsonObjectSchema.parse(result.structuredContent);
				return Object.keys(value).length === 1 && Object.hasOwn(value, "result") ? value.result : value;
			}
			if (text === undefined) throw new AnalysisProtocolError("IDA MCP omitted a single structured or text result; unsupported content cannot establish an empty observation.");
			return parseMcpJsonOrText(text);
		};
		IdaHttpJsonError = class extends Error {
			constructor(text, redactor) {
				super(redactor.message("IDA MCP returned malformed HTTP JSON. Response body: ", text));
			}
		};
		httpQuotedOctet = (code) => code === 9 || code === 32 || code >= 33 && code <= 126 || code >= 128 && code <= 255;
		parseIdaContentType = (text) => {
			let cursor = 0;
			const token = new RegExp("[!#$%&'*+.^_`|~0-9A-Za-z-]+", "y");
			const readToken = () => {
				token.lastIndex = cursor;
				const match = token.exec(text);
				if (match === null) return undefined;
				cursor = token.lastIndex;
				return match[0];
			};
			const readOws = () => {
				while (text[cursor] === " " || text[cursor] === "	") cursor++;
			};
			const readQuoted = () => {
				cursor++;
				let value = "";
				while (cursor < text.length) {
					let code = text.charCodeAt(cursor++);
					if (code === 34) return value;
					if (code === 92) {
						code = text.charCodeAt(cursor++);
						if (!httpQuotedOctet(code)) return undefined;
					} else if (!httpQuotedOctet(code)) return undefined;
					value += String.fromCharCode(code);
				}
				return undefined;
			};
			readOws();
			const type = readToken()?.toLowerCase();
			if (type === undefined || text[cursor++] !== "/") return err("malformed");
			const subtype = readToken()?.toLowerCase();
			if (subtype === undefined) return err("malformed");
			const parameters = new Map();
			let ambiguous = false;
			while (true) {
				readOws();
				if (cursor === text.length) break;
				if (text[cursor++] !== ";") return err("malformed");
				readOws();
				if (cursor === text.length || text[cursor] === ";") continue;
				const name = readToken()?.toLowerCase();
				if (name === undefined || text[cursor++] !== "=") return err("malformed");
				const value = text[cursor] === "\"" ? readQuoted() : readToken();
				if (value === undefined) return err("malformed");
				if (parameters.has(name)) ambiguous = true;
				else parameters.set(name, value);
			}
			return ambiguous ? err("ambiguous") : ok({
				essence: type + "/" + subtype,
				subtype,
				charset: parameters.get("charset"),
				parameters
			});
		};
		httpErrorBody = (response, text, redactor) => {
			const omitted = redactor.text("IDA MCP response body omitted: unsupported or unknown format or character encoding.");
			const contentType = response.headers.get("content-type");
			if (contentType === null) return omitted;
			const mediaType = parseIdaContentType(contentType);
			if (!mediaType.ok) return omitted;
			const charset = mediaType.value.charset?.toLowerCase();
			if (charset !== undefined && ![
				"utf-8",
				"utf8",
				"us-ascii",
				"ascii"
			].includes(charset)) return omitted;
			if (mediaType.value.subtype === "json" || mediaType.value.subtype.endsWith("+json")) return redactor.json(text);
			if (mediaType.value.essence === "text/plain") return redactor.text(text);
			return omitted;
		};
		readBoundedResponseText = async (response) => {
			if (response.body === null) return "";
			const reader = response.body.getReader();
			const chunks = [];
			let total = 0;
			try {
				for (;;) {
					const { done, value } = await reader.read();
					if (done) return Buffer.concat(chunks, total).toString("utf8");
					total += value.byteLength;
					if (total > 65536) {
						await reader.cancel().catch(() => undefined);
						return undefined;
					}
					chunks.push(Buffer.from(value));
				}
			} finally {
				reader.releaseLock();
			}
		};
		diagnosticFetch = (redactor, rejectTransport) => async (input, init) => {
			const response = validateMcpHttpResponse(await fetch(input, init), rejectTransport);
			const readText = response.text.bind(response);
			let safeBody;
			if (!response.ok) {
				const sourceBody = await readBoundedResponseText(response);
				safeBody = sourceBody === undefined ? redactor.text(`IDA MCP response body omitted: exceeds ${IDA_DIAGNOSTIC_SOURCE_BYTES} UTF-8 bytes.`) : httpErrorBody(response, sourceBody, redactor);
				const body = safeBody;
				Object.defineProperty(response, "text", { value: async () => body });
			}
			Object.defineProperty(response, "json", { value: async () => {
				const text = safeBody ?? await readText();
				try {
					const value = JSON.parse(text);
					return value;
				} catch {
					throw new IdaHttpJsonError(safeBody ?? httpErrorBody(response, text, redactor), redactor);
				}
			} });
			return response;
		};
		retainedTransportCause = (cause, message) => {
			if (cause instanceof SdkHttpError) return new SdkHttpError(cause.code, message, {
				status: cause.data.status,
				statusText: ""
			});
			if (cause instanceof ProtocolError) return new ProtocolError(cause.code, message);
			return new Error(message);
		};
		createIdaMcpConnection = (config, environment, dependencies = {}) => {
			const client = new StructuredContentMcpClient({
				name: "rea-ida-provider",
				version: "1"
			});
			const redactor = (dependencies.createDiagnosticRedactor ?? createIdaDiagnosticRedactor)(config);
			let stderr = Buffer.alloc(0);
			let stderrBytes = 0;
			let httpUtf8Failure;
			const capturedTransportOutput = () => {
				let start = 0;
				if (stderrBytes > stderr.length) while (start < stderr.length && (stderr[start] & 192) === 128) start++;
				return {
					stdout: "",
					stderr: redactor.blocks([stderr.subarray(start).toString("utf8")]),
					truncated: stderrBytes > stderr.length - start,
					stdout_bytes: 0,
					stderr_bytes: stderrBytes
				};
			};
			const requestWithCallerSignal = async (operation, signal, request) => {
				if (signal === undefined) return request(undefined);
				const controller = new AbortController();
				const cancellation = new SdkError(SdkErrorCode.RequestTimeout, "REA caller cancelled this IDA MCP request");
				const abort = () => controller.abort(cancellation);
				if (signal.aborted) abort();
				else signal.addEventListener("abort", abort, { once: true });
				try {
					return await request(controller.signal);
				} catch (cause) {
					if (cause === cancellation) throw new AnalysisCancelledError(operation, {
						cause: signal.reason,
						capturedOutput: capturedTransportOutput()
					});
					throw cause;
				} finally {
					signal.removeEventListener("abort", abort);
				}
			};
			const transportFailure = (cause, operation = "ida_mcp_response", requestTimeoutMs = config.timeoutMs) => {
				const bufferLimit = cause instanceof Error ? /ReadBuffer exceeded maximum size of (\d+) bytes/u.exec(cause.message) : null;
				if (cause instanceof IdaDiagnosticResourceError) throw cause;
				if (cause instanceof McpHttpUtf8Error) throw cause;
				if (httpUtf8Failure !== undefined && cause instanceof SdkError && cause.code === SdkErrorCode.ConnectionClosed) throw httpUtf8Failure;
				let failure;
				if (cause instanceof IdaHttpJsonError) failure = new Error(cause.message, { cause });
				else {
					const message = cause instanceof Error ? cause.message : "Unknown IDA MCP transport failure";
					const body = cause instanceof SdkHttpError ? cause.data.text : undefined;
					const prefix = "Error POSTing to endpoint: ";
					const ownedPostBody = cause instanceof SdkHttpError && cause.code === SdkErrorCode.ClientHttpNotImplemented && typeof body === "string" && message === prefix + body;
					const safeMessage = ownedPostBody ? redactor.message(prefix, body) : redactor.blocks([message]);
					failure = new Error(safeMessage, { cause: retainedTransportCause(cause, safeMessage) });
				}
				const capturedOutput = capturedTransportOutput();
				if (cause instanceof SdkError && cause.code === SdkErrorCode.RequestTimeout) throw new AnalysisTimeoutError(operation, requestTimeoutMs, {
					cause: failure,
					capturedOutput,
					...idaRegistrationTimeoutGuidance(requestTimeoutMs, "request", config.timeoutMs)
				});
				if (bufferLimit !== null) throw new AnalysisResourceConstraintError(operation, "transport", `Upstream IDA MCP reply exceeded the ${bufferLimit[1]}-byte transport limit; no partial Evidence was returned.`, { max_response_bytes: Number(bufferLimit[1]) }, {
					cause,
					capturedOutput
				});
				if (stderrBytes === 0) throw failure;
				throw new ProviderAdapterError("ida", "transport", {
					cause: failure,
					diagnostics: { reason: failure.message },
					capturedOutput
				});
			};
			const transport = "command" in config ? new StdioClientTransport({
				command: config.command,
				args: config.args,
				env: {
					...Object.fromEntries(DEFAULT_INHERITED_ENV_VARS.map((key) => [key, ""])),
					...Object.fromEntries(Object.entries(snapshotEnvironment(environment)).filter((entry) => entry[1] !== undefined)),
					IDA_MCP_MAX_WORKERS: "1",
					...snapshotEnvironment(config.env)
				},
				stderr: "pipe",
				maxBufferSize: IDA_STDIO_MAX_MESSAGE_BYTES
			}) : new StreamableHTTPClientTransport(new URL(config.url), {
				requestInit: {
					headers: config.headers,
					redirect: "error"
				},
				fetch: diagnosticFetch(redactor, (failure) => {
					httpUtf8Failure ??= failure;
					void transport.close().catch(() => undefined);
				})
			});
			if (transport instanceof StdioClientTransport) transport.stderr?.on("data", (chunk) => {
				stderrBytes += chunk.length;
				const combined = Buffer.concat([stderr, chunk]);
				stderr = Buffer.from(combined.subarray(Math.max(0, combined.length - 16384)));
			});
			return {
				async connect() {
					await client.connect(transport, { timeout: config.timeoutMs }).catch((cause) => transportFailure(cause, "ida_mcp_connect"));
					const catalog = await client.listTools(undefined, { timeout: config.timeoutMs }).catch((cause) => transportFailure(cause, "ida_mcp_catalog"));
					return catalog.tools.map(({ name }) => name);
				},
				async call(name, args, options) {
					const requestTimeoutMs = Math.min(config.timeoutMs, options?.timeoutMs ?? config.timeoutMs);
					return decodeIdaToolResult(await requestWithCallerSignal(name, options?.signal, (signal) => client.callTool({
						name,
						arguments: args
					}, {
						timeout: requestTimeoutMs,
						...signal === undefined ? {} : { signal }
					})).catch((cause) => {
						if (cause instanceof AnalysisCancelledError) throw cause;
						return transportFailure(cause, name, requestTimeoutMs);
					}), config.protocol, redactor);
				},
				async readResource(uri, options) {
					const response = await requestWithCallerSignal("ida_mcp_read_resource", options?.signal, (signal) => client.readResource({ uri }, {
						timeout: config.timeoutMs,
						...signal === undefined ? {} : { signal }
					})).catch((cause) => {
						if (cause instanceof AnalysisCancelledError) throw cause;
						return transportFailure(cause, "ida_mcp_read_resource");
					});
					return decodeIdaJsonResource(uri, response);
				},
				serverInfo: () => jsonValueSchema.parse(client.getServerVersion() ?? null),
				close: () => client.close().catch(transportFailure),
				detach() {
					if (!(transport instanceof StdioClientTransport)) return;
					const child = Reflect.get(transport, "_process");
					if (!(child instanceof ChildProcess)) return;
					child.unref();
					for (const stream of [
						child.stdin,
						child.stdout,
						child.stderr
					]) if (stream instanceof Socket) stream.unref();
				}
			};
		};
		decodeIdaJsonResource = (uri, response) => {
			const resource = z.object({ contents: z.array(z.object({
				uri: z.literal(uri),
				mimeType: z.string().refine((value) => {
					try {
						return new MIMEType(value).essence === "application/json";
					} catch {
						return false;
					}
				}, "Expected a JSON resource media type").optional(),
				text: z.string()
			})).length(1) }).parse(response);
			return parseIdaJsonText(resource.contents[0].text);
		};
	})))();
}

//#endregion
//#region dist/ida/IdaProviderCapabilities.js
var IDA_PROVIDER_IDENTITY, IDA_OPERATIONS, HEADLESS_ONLY_OPERATIONS, idaProfileAdmits, idaOperationUnavailableReason, IDA_LIMITATIONS, IDA_NATIVE_STRING_LIMITATION, ATTACHED_GUI_NAVIGATION_OPERATIONS, idaCapabilities;
function init_IdaProviderCapabilities() {
	return (init_IdaProviderCapabilities = __esmMin((() => {
		init_RegexMatcher();
		IDA_PROVIDER_IDENTITY = Object.freeze({
			id: "ida",
			name: "IDA MCP adapter",
			version: "1"
		});
		IDA_OPERATIONS = Object.freeze([
			"list_procedures",
			"search_procedures",
			"list_strings",
			"search_strings",
			"procedure_address",
			"procedure_pseudo_code",
			"procedure_assembly",
			"procedure_callers",
			"procedure_callees",
			"read_function_instructions",
			"xrefs",
			"analyze_function",
			"resolve_containing_procedure",
			"list_documents"
		]);
		HEADLESS_ONLY_OPERATIONS = new Set(["resolve_containing_procedure"]);
		idaProfileAdmits = (operation, profile) => profile.mode === "headless" || !HEADLESS_ONLY_OPERATIONS.has(operation);
		idaOperationUnavailableReason = (operation, profile) => {
			if (!idaProfileAdmits(operation, profile)) return "This operation is available for the modern headless profile only.";
			if (operation === "procedure_callers" && profile.protocol !== "legacy") return profile.protocol === "native" ? "The native upstream profile reports code references without proving direct call edges." : "The modern upstream profile reports code references without proving direct call edges.";
			return undefined;
		};
		IDA_LIMITATIONS = Object.freeze([
			"Provider version identifies the REA IDA adapter. IDA engine and upstream distribution versions are unknown unless separately observed; MCP serverInfo is reported independently.",
			"Results describe the current IDA analysis database. Input identity does not prove an unmodified database; patches, annotations, analysis completeness, and database revision remain unknown.",
			"Live results are never replayed from analysis snapshots. Target checks before and after a request do not provide an atomic lock against external GUI changes.",
			"Caller cancellation drains the in-flight MCP request before cleanup; it does not prove that IDA engine work was interrupted.",
			"Headless workers are released through the upstream database lifecycle. Abrupt termination of REA, its proxy, or the supervisor cannot prove worker cleanup; inspect upstream inventory after an interrupted process.",
			"Complete function body ranges, typed references, unresolved indirect calls, referenced data, and basic blocks are unavailable in this adapter. Empty unsupported dossier facets are unknown, not observed absence."
		]);
		IDA_NATIVE_STRING_LIMITATION = "Native string observations use upstream C-string rendering; other string representations remain unknown.";
		ATTACHED_GUI_NAVIGATION_OPERATIONS = new Set([
			"procedure_pseudo_code",
			"procedure_assembly",
			"read_function_instructions",
			"analyze_function"
		]);
		idaCapabilities = (profile, stdio, regexLimitation = REGEX_MATCHING_LIMITATION) => IDA_OPERATIONS.filter((operation) => idaProfileAdmits(operation, profile)).map((operation) => {
			const reason = idaOperationUnavailableReason(operation, profile);
			return {
				provider: IDA_PROVIDER_IDENTITY,
				operation,
				...reason === undefined ? {
					available: true,
					reason: null
				} : {
					available: false,
					reason
				},
				cachePolicy: "live",
				effects: {
					mutatesArtifact: false,
					launchesProcess: stdio || profile.mode === "headless",
					mayShowUi: profile.mode === "attached" && (profile.protocol === "native" ? operation === "procedure_pseudo_code" || operation === "analyze_function" : ATTACHED_GUI_NAVIGATION_OPERATIONS.has(operation)),
					mayAccessNetwork: true,
					mayWriteFilesystem: stdio || profile.mode === "headless",
					changesPermissions: false,
					requiresRoot: false
				},
				limitations: [
					...IDA_LIMITATIONS,
					...profile.protocol === "native" && (operation === "list_strings" || operation === "search_strings") ? [IDA_NATIVE_STRING_LIMITATION] : [],
					...operation === "search_procedures" || operation === "search_strings" ? [regexLimitation] : []
				]
			};
		});
	})))();
}

//#endregion
//#region dist/ida/IdaProtocolValues.js
var idaAddressSchema, idaFunctionSchema, legacyMetadataSchema, busyHealthSchema, modernHealthSchema, cursorSchema, nextPageOffset, nextOffset, legacyPageSchema, modernPageSchema, modernLookupRowSchema, modernLookupBatchSchema, modernLookupSchema, instructionSchema, disassemblySchema, modernDisassemblySchema, modernDecompileSchema, legacyStringSchema, idaStringsPageSchema, legacyXrefsSchema, modernXrefsSchema, modernCalleesSchema, modernCallGraphSchema, legacyCalleesSchema, openDatabaseSchema, rejectedOpenDatabaseSchema, databaseListSchema, closeDatabaseSchema, absentDatabaseCloseSchema, hexCoordinate, surveySegmentsSchema;
function init_IdaProtocolValues() {
	return (init_IdaProtocolValues = __esmMin((() => {
		init_jsonValue();
		init_analysisErrorCore();
		idaAddressSchema = z.string().regex(/^(?:0x)?[0-9a-f]+$/iu).transform((value) => `0x${BigInt(value.startsWith("0x") || value.startsWith("0X") ? value : `0x${value}`).toString(16)}`);
		idaFunctionSchema = z.union([z.object({
			address: idaAddressSchema,
			name: z.string().min(1)
		}), z.object({
			addr: idaAddressSchema,
			name: z.string().min(1)
		}).transform(({ addr, ...rest }) => ({
			address: addr,
			...rest
		}))]);
		legacyMetadataSchema = z.object({
			path: z.string().min(1),
			module: z.string(),
			sha256: z.string().regex(/^[0-9a-f]{64}$/iu),
			base: idaAddressSchema
		}).passthrough();
		busyHealthSchema = z.object({
			status: z.literal("busy"),
			busy_tool: z.string().optional()
		}).passthrough();
		modernHealthSchema = z.object({
			status: z.literal("ok"),
			input_path: z.string().min(1),
			idb_path: z.string().nullable(),
			imagebase: idaAddressSchema,
			auto_analysis_ready: z.boolean().nullable(),
			module: z.string()
		}).passthrough();
		cursorSchema = z.union([z.object({ next: z.int().nonnegative() }), z.object({ done: z.literal(true) })]);
		nextPageOffset = (next, current) => {
			if (next !== null && next <= current) throw new AnalysisProtocolError("IDA MCP pagination did not advance its offset.");
			return next;
		};
		nextOffset = (cursor, current) => nextPageOffset("done" in cursor ? null : cursor.next, current);
		legacyPageSchema = z.object({
			data: z.array(jsonValueSchema),
			next_offset: z.int().nonnegative().nullable()
		});
		modernPageSchema = z.array(legacyPageSchema).length(1);
		modernLookupRowSchema = z.object({
			query: z.string(),
			fn: idaFunctionSchema.nullable(),
			error: z.string().nullable()
		});
		modernLookupBatchSchema = z.array(modernLookupRowSchema);
		modernLookupSchema = modernLookupBatchSchema.length(1);
		instructionSchema = z.union([z.object({
			address: idaAddressSchema,
			instruction: z.string(),
			comments: z.array(z.string()).nullish()
		}), z.object({
			addr: idaAddressSchema,
			instruction: z.string(),
			comments: z.array(z.string()).nullish()
		}).transform(({ addr, ...rest }) => ({
			address: addr,
			...rest
		}))]);
		disassemblySchema = z.object({
			name: z.string(),
			start_ea: idaAddressSchema,
			lines: z.array(instructionSchema),
			return_type: z.string().nullish(),
			arguments: z.array(z.object({
				name: z.string(),
				type: z.string()
			})).nullish()
		});
		modernDisassemblySchema = z.object({
			asm: disassemblySchema.nullable(),
			error: z.string().optional(),
			cursor: cursorSchema
		});
		modernDecompileSchema = z.object({
			code: z.string().nullable(),
			error: z.string().optional(),
			cursor: cursorSchema,
			line_count: z.int().nonnegative().optional(),
			total_lines: z.int().nonnegative().optional()
		});
		legacyStringSchema = z.object({
			address: idaAddressSchema,
			string: z.string(),
			length: z.int().nonnegative()
		});
		idaStringsPageSchema = z.object({
			matches: z.array(z.object({
				addr: idaAddressSchema,
				string: z.string()
			})),
			cursor: cursorSchema,
			error: z.string().nullish()
		});
		legacyXrefsSchema = z.array(z.object({
			address: idaAddressSchema,
			type: z.string(),
			function: idaFunctionSchema.nullable()
		}));
		modernXrefsSchema = z.array(z.object({
			xrefs: z.array(z.object({
				addr: idaAddressSchema,
				type: z.string(),
				fn: idaFunctionSchema.nullable()
			})).nullable(),
			error: z.string().optional(),
			more: z.boolean().optional()
		})).length(1);
		modernCalleesSchema = z.array(z.object({
			callees: z.array(z.object({
				addr: idaAddressSchema,
				name: z.string(),
				type: z.enum(["internal", "external"])
			})).nullable(),
			error: z.string().optional(),
			more: z.boolean().optional()
		})).length(1);
		modernCallGraphSchema = z.array(z.object({
			root: z.string(),
			error: z.string().optional(),
			nodes: z.array(z.object({
				addr: idaAddressSchema,
				name: z.string().nullable()
			})),
			edges: z.array(z.object({
				from: idaAddressSchema,
				to: idaAddressSchema,
				type: z.string()
			})),
			truncated: z.boolean().optional(),
			limit_reason: z.string().nullable().optional(),
			max_edges_per_func: z.int().positive().optional(),
			per_func_capped: z.boolean().optional()
		}).passthrough()).length(1);
		legacyCalleesSchema = z.array(z.object({
			address: idaAddressSchema,
			name: z.string()
		}).passthrough());
		openDatabaseSchema = z.object({
			success: z.literal(true),
			session: z.object({
				session_id: z.string().min(1),
				input_path: z.string().min(1)
			}).passthrough()
		}).passthrough();
		rejectedOpenDatabaseSchema = z.object({
			error: z.string().min(1),
			success: z.never().optional()
		}).passthrough();
		databaseListSchema = z.object({ sessions: z.array(z.object({
			session_id: z.string(),
			input_path: z.string(),
			owned: z.boolean(),
			backend: z.enum(["worker", "gui"]),
			is_active: z.boolean()
		}).passthrough()) }).passthrough();
		closeDatabaseSchema = z.object({
			success: z.literal(true),
			session_id: z.string(),
			saved: z.boolean().nullable().optional(),
			owned: z.boolean(),
			backend: z.enum(["worker", "gui"])
		}).passthrough();
		absentDatabaseCloseSchema = (sessionId) => z.object({ error: z.literal(`Session not found: ${sessionId}`) }).passthrough();
		hexCoordinate = z.string().regex(/^0x[0-9a-f]+$/iu).pipe(z.transform((value) => BigInt(value)));
		surveySegmentsSchema = z.object({
			statistics: z.object({ total_segments: z.int().nonnegative().optional() }).passthrough().optional(),
			segments: z.array(z.object({
				start: hexCoordinate,
				end: hexCoordinate,
				size: hexCoordinate.optional()
			}).passthrough()).min(1)
		}).passthrough().superRefine(({ statistics, segments }, context) => {
			if (statistics?.total_segments !== undefined && statistics.total_segments !== segments.length) context.addIssue({
				code: "custom",
				message: "survey segment count disagrees with its statistics"
			});
			for (const { start, end, size } of segments) {
				if (typeof start !== "bigint" || typeof end !== "bigint") continue;
				if (start >= end || size !== undefined && size !== end - start) context.addIssue({
					code: "custom",
					message: "survey segment bounds are reversed or inconsistent"
				});
			}
		});
	})))();
}

//#endregion
//#region dist/ida/IdaNativeProtocol.js
var nativeAssemblySchema, nativeDisassemblySchema, nativeDecompileSchema, nativeErrorSchema, nativeCalleesSchema, nativeXrefsSchema, nativeLiteralSearchPattern, nativeTools;
function init_IdaNativeProtocol() {
	return (init_IdaNativeProtocol = __esmMin((() => {
		init_analysisErrorCore();
		init_IdaProtocolValues();
		nativeAssemblySchema = disassemblySchema.omit({ lines: true }).extend({ lines: z.string() }).transform((asm) => {
			const [header, ...body] = asm.lines.split("\n");
			const match = header?.match(/^(.+) \((.*) @ (0x[0-9a-f]+)\):$/iu);
			if (match?.[1] !== asm.name || idaAddressSchema.parse(match?.[3]) !== asm.start_ea) throw new AnalysisProtocolError("Native IDA assembly header contradicts its function identity.");
			return {
				...asm,
				lines: body.map((line) => {
					const item = line.match(/^([0-9a-f]+)  (.*)$/iu);
					if (item === null) throw new AnalysisProtocolError("Native IDA returned an unsupported assembly line.");
					return {
						address: idaAddressSchema.parse(item[1]),
						instruction: item[2] ?? ""
					};
				})
			};
		});
		nativeDisassemblySchema = z.object({
			asm: nativeAssemblySchema.nullable(),
			error: z.string().optional(),
			cursor: cursorSchema
		});
		nativeDecompileSchema = z.object({
			addr: idaAddressSchema,
			ok: z.boolean(),
			pseudocode: z.string().min(1).optional(),
			lines: z.int().nonnegative().optional(),
			error: z.string().optional()
		});
		nativeErrorSchema = z.string().nullish().transform((value) => value ?? undefined);
		nativeCalleesSchema = z.array(modernCalleesSchema.element.extend({ error: nativeErrorSchema }).transform((page) => {
			if (page.error === undefined && page.callees !== null && page.more === undefined) throw new AnalysisProtocolError("Native IDA callees omitted an explicit truncation marker.");
			return page;
		})).length(1);
		nativeXrefsSchema = z.array(modernXrefsSchema.element.extend({ error: nativeErrorSchema })).length(1);
		nativeLiteralSearchPattern = (pattern, caseSensitive) => {
			if (/[\uD800-\uDFFF]/u.test(pattern)) return undefined;
			if (!caseSensitive && /[\u0080-\u{10ffff}]/u.test(pattern)) return undefined;
			let literal = (caseSensitive ? pattern : pattern.toLowerCase()).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
			if (!caseSensitive) literal = literal.replace(/[a-z]/gu, (char) => `[${char}${char.toUpperCase()}]`);
			return caseSensitive ? literal : `(?:${literal})|[\\x80-\\xff]`;
		};
		nativeTools = [
			"list_funcs",
			"lookup_funcs",
			"find_regex",
			"decompile",
			"disasm",
			"callees",
			"xrefs_to"
		];
	})))();
}

//#endregion
//#region dist/ida/IdaBusyHealth.js
var BUSY_HEALTH_RETRY_MS, BUSY_TOOL_NAME, monotonicClock, busyToolName, isBusyStatus, readSettledHealth, busyTimeout;
function init_IdaBusyHealth() {
	return (init_IdaBusyHealth = __esmMin((() => {
		init_analysisErrorCore();
		init_IdaConfiguration();
		init_IdaProtocolValues();
		BUSY_HEALTH_RETRY_MS = 100;
		BUSY_TOOL_NAME = /^[A-Za-z0-9_.:-]{1,64}$/u;
		monotonicClock = {
			now: () => performance.now(),
			delay: (ms, signal) => setTimeout$1(ms, undefined, { signal })
		};
		busyToolName = (tool) => tool !== undefined && BUSY_TOOL_NAME.test(tool) ? tool : "unknown";
		isBusyStatus = (raw) => typeof raw === "object" && raw !== null && !Array.isArray(raw) && raw["status"] === "busy";
		readSettledHealth = async (connection, { database, timeoutMs, signal, clock = monotonicClock }) => {
			const started = clock.now();
			const remaining = () => timeoutMs - (clock.now() - started);
			let lastBusy;
			for (;;) {
				if (signal?.aborted) throw new AnalysisCancelledError("server_health", { cause: signal.reason });
				const budgetMs = remaining();
				if (budgetMs <= 0) throw lastBusy === undefined ? new AnalysisTimeoutError("server_health", timeoutMs, { ...idaRegistrationTimeoutGuidance(timeoutMs, "readiness") }) : busyTimeout(lastBusy, timeoutMs);
				const requestTimeoutMs = Math.min(timeoutMs, Math.ceil(budgetMs));
				let raw;
				try {
					raw = await connection.call("server_health", { database }, {
						timeoutMs: requestTimeoutMs,
						signal
					});
				} catch (cause) {
					if (lastBusy !== undefined && cause instanceof AnalysisTimeoutError && cause.timeoutMs === requestTimeoutMs && requestTimeoutMs < timeoutMs) {
						throw busyTimeout(lastBusy, timeoutMs, cause);
					}
					throw cause;
				}
				const busy = busyHealthSchema.safeParse(raw);
				if (!busy.success) {
					if (isBusyStatus(raw)) throw busy.error;
					return raw;
				}
				const observedBusy = {
					raw,
					tool: busyToolName(busy.data.busy_tool)
				};
				lastBusy = observedBusy;
				const expired = () => busyTimeout(observedBusy, timeoutMs);
				if (remaining() <= 0) throw expired();
				try {
					await clock.delay(Math.min(BUSY_HEALTH_RETRY_MS, remaining()), signal);
				} catch (cause) {
					if (signal?.aborted && cause instanceof Error && cause.name === "AbortError") throw new AnalysisCancelledError("server_health", { cause: signal.reason });
					throw cause;
				}
				if (signal?.aborted) throw new AnalysisCancelledError("server_health", { cause: signal.reason });
				if (remaining() <= 0) throw expired();
			}
		};
		busyTimeout = (lastBusy, timeoutMs, requestFailure) => {
			const guidance = idaRegistrationTimeoutGuidance(timeoutMs, "readiness");
			return new AnalysisTimeoutError("server_health", timeoutMs, {
				cause: lastBusy.raw,
				...guidance,
				userMessage: `${guidance.userMessage} The last reported busy tool was ${lastBusy.tool}.`,
				diagnostics: {
					busy_tool: lastBusy.tool,
					...requestFailure === undefined ? {} : {
						health_request_operation: requestFailure.operation,
						health_request_timeout_ms: requestFailure.timeoutMs
					}
				},
				...requestFailure === undefined ? {} : { capturedOutput: requestFailure.capturedOutput }
			});
		};
	})))();
}

//#endregion
//#region dist/ida/IdaCallGraph.js
var UNRECOGNIZED_CALLEE_LIMITATION, TRUNCATED_LIMITATION, POSSIBLY_TRUNCATED_LIMITATION, expectedReadFailure, errorReason, X86_FAMILIES, isX86OnlyTarget, unavailableCallGraph, readCallGraphCallees;
function init_IdaCallGraph() {
	return (init_IdaCallGraph = __esmMin((() => {
		init_analysisErrorCore();
		init_IdaProtocolValues();
		UNRECOGNIZED_CALLEE_LIMITATION = "This relationship read does not establish calls to targets IDA does not recognize as functions; imports and other non-function call targets remain unknown.";
		TRUNCATED_LIMITATION = "Upstream callgraph was truncated; additional callees remain unknown.";
		POSSIBLY_TRUNCATED_LIMITATION = "Upstream callgraph may be truncated; additional callees may remain unknown.";
		expectedReadFailure = (cause) => cause instanceof AnalysisProtocolError || cause instanceof AnalysisOutputError || cause instanceof ZodError;
		errorReason = (cause) => cause instanceof Error ? cause.message : "Unknown upstream read failure";
		X86_FAMILIES = new Set(["x86", "x86_64"]);
		isX86OnlyTarget = (target) => target.kind === "executable" && !(target.format === "pe" && target.managed) && X86_FAMILIES.has(target.architecture) && target.availableArchitectures.every((family) => X86_FAMILIES.has(family));
		unavailableCallGraph = (reason) => ({
			callees: [],
			limitations: [UNRECOGNIZED_CALLEE_LIMITATION, `Upstream callgraph was unavailable (${reason}); callee edges remain unknown.`],
			coverage: {
				status: "unknown",
				reason: `Upstream callgraph was unavailable (${reason}); callee edges remain unknown.`,
				diagnostics: [UNRECOGNIZED_CALLEE_LIMITATION]
			}
		});
		readCallGraphCallees = async (call, address) => {
			const raw = await call("callgraph", {
				roots: [address],
				max_depth: 0
			});
			const parsed = modernCallGraphSchema.safeParse(raw);
			const row = parsed.success ? parsed.data[0] : undefined;
			if (row === undefined) throw new AnalysisProtocolError("IDA callgraph reply was unreadable.");
			if (row.error !== undefined) throw new AnalysisProtocolError(`IDA callgraph failed: ${row.error}`);
			const rootAddress = idaAddressSchema.safeParse(row.root);
			if (!rootAddress.success || rootAddress.data !== address) throw new AnalysisProtocolError(`IDA callgraph answered for a different root than ${address}.`);
			const edges = row.edges.filter(({ type, from }) => type === "call" && from === address);
			const targets = [...new Set(edges.map(({ to }) => to))].sort((left, right) => BigInt(left) < BigInt(right) ? -1 : BigInt(left) > BigInt(right) ? 1 : 0);
			const limitations = [UNRECOGNIZED_CALLEE_LIMITATION];
			const diagnostics = [UNRECOGNIZED_CALLEE_LIMITATION];
			const coverageLimitations = [];
			const truncated = row.truncated === true || row.per_func_capped === true || (row.limit_reason ?? null) !== null;
			const saturated = row.max_edges_per_func !== undefined && edges.length >= row.max_edges_per_func;
			if (truncated) {
				limitations.push(TRUNCATED_LIMITATION);
				coverageLimitations.push(TRUNCATED_LIMITATION);
			} else if (saturated) {
				limitations.push(POSSIBLY_TRUNCATED_LIMITATION);
				coverageLimitations.push(POSSIBLY_TRUNCATED_LIMITATION);
			}
			const names = new Map();
			if (targets.length > 0) {
				try {
					const raw = await call("lookup_funcs", { queries: targets });
					const parsed = modernLookupBatchSchema.safeParse(raw);
					if (!parsed.success) {
						const limitation = "IDA observed callee addresses but returned an unreadable name lookup result; the addresses are retained.";
						limitations.push(limitation);
						diagnostics.push(limitation);
					} else {
						const rows = new Map();
						for (const item of parsed.data) {
							const query = idaAddressSchema.safeParse(item.query);
							if (!query.success || !targets.includes(query.data)) continue;
							rows.set(query.data, rows.has(query.data) ? null : item);
						}
						for (const target of targets) {
							const item = rows.get(target);
							if (item?.fn?.address === target && item.error === null) names.set(target, item.fn.name);
							else {
								const limitation = `IDA observed callee address ${target} but could not resolve its name${item?.error == null ? "" : `: ${item.error}`}; the address is retained.`;
								limitations.push(limitation);
								diagnostics.push(limitation);
							}
						}
					}
				} catch (cause) {
					if (cause instanceof AnalysisCancelledError) throw cause;
					if (!expectedReadFailure(cause)) throw cause;
					const limitation = `IDA observed callee addresses but the name lookup failed (${errorReason(cause)}); the addresses are retained.`;
					limitations.push(limitation);
					diagnostics.push(limitation);
				}
			}
			return {
				callees: targets.map((to) => {
					return {
						address: to,
						name: names.get(to) ?? to
					};
				}),
				limitations,
				coverage: {
					...coverageLimitations.length === 0 ? { status: "complete" } : {
						status: "partial",
						limitations: coverageLimitations
					},
					diagnostics
				}
			};
		};
	})))();
}

//#endregion
//#region dist/ida/IdaOperationRunner.js
var unknownBody, identity, MISSING_PROCEDURE_ANSWERS, lines, IdaOperationRunner;
function init_IdaOperationRunner() {
	return (init_IdaOperationRunner = __esmMin((() => {
		init_IdaNativeProtocol();
		init_analysisSearch();
		init_RegexMatcher();
		init_analysisErrorCore();
		init_functionDossier();
		init_functionCallCoverage();
		init_IdaCallGraph();
		init_IdaProviderCapabilities();
		init_IdaProtocolValues();
		unknownBody = {
			available: false,
			reason: "IDA MCP does not report complete function body ranges."
		};
		identity = (fn) => ({
			address: fn.address,
			name: fn.name,
			symbol: null,
			classification: null,
			body: unknownBody
		});
		MISSING_PROCEDURE_ANSWERS = new Set(["Not found", "Not a function"]);
		lines = (asm) => asm.lines.map(({ address, instruction }) => `${address}: ${instruction}`);
		IdaOperationRunner = class {
			connection;
			protocol;
			database;
			options;
			raw = [];
			locations = [];
			limitations = [];
			relationshipCoverage;
			/** The upstream cap flag of the last `xrefs_to` read, when the producer reported one. */
			referencesTruncated;
			constructor(connection, protocol, database, options = {}) {
				this.connection = connection;
				this.protocol = protocol;
				this.database = database;
				this.options = options;
			}
			async call(tool, args) {
				if (this.options.signal?.aborted) throw new AnalysisCancelledError(tool, { cause: this.options.signal.reason });
				const scoped = this.database === undefined ? args : {
					...args,
					database: this.database
				};
				const result = await this.connection.call(tool, scoped, { signal: this.options.signal });
				this.raw.push({
					tool,
					arguments: scoped,
					result
				});
				if (this.options.signal?.aborted) throw new AnalysisCancelledError(tool, { cause: this.options.signal.reason });
				return result;
			}
			async functions() {
				const result = [];
				let offset = 0;
				while (offset !== null) {
					const current = offset;
					const value = this.protocol === "legacy" ? legacyPageSchema.parse(await this.call("list_functions", {
						offset,
						count: 100
					})) : modernPageSchema.parse(await this.call("list_funcs", { queries: {
						offset,
						count: 100
					} }))[0];
					if (value === undefined) throw new AnalysisProtocolError("IDA MCP omitted its function page.");
					result.push(...value.data.map((fn) => idaFunctionSchema.parse(fn)));
					offset = nextPageOffset(value.next_offset, current);
				}
				return result;
			}
			/**
			* Resolves a procedure. When `requestedBy` names the caller's operation, an
			* upstream "not found" or "not a function" answer is reported as invalid
			* input; every other failed lookup stays a producer fault. `run()` passes
			* `requestedBy` only for caller-supplied selectors. Provider-derived
			* selectors, such as the addresses composed workflows revisit, and the
			* callee resolution inside `relationships()` pass none, because those
			* addresses were reported by IDA itself.
			*/
			async resolve(query, requestedBy) {
				if (query.startsWith("file-offset:")) throw new AnalysisInputError(requestedBy ?? "procedure_address", undefined, [{
					path: ["procedure"],
					reason: "invalid_value",
					message: "IDA does not support file-offset: procedure selectors. Select Ghidra for source-file coordinates or supply an IDA analysis address or exact procedure name."
				}]);
				if (this.protocol !== "legacy") {
					const item = modernLookupSchema.parse(await this.call("lookup_funcs", { queries: [query] }))[0];
					return this.lookupFunction(query, item, requestedBy);
				}
				const address = idaAddressSchema.safeParse(/^0x/iu.test(query) ? query : undefined);
				const found = idaFunctionSchema.parse(await this.call(address.success ? "get_function_by_address" : "get_function_by_name", address.success ? { address: address.data } : { name: query }));
				const entry = idaFunctionSchema.parse(await this.call("get_function_by_name", { name: found.name }));
				if (entry.name !== found.name) throw new AnalysisProtocolError("IDA function identity changed during lookup.");
				return entry;
			}
			/** Parse one lookup row: a function, an expected "missing" answer, or a producer failure. */
			lookupOutcome(query, item) {
				if (item?.query !== query) throw new AnalysisProtocolError(`IDA function lookup answered for a different query than ${JSON.stringify(query)}.`);
				if (item.fn === null && item.error !== null && MISSING_PROCEDURE_ANSWERS.has(item.error)) return { missing: item.error };
				if (item.fn === null || item.error !== null) throw new AnalysisProtocolError(`IDA function lookup failed for ${query}: ${item.error ?? "missing function"}`);
				return { fn: item.fn };
			}
			lookupFunction(query, item, requestedBy) {
				const outcome = this.lookupOutcome(query, item);
				if ("fn" in outcome) return outcome.fn;
				if (requestedBy === undefined) throw new AnalysisProtocolError(`IDA function lookup failed for ${query}: ${outcome.missing}`);
				throw new AnalysisInputError(requestedBy, { cause: new AnalysisProtocolError(`IDA function lookup failed for ${query}: ${outcome.missing}`) }, [{
					path: [],
					reason: "invalid_value",
					message: `IDA could not resolve procedure ${JSON.stringify(query)}: ${outcome.missing}.`
				}]);
			}
			/** The containing function of an address, or why none contains it. */
			async containingProcedure(address) {
				const item = modernLookupSchema.parse(await this.call("lookup_funcs", { queries: [address] }))[0];
				const outcome = this.lookupOutcome(address, item);
				if ("fn" in outcome) return {
					query_address: address,
					found: true,
					procedure: identity(outcome.fn)
				};
				return {
					query_address: address,
					found: false,
					procedure: null,
					reason: await this.addressInSegment(address) ? "not_in_procedure" : "outside_segments"
				};
			}
			/** Segment membership from the database-scoped minimal survey; a missing fact is a failure. */
			async addressInSegment(address) {
				if (this.options.surveyAvailable === false) throw new AnalysisProtocolError("The upstream server does not advertise survey_binary, so segment membership cannot be established.");
				const { segments } = surveySegmentsSchema.parse(await this.call("survey_binary", { detail_level: "minimal" }));
				const value = BigInt(address);
				return segments.some(({ start, end }) => start <= value && value < end);
			}
			/** True only for modern callee reads on targets not proven x86-only; x86 reads never reach the graph code. */
			readsCallGraph(direction) {
				return this.protocol === "modern" && direction === "callees" && this.options.x86Only === false;
			}
			/** Add processor-neutral function callees on targets where upstream `callees` is unsound. */
			async addCallGraphCallees(fn, result) {
				const graph = this.options.callGraphAvailable === false ? unavailableCallGraph("the upstream server does not advertise it") : await readCallGraphCallees((tool, args) => this.call(tool, args), fn.address);
				this.limitations.push(...graph.limitations);
				for (const callee of graph.callees) if (!result.has(callee.address)) result.set(callee.address, identity(callee));
				return graph.coverage;
			}
			async strings(nativePattern) {
				if (this.protocol === "native") this.limitations.push(IDA_NATIVE_STRING_LIMITATION);
				const result = [];
				let offset = 0;
				while (offset !== null) {
					const current = offset;
					if (this.protocol === "legacy") {
						const page = legacyPageSchema.parse(await this.call("list_strings", {
							offset,
							count: 0
						}));
						for (const item of page.data) {
							const s = legacyStringSchema.parse(item);
							result.push({
								address: s.address,
								value: s.string
							});
						}
						offset = nextPageOffset(page.next_offset, current);
					} else {
						const page = idaStringsPageSchema.parse(await this.call("find_regex", {
							pattern: this.protocol === "native" ? nativePattern ?? "[\\s\\S]*" : "(?s).*",
							offset,
							limit: 100
						}));
						if (page.error !== undefined && page.error !== null) throw new AnalysisProtocolError(`${this.protocol === "native" ? "Native IDA" : "IDA"} string search failed: ${page.error}`);
						result.push(...page.matches.map((s) => ({
							address: s.addr,
							value: s.string
						})));
						offset = nextOffset(page.cursor, current);
					}
				}
				return result;
			}
			async assembly(fn) {
				if (this.protocol === "legacy") {
					const result = disassemblySchema.parse(await this.call("disassemble_function", { start_address: fn.address }));
					this.verifyAssembly(fn, result);
					return result;
				}
				let result;
				let offset = 0;
				while (offset !== null) {
					const page = (this.protocol === "native" ? nativeDisassemblySchema : modernDisassemblySchema).parse(await this.call("disasm", {
						addr: fn.address,
						offset,
						max_instructions: 100
					}));
					if (page.asm === null || page.error !== undefined) throw new AnalysisProtocolError(`IDA disassembly failed: ${page.error ?? "missing assembly"}`);
					this.verifyAssembly(fn, page.asm);
					if (result === undefined) result = page.asm;
					else result.lines.push(...page.asm.lines);
					offset = nextOffset(page.cursor, offset);
				}
				if (result === undefined) throw new AnalysisProtocolError("IDA omitted assembly.");
				return result;
			}
			verifyAssembly(fn, asm) {
				if (asm.start_ea !== fn.address || asm.name !== fn.name) throw new AnalysisProtocolError("IDA disassembly identifies a different function than the resolved entry.");
			}
			async pseudocode(fn) {
				if (this.protocol === "legacy") return z.string().nullable().parse(await this.call("decompile_function", { address: fn.address }));
				if (this.protocol === "native") {
					const page = nativeDecompileSchema.parse(await this.call("decompile", { addr: fn.address }));
					if (page.addr !== fn.address) throw new AnalysisProtocolError("Native IDA pseudocode identifies a different function than the resolved entry.");
					if (!page.ok || page.error !== undefined || page.pseudocode === undefined) throw new AnalysisProtocolError(`Native IDA decompilation failed: ${page.error ?? "missing pseudocode"}`);
					this.limitations.push("Native pseudocode is rendered GUI text; the upstream viewer traversal is bounded and does not establish complete source recovery.");
					return page.pseudocode;
				}
				const result = [];
				let offset = 0;
				while (offset !== null) {
					const page = modernDecompileSchema.parse(await this.call("decompile", {
						addr: fn.address,
						offset,
						max_lines: 100
					}));
					if (page.code === null || page.error !== undefined) throw new AnalysisProtocolError(`IDA decompilation failed: ${page.error ?? "missing code"}`);
					result.push(page.code);
					offset = nextOffset(page.cursor, offset);
				}
				return result.join("\n");
			}
			async xrefs(address) {
				if (this.protocol === "legacy") return legacyXrefsSchema.parse(await this.call("get_xrefs_to", { address }));
				const page = (this.protocol === "native" ? nativeXrefsSchema : modernXrefsSchema).parse(await this.call("xrefs_to", {
					addrs: [address],
					limit: 1e3
				}))[0];
				if (page?.xrefs == null || page.error !== undefined) throw new AnalysisProtocolError(`IDA xrefs failed: ${page?.error ?? "missing references"}`);
				if (page.more !== undefined) this.referencesTruncated = page.more;
				if (page.more === true) this.limitations.push("Upstream xrefs_to capped results at 1000 references; additional references remain unknown.");
				return page.xrefs.map((xref) => ({
					address: xref.addr,
					type: xref.type,
					function: xref.fn
				}));
			}
			async relationships(fn, direction) {
				const queries = [];
				const result = new Map();
				let coverage = {
					status: "unknown",
					reason: "The legacy relationship response does not report coverage."
				};
				if (this.readsCallGraph(direction)) {
					coverage = await this.addCallGraphCallees(fn, result);
					return {
						items: [...result.values()],
						coverage,
						availability: coverage.status === "unknown" ? {
							available: false,
							reason: coverage.reason
						} : { available: true }
					};
				}
				if (this.protocol === "legacy") {
					const value = await this.call(direction === "callers" ? "get_callers" : "get_callees", { function_address: fn.address });
					const items = direction === "callers" ? z.array(idaFunctionSchema).parse(value) : legacyCalleesSchema.parse(value);
					for (const item of items) {
						if ("type" in item && item.type === "external") result.set(item.address, identity(item));
						else queries.push(item.name);
					}
				} else if (direction === "callers") {
					this.limitations.push("Upstream xrefs classify references as code or data, without proving call edges. Direct callers are unavailable in this profile.");
					return {
						items: [],
						availability: {
							available: false,
							reason: "Upstream xrefs do not establish direct caller relationships."
						},
						coverage: {
							status: "unknown",
							reason: "Upstream xrefs do not establish direct caller relationships."
						}
					};
				} else {
					const page = (this.protocol === "native" ? nativeCalleesSchema : modernCalleesSchema).parse(await this.call("callees", {
						addrs: [fn.address],
						limit: 500
					}))[0];
					if (page?.callees == null || page.error !== undefined) throw new AnalysisProtocolError(`IDA callees failed: ${page?.error ?? "missing callees"}`);
					if (page.more === true) this.limitations.push("Upstream callees capped results at 500; additional callees remain unknown.");
					coverage = page.more === true ? {
						status: "partial",
						limitations: ["Upstream callees capped results at 500; additional callees remain unknown."]
					} : page.more === false ? { status: "complete" } : {
						status: "unknown",
						reason: "Upstream callees omitted an explicit truncation marker; additional callees remain unknown."
					};
					for (const item of page.callees) {
						if ("type" in item && item.type === "external") result.set(item.addr, identity({
							address: item.addr,
							name: item.name
						}));
						else queries.push(item.addr);
					}
				}
				const querySet = new Set(queries);
				if (this.protocol !== "legacy" && querySet.size > 0) {
					const rows = modernLookupBatchSchema.parse(await this.call("lookup_funcs", { queries: [...querySet] }));
					const byQuery = new Map(rows.map((row) => [row.query, row]));
					if (rows.length !== querySet.size || byQuery.size !== rows.length || rows.some((row) => !querySet.has(row.query))) throw new AnalysisProtocolError("IDA returned an inconsistent callee lookup batch.");
					for (const query of querySet) {
						const resolved = identity(this.lookupFunction(query, byQuery.get(query)));
						result.set(resolved.address, resolved);
					}
				} else {
					for (const query of querySet) {
						const resolved = identity(await this.resolve(query));
						result.set(resolved.address, resolved);
					}
				}
				return {
					items: [...result.values()],
					coverage,
					availability: { available: true }
				};
			}
			async searchItems(operation, items, query) {
				if (query === undefined) return items;
				if (query.mode === "literal") {
					const matches = analysisSearchPredicate(query);
					return items.filter(({ value }) => matches(value));
				}
				this.limitations.push(launchRegexMatchingLimitation(this.options.regexMatchingDeadline, this.options.regexWorkerHeapRequest));
				const matched = await matchRegexValues({
					operation,
					pattern: query.pattern,
					caseSensitive: query.case_sensitive,
					values: items.map(({ value }) => value),
					deadline: this.options.regexMatchingDeadline,
					heapRequest: this.options.regexWorkerHeapRequest,
					signal: this.options.signal
				});
				if (!matched.ok) throw matched.error;
				const indices = new Set(matched.value);
				return items.filter((_, index) => indices.has(index));
			}
			async run(operation, parameters) {
				const query = operation === "search_procedures" || operation === "search_strings" ? analysisSearchQuerySchema.parse(parameters) : undefined;
				if (operation === "list_procedures" || operation === "search_procedures") {
					const items = (await this.functions()).map((fn) => ({
						address: fn.address,
						value: fn.name
					}));
					return this.searchItems(operation, items, query);
				}
				if (operation === "list_strings" || operation === "search_strings") {
					const selectedAddress = query === undefined && parameters.address !== undefined ? idaAddressSchema.parse(parameters.address) : undefined;
					const nativePattern = this.protocol === "native" && query?.mode === "literal" ? nativeLiteralSearchPattern(query.pattern, query.case_sensitive) : undefined;
					const items = await this.strings(nativePattern);
					return query !== undefined ? this.searchItems(operation, items, query) : selectedAddress === undefined ? items : items.filter(({ address }) => address === selectedAddress);
				}
				if (operation === "list_documents") {
					if (this.options.admittedDocument === undefined) throw new AnalysisProtocolError("The admitted IDA program is unknown.");
					return [this.options.admittedDocument];
				}
				if (operation === "resolve_containing_procedure") {
					const queried = idaAddressSchema.parse(parameters.address);
					this.locations.push({
						kind: "address",
						address: queried
					});
					return this.containingProcedure(queried);
				}
				if (operation === "xrefs") {
					const inspectedAddress = idaAddressSchema.parse(parameters.address);
					this.locations.push({
						kind: "address",
						address: inspectedAddress
					});
					return (await this.xrefs(inspectedAddress)).map(({ address }) => address);
				}
				const fn = await this.resolve(z.string().min(1).parse(parameters.procedure), this.options.selectorOrigin === "provider" ? undefined : operation);
				this.locations.push({
					kind: "address",
					address: fn.address
				});
				switch (operation) {
					case "procedure_address": return fn.address;
					case "procedure_pseudo_code": return this.pseudocode(fn);
					case "procedure_assembly": return lines(await this.assembly(fn)).join("\n");
					case "procedure_callers":
					case "procedure_callees": {
						if (operation === "procedure_callers" && this.protocol !== "legacy") throw new AnalysisProtocolError("This IDA MCP profile cannot distinguish direct callers from other code references.");
						const relationships = await this.relationships(fn, operation === "procedure_callers" ? "callers" : "callees");
						this.relationshipCoverage = relationships.coverage;
						return relationships.items.map(({ address }) => address);
					}
					case "read_function_instructions": return functionInstructionWindowSchema.parse({
						procedure: identity(fn),
						instructions: lines(await this.assembly(fn)),
						limitations: IDA_LIMITATIONS
					});
					case "analyze_function": return this.dossier(fn);
				}
			}
			async dossier(fn) {
				const asm = await this.assembly(fn);
				const pseudocode = await this.pseudocode(fn);
				const callers = await this.relationships(fn, "callers");
				const callees = await this.relationships(fn, "callees");
				this.relationshipCoverage = combineFunctionRelationshipCoverage(callers.coverage, callees.coverage);
				const signature = asm.return_type == null || asm.arguments == null ? null : `${asm.return_type} ${fn.name}(${asm.arguments.map((arg) => `${arg.type} ${arg.name}`).join(", ")})`;
				return functionDossierSchema.parse({
					procedure: {
						...identity(fn),
						signature,
						locals: []
					},
					pseudocode: pseudocode ?? "",
					assembly: lines(asm),
					comments: [],
					callers: callers.items,
					callees: callees.items,
					incoming_references: [],
					outgoing_references: [],
					referenced_strings: [],
					referenced_names: [],
					basic_blocks: [],
					native_api: null,
					native_value_flow: null,
					facet_availability: {
						pseudocode: pseudocode === null ? {
							available: false,
							reason: "IDA did not supply pseudocode."
						} : { available: true },
						assembly: { available: true },
						comments: {
							available: false,
							reason: "IDA adapter does not expose typed comments."
						},
						callers: callers.availability,
						callees: callees.availability,
						references: {
							available: false,
							reason: "IDA adapter does not expose typed reference edges."
						},
						strings_names: {
							available: false,
							reason: "IDA adapter does not expose function-referenced strings and names."
						},
						cfg: {
							available: false,
							reason: "IDA adapter does not expose basic blocks."
						}
					},
					limitations: [
						...IDA_LIMITATIONS,
						...this.limitations,
						"Stack frame records are not evidence of source locals. Rendered comments do not identify regular versus inline origin.",
						...pseudocode === null ? ["Pseudocode is unavailable."] : []
					]
				});
			}
		};
	})))();
}

//#endregion
//#region dist/ida/IdaInput.js
var parseIdaInput;
function init_IdaInput() {
	return (init_IdaInput = __esmMin((() => {
		init_toolContracts();
		init_analysisErrorCore();
		init_jsonValue();
		init_result();
		init_IdaProtocolValues();
		init_inputIssueProjection();
		parseIdaInput = (operation, parameters) => {
			const contract = TOOL_CONTRACTS.find(({ name }) => name === operation);
			const parsed = contract?.inputSchema.safeParse(parameters);
			if (parsed?.success !== true) return err(new AnalysisInputError(operation, { cause: parsed?.error }, parsed?.error === undefined ? [] : projectInputIssues(parsed.error.issues, parameters)));
			if (operation === "xrefs" && typeof parameters.address !== "string") return err(new AnalysisInputError(operation, undefined, [{
				path: ["address"],
				reason: "missing_argument",
				message: "IDA requires an explicit hexadecimal address."
			}]));
			if (parameters.address !== undefined && !idaAddressSchema.safeParse(parameters.address).success) return err(new AnalysisInputError(operation, undefined, [{
				path: ["address"],
				reason: "invalid_format",
				message: "IDA requires a hexadecimal address."
			}]));
			if (typeof parameters.procedure === "string" && parameters.procedure.length === 0) return err(new AnalysisInputError(operation, undefined, [{
				path: ["procedure"],
				reason: "invalid_value",
				message: "Supply a function name or address."
			}]));
			if (parameters.mode === "regex" && typeof parameters.pattern === "string") {
				try {
					new RegExp(parameters.pattern, parameters.case_sensitive === true ? "u" : "iu");
				} catch (cause) {
					return err(new AnalysisInputError(operation, { cause }, [{
						path: ["pattern"],
						reason: "invalid_format",
						message: "Supply a valid regular expression."
					}]));
				}
			}
			return ok(jsonObjectSchema.parse(parsed.data));
		};
	})))();
}

//#endregion
//#region dist/ida/IdaSessionClient.js
var legacyTools, modernTools, operationSet, isIdaOperation, wasCancelled, IdaCleanupError, isReleasedWorkerRow, IdaIdentityRefusal, IdaSessionClient;
function init_IdaSessionClient() {
	return (init_IdaSessionClient = __esmMin((() => {
		init_AbortablePromise();
		init_AnalysisProvider();
		init_analysisErrorCore();
		init_analysisErrorBase();
		init_providerAdapterError();
		init_jsonValue();
		init_result();
		init_IdaConfiguration();
		init_IdaDiagnosticRedactor();
		init_IdaNativeProtocol();
		init_IdaBusyHealth();
		init_IdaCallGraph();
		init_IdaOperationRunner();
		init_IdaProviderCapabilities();
		init_IdaProtocolValues();
		init_IdaWorkspace();
		init_IdaInput();
		init_evidence();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_providerCleanupError();
		init_analysisErrorCleanup();
		init_AnalysisClientFailure();
		legacyTools = [
			"get_metadata",
			"list_functions",
			"list_strings",
			"get_function_by_name",
			"get_function_by_address",
			"decompile_function",
			"disassemble_function",
			"get_callers",
			"get_callees",
			"get_xrefs_to"
		];
		modernTools = [
			"idb_open",
			"idb_list",
			"idb_close",
			"server_health",
			"list_funcs",
			"lookup_funcs",
			"find_regex",
			"decompile",
			"disasm",
			"callees",
			"xrefs_to"
		];
		operationSet = new Set(IDA_OPERATIONS);
		isIdaOperation = (operation) => operationSet.has(operation);
		wasCancelled = (options) => options?.signal?.aborted === true;
		IdaCleanupError = class extends ProviderAdapterError {
			constructor(path, cause, sessions) {
				super("ida", "close", {
					cause,
					cleanup: {
						reason: "IDA connection or private workspace cleanup remains unverified.",
						resources: [path]
					},
					capturedOutput: cause instanceof AnalysisError ? cause.capturedOutput : undefined,
					diagnostics: {
						...cause instanceof AnalysisError ? cause.diagnostics : undefined,
						reason: "IDA cleanup could not be verified; the remaining connection or private workspace is retained for retry.",
						failure_reason: cause instanceof AnalysisError ? cause.diagnostics?.reason ?? cause.message : cause instanceof Error ? cause.message : String(cause),
						workspace: path,
						...sessions === undefined ? {} : { upstream_sessions: {
							state: "unverified",
							sessions: sessions.map(({ session_id, backend, owned, input_path, is_active }) => ({
								session_id,
								backend,
								owned,
								input_path,
								is_active
							})),
							reason: "Release of upstream sessions matching the requested session ID or private input was not confirmed; input_path preserves the last observed binding and is null when no inventory has reported it. is_active preserves registry activity and is null when unknown; it does not establish process liveness. A worker outlives its supervisor and may keep running until it finishes and reaches its idle timeout; exiting REA does not stop it. A gui session belongs to an IDA instance REA does not control. An empty session_id means upstream reported none; owned is null when no inventory has reported ownership; an empty list means the requested worker's close was confirmed but no inventory has identified any remaining session."
						} }
					}
				});
			}
		};
		isReleasedWorkerRow = (entry) => entry.backend === "worker" && entry.session_id === "" && entry.owned === false && entry.is_active === false;
		IdaIdentityRefusal = class extends AnalysisProtocolError {
			reason;
			recovery;
			constructor(reason, recovery, check) {
				super(reason, { diagnostics: {
					identity_check: check,
					reason,
					recovery
				} });
				this.reason = reason;
				this.recovery = recovery;
			}
		};
		IdaSessionClient = class {
			config;
			target;
			connection;
			profile;
			regexSettings;
			#tail = Promise.resolve();
			#startup;
			#closed = false;
			#closing = false;
			#closePromise;
			#closeFailures = [];
			#workspace;
			#database;
			#databaseCloseCompleted = false;
			#openAttempted = false;
			#openCompleted = false;
			#ready = false;
			#blockingSessions;
			#openRejected = false;
			#callGraphAdvertised = false;
			#surveyAdvertised = false;
			#initialIdentity;
			#metadata = null;
			#lifecycle = [];
			constructor(config, target, connection, profile, regexSettings) {
				this.config = config;
				this.target = target;
				this.connection = connection;
				this.profile = profile;
				this.regexSettings = regexSettings;
			}
			execute(operation, parameters, options) {
				const call = this.#tail.then(() => this.#execute(operation, parameters, options));
				this.#tail = call.then(() => undefined, () => undefined);
				return call;
			}
			async executeIfReady(operation, parameters, options) {
				if (!this.#ready || this.#closed || this.#closing) return Promise.resolve(undefined);
				const call = this.#tail.then(() => {
					if (!this.#ready || this.#closed || this.#closing) return undefined;
					if (wasCancelled(options)) return err(new AnalysisCancelledError(operation, { cause: options?.signal?.reason }));
					return this.#execute(operation, parameters, options, true);
				});
				this.#tail = call.then(() => undefined, () => undefined);
				const result = await waitForAbortable(call, options?.signal);
				return result === ABORTED ? err(new AnalysisCancelledError(operation, { cause: options?.signal?.reason })) : result;
			}
			async #execute(operation, parameters, options, readyOnly = false) {
				if (this.#closed || this.#closing) return err(new AnalysisProtocolError("IDA session is closing or closed; reopen the target."));
				if (wasCancelled(options)) return err(new AnalysisCancelledError(operation, { cause: options?.signal?.reason }));
				if (operation !== "health" && !isIdaOperation(operation)) return err(new AnalysisCapabilityUnavailableError("ida", operation, "This integration admits read-only analysis operations only."));
				const unavailableReason = operation === "health" ? undefined : idaOperationUnavailableReason(operation, idaCompatibilityProfile(this.config));
				if (unavailableReason !== undefined) return err(new AnalysisCapabilityUnavailableError("ida", operation, unavailableReason));
				if (operation !== "health") {
					const parsed = parseIdaInput(operation, parameters);
					if (!parsed.ok) return parsed;
					parameters = parsed.value;
				}
				const document = parameters.document;
				if (document !== undefined && (typeof document !== "string" || !sameIdaHostPath(document, this.target.path) && (this.target.sourcePath === undefined || !sameIdaHostPath(document, this.target.sourcePath)))) return err(new AnalysisInputError(operation, undefined, [{
					path: ["document"],
					reason: "invalid_value",
					expected: this.target.path,
					message: "IDA document must be the REA-bound target; omit document or use its admitted path."
				}]));
				const failureContext = {
					runner: undefined,
					metadataBefore: undefined,
					metadataAfter: undefined,
					postOperationIdentityCheck: "not_attempted",
					parameters
				};
				try {
					if (!readyOnly) await this.#start(operation);
					const before = await this.#observe(options);
					failureContext.metadataBefore = before;
					if (wasCancelled(options)) throw new AnalysisCancelledError(operation, { cause: options?.signal?.reason });
					if (operation === "health") return this.#health(before);
					if (!isIdaOperation(operation)) throw new AnalysisProtocolError("IDA operation changed after validation.");
					const runner = this.#runner(options);
					failureContext.runner = runner;
					const result = await runner.run(operation, parameters);
					if (wasCancelled(options)) throw new AnalysisCancelledError(operation, { cause: options?.signal?.reason });
					failureContext.postOperationIdentityCheck = "started";
					const after = await this.#observe(options, (observed) => failureContext.metadataAfter = observed);
					failureContext.postOperationIdentityCheck = "verified";
					if (wasCancelled(options)) throw new AnalysisCancelledError(operation, { cause: options?.signal?.reason });
					return ok(createAnalysisExecution(result, IDA_PROVIDER_IDENTITY, {
						rawResult: {
							upstream: this.connection.serverInfo(),
							metadata_before: before,
							metadata_after: after,
							observations: jsonValueSchema.parse(runner.raw)
						},
						limitations: [...IDA_LIMITATIONS, ...runner.limitations],
						...runner.relationshipCoverage === undefined ? {} : { relationshipCoverage: runner.relationshipCoverage },
						...runner.referencesTruncated !== undefined ? { referencesTruncated: runner.referencesTruncated } : {},
						locations: [{
							kind: "artifact-path",
							path: this.target.path
						}, ...runner.locations],
						...this.profile === undefined ? {} : { analysisProfile: this.profile }
					}));
				} catch (cause) {
					return this.#failure(operation, cause, options, failureContext);
				}
			}
			#runner(options) {
				return new IdaOperationRunner(this.connection, idaCompatibilityProfile(this.config).protocol, this.#database, {
					regexMatchingDeadline: this.regexSettings?.regexMatchingDeadline,
					regexWorkerHeapRequest: this.regexSettings?.regexWorkerHeapRequest,
					signal: options?.signal,
					selectorOrigin: options?.selectorOrigin,
					x86Only: isX86OnlyTarget(this.target),
					callGraphAvailable: this.#callGraphAdvertised,
					surveyAvailable: this.#surveyAdvertised,
					admittedDocument: this.target.path
				});
			}
			#health(metadata) {
				return ok(createAnalysisExecution({
					ready: true,
					mode: this.config.mode,
					database: this.#database ?? null,
					upstream: this.connection.serverInfo(),
					metadata,
					lifecycle: this.#lifecycle
				}, IDA_PROVIDER_IDENTITY, {
					limitations: IDA_LIMITATIONS,
					...this.profile === undefined ? {} : { analysisProfile: this.profile }
				}));
			}
			#failure(operation, cause, options, context) {
				const artifactFailure = cause instanceof ArtifactReaderFailure ? cause : undefined;
				const endpoint = artifactFailure === undefined && "url" in this.config ? { endpoint: createIdaDiagnosticRedactor(this.config).url(this.config.url) } : {};
				if (artifactFailure !== undefined) cause = artifactFilePrimaryFacts(artifactFailure).cause;
				let failure;
				if (cause instanceof IdaIdentityRefusal) {
					failure = new AnalysisOutputError(operation, cause.reason, {
						cause,
						userMessage: cause.reason,
						remediationAction: cause.recovery,
						diagnostics: cause.diagnostics
					});
				} else if (artifactFailure?.reason === "cancelled") {
					failure = new AnalysisCancelledError(operation, { cause: artifactFileCancellationCause(artifactFailure) });
				} else if (cause instanceof AnalysisCancelledError) {
					failure = new AnalysisCancelledError(operation, {
						cause: cause.cause === undefined ? options?.signal?.reason : cause.cause,
						capturedOutput: cause.capturedOutput,
						diagnostics: {
							...cause.diagnostics,
							...endpoint
						},
						partialObservation: cause.partialObservation,
						cleanup: cause.cleanup ?? (cause.cleanupIncomplete ? {
							reason: cause.message,
							resources: cause.cleanupResources
						} : undefined)
					}).bindCleanupDependencies([cause]).bindCleanupResourceOwner(cause);
				} else if ((cause instanceof AnalysisTimeoutError || cause instanceof AnalysisResourceConstraintError) && cause.operation === operation && cause.diagnostics?.startup_operation !== undefined) {
					failure = cause;
				} else if (cause instanceof AnalysisTimeoutError || cause instanceof AnalysisResourceConstraintError) {
					failure = analysisClientFailureForOperation(cause, "ida", operation, endpoint).bindCleanupResourceOwner(cause);
				} else if (cause instanceof ProviderAdapterError && cause.operation === "transport") failure = analysisClientFailureForOperation(cause, "ida", operation, {
					...endpoint,
					recovery: "Check the configured upstream MCP registration and selected target; see docs/ida-provider.md."
				}).bindCleanupResourceOwner(cause);
				else if (cause instanceof AnalysisProtocolError && "endpoint" in endpoint) failure = new AnalysisProtocolError(cause.message, {
					...analysisClientFailureContext(cause, "ida", operation),
					diagnostics: {
						...cause.diagnostics,
						...endpoint
					}
				}).bindCleanupResourceOwner(cause);
				else if (cause instanceof AnalysisError) failure = cause;
				else if (cause instanceof z.ZodError) failure = new AnalysisOutputError(operation, `IDA MCP returned malformed or unsupported producer data: ${cause.issues.map((issue) => `${issue.path.join(".") || "$"}: ${issue.message}`).join("; ")}`, { cause });
				else failure = new ProviderAdapterError("ida", operation, {
					cause,
					diagnostics: {
						...endpoint,
						reason: cause instanceof Error ? cause.message : "Unknown upstream failure",
						recovery: "Check the configured upstream MCP registration and selected target; see docs/ida-provider.md."
					}
				});
				if (artifactFailure?.cleanup !== undefined) {
					const cleanup = new ProviderCleanupError("ida", artifactFailure.cleanup.resources, { reason: artifactFailure.cleanup.reason }, {
						operation,
						cause: artifactFailure
					});
					bindArtifactFileCleanup(artifactFailure, cleanup);
					failure = analysisErrorWithCleanupFailure(failure, cleanup, operation).bindCleanupDependencies([cleanup]);
				}
				const { runner, metadataBefore, metadataAfter } = context;
				if (runner !== undefined && runner.raw.length > 0 && metadataBefore !== undefined) {
					const observations = jsonValueSchema.parse(runner.raw);
					const upstream = this.connection.serverInfo();
					const binding = context.postOperationIdentityCheck !== "verified" ? {
						status: "not_verified",
						reason: cause instanceof Error ? cause.message : "Post-operation target identity was not observed."
					} : { status: "verified" };
					failure.retainPartialObservation(createEvidence(this.target, IDA_PROVIDER_IDENTITY, {
						predicateType: "analysis-observation",
						operation,
						parameters: context.parameters,
						result: {
							status: "partial",
							failed_operation: operation,
							observations,
							metadata_before: metadataBefore,
							target_binding: binding,
							...metadataAfter === undefined ? {} : { metadata_after: metadataAfter }
						},
						rawResult: {
							upstream,
							observations,
							metadata_before: metadataBefore,
							...metadataAfter === undefined ? {} : { metadata_after: metadataAfter },
							post_operation_identity_check: context.postOperationIdentityCheck
						},
						confidence: "observed",
						authority: "external-service",
						limitations: [
							...IDA_LIMITATIONS,
							...runner.limitations,
							"The requested IDA operation failed after these completed upstream replies; the partial Evidence does not establish a complete result.",
							"Replies are bound to the selected target only by the pre-operation identity check unless post_operation_identity_check is verified."
						],
						locations: [{
							kind: "artifact-path",
							path: this.target.path
						}, ...runner.locations],
						...this.profile === undefined ? {} : { analysisProfile: this.profile }
					}));
				}
				return err(failure);
			}
			async #start(operation) {
				this.#startup ??= this.#initialize();
				try {
					await this.#startup;
				} catch (cause) {
					if (!(cause instanceof AnalysisTimeoutError) && !(cause instanceof AnalysisResourceConstraintError) && !(cause instanceof ProviderAdapterError)) throw cause;
					if (cause instanceof ProviderAdapterError && cause.operation === "transport") throw cause;
					throw analysisClientFailureForOperation(cause, "ida", operation, {
						startup_operation: cause.operation,
						..."url" in this.config ? { endpoint: createIdaDiagnosticRedactor(this.config).url(this.config.url) } : {}
					}).bindCleanupResourceOwner(cause);
				}
			}
			async #initialize() {
				const tools = new Set(await this.connection.connect());
				this.#callGraphAdvertised = tools.has("callgraph");
				this.#surveyAdvertised = tools.has("survey_binary");
				const profile = idaCompatibilityProfile(this.config);
				const expected = {
					native: nativeTools,
					legacy: legacyTools,
					modern: modernTools
				}[profile.protocol];
				const missing = expected.filter((name) => !tools.has(name));
				if (missing.length > 0) {
					const summary = `IDA MCP ${profile.diagnosticLabel} compatibility profile is missing tools: ${missing.join(", ")}. Native attached mode requires the native IDA MCP tool catalog; legacy attached mode requires the legacy 1.4 profile; headless mode requires the database supervisor profile. See docs/ida-provider.md.`;
					throw new ProviderAdapterError("ida", "initialize", {
						userMessage: summary,
						diagnostics: {
							reason: summary,
							mode: this.config.mode,
							expected_profile: profile.diagnosticIdentity,
							missing_tools: [...missing],
							recovery: "Install an IDA MCP build that serves the selected profile; see docs/ida-provider.md."
						}
					});
				}
				if (this.config.mode === "headless") {
					this.#workspace = await IdaWorkspace.allocate(this.target, this.config.workspaceRoot);
					await this.#workspace.copyInput();
					this.#openAttempted = true;
					const raw = await this.connection.call("idb_open", {
						input_path: this.#workspace.inputPath,
						mode: "force_headless",
						run_auto_analysis: true,
						build_caches: true,
						init_hexrays: true,
						preferred_session_id: this.#workspace.sessionId
					});
					this.#openCompleted = true;
					this.#openRejected = rejectedOpenDatabaseSchema.safeParse(raw).success;
					this.#lifecycle.push(raw);
					const opened = openDatabaseSchema.parse(raw);
					if (!sameIdaHostPath(opened.session.input_path, this.#workspace.inputPath)) throw new IdaIdentityRefusal("IDA opened a different input than the private admitted target copy.", "Check the selected input and upstream worker binding. Retry only after retained private-worker cleanup is confirmed.", "opened_input");
					if (opened.session.session_id !== this.#workspace.sessionId) throw new IdaIdentityRefusal("IDA returned an adopted or unexpected session instead of the requested private worker.", "Use an IDA supervisor that honors the requested private worker session ID. Confirm retained cleanup before reopening the target.", "worker_session");
					const inventory = databaseListSchema.parse(await this.connection.call("idb_list", {}));
					this.#lifecycle.push(jsonValueSchema.parse(inventory));
					const workspace = this.#workspace;
					this.#recordBlockingSessions(inventory.sessions.filter((entry) => entry.session_id === workspace.sessionId || sameIdaHostPath(entry.input_path, workspace.inputPath)));
					const entry = inventory.sessions.find(({ session_id }) => session_id === opened.session.session_id);
					if (entry?.owned !== true || entry.backend !== "worker" || entry.is_active !== true || !sameIdaHostPath(entry.input_path, this.#workspace.inputPath)) throw new IdaIdentityRefusal("IDA did not return an active owned headless worker for the private input copy.", "Configure the supervisor to return an active owned worker for the private input. Confirm retained cleanup before reopening the target.", "owned_worker_binding");
					this.#database = opened.session.session_id;
				}
				this.#ready = true;
			}
			async #nativeMetadata(signal) {
				if (this.connection.readResource === undefined) throw new AnalysisProtocolError("Native IDA MCP requires resources/read for recorded input metadata.");
				return this.connection.readResource("ida://idb/metadata", { signal });
			}
			async #observe(options, onObserved) {
				let identity;
				if (this.config.mode === "attached") {
					const raw = idaCompatibilityProfile(this.config).protocol === "native" ? await this.#nativeMetadata(options?.signal) : await this.connection.call("get_metadata", {}, { signal: options?.signal });
					const metadata = legacyMetadataSchema.parse(raw);
					this.#metadata = raw;
					onObserved?.(raw);
					if (metadata.sha256.toLowerCase() !== this.target.sha256.toLowerCase()) throw new IdaIdentityRefusal(`The attached IDA input SHA-256 does not match the selected target ${this.target.path}; open that target in IDA or use headless mode.`, "Open the selected original input in IDA, or configure headless mode and reopen the target through REA.", "attached_sha256");
					identity = JSON.stringify([
						metadata.path,
						metadata.sha256.toLowerCase(),
						metadata.base
					]);
				} else {
					if (this.#database === undefined || this.#workspace === undefined) throw new IdaIdentityRefusal("IDA headless session has no database binding.", "Close the REA analysis session and reopen the selected target using the configured headless supervisor.", "database_binding");
					const raw = await readSettledHealth(this.connection, {
						database: this.#database,
						timeoutMs: this.config.timeoutMs,
						signal: options?.signal
					});
					const metadata = modernHealthSchema.parse(raw);
					this.#metadata = raw;
					onObserved?.(raw);
					if (!sameIdaHostPath(metadata.input_path, this.#workspace.inputPath) || await idaFileDigest(this.#workspace.inputPath) !== this.#workspace.inputSha256) throw new IdaIdentityRefusal("IDA headless input identity changed after target admission.", "Close the REA analysis session, confirm private-worker cleanup, then reopen the selected original target.", "headless_input");
					if (metadata.auto_analysis_ready !== true) throw new AnalysisCapabilityUnavailableError("ida", "server_health", metadata.auto_analysis_ready === false ? "IDA auto-analysis is incomplete." : "IDA auto-analysis readiness is unknown.", {
						retryable: metadata.auto_analysis_ready === false,
						remediationAction: metadata.auto_analysis_ready === false ? "Wait for IDA auto-analysis to complete, then retry the request." : "Inspect the upstream IDA worker's analysis readiness before retrying; unknown readiness does not establish active analysis.",
						diagnostics: { auto_analysis_ready: metadata.auto_analysis_ready }
					});
					identity = JSON.stringify([
						this.#database,
						metadata.input_path,
						metadata.idb_path,
						metadata.imagebase
					]);
				}
				if (this.#initialIdentity !== undefined && identity !== this.#initialIdentity) throw new IdaIdentityRefusal("The IDA target or image base changed during the REA session; reopen the target.", "Close the REA analysis session and reopen the selected target after confirming the intended input and image base in IDA.", "session_identity");
				this.#initialIdentity = identity;
				return this.#metadata;
			}
			async close() {
				if (this.#closePromise !== undefined) return this.#closePromise;
				const closing = this.#closeOnce();
				const shared = closing.finally(() => {
					if (this.#closePromise === shared) this.#closePromise = undefined;
				});
				this.#closePromise = shared;
				return shared;
			}
			/**
			* Upstream sessions whose release cleanup has not confirmed: the entries
			* the latest successful inventory found blocking release; else the
			* requested private worker until its close is confirmed, and then none
			* known.
			*/
			#unreleasedSessions() {
				if (this.#blockingSessions !== undefined) return this.#blockingSessions;
				if (!this.#openAttempted || this.#workspace === undefined || this.#openRejected) return undefined;
				return this.#databaseCloseCompleted ? [] : [{
					session_id: this.#workspace.sessionId,
					backend: "worker",
					owned: null,
					input_path: null,
					is_active: null
				}];
			}
			/** Drop a session whose release upstream confirmed, keeping other blockers. */
			#forgetReleasedSession(sessionId) {
				const remaining = this.#blockingSessions?.filter(({ session_id }) => session_id !== sessionId);
				this.#blockingSessions = remaining !== undefined && remaining.length > 0 ? remaining : undefined;
			}
			/** Replace blocker evidence from a successful inventory; true when blocked. */
			#recordBlockingSessions(entries) {
				this.#blockingSessions = entries.length > 0 ? entries.map(({ session_id, backend, owned, input_path, is_active }) => ({
					session_id,
					backend,
					owned,
					input_path,
					is_active
				})) : undefined;
				return entries.length > 0;
			}
			async #closeDatabase(database) {
				const response = await this.connection.call("idb_close", {
					database,
					save: false
				});
				const closed = closeDatabaseSchema.safeParse(response);
				if (!closed.success) {
					if (!absentDatabaseCloseSchema(database).safeParse(response).success) throw closed.error;
					return;
				}
				if (closed.data.session_id !== database || closed.data.saved === true || closed.data.owned !== true || closed.data.backend !== "worker") throw new AnalysisProtocolError("IDA database close did not confirm the requested owned, unsaved session release.");
			}
			async #closeOnce() {
				this.#closing = true;
				await this.#tail;
				if (this.#closed) return ok(null);
				try {
					if (this.#workspace !== undefined && this.#openAttempted) {
						if (this.#database === undefined) {
							const inventory = databaseListSchema.parse(await this.connection.call("idb_list", {}));
							const workspace = this.#workspace;
							this.#database = inventory.sessions.find((entry) => entry.owned && entry.backend === "worker" && entry.session_id === workspace.sessionId && sameIdaHostPath(entry.input_path, workspace.inputPath))?.session_id;
							const blocked = this.#recordBlockingSessions(inventory.sessions.filter((entry) => entry.session_id === workspace.sessionId || sameIdaHostPath(entry.input_path, workspace.inputPath)));
							if (this.#database === undefined && blocked) throw new AnalysisProtocolError("A registered session still matches the requested ID or private input without a verified private worker binding; the workspace was retained.");
							if (this.#database === undefined && this.#openCompleted && !this.#openRejected) throw new AnalysisProtocolError("IDA open returned without a verified private worker binding. An empty session inventory does not prove that its Worker exited; the private workspace was retained.");
						}
						if (this.#database !== undefined) {
							if (!this.#databaseCloseCompleted) {
								await this.#closeDatabase(this.#database);
								this.#databaseCloseCompleted = true;
								this.#forgetReleasedSession(this.#database);
							}
							const inventory = databaseListSchema.parse(await this.connection.call("idb_list", {}));
							const remaining = inventory.sessions.filter((entry) => !isReleasedWorkerRow(entry) && (entry.session_id === this.#database || sameIdaHostPath(entry.input_path, this.#workspace?.inputPath ?? "")));
							if (this.#recordBlockingSessions(remaining)) throw new AnalysisProtocolError("IDA worker remains registered after close.");
							this.#database = undefined;
						}
						if (!this.#openCompleted) throw new AnalysisProtocolError("IDA database open did not return a completed response. Worker inventory cannot prove that the request has stopped; the private workspace was retained.");
						this.#openAttempted = false;
					}
					await this.connection.close();
					await this.#workspace?.remove();
					this.#closed = true;
					for (const failure of this.#closeFailures) failure.deref()?.resolveCleanup();
					this.#closeFailures = [];
					return ok(null);
				} catch (cause) {
					this.connection.detach();
					const path = this.#workspace?.directory ?? "IDA MCP connection";
					const failure = new IdaCleanupError(path, cause, this.#unreleasedSessions());
					const client = this;
					failure.bindCleanupResourceOwner({ get cleanupResources() {
						return client.#closed ? [] : [path];
					} });
					this.#closeFailures = [...this.#closeFailures.filter((reference) => reference.deref() !== undefined), new WeakRef(failure)];
					return err(failure);
				}
			}
		};
	})))();
}

//#endregion
//#region dist/ida/IdaProvider.js
var IdaProvider, readIdaConfigurationNotConfigured;
function init_IdaProvider() {
	return (init_IdaProvider = __esmMin((() => {
		init_ArtifactFileOperation();
		init_RegexMatcher();
		init_snapshotEnvironment();
		init_analysisProfile();
		init_binaryTargetTypes();
		init_result();
		init_analysisErrorCore();
		init_analysisErrorProjection();
		init_IdaRegistrationIdentity();
		init_IdaConfiguration();
		init_IdaMcpConnection();
		init_IdaProviderCapabilities();
		init_IdaSessionClient();
		init_IdaWorkspaceReadiness();
		init_ArtifactResourceScope();
		init_AnalysisCleanupLease();
		init_providerCleanupError();
		IdaProvider = class {
			config;
			connectionFactory;
			#ownedResources = new ArtifactResourceScope();
			#inspectionOwner = {
				retain: (owner, resource) => this.#ownedResources.retain({
					kind: "lease",
					resource,
					lease: AnalysisCleanupLease.forCloseOwner(owner, resource)
				}),
				run: (operation) => this.#ownedResources.run(operation)
			};
			#registrationByScope = new WeakMap();
			environment;
			constructor(config, environment, connectionFactory = createIdaMcpConnection) {
				this.config = config;
				this.connectionFactory = connectionFactory;
				this.environment = snapshotEnvironment(environment);
			}
			identity() {
				return IDA_PROVIDER_IDENTITY;
			}
			capabilities() {
				const profiles = [
					...idaCapabilities(IDA_COMPATIBILITY_PROFILES.legacy, false, this.#regexLimitation()),
					...idaCapabilities(IDA_COMPATIBILITY_PROFILES.native, true, this.#regexLimitation()),
					...idaCapabilities(IDA_COMPATIBILITY_PROFILES.modern, true, this.#regexLimitation())
				];
				const byOperation = new Map();
				for (const capability of profiles) {
					const existing = byOperation.get(capability.operation) ?? [];
					existing.push(capability);
					byOperation.set(capability.operation, existing);
				}
				return [...byOperation.values()].map((variants) => {
					const first = variants[0];
					const available = variants.some(({ available }) => available);
					const effects = {
						mutatesArtifact: variants.some(({ effects }) => effects.mutatesArtifact),
						launchesProcess: variants.some(({ effects }) => effects.launchesProcess),
						mayShowUi: variants.some(({ effects }) => effects.mayShowUi),
						mayAccessNetwork: variants.some(({ effects }) => effects.mayAccessNetwork),
						mayWriteFilesystem: variants.some(({ effects }) => effects.mayWriteFilesystem),
						changesPermissions: variants.some(({ effects }) => effects.changesPermissions),
						requiresRoot: variants.some(({ effects }) => effects.requiresRoot)
					};
					const limitations = [...new Set(variants.flatMap(({ limitations }) => limitations))];
					const descriptor = {
						provider: first.provider,
						operation: first.operation,
						...first.cachePolicy === undefined ? {} : { cachePolicy: first.cachePolicy },
						effects,
						limitations
					};
					return available ? {
						...descriptor,
						available: true,
						reason: null
					} : {
						...descriptor,
						available: false,
						reason: first.reason ?? "No configured IDA compatibility profile admits this operation."
					};
				});
			}
			hasPendingOwnedResources() {
				return this.#ownedResources.hasPending;
			}
			async closeOwnedResources() {
				try {
					await this.#ownedResources.close();
					return ok(null);
				} catch (cause) {
					const failure = new ProviderCleanupError(IDA_PROVIDER_IDENTITY.id, this.#ownedResources.cleanupResources, { cause: cause instanceof Error ? cause.message : String(cause) }, {
						cause,
						operation: "close_owned_resources"
					});
					bindArtifactFileCleanup(cause, failure);
					return err(failure);
				}
			}
			async inspectAvailability(options) {
				return (await this.inspectReadinessSnapshot(options)).availability;
			}
			async inspectReadinessSnapshot(options) {
				const config = await this.#configuration(options);
				const capabilities = config.ok ? idaCapabilities(idaCompatibilityProfile(config.value), "command" in config.value, this.#regexLimitation()) : this.capabilities();
				const registrationDiagnostics = {
					configured: this.config.idaMcpConfigPath !== undefined,
					registration_path: this.config.idaMcpConfigPath ?? null,
					live_connection_probed: false
				};
				const unavailableCapabilities = (reason, code) => capabilities.map((capability) => capability.available ? {
					...capability,
					available: false,
					reason,
					availabilityCode: code
				} : capability);
				if (!config.ok) {
					const failure = projectAnalysisError(config.error);
					return {
						availability: {
							status: "unavailable",
							code: this.config.idaMcpConfigPath === undefined ? "not_configured" : "open_options_invalid",
							reason: failure.message,
							diagnostics: {
								...registrationDiagnostics,
								configuration_details: failure.details ?? null,
								configuration_remediation: failure.remediation.action
							}
						},
						capabilities: unavailableCapabilities(failure.message, this.config.idaMcpConfigPath === undefined ? "not_configured" : "open_options_invalid")
					};
				}
				if (config.value.mode === "headless") {
					const { privacy, unusable } = await inspectIdaWorkspaceReadiness(config.value.workspaceRoot);
					if (!privacy.available) return {
						availability: {
							status: "unavailable",
							code: privacy.code,
							reason: privacy.reason,
							diagnostics: {
								...registrationDiagnostics,
								mode: "headless",
								private_workspace_available: false,
								windows_native_failure: {
									stage: privacy.failureStage,
									remediation: privacy.remediation
								}
							}
						},
						capabilities: unavailableCapabilities(privacy.reason, privacy.code)
					};
					if (unusable !== undefined) return {
						availability: {
							status: "unavailable",
							code: "open_options_invalid",
							reason: unusable,
							diagnostics: {
								...registrationDiagnostics,
								mode: "headless",
								workspace_root: config.value.workspaceRoot ?? null,
								private_workspace_available: false,
								configuration_remediation: "Set workspaceRoot to an existing directory REA can create entries in, or omit it to use the system temporary directory; see docs/ida-provider.md."
							}
						},
						capabilities: unavailableCapabilities(unusable, "open_options_invalid")
					};
				}
				return {
					availability: {
						status: "available",
						code: null,
						reason: null,
						diagnostics: {
							...registrationDiagnostics,
							mode: config.value.mode,
							transport: "command" in config.value ? "stdio" : "http"
						}
					},
					capabilities
				};
			}
			inspectTargetSupport(target) {
				const diagnostics = {
					target_kind: target.kind,
					target_format: target.format
				};
				if (target.format === "gamecube-dol") return {
					status: "unsupported",
					code: "target_format_unsupported",
					reason: "IDA does not admit caller-selected GameCube DOL images. Open the target with Ghidra and select format gamecube-dol.",
					diagnostics
				};
				if (target.kind === "executable" && (isElfMetadataArchitecture(target.architecture) || target.architecture === "hexagon")) return {
					status: "unsupported",
					code: "architecture_unsupported",
					reason: `REA's IDA adapter has no verified ${target.architecture === "mips" ? "MIPS" : target.architecture === "riscv" ? "RISC-V" : target.architecture === "powerpc" ? "PowerPC" : "Hexagon"} lane. Select a supported Ghidra profile instead.`,
					diagnostics
				};
				if (target.kind === "executable" && target.architecture === "arm64_32") return {
					status: "unsupported",
					code: "architecture_unsupported",
					reason: "REA's IDA adapter has no verified arm64_32 lane.",
					diagnostics
				};
				if (target.kind !== "executable") return {
					status: "unsupported",
					code: "target_kind_unsupported",
					reason: "IDA MCP integration admits executable inputs, not analysis databases. Select the original input binary.",
					diagnostics
				};
				if (target.format === "raw-binary") return {
					status: "unsupported",
					code: "target_format_unsupported",
					reason: "IDA does not admit headerless raw binaries. Open the target with Ghidra and supply architecture and entry_point.",
					diagnostics
				};
				return target.format === "mach-o-universal" ? {
					status: "unknown",
					code: null,
					reason: "IDA mode has not been resolved, so universal Mach-O slice identity is unknown.",
					diagnostics
				} : {
					status: "supported",
					code: null,
					reason: null,
					diagnostics
				};
			}
			async inspectTargetSupportWithOptions(target, options) {
				const base = this.inspectTargetSupport(target);
				if (base.status === "unsupported" || target.format !== "mach-o-universal") return base;
				const config = await this.#configuration(options);
				if (!config.ok) return {
					status: "unknown",
					code: null,
					reason: "IDA mode could not be resolved from the registration.",
					diagnostics: base.diagnostics
				};
				if (config.value.mode === "attached") return {
					status: "unsupported",
					code: "target_format_unsupported",
					reason: `Attached IDA records only the whole-file digest of a universal Mach-O, so REA cannot verify that the open database is its ${target.architecture} slice. Extract that slice with lipo -thin and open the thin file in both IDA and REA, or use headless mode.`,
					diagnostics: {
						...base.diagnostics,
						mode: "attached"
					}
				};
				return {
					status: "supported",
					code: null,
					reason: null,
					diagnostics: base.diagnostics
				};
			}
			async resolveAnalysisProfile(target, options) {
				if (options?.signal?.aborted === true) return err(new AnalysisCancelledError("ida:profile", { cause: options.signal.reason }));
				const config = await this.#configuration(options);
				if (!config.ok) return config;
				const profile = createAnalysisProfile(IDA_PROVIDER_IDENTITY, {
					version_scope: "rea-ida-adapter",
					engine_version: null,
					upstream_distribution_version: null,
					mode: config.value.mode,
					compatibility_profile: idaCompatibilityProfile(config.value).identity,
					database_revision: null,
					cache_policy: "live",
					registration_digest: idaRegistrationDigest(config.value)
				});
				if (options?.scope !== undefined) this.#registrationByScope.delete(options.scope);
				const registration = config.value;
				const createClient = (requestedTarget, requestedProfile) => isDeepStrictEqual(requestedTarget, target) && analysisProfilesEqual(requestedProfile, profile) ? this.#createBoundClient(registration, target, profile) : this.#unboundClient("IDA client factory received a target or profile different from the resolved binding.");
				return ok({
					profile,
					createClient
				});
			}
			createClient(_target, _profile) {
				return this.#unboundClient("IDA client creation requires the provider-owned selected profile binding.");
			}
			async #configuration(options) {
				const scope = options?.scope;
				if (scope?.active === true) {
					const existing = this.#registrationByScope.get(scope);
					if (existing !== undefined) return existing;
				}
				const signal = options?.signal;
				const pending = this.config.idaMcpConfigPath === undefined ? Promise.resolve(readIdaConfigurationNotConfigured()) : readIdaConfiguration(this.config.idaMcpConfigPath, {
					...signal === undefined ? {} : { signal },
					resourceScope: options?.resourceScope ?? this.#inspectionOwner
				});
				if (scope?.active === true) this.#registrationByScope.set(scope, pending);
				const registration = await pending;
				return registration;
			}
			#regexLimitation() {
				return launchRegexMatchingLimitation(this.config.regexMatchingDeadline, this.config.regexWorkerHeapRequest);
			}
			#createBoundClient(config, target, profile) {
				return new IdaSessionClient(config, target, this.connectionFactory(config, this.environment), profile, this.config);
			}
			#unboundClient(reason) {
				const error = idaConfigurationError(reason);
				return {
					execute: async () => err(error),
					close: async () => ok(null)
				};
			}
		};
		readIdaConfigurationNotConfigured = () => err(idaConfigurationError("Set REA_IDA_MCP_CONFIG to an upstream IDA MCP JSON registration; see docs/ida-provider.md."));
	})))();
}

//#endregion
//#region dist/application/ProviderInspectionScope.js
var ProviderInspectionScope;
function init_ProviderInspectionScope() {
	return (init_ProviderInspectionScope = __esmMin((() => {
		ProviderInspectionScope = class {
			#active = true;
			get active() {
				return this.#active;
			}
			close() {
				this.#active = false;
			}
		};
	})))();
}

//#endregion
//#region dist/application/binary/AnalysisProviderEvaluation.js
var evaluateAnalysisProviderCandidate, signalIsAborted$1, rejectedProfile;
function init_AnalysisProviderEvaluation() {
	return (init_AnalysisProviderEvaluation = __esmMin((() => {
		init_analysisProfile();
		init_analysisErrorCore();
		init_analysisErrorBase();
		init_jsonValue();
		init_result();
		init_providerAdapterError();
		evaluateAnalysisProviderCandidate = async (candidate, status, target, options = {}) => {
			const { signal } = options;
			if (signalIsAborted$1(signal)) return err(new AnalysisCancelledError("open_binary", { cause: signal?.reason }));
			let resolved;
			try {
				resolved = await candidate.resolveAnalysisProfile(target, options);
			} catch (cause) {
				resolved = err(cause instanceof AnalysisError ? cause : new ProviderAdapterError(status.provider.id, "resolve_analysis_profile", {
					cause,
					diagnostics: { reason: "Provider profile resolution threw" }
				}));
			}
			if (!resolved.ok && resolved.error instanceof AnalysisCancelledError) return err(resolved.error);
			if (!resolved.ok) {
				const error = resolved.error;
				const rejection = error instanceof AnalysisUnsupportedTargetError ? {
					candidate,
					status: {
						...status,
						targetSupport: {
							status: "unsupported",
							code: "target_format_unsupported",
							reason: error.reason,
							diagnostics: {
								path: error.path,
								error_tag: error._tag
							}
						}
					}
				} : rejectedProfile(candidate, status, error.message, { error_tag: error._tag });
				return ok({
					...rejection,
					profileError: error
				});
			}
			if (signalIsAborted$1(signal)) return err(new AnalysisCancelledError("open_binary", { cause: signal?.reason }));
			try {
				if (resolved.value.profile === null) return ok(rejectedProfile(candidate, status, "Provider version or analysis profile could not be resolved"));
				const profile = analysisProfileSchema.parse(resolved.value.profile);
				const identity = candidate.identity();
				if (profile.provider.id !== identity.id || profile.provider.name !== identity.name || identity.version !== null && profile.provider.version !== identity.version) return ok(rejectedProfile(candidate, status, "Resolved analysis profile has mismatched provider identity"));
				return ok({
					candidate,
					status,
					profile,
					...resolved.value.createClient === undefined ? {} : { createClient: resolved.value.createClient }
				});
			} catch (cause) {
				void cause;
				return ok(rejectedProfile(candidate, status, "Provider returned an invalid analysis profile"));
			}
		};
		signalIsAborted$1 = (signal) => signal?.aborted === true;
		rejectedProfile = (candidate, status, reason, diagnostics = {}) => ({
			candidate,
			status: {
				...status,
				availability: {
					status: "unavailable",
					code: "version_unresolved",
					reason,
					diagnostics: jsonObjectSchema.parse({
						...status.availability.diagnostics,
						...diagnostics
					})
				}
			}
		});
	})))();
}

//#endregion
//#region dist/application/binary/AnalysisProviderRegistry.js
var AnalysisProviderRegistry, candidateStatus, projectCandidateStatus, signalIsAborted, selectedResult, replaceCandidate, selectionError, candidateRejections, selectedRejection, cloneAvailability, cloneTargetSupport, providerInspectionFailure;
function init_AnalysisProviderRegistry() {
	return (init_AnalysisProviderRegistry = __esmMin((() => {
		init_ProviderInspectionScope();
		init_AnalysisCleanupLease();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		init_SharedStartupAttempt();
		init_providerAdapterError();
		init_analysisErrorProjection();
		init_providerCleanupError();
		init_providerSelection();
		init_analysisErrorCore();
		init_analysisErrorBase();
		init_providerSelectionError();
		init_jsonValue();
		init_result();
		init_AnalysisProviderEvaluation();
		init_unicodeCodePointOrder();
		init_ownedProcessAvailability();
		AnalysisProviderRegistry = class {
			canInspectWithoutDeepProvider;
			#providers;
			#byId;
			#declaredOperations;
			#defaultSelector;
			#selections = new Set();
			#discoveries = new Set();
			#selectionCleanup = new Set();
			#profileResources = new ArtifactResourceScope();
			#profileOwner = {
				retain: (owner, resource) => this.#profileResources.retain({
					kind: "lease",
					resource,
					lease: AnalysisCleanupLease.forCloseOwner(owner, resource)
				}),
				run: (operation) => this.#profileResources.run(operation)
			};
			#closing;
			constructor(providers, defaultSelector = "auto", canInspectWithoutDeepProvider) {
				this.canInspectWithoutDeepProvider = canInspectWithoutDeepProvider;
				this.#defaultSelector = analysisProviderSelectorSchema.parse(defaultSelector);
				const byId = new Map();
				const declaredOperations = new Set();
				for (const provider of providers) {
					const identity = provider.identity();
					if (!analysisProviderIdSchema.safeParse(identity.id).success) throw new TypeError(`Invalid analysis provider ID: ${identity.id}`);
					if (byId.has(identity.id)) throw new TypeError(`Duplicate analysis provider ID: ${identity.id}`);
					const providerOperations = new Set();
					for (const capability of provider.capabilities()) {
						if (capability.provider.id !== identity.id || capability.provider.name !== identity.name || capability.provider.version !== identity.version) throw new TypeError(`Provider ${identity.id} published mismatched capability provenance for ${capability.operation}`);
						if (providerOperations.has(capability.operation)) throw new TypeError(`Provider ${identity.id} declares operation ${capability.operation} more than once`);
						providerOperations.add(capability.operation);
						declaredOperations.add(capability.operation);
					}
					byId.set(identity.id, provider);
				}
				this.#providers = Object.freeze([...providers].sort((left, right) => compareUnicodeCodePoints(left.identity().id, right.identity().id)));
				this.#byId = byId;
				this.#declaredOperations = Object.freeze([...declaredOperations].sort((left, right) => compareUnicodeCodePoints(left, right)));
			}
			/** Return the configured default without interpreting it as priority. */
			defaultSelector() {
				return this.#defaultSelector;
			}
			/** List configured candidate identities in canonical provider-ID order. */
			identities() {
				return this.#providers.map((provider) => structuredClone(provider.identity()));
			}
			/** Report retained candidate resources without retrying cleanup. */
			hasPendingOwnedResources() {
				return this.#selections.size > 0 || this.#discoveries.size > 0 || this.#profileResources.hasPending || [...this.#selectionCleanup].some((error) => error.cleanupIncomplete) || this.#providers.some((provider) => provider.hasPendingOwnedResources?.() === true);
			}
			/** Close candidate-owned resources even when no target client was opened. */
			closeOwnedResources() {
				this.#closing ??= Promise.resolve().then(() => this.#closeOwnedResources()).finally(() => {
					this.#closing = undefined;
				});
				return this.#closing;
			}
			async #closeOwnedResources() {
				const selections = [...this.#selections];
				const discoveries = [...this.#discoveries];
				for (const discovery of discoveries) discovery.close();
				for (const selection of selections) selection.close();
				await Promise.allSettled([...discoveries.map((discovery) => discovery.promise), ...selections.map((selection) => selection.promise)]);
				const failures = [];
				try {
					await this.#profileResources.retryCleanup();
				} catch (cause) {
					const cleanup = ArtifactReaderFailure.cleanupObservation(cause, "provider profile files");
					const failure = new ProviderCleanupError("rea", cleanup.resources, { reason: cleanup.reason }, { cause });
					bindArtifactFileCleanup(cause, failure);
					failures.push(failure);
				}
				for (const provider of this.#providers) {
					if (provider.closeOwnedResources === undefined) continue;
					const result = await provider.closeOwnedResources();
					if (!result.ok) failures.push(result.error);
				}
				for (const failure of this.#selectionCleanup) {
					if (failure.cleanupIncomplete) failures.push(failure);
					else this.#selectionCleanup.delete(failure);
				}
				const distinct = [...new Set(failures)];
				if (distinct.length === 0) return ok(null);
				if (distinct.length === 1) return err(distinct[0]);
				const failure = new ProviderCleanupError("rea", [...new Set(distinct.flatMap((failure) => failure.cleanupResources))], { reason: distinct.map((failure) => failure.message).join("; ") }, { cause: new AggregateError(distinct) });
				if (distinct.every((failure) => failure.cleanupIncomplete)) failure.bindCleanupDependencies(distinct);
				return err(failure);
			}
			/** List the unique deep-operation declarations without probing candidates. */
			declaredOperations() {
				return [...this.#declaredOperations];
			}
			/** Discover candidates for status without resolving profiles or starting clients. */
			async candidates(target, options = {}) {
				if (options.signal?.aborted) throw new AnalysisCancelledError("binary_session", { cause: options.signal.reason });
				if (this.#closing !== undefined) return this.#providers.map((provider) => ({
					provider: structuredClone(provider.identity()),
					availability: {
						status: "unknown",
						code: null,
						reason: "Provider ownership finalization is in progress; readiness has not been re-observed.",
						diagnostics: { finalization: "in_progress" }
					},
					targetSupport: target === undefined ? {
						status: "unknown",
						code: null,
						reason: "No target is open.",
						diagnostics: {}
					} : {
						status: "unknown",
						code: null,
						reason: "Target support has not been re-observed during provider finalization.",
						diagnostics: {}
					},
					selected: false,
					capabilities: provider.capabilities().map((capability) => structuredClone(capability))
				}));
				const scope = new ProviderInspectionScope();
				const discovery = new SharedStartupAttempt((signal) => Promise.resolve().then(() => this.#discoverCandidates(target, {
					signal,
					scope,
					resourceScope: this.#profileOwner,
					operation: "binary_session"
				})), options.signal);
				this.#discoveries.add(discovery);
				try {
					const result = await discovery.promise;
					if (!result.ok) throw result.error;
					if (discovery.signal.aborted) throw new AnalysisCancelledError("binary_session", {
						cause: discovery.signal.reason,
						diagnostics: { readiness_candidates: jsonValueSchema.parse(result.value) }
					});
					return result.value;
				} finally {
					scope.close();
					this.#discoveries.delete(discovery);
				}
			}
			async #discoverCandidates(target, context) {
				const { signal, operation } = context;
				if (signal.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
				const results = await Promise.allSettled(this.#providers.map((provider) => candidateStatus(provider, target, context)));
				const statuses = [];
				const failures = [];
				for (const [index, result] of results.entries()) {
					if (result.status === "fulfilled") statuses.push(result.value);
					else failures.push({
						providerId: this.#providers[index].identity().id,
						error: result.reason instanceof AnalysisError ? result.reason : new ProviderAdapterError(this.#providers[index].identity().id, operation, { cause: result.reason })
					});
				}
				for (const { error } of failures) if (error.cleanupIncomplete) this.#selectionCleanup.add(error);
				if (failures.length > 0) return err(providerInspectionFailure(failures, {
					operation,
					candidates: statuses
				}, signal));
				return ok(statuses);
			}
			/** Select one whole deep-operation family for a parsed target. */
			async select(target, requestedSelector, options = {}) {
				if (signalIsAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				if (this.#closing !== undefined) {
					const closed = await this.#closing;
					if (!closed.ok) return closed;
				}
				for (const failure of this.#selectionCleanup) if (!failure.cleanupIncomplete) this.#selectionCleanup.delete(failure);
				if ([...this.#selectionCleanup].some((failure) => failure.cleanupIncomplete)) {
					if (this.#selections.size > 0 || this.#discoveries.size > 0) return err([...this.#selectionCleanup].find((failure) => failure.cleanupIncomplete));
					const closed = await this.closeOwnedResources();
					if (!closed.ok) return closed;
				}
				if (signalIsAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const selection = new SharedStartupAttempt((signal) => Promise.resolve().then(() => this.#selectTarget(target, requestedSelector, signal)), options.signal);
				this.#selections.add(selection);
				void selection.promise.then((result) => {
					this.#selections.delete(selection);
					if (!result.ok && result.error.cleanupIncomplete) this.#selectionCleanup.add(result.error);
				}, () => {
					this.#selections.delete(selection);
				});
				const waited = await selection.wait(options.signal);
				if (waited.status !== "cancelled") {
					if (!waited.value.ok) return waited.value;
					if (!selection.signal.aborted) return waited.value;
					return err(new AnalysisCancelledError("open_binary", { cause: selection.signal.reason }));
				}
				return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
			}
			async #selectTarget(target, requestedSelector, signal) {
				const scope = new ProviderInspectionScope();
				try {
					if (signalIsAborted(signal)) return err(new AnalysisCancelledError("open_binary", { cause: signal.reason }));
					const discovery = await this.#discoverCandidates(target, {
						signal,
						scope,
						resourceScope: this.#profileOwner,
						operation: "open_binary"
					});
					if (!discovery.ok) return discovery;
					const baseline = discovery.value;
					const parsedRequest = requestedSelector === undefined ? undefined : analysisProviderSelectorSchema.safeParse(requestedSelector);
					if (parsedRequest !== undefined && !parsedRequest.success) return err(selectionError("invalid_options", typeof requestedSelector === "string" ? requestedSelector : "<invalid>", baseline));
					const request = parsedRequest?.data;
					const selector = request ?? this.#defaultSelector;
					if (signalIsAborted(signal)) return err(new AnalysisCancelledError("open_binary", { cause: signal.reason }));
					if (selector === "auto" && this.canInspectWithoutDeepProvider?.(target)) return ok({
						requestedProviderId: selector,
						binding: null,
						candidates: baseline
					});
					if (request === undefined && this.#byId.has(selector) && baseline.length > 0 && baseline.every(({ targetSupport }) => targetSupport.status === "unsupported")) return ok({
						requestedProviderId: selector,
						binding: null,
						candidates: baseline
					});
					if (selector !== "auto") return await this.#selectConcrete({
						target,
						baseline,
						signal,
						scope
					}, selector, request === undefined ? "environment" : "request");
					return await this.#selectAutomatically({
						target,
						baseline,
						signal,
						scope
					});
				} finally {
					scope.close();
				}
			}
			/** Explain why a deep operation is unavailable on an unbound target. */
			unboundOperationError(operation, selection) {
				const reason = selection.candidates.length > 0 && selection.candidates.every(({ targetSupport }) => targetSupport.status === "unsupported") ? "target_unsupported" : "provider_unavailable";
				return selectionError(reason, selection.requestedProviderId, selection.candidates, { operation });
			}
			async #selectConcrete(context, providerId, source) {
				const { baseline, signal, target, scope } = context;
				const provider = this.#byId.get(providerId);
				if (provider === undefined) return err(selectionError("unknown_provider", providerId, baseline));
				const initial = baseline.find(({ provider: identity }) => identity.id === providerId);
				if (initial === undefined) throw new TypeError("Registered provider is absent from discovery output");
				if (initial.targetSupport.status === "unsupported") return err(selectionError("target_unsupported", providerId, baseline));
				if (initial.availability.status === "unavailable") return err(selectionError("provider_unavailable", providerId, baseline));
				if (initial.targetSupport.status === "unknown") return err(selectionError("provider_unavailable", providerId, baseline));
				const evaluation = await evaluateAnalysisProviderCandidate(provider, initial, target, {
					signal,
					resourceScope: this.#profileOwner,
					scope
				});
				if (!evaluation.ok) return evaluation;
				const evaluated = evaluation.value;
				const statuses = replaceCandidate(baseline, evaluated.status);
				const refusal = evaluated.profileError;
				if (refusal instanceof AnalysisUnsupportedTargetError && !refusal.cleanupIncomplete) return err(selectionError("target_unsupported", providerId, statuses, { refusal: {
					userMessage: refusal.message,
					...refusal.remediationAction === undefined ? {} : { remediationAction: refusal.remediationAction },
					capturedOutput: refusal.capturedOutput,
					diagnostics: refusal.diagnostics,
					partialObservation: refusal.partialObservation,
					cause: refusal
				} }));
				if (refusal !== undefined) return err(refusal);
				if (evaluated.profile === undefined) return err(selectionError("provider_unavailable", providerId, statuses));
				return ok(selectedResult(providerId, source, {
					...evaluated,
					profile: evaluated.profile
				}, statuses));
			}
			async #selectAutomatically(context) {
				const { baseline, signal, target, scope } = context;
				const results = await Promise.all(this.#providers.map(async (provider) => {
					const status = baseline.find(({ provider: identity }) => identity.id === provider.identity().id);
					if (status === undefined) throw new TypeError("Registered provider is absent from discovery output");
					return status.availability.status === "available" && status.targetSupport.status === "supported" ? evaluateAnalysisProviderCandidate(provider, status, target, {
						signal,
						resourceScope: this.#profileOwner,
						scope
					}) : ok({
						candidate: provider,
						status
					});
				}));
				const evaluations = results.flatMap((result) => result.ok ? [result.value] : []);
				const failures = results.flatMap((result, index) => {
					const error = result.ok ? result.value.profileError : result.error;
					return error === undefined ? [] : [{
						providerId: this.#providers[index].identity().id,
						error
					}];
				});
				if (results.some((result) => !result.ok) || failures.some(({ error }) => error.cleanupIncomplete) || signalIsAborted(signal)) return err(providerInspectionFailure(failures, { operation: "resolve_analysis_profile" }, signal));
				const statuses = evaluations.map(({ status }) => status);
				const usable = evaluations.filter((evaluation) => evaluation.profile !== undefined);
				if (usable.length === 0) return ok({
					requestedProviderId: "auto",
					binding: null,
					candidates: statuses
				});
				if (usable.length > 1) return err(selectionError("ambiguous", "auto", usable.map(({ status }) => status), { rejectionCandidates: statuses }));
				const selected = usable[0];
				if (selected === undefined) throw new TypeError("Usable provider selection disappeared");
				return ok(selectedResult("auto", "auto-single-candidate", selected, statuses));
			}
		};
		candidateStatus = async (provider, target, context) => {
			const { signal, scope, resourceScope, operation } = context;
			if (signal.aborted) throw new AnalysisCancelledError(operation, { cause: signal.reason });
			let readiness;
			try {
				readiness = provider.inspectReadinessSnapshot === undefined ? {
					availability: await provider.inspectAvailability({
						signal,
						scope,
						resourceScope
					}),
					capabilities: provider.capabilities()
				} : await provider.inspectReadinessSnapshot({
					signal,
					scope,
					resourceScope
				});
			} catch (cause) {
				const availability = operation === "binary_session" ? ownedProcessPrerequisiteAvailability(cause) : undefined;
				if (availability === undefined) throw cause;
				readiness = {
					availability,
					capabilities: provider.capabilities()
				};
			}
			return await projectCandidateStatus(provider, target, readiness, {
				signal,
				scope,
				resourceScope
			});
		};
		projectCandidateStatus = async (provider, target, readiness, options) => {
			return {
				provider: structuredClone(provider.identity()),
				availability: cloneAvailability(readiness.availability),
				targetSupport: target === undefined ? {
					status: "unknown",
					code: null,
					reason: "No target is open.",
					diagnostics: {}
				} : cloneTargetSupport(await (provider.inspectTargetSupportWithOptions?.(target, options) ?? provider.inspectTargetSupport(target))),
				selected: false,
				capabilities: readiness.capabilities.map((capability) => structuredClone(capability))
			};
		};
		signalIsAborted = (signal) => signal?.aborted === true;
		selectedResult = (requestedProviderId, source, evaluated, statuses) => {
			const identity = evaluated.profile.provider;
			const capabilities = evaluated.status.capabilities.map((capability) => ({
				...capability,
				provider: structuredClone(identity)
			}));
			const selectedStatus = {
				...evaluated.status,
				provider: structuredClone(identity),
				selected: true,
				capabilities
			};
			return {
				requestedProviderId,
				binding: {
					provider: evaluated.candidate,
					identity: structuredClone(identity),
					selectionSource: source,
					profile: structuredClone(evaluated.profile),
					...evaluated.createClient === undefined ? {} : { createClient: evaluated.createClient },
					capabilities
				},
				candidates: replaceCandidate(statuses, selectedStatus)
			};
		};
		replaceCandidate = (statuses, replacement) => statuses.map((status) => status.provider.id === replacement.provider.id ? replacement : status);
		selectionError = (reason, requestedProviderId, candidateChoices, options = {}) => new ProviderSelectionError({
			...options.refusal,
			operation: options.operation ?? "open_binary",
			reason,
			requestedProviderId,
			candidateIds: candidateChoices.map(({ provider }) => provider.id),
			rejections: candidateRejections(options.rejectionCandidates ?? candidateChoices)
		});
		candidateRejections = (candidates) => candidates.flatMap((candidate) => {
			const rejections = [];
			if (candidate.availability.status === "unavailable") rejections.push(selectedRejection(candidate, "availability", candidate.availability));
			if (candidate.targetSupport.status === "unsupported") rejections.push(selectedRejection(candidate, "target", candidate.targetSupport));
			return rejections;
		});
		selectedRejection = (candidate, origin, rejection) => ({
			providerId: candidate.provider.id,
			origin,
			code: rejection.code,
			reason: rejection.reason,
			diagnostics: rejection.diagnostics
		});
		cloneAvailability = (availability) => ({
			...availability,
			diagnostics: jsonObjectSchema.parse(availability.diagnostics)
		});
		cloneTargetSupport = (support) => ({
			...support,
			diagnostics: jsonObjectSchema.parse(support.diagnostics)
		});
		providerInspectionFailure = (failures, context, signal) => {
			const primary = failures.find(({ error }) => !(error instanceof AnalysisCancelledError)) ?? failures[0];
			if (primary === undefined) return new AnalysisCancelledError(context.operation === "resolve_analysis_profile" ? "open_binary" : context.operation, { cause: signal?.reason });
			if (failures.length === 1 && (context.operation === "resolve_analysis_profile" || context.candidates.length === 0)) return primary.error;
			const cleanupFailures = failures.filter(({ error }) => error.cleanupIncomplete).map(({ error }) => error);
			const options = {
				diagnostics: {
					[context.operation === "resolve_analysis_profile" ? "profile_errors" : "readiness_errors"]: failures.map(({ providerId, error }) => ({
						provider_id: providerId,
						error: projectAnalysisError(error)
					})),
					...context.operation === "resolve_analysis_profile" ? {} : { readiness_candidates: jsonValueSchema.parse(context.candidates) }
				},
				...primary.error.capturedOutput === undefined ? {} : { capturedOutput: primary.error.capturedOutput },
				...primary.error.partialObservation === undefined ? {} : { partialObservation: primary.error.partialObservation },
				...cleanupFailures.length === 0 ? {} : {
					cleanupPrimary: primary.error,
					cleanup: {
						reason: cleanupFailures.map((error) => error.message).join("; "),
						resources: [...new Set(cleanupFailures.flatMap((error) => error.cleanupResources))]
					}
				}
			};
			const failure = primary.error instanceof AnalysisCancelledError ? new AnalysisCancelledError(context.operation === "resolve_analysis_profile" ? "open_binary" : context.operation, {
				...options,
				cause: primary.error.cause
			}) : new ProviderAdapterError("rea", context.operation, {
				...options,
				userMessage: projectAnalysisError(primary.error).message,
				cause: new AggregateError(failures.map(({ error }) => error), "Provider inspections failed", { cause: primary.error })
			});
			return failure.bindCleanupDependencies(cleanupFailures);
		};
	})))();
}

//#endregion
//#region dist/application/investigation/UnknownEvidence.js
var UNKNOWN_REGISTRY_PROVIDER, unknownMutationEvidence, unknownEvidenceLinks;
function init_UnknownEvidence() {
	return (init_UnknownEvidence = __esmMin((() => {
		init_evidence();
		UNKNOWN_REGISTRY_PROVIDER = {
			id: "rea-unknown-registry",
			name: "REA residual unknown registry",
			version: "1"
		};
		unknownMutationEvidence = (target, mutation) => createEvidence(target, UNKNOWN_REGISTRY_PROVIDER, {
			predicateType: "rea.residual-unknown-mutation",
			operation: mutation.operation,
			parameters: { ...mutation.input },
			result: mutation.operation === "record_unknown" ? {
				action: "record",
				question: mutation.input.question,
				required_authority: mutation.input.required_authority,
				required_confidence: mutation.input.required_confidence
			} : {
				action: "update",
				status: mutation.input.status
			},
			confidence: "derived",
			authority: "analyst-inference",
			evidenceLinks: unknownEvidenceLinks(mutation.input),
			limitations: ["Registry mutation evidence records analyst intent, not proof of the answer."]
		});
		unknownEvidenceLinks = (input) => [...new Set([
			...input.supporting_evidence_ids,
			...input.contradicting_evidence_ids,
			..."resolution" in input && input.resolution !== null ? input.resolution.evidence_ids : []
		])];
	})))();
}

//#endregion
//#region dist/application/investigation/InvestigationRecords.js
var InvestigationRecords;
function init_InvestigationRecords() {
	return (init_InvestigationRecords = __esmMin((() => {
		init_EvidenceLedger();
		init_UnknownEvidence();
		InvestigationRecords = class {
			#evidence = new EvidenceLedger();
			/** Record immutable Evidence idempotently; reject conflicting content. */
			recordEvidence(evidence) {
				return this.#evidence.record(evidence);
			}
			/** Check one semantic Evidence ID without exposing stored values. */
			hasEvidence(evidenceId) {
				return this.#evidence.has(evidenceId);
			}
			/** Return a detached Evidence value for one semantic ID. */
			evidenceById(evidenceId) {
				return this.#evidence.get(evidenceId);
			}
			/** Borrow an immutable authenticated record for a read-only application workflow. */
			evidenceForAnalysis(evidenceId) {
				return this.#evidence.forAnalysis(evidenceId);
			}
			/** Export a detached deterministic bundle of Evidence and Unknown revisions. */
			exportEvidenceBundle() {
				return this.#evidence.export();
			}
			/** Borrow an authenticated immutable bundle snapshot without copying its records. */
			immutableEvidenceBundle() {
				return this.#evidence.immutableBundle();
			}
			/** Atomically merge a bundle and report changes for the owner's post-commit observers. */
			mergeEvidenceBundle(bundle) {
				return this.#evidence.import(bundle);
			}
			/** Clear records when the owning runtime applies its existing lifecycle policy. */
			clear() {
				this.#evidence.clear();
			}
			/** Record an Unknown with an explicitly supplied Evidence subject, if any. */
			recordUnknown(input, target) {
				return this.#evidence.recordUnknown(input, unknownMutationEvidence(target, {
					operation: "record_unknown",
					input
				}));
			}
			/** Commit derived Evidence and its Unknown atomically without an implicit subject. */
			recordEvidenceWithUnknown(evidence, input) {
				return this.#evidence.recordWithUnknown(evidence, input, unknownMutationEvidence(undefined, {
					operation: "record_unknown",
					input
				}));
			}
			/** Update an optimistic revision with an explicitly supplied Evidence subject. */
			updateUnknown(input, target) {
				const evidence = unknownMutationEvidence(target, {
					operation: "update_unknown",
					input
				});
				return this.#evidence.updateUnknown(input, evidence);
			}
			/** Return detached current Unknown revisions matching the selected filters. */
			listUnknowns(filters = {}) {
				return this.#evidence.listUnknowns(filters);
			}
			listUnknownsPage(query = {}) {
				return this.#evidence.listUnknownsPage(query);
			}
			/** Verify registry consistency without asserting the answer is true. */
			verifyUnknownResolution(unknownId) {
				return this.#evidence.verifyUnknownResolution(unknownId);
			}
		};
	})))();
}

//#endregion
//#region dist/domain/savedAnalysisSnapshot.js
var retainSavedAnalysisSnapshot;
function init_savedAnalysisSnapshot() {
	return (init_savedAnalysisSnapshot = __esmMin((() => {
		retainSavedAnalysisSnapshot = (error, receipt) => {
			error.partialObservation = {
				saved_snapshot: Object.freeze({ ...receipt }),
				...error.partialObservation === undefined ? {} : { cleanup_observation: error.partialObservation }
			};
			return error;
		};
	})))();
}

//#endregion
//#region dist/application/binary/CompositeProvider.js
var compositeProviderIdentity, closeCompositeClients, executeCompositeHealth, CompositeProvider;
function init_CompositeProvider() {
	return (init_CompositeProvider = __esmMin((() => {
		init_analysisErrorCore();
		init_providerCleanupError();
		init_providerAdapterError();
		init_analysisErrorProjection();
		init_result();
		init_AnalysisClientCleanup();
		init_unicodeCodePointOrder();
		compositeProviderIdentity = (identities) => ({
			id: `composite:${identities.map(({ id }) => id).sort().join("+")}`,
			name: "REA composite analysis provider",
			version: null
		});
		closeCompositeClients = (identity, clients) => {
			const completed = new Set();
			return async (options) => {
				const outcomes = await Promise.all([...clients.entries()].map(async ([provider, client]) => {
					const providerId = provider.identity().id;
					if (completed.has(client)) return {
						providerId,
						result: ok(null)
					};
					const result = await closeAnalysisClient(client, providerId, options);
					if (result.ok) completed.add(client);
					return {
						providerId,
						result
					};
				}));
				const failures = outcomes.flatMap(({ providerId, result }) => result.ok ? [] : [{
					providerId,
					error: result.error
				}]);
				if (failures.length === 0) return ok(null);
				if (failures.length === 1) {
					const failure = failures[0];
					if (failure !== undefined) return err(failure.error);
				}
				const resources = [...new Set(failures.flatMap(({ error }) => error.cleanupResources))];
				return err(new ProviderCleanupError(identity.id, resources, {
					reason: "Multiple composed provider clients could not be confirmed closed.",
					failures: failures.map(({ providerId, error }) => ({
						provider_id: providerId,
						message: error.message,
						resources: [...error.cleanupResources],
						...error.diagnostics === undefined ? {} : { diagnostics: error.diagnostics }
					}))
				}, {
					remediationAction: [...new Set(failures.map(({ error }) => projectAnalysisError(error).remediation.action))].join("\n"),
					cause: new AggregateError(failures.map(({ error }) => error), "Composed provider cleanup failed.")
				}).bindCleanupDependencies(failures.map(({ error }) => error).filter((error) => error.cleanupIncomplete)));
			};
		};
		executeCompositeHealth = async (identity, clients, options) => {
			for (const [provider, client] of clients) {
				const health = client.operationHealthSnapshot?.();
				if (health !== undefined && health.state !== "idle" && health.state !== "busy") return err(new ProviderAdapterError(provider.identity().id, "health", { diagnostics: { reason: `instantiated provider client is ${health.state}` } }));
				const checked = await client.execute("health", {}, options);
				if (!checked.ok) return checked;
			}
			return ok({
				result: null,
				rawResult: null,
				provider: identity,
				limitations: [],
				locations: [],
				subject: null
			});
		};
		CompositeProvider = class {
			providers;
			#identity;
			#capabilities;
			#providerByOperation;
			#boundClientFactories;
			constructor(providers, boundClientFactories = new Map()) {
				this.providers = providers;
				this.#boundClientFactories = boundClientFactories;
				if (providers.length === 0) throw new RangeError("CompositeProvider requires at least one provider");
				this.#identity = Object.freeze(compositeProviderIdentity(providers.map((provider) => provider.identity())));
				const routes = new Map();
				const capabilities = [];
				for (const provider of providers) {
					for (const descriptor of provider.capabilities()) {
						if (routes.has(descriptor.operation)) throw new TypeError(`Multiple providers declare operation ${descriptor.operation}`);
						routes.set(descriptor.operation, provider);
						capabilities.push(descriptor);
					}
				}
				this.#providerByOperation = routes;
				this.#capabilities = Object.freeze(capabilities.sort((left, right) => compareUnicodeCodePoints(left.operation, right.operation) || compareUnicodeCodePoints(left.provider.id, right.provider.id)));
			}
			identity() {
				return this.#identity;
			}
			capabilities() {
				return this.#capabilities;
			}
			createClient(target, profile, context) {
				const clients = new Map();
				const clientFor = (provider) => {
					const existing = clients.get(provider);
					if (existing !== undefined) return existing;
					const providerProfile = profile?.provider.id === provider.identity().id ? profile : undefined;
					const factory = this.#boundClientFactories.get(provider.identity().id);
					const created = factory !== undefined && providerProfile !== undefined ? factory(target, providerProfile, context) : provider.createClient(target, providerProfile, context);
					clients.set(provider, created);
					return created;
				};
				let closed = false;
				const closeClients = closeCompositeClients(this.#identity, clients);
				const close = (options) => {
					closed = true;
					return closeClients(options);
				};
				return {
					executeIfReady: (operation, parameters, options) => {
						const provider = this.#providerByOperation.get(operation);
						const client = provider === undefined || closed ? undefined : clients.get(provider);
						return client?.executeIfReady?.(operation, parameters, options) ?? Promise.resolve(undefined);
					},
					execute: async (operation, parameters, options) => {
						if (closed) return err(new ProviderAdapterError(this.#identity.id, operation, { diagnostics: { reason: "client_closed" } }));
						if (operation === "health") return executeCompositeHealth(this.#identity, clients, options);
						const provider = this.#providerByOperation.get(operation);
						return provider === undefined ? Promise.resolve(err(new AnalysisCapabilityUnavailableError(this.#identity.id, operation, "operation is not declared by this provider set"))) : clientFor(provider).execute(operation, parameters, options);
					},
					runtimeLineageSnapshots: () => [...clients.values()].flatMap((client) => client.runtimeLineageSnapshots?.() ?? []).sort((left, right) => compareUnicodeCodePoints(left.provider.id, right.provider.id)),
					requestActivitySnapshots: () => [...clients.values()].flatMap((client) => client.requestActivitySnapshots?.() ?? []).sort((left, right) => compareUnicodeCodePoints(left.provider.id, right.provider.id)),
					reuseReadiness: () => {
						if (closed) return "blocked";
						const states = [...clients.values()].map((client) => client.reuseReadiness?.() ?? "unknown");
						if (states.some((state) => state === "blocked")) return "blocked";
						return states.some((state) => state === "unknown") ? "unknown" : "ready";
					},
					operationHealthSnapshot: () => {
						const snapshots = [...clients.values()].map((client) => client.operationHealthSnapshot?.());
						const failed = snapshots.find((snapshot) => snapshot !== undefined && (snapshot.state === "exited" || snapshot.state === "unreachable" || snapshot.state === "not_started"));
						if (failed !== undefined) return failed;
						const nonIdle = snapshots.find((snapshot) => snapshot !== undefined && snapshot.state !== "idle");
						if (nonIdle !== undefined) return nonIdle;
						if (snapshots.some((snapshot) => snapshot === undefined)) return undefined;
						return snapshots[0];
					},
					close
				};
			}
		};
	})))();
}

//#endregion
//#region dist/application/binary/SessionProviderRouter.js
var SessionProviderRouter, selectableRoute, emptyClient, emptyProviderIdentity, capabilityMap, assertDisjoint, assertUniqueProviderIds;
function init_SessionProviderRouter() {
	return (init_SessionProviderRouter = __esmMin((() => {
		init_analysisErrorCore();
		init_providerSelectionError();
		init_result();
		init_AnalysisProviderRegistry();
		init_CompositeProvider();
		SessionProviderRouter = class SessionProviderRouter {
			registry;
			auxiliaryProviders;
			route;
			constructor(registry, auxiliaryProviders, route) {
				this.registry = registry;
				this.auxiliaryProviders = auxiliaryProviders;
				this.route = route;
			}
			/** Create selection-aware routing while keeping auxiliary families disjoint. */
			static selectable(registry, auxiliaryProviders) {
				const identities = [...registry.identities(), ...auxiliaryProviders.map((provider) => provider.identity())];
				assertUniqueProviderIds(identities);
				const auxiliaryOperations = assertDisjoint(auxiliaryProviders);
				for (const operation of registry.declaredOperations()) if (auxiliaryOperations.has(operation)) throw new TypeError(`Deep and auxiliary providers both declare operation ${operation}`);
				const initialRoute = selectableRoute(auxiliaryProviders, undefined);
				return new SessionProviderRouter(registry, [...auxiliaryProviders], initialRoute);
			}
			/** Target-free routes and discovery metadata. */
			initialRoute() {
				return this.route;
			}
			/** Close provider owners not represented by the currently bound client. */
			closeOwnedResources() {
				return this.registry.closeOwnedResources();
			}
			/** Report retained candidate cleanup without performing cleanup work. */
			hasPendingOwnedResources() {
				return this.registry.hasPendingOwnedResources();
			}
			/** Resolve target routes before any provider client is created. */
			async resolve(target, providerId, signal) {
				const resolutionOptions = signal === undefined ? undefined : { signal };
				const selected = await this.registry.select(target, providerId, resolutionOptions);
				return selected.ok ? ok(selectableRoute(this.auxiliaryProviders, selected.value)) : selected;
			}
			/** Candidate status authoritative for the active or target-free route. */
			async candidateStatuses(route, signal) {
				return route.selection?.candidates ?? this.registry.candidates(undefined, signal === undefined ? {} : { signal });
			}
			/** Produce exact candidate rejections for an intentionally unbound route. */
			unboundOperationError(operation, route) {
				if (route.binding !== null || route.selection === undefined || !this.registry.declaredOperations().includes(operation)) return undefined;
				return this.registry.unboundOperationError(operation, route.selection);
			}
		};
		selectableRoute = (auxiliaryProviders, selection) => {
			const binding = selection?.binding ?? null;
			const providers = [...auxiliaryProviders, ...binding === null ? [] : [binding.provider]];
			const provider = binding === null && providers.length === 1 ? providers[0] : providers.length === 0 ? undefined : new CompositeProvider(providers, binding?.createClient === undefined ? new Map() : new Map([[binding.identity.id, binding.createClient]]));
			const identity = provider?.identity() ?? emptyProviderIdentity();
			const capabilities = capabilityMap([...auxiliaryProviders.flatMap((auxiliary) => auxiliary.capabilities()), ...binding?.capabilities ?? []]);
			return {
				identity,
				capabilities,
				profile: binding?.profile ?? null,
				binding,
				selection,
				createClient: (target, context) => provider?.createClient(target, binding?.profile, context) ?? emptyClient(identity)
			};
		};
		emptyClient = (identity) => ({
			execute: (operation) => operation === "health" ? Promise.resolve(ok({
				result: null,
				rawResult: null,
				provider: identity,
				limitations: [],
				locations: [],
				subject: null
			})) : Promise.resolve(err(new AnalysisCapabilityUnavailableError(identity.id, operation, "operation is not declared by this provider set"))),
			close: () => Promise.resolve(ok(null))
		});
		emptyProviderIdentity = () => ({
			id: "composite:none",
			name: "REA composite analysis provider",
			version: null
		});
		capabilityMap = (capabilities) => new Map(capabilities.map((descriptor) => [descriptor.operation, descriptor]));
		assertDisjoint = (providers) => {
			const routes = new Set();
			for (const provider of providers) for (const { operation } of provider.capabilities()) {
				if (routes.has(operation)) throw new TypeError(`Multiple auxiliary providers declare operation ${operation}`);
				routes.add(operation);
			}
			return routes;
		};
		assertUniqueProviderIds = (identities) => {
			const ids = new Set();
			for (const identity of identities) {
				if (ids.has(identity.id)) throw new TypeError(`Duplicate configured provider ID: ${identity.id}`);
				ids.add(identity.id);
			}
		};
	})))();
}

//#endregion
//#region dist/application/binary/AnalysisSnapshotFiles.js
var READ_OPERATION, readAnalysisSnapshot, snapshotEntryReader, writeAnalysisSnapshot, snapshotValidationMessage;
function init_AnalysisSnapshotFiles() {
	return (init_AnalysisSnapshotFiles = __esmMin((() => {
		init_analysisSnapshot();
		init_evidenceErrors();
		init_result();
		init_analysisErrorCore();
		init_JsonFiles();
		READ_OPERATION = "open_binary";
		readAnalysisSnapshot = async (path, signal, resources) => {
			const entries = snapshotEntryReader("provider");
			const workflows = snapshotEntryReader("workflow");
			const header = {};
			const metadata = new Map([
				"target",
				"binding",
				"evidence_bundle"
			].map((name) => [name, {
				mode: "value",
				begin: () => {
					delete header[name];
				},
				accept: (value) => {
					header[name] = value;
				},
				reject: (cause) => {
					throw cause;
				}
			}]));
			try {
				const loaded = await readJsonObjectMembersFile(path, [new Map([["entries", entries.reader], ["workflow_entries", workflows.reader]]), metadata], signal, resources, READ_OPERATION);
				if (!loaded.ok) return loaded;
				signal?.throwIfAborted();
				const snapshot = parsePreparedAnalysisSnapshot(header, entries.finish(), workflows.finish());
				await setImmediate();
				signal?.throwIfAborted();
				return ok(snapshot);
			} catch (cause) {
				if (signal?.aborted === true) return err(new AnalysisCancelledError(READ_OPERATION, { cause: signal.reason }));
				return err(new EvidenceIntegrityError(snapshotValidationMessage(cause), { cause }));
			}
		};
		snapshotEntryReader = (kind) => {
			let seen = false;
			let entries = [];
			let failure;
			const reader = {
				mode: "array",
				begin: () => {
					seen = true;
					entries = [];
					failure = undefined;
				},
				accept: (value) => {
					if (failure === undefined) entries.push(prepareSnapshotEntry(value, kind));
				},
				reject: (cause) => {
					failure ??= { cause };
				}
			};
			return {
				reader,
				finish: () => {
					if (!seen) throw new TypeError(`Analysis snapshot ${kind === "provider" ? "entries" : "workflow_entries"} is missing`);
					if (failure !== undefined) throw failure.cause;
					return entries;
				}
			};
		};
		writeAnalysisSnapshot = async (snapshot, path, overwrite, resources) => {
			let encoded;
			try {
				encoded = serializeAnalysisSnapshot(snapshot);
			} catch (cause) {
				return err(new EvidenceIntegrityError(snapshotValidationMessage(cause), { cause }));
			}
			return writeTextFile(encoded, path, overwrite, resources);
		};
		snapshotValidationMessage = (cause) => cause instanceof TypeError ? cause.message : "Analysis snapshot validation failed";
	})))();
}

//#endregion
//#region dist/application/binary/BinarySessionRecords.js
var SNAPSHOT_MUTATION_RECOVERY, snapshotUnavailable, BinarySessionRecords;
function init_BinarySessionRecords() {
	return (init_BinarySessionRecords = __esmMin((() => {
		init_analysisProfile();
		init_evidenceBundle();
		init_evidenceErrors();
		init_analysisErrorCore();
		init_result();
		init_AnalysisSnapshotCache();
		init_InvestigationRecords();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_RegularFileRead();
		init_AnalysisSnapshotFiles();
		init_providerCleanupError();
		init_WorkflowAnalysisProfile();
		init_ProfilelessNativeWorkflowSnapshot();
		SNAPSHOT_MUTATION_RECOVERY = "Export session observations through export_evidence_bundle if needed. Close the active target without saving a snapshot, then reopen it before importing or saving a snapshot.";
		snapshotUnavailable = (reason) => new AnalysisCapabilityUnavailableError("rea", "export_analysis_snapshot", reason, {
			userMessage: `Analysis snapshot unavailable: ${reason}`,
			remediationAction: "Export session observations with export_evidence_bundle if needed, or call close_binary without snapshot_path to close the session."
		});
		BinarySessionRecords = class {
			#records;
			fileResources = new ArtifactResourceScope();
			resourceScope = {
				retain: (owner, resource) => this.fileResources.retain({
					kind: "lease",
					resource,
					lease: { release: () => owner.close() }
				}),
				run: (operation) => this.fileResources.run(operation)
			};
			get hasPendingFileResources() {
				return this.fileResources.hasPending;
			}
			#snapshot = new AnalysisSnapshotCache();
			#snapshotInvalidated = false;
			#snapshotListeners = new Set();
			constructor(records = new InvestigationRecords()) {
				this.#records = records;
			}
			/** Observe changes to the mutable current analysis snapshot resource. */
			onAnalysisSnapshotChanged(listener) {
				this.#snapshotListeners.add(listener);
				return () => this.#snapshotListeners.delete(listener);
			}
			recordEvidence(evidence) {
				const recorded = this.#records.recordEvidence(evidence);
				if (recorded.ok && recorded.value === "added") this.#emitSnapshotChanged();
				return recorded;
			}
			hasEvidence(evidenceId) {
				return this.#records.hasEvidence(evidenceId);
			}
			evidenceById(evidenceId) {
				return this.#records.evidenceById(evidenceId);
			}
			/** Borrow immutable investigation Evidence without copying a complete graph. */
			evidenceForAnalysis(evidenceId) {
				return this.#records.evidenceForAnalysis(evidenceId);
			}
			exportEvidenceBundle() {
				return this.#records.exportEvidenceBundle();
			}
			/** Borrow the record owner's immutable bundle for read-only workflows. */
			immutableEvidenceBundle() {
				return this.#records.immutableEvidenceBundle();
			}
			/** Read one snapshot while retaining failed descriptors under this session. */
			readAnalysisSnapshot(path, signal) {
				return readAnalysisSnapshot(path, signal, this.fileResources);
			}
			/** Persist one provider-neutral snapshot under this session's resource owner. */
			writeAnalysisSnapshot(snapshot, path, overwrite) {
				return writeAnalysisSnapshot(snapshot, path, overwrite, this.fileResources);
			}
			/** Retry retained target reads and snapshot files at the owning session shutdown. */
			async closeFileResources() {
				try {
					await this.fileResources.retryCleanup();
					return ok(null);
				} catch (cause) {
					const observation = ArtifactReaderFailure.cleanupObservation(cause, "analysis session files");
					const error = new ProviderCleanupError("rea", observation.resources, { reason: observation.reason }, {
						cause,
						operation: "close_binary"
					});
					bindRegularFileCleanup(cause, error);
					return err(error);
				}
			}
			importEvidenceBundle(bundle) {
				const imported = this.#records.mergeEvidenceBundle(bundle);
				if (!imported.ok) return imported;
				this.#snapshot.refreshEvidenceMetadata(imported.value.replacements);
				if (imported.value.changed) this.#emitSnapshotChanged();
				return ok({
					recordsAdded: imported.value.recordsAdded,
					unknownsAdded: imported.value.unknownsAdded,
					totalRecords: this.#records.immutableEvidenceBundle().records.length
				});
			}
			exportAnalysisSnapshot() {
				const active = this.activeAnalysisBinding();
				if (this.#snapshotInvalidated) return err(new EvidenceIntegrityError("Analysis snapshots are unavailable because analysis metadata may have changed", { userMessage: `Analysis snapshots are unavailable because analysis metadata may have changed. ${SNAPSHOT_MUTATION_RECOVERY}` }));
				const target = active?.target;
				const profile = active?.profile ?? active?.profilelessWorkflowProfile ?? undefined;
				if (target !== undefined && profile === undefined) return err(snapshotUnavailable("The active target has no provider analysis profile for a snapshot."));
				if (active?.profile === null && (target === undefined || profile === undefined || !this.#snapshot.matches(target, profile) || this.#snapshot.entries().length !== 0 || !hasOnlyProfilelessNativeDispatchEntries(this.#snapshot.workflowEntries(), profile))) return err(snapshotUnavailable("The active session does not have a supported snapshot binding with replayable workflow observations for this target."));
				return this.#snapshot.export(target, profile, target === undefined ? this.#records.exportEvidenceBundle() : evidenceBundleForTarget(this.#records.exportEvidenceBundle(), target.sha256));
			}
			importAnalysisSnapshot(snapshot) {
				const active = this.activeAnalysisBinding();
				if (active !== undefined && this.#snapshotInvalidated) return err(new EvidenceIntegrityError("Analysis snapshots cannot be imported because analysis metadata may have changed", { userMessage: `Analysis snapshots cannot be imported because analysis metadata may have changed. ${SNAPSHOT_MUTATION_RECOVERY}` }));
				const profile = active?.profile ?? active?.profilelessWorkflowProfile;
				if (active?.profile === null && (profile === undefined || !isProfilelessNativeDispatchSnapshot(snapshot, active.target, profile))) return err(new AnalysisSnapshotMismatchError("Analysis snapshot profile_mismatch: the snapshot is not bound to the active native dispatch reader"));
				const imported = this.#snapshot.import(snapshot, active === undefined ? undefined : profile === undefined ? undefined : {
					target: active.target,
					profile
				}, (bundle) => {
					const imported = this.#records.mergeEvidenceBundle(bundle);
					if (!imported.ok) return imported;
					this.#snapshot.refreshEvidenceMetadata(imported.value.replacements);
					return ok(imported.value.recordsAdded);
				});
				if (imported.ok) this.#emitSnapshotChanged();
				return imported;
			}
			matchesSnapshot(target, profile) {
				return this.#snapshot.matches(target, profile ?? undefined);
			}
			selectSnapshot(target, profile) {
				this.#snapshot.select(target, profile);
				this.#emitSnapshotChanged();
			}
			lookupSnapshot(target, profile, operation, parameters) {
				if (this.#snapshotInvalidated) return undefined;
				return this.#snapshot.lookup(target, profile, operation, parameters);
			}
			recordSnapshot(input) {
				if (this.#snapshotInvalidated) return;
				this.#snapshot.record(input);
				this.#emitSnapshotChanged();
			}
			/** Retain one derived workflow result alongside its provider cache entries. */
			recordWorkflowSnapshot(input) {
				const active = this.activeAnalysisBinding();
				if (active === undefined) return err(new EvidenceIntegrityError("Workflow snapshot entries require an active concrete provider profile"));
				if (this.#snapshotInvalidated) return ok(null);
				const profile = active.profile ?? active.profilelessWorkflowProfile;
				if (profile === undefined || !analysisProfilesEqual(profile, input.bindingProfile) || !analysisProfilesEqual(input.execution.analysisProfile, workflowAnalysisProfile(profile, input.operation)) || active.profile === null && input.operation !== "inspect_native_dispatch_metadata") return err(new EvidenceIntegrityError("Workflow snapshot entry does not match the active reader profile"));
				try {
					this.#snapshot.recordWorkflow({
						target: active.target,
						profile,
						...input
					});
					this.#emitSnapshotChanged();
					return ok(null);
				} catch (cause) {
					return err(new EvidenceIntegrityError(cause instanceof Error ? cause.message : "Workflow snapshot entry validation failed", { cause }));
				}
			}
			invalidateSnapshot() {
				this.#snapshot.clear();
				this.#snapshotInvalidated = true;
				this.#emitSnapshotChanged();
			}
			resetSnapshotInvalidation() {
				if (!this.#snapshotInvalidated) return;
				this.#snapshot.clear();
				this.#snapshotInvalidated = false;
				this.#emitSnapshotChanged();
			}
			clearSnapshot() {
				this.#snapshot.clear();
				this.#emitSnapshotChanged();
			}
			clearSessionRecords() {
				this.#records.clear();
				this.#snapshot.clear();
				this.#snapshotInvalidated = false;
				this.#emitSnapshotChanged();
			}
			#emitSnapshotChanged() {
				for (const listener of this.#snapshotListeners) {
					try {
						const notification = listener();
						if (notification !== undefined) void notification.catch((cause) => {
							void cause;
						});
					} catch (cause) {
						void cause;
					}
				}
			}
			recordUnknown(input) {
				const target = this.activeAnalysisBinding()?.target;
				const recorded = this.#records.recordUnknown(input, target);
				if (recorded.ok) this.#emitSnapshotChanged();
				return recorded;
			}
			recordEvidenceWithUnknown(evidence, input) {
				const recorded = this.#records.recordEvidenceWithUnknown(evidence, input);
				if (recorded.ok) this.#emitSnapshotChanged();
				return recorded;
			}
			updateUnknown(input) {
				const target = this.activeAnalysisBinding()?.target;
				const updated = this.#records.updateUnknown(input, target);
				if (updated.ok) this.#emitSnapshotChanged();
				return updated;
			}
			listUnknowns(filters = {}) {
				return this.#records.listUnknowns(filters);
			}
			listUnknownsPage(query = {}) {
				return this.#records.listUnknownsPage(query);
			}
			verifyUnknownResolution(unknownId) {
				return this.#records.verifyUnknownResolution(unknownId);
			}
		};
	})))();
}

//#endregion
//#region dist/application/binary/BinarySessionOpen.js
var resolveSessionOpen, resolveSessionTarget, validateResolvedSessionTarget, sameSessionTarget, validateSnapshot;
function init_BinarySessionOpen() {
	return (init_BinarySessionOpen = __esmMin((() => {
		init_binaryTargetTypes();
		init_analysisSnapshot();
		init_BinaryTargetResolver();
		init_evidenceErrors();
		init_result();
		init_ProfilelessNativeWorkflowSnapshot();
		init_SessionProviderRouter();
		resolveSessionOpen = async (input) => {
			const { path, options } = input;
			const parsed = await parseBinaryTarget(path, {
				resources: input.resources,
				...options.targetKind === undefined ? {} : { targetKind: options.targetKind },
				...options.formatHint === undefined ? {} : { formatHint: options.formatHint },
				...options.architecture === undefined ? {} : { architecture: options.architecture },
				...options.entryPoint === undefined ? {} : { entryPoint: options.entryPoint },
				...options.signal === undefined ? {} : { signal: options.signal }
			});
			if (!parsed.ok) return parsed;
			return resolveSessionTarget({
				...input,
				target: parsed.value
			});
		};
		resolveSessionTarget = async (input) => {
			const { router, current, target, options } = input;
			const sameTarget = sameSessionTarget(current?.target, target);
			const resolvedRoute = sameTarget && options.providerId === undefined && current !== undefined ? {
				ok: true,
				value: current.route
			} : await router.resolve(target, options.providerId, options.signal);
			if (!resolvedRoute.ok) return resolvedRoute;
			return validateResolvedSessionTarget({
				...input,
				route: resolvedRoute.value
			});
		};
		validateResolvedSessionTarget = (input) => {
			const { current, target, route, options, stagedSnapshotMatches } = input;
			const sameTarget = sameSessionTarget(current?.target, target);
			const snapshotError = validateSnapshot({
				snapshot: options.snapshot,
				target,
				profile: route.profile,
				profilelessWorkflowProfile: profilelessNativeDispatchProfile(route),
				current,
				stagedSnapshotMatches
			});
			if (snapshotError !== undefined) return err(snapshotError);
			return {
				ok: true,
				value: {
					target,
					route,
					sameTarget
				}
			};
		};
		sameSessionTarget = (current, target) => current !== undefined && current.path === target.path && (current.sourcePath ?? current.path) === (target.sourcePath ?? target.path) && artifactTargetSelectedPath(current) === artifactTargetSelectedPath(target) && snapshotMatchesTarget(snapshotTarget(current), target);
		validateSnapshot = ({ snapshot, target, profile, profilelessWorkflowProfile, current, stagedSnapshotMatches }) => {
			if (snapshot !== undefined && (profile === null ? profilelessWorkflowProfile === undefined || !isProfilelessNativeDispatchSnapshot(snapshot, target, profilelessWorkflowProfile) : !snapshotMatchesBinding(snapshot, target, profile))) return new AnalysisSnapshotMismatchError("Analysis snapshot profile_mismatch: target, provider, or analysis profile does not match the requested binary");
			if (current === undefined && !stagedSnapshotMatches(target, profile ?? profilelessWorkflowProfile ?? null)) return new AnalysisSnapshotMismatchError("Analysis snapshot profile_mismatch: staged target, provider, or analysis profile does not match");
			return undefined;
		};
	})))();
}

//#endregion
//#region dist/application/binary/BinarySessionExecution.js
var prepareSessionExecution, commitExecutionProfile, bindExecutionTarget, isArtifactBundleSubject;
function init_BinarySessionExecution() {
	return (init_BinarySessionExecution = __esmMin((() => {
		init_binaryTargetTypes();
		init_analysisErrorCore();
		init_configurationErrors();
		init_providerAdapterError();
		init_result();
		init_AnalysisSnapshotCache();
		prepareSessionExecution = (input) => {
			const { active, operation, parameters, nativeSourceAdmitted, unboundOperationError, lookupSnapshot } = input;
			if (active === undefined) return err(new NoBinaryOpenError());
			const capability = active.route.capabilities.get(operation);
			if (capability?.available !== true) {
				const selectionError = unboundOperationError(operation, active.route);
				if (selectionError !== undefined) return err(selectionError);
				return err(new AnalysisCapabilityUnavailableError(active.route.binding?.identity.id ?? active.route.identity.id, operation, capability?.reason ?? "operation is not declared by this provider"));
			}
			const profile = active.profile !== null && capability.provider.id === active.profile.provider.id ? active.profile : undefined;
			const cacheable = profile !== undefined && isSnapshotCacheable(operation, capability, parameters);
			const cached = cacheable && (!requiresNativeSourceAdmissionBeforeReplay(capability.provider.id) || nativeSourceAdmitted) ? lookupSnapshot(active.target, profile, operation, parameters) : undefined;
			return ok({
				active,
				capability,
				profile,
				cacheable,
				cached
			});
		};
		commitExecutionProfile = (operation, result, profile) => {
			if (!result.ok || profile === undefined) return result;
			const provider = result.value.provider;
			if (provider.id !== profile.provider.id || provider.name !== profile.provider.name || provider.version !== profile.provider.version) return err(new ProviderAdapterError(profile.provider.id, `${operation}:profile`));
			return ok({
				...result.value,
				analysisProfile: structuredClone(profile)
			});
		};
		bindExecutionTarget = (result, operation, target) => {
			if (!result.ok) return result;
			const subject = {
				path: target.path,
				sha256: target.sha256,
				format: target.format === "analysis-database" ? "analysis-database" : target.format,
				...target.architecture === undefined ? {} : { architecture: target.architecture }
			};
			if (result.value.subject !== undefined && result.value.subject !== null && result.value.subject.sha256 !== target.sha256 && !isArtifactBundleSubject(operation, result.value.subject, target)) return err(new ProviderAdapterError(result.value.provider.id, `${operation}:subject`));
			return result.value.subject === undefined ? ok({
				...result.value,
				subject
			}) : result;
		};
		isArtifactBundleSubject = (operation, subject, target) => target.bundleInfoPlist !== undefined && (operation === "inventory_artifact" || operation === "inspect_artifact" || operation === "extract_artifact") && subject.path === artifactTargetSelectedPath(target);
	})))();
}

//#endregion
//#region dist/application/binary/BinarySession.js
var sessionCleanupFailure, trackCleanupFailures, unrecordedExecution, BinarySession, isAborted;
function init_BinarySession() {
	return (init_BinarySession = __esmMin((() => {
		init_savedAnalysisSnapshot();
		init_analysisProfile();
		init_analysisErrorCore();
		init_analysisErrorBase();
		init_analysisErrorProjection();
		init_result();
		init_analysisObservation();
		init_SessionProviderRouter();
		init_SessionProviderPolicy();
		init_InvestigationRecords();
		init_recordEvidenceSources();
		init_BinarySessionRecords();
		init_BinarySessionStatus();
		init_BinarySessionOpen();
		init_BinarySessionExecution();
		init_AnalysisClientCleanup();
		init_analysisErrorCleanup();
		init_analysisErrorCancellation();
		init_providerAdapterError();
		init_ProfilelessNativeWorkflowSnapshot();
		init_evidenceErrors();
		init_BinaryTargetResolver();
		init_AppBundleExecutable();
		init_BundleResourceSession();
		sessionCleanupFailure = (primary, cleanup, operation) => {
			const failure = analysisErrorWithCleanupFailure(primary, cleanup, operation);
			return cleanup.cleanupIncomplete ? failure.bindCleanupDependencies([primary, cleanup]) : failure;
		};
		trackCleanupFailures = (signal, operation) => {
			let error;
			let cleanupFailure;
			let cancellation;
			const observed = new Set();
			return {
				get error() {
					return error;
				},
				onFailure: (failure) => {
					if (observed.has(failure) || failure.cleanupPrimary !== undefined && observed.has(failure.cleanupPrimary)) return;
					observed.add(failure);
					if (cleanupFailure === undefined) {
						if (isAborted(signal)) cancellation = new AnalysisCancelledError(operation, { cause: signal?.reason });
						cleanupFailure = failure;
					} else {
						cleanupFailure = cleanupFailure.cleanupIncomplete ? sessionCleanupFailure(cleanupFailure, failure, operation) : analysisErrorWithCleanupFailure(cleanupFailure, failure, operation);
					}
					error = cancellation === undefined ? cleanupFailure : sessionCleanupFailure(cancellation, cleanupFailure, operation);
				}
			};
		};
		unrecordedExecution = (result) => {
			if (!result.ok || !("evidenceId" in result.value)) return result;
			const observation = { ...result.value };
			delete observation.evidenceId;
			return ok(observation);
		};
		BinarySession = class extends BinarySessionRecords {
			#active;
			#externalMutationCleanupFailure;
			#pendingCleanup;
			#transition = Promise.resolve();
			#transitionGeneration = 0;
			#transitionPending = 0;
			/** Process shutdown has begun; later target acquisition must not outlive it. */
			#shutdownStarted = false;
			#calls = new Map();
			#promptCompletionControllers = new Set();
			#providerRouter;
			#bundleResourceFactory;
			#activeBundleResources;
			#pendingBundleResourceCleanup = [];
			#runtimeUnavailability = new Map();
			#availabilityListeners = new Set();
			constructor(providerRouter, records = new InvestigationRecords(), bundleResourceFactory) {
				super(records);
				this.#providerRouter = providerRouter;
				this.#bundleResourceFactory = bundleResourceFactory;
			}
			/** Open an app resource root without requiring CFBundleExecutable. */
			openBundleResources(path, options = {}) {
				return this.#serialize(async (admittedThrough) => {
					const refused = this.#targetAcquisitionRefused("open_bundle_resources");
					if (refused !== undefined) return refused;
					await this.#drainCalls(admittedThrough);
					if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_bundle_resources", { cause: options.signal?.reason }));
					if (this.#externalMutationCleanupFailure?.cleanupIncomplete === true) return err(this.#externalMutationCleanupFailure);
					if (this.#bundleResourceFactory === undefined) return err(new AnalysisCapabilityUnavailableError("bundle-resources", "open_bundle_resources", "No app resource reader is configured."));
					const resolved = await resolveAppBundleResourceRoot(path);
					if (!resolved.ok) return resolved;
					if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_bundle_resources", { cause: options.signal?.reason }));
					const pendingClosed = await this.#retryPendingCleanup();
					if (!pendingClosed.ok) return pendingClosed;
					const pendingResourcesClosed = await this.#retryPendingBundleResourceCleanup();
					if (!pendingResourcesClosed.ok) return pendingResourcesClosed;
					if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_bundle_resources", { cause: options.signal?.reason }));
					const runId = randomUUID();
					let bundleClient;
					try {
						bundleClient = await this.#bundleResourceFactory.createClient(resolved.value);
					} catch (cause) {
						return err(cause instanceof AnalysisError ? cause : new ProviderAdapterError("bundle-resources", "open_bundle_resources", { cause }));
					}
					const candidate = {
						root: resolved.value,
						client: bundleClient.client,
						capabilities: bundleClient.capabilities,
						runId
					};
					const started = await candidate.client.execute("health", {}, options);
					if (!started.ok) {
						this.#pendingBundleResourceCleanup.push(candidate);
						const closed = await this.#retryPendingBundleResourceCleanup();
						return err(closed.ok ? started.error : sessionCleanupFailure(started.error, closed.error, "open_bundle_resources"));
					}
					if (isAborted(options.signal)) {
						const cancelled = new AnalysisCancelledError("open_bundle_resources", { cause: options.signal?.reason });
						this.#pendingBundleResourceCleanup.push(candidate);
						const closed = await this.#retryPendingBundleResourceCleanup();
						return err(closed.ok ? cancelled : sessionCleanupFailure(cancelled, closed.error, "open_bundle_resources"));
					}
					const cleanupFailures = trackCleanupFailures(options.signal, "open_bundle_resources");
					const closed = await this.#closeActive({}, false, cleanupFailures.onFailure);
					if (!closed.ok) {
						this.#pendingBundleResourceCleanup.push(candidate);
						const candidateClosed = await this.#retryPendingBundleResourceCleanup(undefined, cleanupFailures.onFailure);
						const primary = cleanupFailures.error ?? closed.error;
						return err(cleanupFailures.error ?? (candidateClosed.ok ? primary : analysisErrorWithCleanupFailure(primary, candidateClosed.error, "open_bundle_resources")));
					}
					if (isAborted(options.signal)) {
						const cancelled = new AnalysisCancelledError("open_bundle_resources", { cause: options.signal?.reason });
						this.#pendingBundleResourceCleanup.push(candidate);
						const candidateClosed = await this.#retryPendingBundleResourceCleanup(undefined, cleanupFailures.onFailure);
						return err(cleanupFailures.error ?? (candidateClosed.ok ? cancelled : sessionCleanupFailure(cancelled, candidateClosed.error, "open_bundle_resources")));
					}
					this.#activeBundleResources = candidate;
					this.resetSnapshotInvalidation();
					return resolved;
				});
			}
			/**
			* Fast-path liveness gate (#1719): short-circuit only when the retained
			* client is genuinely alive. The probe reads the child's operation health
			* rather than the composite's unconditionally-ok `health`, so a dead child
			* falls through and a real client is started; an aborted caller leaves the
			* session untouched. Returns the fast-path result, or undefined to fall
			* through to the slow path.
			*/
			async #tryRetainedFastPath(retained, target, options) {
				const live = await this.#retainedClientLive(retained.client, options);
				if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				if (!live) return undefined;
				if (options.snapshot !== undefined) {
					const imported = this.importAnalysisSnapshot(options.snapshot);
					if (!imported.ok) return imported;
				}
				return ok(target);
			}
			/** Identify the provider producing evidence for this session. */
			providerIdentity(operation) {
				return routeProviderIdentity(this.#currentRoute(), operation);
			}
			/** External live state cannot be replayed by a direct or composed CLI workflow. */
			allowsSnapshotReplay(operation) {
				if (operation === "decompile_all") return false;
				if (this.#activeBundleResources !== undefined) return false;
				return routeAllowsSnapshotReplay(this.#active?.route, operation);
			}
			invalidateSnapshotForExternalMutation() {
				this.invalidateSnapshot();
			}
			/** Return the selected immutable profile, optionally scoped to an operation. */
			analysisProfile(operation) {
				const profile = this.#active?.profile;
				if (profile === null || profile === undefined) {
					if (operation !== "inspect_native_dispatch_metadata") return undefined;
					return this.#active?.profilelessWorkflowProfile === undefined ? undefined : structuredClone(this.#active.profilelessWorkflowProfile);
				}
				if (operation !== undefined && this.providerIdentity(operation).id !== profile.provider.id) return undefined;
				return structuredClone(profile);
			}
			/** Observe runtime provider-health changes that affect discovery metadata. */
			onAvailabilityChanged(listener) {
				this.#availabilityListeners.add(listener);
				return () => this.#availabilityListeners.delete(listener);
			}
			/** Resolve target identity under this session's file cleanup owner. */
			resolveTarget(path, options = {}) {
				return parseBinaryTarget(path, {
					...options,
					resources: this.fileResources
				});
			}
			/** Resolve a target and provider profile without creating a provider client. */
			previewTarget(target, options = {}) {
				if (isAborted(options.signal)) return Promise.resolve(err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason })));
				return resolveSessionTarget({
					router: this.#providerRouter,
					current: this.#active,
					target,
					options,
					stagedSnapshotMatches: (target, profile) => this.matchesSnapshot(target, profile)
				}).then((resolved) => resolved.ok && isAborted(options.signal) ? err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason })) : resolved);
			}
			/**
			* Open or switch targets after draining calls against the current target.
			* Returns the switch failure even if best-effort restoration also fails.
			*/
			open(path, options = {}) {
				return this.#open((admitted) => resolveSessionOpen({
					resources: this.fileResources,
					router: this.#providerRouter,
					current: this.#active,
					path,
					options: admitted,
					stagedSnapshotMatches: (target, profile) => this.matchesSnapshot(target, profile)
				}), options);
			}
			/** Open a previewed target without repeating parsing or provider profile discovery. */
			openResolvedTarget(resolved, options = {}) {
				return this.#open(() => Promise.resolve(validateResolvedSessionTarget({
					...resolved,
					current: this.#active,
					options,
					stagedSnapshotMatches: (target, profile) => this.matchesSnapshot(target, profile)
				})), options);
			}
			#open(resolve, options) {
				return this.#serialize(async (admittedThrough) => {
					const refused = this.#targetAcquisitionRefused("open_binary");
					if (refused !== undefined) return refused;
					const admitted = await this.#withLoadedSnapshot(options);
					if (!admitted.ok) return admitted;
					return this.#openWithinTransition(admittedThrough, () => resolve(admitted.value), admitted.value);
				});
			}
			/** Read the staged snapshot only after earlier lifecycle transitions have settled. */
			async #withLoadedSnapshot(options) {
				if (options.loadSnapshot === undefined) return ok(options);
				if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const loaded = await options.loadSnapshot();
				if (!loaded.ok) return loaded;
				const { loadSnapshot: _loaded, ...rest } = options;
				return ok({
					...rest,
					snapshot: loaded.value
				});
			}
			async #openWithinTransition(admittedThrough, resolve, options) {
				if (this.#externalMutationCleanupFailure?.cleanupIncomplete === true) return err(this.#externalMutationCleanupFailure);
				if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const resolved = await resolve();
				if (!resolved.ok) return resolved;
				const { target, route, sameTarget } = resolved.value;
				const { profile } = route;
				if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const activeProfile = this.#active?.profile;
				const sameProfile = activeProfile === null || activeProfile === undefined ? profile === null : profile !== null && analysisProfilesEqual(activeProfile, profile);
				await this.#drainCalls(admittedThrough);
				if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const pendingClosed = await this.#retryPendingCleanup();
				if (!pendingClosed.ok) return pendingClosed;
				const pendingResourcesClosed = await this.#retryPendingBundleResourceCleanup();
				if (!pendingResourcesClosed.ok) return pendingResourcesClosed;
				if (isAborted(options.signal)) return err(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }));
				const retained = sameTarget && sameProfile ? this.#active : undefined;
				if (retained !== undefined) {
					const fastPath = await this.#tryRetainedFastPath(retained, target, options);
					if (fastPath !== undefined) return fastPath;
				}
				const previous = this.#active;
				this.#active = undefined;
				if (previous !== undefined) {
					const closed = await this.#retireClient(previous);
					if (!closed.ok) {
						this.clearSnapshot();
						this.#clearRuntimeAvailability();
						if (isAborted(options.signal)) return err(analysisErrorWithCleanupFailure(new AnalysisCancelledError("open_binary", { cause: options.signal?.reason }), closed.error, "open_binary").bindCleanupDependencies([closed.error]));
						return closed;
					}
				}
				if (isAborted(options.signal)) return err(await this.#restoreAfterFailedOpen(previous, new AnalysisCancelledError("open_binary", { cause: options.signal?.reason })));
				const runId = randomUUID();
				const client = route.createClient(target, { runId });
				const run = {
					client,
					route,
					runId
				};
				const started = await client.execute("health", {}, options);
				if (!started.ok) {
					return err(await this.#failedOpen(run, previous, started.error));
				}
				if (isAborted(options.signal)) {
					return err(await this.#failedOpen(run, previous, new AnalysisCancelledError("open_binary", { cause: options.signal?.reason })));
				}
				const cleanupFailures = trackCleanupFailures(options.signal, "open_binary");
				if (this.#activeBundleResources !== undefined) {
					this.#pendingBundleResourceCleanup.push(this.#activeBundleResources);
					this.#activeBundleResources = undefined;
					const retiredResources = await this.#retryPendingBundleResourceCleanup(undefined, cleanupFailures.onFailure);
					if (!retiredResources.ok) {
						const primary = cleanupFailures.error ?? retiredResources.error;
						const failed = await this.#failedOpen(run, previous, primary, cleanupFailures.onFailure);
						return err(cleanupFailures.error ?? failed);
					}
				}
				if (isAborted(options.signal)) {
					const cancelled = new AnalysisCancelledError("open_binary", { cause: options.signal?.reason });
					const failed = await this.#failedOpen(run, previous, cancelled, cleanupFailures.onFailure);
					return err(cleanupFailures.error ?? failed);
				}
				const profilelessWorkflowProfile = profile === null ? profilelessNativeDispatchProfile(route) : undefined;
				this.#active = {
					target,
					profile,
					...profilelessWorkflowProfile === undefined ? {} : { profilelessWorkflowProfile },
					...run,
					nativeSourceAdmitted: false
				};
				this.#clearRuntimeAvailability();
				this.resetSnapshotInvalidation();
				if (options.snapshot === undefined) {
					if (profile === null) this.clearSnapshot();
					else this.selectSnapshot(target, profile);
				}
				if (options.snapshot !== undefined) {
					const imported = this.importAnalysisSnapshot(options.snapshot);
					if (!imported.ok) {
						this.#active = undefined;
						return err(await this.#failedOpen(run, previous, imported.error));
					}
				}
				return ok(target);
			}
			/** Serialize an external mutation and retire the potentially stale analysis. */
			withAdmittedExternalMutation(_path, signal, operation, completionFailure, operationName = "execute_rizin_command", cleanupRecovery) {
				return this.#serialize(async (admittedThrough) => {
					if (this.#activeBundleResources !== undefined) return err(new AnalysisCapabilityUnavailableError("bundle-resources", operationName, "External mutation requires an active executable analysis target."));
					if (isAborted(signal)) return err(new AnalysisCancelledError(operationName, { cause: signal?.reason }));
					await this.#drainCalls(admittedThrough);
					if (isAborted(signal)) return err(new AnalysisCancelledError(operationName, { cause: signal?.reason }));
					if (this.#externalMutationCleanupFailure?.cleanupIncomplete === true) {
						if (cleanupRecovery === undefined) return err(this.#externalMutationCleanupFailure);
						const recovered = await cleanupRecovery(this.#externalMutationCleanupFailure);
						if (!recovered.ok) return err(isAborted(signal) ? analysisErrorWithCancellation(recovered.error, new AnalysisCancelledError(operationName, { cause: signal?.reason })) : recovered.error);
						if (this.#externalMutationCleanupFailure.cleanupIncomplete) return err(isAborted(signal) ? analysisErrorWithCancellation(this.#externalMutationCleanupFailure, new AnalysisCancelledError(operationName, { cause: signal?.reason })) : this.#externalMutationCleanupFailure);
						this.#externalMutationCleanupFailure = undefined;
					}
					const pendingCleanup = await this.#retryPendingCleanup();
					if (!pendingCleanup.ok) return err(isAborted(signal) ? analysisErrorWithCancellation(pendingCleanup.error, new AnalysisCancelledError(operationName, { cause: signal?.reason })) : pendingCleanup.error);
					if (isAborted(signal)) return err(new AnalysisCancelledError(operationName, { cause: signal?.reason }));
					const activeAtDispatch = this.#active;
					if (activeAtDispatch?.route.binding?.identity.id === "ghidra") return err(new AnalysisOutputError(operationName, "Close the active Ghidra session explicitly before an external mutation; rebinding would discard its ephemeral analysis edits."));
					const retireTarget = activeAtDispatch !== undefined;
					this.invalidateSnapshot();
					const value = await operation();
					this.#externalMutationCleanupFailure = !value.ok && value.error.cleanupIncomplete ? value.error : undefined;
					if (retireTarget) {
						const retired = await this.#closeActive({}, false);
						if (!retired.ok) {
							const primary = completionFailure(value, retired.error);
							const failure = retired.error.cleanupIncomplete && primary !== retired.error ? analysisErrorWithCleanupFailure(primary, retired.error, operationName).bindCleanupDependencies([primary, retired.error]) : primary;
							return err(isAborted(signal) ? analysisErrorWithCancellation(failure, new AnalysisCancelledError(operationName, { cause: signal?.reason })) : failure);
						}
					}
					if (isAborted(signal)) return err(completionFailure(value, new AnalysisCancelledError(operationName, { cause: signal?.reason })));
					return ok(value);
				});
			}
			/**
			* Reject target acquisition once process shutdown has begun.
			* Acquisition already inside its transition still finishes; the shutdown
			* close queued behind that transition retires it.
			*/
			beginShutdown() {
				this.#shutdownStarted = true;
			}
			#targetAcquisitionRefused(operation) {
				if (!this.#shutdownStarted) return undefined;
				return err(new AnalysisCancelledError(operation));
			}
			/** Close the active target, if any. */
			close(options = {}) {
				return this.#serialize(async (admittedThrough) => {
					await this.#drainCalls(admittedThrough);
					return this.#closeActive(options);
				});
			}
			/** Drain earlier requests, save an immutable snapshot, and close under one lifecycle lock. */
			closeWithSnapshot(path, overwrite, options = {}) {
				return this.#serialize(async (admittedThrough) => {
					await this.#drainCalls(admittedThrough);
					const snapshot = this.exportAnalysisSnapshot();
					if (!snapshot.ok) return snapshot;
					const written = await this.writeAnalysisSnapshot(snapshot.value, path, overwrite);
					if (!written.ok) return written;
					const receipt = {
						...written.value,
						primitive_entries: snapshot.value.entries.length,
						workflow_entries: snapshot.value.workflow_entries.length,
						evidence_records: snapshot.value.evidence_bundle.records.length
					};
					const closed = await this.#closeActive(options);
					return closed.ok ? ok(receipt) : err(retainSavedAnalysisSnapshot(closed.error, receipt));
				});
			}
			async #closeActive(options, clearRecords = true, onCleanupFailure) {
				const previous = this.#active;
				const previousResources = this.#activeBundleResources;
				this.#active = undefined;
				this.#activeBundleResources = undefined;
				if (previousResources !== undefined) this.#pendingBundleResourceCleanup.push(previousResources);
				const closed = previous === undefined ? await this.#retryPendingCleanup(options.progress, options.retainProviderDocuments, onCleanupFailure) : await this.#retireClient(previous, {
					...options.progress === undefined ? {} : { progress: options.progress },
					...options.retainProviderDocuments === true ? { retainDocument: true } : {},
					...onCleanupFailure === undefined ? {} : { onCleanupFailure }
				});
				if (clearRecords) this.clearSessionRecords();
				this.#clearRuntimeAvailability();
				const fileResources = await this.closeFileResources();
				if (!fileResources.ok) onCleanupFailure?.(fileResources.error);
				const candidateResources = await this.#providerRouter.closeOwnedResources();
				if (!candidateResources.ok) onCleanupFailure?.(candidateResources.error);
				const bundleClosed = await this.#retryPendingBundleResourceCleanup(options.progress, onCleanupFailure);
				const resourceFailures = [
					...bundleClosed.ok ? [] : [bundleClosed.error],
					...fileResources.ok ? [] : [fileResources.error],
					...candidateResources.ok ? [] : [candidateResources.error]
				];
				let resourceFailure = resourceFailures[0];
				for (const next of resourceFailures.slice(1)) if (resourceFailure !== undefined) {
					const previous = resourceFailure;
					resourceFailure = analysisErrorWithCleanupFailure(previous, next, "close_binary");
					if (previous.cleanupIncomplete && next.cleanupIncomplete) resourceFailure.bindCleanupDependencies([previous, next]);
				}
				if (!closed.ok && resourceFailure !== undefined) {
					const combined = analysisErrorWithCleanupFailure(closed.error, resourceFailure, "close_binary");
					if (closed.error.cleanupIncomplete && resourceFailure.cleanupIncomplete) combined.bindCleanupDependencies([closed.error, resourceFailure]);
					return err(combined);
				}
				if (!closed.ok) return closed;
				return resourceFailure === undefined ? ok(null) : err(resourceFailure);
			}
			async #retryPendingBundleResourceCleanup(progress, onCleanupFailure) {
				if (this.#pendingBundleResourceCleanup.length === 0) return ok(null);
				const pending = this.#pendingBundleResourceCleanup;
				const retained = [];
				let failure;
				for (const session of pending) {
					const closed = await closeAnalysisClient(session.client, "bundle-resources", {
						...progress === undefined ? {} : { progress },
						...onCleanupFailure === undefined ? {} : { onCleanupFailure }
					});
					if (!closed.ok) {
						retained.push(session);
						const previous = failure;
						failure = previous === undefined ? closed.error : analysisErrorWithCleanupFailure(previous, closed.error, "close_binary");
						if (previous?.cleanupIncomplete === true && closed.error.cleanupIncomplete) failure.bindCleanupDependencies([previous, closed.error]);
					}
				}
				this.#pendingBundleResourceCleanup = retained;
				return failure === undefined ? ok(null) : err(failure);
			}
			async #retireClient(run, options = {}) {
				this.#pendingCleanup = {
					run,
					retainDocument: options.retainDocument === true,
					failures: new Set()
				};
				return this.#retryPendingCleanup(options.progress, undefined, options.onCleanupFailure);
			}
			async #retryPendingCleanup(progress, retainDocument, onCleanupFailure) {
				let pending = this.#pendingCleanup;
				if (pending === undefined) return ok(null);
				if (retainDocument !== undefined) {
					pending = {
						...pending,
						retainDocument
					};
					this.#pendingCleanup = pending;
				}
				const closed = await closeAnalysisClient(pending.run.client, pending.run.route.identity.id, {
					...progress === undefined ? {} : { progress },
					...pending.retainDocument ? { retainDocument: true } : {},
					onCleanupFailure: (failure) => {
						if (failure.cleanupIncomplete) pending.failures.add(failure);
						onCleanupFailure?.(failure);
					}
				});
				if (closed.ok) {
					for (const failure of pending.failures) if (!failure.hasCleanupOwner) failure.resolveCleanup();
					this.#pendingCleanup = undefined;
				} else if (closed.error.cleanupIncomplete) {
					pending.failures.add(closed.error);
				}
				return closed;
			}
			async #failedOpen(run, previous, primary, onCleanupFailure) {
				const closed = await this.#retireClient(run, onCleanupFailure === undefined ? {} : { onCleanupFailure });
				if (!closed.ok) return sessionCleanupFailure(primary, closed.error, "open_binary");
				return this.#restoreAfterFailedOpen(previous, primary);
			}
			async #restoreAfterFailedOpen(previous, primary) {
				const restored = await this.#restore(previous);
				if (restored.ok) return primary;
				primary.retainSecondaryFailure(restored.error, { restoration_error: projectAnalysisError(primaryAnalysisError(restored.error)) });
				return restored.error.cleanupIncomplete ? sessionCleanupFailure(primary, restored.error, "open_binary") : primary;
			}
			/** Describe the active binary session. */
			status(options = {}) {
				const resourceRun = this.#activeBundleResources;
				const run = this.#active ?? resourceRun ?? this.#pendingBundleResourceCleanup[0] ?? this.#pendingCleanup?.run;
				const client = run?.client;
				return binarySessionStatus({
					...options,
					target: this.#active?.target,
					...resourceRun === undefined ? {} : {
						bundleResourceRoot: resourceRun.root,
						resourceCapabilities: resourceRun.capabilities
					},
					route: this.#currentRoute(),
					router: this.#providerRouter,
					runtimeUnavailability: this.#runtimeUnavailability,
					runId: run?.runId,
					runtimeLineageSnapshots: client?.runtimeLineageSnapshots?.() ?? [],
					requestActivitySnapshots: client?.requestActivitySnapshots?.() ?? [],
					providerOperationHealth: client?.operationHealthSnapshot?.() ?? null,
					cleanupPending: this.#externalMutationCleanupFailure?.cleanupIncomplete === true || this.#pendingCleanup !== undefined || this.#pendingBundleResourceCleanup.length > 0 || this.hasPendingFileResources || this.#providerRouter.hasPendingOwnedResources()
				});
			}
			/** Return the immutable artifact identity captured before its provider started. */
			activeTarget() {
				return this.#active === undefined ? undefined : structuredClone(this.#active.target);
			}
			activeBundleResourceRoot() {
				const root = this.#activeBundleResources?.root;
				return root === undefined ? undefined : structuredClone(root);
			}
			exportAnalysisSnapshot() {
				if (this.#activeBundleResources !== undefined) return err(new AnalysisSnapshotMismatchError("Analysis snapshots do not apply to a resource-only app session because it has no executable identity or replay binding."));
				return super.exportAnalysisSnapshot();
			}
			importAnalysisSnapshot(snapshot) {
				if (this.#activeBundleResources !== undefined) return err(new AnalysisSnapshotMismatchError("Analysis snapshots do not apply to a resource-only app session because it has no executable identity or replay binding."));
				return super.importAnalysisSnapshot(snapshot);
			}
			activeAnalysisBinding() {
				return this.#active;
			}
			/**
			* Invoke a provider operation against the active target.
			* Calls may overlap, but a pending target transition prevents new calls from
			* entering until the transition has settled.
			*/
			execute(name, arguments_, options) {
				const generation = this.#transitionGeneration;
				const call = this.#execute(name, arguments_, options, this.#transition);
				this.#calls.set(call, generation);
				return call.finally(() => this.#calls.delete(call));
			}
			/** Run a prompt lookup only against an already connected provider child. */
			executeIfProviderReady(name, arguments_, options) {
				const active = this.#active;
				if (this.#transitionPending > 0 || active === undefined || active.client.executeIfReady === undefined) return Promise.resolve(undefined);
				const controller = new AbortController();
				this.#promptCompletionControllers.add(controller);
				const signal = options?.signal === undefined ? controller.signal : AbortSignal.any([controller.signal, options.signal]);
				const generation = this.#transitionGeneration;
				const call = active.client.executeIfReady(name, arguments_, {
					...options,
					signal
				});
				this.#calls.set(call, generation);
				return call.finally(() => {
					this.#calls.delete(call);
					this.#promptCompletionControllers.delete(controller);
				});
			}
			/** Admit one composed request until its result and session bookkeeping settle. */
			withAdmittedAnalysis(operationName, signal, operation) {
				const generation = this.#transitionGeneration;
				const transition = this.#transition;
				const call = (async () => {
					const admission = await this.#waitForTransition(operationName, signal, transition);
					if (!admission.ok) return admission;
					return ok(await operation({
						resourceScope: this.resourceScope,
						execute: (name, arguments_, options) => this.#execute(name, arguments_, options, Promise.resolve())
					}));
				})();
				this.#calls.set(call, generation);
				return call.finally(() => this.#calls.delete(call));
			}
			async #execute(name, arguments_, options, transition) {
				const transitioned = await this.#waitForTransition(name, options?.signal, transition);
				if (!transitioned.ok) return transitioned;
				const resources = this.#activeBundleResources;
				if (resources !== undefined) {
					if (!BUNDLE_RESOURCE_OPERATIONS.has(name)) return err(new AnalysisCapabilityUnavailableError("bundle-resources", name, "This operation requires an executable analysis target; the active session contains only app resource access."));
					const result = unrecordedExecution(await resources.client.execute(name, arguments_, options));
					if (!result.ok) return result;
					const execution = {
						...result.value,
						subject: null
					};
					return ok(execution);
				}
				const prepared = prepareSessionExecution({
					active: this.#active,
					operation: name,
					parameters: arguments_,
					nativeSourceAdmitted: this.#active?.nativeSourceAdmitted === true,
					unboundOperationError: (operation, route) => this.#providerRouter.unboundOperationError(operation, route),
					lookupSnapshot: (target, profile, operation, parameters) => this.lookupSnapshot(target, profile, operation, parameters)
				});
				if (!prepared.ok) return prepared;
				const { active, capability, profile, cacheable, cached } = prepared.value;
				if (cached !== undefined) return ok(cached);
				if (capability.effects.mutatesArtifact) this.invalidateSnapshot();
				const call = active.client.execute(name, arguments_, options);
				const result = unrecordedExecution(await call);
				const profiled = bindExecutionTarget(commitExecutionProfile(name, result, profile), name, active.target);
				const execution = profiled.ok && (name === "procedure_callers" || name === "procedure_callees") && profiled.value.relationshipCoverage === undefined ? ok({
					...profiled.value,
					relationshipCoverage: {
						status: "unknown",
						reason: "Provider did not report relationship coverage for this observation."
					}
				}) : profiled;
				if (execution.ok && capability.provider.id === "ghidra" && this.#active === active) this.#active.nativeSourceAdmitted = true;
				this.#observeRuntimeAvailability(name, execution);
				if (execution.ok && execution.value.sourceEvidence !== undefined) {
					const sourcesRecorded = recordEvidenceSources((source) => this.recordEvidence(source), execution.value.sourceEvidence);
					if (!sourcesRecorded.ok) return sourcesRecorded;
				}
				if (execution.ok && cacheable && profile !== undefined) {
					const evidence = createAnalysisExecutionEvidence(name, arguments_, {
						...execution.value,
						analysisProfile: profile,
						subject: execution.value.subject === undefined ? active.target : execution.value.subject
					}, "observed");
					const recorded = this.recordEvidence(evidence);
					if (!recorded.ok) return recorded;
					const retained = {
						...execution.value,
						evidenceId: evidence.evidence_id
					};
					if (execution.value.cachePolicy !== "live") this.recordSnapshot({
						target: active.target,
						profile,
						operation: name,
						parameters: arguments_,
						execution: retained
					});
					return ok(retained);
				}
				return execution;
			}
			#observeRuntimeAvailability(operation, result) {
				if (result.ok) {
					if (this.#markRuntimeAvailable(operation)) this.#emitAvailabilityChanged();
					return;
				}
				if (result.error._tag === "AnalysisCapabilityUnavailableError") {
					if (this.#markRuntimeUnavailable(operation, result.error.message)) this.#emitAvailabilityChanged();
					return;
				}
				if ([
					"ProviderAdapterError",
					"HopperProcessError",
					"HopperStartError"
				].includes(result.error._tag)) {
					const capabilities = this.#active?.route.capabilities;
					const providerId = capabilities?.get(operation)?.provider.id;
					let changed = false;
					for (const descriptor of capabilities?.values() ?? []) if (providerId !== undefined && descriptor.provider.id === providerId) changed = this.#markRuntimeUnavailable(descriptor.operation, `${result.error._tag}: ${result.error.message}`) || changed;
					if (changed) this.#emitAvailabilityChanged();
				}
			}
			#markRuntimeAvailable(operation) {
				return this.#runtimeUnavailability.delete(operation);
			}
			#markRuntimeUnavailable(operation, reason) {
				const current = this.#runtimeUnavailability.get(operation);
				if (current?.reason === reason) return false;
				this.#runtimeUnavailability.set(operation, { reason });
				return true;
			}
			#clearRuntimeAvailability() {
				if (this.#runtimeUnavailability.size === 0) return;
				this.#runtimeUnavailability.clear();
				this.#emitAvailabilityChanged();
			}
			#emitAvailabilityChanged() {
				for (const listener of this.#availabilityListeners) {
					try {
						const notification = listener();
						if (notification !== undefined) {
							void notification.catch(() => undefined);
						}
					} catch (cause) {
						void cause;
					}
				}
			}
			#currentRoute() {
				return this.#active?.route ?? this.#providerRouter.initialRoute();
			}
			#serialize(operation) {
				for (const controller of this.#promptCompletionControllers) controller.abort();
				this.#transitionPending += 1;
				const admittedThrough = this.#transitionGeneration++;
				const result = this.#transition.then(() => operation(admittedThrough), () => operation(admittedThrough));
				this.#transition = result.then(() => undefined, () => undefined);
				void result.then(() => {
					this.#transitionPending -= 1;
				}, () => {
					this.#transitionPending -= 1;
				});
				return result;
			}
			async #drainCalls(admittedThrough) {
				await Promise.allSettled([...this.#calls].filter(([, generation]) => generation <= admittedThrough).map(([call]) => call));
			}
			/**
			* Probe whether a retained provider client is still live.
			*
			* On production routes the client is a CompositeProvider whose `health`
			* answers unconditionally ok without touching a child, so `health` alone
			* cannot see a dead child. `operationHealthSnapshot` reaches the
			* instantiated children instead. Only the known-live states allow the
			* fast path: `exited`/`unreachable` are dead, `unknown` is never
			* evidence of health (it is what a recorded but uncharacterized failure
			* reports), and `not_started` is a startup that never completed — in the
			* Hopper timeout case the client holds retained resources that block the
			* next `start()` until `close()` retries cleanup, so treating it as live
			* would skip the retire path and hand the wedged client to subsequent
			* analysis. The gate fails closed: without a snapshot signal, fall back
			* to the `health` admission probe.
			*/
			async #retainedClientLive(client, options) {
				if (client.reuseReadiness?.() === "blocked") return false;
				const snapshot = client.operationHealthSnapshot?.();
				if (snapshot !== undefined) return snapshot.state === "idle" || snapshot.state === "busy";
				try {
					return (await client.execute("health", {}, options)).ok;
				} catch {
					return false;
				}
			}
			async #restore(previous) {
				if (previous === undefined) return ok(null);
				const runId = randomUUID();
				const client = previous.route.createClient(previous.target, { runId });
				const run = {
					client,
					route: previous.route,
					runId
				};
				const started = await client.execute("health", {});
				if (started.ok) {
					this.#active = {
						...previous,
						...run,
						nativeSourceAdmitted: false
					};
					this.#clearRuntimeAvailability();
					return ok(null);
				}
				const closed = await this.#retireClient(run);
				return closed.ok ? err(started.error) : err(sessionCleanupFailure(started.error, closed.error, "open_binary"));
			}
			async #waitForTransition(operation, signal, transition) {
				if (signal?.aborted === true) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
				if (signal === undefined) {
					await transition;
					return ok(undefined);
				}
				return new Promise((resolve) => {
					const onAbort = () => {
						resolve(err(new AnalysisCancelledError(operation, { cause: signal.reason })));
					};
					signal.addEventListener("abort", onAbort, { once: true });
					transition.then(() => {
						signal.removeEventListener("abort", onAbort);
						resolve(signal.aborted ? err(new AnalysisCancelledError(operation, { cause: signal.reason })) : ok(undefined));
					}, () => {
						signal.removeEventListener("abort", onAbort);
						resolve(signal.aborted ? err(new AnalysisCancelledError(operation, { cause: signal.reason })) : ok(undefined));
					});
				});
			}
		};
		isAborted = (signal) => signal?.aborted === true;
	})))();
}

//#endregion
//#region dist/application/binary/BinarySessionComposition.js
var composeBinarySession;
function init_BinarySessionComposition() {
	return (init_BinarySessionComposition = __esmMin((() => {
		init_InvestigationRecords();
		init_AnalysisProviderRegistry();
		init_BinarySession();
		init_SessionProviderRouter();
		composeBinarySession = (registry, auxiliaryProviders = [], bundleResourceFactory) => new BinarySession(SessionProviderRouter.selectable(registry, auxiliaryProviders), new InvestigationRecords(), bundleResourceFactory);
	})))();
}

//#endregion
//#region dist/application/binary/LazyAnalysisProvider.js
var LazyAnalysisProvider;
function init_LazyAnalysisProvider() {
	return (init_LazyAnalysisProvider = __esmMin((() => {
		init_analysisErrorCore();
		init_DeferredAnalysisClient();
		LazyAnalysisProvider = class {
			#providerIdentity;
			#capabilityDescriptors;
			#loadProvider;
			#provider;
			constructor(options) {
				this.#providerIdentity = options.identity;
				this.#capabilityDescriptors = options.capabilities;
				this.#loadProvider = options.load;
			}
			/** Return source-declared provider identity without loading its implementation. */
			identity() {
				return this.#providerIdentity;
			}
			/** Return source-declared capability metadata without loading its implementation. */
			capabilities() {
				return this.#capabilityDescriptors;
			}
			/** Create a client whose implementation is loaded on first execution. */
			createClient(target, profile, context) {
				return new DeferredAnalysisClient(async (signal) => {
					const provider = await this.#load();
					if (signal.aborted) throw new AnalysisCancelledError("create_analysis_client", { cause: signal.reason });
					return provider.createClient(target, profile, context);
				}, this.#providerIdentity.id);
			}
			async #load() {
				this.#provider ??= this.#loadProvider().catch((cause) => {
					this.#provider = undefined;
					throw cause;
				});
				return this.#provider;
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedStaticProviderMetadata.js
var managedStaticCapabilities, limitationsFor;
function init_ManagedStaticProviderMetadata() {
	return (init_ManagedStaticProviderMetadata = __esmMin((() => {
		init_investigationProviders();
		init_managedToolContracts();
		managedStaticCapabilities = () => Object.freeze(MANAGED_TOOL_CONTRACTS.map((contract) => Object.freeze({
			provider: MANAGED_STATIC_PROVIDER,
			operation: contract.name,
			available: true,
			reason: null,
			effects: Object.freeze({
				mutatesArtifact: false,
				launchesProcess: false,
				mayShowUi: false,
				mayAccessNetwork: false,
				mayWriteFilesystem: false,
				changesPermissions: false,
				requiresRoot: false
			}),
			limitations: limitationsFor(contract.name)
		})));
		limitationsFor = (operation) => Object.freeze(operation === "inspect_managed_artifact" ? ["This capability inventories PE/CLI identity only; inspect_managed_members admits metadata members, signatures, and CIL anchors.", "It never loads the target assembly, resolves dependencies through a CLR, decompiles C#, or executes target code."] : operation === "inspect_managed_native_boundaries" ? ["This capability inventories managed declarations for native boundaries only; native exports, thunks, and addresses require separate native-provider evidence.", "It never loads the target assembly, resolves dependencies through a CLR, decompiles C#, or executes target code."] : ["This capability decodes PE/CLI metadata members, signatures, and file-backed method bodies; decompiled C# reconstruction and cross-build member comparison are separate operations.", "It never loads the target assembly, resolves dependencies through a CLR, decompiles C#, or executes target code."]);
	})))();
}

//#endregion
//#region dist/dotnet/ManagedReaderFailure.js
var ManagedReaderFailure, managedMetadataFailureStatus, managedInspectionInputFailure, managedFailure, readManagedValue, uniqueManagedParseIssues, appendManagedParseIssues;
function init_ManagedReaderFailure() {
	return (init_ManagedReaderFailure = __esmMin((() => {
		init_analysisErrorCore();
		ManagedReaderFailure = class extends Error {
			issue;
			metadataHeader;
			constructor(issue, options) {
				super(issue.detail, options);
				this.issue = issue;
				this.metadataHeader = options?.metadataHeader ?? null;
			}
		};
		managedMetadataFailureStatus = (issue) => issue.code === "resource-limit" || issue.code === "unsupported-metadata" ? "partial" : "malformed";
		managedInspectionInputFailure = (operation, path, cause, inputField = "path") => cause instanceof ManagedReaderFailure && managedMetadataFailureStatus(cause.issue) === "malformed" ? new AnalysisInputError(operation, { cause }, [{
			path: [inputField],
			reason: "invalid_format",
			message: `Selected artifact ${path}: ${cause.issue.detail}`
		}]) : undefined;
		managedFailure = (code, scope, detail, offset = null) => new ManagedReaderFailure({
			code,
			scope,
			offset,
			detail
		});
		readManagedValue = (operation, issues) => {
			try {
				return operation();
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure) || managedMetadataFailureStatus(cause.issue) === "partial") throw cause;
				issues.push(cause.issue);
				return undefined;
			}
		};
		uniqueManagedParseIssues = (issues) => [...new Map(issues.map((issue) => [JSON.stringify(issue), issue])).values()];
		appendManagedParseIssues = (issues, ...found) => {
			for (const list of found) for (const issue of list) issues.push(issue);
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedDecodeBudget.js
var MAX_METADATA_REPRESENTATION_BYTES, ManagedRepresentationFailure, ManagedDecodeBudget, budgets, attachManagedDecodeBudget, managedDecodeBudget, jsonBytes, admitManagedProjection;
function init_ManagedDecodeBudget() {
	return (init_ManagedDecodeBudget = __esmMin((() => {
		init_jsonStringByteLength();
		init_ManagedReaderFailure();
		MAX_METADATA_REPRESENTATION_BYTES = 64 * 1024 * 1024;
		ManagedRepresentationFailure = class extends ManagedReaderFailure {
			constructor(offset) {
				super({
					code: "resource-limit",
					scope: "metadata.representation",
					detail: `Managed metadata exceeds the ${String(MAX_METADATA_REPRESENTATION_BYTES)} byte representation budget`,
					offset
				});
			}
		};
		ManagedDecodeBudget = class {
			#remaining = MAX_METADATA_REPRESENTATION_BYTES;
			#transient = 0;
			#rows = new Map();
			#strings = new Map();
			#digests = new WeakMap();
			#prepaid = new WeakSet();
			reserve(bytes, offset) {
				this.#admit(bytes, offset);
				this.#remaining -= bytes;
			}
			/** Retain one bookkeeping reservation per physical row, independently of lookup replay. */
			reserveRow(table, row, offset) {
				let rows = this.#rows.get(table);
				if (rows?.has(row) === true) return;
				this.reserve(256, offset);
				if (rows === undefined) {
					rows = new Set();
					this.#rows.set(table, rows);
				}
				rows.add(row);
			}
			/** Bound a decoding allocation that stays live until `releaseTransient`; only retained output is reserved. */
			admitTransient(bytes, offset) {
				this.#admit(bytes, offset);
				this.#transient += bytes;
			}
			/** End the current item's decoding; its bookkeeping is unreachable and only reserved output remains. */
			releaseTransient() {
				this.#transient = 0;
			}
			#admit(bytes, offset) {
				if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > this.#remaining - this.#transient) throw new ManagedRepresentationFailure(offset);
			}
			/** UTF-8 cannot decode to more UTF-16 units than bytes; JSON uses at most six bytes per unit. */
			reserveString(encodedBytes, offset) {
				this.reserve(encodedBytes * 6 + 2, offset);
			}
			/** Snapshot buffers are immutable within a layout; cache exact backing-buffer ranges. */
			digest(bytes, algorithm) {
				let ranges = this.#digests.get(bytes.buffer);
				if (ranges === undefined) {
					ranges = new Map();
					this.#digests.set(bytes.buffer, ranges);
				}
				const key = `${algorithm}:${String(bytes.byteOffset)}:${String(bytes.byteLength)}`;
				const cached = ranges.get(key);
				if (cached !== undefined) return cached;
				this.reserve(256, null);
				const digest = createHash(algorithm).update(bytes).digest("hex");
				ranges.set(key, digest);
				return digest;
			}
			/** Record an admitted projection; its next serialized occurrence is already charged. */
			prepay(value) {
				this.#prepaid.add(value);
			}
			/** Spend an admitted projection's charge once; repeated occurrences pay again. */
			consumePrepaid(value) {
				return this.#prepaid.delete(value);
			}
			cachedString(index) {
				return this.#strings.get(index);
			}
			cacheString(index, value, encodedBytes) {
				this.#strings.set(index, {
					value,
					encodedBytes
				});
			}
		};
		budgets = new WeakMap();
		attachManagedDecodeBudget = (layout, budget) => {
			budgets.set(layout, budget);
		};
		managedDecodeBudget = (layout) => {
			let budget = budgets.get(layout);
			if (budget === undefined) {
				budget = new ManagedDecodeBudget();
				budgets.set(layout, budget);
			}
			return budget;
		};
		jsonBytes = (item) => typeof item === "string" ? jsonStringByteLength(item) : Buffer.byteLength(JSON.stringify(item) ?? "null");
		admitManagedProjection = (value, budget = new ManagedDecodeBudget()) => {
			const visit = (item) => {
				if (item !== null && typeof item === "object" && budget.consumePrepaid(item)) return;
				if (Array.isArray(item)) {
					budget.reserve(item.length + 2, null);
					for (const child of item) visit(child);
				} else if (item !== null && typeof item === "object") {
					budget.reserve(2, null);
					for (const key of Object.keys(item)) {
						budget.reserve(jsonBytes(key) + 2, null);
						visit(Reflect.get(item, key));
					}
				} else {
					budget.reserve(jsonBytes(item), null);
				}
			};
			visit(value);
			if (value !== null && typeof value === "object") budget.prepay(value);
			return value;
		};
	})))();
}

//#endregion
//#region dist/domain/managed/managedCliHeaderPrefix.js
var readManagedCliHeaderPrefix;
function init_managedCliHeaderPrefix() {
	return (init_managedCliHeaderPrefix = __esmMin((() => {
		init_result();
		readManagedCliHeaderPrefix = (bytes) => {
			if (bytes.length < 16) return err({
				kind: "malformed",
				message: "CLI runtime header prefix is truncated"
			});
			return ok({
				headerSize: bytes.readUInt32LE(0),
				runtimeMajor: bytes.readUInt16LE(4),
				runtimeMinor: bytes.readUInt16LE(6),
				metadata: {
					rva: bytes.readUInt32LE(8),
					size: bytes.readUInt32LE(12)
				}
			});
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedPeReader.js
var managedCli32BitRequirement, managedCliIsMixedClrNative, requireRange$1, add, architectureFor, resolveRva, mapRva, readDirectory, readCliHeader, readCoffHeader, readOptionalHeader, readSections, readCliDirectory, readManagedPeLayout;
function init_ManagedPeReader() {
	return (init_ManagedPeReader = __esmMin((() => {
		init_dosMz();
		init_peOptionalHeader();
		init_peSectionHeader();
		init_peCoffHeader();
		init_peMachine();
		init_managedCliHeaderPrefix();
		init_ManagedReaderFailure();
		managedCli32BitRequirement = (flags) => {
			const pair = flags & 131074;
			if (pair === 2) return "required";
			return pair === 131074 ? "preferred" : "none";
		};
		managedCliIsMixedClrNative = (cli) => (cli.flags & 1) === 0 && !cli.readyToRunSignature;
		requireRange$1 = (bytes, offset, length, scope) => {
			if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset > bytes.length - length) throw managedFailure("invalid-directory", scope, `${scope} leaves the artifact byte range`, Number.isSafeInteger(offset) && offset >= 0 ? offset : null);
		};
		add = (left, right, scope) => {
			const result = left + right;
			if (!Number.isSafeInteger(result) || result < left) throw managedFailure("invalid-directory", scope, `${scope} offset arithmetic overflowed`, left);
			return result;
		};
		architectureFor = (machine, managed) => {
			const decoded = decodePeMachine(machine);
			if (decoded === undefined || decoded.nativeOsOverride && !managed) throw managedFailure("invalid-directory", "pe.machine", `Unsupported PE machine 0x${machine.toString(16).padStart(4, "0")}`);
			return decoded.architecture;
		};
		resolveRva = (mapping) => {
			const { bytes, sections, rva, size, scope } = mapping;
			if (!Number.isSafeInteger(rva) || !Number.isSafeInteger(size) || rva < 0 || size < 0 || rva > 4294967295 || size > 0 && size > 4294967296 - rva) throw managedFailure("invalid-directory", scope, `${scope} has an invalid RVA range`);
			const selected = sections.find((section) => {
				const within = rva - section.virtualAddress;
				return section.virtualSize > 0 && within >= 0 && within < section.virtualSize && size <= section.virtualSize - within;
			});
			if (selected === undefined) throw managedFailure("invalid-directory", scope, `${scope} RVA is not covered by one PE section`);
			for (const section of sections) {
				if (section === selected || section.virtualSize === 0) continue;
				const end = section.virtualAddress + section.virtualSize;
				const intersects = size === 0 ? rva >= section.virtualAddress && rva < end : rva < end && rva + size > section.virtualAddress;
				if (intersects) throw managedFailure("invalid-directory", scope, `${scope} RVA range has ambiguous overlapping PE section mappings`);
			}
			const within = rva - selected.virtualAddress;
			if (within > selected.rawSize || size > selected.rawSize - within) throw managedFailure("invalid-directory", scope, `${scope} occupies virtual bytes without file-backed data`);
			const offset = add(selected.rawOffset, within, scope);
			requireRange$1(bytes, offset, size, scope);
			let available = Math.min(selected.virtualSize - within, selected.rawSize - within, bytes.length - offset, 4294967296 - rva);
			for (const section of sections) if (section !== selected && section.virtualAddress > rva && section.virtualSize > 0) available = Math.min(available, section.virtualAddress - rva);
			return {
				offset,
				available
			};
		};
		mapRva = (mapping) => mapping.rva === 0 && mapping.size === 0 ? 0 : resolveRva(mapping).offset;
		readDirectory = (bytes, offset) => {
			requireRange$1(bytes, offset, 8, "pe.data-directory");
			return {
				rva: bytes.readUInt32LE(offset),
				size: bytes.readUInt32LE(offset + 4)
			};
		};
		readCliHeader = (bytes, sections, directory) => {
			if (directory.size < 72) throw managedFailure("invalid-cli-header", "cli.header", "CLI header is shorter than the required 72 bytes");
			const offset = mapRva({
				bytes,
				sections,
				rva: directory.rva,
				size: 72,
				scope: "cli.header"
			});
			const prefix = readManagedCliHeaderPrefix(bytes.subarray(offset, offset + 16));
			if (!prefix.ok) throw managedFailure("invalid-cli-header", "cli.header", prefix.error.message, offset);
			const { headerSize, runtimeMajor, runtimeMinor, metadata } = prefix.value;
			if (headerSize < 72 || headerSize > directory.size) throw managedFailure("invalid-cli-header", "cli.header", "CLI header size is outside its PE data directory", offset);
			if (metadata.rva === 0 || metadata.size === 0) throw managedFailure("invalid-cli-header", "cli.metadata", "CLI metadata directory is absent", offset + 8);
			const flags = bytes.readUInt32LE(offset + 16);
			const managedNativeHeader = readDirectory(bytes, offset + 64);
			let readyToRunSignature = false;
			if (managedNativeHeader.rva !== 0 && managedNativeHeader.size >= 4) {
				const nativeOffset = mapRva({
					bytes,
					sections,
					rva: managedNativeHeader.rva,
					size: 4,
					scope: "cli.managed-native-header"
				});
				readyToRunSignature = bytes.readUInt32LE(nativeOffset) === 5395538;
			}
			return {
				headerOffset: offset,
				headerSize,
				runtimeMajor,
				runtimeMinor,
				metadata,
				flags,
				entryPoint: bytes.readUInt32LE(offset + 20),
				resources: readDirectory(bytes, offset + 24),
				strongName: readDirectory(bytes, offset + 32),
				managedNativeHeader,
				readyToRunSignature
			};
		};
		readCoffHeader = (bytes) => {
			const observed = observeMzWindowsHeader(bytes);
			if (observed.state === "candidate" || observed.state === "signature-needed") requireRange$1(bytes, observed.offset, 24, "pe.coff-header");
			if (observed.state !== "declared" || observed.signature !== "PE") throw managedFailure("invalid-directory", "pe.signature", "MZ header does not declare a PE image", 60);
			const peOffset = observed.offset;
			requireRange$1(bytes, peOffset, 24, "pe.coff-header");
			const coff = peOffset + 4;
			const parsed = readPeCoffHeader(bytes.subarray(coff, coff + 20));
			if (!parsed.ok) throw managedFailure("invalid-directory", "pe.coff-header", parsed.error.message, peOffset);
			const { machine, sectionCount, optionalHeaderSize: optionalSize, characteristics } = parsed.value;
			if (sectionCount === 0) throw managedFailure("invalid-directory", "pe.sections", "PE section count must be positive", coff + 2);
			return {
				coff,
				machine,
				sectionCount,
				optionalSize,
				characteristics
			};
		};
		readOptionalHeader = (bytes, coff) => {
			const optionalOffset = coff.coff + 20;
			requireRange$1(bytes, optionalOffset, coff.optionalSize, "pe.optional-header");
			if (coff.optionalSize < 96) throw managedFailure("invalid-directory", "pe.optional-header", "PE optional header is too short", optionalOffset);
			const parsed = readPeOptionalHeaderFixedFields(bytes.subarray(optionalOffset, optionalOffset + coff.optionalSize));
			if (!parsed.ok) throw managedFailure("invalid-directory", "pe.optional-header", "PE optional header magic is unsupported", optionalOffset);
			return {
				optionalOffset,
				optionalHeader: parsed.value.format,
				fixed: parsed.value
			};
		};
		readSections = (bytes, coff, optional) => {
			const sectionOffset = add(optional.optionalOffset, coff.optionalSize, "pe.sections");
			requireRange$1(bytes, sectionOffset, coff.sectionCount * 40, "pe.sections");
			const sections = [];
			for (let index = 0; index < coff.sectionCount; index += 1) {
				const offset = sectionOffset + index * 40;
				const parsed = readPeSectionHeader(bytes.subarray(offset, offset + 40));
				if (!parsed.ok) throw managedFailure("invalid-directory", "pe.sections", parsed.error.message, offset);
				const section = {
					virtualSize: parsed.value.virtual_size,
					virtualAddress: parsed.value.virtual_address,
					rawSize: parsed.value.raw_size,
					rawOffset: parsed.value.offset
				};
				if (section.rawSize > 0) requireRange$1(bytes, section.rawOffset, section.rawSize, "pe.section-data");
				sections.push(section);
			}
			return sections;
		};
		readCliDirectory = (bytes, coff, optional) => {
			const observed = readPeOptionalHeaderDirectory(bytes.subarray(optional.optionalOffset, optional.optionalOffset + coff.optionalSize), optional.fixed, 14);
			const countOffset = optional.optionalOffset + optional.fixed.directoryCountOffset;
			if (observed.state === "count-unavailable") return {
				kind: "unreadable",
				issue: {
					code: "invalid-directory",
					scope: "pe.optional-header",
					detail: "PE optional header does not contain its directory count",
					offset: countOffset
				}
			};
			if (observed.state === "absent") return { kind: "absent" };
			if (observed.state === "truncated") return {
				kind: "unreadable",
				issue: {
					code: "invalid-directory",
					scope: "pe.data-directories",
					detail: "PE data-directory count exceeds the optional-header extent",
					offset: countOffset
				}
			};
			const directory = {
				rva: observed.directory.address,
				size: observed.directory.size
			};
			return directory.rva !== 0 || directory.size !== 0 ? {
				kind: "present",
				directory
			} : { kind: "absent" };
		};
		readManagedPeLayout = (bytes) => {
			requireRange$1(bytes, 0, 64, "pe.dos-header");
			if (bytes[0] !== 77 || bytes[1] !== 90) throw managedFailure("invalid-directory", "pe.dos-header", "Artifact does not start with an MZ header", 0);
			const coff = readCoffHeader(bytes);
			const optional = readOptionalHeader(bytes, coff);
			const sections = readSections(bytes, coff, optional);
			const cliDirectoryRead = readCliDirectory(bytes, coff, optional);
			const cliDirectoryState = cliDirectoryRead.kind;
			let cli = null;
			let cliIssue = cliDirectoryRead.kind === "unreadable" ? cliDirectoryRead.issue : null;
			if (cliDirectoryRead.kind === "present") {
				try {
					cli = readCliHeader(bytes, sections, cliDirectoryRead.directory);
				} catch (cause) {
					if (!(cause instanceof ManagedReaderFailure)) throw cause;
					cliIssue = cause.issue;
				}
			}
			return {
				machine: coff.machine,
				architecture: architectureFor(coff.machine, cliDirectoryState !== "absent"),
				optionalHeader: optional.optionalHeader,
				sectionCount: coff.sectionCount,
				characteristics: coff.characteristics,
				sections,
				cli,
				cliDirectoryState,
				cliIssue,
				rvaToOffset: (rva, size, scope) => mapRva({
					bytes,
					sections,
					rva,
					size,
					scope
				}),
				rvaFileRange: (rva, scope) => resolveRva({
					bytes,
					sections,
					rva,
					size: 1,
					scope
				})
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMetadataRowSizes.js
var ROW_SIZE_FACTORIES, computeRowSize;
function init_ManagedMetadataRowSizes() {
	return (init_ManagedMetadataRowSizes = __esmMin((() => {
		init_ManagedReaderFailure();
		ROW_SIZE_FACTORIES = [
			({ stringSize: s, guidSize: g }) => 2 + s + g * 3,
			({ codedSize: c, stringSize: s }) => c("ResolutionScope") + s * 2,
			({ tableSize: t, codedSize: c, stringSize: s }) => 4 + s * 2 + c("TypeDefOrRef") + Math.max(t(3), t(4)) + Math.max(t(5), t(6)),
			({ tableSize: t }) => t(4),
			({ stringSize: s, blobSize: b }) => 2 + s + b,
			({ tableSize: t }) => t(6),
			({ tableSize: t, stringSize: s, blobSize: b }) => 8 + s + b + t(8),
			({ tableSize: t }) => t(8),
			({ stringSize: s }) => 4 + s,
			({ tableSize: t, codedSize: c }) => t(2) + c("TypeDefOrRef"),
			({ codedSize: c, stringSize: s, blobSize: b }) => c("MemberRefParent") + s + b,
			({ codedSize: c, blobSize: b }) => 2 + c("HasConstant") + b,
			({ codedSize: c, blobSize: b }) => c("HasCustomAttribute") + c("CustomAttributeType") + b,
			({ codedSize: c, blobSize: b }) => c("HasFieldMarshal") + b,
			({ codedSize: c, blobSize: b }) => 2 + c("HasDeclSecurity") + b,
			({ tableSize: t }) => 6 + t(2),
			({ tableSize: t }) => 4 + t(4),
			({ blobSize: b }) => b,
			({ tableSize: t }) => t(2) + t(20),
			({ tableSize: t }) => t(20),
			({ stringSize: s, codedSize: c }) => 2 + s + c("TypeDefOrRef"),
			({ tableSize: t }) => t(2) + t(23),
			({ tableSize: t }) => t(23),
			({ stringSize: s, blobSize: b }) => 2 + s + b,
			({ tableSize: t, codedSize: c }) => 2 + t(6) + c("HasSemantics"),
			({ tableSize: t, codedSize: c }) => t(2) + c("MethodDefOrRef") * 2,
			({ stringSize: s }) => s,
			({ blobSize: b }) => b,
			({ tableSize: t, codedSize: c, stringSize: s }) => 2 + c("MemberForwarded") + s + t(26),
			({ tableSize: t }) => 4 + t(4),
			() => 8,
			() => 4,
			({ blobSize: b, stringSize: s }) => 16 + b + s * 2,
			() => 4,
			() => 12,
			({ blobSize: b, stringSize: s }) => 12 + b * 2 + s * 2,
			({ tableSize: t }) => 4 + t(35),
			({ tableSize: t }) => 12 + t(35),
			({ stringSize: s, blobSize: b }) => 4 + s + b,
			({ stringSize: s, codedSize: c }) => 8 + s * 2 + c("Implementation"),
			({ stringSize: s, codedSize: c }) => 8 + s + c("Implementation"),
			({ tableSize: t }) => t(2) * 2,
			({ stringSize: s, codedSize: c }) => 4 + c("TypeOrMethodDef") + s,
			({ codedSize: c, blobSize: b }) => c("MethodDefOrRef") + b,
			({ tableSize: t, codedSize: c }) => t(42) + c("TypeDefOrRef")
		];
		computeRowSize = (table, context) => {
			const factory = ROW_SIZE_FACTORIES[table];
			if (factory === undefined) throw managedFailure("invalid-tables", "metadata.tables", `Metadata table ${String(table)} is unsupported`);
			return factory(context);
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMetadataLayout.js
var METADATA_TABLE_NAMES, MANAGED_CODED_INDEXES, SUPPORTED_TABLE_MASK, requireRange, align4, readStreamName, streamByName, requireStream, codedSize, tableSize, readMetadataStreams, readTablesHeader, readRowCounts, buildRowSizeContext, buildMetadataTables, readManagedMetadataLayout, metadataRowOffset;
function init_ManagedMetadataLayout() {
	return (init_ManagedMetadataLayout = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedReaderFailure();
		init_ManagedMetadataRowSizes();
		METADATA_TABLE_NAMES = [
			"Module",
			"TypeRef",
			"TypeDef",
			"FieldPtr",
			"Field",
			"MethodPtr",
			"MethodDef",
			"ParamPtr",
			"Param",
			"InterfaceImpl",
			"MemberRef",
			"Constant",
			"CustomAttribute",
			"FieldMarshal",
			"DeclSecurity",
			"ClassLayout",
			"FieldLayout",
			"StandAloneSig",
			"EventMap",
			"EventPtr",
			"Event",
			"PropertyMap",
			"PropertyPtr",
			"Property",
			"MethodSemantics",
			"MethodImpl",
			"ModuleRef",
			"TypeSpec",
			"ImplMap",
			"FieldRVA",
			"ENCLog",
			"ENCMap",
			"Assembly",
			"AssemblyProcessor",
			"AssemblyOS",
			"AssemblyRef",
			"AssemblyRefProcessor",
			"AssemblyRefOS",
			"File",
			"ExportedType",
			"ManifestResource",
			"NestedClass",
			"GenericParam",
			"MethodSpec",
			"GenericParamConstraint"
		];
		MANAGED_CODED_INDEXES = {
			TypeDefOrRef: {
				bits: 2,
				tables: [
					2,
					1,
					27
				]
			},
			HasConstant: {
				bits: 2,
				tables: [
					4,
					8,
					23
				]
			},
			HasCustomAttribute: {
				bits: 5,
				tables: [
					6,
					4,
					1,
					2,
					8,
					9,
					10,
					0,
					14,
					23,
					20,
					17,
					26,
					27,
					32,
					35,
					38,
					39,
					40,
					42,
					44,
					43
				]
			},
			HasFieldMarshal: {
				bits: 1,
				tables: [4, 8]
			},
			HasDeclSecurity: {
				bits: 2,
				tables: [
					2,
					6,
					32
				]
			},
			MemberRefParent: {
				bits: 3,
				tables: [
					2,
					1,
					26,
					6,
					27
				]
			},
			HasSemantics: {
				bits: 1,
				tables: [20, 23]
			},
			MethodDefOrRef: {
				bits: 1,
				tables: [6, 10]
			},
			MemberForwarded: {
				bits: 1,
				tables: [4, 6]
			},
			Implementation: {
				bits: 2,
				tables: [
					38,
					35,
					39
				]
			},
			CustomAttributeType: {
				bits: 3,
				tables: [
					undefined,
					undefined,
					6,
					10
				]
			},
			ResolutionScope: {
				bits: 2,
				tables: [
					0,
					26,
					35,
					1
				]
			},
			TypeOrMethodDef: {
				bits: 1,
				tables: [2, 6]
			}
		};
		SUPPORTED_TABLE_MASK = (1n << BigInt(METADATA_TABLE_NAMES.length)) - 1n;
		requireRange = (bytes, base, offset, length, scope) => {
			if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset > bytes.length - length) throw managedFailure("invalid-metadata-root", scope, `${scope} leaves the metadata byte range`, Number.isSafeInteger(base + offset) && offset >= 0 ? base + offset : null);
		};
		align4 = (value) => Math.ceil(value / 4) * 4;
		readStreamName = (bytes, rootOffset, offset) => {
			const endLimit = Math.min(bytes.length, offset + 32);
			let end = offset;
			while (end < endLimit && bytes[end] !== 0) end += 1;
			if (end === endLimit) throw managedFailure("invalid-stream", "metadata.stream-name", "Metadata stream name is missing a bounded terminator", rootOffset + offset);
			const nameBytes = bytes.subarray(offset, end);
			if (nameBytes.some((byte) => byte < 32 || byte > 126)) throw managedFailure("invalid-stream", "metadata.stream-name", "Metadata stream name is not printable ASCII", rootOffset + offset);
			return {
				name: nameBytes.toString("ascii"),
				next: align4(end + 1)
			};
		};
		streamByName = (streams, names) => {
			for (const name of names) {
				const stream = streams.get(name);
				if (stream !== undefined) return stream;
			}
			return undefined;
		};
		requireStream = (streams, name) => {
			const stream = streams.get(name);
			if (stream === undefined) throw managedFailure("missing-stream", `metadata.${name}`, `Required metadata stream ${name} is absent`);
			return stream;
		};
		codedSize = (name, rowCounts) => {
			const descriptor = MANAGED_CODED_INDEXES[name];
			let maximum = 0;
			for (const table of descriptor.tables) {
				if (table === undefined) continue;
				maximum = Math.max(maximum, rowCounts[table] ?? 0);
			}
			return maximum < 2 ** (16 - descriptor.bits) ? 2 : 4;
		};
		tableSize = (index, rows) => (rows[index] ?? 0) < 65536 ? 2 : 4;
		readMetadataStreams = (bytes, rootOffset, budget) => {
			if (bytes.readUInt32LE(0) !== 1112167234) throw managedFailure("invalid-metadata-root", "metadata.signature", "CLI metadata signature is not BSJB", rootOffset);
			const versionLength = bytes.readUInt32LE(12);
			requireRange(bytes, rootOffset, 16, versionLength, "metadata.version");
			const versionBytes = bytes.subarray(16, 16 + versionLength);
			const zero = versionBytes.indexOf(0);
			const decodedVersionLength = zero < 0 ? versionBytes.length : zero;
			budget.reserveString(decodedVersionLength, rootOffset + 16);
			const version = versionBytes.subarray(0, decodedVersionLength).toString("utf8");
			let cursor = align4(16 + versionLength);
			requireRange(bytes, rootOffset, cursor, 4, "metadata.stream-count");
			const streamCount = bytes.readUInt16LE(cursor + 2);
			if (streamCount === 0 || streamCount > 64) throw managedFailure("invalid-stream", "metadata.stream-count", "Metadata stream count is outside the admitted range", rootOffset + cursor + 2);
			cursor += 4;
			const streams = new Map();
			let minimalDeltaOffset = null;
			for (let index = 0; index < streamCount; index += 1) {
				requireRange(bytes, rootOffset, cursor, 8, "metadata.stream-header");
				const relativeOffset = bytes.readUInt32LE(cursor);
				const streamSize = bytes.readUInt32LE(cursor + 4);
				const named = readStreamName(bytes, rootOffset, cursor + 8);
				if (streams.has(named.name)) throw managedFailure("invalid-stream", "metadata.stream-header", `Duplicate metadata stream ${named.name}`, rootOffset + cursor);
				requireRange(bytes, rootOffset, relativeOffset, streamSize, `metadata.${named.name}`);
				streams.set(named.name, {
					name: named.name,
					offset: rootOffset + relativeOffset,
					size: streamSize
				});
				if (named.name === "#JTD") minimalDeltaOffset = rootOffset + cursor;
				cursor = named.next;
			}
			return {
				streams,
				version,
				minimalDeltaOffset
			};
		};
		readTablesHeader = (bytes, streams) => {
			const tablesStream = streamByName(streams, ["#~", "#-"]);
			if (tablesStream === undefined) throw managedFailure("missing-stream", "metadata.tables", "Required metadata table stream #~ or #- is absent");
			const tableBytes = bytes.subarray(tablesStream.offset, tablesStream.offset + tablesStream.size);
			requireRange(tableBytes, tablesStream.offset, 0, 24, "metadata.tables-header");
			const heapSizes = tableBytes[6] ?? 0;
			const heaps = {
				string: (heapSizes & 1) === 0 ? 2 : 4,
				guid: (heapSizes & 2) === 0 ? 2 : 4,
				blob: (heapSizes & 4) === 0 ? 2 : 4
			};
			const valid = tableBytes.readBigUInt64LE(8);
			if ((valid & ~SUPPORTED_TABLE_MASK) !== 0n) throw managedFailure("invalid-tables", "metadata.valid-mask", "Metadata valid mask names unsupported tables outside the admitted ECMA-335 range", tablesStream.offset + 8);
			return {
				tableBytes,
				tablesOffset: tablesStream.offset,
				heaps,
				valid
			};
		};
		readRowCounts = (tableBytes, tablesOffset, valid) => {
			const rowCounts = Array(METADATA_TABLE_NAMES.length).fill(0);
			let tableCursor = 24;
			for (let index = 0; index < METADATA_TABLE_NAMES.length; index += 1) {
				if ((valid & 1n << BigInt(index)) === 0n) continue;
				requireRange(tableBytes, tablesOffset, tableCursor, 4, "metadata.table-row-count");
				const count = tableBytes.readUInt32LE(tableCursor);
				rowCounts[index] = count;
				tableCursor += 4;
			}
			return rowCounts;
		};
		buildRowSizeContext = (rowCounts, heaps) => ({
			tableSize: (index) => tableSize(index, rowCounts),
			codedSize: (name) => codedSize(name, rowCounts),
			stringSize: heaps.string,
			guidSize: heaps.guid,
			blobSize: heaps.blob
		});
		buildMetadataTables = ({ tableBytes, rowCounts, heaps, valid, tablesOffset }) => {
			const tables = new Map();
			const context = buildRowSizeContext(rowCounts, heaps);
			let tableCursor = 24;
			for (let index = 0; index < METADATA_TABLE_NAMES.length; index += 1) {
				if ((valid & 1n << BigInt(index)) === 0n) continue;
				tableCursor += 4;
			}
			if (((tableBytes[6] ?? 0) & 64) !== 0) {
				if (tableCursor > tableBytes.length - 4) throw managedFailure("invalid-metadata-root", "metadata.tables-extra-data", "Metadata tables extra-data word is truncated", tablesOffset + tableCursor);
				tableCursor += 4;
			}
			for (let index = 0; index < METADATA_TABLE_NAMES.length; index += 1) {
				const count = rowCounts[index] ?? 0;
				if ((valid & 1n << BigInt(index)) === 0n) continue;
				const sizeOfRow = computeRowSize(index, context);
				const byteLength = count * sizeOfRow;
				if (!Number.isSafeInteger(byteLength)) throw managedFailure("invalid-tables", "metadata.tables", "Metadata table byte size overflowed", tablesOffset + tableCursor);
				requireRange(tableBytes, tablesOffset, tableCursor, byteLength, "metadata.table-data");
				tables.set(index, {
					index,
					name: METADATA_TABLE_NAMES[index] ?? `Table${String(index)}`,
					rowCount: count,
					rowSize: sizeOfRow,
					offset: tablesOffset + tableCursor
				});
				tableCursor += byteLength;
			}
			return tables;
		};
		readManagedMetadataLayout = (artifact, rootOffset, size) => {
			if (size < 20 || rootOffset < 0 || rootOffset > artifact.length - size) throw managedFailure("invalid-metadata-root", "metadata.root", "CLI metadata directory leaves the artifact byte range", rootOffset);
			const bytes = artifact.subarray(rootOffset, rootOffset + size);
			const budget = new ManagedDecodeBudget();
			const { streams, version, minimalDeltaOffset } = readMetadataStreams(bytes, rootOffset, budget);
			if (minimalDeltaOffset !== null) throw new ManagedReaderFailure({
				code: "unsupported-metadata",
				scope: "metadata.#JTD",
				detail: "Minimal Edit-and-Continue metadata (#JTD) requires its baseline and prior generations; standalone metadata identities and inventories are unknown.",
				offset: minimalDeltaOffset
			}, { metadataHeader: {
				version,
				streamNames: [...streams.keys()]
			} });
			const { tableBytes, tablesOffset, heaps, valid } = readTablesHeader(artifact, streams);
			const rowCounts = readRowCounts(tableBytes, tablesOffset, valid);
			const tables = buildMetadataTables({
				tableBytes,
				rowCounts,
				heaps,
				valid,
				tablesOffset
			});
			const layout = {
				rootOffset,
				size,
				version,
				streamNames: [...streams.keys()].sort(),
				strings: requireStream(streams, "#Strings"),
				guid: requireStream(streams, "#GUID"),
				blob: streams.get("#Blob") ?? null,
				userStrings: streams.get("#US") ?? null,
				tables,
				rowCounts,
				stringIndexSize: heaps.string,
				guidIndexSize: heaps.guid,
				blobIndexSize: heaps.blob,
				table: (index) => tables.get(index),
				tableIndexSize: (index) => tableSize(index, rowCounts),
				codedIndexSize: (name) => codedSize(name, rowCounts)
			};
			attachManagedDecodeBudget(layout, budget);
			return layout;
		};
		metadataRowOffset = (layout, table, row) => {
			const descriptor = layout.table(table);
			if (descriptor === undefined || row < 1 || row > descriptor.rowCount) throw managedFailure("invalid-row", `metadata.${METADATA_TABLE_NAMES[table] ?? String(table)}`, `Metadata row ${String(row)} is outside its table`);
			return descriptor.offset + (row - 1) * descriptor.rowSize;
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMetadataHeaps.js
var MetadataRowCursor, readManagedCompressedUnsigned, PREFIXED_ITEMS, compressedLength, readMetadataString, readMetadataBlob, readMetadataUserString, readMetadataGuid, metadataToken, metadataTokenFact, sha256Bytes, metadataRowCursor, metadataCodedIndexCoordinate, decodeMetadataCodedIndex;
function init_ManagedMetadataHeaps() {
	return (init_ManagedMetadataHeaps = __esmMin((() => {
		init_result();
		init_ManagedDecodeBudget();
		init_ManagedMetadataLayout();
		init_ManagedReaderFailure();
		MetadataRowCursor = class {
			bytes;
			start;
			end;
			scope;
			#offset;
			constructor(bytes, start, end, scope) {
				this.bytes = bytes;
				this.start = start;
				this.end = end;
				this.scope = scope;
				this.#offset = start;
			}
			get offset() {
				return this.#offset;
			}
			readUInt16() {
				this.require(2);
				const value = this.bytes.readUInt16LE(this.#offset);
				this.#offset += 2;
				return value;
			}
			readUInt32() {
				this.require(4);
				const value = this.bytes.readUInt32LE(this.#offset);
				this.#offset += 4;
				return value;
			}
			readIndex(size) {
				return size === 2 ? this.readUInt16() : this.readUInt32();
			}
			require(length) {
				if (this.#offset < this.start || this.#offset > this.end - length) throw managedFailure("invalid-row", this.scope, `${this.scope} row ended before all declared columns`, this.#offset);
			}
		};
		readManagedCompressedUnsigned = (bytes, offset) => {
			const first = bytes[offset];
			if (first === undefined) return err({
				kind: "truncated",
				width: 1
			});
			if ((first & 128) === 0) return ok({
				value: first,
				width: 1,
				minimal: true
			});
			const width = (first & 192) === 128 ? 2 : (first & 224) === 192 ? 4 : null;
			if (width === null) return err({ kind: "reserved" });
			if (offset > bytes.length - width) return err({
				kind: "truncated",
				width
			});
			const value = width === 2 ? (first & 63) << 8 | (bytes[offset + 1] ?? 0) : (first & 31) * 16777216 + (bytes[offset + 1] ?? 0) * 65536 + (bytes[offset + 2] ?? 0) * 256 + (bytes[offset + 3] ?? 0);
			return ok({
				value,
				width,
				minimal: value >= (width === 2 ? 128 : 16384)
			});
		};
		PREFIXED_ITEMS = {
			blob: {
				code: "invalid-blob",
				label: "Metadata blob"
			},
			userString: {
				code: "invalid-string",
				label: "User string"
			}
		};
		compressedLength = (bytes, offset, scope, item) => {
			const { code, label } = PREFIXED_ITEMS[item];
			const decoded = readManagedCompressedUnsigned(bytes, offset);
			if (!decoded.ok) throw managedFailure(code, scope, decoded.error.kind === "truncated" ? `${label} length prefix leaves the artifact byte range` : `${label} uses a reserved compressed-length prefix`, offset >= 0 ? offset : null);
			return {
				length: decoded.value.value,
				prefix: decoded.value.width,
				minimal: decoded.value.minimal
			};
		};
		readMetadataString = (bytes, layout, index, heapExtent) => {
			if (index === 0) return "";
			if (index < 0 || index >= layout.strings.size) throw managedFailure("invalid-heap-index", "metadata.#Strings", "String heap index is outside #Strings", layout.strings.offset + Math.max(index, 0));
			const start = layout.strings.offset + index;
			const cached = managedDecodeBudget(layout).cachedString(index);
			if (cached !== undefined && cached.encodedBytes <= heapExtent) {
				return cached.value;
			}
			const maximum = Math.min(layout.strings.offset + layout.strings.size, start + heapExtent + 1);
			let end = start;
			while (end < maximum && bytes[end] !== 0) end += 1;
			if (end === maximum) throw managedFailure("invalid-string", "metadata.#Strings", "String heap item has no terminator within #Strings", start);
			managedDecodeBudget(layout).reserveString(end - start, start);
			try {
				const value = new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(bytes.subarray(start, end));
				managedDecodeBudget(layout).cacheString(index, value, end - start);
				return value;
			} catch (cause) {
				void cause;
				throw managedFailure("invalid-string", "metadata.#Strings", "String heap item is not valid UTF-8", start);
			}
		};
		readMetadataBlob = (bytes, layout, index, heapExtent) => {
			if (index === 0) return Buffer.alloc(0);
			if (index < 0) throw managedFailure("invalid-heap-index", "metadata.#Blob", "Blob heap index is negative", null);
			const heap = layout.blob;
			if (heap === null) throw managedFailure("missing-stream", "metadata.#Blob", `Blob index ${String(index)} references an absent #Blob stream`, null);
			if (index >= heap.size) throw managedFailure("invalid-heap-index", "metadata.#Blob", "Blob heap index is outside #Blob", heap.offset + Math.max(index, 0));
			const start = heap.offset + index;
			const decoded = compressedLength(bytes, start, "metadata.#Blob", "blob");
			if (decoded.length > heapExtent) throw managedFailure("invalid-blob", "metadata.#Blob", "Blob length exceeds the admitted heap extent", start);
			const content = start + decoded.prefix;
			if (content > heap.offset + heap.size - decoded.length) throw managedFailure("invalid-blob", "metadata.#Blob", "Blob heap item leaves #Blob", start);
			return bytes.subarray(content, content + decoded.length);
		};
		readMetadataUserString = (bytes, layout, reference) => {
			const { token, row: index } = reference;
			const heap = layout.userStrings;
			const scope = `metadata.#US:${token}`;
			if (heap === null) throw managedFailure("missing-stream", scope, "ldstr references #US, but the metadata has no #US stream");
			if (index >= heap.size) throw managedFailure("invalid-heap-index", scope, "ldstr operand does not name an item inside #US", heap.offset + index);
			const start = heap.offset + index;
			const decoded = compressedLength(bytes, start, scope, "userString");
			const content = start + decoded.prefix;
			if (content > heap.offset + heap.size - decoded.length) throw managedFailure("invalid-string", scope, "User string leaves #US", start);
			const budget = managedDecodeBudget(layout);
			const conformance = () => {
				if (decoded.minimal) return [];
				budget.reserve(512, start);
				return [{
					code: "invalid-string",
					scope,
					offset: start,
					detail: `User string length ${String(decoded.length)} uses a ${String(decoded.prefix)}-byte prefix wider than ECMA-335 II.23.2 assigns; readable UTF-16 is preserved and runtime acceptance is not assessed`
				}];
			};
			if (index === 0) {
				if (decoded.length === 0) return {
					offset: start,
					value: "",
					issues: conformance()
				};
				throw managedFailure("invalid-string", scope, `#US offset 0 is the reserved empty entry, but it encodes ${String(decoded.length)} byte(s)`, start);
			}
			if (decoded.length % 2 !== 1) throw managedFailure("invalid-string", scope, "User string length is not UTF-16 code units plus one terminal flag byte", start);
			const units = (decoded.length - 1) / 2;
			budget.reserveString(units, start);
			let expectedFlag = 0;
			for (let unitIndex = 0; unitIndex < units; unitIndex++) {
				const unit = bytes.readUInt16LE(content + unitIndex * 2);
				if (unit > 255 || unit >= 1 && unit <= 8 || unit >= 14 && unit <= 31 || unit === 39 || unit === 45 || unit === 127) {
					expectedFlag = 1;
					break;
				}
			}
			const flagOffset = content + units * 2;
			const actualFlag = bytes[flagOffset];
			const issues = conformance();
			if (actualFlag !== expectedFlag) {
				budget.reserve(512, flagOffset);
				issues.push({
					code: "invalid-string",
					scope,
					offset: flagOffset,
					detail: `User string terminal flag ${String(actualFlag)} differs from ECMA-335 II.24.2.4 value ${String(expectedFlag)}; readable UTF-16 is preserved and runtime acceptance is not assessed`
				});
			}
			return {
				offset: start,
				value: bytes.subarray(content, flagOffset).toString("utf16le"),
				issues
			};
		};
		readMetadataGuid = (bytes, layout, index) => {
			if (index === 0) return null;
			const relative = (index - 1) * 16;
			if (relative < 0 || relative > layout.guid.size - 16) throw managedFailure("invalid-guid", "metadata.#GUID", "GUID heap index is outside #GUID", layout.guid.offset + Math.max(relative, 0));
			const offset = layout.guid.offset + relative;
			const part1 = bytes.readUInt32LE(offset).toString(16).padStart(8, "0");
			const part2 = bytes.readUInt16LE(offset + 4).toString(16).padStart(4, "0");
			const part3 = bytes.readUInt16LE(offset + 6).toString(16).padStart(4, "0");
			const part4 = bytes.subarray(offset + 8, offset + 10).toString("hex");
			const part5 = bytes.subarray(offset + 10, offset + 16).toString("hex");
			return `${part1}-${part2}-${part3}-${part4}-${part5}`;
		};
		metadataToken = (table, row) => `0x${(table * 16777216 + row).toString(16).padStart(8, "0")}`;
		metadataTokenFact = (raw) => {
			const table = raw >>> 24;
			const row = raw & 16777215;
			return {
				raw,
				table,
				row,
				token: metadataToken(table, row)
			};
		};
		sha256Bytes = (bytes) => createHash("sha256").update(bytes).digest("hex");
		metadataRowCursor = (bytes, layout, table, row) => {
			const descriptor = layout.table(table);
			const start = metadataRowOffset(layout, table, row);
			if (descriptor === undefined) throw managedFailure("invalid-row", `metadata.${String(table)}`, "Metadata table is absent", start);
			managedDecodeBudget(layout).reserveRow(table, row, start);
			return new MetadataRowCursor(bytes, start, start + descriptor.rowSize, `metadata.${descriptor.name}`);
		};
		metadataCodedIndexCoordinate = (raw, bits, tables) => {
			const tag = raw & 2 ** bits - 1;
			return {
				tag,
				table: tables[tag],
				row: Math.floor(raw / 2 ** bits)
			};
		};
		decodeMetadataCodedIndex = (raw, bits, tables, rowCounts) => {
			if (raw === 0) return { kind: "null" };
			const { tag, table, row } = metadataCodedIndexCoordinate(raw, bits, tables);
			if (table === undefined) return {
				kind: "invalid",
				reason: `coded index tag ${tag} is not defined`,
				table,
				row
			};
			if (row === 0) return {
				kind: "invalid",
				reason: `coded index selects row zero in table ${table}`,
				table,
				row
			};
			const count = rowCounts[table] ?? 0;
			if (row > count) return {
				kind: "invalid",
				reason: `coded index selects row ${row} in table ${table}, which has ${count} rows`,
				table,
				row
			};
			return {
				kind: "valid",
				token: metadataToken(table, row),
				table,
				row
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberReferenceRows.js
var readMemberReferenceRowFacts;
function init_ManagedMemberReferenceRows() {
	return (init_ManagedMemberReferenceRows = __esmMin((() => {
		init_ManagedMetadataLayout();
		init_ManagedMetadataHeaps();
		readMemberReferenceRowFacts = (bytes, layout, row) => {
			const cursor = metadataRowCursor(bytes, layout, 10, row);
			const parentRaw = cursor.readIndex(layout.codedIndexSize("MemberRefParent"));
			return {
				token: metadataToken(10, row),
				rowOffset: cursor.start,
				parentRaw,
				parent: decodeMetadataCodedIndex(parentRaw, MANAGED_CODED_INDEXES.MemberRefParent.bits, MANAGED_CODED_INDEXES.MemberRefParent.tables, layout.rowCounts),
				nameIndex: cursor.readIndex(layout.stringIndexSize),
				signatureIndex: cursor.readIndex(layout.blobIndexSize)
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberPointers.js
var lookups$1, memberListTable, memberListIndexSize, validatedMemberListStart, memberListRowLookup;
function init_ManagedMemberPointers() {
	return (init_ManagedMemberPointers = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedReaderFailure();
		lookups$1 = new WeakMap();
		memberListTable = (layout, table) => {
			const pointers = layout.table(table - 1);
			return pointers !== undefined && pointers.rowCount > 0 ? pointers : layout.table(table);
		};
		memberListIndexSize = (layout, table) => layout.tableIndexSize(table - 1) === 4 || layout.tableIndexSize(table) === 4 ? 4 : 2;
		validatedMemberListStart = (start, table) => {
			const total = table?.rowCount ?? 0;
			return Number.isSafeInteger(start) && start >= 1 && start <= total + 1 ? start : null;
		};
		memberListRowLookup = (bytes, layout, table) => {
			const pointers = layout.table(table - 1);
			if (pointers === undefined || pointers.rowCount === 0) return (row) => row;
			let byTable = lookups$1.get(layout);
			const cached = byTable?.get(table);
			if (cached instanceof ManagedReaderFailure) throw cached;
			if (cached !== undefined) return cached;
			const definitionCount = layout.table(table)?.rowCount ?? 0;
			managedDecodeBudget(layout).reserve((definitionCount + 1) * Uint32Array.BYTES_PER_ELEMENT + 256, pointers.offset);
			if (byTable === undefined) {
				byTable = new Map();
				lookups$1.set(layout, byTable);
			}
			const positions = new Uint32Array(definitionCount + 1);
			try {
				const width = layout.tableIndexSize(table);
				for (let row = 1; row <= pointers.rowCount; row += 1) {
					const offset = pointers.offset + (row - 1) * pointers.rowSize;
					const definition = width === 2 ? bytes.readUInt16LE(offset) : bytes.readUInt32LE(offset);
					if (definition === 0 || definition > definitionCount) throw managedFailure("invalid-row", `metadata.${pointers.name}`, `Pointer row ${String(row)} names an out-of-range definition row ${String(definition)}`, offset);
					if (positions[definition] !== 0) throw managedFailure("invalid-row", `metadata.${pointers.name}`, `Definition row ${String(definition)} has more than one pointer row; its declaring type is ambiguous`, offset);
					positions[definition] = row;
				}
				const lookup = (definition) => {
					const position = positions[definition] ?? 0;
					if (position === 0) throw managedFailure("invalid-row", `metadata.${pointers.name}`, `Definition row ${String(definition)} has no pointer row identifying its declaring type`, pointers.offset);
					return position;
				};
				byTable.set(table, lookup);
				return lookup;
			} catch (cause) {
				if (cause instanceof ManagedReaderFailure) byTable.set(table, cause);
				throw cause;
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedTypeDefinitionRows.js
var readTypeDefinitionRowFacts;
function init_ManagedTypeDefinitionRows() {
	return (init_ManagedTypeDefinitionRows = __esmMin((() => {
		init_ManagedMetadataHeaps();
		init_ManagedMemberPointers();
		readTypeDefinitionRowFacts = (bytes, layout, row) => {
			const cursor = metadataRowCursor(bytes, layout, 2, row);
			const flags = cursor.readUInt32();
			const nameIndex = cursor.readIndex(layout.stringIndexSize);
			const namespaceIndex = cursor.readIndex(layout.stringIndexSize);
			const extendsOffset = cursor.offset;
			const extendsRaw = cursor.readIndex(layout.codedIndexSize("TypeDefOrRef"));
			const fieldListOffset = cursor.offset;
			const fieldListRaw = cursor.readIndex(memberListIndexSize(layout, 4));
			const methodListOffset = cursor.offset;
			const methodListRaw = cursor.readIndex(memberListIndexSize(layout, 6));
			return {
				rowOffset: cursor.start,
				flags,
				nameIndex,
				namespaceIndex,
				extendsRaw,
				extendsOffset,
				fieldListRaw,
				fieldListOffset,
				methodListRaw,
				methodListOffset
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedTypeReferences.js
var managedTypeReferences;
function init_ManagedTypeReferences() {
	return (init_ManagedTypeReferences = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		init_ManagedMetadataLayout();
		managedTypeReferences = (bytes, layout, issues) => {
			const rows = new Map();
			const names = new Map();
			const checked = new Map();
			const read = (row) => {
				const cached = rows.get(row);
				if (cached !== undefined) return cached;
				managedDecodeBudget(layout).reserve(384, null);
				const value = readManagedValue(() => {
					const cursor = metadataRowCursor(bytes, layout, 1, row);
					const raw = cursor.readIndex(layout.codedIndexSize("ResolutionScope"));
					const scope = decodeMetadataCodedIndex(raw, MANAGED_CODED_INDEXES.ResolutionScope.bits, MANAGED_CODED_INDEXES.ResolutionScope.tables, layout.rowCounts);
					if (scope.kind === "invalid") issues.push({
						code: "invalid-row",
						scope: `metadata.TypeRef:${metadataToken(1, row)}`,
						offset: cursor.start,
						detail: `TypeRef ResolutionScope coded index 0x${raw.toString(16)} is invalid: ${scope.reason}`
					});
					return {
						nameIndex: cursor.readIndex(layout.stringIndexSize),
						namespaceIndex: cursor.readIndex(layout.stringIndexSize),
						enclosingRow: scope.kind !== "null" && scope.table === 1 ? scope.row : null,
						scopeValid: scope.kind !== "invalid"
					};
				}, issues) ?? null;
				rows.set(row, value);
				return value;
			};
			const validate = (row) => {
				const prior = checked.get(row);
				if (prior !== undefined) return prior;
				const path = [];
				const seen = new Set();
				let current = row;
				let valid = true;
				while (current !== null) {
					const known = checked.get(current);
					if (known !== undefined) {
						valid = known;
						break;
					}
					if (seen.has(current)) {
						issues.push({
							code: "invalid-row",
							scope: `metadata.TypeRef:${metadataToken(1, current)}`,
							offset: metadataRowOffset(layout, 1, current),
							detail: "TypeRef ResolutionScope chain contains a cycle"
						});
						valid = false;
						break;
					}
					seen.add(current);
					path.push(current);
					const value = read(current);
					if (value === null || !value.scopeValid) {
						valid = false;
						break;
					}
					current = value.enclosingRow;
				}
				for (const visited of path) checked.set(visited, valid);
				return valid;
			};
			return (row) => {
				const cached = names.get(row);
				if (cached !== undefined) return cached;
				const value = read(row);
				if (value === null) return null;
				const scopeValid = validate(row);
				managedDecodeBudget(layout).reserve(128, null);
				const named = readManagedValue(() => ({
					namespace: readMetadataString(bytes, layout, value.namespaceIndex, layout.strings.size),
					name: readMetadataString(bytes, layout, value.nameIndex, layout.strings.size),
					enclosingRow: value.enclosingRow,
					scopeValid
				}), issues) ?? null;
				names.set(row, named);
				return named;
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedSignatureTypeNames.js
var TYPE_REF, TYPE_DEF, MAX_TYPE_NESTING_DEPTH, TOP_LEVEL, NESTED, NAME_SEPARATOR, nestedTypeNames, managedSignatureTypeNames;
function init_ManagedSignatureTypeNames() {
	return (init_ManagedSignatureTypeNames = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedReaderFailure();
		TYPE_REF = 1;
		TYPE_DEF = 2;
		MAX_TYPE_NESTING_DEPTH = 64;
		TOP_LEVEL = Buffer.from([0]);
		NESTED = Buffer.from([1]);
		NAME_SEPARATOR = Buffer.from([0]);
		nestedTypeNames = (link, retain) => {
			const named = new Map();
			const remember = (row, value) => {
				retain();
				named.set(row, value);
			};
			const links = new Map();
			const readLink = (row) => {
				const known = links.get(row);
				if (known !== undefined) return known;
				const read = link(row);
				retain();
				links.set(row, read);
				return read;
			};
			return (row) => {
				const path = [];
				const seen = new Set();
				let outer = null;
				for (let current = row; current !== null;) {
					const known = named.get(current);
					if (known !== undefined) {
						if (known === null) {
							for (const step of path) remember(step.row, null);
							return null;
						}
						outer = known;
						break;
					}
					if (seen.has(current)) {
						for (const step of path) remember(step.row, null);
						return null;
					}
					if (path.length === 64) {
						remember(row, null);
						return null;
					}
					const step = readLink(current);
					if (step === null) {
						remember(current, null);
						for (const visited of path) remember(visited.row, null);
						return null;
					}
					seen.add(current);
					path.push({
						row: current,
						link: step
					});
					current = step.enclosingRow;
				}
				let inner = outer;
				let exceeded = false;
				for (const step of path.reverse()) {
					const depth = (inner?.depth ?? 0) + 1;
					exceeded ||= depth > 64;
					if (exceeded) {
						remember(step.row, null);
						continue;
					}
					const hash = createHash("sha256");
					if (inner === null) hash.update(TOP_LEVEL);
					else hash.update(NESTED).update(inner.digest);
					hash.update(step.link.namespace).update(NAME_SEPARATOR).update(step.link.name);
					const ownLength = step.link.namespace.length + step.link.name.length + Number(step.link.namespace.length > 0);
					retain(((inner?.name.length ?? -1) + 1 + ownLength) * 6 + 2);
					const ownName = step.link.namespace.length === 0 ? step.link.name : `${step.link.namespace}.${step.link.name}`;
					const name = inner === null ? ownName : `${inner.name}/${ownName}`;
					inner = {
						digest: hash.digest(),
						name,
						depth
					};
					remember(step.row, inner);
				}
				return exceeded ? null : inner;
			};
		};
		managedSignatureTypeNames = (layout, issues, parsedTypes, reference) => {
			const retain = (bytes = 128) => managedDecodeBudget(layout).reserve(bytes, null);
			managedDecodeBudget(layout).reserve(parsedTypes.types.length * 128, null);
			const types = new Map();
			for (const { row, type } of parsedTypes.types) types.set(row, type);
			const definitions = nestedTypeNames((row) => {
				if (!parsedTypes.nesting.complete) return null;
				const type = types.get(row);
				if (type === undefined && (row < 1 || row > (layout.table(TYPE_DEF)?.rowCount ?? 0))) {
					readManagedValue(() => {
						throw managedFailure("invalid-row", `metadata.signature.type:${TYPE_DEF}:${row}`, `Signature references an unavailable TypeDef row ${row}`);
					}, issues);
					return null;
				}
				if (type === undefined) return null;
				const enclosingRow = parsedTypes.nesting.enclosing.get(row) ?? null;
				const nested = (type.flags & 7) >= 2;
				if (nested !== (enclosingRow !== null)) {
					managedDecodeBudget(layout).reserve(512, type.row_offset);
					readManagedValue(() => {
						throw managedFailure("invalid-row", `metadata.TypeDef:${type.token}`, nested ? `Nested TypeDef ${type.token} has no NestedClass enclosing entry` : `Top-level TypeDef ${type.token} has a NestedClass enclosing entry`, type.row_offset);
					}, issues);
					return null;
				}
				return {
					namespace: type.namespace,
					name: type.name,
					enclosingRow
				};
			}, retain);
			const references = nestedTypeNames((row) => {
				const value = reference(row);
				return value?.scopeValid === true ? value : null;
			}, retain);
			const names = new Map();
			const nameFor = (key, table, row) => {
				let named = names.get(key);
				if (named === undefined) {
					managedDecodeBudget(layout).reserve(256, null);
					named = table === TYPE_DEF ? definitions(row) : table === TYPE_REF ? references(row) : null;
					names.set(key, named);
				}
				return named;
			};
			return {
				operand: ({ value, coordinate }) => nameFor(value, coordinate.table, coordinate.row)?.digest ?? null,
				declaration: (table, row) => nameFor(row * 4 + Number(table === TYPE_REF), table, row)?.digest ?? null,
				displayName: ({ value, coordinate }) => nameFor(value, coordinate.table, coordinate.row)?.name ?? null
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedTypeNesting.js
var readManagedTypeNesting;
function init_ManagedTypeNesting() {
	return (init_ManagedTypeNesting = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		readManagedTypeNesting = (bytes, layout, issues) => {
			const initialIssues = issues.length;
			const typeCount = layout.table(2)?.rowCount ?? 0;
			const enclosing = new Map();
			for (let row = 1; row <= (layout.table(41)?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const cursor = metadataRowCursor(bytes, layout, 41, row);
					const nested = cursor.readIndex(layout.tableIndexSize(2));
					const outer = cursor.readIndex(layout.tableIndexSize(2));
					if (nested < 1 || outer < 1 || nested > typeCount || outer > typeCount || nested === outer || enclosing.has(nested)) throw managedFailure("invalid-row", `metadata.NestedClass:${metadataToken(41, row)}`, `NestedClass requires a unique nested type and distinct existing enclosing type; observed ${nested} -> ${outer}`, cursor.start);
					managedDecodeBudget(layout).reserve(128, cursor.start);
					enclosing.set(nested, outer);
				}, issues);
			}
			return {
				enclosing,
				complete: issues.length === initialIssues
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberOwnership.js
var lookups, memberDeclaringTypeRowLookup;
function init_ManagedMemberOwnership() {
	return (init_ManagedMemberOwnership = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedMemberPointers();
		init_ManagedReaderFailure();
		lookups = new WeakMap();
		memberDeclaringTypeRowLookup = (bytes, layout, table, facts) => {
			let byTable = lookups.get(facts);
			const cached = byTable?.get(table);
			if (cached instanceof ManagedReaderFailure) throw cached;
			if (cached !== undefined) return cached;
			if (byTable === undefined) {
				byTable = new Map();
				lookups.set(facts, byTable);
			}
			try {
				const positionOf = memberListRowLookup(bytes, layout, table);
				const positions = memberListTable(layout, table)?.rowCount ?? 0;
				const types = layout.table(2)?.rowCount ?? 0;
				managedDecodeBudget(layout).reserve((2 * positions + 3) * Uint32Array.BYTES_PER_ELEMENT + 256, layout.table(2)?.offset ?? null);
				const owners = new Uint32Array(positions + 1);
				const next = Uint32Array.from({ length: positions + 2 }, (_, p) => p);
				const unowned = (position) => {
					let root = position;
					while (next[root] !== root) root = next[root] ?? root;
					for (let p = position; p !== root;) {
						const following = next[p] ?? root;
						next[p] = root;
						p = following;
					}
					return root;
				};
				for (let row = 1; row <= types; row += 1) {
					const memberStart = table === 4 ? facts.entries[row - 1]?.field : facts.entries[row - 1]?.method;
					const start = memberStart?.start.value ?? null;
					const end = memberStart?.end ?? null;
					if (start !== null && end !== null) {
						const limit = Math.min(end, positions + 1);
						for (let p = unowned(Math.min(start, positions + 1)); p < limit; p = unowned(p + 1)) {
							owners[p] = row;
							next[p] = p + 1;
						}
					}
				}
				const definitions = layout.table(table)?.rowCount ?? 0;
				const lookup = (definition) => definition < 1 || definition > definitions ? 0 : owners[positionOf(definition)] ?? 0;
				byTable.set(table, lookup);
				return lookup;
			} catch (cause) {
				if (cause instanceof ManagedReaderFailure) byTable.set(table, cause);
				throw cause;
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMetadataInventoryRows.js
var publicKeyIdentity, readModule, readAssembly, assemblyReferenceHeader, readAssemblyReferenceName, readAssemblyReference, managedMetadataTypeNames, declaringTypeForMethod, attributeTypeName, decodeFixedString, readCustomAttribute, readResource;
function init_ManagedMetadataInventoryRows() {
	return (init_ManagedMetadataInventoryRows = __esmMin((() => {
		init_ManagedMemberReferenceRows();
		init_ManagedTypeDefinitionRows();
		init_ManagedDecodeBudget();
		init_ManagedTypeReferences();
		init_ManagedSignatureTypeNames();
		init_ManagedTypeNesting();
		init_ManagedMemberOwnership();
		init_ManagedMetadataLayout();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		publicKeyIdentity = (bytes, kind, layout) => ({
			kind: bytes.length === 0 ? "none" : kind,
			byte_length: bytes.length,
			sha256: bytes.length === 0 ? null : managedDecodeBudget(layout).digest(bytes, "sha256"),
			token: bytes.length === 0 ? null : kind === "public-key" ? Buffer.from(managedDecodeBudget(layout).digest(bytes, "sha1"), "hex").subarray(-8).reverse().toString("hex") : bytes.length === 8 ? bytes.toString("hex") : null
		});
		readModule = (bytes, layout, heapExtent) => {
			const table = layout.table(0);
			if (table === undefined || table.rowCount === 0) return null;
			const cursor = metadataRowCursor(bytes, layout, 0, 1);
			const generation = cursor.readUInt16();
			const name = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), heapExtent);
			const mvid = readMetadataGuid(bytes, layout, cursor.readIndex(layout.guidIndexSize));
			const encId = readMetadataGuid(bytes, layout, cursor.readIndex(layout.guidIndexSize));
			const encBaseId = readMetadataGuid(bytes, layout, cursor.readIndex(layout.guidIndexSize));
			return {
				name,
				generation,
				mvid,
				enc_id: encId,
				enc_base_id: encBaseId,
				token: metadataToken(0, 1),
				row_offset: table.offset
			};
		};
		readAssembly = (bytes, layout, heapExtent) => {
			const table = layout.table(32);
			if (table === undefined || table.rowCount === 0) return null;
			const cursor = metadataRowCursor(bytes, layout, 32, 1);
			const hashAlgorithm = cursor.readUInt32();
			const version = [
				cursor.readUInt16(),
				cursor.readUInt16(),
				cursor.readUInt16(),
				cursor.readUInt16()
			].join(".");
			const flags = cursor.readUInt32();
			const key = readMetadataBlob(bytes, layout, cursor.readIndex(layout.blobIndexSize), heapExtent);
			const name = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), heapExtent);
			const culture = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), heapExtent);
			return {
				name,
				version,
				culture: culture.length === 0 ? null : culture,
				flags,
				hash_algorithm: hashAlgorithm,
				public_key: publicKeyIdentity(key, (flags & 1) === 0 ? "public-key-token" : "public-key", layout),
				token: metadataToken(32, 1),
				row_offset: table.offset
			};
		};
		assemblyReferenceHeader = (bytes, layout, row) => {
			const cursor = metadataRowCursor(bytes, layout, 35, row);
			const version = [
				cursor.readUInt16(),
				cursor.readUInt16(),
				cursor.readUInt16(),
				cursor.readUInt16()
			].join(".");
			return {
				cursor,
				version,
				flags: cursor.readUInt32(),
				keyIndex: cursor.readIndex(layout.blobIndexSize),
				nameIndex: cursor.readIndex(layout.stringIndexSize)
			};
		};
		readAssemblyReferenceName = (bytes, layout, row, heapExtent) => {
			const { nameIndex } = assemblyReferenceHeader(bytes, layout, row);
			return {
				name: readMetadataString(bytes, layout, nameIndex, heapExtent),
				token: metadataToken(35, row),
				row_offset: metadataRowOffset(layout, 35, row)
			};
		};
		readAssemblyReference = (bytes, layout, row, heapExtent) => {
			const { cursor, version, flags, keyIndex, nameIndex } = assemblyReferenceHeader(bytes, layout, row);
			const keyOrToken = readMetadataBlob(bytes, layout, keyIndex, heapExtent);
			const name = readMetadataString(bytes, layout, nameIndex, heapExtent);
			const culture = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), heapExtent);
			const hashValue = readMetadataBlob(bytes, layout, cursor.readIndex(layout.blobIndexSize), heapExtent);
			return {
				name,
				version,
				culture: culture.length === 0 ? null : culture,
				flags,
				public_key_or_token: publicKeyIdentity(keyOrToken, (flags & 1) === 0 ? "public-key-token" : "public-key", layout),
				hash_value_sha256: hashValue.length === 0 ? null : managedDecodeBudget(layout).digest(hashValue, "sha256"),
				hash_value_length: hashValue.length,
				token: metadataToken(35, row),
				row_offset: metadataRowOffset(layout, 35, row)
			};
		};
		managedMetadataTypeNames = (bytes, layout, issues, parsedTypes, parsedReferences) => {
			const nesting = parsedTypes?.nesting ?? readManagedTypeNesting(bytes, layout, issues);
			const references = parsedReferences ?? managedTypeReferences(bytes, layout, issues);
			const definitions = new Map();
			if (parsedTypes !== undefined) {
				managedDecodeBudget(layout).reserve(parsedTypes.types.length * 128, null);
				for (const { row, type } of parsedTypes.types) definitions.set(row, type);
			}
			const cache = new Map();
			const depthLimit = Symbol("type-name-depth-limit");
			const resolve = (table, row, active = new Set()) => {
				const key = `${String(table)}:${String(row)}`;
				if (cache.has(key)) return cache.get(key) ?? null;
				const descriptor = layout.table(table);
				if (descriptor === undefined || row < 1 || row > descriptor.rowCount) return null;
				if (active.has(key)) {
					cache.set(key, null);
					return null;
				}
				if (active.size >= 64) return depthLimit;
				managedDecodeBudget(layout).reserve(128, null);
				let name;
				let namespace;
				let parentRow;
				if (table === 1) {
					const reference = references(row);
					if (reference === null || !reference.scopeValid) {
						cache.set(key, null);
						return null;
					}
					({name, namespace, enclosingRow: parentRow} = reference);
				} else {
					if (!nesting.complete) {
						cache.set(key, null);
						return null;
					}
					const parsed = definitions.get(row);
					if (parsedTypes !== undefined && parsed === undefined) {
						cache.set(key, null);
						return null;
					}
					let flags;
					if (parsed !== undefined) {
						name = parsed.name;
						namespace = parsed.namespace;
						flags = parsed.flags;
					} else {
						const source = readTypeDefinitionRowFacts(bytes, layout, row);
						flags = source.flags;
						name = readMetadataString(bytes, layout, source.nameIndex, layout.strings.size);
						namespace = readMetadataString(bytes, layout, source.namespaceIndex, layout.strings.size);
					}
					parentRow = nesting.enclosing.get(row) ?? null;
					const isNested = (flags & 7) >= 2;
					if (isNested !== (parentRow !== null)) {
						cache.set(key, null);
						return null;
					}
				}
				let fullName;
				let depth = 1;
				let utf8Bytes = 0;
				const nameBytes = Buffer.byteLength(name, "utf8");
				if (parentRow === null) {
					if (namespace.length === 0) {
						fullName = name;
						utf8Bytes = nameBytes;
					} else {
						utf8Bytes = Buffer.byteLength(namespace, "utf8") + 1 + nameBytes;
						managedDecodeBudget(layout).reserveString(utf8Bytes, metadataRowOffset(layout, table, row));
						fullName = `${namespace}.${name}`;
					}
				} else {
					const parents = new Set(active);
					parents.add(key);
					const parent = resolve(table, parentRow, parents);
					if (parent === depthLimit) return depthLimit;
					if (parent === null) fullName = null;
					else {
						depth = parent.depth + 1;
						utf8Bytes = parent.utf8Bytes + 1 + nameBytes;
						managedDecodeBudget(layout).reserveString(utf8Bytes, metadataRowOffset(layout, table, row));
						fullName = `${parent.fullName}+${name}`;
					}
				}
				if (depth > 64) fullName = null;
				const named = fullName === null ? null : {
					fullName,
					depth,
					utf8Bytes
				};
				cache.set(key, named);
				return named;
			};
			return (table, row) => {
				const named = resolve(table, row);
				return named === null || named === depthLimit ? null : named.fullName;
			};
		};
		declaringTypeForMethod = (bytes, layout, methodRow, memberLists, typeName) => {
			const owner = memberDeclaringTypeRowLookup(bytes, layout, 6, memberLists)(methodRow);
			if (owner === 0) return null;
			return typeName(2, owner);
		};
		attributeTypeName = (bytes, layout, constructor, memberLists, typeName) => {
			const { table, row } = constructor;
			if (table === 6) return declaringTypeForMethod(bytes, layout, row, memberLists, typeName);
			const { parent } = readMemberReferenceRowFacts(bytes, layout, row);
			if (parent.kind === "null") return null;
			if (parent.table === 2 || parent.table === 1) return typeName(parent.table, parent.row);
			if (parent.table === 6) return declaringTypeForMethod(bytes, layout, parent.row, memberLists, typeName);
			return null;
		};
		decodeFixedString = (blob, layout) => {
			if (blob.length < 3 || blob.readUInt16LE(0) !== 1 || blob[2] === 255) return null;
			const decoded = readManagedCompressedUnsigned(blob, 2);
			if (!decoded.ok) return null;
			const { value: length, width } = decoded.value;
			const start = 2 + width;
			if (start > blob.length - length) return null;
			managedDecodeBudget(layout).reserveString(length, layout.blob?.offset ?? layout.rootOffset);
			try {
				return new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(blob.subarray(start, start + length));
			} catch (cause) {
				void cause;
				return null;
			}
		};
		readCustomAttribute = (bytes, layout, row, heapExtent, issues, memberLists, typeNames) => {
			const cursor = metadataRowCursor(bytes, layout, 12, row);
			const parentRaw = cursor.readIndex(layout.codedIndexSize("HasCustomAttribute"));
			const typeOffset = cursor.offset;
			const typeRaw = cursor.readIndex(layout.codedIndexSize("CustomAttributeType"));
			const value = readMetadataBlob(bytes, layout, cursor.readIndex(layout.blobIndexSize), heapExtent);
			const parent = decodeMetadataCodedIndex(parentRaw, MANAGED_CODED_INDEXES.HasCustomAttribute.bits, MANAGED_CODED_INDEXES.HasCustomAttribute.tables, layout.rowCounts);
			if (parent.kind !== "valid") {
				throw managedFailure("invalid-row", `metadata.CustomAttribute:${metadataToken(12, row)}`, `CustomAttribute parent coded index 0x${parentRaw.toString(16)} is invalid${parent.kind === "null" ? " because the required parent is null" : `: ${parent.reason}`}`, cursor.start);
			}
			const constructor = decodeMetadataCodedIndex(typeRaw, MANAGED_CODED_INDEXES.CustomAttributeType.bits, MANAGED_CODED_INDEXES.CustomAttributeType.tables, layout.rowCounts);
			if (constructor.kind !== "valid") {
				issues.push({
					code: "invalid-row",
					scope: `metadata.CustomAttribute:${metadataToken(12, row)}`,
					offset: typeOffset,
					detail: constructor.kind === "null" ? "CustomAttribute constructor coded index 0x0 is null, but Type must reference a MethodDef or MemberRef row" : `CustomAttribute constructor coded index 0x${typeRaw.toString(16)} is invalid: ${constructor.reason}`
				});
			}
			let typeName = null;
			if (constructor.kind === "valid") typeName = readManagedValue(() => attributeTypeName(bytes, layout, constructor, memberLists, typeNames), issues) ?? null;
			return {
				parent_token: parent.token,
				constructor_token: constructor.kind === "valid" ? constructor.token : null,
				type_name: typeName,
				value_length: value.length,
				value_sha256: managedDecodeBudget(layout).digest(value, "sha256"),
				decoded_fixed_string: typeName === "System.Runtime.Versioning.TargetFrameworkAttribute" ? decodeFixedString(value, layout) : null,
				token: metadataToken(12, row),
				row_offset: cursor.start
			};
		};
		readResource = ({ bytes, layout, row, directory, issues }) => {
			const cursor = metadataRowCursor(bytes, layout, 40, row);
			const declaredOffset = cursor.readUInt32();
			const flags = cursor.readUInt32();
			const name = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), Math.max(layout.strings.size, layout.blob?.size ?? 0));
			const implementationOffset = cursor.offset;
			const implementationRaw = cursor.readIndex(layout.codedIndexSize("Implementation"));
			const implementation = decodeMetadataCodedIndex(implementationRaw, MANAGED_CODED_INDEXES.Implementation.bits, MANAGED_CODED_INDEXES.Implementation.tables, layout.rowCounts);
			if (implementation.kind === "invalid") issues.push({
				code: "invalid-row",
				scope: `metadata.ManifestResource:${metadataToken(40, row)}`,
				offset: implementationOffset,
				detail: `ManifestResource implementation coded index 0x${implementationRaw.toString(16)} is invalid: ${implementation.reason}`
			});
			let dataLength = null;
			let dataSha256 = null;
			if (implementation.kind === "null") {
				if (directory === null || declaredOffset > directory.size - 4) {
					issues.push({
						code: "invalid-resource",
						scope: `metadata.ManifestResource:${metadataToken(40, row)}`,
						offset: directory?.offset ?? null,
						detail: "Embedded resource offset leaves the CLI resources directory"
					});
				} else {
					const start = directory.offset + declaredOffset;
					dataLength = bytes.readUInt32LE(start);
					if (dataLength > directory.size - declaredOffset - 4) {
						issues.push({
							code: "invalid-resource",
							scope: `metadata.ManifestResource:${metadataToken(40, row)}`,
							offset: start,
							detail: "Embedded resource length leaves the CLI resources directory"
						});
					} else {
						dataSha256 = managedDecodeBudget(layout).digest(bytes.subarray(start + 4, start + 4 + dataLength), "sha256");
					}
				}
			}
			return {
				name,
				flags,
				visibility: (flags & 7) === 1 ? "public" : (flags & 7) === 2 ? "private" : "unknown",
				implementation_token: implementation.kind === "valid" ? implementation.token : null,
				embedded: implementation.kind === "null",
				declared_offset: declaredOffset,
				data_length: dataLength,
				data_sha256: dataSha256,
				token: metadataToken(40, row),
				row_offset: cursor.start
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMetadataInventory.js
var readManagedResourceDirectory, readRows, heapExtent, validateIdentityTableCounts, readManagedModuleIdentity, readReferences, readResources, readAttributes, readManagedMetadataInventory, managedTableRowCounts;
function init_ManagedMetadataInventory() {
	return (init_ManagedMetadataInventory = __esmMin((() => {
		init_ManagedMetadataLayout();
		init_ManagedMetadataInventoryRows();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		readManagedResourceDirectory = (pe, issues) => {
			const resources = pe.cli?.resources;
			if (resources === undefined || resources.rva === 0 && resources.size === 0) return null;
			return readManagedValue(() => ({
				offset: pe.rvaToOffset(resources.rva, resources.size, "cli.resources"),
				size: resources.size
			}), issues) ?? null;
		};
		readRows = (descriptor, read) => {
			const total = descriptor?.rowCount ?? 0;
			const items = [];
			for (let index = 0; index < total; index += 1) {
				const item = read(index + 1);
				if (item !== undefined) items.push(item);
			}
			return items;
		};
		heapExtent = (layout) => Math.max(layout.strings.size, layout.blob?.size ?? 0);
		validateIdentityTableCounts = (layout, issues) => {
			const moduleRows = layout.table(0)?.rowCount ?? 0;
			if (moduleRows !== 1) issues.push({
				code: "invalid-row",
				scope: "metadata.Module",
				offset: layout.table(0)?.offset ?? null,
				detail: `Module table must contain exactly one row; found ${String(moduleRows)}`
			});
			const assemblyRows = layout.table(32)?.rowCount ?? 0;
			if (assemblyRows > 1) issues.push({
				code: "invalid-row",
				scope: "metadata.Assembly",
				offset: layout.table(32)?.offset ?? null,
				detail: `Assembly table can contain at most one row; found ${String(assemblyRows)}`
			});
		};
		readManagedModuleIdentity = (bytes, layout) => {
			const issues = [];
			validateIdentityTableCounts(layout, issues);
			const module = readManagedValue(() => readModule(bytes, layout, heapExtent(layout)), issues) ?? null;
			return {
				module,
				issues
			};
		};
		readReferences = (bytes, layout, issues) => {
			const references = readRows(layout.table(35), (row) => readManagedValue(() => readAssemblyReference(bytes, layout, row, heapExtent(layout)), issues));
			return {
				references,
				referenceNames: [...new Set(references.map(({ name }) => name))].sort()
			};
		};
		readResources = ({ bytes, layout, resourceDirectory, issues }) => readRows(layout.table(40), (row) => readManagedValue(() => readResource({
			bytes,
			layout,
			row,
			directory: resourceDirectory,
			issues
		}), issues));
		readAttributes = (bytes, layout, issues, memberLists, typeNames) => {
			const attributes = readRows(layout.table(12), (row) => readManagedValue(() => readCustomAttribute(bytes, layout, row, heapExtent(layout), issues, memberLists, typeNames), issues));
			const targetFrameworks = new Set();
			for (const attribute of attributes) {
				if (attribute.parent_token === metadataToken(32, 1) && attribute.type_name === "System.Runtime.Versioning.TargetFrameworkAttribute" && attribute.decoded_fixed_string !== null) targetFrameworks.add(attribute.decoded_fixed_string);
			}
			return {
				attributes,
				targetFrameworks: [...targetFrameworks].sort()
			};
		};
		readManagedMetadataInventory = (bytes, layout, resourceDirectory, memberLists, identity = readManagedModuleIdentity(bytes, layout), typeNames) => {
			const issues = [...memberLists.issues];
			appendManagedParseIssues(issues, identity.issues);
			const { module } = identity;
			const assembly = readManagedValue(() => readAssembly(bytes, layout, heapExtent(layout)), issues) ?? null;
			const { references, referenceNames } = readReferences(bytes, layout, issues);
			const resources = readResources({
				bytes,
				layout,
				resourceDirectory,
				issues
			});
			const { attributes, targetFrameworks } = readAttributes(bytes, layout, issues, memberLists, typeNames ?? managedMetadataTypeNames(bytes, layout, issues));
			return {
				module,
				assembly,
				targetFrameworks,
				referenceNames,
				references,
				resources,
				attributes,
				issues: uniqueManagedParseIssues(issues)
			};
		};
		managedTableRowCounts = (layout) => Object.fromEntries([...layout.tables.values()].map(({ index, rowCount }) => [METADATA_TABLE_NAMES[index] ?? `Table${String(index)}`, rowCount]));
	})))();
}

//#endregion
//#region dist/dotnet/ManagedTypeMemberLists.js
var readTypeMemberListFacts;
function init_ManagedTypeMemberLists() {
	return (init_ManagedTypeMemberLists = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedMetadataHeaps();
		init_ManagedMemberPointers();
		init_ManagedTypeDefinitionRows();
		readTypeMemberListFacts = (bytes, layout) => {
			const fields = memberListTable(layout, 4);
			const methods = memberListTable(layout, 6);
			const rows = [];
			const issues = [];
			const types = layout.table(2);
			const typeCount = types?.rowCount ?? 0;
			managedDecodeBudget(layout).reserve(typeCount * 640 + 256, types?.offset ?? null);
			for (let row = 1; row <= typeCount; row += 1) {
				const source = readTypeDefinitionRowFacts(bytes, layout, row);
				const field = {
					offset: source.fieldListOffset,
					raw: source.fieldListRaw
				};
				const method = {
					offset: source.methodListOffset,
					raw: source.methodListRaw
				};
				const entry = {
					source,
					field: {
						...field,
						value: validatedMemberListStart(field.raw, fields)
					},
					method: {
						...method,
						value: validatedMemberListStart(method.raw, methods)
					}
				};
				rows.push(entry);
				for (const [name, start, table] of [[
					"FieldList",
					entry.field,
					fields
				], [
					"MethodList",
					entry.method,
					methods
				]]) if (start.value === null) {
					managedDecodeBudget(layout).reserve(512, start.offset);
					issues.push({
						code: "invalid-row",
						scope: `metadata.TypeDef:${metadataToken(2, row)}`,
						offset: start.offset,
						detail: `TypeDef ${name} start ${String(start.raw)} is outside the one-based list range 1..${String((table?.rowCount ?? 0) + 1)}`
					});
				}
			}
			const nonmonotonicFields = new Set();
			const nonmonotonicMethods = new Set();
			for (let index = 0; index + 1 < rows.length; index += 1) {
				const current = rows[index];
				const next = rows[index + 1];
				if (current === undefined || next === undefined) continue;
				for (const [name, before, after, affected] of [[
					"FieldList",
					current.field,
					next.field,
					nonmonotonicFields
				], [
					"MethodList",
					current.method,
					next.method,
					nonmonotonicMethods
				]]) if (before.value !== null && after.value !== null && after.value < before.value) {
					managedDecodeBudget(layout).reserve(512, after.offset);
					affected.add(index);
					affected.add(index + 1);
					issues.push({
						code: "invalid-row",
						scope: `metadata.TypeDef:${metadataToken(2, index + 2)}`,
						offset: after.offset,
						detail: `TypeDef ${name} start ${String(after.raw)} decreases from preceding start ${String(before.raw)}; adjacent member ranges are unknown`
					});
				}
			}
			const entries = rows.map((entry, index) => {
				const next = rows[index + 1];
				return {
					source: entry.source,
					field: {
						start: {
							...entry.field,
							value: nonmonotonicFields.has(index) ? null : entry.field.value
						},
						end: next === undefined ? (fields?.rowCount ?? 0) + 1 : nonmonotonicFields.has(index) || nonmonotonicFields.has(index + 1) ? null : next.field.value
					},
					method: {
						start: {
							...entry.method,
							value: nonmonotonicMethods.has(index) ? null : entry.method.value
						},
						end: next === undefined ? (methods?.rowCount ?? 0) + 1 : nonmonotonicMethods.has(index) || nonmonotonicMethods.has(index + 1) ? null : next.method.value
					}
				};
			});
			return {
				entries,
				issues
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedArtifactInspector.js
var flagNames, cliProjection, peProjection, base, unavailableResult, runtimeFamilyFromCliHeader, runtimeFamilyFor, implementationFor, managedArchitectureFor, runtimeClassification, partialMetadataResult, inspectManagedArtifactBytes;
function init_ManagedArtifactInspector() {
	return (init_ManagedArtifactInspector = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_managedArtifact();
		init_ManagedPeReader();
		init_ManagedMetadataInventory();
		init_ManagedMetadataLayout();
		init_ManagedTypeMemberLists();
		init_ManagedReaderFailure();
		flagNames = (flags) => {
			const names = [];
			for (const [mask, name] of [
				[1, "il-only"],
				[2, "32-bit-required"],
				[4, "il-library"],
				[8, "strong-name-signed"],
				[16, "native-entry-point"],
				[65536, "track-debug-data"],
				[131072, "32-bit-preferred"]
			]) if ((flags & mask) !== 0) names.push(name);
			return names;
		};
		cliProjection = (cli) => ({
			header_offset: cli.headerOffset,
			header_size: cli.headerSize,
			runtime_version: `${String(cli.runtimeMajor)}.${String(cli.runtimeMinor)}`,
			flags: cli.flags,
			flag_names: flagNames(cli.flags),
			entry_point: cli.entryPoint === 0 ? {
				kind: "none",
				value: null
			} : (cli.flags & 16) !== 0 ? {
				kind: "native-rva",
				value: `0x${cli.entryPoint.toString(16)}`
			} : {
				kind: "metadata-token",
				value: `0x${cli.entryPoint.toString(16).padStart(8, "0")}`
			},
			metadata_rva: cli.metadata.rva,
			metadata_size: cli.metadata.size,
			resources_rva: cli.resources.rva,
			resources_size: cli.resources.size,
			strong_name_rva: cli.strongName.rva,
			strong_name_size: cli.strongName.size,
			managed_native_header_rva: cli.managedNativeHeader.rva,
			managed_native_header_size: cli.managedNativeHeader.size,
			ready_to_run_signature: cli.readyToRunSignature
		});
		peProjection = (layout) => ({
			machine: layout.machine,
			machine_hex: `0x${layout.machine.toString(16).padStart(4, "0")}`,
			architecture: layout.architecture,
			optional_header: layout.optionalHeader,
			section_count: layout.sectionCount,
			characteristics: layout.characteristics,
			cli: layout.cli === null ? null : cliProjection(layout.cli)
		});
		base = (target, bytes, layout) => ({
			artifact: {
				path: target.path,
				sha256: target.sha256,
				byte_length: bytes.length,
				format: "pe"
			},
			pe: peProjection(layout)
		});
		unavailableResult = (target, bytes, layout) => {
			const malformed = layout.cliDirectoryState !== "absent";
			const issues = layout.cliIssue === null ? [] : [layout.cliIssue];
			const limitations = malformed ? ["The PE declares a CLI directory, but its CLI header could not be admitted."] : ["The PE has no CLI data directory; managed metadata and CIL are unavailable."];
			return managedArtifactInspectionSchema.parse(admitManagedProjection({
				...base(target, bytes, layout),
				classification: {
					status: malformed ? "malformed" : "not-managed",
					container: "pe",
					runtime_family: "unknown",
					implementation: malformed ? "unknown" : "not-managed",
					managed_architecture: "unknown",
					evidence: [{
						code: malformed ? "cli-directory-malformed" : "cli-directory-absent",
						detail: limitations[0],
						file_offset: layout.cliIssue?.offset ?? null
					}]
				},
				metadata: {
					status: malformed ? "malformed" : "absent",
					version: null,
					stream_names: [],
					table_row_counts: {}
				},
				module: null,
				assembly: null,
				target_frameworks: [],
				references: [],
				resources: [],
				attributes: [],
				coverage: {
					state: malformed ? "partial" : "unavailable",
					issues
				},
				limitations
			}));
		};
		runtimeFamilyFromCliHeader = (cli) => cli?.readyToRunSignature === true ? "modern-dotnet" : cli !== null && managedCliIsMixedClrNative(cli) ? "mixed-clr-native" : "unknown";
		runtimeFamilyFor = (cli, inventory, metadata, layout) => {
			const evidence = [{
				code: "cli-header-observed",
				detail: "A file-backed PE CLI header and metadata root were admitted.",
				file_offset: cli.headerOffset
			}];
			const frameworks = inventory.targetFrameworks;
			const hasUnity = inventory.referenceNames.some((name) => name === "UnityEngine" || name.startsWith("UnityEngine."));
			const hasFrameworkTarget = frameworks.some((value) => value.startsWith(".NETFramework,"));
			const hasModernTarget = frameworks.some((value) => value.startsWith(".NETCoreApp,"));
			const hasStandardTarget = frameworks.some((value) => value.startsWith(".NETStandard,"));
			if (cli.readyToRunSignature) evidence.push({
				code: "ready-to-run-signature-observed",
				detail: "The managed native header has the ReadyToRun signature.",
				file_offset: layout.rvaToOffset(cli.managedNativeHeader.rva, 4, "cli.managed-native-header")
			});
			if (hasUnity) evidence.push({
				code: "unity-reference-observed",
				detail: "The admitted AssemblyRef table contains a UnityEngine reference.",
				file_offset: metadata.table(35)?.offset ?? null
			});
			if (hasFrameworkTarget) evidence.push({
				code: "target-framework-observed",
				detail: "An assembly-level TargetFrameworkAttribute names .NET Framework.",
				file_offset: metadata.table(12)?.offset ?? null
			});
			if (hasModernTarget) evidence.push({
				code: "target-framework-observed",
				detail: "An assembly-level TargetFrameworkAttribute names modern .NET.",
				file_offset: metadata.table(12)?.offset ?? null
			});
			if (hasStandardTarget) evidence.push({
				code: "target-framework-observed",
				detail: "An assembly-level TargetFrameworkAttribute names .NET Standard, an API specification that does not identify a runtime family.",
				file_offset: metadata.table(12)?.offset ?? null
			});
			let runtimeFamily = "unknown";
			if (cli.readyToRunSignature) {
				runtimeFamily = "modern-dotnet";
			} else if (runtimeFamilyFromCliHeader(cli) === "mixed-clr-native") {
				runtimeFamily = "mixed-clr-native";
				evidence.push({
					code: "cli-il-only-clear",
					detail: "COMIMAGE_FLAGS_ILONLY is clear, so managed and native analysis must remain composed.",
					file_offset: cli.headerOffset + 16
				});
			} else if (hasUnity) {
				runtimeFamily = "unity-mono";
			} else if (hasFrameworkTarget) {
				runtimeFamily = "dotnet-framework";
			} else if (hasModernTarget) {
				runtimeFamily = "modern-dotnet";
			}
			return {
				runtime_family: runtimeFamily,
				evidence
			};
		};
		implementationFor = (cli, metadata) => {
			if (cli.readyToRunSignature) return "cil-and-ready-to-run";
			if ((cli.flags & 1) === 0) return "cpp-cli-mixed";
			return (metadata.rowCounts[6] ?? 0) === 0 ? "metadata-only" : "cil";
		};
		managedArchitectureFor = (layout, cli) => {
			if (layout.architecture !== "x86" || (cli.flags & 1) === 0) return layout.architecture;
			const requirement = managedCli32BitRequirement(cli.flags);
			if (requirement === "required") return "x86";
			return requirement === "preferred" ? "anycpu-prefer-32" : "anycpu";
		};
		runtimeClassification = ({ layout, metadata, inventory }) => {
			const cli = layout.cli;
			if (cli === null) throw new TypeError("Managed classification requires CLI");
			const { runtime_family: runtimeFamily, evidence } = runtimeFamilyFor(cli, inventory, metadata, layout);
			const implementation = implementationFor(cli, metadata);
			const managedArchitecture = managedArchitectureFor(layout, cli);
			evidence.push({
				code: "managed-architecture-derived",
				detail: `Managed architecture ${managedArchitecture} is derived from PE machine and CLI flags.`,
				file_offset: cli.headerOffset + 16
			});
			return {
				runtime_family: runtimeFamily,
				implementation,
				managed_architecture: managedArchitecture,
				evidence
			};
		};
		partialMetadataResult = ({ target, bytes, layout, issue, metadataHeader }) => ({
			...base(target, bytes, layout),
			classification: {
				status: managedMetadataFailureStatus(issue) === "partial" ? "managed" : "malformed",
				container: "pe",
				runtime_family: runtimeFamilyFromCliHeader(layout.cli),
				implementation: "unknown",
				managed_architecture: "unknown",
				evidence: [{
					code: "metadata-not-admitted",
					detail: issue.detail,
					file_offset: issue.offset
				}]
			},
			metadata: {
				status: managedMetadataFailureStatus(issue),
				version: metadataHeader?.version ?? null,
				stream_names: [...metadataHeader?.streamNames ?? []],
				table_row_counts: {}
			},
			module: null,
			assembly: null,
			target_frameworks: [],
			references: [],
			resources: [],
			attributes: [],
			coverage: {
				state: "partial",
				issues: [issue]
			},
			limitations: [issue.code === "unsupported-metadata" ? issue.detail : issue.code === "resource-limit" ? "CLI metadata inspection stopped at its representation budget; omitted facts are unknown." : "CLI metadata could not be read because the PE/CLI structure is malformed or unsupported."]
		});
		inspectManagedArtifactBytes = (bytes, target) => {
			const layout = readManagedPeLayout(bytes);
			if (layout.cli === null) return unavailableResult(target, bytes, layout);
			const cli = layout.cli;
			let metadata;
			try {
				const metadataOffset = layout.rvaToOffset(cli.metadata.rva, cli.metadata.size, "cli.metadata");
				metadata = readManagedMetadataLayout(bytes, metadataOffset, cli.metadata.size);
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure)) throw cause;
				return managedArtifactInspectionSchema.parse(admitManagedProjection(partialMetadataResult({
					target,
					bytes,
					layout,
					issue: cause.issue,
					metadataHeader: cause.metadataHeader
				})));
			}
			const resourceIssues = [];
			const resourceDirectory = readManagedResourceDirectory(layout, resourceIssues);
			try {
				const memberLists = readTypeMemberListFacts(bytes, metadata);
				const inventory = readManagedMetadataInventory(bytes, metadata, resourceDirectory, memberLists);
				const issues = [...resourceIssues, ...inventory.issues];
				const limitations = [...issues.length === 0 ? [] : ["At least one metadata or resource item could not be read; coverage is partial."], "Static inspection did not load the assembly, resolve dependencies through a CLR, decompile C#, or execute target code."];
				return managedArtifactInspectionSchema.parse(admitManagedProjection({
					...base(target, bytes, layout),
					classification: {
						status: "managed",
						container: "pe",
						...runtimeClassification({
							layout,
							metadata,
							inventory
						})
					},
					metadata: {
						status: issues.length === 0 ? "complete" : "partial",
						version: metadata.version,
						stream_names: metadata.streamNames,
						table_row_counts: managedTableRowCounts(metadata)
					},
					module: inventory.module,
					assembly: inventory.assembly,
					target_frameworks: inventory.targetFrameworks,
					references: inventory.references,
					resources: inventory.resources,
					attributes: inventory.attributes,
					coverage: {
						state: issues.length === 0 ? "complete" : "partial",
						issues
					},
					limitations
				}, managedDecodeBudget(metadata)));
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure)) throw cause;
				return managedArtifactInspectionSchema.parse(admitManagedProjection(partialMetadataResult({
					target,
					bytes,
					layout,
					issue: cause.issue,
					metadataHeader: cause.metadataHeader
				})));
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedPeInspectionEnvelope.js
var managedPeInspectionEnvelope;
function init_ManagedPeInspectionEnvelope() {
	return (init_ManagedPeInspectionEnvelope = __esmMin((() => {
		init_ManagedMetadataInventory();
		managedPeInspectionEnvelope = (target, byteLength, layout, module, issues) => ({
			artifact: {
				path: target.path,
				sha256: target.sha256,
				byte_length: byteLength,
				format: "pe"
			},
			module,
			metadata: {
				status: issues.length === 0 ? "complete" : "partial",
				version: layout.version,
				table_row_counts: managedTableRowCounts(layout)
			},
			identity_scope: {
				token_identity: "build-local",
				requires_artifact_sha256: target.sha256,
				requires_mvid: module?.mvid ?? null
			}
		});
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberInspectorCore.js
var memberTargetIdentity, isParsedTokenInstruction, rowRange, fullName, readTypeDefinition, readTypeDefinitions, parseTypes, readCompressed, ELEMENT_TYPES, readSignedCompressed, malformedSignature, MEMBER_METHOD_HEADERS, FUNCTION_POINTER_CONVENTIONS, readMethodSignatureHeader, MAX_ARRAY_RANK, arrayShape, currentPosition, POSITION_ELEMENTS, GENERIC_TYPE_DEFINITION_TABLES, readTypeOperand, readTypeSignature, artifactSignatureIssue, readLocalSignatureFacts, CALLING_CONVENTION_NAMES, callingConvention, specSignatureFacts, decodeSignature, methodGenericArity, signatureGenericArity, OPERAND_MARKER, resolvedSha256, projectSignature, signature, metadataSignature;
function init_ManagedMemberInspectorCore() {
	return (init_ManagedMemberInspectorCore = __esmMin((() => {
		init_result();
		init_ManagedReaderFailure();
		init_ManagedDecodeBudget();
		init_ManagedTypeNesting();
		init_ManagedMetadataLayout();
		init_ManagedMetadataHeaps();
		init_ManagedMemberPointers();
		memberTargetIdentity = (name, declaringType, signature, typeName) => {
			if (declaringType === null || signature.resolved_sha256 === null || signature.parse_status !== "decoded") return null;
			const { table, row } = declaringType;
			if (table !== 1 && table !== 2) return null;
			const owner = typeName(table, row);
			return owner === null ? null : createHash("sha256").update("managed-member-nominal-v1\0").update(owner).update(Buffer.from(signature.resolved_sha256, "hex")).update(name).digest("hex");
		};
		isParsedTokenInstruction = (instruction) => instruction.reference !== null;
		rowRange = (table, start, end) => {
			const total = table?.rowCount ?? 0;
			if (start === null || end === null) return {
				first: null,
				last: null,
				count: 0
			};
			const lastExclusive = Math.min(end, total + 1);
			if (start >= lastExclusive) return {
				first: null,
				last: null,
				count: 0
			};
			return {
				first: start,
				last: lastExclusive - 1,
				count: lastExclusive - start
			};
		};
		fullName = (namespace, name) => namespace.length === 0 ? name : `${namespace}.${name}`;
		readTypeDefinition = (bytes, layout, row, issues, current) => {
			const { source } = current;
			const { nameIndex, namespaceIndex } = source;
			const namespace = readManagedValue(() => readMetadataString(bytes, layout, namespaceIndex, layout.strings.size), issues);
			const name = readManagedValue(() => readMetadataString(bytes, layout, nameIndex, layout.strings.size), issues);
			return {
				source,
				row,
				name,
				namespace,
				token: metadataToken(2, row),
				fullName: namespace === undefined || name === undefined ? null : fullName(namespace, name),
				fieldStart: current.field.start.value,
				fieldEnd: current.field.end,
				methodStart: current.method.start.value,
				methodEnd: current.method.end
			};
		};
		readTypeDefinitions = (bytes, layout, issues, memberLists) => {
			appendManagedParseIssues(issues, memberLists.issues);
			const definitions = [];
			for (const [index, entry] of memberLists.entries.entries()) definitions.push(readTypeDefinition(bytes, layout, index + 1, issues, entry));
			return definitions;
		};
		parseTypes = (bytes, layout, definitions) => {
			const fields = memberListTable(layout, 4);
			const methods = memberListTable(layout, 6);
			const items = [];
			const issues = [];
			const nesting = readManagedTypeNesting(bytes, layout, issues);
			for (const definition of definitions) {
				const { row, name, namespace, token } = definition;
				if (name === undefined || namespace === undefined || definition.fullName === null) continue;
				const { flags, extendsRaw, extendsOffset, rowOffset } = definition.source;
				const fieldRange = rowRange(fields, definition.fieldStart, definition.fieldEnd);
				const methodRange = rowRange(methods, definition.methodStart, definition.methodEnd);
				const extendsIndex = decodeMetadataCodedIndex(extendsRaw, MANAGED_CODED_INDEXES.TypeDefOrRef.bits, MANAGED_CODED_INDEXES.TypeDefOrRef.tables, layout.rowCounts);
				if (extendsIndex.kind === "invalid") issues.push({
					code: "invalid-row",
					scope: `metadata.TypeDef:${token}`,
					offset: extendsOffset,
					detail: `TypeDef Extends coded index 0x${extendsRaw.toString(16)} is invalid: ${extendsIndex.reason}`
				});
				const enclosingRow = nesting.enclosing.get(row);
				managedDecodeBudget(layout).reserve(128, rowOffset);
				items.push({
					row,
					type: {
						token,
						row_offset: rowOffset,
						namespace,
						name,
						full_name: definition.fullName,
						flags,
						extends_token: extendsIndex.kind === "valid" ? extendsIndex.token : null,
						enclosing_type_token: enclosingRow === undefined ? null : metadataToken(2, enclosingRow),
						name_sha256: null,
						field_list: {
							first_row: fieldRange.first,
							last_row: fieldRange.last,
							count: fieldRange.count
						},
						method_list: {
							first_row: methodRange.first,
							last_row: methodRange.last,
							count: methodRange.count
						}
					}
				});
			}
			return {
				types: items,
				issues,
				nesting
			};
		};
		readCompressed = (bytes, offset) => {
			const decoded = readManagedCompressedUnsigned(bytes, offset);
			if (!decoded.ok) throw managedFailure("invalid-blob", "signature", decoded.error.kind === "truncated" ? "truncated compressed integer" : "reserved compressed integer", offset);
			return {
				value: decoded.value.value,
				next: offset + decoded.value.width
			};
		};
		ELEMENT_TYPES = new Map([
			[1, "void"],
			[2, "bool"],
			[3, "char"],
			[4, "i1"],
			[5, "u1"],
			[6, "i2"],
			[7, "u2"],
			[8, "i4"],
			[9, "u4"],
			[10, "i8"],
			[11, "u8"],
			[12, "r4"],
			[13, "r8"],
			[14, "string"],
			[24, "native-int"],
			[25, "native-uint"],
			[28, "object"]
		]);
		readSignedCompressed = (bytes, offset) => {
			const encoded = readCompressed(bytes, offset);
			const width = encoded.next - offset === 1 ? 7 : encoded.next - offset === 2 ? 14 : 29;
			const magnitude = Math.floor(encoded.value / 2);
			return {
				value: encoded.value % 2 === 0 ? magnitude : magnitude - 2 ** (width - 1),
				next: encoded.next
			};
		};
		malformedSignature = (detail, offset) => {
			throw managedFailure("invalid-blob", "signature", detail, offset);
		};
		MEMBER_METHOD_HEADERS = new Set([
			0,
			5,
			16
		]);
		FUNCTION_POINTER_CONVENTIONS = new Set([
			0,
			1,
			2,
			3,
			4,
			5,
			9
		]);
		readMethodSignatureHeader = (blob, offset, context) => {
			const first = blob[offset];
			if (first === undefined) return malformedSignature("truncated method signature", offset);
			const allowed = context === "member" ? MEMBER_METHOD_HEADERS.has(first & 159) : (first & 128) === 0 && FUNCTION_POINTER_CONVENTIONS.has(first & 15);
			if (!allowed || (first & 64) !== 0 && (first & 32) === 0) return malformedSignature(`calling convention 0x${first.toString(16)} does not head a ${context} method signature`, offset);
			let next = offset + 1;
			let genericParameterCount = null;
			if ((first & 16) !== 0) {
				const generic = readCompressed(blob, next);
				genericParameterCount = generic.value;
				next = generic.next;
			}
			const parameterCount = readCompressed(blob, next);
			return {
				first,
				genericParameterCount,
				parameterCount: parameterCount.value,
				next: parameterCount.next
			};
		};
		MAX_ARRAY_RANK = 32;
		arrayShape = (blob, offset) => {
			const rank = readCompressed(blob, offset);
			if (rank.value === 0) return malformedSignature("array rank is zero", offset);
			if (rank.value > MAX_ARRAY_RANK) throw managedFailure("unsupported-signature", "signature", `array rank ${String(rank.value)} exceeds the ${String(MAX_ARRAY_RANK)} dimensions the CLR supports`, offset);
			const sizeCount = readCompressed(blob, rank.next);
			if (sizeCount.value > rank.value) return malformedSignature("array has more sizes than dimensions", offset);
			const sizes = [];
			let next = sizeCount.next;
			for (let index = 0; index < sizeCount.value; index += 1) {
				const size = readCompressed(blob, next);
				sizes.push(size.value);
				next = size.next;
			}
			const boundCount = readCompressed(blob, next);
			if (boundCount.value > rank.value) return malformedSignature("array has more lower bounds than dimensions", offset);
			const lowerBounds = [];
			next = boundCount.next;
			for (let index = 0; index < boundCount.value; index += 1) {
				const bound = readSignedCompressed(blob, next);
				lowerBounds.push(bound.value);
				next = bound.next;
			}
			const dimensions = Array.from({ length: rank.value }, (_, index) => {
				const size = sizes[index];
				const lower = lowerBounds[index];
				if (lower !== undefined) return size === undefined ? `${String(lower)}...` : `${String(lower)}...${String(lower + size - 1)}`;
				if (size !== undefined) return String(size);
				return rank.value === 1 ? "..." : "";
			});
			return {
				value: `[${dimensions.join(",")}]`,
				next
			};
		};
		currentPosition = (stack, base) => {
			const frame = stack.findLast(({ kind }) => kind !== "modifiers");
			if (frame === undefined) return base;
			if (frame.kind === "suffix") return frame.suffix === "*" ? "pointee" : "type";
			if (frame.kind === "list" && frame.signatureItems) return frame.items.length === 0 ? "return" : "parameter";
			return "type";
		};
		POSITION_ELEMENTS = new Map([
			[1, ["return", "pointee"]],
			[22, [
				"return",
				"parameter",
				"local"
			]],
			[16, [
				"return",
				"parameter",
				"local",
				"field"
			]]
		]);
		GENERIC_TYPE_DEFINITION_TABLES = MANAGED_CODED_INDEXES.TypeDefOrRef.tables.slice(0, 2);
		readTypeOperand = (blob, offset, layout, tables = MANAGED_CODED_INDEXES.TypeDefOrRef.tables) => {
			const token = readCompressed(blob, offset);
			if (layout !== undefined) {
				const decoded = decodeMetadataCodedIndex(token.value, MANAGED_CODED_INDEXES.TypeDefOrRef.bits, tables, layout.rowCounts);
				if (decoded.kind !== "valid") throw managedFailure("invalid-row", "signature", `TypeDefOrRefOrSpec operand 0x${token.value.toString(16)} is invalid: ${decoded.kind === "null" ? "type operand is null" : decoded.reason}`, offset);
				return {
					...token,
					coordinate: {
						table: decoded.table,
						row: decoded.row
					}
				};
			}
			const { table, row } = metadataCodedIndexCoordinate(token.value, MANAGED_CODED_INDEXES.TypeDefOrRef.bits, tables);
			return {
				...token,
				coordinate: {
					table,
					row
				}
			};
		};
		readTypeSignature = (blob, offset, base, { layout, operands, onElement, displayTypeName } = {}) => {
			const stack = [];
			const namedOperand = (kind, operand) => {
				const name = displayTypeName?.(operand, (stack.length + 1) * 2);
				const raw = `${kind}:${String(operand.value)}`;
				return name === undefined || name === null ? raw : `${raw} (${name})`;
			};
			let cursor = offset;
			let nominalGenericType = null;
			let pinned = false;
			for (;;) {
				let value;
				const kind = blob[cursor];
				if (kind === undefined) return malformedSignature("truncated type signature", cursor);
				onElement?.(kind);
				if (kind === 65) {
					const signature = stack.at(-1);
					if (signature?.kind !== "list" || !signature.signatureItems) throw managedFailure("unsupported-signature", "signature", "unsupported element type 0x41", cursor);
					if (!signature.vararg) throw managedFailure("unsupported-signature", "signature", "unsupported element type 0x41", cursor);
					if (signature.sentinelSeen || signature.remaining === 0) return malformedSignature("VARARG function pointer has an invalid sentinel position", cursor);
					signature.sentinelSeen = true;
					cursor += 1;
					if (blob[cursor] === undefined || blob[cursor] === 65) return malformedSignature("VARARG function pointer has adjacent sentinels", cursor);
					continue;
				}
				const positions = POSITION_ELEMENTS.get(kind);
				if (positions !== undefined && !positions.includes(currentPosition(stack, base))) return malformedSignature(`element type 0x${kind.toString(16)} is not valid in a ${currentPosition(stack, base)} position`, cursor);
				if (kind === 69) {
					if (base !== "local") throw managedFailure("unsupported-signature", "signature", "unsupported element type 0x45", cursor);
					if (pinned || stack.some(({ kind: frameKind }) => frameKind !== "modifiers")) return malformedSignature("PINNED is not valid in this type position", cursor);
					pinned = true;
					cursor += 1;
					continue;
				}
				const named = ELEMENT_TYPES.get(kind);
				if (named !== undefined) {
					value = named;
					cursor += 1;
				} else if (kind === 15 || kind === 16 || kind === 29) {
					const suffix = kind === 15 ? "*" : kind === 16 ? "&" : "[]";
					stack.push({
						kind: "suffix",
						suffix
					});
					cursor += 1;
				} else if (kind === 31 || kind === 32) {
					if (pinned && currentPosition(stack, base) === "local") return malformedSignature("custom modifier follows the LocalVarSig PINNED constraint", cursor);
					const token = readTypeOperand(blob, cursor + 1, layout);
					operands?.push({
						offset: cursor + 1,
						...token
					});
					const modifier = namedOperand(kind === 31 ? "modreq" : "modopt", token);
					const top = stack.at(-1);
					if (top?.kind === "modifiers") top.modifiers.push(modifier);
					else stack.push({
						kind: "modifiers",
						modifiers: [modifier]
					});
					cursor = token.next;
				} else if (kind === 17 || kind === 18) {
					const token = readTypeOperand(blob, cursor + 1, layout);
					operands?.push({
						offset: cursor + 1,
						...token
					});
					value = namedOperand(kind === 17 ? "valuetype" : "class", token);
					cursor = token.next;
				} else if (kind === 30 || kind === 19) {
					const variable = readCompressed(blob, cursor + 1);
					value = `${kind === 30 ? "mvar" : "var"}:${String(variable.value)}`;
					cursor = variable.next;
				} else if (kind === 22) {
					if (pinned && currentPosition(stack, base) === "local") return malformedSignature("TYPEDBYREF cannot have a LocalVarSig PINNED constraint", cursor);
					value = "typedbyref";
					cursor += 1;
				} else if (kind === 20) {
					stack.push({ kind: "array" });
					cursor += 1;
				} else if (kind === 21) {
					const generic = blob[cursor + 1];
					if (generic !== 17 && generic !== 18) return malformedSignature("generic instantiation does not name a class or value type", cursor + 1);
					const token = readTypeOperand(blob, cursor + 2, layout, GENERIC_TYPE_DEFINITION_TABLES);
					if (cursor === offset && (token.coordinate.table === 1 || token.coordinate.table === 2)) nominalGenericType = {
						table: token.coordinate.table,
						row: token.coordinate.row
					};
					operands?.push({
						offset: cursor + 2,
						...token
					});
					const argumentCount = readCompressed(blob, token.next);
					if (argumentCount.value === 0) return malformedSignature("generic instantiation has no type arguments", token.next);
					const head = namedOperand(generic === 17 ? "valuetype" : "class", token);
					stack.push({
						kind: "list",
						remaining: argumentCount.value,
						items: [],
						signatureItems: false,
						render: (items) => `${head}<${items.join(",")}>`
					});
					cursor = argumentCount.next;
				} else if (kind === 27) {
					const header = readMethodSignatureHeader(blob, cursor + 1, "function-pointer");
					const convention = callingConvention(header.first);
					const head = header.genericParameterCount === null ? convention : `${convention};${String(header.genericParameterCount)}`;
					stack.push({
						kind: "list",
						remaining: header.parameterCount + 1,
						items: [],
						signatureItems: true,
						vararg: (header.first & 15) === 5,
						sentinelSeen: false,
						render: ([returnType, ...parameters]) => `fnptr[${head}](${parameters.join(",")})->${returnType ?? ""}`
					});
					cursor = header.next;
				} else {
					throw managedFailure("unsupported-signature", "signature", `unsupported element type 0x${kind.toString(16)}`, cursor);
				}
				while (value !== undefined) {
					const top = stack.pop();
					if (top === undefined) return {
						value,
						next: cursor,
						nominalGenericType
					};
					if (top.kind === "suffix") value += top.suffix;
					else if (top.kind === "modifiers") value = `${value} ${top.modifiers.join(" ")}`;
					else if (top.kind === "array") {
						const shape = arrayShape(blob, cursor);
						value += shape.value;
						cursor = shape.next;
					} else {
						top.items.push(value);
						top.remaining -= 1;
						if (top.remaining === 0) value = top.render(top.items);
						else {
							value = undefined;
							stack.push(top);
						}
					}
				}
			}
		};
		artifactSignatureIssue = (issue, scope, blobOffset) => ({
			...issue,
			scope,
			offset: issue.offset === null ? blobOffset : blobOffset + issue.offset
		});
		readLocalSignatureFacts = (layout, blob, { scope, blobOffset }, budget) => {
			budget.admitTransient(blob.length * 256, blobOffset);
			try {
				if (blob[0] !== 7) malformedSignature("StandAloneSig row does not contain a LocalVarSig", 0);
				const count = readCompressed(blob, 1);
				if (count.value === 0 || count.value > 65534) malformedSignature(`LocalVarSig local count ${String(count.value)} is outside the ECMA-335 range`, 1);
				let cursor = count.next;
				let contextDependent = false;
				for (let index = 0; index < count.value; index += 1) {
					const local = readTypeSignature(blob, cursor, "local", {
						layout,
						onElement: (kind) => {
							if ([
								17,
								18,
								19,
								21,
								30,
								31,
								32
							].includes(kind)) contextDependent = true;
						}
					});
					cursor = local.next;
				}
				if (cursor !== blob.length) malformedSignature("Trailing LocalVarSig data", cursor);
				return ok({
					raw_sha256: sha256Bytes(blob),
					has_context_dependent_types: contextDependent
				});
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure) || cause.issue.code !== "invalid-blob" && cause.issue.code !== "invalid-row" && cause.issue.code !== "unsupported-signature") throw cause;
				return err(artifactSignatureIssue(cause.issue, scope, blobOffset));
			}
		};
		CALLING_CONVENTION_NAMES = new Map([
			[0, "default"],
			[1, "c"],
			[2, "stdcall"],
			[3, "thiscall"],
			[4, "fastcall"],
			[5, "vararg"],
			[6, "field"],
			[9, "unmanaged"]
		]);
		callingConvention = (value) => {
			const base = value & 15;
			const flags = [
				(value & 32) === 0 ? null : "has-this",
				(value & 64) === 0 ? null : "explicit-this",
				(value & 16) === 0 ? null : "generic"
			].filter((flag) => flag !== null);
			const name = CALLING_CONVENTION_NAMES.get(base) ?? `unknown:${String(base)}`;
			return flags.length === 0 ? name : `${name} ${flags.join(" ")}`;
		};
		specSignatureFacts = (layout, blob, owner, typeName) => {
			const budget = managedDecodeBudget(layout);
			budget.admitTransient(blob.length * 256, owner.offset);
			try {
				let cursor = 0;
				let count = 1;
				if (owner.form === "instantiation") {
					if (blob[0] !== 10) malformedSignature("MethodSpec instantiation is not GENERICINST", 0);
					const header = readCompressed(blob, 1);
					if (header.value === 0) malformedSignature("MethodSpec instantiation has no type arguments", 1);
					count = header.value;
					cursor = header.next;
				}
				const types = [];
				const operands = [];
				let nominalGenericType = null;
				for (let index = 0; index < count; index += 1) {
					const type = readTypeSignature(blob, cursor, "type", {
						layout,
						operands
					});
					types.push(type.value);
					if (owner.form === "type") nominalGenericType = type.nominalGenericType;
					cursor = type.next;
				}
				if (cursor !== blob.length) malformedSignature("Trailing signature data", cursor);
				return {
					types,
					resolvedSha256: typeName === undefined ? null : resolvedSha256(blob, operands, typeName),
					nominalGenericType
				};
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure) || cause.issue.code !== "invalid-blob" && cause.issue.code !== "invalid-row" && cause.issue.code !== "unsupported-signature") throw cause;
				throw managedFailure(cause.issue.code, owner.scope, cause.issue.detail, owner.offset);
			} finally {
				budget.releaseTransient();
			}
		};
		decodeSignature = (blob, layout, operands = [], issueSink, scope = "signature", displayTypeName) => {
			let kind = "unknown";
			try {
				if (blob.length === 0) throw managedFailure("invalid-blob", "signature", "empty signature", 0);
				const first = blob[0] ?? 0;
				if (first === 6) {
					kind = "field";
					const fieldType = readTypeSignature(blob, 1, "field", {
						operands,
						displayTypeName,
						...layout === undefined ? {} : { layout }
					});
					return {
						kind: "field",
						parse_status: fieldType.next === blob.length ? "decoded" : "partial",
						calling_convention: callingConvention(first),
						generic_parameter_count: null,
						parameter_count: null,
						return_type: null,
						parameter_types: [],
						field_type: fieldType.value,
						issue: fieldType.next === blob.length ? null : "Trailing signature data"
					};
				}
				const header = readMethodSignatureHeader(blob, 0, "member");
				kind = "method";
				const returnType = readTypeSignature(blob, header.next, "return", {
					operands,
					displayTypeName,
					...layout === undefined ? {} : { layout }
				});
				let offset = returnType.next;
				const parameters = [];
				let sentinelSeen = false;
				for (let index = 0; index < header.parameterCount; index += 1) {
					if (blob[offset] === 65 && (first & 15) === 5) {
						if (sentinelSeen) malformedSignature("VARARG signature has an invalid sentinel position", offset);
						sentinelSeen = true;
						offset += 1;
						if (blob[offset] === undefined || blob[offset] === 65) malformedSignature("VARARG signature has adjacent sentinels", offset);
					}
					const parameter = readTypeSignature(blob, offset, "parameter", {
						operands,
						displayTypeName,
						...layout === undefined ? {} : { layout }
					});
					parameters.push(parameter.value);
					offset = parameter.next;
				}
				return {
					kind: "method",
					parse_status: offset === blob.length ? "decoded" : "partial",
					calling_convention: callingConvention(first),
					generic_parameter_count: header.genericParameterCount,
					parameter_count: header.parameterCount,
					return_type: returnType.value,
					parameter_types: parameters,
					field_type: null,
					issue: offset === blob.length ? null : "Trailing signature data"
				};
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure)) throw cause;
				if (cause.issue.code !== "invalid-blob" && cause.issue.code !== "invalid-row" && cause.issue.code !== "unsupported-signature") throw cause;
				if (cause.issue.code === "invalid-row") issueSink?.({
					...cause.issue,
					scope
				});
				return {
					kind: cause.issue.code === "invalid-row" ? kind : "unknown",
					parse_status: cause.issue.code === "unsupported-signature" ? "unsupported" : "malformed",
					calling_convention: null,
					generic_parameter_count: null,
					parameter_count: null,
					return_type: null,
					parameter_types: [],
					field_type: null,
					issue: cause.issue.detail
				};
			}
		};
		methodGenericArity = (layout, blob) => {
			const budget = managedDecodeBudget(layout);
			budget.admitTransient(blob.length * 256, layout.blob?.offset ?? layout.rootOffset);
			try {
				return signatureGenericArity(decodeSignature(blob));
			} finally {
				budget.releaseTransient();
			}
		};
		signatureGenericArity = (decoded) => decoded.kind === "method" && decoded.parse_status === "decoded" ? decoded.generic_parameter_count ?? 0 : null;
		OPERAND_MARKER = Buffer.from([255]);
		resolvedSha256 = (blob, operands, typeName) => {
			const hash = createHash("sha256");
			let copied = 0;
			for (const operand of operands) {
				const name = typeName(operand);
				if (name === null) return null;
				hash.update(blob.subarray(copied, operand.offset));
				hash.update(OPERAND_MARKER);
				hash.update(name);
				copied = operand.next;
			}
			hash.update(blob.subarray(copied));
			return hash.digest("hex");
		};
		projectSignature = (blob, rawSha256, typeName, decoded, operands) => {
			return {
				raw_length: blob.length,
				raw_sha256: rawSha256 ?? sha256Bytes(blob),
				resolved_sha256: decoded.kind === "unknown" || decoded.parse_status === "malformed" ? null : resolvedSha256(blob, operands, typeName),
				...decoded
			};
		};
		signature = (blob, rawSha256, typeName = () => null, displayTypeName) => {
			const operands = [];
			return projectSignature(blob, rawSha256, typeName, decodeSignature(blob, undefined, operands, undefined, "signature", displayTypeName), operands);
		};
		metadataSignature = (blob, { rawSha256, typeName, layout, issues, scope, blobOffset, expectedKind, displayTypeName }) => {
			const operands = [];
			let decoded = decodeSignature(blob, layout, operands, (issue) => issues.push(artifactSignatureIssue(issue, scope, blobOffset)), scope, displayTypeName);
			if (expectedKind !== undefined && decoded.kind !== "unknown" && decoded.kind !== expectedKind) {
				const detail = `Expected ${expectedKind} signature; decoded ${decoded.kind}${decoded.issue === null ? "" : `: ${decoded.issue}`}`;
				issues.push({
					code: "invalid-blob",
					scope,
					offset: null,
					detail
				});
				decoded = {
					...decoded,
					parse_status: "malformed",
					issue: detail
				};
			}
			return projectSignature(blob, rawSha256, typeName, decoded, operands);
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMethodDefinitionRows.js
var METHOD_CODE_TYPES, readMethodDefinitionRow;
function init_ManagedMethodDefinitionRows() {
	return (init_ManagedMethodDefinitionRows = __esmMin((() => {
		init_ManagedMetadataHeaps();
		METHOD_CODE_TYPES = [
			"il",
			"native",
			"optil",
			"runtime"
		];
		readMethodDefinitionRow = (bytes, layout, row) => {
			const cursor = metadataRowCursor(bytes, layout, 6, row);
			const rva = cursor.readUInt32();
			const implFlags = cursor.readUInt16();
			const flags = cursor.readUInt16();
			return {
				token: metadataToken(6, row),
				rowOffset: cursor.start,
				rva,
				implFlags,
				flags,
				nameIndex: cursor.readIndex(layout.stringIndexSize),
				signatureIndex: cursor.readIndex(layout.blobIndexSize),
				implementation: {
					codeType: METHOD_CODE_TYPES[implFlags & 3],
					managedKind: (implFlags & 4) === 0 ? "managed" : "unmanaged",
					pinvokeFlag: (flags & 8192) !== 0
				}
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMethodSpecs.js
var edgeTargets, readMethodSpec, methodSignatureBlob;
function init_ManagedMethodSpecs() {
	return (init_ManagedMethodSpecs = __esmMin((() => {
		init_ManagedMemberReferenceRows();
		init_ManagedMethodDefinitionRows();
		init_ManagedMemberInspectorCore();
		init_ManagedMetadataLayout();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		edgeTargets = (bytes, layout, methods, cores, signatureTypeName) => {
			const members = new Map(cores.flatMap((core) => [...core]));
			const issues = [];
			const seen = new Set();
			const arities = new Map();
			for (const { tokenInstructions } of methods) for (const { reference } of tokenInstructions) {
				if (reference.table !== 43 || seen.has(reference.token)) continue;
				seen.add(reference.token);
				readManagedValue(() => readMethodSpec({
					bytes,
					layout,
					members,
					issues,
					arities,
					signatureTypeName
				}, reference), issues);
			}
			return {
				members,
				issues
			};
		};
		readMethodSpec = ({ bytes, layout, members, issues, arities, signatureTypeName }, reference) => {
			const { token, row } = reference;
			const scope = `metadata.MethodSpec:${token}`;
			const cursor = metadataRowCursor(bytes, layout, 43, row);
			const methodRaw = cursor.readIndex(layout.codedIndexSize("MethodDefOrRef"));
			const instantiation = cursor.readIndex(layout.blobIndexSize);
			const method = decodeMetadataCodedIndex(methodRaw, MANAGED_CODED_INDEXES.MethodDefOrRef.bits, MANAGED_CODED_INDEXES.MethodDefOrRef.tables, layout.rowCounts);
			if (method.kind !== "valid") issues.push({
				code: "invalid-row",
				scope,
				offset: cursor.start,
				detail: method.kind === "null" ? "MethodSpec method coded index 0x0 is null, but the Method column must reference a row" : `MethodSpec method coded index 0x${methodRaw.toString(16)} is invalid: ${method.reason}`
			});
			const methodReference = method.kind === "valid" ? method : null;
			const target = methodReference === null ? undefined : members.get(methodReference.token);
			if (target !== undefined && target.kind !== "field") members.set(token, {
				...target,
				token,
				identitySha256: null
			});
			const instantiationFacts = specSignatureFacts(layout, readMetadataBlob(bytes, layout, instantiation, layout.blob?.size ?? 0), {
				form: "instantiation",
				scope,
				offset: cursor.start
			}, signatureTypeName);
			const { types } = instantiationFacts;
			if (methodReference === null) return;
			const generic = methodReference.token;
			if (target?.genericArity === undefined && !arities.has(generic)) arities.set(generic, methodGenericArity(layout, methodSignatureBlob(bytes, layout, methodReference)));
			const arity = target?.genericArity === undefined ? arities.get(generic) ?? null : target.genericArity;
			if (arity !== types.length) throw managedFailure("invalid-row", scope, arity === null ? "MethodSpec method does not have a decodable method signature" : `MethodSpec supplies ${String(types.length)} type argument(s), but its method declares ${String(arity)} generic parameter(s)`, cursor.start);
			if (target !== undefined && target.kind === "method" && target.identitySha256 != null && instantiationFacts.resolvedSha256 !== null) members.set(token, {
				...target,
				token,
				identitySha256: createHash("sha256").update("managed-method-instantiation-v1\0").update(Buffer.from(target.identitySha256, "hex")).update(Buffer.from(instantiationFacts.resolvedSha256, "hex")).digest("hex")
			});
		};
		methodSignatureBlob = (bytes, layout, { table, row }) => {
			let signatureIndex;
			if (table === 6) {
				signatureIndex = readMethodDefinitionRow(bytes, layout, row).signatureIndex;
			} else {
				signatureIndex = readMemberReferenceRowFacts(bytes, layout, row).signatureIndex;
			}
			return readMetadataBlob(bytes, layout, signatureIndex, layout.blob?.size ?? 0);
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedTypeNames.js
var typeNameLookup;
function init_ManagedTypeNames() {
	return (init_ManagedTypeNames = __esmMin((() => {
		init_ManagedMemberInspectorCore();
		init_ManagedMetadataLayout();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		typeNameLookup = (bytes, layout, ranges, issues, references) => {
			const names = new Map();
			const definitionName = (table, row) => {
				if (table === 2) {
					metadataRowOffset(layout, 2, row);
					return ranges[row - 1]?.fullName ?? null;
				}
				const reference = references(row);
				return reference === null ? null : fullName(reference.namespace, reference.name);
			};
			const specName = (row) => {
				const cursor = metadataRowCursor(bytes, layout, 27, row);
				const spec = readMetadataBlob(bytes, layout, cursor.readIndex(layout.blobIndexSize), layout.blob?.size ?? 0);
				const owner = {
					form: "type",
					scope: `metadata.TypeSpec:${metadataToken(27, row)}`,
					offset: cursor.start
				};
				const { nominalGenericType } = specSignatureFacts(layout, spec, owner);
				return nominalGenericType === null ? null : definitionName(nominalGenericType.table, nominalGenericType.row);
			};
			return (reference) => {
				if (reference === null) return null;
				const { token, table, row } = reference;
				if (names.has(token)) return names.get(token) ?? null;
				const name = readManagedValue(() => table === 27 ? specName(row) : table === 1 || table === 2 ? definitionName(table, row) : null, issues) ?? null;
				names.set(token, name);
				return name;
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedUserStrings.js
var inventory, USER_STRING_TOKEN_BYTES, parseUserStrings;
function init_ManagedUserStrings() {
	return (init_ManagedUserStrings = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		inventory = (literals, issues, scanned) => ({
			state: issues.length === 0 && scanned ? "complete" : "partial",
			literals,
			issues
		});
		USER_STRING_TOKEN_BYTES = 128;
		parseUserStrings = (bytes, layout, parsed) => {
			const { methods } = parsed;
			const budget = managedDecodeBudget(layout);
			const scanned = parsed.unscannedMethods === 0 && (parsed.unreadableSelectedTypes ?? 0) === 0;
			const userStrings = [];
			const issues = [];
			const tokens = new Map();
			try {
				for (const { tokenInstructions } of methods) for (const { opcode, reference } of tokenInstructions) if (opcode === "ldstr" && !tokens.has(reference.raw)) {
					budget.admitTransient(USER_STRING_TOKEN_BYTES, null);
					tokens.set(reference.raw, reference);
				}
				const references = [];
				for (const reference of [...tokens.values()].sort((left, right) => left.raw - right.raw)) {
					if (reference.table === 112) references.push(reference);
					else issues.push(admitManagedProjection({
						code: "invalid-heap-index",
						scope: `metadata.#US:${reference.token}`,
						offset: null,
						detail: "ldstr operand does not name an item inside #US"
					}, budget));
				}
				if (references.length > 0 && layout.userStrings === null) {
					issues.push(admitManagedProjection({
						code: "missing-stream",
						scope: "metadata.#US",
						offset: null,
						detail: `${String(references.length)} distinct ldstr operand(s) reference #US, but the metadata has no #US stream`
					}, budget));
					return inventory(userStrings, issues, scanned);
				}
				for (const reference of references) {
					const failures = [];
					readManagedValue(() => {
						const { offset, value, issues: observed } = readMetadataUserString(bytes, layout, reference);
						for (const issue of observed) failures.push(issue);
						userStrings.push(admitManagedProjection({
							token: reference.token,
							offset,
							value
						}, budget));
					}, failures);
					for (const failure of failures) issues.push(admitManagedProjection(failure, budget));
				}
				return inventory(userStrings, issues, scanned);
			} finally {
				budget.releaseTransient();
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberRecovery.js
var prepareManagedMemberRecovery;
function init_ManagedMemberRecovery() {
	return (init_ManagedMemberRecovery = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_managedArtifact();
		prepareManagedMemberRecovery = (inventory, issues, budget) => {
			const capacityIssue = new ManagedRepresentationFailure(Number.MAX_SAFE_INTEGER).issue;
			const report = {
				...inventory,
				metadata: {
					...inventory.metadata,
					status: "partial"
				},
				signature_resolution: null,
				assembly: null,
				exported_types: null,
				fields: [],
				methods: [],
				member_refs: [],
				call_edges: [],
				field_accesses: [],
				user_strings: null,
				coverage: {
					state: "partial",
					issues: [...issues, capacityIssue]
				},
				limitations: [
					...inventory.limitations,
					"Member decoding exceeded capacity after the type inventory was admitted; fields, methods, member references, call edges, field accesses, exported types and user strings are not examined to completion. Empty member collections do not establish absence.",
					"Use the returned TypeDef full_name values with type_names (CLI --type) to inspect a smaller selection; a single selected type can still exceed capacity.",
					"Metadata tokens are build-local coordinates and require the reported artifact SHA-256 and MVID. Type names and list ranges retain their original metadata and nesting uncertainty."
				]
			};
			admitManagedProjection(report, budget);
			for (const value of Object.values(inventory)) {
				if (value !== null && typeof value === "object") budget.prepay(value);
			}
			return (offset) => managedMemberInspectionSchema.parse({
				...report,
				coverage: {
					state: "partial",
					issues: [...issues, {
						...capacityIssue,
						offset
					}]
				}
			});
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedFieldDefinitionRows.js
var readFieldDefinitionRow;
function init_ManagedFieldDefinitionRows() {
	return (init_ManagedFieldDefinitionRows = __esmMin((() => {
		init_ManagedMetadataHeaps();
		readFieldDefinitionRow = (bytes, layout, row) => {
			const cursor = metadataRowCursor(bytes, layout, 4, row);
			return {
				token: metadataToken(4, row),
				rowOffset: cursor.start,
				flags: cursor.readUInt16(),
				nameIndex: cursor.readIndex(layout.stringIndexSize),
				signatureIndex: cursor.readIndex(layout.blobIndexSize)
			};
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberInstructionDecoder.js
var PREFIX_OPCODES, OPCODES, tokenKind, floatingPointOperand, fixed, FIXED_OPERAND_READERS, TOKEN_OPERAND_KINDS, TOKEN_OPERAND_WIDTH, operandExtent, readOperand, decodeInstructions, parseExceptionRegions, malformedExceptionRegions, readExceptionClauses;
function init_ManagedMemberInstructionDecoder() {
	return (init_ManagedMemberInstructionDecoder = __esmMin((() => {
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		PREFIX_OPCODES = new Set([
			"unaligned.",
			"volatile.",
			"tail.",
			"constrained.",
			"readonly.",
			"no."
		]);
		OPCODES = new Map([
			[0, {
				name: "nop",
				operand: "none"
			}],
			[1, {
				name: "break",
				operand: "none"
			}],
			[2, {
				name: "ldarg.0",
				operand: "none"
			}],
			[3, {
				name: "ldarg.1",
				operand: "none"
			}],
			[4, {
				name: "ldarg.2",
				operand: "none"
			}],
			[5, {
				name: "ldarg.3",
				operand: "none"
			}],
			[6, {
				name: "ldloc.0",
				operand: "none"
			}],
			[7, {
				name: "ldloc.1",
				operand: "none"
			}],
			[8, {
				name: "ldloc.2",
				operand: "none"
			}],
			[9, {
				name: "ldloc.3",
				operand: "none"
			}],
			[10, {
				name: "stloc.0",
				operand: "none"
			}],
			[11, {
				name: "stloc.1",
				operand: "none"
			}],
			[12, {
				name: "stloc.2",
				operand: "none"
			}],
			[13, {
				name: "stloc.3",
				operand: "none"
			}],
			[14, {
				name: "ldarg.s",
				operand: "short-var"
			}],
			[15, {
				name: "ldarga.s",
				operand: "short-var"
			}],
			[16, {
				name: "starg.s",
				operand: "short-var"
			}],
			[17, {
				name: "ldloc.s",
				operand: "short-var"
			}],
			[18, {
				name: "ldloca.s",
				operand: "short-var"
			}],
			[19, {
				name: "stloc.s",
				operand: "short-var"
			}],
			[20, {
				name: "ldnull",
				operand: "none"
			}],
			[21, {
				name: "ldc.i4.m1",
				operand: "none"
			}],
			[22, {
				name: "ldc.i4.0",
				operand: "none"
			}],
			[23, {
				name: "ldc.i4.1",
				operand: "none"
			}],
			[24, {
				name: "ldc.i4.2",
				operand: "none"
			}],
			[25, {
				name: "ldc.i4.3",
				operand: "none"
			}],
			[26, {
				name: "ldc.i4.4",
				operand: "none"
			}],
			[27, {
				name: "ldc.i4.5",
				operand: "none"
			}],
			[28, {
				name: "ldc.i4.6",
				operand: "none"
			}],
			[29, {
				name: "ldc.i4.7",
				operand: "none"
			}],
			[30, {
				name: "ldc.i4.8",
				operand: "none"
			}],
			[31, {
				name: "ldc.i4.s",
				operand: "short-i"
			}],
			[32, {
				name: "ldc.i4",
				operand: "i"
			}],
			[33, {
				name: "ldc.i8",
				operand: "i8"
			}],
			[34, {
				name: "ldc.r4",
				operand: "r4"
			}],
			[35, {
				name: "ldc.r8",
				operand: "r8"
			}],
			[37, {
				name: "dup",
				operand: "none"
			}],
			[38, {
				name: "pop",
				operand: "none"
			}],
			[39, {
				name: "jmp",
				operand: "method"
			}],
			[40, {
				name: "call",
				operand: "method"
			}],
			[41, {
				name: "calli",
				operand: "signature"
			}],
			[42, {
				name: "ret",
				operand: "none"
			}],
			[43, {
				name: "br.s",
				operand: "short-branch"
			}],
			[44, {
				name: "brfalse.s",
				operand: "short-branch"
			}],
			[45, {
				name: "brtrue.s",
				operand: "short-branch"
			}],
			[46, {
				name: "beq.s",
				operand: "short-branch"
			}],
			[47, {
				name: "bge.s",
				operand: "short-branch"
			}],
			[48, {
				name: "bgt.s",
				operand: "short-branch"
			}],
			[49, {
				name: "ble.s",
				operand: "short-branch"
			}],
			[50, {
				name: "blt.s",
				operand: "short-branch"
			}],
			[51, {
				name: "bne.un.s",
				operand: "short-branch"
			}],
			[52, {
				name: "bge.un.s",
				operand: "short-branch"
			}],
			[53, {
				name: "bgt.un.s",
				operand: "short-branch"
			}],
			[54, {
				name: "ble.un.s",
				operand: "short-branch"
			}],
			[55, {
				name: "blt.un.s",
				operand: "short-branch"
			}],
			[56, {
				name: "br",
				operand: "branch"
			}],
			[57, {
				name: "brfalse",
				operand: "branch"
			}],
			[58, {
				name: "brtrue",
				operand: "branch"
			}],
			[59, {
				name: "beq",
				operand: "branch"
			}],
			[60, {
				name: "bge",
				operand: "branch"
			}],
			[61, {
				name: "bgt",
				operand: "branch"
			}],
			[62, {
				name: "ble",
				operand: "branch"
			}],
			[63, {
				name: "blt",
				operand: "branch"
			}],
			[64, {
				name: "bne.un",
				operand: "branch"
			}],
			[65, {
				name: "bge.un",
				operand: "branch"
			}],
			[66, {
				name: "bgt.un",
				operand: "branch"
			}],
			[67, {
				name: "ble.un",
				operand: "branch"
			}],
			[68, {
				name: "blt.un",
				operand: "branch"
			}],
			[69, {
				name: "switch",
				operand: "switch"
			}],
			[70, {
				name: "ldind.i1",
				operand: "none"
			}],
			[71, {
				name: "ldind.u1",
				operand: "none"
			}],
			[72, {
				name: "ldind.i2",
				operand: "none"
			}],
			[73, {
				name: "ldind.u2",
				operand: "none"
			}],
			[74, {
				name: "ldind.i4",
				operand: "none"
			}],
			[75, {
				name: "ldind.u4",
				operand: "none"
			}],
			[76, {
				name: "ldind.i8",
				operand: "none"
			}],
			[77, {
				name: "ldind.i",
				operand: "none"
			}],
			[78, {
				name: "ldind.r4",
				operand: "none"
			}],
			[79, {
				name: "ldind.r8",
				operand: "none"
			}],
			[80, {
				name: "ldind.ref",
				operand: "none"
			}],
			[81, {
				name: "stind.ref",
				operand: "none"
			}],
			[82, {
				name: "stind.i1",
				operand: "none"
			}],
			[83, {
				name: "stind.i2",
				operand: "none"
			}],
			[84, {
				name: "stind.i4",
				operand: "none"
			}],
			[85, {
				name: "stind.i8",
				operand: "none"
			}],
			[86, {
				name: "stind.r4",
				operand: "none"
			}],
			[87, {
				name: "stind.r8",
				operand: "none"
			}],
			[88, {
				name: "add",
				operand: "none"
			}],
			[89, {
				name: "sub",
				operand: "none"
			}],
			[90, {
				name: "mul",
				operand: "none"
			}],
			[91, {
				name: "div",
				operand: "none"
			}],
			[92, {
				name: "div.un",
				operand: "none"
			}],
			[93, {
				name: "rem",
				operand: "none"
			}],
			[94, {
				name: "rem.un",
				operand: "none"
			}],
			[95, {
				name: "and",
				operand: "none"
			}],
			[96, {
				name: "or",
				operand: "none"
			}],
			[97, {
				name: "xor",
				operand: "none"
			}],
			[98, {
				name: "shl",
				operand: "none"
			}],
			[99, {
				name: "shr",
				operand: "none"
			}],
			[100, {
				name: "shr.un",
				operand: "none"
			}],
			[101, {
				name: "neg",
				operand: "none"
			}],
			[102, {
				name: "not",
				operand: "none"
			}],
			[103, {
				name: "conv.i1",
				operand: "none"
			}],
			[104, {
				name: "conv.i2",
				operand: "none"
			}],
			[105, {
				name: "conv.i4",
				operand: "none"
			}],
			[106, {
				name: "conv.i8",
				operand: "none"
			}],
			[107, {
				name: "conv.r4",
				operand: "none"
			}],
			[108, {
				name: "conv.r8",
				operand: "none"
			}],
			[109, {
				name: "conv.u4",
				operand: "none"
			}],
			[110, {
				name: "conv.u8",
				operand: "none"
			}],
			[111, {
				name: "callvirt",
				operand: "method"
			}],
			[112, {
				name: "cpobj",
				operand: "type"
			}],
			[113, {
				name: "ldobj",
				operand: "type"
			}],
			[114, {
				name: "ldstr",
				operand: "string"
			}],
			[115, {
				name: "newobj",
				operand: "method"
			}],
			[116, {
				name: "castclass",
				operand: "type"
			}],
			[117, {
				name: "isinst",
				operand: "type"
			}],
			[118, {
				name: "conv.r.un",
				operand: "none"
			}],
			[121, {
				name: "unbox",
				operand: "type"
			}],
			[122, {
				name: "throw",
				operand: "none"
			}],
			[123, {
				name: "ldfld",
				operand: "field"
			}],
			[124, {
				name: "ldflda",
				operand: "field"
			}],
			[125, {
				name: "stfld",
				operand: "field"
			}],
			[126, {
				name: "ldsfld",
				operand: "field"
			}],
			[127, {
				name: "ldsflda",
				operand: "field"
			}],
			[128, {
				name: "stsfld",
				operand: "field"
			}],
			[129, {
				name: "stobj",
				operand: "type"
			}],
			[130, {
				name: "conv.ovf.i1.un",
				operand: "none"
			}],
			[131, {
				name: "conv.ovf.i2.un",
				operand: "none"
			}],
			[132, {
				name: "conv.ovf.i4.un",
				operand: "none"
			}],
			[133, {
				name: "conv.ovf.i8.un",
				operand: "none"
			}],
			[134, {
				name: "conv.ovf.u1.un",
				operand: "none"
			}],
			[135, {
				name: "conv.ovf.u2.un",
				operand: "none"
			}],
			[136, {
				name: "conv.ovf.u4.un",
				operand: "none"
			}],
			[137, {
				name: "conv.ovf.u8.un",
				operand: "none"
			}],
			[138, {
				name: "conv.ovf.i.un",
				operand: "none"
			}],
			[139, {
				name: "conv.ovf.u.un",
				operand: "none"
			}],
			[140, {
				name: "box",
				operand: "type"
			}],
			[141, {
				name: "newarr",
				operand: "type"
			}],
			[142, {
				name: "ldlen",
				operand: "none"
			}],
			[143, {
				name: "ldelema",
				operand: "type"
			}],
			[144, {
				name: "ldelem.i1",
				operand: "none"
			}],
			[145, {
				name: "ldelem.u1",
				operand: "none"
			}],
			[146, {
				name: "ldelem.i2",
				operand: "none"
			}],
			[147, {
				name: "ldelem.u2",
				operand: "none"
			}],
			[148, {
				name: "ldelem.i4",
				operand: "none"
			}],
			[149, {
				name: "ldelem.u4",
				operand: "none"
			}],
			[150, {
				name: "ldelem.i8",
				operand: "none"
			}],
			[151, {
				name: "ldelem.i",
				operand: "none"
			}],
			[152, {
				name: "ldelem.r4",
				operand: "none"
			}],
			[153, {
				name: "ldelem.r8",
				operand: "none"
			}],
			[154, {
				name: "ldelem.ref",
				operand: "none"
			}],
			[155, {
				name: "stelem.i",
				operand: "none"
			}],
			[156, {
				name: "stelem.i1",
				operand: "none"
			}],
			[157, {
				name: "stelem.i2",
				operand: "none"
			}],
			[158, {
				name: "stelem.i4",
				operand: "none"
			}],
			[159, {
				name: "stelem.i8",
				operand: "none"
			}],
			[160, {
				name: "stelem.r4",
				operand: "none"
			}],
			[161, {
				name: "stelem.r8",
				operand: "none"
			}],
			[162, {
				name: "stelem.ref",
				operand: "none"
			}],
			[163, {
				name: "ldelem",
				operand: "type"
			}],
			[164, {
				name: "stelem",
				operand: "type"
			}],
			[165, {
				name: "unbox.any",
				operand: "type"
			}],
			[179, {
				name: "conv.ovf.i1",
				operand: "none"
			}],
			[180, {
				name: "conv.ovf.u1",
				operand: "none"
			}],
			[181, {
				name: "conv.ovf.i2",
				operand: "none"
			}],
			[182, {
				name: "conv.ovf.u2",
				operand: "none"
			}],
			[183, {
				name: "conv.ovf.i4",
				operand: "none"
			}],
			[184, {
				name: "conv.ovf.u4",
				operand: "none"
			}],
			[185, {
				name: "conv.ovf.i8",
				operand: "none"
			}],
			[186, {
				name: "conv.ovf.u8",
				operand: "none"
			}],
			[194, {
				name: "refanyval",
				operand: "type"
			}],
			[195, {
				name: "ckfinite",
				operand: "none"
			}],
			[198, {
				name: "mkrefany",
				operand: "type"
			}],
			[208, {
				name: "ldtoken",
				operand: "token"
			}],
			[209, {
				name: "conv.u2",
				operand: "none"
			}],
			[210, {
				name: "conv.u1",
				operand: "none"
			}],
			[211, {
				name: "conv.i",
				operand: "none"
			}],
			[212, {
				name: "conv.ovf.i",
				operand: "none"
			}],
			[213, {
				name: "conv.ovf.u",
				operand: "none"
			}],
			[214, {
				name: "add.ovf",
				operand: "none"
			}],
			[215, {
				name: "add.ovf.un",
				operand: "none"
			}],
			[216, {
				name: "mul.ovf",
				operand: "none"
			}],
			[217, {
				name: "mul.ovf.un",
				operand: "none"
			}],
			[218, {
				name: "sub.ovf",
				operand: "none"
			}],
			[219, {
				name: "sub.ovf.un",
				operand: "none"
			}],
			[220, {
				name: "endfinally",
				operand: "none"
			}],
			[221, {
				name: "leave",
				operand: "branch"
			}],
			[222, {
				name: "leave.s",
				operand: "short-branch"
			}],
			[223, {
				name: "stind.i",
				operand: "none"
			}],
			[224, {
				name: "conv.u",
				operand: "none"
			}],
			[65024, {
				name: "arglist",
				operand: "none"
			}],
			[65025, {
				name: "ceq",
				operand: "none"
			}],
			[65026, {
				name: "cgt",
				operand: "none"
			}],
			[65027, {
				name: "cgt.un",
				operand: "none"
			}],
			[65028, {
				name: "clt",
				operand: "none"
			}],
			[65029, {
				name: "clt.un",
				operand: "none"
			}],
			[65030, {
				name: "ldftn",
				operand: "method"
			}],
			[65031, {
				name: "ldvirtftn",
				operand: "method"
			}],
			[65033, {
				name: "ldarg",
				operand: "var"
			}],
			[65034, {
				name: "ldarga",
				operand: "var"
			}],
			[65035, {
				name: "starg",
				operand: "var"
			}],
			[65036, {
				name: "ldloc",
				operand: "var"
			}],
			[65037, {
				name: "ldloca",
				operand: "var"
			}],
			[65038, {
				name: "stloc",
				operand: "var"
			}],
			[65039, {
				name: "localloc",
				operand: "none"
			}],
			[65041, {
				name: "endfilter",
				operand: "none"
			}],
			[65042, {
				name: "unaligned.",
				operand: "short-i"
			}],
			[65043, {
				name: "volatile.",
				operand: "none"
			}],
			[65044, {
				name: "tail.",
				operand: "none"
			}],
			[65045, {
				name: "initobj",
				operand: "type"
			}],
			[65046, {
				name: "constrained.",
				operand: "type"
			}],
			[65047, {
				name: "cpblk",
				operand: "none"
			}],
			[65048, {
				name: "initblk",
				operand: "none"
			}],
			[65049, {
				name: "no.",
				operand: "short-i"
			}],
			[65050, {
				name: "rethrow",
				operand: "none"
			}],
			[65052, {
				name: "sizeof",
				operand: "type"
			}],
			[65053, {
				name: "refanytype",
				operand: "none"
			}],
			[65054, {
				name: "readonly.",
				operand: "none"
			}]
		]);
		tokenKind = (table) => {
			if (table === 6 || table === 43) return "method";
			if (table === 4) return "field";
			if (table === 112) return "string";
			if (table === 17) return "signature";
			if (table === 10) return "token";
			if (table === 1 || table === 2 || table === 27) return "type";
			return "token";
		};
		floatingPointOperand = (value) => Object.is(value, -0) ? "-0" : String(value);
		fixed = (width, read) => ({
			width,
			read
		});
		FIXED_OPERAND_READERS = new Map([
			["none", fixed(0, (_il, offset) => ({
				next: offset,
				anchorKind: "none",
				value: null
			}))],
			["short-var", fixed(1, (il, offset) => ({
				next: offset + 1,
				anchorKind: "variable",
				value: String(il.readUInt8(offset))
			}))],
			["var", fixed(2, (il, offset) => ({
				next: offset + 2,
				anchorKind: "variable",
				value: String(il.readUInt16LE(offset))
			}))],
			["short-i", fixed(1, (il, offset) => ({
				next: offset + 1,
				anchorKind: "constant",
				value: String(il.readInt8(offset))
			}))],
			["i", fixed(4, (il, offset) => ({
				next: offset + 4,
				anchorKind: "constant",
				value: String(il.readInt32LE(offset))
			}))],
			["i8", fixed(8, (il, offset) => ({
				next: offset + 8,
				anchorKind: "constant",
				value: il.readBigInt64LE(offset).toString()
			}))],
			["r4", fixed(4, (il, offset) => ({
				next: offset + 4,
				anchorKind: "constant",
				value: floatingPointOperand(il.readFloatLE(offset))
			}))],
			["r8", fixed(8, (il, offset) => ({
				next: offset + 8,
				anchorKind: "constant",
				value: floatingPointOperand(il.readDoubleLE(offset))
			}))],
			["short-branch", fixed(1, (il, offset) => ({
				next: offset + 1,
				anchorKind: "branch",
				value: String(offset + 1 + il.readInt8(offset))
			}))],
			["branch", fixed(4, (il, offset) => ({
				next: offset + 4,
				anchorKind: "branch",
				value: String(offset + 4 + il.readInt32LE(offset))
			}))]
		]);
		TOKEN_OPERAND_KINDS = new Map([
			["method", "method"],
			["field", "field"],
			["type", "type"],
			["string", "string"],
			["signature", "signature"]
		]);
		TOKEN_OPERAND_WIDTH = 4;
		operandExtent = (il, offset, kind) => {
			const fixedOperand = FIXED_OPERAND_READERS.get(kind);
			if (fixedOperand !== undefined) return fixedOperand.width;
			if (kind === "switch") {
				if (offset > il.length - 4) return null;
				return 4 + il.readUInt32LE(offset) * 4;
			}
			return TOKEN_OPERAND_KINDS.has(kind) || kind === "token" ? TOKEN_OPERAND_WIDTH : 0;
		};
		readOperand = (il, offset, kind, memberRefKind) => {
			const fixedOperand = FIXED_OPERAND_READERS.get(kind);
			if (fixedOperand !== undefined) return fixedOperand.read(il, offset);
			if (kind === "switch") {
				const count = il.readUInt32LE(offset);
				return {
					next: offset + 4 + count * 4,
					anchorKind: "switch",
					value: String(count)
				};
			}
			if (!TOKEN_OPERAND_KINDS.has(kind) && kind !== "token") return {
				next: offset,
				anchorKind: "unknown",
				value: null
			};
			const reference = metadataTokenFact(il.readUInt32LE(offset));
			const { token } = reference;
			return {
				next: offset + TOKEN_OPERAND_WIDTH,
				anchorKind: TOKEN_OPERAND_KINDS.get(kind) ?? (kind === "token" ? memberRefKind?.(token) : undefined) ?? tokenKind(reference.table),
				value: token,
				reference
			};
		};
		decodeInstructions = (il, admitInstruction, memberRefKind) => {
			const parsed = [];
			const instructionStarts = [];
			let offset = 0;
			let prefixStart = null;
			let issue = null;
			try {
				while (offset < il.length) {
					const start = offset;
					const first = il.readUInt8(offset);
					offset += 1;
					if (first === 254 && offset >= il.length) {
						issue = `Two-byte CIL opcode at IL offset ${String(start)} leaves method body`;
						break;
					}
					const code = first === 254 ? 65024 + il.readUInt8(offset++) : first;
					const descriptor = OPCODES.get(code);
					if (descriptor === undefined) {
						issue = `Unsupported CIL opcode 0x${code.toString(16)} at IL offset ${String(start)}`;
						break;
					}
					const extent = operandExtent(il, offset, descriptor.operand);
					if (extent === null || offset + extent > il.length) {
						issue = `Instruction ${descriptor.name} at IL offset ${String(start)} leaves method body`;
						break;
					}
					admitInstruction?.(start, TOKEN_OPERAND_KINDS.has(descriptor.operand) || descriptor.operand === "token");
					const operand = readOperand(il, offset, descriptor.operand, memberRefKind);
					offset = operand.next;
					if (PREFIX_OPCODES.has(descriptor.name)) {
						prefixStart ??= start;
					} else {
						instructionStarts.push(prefixStart ?? start);
						prefixStart = null;
					}
					parsed.push({
						offset: start,
						opcode: descriptor.name,
						operandKind: operand.anchorKind,
						operand: operand.value,
						reference: operand.reference ?? null
					});
				}
			} catch (cause) {
				if (cause instanceof ManagedReaderFailure) throw cause;
				issue = cause instanceof Error ? cause.message : "Instruction decode failed";
			}
			if (issue === null && prefixStart !== null) issue = `CIL prefix chain at IL offset ${String(prefixStart)} has no following instruction`;
			const truncated = offset < il.length && issue === null ? 1 : 0;
			return {
				parsed,
				instructionStarts,
				count: parsed.length,
				truncated,
				issue
			};
		};
		parseExceptionRegions = (bytes, offset, methodEnd, budget) => {
			const regions = [];
			const catchTokens = new Map();
			let sectionOffset = offset;
			let hasMoreSections = true;
			while (hasMoreSections) {
				if (!Number.isSafeInteger(sectionOffset) || sectionOffset < 0 || sectionOffset > methodEnd - 4 || sectionOffset > bytes.length - 4) return malformedExceptionRegions("Exception section header leaves artifact", regions, catchTokens);
				const kind = bytes.readUInt8(sectionOffset);
				if ((kind & 63) !== 1) return malformedExceptionRegions(`Unsupported method data section kind ${String(kind & 63)}`, regions, catchTokens);
				const fat = (kind & 64) !== 0;
				const size = fat ? bytes.readUInt8(sectionOffset + 1) | bytes.readUInt8(sectionOffset + 2) << 8 | bytes.readUInt8(sectionOffset + 3) << 16 : bytes.readUInt8(sectionOffset + 1);
				const clauseSize = fat ? 24 : 12;
				if (size < 4 || sectionOffset > methodEnd - size || sectionOffset > bytes.length - size) return malformedExceptionRegions("Exception section size leaves artifact", regions, catchTokens);
				let count;
				let sectionSize = size;
				if (fat) {
					if ((size - 4) % clauseSize !== 0) return malformedExceptionRegions("Exception section size does not contain whole clauses", regions, catchTokens);
					count = (size - 4) / clauseSize;
				} else if ((size - 4) % clauseSize === 0) {
					count = (size - 4) / clauseSize;
				} else if (size >= clauseSize && size % clauseSize === 0) {
					count = size / clauseSize;
					sectionSize = 4 + count * clauseSize;
				} else {
					return malformedExceptionRegions("Exception section size does not contain whole clauses", regions, catchTokens);
				}
				if (sectionOffset > methodEnd - sectionSize || sectionOffset > bytes.length - sectionSize) return malformedExceptionRegions("Exception section size leaves artifact", regions, catchTokens);
				if (!fat && (bytes[sectionOffset + 2] !== 0 || bytes[sectionOffset + 3] !== 0)) return malformedExceptionRegions("Small exception section reserved bytes are nonzero", regions, catchTokens);
				budget?.admitTransient(count * 256, sectionOffset);
				for (const region of readExceptionClauses(bytes, {
					start: sectionOffset + 4,
					count,
					fat,
					budget
				}, catchTokens, regions.length)) regions.push(region);
				hasMoreSections = (kind & 128) !== 0;
				sectionOffset += sectionSize;
			}
			return {
				status: "complete",
				regions,
				catchTokens
			};
		};
		malformedExceptionRegions = (issue, regions, catchTokens) => ({
			status: "malformed",
			regions,
			catchTokens,
			issue
		});
		readExceptionClauses = (bytes, { start, count, fat, budget }, catchTokens, firstOrdinal) => {
			const regions = [];
			const clauseSize = fat ? 24 : 12;
			for (let index = 0; index < count; index += 1) {
				const clause = start + index * clauseSize;
				const flags = fat ? bytes.readUInt32LE(clause) : bytes.readUInt16LE(clause);
				const extra = bytes.readUInt32LE(clause + (fat ? 20 : 8));
				if (flags === 0) budget?.admitTransient(256, clause);
				const reference = flags === 0 ? metadataTokenFact(extra) : null;
				if (reference !== null) catchTokens.set(firstOrdinal + index, reference);
				regions.push({
					flags,
					try_offset: fat ? bytes.readUInt32LE(clause + 4) : bytes.readUInt16LE(clause + 2),
					try_length: fat ? bytes.readUInt32LE(clause + 8) : bytes.readUInt8(clause + 4),
					handler_offset: fat ? bytes.readUInt32LE(clause + 12) : bytes.readUInt16LE(clause + 5),
					handler_length: fat ? bytes.readUInt32LE(clause + 16) : bytes.readUInt8(clause + 7),
					class_token: reference?.token ?? null,
					class_type: null,
					class_type_name_sha256: null,
					class_type_identity_resolved: null,
					filter_offset: flags === 1 ? extra : null
				});
			}
			return regions;
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedExceptionRegionValidation.js
var clauseFlagsIssue, methodExtentIssue, instructionBoundaryIssue, filterOrderingIssue, clauseIssue, validateExceptionRegionRanges;
function init_ManagedExceptionRegionValidation() {
	return (init_ManagedExceptionRegionValidation = __esmMin((() => {
		clauseFlagsIssue = (region) => [
			0,
			1,
			2,
			4
		].includes(region.flags) ? null : `Exception clause has unsupported flags 0x${region.flags.toString(16)}`;
		methodExtentIssue = (start, length, ilSize, name) => start <= ilSize && length <= ilSize - start ? null : `Exception clause ${name} range leaves the method IL body`;
		instructionBoundaryIssue = (start, length, boundaries, name) => {
			const end = start + length;
			return boundaries.has(start) && boundaries.has(end) ? null : `Exception clause ${name} range does not align with CIL instruction boundaries`;
		};
		filterOrderingIssue = (region, ilSize) => {
			if (region.flags !== 1) return null;
			const offset = region.filter_offset;
			return offset !== null && offset < ilSize && offset < region.handler_offset ? null : "Exception clause filter must start before its handler within the method IL body";
		};
		clauseIssue = (region, ilSize, boundaries) => clauseFlagsIssue(region) ?? methodExtentIssue(region.try_offset, region.try_length, ilSize, "try") ?? instructionBoundaryIssue(region.try_offset, region.try_length, boundaries, "try") ?? methodExtentIssue(region.handler_offset, region.handler_length, ilSize, "handler") ?? instructionBoundaryIssue(region.handler_offset, region.handler_length, boundaries, "handler") ?? (region.flags === 1 && region.filter_offset !== null ? instructionBoundaryIssue(region.filter_offset, 0, boundaries, "filter") : null) ?? filterOrderingIssue(region, ilSize);
		validateExceptionRegionRanges = (parsed, ilSize, instructionOffsets) => {
			if (parsed.status === "malformed") return parsed;
			const boundaries = new Set([...instructionOffsets, ilSize]);
			for (const region of parsed.regions) {
				const issue = clauseIssue(region, ilSize, boundaries);
				if (issue !== null) return {
					...parsed,
					status: "malformed",
					issue
				};
			}
			return parsed;
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMethodBodyReader.js
var EMPTY_CATCH_TOKENS, bodyStatus, readMethodBodyHeader, methodBody, emptyMethodBody;
function init_ManagedMethodBodyReader() {
	return (init_ManagedMethodBodyReader = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_ManagedMemberInstructionDecoder();
		init_ManagedExceptionRegionValidation();
		init_ManagedMetadataHeaps();
		init_ManagedMemberInspectorCore();
		init_ManagedReaderFailure();
		EMPTY_CATCH_TOKENS = new Map();
		bodyStatus = (decodedIssue, truncatedInstructions, exceptionRegions, localSigFailure) => {
			if (decodedIssue !== null || exceptionRegions?.status === "malformed" || localSigFailure === "malformed") return "malformed";
			if (truncatedInstructions > 0 || localSigFailure === "partial") return "partial";
			return "present";
		};
		readMethodBodyHeader = (bytes, offset) => {
			const first = bytes.readUInt8(offset);
			if ((first & 3) === 2) return {
				format: "tiny",
				size: 1,
				flags: 0,
				maxStack: 8,
				ilSize: first >> 2,
				localSig: 0
			};
			if ((first & 3) !== 3) throw new RangeError("Unsupported method body header");
			if (offset > bytes.length - 12) throw new RangeError("Fat method body header leaves artifact");
			const flagsAndSize = bytes.readUInt16LE(offset);
			const headerDwords = flagsAndSize >>> 12;
			if (headerDwords < 3) throw new RangeError("Fat method body header is smaller than 12 bytes");
			const size = headerDwords * 4;
			if (offset > bytes.length - size) throw new RangeError("Method body header leaves artifact");
			return {
				format: "fat",
				size,
				flags: flagsAndSize & 4095,
				maxStack: bytes.readUInt16LE(offset + 2),
				ilSize: bytes.readUInt32LE(offset + 4),
				localSig: bytes.readUInt32LE(offset + 8)
			};
		};
		methodBody = (bytes, pe, rva, context) => {
			const issues = [];
			if (rva === 0) return {
				body: emptyMethodBody(rva, "absent", null),
				tokenInstructions: [],
				catchTokens: EMPTY_CATCH_TOKENS,
				scanned: true,
				issues
			};
			const native = context.implementation.codeType !== "il" || context.implementation.managedKind !== "managed" || context.implementation.pinvokeFlag;
			if (native) {
				const issue = "CIL decoding is unavailable for native, runtime, unmanaged, or P/Invoke implementations";
				return {
					body: emptyMethodBody(rva, "partial", issue),
					tokenInstructions: [],
					catchTokens: EMPTY_CATCH_TOKENS,
					scanned: true,
					issues
				};
			}
			try {
				const { offset, available: methodExtent } = pe.rvaFileRange(rva, "method.body");
				const header = readMethodBodyHeader(bytes, offset);
				if (header.size > methodExtent || header.ilSize > methodExtent - header.size) throw new RangeError("Method body leaves file-backed PE section data");
				const ilOffset = offset + header.size;
				if (ilOffset > bytes.length - header.ilSize) throw new RangeError("Method IL bytes leave artifact");
				const il = bytes.subarray(ilOffset, ilOffset + header.ilSize);
				const decoded = decodeInstructions(il, (start, hasReference) => {
					context.budget.admitTransient(256, ilOffset + start);
					if (hasReference) context.budget.admitTransient(256, ilOffset + start);
				}, (token) => context.memberRefKinds.get(token));
				const opcodeCounts = {};
				for (const instruction of decoded.parsed) opcodeCounts[instruction.opcode] = (opcodeCounts[instruction.opcode] ?? 0) + 1;
				const anchors = decoded.parsed.map((instruction) => ({
					il_offset: instruction.offset,
					opcode: instruction.opcode,
					operand_kind: instruction.operandKind,
					operand: instruction.operand
				}));
				const normalized = Buffer.from(JSON.stringify(decoded.parsed.map(({ opcode, operandKind, operand }) => [
					opcode,
					operandKind,
					operand
				])), "utf8");
				const methodEnd = ilOffset + header.ilSize;
				const sectionOffset = Math.ceil(methodEnd / 4) * 4;
				const exceptionRegions = header.format === "fat" && (header.flags & 8) !== 0 ? validateExceptionRegionRanges(parseExceptionRegions(bytes, sectionOffset, offset + methodExtent, context.budget), header.ilSize, decoded.instructionStarts) : null;
				let localVarSignature = null;
				let localSigIssue = null;
				let localSigFailure = null;
				const localSignature = header.localSig === 0 ? null : metadataTokenFact(header.localSig);
				if (localSignature !== null) {
					const { table, row, token } = localSignature;
					const rows = context.metadataLayout.table(17)?.rowCount ?? 0;
					if (table !== 17 || row === 0 || row > rows) {
						localSigIssue = `LocalVarSigTok ${token} does not name an existing StandAloneSig row`;
						localSigFailure = "malformed";
						issues.push({
							code: "invalid-row",
							scope: `MethodDef:${context.methodToken}.body.local_var_sig_token`,
							offset: offset + 8,
							detail: localSigIssue
						});
					} else {
						const signatureScope = `metadata.StandAloneSig:${token}.signature`;
						try {
							const cursor = metadataRowCursor(bytes, context.metadataLayout, 17, row);
							const blob = readMetadataBlob(bytes, context.metadataLayout, cursor.readIndex(context.metadataLayout.blobIndexSize), context.metadataLayout.blob?.size ?? 0);
							const signatureFacts = readLocalSignatureFacts(context.metadataLayout, blob, {
								scope: signatureScope,
								blobOffset: blob.byteOffset - bytes.byteOffset
							}, context.budget);
							if (signatureFacts.ok) localVarSignature = signatureFacts.value;
							else {
								const signatureIssue = signatureFacts.error;
								localSigIssue = signatureIssue.detail;
								localSigFailure = signatureIssue.code === "unsupported-signature" ? "partial" : "malformed";
								issues.push(signatureIssue);
							}
						} catch (cause) {
							if (cause instanceof ManagedReaderFailure && cause.issue.code === "resource-limit") throw cause;
							if (!(cause instanceof ManagedReaderFailure)) throw cause;
							localSigIssue = cause.issue.detail;
							localSigFailure = "malformed";
							issues.push({
								...cause.issue,
								scope: signatureScope
							});
						}
					}
				}
				const status = bodyStatus(decoded.issue, decoded.truncated, exceptionRegions, localSigFailure);
				const bodyIssues = [
					decoded.issue,
					exceptionRegions?.status === "malformed" ? exceptionRegions.issue : null,
					localSigIssue,
					decoded.truncated > 0 ? "Instruction decoding stopped before the end of the method body" : null
				].filter((issue) => issue !== null);
				const body = {
					status,
					header_format: header.format,
					rva,
					file_offset: offset,
					max_stack: header.maxStack,
					init_locals: (header.flags & 16) !== 0,
					local_var_sig_token: localSignature?.token ?? null,
					local_var_signature: localVarSignature,
					il_size: header.ilSize,
					il_sha256: sha256Bytes(il),
					normalized_il_sha256: status === "present" ? sha256Bytes(normalized) : null,
					instruction_count: decoded.count,
					decoded_instruction_count: decoded.parsed.length,
					truncated_instructions: decoded.truncated,
					opcode_counts: opcodeCounts,
					anchors,
					exception_regions: exceptionRegions?.regions ?? [],
					issue: bodyIssues.length > 0 ? bodyIssues.join("; ") : null
				};
				const admittedBody = admitManagedProjection(body, context.budget);
				const tokenInstructions = [];
				for (const instruction of decoded.parsed) {
					if (!isParsedTokenInstruction(instruction)) continue;
					context.budget.reserve(256 + (tokenInstructions.length === 0 ? 64 : 0), ilOffset + instruction.offset);
					tokenInstructions.push(instruction);
				}
				const catchTokens = exceptionRegions?.catchTokens.size ? exceptionRegions.catchTokens : EMPTY_CATCH_TOKENS;
				if (catchTokens.size > 0) context.budget.reserve(64 + catchTokens.size * 256, sectionOffset);
				return {
					body: admittedBody,
					tokenInstructions,
					catchTokens,
					scanned: decoded.issue === null && decoded.truncated === 0,
					issues
				};
			} catch (cause) {
				if (cause instanceof ManagedReaderFailure && cause.issue.code === "resource-limit") throw cause;
				if (!(cause instanceof ManagedReaderFailure) && !(cause instanceof RangeError)) throw cause;
				return {
					body: emptyMethodBody(rva, "malformed", cause instanceof Error ? cause.message : "Method body parse failed"),
					tokenInstructions: [],
					catchTokens: EMPTY_CATCH_TOKENS,
					scanned: false,
					issues
				};
			} finally {
				context.budget.releaseTransient();
			}
		};
		emptyMethodBody = (rva, status, issue) => ({
			status,
			header_format: status === "absent" ? "none" : "unknown",
			rva,
			file_offset: null,
			max_stack: null,
			init_locals: null,
			local_var_sig_token: null,
			local_var_signature: null,
			il_size: 0,
			il_sha256: null,
			normalized_il_sha256: null,
			instruction_count: 0,
			decoded_instruction_count: 0,
			truncated_instructions: 0,
			opcode_counts: {},
			anchors: [],
			exception_regions: [],
			issue
		});
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberRows.js
var isSelected, parseFields$1, TYPE_FORWARDER_FLAG, parseExportedTypes, parseMemberRefs, parseMethods$1, NAMEABLE_KINDS, targetKind, namedTarget, edges, callerName, callerNameBytes, budgetedSignature;
function init_ManagedMemberRows() {
	return (init_ManagedMemberRows = __esmMin((() => {
		init_ManagedFieldDefinitionRows();
		init_ManagedMemberReferenceRows();
		init_ManagedMethodDefinitionRows();
		init_jsonStringByteLength();
		init_managedMemberInstructionFacts();
		init_ManagedDecodeBudget();
		init_ManagedMetadataLayout();
		init_ManagedMemberInspectorCore();
		init_ManagedMetadataHeaps();
		init_ManagedReaderFailure();
		init_ManagedMethodBodyReader();
		init_ManagedMemberOwnership();
		isSelected = (selected, declared) => selected === null || declared !== undefined && selected.has(declared.token);
		parseFields$1 = (bytes, layout, ranges, memberLists, { signatureTypeName, displayTypeName, declarationTypeName, selected = null }) => {
			const fields = [];
			const core = new Map();
			const issues = [];
			const table = layout.table(4);
			const ownerRow = readManagedValue(() => memberDeclaringTypeRowLookup(bytes, layout, 4, memberLists), issues);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const { token, rowOffset, flags, nameIndex, signatureIndex } = readFieldDefinitionRow(bytes, layout, row);
					const name = readMetadataString(bytes, layout, nameIndex, layout.strings.size);
					const owner = ownerRow === undefined ? 0 : readManagedValue(() => ownerRow(row), issues) ?? 0;
					const declared = ranges[owner - 1];
					core.set(token, {
						token,
						name,
						declaringType: declared?.fullName ?? null,
						kind: "field"
					});
					if (!isSelected(selected, declared)) return;
					const sig = readMetadataBlob(bytes, layout, signatureIndex, layout.blob?.size ?? 0);
					const decoded = budgetedSignature(sig, layout, signatureTypeName, displayTypeName, issues, {
						scope: `Field:${token}.signature`,
						kind: "field",
						artifact: bytes
					});
					core.set(token, {
						token,
						name,
						declaringType: declared?.fullName ?? null,
						kind: "field",
						identitySha256: memberTargetIdentity(name, declared === undefined ? null : {
							table: 2,
							row: owner
						}, decoded, declarationTypeName)
					});
					fields.push({
						token,
						row_offset: rowOffset,
						declaring_type_token: declared?.token ?? null,
						declaring_type: declared?.fullName ?? null,
						name,
						flags,
						signature: decoded
					});
				}, issues);
			}
			return {
				fields,
				core,
				issues
			};
		};
		TYPE_FORWARDER_FLAG = 2097152;
		parseExportedTypes = (bytes, layout) => {
			const exportedTypes = [];
			const issues = [];
			const table = layout.table(39);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const cursor = metadataRowCursor(bytes, layout, 39, row);
					const flags = cursor.readUInt32();
					const typeDefId = cursor.readUInt32();
					const name = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), layout.strings.size);
					const namespace = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), layout.strings.size);
					const implementationOffset = cursor.offset;
					const implementationRaw = cursor.readIndex(layout.codedIndexSize("Implementation"));
					const token = metadataToken(39, row);
					const implementation = decodeMetadataCodedIndex(implementationRaw, MANAGED_CODED_INDEXES.Implementation.bits, MANAGED_CODED_INDEXES.Implementation.tables, layout.rowCounts);
					if (implementation.kind !== "valid") issues.push({
						code: "invalid-row",
						scope: `metadata.ExportedType:${token}`,
						offset: implementationOffset,
						detail: implementation.kind === "null" ? "ExportedType implementation coded index 0x0 is null, but the Implementation column must reference a row" : `ExportedType implementation coded index 0x${implementationRaw.toString(16)} is invalid: ${implementation.reason}`
					});
					exportedTypes.push({
						token,
						row_offset: cursor.start,
						namespace,
						name,
						flags,
						forwarder: (flags & TYPE_FORWARDER_FLAG) !== 0,
						type_def_id: typeDefId,
						implementation_token: implementation.kind === "valid" ? implementation.token : null
					});
				}, issues);
			}
			return {
				exportedTypes,
				issues
			};
		};
		parseMemberRefs = (bytes, layout, { typeName, signatureTypeName, displayTypeName, declarationTypeName }) => {
			const refs = [];
			const core = new Map();
			const issues = [];
			const table = layout.table(10);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const { token, rowOffset, parentRaw, parent, nameIndex, signatureIndex } = readMemberReferenceRowFacts(bytes, layout, row);
					const name = readMetadataString(bytes, layout, nameIndex, layout.strings.size);
					const sig = readMetadataBlob(bytes, layout, signatureIndex, layout.blob?.size ?? 0);
					if (parent.kind !== "valid") issues.push({
						code: "invalid-row",
						scope: `metadata.MemberRef:${token}`,
						offset: rowOffset,
						detail: parent.kind === "null" ? "MemberRef parent coded index 0x0 is null, but the Class column must reference a row" : `MemberRef parent coded index 0x${parentRaw.toString(16)} is invalid: ${parent.reason}`
					});
					const parentToken = parent.kind === "valid" ? parent.token : null;
					const parentName = typeName(parent.kind === "valid" ? parent : null);
					const decoded = budgetedSignature(sig, layout, signatureTypeName, displayTypeName, issues, {
						scope: `MemberRef:${token}.signature`,
						artifact: bytes
					});
					refs.push({
						token,
						row_offset: rowOffset,
						parent_token: parentToken,
						parent_name: parentName,
						name,
						signature: decoded
					});
					core.set(token, {
						token,
						name,
						declaringType: parentName,
						kind: decoded.kind,
						genericArity: signatureGenericArity(decoded),
						identitySha256: memberTargetIdentity(name, parent.kind === "valid" ? parent : null, decoded, declarationTypeName)
					});
				}, issues);
			}
			return {
				refs,
				core,
				issues
			};
		};
		parseMethods$1 = ({ bytes, layout, pe, ranges, signatureTypeName, displayTypeName, declarationTypeName, memberRefKinds, memberLists, selected = null, methodOffset = 0, methodLimit = Number.MAX_SAFE_INTEGER }) => {
			const methods = [];
			const core = new Map();
			const issues = [];
			let unscannedMethods = 0;
			const table = layout.table(6);
			const ownerRow = readManagedValue(() => memberDeclaringTypeRowLookup(bytes, layout, 6, memberLists), issues);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				const owner = ownerRow === undefined ? undefined : readManagedValue(() => ownerRow(row), issues);
				const declared = owner === undefined ? undefined : ranges[owner - 1];
				const inPage = row > methodOffset && row - methodOffset <= methodLimit;
				const mayBeSelected = inPage && (selected === null || owner === undefined || owner === 0 || isSelected(selected, declared) || declared?.fullName === null);
				const produced = methods.length;
				readManagedValue(() => {
					const { token, rowOffset, rva, implFlags, flags, nameIndex, signatureIndex, implementation } = readMethodDefinitionRow(bytes, layout, row);
					const name = readMetadataString(bytes, layout, nameIndex, layout.strings.size);
					const member = {
						token,
						name,
						declaringType: declared?.fullName ?? null,
						kind: "method"
					};
					core.set(token, member);
					if (!inPage) return;
					if (!isSelected(selected, declared)) return;
					const sig = readMetadataBlob(bytes, layout, signatureIndex, layout.blob?.size ?? 0);
					const decoded = budgetedSignature(sig, layout, signatureTypeName, displayTypeName, issues, {
						scope: `MethodDef:${token}.signature`,
						kind: "method",
						artifact: bytes
					});
					core.set(token, {
						...member,
						genericArity: signatureGenericArity(decoded),
						identitySha256: memberTargetIdentity(name, declared === undefined || owner === undefined ? null : {
							table: 2,
							row: owner
						}, decoded, declarationTypeName)
					});
					const read = methodBody(bytes, pe, rva, {
						implementation,
						budget: managedDecodeBudget(layout),
						metadataLayout: layout,
						methodToken: token,
						memberRefKinds
					});
					appendManagedParseIssues(issues, read.issues);
					if (!read.scanned) unscannedMethods += 1;
					managedDecodeBudget(layout).reserve(128, rowOffset);
					methods.push({
						tokenInstructions: read.tokenInstructions,
						catchTokens: read.catchTokens,
						method: {
							token,
							row_offset: rowOffset,
							declaring_type_token: declared?.token ?? null,
							declaring_type: declared?.fullName ?? null,
							name,
							rva,
							impl_flags: implFlags,
							flags,
							signature: decoded,
							body: read.body
						}
					});
				}, issues);
				if (mayBeSelected && methods.length === produced) unscannedMethods += 1;
			}
			return {
				methods,
				core,
				issues,
				unscannedMethods
			};
		};
		NAMEABLE_KINDS = new Map([["method", new Set(["method", "unknown"])], ["field", new Set(["field"])]]);
		targetKind = (table) => table === 6 ? "method-def" : table === 10 ? "member-ref" : table === 43 ? "method-spec" : "unknown";
		namedTarget = (members, operandKind, operand) => {
			const member = members.get(operand);
			return member !== undefined && NAMEABLE_KINDS.get(operandKind)?.has(member.kind) === true ? member : undefined;
		};
		edges = (methods, members, budget) => {
			const callEdges = [];
			const fieldAccesses = [];
			for (const { method, tokenInstructions } of methods) {
				const derives = tokenInstructions.some((instruction) => isManagedMemberReferenceInstruction({
					opcode: instruction.opcode,
					operand_kind: instruction.operandKind,
					operand: instruction.operand
				}));
				if (derives) budget.admitTransient(callerNameBytes(method), null);
				const caller = derives ? callerName(method) : method.name;
				for (const instruction of tokenInstructions) {
					const anchor = {
						opcode: instruction.opcode,
						operand_kind: instruction.operandKind,
						operand: instruction.operand
					};
					if (!isManagedMemberReferenceInstruction(anchor)) continue;
					const { operand } = anchor;
					const target = namedTarget(members, anchor.operand_kind, operand);
					if (anchor.operand_kind === "method") {
						callEdges.push(admitManagedProjection({
							caller_token: method.token,
							il_offset: instruction.offset,
							target_identity_sha256: target?.identitySha256 ?? null,
							caller,
							opcode: anchor.opcode,
							target_token: operand,
							target_kind: targetKind(instruction.reference.table),
							target_name: target?.name ?? null,
							target_declaring_type: target?.declaringType ?? null
						}, budget));
					}
					if (anchor.operand_kind === "field") {
						fieldAccesses.push(admitManagedProjection({
							method_token: method.token,
							il_offset: instruction.offset,
							target_identity_sha256: target?.identitySha256 ?? null,
							method: caller,
							opcode: anchor.opcode,
							field_token: operand,
							field_name: target?.name ?? null,
							field_declaring_type: target?.declaringType ?? null
						}, budget));
					}
				}
				if (derives) budget.releaseTransient();
			}
			return {
				callEdges,
				fieldAccesses
			};
		};
		callerName = (method) => method.declaring_type === null ? method.name : `${method.declaring_type}.${method.name}`;
		callerNameBytes = (method) => method.declaring_type === null ? jsonStringByteLength(method.name) : jsonStringByteLength(method.declaring_type) + jsonStringByteLength(method.name) - 1;
		budgetedSignature = (bytes, layout, signatureTypeName, displayTypeName, issues, owner) => {
			const budget = managedDecodeBudget(layout);
			budget.admitTransient(bytes.length * 256, layout.blob?.offset ?? layout.rootOffset);
			try {
				return admitManagedProjection(metadataSignature(bytes, {
					rawSha256: budget.digest(bytes, "sha256"),
					typeName: signatureTypeName,
					displayTypeName: (operand, copies) => {
						const name = displayTypeName(operand, copies);
						if (name !== null) budget.admitTransient((name.length * 6 + 2) * copies, layout.blob?.offset ?? layout.rootOffset);
						return name;
					},
					layout,
					issues,
					scope: owner.scope,
					blobOffset: bytes.byteOffset - owner.artifact.byteOffset,
					...owner.kind === undefined ? {} : { expectedKind: owner.kind }
				}), budget);
			} finally {
				budget.releaseTransient();
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedMemberInspector.js
var unavailable, readMemberLayout, selectTypes, inspectManagedMembersBytes;
function init_ManagedMemberInspector() {
	return (init_ManagedMemberInspector = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_managedArtifact();
		init_ManagedPeReader();
		init_ManagedMetadataInventory();
		init_ManagedMetadataInventoryRows();
		init_ManagedPeInspectionEnvelope();
		init_ManagedMetadataLayout();
		init_ManagedReaderFailure();
		init_ManagedMemberInspectorCore();
		init_ManagedMethodSpecs();
		init_ManagedSignatureTypeNames();
		init_ManagedTypeNames();
		init_ManagedTypeReferences();
		init_ManagedUserStrings();
		init_ManagedTypeMemberLists();
		init_ManagedMemberRecovery();
		init_ManagedMemberRows();
		unavailable = (target, bytes, typeNames, { issue, metadataHeader }) => managedMemberInspectionSchema.parse(admitManagedProjection({
			artifact: {
				path: target.path,
				sha256: target.sha256,
				byte_length: bytes.length,
				format: "pe"
			},
			module: null,
			metadata: {
				status: issue === null ? "absent" : managedMetadataFailureStatus(issue),
				version: metadataHeader?.version ?? null,
				table_row_counts: {}
			},
			identity_scope: {
				token_identity: "build-local",
				requires_artifact_sha256: target.sha256,
				requires_mvid: null
			},
			types: [],
			signature_resolution: "type-names-v2",
			nesting_read: false,
			exported_types: null,
			user_strings: null,
			fields: [],
			methods: [],
			member_refs: [],
			call_edges: [],
			field_accesses: [],
			selection: typeNames === undefined ? null : {
				type_names: [...typeNames],
				unmatched_type_names: []
			},
			method_rows: null,
			coverage: {
				state: "unavailable",
				issues: issue === null ? [] : [issue]
			},
			limitations: [issue === null ? "The PE has no admitted CLI metadata; managed member inspection is unavailable." : "The CLI metadata could not be admitted; managed member inspection is unavailable."]
		}));
		readMemberLayout = (bytes, pe) => {
			const cli = pe.cli;
			if (cli === null) throw new TypeError("Managed inventory requires CLI metadata");
			const rootOffset = pe.rvaToOffset(cli.metadata.rva, cli.metadata.size, "cli.metadata");
			const layout = readManagedMetadataLayout(bytes, rootOffset, cli.metadata.size);
			const memberLists = readTypeMemberListFacts(bytes, layout);
			return {
				layout,
				memberLists
			};
		};
		selectTypes = (types, typeNames) => {
			if (typeNames === undefined) return {
				tokens: null,
				selection: null
			};
			const requested = new Set(typeNames);
			const tokens = new Set();
			const matched = new Set();
			for (const { type } of types) {
				const nested = (type.flags & 7) >= 2;
				const spellings = nested ? [type.full_name, type.name] : [type.full_name];
				for (const name of spellings) {
					if (!requested.has(name)) continue;
					tokens.add(type.token);
					matched.add(name);
				}
			}
			return {
				tokens,
				selection: {
					type_names: [...typeNames],
					unmatched_type_names: typeNames.filter((name) => !matched.has(name))
				}
			};
		};
		inspectManagedMembersBytes = (bytes, target, { typeNames, methodOffset = 0, methodLimit = Number.MAX_SAFE_INTEGER, userStrings: readUserStrings = true } = {}) => {
			if (!Number.isSafeInteger(methodOffset) || methodOffset < 0 || !Number.isSafeInteger(methodLimit) || methodLimit < 0) throw new RangeError("methodOffset and methodLimit must be non-negative safe integers");
			const pe = readManagedPeLayout(bytes);
			if (pe.cli === null) return unavailable(target, bytes, typeNames, { issue: pe.cliIssue });
			const issues = [];
			let recover;
			try {
				const { layout, memberLists } = readMemberLayout(bytes, pe);
				const methodTotal = layout.table(6)?.rowCount ?? 0;
				const methodRows = {
					offset: Math.min(methodOffset, methodTotal),
					count: Math.min(methodLimit, Math.max(0, methodTotal - methodOffset)),
					total: methodTotal
				};
				const identity = readManagedModuleIdentity(bytes, layout);
				appendManagedParseIssues(issues, identity.issues);
				const ranges = readTypeDefinitions(bytes, layout, issues, memberLists);
				const parsedTypes = parseTypes(bytes, layout, ranges);
				const { tokens: selected, selection } = selectTypes(parsedTypes.types, typeNames);
				const unreadableNames = typeNames === undefined ? 0 : ranges.length - parsedTypes.types.length;
				appendManagedParseIssues(issues, parsedTypes.issues);
				const typeReferences = managedTypeReferences(bytes, layout, issues);
				const { operand: signatureTypeName, declaration: declarationTypeName, displayName: displayTypeName } = managedSignatureTypeNames(layout, issues, parsedTypes, typeReferences);
				const types = parsedTypes.types.filter(({ type }) => selected === null || selected.has(type.token)).map(({ row, type }) => {
					managedDecodeBudget(layout).reserve(512, type.row_offset);
					return {
						...type,
						name_sha256: declarationTypeName(2, row)?.toString("hex") ?? null
					};
				});
				const envelope = managedPeInspectionEnvelope(target, bytes.length, layout, identity.module, issues);
				const unnamedTypes = types.reduce((count, type) => count + Number(type.name_sha256 === null), 0);
				const typeIdentityLimitations = unnamedTypes === 0 ? [] : [`${String(unnamedTypes)} returned TypeDef name identity(s) remain unresolved; incomplete, missing, contradictory, cyclic or over-deep enclosing facts cannot be repaired by bare display names.`];
				const selectionLimitations = [...selection === null ? [] : ["Types, fields, methods, call edges, field accesses, and user strings cover only the selected declaring types; coverage describes that selection. Edge targets outside it keep their names but are not described."], ...unreadableNames === 0 ? [] : [`${String(unreadableNames)} TypeDef name(s) could not be read; a name in selection.unmatched_type_names may belong to one of them, so its absence is not observed.`]];
				recover = prepareManagedMemberRecovery({
					...envelope,
					types,
					nesting_read: parsedTypes.nesting.complete,
					selection,
					method_rows: methodRows,
					limitations: [...typeIdentityLimitations, ...selectionLimitations]
				}, uniqueManagedParseIssues(issues), managedDecodeBudget(layout));
				const inventory = readManagedMetadataInventory(bytes, layout, readManagedResourceDirectory(pe, issues), memberLists, identity, managedMetadataTypeNames(bytes, layout, issues, parsedTypes, typeReferences));
				appendManagedParseIssues(issues, inventory.issues);
				const exportedTypes = parseExportedTypes(bytes, layout);
				appendManagedParseIssues(issues, exportedTypes.issues);
				const fields = parseFields$1(bytes, layout, ranges, memberLists, {
					signatureTypeName,
					displayTypeName,
					declarationTypeName,
					selected
				});
				const resolveTypeName = typeNameLookup(bytes, layout, ranges, issues, typeReferences);
				const memberRefs = parseMemberRefs(bytes, layout, {
					typeName: resolveTypeName,
					signatureTypeName,
					displayTypeName,
					declarationTypeName
				});
				appendManagedParseIssues(issues, memberRefs.issues);
				const methods = parseMethods$1({
					bytes,
					layout,
					pe,
					ranges,
					signatureTypeName,
					displayTypeName,
					declarationTypeName,
					memberRefKinds: new Map(memberRefs.refs.flatMap((memberRef) => memberRef.signature.kind === "field" || memberRef.signature.kind === "method" ? [[memberRef.token, memberRef.signature.kind]] : [])),
					memberLists,
					selected,
					methodOffset,
					methodLimit
				});
				appendManagedParseIssues(issues, fields.issues, methods.issues);
				const resolvedMethods = methods.methods.map(({ method, catchTokens }) => ({
					...method,
					body: {
						...method.body,
						exception_regions: method.body.exception_regions.map((region, ordinal) => {
							const reference = catchTokens.get(ordinal) ?? null;
							const classType = resolveTypeName(reference);
							const identityResolved = reference === null ? null : classType !== null && reference.table === 2 ? declarationTypeName(2, reference.row) !== null : false;
							return {
								...region,
								class_type: classType,
								class_type_name_sha256: reference !== null && (reference.table === 1 || reference.table === 2) ? declarationTypeName(reference.table, reference.row)?.toString("hex") ?? null : null,
								class_type_identity_resolved: identityResolved
							};
						})
					}
				}));
				const userStrings = readUserStrings ? parseUserStrings(bytes, layout, {
					...methods,
					unreadableSelectedTypes: unreadableNames
				}) : null;
				const targets = edgeTargets(bytes, layout, methods.methods, [
					fields.core,
					memberRefs.core,
					methods.core
				], signatureTypeName);
				appendManagedParseIssues(issues, targets.issues);
				const incompleteMembers = [...fields.fields, ...memberRefs.refs].some((member) => member.signature.parse_status !== "decoded") || resolvedMethods.some((method) => method.signature.parse_status !== "decoded") || resolvedMethods.some((method) => method.body.status === "partial" || method.body.status === "malformed");
				const related = edges(methods.methods, targets.members, managedDecodeBudget(layout));
				const coverageIssues = uniqueManagedParseIssues(issues);
				return managedMemberInspectionSchema.parse(admitManagedProjection({
					...envelope,
					metadata: {
						...envelope.metadata,
						status: issues.length === 0 ? "complete" : "partial"
					},
					assembly: inventory.assembly,
					types,
					signature_resolution: "type-names-v2",
					nesting_read: parsedTypes.nesting.complete,
					exported_types: exportedTypes.exportedTypes,
					fields: fields.fields,
					methods: resolvedMethods,
					member_refs: memberRefs.refs,
					call_edges: related.callEdges,
					field_accesses: related.fieldAccesses,
					user_strings: userStrings,
					selection,
					method_rows: methodRows,
					coverage: {
						state: issues.length === 0 && !incompleteMembers ? "complete" : "partial",
						issues: coverageIssues
					},
					limitations: [
						...typeIdentityLimitations,
						"Metadata tokens are build-local coordinates and are only meaningful with the reported artifact SHA-256 and MVID.",
						"CIL instruction anchors are decoded from file-backed method bodies only; no target assembly is loaded or executed.",
						"Exported types are reported from ExportedType rows as declared; forwarded types are not resolved in their implementing assemblies.",
						"User strings are the #US literals loaded by ldstr in the inspected method bodies, with their own coverage; instruction anchors and normalized CIL digests keep their build-local tokens.",
						"Member signatures decode ECMA-335 primitive, class, valuetype, generic instantiation, generic variable, pointer, byref, single-dimension and general array, function pointer including VARARG sentinels, custom modifier, and typed reference forms; type operands keep their encoded TypeDefOrRefOrSpec values and append readable TypeDef/TypeRef names when resolved.",
						...selectionLimitations
					]
				}, managedDecodeBudget(layout)));
			} catch (cause) {
				if (cause instanceof ManagedReaderFailure) {
					if (recover !== undefined && cause instanceof ManagedRepresentationFailure) return recover(cause.issue.offset);
					return unavailable(target, bytes, typeNames, cause);
				}
				throw cause;
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedNativeBoundaryHelpers.js
var flagsHex, parseModuleRefs, parseFields, parseMethods, parseImplMaps, charSet, callConvention, bestFit, throwOnUnmappable, nativeImplementations, boundaryKind, cliNative, nativeBoundarySummary, buildNativeBoundaryInspection;
function init_ManagedNativeBoundaryHelpers() {
	return (init_ManagedNativeBoundaryHelpers = __esmMin((() => {
		init_ManagedFieldDefinitionRows();
		init_ManagedMethodDefinitionRows();
		init_ManagedDecodeBudget();
		init_managedArtifact();
		init_ManagedMetadataLayout();
		init_ManagedMetadataHeaps();
		init_ManagedPeInspectionEnvelope();
		init_ManagedPeReader();
		init_ManagedReaderFailure();
		flagsHex = (value) => `0x${value.toString(16).padStart(4, "0")}`;
		parseModuleRefs = (bytes, layout, heapExtent, issues) => {
			const refs = [];
			const table = layout.table(26);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const cursor = metadataRowCursor(bytes, layout, 26, row);
					refs.push({
						token: metadataToken(26, row),
						row_offset: cursor.start,
						name: readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), heapExtent)
					});
				}, issues);
			}
			return refs;
		};
		parseFields = (bytes, layout, heapExtent, issues) => {
			const fields = new Map();
			const table = layout.table(4);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const { token, rowOffset, flags, nameIndex } = readFieldDefinitionRow(bytes, layout, row);
					const name = readMetadataString(bytes, layout, nameIndex, heapExtent);
					fields.set(token, {
						token,
						rowOffset,
						kind: "field",
						name,
						flags,
						implFlags: null,
						rva: null
					});
				}, issues);
			}
			return fields;
		};
		parseMethods = (bytes, layout, heapExtent, issues) => {
			const methods = new Map();
			const table = layout.table(6);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const { token, rowOffset, rva, implFlags, flags, nameIndex, implementation } = readMethodDefinitionRow(bytes, layout, row);
					const name = readMetadataString(bytes, layout, nameIndex, heapExtent);
					methods.set(token, {
						token,
						rowOffset,
						kind: "method",
						name,
						flags,
						implFlags,
						rva,
						implementation
					});
				}, issues);
			}
			return methods;
		};
		parseImplMaps = ({ bytes, layout, heapExtent, modules, members, issues }) => {
			const moduleNames = new Map(modules.map((module) => [module.token, module]));
			const imports = [];
			const table = layout.table(28);
			for (let row = 1; row <= (table?.rowCount ?? 0); row += 1) {
				readManagedValue(() => {
					const cursor = metadataRowCursor(bytes, layout, 28, row);
					const mappingFlags = cursor.readUInt16();
					const memberForwardedOffset = cursor.offset;
					const memberForwardedRaw = cursor.readIndex(layout.codedIndexSize("MemberForwarded"));
					const memberForwarded = decodeMetadataCodedIndex(memberForwardedRaw, MANAGED_CODED_INDEXES.MemberForwarded.bits, MANAGED_CODED_INDEXES.MemberForwarded.tables, layout.rowCounts);
					if (memberForwarded.kind !== "valid") issues.push({
						code: "invalid-row",
						scope: `metadata.ImplMap:${metadataToken(28, row)}`,
						offset: memberForwardedOffset,
						detail: memberForwarded.kind === "null" ? "ImplMap MemberForwarded coded index 0x0 is null, but the column must reference a Field or MethodDef row" : `ImplMap MemberForwarded coded index 0x${memberForwardedRaw.toString(16)} is invalid: ${memberForwarded.reason}`
					});
					const memberToken = memberForwarded.kind === "valid" ? memberForwarded.token : null;
					const importName = readMetadataString(bytes, layout, cursor.readIndex(layout.stringIndexSize), heapExtent);
					const importScopeOffset = cursor.offset;
					const importScopeRow = cursor.readIndex(layout.tableIndexSize(26));
					const moduleCount = layout.table(26)?.rowCount ?? 0;
					const validImportScope = importScopeRow > 0 && importScopeRow <= moduleCount;
					if (!validImportScope) issues.push({
						code: "invalid-row",
						scope: `metadata.ImplMap:${metadataToken(28, row)}`,
						offset: importScopeOffset,
						detail: `ImplMap ImportScope row ${String(importScopeRow)} must reference a ModuleRef row between 1 and ${String(moduleCount)}`
					});
					const importScopeToken = validImportScope ? metadataToken(26, importScopeRow) : null;
					const member = memberToken === null ? undefined : members.get(memberToken);
					imports.push({
						token: metadataToken(28, row),
						row_offset: cursor.start,
						mapping_flags: mappingFlags,
						mapping_flags_hex: flagsHex(mappingFlags),
						member_token: memberToken,
						member_kind: memberForwarded.kind !== "valid" ? "unknown" : memberForwarded.table === 4 ? "field" : "method",
						member_name: member?.name ?? null,
						import_name: importName,
						import_scope_token: importScopeToken,
						import_scope_name: importScopeToken === null ? null : moduleNames.get(importScopeToken)?.name ?? null,
						no_mangle: (mappingFlags & 1) !== 0,
						char_set: charSet(mappingFlags),
						call_convention: callConvention(mappingFlags),
						supports_last_error: (mappingFlags & 64) !== 0,
						best_fit: bestFit(mappingFlags),
						throw_on_unmappable_char: throwOnUnmappable(mappingFlags),
						verification: "managed-declaration-only"
					});
				}, issues);
			}
			return imports;
		};
		charSet = (flags) => {
			switch (flags & 6) {
				case 0: return "not-specified";
				case 2: return "ansi";
				case 4: return "unicode";
				case 6: return "auto";
				default: return "unknown";
			}
		};
		callConvention = (flags) => {
			switch (flags & 1792) {
				case 0: return "not-specified";
				case 256: return "winapi";
				case 512: return "cdecl";
				case 768: return "stdcall";
				case 1024: return "thiscall";
				case 1280: return "fastcall";
				default: return "unknown";
			}
		};
		bestFit = (flags) => {
			switch (flags & 48) {
				case 0: return "assembly-default";
				case 16: return "enabled";
				case 32: return "disabled";
				default: return "unknown";
			}
		};
		throwOnUnmappable = (flags) => {
			switch (flags & 12288) {
				case 0: return "assembly-default";
				case 4096: return "enabled";
				case 8192: return "disabled";
				default: return "unknown";
			}
		};
		nativeImplementations = (methods, pinvokeTokens) => {
			const implementations = [];
			for (const method of methods) {
				if (method.kind !== "method") continue;
				const { codeType, managedKind, pinvokeFlag } = method.implementation;
				const pinvokeDeclared = pinvokeTokens.has(method.token) || pinvokeFlag;
				if (!pinvokeDeclared && codeType === "il" && managedKind === "managed") continue;
				implementations.push({
					token: method.token,
					row_offset: method.rowOffset,
					name: method.name,
					rva: method.rva,
					flags: method.flags,
					impl_flags: method.implFlags,
					code_type: codeType,
					managed_kind: managedKind,
					pinvoke_declared: pinvokeDeclared,
					boundary_kind: boundaryKind(pinvokeDeclared, codeType, managedKind),
					body_interpretation: method.rva === 0 ? "not-file-backed" : "native-or-runtime"
				});
			}
			return implementations;
		};
		boundaryKind = (pinvokeDeclared, codeType, managedKind) => {
			if (pinvokeDeclared) return "pinvoke";
			if (codeType === "native") return "native-body";
			if (codeType === "runtime") return "runtime-provided";
			if (managedKind === "unmanaged") return "unmanaged-method";
			return "mixed-or-unknown";
		};
		cliNative = (cli) => {
			if (cli === null) return null;
			return {
				il_only: (cli.flags & 1) !== 0,
				requires_32bit: managedCli32BitRequirement(cli.flags) === "required",
				strong_name_signed: (cli.flags & 8) !== 0,
				native_entry_point: (cli.flags & 16) !== 0,
				ready_to_run_signature: cli.readyToRunSignature,
				managed_native_header_rva: cli.managedNativeHeader.rva,
				managed_native_header_size: cli.managedNativeHeader.size
			};
		};
		nativeBoundarySummary = (cli, counts) => ({
			...counts,
			ready_to_run: cli?.readyToRunSignature ?? null,
			mixed_mode_or_native_header: cli === null ? null : managedCliIsMixedClrNative(cli) || cli.managedNativeHeader.rva !== 0 || cli.managedNativeHeader.size !== 0 || (cli.flags & 16) !== 0
		});
		buildNativeBoundaryInspection = ({ target, bytes, pe, layout, inventory, moduleRefs, imports, implementations, issues }) => managedNativeBoundaryInspectionSchema.parse(admitManagedProjection({
			...managedPeInspectionEnvelope(target, bytes.length, layout, inventory.module, issues),
			cli_native: cliNative(pe.cli),
			module_refs: moduleRefs,
			pinvoke_imports: imports,
			native_implementations: implementations,
			summary: nativeBoundarySummary(pe.cli, {
				module_ref_count: moduleRefs.length,
				pinvoke_import_count: imports.length,
				native_implementation_count: implementations.length
			}),
			coverage: {
				state: issues.length === 0 ? "complete" : "partial",
				issues
			},
			limitations: [
				"P/Invoke rows prove managed import declarations only; this inspection does not verify that a native library, export, thunk, or provider-qualified function exists.",
				"Managed metadata tokens are build-local coordinates and are only meaningful with the reported artifact SHA-256 and MVID.",
				"ReadyToRun, NativeAOT, C++/CLI, and IL2CPP native semantics require separately selected native-provider evidence; this tool does not translate managed tokens into native addresses."
			]
		}, managedDecodeBudget(layout)));
	})))();
}

//#endregion
//#region dist/dotnet/ManagedNativeBoundaryInspector.js
var emptyInspection, readBoundaryInventory, inspectManagedNativeBoundariesBytes;
function init_ManagedNativeBoundaryInspector() {
	return (init_ManagedNativeBoundaryInspector = __esmMin((() => {
		init_ManagedDecodeBudget();
		init_managedArtifact();
		init_ManagedMetadataInventory();
		init_ManagedMetadataLayout();
		init_ManagedTypeMemberLists();
		init_ManagedPeReader();
		init_ManagedReaderFailure();
		init_ManagedNativeBoundaryHelpers();
		emptyInspection = (target, bytes, classification, { cli = null, issues = [], metadataHeader = null } = {}) => {
			return managedNativeBoundaryInspectionSchema.parse(admitManagedProjection({
				artifact: {
					path: target.path,
					sha256: target.sha256,
					byte_length: bytes.length,
					format: "pe"
				},
				module: null,
				metadata: {
					status: issues.some((issue) => managedMetadataFailureStatus(issue) === "partial") ? "partial" : classification === "malformed" ? "malformed" : "absent",
					version: metadataHeader?.version ?? null,
					table_row_counts: {}
				},
				identity_scope: {
					token_identity: "build-local",
					requires_artifact_sha256: target.sha256,
					requires_mvid: null
				},
				cli_native: cliNative(cli),
				module_refs: [],
				pinvoke_imports: [],
				native_implementations: [],
				summary: nativeBoundarySummary(cli, {
					module_ref_count: 0,
					pinvoke_import_count: 0,
					native_implementation_count: 0
				}),
				coverage: {
					state: "unavailable",
					issues
				},
				limitations: ["No CLI metadata was admitted; native boundary declarations are unavailable.", "Static inspection does not load or execute target code, so native export resolution is not performed."]
			}));
		};
		readBoundaryInventory = (bytes, pe, cli, issues) => {
			const metadataOffset = pe.rvaToOffset(cli.metadata.rva, cli.metadata.size, "cli.metadata");
			const layout = readManagedMetadataLayout(bytes, metadataOffset, cli.metadata.size);
			const memberLists = readTypeMemberListFacts(bytes, layout);
			const inventory = readManagedMetadataInventory(bytes, layout, readManagedResourceDirectory(pe, issues), memberLists);
			return {
				layout,
				inventory
			};
		};
		inspectManagedNativeBoundariesBytes = (bytes, target) => {
			const pe = readManagedPeLayout(bytes);
			if (pe.cli === null) return emptyInspection(target, bytes, pe.cliDirectoryState !== "absent" ? "malformed" : "not-managed", { issues: pe.cliIssue === null ? [] : [pe.cliIssue] });
			const issues = [];
			let layout;
			let inventory;
			try {
				({layout, inventory} = readBoundaryInventory(bytes, pe, pe.cli, issues));
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure)) throw cause;
				return emptyInspection(target, bytes, "malformed", {
					cli: pe.cli,
					issues: [cause.issue],
					metadataHeader: cause.metadataHeader
				});
			}
			try {
				const heapExtent = Math.max(layout.strings.size, layout.blob?.size ?? 0);
				appendManagedParseIssues(issues, inventory.issues);
				const moduleRefs = parseModuleRefs(bytes, layout, heapExtent, issues);
				const members = new Map([...parseFields(bytes, layout, heapExtent, issues), ...parseMethods(bytes, layout, heapExtent, issues)]);
				const imports = parseImplMaps({
					bytes,
					layout,
					heapExtent,
					modules: moduleRefs,
					members,
					issues
				});
				const pinvokeTokens = new Set(imports.map(({ member_token }) => member_token).filter((token) => token !== null));
				const implementations = nativeImplementations(members.values(), pinvokeTokens);
				return buildNativeBoundaryInspection({
					target,
					bytes,
					pe,
					layout,
					inventory,
					moduleRefs,
					imports,
					implementations,
					issues
				});
			} catch (cause) {
				if (!(cause instanceof ManagedReaderFailure)) throw cause;
				return emptyInspection(target, bytes, "malformed", {
					cli: pe.cli,
					issues: [...issues, cause.issue],
					metadataHeader: cause.metadataHeader
				});
			}
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedSnapshot.js
var MAX_MANAGED_SNAPSHOT_BYTES, verifyManagedSourceIdentity, managedSnapshotCapacityError, readManagedSnapshot, hashManagedSource, readManagedFile, normalizeManagedReadFailure, managedCleanupError, normalizeReadFailure;
function init_ManagedSnapshot() {
	return (init_ManagedSnapshot = __esmMin((() => {
		init_investigationProviders();
		init_BinaryTargetResolver();
		init_OwnedRegularFile();
		init_RegularFileRead();
		init_ArtifactReader();
		init_analysisErrorCleanup();
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_result();
		init_fixedAllowanceRemediation();
		init_providerCleanupError();
		init_RegularFile();
		init_BoundedFileBytes();
		MAX_MANAGED_SNAPSHOT_BYTES = 128 * 1024 * 1024;
		verifyManagedSourceIdentity = (target, observed, operation) => observed.sha256 === target.sha256 ? ok(null) : err(new AnalysisArtifactChangedError(operation, target.path, `Managed artifact digest changed after open: expected ${target.sha256}, observed ${observed.sha256} at ${target.path}`, { diagnostics: {
			expected_sha256: target.sha256,
			observed_sha256: observed.sha256,
			observed_bytes: observed.byteLength
		} }));
		managedSnapshotCapacityError = (operation) => new AnalysisResourceConstraintError(operation, "memory", "Managed static inspection requires an eagerly retained PE snapshot within its input byte budget.", { max_snapshot_bytes: MAX_MANAGED_SNAPSHOT_BYTES }, fixedAllowanceOptions("The managed PE snapshot allowance", "parser"));
		readManagedSnapshot = async (path, operation, options = {}) => {
			return readManagedFile(path, operation, async (handle, metadata) => {
				const signal = options.signal;
				if (metadata.size > 134217728) throw managedSnapshotCapacityError(operation);
				const bytes = await readBoundedFileBytes(handle, MAX_MANAGED_SNAPSHOT_BYTES, { signal });
				if (bytes === undefined) throw managedSnapshotCapacityError(operation);
				signal?.throwIfAborted();
				return {
					byteLength: bytes.length,
					sha256: createHash("sha256").update(bytes).digest("hex"),
					bytes
				};
			}, options);
		};
		hashManagedSource = async (path, operation, options = {}) => readManagedFile(path, operation, async (handle, metadata) => {
			const signal = options.signal;
			if (metadata.size > 134217728) throw managedSnapshotCapacityError(operation);
			const digest = createHash("sha256");
			let byteLength = 0;
			const chunk = Buffer.allocUnsafe(64 * 1024);
			for (;;) {
				signal?.throwIfAborted();
				const { bytesRead } = await handle.read(chunk, 0, Math.min(chunk.length, MAX_MANAGED_SNAPSHOT_BYTES - byteLength + 1), null);
				signal?.throwIfAborted();
				if (bytesRead === 0) break;
				if (bytesRead > 134217728 - byteLength) throw managedSnapshotCapacityError(operation);
				byteLength += bytesRead;
				digest.update(chunk.subarray(0, bytesRead));
			}
			return {
				byteLength,
				sha256: digest.digest("hex")
			};
		}, options);
		readManagedFile = (path, operation, read, options) => withRegularFileCompletion(path, read, options).then(({ value, cancellation }) => {
			if (cancellation !== undefined) {
				const identity = options.expectedSha256 === undefined ? undefined : verifyManagedSourceIdentity({
					path,
					sha256: options.expectedSha256
				}, value, operation);
				const failure = identity !== undefined && !identity.ok ? identity.error : new AnalysisCancelledError(operation, { cause: cancellation.reason });
				throw failure.retainPartialObservation({
					kind: "file-snapshot-hash",
					path,
					bytes: value.byteLength,
					sha256: value.sha256
				});
			}
			return value;
		}).catch((cause) => {
			throw normalizeManagedReadFailure(cause, path, operation, options.signal, options.expectedSha256);
		});
		normalizeManagedReadFailure = (cause, fallbackPath, operation, signal, expectedSha256) => {
			if (signal?.aborted === true && cause === signal.reason) return normalizeReadFailure(cause, fallbackPath, operation, signal);
			const cleanupError = managedCleanupError(cause, fallbackPath, operation, signal, expectedSha256);
			if (cleanupError !== undefined) return cleanupError;
			return normalizeReadFailure(cause, fallbackPath, operation, signal);
		};
		managedCleanupError = (cause, fallbackPath, operation, signal, expectedSha256) => {
			if (cause instanceof RegularFileCleanupFailure) {
				const cancellation = regularFileCancellation(cause);
				const cleanup = new ProviderCleanupError(MANAGED_STATIC_PROVIDER.id, [cause.path], { reason: "A managed input file handle could not be closed" }, {
					cause,
					operation
				});
				bindRegularFileCleanup(cause, cleanup);
				const identity = cause.outcome.kind === "completed" && expectedSha256 !== undefined ? verifyManagedSourceIdentity({
					path: cause.path,
					sha256: expectedSha256
				}, cause.outcome.value, operation) : undefined;
				const failure = cause.outcome.kind === "failed" ? normalizeReadFailure(cause.outcome.cause, cause.path, operation, signal) : identity !== undefined && !identity.ok ? identity.error : cancellation === undefined ? undefined : new AnalysisCancelledError(operation, { cause: cancellation.reason });
				if (cause.outcome.kind === "completed") {
					const observed = cause.outcome.value;
					const observation = {
						kind: "file-snapshot-hash",
						path: cause.path,
						bytes: observed.byteLength,
						sha256: observed.sha256
					};
					cleanup.retainPartialObservation(observation);
					if (failure instanceof AnalysisError) failure.retainPartialObservation(observation);
				}
				return failure instanceof AnalysisError ? analysisErrorWithCleanupFailure(failure, cleanup, operation).bindCleanupDependencies([failure, cleanup]) : cleanup;
			}
			if (cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) {
				const error = new ProviderCleanupError(MANAGED_STATIC_PROVIDER.id, cause.cleanup.resources.length > 0 ? cause.cleanup.resources : [fallbackPath], { reason: cause.cleanup.reason }, {
					cause,
					operation,
					partialObservation: cause.partialObservation
				});
				bindRegularFileCleanup(cause, error);
				if (cause.reason === "cancelled") {
					const cancelled = new AnalysisCancelledError(operation, {
						cause: cause.cancellation === undefined ? cause.cause : cause.cancellation.reason,
						partialObservation: cause.partialObservation
					});
					return analysisErrorWithCleanupFailure(cancelled, error, operation).bindCleanupDependencies([cancelled, error]);
				}
				return error;
			}
			return undefined;
		};
		normalizeReadFailure = (cause, path, operation, signal) => {
			if (signal?.aborted === true && cause === signal.reason) return new AnalysisCancelledError(operation, { cause });
			if (cause instanceof RegularFileChangedError) return new AnalysisArtifactChangedError(operation, path, cause.message, { cause });
			if (cause instanceof AnalysisError) return cause;
			return classifyBinaryTargetFilesystemFailure(path, cause) ?? (signal?.aborted === true ? new AnalysisCancelledError(operation, { cause }) : cause);
		};
	})))();
}

//#endregion
//#region dist/dotnet/ManagedStaticProvider.js
var ManagedStaticProvider, ManagedStaticClient, isCleanupFailure, isManagedOperation, inspectManagedOperation, managedLocations;
function init_ManagedStaticProvider() {
	return (init_ManagedStaticProvider = __esmMin((() => {
		init_AnalysisProvider();
		init_ArtifactReader();
		init_ArtifactResourceScope();
		init_ManagedStaticProviderMetadata();
		init_investigationProviders();
		init_managedToolContracts();
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_providerAdapterError();
		init_providerCleanupError();
		init_result();
		init_ManagedArtifactInspector();
		init_ManagedMemberInspector();
		init_ManagedNativeBoundaryInspector();
		init_OwnedRegularFile();
		init_ManagedReaderFailure();
		init_ManagedSnapshot();
		ManagedStaticProvider = class {
			#capabilities = managedStaticCapabilities();
			identity() {
				return MANAGED_STATIC_PROVIDER;
			}
			capabilities() {
				return this.#capabilities;
			}
			createClient(target) {
				return new ManagedStaticClient(target);
			}
		};
		ManagedStaticClient = class {
			target;
			#snapshotBytes;
			#resources = new ArtifactResourceScope();
			constructor(target) {
				this.target = target;
			}
			async execute(operation, parameters, options) {
				if (operation === "health") return ok(createAnalysisExecution(null, MANAGED_STATIC_PROVIDER));
				if (!isManagedOperation(operation)) return err(new AnalysisCapabilityUnavailableError(MANAGED_STATIC_PROVIDER.id, operation, "Operation is not implemented by the managed static provider."));
				if (this.target.format !== "pe") return err(new AnalysisUnsupportedTargetError(operation, this.target.path, `Managed static triage requires a PE target; observed ${this.target.format}.`));
				try {
					if (options?.signal?.aborted === true) return err(new AnalysisCancelledError(operation, { cause: options.signal.reason }));
					const snapshot = this.#snapshotBytes;
					const observed = snapshot === undefined ? await readManagedSnapshot(this.target.path, operation, {
						expectedSha256: this.target.sha256,
						signal: options?.signal,
						resources: this.#resources
					}) : await hashManagedSource(this.target.path, operation, {
						expectedSha256: this.target.sha256,
						signal: options?.signal,
						resources: this.#resources
					});
					const admitted = verifyManagedSourceIdentity(this.target, observed, operation);
					if (!admitted.ok) return admitted;
					const bytes = snapshot ?? observed.bytes;
					if (bytes === undefined) throw new TypeError("Managed snapshot bytes are unavailable");
					this.#snapshotBytes = bytes;
					const result = inspectManagedOperation(operation, parameters, bytes, this.target);
					return ok(createAnalysisExecution(result, MANAGED_STATIC_PROVIDER, {
						rawResult: null,
						limitations: result.limitations,
						subject: this.target,
						locations: managedLocations(result)
					}));
				} catch (cause) {
					if (isCleanupFailure(cause)) return err(this.#cleanupError(operation, cause));
					if (cause instanceof AnalysisError) return err(cause);
					if (options?.signal?.aborted === true) return err(new AnalysisCancelledError(operation, { cause: options.signal.reason }));
					const inputFailure = managedInspectionInputFailure(operation, this.target.path, cause);
					if (inputFailure !== undefined) return err(inputFailure);
					return err(new ProviderAdapterError(MANAGED_STATIC_PROVIDER.id, operation, { cause }));
				}
			}
			async close() {
				this.#snapshotBytes = undefined;
				try {
					await this.#resources.close();
					return ok(null);
				} catch (cause) {
					return err(this.#cleanupError("close", cause));
				}
			}
			#cleanupError(operation, cause) {
				const failure = managedCleanupError(cause, this.target.path, operation);
				if (failure instanceof ProviderCleanupError) return failure;
				const cleanup = cause instanceof ArtifactReaderFailure ? cause.cleanup : undefined;
				return new ProviderCleanupError(MANAGED_STATIC_PROVIDER.id, cleanup?.resources ?? [this.target.path], { reason: cleanup?.reason ?? (cause instanceof Error ? cause.message : String(cause)) }, {
					cause,
					operation
				});
			}
		};
		isCleanupFailure = (cause) => cause instanceof RegularFileCleanupFailure || cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined;
		isManagedOperation = (operation) => MANAGED_TOOL_CONTRACTS.some(({ name }) => name === operation);
		inspectManagedOperation = (operation, parameters, bytes, target) => {
			if (operation === "inspect_managed_members") {
				const { type_names: typeNames } = managedMembersInputSchema.parse(parameters);
				return inspectManagedMembersBytes(bytes, target, typeNames === undefined ? {} : { typeNames });
			}
			managedTargetInputSchema.parse(parameters);
			if (operation === "inspect_managed_artifact") {
				return inspectManagedArtifactBytes(bytes, target);
			}
			return inspectManagedNativeBoundariesBytes(bytes, target);
		};
		managedLocations = (result) => {
			if ("pe" in result) {
				if (result.pe.cli === null) return [{
					kind: "file-offset",
					offset: 0
				}];
				return [{
					kind: "file-offset-range",
					start: result.pe.cli.header_offset,
					end: result.pe.cli.header_offset + result.pe.cli.header_size
				}, ...[result.module, result.assembly].filter((value) => value !== null).map((value) => ({
					kind: "file-offset",
					offset: value.row_offset
				}))];
			}
			if ("methods" in result) return [...result.module === null ? [{
				kind: "file-offset",
				offset: 0
			}] : [{
				kind: "file-offset",
				offset: result.module.row_offset
			}], ...result.methods.filter((method) => method.body.file_offset !== null).map((method) => ({
				kind: "file-offset",
				offset: method.body.file_offset ?? 0
			}))];
			return [...result.module === null ? [{
				kind: "file-offset",
				offset: 0
			}] : [{
				kind: "file-offset",
				offset: result.module.row_offset
			}], ...result.pinvoke_imports.map((mapping) => ({
				kind: "file-offset",
				offset: mapping.row_offset
			}))];
		};
	})))();
}

//#endregion
//#region dist/composition/binary.js
var binary_exports = /* @__PURE__ */ __exportAll({
	createArtifactBinarySession: () => createArtifactBinarySession,
	createBinarySession: () => createBinarySession,
	createManagedBinarySession: () => createManagedBinarySession,
	createNativeBinarySession: () => createNativeBinarySession,
	createNativeDispatchBinarySession: () => createNativeDispatchBinarySession
});
var ANDROID_ARTIFACT_OPERATIONS, createBinarySession, createNativeDispatchBinarySession, composeDeepBinarySession, artifactAuxiliaryProvider, createManagedBinarySession, createArtifactBinarySession, createNativeBinarySession;
function init_binary() {
	return (init_binary = __esmMin((() => {
		init_runtimeAnalysisSettings();
		init_snapshotEnvironment();
		init_GhidraProvider();
		init_IdaProvider();
		init_AnalysisProviderRegistry();
		init_BinarySessionComposition();
		init_LazyAnalysisProvider();
		init_ManagedStaticProvider();
		init_ArtifactProviderMetadata();
		init_investigationProviders();
		ANDROID_ARTIFACT_OPERATIONS = new Set(["inspect_artifact", "extract_artifact"]);
		createBinarySession = (config, logger, selectedEnvironment, settings) => composeDeepBinarySession(runtimeAnalysisConfig(config, settings), logger, selectedEnvironment, undefined, settings);
		createNativeDispatchBinarySession = (config, logger, selectedEnvironment) => composeDeepBinarySession(config, logger, selectedEnvironment, "inspect_native_dispatch_metadata");
		composeDeepBinarySession = (config, logger, selectedEnvironment, inspection, settings) => {
			const environment = snapshotEnvironment(selectedEnvironment);
			const ghidra = new GhidraProvider(config, logger, environment);
			const ida = new IdaProvider(config, environment);
			return composeBinarySession(new AnalysisProviderRegistry([ghidra, ida], config.analysisProvider, undefined), [artifactAuxiliaryProvider(environment, settings)], undefined);
		};
		artifactAuxiliaryProvider = (environment, settings) => new LazyAnalysisProvider({
			identity: ARTIFACT_GRAPH_PROVIDER,
			capabilities: artifactCapabilities(process.platform).filter(({ operation }) => ANDROID_ARTIFACT_OPERATIONS.has(operation)),
			load: async () => {
				const { ArtifactProvider } = await import("./artifacts__ArtifactProvider-Bjgg507P.js");
				return new ArtifactProvider(environment, process.platform, settings);
			}
		});
		createManagedBinarySession = () => composeBinarySession(new AnalysisProviderRegistry([]), [new ManagedStaticProvider()]);
		createArtifactBinarySession = (selectedEnvironment, platform = process.platform) => import("./artifacts__ArtifactProvider-Bjgg507P.js").then(({ ArtifactProvider }) => composeBinarySession(new AnalysisProviderRegistry([]), [new ArtifactProvider(snapshotEnvironment(selectedEnvironment, platform), platform)], undefined));
		createNativeBinarySession = (selectedEnvironment, platform = process.platform) => import("./native__NativeMacOSProvider-BH0AapJs.js").then(({ NativeMacOSProvider }) => composeBinarySession(new AnalysisProviderRegistry([]), [new NativeMacOSProvider(snapshotEnvironment(selectedEnvironment, platform), undefined, platform)], undefined));
	})))();
}

//#endregion
export { artifactCapabilities, binary_exports, init_ArtifactProviderMetadata, init_binary, init_runtimeAnalysisSettings, runtimeAsarHeaderAdmission };