import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisInputError, AnalysisOutputError, err, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { ConfigurationError, fixedAllowanceRemediation, init_configurationErrors, init_fixedAllowanceRemediation } from "./configurationErrors-Bko07jGO.js";
import { absoluteLocalPathStringSchema, compareUnicodeCodePoints, compositeKey, init_localPath, init_unicodeCodePointOrder, localPathStringSchema } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { BINARY_ARCHITECTURES as BINARY_ARCHITECTURES$1, canonicalJsonDigestSteps, digestCanonicalValue, digestSchema, evidenceSchema, fixedTupleSchema, immutableEvidence, init_binaryTargetTypes, init_canonicalDigest, init_canonicalJsonDigestSteps, init_digests, init_evidence, init_evidenceSubject, init_fixedTupleSchema, init_relationshipCoverage, isMachOFormat, parseEvidence, prefixedDigestSchema, providerSchema, relationshipCoverageSchema, withEvidenceSubjectDeclaration } from "./evidence-2hD2u_3t.js";
import { canBorrowParsedJsonSnapshot, freezeJsonSnapshot, freezeOwnedJsonSnapshotSteps, immutableJsonSnapshotMember, init_immutableJson, init_jsonValue, isImmutableJsonSnapshot, jsonObjectSchema, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { EvidenceIntegrityError, init_evidenceErrors } from "./evidenceErrors-KDTmlFA4.js";
import { InvalidResidualUnknownGraphError, artifactIntegrityClaimSchema, artifactIntegrityPairOf, artifactMd5PairSchema, artifactSha256PairSchema, equalJsonText, init_artifactIntegrity, init_jsonSerialization, init_residualUnknownGraphError } from "./jsonLines-BlurkU3b.js";
import { analysisErrorProjectionSchema, init_errorSchemas } from "./errorSchemas-CQcctlpS.js";
import { CLI_DOCUMENT_OUTPUT_FORMATS, init_cliOutput } from "./cliOutput-CC-23QNo.js";
import { posix } from "node:path";
import { createHash } from "node:crypto";
import { z } from "incur";
import { z as z$1 } from "zod";
import canonicalize from "canonicalize";
import { domainToASCII, fileURLToPath, pathToFileURL } from "node:url";
import { PACKAGE_METADATA } from "../generatedPackageMetadata.js";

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
//#region dist/domain/javascript/javascriptAnalysisResourceControls.js
var JAVASCRIPT_STATIC_FACT_BYTES, JAVASCRIPT_ANALYSIS_TRANSFER_RECORD_BYTES, JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS, JAVASCRIPT_WORKER_HEAP_MIB_MINIMUM, JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM, JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM, HEAP_DOES_NOT_RAISE, javaScriptWorkerHeapRemediation, JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS, JAVASCRIPT_PARENT_RESULT_BUDGET_REMEDIATION, JAVASCRIPT_PARENT_CHECKPOINT_HEAP_REMEDIATION, javaScriptWorkerHeapExhaustionRecovery, semanticControl, semanticAdjustment, javaScriptSemanticCeilingCoverage, javaScriptAnalysisCoverageLimits, javaScriptAnalysisResourceControlsSchema;
function init_javascriptAnalysisResourceControls() {
	return (init_javascriptAnalysisResourceControls = __esmMin((() => {
		JAVASCRIPT_STATIC_FACT_BYTES = 8 * 1024 * 1024;
		JAVASCRIPT_ANALYSIS_TRANSFER_RECORD_BYTES = 8 * 1024 * 1024;
		JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS = {
			heapMb: 1024,
			timeoutMs: 3e5,
			semanticNodes: 1e5,
			semanticNodesPerFile: 2e4,
			semanticUnknowns: 1e5,
			semanticUnknownsPerFile: 2e4
		};
		JAVASCRIPT_WORKER_HEAP_MIB_MINIMUM = 128;
		JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM = 16384;
		JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM = 1e6;
		HEAP_DOES_NOT_RAISE = "Raising max_heap_mb does not raise the parent result budget, transfer record or transfer file byte ceilings, the CLI/MCP process heap, or fixed parser limits.";
		javaScriptWorkerHeapRemediation = (heapMb) => {
			const bounds = `an integer from ${String(128)} to ${String(JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM)} (default ${String(JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.heapMb)} MiB)`;
			const adjustment = heapMb >= 16384 ? `max_heap_mb is already ${String(heapMb)} MiB, the maximum ${String(JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM)}. Do not increase it further.` : `Increase max_heap_mb (CLI: rea analyze-javascript-application <input_path> --max-heap-mb <mebibytes>), ${bounds}.`;
			return `${adjustment} The effective worker heap for this analysis is ${String(heapMb)} MiB. A changed max_heap_mb applies on the next analysis, which starts a new worker. It does not change a worker that is already running, and it does not require restarting the REA server. ${HEAP_DOES_NOT_RAISE} On Bun, V8 heap flags are ignored: Windows limits the analyzer's committed memory to max_heap_mb plus a 512 MiB reserve, and other Bun hosts enforce no analyzer heap limit.`;
		};
		JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS = "On Node, set NODE_OPTIONS (for example --max-old-space-size=<MiB>) in the environment that starts the CLI or MCP server, then restart that process,";
		JAVASCRIPT_PARENT_RESULT_BUDGET_REMEDIATION = `This limit belongs to the parent result budget. That budget follows the parent V8 heap limit. Increasing max_heap_mb does not raise it. ${JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS} to raise the parent heap and this budget. Use the retained static facts or analyze fewer source files.`;
		JAVASCRIPT_PARENT_CHECKPOINT_HEAP_REMEDIATION = `This limit belongs to the parent process heap. Increasing max_heap_mb does not raise it. max_heap_mb changes only the isolated analyzer, on the next analysis, by starting a new worker. ${JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS} to raise the parent heap and admit this checkpoint.`;
		javaScriptWorkerHeapExhaustionRecovery = (input) => {
			if (input.heapFlagsEnforced) return {
				reason: `Owned JavaScript worker exhausted its ${String(input.heapMb)} MiB V8 old-space heap (max_heap_mb) while analyzing ${input.path} during ${input.phase}`,
				remediationAction: javaScriptWorkerHeapRemediation(input.heapMb)
			};
			return {
				reason: `Owned JavaScript worker ran out of memory while analyzing ${input.path} during ${input.phase}. Bun ignores the V8 old-space flag, so this exit is not the configured max_heap_mb limit of ${String(input.heapMb)} MiB.`,
				remediationAction: "Bun ignores V8 heap flags, so raising max_heap_mb does not change this exit. Windows limits the analyzer's committed memory to max_heap_mb plus a 512 MiB reserve and reports that separately as a process memory limit. Other Bun hosts enforce no analyzer heap limit. Reduce the analysis instead of increasing max_heap_mb."
			};
		};
		semanticControl = {
			nodes: {
				total: "max_semantic_nodes",
				perFile: "max_semantic_nodes_per_file",
				ceiling: "semantic_graph_node_ceiling",
				fileCeiling: "semantic_graph_file_node_ceiling",
				totalDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticNodes,
				perFileDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticNodesPerFile,
				cliTotal: "--max-semantic-nodes",
				cliPerFile: "--max-semantic-nodes-per-file",
				doesNotRaise: "max_semantic_unknowns, max_heap_mb, transfer ceilings, or the parent result budget"
			},
			unknowns: {
				total: "max_semantic_unknowns",
				perFile: "max_semantic_unknowns_per_file",
				ceiling: "semantic_graph_unknown_ceiling",
				fileCeiling: "semantic_graph_file_unknown_ceiling",
				totalDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticUnknowns,
				perFileDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticUnknownsPerFile,
				cliTotal: "--max-semantic-unknowns",
				cliPerFile: "--max-semantic-unknowns-per-file",
				doesNotRaise: "max_semantic_nodes, max_heap_mb, transfer ceilings, or the parent result budget"
			}
		};
		semanticAdjustment = (name, value, fallback) => value >= 1e6 ? `${name} is already ${String(value)}, the maximum ${String(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM)}. Do not increase it further.` : `${name} is ${String(value)} (default ${String(fallback)}; an integer from 1 to ${String(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM)})`;
		javaScriptSemanticCeilingCoverage = (kind, total, perFile, reached) => {
			const control = semanticControl[kind];
			const limits = [
				{
					name: control.ceiling,
					value: total,
					unit: "items"
				},
				{
					name: control.fileCeiling,
					value: perFile,
					unit: "items"
				},
				{
					name: control.total,
					value: total,
					unit: "items"
				},
				{
					name: control.perFile,
					value: perFile,
					unit: "items"
				}
			];
			const reachedControls = [...reached.total ? [{
				name: control.total,
				value: total,
				fallback: control.totalDefault,
				cli: control.cliTotal
			}] : [], ...reached.perFile ? [{
				name: control.perFile,
				value: perFile,
				fallback: control.perFileDefault,
				cli: control.cliPerFile
			}] : []];
			if (reachedControls.length === 0) throw new RangeError("Semantic ceiling coverage requires a ceiling that stopped retention");
			const reachedText = reachedControls.map((item) => semanticAdjustment(item.name, item.value, item.fallback)).join(" and ");
			const names = reachedControls.map((item) => item.name).join(" and ");
			const cli = reachedControls.map((item) => item.cli).join(" and ");
			const raising = reachedControls.length === 1 ? "Raising it" : "Raising them";
			const limitation = `Semantic ${kind === "nodes" ? "node" : "unknown"} retention reached ${reachedText}. Set ${names} on the next analyze_javascript_application call (CLI: ${cli}). The change applies to that next analysis and does not restart the worker or the REA server. ${raising} does not raise ${control.doesNotRaise}. Coverage reports the same effective values as ${control.ceiling} and ${control.fileCeiling}.`;
			return {
				limits,
				limitation
			};
		};
		javaScriptAnalysisCoverageLimits = (limits) => {
			const result = [];
			for (const key of [
				"worker_heap_limit_bytes",
				"worker_process_memory_limit_bytes",
				"worker_timeout_ms",
				"parent_result_budget_bytes",
				"parent_available_result_budget_bytes",
				"semantic_result_budget_bytes",
				"transfer_record_bytes",
				"transfer_file_bytes"
			]) {
				const value = limits?.[key];
				if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) continue;
				result.push({
					name: `javascript_analysis_${key}`,
					value,
					unit: key.endsWith("_ms") ? "milliseconds" : "bytes"
				});
			}
			return result;
		};
		javaScriptAnalysisResourceControlsSchema = z$1.strictObject({
			max_semantic_nodes: z$1.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic nodes across the application; defaults to 100000. Worker heap and parent result admission remain enforced."),
			max_semantic_nodes_per_file: z$1.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic nodes per source file; defaults to 20000, additionally bounded by max_semantic_nodes and memory/transfer limits."),
			max_semantic_unknowns: z$1.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic unknown records across the application; defaults to 100000. Omitted emission occurrences are counted by family and reason."),
			max_semantic_unknowns_per_file: z$1.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic unknown records per source file; defaults to 20000, additionally bounded by max_semantic_unknowns and memory/transfer limits."),
			max_heap_mb: z$1.number().int().min(128).max(JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM).optional().describe("Maximum V8 old-space heap in MiB for the isolated JavaScript source analyzer; defaults to 1024. This does not change the CLI/MCP process heap. When REA runs on Bun, which ignores V8 heap flags, Windows instead limits the analyzer's committed memory to this budget plus a 512 MiB runtime reserve; other Bun hosts enforce no limit."),
			analysis_timeout_ms: z$1.number().int().min(1).max(2147483647).optional().describe("Maximum startup, analysis and transfer time per JavaScript source, in milliseconds; defaults to 300000. On timeout, return collected partial Evidence and stop the analysis.")
		});
	})))();
}

//#endregion
//#region dist/domain/wasm/wasmInterface.js
var kind, valueType, limit, signature, wasmInterfaceSchema, WASM_INTERFACE_REPRESENTATION_BYTES, wasmInterfaceEntryRepresentationBytes;
function init_wasmInterface() {
	return (init_wasmInterface = __esmMin((() => {
		kind = z$1.enum([
			"func",
			"table",
			"memory",
			"global",
			"tag",
			"unknown"
		]);
		valueType = z$1.enum([
			"i32",
			"i64",
			"f32",
			"f64",
			"v128",
			"funcref",
			"externref"
		]);
		limit = z$1.string().regex(/^(?:0|[1-9][0-9]*)$/u);
		signature = z$1.discriminatedUnion("kind", [
			z$1.object({
				kind: z$1.literal("func"),
				params: z$1.array(valueType),
				results: z$1.array(valueType)
			}),
			z$1.object({
				kind: z$1.literal("tag"),
				params: z$1.array(valueType),
				results: z$1.array(valueType)
			}),
			z$1.object({
				kind: z$1.literal("table"),
				element: z$1.enum(["funcref", "externref"]),
				address_type: z$1.enum(["i32", "i64"]),
				minimum: limit,
				maximum: limit.nullable(),
				shared: z$1.boolean()
			}),
			z$1.object({
				kind: z$1.literal("memory"),
				page_size: limit,
				address_type: z$1.enum(["i32", "i64"]),
				minimum: limit,
				maximum: limit.nullable(),
				shared: z$1.boolean()
			}),
			z$1.object({
				kind: z$1.literal("global"),
				value_type: valueType,
				mutable: z$1.boolean()
			})
		]);
		wasmInterfaceSchema = z$1.object({
			state: z$1.enum(["complete", "partial"]),
			entries: z$1.array(z$1.object({
				direction: z$1.enum(["import", "export"]),
				module: z$1.string().nullable(),
				name: z$1.string(),
				kind,
				index: z$1.int().nonnegative().max(4294967295).nullable(),
				signature: signature.nullable(),
				wat_form: z$1.string(),
				issue: z$1.string().nullable()
			}).superRefine((entry, context) => {
				if (entry.direction === "export" && entry.module !== null || entry.direction === "import" && entry.module === null) context.addIssue({
					code: "custom",
					message: "Interface direction does not match module-name presence"
				});
				if (entry.signature !== null && entry.signature.kind !== entry.kind) context.addIssue({
					code: "custom",
					message: "Interface kind does not match its typed signature"
				});
			})),
			issues: z$1.array(z$1.string())
		});
		WASM_INTERFACE_REPRESENTATION_BYTES = 32 * 1024 * 1024;
		wasmInterfaceEntryRepresentationBytes = (entry) => {
			let bytes = 1024 + [
				entry.module,
				entry.name,
				entry.wat_form,
				entry.issue
			].reduce((sum, value) => sum + (value?.length ?? 0) * 6, 0);
			const signature = entry.signature;
			if (signature?.kind === "func" || signature?.kind === "tag") bytes += (signature.params.length + signature.results.length) * 16;
			else if (signature !== null) {
				for (const value of Object.values(signature)) if (typeof value === "string") bytes += value.length * 6;
			}
			return bytes;
		};
	})))();
}

//#endregion
//#region dist/domain/wasm/wasmArtifact.js
var digest$1, artifact, DEFAULT_WASM_COMMAND_TIMEOUT_MS, MAX_WASM_COMMAND_TIMEOUT_MS, wasmArtifactPathsSchema, inspectWasmArtifactInputSchema, wasmArtifactSchema, wasmArtifactMatchesSubject;
function init_wasmArtifact() {
	return (init_wasmArtifact = __esmMin((() => {
		init_wasmInterface();
		init_localPath();
		digest$1 = z$1.string().regex(/^[a-f0-9]{64}$/);
		artifact = z$1.strictObject({
			path: z$1.string().min(1),
			sha256: digest$1,
			bytes: z$1.int().nonnegative()
		});
		DEFAULT_WASM_COMMAND_TIMEOUT_MS = 3e4;
		MAX_WASM_COMMAND_TIMEOUT_MS = 2147483647;
		wasmArtifactPathsSchema = (pathSchema = absoluteLocalPathStringSchema) => z$1.array(pathSchema).max(16);
		inspectWasmArtifactInputSchema = z$1.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute selected local WASM artifact path"),
			glue_paths: wasmArtifactPathsSchema().default([]),
			candidate_paths: wasmArtifactPathsSchema().default([]),
			command_timeout_ms: z$1.number().int().min(1).max(MAX_WASM_COMMAND_TIMEOUT_MS).exactOptional().describe(`Deadline in milliseconds for each WABT version/analysis command (default ${String(DEFAULT_WASM_COMMAND_TIMEOUT_MS)}), not the whole inspection. Allow additional client time for all commands, file checks and cleanup. Input/output safety limits remain fixed.`)
		});
		wasmArtifactSchema = z$1.strictObject({
			artifact,
			validation: z$1.literal("valid"),
			sections: z$1.array(z$1.strictObject({
				kind: z$1.string().min(1),
				start: z$1.int().nonnegative(),
				end: z$1.int().nonnegative(),
				bytes: z$1.int().nonnegative(),
				description: z$1.string()
			})),
			interface: wasmInterfaceSchema.exactOptional(),
			imports: z$1.array(z$1.string()),
			exports: z$1.array(z$1.string()),
			debug_name_metadata: z$1.enum([
				"unknown",
				"not-present",
				"complete",
				"uninterpretable"
			]).default("unknown"),
			custom_section_warnings: z$1.array(z$1.strictObject({
				tool: z$1.enum([
					"wasm-validate",
					"wasm-objdump",
					"wasm2wat"
				]),
				text: z$1.string().min(1)
			})).nullable().default(null),
			headers: z$1.string(),
			details: z$1.string(),
			wat: z$1.strictObject({
				text: z$1.string().min(1),
				sha256: digest$1,
				representation: z$1.literal("decoded-wat")
			}),
			tool_profile: z$1.strictObject({
				source: z$1.literal("https://github.com/WebAssembly/wabt"),
				release: z$1.literal("1.0.42"),
				source_commit: z$1.literal("ff0ef7e0009402740c805a9744c09b05be063e48"),
				commands: z$1.array(z$1.strictObject({
					tool: z$1.enum([
						"wasm-validate",
						"wasm-objdump",
						"wasm2wat"
					]),
					path: z$1.string().min(1),
					sha256: digest$1,
					version_banner: z$1.string(),
					arguments: z$1.array(z$1.string())
				})).length(3),
				timeout_ms: z$1.int().positive(),
				output_budget_bytes: z$1.int().positive()
			}),
			candidates: z$1.array(artifact),
			glue: z$1.array(z$1.strictObject({
				artifact,
				parse_status: z$1.enum([
					"complete",
					"partial",
					"failed"
				]),
				references: z$1.array(z$1.strictObject({
					value: z$1.string(),
					line: z$1.int().positive(),
					column: z$1.int().nonnegative(),
					candidate_paths: z$1.array(z$1.string()),
					association: z$1.enum([
						"local-path-candidate",
						"basename-candidates",
						"unresolved"
					]),
					evidence_kind: z$1.literal("static-literal")
				}))
			})),
			runtime_execution: z$1.literal("not-performed"),
			network_fetch: z$1.literal("not-performed"),
			limitations: z$1.array(z$1.string())
		}).superRefine((value, context) => {
			if (createHash("sha256").update(value.wat.text, "utf8").digest("hex") !== value.wat.sha256) context.addIssue({
				code: "custom",
				path: ["wat", "sha256"],
				message: "Decoded WAT digest does not match its UTF-8 text."
			});
			const selected = value.candidates[0];
			if (selected?.path !== value.artifact.path || selected.sha256 !== value.artifact.sha256 || selected.bytes !== value.artifact.bytes) context.addIssue({
				code: "custom",
				path: ["candidates"],
				message: "Selected candidate does not match artifact identity."
			});
			const tolerantCustomSections = value.tool_profile.commands[0]?.arguments.includes("--ignore-custom-section-errors");
			for (const [index, command] of value.tool_profile.commands.entries()) {
				const expected = [
					"wasm-validate",
					"wasm-objdump",
					"wasm2wat"
				][index];
				const argumentsExpected = command.tool === "wasm-objdump" ? [
					"-h",
					"-x",
					"module.wasm"
				] : tolerantCustomSections ? [
					"--enable-all",
					"--ignore-custom-section-errors",
					"module.wasm"
				] : ["--enable-all", "module.wasm"];
				if (command.tool !== expected || command.version_banner.trim() !== "1.0.42" || JSON.stringify(command.arguments) !== JSON.stringify(argumentsExpected)) context.addIssue({
					code: "custom",
					path: [
						"tool_profile",
						"commands",
						index
					],
					message: "Unexpected WABT command profile."
				});
			}
			for (const [index, section] of value.sections.entries()) if (section.end > value.artifact.bytes || section.end - section.start !== section.bytes) context.addIssue({
				code: "custom",
				path: ["sections", index],
				message: "Section range does not match selected artifact bytes."
			});
		});
		wasmArtifactMatchesSubject = (artifact, subject) => subject != null && subject.sha256 === artifact.sha256 && subject.format === "file";
	})))();
}

//#endregion
//#region dist/domain/analysisSettingDefinitions.js
var timer, ANALYSIS_SETTINGS, analysisSettingIds, analysisSettingIdSchema, analysisSettingDefinition, analysisSettingValueSchema, analysisSettingLimit;
function init_analysisSettingDefinitions() {
	return (init_analysisSettingDefinitions = __esmMin((() => {
		init_analysisResourceLimits();
		init_javascriptAnalysisResourceControls();
		init_wasmArtifact();
		timer = {
			minimum: 1,
			maximum: MAX_PROVIDER_STARTUP_TIMEOUT_MS,
			unit: "ms",
			appliesAt: "next_operation"
		};
		ANALYSIS_SETTINGS = {
			"asar.max_header_bytes": {
				environment: "REA_ASAR_MAX_HEADER_BYTES",
				defaultValue: DEFAULT_ASAR_MAX_HEADER_BYTES,
				minimum: 1,
				maximum: MAXIMUM_ASAR_MAX_HEADER_BYTES,
				unit: "bytes",
				appliesAt: "next_operation",
				provider: "rea-artifact-graph",
				relatedProviders: [
					"rea-javascript-application",
					"rea-cdp-electron",
					"rea-v8-inspector"
				],
				operations: [
					"open_binary",
					"inspect_artifact",
					"inventory_artifact",
					"extract_artifact",
					"analyze_javascript_application",
					"inspect_electron_page",
					"observe_javascript_runtime"
				]
			},
			"ghidra.startup_timeout_ms": {
				...timer,
				environment: "REA_GHIDRA_STARTUP_TIMEOUT_MS",
				defaultValue: DEFAULT_GHIDRA_STARTUP_TIMEOUT_MS,
				appliesAt: "next_startup",
				provider: "ghidra",
				operations: [
					"binary_overview",
					"list_documents",
					"list_procedures",
					"search_procedures",
					"list_strings",
					"search_strings",
					"procedure_pseudo_code",
					"procedure_assembly",
					"analyze_function",
					"decompile_all",
					"trace_native_values"
				]
			},
			"hopper.startup_timeout_ms": {
				...timer,
				environment: "REA_HOPPER_STARTUP_TIMEOUT_MS",
				defaultValue: DEFAULT_HOPPER_STARTUP_TIMEOUT_MS,
				appliesAt: "next_startup",
				provider: "hopper",
				operations: [
					"binary_overview",
					"list_documents",
					"list_procedures",
					"search_procedures",
					"list_strings",
					"search_strings",
					"procedure_pseudo_code",
					"procedure_assembly",
					"analyze_function",
					"decompile_all",
					"trace_native_values"
				]
			},
			"ghidra.decompile_timeout_seconds": {
				environment: "REA_GHIDRA_DECOMPILE_TIMEOUT_SECONDS",
				defaultValue: null,
				minimum: 1,
				maximum: MAX_GHIDRA_DECOMPILE_TIMEOUT_SECONDS,
				unit: "seconds",
				appliesAt: "next_operation",
				provider: "ghidra",
				operations: [
					"procedure_pseudo_code",
					"analyze_function",
					"decompile_all",
					"trace_native_values"
				]
			},
			"jadx.operation_timeout_ms": {
				...timer,
				environment: "REA_JADX_OPERATION_TIMEOUT_MS",
				defaultValue: DEFAULT_JADX_OPERATION_TIMEOUT_MS,
				provider: "jadx",
				operations: [
					"inspect_android_package",
					"search_android_classes",
					"inspect_android_class",
					"inspect_android_method",
					"trace_android_references"
				]
			},
			"regex.matching_deadline_ms": {
				...timer,
				environment: "REA_REGEX_MATCHING_DEADLINE_MS",
				defaultValue: DEFAULT_REGEX_MATCHING_DEADLINE_MS,
				maximum: MAXIMUM_REGEX_MATCHING_DEADLINE_MS,
				provider: "regex",
				relatedProviders: [
					"ida",
					"hopper",
					"kuna"
				],
				operations: ["search_strings", "search_procedures"]
			},
			"regex.worker_heap_request_mib": {
				environment: "REA_REGEX_WORKER_HEAP_REQUEST_MIB",
				defaultValue: 128,
				minimum: 7,
				maximum: MAXIMUM_REGEX_WORKER_HEAP_REQUEST_MIB,
				unit: "MiB",
				appliesAt: "next_worker",
				provider: "regex",
				relatedProviders: [
					"ida",
					"hopper",
					"kuna"
				],
				operations: ["search_strings", "search_procedures"]
			},
			"capture.decoder_old_generation_mib": {
				environment: "REA_CAPTURE_DECODER_OLD_GENERATION_MIB",
				defaultValue: 192,
				minimum: 8,
				maximum: MAXIMUM_CAPTURE_DECODER_OLD_GENERATION_MIB,
				unit: "MiB",
				appliesAt: "next_worker",
				provider: "capture",
				operations: ["inspect_web_network_capture"]
			},
			"javascript.analysis_timeout_ms": {
				...timer,
				defaultValue: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.timeoutMs,
				provider: "rea-javascript-application",
				operations: ["analyze_javascript_application"],
				parameter: "analysis_timeout_ms"
			},
			"javascript.max_heap_mb": {
				defaultValue: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.heapMb,
				minimum: 128,
				maximum: JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM,
				unit: "MiB",
				appliesAt: "next_worker",
				provider: "rea-javascript-application",
				operations: ["analyze_javascript_application"],
				parameter: "max_heap_mb"
			},
			"wasm.command_timeout_ms": {
				...timer,
				defaultValue: DEFAULT_WASM_COMMAND_TIMEOUT_MS,
				maximum: MAX_WASM_COMMAND_TIMEOUT_MS,
				provider: "wabt-artifact",
				operations: ["inspect_wasm_artifact"],
				parameter: "command_timeout_ms"
			},
			"native.matching_representation_bytes": {
				environment: "REA_NATIVE_MATCHING_REPRESENTATION_BYTES",
				defaultValue: DEFAULT_NATIVE_MATCHING_REPRESENTATION_BYTES,
				minimum: 1,
				maximum: MAXIMUM_NATIVE_MATCHING_REPRESENTATION_BYTES,
				unit: "bytes",
				appliesAt: "next_operation",
				provider: "rea-function-comparison",
				operations: ["match_native_functions"]
			}
		};
		analysisSettingIds = Object.keys(ANALYSIS_SETTINGS);
		analysisSettingIdSchema = z$1.enum(analysisSettingIds);
		analysisSettingDefinition = (id) => ANALYSIS_SETTINGS[id];
		analysisSettingValueSchema = (id) => {
			const definition = analysisSettingDefinition(id);
			const number = z$1.number().int().min(definition.minimum).max(definition.maximum);
			return id === "ghidra.decompile_timeout_seconds" ? number.nullable() : number;
		};
		analysisSettingLimit = (setting, effective_value, source) => {
			const definition = analysisSettingDefinition(setting);
			return {
				setting,
				effective_value,
				...source === undefined ? {} : { source },
				unit: definition.unit,
				minimum: definition.minimum,
				maximum: definition.maximum,
				applies_at: definition.appliesAt,
				agent_editable: true,
				scope: "rea-runtime",
				rea_restart_required: false,
				...definition.parameter === undefined ? {} : { parameter: definition.parameter }
			};
		};
	})))();
}

//#endregion
//#region dist/domain/validationFailure.js
var describeValidationFailure;
function init_validationFailure() {
	return (init_validationFailure = __esmMin((() => {
		describeValidationFailure = (cause) => {
			if (!(cause instanceof z$1.ZodError)) return cause instanceof Error ? cause.message : String(cause);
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
				if (!(cause instanceof z$1.ZodError)) throw cause;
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
//#region dist/domain/evidenceReference.js
var retainedEvidenceReferenceSchema, evidenceFileReferenceSchema, evidenceInputSchema, evidenceSourceInputSchema;
function init_evidenceReference() {
	return (init_evidenceReference = __esmMin((() => {
		init_digests();
		init_localPath();
		init_evidence();
		retainedEvidenceReferenceSchema = z$1.strictObject({
			kind: z$1.literal("retained-evidence"),
			evidence_id: prefixedDigestSchema("ev")
		});
		evidenceFileReferenceSchema = z$1.strictObject({
			kind: z$1.literal("evidence-file"),
			path: absoluteLocalPathStringSchema.describe("Absolute local path of one completed Evidence JSON file, or of an Evidence bundle written by --evidence_output or export_evidence_bundle. REA reads and authenticates it, then uses it like retained Evidence, so large records are not charged as inline input."),
			evidence_id: prefixedDigestSchema("ev").exactOptional().describe("The record to select when the file is an Evidence bundle, such as a summary's normalized_result.parent_evidence_id. A bundle holding exactly one record needs no selection.")
		});
		evidenceInputSchema = z$1.union([evidenceSchema, retainedEvidenceReferenceSchema]);
		evidenceSourceInputSchema = z$1.union([...evidenceInputSchema.options, evidenceFileReferenceSchema]);
	})))();
}

//#endregion
//#region dist/domain/canonicalOrdering.js
var uniqueSorted$1, uniqueSortedBy, compareAsciiStrings, isSortedUniqueAscii;
function init_canonicalOrdering() {
	return (init_canonicalOrdering = __esmMin((() => {
		init_unicodeCodePointOrder();
		uniqueSorted$1 = (values) => [...new Set(values)].sort(compareUnicodeCodePoints);
		uniqueSortedBy = (values, key) => {
			const byKey = new Map();
			for (const value of values) byKey.set(key(value), value);
			return [...byKey].sort(([left], [right]) => compareUnicodeCodePoints(left, right)).map(([, value]) => value);
		};
		compareAsciiStrings = (left, right) => left < right ? -1 : left > right ? 1 : 0;
		isSortedUniqueAscii = (values) => values.every((value, index) => index === 0 || compareAsciiStrings(values[index - 1] ?? "", value) < 0);
	})))();
}

//#endregion
//#region dist/domain/functionComparisonResults.js
var dimensionResult, unresolvedDimension, overallStatus, summarize, digest;
function init_functionComparisonResults() {
	return (init_functionComparisonResults = __esmMin((() => {
		init_canonicalDigest();
		dimensionResult = (input) => {
			const context = {
				dimension: input.dimension,
				left_digest: digest(input.left),
				right_digest: digest(input.right),
				left_count: input.leftCount,
				right_count: input.rightCount,
				text_delta: input.textDelta,
				evidence_links: [...input.links],
				limitations: [...input.limitations]
			};
			if (input.status === "unchanged") return {
				...context,
				status: "unchanged",
				conclusion_kind: "derived_relationship"
			};
			return {
				...context,
				status: "changed",
				conclusion_kind: input.providersDiffer ? "contradiction" : "derived_relationship"
			};
		};
		unresolvedDimension = (input) => ({
			dimension: input.dimension,
			status: "unknown",
			left_digest: null,
			right_digest: null,
			left_count: input.leftCount,
			right_count: input.rightCount,
			text_delta: null,
			conclusion_kind: "unresolved_branch",
			evidence_links: [...input.links],
			limitations: [...input.limitations]
		});
		overallStatus = (dimensions, match) => {
			if (match === "mismatched") return "changed";
			if (match === "ambiguous") return "unknown";
			if (dimensions.some(({ status }) => status === "changed")) return "changed";
			if (dimensions.some(({ status }) => status === "unknown")) return "unknown";
			return "unchanged";
		};
		summarize = (dimensions) => ({
			unchanged: dimensions.filter(({ status }) => status === "unchanged").length,
			changed: dimensions.filter(({ status }) => status === "changed").length,
			unknown: dimensions.filter(({ status }) => status === "unknown").length
		});
		digest = (value) => digestCanonicalValue(value, "Function comparison");
	})))();
}

//#endregion
//#region dist/domain/comparisonSemantics.js
var absenceClaimable, canonicalJson;
function init_comparisonSemantics() {
	return (init_comparisonSemantics = __esmMin((() => {
		absenceClaimable = (coverage) => coverage.status === "complete" && coverage.truncated !== true && (coverage.omitted_count === undefined || coverage.omitted_count === 0);
		canonicalJson = (value, context = "Comparison") => {
			const encoded = canonicalize(value);
			if (encoded === undefined) throw new TypeError(`${context} could not canonicalize data`);
			return encoded;
		};
	})))();
}

//#endregion
//#region dist/domain/functionComparisonSchemas.js
var comparisonStatusSchema, functionComparisonDimensionNameSchema, evidenceIdSchema$2, functionComparisonInputSchema, textDeltaSchema, functionDimensionContextShape, functionDimensionSchema, functionMatchSchema, functionComparisonResultSchema;
function init_functionComparisonSchemas() {
	return (init_functionComparisonSchemas = __esmMin((() => {
		init_functionComparisonResults();
		init_comparisonSemantics();
		init_evidenceReference();
		init_digests();
		comparisonStatusSchema = z$1.enum([
			"unchanged",
			"changed",
			"unknown"
		]);
		functionComparisonDimensionNameSchema = z$1.enum([
			"identity",
			"pseudocode",
			"assembly",
			"comments",
			"calls",
			"references",
			"strings_names",
			"cfg"
		]);
		evidenceIdSchema$2 = prefixedDigestSchema("ev");
		functionComparisonInputSchema = z$1.strictObject({
			left: evidenceInputSchema,
			right: evidenceInputSchema
		});
		textDeltaSchema = z$1.object({
			added_lines: z$1.int().min(0),
			removed_lines: z$1.int().min(0),
			hunks: z$1.int().min(0)
		});
		functionDimensionContextShape = {
			dimension: functionComparisonDimensionNameSchema,
			left_count: z$1.int().min(0).nullable(),
			right_count: z$1.int().min(0).nullable(),
			evidence_links: z$1.array(evidenceIdSchema$2).min(2),
			limitations: z$1.array(z$1.string())
		};
		functionDimensionSchema = z$1.union([
			z$1.object({
				...functionDimensionContextShape,
				status: z$1.literal("unchanged"),
				left_digest: digestSchema,
				right_digest: digestSchema,
				text_delta: textDeltaSchema.nullable(),
				conclusion_kind: z$1.literal("derived_relationship")
			}),
			z$1.object({
				...functionDimensionContextShape,
				status: z$1.literal("changed"),
				left_digest: digestSchema,
				right_digest: digestSchema,
				text_delta: textDeltaSchema.nullable(),
				conclusion_kind: z$1.enum(["derived_relationship", "contradiction"])
			}),
			z$1.object({
				...functionDimensionContextShape,
				status: z$1.literal("unknown"),
				left_digest: z$1.null(),
				right_digest: z$1.null(),
				text_delta: z$1.null(),
				conclusion_kind: z$1.literal("unresolved_branch")
			})
		]);
		functionMatchSchema = z$1.union([z$1.object({
			status: z$1.literal("matched"),
			method: z$1.literal("symbol"),
			left_name: z$1.string(),
			right_name: z$1.string()
		}), z$1.object({
			status: z$1.enum(["mismatched", "ambiguous"]),
			method: z$1.literal("explicit"),
			left_name: z$1.string(),
			right_name: z$1.string()
		})]);
		functionComparisonResultSchema = z$1.object({
			status: comparisonStatusSchema,
			function_match: functionMatchSchema,
			left_subject_sha256: digestSchema,
			right_subject_sha256: digestSchema,
			summary: z$1.object({
				unchanged: z$1.int().min(0),
				changed: z$1.int().min(0),
				unknown: z$1.int().min(0)
			}),
			dimensions: z$1.array(functionDimensionSchema).length(functionComparisonDimensionNameSchema.options.length),
			changes: z$1.array(functionDimensionSchema),
			limitations: z$1.array(z$1.string())
		}).superRefine((result, context) => {
			const dimensions = new Map();
			for (const [index, dimension] of result.dimensions.entries()) {
				if (dimensions.has(dimension.dimension)) context.addIssue({
					code: "custom",
					path: [
						"dimensions",
						index,
						"dimension"
					],
					message: "Function comparison dimensions must occur exactly once."
				});
				dimensions.set(dimension.dimension, dimension);
			}
			const expectedSummary = summarize(result.dimensions);
			for (const status of comparisonStatusSchema.options) if (result.summary[status] !== expectedSummary[status]) context.addIssue({
				code: "custom",
				path: ["summary", status],
				message: "Function comparison summary must count its dimensions."
			});
			const changes = new Set();
			for (const [index, change] of result.changes.entries()) {
				const dimension = dimensions.get(change.dimension);
				if (changes.has(change.dimension) || dimension === undefined || change.status === "unchanged" || canonicalJson(change) !== canonicalJson(dimension)) context.addIssue({
					code: "custom",
					path: ["changes", index],
					message: "Function comparison changes must cite each changed or unknown dimension exactly as recorded."
				});
				changes.add(change.dimension);
			}
			if (result.dimensions.some(({ dimension, status }) => status !== "unchanged" && !changes.has(dimension))) context.addIssue({
				code: "custom",
				path: ["changes"],
				message: "Function comparison changes must include every changed or unknown dimension."
			});
			if (result.status !== overallStatus(result.dimensions, result.function_match.status)) context.addIssue({
				code: "custom",
				path: ["status"],
				message: "Function comparison status contradicts its dimensions or function match."
			});
		});
	})))();
}

//#endregion
//#region dist/domain/residualUnknown.js
var evidenceIdSchema$1, unknownIdSchema, text, environmentRequirementSchema, stableUnknownId, probeSchema, comparisonConclusionScopeSchema, relationshipSchema, resolutionSchema, residualUnknownObjectSchema, refineRevision, residualUnknownSchema, generatedRevisionSchema, recordUnknownInputSchema, updateUnknownInputSchema, createResidualUnknown, updateResidualUnknown, createRevision, projectRevisionDetails, computeRevisionDigest, sameOrderedValues, sortedRelationships;
function init_residualUnknown() {
	return (init_residualUnknown = __esmMin((() => {
		init_canonicalOrdering();
		init_canonicalDigest();
		init_unicodeCodePointOrder();
		init_digests();
		init_functionComparisonSchemas();
		evidenceIdSchema$1 = prefixedDigestSchema("ev");
		unknownIdSchema = prefixedDigestSchema("unk");
		text = z$1.string().trim().min(1);
		environmentRequirementSchema = z$1.strictObject({
			id: z$1.string().min(1).nullable(),
			platform: z$1.string().min(1).nullable(),
			architecture: z$1.string().min(1).nullable(),
			isolation: z$1.enum([
				"none",
				"process",
				"container",
				"virtual-machine"
			]).nullable()
		});
		stableUnknownId = (question, domain, scopeDigest, comparisonConclusionScope) => `unk_${digestCanonicalValue({
			domain: domain.trim(),
			question: question.replace(/\s+/gu, " ").trim(),
			scope_digest: scopeDigest,
			...comparisonConclusionScope === undefined ? {} : { comparison_conclusion_scope: comparisonConclusionScope }
		}, "Unknown identity")}`;
		probeSchema = z$1.strictObject({
			operation: z$1.string().min(1),
			rationale: text
		});
		comparisonConclusionScopeSchema = z$1.object({
			comparison_evidence_id: evidenceIdSchema$1,
			dimensions: z$1.array(z$1.union([z$1.literal("overall"), functionComparisonDimensionNameSchema])).min(1)
		}).strict().superRefine(({ dimensions }, context) => {
			if (!sameOrderedValues(dimensions, uniqueSorted$1(dimensions))) context.addIssue({
				code: "custom",
				message: "Comparison dimensions must be sorted and unique"
			});
		});
		relationshipSchema = z$1.strictObject({
			type: z$1.enum([
				"depends-on",
				"related-to",
				"contradicts"
			]),
			unknown_id: unknownIdSchema
		});
		resolutionSchema = z$1.discriminatedUnion("disposition", [z$1.strictObject({
			disposition: z$1.literal("verified"),
			rationale: text,
			evidence_ids: z$1.array(evidenceIdSchema$1).min(1)
		}), z$1.strictObject({
			disposition: z$1.enum(["withdrawn", "out-of-scope"]),
			rationale: text,
			evidence_ids: z$1.array(evidenceIdSchema$1)
		})]);
		residualUnknownObjectSchema = z$1.strictObject({
			unknown_id: unknownIdSchema,
			revision: z$1.int().min(1),
			previous_revision_digest: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable(),
			revision_digest: z$1.string().regex(/^[a-f0-9]{64}$/u),
			scope_digest: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable(),
			question: text,
			status: z$1.enum([
				"open",
				"investigating",
				"blocked",
				"contradicted",
				"resolved"
			]),
			severity: z$1.enum([
				"low",
				"medium",
				"high",
				"critical"
			]),
			domain: text,
			comparison_conclusion_scope: comparisonConclusionScopeSchema.exactOptional(),
			supporting_evidence_ids: z$1.array(evidenceIdSchema$1),
			contradicting_evidence_ids: z$1.array(evidenceIdSchema$1),
			required_authority: z$1.enum([
				"shipped-artifact",
				"controlled-replay",
				"historical-reference",
				"external-service",
				"analyst-inference"
			]).nullable(),
			required_confidence: z$1.enum([
				"observed",
				"derived",
				"inferred"
			]),
			required_environment: environmentRequirementSchema.nullable(),
			recommended_probes: z$1.array(probeSchema),
			relationships: z$1.array(relationshipSchema),
			resolution: resolutionSchema.nullable(),
			mutation_evidence_ids: z$1.array(evidenceIdSchema$1).min(1)
		});
		refineRevision = (value, context) => {
			if (value.unknown_id !== stableUnknownId(value.question, value.domain, value.scope_digest, value.comparison_conclusion_scope)) context.addIssue({
				code: "custom",
				message: "Residual unknown ID does not match its immutable identity",
				path: ["unknown_id"]
			});
			if (value.revision === 1 !== (value.previous_revision_digest === null)) context.addIssue({
				code: "custom",
				message: "Only the first revision has no predecessor",
				path: ["previous_revision_digest"]
			});
			if (value.status === "resolved" !== (value.resolution !== null)) context.addIssue({
				code: "custom",
				message: "Only resolved unknowns carry a resolution",
				path: ["resolution"]
			});
			if (value.status === "contradicted" && value.contradicting_evidence_ids.length === 0) context.addIssue({
				code: "custom",
				message: "Contradicted status requires contradicting evidence",
				path: ["contradicting_evidence_ids"]
			});
			if (value.relationships.some((relationship) => relationship.unknown_id === value.unknown_id)) context.addIssue({
				code: "custom",
				message: "An unknown cannot relate to itself",
				path: ["relationships"]
			});
			for (const ids of [
				value.supporting_evidence_ids,
				value.contradicting_evidence_ids,
				value.mutation_evidence_ids
			]) if (new Set(ids).size !== ids.length) context.addIssue({
				code: "custom",
				message: "Evidence IDs must be unique"
			});
			if (value.comparison_conclusion_scope !== undefined && ![...value.supporting_evidence_ids, ...value.contradicting_evidence_ids].includes(value.comparison_conclusion_scope.comparison_evidence_id)) context.addIssue({
				code: "custom",
				message: "Scoped comparison Evidence must support or contradict the unknown",
				path: ["comparison_conclusion_scope"]
			});
			if (value.comparison_conclusion_scope !== undefined && value.domain !== "function-comparison") context.addIssue({
				code: "custom",
				message: "Comparison conclusion scope requires function-comparison domain",
				path: ["comparison_conclusion_scope"]
			});
			const contradictingEvidence = new Set(value.contradicting_evidence_ids);
			if (value.supporting_evidence_ids.some((id) => contradictingEvidence.has(id))) context.addIssue({
				code: "custom",
				message: "Evidence cannot simultaneously support and contradict"
			});
			const relationships = value.relationships.map((relationship) => `${relationship.type}:${relationship.unknown_id}`);
			if (new Set(relationships).size !== relationships.length) context.addIssue({
				code: "custom",
				message: "Relationships must be unique",
				path: ["relationships"]
			});
		};
		residualUnknownSchema = residualUnknownObjectSchema.superRefine((value, context) => {
			if (computeRevisionDigest(value) !== value.revision_digest) context.addIssue({
				code: "custom",
				message: "Residual unknown revision digest does not match",
				path: ["revision_digest"]
			});
			refineRevision(value, context);
		});
		generatedRevisionSchema = residualUnknownObjectSchema.omit({ revision_digest: true }).superRefine(refineRevision);
		recordUnknownInputSchema = residualUnknownObjectSchema.omit({
			unknown_id: true,
			revision: true,
			previous_revision_digest: true,
			revision_digest: true,
			scope_digest: true,
			status: true,
			supporting_evidence_ids: true,
			contradicting_evidence_ids: true,
			resolution: true,
			mutation_evidence_ids: true
		}).extend({
			supporting_evidence_ids: z$1.array(evidenceIdSchema$1).default([]),
			contradicting_evidence_ids: z$1.array(evidenceIdSchema$1).default([])
		}).strict();
		updateUnknownInputSchema = z$1.strictObject({
			unknown_id: unknownIdSchema,
			expected_revision: z$1.int().min(1),
			status: residualUnknownObjectSchema.shape.status,
			severity: residualUnknownObjectSchema.shape.severity,
			supporting_evidence_ids: z$1.array(evidenceIdSchema$1),
			contradicting_evidence_ids: z$1.array(evidenceIdSchema$1),
			required_authority: residualUnknownObjectSchema.shape.required_authority,
			required_confidence: residualUnknownObjectSchema.shape.required_confidence,
			required_environment: environmentRequirementSchema.nullable(),
			recommended_probes: z$1.array(probeSchema),
			relationships: z$1.array(relationshipSchema),
			resolution: resolutionSchema.nullable()
		});
		createResidualUnknown = (input, mutationEvidenceId, scopeDigest) => {
			const question = input.question.replace(/\s+/gu, " ").trim();
			const domain = input.domain.trim();
			const comparisonConclusionScope = input.comparison_conclusion_scope === undefined ? undefined : {
				comparison_evidence_id: input.comparison_conclusion_scope.comparison_evidence_id,
				dimensions: input.comparison_conclusion_scope.dimensions
			};
			const revision = {
				unknown_id: stableUnknownId(question, domain, scopeDigest, comparisonConclusionScope),
				revision: 1,
				previous_revision_digest: null,
				scope_digest: scopeDigest,
				question,
				status: input.contradicting_evidence_ids.length > 0 ? "contradicted" : "open",
				domain,
				...comparisonConclusionScope === undefined ? {} : { comparison_conclusion_scope: comparisonConclusionScope },
				...projectRevisionDetails(input),
				resolution: null,
				mutation_evidence_ids: [mutationEvidenceId]
			};
			return createRevision(revision);
		};
		updateResidualUnknown = (current, input, mutationEvidenceId) => {
			const revision = {
				unknown_id: current.unknown_id,
				revision: current.revision + 1,
				previous_revision_digest: current.revision_digest,
				scope_digest: current.scope_digest,
				question: current.question,
				status: input.status,
				domain: current.domain,
				...current.comparison_conclusion_scope === undefined ? {} : { comparison_conclusion_scope: current.comparison_conclusion_scope },
				...projectRevisionDetails(input),
				resolution: input.resolution,
				mutation_evidence_ids: uniqueSorted$1([...current.mutation_evidence_ids, mutationEvidenceId])
			};
			return createRevision(revision);
		};
		createRevision = (value) => {
			const revision = generatedRevisionSchema.parse(value);
			return {
				...revision,
				revision_digest: computeRevisionDigest(revision)
			};
		};
		projectRevisionDetails = (input) => ({
			severity: input.severity,
			supporting_evidence_ids: uniqueSorted$1(input.supporting_evidence_ids),
			contradicting_evidence_ids: uniqueSorted$1(input.contradicting_evidence_ids),
			required_authority: input.required_authority,
			required_confidence: input.required_confidence,
			required_environment: input.required_environment,
			recommended_probes: [...input.recommended_probes],
			relationships: sortedRelationships(input.relationships)
		});
		computeRevisionDigest = (value) => {
			const { revision_digest: _revisionDigest, ...semantic } = "revision_digest" in value ? value : {
				...value,
				revision_digest: ""
			};
			void _revisionDigest;
			return digestCanonicalValue(semantic, "Unknown identity");
		};
		sameOrderedValues = (left, right) => left.length === right.length && left.every((value, index) => value === right[index]);
		sortedRelationships = (values) => [...values].sort((left, right) => compareUnicodeCodePoints(compositeKey([left.type, left.unknown_id]), compositeKey([right.type, right.unknown_id])));
	})))();
}

//#endregion
//#region dist/domain/evidenceBundle.js
var artifactManifestBaseSchema, artifactManifestSchema, providerManifestSchema, environmentManifestSchema, scenarioManifestSchema, captureManifestSchema, evidenceBundleSchema, immutableBundles, NonCanonicalEvidenceBundleError, DuplicateEvidenceRecordError, createImmutableEvidenceBundle, createEvidenceBundle, evidenceBundleForTarget, referencedEvidenceIds, describeEvidenceBundleFailure, parseEvidenceBundle, parseImmutableEvidenceBundle, safeParseEvidenceBundle, safeParseImmutableEvidenceBundle, parseBundle, readEvidenceBundle, readBundle, authenticateParsedEvidenceBundle, authenticateBundle, validateUnknownGraph, validateVerifiedResolution, validateResidualUnknownAddition, reachesUnknown, evidenceQualifies, rejectDependencyCycles, serializeEvidenceBundle, uniqueSorted;
function init_evidenceBundle() {
	return (init_evidenceBundle = __esmMin((() => {
		init_residualUnknownGraphError();
		init_evidenceSubject();
		init_digests();
		init_evidenceErrors();
		init_analysisErrorCore();
		init_result();
		init_validationFailure();
		init_jsonSerialization();
		init_unicodeCodePointOrder();
		init_evidence();
		init_residualUnknown();
		init_immutableJson();
		artifactManifestBaseSchema = z$1.strictObject({ digest: z$1.strictObject({ sha256: digestSchema }) });
		artifactManifestSchema = withEvidenceSubjectDeclaration(artifactManifestBaseSchema);
		providerManifestSchema = providerSchema;
		environmentManifestSchema = evidenceSchema.shape.environment.unwrap();
		scenarioManifestSchema = z$1.strictObject({
			evidence_id: evidenceSchema.shape.evidence_id,
			operation: z$1.string().min(1),
			authority: z$1.literal("controlled-replay")
		});
		captureManifestSchema = z$1.strictObject({
			evidence_id: evidenceSchema.shape.evidence_id,
			predicate_type: z$1.string().min(1)
		});
		evidenceBundleSchema = z$1.strictObject({
			artifacts: z$1.array(artifactManifestSchema),
			providers: z$1.array(providerManifestSchema),
			environments: z$1.array(environmentManifestSchema),
			scenarios: z$1.array(scenarioManifestSchema),
			captures: z$1.array(captureManifestSchema),
			unknowns: z$1.array(residualUnknownSchema),
			records: z$1.array(evidenceSchema)
		});
		immutableBundles = new WeakMap();
		NonCanonicalEvidenceBundleError = class extends TypeError {
			constructor() {
				super("Evidence bundle manifests are not canonical");
				this.name = "NonCanonicalEvidenceBundleError";
			}
		};
		DuplicateEvidenceRecordError = class extends TypeError {
			constructor() {
				super("Evidence bundle contains duplicate record IDs");
				this.name = "DuplicateEvidenceRecordError";
			}
		};
		createImmutableEvidenceBundle = (records, unknowns = []) => {
			const checkedRecords = records.map(immutableEvidence);
			if (new Set(checkedRecords.map(({ evidence_id }) => evidence_id)).size !== checkedRecords.length) throw new DuplicateEvidenceRecordError();
			const checkedUnknowns = unknowns.map((unknown) => residualUnknownSchema.parse(unknown));
			validateUnknownGraph(checkedUnknowns, checkedRecords);
			const bundle = freezeJsonSnapshot(createEvidenceBundle(checkedRecords, checkedUnknowns));
			immutableBundles.set(bundle, bundle);
			return bundle;
		};
		createEvidenceBundle = (records, unknowns = []) => {
			const sortedRecords = [...records].sort((left, right) => compareUnicodeCodePoints(left.evidence_id, right.evidence_id));
			return {
				artifacts: uniqueSorted(sortedRecords.flatMap(({ subject }) => subject === null ? [] : [artifactManifestSchema.parse({
					digest: subject.digest,
					format: subject.format,
					architecture: subject.architecture
				})])),
				providers: uniqueSorted(sortedRecords.map(({ provider }) => provider)),
				environments: uniqueSorted(sortedRecords.flatMap(({ environment }) => environment === null ? [] : [environment])),
				scenarios: sortedRecords.flatMap((evidence) => evidence.authority === "controlled-replay" ? [{
					evidence_id: evidence.evidence_id,
					operation: evidence.operation,
					authority: evidence.authority
				}] : []),
				captures: sortedRecords.flatMap((evidence) => evidence.predicate_type === "rea.process-capture" ? [{
					evidence_id: evidence.evidence_id,
					predicate_type: evidence.predicate_type
				}] : []),
				unknowns: [...unknowns].sort((left, right) => compareUnicodeCodePoints(left.unknown_id, right.unknown_id) || left.revision - right.revision),
				records: sortedRecords
			};
		};
		evidenceBundleForTarget = (bundle, sha256) => {
			const recordsById = new Map(bundle.records.map((record) => [record.evidence_id, record]));
			const histories = new Map();
			for (const unknown of bundle.unknowns) {
				const history = histories.get(unknown.unknown_id) ?? [];
				history.push(unknown);
				histories.set(unknown.unknown_id, history);
			}
			const retained = new Set();
			const dependents = new Map();
			const relationships = new Map();
			for (const [id, history] of histories) {
				const eligible = history.every((unknown) => {
					if (unknown.scope_digest !== sha256) return false;
					const mutationEvidenceIds = new Set(unknown.mutation_evidence_ids);
					return referencedEvidenceIds(unknown).every((evidenceId) => {
						const record = recordsById.get(evidenceId);
						return record?.subject?.digest.sha256 === sha256 || mutationEvidenceIds.has(evidenceId) && record?.predicate_type === "rea.residual-unknown-mutation";
					});
				});
				if (!eligible) continue;
				retained.add(id);
				const relatedIds = new Set(history.flatMap((unknown) => unknown.relationships.map(({ unknown_id }) => unknown_id)));
				relationships.set(id, relatedIds);
				for (const relatedId of relatedIds) {
					const references = dependents.get(relatedId) ?? new Set();
					references.add(id);
					dependents.set(relatedId, references);
				}
			}
			const pending = [];
			for (const [id, relatedIds] of relationships) if ([...relatedIds].some((relatedId) => !retained.has(relatedId))) pending.push(id);
			for (let index = 0; index < pending.length; index += 1) {
				const id = pending[index];
				if (id === undefined || !retained.delete(id)) continue;
				for (const dependent of dependents.get(id) ?? []) pending.push(dependent);
			}
			const unknowns = bundle.unknowns.filter((unknown) => retained.has(unknown.unknown_id));
			const mutationIds = new Set(unknowns.flatMap(({ mutation_evidence_ids: ids }) => ids));
			return createEvidenceBundle(bundle.records.filter((record) => record.subject?.digest.sha256 === sha256 || mutationIds.has(record.evidence_id)), unknowns);
		};
		referencedEvidenceIds = (unknown) => [
			...unknown.supporting_evidence_ids,
			...unknown.contradicting_evidence_ids,
			...unknown.mutation_evidence_ids,
			...unknown.resolution?.evidence_ids ?? []
		];
		describeEvidenceBundleFailure = (input, cause) => {
			try {
				const record = parseEvidence(input);
				return {
					kind: "single-record",
					cause,
					message: `Expected an Evidence bundle with records and manifest arrays, but this JSON is one Evidence record (${record.evidence_id}). Export a session bundle with the MCP export_evidence_bundle tool and supply that file.`
				};
			} catch (recordFailure) {
				if (!(recordFailure instanceof z$1.ZodError)) throw recordFailure;
				return {
					kind: "invalid-bundle",
					cause,
					message: cause instanceof z$1.ZodError ? `Evidence bundle does not match the bundle schema ${describeValidationFailure(cause)}. Supply an unmodified bundle produced by this REA identity format. Recreate observations from earlier formats; re-exporting an old bundle does not update its identities.` : `Evidence bundle validation failed: ${describeValidationFailure(cause)}. Recreate or re-export the bundle, then try again.`
				};
			}
		};
		parseEvidenceBundle = (input) => {
			return parseBundle(input, false);
		};
		parseImmutableEvidenceBundle = (input) => parseBundle(input, true);
		safeParseEvidenceBundle = (input) => readBundle(input, false);
		safeParseImmutableEvidenceBundle = (input) => readBundle(input, true);
		parseBundle = (input, seal) => {
			if (typeof input === "object" && input !== null) {
				const owned = immutableBundles.get(input);
				if (owned !== undefined) return owned;
			}
			return authenticateBundle(evidenceBundleSchema.parse(input), seal);
		};
		readEvidenceBundle = (input, context) => {
			const parsed = safeParseEvidenceBundle(input);
			if (parsed.ok) return parsed;
			const { cause, kind, message } = parsed.error;
			if (kind === "single-record") return err(new AnalysisInputError(context.operation, {
				cause,
				userMessage: message,
				remediationAction: message
			}, [{
				path: context.path,
				reason: "invalid_value",
				message
			}]));
			return err(new EvidenceIntegrityError(cause.message, {
				cause,
				userMessage: message
			}));
		};
		readBundle = (input, seal) => {
			try {
				return ok(seal ? parseImmutableEvidenceBundle(input) : parseEvidenceBundle(input));
			} catch (cause) {
				if (!(cause instanceof z$1.ZodError) && !(cause instanceof DuplicateEvidenceRecordError) && !(cause instanceof InvalidResidualUnknownGraphError) && !(cause instanceof NonCanonicalEvidenceBundleError)) throw cause;
				return err(describeEvidenceBundleFailure(input, cause));
			}
		};
		authenticateParsedEvidenceBundle = (parsed) => authenticateBundle(parsed, false);
		authenticateBundle = (parsed, seal) => {
			const recordIds = parsed.records.map(({ evidence_id: id }) => id);
			if (new Set(recordIds).size !== recordIds.length) throw new DuplicateEvidenceRecordError();
			validateUnknownGraph(parsed.unknowns, parsed.records);
			const canonical = createEvidenceBundle(parsed.records.map((record, index) => {
				try {
					if (!seal) return parseEvidence(record);
					record.normalized_result = freezeJsonSnapshot(record.normalized_result);
					record.raw_result = freezeJsonSnapshot(record.raw_result);
					return immutableEvidence(record);
				} catch (cause) {
					if (cause instanceof z$1.ZodError) throw new z$1.ZodError(cause.issues.map((issue) => ({
						...issue,
						path: [
							"records",
							index,
							...issue.path
						]
					})));
					throw cause;
				}
			}), parsed.unknowns);
			if (!equalJsonText(parsed, canonical)) throw new NonCanonicalEvidenceBundleError();
			if (seal) {
				freezeJsonSnapshot(canonical);
				immutableBundles.set(canonical, canonical);
			}
			return canonical;
		};
		validateUnknownGraph = (unknowns, records) => {
			const evidenceById = new Map(records.map((record) => [record.evidence_id, record]));
			const histories = new Map();
			for (const unknown of unknowns) {
				const history = histories.get(unknown.unknown_id) ?? [];
				history.push(unknown);
				histories.set(unknown.unknown_id, history);
			}
			const unknownById = new Map();
			for (const [id, unordered] of histories) {
				const history = [...unordered].sort((left, right) => left.revision - right.revision);
				for (const [index, revision] of history.entries()) {
					if (revision.revision !== index + 1) throw new InvalidResidualUnknownGraphError({
						kind: "history_gap",
						unknown_id: id
					});
					if (index > 0 && revision.previous_revision_digest !== history[index - 1]?.revision_digest) throw new InvalidResidualUnknownGraphError({
						kind: "revision_chain",
						unknown_id: id
					});
				}
				const head = history.at(-1);
				if (head === undefined) throw new TypeError("Residual unknown revision history is empty");
				unknownById.set(id, head);
			}
			for (const unknown of unknowns) {
				const referencedEvidence = [
					...unknown.supporting_evidence_ids,
					...unknown.contradicting_evidence_ids,
					...unknown.mutation_evidence_ids,
					...unknown.resolution?.evidence_ids ?? []
				];
				for (const evidenceId of referencedEvidence) if (!evidenceById.has(evidenceId)) throw new InvalidResidualUnknownGraphError({
					kind: "missing_evidence",
					unknown_id: unknown.unknown_id,
					evidence_id: evidenceId
				});
				for (const relationship of unknown.relationships) if (!unknownById.has(relationship.unknown_id)) throw new InvalidResidualUnknownGraphError({
					kind: "missing_unknown",
					unknown_id: unknown.unknown_id,
					related_unknown_id: relationship.unknown_id
				});
				if (unknown.resolution?.disposition === "verified") validateVerifiedResolution(unknown, evidenceById);
			}
			rejectDependencyCycles(unknownById);
		};
		validateVerifiedResolution = (unknown, evidenceById) => {
			if (unknown.contradicting_evidence_ids.length > 0) throw new InvalidResidualUnknownGraphError({
				kind: "contradicting_evidence",
				unknown_id: unknown.unknown_id
			});
			const qualifies = unknown.resolution?.evidence_ids.some((evidenceId) => {
				const evidence = evidenceById.get(evidenceId);
				return unknown.supporting_evidence_ids.includes(evidenceId) && evidence !== undefined && evidence.predicate_type !== "rea.residual-unknown-mutation" && evidenceQualifies(unknown, evidence);
			});
			if (qualifies !== true) throw new InvalidResidualUnknownGraphError({
				kind: "resolution_unproven",
				unknown_id: unknown.unknown_id
			});
		};
		validateResidualUnknownAddition = (unknown, evidenceById, currentHeads) => {
			const current = currentHeads.get(unknown.unknown_id);
			if (current === undefined ? unknown.revision !== 1 || unknown.previous_revision_digest !== null : unknown.revision !== current.revision + 1 || unknown.previous_revision_digest !== current.revision_digest) throw new InvalidResidualUnknownGraphError({
				kind: "revision_chain",
				unknown_id: unknown.unknown_id
			});
			for (const evidenceId of referencedEvidenceIds(unknown)) if (!evidenceById.has(evidenceId)) throw new InvalidResidualUnknownGraphError({
				kind: "missing_evidence",
				unknown_id: unknown.unknown_id,
				evidence_id: evidenceId
			});
			for (const relationship of unknown.relationships) if (relationship.unknown_id !== unknown.unknown_id && !currentHeads.has(relationship.unknown_id)) throw new InvalidResidualUnknownGraphError({
				kind: "missing_unknown",
				unknown_id: unknown.unknown_id,
				related_unknown_id: relationship.unknown_id
			});
			if (unknown.resolution?.disposition === "verified") validateVerifiedResolution(unknown, evidenceById);
			if (current !== undefined) {
				const dependencies = unknown.relationships.filter((relationship) => relationship.type === "depends-on").map(({ unknown_id }) => unknown_id);
				if (dependencies.length > 0 && reachesUnknown(dependencies, unknown.unknown_id, currentHeads, unknown)) throw new InvalidResidualUnknownGraphError({
					kind: "dependency_cycle",
					unknown_id: unknown.unknown_id
				});
			}
		};
		reachesUnknown = (starts, goal, currentHeads, candidate) => {
			const pending = [...starts];
			const visited = new Set();
			while (pending.length > 0) {
				const id = pending.pop();
				if (id === undefined) break;
				if (id === goal) return true;
				if (visited.has(id)) continue;
				visited.add(id);
				const unknown = id === candidate.unknown_id ? candidate : currentHeads.get(id);
				if (unknown === undefined) continue;
				for (const relationship of unknown.relationships) if (relationship.type === "depends-on") pending.push(relationship.unknown_id);
			}
			return false;
		};
		evidenceQualifies = (unknown, evidence) => {
			if (unknown.required_authority !== null && evidence.authority !== unknown.required_authority) return false;
			const confidenceRank = {
				inferred: 1,
				derived: 2,
				observed: 3
			};
			if (confidenceRank[evidence.confidence] < confidenceRank[unknown.required_confidence]) return false;
			const requirement = unknown.required_environment;
			if (requirement === null) return true;
			if (evidence.environment === null) return false;
			return (requirement.id === null || requirement.id === evidence.environment.id) && (requirement.platform === null || requirement.platform === evidence.environment.platform) && (requirement.architecture === null || requirement.architecture === evidence.environment.architecture) && (requirement.isolation === null || requirement.isolation === evidence.environment.isolation);
		};
		rejectDependencyCycles = (unknownById) => {
			const visited = new Set();
			const active = new Set();
			const pending = [];
			for (const root of unknownById.keys()) {
				if (visited.has(root)) continue;
				const rootUnknown = unknownById.get(root);
				if (rootUnknown === undefined) throw new TypeError("Residual unknown dependency graph is inconsistent");
				active.add(root);
				pending.push({
					id: root,
					relationships: rootUnknown.relationships,
					nextRelationship: 0
				});
				while (pending.length > 0) {
					const frame = pending[pending.length - 1];
					if (frame === undefined) break;
					let descended = false;
					while (frame.nextRelationship < frame.relationships.length) {
						const relationship = frame.relationships[frame.nextRelationship];
						frame.nextRelationship += 1;
						if (relationship?.type !== "depends-on") continue;
						const dependency = relationship.unknown_id;
						if (active.has(dependency)) throw new InvalidResidualUnknownGraphError({
							kind: "dependency_cycle",
							unknown_id: dependency
						});
						if (visited.has(dependency)) continue;
						const unknown = unknownById.get(dependency);
						if (unknown === undefined) throw new TypeError("Residual unknown dependency graph is inconsistent");
						active.add(dependency);
						pending.push({
							id: dependency,
							relationships: unknown.relationships,
							nextRelationship: 0
						});
						descended = true;
						break;
					}
					if (descended) continue;
					pending.pop();
					active.delete(frame.id);
					visited.add(frame.id);
				}
			}
		};
		serializeEvidenceBundle = (bundle) => {
			const serialized = canonicalize(parseEvidenceBundle(bundle));
			if (serialized === undefined) throw new TypeError("Evidence bundle canonicalization failed");
			return serialized;
		};
		uniqueSorted = (values) => {
			const unique = new Map();
			for (const value of values) unique.set(JSON.stringify(value), value);
			return [...unique.entries()].sort(([left], [right]) => compareUnicodeCodePoints(left, right)).map(([, value]) => value);
		};
	})))();
}

//#endregion
//#region dist/domain/jsonRecord.js
var jsonRecordSchema;
function init_jsonRecord() {
	return (init_jsonRecord = __esmMin((() => {
		init_jsonValue();
		jsonRecordSchema = (valueSchema, keySchema = z$1.string()) => {
			const projection = z$1.record(keySchema, valueSchema);
			const schema = jsonObjectSchema.transform((value, context) => {
				const entries = [];
				let invalid = false;
				for (const [key, entry] of Object.entries(value)) {
					const parsedKey = keySchema.safeParse(key);
					if (!parsedKey.success) {
						invalid = true;
						context.addIssue({
							code: "invalid_key",
							origin: "record",
							issues: parsedKey.error.issues,
							path: [key]
						});
						continue;
					}
					const parsed = valueSchema.safeParse(entry);
					if (parsed.success) entries.push([parsedKey.data, parsed.data]);
					else {
						invalid = true;
						for (const issue of parsed.error.issues) context.addIssue({
							...issue,
							path: [key, ...issue.path]
						});
					}
				}
				return invalid ? z$1.NEVER : Object.fromEntries(entries);
			});
			const JsonRecord = z$1.core.$constructor("JsonRecord", (instance, definition) => {
				z$1.ZodPipe.init(instance, definition);
				instance._zod.processJSONSchema = (context, json, params) => projection._zod.processJSONSchema(context, json, params);
			});
			return new JsonRecord(schema._zod.def);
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
//#region dist/domain/native/nativeSymbol.js
var nativeSymbolMetadataSchema, nativeSymbolOrigin, hasStableNativeSymbol;
function init_nativeSymbol() {
	return (init_nativeSymbol = __esmMin((() => {
		nativeSymbolMetadataSchema = z$1.object({
			primary: z$1.boolean(),
			dynamic: z$1.boolean(),
			external: z$1.boolean(),
			type: z$1.string(),
			source: z$1.enum([
				"default",
				"analysis",
				"ai",
				"imported",
				"user_defined"
			])
		});
		nativeSymbolOrigin = (symbol) => symbol == null ? "unknown" : symbol.dynamic || symbol.source === "default" ? "generated" : "named";
		hasStableNativeSymbol = (name, symbol) => name.length > 0 && nativeSymbolOrigin(symbol) === "named";
	})))();
}

//#endregion
//#region dist/domain/native/nativeAddress.js
var nativeAddressObservationSchema, nativeAddressSchema, nativeAddressCoordinateInputSchema, nativeAddressInputSchema;
function init_nativeAddress() {
	return (init_nativeAddress = __esmMin((() => {
		nativeAddressObservationSchema = z$1.string().regex(/^(?:(?:[A-Za-z0-9._~\x2d]|%[0-9A-F]{2})+:)?0x[0-9a-f]+$/u);
		nativeAddressSchema = z$1.string().regex(/^(?:(?:[A-Za-z0-9._~\x2d]|%[0-9A-F]{2})+:)?0x(?:0|[1-9a-f][0-9a-f]*)$/u);
		nativeAddressCoordinateInputSchema = z$1.string().regex(/^(?:(?:[A-Za-z0-9._~\x2d]|%[0-9a-fA-F]{2})+:)?0[xX][0-9a-fA-F]+$/u).transform((address) => {
			const separator = address.lastIndexOf(":") + 1;
			const space = separator === 0 ? null : address.slice(0, separator - 1).replace(/%[0-9a-fA-F]{2}/gu, (escape) => escape.toUpperCase());
			return {
				space,
				offset: BigInt(address.slice(separator))
			};
		});
		nativeAddressInputSchema = nativeAddressCoordinateInputSchema.transform(({ space, offset }) => `${space === null ? "" : `${space}:`}0x${offset.toString(16)}`);
	})))();
}

//#endregion
//#region dist/domain/native/addressCoordinate.js
var observedCoordinateSchema, addressCoordinate, addressDistance;
function init_addressCoordinate() {
	return (init_addressCoordinate = __esmMin((() => {
		init_nativeAddress();
		observedCoordinateSchema = nativeAddressObservationSchema.pipe(nativeAddressCoordinateInputSchema);
		addressCoordinate = (value) => {
			const parsed = observedCoordinateSchema.safeParse(value);
			return parsed.success ? parsed.data : null;
		};
		addressDistance = (start, end) => {
			const left = addressCoordinate(start);
			const right = addressCoordinate(end);
			if (left === null || right === null || left.space !== right.space) return null;
			const distance = right.offset - left.offset;
			if (distance < 0n || distance > BigInt(Number.MAX_SAFE_INTEGER)) return null;
			return Number(distance);
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeFactAvailability.js
var unavailableNativeFactSchema;
function init_nativeFactAvailability() {
	return (init_nativeFactAvailability = __esmMin((() => {
		unavailableNativeFactSchema = z$1.object({
			available: z$1.literal(false),
			reason: z$1.string()
		}).strict();
	})))();
}

//#endregion
//#region dist/domain/native/functionBody.js
var availableFunctionBodySchema, functionBodySchema, functionBodyEntryAgrees;
function init_functionBody() {
	return (init_functionBody = __esmMin((() => {
		init_addressCoordinate();
		init_nativeFactAvailability();
		availableFunctionBodySchema = z$1.strictObject({
			available: z$1.literal(true),
			provenance: z$1.string().min(1),
			ranges: z$1.array(z$1.strictObject({
				start: z$1.string(),
				end: z$1.string().describe("Inclusive last address of this observed body range.")
			})),
			total_bytes: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER),
			span_bytes: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER).nullable(),
			non_contiguous: z$1.boolean(),
			contains_entry: z$1.boolean()
		}).superRefine((body, context) => {
			let total = 0n;
			const bounds = new Map();
			const closedSpaces = new Set();
			let previousSpace;
			for (const range of body.ranges) {
				const start = addressCoordinate(range.start);
				const end = addressCoordinate(range.end);
				if (start === null || end === null || start.space !== end.space || end.offset < start.offset) {
					context.addIssue({
						code: "custom",
						message: "Function body range has invalid inclusive endpoints"
					});
					return;
				}
				if (previousSpace !== undefined && previousSpace !== start.space) closedSpaces.add(previousSpace);
				const previous = bounds.get(start.space);
				if (closedSpaces.has(start.space) || previous !== undefined && start.offset <= previous.end + 1n) {
					context.addIssue({
						code: "custom",
						message: "Function body ranges must be ordered, disjoint and maximal within each address space"
					});
					return;
				}
				bounds.set(start.space, {
					start: previous?.start ?? start.offset,
					end: end.offset
				});
				previousSpace = start.space;
				total += end.offset - start.offset + 1n;
			}
			const onlyBounds = bounds.size === 1 ? [...bounds.values()][0] : undefined;
			const span = bounds.size === 0 ? 0n : onlyBounds === undefined ? null : onlyBounds.end - onlyBounds.start + 1n;
			const reportedSpan = body.span_bytes === null ? null : BigInt(body.span_bytes);
			if (total !== BigInt(body.total_bytes) || span !== reportedSpan || body.non_contiguous !== body.ranges.length > 1) context.addIssue({
				code: "custom",
				message: "Function body counts, enclosing span or contiguity disagree with inclusive ranges"
			});
		});
		functionBodySchema = z$1.discriminatedUnion("available", [unavailableNativeFactSchema, availableFunctionBodySchema]);
		functionBodyEntryAgrees = (body, address) => {
			if (!body.available) return true;
			const entry = addressCoordinate(address);
			if (entry === null) return false;
			const contains = body.ranges.some((range) => {
				const start = addressCoordinate(range.start);
				const end = addressCoordinate(range.end);
				return start !== null && end !== null && start.space === entry.space && entry.offset >= start.offset && entry.offset <= end.offset;
			});
			return contains === body.contains_entry;
		};
	})))();
}

//#endregion
//#region dist/domain/native/procedureInfo.js
var procedureClassificationSchema, procedureIdentitySchema, localVariableSchema, procedureInfoSchema;
function init_procedureInfo() {
	return (init_procedureInfo = __esmMin((() => {
		init_nativeSymbol();
		init_functionBody();
		procedureClassificationSchema = z$1.object({
			external: z$1.boolean(),
			thunk: z$1.boolean(),
			thunk_target: z$1.string().nullable(),
			provenance: z$1.string().min(1)
		}).strict();
		procedureIdentitySchema = z$1.object({
			address: z$1.string(),
			name: z$1.string(),
			symbol: nativeSymbolMetadataSchema.nullable().exactOptional(),
			classification: procedureClassificationSchema.nullable(),
			body: functionBodySchema
		}).strict().superRefine((identity, context) => {
			if (!functionBodyEntryAgrees(identity.body, identity.address)) context.addIssue({
				code: "custom",
				message: "Function body entry membership disagrees with procedure identity"
			});
		});
		localVariableSchema = z$1.object({
			description: z$1.string(),
			provenance: z$1.string().min(1),
			name: z$1.string().nullable().exactOptional(),
			stack_displacement: z$1.string().regex(/^-?\d+$/u).nullable().exactOptional().describe("Observed signed stack byte displacement, encoded as decimal to preserve precision.")
		}).strict();
		procedureInfoSchema = z$1.object({
			name: z$1.string(),
			symbol: nativeSymbolMetadataSchema.nullable().exactOptional(),
			entrypoint: z$1.string(),
			basicblock_count: z$1.number().int().min(0),
			length: z$1.number().min(0),
			signature: z$1.string().nullable(),
			locals: z$1.array(localVariableSchema),
			classification: procedureClassificationSchema.nullable(),
			body: functionBodySchema
		});
	})))();
}

//#endregion
//#region dist/domain/native/nativeString.js
var analysisStringSchema;
function init_nativeString() {
	return (init_nativeString = __esmMin((() => {
		init_nativeFactAvailability();
		analysisStringSchema = z$1.object({
			address: z$1.string(),
			value: z$1.string(),
			provider_value: z$1.string().exactOptional().describe("Original provider display text, which may shorten the typed object."),
			decoding: unavailableNativeFactSchema.exactOptional().describe("When present, value retains native display text because typed bytes could not be decoded."),
			string: z$1.object({
				encoding: z$1.string().min(1),
				encoding_status: z$1.enum(["observed", "inferred"]).exactOptional().describe("Whether the provider declares the encoding or REA infers it from the typed bytes and native display. This does not establish the original source's intended encoding."),
				termination: z$1.enum(["missing", "present_or_not_required"]),
				byte_length: z$1.int().min(0)
			}).exactOptional()
		});
	})))();
}

//#endregion
//#region dist/domain/native/nativeCallReference.js
var nativeCallClassificationSchema, nativeCallReferenceSchema;
function init_nativeCallReference() {
	return (init_nativeCallReference = __esmMin((() => {
		nativeCallClassificationSchema = z$1.strictObject({
			classification: z$1.enum([
				"none",
				"unknown",
				"direct",
				"objective_c"
			]),
			provider_type: z$1.number().int(),
			provenance: z$1.string().min(1)
		});
		nativeCallReferenceSchema = nativeCallClassificationSchema.extend({
			source_address: z$1.string(),
			target_address: z$1.string()
		});
	})))();
}

//#endregion
//#region dist/domain/native/nativeReference.js
var availableReferenceKindSchema, referenceKindSchema, unresolvedCallSchema, referenceEdgeSchema;
function init_nativeReference() {
	return (init_nativeReference = __esmMin((() => {
		init_nativeFactAvailability();
		init_procedureInfo();
		init_nativeCallReference();
		availableReferenceKindSchema = z$1.object({
			available: z$1.literal(true),
			provenance: z$1.string().min(1),
			type: z$1.string(),
			flow: z$1.boolean(),
			call: z$1.boolean(),
			jump: z$1.boolean(),
			data: z$1.boolean(),
			read: z$1.boolean(),
			write: z$1.boolean(),
			indirect: z$1.boolean(),
			computed: z$1.boolean(),
			conditional: z$1.boolean(),
			terminal: z$1.boolean(),
			primary: z$1.boolean(),
			operand_index: z$1.int(),
			external: z$1.boolean()
		}).strict();
		referenceKindSchema = z$1.discriminatedUnion("available", [unavailableNativeFactSchema, availableReferenceKindSchema]);
		unresolvedCallSchema = z$1.strictObject({
			address: z$1.string(),
			reason: z$1.string()
		});
		referenceEdgeSchema = z$1.object({
			source_address: z$1.string(),
			target_address: z$1.string(),
			source_procedure: procedureIdentitySchema.nullable(),
			target_procedure: procedureIdentitySchema.nullable(),
			kind: referenceKindSchema,
			call: nativeCallClassificationSchema.exactOptional()
		}).strict();
	})))();
}

//#endregion
//#region dist/domain/native/swiftStringLiteral.js
var swiftStringLiteralFields, swiftSmallStringLiteralSchema, swiftLargeStringLiteralSchema, swiftStringLiteralSchema, swiftStringLiteralOmissionFields, swiftSmallStringLiteralOmissionSchema, swiftLargeStringLiteralOmissionSchema, swiftStringLiteralOmissionSchema;
function init_swiftStringLiteral() {
	return (init_swiftStringLiteral = __esmMin((() => {
		init_fixedTupleSchema();
		swiftStringLiteralFields = {
			source_address: z$1.string().describe("Instruction that consumes both words: a call, tail call, return, or paired store."),
			value: z$1.string().describe("Decoded UTF-8 text, including the canonical empty string."),
			registers: fixedTupleSchema([z$1.string(), z$1.string()]),
			words: fixedTupleSchema([z$1.string(), z$1.string()]).describe("Observed constant register values, in register order.")
		};
		swiftSmallStringLiteralSchema = z$1.strictObject({
			...swiftStringLiteralFields,
			representation: z$1.literal("small").describe("The UTF-8 bytes are inside the two words."),
			address: z$1.null().describe("A small literal has no storage of its own.")
		});
		swiftLargeStringLiteralSchema = z$1.strictObject({
			...swiftStringLiteralFields,
			representation: z$1.literal("large").describe("An immortal literal whose words hold its count and a pointer to its bytes."),
			address: z$1.string().describe("Address of a large literal's bytes.")
		});
		swiftStringLiteralSchema = z$1.discriminatedUnion("representation", [swiftSmallStringLiteralSchema, swiftLargeStringLiteralSchema]);
		swiftStringLiteralOmissionFields = {
			source_address: swiftStringLiteralFields.source_address,
			byte_length: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER),
			reason: z$1.enum(["capacity", "unresolved_jump"]).describe("Why this candidate is omitted: capacity stopped decoding, or an unresolved jump left its use unknown."),
			registers: swiftStringLiteralFields.registers,
			words: swiftStringLiteralFields.words
		};
		swiftSmallStringLiteralOmissionSchema = z$1.strictObject({
			...swiftStringLiteralOmissionFields,
			representation: z$1.literal("small"),
			address: z$1.null()
		});
		swiftLargeStringLiteralOmissionSchema = z$1.strictObject({
			...swiftStringLiteralOmissionFields,
			representation: z$1.literal("large"),
			address: z$1.string().describe("Address of the literal's bytes.")
		});
		swiftStringLiteralOmissionSchema = z$1.discriminatedUnion("representation", [swiftSmallStringLiteralOmissionSchema, swiftLargeStringLiteralOmissionSchema]);
	})))();
}

//#endregion
//#region dist/domain/native/nativeApiBoundary.js
var inferenceConfidenceSchema, inferenceEvidenceSchema, inferredBoundaryTypeFacts, inferredReturnTypeSchema, inferredParameterTypeSchema, jumpTableDataSourceSchema, jumpTableMappingSchema, jumpTableDefaultTargetSchema, inferredJumpTableSchema, availableNativeApiBoundarySchema, unavailableNativeApiBoundarySchema, nativeApiBoundarySchema, nativeApiInspectionSubstepSchema, nativeApiInspectionResultSchema;
function init_nativeApiBoundary() {
	return (init_nativeApiBoundary = __esmMin((() => {
		inferenceConfidenceSchema = z$1.enum([
			"low",
			"medium",
			"high"
		]);
		inferenceEvidenceSchema = z$1.object({
			kind: z$1.enum([
				"signature-source",
				"decompiler-type",
				"type-lock",
				"calling-convention",
				"jump-table"
			]),
			source: z$1.string().min(1),
			detail: z$1.string().min(1)
		}).strict();
		inferredBoundaryTypeFacts = {
			ordinal: z$1.int().min(0).nullable(),
			name: z$1.string().min(1).nullable(),
			data_type: z$1.string().min(1),
			size_bytes: z$1.int().min(0).nullable(),
			storage: z$1.string().min(1).nullable(),
			confidence: inferenceConfidenceSchema,
			evidence: z$1.array(inferenceEvidenceSchema).min(1),
			decompiler_artifacts: z$1.array(z$1.enum([
				"recovered-signature",
				"register-or-stack-storage",
				"compiler-generated-variable"
			]))
		};
		inferredReturnTypeSchema = z$1.strictObject({
			...inferredBoundaryTypeFacts,
			role: z$1.literal("return"),
			ordinal: z$1.null(),
			name: z$1.null()
		});
		inferredParameterTypeSchema = z$1.strictObject({
			...inferredBoundaryTypeFacts,
			role: z$1.literal("parameter"),
			ordinal: z$1.int().min(0)
		});
		jumpTableDataSourceSchema = z$1.object({
			address: z$1.string().min(1),
			provenance: z$1.enum([
				"ghidra-decompiler-load-table",
				"ghidra-dispatch-block-data-reference",
				"ghidra-aarch64-byte-table",
				"ghidra-aarch64-halfword-table"
			]),
			entry_size_bytes: z$1.int().min(1).nullable(),
			entry_count: z$1.int().min(0).nullable(),
			confidence: inferenceConfidenceSchema,
			evidence: z$1.array(inferenceEvidenceSchema).min(1)
		}).strict();
		jumpTableMappingSchema = z$1.object({
			case_value: z$1.int().nullable(),
			target_address: z$1.string().min(1),
			confidence: inferenceConfidenceSchema,
			evidence: z$1.array(inferenceEvidenceSchema).min(1)
		}).strict();
		jumpTableDefaultTargetSchema = z$1.strictObject({
			target_address: z$1.string().min(1),
			confidence: inferenceConfidenceSchema,
			evidence: z$1.array(inferenceEvidenceSchema).min(1)
		});
		inferredJumpTableSchema = z$1.object({
			dispatch_address: z$1.string().min(1),
			data_sources: z$1.array(jumpTableDataSourceSchema),
			mappings: z$1.array(jumpTableMappingSchema),
			default_targets: z$1.array(jumpTableDefaultTargetSchema),
			limitations: z$1.array(z$1.string())
		}).strict();
		availableNativeApiBoundarySchema = z$1.object({
			available: z$1.literal(true),
			provenance: z$1.string().min(1),
			signature_source: z$1.string().min(1),
			calling_convention: z$1.string().min(1),
			return_type: inferredReturnTypeSchema,
			parameters: z$1.array(inferredParameterTypeSchema),
			jump_tables: z$1.array(inferredJumpTableSchema),
			pseudocode: z$1.object({
				classification: z$1.literal("decompiler-generated-non-source"),
				compilable: z$1.literal(false)
			}).strict(),
			decompiler_artifacts: z$1.array(z$1.enum([
				"recovered-signature",
				"register-and-stack-variables",
				"compiler-generated-control-flow",
				"pointer-arithmetic",
				"pseudocode"
			])),
			limitations: z$1.array(z$1.string())
		}).strict();
		unavailableNativeApiBoundarySchema = z$1.object({
			available: z$1.literal(false),
			reason: z$1.string().min(1),
			residual_unknowns: z$1.array(z$1.string().min(1)).min(1)
		}).strict();
		nativeApiBoundarySchema = z$1.discriminatedUnion("available", [unavailableNativeApiBoundarySchema, availableNativeApiBoundarySchema]);
		nativeApiInspectionSubstepSchema = z$1.object({
			operation: z$1.enum([
				"analyze_function",
				"project_native_api_boundary",
				"preserve_residual_unknowns"
			]),
			status: z$1.enum(["completed", "unsupported"]),
			observations: z$1.array(z$1.string().min(1))
		}).strict();
		nativeApiInspectionResultSchema = z$1.object({
			procedure: z$1.object({
				address: z$1.string().min(1),
				name: z$1.string().min(1)
			}).strict(),
			boundary: nativeApiBoundarySchema,
			substeps: z$1.array(nativeApiInspectionSubstepSchema).length(3),
			unsupported_branches: z$1.array(z$1.string().min(1)),
			residual_unknowns: z$1.array(z$1.string().min(1))
		}).strict();
	})))();
}

//#endregion
//#region dist/domain/native/nativeValueFlow.js
var nativeVarnodeSchema, nativePcodeOperationSchema, nativePcodeDefUseSchema, nativePcodeEffectSchema, availableNativeValueFlowSchema, unavailableNativeValueFlowSchema, nativeValueFlowSchema, nativeValueFlowMetadataSchema;
function init_nativeValueFlow() {
	return (init_nativeValueFlow = __esmMin((() => {
		nativeVarnodeSchema = z$1.strictObject({
			kind: z$1.enum([
				"constant",
				"address",
				"register",
				"unique",
				"other"
			]),
			size_bytes: z$1.int().nonnegative(),
			location: z$1.string().nullable(),
			constant_hex: z$1.string().regex(/^[0-9a-f]+$/u).nullable()
		});
		nativePcodeOperationSchema = z$1.strictObject({
			id: z$1.string().min(1),
			address: z$1.string().min(1),
			sequence: z$1.int().nonnegative(),
			opcode: z$1.string().min(1),
			is_dead: z$1.boolean(),
			block_membership: z$1.enum([
				"member",
				"detached",
				"unavailable"
			]),
			inputs: z$1.array(nativeVarnodeSchema),
			output: nativeVarnodeSchema.nullable()
		});
		nativePcodeDefUseSchema = z$1.strictObject({
			definition: z$1.string().min(1),
			use: z$1.string().min(1),
			input_index: z$1.int().nonnegative()
		});
		nativePcodeEffectSchema = z$1.strictObject({
			operation: z$1.string().min(1),
			kind: z$1.enum([
				"memory_read",
				"memory_write",
				"conditional_branch",
				"indirect_branch",
				"direct_call",
				"indirect_call"
			]),
			operand_input: z$1.int().nonnegative().nullable(),
			value_input: z$1.int().nonnegative().nullable()
		});
		availableNativeValueFlowSchema = z$1.strictObject({
			available: z$1.literal(true),
			provenance: z$1.literal("ghidra-high-pcode"),
			operations: z$1.array(nativePcodeOperationSchema),
			def_use: z$1.array(nativePcodeDefUseSchema),
			effects: z$1.array(nativePcodeEffectSchema),
			parameters: z$1.array(z$1.strictObject({
				ordinal: z$1.int().nonnegative(),
				name: z$1.string(),
				data_type: z$1.string()
			})),
			parameter_uses: z$1.array(z$1.strictObject({
				ordinal: z$1.int().nonnegative(),
				use: z$1.string(),
				input_index: z$1.int().nonnegative()
			})),
			truncated: z$1.boolean(),
			omitted_operations_lower_bound: z$1.int().nonnegative(),
			known_omitted_inputs: z$1.int().nonnegative(),
			known_omitted_edges: z$1.int().nonnegative(),
			limitations: z$1.array(z$1.string().min(1))
		});
		unavailableNativeValueFlowSchema = z$1.strictObject({
			available: z$1.literal(false),
			reason: z$1.string().min(1),
			limitations: z$1.array(z$1.string().min(1))
		});
		nativeValueFlowSchema = z$1.discriminatedUnion("available", [availableNativeValueFlowSchema, unavailableNativeValueFlowSchema]);
		nativeValueFlowMetadataSchema = z$1.union([availableNativeValueFlowSchema.pick({
			available: true,
			truncated: true,
			omitted_operations_lower_bound: true,
			known_omitted_inputs: true,
			known_omitted_edges: true
		}).partial({
			omitted_operations_lower_bound: true,
			known_omitted_inputs: true,
			known_omitted_edges: true
		}).strip(), unavailableNativeValueFlowSchema.pick({
			available: true,
			reason: true
		}).extend({ reason: z$1.string() }).strip()]);
	})))();
}

//#endregion
//#region dist/domain/native/functionDossier.js
var functionInstructionWindowSchema, facetAvailabilitySchema, functionFacetAvailabilitySchema, functionDossierSchema, parseFunctionDossier;
function init_functionDossier() {
	return (init_functionDossier = __esmMin((() => {
		init_result();
		init_analysisErrorCore();
		init_procedureInfo();
		init_nativeString();
		init_nativeReference();
		init_swiftStringLiteral();
		init_nativeApiBoundary();
		init_nativeValueFlow();
		functionInstructionWindowSchema = z$1.object({
			procedure: procedureIdentitySchema,
			instructions: z$1.array(z$1.string()),
			limitations: z$1.array(z$1.string())
		}).strict();
		facetAvailabilitySchema = z$1.discriminatedUnion("available", [z$1.object({ available: z$1.literal(true) }).strict(), z$1.object({
			available: z$1.literal(false),
			reason: z$1.string().min(1)
		}).strict()]);
		functionFacetAvailabilitySchema = z$1.object({
			pseudocode: facetAvailabilitySchema.exactOptional(),
			assembly: facetAvailabilitySchema.exactOptional(),
			comments: facetAvailabilitySchema.exactOptional(),
			callers: facetAvailabilitySchema.exactOptional(),
			callees: facetAvailabilitySchema.exactOptional(),
			references: facetAvailabilitySchema.exactOptional(),
			strings_names: facetAvailabilitySchema.exactOptional(),
			cfg: facetAvailabilitySchema.exactOptional()
		}).strict();
		functionDossierSchema = z$1.object({
			procedure: procedureIdentitySchema.safeExtend({
				signature: z$1.string().nullable(),
				locals: z$1.array(localVariableSchema)
			}),
			pseudocode: z$1.string(),
			assembly: z$1.array(z$1.string()),
			comments: z$1.array(z$1.object({
				address: z$1.string(),
				kind: z$1.enum(["comment", "inline"]),
				text: z$1.string()
			}).strict()),
			callers: z$1.array(procedureIdentitySchema),
			callees: z$1.array(procedureIdentitySchema),
			incoming_references: z$1.array(referenceEdgeSchema),
			outgoing_references: z$1.array(referenceEdgeSchema),
			unresolved_calls: z$1.array(unresolvedCallSchema).exactOptional(),
			referenced_strings: z$1.array(analysisStringSchema.extend({ source_address: z$1.string() })),
			referenced_names: z$1.array(z$1.object({
				address: z$1.string(),
				value: z$1.string(),
				source_address: z$1.string()
			}).strict()),
			swift_string_literals: z$1.array(swiftStringLiteralSchema).exactOptional().describe("Swift String literals decoded from constant register values. Absent when the provider does not decode them for this target."),
			swift_string_literal_omissions: z$1.array(swiftStringLiteralOmissionSchema).exactOptional().describe("Literal candidates omitted for capacity or unresolved control flow. Present exactly when swift_string_literals is present; empty when all examined use sites were classified."),
			basic_blocks: z$1.array(z$1.object({
				start: z$1.string(),
				end: z$1.string(),
				successors: z$1.array(z$1.string())
			}).strict()),
			native_api: nativeApiBoundarySchema.nullable(),
			native_value_flow: nativeValueFlowSchema.nullable(),
			facet_availability: functionFacetAvailabilitySchema.exactOptional(),
			limitations: z$1.array(z$1.string())
		}).strict();
		parseFunctionDossier = (value) => {
			const parsed = functionDossierSchema.safeParse(value);
			return parsed.success ? ok(parsed.data) : err(new AnalysisOutputError("analyze_function", "provider output did not match the dossier contract", { cause: parsed.error }));
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeProviderOutput.js
var invalidNativeOutput;
function init_nativeProviderOutput() {
	return (init_nativeProviderOutput = __esmMin((() => {
		init_result();
		init_analysisErrorCore();
		invalidNativeOutput = (operation, expected, cause) => err(new AnalysisOutputError(operation, `Provider returned an invalid ${expected}`, { cause }));
	})))();
}

//#endregion
//#region dist/domain/native/nativeInventory.js
var addressedValueSchema, nativeInventoryRowsSchemas, NATIVE_INVENTORY_OPERATIONS, nativeInventoryOperationSchema, isNativeInventoryOperation, analysisBookmarkSchema, parseNativeInventoryCount;
function init_nativeInventory() {
	return (init_nativeInventory = __esmMin((() => {
		init_nativeSymbol();
		init_nativeString();
		init_result();
		init_analysisErrorCore();
		init_nativeProviderOutput();
		addressedValueSchema = z$1.object({
			address: z$1.string(),
			value: z$1.string(),
			symbol: nativeSymbolMetadataSchema.exactOptional(),
			objc_class_label: z$1.literal("hopper_legacy_class_object").exactOptional(),
			procedure: z$1.object({
				external: z$1.boolean(),
				thunk: z$1.boolean(),
				thunk_target: z$1.string().nullable()
			}).exactOptional(),
			string: z$1.object({
				encoding: z$1.string(),
				termination: z$1.enum(["missing", "present_or_not_required"]),
				byte_length: z$1.number().int().min(0)
			}).exactOptional()
		});
		nativeInventoryRowsSchemas = {
			names: z$1.array(addressedValueSchema),
			strings: z$1.array(analysisStringSchema)
		};
		NATIVE_INVENTORY_OPERATIONS = [
			"list_procedures",
			"search_procedures",
			"list_strings",
			"search_strings",
			"list_names"
		];
		nativeInventoryOperationSchema = z$1.enum(NATIVE_INVENTORY_OPERATIONS);
		isNativeInventoryOperation = (operation) => NATIVE_INVENTORY_OPERATIONS.some((supported) => supported === operation);
		analysisBookmarkSchema = z$1.strictObject({
			address: z$1.string(),
			name: z$1.string().nullable()
		});
		parseNativeInventoryCount = (value, operation) => {
			const schema = operation === "list_procedures" ? nativeInventoryRowsSchemas.names : nativeInventoryRowsSchemas.strings;
			const parsed = schema.safeParse(value);
			return parsed.success ? ok(parsed.data.length) : invalidNativeOutput(operation, "inventory rows", parsed.error);
		};
	})))();
}

//#endregion
//#region dist/cliCommandNames.js
var CLI_COMMANDS, CLI_COMMAND_NAMES;
function init_cliCommandNames() {
	return (init_cliCommandNames = __esmMin((() => {
		CLI_COMMANDS = Object.freeze({
			inspectPacketFields: "inspect-packet-fields",
			inspectPacketCapture: "inspect-packet-capture",
			inspectSignalDecoders: "inspect-signal-decoders",
			decodeSignalRecording: "decode-signal-recording",
			matchNativeFunctions: "match-native-functions",
			compareWasmInterfaces: "compare-wasm-interfaces",
			inspectWasmArtifact: "inspect-wasm-artifact",
			inspectApkSignature: "inspect-apk-signature",
			inspectSqliteDatabase: "inspect-sqlite-database",
			inspectEvmInterface: "inspect-evm-interface",
			inspectWebNetworkCapture: "inspect-web-network-capture",
			observeWebExecution: "observe-web-execution",
			inspectWebEventListeners: "inspect-web-event-listeners",
			traceWebSourceLocation: "trace-web-source-location",
			traceWebModuleImports: "trace-web-module-imports",
			analyze: "analyze",
			inspect: "inspect",
			decompile: "decompile",
			decompileAll: "decompile-all",
			setup: "setup",
			doctor: "doctor",
			uninstall: "uninstall",
			update: "update",
			xrefs: "xrefs",
			trace: "trace",
			traceNativeUiAction: "trace-native-ui-action",
			inspectNativeDispatchMetadata: "inspect-native-dispatch-metadata",
			capabilities: "capabilities",
			providers: "providers",
			guidance: "guidance",
			guidedWorkflows: "guided-workflows",
			function: "function",
			annotateNativeFunction: "annotate-native-function",
			inspectNativeApi: "inspect-native-api",
			instructions: "instructions",
			search: "search",
			importReferenceSource: "import-reference-source",
			inspectArtifact: "inspect-artifact",
			extractArtifact: "extract-artifact",
			compareArtifacts: "compare-artifacts",
			decodeInterfaceBuilder: "decode-interface-builder",
			inspectKeyedArchive: "inspect-keyed-archive",
			traceDylibResolution: "trace-dylib-resolution",
			inspectNativeDataType: "inspect-native-data-type",
			inspectNativeLoadImage: "inspect-native-load-image",
			readBytes: "read-bytes",
			searchBytes: "search-bytes",
			addressToFileOffset: "address-to-file-offset",
			traceNativeValues: "trace-native-values",
			inspectNativeInstruction: "inspect-native-instruction",
			resolveNativeCallTargets: "resolve-native-call-targets",
			inspectAssetCatalog: "inspect-asset-catalog",
			inspectManagedArtifact: "inspect-managed-artifact",
			inspectRecordedCrash: "inspect-recorded-crash",
			inspectByteEntropy: "inspect-byte-entropy",
			inspectBinaryLayout: "inspect-binary-layout",
			listCutterSessions: "list-cutter-sessions",
			cutterCommand: "cutter-command",
			inspectWithObjdump: "inspect-with-objdump",
			listObjdumpArchitectures: "list-objdump-architectures",
			executeRizinCommand: "execute-rizin-command",
			debugWithGdb: "debug-with-gdb",
			debugWithRizin: "debug-with-rizin",
			inspectDesktopApplication: "inspect-desktop-application",
			inspectGoBinary: "inspect-go-binary",
			inspectIl2cppMetadata: "inspect-il2cpp-metadata",
			inspectModelArtifact: "inspect-model-artifact",
			inspectGpuCodeObjects: "inspect-gpu-code-objects",
			inspectRustBinary: "inspect-rust-binary",
			inspectPythonPyc: "inspect-python-pyc",
			inspectErlangBeam: "inspect-erlang-beam",
			inspectPeResources: "inspect-pe-resources",
			inspectPeCertificates: "inspect-pe-certificates",
			inspectPeImports: "inspect-pe-imports",
			inspectNativeExports: "inspect-native-exports",
			inspectDevicetree: "inspect-devicetree",
			inspectElfNotes: "inspect-elf-notes",
			inspectAppleIps: "inspect-apple-ips",
			inspectKernelModule: "inspect-kernel-module",
			inspectPeLoadConfig: "inspect-pe-load-config",
			inspectAnalysisView: "inspect-analysis-view",
			listFridaDevices: "list-frida-devices",
			listFridaProcesses: "list-frida-processes",
			instrumentWithFrida: "instrument-with-frida",
			inspectEvidenceBundle: "inspect-evidence-bundle",
			inspectFirmwareRegions: "inspect-firmware-regions",
			extractFirmware: "extract-firmware",
			inspectAndroidPackage: "inspect-android-package",
			inspectPcapClient: "inspect-pcap-client",
			inspectPcapCapture: "inspect-pcap-capture",
			identifyFlutterBuild: "identify-flutter-build",
			inspectDartAot: "inspect-dart-aot",
			inspectApktoolClient: "inspect-apktool-client",
			decodeAndroidResources: "decode-android-resources",
			inspectAdbClient: "inspect-adb-client",
			listAdbDevices: "list-adb-devices",
			inspectAdbDevice: "inspect-adb-device",
			listAdbPackages: "list-adb-packages",
			pullAdbPackage: "pull-adb-package",
			readAdbLogcat: "read-adb-logcat",
			inspectAdbPackage: "inspect-adb-package",
			pullAdbFile: "pull-adb-file",
			pushAdbFile: "push-adb-file",
			captureAdbScreen: "capture-adb-screen",
			listAdbProcesses: "list-adb-processes",
			listAdbDirectory: "list-adb-directory",
			listAdbFeatures: "list-adb-features",
			listAdbServices: "list-adb-services",
			inspectAdbDisplay: "inspect-adb-display",
			inspectAdbWindow: "inspect-adb-window",
			readAdbSetting: "read-adb-setting",
			collectAdbBugreport: "collect-adb-bugreport",
			resolveAdbPackages: "resolve-adb-packages",
			installAdbPackage: "install-adb-package",
			uninstallAdbPackage: "uninstall-adb-package",
			startAdbApp: "start-adb-app",
			startAdbActivity: "start-adb-activity",
			stopAdbApp: "stop-adb-app",
			searchAndroidClasses: "search-android-classes",
			inspectAndroidClass: "inspect-android-class",
			inspectAndroidMethod: "inspect-android-method",
			inspectAndroidJniBindings: "inspect-android-jni-bindings",
			traceAndroidReferences: "trace-android-references",
			inspectJebClient: "inspect-jeb-client",
			openJebProject: "open-jeb-project",
			listJebUnits: "list-jeb-units",
			decompileJebItem: "decompile-jeb-item",
			inspectManagedMembers: "inspect-managed-members",
			inspectManagedNativeBoundaries: "inspect-managed-native-boundaries",
			compareManagedMembers: "compare-managed-members",
			verifyManagedNativeBoundaries: "verify-managed-native-boundaries",
			importManagedReconstruction: "import-managed-reconstruction",
			projectManagedApplicationGraph: "project-managed-application-graph",
			observeNativeUi: "observe-native-ui",
			observeNativeCalls: "observe-native-calls",
			captureNativeUiScenario: "capture-native-ui-scenario",
			inspectMacho: "inspect-macho",
			inspectSignature: "inspect-signature",
			listArchitectures: "list-architectures",
			inspectPlist: "inspect-plist",
			demangleSwift: "demangle-swift",
			evidenceImport: "evidence-import",
			evidenceExport: "evidence-export",
			environmentServe: "environment-serve",
			environmentExport: "environment-export",
			environmentCompare: "environment-compare",
			environmentBuild: "environment-build",
			compare: "compare",
			captureProcess: "capture-process",
			compareProcessCaptures: "compare-process-captures",
			listBrowserTargets: "list-browser-targets",
			inspectWebPage: "inspect-web-page",
			analyzeWebBundle: "analyze-web-bundle",
			exportWebScripts: "export-web-scripts",
			recoverJavaScriptSources: "recover-javascript-sources",
			observeWebSession: "observe-web-session",
			discoverWebMcpTools: "discover-webmcp-tools",
			compareWebCaptures: "compare-web-captures",
			captureWebScreenshot: "capture-web-screenshot",
			compareWebScreenshots: "compare-web-screenshots",
			captureBrowserScenario: "capture-browser-scenario",
			validateBrowserScenario: "validate-browser-scenario",
			listElectronTargets: "list-electron-targets",
			inspectElectronPage: "inspect-electron-page",
			inspectElectronFuses: "inspect-electron-fuses",
			captureElectronScenario: "capture-electron-scenario",
			listJavaScriptRuntimeTargets: "list-javascript-runtime-targets",
			observeJavaScriptRuntime: "observe-javascript-runtime",
			analyzeJavaScriptApplication: "analyze-javascript-application",
			reconcileJavaScriptRuntime: "reconcile-javascript-runtime",
			traceApplicationFeature: "trace-application-feature",
			traceJavaScriptSemantics: "trace-javascript-semantics",
			compareApplicationVersions: "compare-application-versions",
			compareSourceToBundle: "compare-source-to-bundle",
			compareJavaScriptExportShapes: "compare-javascript-export-shapes",
			buildReconstructionObligationLedger: "build-reconstruction-obligation-ledger",
			evaluateReconstructionCoverage: "evaluate-reconstruction-coverage",
			projectAndroidApplicationGraph: "project-android-application-graph",
			projectAppleApplicationGraph: "project-apple-application-graph",
			projectHarmonyApplicationGraph: "project-harmony-application-graph"
		});
		CLI_COMMAND_NAMES = Object.freeze(Object.values(CLI_COMMANDS));
	})))();
}

//#endregion
//#region dist/domain/artifactFormatMetadata.js
var offset, uint32, godotPckMetadataSchema, godotPckEntryMetadataSchema, unityFsMetadataSchema, unityFsEntryMetadataSchema, pyInstallerMetadataSchema, pyInstallerEntryMetadataSchema, dotnetBundleEntryMetadataSchema, nodeSeaMetadataSchema, nodeSeaEntryMetadataSchema, hexRecordsMetadataSchema, hexRecordRegionMetadataSchema, fitMetadataSchema, fitImageMetadataSchema, fitImageDeclaration, nodeSeaEntryDeclaration, uint8, uint16, sha256Hex, byteRange, espAppDescriptorSchema, espBootloaderDescriptorSchema, espImageMetadataSchema, espImageSegmentMetadataSchema, espImageSegmentDeclaration, espImageSignatureBlockMetadataSchema, pyInstallerEntryDeclaration, uImageMetadataSchema, uImageEntryMetadataSchema, artifactFormatMetadataSchema;
function init_artifactFormatMetadata() {
	return (init_artifactFormatMetadata = __esmMin((() => {
		offset = z$1.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
		uint32 = z$1.number().int().min(0).max(4294967295);
		godotPckMetadataSchema = z$1.strictObject({
			kind: z$1.literal("godot-pck"),
			format_version: uint32,
			engine_major: uint32,
			engine_minor: uint32,
			engine_patch: uint32,
			pack_start: offset,
			pack_end: offset,
			embedded: z$1.boolean(),
			pack_flags: uint32,
			file_base: offset,
			directory_start: offset,
			declared_file_count: uint32,
			directory_status: z$1.enum([
				"available",
				"encrypted",
				"sparse-bundle"
			])
		});
		godotPckEntryMetadataSchema = z$1.strictObject({
			kind: z$1.literal("godot-pck-entry"),
			index: uint32,
			source_path: z$1.string(),
			declared_offset: offset,
			flags: uint32,
			md5_status: z$1.enum(["declared", "all-zero"])
		});
		unityFsMetadataSchema = z$1.strictObject({
			kind: z$1.literal("unityfs"),
			signature: z$1.string(),
			format_version: uint32,
			player_version: z$1.string(),
			engine_version: z$1.string(),
			declared_size: offset,
			flags: uint32,
			blocks_info_compressed_size: uint32,
			blocks_info_uncompressed_size: uint32,
			blocks_info_at_end: z$1.boolean(),
			data_start: offset.nullable(),
			block_count: uint32.nullable(),
			/** The 16-byte producer hash of the uncompressed block stream, as declared. */
			data_hash: z$1.string().nullable(),
			directory_status: z$1.enum([
				"available",
				"encrypted",
				"unsupported-compression",
				"unsupported-layout"
			])
		});
		unityFsEntryMetadataSchema = z$1.strictObject({
			kind: z$1.literal("unityfs-entry"),
			index: uint32,
			source_path: z$1.string(),
			declared_offset: offset,
			flags: uint32
		});
		pyInstallerMetadataSchema = z$1.strictObject({
			kind: z$1.literal("pyinstaller"),
			layout_version: z$1.enum(["2.0", "2.1"]),
			archive_start: offset,
			archive_size: offset,
			cookie_offset: offset,
			toc_offset: offset,
			toc_size: offset,
			entry_count: offset,
			runtime_option_count: offset,
			external_dependency_count: offset,
			python_version_raw: uint32,
			python_major: uint32.nullable(),
			python_minor: uint32.nullable(),
			python_library: z$1.string().nullable(),
			encryption_marker_present: z$1.boolean()
		});
		pyInstallerEntryMetadataSchema = z$1.strictObject({
			kind: z$1.literal("pyinstaller-entry"),
			container: z$1.enum(["carchive", "pyz"]),
			container_name: z$1.string().nullable(),
			index: offset,
			source_name: z$1.string(),
			type_code: z$1.union([z$1.string().length(1), uint32]),
			relative_offset: offset,
			directory_record_offset: offset.nullable(),
			directory_record_size: offset.nullable(),
			compression_flag: z$1.union([z$1.literal(0), z$1.literal(1)]),
			bytecode_header: z$1.enum([
				"not-bytecode",
				"unknown",
				"derived"
			]),
			bytecode_magic: z$1.string().regex(/^[0-9a-f]{8}$/u).nullable(),
			pyz_status: z$1.enum([
				"not-pyz",
				"decoded",
				"opaque"
			]),
			pyz_sha256: z$1.string().regex(/^[0-9a-f]{64}$/u).nullable(),
			pyz_python_magic: z$1.string().regex(/^[0-9a-f]{8}$/u).nullable(),
			pyz_python_version: z$1.string().nullable(),
			pyz_entry_count: offset.nullable(),
			encryption_source: z$1.literal("carchive-marker").nullable(),
			dependency_status: z$1.enum(["unresolved", "invalid-reference"]).exactOptional(),
			dependency_archive: z$1.string().nullable().exactOptional(),
			dependency_member: z$1.string().nullable().exactOptional()
		});
		dotnetBundleEntryMetadataSchema = z$1.strictObject({
			kind: z$1.literal("dotnet-bundle-entry"),
			major_version: uint32,
			minor_version: uint32,
			file_type: z$1.number().int().min(0).max(255)
		});
		nodeSeaMetadataSchema = z$1.strictObject({
			kind: z$1.literal("node-sea"),
			magic: z$1.literal(21223968),
			flags: uint32,
			disable_experimental_sea_warning: z$1.boolean(),
			use_snapshot: z$1.boolean(),
			use_code_cache: z$1.boolean(),
			include_assets: z$1.boolean(),
			include_exec_argv: z$1.boolean(),
			exec_argv_extension: z$1.enum([
				"none",
				"env",
				"cli"
			]),
			exec_argv: z$1.array(z$1.string()),
			code_path: z$1.string(),
			carrier: z$1.enum([
				"mach-o",
				"elf",
				"pe"
			]),
			blob_offset: offset,
			blob_length: offset,
			fuse_state: z$1.enum([
				"set",
				"unset",
				"absent",
				"conflicting"
			]),
			fuse_sentinel: z$1.string().nullable(),
			fuse_contradiction: z$1.string().nullable()
		});
		nodeSeaEntryMetadataSchema = z$1.strictObject({
			kind: z$1.literal("node-sea-entry"),
			role: z$1.enum([
				"main-script",
				"snapshot",
				"code-cache",
				"asset"
			]),
			source_path: z$1.string(),
			index: uint32
		});
		hexRecordsMetadataSchema = z$1.strictObject({
			kind: z$1.literal("hex-records"),
			encoding: z$1.enum(["intel-hex", "srec"]),
			variant: z$1.enum([
				"I8HEX",
				"I16HEX",
				"I32HEX",
				"S19",
				"S28",
				"S37",
				"mixed"
			]).nullable(),
			line_count: offset,
			record_count: offset,
			data_record_count: offset,
			data_bytes: offset,
			duplicate_bytes: offset,
			region_count: offset,
			lowest_address: uint32.nullable(),
			highest_address: uint32.nullable(),
			termination: z$1.enum(["present", "absent"]),
			start_address: uint32.nullable(),
			start_address_record: z$1.enum([
				"05",
				"S7",
				"S8",
				"S9"
			]).nullable(),
			start_segment_cs: uint32.nullable(),
			start_segment_ip: uint32.nullable(),
			header_hex: z$1.string().regex(/^(?:[0-9a-f]{2}){0,252}$/u).nullable(),
			header_text: z$1.string().nullable(),
			declared_data_record_count: uint32.nullable()
		});
		hexRecordRegionMetadataSchema = z$1.strictObject({
			kind: z$1.literal("hex-record-region"),
			start_address: uint32,
			end_address: uint32,
			length: offset,
			record_count: offset,
			first_line: offset,
			last_line: offset
		});
		fitMetadataSchema = z$1.strictObject({
			kind: z$1.literal("fit"),
			fdt_version: uint32,
			fdt_totalsize: offset,
			external_data_base: offset,
			description: z$1.string().nullable(),
			timestamp: uint32.nullable(),
			address_cells: uint32.nullable(),
			default_configuration: z$1.string().nullable(),
			configurations: z$1.array(z$1.strictObject({
				name: z$1.string(),
				description: z$1.string().nullable(),
				kernel: z$1.array(z$1.string()),
				firmware: z$1.array(z$1.string()),
				fdt: z$1.array(z$1.string()),
				ramdisk: z$1.array(z$1.string()),
				loadables: z$1.array(z$1.string()),
				signature_count: uint32,
				signatures_unreadable: uint32,
				unresolved_reference_count: uint32,
				signature_algorithms: z$1.array(z$1.string())
			}))
		});
		fitImageMetadataSchema = z$1.strictObject({
			kind: z$1.literal("fit-image"),
			index: uint32,
			name: z$1.string(),
			description: z$1.string().nullable(),
			type: z$1.string().nullable(),
			arch: z$1.string().nullable(),
			os: z$1.string().nullable(),
			compression: z$1.string().nullable(),
			load: z$1.string().nullable(),
			entry: z$1.string().nullable(),
			data_source: z$1.enum([
				"embedded",
				"data-offset",
				"data-position"
			]),
			declared_offset: uint32.nullable(),
			image_data: z$1.string().nullable(),
			/** Presence is independent of whether the declared algorithm is readable. */
			cipher_present: z$1.boolean(),
			cipher_algo: z$1.string().nullable(),
			unreadable_fields: z$1.array(z$1.enum([
				"description",
				"type",
				"arch",
				"os",
				"compression",
				"load",
				"entry",
				"cipher_algo"
			])),
			hash_algorithms: z$1.array(z$1.string()),
			hashes_verified: uint32,
			hashes_unverified: uint32,
			signature_count: uint32,
			signatures_unreadable: uint32,
			signature_algorithms: z$1.array(z$1.string())
		});
		fitImageDeclaration = (metadata) => ({
			type: metadata.type,
			arch: metadata.arch,
			os: metadata.os,
			compression: metadata.compression,
			load: metadata.load,
			entry: metadata.entry,
			image_data: metadata.image_data,
			cipher_present: metadata.cipher_present,
			cipher_algo: metadata.cipher_algo
		});
		nodeSeaEntryDeclaration = (metadata) => ({
			role: metadata.role,
			source_path: metadata.source_path
		});
		uint8 = z$1.number().int().min(0).max(255);
		uint16 = z$1.number().int().min(0).max(65535);
		sha256Hex = z$1.string().regex(/^[0-9a-f]{64}$/u);
		byteRange = z$1.strictObject({
			offset,
			length: offset
		});
		espAppDescriptorSchema = z$1.strictObject({
			kind: z$1.literal("app"),
			offset,
			/** Descriptor bytes the file holds, at most the 256 of `esp_app_desc_t`. */
			observed_length: z$1.int().min(4).max(256),
			secure_version: uint32.nullable(),
			version: z$1.string().nullable(),
			project_name: z$1.string().nullable(),
			time: z$1.string().nullable(),
			date: z$1.string().nullable(),
			idf_ver: z$1.string().nullable(),
			app_elf_sha256: sha256Hex.nullable(),
			min_efuse_blk_rev_full: uint16.nullable(),
			max_efuse_blk_rev_full: uint16.nullable(),
			/**
			* ESP-IDF's value: the MMU page size as a base-2 logarithm (16 is 64 KiB);
			* 0 in images built before ESP-IDF v5.4.
			*/
			mmu_page_size: uint8.nullable(),
			/**
			* The byte ESP-IDF v6.1 names `spi_flash_mode`, as stored; REA does not
			* interpret it. Releases that reserve this byte leave it zero.
			*/
			spi_flash_mode: uint8.nullable()
		});
		espBootloaderDescriptorSchema = z$1.strictObject({
			kind: z$1.literal("bootloader"),
			offset,
			secure_version: uint8,
			version: uint32,
			idf_ver: z$1.string().nullable(),
			date_time: z$1.string().nullable()
		});
		espImageMetadataSchema = z$1.strictObject({
			kind: z$1.literal("esp-image"),
			/** `esp_image_header_t` fields, as ESP-IDF names them. */
			header: z$1.strictObject({
				segment_count: uint8,
				spi_mode: uint8,
				spi_speed: uint8,
				spi_size: uint8,
				entry_addr: uint32,
				wp_pin: uint8,
				spi_pin_drv: z$1.string().regex(/^[0-9a-f]{6}$/u),
				chip_id: uint16,
				min_chip_rev: uint8,
				min_chip_rev_full: uint16,
				max_chip_rev_full: uint16,
				reserved: z$1.string().regex(/^[0-9a-f]{8}$/u),
				hash_appended: z$1.boolean()
			}),
			/** Derived from `chip_id` through the cited table; null for unknown IDs. */
			chip: z$1.strictObject({
				target: z$1.string(),
				isa: z$1.enum(["xtensa", "riscv"]),
				source: z$1.string()
			}).nullable(),
			checksum: z$1.strictObject({
				offset: offset.nullable(),
				stored: uint8.nullable(),
				computed: uint8.nullable(),
				status: z$1.enum([
					"valid",
					"invalid",
					"unavailable"
				])
			}),
			/** The SHA-256 the header's `hash_appended` adds after the checksum. */
			appended_sha256: z$1.strictObject({
				offset: offset.nullable(),
				stored: sha256Hex.nullable(),
				computed: sha256Hex.nullable(),
				status: z$1.enum([
					"valid",
					"invalid",
					"unavailable",
					"not-appended"
				])
			}),
			/** End of the checksum block and any digest; null when truncated before it. */
			image_end: offset.nullable(),
			signature_sector_offset: offset.nullable(),
			/** Bytes after the image that no padding, signature or erased flash describes. */
			undescribed_trailing: z$1.array(byteRange),
			/** Its kind classifies the image as an app or a bootloader. */
			descriptor: z$1.discriminatedUnion("kind", [espAppDescriptorSchema, espBootloaderDescriptorSchema]).nullable()
		});
		espImageSegmentMetadataSchema = z$1.strictObject({
			kind: z$1.literal("esp-image-segment"),
			index: uint8,
			load_addr: uint32,
			data_len: uint32,
			header_offset: offset,
			/** ESP-IDF's cold-boot `should_map` and `should_load`; derived. */
			classification: z$1.enum([
				"mapped",
				"loaded",
				"not-loaded",
				"unknown"
			])
		});
		espImageSegmentDeclaration = (metadata) => ({
			load_addr: metadata.load_addr,
			data_len: metadata.data_len
		});
		espImageSignatureBlockMetadataSchema = z$1.strictObject({
			kind: z$1.literal("esp-image-signature-block"),
			/** Slot in the signature sector, 0 to 2. */
			index: uint8,
			version: uint8,
			scheme: z$1.enum(["rsa", "ecdsa"]).nullable(),
			/** Third block byte for ECDSA: 0 selects SHA-256, 1 SHA-384. */
			sha_version: uint8.nullable(),
			curve_id: uint8.nullable(),
			digest_algorithm: z$1.enum(["sha256", "sha384"]).nullable(),
			image_digest: z$1.string().regex(/^(?:[0-9a-f]{64}|[0-9a-f]{96})$/u).nullable(),
			/** Whether `image_digest` equals the digest of the bytes before the sector. */
			image_digest_matches: z$1.boolean().nullable(),
			/** SHA-256 of the block's public key, the value eFuse key digests hold. */
			public_key_sha256: sha256Hex.nullable(),
			/** REA checks no key, signature or eFuse. */
			signature_status: z$1.literal("unverified")
		});
		pyInstallerEntryDeclaration = (metadata) => ({
			container: metadata.container,
			container_name: metadata.container_name,
			source_name: metadata.source_name,
			type_code: metadata.type_code
		});
		uImageMetadataSchema = z$1.strictObject({
			kind: z$1.literal("uimage"),
			magic: z$1.literal(654645590),
			timestamp: uint32,
			timestamp_iso: z$1.string(),
			payload_size: uint32,
			load_address: uint32,
			entry_point: uint32,
			header_crc32: uint32,
			data_crc32: uint32,
			crc_verified: z$1.literal(true),
			os: z$1.number().int().min(0).max(255),
			os_name: z$1.string(),
			arch: z$1.number().int().min(0).max(255),
			arch_name: z$1.string(),
			type: z$1.number().int().min(0).max(255),
			type_name: z$1.string(),
			compression: z$1.number().int().min(0).max(255),
			compression_name: z$1.string(),
			name: z$1.string().nullable(),
			name_bytes_hex: z$1.string().regex(/^[0-9a-f]{64}$/u),
			sub_image_count: uint32
		});
		uImageEntryMetadataSchema = z$1.strictObject({
			kind: z$1.literal("uimage-entry"),
			role: z$1.enum(["payload", "sub-image"]),
			index: uint32
		});
		artifactFormatMetadataSchema = z$1.discriminatedUnion("kind", [
			godotPckMetadataSchema,
			godotPckEntryMetadataSchema,
			unityFsMetadataSchema,
			unityFsEntryMetadataSchema,
			pyInstallerMetadataSchema,
			pyInstallerEntryMetadataSchema,
			dotnetBundleEntryMetadataSchema,
			nodeSeaMetadataSchema,
			nodeSeaEntryMetadataSchema,
			hexRecordsMetadataSchema,
			hexRecordRegionMetadataSchema,
			uImageMetadataSchema,
			uImageEntryMetadataSchema,
			espImageMetadataSchema,
			espImageSegmentMetadataSchema,
			espImageSignatureBlockMetadataSchema,
			fitMetadataSchema,
			fitImageMetadataSchema
		]);
	})))();
}

//#endregion
//#region dist/domain/artifactGraph.js
var artifactTraversalOmissionKindSchema, sha256Schema, artifactIdSchema$1, occurrenceIdSchema, edgeIdSchema, manifestIdSchema, extractionIdSchema, contradictionIdSchema, boundedRelativePathSchema, artifactKindSchema, artifactFormatSchema, artifactContentFormatSchema, artifactByteRangeSchema, artifactCommandSchema, artifactNodeSchema, artifactOccurrenceSchema, integrityContradictionBaseSchema, integrityContradictionSchema, artifactEdgeSchema, artifactGraphManifestSchema, artifactInventoryCoverageSchema, artifactInventoryResultSchema, extractedArtifactSchema, artifactExtractionManifestSchema, artifactExtractionResultSchema;
function init_artifactGraph() {
	return (init_artifactGraph = __esmMin((() => {
		init_artifactIntegrity();
		init_artifactFormatMetadata();
		init_digests();
		artifactTraversalOmissionKindSchema = z$1.enum([
			"fifo",
			"socket",
			"block-device",
			"character-device",
			"unsupported",
			"directory-descendants"
		]);
		sha256Schema = z$1.string().regex(/^[a-f0-9]{64}$/u);
		artifactIdSchema$1 = prefixedDigestSchema("art");
		occurrenceIdSchema = prefixedDigestSchema("occ");
		edgeIdSchema = prefixedDigestSchema("edge");
		manifestIdSchema = prefixedDigestSchema("agm");
		extractionIdSchema = prefixedDigestSchema("aex");
		contradictionIdSchema = prefixedDigestSchema("ic");
		boundedRelativePathSchema = z$1.string().min(1).refine((path) => !path.startsWith("/") && path.split("/").every((part) => part !== "" && part !== ".."), "Expected a normalized relative POSIX path without traversal");
		artifactKindSchema = z$1.enum([
			"container",
			"executable",
			"dynamic-library",
			"framework",
			"native-addon",
			"javascript",
			"source-map",
			"plist",
			"entitlements",
			"resource",
			"universal-slice",
			"package-metadata",
			"unknown"
		]);
		artifactFormatSchema = z$1.enum([
			"dotnet-bundle",
			"dmg",
			"zip",
			"pkg",
			"asar",
			"godot-pck",
			"unityfs",
			"uimage",
			"javascript-bundle",
			"source-map",
			"mach-o-universal",
			"mach-o",
			"elf",
			"pe",
			"dos-mz",
			"dos-com",
			"raw-binary",
			"gamecube-dol",
			"hopper",
			"analysis-database",
			"ipa",
			"apk",
			"msix",
			"appx",
			"hap",
			"hsp",
			"app-pack",
			"plist",
			"entitlements",
			"directory",
			"file",
			"pyinstaller",
			"node-sea",
			"intel-hex",
			"srec",
			"esp-image",
			"fit",
			"unknown"
		]);
		artifactContentFormatSchema = artifactFormatSchema.extract([
			"zip",
			"godot-pck",
			"unityfs",
			"uimage",
			"intel-hex",
			"srec",
			"esp-image",
			"fit",
			"mach-o-universal",
			"mach-o",
			"elf",
			"pe",
			"dos-mz",
			"plist",
			"directory",
			"file",
			"unknown"
		]);
		artifactByteRangeSchema = z$1.object({
			offset: z$1.int().min(0),
			length: z$1.int().min(0)
		});
		artifactCommandSchema = z$1.object({
			tool: z$1.string().min(1),
			arguments: z$1.array(z$1.string()),
			tool_version: z$1.string().nullable(),
			executable_sha256: sha256Schema.nullable(),
			exit_code: z$1.int().nullable(),
			effects: z$1.array(z$1.enum([
				"read",
				"write",
				"mount"
			]))
		});
		artifactNodeSchema = z$1.object({
			artifact_id: artifactIdSchema$1,
			format: artifactContentFormatSchema,
			sha256: sha256Schema,
			size: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER),
			media_type: z$1.string().min(1).nullable(),
			architecture: z$1.string().min(1).nullable(),
			content_state: z$1.enum([
				"materialized",
				"embedded",
				"virtual"
			]),
			limitations: z$1.array(z$1.string())
		});
		artifactOccurrenceSchema = z$1.object({
			occurrence_id: occurrenceIdSchema,
			artifact_id: artifactIdSchema$1.nullable(),
			parent_occurrence_id: occurrenceIdSchema.nullable(),
			logical_path: boundedRelativePathSchema,
			entry_kind: z$1.enum([
				"file",
				"directory",
				"symlink",
				"slice",
				"metadata"
			]),
			artifact_kind: artifactKindSchema,
			artifact_format: artifactFormatSchema,
			declared_size: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER).nullable(),
			compressed_size: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER).nullable(),
			executable: z$1.boolean(),
			encrypted: z$1.boolean(),
			/** Reader-observed ASAR storage; omission leaves historical storage unknown. */
			unpacked: z$1.boolean().exactOptional(),
			hash_status: z$1.enum([
				"verified",
				"mismatched",
				"not-hashed",
				"unavailable"
			]),
			source_location: artifactByteRangeSchema.nullable(),
			/** Exact reader-source path or opaque key, including an observed empty key. */
			source_path: z$1.string().exactOptional(),
			declared_integrity: artifactIntegrityClaimSchema.exactOptional(),
			format_metadata: artifactFormatMetadataSchema.exactOptional(),
			limitations: z$1.array(z$1.string())
		});
		integrityContradictionBaseSchema = z$1.object({
			contradiction_id: contradictionIdSchema,
			occurrence_id: occurrenceIdSchema,
			parent_artifact_id: artifactIdSchema$1,
			logical_path: boundedRelativePathSchema,
			entry_kind: z$1.enum(["file", "slice"]),
			unpacked: z$1.boolean(),
			trust: z$1.literal("observed-untrusted"),
			provenance: z$1.literal("container-integrity-metadata-versus-observed-bytes"),
			limitations: z$1.array(z$1.string()).min(1)
		});
		integrityContradictionSchema = z$1.union([integrityContradictionBaseSchema.extend(artifactSha256PairSchema.shape), integrityContradictionBaseSchema.extend(artifactMd5PairSchema.shape)]);
		artifactEdgeSchema = z$1.object({
			edge_id: edgeIdSchema,
			ordinal: z$1.int().min(0),
			parent_artifact_id: artifactIdSchema$1,
			relation: z$1.enum([
				"contains",
				"extracts",
				"slice-of",
				"embeds",
				"loads",
				"maps-source",
				"derived-from"
			]),
			occurrence_id: occurrenceIdSchema,
			producer: artifactCommandSchema.nullable()
		});
		artifactGraphManifestSchema = z$1.object({
			manifest_id: manifestIdSchema,
			root_artifact_id: artifactIdSchema$1,
			root_sha256: sha256Schema,
			root_format: artifactFormatSchema,
			graph_sha256: sha256Schema,
			node_count: z$1.int().min(1),
			occurrence_count: z$1.int().min(1),
			edge_count: z$1.int().min(0)
		});
		artifactInventoryCoverageSchema = z$1.strictObject({
			scope: z$1.enum(["root", "container-entries"]),
			status: z$1.enum(["complete", "unknown"])
		});
		artifactInventoryResultSchema = z$1.strictObject({
			manifest: artifactGraphManifestSchema,
			nodes: z$1.array(artifactNodeSchema),
			occurrences: z$1.array(artifactOccurrenceSchema),
			edges: z$1.array(artifactEdgeSchema),
			provenance: z$1.array(artifactCommandSchema),
			integrity_contradictions: z$1.array(integrityContradictionSchema),
			coverage: artifactInventoryCoverageSchema,
			limitations: z$1.array(z$1.string())
		});
		extractedArtifactSchema = z$1.object({
			artifact_id: artifactIdSchema$1,
			relative_path: boundedRelativePathSchema,
			sha256: sha256Schema,
			bytes_written: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER),
			created: z$1.boolean()
		});
		artifactExtractionManifestSchema = z$1.object({
			extraction_id: extractionIdSchema,
			source_manifest_id: manifestIdSchema,
			selected_occurrence_ids: z$1.array(occurrenceIdSchema),
			files_sha256: sha256Schema,
			output_root_alias: z$1.literal("$OUTPUT_ROOT")
		});
		artifactExtractionResultSchema = z$1.object({
			manifest: artifactGraphManifestSchema,
			extraction_manifest: artifactExtractionManifestSchema,
			output_root: z$1.string().min(1),
			artifacts: z$1.array(extractedArtifactSchema),
			containment_verified: z$1.boolean(),
			cleanup: z$1.object({
				attempted: z$1.boolean(),
				verified: z$1.boolean(),
				residual_paths: z$1.array(boundedRelativePathSchema)
			}),
			coverage: artifactInventoryCoverageSchema,
			provenance: z$1.array(artifactCommandSchema),
			integrity_contradictions: z$1.array(integrityContradictionSchema),
			limitations: z$1.array(z$1.string())
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptArtifactFiles.js
var javaScriptFileOccurrenceSchema, isJavaScriptSourcePath, javaScriptArtifactTextExclusion, javaScriptSemanticSourceExclusion;
function init_javascriptArtifactFiles() {
	return (init_javascriptArtifactFiles = __esmMin((() => {
		init_digests();
		javaScriptFileOccurrenceSchema = z$1.strictObject({
			container_sha256: digestSchema,
			path: z$1.string().min(1),
			sha256: digestSchema
		});
		isJavaScriptSourcePath = (path) => /\.(?:cjs|cts|mjs|mts|js|jsx|ts|tsx)$/iu.test(path);
		javaScriptArtifactTextExclusion = (file) => {
			if (file.text.included || file.text.reason === "not-applicable") return null;
			if (file.text.reason === "invalid-utf8" && file.kind !== "javascript") return null;
			return file.text.reason === "outside-analysis-scope" ? "Source was not analyzed because it is outside the caller-selected source_paths." : "Source bytes are not valid UTF-8; JavaScript semantics were not analyzed.";
		};
		javaScriptSemanticSourceExclusion = (file, parseStatus) => {
			if (file.kind !== "javascript") return null;
			return javaScriptArtifactTextExclusion(file) ?? (parseStatus === "failed" ? "JavaScript syntax could not be parsed; JavaScript semantics were not analyzed." : null);
		};
	})))();
}

//#endregion
//#region dist/domain/rawBinary.js
var BINARY_ARCHITECTURES, binaryArchitectureSchema, RAW_BINARY_ENTRY_POINT, rawBinaryEntryPointSchema, parseRawBinaryEntryPoint, validateRawBinaryLength, addressWidth, admitRawBinary, rawBinarySelectionError;
function init_rawBinary() {
	return (init_rawBinary = __esmMin((() => {
		init_result();
		BINARY_ARCHITECTURES = [
			"x86",
			"x86_64",
			"arm",
			"arm64",
			"6502",
			"m68k"
		];
		binaryArchitectureSchema = z$1.enum(BINARY_ARCHITECTURES);
		RAW_BINARY_ENTRY_POINT = /^0x[0-9A-Fa-f]{1,16}$/u;
		rawBinaryEntryPointSchema = z$1.string().regex(RAW_BINARY_ENTRY_POINT, { message: "entry_point must be a hexadecimal address of the form 0x…" });
		parseRawBinaryEntryPoint = (value) => {
			if (!RAW_BINARY_ENTRY_POINT.test(value)) return err("entry_point must be a hexadecimal address of the form 0x…");
			const parsed = BigInt(value);
			return ok({
				source: value,
				canonical: `0x${parsed.toString(16)}`,
				value: parsed
			});
		};
		validateRawBinaryLength = (length) => Number.isSafeInteger(length) && length >= 1 ? ok(null) : err("raw-binary requires at least one file byte");
		addressWidth = (architecture) => architecture === "6502" ? 65535n : architecture === "x86" || architecture === "arm" || architecture === "m68k" ? 4294967295n : 18446744073709551615n;
		admitRawBinary = (input) => {
			const architecture = binaryArchitectureSchema.safeParse(input.architecture);
			if (!architecture.success) return err({
				reason: "raw-binary format requires architecture (x86, x86_64, arm, arm64, 6502, or m68k)",
				constraint: "load_selection_rejected"
			});
			if (typeof input.entryPoint !== "string") return err({
				reason: "raw-binary format requires entry_point as a hexadecimal address of the form 0x…",
				constraint: "load_selection_rejected"
			});
			const entry = parseRawBinaryEntryPoint(input.entryPoint);
			if (!entry.ok) return err({
				reason: entry.error,
				constraint: "load_selection_rejected"
			});
			if ((architecture.data === "arm" || architecture.data === "arm64") && entry.value.value % 4n !== 0n) return err({
				reason: `raw-binary ${architecture.data} entry_point ${entry.value.canonical} must be 4-byte aligned`,
				constraint: "load_selection_rejected"
			});
			if (architecture.data === "m68k" && entry.value.value % 2n !== 0n) return err({
				reason: `raw-binary m68k entry_point ${entry.value.canonical} must be 2-byte aligned`,
				constraint: "load_selection_rejected"
			});
			const length = validateRawBinaryLength(input.fileBytes);
			if (!length.ok) return err({
				reason: length.error,
				constraint: "file_format_rejected"
			});
			const last = entry.value.value + BigInt(input.fileBytes) - 1n;
			const max = addressWidth(architecture.data);
			if (entry.value.value > max || last > max) return err({
				reason: `raw-binary mapping from ${entry.value.canonical} must fit in the ${architecture.data} address width`,
				constraint: "load_selection_rejected"
			});
			return ok({
				architecture: architecture.data,
				entryPoint: entry.value.canonical,
				entryPointSource: entry.value.source
			});
		};
		rawBinarySelectionError = (input) => {
			const hasArchitecture = input.architecture !== undefined;
			const hasEntry = input.entryPoint !== undefined;
			if (input.format === "gamecube-dol") {
				return hasArchitecture ? "format=gamecube-dol takes its architecture from the DOL header; omit architecture" : undefined;
			}
			if (input.format === "raw-binary") {
				if (!hasArchitecture || !hasEntry) return "format=raw-binary requires architecture and entry_point";
				return undefined;
			}
			if (hasArchitecture || hasEntry) return "architecture and entry_point apply only with format=raw-binary";
			return undefined;
		};
	})))();
}

//#endregion
//#region dist/domain/artifactInspection.js
var textSchema, evidenceIdSchema, artifactIdSchema, inspectionObservationSchema, inspectionHypothesisSchema, inspectionContradictionBaseSchema, inspectionContradictionSchema, nextProbeSchema, unexploredBranchSchema, artifactInspectionResultSchema, createArtifactInspection, parseInventoryEvidence, allObservations, observation, allHypotheses, contradictions, probesFor, fitProbes, DIRECTORY_MEMBER_FORMATS, directoryProbes, probesForFormat, allUnexploredBranches, branch, inspectionCoverage, artifactInspectionSources, readArtifactInspectionSources;
function init_artifactInspection() {
	return (init_artifactInspection = __esmMin((() => {
		init_evidenceValidation();
		init_result();
		init_immutableJson();
		init_artifactIntegrity();
		init_artifactGraph();
		init_canonicalDigest();
		init_javascriptArtifactFiles();
		init_rawBinary();
		init_canonicalOrdering();
		init_evidence();
		init_jsonValue();
		init_digests();
		textSchema = z$1.string().min(1);
		evidenceIdSchema = prefixedDigestSchema("ev");
		artifactIdSchema = prefixedDigestSchema("art");
		inspectionObservationSchema = z$1.strictObject({
			observation_id: prefixedDigestSchema("aio"),
			kind: z$1.enum(["root-manifest", "integrity"]),
			subject: textSchema,
			value: jsonValueSchema,
			evidence_id: evidenceIdSchema
		});
		inspectionHypothesisSchema = z$1.strictObject({
			hypothesis_id: prefixedDigestSchema("aih"),
			statement: textSchema,
			confidence: z$1.enum(["medium", "low"]),
			basis_evidence_ids: z$1.array(evidenceIdSchema).min(1),
			limitation: textSchema
		});
		inspectionContradictionBaseSchema = z$1.strictObject({
			contradiction_id: prefixedDigestSchema("aic"),
			statement: textSchema,
			occurrence_id: prefixedDigestSchema("occ"),
			evidence_id: evidenceIdSchema
		});
		inspectionContradictionSchema = z$1.union([inspectionContradictionBaseSchema.extend(artifactSha256PairSchema.shape), inspectionContradictionBaseSchema.extend(artifactMd5PairSchema.shape)]);
		nextProbeSchema = z$1.strictObject({
			operation: textSchema,
			rationale: textSchema,
			authority: z$1.enum([
				"artifact-bytes",
				"managed-static-analysis",
				"native-analysis-provider",
				"ast-static-analysis"
			])
		});
		unexploredBranchSchema = z$1.strictObject({
			branch_id: prefixedDigestSchema("aib"),
			reason: z$1.enum(["format-specific-analysis-required", "unknown-format"]),
			detail: textSchema,
			next_probe: nextProbeSchema.nullable(),
			evidence_id: evidenceIdSchema
		});
		artifactInspectionResultSchema = z$1.strictObject({
			inspection_id: prefixedDigestSchema("ai"),
			subject: z$1.strictObject({
				manifest_id: prefixedDigestSchema("agm"),
				root_artifact_id: artifactIdSchema,
				root_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u),
				root_format: textSchema
			}),
			substeps: z$1.array(z$1.strictObject({
				substep_id: prefixedDigestSchema("ais"),
				operation: z$1.literal("inventory_artifact"),
				status: z$1.literal("completed"),
				evidence_id: evidenceIdSchema,
				evidence: evidenceSchema.safeExtend({
					operation: z$1.literal("inventory_artifact"),
					normalized_result: artifactInventoryResultSchema
				})
			})).min(1),
			observations: z$1.array(inspectionObservationSchema),
			hypotheses: z$1.array(inspectionHypothesisSchema),
			contradictions: z$1.array(inspectionContradictionSchema),
			unexplored_branches: z$1.array(unexploredBranchSchema),
			next_probes: z$1.array(nextProbeSchema),
			coverage: z$1.strictObject({
				status: z$1.enum([
					"complete-within-substeps",
					"partial",
					"truncated"
				]),
				substeps_completed: z$1.int().min(1),
				observations_retained: z$1.int().min(0),
				observations_omitted: z$1.int().min(0),
				hypotheses_retained: z$1.int().min(0),
				hypotheses_omitted: z$1.int().min(0),
				unexplored_branches_retained: z$1.int().min(0),
				unexplored_branches_omitted: z$1.int().min(0),
				next_probes_retained: z$1.int().min(0),
				next_probes_omitted: z$1.int().min(0)
			}),
			evidence_links: z$1.array(evidenceIdSchema).min(1),
			limitations: z$1.array(textSchema)
		});
		createArtifactInspection = (inventoryInput) => {
			const inventoryEvidence = parseInventoryEvidence(inventoryInput);
			const inventory = artifactInventoryResultSchema.parse(inventoryEvidence.normalized_result);
			const observations = allObservations(inventory, inventoryEvidence.evidence_id);
			const hypotheses = allHypotheses(inventory, inventoryEvidence.evidence_id);
			const nextProbes = probesFor(inventory);
			const branches = allUnexploredBranches(inventory, inventoryEvidence.evidence_id, nextProbes);
			const retained = {
				observations,
				hypotheses,
				branches,
				probes: nextProbes
			};
			const omissions = {
				observations: 0,
				hypotheses: 0,
				branches: 0,
				probes: 0
			};
			const semantic = {
				subject: {
					manifest_id: inventory.manifest.manifest_id,
					root_artifact_id: inventory.manifest.root_artifact_id,
					root_sha256: inventory.manifest.root_sha256,
					root_format: inventory.manifest.root_format
				},
				substeps: [{
					substep_id: `ais_${digestCanonicalValue({
						operation: "inventory_artifact",
						evidence_id: inventoryEvidence.evidence_id
					}, "Artifact inspection")}`,
					operation: "inventory_artifact",
					status: "completed",
					evidence_id: inventoryEvidence.evidence_id,
					evidence: inventoryEvidence
				}],
				observations: retained.observations,
				hypotheses: retained.hypotheses,
				contradictions: contradictions(inventory, inventoryEvidence.evidence_id),
				unexplored_branches: retained.branches,
				next_probes: retained.probes,
				coverage: {
					status: inspectionCoverage(inventory, omissions),
					substeps_completed: 1,
					observations_retained: retained.observations.length,
					observations_omitted: omissions.observations,
					hypotheses_retained: retained.hypotheses.length,
					hypotheses_omitted: omissions.hypotheses,
					unexplored_branches_retained: retained.branches.length,
					unexplored_branches_omitted: omissions.branches,
					next_probes_retained: retained.probes.length,
					next_probes_omitted: omissions.probes
				},
				evidence_links: [inventoryEvidence.evidence_id],
				limitations: uniqueSorted$1([...inventory.limitations, "Inspection derives bounded static hypotheses and next probes; it does not execute the artifact or claim format-specific semantics."])
			};
			return artifactInspectionResultSchema.parse({
				...semantic,
				inspection_id: `ai_${digestCanonicalValue(semantic, "Artifact inspection")}`
			});
		};
		parseInventoryEvidence = (input) => {
			const evidence = parseEvidence(input);
			if (evidence.operation !== "inventory_artifact") throw new TypeError("Artifact inspection substep requires inventory_artifact Evidence");
			return evidence;
		};
		allObservations = (inventory, evidenceId) => [observation("root-manifest", inventory.manifest.root_artifact_id, inventory.manifest, evidenceId), ...inventory.integrity_contradictions.map((value) => observation("integrity", value.contradiction_id, value, evidenceId))];
		observation = (kind, subject, value, evidenceId) => {
			const semantic = {
				kind,
				subject,
				value: jsonValueSchema.parse(value),
				evidence_id: evidenceId
			};
			return {
				observation_id: `aio_${digestCanonicalValue(semantic, "Artifact inspection")}`,
				...semantic
			};
		};
		allHypotheses = (inventory, evidenceId) => {
			const statements = inventory.manifest.root_format === "pe" ? ["The PE artifact may contain managed CLI metadata or native code; inventory bytes alone do not distinguish them."] : ["asar", "javascript-bundle"].includes(inventory.manifest.root_format) ? ["The artifact may contain a recoverable JavaScript application graph."] : [];
			return statements.map((statement) => {
				const semantic = {
					statement,
					confidence: "low",
					basis_evidence_ids: [evidenceId],
					limitation: "Format classification proposes a bounded follow-up; it is not semantic proof."
				};
				return {
					hypothesis_id: `aih_${digestCanonicalValue(semantic, "Artifact inspection")}`,
					...semantic
				};
			});
		};
		contradictions = (inventory, evidenceId) => inventory.integrity_contradictions.map((value) => {
			const semantic = {
				statement: `Declared integrity for ${value.logical_path} contradicts observed bytes.`,
				occurrence_id: value.occurrence_id,
				...artifactIntegrityPairOf(value),
				evidence_id: evidenceId
			};
			return {
				contradiction_id: `aic_${digestCanonicalValue(semantic, "Artifact inspection")}`,
				...semantic
			};
		});
		probesFor = (inventory) => {
			const format = inventory.manifest.root_format;
			if (format === "node-sea") return inventory.occurrences.some((row) => row.format_metadata?.kind === "node-sea-entry" && row.format_metadata.role === "main-script" && isJavaScriptSourcePath(row.logical_path)) ? [{
				operation: "analyze_javascript_application",
				rationale: "Extract the SEA main script with extract_artifact, then analyze the extracted JavaScript application.",
				authority: "ast-static-analysis"
			}] : [];
			if (format === "intel-hex" || format === "srec") return inventory.occurrences.some((row) => row.format_metadata?.kind === "hex-record-region") ? [{
				operation: "open_binary",
				rationale: "Extract regions with extract_artifact, then open one with format raw-binary, a caller-chosen architecture, and entry_point set to the region start address (raw-binary maps file offset 0 at entry_point).",
				authority: "native-analysis-provider"
			}] : [];
			if (format === "fit") return fitProbes(inventory);
			return format === "directory" ? directoryProbes(inventory) : probesForFormat(format);
		};
		fitProbes = (inventory) => {
			const images = inventory.occurrences.flatMap((row) => row.format_metadata?.kind === "fit-image" && row.format_metadata.compression === "none" && row.format_metadata.cipher_present === false ? [{
				row,
				image: row.format_metadata
			}] : []);
			let rawProbe;
			for (const { row, image } of images) {
				if (row.declared_size === null) continue;
				if (image.entry !== null && image.entry !== image.load) continue;
				if (image.unreadable_fields.includes("entry")) continue;
				const admitted = admitRawBinary({
					architecture: image.arch,
					entryPoint: image.load,
					fileBytes: row.declared_size
				});
				if (!admitted.ok) continue;
				rawProbe = {
					operation: "open_binary",
					rationale: `Extract ${JSON.stringify(row.logical_path)} with extract_artifact, then open those uncompressed, unciphered bytes with format raw-binary, architecture ${admitted.value.architecture} and entry_point ${admitted.value.entryPoint}. This maps offset 0 and seeds analysis at that address; the declared entry is absent or equal to load.`,
					authority: "native-analysis-provider"
				};
				break;
			}
			return [...images.some(({ image }) => image.type === "flat_dt") ? [{
				operation: "inspect_devicetree",
				rationale: "Extract images with extract_artifact, then inspect uncompressed, unciphered flat_dt images with inspect_devicetree.",
				authority: "artifact-bytes"
			}] : [], ...rawProbe === undefined ? [] : [rawProbe]];
		};
		DIRECTORY_MEMBER_FORMATS = [
			"asar",
			"javascript-bundle",
			"mach-o-universal",
			"mach-o",
			"elf",
			"pe",
			"plist"
		];
		directoryProbes = (inventory) => {
			const present = new Set(inventory.occurrences.filter(({ entry_kind, artifact_format }) => entry_kind !== "symlink" || artifact_format !== "javascript-bundle").map(({ artifact_format }) => artifact_format));
			const members = DIRECTORY_MEMBER_FORMATS.filter((memberFormat) => present.has(memberFormat));
			const probes = members.flatMap(probesForFormat);
			return probes.filter((probe, index) => probes.findIndex(({ operation }) => operation === probe.operation) === index);
		};
		probesForFormat = (format) => {
			if (format === "dotnet-bundle") return [{
				operation: "extract_artifact",
				rationale: "Extract members into a fresh owned directory, then inspect candidate files separately; bundle declarations do not establish their format.",
				authority: "artifact-bytes"
			}];
			if (["asar", "javascript-bundle"].includes(format)) return [{
				operation: "analyze_javascript_application",
				rationale: "Recover bounded JavaScript modules, source maps, Electron boundaries, and application relationships.",
				authority: "ast-static-analysis"
			}];
			if (format === "pe") return [{
				operation: "inspect_managed_artifact",
				rationale: "Check execution-free CLI metadata before choosing a deep native provider.",
				authority: "managed-static-analysis"
			}, {
				operation: "open_binary",
				rationale: "Open as native code only when managed inspection reports a native or mixed boundary.",
				authority: "native-analysis-provider"
			}];
			if ([
				"mach-o",
				"mach-o-universal",
				"elf"
			].includes(format)) return [{
				operation: "open_binary",
				rationale: "Bind one deep native provider before function-level analysis.",
				authority: "native-analysis-provider"
			}];
			if (format === "plist") return [{
				operation: "inspect_plist",
				rationale: "Parse property-list values without executing the artifact.",
				authority: "artifact-bytes"
			}];
			return [];
		};
		allUnexploredBranches = (inventory, evidenceId, nextProbes) => {
			const branches = [];
			branches.push(...nextProbes.map((probe) => branch("format-specific-analysis-required", `${probe.operation} was not run by provider-neutral artifact inspection.`, probe, evidenceId)));
			if (inventory.manifest.root_format === "unknown") branches.push(branch("unknown-format", "Artifact bytes did not match an admitted format classifier.", null, evidenceId));
			return branches;
		};
		branch = (reason, detail, nextProbe, evidenceId) => {
			const semantic = {
				reason,
				detail,
				next_probe: nextProbe,
				evidence_id: evidenceId
			};
			return {
				branch_id: `aib_${digestCanonicalValue(semantic, "Artifact inspection")}`,
				...semantic
			};
		};
		inspectionCoverage = (inventory, omissions) => {
			if (Object.values(omissions).some((count) => count > 0)) return "truncated";
			if (inventory.coverage.status !== "complete") return "partial";
			return "complete-within-substeps";
		};
		artifactInspectionSources = (inspection) => {
			const substeps = immutableJsonSnapshotMember(inspection, "substeps");
			return Object.freeze(inspection.substeps.map((step, index) => {
				const ownedStep = immutableJsonSnapshotMember(substeps, String(index));
				immutableJsonSnapshotMember(ownedStep, "evidence");
				return step.evidence;
			}));
		};
		readArtifactInspectionSources = (result) => {
			const parsed = readEvidencePayload(artifactInspectionResultSchema, result);
			if (!parsed.ok) return parsed;
			const inspection = canBorrowParsedJsonSnapshot(result, parsed.value) ? result : parsed.value;
			return ok(artifactInspectionSources(inspection));
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeCallGraph.js
var nativeCallGraphNodeSchema, nativeCallGraphSchema;
function init_nativeCallGraph() {
	return (init_nativeCallGraph = __esmMin((() => {
		init_errorSchemas();
		init_relationshipCoverage();
		nativeCallGraphNodeSchema = z$1.discriminatedUnion("status", [z$1.object({
			address: z$1.string(),
			status: z$1.literal("ok"),
			calls: z$1.array(z$1.string()),
			relationship_coverage: relationshipCoverageSchema,
			limitations: z$1.array(z$1.string()).optional()
		}), z$1.object({
			address: z$1.string(),
			status: z$1.literal("error"),
			error: analysisErrorProjectionSchema
		})]);
		nativeCallGraphSchema = z$1.strictObject({
			graph: z$1.record(z$1.string(), z$1.array(nativeCallGraphNodeSchema)),
			limitations: z$1.array(z$1.string())
		});
	})))();
}

//#endregion
//#region dist/domain/native/nativeObservation.js
var containingProcedureResolutionSchema, parseContainingProcedureResolution, NATIVE_PRIMITIVE_OBSERVATION_OPERATIONS, NATIVE_OBSERVATION_OPERATIONS, nativeAddressListSchema, nativeObservationSourceSchemas, isNativeObservationOperation, parseRelatedAddresses;
function init_nativeObservation() {
	return (init_nativeObservation = __esmMin((() => {
		init_nativeProviderOutput();
		init_procedureInfo();
		init_analysisErrorCore();
		init_result();
		init_nativeCallGraph();
		containingProcedureResolutionSchema = z$1.discriminatedUnion("found", [z$1.object({
			query_address: z$1.string(),
			found: z$1.literal(true),
			procedure: procedureIdentitySchema
		}), z$1.object({
			query_address: z$1.string(),
			found: z$1.literal(false),
			procedure: z$1.null(),
			reason: z$1.enum(["outside_segments", "not_in_procedure"])
		})]);
		parseContainingProcedureResolution = (value) => {
			const parsed = containingProcedureResolutionSchema.safeParse(value);
			return parsed.success ? ok(parsed.data) : err(new AnalysisOutputError("resolve_containing_procedure", "expected a containing-procedure resolution", { cause: parsed.error }));
		};
		NATIVE_PRIMITIVE_OBSERVATION_OPERATIONS = [
			"procedure_address",
			"procedure_callees",
			"procedure_callers",
			"resolve_containing_procedure"
		];
		NATIVE_OBSERVATION_OPERATIONS = [...NATIVE_PRIMITIVE_OBSERVATION_OPERATIONS, "get_call_graph"];
		nativeAddressListSchema = z$1.array(z$1.string());
		nativeObservationSourceSchemas = {
			procedure_address: z$1.string(),
			procedure_callees: nativeAddressListSchema,
			procedure_callers: nativeAddressListSchema,
			resolve_containing_procedure: containingProcedureResolutionSchema,
			get_call_graph: nativeCallGraphSchema
		};
		isNativeObservationOperation = (operation) => NATIVE_OBSERVATION_OPERATIONS.some((supported) => supported === operation);
		parseRelatedAddresses = (value, relation, operation = relation === "callees" ? "procedure_callees" : "procedure_callers") => {
			const parsed = z$1.array(z$1.string()).safeParse(value);
			return parsed.success ? ok(parsed.data) : invalidNativeOutput(operation, `${relation} list`, parsed.error);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSourceCoordinates.js
var compareJavaScriptSourcePoints, javascriptSourceRangeContains, javascriptSourceRangeKey, sourcePointSchema, javascriptSourceRangeSchema;
function init_javascriptSourceCoordinates() {
	return (init_javascriptSourceCoordinates = __esmMin((() => {
		compareJavaScriptSourcePoints = (left, right) => left.line - right.line || left.column - right.column;
		javascriptSourceRangeContains = (outer, inner) => compareJavaScriptSourcePoints(outer.start, inner.start) <= 0 && compareJavaScriptSourcePoints(outer.end, inner.end) >= 0;
		javascriptSourceRangeKey = (range) => `${range.start.line}:${range.start.column}-${range.end.line}:${range.end.column}`;
		sourcePointSchema = z$1.strictObject({
			line: z$1.number().int().min(1),
			column: z$1.number().int().min(0)
		});
		javascriptSourceRangeSchema = z$1.strictObject({
			start: sourcePointSchema,
			end: sourcePointSchema
		}).superRefine((range, context) => {
			if (compareJavaScriptSourcePoints(range.end, range.start) < 0) context.addIssue({
				code: "custom",
				path: ["end"],
				message: "Source range end must not precede its start"
			});
		}).describe("One-based lines, zero-based UTF-16 columns; start inclusive, end exclusive.");
	})))();
}

//#endregion
//#region dist/domain/jsonStringByteLength.js
var jsonStringByteLength;
function init_jsonStringByteLength() {
	return (init_jsonStringByteLength = __esmMin((() => {
		jsonStringByteLength = (value, budget = Number.POSITIVE_INFINITY) => {
			let bytes = 2;
			for (let index = 0; index < value.length && bytes <= budget; index++) {
				const unit = value.charCodeAt(index);
				if (unit === 34 || unit === 92) bytes += 2;
				else if (unit < 32) bytes += unit === 8 || unit === 9 || unit === 10 || unit === 12 || unit === 13 ? 2 : 6;
				else if (unit < 128) bytes += 1;
				else if (unit < 2048) bytes += 2;
				else if (unit >= 55296 && unit <= 56319) {
					const next = value.charCodeAt(index + 1);
					if (next >= 56320 && next <= 57343) {
						bytes += 4;
						index++;
					} else bytes += 6;
				} else if (unit >= 56320 && unit <= 57343) bytes += 6;
				else bytes += 3;
			}
			return bytes;
		};
	})))();
}

//#endregion
//#region dist/domain/jsonValueByteLength.js
var jsonValueByteLength;
function init_jsonValueByteLength() {
	return (init_jsonValueByteLength = __esmMin((() => {
		init_jsonStringByteLength();
		jsonValueByteLength = (value, budget = Number.POSITIVE_INFINITY) => {
			if (typeof value === "string") return jsonStringByteLength(value, budget);
			if (Array.isArray(value)) {
				let bytes = 2 + Math.max(0, value.length - 1);
				for (const child of value) {
					if (bytes > budget) break;
					bytes += jsonValueByteLength(child, budget - bytes);
				}
				return bytes;
			}
			if (value !== null && typeof value === "object") {
				const keys = Object.keys(value);
				let bytes = 2 + Math.max(0, keys.length - 1);
				for (const key of keys) {
					if (bytes > budget) break;
					bytes += jsonStringByteLength(key, budget - bytes) + 1;
					if (bytes <= budget) bytes += jsonValueByteLength(value[key], budget - bytes);
				}
				return bytes;
			}
			return typeof value === "number" && !Number.isFinite(value) ? 4 : String(value).length;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRouteFacts.js
var javaScriptRouteMechanismSchema, javaScriptRouteSegmentSchema, javaScriptRouteCandidateSchema, javaScriptRouteWorkCapacitySchema, javaScriptRouteSourceFactsSchema;
function init_javascriptRouteFacts() {
	return (init_javascriptRouteFacts = __esmMin((() => {
		init_javascriptSourceCoordinates();
		javaScriptRouteMechanismSchema = z$1.enum([
			"router-call",
			"nested-route-object",
			"typed-route-tree",
			"next-app-chunk",
			"navigation-target",
			"route-string-constant"
		]);
		javaScriptRouteSegmentSchema = z$1.strictObject({
			value: z$1.string(),
			location: javascriptSourceRangeSchema,
			origin: z$1.enum([
				"literal",
				"property-name",
				"next-app-path"
			])
		});
		javaScriptRouteCandidateSchema = z$1.strictObject({
			path: z$1.string().regex(/^\//u),
			mechanism: javaScriptRouteMechanismSchema,
			confidence: z$1.enum([
				"low",
				"medium",
				"high"
			]),
			derivation: z$1.enum([
				"literal",
				"joined",
				"inferred"
			]),
			location: javascriptSourceRangeSchema,
			segments: z$1.array(javaScriptRouteSegmentSchema)
		});
		javaScriptRouteWorkCapacitySchema = z$1.strictObject({
			kind: z$1.literal("route-work-or-facts"),
			limit_bytes: z$1.int().nonnegative(),
			accounted_fact_bytes: z$1.int().nonnegative(),
			accounted_work_bytes: z$1.int().nonnegative()
		});
		javaScriptRouteSourceFactsSchema = z$1.strictObject({
			candidates: z$1.array(javaScriptRouteCandidateSchema),
			unresolved: z$1.array(z$1.strictObject({
				mechanism: javaScriptRouteMechanismSchema,
				location: javascriptSourceRangeSchema,
				reason: z$1.string()
			})),
			capacity: z$1.discriminatedUnion("kind", [javaScriptRouteWorkCapacitySchema, z$1.strictObject({
				kind: z$1.literal("result-bytes"),
				limit_bytes: z$1.int().nonnegative(),
				preceding_work_capacity: javaScriptRouteWorkCapacitySchema.nullable()
			})]).nullable()
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRoutePaths.js
var packageIdentitySchema, nextAppSourceContextSchema, routePath, isPageShapedPath, classifyNextAppRoutePath, nextScriptBasePath;
function init_javascriptRoutePaths() {
	return (init_javascriptRoutePaths = __esmMin((() => {
		init_digests();
		packageIdentitySchema = z$1.strictObject({
			path: z$1.string().min(1),
			sha256: digestSchema,
			container_sha256: digestSchema
		});
		nextAppSourceContextSchema = z$1.discriminatedUnion("kind", [
			z$1.strictObject({
				kind: z$1.literal("app-directory"),
				directory: z$1.string().min(1),
				package: packageIdentitySchema
			}),
			z$1.strictObject({
				kind: z$1.literal("compiled-directory"),
				directory: z$1.string().min(1),
				package: packageIdentitySchema
			}),
			z$1.strictObject({
				kind: z$1.literal("outside-app-directory"),
				package: packageIdentitySchema
			}),
			z$1.strictObject({
				kind: z$1.literal("unknown"),
				reason: z$1.string(),
				package: packageIdentitySchema.nullable()
			})
		]);
		routePath = (value, options = {}) => {
			const end = options.navigation ? value.search(/[?#]/u) : -1;
			const path = end < 0 ? value : value.slice(0, end);
			if (!path || /[\u0000-\u0020\u007f\\]/u.test(path) || path.startsWith("//")) return;
			if (!path.startsWith("/") && !options.relative) return;
			if (/^[a-z][a-z0-9+.-]*:/iu.test(path)) return;
			return path.startsWith("/") ? path : `/${path}`;
		};
		isPageShapedPath = (value) => {
			const app = /(?:^|\/)app\//u.exec(value);
			if (app === null) return false;
			const tail = value.slice(app.index + app[0].length);
			const lastLineStart = Math.max(tail.lastIndexOf("\n"), tail.lastIndexOf("\r"), tail.lastIndexOf("\u2028"), tail.lastIndexOf("\u2029")) + 1;
			for (const page of tail.matchAll(/(?:^|\/)page(?:\.[cm]?[jt]sx?|-[^/?#]+\.js|)(?=[?#]|$)/gu)) if (page.index + page[0].length >= lastLineStart) return true;
			return false;
		};
		classifyNextAppRoutePath = (raw, context) => {
			if (raw.includes("\\") || context.kind === "source-reference") return;
			let value = raw;
			const urlPath = context.kind === "script-url" || context.kind === "source-literal" && raw.includes("://");
			if (urlPath) {
				try {
					value = new URL(raw).pathname;
				} catch {
					return;
				}
			}
			let relative;
			let chunk = false;
			if (context.kind === "source-path") {
				if (context.source.kind === "outside-app-directory") return;
				if (context.source.kind === "app-directory" || context.source.kind === "compiled-directory") {
					const prefix = `${context.source.directory}/`;
					if (!value.startsWith(prefix)) return;
					relative = value.slice(prefix.length);
					chunk = context.source.kind === "compiled-directory";
				}
			} else if (context.kind === "script-url" || context.runtime === "next") {
				const boundary = "/_next/static/chunks/app/";
				const assetRoot = value.indexOf(boundary);
				const localChunk = ["static/chunks/app/", ".next/static/chunks/app/"].find((prefix) => value.startsWith(prefix));
				if (assetRoot >= 0) {
					relative = value.slice(assetRoot + boundary.length);
					chunk = true;
				} else if (context.kind === "source-literal" && localChunk !== undefined) {
					relative = value.slice(localChunk.length);
					chunk = true;
				} else if (context.kind === "source-literal") {
					const prefix = value.startsWith("src/app/") ? "src/app/" : "app/";
					if (value.startsWith(prefix)) relative = value.slice(prefix.length);
				}
			}
			if (relative === undefined) {
				if (isPageShapedPath(value)) return {
					kind: "unknown",
					reason: context.kind === "source-path" && context.source.kind === "unknown" ? context.source.reason : "The page-shaped path has no established Next App Router root or runtime context."
				};
				return;
			}
			if (urlPath) {
				if (/%(?:2f|5c)/iu.test(relative)) return {
					kind: "unknown",
					reason: "A Next script URL contains an encoded path separator."
				};
				try {
					relative = decodeURIComponent(relative);
				} catch (cause) {
					if (!(cause instanceof URIError)) throw cause;
					return {
						kind: "unknown",
						reason: "A Next script URL contains malformed percent encoding."
					};
				}
			}
			const match = /^(?:([\s\S]*?)\/)?page(?:-([^/?#]+)\.js|\.(?:[cm]?jsx?|tsx?)|)([?#].*)?$/u.exec(relative);
			if (match === null || match[2] !== undefined && !chunk || match[3] !== undefined && (urlPath || context.kind === "source-path")) return;
			if (/[\u0000-\u001f\u007f]/u.test(relative)) return {
				kind: "unknown",
				reason: "A Next page filename contains a control character."
			};
			const sourceSegments = (match[1] ?? "").split("/");
			if (sourceSegments.some((segment) => segment.startsWith("_"))) return;
			const segments = [];
			for (const sourceSegment of sourceSegments) {
				const segment = sourceSegment.replace(/%5F/gu, "_");
				if (/^\([^)]*\)$/u.test(segment) || segment.startsWith("@")) continue;
				if (segment.startsWith("(")) return {
					kind: "unknown",
					reason: "An intercepted Next page route requires parent routing context unavailable from its filename."
				};
				if (segment.includes("/") || segment === "." || segment === "..") return;
				const optional = /^\[\[\.\.\.([^\]]+)\]\]$/u.exec(segment);
				const catchAll = /^\[\.\.\.([^\]]+)\]$/u.exec(segment);
				const parameter = /^\[([^\]]+)\]$/u.exec(segment);
				segments.push(optional ? `:${optional[1]}*` : catchAll ? `:${catchAll[1]}+` : parameter ? `:${parameter[1]}` : segment);
			}
			return {
				kind: "known",
				path: `/${segments.filter(Boolean).join("/")}`
			};
		};
		nextScriptBasePath = (source) => {
			let path = source;
			if (/^https?:\/\//iu.test(source)) {
				try {
					path = new URL(source).pathname;
				} catch {
					return;
				}
			} else if (!source.startsWith("/")) return;
			const at = path.indexOf("/_next/");
			return at < 0 ? undefined : path.slice(0, at);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRouteInventory.js
/** Join only owned syntax facts and source metadata; never fetch or reinterpret source text. */
function* buildJavaScriptRouteInventorySteps(inputs, byteBudget = JAVASCRIPT_STATIC_FACT_BYTES, captureOmissions = []) {
	const sources = [], occurrences = [], unknowns = [];
	const routes = new Map(), sourceIdsByRoute = new Map(), seenOccurrences = new Set(), seenGaps = new Set();
	const contexts = [];
	const headerBytes = jsonValueByteLength({
		inventory_id: `jsri:${"f".repeat(64)}`,
		source_manifest_sha256: "f".repeat(64),
		sources: [],
		routes: [],
		occurrences: [],
		unknowns: [],
		capacity: {
			limit_bytes: Number.MAX_SAFE_INTEGER,
			accounted_bytes: Number.MAX_SAFE_INTEGER
		},
		coverage: {
			scope: "provided-code-sources",
			source_parsing: "complete",
			candidate_enumeration: "complete",
			application_routes: "unknown"
		},
		statistics: Object.fromEntries([
			"sources_seen",
			"sources_retained",
			"route_patterns",
			"occurrences",
			"unanchored_literals_excluded"
		].map((key) => [key, Number.MAX_SAFE_INTEGER])),
		limitations: [...INVENTORY_LIMITATIONS]
	});
	if (!Number.isSafeInteger(byteBudget) || byteBudget < headerBytes) throw new RangeError(`Route inventory budget must fit its ${headerBytes}-byte envelope.`);
	let accounted = headerBytes, capacity = null, partial = false, unanchored = 0;
	const reserve = (value) => {
		if (capacity !== null) return false;
		const bytes = jsonValueByteLength(value, byteBudget - accounted) + 1;
		if (bytes > byteBudget - accounted) {
			capacity = {
				limit_bytes: byteBudget,
				accounted_bytes: accounted
			};
			partial = true;
			return false;
		}
		accounted += bytes;
		return true;
	};
	const retainGap = (body) => {
		const value = {
			id: routeGapId(body),
			...body
		};
		if (!seenGaps.has(value.id) && reserve(value)) {
			unknowns.push(value);
			seenGaps.add(value.id);
		}
	};
	const gap = (source, kind, reason, source_range = null) => retainGap({
		source_id: source.id,
		kind,
		source_range,
		reason
	});
	for (const { unit, count, reason } of captureOmissions) {
		yield;
		partial = true;
		retainGap({
			source_id: null,
			kind: "capture-omission",
			source_range: null,
			reason,
			capture_omission: {
				unit,
				count
			}
		});
	}
	const manifestIds = [];
	for (const input of inputs) {
		yield;
		const metadata = classifyNextAppRoutePath(input.url ?? input.path ?? "", input.url !== null ? { kind: "script-url" } : {
			kind: "source-path",
			source: input.next_app_context ?? {
				kind: "unknown",
				package: null,
				reason: "Next App Router source applicability was not measured."
			}
		});
		const nextContext = metadata === undefined ? undefined : input.next_app_context;
		const id = lookupId("jss", [
			input.key,
			input.path,
			input.url,
			input.sha256,
			input.container_sha256,
			...nextContext === undefined ? [] : [nextContext]
		]);
		manifestIds.push(id);
		const prefix = input.url === null ? undefined : nextScriptBasePath(input.url);
		const source = {
			id,
			key: input.key,
			path: input.path,
			url: input.url,
			sha256: input.sha256,
			container_sha256: input.container_sha256,
			status: input.status,
			...nextContext === undefined ? {} : { next_app_context: nextContext },
			reported_route_capacity: input.facts?.capacity ?? null,
			reason: input.reason,
			base_path: prefix ? {
				value: prefix,
				basis: "next-script-url",
				status: "inferred"
			} : null
		};
		if (!reserve(source)) continue;
		sources.push(source);
		const metadataPath = metadata?.kind === "known" ? metadata.path : undefined;
		contexts.push({
			input,
			source,
			metadataPath
		});
		if (metadata?.kind === "unknown") {
			partial = true;
			gap(source, "interpretation", metadata.reason);
		}
		if (input.status !== "complete" || input.facts === null) {
			partial = true;
			gap(source, "source-unavailable", input.reason ?? "Route syntax was not fully measured for this source.");
		}
		if (source.base_path !== null) gap(source, "inferred-base", "A Next script URL prefix is an inferred routing base; assetPrefix may differ from the deployed route base.");
		if (input.facts?.capacity !== null && input.facts?.capacity !== undefined) {
			partial = true;
			gap(source, "capacity", input.facts.capacity.kind === "result-bytes" ? `Route facts exceeded the ${input.facts.capacity.limit_bytes}-byte remaining serialized-result budget; additional candidates remain unknown.` : `Source route work/facts reached ${input.facts.capacity.limit_bytes} accounted bytes; additional candidates remain unknown.`);
		}
		for (const unknown of input.facts?.unresolved ?? []) {
			partial = true;
			gap(source, "interpretation", unknown.reason, unknown.location);
		}
	}
	const prefixPath = (path, source, applicationRelative) => {
		const base = source.base_path?.value;
		return base === undefined || !applicationRelative && (path === base || path.startsWith(`${base}/`)) ? path : path === "/" ? base : `${base}${path}`;
	};
	const applicationRoot = (path, source, applicationRelative) => {
		const base = source.base_path?.value;
		const start = !applicationRelative && base !== undefined && (path === base || path.startsWith(`${base}/`)) ? base.length + 1 : 1;
		const end = path.indexOf("/", start);
		return path.slice(start, end < 0 ? undefined : end);
	};
	const roots = new Set();
	for (const { input, source, metadataPath } of contexts) {
		yield;
		if (metadataPath !== undefined) {
			const root = applicationRoot(metadataPath, source, true);
			if (root) roots.add(root);
		}
		for (const candidate of input.facts?.candidates ?? []) if (candidate.mechanism !== "route-string-constant") {
			const root = applicationRoot(candidate.path, source, candidate.mechanism === "next-app-chunk");
			if (root) roots.add(root);
		}
	}
	const append = (source, candidate, origin) => {
		if (capacity !== null) return;
		const applicationRelative = candidate.mechanism === "next-app-chunk";
		const path = prefixPath(candidate.path, source, applicationRelative);
		if (candidate.mechanism === "route-string-constant" && !roots.has(applicationRoot(candidate.path, source, applicationRelative))) {
			unanchored++;
			return;
		}
		const route_id = routeId(path), inferredBase = path === candidate.path ? null : source.base_path.value;
		const identity = [
			source.id,
			path,
			candidate.mechanism,
			origin,
			candidate.location,
			candidate.segments
		];
		const id = lookupId("jso", identity);
		if (seenOccurrences.has(id)) return;
		const occurrence = {
			id,
			route_id,
			source_id: source.id,
			mechanism: candidate.mechanism,
			confidence: inferredBase === null ? candidate.confidence : "low",
			derivation: inferredBase === null ? candidate.derivation : "inferred",
			source_range: origin === "source-syntax" ? candidate.location : null,
			origin,
			unprefixed_path: candidate.path,
			inferred_base_path: inferredBase,
			segments: origin === "source-syntax" ? candidate.segments : []
		};
		let route = routes.get(path);
		if (route === undefined) {
			route = {
				id: route_id,
				path,
				...classify(path, [candidate.mechanism]),
				confidence: occurrence.confidence,
				mechanisms: [],
				occurrence_count: 0,
				source_count: 0,
				primary_occurrence_id: id
			};
			if (!reserve({
				...route,
				classification_basis: "router-configuration",
				confidence: "medium",
				mechanisms: javaScriptRouteMechanismSchema.options,
				occurrence_count: Number.MAX_SAFE_INTEGER,
				source_count: Number.MAX_SAFE_INTEGER
			})) return;
		}
		if (!reserve(occurrence)) return;
		if (!routes.has(path)) {
			routes.set(path, route);
			sourceIdsByRoute.set(route_id, new Set());
		}
		occurrences.push(occurrence);
		seenOccurrences.add(id);
		route.occurrence_count++;
		const routeSources = sourceIdsByRoute.get(route_id);
		routeSources.add(source.id);
		route.source_count = routeSources.size;
		if (!route.mechanisms.includes(candidate.mechanism)) {
			route.mechanisms.push(candidate.mechanism);
			Object.assign(route, classify(path, route.mechanisms));
		}
		if (ranks[occurrence.confidence] > ranks[route.confidence] || ranks[occurrence.confidence] === ranks[route.confidence] && id < route.primary_occurrence_id) {
			route.confidence = occurrence.confidence;
			route.primary_occurrence_id = id;
		}
	};
	for (const { input, source, metadataPath } of contexts) {
		yield;
		if (metadataPath !== undefined) append(source, {
			path: metadataPath,
			mechanism: "next-app-chunk",
			confidence: "medium",
			derivation: "joined",
			location: null,
			segments: []
		}, source.url === null ? "source-path" : "source-url");
		for (const candidate of input.facts?.candidates ?? []) {
			yield;
			append(source, candidate, "source-syntax");
			if (capacity !== null) break;
		}
	}
	sources.sort((a, b) => order(a.key, b.key) || order(a.id, b.id));
	occurrences.sort((a, b) => order(a.id, b.id));
	const items = [...routes.values()].sort((a, b) => order(a.path, b.path));
	for (const route of items) route.mechanisms.sort(order);
	unknowns.sort((a, b) => order(a.source_id ?? "", b.source_id ?? "") || order(a.kind, b.kind) || (a.source_range?.start.line ?? 0) - (b.source_range?.start.line ?? 0) || (a.source_range?.start.column ?? 0) - (b.source_range?.start.column ?? 0) || (a.source_range?.end.line ?? 0) - (b.source_range?.end.line ?? 0) || (a.source_range?.end.column ?? 0) - (b.source_range?.end.column ?? 0) || order(a.reason, b.reason));
	const source_manifest_sha256 = hash(manifestIds.sort(order));
	const result = {
		source_manifest_sha256,
		sources,
		routes: items,
		occurrences,
		unknowns,
		capacity,
		coverage: {
			scope: "provided-code-sources",
			source_parsing: sources.length === 0 ? "unknown" : sources.some((source) => source.status !== "complete") || capacity !== null ? "partial" : "complete",
			candidate_enumeration: partial ? "partial" : "complete",
			application_routes: "unknown"
		},
		statistics: {
			sources_seen: inputs.length,
			sources_retained: sources.length,
			route_patterns: items.length,
			occurrences: occurrences.length,
			unanchored_literals_excluded: unanchored
		},
		limitations: [...INVENTORY_LIMITATIONS]
	};
	return {
		inventory_id: `jsri:${hash(["javascript-routes-v1", result])}`,
		...result
	};
}
var sourceStatus, confidence, sourceShape, javaScriptRouteInventorySourceSchema, javaScriptRouteOccurrenceSchema, javaScriptInventoryRouteSchema, javaScriptRouteCaptureOmissionSchema, javaScriptRouteGapSchema, capacitySchema, inventoryShape, javaScriptRouteInventorySchema, hash, lookupId, routeGapId, routeId, order, ranks, classify, INVENTORY_LIMITATIONS;
function init_javascriptRouteInventory() {
	return (init_javascriptRouteInventory = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_canonicalDigest();
		init_jsonValueByteLength();
		init_digests();
		init_javascriptAnalysisResourceControls();
		init_javascriptRouteFacts();
		init_javascriptRoutePaths();
		sourceStatus = z$1.enum([
			"complete",
			"partial",
			"unavailable",
			"unknown"
		]);
		confidence = javaScriptRouteCandidateSchema.shape.confidence;
		sourceShape = {
			id: z$1.string().regex(/^jss:[a-f0-9]{32}$/u),
			key: z$1.string(),
			path: z$1.string().nullable(),
			url: z$1.string().nullable(),
			sha256: digestSchema.nullable(),
			container_sha256: digestSchema.nullable(),
			status: sourceStatus,
			reported_route_capacity: javaScriptRouteSourceFactsSchema.shape.capacity,
			reason: z$1.string().nullable(),
			next_app_context: nextAppSourceContextSchema.exactOptional(),
			base_path: z$1.strictObject({
				value: z$1.string(),
				basis: z$1.literal("next-script-url"),
				status: z$1.literal("inferred")
			}).nullable()
		};
		javaScriptRouteInventorySourceSchema = z$1.strictObject(sourceShape);
		javaScriptRouteOccurrenceSchema = z$1.strictObject({
			id: z$1.string().regex(/^jso:[a-f0-9]{32}$/u),
			route_id: z$1.string().regex(/^jsr:[a-f0-9]{32}$/u),
			source_id: sourceShape.id,
			mechanism: javaScriptRouteMechanismSchema,
			confidence,
			derivation: javaScriptRouteCandidateSchema.shape.derivation,
			source_range: javascriptSourceRangeSchema.nullable(),
			origin: z$1.enum([
				"source-syntax",
				"source-path",
				"source-url"
			]),
			unprefixed_path: z$1.string(),
			inferred_base_path: z$1.string().nullable(),
			segments: z$1.array(javaScriptRouteSegmentSchema)
		});
		javaScriptInventoryRouteSchema = z$1.strictObject({
			id: z$1.string().regex(/^jsr:[a-f0-9]{32}$/u),
			path: z$1.string().regex(/^\//u),
			classification: z$1.enum([
				"page",
				"system",
				"unknown"
			]),
			classification_basis: z$1.enum([
				"next-app-page",
				"router-configuration",
				"path-name-heuristic",
				"unknown"
			]),
			confidence,
			mechanisms: z$1.array(javaScriptRouteMechanismSchema),
			occurrence_count: z$1.int().nonnegative(),
			source_count: z$1.int().nonnegative(),
			primary_occurrence_id: javaScriptRouteOccurrenceSchema.shape.id
		});
		javaScriptRouteCaptureOmissionSchema = z$1.strictObject({
			unit: z$1.enum(["script-records", "script-sources"]),
			count: z$1.int().nonnegative().nullable()
		});
		javaScriptRouteGapSchema = z$1.strictObject({
			id: z$1.string().regex(/^jsg:[a-f0-9]{32}$/u),
			source_id: sourceShape.id.nullable(),
			kind: z$1.enum([
				"source-unavailable",
				"interpretation",
				"inferred-base",
				"capacity",
				"capture-omission"
			]),
			source_range: javascriptSourceRangeSchema.nullable(),
			reason: z$1.string(),
			capture_omission: javaScriptRouteCaptureOmissionSchema.exactOptional()
		});
		capacitySchema = z$1.strictObject({
			limit_bytes: z$1.int().nonnegative(),
			accounted_bytes: z$1.int().nonnegative()
		});
		inventoryShape = z$1.strictObject({
			inventory_id: z$1.string().regex(/^jsri:[a-f0-9]{64}$/u),
			source_manifest_sha256: digestSchema,
			sources: z$1.array(javaScriptRouteInventorySourceSchema),
			routes: z$1.array(javaScriptInventoryRouteSchema),
			occurrences: z$1.array(javaScriptRouteOccurrenceSchema),
			unknowns: z$1.array(javaScriptRouteGapSchema),
			coverage: z$1.strictObject({
				scope: z$1.literal("provided-code-sources"),
				source_parsing: z$1.enum([
					"complete",
					"partial",
					"unknown"
				]),
				candidate_enumeration: z$1.enum(["complete", "partial"]),
				application_routes: z$1.literal("unknown")
			}),
			statistics: z$1.strictObject({
				sources_seen: z$1.int().nonnegative(),
				sources_retained: z$1.int().nonnegative(),
				route_patterns: z$1.int().nonnegative(),
				occurrences: z$1.int().nonnegative(),
				unanchored_literals_excluded: z$1.int().nonnegative()
			}),
			capacity: capacitySchema.nullable(),
			limitations: z$1.array(z$1.string())
		});
		javaScriptRouteInventorySchema = inventoryShape.superRefine((value, context) => {
			const sources = new Set(), routes = new Map(), occurrences = new Map();
			for (const source of value.sources) {
				if (sources.has(source.id) || source.id !== lookupId("jss", [
					source.key,
					source.path,
					source.url,
					source.sha256,
					source.container_sha256,
					...source.next_app_context === undefined ? [] : [source.next_app_context]
				])) context.addIssue({
					code: "custom",
					path: ["sources"],
					message: "Route source identity must be unique and bind source/content/applicability fields"
				});
				sources.add(source.id);
			}
			for (const route of value.routes) {
				if (routes.has(route.id) || route.id !== routeId(route.path)) context.addIssue({
					code: "custom",
					path: ["routes"],
					message: "Route identity must uniquely bind its exact pattern"
				});
				routes.set(route.id, route);
			}
			const byRoute = new Map();
			for (const occurrence of value.occurrences) {
				if (occurrences.has(occurrence.id) || !sources.has(occurrence.source_id) || !routes.has(occurrence.route_id) || occurrence.id !== lookupId("jso", [
					occurrence.source_id,
					routes.get(occurrence.route_id)?.path ?? null,
					occurrence.mechanism,
					occurrence.origin,
					occurrence.source_range,
					occurrence.segments
				])) context.addIssue({
					code: "custom",
					path: ["occurrences"],
					message: "Route occurrences require unique identities and retained source/route owners"
				});
				occurrences.set(occurrence.id, occurrence);
				let rows = byRoute.get(occurrence.route_id);
				if (rows === undefined) {
					rows = [];
					byRoute.set(occurrence.route_id, rows);
				}
				rows.push(occurrence);
			}
			for (const route of value.routes) {
				const rows = byRoute.get(route.id) ?? [], primary = occurrences.get(route.primary_occurrence_id);
				if (rows.length !== route.occurrence_count || new Set(rows.map((row) => row.source_id)).size !== route.source_count || primary?.route_id !== route.id || rows.some((row) => !route.mechanisms.includes(row.mechanism)) || new Set(rows.map((row) => row.mechanism)).size !== new Set(route.mechanisms).size || new Set(route.mechanisms).size !== route.mechanisms.length || route.confidence !== primary?.confidence || rows.some((row) => ranks[row.confidence] > ranks[route.confidence]) || route.classification !== classify(route.path, route.mechanisms).classification || route.classification_basis !== classify(route.path, route.mechanisms).classification_basis) context.addIssue({
					code: "custom",
					path: ["routes"],
					message: "Route aggregates and primary provenance must match their occurrences"
				});
			}
			if (value.statistics.sources_retained !== value.sources.length || value.statistics.route_patterns !== value.routes.length || value.statistics.occurrences !== value.occurrences.length) context.addIssue({
				code: "custom",
				path: ["statistics"],
				message: "Route statistics must count retained facts"
			});
			const gaps = new Set();
			for (const gap of value.unknowns) {
				if (gaps.has(gap.id) || gap.id !== routeGapId(gap) || gap.source_id !== null && !sources.has(gap.source_id)) context.addIssue({
					code: "custom",
					path: ["unknowns"],
					message: "An attributed route gap requires a unique content-bound identity and retained source"
				});
				if (gap.kind === "capture-omission" !== (gap.capture_omission !== undefined) || gap.kind === "capture-omission" && (gap.source_id !== null || gap.source_range !== null)) context.addIssue({
					code: "custom",
					path: ["unknowns"],
					message: "Capture omissions keep capture-level counts and have no invented source or range."
				});
				gaps.add(gap.id);
			}
			const { inventory_id, ...body } = value;
			if (inventory_id !== `jsri:${hash(["javascript-routes-v1", body])}`) context.addIssue({
				code: "custom",
				path: ["inventory_id"],
				message: "Inventory identity must bind all retained facts and coverage."
			});
		});
		hash = (value) => digestCanonicalValue(value, "JavaScript route fact");
		lookupId = (prefix, value) => `${prefix}:${hash(value).slice(0, 32)}`;
		routeGapId = (gap) => lookupId("jsg", [
			gap.source_id,
			gap.kind,
			gap.source_range,
			gap.reason,
			...gap.capture_omission === undefined ? [] : [gap.capture_omission]
		]);
		routeId = (path) => lookupId("jsr", path);
		order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
		ranks = {
			low: 0,
			medium: 1,
			high: 2
		};
		classify = (path, mechanisms) => {
			if (/(?:^|\/)(?:auth|login|logout|signin|signup|billing|callback|callbacks|oauth|sso)(?:\/|$)/iu.test(path)) return {
				classification: "system",
				classification_basis: "path-name-heuristic"
			};
			if (mechanisms.includes("next-app-chunk")) return {
				classification: "page",
				classification_basis: "next-app-page"
			};
			if (mechanisms.includes("nested-route-object") || mechanisms.includes("typed-route-tree")) return {
				classification: "page",
				classification_basis: "router-configuration"
			};
			return {
				classification: "unknown",
				classification_basis: "unknown"
			};
		};
		INVENTORY_LIMITATIONS = [
			"Routes are static candidates from the provided code sources. Reachability, permissions, server-only routes and the complete application route set are unverified.",
			"Pattern IDs are exact path identities within this inventory. Occurrence and source IDs retain source/content identity and precise syntax ranges; metadata-only discoveries have no AST range.",
			"System classification is a path-name heuristic. Asset URL prefixes can differ from routing bases; inferred prefixes retain the original unprefixed path.",
			"Unbound path strings require a top-level segment supported by structural routes or navigation candidates. Unknown or missing source facts do not establish route absence."
		];
	})))();
}

//#endregion
//#region dist/domain/firmware/devicetree.js
var uint$1, MAX_DEVICETREE_FILE_BYTES, inspectDevicetreeInputSchema, devicetreePropertySchema, devicetreeNodeSchema, devicetreeSchema;
function init_devicetree() {
	return (init_devicetree = __esmMin((() => {
		init_digests();
		init_localPath();
		uint$1 = z$1.number().int().min(0).max(4294967295);
		MAX_DEVICETREE_FILE_BYTES = 16777216;
		inspectDevicetreeInputSchema = z$1.strictObject({
			path: localPathStringSchema,
			max_file_bytes: z$1.number().int().min(40).max(MAX_DEVICETREE_FILE_BYTES).default(4194304),
			max_nodes: z$1.number().int().min(1).max(65536).default(8192),
			max_properties: z$1.number().int().min(1).max(262144).default(32768),
			max_depth: z$1.number().int().min(1).max(256).default(64)
		});
		devicetreePropertySchema = z$1.strictObject({
			name: z$1.string(),
			offset: uint$1,
			bytes: uint$1,
			hex: z$1.string().regex(/^[0-9a-f]*$/).max(512),
			truncated: z$1.boolean(),
			derived: z$1.strictObject({
				confidence: z$1.literal("derived"),
				strings: z$1.array(z$1.string()).nullable(),
				cells: z$1.array(uint$1).nullable(),
				reg: z$1.array(z$1.strictObject({
					address: z$1.string().nullable(),
					size: z$1.string().nullable()
				})).nullable()
			})
		});
		devicetreeNodeSchema = z$1.strictObject({
			path: z$1.string(),
			parent: z$1.string().nullable(),
			offset: uint$1,
			properties: z$1.array(devicetreePropertySchema)
		});
		devicetreeSchema = z$1.strictObject({
			artifact: z$1.strictObject({
				path: z$1.string(),
				sha256: digestSchema,
				bytes: uint$1
			}),
			header: z$1.strictObject({
				magic: uint$1,
				totalsize: uint$1,
				off_dt_struct: uint$1,
				off_dt_strings: uint$1,
				off_mem_rsvmap: uint$1,
				version: uint$1,
				last_comp_version: uint$1,
				boot_cpuid_phys: uint$1,
				size_dt_strings: uint$1,
				size_dt_struct: uint$1.nullable()
			}),
			reservations: z$1.array(z$1.strictObject({
				offset: uint$1,
				address: z$1.string(),
				size: z$1.string()
			})),
			nodes: z$1.array(devicetreeNodeSchema),
			references: z$1.array(z$1.strictObject({
				source: z$1.string(),
				property: z$1.string(),
				phandle: uint$1,
				target: z$1.string().nullable(),
				confidence: z$1.literal("derived")
			})),
			summary: z$1.strictObject({
				confidence: z$1.literal("derived"),
				compatible: z$1.array(z$1.string()).nullable(),
				model: z$1.string().nullable(),
				bootargs: z$1.string().nullable(),
				stdout_path: z$1.string().nullable(),
				aliases: z$1.array(z$1.strictObject({
					name: z$1.string(),
					path: z$1.string().nullable()
				}))
			}),
			coverage: z$1.strictObject({
				status: z$1.literal("complete"),
				examined_nodes: uint$1,
				examined_properties: uint$1
			}),
			limitations: z$1.array(z$1.string())
		});
	})))();
}

//#endregion
//#region dist/domain/browserDeadline.js
var MAX_BROWSER_DEADLINE_MS, DEFAULT_CDP_COMMAND_TIMEOUT_MS, CDP_DISCOVERY_RESPONSE_TIMEOUT_MS, CDP_CLEANUP_GRACE_MS, optionalBrowserDeadlineMs, selectedBrowserDeadlineMs, browserDeadlineIncrease, browserDeadlineRetry, noRuntimeOverrideSentence, webRuntimeCommandTimeoutSchema, COMMAND_TIMEOUT_OPERATIONS, cdpCommandTimeoutIsSelectable, cdpCommandTimeoutUnrelatedControl, cdpDeadlineSubject, cdpCommandDeadlineRecovery, cdpCleanupGraceExpired, selectedCdpCommandTimeoutMs;
function init_browserDeadline() {
	return (init_browserDeadline = __esmMin((() => {
		MAX_BROWSER_DEADLINE_MS = 2147483647;
		DEFAULT_CDP_COMMAND_TIMEOUT_MS = 2e4;
		CDP_DISCOVERY_RESPONSE_TIMEOUT_MS = 1e4;
		CDP_CLEANUP_GRACE_MS = 5e3;
		optionalBrowserDeadlineMs = (description) => z$1.number().int().min(1).max(MAX_BROWSER_DEADLINE_MS).optional().describe(description);
		selectedBrowserDeadlineMs = (selected, defaultMs) => selected ?? defaultMs;
		browserDeadlineIncrease = (key, timeoutMs, defaultMs, cli) => timeoutMs < 2147483647 ? `Increase ${key} above ${String(timeoutMs)} (integer milliseconds from 1 to ${String(MAX_BROWSER_DEADLINE_MS)}; omitted means ${String(defaultMs)}), or use ${cli} on the CLI.` : `${key} is already at the maximum ${String(MAX_BROWSER_DEADLINE_MS)} ms; do not increase it further.`;
		browserDeadlineRetry = "Applies on the next call. Allow execution, cleanup and delivery headroom in the outer MCP client deadline. Confirm outstanding work and cleanup before retrying.";
		noRuntimeOverrideSentence = (allowance, unrelatedControl) => `${allowance} This release has no runtime override.${unrelatedControl === undefined ? "" : ` ${unrelatedControl} does not raise it.`}`;
		webRuntimeCommandTimeoutSchema = optionalBrowserDeadlineMs(`CDP WebSocket handshake and per-command response deadline in milliseconds (default ${String(DEFAULT_CDP_COMMAND_TIMEOUT_MS)}). Omitted means ${String(DEFAULT_CDP_COMMAND_TIMEOUT_MS)} and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery response deadline, and not the ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace. It also bounds passive script-source collection and the inspection/source-join phase that share this deadline. Does not raise the fixed protocol, retained-event, or source byte budgets. CDP discovery and cleanup grace have no runtime override.`);
		COMMAND_TIMEOUT_OPERATIONS = new Set([
			"inspect_web_page",
			"analyze_web_bundle",
			"observe_web_session",
			"observe_web_execution",
			"inspect_web_event_listeners",
			"discover_webmcp_tools",
			"capture_web_screenshot",
			"inspect_electron_page",
			"capture_browser_scenario"
		]);
		cdpCommandTimeoutIsSelectable = (operation) => COMMAND_TIMEOUT_OPERATIONS.has(operation);
		cdpCommandTimeoutUnrelatedControl = (operation) => cdpCommandTimeoutIsSelectable(operation) ? "command_timeout_ms" : undefined;
		cdpDeadlineSubject = (timeoutMs, phase, method, selectable) => {
			const budget = selectable ? `${String(timeoutMs)} ms command_timeout_ms` : `fixed ${String(timeoutMs)} ms`;
			if (phase === "handshake") return `CDP WebSocket handshake exceeded its ${budget} deadline (deadlineExpired).`;
			if (phase === "source-join") return `The inspection/source-join phase exceeded its ${budget} deadline (deadlineExpired).`;
			return `CDP command ${method ?? "request"} exceeded its ${budget} response deadline (deadlineExpired).`;
		};
		cdpCommandDeadlineRecovery = (timeoutMs, phase, method, selectable = true) => {
			const subject = cdpDeadlineSubject(timeoutMs, phase, method, selectable);
			if (!selectable) {
				const fixed = noRuntimeOverrideSentence(`${subject} This is not the caller observation window and not the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery deadline.`);
				return {
					userMessage: fixed,
					remediationAction: fixed
				};
			}
			return {
				userMessage: `${subject} This is not the caller observation window, not the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery deadline, and not the ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace.`,
				remediationAction: `${browserDeadlineIncrease("command_timeout_ms", timeoutMs, DEFAULT_CDP_COMMAND_TIMEOUT_MS, "--command-timeout-ms")} ${browserDeadlineRetry} command_timeout_ms does not raise the fixed protocol, retained-event, or source byte budgets, the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery response deadline, or the ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace. Those have no runtime override.`
			};
		};
		cdpCleanupGraceExpired = () => noRuntimeOverrideSentence(`CDP runtime cleanup exceeded its ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace.`, "command_timeout_ms");
		selectedCdpCommandTimeoutMs = (selected) => selectedBrowserDeadlineMs(selected, DEFAULT_CDP_COMMAND_TIMEOUT_MS);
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
//#region dist/domain/recordedTransportUrl.js
/** Separator coordinates shared by name projection and selected-value matching. */
function* queryFields(query) {
	let start = query.startsWith("?") ? 1 : 0;
	let equals = query.indexOf("=", start);
	while (start < query.length) {
		const separator = query.indexOf("&", start);
		const end = separator < 0 ? query.length : separator;
		if (end > start) yield [
			start,
			equals >= start && equals < end ? equals : end,
			end
		];
		start = end + 1;
		if (equals >= 0 && equals < start) equals = query.indexOf("=", start);
	}
}
/** Scan one field at a time; selection avoids decoding unrelated values. */
function* iterateUrlQueryParameters(query, selected) {
	for (const [start, nameEnd, end] of queryFields(query)) {
		const name = formComponent(query.slice(start, nameEnd));
		if (selected === undefined || selected.has(name)) yield [name, formComponent(nameEnd < end ? query.slice(nameEnd + 1, end) : "")];
	}
}
/** WHATWG form-query names, preserving order, repeats and empty names without decoding values. */
function* parseUrlQueryParameterNames(query) {
	for (const [start, nameEnd] of queryFields(query)) yield formComponent(query.slice(start, nameEnd));
}
var parseRecordedTransportUrl, formComponent, singleQueryValues, recordedPathSegments;
function init_recordedTransportUrl() {
	return (init_recordedTransportUrl = __esmMin((() => {
		parseRecordedTransportUrl = (value, options = {}) => {
			const prefix = /^[\x00-\x20]*(?:([A-Za-z][A-Za-z0-9+.-]*):)?\/\//u.exec(value);
			const absolute = URL.parse(value);
			const credentialBase = options.credentialBaseUrl === undefined ? null : URL.parse(options.credentialBaseUrl);
			if (credentialBase !== null) {
				credentialBase.username = "";
				credentialBase.password = "";
			}
			const parsed = credentialBase === null ? absolute ?? URL.parse(value, "https://rea.invalid") : URL.parse(value, credentialBase);
			const hasCredentials = parsed !== null && (parsed.username !== "" || parsed.password !== "");
			const origin = absolute !== null && absolute.origin !== "null" ? absolute.origin : null;
			if (prefix === null) return {
				origin,
				path: null,
				credentials: hasCredentials ? "ambiguous" : null
			};
			const authorityStart = prefix[0].length;
			const protocol = parsed?.protocol ?? `${prefix[1]?.toLowerCase() ?? "https"}:`;
			const special = [
				"ftp:",
				"file:",
				"http:",
				"https:",
				"ws:",
				"wss:"
			].includes(protocol);
			let authorityEnd = authorityStart;
			while (authorityEnd < value.length && !"/?#".includes(value[authorityEnd]) && !(special && value[authorityEnd] === "\\")) authorityEnd += 1;
			const authority = value.slice(authorityStart, authorityEnd);
			const stableAuthority = authority.length > 0 && !/[\t\n\r]/u.test(authority);
			const at = authority.lastIndexOf("@");
			const credentials = !stableAuthority && hasCredentials ? "ambiguous" : at >= 0 ? {
				start: authorityStart,
				end: authorityStart + at + 1
			} : hasCredentials ? "ambiguous" : null;
			if (origin === null || !/^[A-Za-z][A-Za-z0-9+.-]*:\/\//u.test(value) || !stableAuthority || special && value[authorityEnd] === "\\") return {
				origin,
				path: null,
				credentials
			};
			const hash = value.indexOf("#", authorityEnd);
			const question = value.indexOf("?", authorityEnd);
			const hasQuery = question >= 0 && (hash < 0 || question < hash);
			const query = options.includeQuery === true ? { query: absolute.search || (hasQuery ? "?" : "") } : {};
			if (value[authorityEnd] !== "/") return {
				origin,
				path: "/",
				credentials,
				...query
			};
			let pathEnd = authorityEnd;
			while (pathEnd < value.length && !"?#".includes(value[pathEnd])) pathEnd += 1;
			return {
				origin,
				path: value.slice(authorityEnd, pathEnd),
				credentials,
				...query
			};
		};
		formComponent = (raw) => {
			if (!/[%+\uD800-\uDFFF]/u.test(raw)) return raw;
			if (!/[\uD800-\uDFFF]/u.test(raw)) {
				try {
					return decodeURIComponent(raw.replaceAll("+", " "));
				} catch {}
			}
			return new URLSearchParams(`value=${raw}`).get("value") ?? "";
		};
		singleQueryValues = (query) => {
			const values = new Map();
			for (const [name, value] of iterateUrlQueryParameters(query ?? "")) {
				if (values.has(name) && values.get(name) !== value) return undefined;
				values.set(name, value);
			}
			return values;
		};
		recordedPathSegments = (path, indexes) => {
			const needed = new Set();
			for (const index of indexes) if (Number.isSafeInteger(index) && index >= 0) needed.add(index);
			const result = new Map();
			if (needed.size === 0) return result;
			let start = path.indexOf("/");
			if (start < 0) return result;
			start += 1;
			let index = 0;
			while (needed.size > 0) {
				const end = path.indexOf("/", start);
				if (needed.delete(index)) result.set(index, path.slice(start, end < 0 ? path.length : end));
				if (end < 0) break;
				start = end + 1;
				index += 1;
			}
			return result;
		};
	})))();
}

//#endregion
//#region dist/domain/browserObservation.js
var parseExactOrigin, browserOriginSchema, recordedBrowserOriginSchema, isLiteralLoopbackHostname, HTTP_ENDPOINT_MESSAGE, BROWSER_SOCKET_PATH, REDACTED_BROWSER_SOCKET_PATH, explicitEndpointAuthority, httpDiscoveryOrigin, browserSocketAuthority, browserEndpointSchema, browserObservationEndpointSchema, recordedBrowserObservationEndpointSchema, browserAllowedOriginsSchema, browserInput, listBrowserTargetsInputSchema, inspectWebPageInputFacts, inspectWebPageWithoutSourceSchema, inspectWebPageWithSourceShapeSchema, refineInspectWebPageInput, inspectWebPageWithSourceInputSchema, inspectWebPageInputSchema, sanitizedBrowserUrlSchema, observeBrowserUrl, sanitizeBrowserUrl, removeUrlUserInfo, credentialFreeHref, sanitizeEndpointCandidate;
function init_browserObservation() {
	return (init_browserObservation = __esmMin((() => {
		init_browserDeadline();
		init_urlComponents();
		init_recordedTransportUrl();
		parseExactOrigin = (value) => {
			let url;
			try {
				url = new URL(value);
			} catch (cause) {
				void cause;
				return undefined;
			}
			if (url.protocol !== "http:" && url.protocol !== "https:" || url.hostname.includes("*") || url.username !== "" || url.password !== "" || url.pathname !== "/" || urlDeclaresQueryOrFragment(url)) return undefined;
			return url.origin;
		};
		browserOriginSchema = z$1.string().min(1).transform((value, context) => {
			const origin = parseExactOrigin(value);
			if (origin === undefined) {
				context.addIssue({
					code: "custom",
					message: "Expected one exact HTTP(S) origin without a path or wildcard"
				});
				return z$1.NEVER;
			}
			return origin;
		});
		recordedBrowserOriginSchema = z$1.string().superRefine((value, context) => {
			const parsed = browserOriginSchema.safeParse(value);
			if (parsed.success && parsed.data === value) return;
			context.addIssue({
				code: "custom",
				message: "Expected one canonical HTTP(S) origin"
			});
		});
		isLiteralLoopbackHostname = (hostname) => hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1";
		HTTP_ENDPOINT_MESSAGE = "CDP endpoint must be an explicit-port HTTP URL on 127.0.0.1 or ::1";
		BROWSER_SOCKET_PATH = "/devtools/browser/";
		REDACTED_BROWSER_SOCKET_PATH = `${BROWSER_SOCKET_PATH}[REDACTED]`;
		explicitEndpointAuthority = (value, url) => {
			const authority = /^[a-z][a-z0-9+.-]*:\/\/([^/?#\\]*)/iu.exec(value)?.[1];
			const port = authority === undefined ? undefined : /:([0-9]+)$/u.exec(authority)?.[1];
			return port === undefined ? undefined : `${url.protocol}//${url.hostname}:${String(Number(port))}`;
		};
		httpDiscoveryOrigin = (value, url) => url.protocol === "http:" && isLiteralLoopbackHostname(url.hostname) && url.username === "" && url.password === "" && url.pathname === "/" && !urlDeclaresQueryOrFragment(url) ? explicitEndpointAuthority(value, url) : undefined;
		browserSocketAuthority = (value, url) => {
			const id = url.pathname.slice(BROWSER_SOCKET_PATH.length);
			return url.protocol === "ws:" && isLiteralLoopbackHostname(url.hostname) && url.username === "" && url.password === "" && !urlDeclaresQueryOrFragment(url) && url.pathname.startsWith(BROWSER_SOCKET_PATH) && id.length > 0 && !id.includes("/") ? explicitEndpointAuthority(value, url) : undefined;
		};
		browserEndpointSchema = z$1.string().min(1).transform((value, context) => {
			const url = URL.parse(value);
			const origin = url === null ? undefined : httpDiscoveryOrigin(value, url);
			if (origin !== undefined) return origin;
			context.addIssue({
				code: "custom",
				message: url === null ? "Invalid CDP endpoint URL" : HTTP_ENDPOINT_MESSAGE
			});
			return z$1.NEVER;
		});
		browserObservationEndpointSchema = z$1.string().min(1).describe("Literal loopback CDP endpoint: http://127.0.0.1:PORT, or ws://127.0.0.1:PORT/devtools/browser/ID.").transform((value, context) => {
			const url = URL.parse(value);
			if (url === null) {
				context.addIssue({
					code: "custom",
					message: "Invalid CDP endpoint URL"
				});
				return z$1.NEVER;
			}
			const origin = httpDiscoveryOrigin(value, url);
			if (origin !== undefined) return {
				transport: "http_discovery",
				url: origin,
				recorded: origin
			};
			const authority = browserSocketAuthority(value, url);
			if (authority !== undefined) return {
				transport: "browser_websocket",
				url: `${authority}${url.pathname}`,
				recorded: `${authority}${REDACTED_BROWSER_SOCKET_PATH}`
			};
			context.addIssue({
				code: "custom",
				message: url.protocol === "ws:" ? "CDP browser WebSocket must be ws://127.0.0.1:PORT/devtools/browser/ID or ws://[::1]:PORT/devtools/browser/ID" : HTTP_ENDPOINT_MESSAGE
			});
			return z$1.NEVER;
		});
		recordedBrowserObservationEndpointSchema = z$1.string().min(1).refine((value) => {
			const url = URL.parse(value);
			return url !== null && (httpDiscoveryOrigin(value, url) !== undefined || browserSocketAuthority(value, url) !== undefined && url.pathname === REDACTED_BROWSER_SOCKET_PATH);
		}, { message: "Recorded CDP endpoint must be a loopback HTTP origin or a redacted browser WebSocket URL" });
		browserAllowedOriginsSchema = z$1.array(browserOriginSchema).transform((origins) => Array.from(new Set(origins)).sort()).default([]);
		browserInput = {
			cdp_endpoint: browserObservationEndpointSchema,
			allowed_origins: browserAllowedOriginsSchema
		};
		listBrowserTargetsInputSchema = z$1.strictObject({ ...browserInput });
		inspectWebPageInputFacts = {
			...browserInput,
			target_id: z$1.string().min(1),
			command_timeout_ms: webRuntimeCommandTimeoutSchema,
			observation_ms: z$1.int().min(0).default(500),
			include_accessibility_text: z$1.boolean().default(false),
			include_console_text: z$1.boolean().default(false),
			include_json_body_shapes: z$1.boolean().default(false),
			include_websocket_shapes: z$1.boolean().default(false),
			include_storage_keys: z$1.boolean().default(false),
			include_storage_fingerprints: z$1.boolean().default(false)
		};
		inspectWebPageWithoutSourceSchema = z$1.strictObject({
			...inspectWebPageInputFacts,
			include_script_sources: z$1.literal(false).optional().default(false)
		});
		inspectWebPageWithSourceShapeSchema = z$1.strictObject({
			...inspectWebPageInputFacts,
			include_script_sources: z$1.literal(true).default(true)
		});
		refineInspectWebPageInput = (input, context) => {
			if (input.include_storage_fingerprints && !input.include_storage_keys) context.addIssue({
				code: "custom",
				path: ["include_storage_fingerprints"],
				message: "Storage fingerprints require storage key capture"
			});
		};
		inspectWebPageWithSourceInputSchema = inspectWebPageWithSourceShapeSchema.superRefine(refineInspectWebPageInput);
		inspectWebPageInputSchema = z$1.discriminatedUnion("include_script_sources", [inspectWebPageWithoutSourceSchema.superRefine(refineInspectWebPageInput), inspectWebPageWithSourceShapeSchema.extend({ include_script_sources: z$1.literal(true) }).superRefine(refineInspectWebPageInput)]);
		sanitizedBrowserUrlSchema = z$1.object({
			url: z$1.string(),
			origin: z$1.string().nullable(),
			query_parameter_names: z$1.array(z$1.string()),
			redacted: z$1.boolean()
		});
		observeBrowserUrl = (value) => {
			let parsed;
			try {
				parsed = new URL(value);
			} catch (cause) {
				void cause;
				return {
					kind: "malformed",
					source: value
				};
			}
			const hadCredentials = parsed.username !== "" || parsed.password !== "";
			return {
				kind: "parsed",
				source: value,
				protocol: parsed.protocol,
				sanitized: {
					url: hadCredentials ? removeUrlUserInfo(value, parsed) : value,
					origin: parsed.origin === "null" ? null : parsed.origin,
					query_parameter_names: [...parseUrlQueryParameterNames(parsed.search)],
					redacted: hadCredentials
				}
			};
		};
		sanitizeBrowserUrl = (value) => {
			const observation = observeBrowserUrl(value);
			return observation.kind === "parsed" ? observation.sanitized : {
				url: observation.source,
				origin: null,
				query_parameter_names: [],
				redacted: false
			};
		};
		removeUrlUserInfo = (value, parsed) => {
			const { credentials } = parseRecordedTransportUrl(value);
			return credentials === null || credentials === "ambiguous" ? credentialFreeHref(parsed) : `${value.slice(0, credentials.start)}${value.slice(credentials.end)}`;
		};
		credentialFreeHref = (parsed) => {
			parsed.username = "";
			parsed.password = "";
			return parsed.href;
		};
		sanitizeEndpointCandidate = (value) => {
			return sanitizeBrowserUrl(value).url;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSourceMapPaths.js
var javascriptSourceMapReferenceSchema, resolveJavaScriptSourceMapReferences, resolveJavaScriptSourceMapUrl, sourceMapReference, resolveJavaScriptSourceMapPath, unusableHost, carriesUsableHost, windowsFileUrl, decodedUrlPath;
function init_javascriptSourceMapPaths() {
	return (init_javascriptSourceMapPaths = __esmMin((() => {
		javascriptSourceMapReferenceSchema = z$1.strictObject({
			source_name: z$1.string(),
			source_root: z$1.string().nullable(),
			map_path: z$1.string().min(1),
			resolution: z$1.discriminatedUnion("kind", [z$1.strictObject({
				kind: z$1.enum(["artifact-relative", "suffix"]),
				path: z$1.string().min(1)
			}), z$1.strictObject({
				kind: z$1.literal("unresolved"),
				reason: z$1.string().min(1)
			})])
		});
		resolveJavaScriptSourceMapReferences = (sourceNames, sourceRoot, mapPath) => {
			return sourceNames.map((sourceName) => {
				if (sourceName === null) return null;
				return {
					source_name: sourceName,
					source_root: sourceRoot,
					map_path: mapPath,
					resolution: resolveJavaScriptSourceMapPath(sourceMapReference(sourceName, sourceRoot), mapPath)
				};
			});
		};
		resolveJavaScriptSourceMapUrl = (source, sourceRoot, mapUrl) => {
			if (source === null) return null;
			return URL.parse(sourceMapReference(source, sourceRoot), mapUrl)?.href ?? null;
		};
		sourceMapReference = (source, sourceRoot) => {
			if (sourceRoot == null) return source;
			return `${sourceRoot}${sourceRoot.endsWith("/") ? "" : "/"}${source}`;
		};
		resolveJavaScriptSourceMapPath = (source, mapPath) => {
			const portable = source.replaceAll("\\", "/");
			const windowsPath = /^[a-z]:\//iu.test(portable) || source.startsWith("\\\\");
			const anchor = `/${"source/".repeat(portable.split("/").length + 1)}`;
			const directory = posix.join(anchor, posix.dirname(mapPath));
			const base = pathToFileURL(`${directory}/`, { windows: false });
			const absolute = windowsPath ? windowsFileUrl(source) : URL.parse(source);
			const resolved = windowsPath ? absolute : URL.parse(source, base);
			if (resolved === null) return {
				kind: "unresolved",
				reason: "Source reference is not a valid URL or filesystem path."
			};
			if (!resolved.pathname.startsWith("/")) return {
				kind: "unresolved",
				reason: "Source reference uses a non-hierarchical URL without a file pathname."
			};
			if (resolved.pathname.endsWith("/")) return {
				kind: "unresolved",
				reason: "Source reference names a directory rather than a file."
			};
			const declaredPath = windowsPath ? absolute?.pathname ?? "" : URL.parse(source, "file:///")?.pathname ?? "";
			if (/%(?:2f|5c)/iu.test(declaredPath)) return {
				kind: "unresolved",
				reason: "Source reference contains an encoded path separator."
			};
			const relative = absolute === null ? !portable.startsWith("/") : absolute.href !== resolved.href;
			const path = decodedUrlPath(resolved);
			if (path === null) return {
				kind: "unresolved",
				reason: "Source reference has malformed URL encoding or an invalid file URL."
			};
			const value = relative ? posix.relative(anchor, path) : path.replace(/^\/+/, "");
			if (value === "" || value === ".." || value.startsWith("../")) return {
				kind: "unresolved",
				reason: "Source reference resolves outside the inventoried artifact."
			};
			return {
				path: value,
				kind: relative ? "artifact-relative" : "suffix"
			};
		};
		unusableHost = /[\0\t\n\r #/:<>?@[\\\]^|%]/u;
		carriesUsableHost = (host) => !unusableHost.test(host) && domainToASCII(host) !== "";
		windowsFileUrl = (path) => {
			if (path.startsWith("\\\\") && !carriesUsableHost(path.slice(2).split("\\")[0] ?? "")) return null;
			try {
				return pathToFileURL(path, { windows: true });
			} catch (cause) {
				if (cause instanceof TypeError) return null;
				throw cause;
			}
		};
		decodedUrlPath = (url) => {
			try {
				if (url.protocol === "file:") {
					const windows = url.hostname !== "" && url.hostname !== "localhost";
					const path = fileURLToPath(url, { windows });
					return windows ? path.replaceAll("\\", "/") : path;
				}
				return `${url.host}${decodeURIComponent(url.pathname)}`;
			} catch (cause) {
				if (cause instanceof URIError || cause instanceof TypeError) return null;
				throw cause;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptApplicationEvidenceSchemas.js
var boundedTextSchema$2, boundedKeySchema, unsafePathSegments, isSafeRelativePath, relativePathSchema$1, applicationEvidenceAuthoritySchema, applicationFactStateSchema, applicationConfidenceSchema, applicationUnavailableReasonSchema, unavailableFactSchema, availableArtifactSchema, applicationArtifactReferenceSchema, sourceRangeSchema, fileOffsetRangeSchema, applicationLocationSchema, applicationGraphEvidenceLocationSchema, applicationExtractorSchema, applicationLimitSchema, coverageLimitsSchema, omittedCountSchema, applicationCoverageSchema, completeApplicationCoverage, partialApplicationCoverage, truncatedApplicationCoverage, applicationGraphEvidenceBaseSchema, applicationGraphEvidenceContextSchema, checkAuthorityState, checkStateConfidence, checkTraceability, checkArtifactBacking, applicationGraphEvidenceSchema, applicationNodeIdentitySchema;
function init_javascriptApplicationEvidenceSchemas() {
	return (init_javascriptApplicationEvidenceSchemas = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_digests();
		boundedTextSchema$2 = z$1.string().min(1);
		boundedKeySchema = z$1.string().min(1);
		unsafePathSegments = new Set([
			"",
			".",
			".."
		]);
		isSafeRelativePath = (path) => {
			if (path.startsWith("/")) return false;
			return path.split("/").every((part) => !unsafePathSegments.has(part));
		};
		relativePathSchema$1 = z$1.string().min(1).refine(isSafeRelativePath, "Expected a normalized relative POSIX path without traversal");
		applicationEvidenceAuthoritySchema = z$1.enum([
			"artifact-bytes",
			"ast-static-analysis",
			"static-relationship-inference",
			"passive-cdp-runtime",
			"cross-layer-reconciliation",
			"cross-version-comparison",
			"controlled-replay",
			"native-analysis-provider",
			"managed-static-analysis",
			"historical-reference",
			"user-assertion",
			"unknown"
		]);
		applicationFactStateSchema = z$1.enum([
			"observed",
			"inferred",
			"unknown",
			"unavailable"
		]);
		applicationConfidenceSchema = z$1.enum([
			"exact",
			"high",
			"medium",
			"low",
			"unknown"
		]);
		applicationUnavailableReasonSchema = z$1.enum([
			"not-applicable",
			"not-observed",
			"truncated",
			"provider-unavailable",
			"unresolved",
			"unknown"
		]);
		unavailableFactSchema = z$1.strictObject({
			available: z$1.literal(false),
			reason: applicationUnavailableReasonSchema,
			detail: boundedTextSchema$2
		});
		availableArtifactSchema = z$1.strictObject({
			available: z$1.literal(true),
			artifact_id: prefixedDigestSchema("art"),
			sha256: digestSchema
		}).superRefine((artifact, context) => {
			if (artifact.artifact_id !== `art_${artifact.sha256}`) context.addIssue({
				code: "custom",
				path: ["artifact_id"],
				message: "Artifact identifier must commit the same SHA-256 digest"
			});
		});
		applicationArtifactReferenceSchema = z$1.discriminatedUnion("available", [availableArtifactSchema, unavailableFactSchema]);
		sourceRangeSchema = javascriptSourceRangeSchema.safeExtend({
			kind: z$1.literal("source-range"),
			source: boundedTextSchema$2
		});
		fileOffsetRangeSchema = z$1.strictObject({
			kind: z$1.literal("file-offset-range"),
			start: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER),
			end: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER)
		}).superRefine((location, context) => {
			if (location.end < location.start) context.addIssue({
				code: "custom",
				path: ["end"],
				message: "File offset range end must not precede its start"
			});
		});
		applicationLocationSchema = z$1.discriminatedUnion("kind", [
			z$1.strictObject({
				kind: z$1.literal("artifact-path"),
				path: relativePathSchema$1
			}),
			sourceRangeSchema,
			fileOffsetRangeSchema,
			z$1.strictObject({
				kind: z$1.literal("url"),
				url: z$1.string().min(1)
			}),
			z$1.strictObject({
				kind: z$1.literal("runtime"),
				capture_sha256: digestSchema,
				target_key: boundedKeySchema,
				frame_key: boundedKeySchema.nullable(),
				script_key: boundedKeySchema.nullable()
			}),
			z$1.strictObject({
				kind: z$1.literal("native-address"),
				address: boundedKeySchema,
				symbol: boundedTextSchema$2.nullable()
			}),
			z$1.strictObject({
				kind: z$1.literal("package-export"),
				package_name: boundedKeySchema,
				export_path: boundedTextSchema$2
			})
		]);
		applicationGraphEvidenceLocationSchema = z$1.discriminatedUnion("available", [z$1.strictObject({
			available: z$1.literal(true),
			value: applicationLocationSchema
		}), unavailableFactSchema]);
		applicationExtractorSchema = z$1.strictObject({
			name: z$1.string().min(1),
			version: z$1.string().min(1),
			operation: z$1.string().min(1),
			executable_sha256: digestSchema.nullable()
		});
		applicationLimitSchema = z$1.strictObject({
			name: z$1.string().min(1),
			value: z$1.int().min(0).max(Number.MAX_SAFE_INTEGER),
			unit: z$1.enum([
				"items",
				"bytes",
				"milliseconds",
				"depth",
				"characters",
				"instructions",
				"other"
			])
		});
		coverageLimitsSchema = z$1.array(applicationLimitSchema);
		omittedCountSchema = z$1.int().min(0).max(Number.MAX_SAFE_INTEGER);
		applicationCoverageSchema = z$1.union([
			z$1.strictObject({
				status: z$1.literal("complete"),
				truncated: z$1.literal(false),
				omitted_count: z$1.literal(0),
				limits: coverageLimitsSchema
			}),
			z$1.strictObject({
				status: z$1.literal("partial"),
				truncated: z$1.literal(false),
				omitted_count: omittedCountSchema.nullable(),
				limits: coverageLimitsSchema
			}),
			z$1.strictObject({
				status: z$1.literal("partial"),
				truncated: z$1.literal(true),
				omitted_count: z$1.union([omittedCountSchema.positive(), z$1.null()]),
				limits: z$1.array(applicationLimitSchema).min(1)
			}),
			z$1.strictObject({
				status: z$1.enum(["unknown", "unavailable"]),
				truncated: z$1.literal(false),
				omitted_count: z$1.null(),
				limits: coverageLimitsSchema
			})
		]);
		completeApplicationCoverage = (limits = []) => applicationCoverageSchema.parse({
			status: "complete",
			truncated: false,
			omitted_count: 0,
			limits
		});
		partialApplicationCoverage = (limits, omittedCount) => applicationCoverageSchema.parse({
			status: "partial",
			truncated: false,
			omitted_count: omittedCount,
			limits
		});
		truncatedApplicationCoverage = (limits, omittedCount) => applicationCoverageSchema.parse({
			status: "partial",
			truncated: true,
			omitted_count: omittedCount,
			limits
		});
		applicationGraphEvidenceBaseSchema = z$1.strictObject({
			authority: applicationEvidenceAuthoritySchema,
			state: applicationFactStateSchema,
			confidence: applicationConfidenceSchema,
			artifact: applicationArtifactReferenceSchema,
			location: applicationGraphEvidenceLocationSchema,
			extractor: applicationExtractorSchema,
			coverage: applicationCoverageSchema,
			limitations: z$1.array(boundedTextSchema$2),
			evidence_ids: z$1.array(prefixedDigestSchema("ev"))
		});
		applicationGraphEvidenceContextSchema = applicationGraphEvidenceBaseSchema.omit({ location: true });
		checkAuthorityState = (evidence, context) => {
			if (evidence.authority === "static-relationship-inference" && evidence.state !== "inferred") context.addIssue({
				code: "custom",
				path: ["state"],
				message: "Static relationship authority must remain inferred"
			});
			if (evidence.authority === "cross-layer-reconciliation" && evidence.state !== "inferred") context.addIssue({
				code: "custom",
				path: ["state"],
				message: "Cross-layer reconciliation authority must remain inferred"
			});
			if (evidence.authority === "cross-version-comparison" && evidence.state !== "inferred") context.addIssue({
				code: "custom",
				path: ["state"],
				message: "Cross-version comparison authority must remain inferred"
			});
			if (evidence.authority === "unknown" && !["unknown", "unavailable"].includes(evidence.state)) context.addIssue({
				code: "custom",
				path: ["state"],
				message: "Unknown authority cannot claim an observed fact"
			});
		};
		checkStateConfidence = (evidence, context) => {
			if (["unknown", "unavailable"].includes(evidence.state) && (evidence.confidence !== "unknown" || evidence.limitations.length === 0)) context.addIssue({
				code: "custom",
				message: "Unknown and unavailable facts require unknown confidence and an explicit limitation"
			});
			if (evidence.state === "observed" && evidence.confidence === "unknown") context.addIssue({
				code: "custom",
				path: ["confidence"],
				message: "Observed facts require a bounded non-unknown confidence"
			});
			if (evidence.state === "inferred" && ![
				"high",
				"medium",
				"low"
			].includes(evidence.confidence)) context.addIssue({
				code: "custom",
				path: ["confidence"],
				message: "Inferred facts require high, medium, or low confidence"
			});
			if (evidence.confidence === "exact" && evidence.state !== "observed") context.addIssue({
				code: "custom",
				path: ["confidence"],
				message: "Exact confidence is reserved for observed facts"
			});
		};
		checkTraceability = (evidence, context) => {
			if (evidence.state === "observed" && !evidence.location.available) context.addIssue({
				code: "custom",
				path: ["location"],
				message: "Observed facts require an actionable location"
			});
			if (evidence.state === "inferred" && evidence.limitations.length === 0) context.addIssue({
				code: "custom",
				path: ["limitations"],
				message: "Inferred facts require an explicit limitation"
			});
			if (evidence.coverage.status !== "complete" && evidence.limitations.length === 0) context.addIssue({
				code: "custom",
				path: ["limitations"],
				message: "Non-complete coverage requires an explicit limitation"
			});
		};
		checkArtifactBacking = (evidence, context) => {
			const artifactBacked = [
				"artifact-bytes",
				"ast-static-analysis",
				"controlled-replay",
				"native-analysis-provider",
				"managed-static-analysis"
			].includes(evidence.authority);
			if (artifactBacked && evidence.state !== "unavailable" && !evidence.artifact.available) context.addIssue({
				code: "custom",
				path: ["artifact"],
				message: "Artifact-backed facts require a content digest"
			});
		};
		applicationGraphEvidenceSchema = applicationGraphEvidenceBaseSchema.superRefine((evidence, context) => {
			checkAuthorityState(evidence, context);
			checkStateConfidence(evidence, context);
			checkTraceability(evidence, context);
			checkArtifactBacking(evidence, context);
		});
		applicationNodeIdentitySchema = z$1.discriminatedUnion("strategy", [
			z$1.strictObject({
				strategy: z$1.literal("content-digest"),
				stability: z$1.literal("global-exact"),
				sha256: digestSchema
			}),
			z$1.strictObject({
				strategy: z$1.literal("source-map-original"),
				stability: z$1.literal("source-map-exact"),
				source_map_sha256: digestSchema,
				original_source: z$1.string(),
				source_root: z$1.string().nullable(),
				source_sha256: digestSchema.nullable()
			}),
			z$1.strictObject({
				strategy: z$1.literal("canonical-path"),
				stability: z$1.literal("artifact-version"),
				artifact_sha256: digestSchema,
				path: relativePathSchema$1
			}),
			z$1.strictObject({
				strategy: z$1.literal("structural-fingerprint"),
				stability: z$1.literal("cross-version-inference"),
				algorithm: z$1.string().min(1),
				fingerprint_sha256: digestSchema,
				basis: z$1.array(z$1.enum([
					"syntax-tree",
					"control-flow",
					"imports",
					"exports",
					"literals",
					"api-usage"
				])).min(1)
			}),
			z$1.strictObject({
				strategy: z$1.literal("artifact-local-key"),
				stability: z$1.literal("artifact-version"),
				artifact_sha256: digestSchema,
				namespace: boundedKeySchema,
				key: z$1.string()
			}),
			z$1.strictObject({
				strategy: z$1.literal("runtime-instance"),
				stability: z$1.literal("capture-only"),
				capture_sha256: digestSchema,
				runtime_key: boundedTextSchema$2
			}),
			z$1.strictObject({
				strategy: z$1.literal("observation-fingerprint"),
				stability: z$1.literal("observation-only"),
				observation_sha256: digestSchema,
				scope: boundedTextSchema$2
			})
		]);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptApplicationGraphSchemas.js
var boundedTextSchema$1, IPC_COVERAGE_LIMITED_PAIRING_BASIS, JAVASCRIPT_APPLICATION_NODE_KINDS, applicationNodeKindSchema, JAVASCRIPT_APPLICATION_RELATIONS, applicationRelationSchema, applicationPropertiesSchema, applicationNodeObservationBaseSchema, applicationNodeObservationInputSchema, applicationNodeObservationSchema, applicationNodeInputSchema, applicationNodeSchema, applicationEdgeInputSchema, applicationEdgeSchema, javascriptApplicationGraphInputSchema, javascriptApplicationGraphRecordSchema;
function init_javascriptApplicationGraphSchemas() {
	return (init_javascriptApplicationGraphSchemas = __esmMin((() => {
		init_javascriptSourceMapPaths();
		init_javascriptApplicationEvidenceSchemas();
		init_jsonValue();
		init_digests();
		boundedTextSchema$1 = z$1.string().min(1);
		IPC_COVERAGE_LIMITED_PAIRING_BASIS = "observed-literal-channel-incomplete-coverage";
		JAVASCRIPT_APPLICATION_NODE_KINDS = [
			"package",
			"installer",
			"artifact",
			"asar-entry",
			"electron-main",
			"electron-preload",
			"electron-renderer",
			"electron-utility",
			"javascript-asset",
			"javascript-chunk",
			"javascript-module",
			"javascript-expression",
			"source-map",
			"source-module",
			"browser-window",
			"frame",
			"target",
			"context-bridge-api",
			"ipc-channel",
			"ipc-handler",
			"worker",
			"service-worker",
			"endpoint",
			"storage",
			"native-addon",
			"native-export",
			"managed-assembly",
			"managed-module",
			"managed-type",
			"managed-method",
			"managed-field",
			"managed-pinvoke-import",
			"managed-native-implementation",
			"runtime-script-instance",
			"unknown"
		];
		applicationNodeKindSchema = z$1.enum(JAVASCRIPT_APPLICATION_NODE_KINDS);
		JAVASCRIPT_APPLICATION_RELATIONS = [
			"contains",
			"loads",
			"imports",
			"maps_to",
			"exposes",
			"sends",
			"invokes",
			"handles",
			"calls",
			"accesses",
			"persists_to",
			"observed_as",
			"changed_from"
		];
		applicationRelationSchema = z$1.enum(JAVASCRIPT_APPLICATION_RELATIONS);
		applicationPropertiesSchema = z$1.record(z$1.string().min(1), jsonValueSchema);
		applicationNodeObservationBaseSchema = z$1.strictObject({
			label: z$1.string().min(1).nullable(),
			source_map_reference: javascriptSourceMapReferenceSchema.nullable(),
			properties: applicationPropertiesSchema,
			evidence: applicationGraphEvidenceSchema
		});
		applicationNodeObservationInputSchema = applicationNodeObservationBaseSchema.extend({ source_map_reference: javascriptSourceMapReferenceSchema.nullable().default(null) });
		applicationNodeObservationSchema = applicationNodeObservationBaseSchema.extend({
			observation_id: prefixedDigestSchema("jag_observation"),
			identifier_strategy: z$1.strictObject({
				strategy: z$1.literal("semantic-content-sha256"),
				stability: z$1.literal("observation-exact")
			})
		});
		applicationNodeInputSchema = z$1.strictObject({
			kind: applicationNodeKindSchema,
			identity: applicationNodeIdentitySchema,
			observations: z$1.array(applicationNodeObservationInputSchema).min(1)
		});
		applicationNodeSchema = z$1.strictObject({
			node_id: prefixedDigestSchema("jag_node"),
			kind: applicationNodeKindSchema,
			identity: applicationNodeIdentitySchema,
			observations: z$1.array(applicationNodeObservationSchema).min(1)
		});
		applicationEdgeInputSchema = z$1.strictObject({
			source_node_id: prefixedDigestSchema("jag_node"),
			target_node_id: prefixedDigestSchema("jag_node"),
			relation: applicationRelationSchema,
			properties: applicationPropertiesSchema,
			evidence: applicationGraphEvidenceSchema
		});
		applicationEdgeSchema = applicationEdgeInputSchema.extend({
			edge_id: prefixedDigestSchema("jag_edge"),
			identifier_strategy: z$1.strictObject({
				strategy: z$1.literal("semantic-content-sha256"),
				stability: z$1.literal("relationship-exact")
			})
		});
		javascriptApplicationGraphInputSchema = z$1.strictObject({
			schema: z$1.literal("JavaScriptApplicationGraph"),
			root_node_ids: z$1.array(prefixedDigestSchema("jag_node")).min(1),
			nodes: z$1.array(applicationNodeSchema).min(1),
			edges: z$1.array(applicationEdgeSchema),
			coverage: applicationCoverageSchema,
			limitations: z$1.array(boundedTextSchema$1)
		});
		javascriptApplicationGraphRecordSchema = javascriptApplicationGraphInputSchema.extend({ graph_id: prefixedDigestSchema("jag") });
	})))();
}

//#endregion
//#region dist/domain/apple/machoTargetSelection.js
var machoTargetSelectionSchema, profileMachoTargetSelection, MACHO_CPU_TYPES, machoSliceArchitectureSchema, machoTargetSelectionMatchesArchitecture, machoSelectionContainsRange, machoTargetSelectionMatchesFormat, sameMachoTargetSelection, metadataReportSubjectFormat, selectedSliceAgreesWithReport;
function init_machoTargetSelection() {
	return (init_machoTargetSelection = __esmMin((() => {
		machoTargetSelectionSchema = z$1.strictObject({
			kind: z$1.literal("macho-selected-image-v1"),
			container: z$1.enum(["thin", "fat"]),
			offset: z$1.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
			byte_length: z$1.number().int().positive().max(Number.MAX_SAFE_INTEGER),
			cpu_type: z$1.number().int().nonnegative().max(4294967295),
			/** Keep the complete raw subtype, including capability bits. */
			cpu_subtype: z$1.number().int().nonnegative().max(4294967295),
			container_table_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable()
		}).superRefine((selection, context) => {
			if (selection.container === "thin" && (selection.offset !== 0 || selection.container_table_sha256 !== null) || selection.container === "fat" && selection.container_table_sha256 === null) context.addIssue({
				code: "custom",
				message: "Invalid Mach-O container identity"
			});
		});
		profileMachoTargetSelection = (profile) => {
			const raw = profile?.parameters.target_selection;
			if (raw === undefined) return undefined;
			const parsed = machoTargetSelectionSchema.safeParse(raw);
			return parsed.success ? parsed.data : undefined;
		};
		MACHO_CPU_TYPES = {
			x86: 7,
			x86_64: 16777223,
			arm: 12,
			arm64: 16777228
		};
		machoSliceArchitectureSchema = z$1.enum([
			"x86",
			"x86_64",
			"arm",
			"arm64"
		]).describe("CPU family of the slice to read from a universal (FAT) Mach-O. Required for universal files and rejected for every other image.");
		machoTargetSelectionMatchesArchitecture = (selection, architecture) => {
			const cpuTypes = MACHO_CPU_TYPES;
			return cpuTypes[architecture] === selection.cpu_type;
		};
		machoSelectionContainsRange = (selection, fileBytes, offset, bytes) => selection.offset + selection.byte_length <= fileBytes && offset >= selection.offset && bytes <= selection.offset + selection.byte_length - offset;
		machoTargetSelectionMatchesFormat = (selection, format) => selection.container === (format === "mach-o" ? "thin" : "fat");
		sameMachoTargetSelection = (left, right) => left !== undefined && right !== undefined && left.container === right.container && left.offset === right.offset && left.byte_length === right.byte_length && left.cpu_type === right.cpu_type && left.cpu_subtype === right.cpu_subtype && left.container_table_sha256 === right.container_table_sha256;
		metadataReportSubjectFormat = (report) => report.format !== "macho" ? report.format : report.selected_slice === undefined ? "mach-o" : "mach-o-universal";
		selectedSliceAgreesWithReport = (selection, format, architecture) => selection.container === "fat" && format === "macho" && architecture !== undefined && machoTargetSelectionMatchesArchitecture(selection, architecture);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticGraphSchemas.js
var boundedTextSchema, semanticNodeIdSchema, semanticRelationIdSchema, semanticUnknownIdSchema, semanticEvidenceContextIdSchema, javaScriptSemanticEvidenceContextSchema, javaScriptSemanticEvidenceReferenceSchema, JAVASCRIPT_SEMANTIC_NODE_KINDS, JAVASCRIPT_SEMANTIC_RELATION_FAMILIES, JAVASCRIPT_SEMANTIC_RELATIONS, JAVASCRIPT_SEMANTIC_RELATION_FAMILY, relativePathSchema, semanticPropertiesSchema, semanticNodeIdentitySchema, javaScriptSemanticNodeInputSchema, javaScriptSemanticNodeSchema, javaScriptSemanticRelationInputSchema, javaScriptSemanticRelationSchema, JAVASCRIPT_SEMANTIC_UNKNOWN_REASONS, javaScriptSemanticUnknownOmissionSchema, javaScriptSemanticUnknownOmissionsSchema, javaScriptSemanticUnknownInputSchema, javaScriptSemanticUnknownSchema, fingerprintComponentsSchema, javaScriptSemanticFingerprintInputSchema, javaScriptSemanticFingerprintSchema, familyCoverageSchema, graphCoverageSchema, javaScriptSemanticGraphInputSchema, javaScriptSemanticGraphRecordSchema;
function init_javascriptSemanticGraphSchemas() {
	return (init_javascriptSemanticGraphSchemas = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_javascriptApplicationEvidenceSchemas();
		init_jsonValue();
		init_digests();
		boundedTextSchema = z$1.string().min(1);
		semanticNodeIdSchema = prefixedDigestSchema("jsrg_node");
		semanticRelationIdSchema = z$1.string().regex(/^jsrg_relation_[a-f0-9]{64}$/u);
		semanticUnknownIdSchema = z$1.string().regex(/^jsrg_unknown_[a-f0-9]{64}$/u);
		semanticEvidenceContextIdSchema = z$1.string().regex(/^jsrg_evidence_[a-f0-9]{64}$/u);
		javaScriptSemanticEvidenceContextSchema = applicationGraphEvidenceContextSchema.extend({ context_id: semanticEvidenceContextIdSchema });
		javaScriptSemanticEvidenceReferenceSchema = z$1.strictObject({
			context_id: semanticEvidenceContextIdSchema,
			location: applicationGraphEvidenceLocationSchema
		});
		JAVASCRIPT_SEMANTIC_NODE_KINDS = [
			"module",
			"function",
			"parameter",
			"binding",
			"expression",
			"literal",
			"property-slot",
			"call-site",
			"return-site",
			"closure-capture",
			"promise",
			"task",
			"event",
			"listener",
			"timer",
			"child-process",
			"stdio",
			"signal",
			"config-source",
			"request",
			"response",
			"boundary",
			"resource",
			"unknown-frontier"
		];
		JAVASCRIPT_SEMANTIC_RELATION_FAMILIES = [
			"boundary",
			"call-flow",
			"child-process",
			"closure",
			"configuration",
			"data-flow",
			"event",
			"object-flow",
			"promise-ownership",
			"request",
			"resource-lifecycle",
			"timer"
		];
		JAVASCRIPT_SEMANTIC_RELATIONS = [
			"acquires",
			"aggregates",
			"aliases",
			"argument-to-parameter",
			"awaits",
			"calls",
			"cancels-timer",
			"captures",
			"chains",
			"coerces",
			"connects-stdio",
			"consumed-by",
			"constructs-request",
			"creates-promise",
			"defaults",
			"defines",
			"destructures",
			"detaches-task",
			"dispatches-candidate",
			"forwards-signal",
			"influences",
			"listens-error",
			"listens-exit",
			"owns",
			"overrides",
			"parses",
			"reads",
			"reads-argv",
			"reads-config",
			"reads-environment",
			"reads-property",
			"registers-listener",
			"releases",
			"removes-listener",
			"returns-task",
			"returns-to-call",
			"schedules-timer",
			"spawns",
			"spreads",
			"supplies-argv",
			"supplies-env",
			"supplies-request-field",
			"validates",
			"writes",
			"writes-property"
		];
		JAVASCRIPT_SEMANTIC_RELATION_FAMILY = {
			acquires: "resource-lifecycle",
			aggregates: "promise-ownership",
			aliases: "data-flow",
			"argument-to-parameter": "call-flow",
			awaits: "promise-ownership",
			calls: "call-flow",
			"cancels-timer": "timer",
			captures: "closure",
			chains: "promise-ownership",
			coerces: "boundary",
			"connects-stdio": "child-process",
			"consumed-by": "request",
			"constructs-request": "request",
			"creates-promise": "promise-ownership",
			defaults: "configuration",
			defines: "data-flow",
			destructures: "object-flow",
			"detaches-task": "promise-ownership",
			"dispatches-candidate": "event",
			"forwards-signal": "child-process",
			influences: "data-flow",
			"listens-error": "child-process",
			"listens-exit": "child-process",
			owns: "promise-ownership",
			overrides: "configuration",
			parses: "boundary",
			reads: "data-flow",
			"reads-argv": "configuration",
			"reads-config": "configuration",
			"reads-environment": "configuration",
			"reads-property": "object-flow",
			"registers-listener": "event",
			releases: "resource-lifecycle",
			"removes-listener": "event",
			"returns-task": "promise-ownership",
			"returns-to-call": "call-flow",
			"schedules-timer": "timer",
			spawns: "child-process",
			spreads: "object-flow",
			"supplies-argv": "child-process",
			"supplies-env": "child-process",
			"supplies-request-field": "request",
			validates: "boundary",
			writes: "data-flow",
			"writes-property": "object-flow"
		};
		relativePathSchema = z$1.string().min(1).refine((path) => !path.startsWith("/") && path.split("/").every((part) => ![
			"",
			".",
			".."
		].includes(part)), "Expected a normalized relative POSIX path without traversal");
		semanticPropertiesSchema = z$1.record(z$1.string().min(1), jsonValueSchema);
		semanticNodeIdentitySchema = z$1.strictObject({
			artifact_sha256: digestSchema,
			module_path: relativePathSchema,
			source_range: javascriptSourceRangeSchema.nullable(),
			role_key: z$1.string().min(1)
		});
		javaScriptSemanticNodeInputSchema = z$1.strictObject({
			kind: z$1.enum(JAVASCRIPT_SEMANTIC_NODE_KINDS),
			identity: semanticNodeIdentitySchema,
			function_node_id: semanticNodeIdSchema.nullable(),
			application_node_ids: z$1.array(prefixedDigestSchema("jag_node")),
			label: z$1.string().min(1).nullable(),
			properties: semanticPropertiesSchema,
			evidence: applicationGraphEvidenceSchema
		});
		javaScriptSemanticNodeSchema = javaScriptSemanticNodeInputSchema.extend({
			evidence: javaScriptSemanticEvidenceReferenceSchema,
			node_id: semanticNodeIdSchema.describe("SHA-256 of the node kind and identity; stable for one artifact version.")
		});
		javaScriptSemanticRelationInputSchema = z$1.strictObject({
			source_node_id: semanticNodeIdSchema,
			target_node_id: semanticNodeIdSchema,
			relation: z$1.enum(JAVASCRIPT_SEMANTIC_RELATIONS),
			resolution: z$1.enum(["resolved", "candidate"]),
			properties: semanticPropertiesSchema,
			evidence: applicationGraphEvidenceSchema
		});
		javaScriptSemanticRelationSchema = javaScriptSemanticRelationInputSchema.extend({
			evidence: javaScriptSemanticEvidenceReferenceSchema,
			relation_id: semanticRelationIdSchema.describe("SHA-256 of the exact relation content, including its evidence reference.")
		});
		JAVASCRIPT_SEMANTIC_UNKNOWN_REASONS = [
			"ambiguous-target",
			"bound-reached",
			"dynamic-call",
			"dynamic-property",
			"dynamic-scope",
			"eval-or-generated-code",
			"incomplete-module",
			"missing-source",
			"resource-limit",
			"unknown-value",
			"unsupported-syntax"
		];
		javaScriptSemanticUnknownOmissionSchema = z$1.strictObject({
			family: z$1.enum(JAVASCRIPT_SEMANTIC_RELATION_FAMILIES),
			reason: z$1.enum(JAVASCRIPT_SEMANTIC_UNKNOWN_REASONS),
			occurrences: z$1.int().positive()
		});
		javaScriptSemanticUnknownOmissionsSchema = z$1.array(javaScriptSemanticUnknownOmissionSchema).min(1).max(JAVASCRIPT_SEMANTIC_RELATION_FAMILIES.length * JAVASCRIPT_SEMANTIC_UNKNOWN_REASONS.length);
		javaScriptSemanticUnknownInputSchema = z$1.strictObject({
			node_id: semanticNodeIdSchema.nullable(),
			family: z$1.enum(JAVASCRIPT_SEMANTIC_RELATION_FAMILIES),
			relation_kinds: z$1.array(z$1.enum(JAVASCRIPT_SEMANTIC_RELATIONS)).min(1),
			reason: z$1.enum(JAVASCRIPT_SEMANTIC_UNKNOWN_REASONS),
			detail: boundedTextSchema,
			candidate_node_ids: z$1.array(semanticNodeIdSchema),
			evidence: applicationGraphEvidenceSchema
		});
		javaScriptSemanticUnknownSchema = javaScriptSemanticUnknownInputSchema.extend({
			evidence: javaScriptSemanticEvidenceReferenceSchema,
			unknown_id: semanticUnknownIdSchema
		});
		fingerprintComponentsSchema = z$1.strictObject({
			parameter_arity: z$1.int().min(0),
			normalized_ast_sha256: digestSchema,
			control_flow_sha256: digestSchema,
			relation_shape_sha256: digestSchema,
			literal_set_sha256: digestSchema,
			effects: z$1.array(z$1.enum([
				"async",
				"child-process",
				"event",
				"network",
				"promise",
				"resource",
				"timer"
			]))
		});
		javaScriptSemanticFingerprintInputSchema = z$1.strictObject({
			function_node_id: semanticNodeIdSchema,
			algorithm: z$1.literal("rea.javascript-semantic-function"),
			status: z$1.enum([
				"complete",
				"partial",
				"unavailable"
			]),
			components: fingerprintComponentsSchema,
			limitations: z$1.array(boundedTextSchema),
			evidence: applicationGraphEvidenceSchema
		});
		javaScriptSemanticFingerprintSchema = javaScriptSemanticFingerprintInputSchema.extend({
			evidence: javaScriptSemanticEvidenceReferenceSchema,
			fingerprint_id: prefixedDigestSchema("jsrg_fingerprint"),
			fingerprint_sha256: digestSchema
		});
		familyCoverageSchema = z$1.strictObject({
			family: z$1.enum(JAVASCRIPT_SEMANTIC_RELATION_FAMILIES),
			status: z$1.enum([
				"complete",
				"partial",
				"unknown",
				"unsupported"
			]),
			retained_relations: z$1.int().min(0),
			omitted_relations: z$1.int().min(0).nullable(),
			unknown_ids: z$1.array(semanticUnknownIdSchema)
		});
		graphCoverageSchema = z$1.strictObject({
			status: z$1.enum([
				"complete",
				"partial",
				"unknown",
				"unavailable"
			]),
			truncated: z$1.boolean(),
			omitted_unknown_occurrences: javaScriptSemanticUnknownOmissionsSchema.exactOptional(),
			omitted_nodes: z$1.int().min(0).nullable(),
			omitted_relations: z$1.int().min(0).nullable(),
			limits: z$1.array(z$1.strictObject({
				name: z$1.string().min(1),
				value: z$1.int().min(0),
				unit: z$1.enum([
					"items",
					"bytes",
					"milliseconds",
					"depth",
					"other"
				])
			})),
			families: z$1.array(familyCoverageSchema).length(12)
		});
		javaScriptSemanticGraphInputSchema = z$1.strictObject({
			schema: z$1.literal("JavaScriptSemanticRelationGraph"),
			root_artifact_sha256: digestSchema,
			application_graph_id: prefixedDigestSchema("jag"),
			root_node_ids: z$1.array(semanticNodeIdSchema).min(1),
			evidence_contexts: z$1.array(javaScriptSemanticEvidenceContextSchema),
			nodes: z$1.array(javaScriptSemanticNodeSchema).min(1),
			relations: z$1.array(javaScriptSemanticRelationSchema),
			fingerprints: z$1.array(javaScriptSemanticFingerprintSchema),
			unknowns: z$1.array(javaScriptSemanticUnknownSchema),
			coverage: graphCoverageSchema,
			limitations: z$1.array(boundedTextSchema)
		});
		javaScriptSemanticGraphRecordSchema = javaScriptSemanticGraphInputSchema.extend({ graph_id: prefixedDigestSchema("jsrg") });
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSourceSelection.js
var javaScriptSourcePathsSchema, javaScriptSourceSelectionSchema;
function init_javascriptSourceSelection() {
	return (init_javascriptSourceSelection = __esmMin((() => {
		javaScriptSourcePathsSchema = z$1.array(z$1.string().min(1)).min(1).describe("Exact relevant file paths from the artifact inventory, relative to the application root, analyzed in first-request order before unselected scopes; no globs or implicit dependencies. Omit to analyze all sources.");
		javaScriptSourceSelectionSchema = z$1.strictObject({
			requested_paths: javaScriptSourcePathsSchema,
			unselected_files: z$1.int().min(0)
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticValueTypes.js
var javaScriptSemanticResourceLimitSchema;
function init_javascriptSemanticValueTypes() {
	return (init_javascriptSemanticValueTypes = __esmMin((() => {
		javaScriptSemanticResourceLimitSchema = z$1.enum([
			"primitive-candidates",
			"primitive-bytes",
			"expression-depth",
			"getter-expansion",
			"alias-selections"
		]);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptStaticCoverage.js
var javaScriptStaticCoverageSchema, javaScriptStaticParseStatus, unexaminedJavaScriptStaticCoverage;
function init_javascriptStaticCoverage() {
	return (init_javascriptStaticCoverage = __esmMin((() => {
		init_javascriptSemanticValueTypes();
		javaScriptStaticCoverageSchema = z$1.strictObject({
			syntax: z$1.discriminatedUnion("status", [
				z$1.strictObject({
					status: z$1.literal("complete"),
					error_count: z$1.literal(0)
				}),
				z$1.strictObject({
					status: z$1.literal("recovered"),
					error_count: z$1.int().positive()
				}),
				z$1.strictObject({
					status: z$1.literal("failed"),
					error_count: z$1.null()
				}),
				z$1.strictObject({
					status: z$1.literal("not-examined"),
					error_count: z$1.null()
				})
			]),
			semantics: z$1.strictObject({
				unknown_findings: z$1.int().nonnegative().nullable(),
				uncertainty: z$1.array(z$1.enum([
					"dynamic-findings",
					"returned-reference-widening",
					"type-only-module-side-effect"
				]))
			}),
			examination: z$1.strictObject({
				status: z$1.enum([
					"complete",
					"limited",
					"not-examined"
				]),
				semantic_resource_limits: z$1.array(javaScriptSemanticResourceLimitSchema),
				electron_call_paths_limited: z$1.boolean()
			}),
			applicability: z$1.strictObject({ electron: z$1.enum(["observed", "unknown"]) }),
			unexamined_reason: z$1.string().min(1).exactOptional()
		});
		javaScriptStaticParseStatus = (coverage) => coverage.syntax.status === "failed" || coverage.syntax.status === "not-examined" ? "failed" : coverage.syntax.status === "recovered" || (coverage.semantics.unknown_findings ?? 0) > 0 || coverage.examination.semantic_resource_limits.includes("alias-selections") ? "partial" : "complete";
		unexaminedJavaScriptStaticCoverage = (reason) => ({
			syntax: {
				status: "not-examined",
				error_count: null
			},
			semantics: {
				unknown_findings: null,
				uncertainty: []
			},
			examination: {
				status: "not-examined",
				semantic_resource_limits: [],
				electron_call_paths_limited: false
			},
			applicability: { electron: "unknown" },
			unexamined_reason: reason
		});
	})))();
}

//#endregion
//#region dist/domain/native/nativeDeadlines.js
var MAX_NATIVE_TIMER_MS, DEFAULT_NATIVE_COMMAND_TIMEOUT_MS, DEFAULT_NATIVE_UI_DEADLINE_MS, DEFAULT_PWNTOOLS_TIMEOUT_MS, NATIVE_UI_WAIT_STEP_MAX_MS, nativeDeadlineMsSchema, deadlineField, nativeCommandTimeoutField, nativeUiDeadlineField, pwntoolsTimeoutField, readNativeDeadline, nativeDeadlineRecovery, fixedNativeAllowance;
function init_nativeDeadlines() {
	return (init_nativeDeadlines = __esmMin((() => {
		init_fixedAllowanceRemediation();
		MAX_NATIVE_TIMER_MS = 2147483647;
		DEFAULT_NATIVE_COMMAND_TIMEOUT_MS = 6e4;
		DEFAULT_NATIVE_UI_DEADLINE_MS = 18e4;
		DEFAULT_PWNTOOLS_TIMEOUT_MS = 3e4;
		NATIVE_UI_WAIT_STEP_MAX_MS = 18e4;
		nativeDeadlineMsSchema = z$1.number().int().min(1).max(MAX_NATIVE_TIMER_MS);
		deadlineField = (description) => nativeDeadlineMsSchema.optional().describe(description);
		nativeCommandTimeoutField = deadlineField("Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms because command_timeout_ms is the separate one-shot objdump and rizin deadline (default 120000).");
		nativeUiDeadlineField = deadlineField("Deadline in milliseconds for this UI observation or scenario, including helper preparation and captures. Omitted means 180000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte scenario output allowance or the 180000 ms cap on one wait step. A partial observation may already be retained when this deadline expires.");
		pwntoolsTimeoutField = deadlineField("Deadline in milliseconds for each owned pwntools command in this call. Omitted means 30000. Integer from 1 to 2147483647. Applies on the next call. Does not raise cpuSeconds 30 or the output (67108864 bytes), diagnostic (1048576 bytes), or address-space (3221225472 bytes) allowances. Artifact admission stays REA_PWNTOOLS_MAX_INPUT_BYTES (default 33554432 bytes).");
		readNativeDeadline = (value, defaultMs) => {
			if (value === undefined) return {
				ok: true,
				timeoutMs: defaultMs
			};
			const parsed = nativeDeadlineMsSchema.safeParse(value);
			if (parsed.success) return {
				ok: true,
				timeoutMs: parsed.data
			};
			const invalidType = parsed.error.issues.some((issue) => issue.code === "invalid_type");
			return {
				ok: false,
				reason: invalidType ? "invalid_type" : "out_of_range",
				message: `Expected an integer from 1 to ${String(MAX_NATIVE_TIMER_MS)} milliseconds; received ${JSON.stringify(value)}. Omitted means ${String(defaultMs)}.`
			};
		};
		nativeDeadlineRecovery = (input) => {
			const atMaximum = input.timeoutMs >= MAX_NATIVE_TIMER_MS;
			const adjustment = atMaximum ? `${input.setting} (${input.cliFlag} on the CLI) is already at the maximum ${String(MAX_NATIVE_TIMER_MS)} ms; do not increase it.` : `Increase ${input.setting} above ${String(input.timeoutMs)} (integer milliseconds from 1 to ${String(MAX_NATIVE_TIMER_MS)}; omitted means ${String(input.defaultMs)}), or pass ${input.cliFlag} on the CLI. A change applies on the next call.`;
			return {
				userMessage: `This request reached REA's ${input.phase} of ${String(input.timeoutMs)} ms (${input.setting}). This is a server/provider deadline, not the MCP client deadline.${input.detail ?? ""}`,
				remediationAction: `${adjustment} ${input.unchanged} Allow execution, cleanup, and delivery headroom in the outer MCP client deadline. Confirm outstanding work and cleanup before retrying.`
			};
		};
		fixedNativeAllowance = (allowance, kind, valueWithUnits) => ({
			retryable: false,
			remediationAction: `${fixedAllowanceRemediation(allowance, kind)} This release has no runtime override. The allowance is ${valueWithUnits}.`
		});
	})))();
}

//#endregion
//#region dist/domain/apple/bundleResourceRoot.js
var bundleResourceRootSchema, bundleResourceBoundResultSchema;
function init_bundleResourceRoot() {
	return (init_bundleResourceRoot = __esmMin((() => {
		bundleResourceRootSchema = z$1.strictObject({
			caller_path: z$1.string().min(1),
			canonical_path: z$1.string().min(1),
			info_plist_path: z$1.string().min(1),
			layout: z$1.enum(["contents", "root"]),
			executable_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable()
		});
		bundleResourceBoundResultSchema = (executableSha256, fields) => z$1.union([z$1.strictObject({
			target_sha256: executableSha256,
			resource_root: bundleResourceRootSchema.optional(),
			...fields
		}), z$1.strictObject({
			target_sha256: z$1.null(),
			resource_root: bundleResourceRootSchema,
			...fields
		})]);
	})))();
}

//#endregion
//#region dist/domain/zodCollectionSteps.js
/** Elements validated between yields, in the issues and paths a whole-array parse reports. */
function* parseElementSteps(element, values, path, issues) {
	const parsed = [];
	for (const [index, value] of values.entries()) {
		if (index % 64 === 0) yield;
		const result = element.safeParse(value);
		if (result.success) parsed.push(result.data);
		else issues.push(...result.error.issues.map((issue) => ({
			...issue,
			path: [
				...path,
				index,
				...issue.path
			]
		})));
	}
	return parsed;
}
var arrayContainerSchema;
function init_zodCollectionSteps() {
	return (init_zodCollectionSteps = __esmMin((() => {
		arrayContainerSchema = (array) => array.clone({
			...array.def,
			element: z$1.unknown()
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptApplicationGraph.js
function* checkGraphContentSteps$1(graph, context) {
	sortedUniqueIssue$1(graph.root_node_ids, ["root_node_ids"], "Root nodes", context);
	sortedUniqueIssue$1(graph.nodes.map(({ node_id: id }) => id), ["nodes"], "Nodes", context);
	sortedUniqueIssue$1(graph.edges.map(({ edge_id: id }) => id), ["edges"], "Edges", context);
	sortedUniqueIssue$1(graph.limitations, ["limitations"], "Graph limitations", context);
	sortedUniqueIssue$1(graph.coverage.limits.map(limitKey), ["coverage", "limits"], "Graph limits", context);
	if (graph.coverage.status !== "complete" && graph.limitations.length === 0) context.addIssue({
		code: "custom",
		message: "Non-complete graph coverage requires an explicit limitation",
		path: ["limitations"]
	});
	const nodesById = new Map(graph.nodes.map((node) => [node.node_id, node]));
	for (const root of graph.root_node_ids) if (!nodesById.has(root)) context.addIssue({
		code: "custom",
		message: "Root identifier must name a graph node",
		path: ["root_node_ids"]
	});
	for (const [index, node] of graph.nodes.entries()) {
		if (index % 64 === 0) yield;
		checkNode(node, index, context);
	}
	for (const [index, edge] of graph.edges.entries()) {
		if (index % 64 === 0) yield;
		const { edge_id: identifier, ...semantic } = edge;
		if (identifier !== edgeId(semantic)) context.addIssue({
			code: "custom",
			message: "Edge identifier does not match its semantic content",
			path: [
				"edges",
				index,
				"edge_id"
			]
		});
		if (!nodesById.has(edge.source_node_id) || !nodesById.has(edge.target_node_id)) context.addIssue({
			code: "custom",
			message: "Edge endpoints must name graph nodes",
			path: ["edges", index]
		});
		if (edge.source_node_id === edge.target_node_id) context.addIssue({
			code: "custom",
			message: "Application graph edges cannot be self-referential",
			path: ["edges", index]
		});
		if (edge.relation === "changed_from" && nodesById.get(edge.source_node_id)?.kind !== nodesById.get(edge.target_node_id)?.kind) context.addIssue({
			code: "custom",
			message: "changed_from endpoints must have the same node kind",
			path: [
				"edges",
				index,
				"relation"
			]
		});
		checkEvidenceNormalization(edge.evidence, [
			"edges",
			index,
			"evidence"
		], context);
	}
}
function* parseAndSealApplicationGraphSteps(container) {
	const issues = [];
	const parsed = {
		...container,
		nodes: yield* parseElementSteps(applicationGraphShape.nodes.element, container.nodes, ["nodes"], issues),
		edges: yield* parseElementSteps(applicationGraphShape.edges.element, container.edges, ["edges"], issues)
	};
	if (issues.length > 0) throw new z$1.ZodError(issues);
	const content = normalizeGraphInput$1(parsed);
	let invalid = false;
	yield* checkGraphContentSteps$1(content, { addIssue: () => {
		invalid = true;
	} });
	if (invalid) {
		javascriptApplicationGraphContentSchema.parse(content);
		throw new TypeError("Application graph checks disagree with its schema");
	}
	return yield* sealValidatedApplicationGraphSteps({
		...content,
		graph_id: `jag_${yield* canonicalJsonDigestSteps(content)}`
	});
}
function* sealValidatedApplicationGraphSteps(graph) {
	yield* freezeOwnedJsonSnapshotSteps(graph);
	validatedImmutableApplicationGraphs.add(graph);
	return graph;
}
var OBSERVATION_IDENTIFIER_STRATEGY, EDGE_IDENTIFIER_STRATEGY, limitKey, normalizeLimits, normalizeEvidence$1, normalizeIdentity, nodeSemantic, nodeId, observationSemantic, observationId, edgeId, sortedUniqueIssue$1, checkEvidenceNormalization, sourceMapObservationMatchesIdentity, observationMatchesIdentity, checkNode, checkGraphContent$1, checkGraphInvariants, javascriptApplicationGraphSchema, javascriptApplicationGraphContentSchema, createJavaScriptApplicationNode, mergeJavaScriptApplicationNodes, createJavaScriptApplicationEdge, createJavaScriptApplicationGraph, normalizeGraphInput$1, validatedImmutableApplicationGraphs, createImmutableJavaScriptApplicationGraphSteps, applicationGraphShape, applicationGraphContainerSchema, sealTransferredJavaScriptApplicationGraphSteps, isValidatedImmutableJavaScriptApplicationGraph, parseJavaScriptApplicationGraph, computeJavaScriptApplicationGraphSha256, serializeJavaScriptApplicationGraph;
function init_javascriptApplicationGraph() {
	return (init_javascriptApplicationGraph = __esmMin((() => {
		init_zodCollectionSteps();
		init_canonicalJsonDigestSteps();
		init_comparisonSemantics();
		init_canonicalDigest();
		init_canonicalOrdering();
		init_unicodeCodePointOrder();
		init_immutableJson();
		init_javascriptApplicationGraphSchemas();
		OBSERVATION_IDENTIFIER_STRATEGY = {
			strategy: "semantic-content-sha256",
			stability: "observation-exact"
		};
		EDGE_IDENTIFIER_STRATEGY = {
			strategy: "semantic-content-sha256",
			stability: "relationship-exact"
		};
		limitKey = (limit) => canonicalJson(limit, "JavaScript Application Graph");
		normalizeLimits = (limits) => [...new Map(limits.map((limit) => [limitKey(limit), limit])).values()].sort((left, right) => compareUnicodeCodePoints(limitKey(left), limitKey(right)));
		normalizeEvidence$1 = (evidence) => ({
			...evidence,
			coverage: {
				...evidence.coverage,
				limits: normalizeLimits(evidence.coverage.limits)
			},
			limitations: uniqueSorted$1(evidence.limitations),
			evidence_ids: uniqueSorted$1(evidence.evidence_ids)
		});
		normalizeIdentity = (identity) => identity.strategy === "structural-fingerprint" ? {
			...identity,
			basis: uniqueSorted$1(identity.basis)
		} : identity;
		nodeSemantic = (node) => ({
			kind: node.kind,
			identity: node.identity
		});
		nodeId = (node) => `jag_node_${digestCanonicalValue(nodeSemantic(node), "JavaScript Application Graph")}`;
		observationSemantic = (nodeIdentifier, observation) => ({
			node_id: nodeIdentifier,
			...observation
		});
		observationId = (nodeIdentifier, observation) => `jag_observation_${digestCanonicalValue(observationSemantic(nodeIdentifier, observation))}`;
		edgeId = (edge) => `jag_edge_${digestCanonicalValue(edge, "JavaScript Application Graph")}`;
		sortedUniqueIssue$1 = (values, path, label, context) => {
			for (let index = 1; index < values.length; index += 1) {
				if (compareUnicodeCodePoints(values[index - 1] ?? "", values[index] ?? "") < 0) continue;
				context.addIssue({
					code: "custom",
					message: `${label} must be sorted and unique by Unicode code point`,
					path: [...path, index]
				});
				return;
			}
		};
		checkEvidenceNormalization = (evidence, path, context) => {
			sortedUniqueIssue$1(evidence.limitations, [...path, "limitations"], "Evidence limitations", context);
			sortedUniqueIssue$1(evidence.evidence_ids, [...path, "evidence_ids"], "Evidence identifiers", context);
			sortedUniqueIssue$1(evidence.coverage.limits.map(limitKey), [
				...path,
				"coverage",
				"limits"
			], "Evidence limits", context);
			const runtimeLocation = evidence.location.available && evidence.location.value.kind === "runtime";
			const staticAuthority = [
				"artifact-bytes",
				"ast-static-analysis",
				"static-relationship-inference",
				"native-analysis-provider",
				"managed-static-analysis"
			].includes(evidence.authority);
			if (runtimeLocation && staticAuthority) context.addIssue({
				code: "custom",
				message: "Static and native authorities cannot claim a runtime location",
				path: [...path, "location"]
			});
		};
		sourceMapObservationMatchesIdentity = (identity, observation) => {
			const { evidence, source_map_reference: reference } = observation;
			const sourceDigests = [observation.properties.content_sha256, observation.properties.source_sha256];
			const hasKnownSourceDigest = identity.source_sha256 !== null;
			const sourceDigestMatches = sourceDigests.every((digest) => digest === undefined || digest === null || digest === identity.source_sha256) && (!hasKnownSourceDigest || sourceDigests.includes(identity.source_sha256));
			const contentAvailabilityMatches = (observation.properties.content_available !== true || hasKnownSourceDigest) && (observation.properties.content_available !== false || !hasKnownSourceDigest);
			return sourceDigestMatches && contentAvailabilityMatches && reference !== null && evidence.state === "observed" && evidence.artifact.available && evidence.artifact.sha256 === identity.source_map_sha256 && reference.source_name === identity.original_source && reference.source_root === identity.source_root && evidence.location.available && evidence.location.value.kind === "artifact-path" && reference.map_path === evidence.location.value.path;
		};
		observationMatchesIdentity = (node, observation) => {
			const { identity } = node;
			const { evidence } = observation;
			if (identity.strategy === "content-digest") return evidence.state === "observed" && evidence.artifact.available && evidence.artifact.sha256 === identity.sha256;
			if (identity.strategy === "source-map-original") return sourceMapObservationMatchesIdentity(identity, observation);
			if (identity.strategy === "canonical-path") return evidence.artifact.available && evidence.artifact.sha256 === identity.artifact_sha256 && evidence.location.available && evidence.location.value.kind === "artifact-path" && evidence.location.value.path === identity.path;
			if (identity.strategy === "artifact-local-key") return evidence.artifact.available && evidence.artifact.sha256 === identity.artifact_sha256;
			if (identity.strategy === "runtime-instance") {
				if (!["passive-cdp-runtime", "controlled-replay"].includes(evidence.authority) || !evidence.location.available || evidence.location.value.kind !== "runtime") return false;
				const location = evidence.location.value;
				return location.capture_sha256 === identity.capture_sha256 && [
					location.target_key,
					location.frame_key,
					location.script_key
				].includes(identity.runtime_key);
			}
			if (identity.strategy === "structural-fingerprint") return evidence.state === "inferred";
			return evidence.state === "observed";
		};
		checkNode = (node, index, context) => {
			if (node.node_id !== nodeId(node)) context.addIssue({
				code: "custom",
				message: "Node identifier does not match its kind and identity",
				path: [
					"nodes",
					index,
					"node_id"
				]
			});
			if (node.identity.strategy === "structural-fingerprint" && canonicalJson(node.identity.basis, "JavaScript Application Graph") !== canonicalJson(uniqueSorted$1(node.identity.basis), "JavaScript Application Graph")) context.addIssue({
				code: "custom",
				message: "Structural fingerprint basis must be sorted and unique",
				path: [
					"nodes",
					index,
					"identity",
					"basis"
				]
			});
			sortedUniqueIssue$1(node.observations.map(({ observation_id: id }) => id), [
				"nodes",
				index,
				"observations"
			], "Node observations", context);
			for (const [observationIndex, observation] of node.observations.entries()) {
				const { observation_id: identifier, ...semantic } = observation;
				if (identifier !== observationId(node.node_id, semantic)) context.addIssue({
					code: "custom",
					message: "Observation identifier does not match its semantic content",
					path: [
						"nodes",
						index,
						"observations",
						observationIndex,
						"observation_id"
					]
				});
				if (node.identity.strategy === "source-map-original" && !observationMatchesIdentity(node, observation)) context.addIssue({
					code: "custom",
					message: "Source-map observation must retain its exact declaration and map location",
					path: [
						"nodes",
						index,
						"observations",
						observationIndex,
						"source_map_reference"
					]
				});
				checkEvidenceNormalization(observation.evidence, [
					"nodes",
					index,
					"observations",
					observationIndex,
					"evidence"
				], context);
			}
			if (!node.observations.some((observation) => observationMatchesIdentity(node, observation))) context.addIssue({
				code: "custom",
				message: "Node identity is not supported by a compatible observation",
				path: [
					"nodes",
					index,
					"identity"
				]
			});
		};
		checkGraphContent$1 = (graph, context) => {
			const steps = checkGraphContentSteps$1(graph, context);
			while (steps.next().done !== true);
		};
		checkGraphInvariants = (graph, context) => {
			checkGraphContent$1(graph, context);
			const { graph_id: identifier, ...semantic } = graph;
			if (identifier !== `jag_${digestCanonicalValue(semantic, "JavaScript Application Graph")}`) context.addIssue({
				code: "custom",
				message: "Graph identifier does not match its semantic content",
				path: ["graph_id"]
			});
		};
		javascriptApplicationGraphSchema = javascriptApplicationGraphRecordSchema.superRefine(checkGraphInvariants);
		javascriptApplicationGraphContentSchema = javascriptApplicationGraphInputSchema.superRefine(checkGraphContent$1);
		createJavaScriptApplicationNode = (input) => {
			const parsed = applicationNodeInputSchema.parse(input);
			for (const observation of parsed.observations) freezeJsonSnapshot(observation.properties);
			const identity = normalizeIdentity(parsed.identity);
			const identifier = nodeId({
				kind: parsed.kind,
				identity
			});
			const observations = parsed.observations.map((observation) => {
				const semantic = {
					...observation,
					evidence: normalizeEvidence$1(observation.evidence),
					identifier_strategy: OBSERVATION_IDENTIFIER_STRATEGY
				};
				return applicationNodeObservationSchema.parse({
					...semantic,
					observation_id: observationId(identifier, semantic)
				});
			}).sort((left, right) => compareUnicodeCodePoints(left.observation_id, right.observation_id));
			return applicationNodeSchema.parse({
				node_id: identifier,
				kind: parsed.kind,
				identity,
				observations
			});
		};
		mergeJavaScriptApplicationNodes = (nodes) => {
			const groups = new Map();
			for (const node of nodes) {
				const group = groups.get(node.node_id);
				if (group === undefined) {
					groups.set(node.node_id, {
						node,
						observations: new Map(node.observations.map((observation) => [observation.observation_id, observation]))
					});
					continue;
				}
				if (node.kind !== group.node.kind || canonicalJson(node.identity) !== canonicalJson(group.node.identity)) throw new TypeError("Colliding JAG node identifiers disagree");
				for (const observation of node.observations) group.observations.set(observation.observation_id, observation);
			}
			return [...groups.values()].map(({ node, observations }) => createJavaScriptApplicationNode({
				kind: node.kind,
				identity: node.identity,
				observations: [...observations.values()].map(({ observation_id: _id, identifier_strategy: _strategy, ...value }) => value)
			}));
		};
		createJavaScriptApplicationEdge = (input) => {
			const parsed = applicationEdgeInputSchema.parse(input);
			freezeJsonSnapshot(parsed.properties);
			const semantic = {
				...parsed,
				evidence: normalizeEvidence$1(parsed.evidence),
				identifier_strategy: EDGE_IDENTIFIER_STRATEGY
			};
			return applicationEdgeSchema.parse({
				...semantic,
				edge_id: edgeId(semantic)
			});
		};
		createJavaScriptApplicationGraph = (input) => {
			const semantic = normalizeGraphInput$1(javascriptApplicationGraphInputSchema.parse(input));
			const content = javascriptApplicationGraphContentSchema.parse(semantic);
			return {
				...content,
				graph_id: `jag_${digestCanonicalValue(content, "JavaScript Application Graph")}`
			};
		};
		normalizeGraphInput$1 = (parsed) => ({
			...parsed,
			root_node_ids: uniqueSorted$1(parsed.root_node_ids),
			nodes: [...parsed.nodes].sort((left, right) => compareUnicodeCodePoints(left.node_id, right.node_id)),
			edges: [...parsed.edges].sort((left, right) => compareUnicodeCodePoints(left.edge_id, right.edge_id)),
			coverage: {
				...parsed.coverage,
				limits: normalizeLimits(parsed.coverage.limits)
			},
			limitations: uniqueSorted$1(parsed.limitations)
		});
		validatedImmutableApplicationGraphs = new WeakSet();
		createImmutableJavaScriptApplicationGraphSteps = (input) => sealValidatedApplicationGraphSteps(createJavaScriptApplicationGraph(input));
		applicationGraphShape = javascriptApplicationGraphInputSchema.shape;
		applicationGraphContainerSchema = javascriptApplicationGraphInputSchema.extend({
			nodes: arrayContainerSchema(applicationGraphShape.nodes),
			edges: arrayContainerSchema(applicationGraphShape.edges)
		});
		sealTransferredJavaScriptApplicationGraphSteps = (input) => parseAndSealApplicationGraphSteps(applicationGraphContainerSchema.parse(input));
		isValidatedImmutableJavaScriptApplicationGraph = (value) => typeof value === "object" && value !== null && validatedImmutableApplicationGraphs.has(value);
		parseJavaScriptApplicationGraph = (input) => javascriptApplicationGraphSchema.parse(input);
		computeJavaScriptApplicationGraphSha256 = (input) => digestCanonicalValue(parseJavaScriptApplicationGraph(input), "JavaScript Application Graph");
		serializeJavaScriptApplicationGraph = (input) => canonicalJson(parseJavaScriptApplicationGraph(input), "JavaScript Application Graph");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticGraph.js
function* checkCoverageSteps(graph, context) {
	const omittedUnknowns = graph.coverage.omitted_unknown_occurrences ?? [];
	sortedUniqueIssue(omittedUnknowns.map(({ family, reason }) => `${family}:${reason}`), ["coverage", "omitted_unknown_occurrences"], "Unknown omission coverage", context);
	if (omittedUnknowns.length > 0 && (!graph.coverage.truncated || graph.coverage.status !== "partial")) context.addIssue({
		code: "custom",
		path: ["coverage"],
		message: "Omitted unknown occurrences require truncated partial coverage"
	});
	const families = graph.coverage.families.map(({ family }) => family);
	if (canonicalJson(families, "JavaScript semantic graph") !== canonicalJson(JAVASCRIPT_SEMANTIC_RELATION_FAMILIES, "JavaScript semantic graph")) context.addIssue({
		code: "custom",
		path: ["coverage", "families"],
		message: "Coverage must name every semantic relation family once in canonical order"
	});
	if (graph.coverage.status === "complete" && (graph.coverage.truncated || graph.coverage.omitted_nodes !== 0 || graph.coverage.omitted_relations !== 0 || graph.coverage.families.some(({ status }) => status !== "complete"))) context.addIssue({
		code: "custom",
		path: ["coverage"],
		message: "Complete graph coverage cannot omit or truncate semantic facts"
	});
	if (graph.coverage.truncated && graph.coverage.limits.length === 0) context.addIssue({
		code: "custom",
		path: ["coverage", "limits"],
		message: "Truncated graph coverage must identify an effective limit"
	});
	if (graph.coverage.truncated && graph.coverage.status !== "partial") context.addIssue({
		code: "custom",
		path: ["coverage", "status"],
		message: "Truncated semantic graph coverage must be partial"
	});
	if (graph.coverage.truncated && graph.coverage.omitted_nodes === 0 && graph.coverage.omitted_relations === 0 && omittedUnknowns.length === 0) context.addIssue({
		code: "custom",
		path: ["coverage"],
		message: "Truncated semantic graph coverage must acknowledge omitted facts"
	});
	const relationsByFamily = new Map(JAVASCRIPT_SEMANTIC_RELATION_FAMILIES.map((family) => [family, 0]));
	for (const [index, relation] of graph.relations.entries()) {
		if (index % 256 === 0) yield;
		const family = JAVASCRIPT_SEMANTIC_RELATION_FAMILY[relation.relation];
		relationsByFamily.set(family, (relationsByFamily.get(family) ?? 0) + 1);
	}
	const unknownsById = new Map();
	const unknownFamilies = new Set();
	for (const [index, unknown] of graph.unknowns.entries()) {
		if (index % 256 === 0) yield;
		unknownsById.set(unknown.unknown_id, unknown);
		unknownFamilies.add(unknown.family);
	}
	for (const [index, family] of graph.coverage.families.entries()) {
		if (family.retained_relations !== relationsByFamily.get(family.family)) context.addIssue({
			code: "custom",
			path: [
				"coverage",
				"families",
				index,
				"retained_relations"
			],
			message: "Family retained relation count does not match graph content"
		});
		if (family.unknown_ids.some((identifier) => unknownsById.get(identifier)?.family !== family.family)) context.addIssue({
			code: "custom",
			path: [
				"coverage",
				"families",
				index,
				"unknown_ids"
			],
			message: "Family coverage references an unknown from another family"
		});
		if (family.status === "complete" && (family.omitted_relations !== 0 || family.unknown_ids.length > 0 || unknownFamilies.has(family.family) || omittedUnknowns.some((omitted) => omitted.family === family.family))) context.addIssue({
			code: "custom",
			path: [
				"coverage",
				"families",
				index
			],
			message: "Complete family coverage cannot omit or retain unknown facts"
		});
	}
}
function* checkEvidenceContextReferencesSteps(graph, context) {
	const contexts = new Map(graph.evidence_contexts.map((value) => [value.context_id, value]));
	const referenced = new Set();
	const validateReferences = function* (entities, entityKind) {
		for (const [index, { evidence }] of entities.entries()) {
			if (index % 256 === 0) yield;
			referenced.add(evidence.context_id);
			const evidenceContext = contexts.get(evidence.context_id);
			if (evidenceContext === undefined) {
				context.addIssue({
					code: "custom",
					path: [
						entityKind,
						index,
						"evidence",
						"context_id"
					],
					message: "Evidence reference names an absent context"
				});
				continue;
			}
			const { context_id: _contextId, ...evidenceValue } = evidenceContext;
			if (!applicationGraphEvidenceSchema.safeParse({
				...evidenceValue,
				location: evidence.location
			}).success) context.addIssue({
				code: "custom",
				path: [
					entityKind,
					index,
					"evidence"
				],
				message: "Evidence context is incompatible with its fact location"
			});
		}
	};
	yield* validateReferences(graph.nodes, "nodes");
	yield* validateReferences(graph.relations, "relations");
	yield* validateReferences(graph.unknowns, "unknowns");
	yield* validateReferences(graph.fingerprints, "fingerprints");
	for (const [index, evidenceContext] of graph.evidence_contexts.entries()) {
		if (index % 256 === 0) yield;
		const { context_id: identifier, ...value } = evidenceContext;
		if (identifier !== evidenceContextId(value)) context.addIssue({
			code: "custom",
			path: [
				"evidence_contexts",
				index,
				"context_id"
			],
			message: "Evidence context identifier is stale"
		});
		if (!referenced.has(identifier)) context.addIssue({
			code: "custom",
			path: ["evidence_contexts", index],
			message: "Evidence context is not referenced by a graph fact"
		});
	}
}
function* checkNodesSteps(graph, nodes, context) {
	for (const [index, node] of graph.nodes.entries()) {
		if (index % 256 === 0) yield;
		if (node.node_id !== javaScriptSemanticNodeId(node)) context.addIssue({
			code: "custom",
			path: [
				"nodes",
				index,
				"node_id"
			],
			message: "Node identifier is stale"
		});
		if (node.function_node_id !== null && nodes.get(node.function_node_id)?.kind !== "function") context.addIssue({
			code: "custom",
			path: [
				"nodes",
				index,
				"function_node_id"
			],
			message: "Function owner must name a function node"
		});
	}
}
function* checkRootsSteps(graph, nodes, context) {
	for (const [index, root] of graph.root_node_ids.entries()) {
		if (index % 256 === 0) yield;
		if (!nodes.has(root)) context.addIssue({
			code: "custom",
			path: ["root_node_ids"],
			message: "Root identifier must name a semantic node"
		});
	}
}
function* checkRelationsSteps(graph, nodes, evidenceContexts, context) {
	for (const [index, relation] of graph.relations.entries()) {
		if (index % 256 === 0) yield;
		const { relation_id: identifier, ...semantic } = relation;
		if (identifier !== "jsrg_relation_" + digestCanonicalValue(semantic, "JavaScript semantic graph")) context.addIssue({
			code: "custom",
			path: [
				"relations",
				index,
				"relation_id"
			],
			message: "Relation identifier is stale"
		});
		if (!nodes.has(relation.source_node_id) || !nodes.has(relation.target_node_id)) context.addIssue({
			code: "custom",
			path: ["relations", index],
			message: "Relation endpoints must name semantic nodes"
		});
		if (relation.source_node_id === relation.target_node_id) context.addIssue({
			code: "custom",
			path: ["relations", index],
			message: "Semantic relations cannot be self-referential"
		});
		if (relation.resolution === "candidate" && evidenceContexts.get(relation.evidence.context_id)?.state === "observed") context.addIssue({
			code: "custom",
			path: [
				"relations",
				index,
				"evidence",
				"state"
			],
			message: "Candidate relations cannot claim observed resolution"
		});
	}
}
function* checkUnknownsSteps(graph, nodes, evidenceContexts, context) {
	for (const [index, unknown] of graph.unknowns.entries()) {
		if (index % 256 === 0) yield;
		const { unknown_id: identifier, ...semantic } = unknown;
		if (identifier !== "jsrg_unknown_" + digestCanonicalValue(semantic, "JavaScript semantic graph")) context.addIssue({
			code: "custom",
			path: [
				"unknowns",
				index,
				"unknown_id"
			],
			message: "Unknown frontier identifier is stale"
		});
		if (unknown.node_id !== null && !nodes.has(unknown.node_id)) context.addIssue({
			code: "custom",
			path: [
				"unknowns",
				index,
				"node_id"
			],
			message: "Unknown frontier node is absent"
		});
		if (unknown.candidate_node_ids.some((nodeId) => !nodes.has(nodeId))) context.addIssue({
			code: "custom",
			path: [
				"unknowns",
				index,
				"candidate_node_ids"
			],
			message: "Unknown frontier candidate node is absent"
		});
		if (unknown.relation_kinds.some((kind) => JAVASCRIPT_SEMANTIC_RELATION_FAMILY[kind] !== unknown.family)) context.addIssue({
			code: "custom",
			path: [
				"unknowns",
				index,
				"relation_kinds"
			],
			message: "Unknown relation kinds must belong to their declared family"
		});
		const evidenceState = evidenceContexts.get(unknown.evidence.context_id)?.state;
		if (evidenceState !== "unknown" && evidenceState !== "unavailable") context.addIssue({
			code: "custom",
			path: [
				"unknowns",
				index,
				"evidence",
				"state"
			],
			message: "Unknown frontiers require unknown or unavailable evidence"
		});
	}
}
function* checkFingerprintsSteps(graph, nodes, context) {
	for (const [index, fingerprint] of graph.fingerprints.entries()) {
		if (index % 256 === 0) yield;
		if (nodes.get(fingerprint.function_node_id)?.kind !== "function") context.addIssue({
			code: "custom",
			path: [
				"fingerprints",
				index,
				"function_node_id"
			],
			message: "Fingerprint must name a function node"
		});
		if (fingerprint.fingerprint_sha256 !== digestCanonicalValue(fingerprint.components, "JavaScript semantic graph")) context.addIssue({
			code: "custom",
			path: [
				"fingerprints",
				index,
				"fingerprint_sha256"
			],
			message: "Fingerprint component commitment is stale"
		});
		const expectedIdentifier = "jsrg_fingerprint_" + digestCanonicalValue({
			function_node_id: fingerprint.function_node_id,
			algorithm: fingerprint.algorithm,
			fingerprint_sha256: fingerprint.fingerprint_sha256
		}, "JavaScript semantic graph");
		if (fingerprint.fingerprint_id !== expectedIdentifier) context.addIssue({
			code: "custom",
			path: [
				"fingerprints",
				index,
				"fingerprint_id"
			],
			message: "Fingerprint identifier is stale"
		});
		if (fingerprint.status !== "complete" && fingerprint.limitations.length === 0) context.addIssue({
			code: "custom",
			path: [
				"fingerprints",
				index,
				"limitations"
			],
			message: "Incomplete fingerprints require a limitation"
		});
	}
}
function* checkGraphContentSteps(graph, context) {
	checkCanonicalOrder(graph, context);
	yield* checkEvidenceContextReferencesSteps(graph, context);
	const evidenceContexts = new Map(graph.evidence_contexts.map((evidenceContext) => [evidenceContext.context_id, evidenceContext]));
	const nodes = new Map();
	for (const [index, node] of graph.nodes.entries()) {
		if (index % 256 === 0) yield;
		nodes.set(node.node_id, node);
	}
	yield* checkNodesSteps(graph, nodes, context);
	yield* checkRootsSteps(graph, nodes, context);
	yield* checkRelationsSteps(graph, nodes, evidenceContexts, context);
	yield* checkUnknownsSteps(graph, nodes, evidenceContexts, context);
	checkUnknownReferences(graph, context);
	yield* checkFingerprintsSteps(graph, nodes, context);
	yield* checkCoverageSteps(graph, context);
	if (graph.coverage.status !== "complete" && graph.limitations.length === 0) context.addIssue({
		code: "custom",
		path: ["limitations"],
		message: "Non-complete graph coverage requires a limitation"
	});
}
function* parseAndSealSemanticGraphSteps(container) {
	const issues = [];
	const parsed = {
		...container,
		evidence_contexts: yield* parseElementSteps(semanticGraphShape.evidence_contexts.element, container.evidence_contexts, ["evidence_contexts"], issues),
		nodes: yield* parseElementSteps(semanticGraphShape.nodes.element, container.nodes, ["nodes"], issues),
		relations: yield* parseElementSteps(semanticGraphShape.relations.element, container.relations, ["relations"], issues),
		fingerprints: yield* parseElementSteps(semanticGraphShape.fingerprints.element, container.fingerprints, ["fingerprints"], issues),
		unknowns: yield* parseElementSteps(semanticGraphShape.unknowns.element, container.unknowns, ["unknowns"], issues)
	};
	if (issues.length > 0) throw new z$1.ZodError(issues);
	return yield* validateAndSealSemanticGraphSteps(normalizeGraphInput(parsed));
}
function* validateAndSealSemanticGraphSteps(semantic) {
	const graph = {
		...semantic,
		graph_id: `jsrg_${yield* canonicalJsonDigestSteps(semantic)}`
	};
	const issues = [];
	yield* checkGraphContentSteps(graph, { addIssue: (issue) => {
		issues.push(issue);
	} });
	if (issues.length > 0) throw new z$1.ZodError(issues);
	yield* freezeOwnedJsonSnapshotSteps(graph);
	validatedImmutableSemanticGraphs.add(graph);
	return graph;
}
var normalizeEvidence, evidenceContextId, JavaScriptSemanticEvidenceContextRegistry, javaScriptSemanticNodeId, createJavaScriptSemanticGraphNode, createJavaScriptSemanticGraphRelation, createJavaScriptSemanticGraphUnknown, createJavaScriptSemanticFingerprint, sortedUniqueIssue, checkCanonicalOrder, checkUnknownReferences, checkGraphContent, checkGraph, javaScriptSemanticGraphSchema, resolveJavaScriptSemanticEvidence, normalizeGraphInput, createJavaScriptSemanticGraph, validatedImmutableSemanticGraphs, semanticGraphShape, semanticGraphContainerSchema, createImmutableJavaScriptSemanticGraphSteps, sealTransferredJavaScriptSemanticGraphSteps, isValidatedImmutableJavaScriptSemanticGraph;
function init_javascriptSemanticGraph() {
	return (init_javascriptSemanticGraph = __esmMin((() => {
		init_comparisonSemantics();
		init_canonicalDigest();
		init_canonicalOrdering();
		init_unicodeCodePointOrder();
		init_canonicalJsonDigestSteps();
		init_immutableJson();
		init_zodCollectionSteps();
		init_javascriptApplicationEvidenceSchemas();
		init_javascriptSemanticGraphSchemas();
		normalizeEvidence = (evidence) => ({
			...evidence,
			coverage: {
				...evidence.coverage,
				limits: [...evidence.coverage.limits].sort((left, right) => compareUnicodeCodePoints(canonicalJson(left, "JavaScript semantic graph"), canonicalJson(right, "JavaScript semantic graph")))
			},
			limitations: uniqueSorted$1(evidence.limitations),
			evidence_ids: uniqueSorted$1(evidence.evidence_ids)
		});
		evidenceContextId = (context) => `jsrg_evidence_${digestCanonicalValue(context, "JavaScript semantic evidence context")}`;
		JavaScriptSemanticEvidenceContextRegistry = class {
			#contexts = new Map();
			#idsByCanonicalContext = new Map();
			/** Intern normalized non-location provenance at fact construction. */
			intern(evidence) {
				const normalized = normalizeEvidence(evidence);
				const { location, ...context } = normalized;
				const canonicalContext = canonicalJson(context, "JavaScript semantic graph");
				const internedId = this.#idsByCanonicalContext.get(canonicalContext);
				if (internedId !== undefined) return {
					context_id: internedId,
					location
				};
				const contextId = evidenceContextId(context);
				if (this.#contexts.has(contextId)) throw new TypeError("JavaScript semantic evidence context digest collision");
				this.#contexts.set(contextId, {
					...context,
					context_id: contextId
				});
				this.#idsByCanonicalContext.set(canonicalContext, contextId);
				return {
					context_id: contextId,
					location
				};
			}
			/** Resolve one already interned fact reference for derived evidence. */
			resolve(reference) {
				const context = this.#contexts.get(reference.context_id);
				if (context === undefined) throw new TypeError("Semantic evidence reference names an absent context");
				const { context_id: _contextId, ...evidenceContext } = context;
				return {
					...evidenceContext,
					location: reference.location
				};
			}
			/** Return the deterministic context table owned by this graph projection. */
			get contexts() {
				return [...this.#contexts.values()].sort((left, right) => compareUnicodeCodePoints(left.context_id, right.context_id));
			}
			/** Release interned contexts after the owning graph is finalized. */
			clear() {
				this.#contexts.clear();
				this.#idsByCanonicalContext.clear();
			}
			/** Validate and intern provenance decoded in this realm from an analysis worker. */
			adopt(input) {
				const context = javaScriptSemanticEvidenceContextSchema.parse(input);
				const { context_id: identifier, ...value } = context;
				if (identifier !== evidenceContextId(value)) throw new TypeError("Transferred semantic evidence context identifier is stale");
				const canonical = canonicalJson(value, "JavaScript semantic evidence context");
				const existing = this.#contexts.get(identifier);
				if (existing !== undefined) {
					const { context_id: _existingIdentifier, ...existingValue } = existing;
					if (canonical !== canonicalJson(existingValue, "JavaScript semantic evidence context")) throw new TypeError("Transferred semantic evidence context digest collision");
				}
				this.#contexts.set(identifier, context);
				this.#idsByCanonicalContext.set(canonical, identifier);
			}
		};
		javaScriptSemanticNodeId = (node) => `jsrg_node_${digestCanonicalValue({
			kind: node.kind,
			identity: node.identity
		}, "JavaScript semantic graph")}`;
		createJavaScriptSemanticGraphNode = (input, evidenceContexts) => {
			const parsed = javaScriptSemanticNodeInputSchema.parse(input);
			const semantic = {
				...parsed,
				application_node_ids: uniqueSorted$1(parsed.application_node_ids),
				evidence: evidenceContexts.intern(parsed.evidence)
			};
			return {
				...semantic,
				node_id: javaScriptSemanticNodeId(semantic)
			};
		};
		createJavaScriptSemanticGraphRelation = (input, evidenceContexts) => {
			const parsed = javaScriptSemanticRelationInputSchema.parse(input);
			const semantic = {
				...parsed,
				evidence: evidenceContexts.intern(parsed.evidence)
			};
			return {
				...semantic,
				relation_id: `jsrg_relation_${digestCanonicalValue(semantic, "JavaScript semantic graph")}`
			};
		};
		createJavaScriptSemanticGraphUnknown = (input, evidenceContexts) => {
			const parsed = javaScriptSemanticUnknownInputSchema.parse(input);
			const semantic = {
				...parsed,
				relation_kinds: uniqueSorted$1(parsed.relation_kinds),
				candidate_node_ids: uniqueSorted$1(parsed.candidate_node_ids),
				evidence: evidenceContexts.intern(parsed.evidence)
			};
			return {
				...semantic,
				unknown_id: `jsrg_unknown_${digestCanonicalValue(semantic, "JavaScript semantic graph")}`
			};
		};
		createJavaScriptSemanticFingerprint = (input, evidenceContexts) => {
			const parsed = javaScriptSemanticFingerprintInputSchema.parse(input);
			const semantic = {
				...parsed,
				components: {
					...parsed.components,
					effects: uniqueSorted$1(parsed.components.effects)
				},
				limitations: uniqueSorted$1(parsed.limitations),
				evidence: evidenceContexts.intern(parsed.evidence)
			};
			const fingerprintSha256 = digestCanonicalValue(semantic.components, "JavaScript semantic graph");
			return {
				...semantic,
				fingerprint_sha256: fingerprintSha256,
				fingerprint_id: `jsrg_fingerprint_${digestCanonicalValue({
					function_node_id: semantic.function_node_id,
					algorithm: semantic.algorithm,
					fingerprint_sha256: fingerprintSha256
				}, "JavaScript semantic graph")}`
			};
		};
		sortedUniqueIssue = (values, path, label, context) => {
			for (let index = 1; index < values.length; index += 1) {
				if (compareUnicodeCodePoints(values[index - 1] ?? "", values[index] ?? "") < 0) continue;
				context.addIssue({
					code: "custom",
					path: [...path, index],
					message: `${label} must be sorted and unique`
				});
				return;
			}
		};
		checkCanonicalOrder = (graph, context) => {
			sortedUniqueIssue(graph.root_node_ids, ["root_node_ids"], "Root nodes", context);
			sortedUniqueIssue(graph.evidence_contexts.map(({ context_id }) => context_id), ["evidence_contexts"], "Evidence contexts", context);
			sortedUniqueIssue(graph.nodes.map(({ node_id }) => node_id), ["nodes"], "Nodes", context);
			sortedUniqueIssue(graph.relations.map(({ relation_id }) => relation_id), ["relations"], "Relations", context);
			sortedUniqueIssue(graph.fingerprints.map(({ fingerprint_id }) => fingerprint_id), ["fingerprints"], "Fingerprints", context);
			sortedUniqueIssue(graph.unknowns.map(({ unknown_id }) => unknown_id), ["unknowns"], "Unknown frontiers", context);
			sortedUniqueIssue(graph.limitations, ["limitations"], "Limitations", context);
		};
		checkUnknownReferences = (graph, context) => {
			const unknownIds = new Set(graph.unknowns.map(({ unknown_id }) => unknown_id));
			for (const [index, family] of graph.coverage.families.entries()) if (family.unknown_ids.some((identifier) => !unknownIds.has(identifier))) context.addIssue({
				code: "custom",
				path: [
					"coverage",
					"families",
					index,
					"unknown_ids"
				],
				message: "Family coverage references an absent unknown frontier"
			});
		};
		checkGraphContent = (graph, context) => {
			const steps = checkGraphContentSteps(graph, context);
			while (!steps.next().done) {}
		};
		checkGraph = (graph, context) => {
			checkGraphContent(graph, context);
			const { graph_id: identifier, ...semantic } = graph;
			if (identifier !== "jsrg_" + digestCanonicalValue(semantic, "JavaScript semantic graph")) context.addIssue({
				code: "custom",
				path: ["graph_id"],
				message: "Graph identifier is stale"
			});
		};
		javaScriptSemanticGraphSchema = javaScriptSemanticGraphRecordSchema.superRefine(checkGraph);
		resolveJavaScriptSemanticEvidence = (graph, reference) => {
			const context = graph.evidence_contexts.find(({ context_id }) => context_id === reference.context_id);
			if (context === undefined) throw new TypeError("Semantic evidence reference names an absent context");
			const { context_id: _contextId, ...evidenceContext } = context;
			return {
				...evidenceContext,
				location: reference.location
			};
		};
		normalizeGraphInput = (parsed) => ({
			...parsed,
			root_node_ids: uniqueSorted$1(parsed.root_node_ids),
			evidence_contexts: [...parsed.evidence_contexts].sort((left, right) => compareUnicodeCodePoints(left.context_id, right.context_id)),
			nodes: [...parsed.nodes].sort((left, right) => compareUnicodeCodePoints(left.node_id, right.node_id)),
			relations: [...parsed.relations].sort((left, right) => compareUnicodeCodePoints(left.relation_id, right.relation_id)),
			fingerprints: [...parsed.fingerprints].sort((left, right) => compareUnicodeCodePoints(left.fingerprint_id, right.fingerprint_id)),
			unknowns: [...parsed.unknowns].sort((left, right) => compareUnicodeCodePoints(left.unknown_id, right.unknown_id)),
			coverage: {
				...parsed.coverage,
				limits: [...parsed.coverage.limits].sort((left, right) => compareUnicodeCodePoints(canonicalJson(left, "JavaScript semantic graph"), canonicalJson(right, "JavaScript semantic graph"))),
				...parsed.coverage.omitted_unknown_occurrences === undefined ? {} : { omitted_unknown_occurrences: [...parsed.coverage.omitted_unknown_occurrences].sort((left, right) => compareUnicodeCodePoints(`${left.family}:${left.reason}`, `${right.family}:${right.reason}`)) },
				families: [...parsed.coverage.families].map((family) => ({
					...family,
					unknown_ids: uniqueSorted$1(family.unknown_ids)
				})).sort((left, right) => compareUnicodeCodePoints(left.family, right.family))
			},
			limitations: uniqueSorted$1(parsed.limitations)
		});
		createJavaScriptSemanticGraph = (input) => {
			const semantic = normalizeGraphInput(javaScriptSemanticGraphInputSchema.parse(input));
			const record = {
				...semantic,
				graph_id: `jsrg_${digestCanonicalValue(semantic, "JavaScript semantic graph")}`
			};
			const issues = [];
			checkGraphContent(record, { addIssue: (issue) => {
				issues.push(issue);
			} });
			if (issues.length > 0) throw new z$1.ZodError(issues);
			return record;
		};
		validatedImmutableSemanticGraphs = new WeakSet();
		semanticGraphShape = javaScriptSemanticGraphInputSchema.shape;
		semanticGraphContainerSchema = javaScriptSemanticGraphInputSchema.extend({
			evidence_contexts: arrayContainerSchema(semanticGraphShape.evidence_contexts),
			nodes: arrayContainerSchema(semanticGraphShape.nodes),
			relations: arrayContainerSchema(semanticGraphShape.relations),
			fingerprints: arrayContainerSchema(semanticGraphShape.fingerprints),
			unknowns: arrayContainerSchema(semanticGraphShape.unknowns)
		});
		createImmutableJavaScriptSemanticGraphSteps = (input) => validateAndSealSemanticGraphSteps(normalizeGraphInput(javaScriptSemanticGraphInputSchema.parse(input)));
		sealTransferredJavaScriptSemanticGraphSteps = (input) => parseAndSealSemanticGraphSteps(semanticGraphContainerSchema.parse(input));
		isValidatedImmutableJavaScriptSemanticGraph = (value) => typeof value === "object" && value !== null && validatedImmutableSemanticGraphs.has(value);
	})))();
}

//#endregion
//#region dist/domain/artifactIntegrityPolicy.js
var artifactIntegrityPolicySchema;
function init_artifactIntegrityPolicy() {
	return (init_artifactIntegrityPolicy = __esmMin((() => {
		artifactIntegrityPolicySchema = z$1.enum(["fail", "record-and-continue"]).default("fail");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptApplicationAnalysis.js
function* checkApplicationBindingsSteps(result, context) {
	if (result.semantic_graph.application_graph_id !== result.graph.graph_id) context.addIssue({
		code: "custom",
		path: ["semantic_graph", "application_graph_id"],
		message: "Semantic graph must commit the containing application graph"
	});
	if (result.semantic_graph.root_artifact_sha256 !== result.root_artifact_sha256) context.addIssue({
		code: "custom",
		path: ["semantic_graph", "root_artifact_sha256"],
		message: "Semantic graph must commit the containing root artifact"
	});
	const applicationNodeIds = new Set();
	let examined = 0;
	try {
		for (const node of result.graph.nodes) {
			applicationNodeIds.add(node.node_id);
			if (++examined === 4096) {
				examined = 0;
				yield;
			}
		}
		for (const [nodeIndex, node] of result.semantic_graph.nodes.entries()) {
			if (++examined === 4096) {
				examined = 0;
				yield;
			}
			for (const [identifierIndex, identifier] of node.application_node_ids.entries()) {
				if (!applicationNodeIds.has(identifier)) context.addIssue({
					code: "custom",
					path: [
						"semantic_graph",
						"nodes",
						nodeIndex,
						"application_node_ids",
						identifierIndex
					],
					message: "Semantic node references an absent application node"
				});
				if (++examined === 4096) {
					examined = 0;
					yield;
				}
			}
		}
	} finally {
		applicationNodeIds.clear();
	}
}
/** Reuse exact owned graphs while validating metadata and cross-graph bindings. */
function* parseOwnedJavaScriptApplicationAnalysisSteps(input) {
	if (isValidatedImmutableResult(input)) return input;
	const prepared = ownedAnalysisResultShape.safeParse(input);
	if (prepared.success) {
		const issues = [];
		yield* checkApplicationBindingsSteps(prepared.data, { addIssue: (issue) => {
			issues.push(issue);
		} });
		if (issues.length > 0) throw new z$1.ZodError(issues);
		return prepared.data;
	}
	const result = javascriptApplicationAnalysisResultSchema.parse(input);
	if (canBorrowParsedJsonSnapshot(input, result)) {
		validatedImmutableResults.add(input);
		return input;
	}
	return result;
}
var countSchema, analyzeJavaScriptApplicationInputSchema, electronBoundarySummarySchema, reconstructionStatisticsSchema, applicationAnalysisResultShape, javascriptApplicationAnalysisResultSchema, ownedAnalysisResultShape, validatedImmutableResults, isValidatedImmutableResult;
function init_javascriptApplicationAnalysis() {
	return (init_javascriptApplicationAnalysis = __esmMin((() => {
		init_javascriptRouteInventory();
		init_immutableJson();
		init_javascriptApplicationGraph();
		init_javascriptSemanticGraph();
		init_digests();
		init_artifactGraph();
		init_artifactIntegrityPolicy();
		init_localPath();
		init_javascriptAnalysisResourceControls();
		init_javascriptSourceSelection();
		countSchema = z$1.int().min(0);
		analyzeJavaScriptApplicationInputSchema = z$1.strictObject({
			input_path: localPathStringSchema,
			format: z$1.enum([
				"auto",
				"asar",
				"directory"
			]).default("auto"),
			integrity_policy: artifactIntegrityPolicySchema,
			source_paths: javaScriptSourcePathsSchema.optional(),
			...javaScriptAnalysisResourceControlsSchema.shape
		});
		electronBoundarySummarySchema = z$1.strictObject({
			browser_windows: countSchema,
			explicit_web_preferences: countSchema,
			preload_entrypoints: countSchema,
			context_bridge_apis: countSchema,
			exposed_api_members: countSchema,
			ipc: z$1.strictObject({
				operations: countSchema,
				literal_channels: countSchema,
				dynamic_channel_operations: countSchema,
				renderer_transmissions: countSchema,
				renderer_listeners: countSchema,
				main_handlers: countSchema,
				paired_renderer_transmissions: countSchema,
				ambiguous_renderer_transmissions: countSchema,
				unpaired_literal_renderer_transmissions: countSchema
			}),
			sender_validation_observations: countSchema,
			utility_processes: countSchema,
			resolved_utility_entrypoints: countSchema,
			native_addon_bindings: countSchema,
			resolved_native_addon_bindings: countSchema
		});
		reconstructionStatisticsSchema = z$1.strictObject({
			relevant_files: countSchema,
			nested_asar_containers: countSchema,
			text_bytes_read: countSchema,
			invalid_utf8_files: countSchema,
			parsed_javascript_files: countSchema,
			skipped_javascript_files: countSchema.exactOptional(),
			visited_ast_nodes: countSchema,
			findings: countSchema,
			modules: countSchema,
			parse_failures: countSchema
		});
		applicationAnalysisResultShape = z$1.strictObject({
			input_path: z$1.string().min(1),
			format: z$1.enum(["asar", "directory"]),
			root_artifact_sha256: digestSchema,
			inventory_manifest_id: prefixedDigestSchema("agm"),
			inventory_graph_sha256: digestSchema,
			integrity_contradictions: z$1.array(integrityContradictionSchema),
			source_selection: javaScriptSourceSelectionSchema.exactOptional(),
			graph: javascriptApplicationGraphSchema,
			summary: electronBoundarySummarySchema,
			statistics: reconstructionStatisticsSchema,
			limitations: z$1.array(z$1.string().min(1)),
			semantic_graph: javaScriptSemanticGraphSchema,
			route_inventory: javaScriptRouteInventorySchema.exactOptional()
		});
		javascriptApplicationAnalysisResultSchema = applicationAnalysisResultShape.superRefine((result, context) => {
			const steps = checkApplicationBindingsSteps(result, context);
			while (!steps.next().done) {}
		});
		ownedAnalysisResultShape = applicationAnalysisResultShape.extend({
			graph: z$1.custom(isValidatedImmutableJavaScriptApplicationGraph),
			semantic_graph: z$1.custom(isValidatedImmutableJavaScriptSemanticGraph)
		});
		validatedImmutableResults = new WeakSet();
		isValidatedImmutableResult = (input) => typeof input === "object" && input !== null && validatedImmutableResults.has(input);
	})))();
}

//#endregion
//#region dist/domain/artifactIdentity.js
var logicalPathNfc, normalizeJoinedLogicalPath, logicalPathEscapesRoot, artifactIdForContent, occurrenceIdForLocation, artifactGraphDigest, artifactManifestId, artifactContradictionId, artifactEdgeId;
function init_artifactIdentity() {
	return (init_artifactIdentity = __esmMin((() => {
		init_artifactIntegrity();
		init_canonicalDigest();
		logicalPathNfc = (value) => value.normalize("NFC");
		normalizeJoinedLogicalPath = (value) => {
			if (value.includes("\0")) return value;
			return logicalPathNfc(posix.normalize(value).replace(/^\.\//u, ""));
		};
		logicalPathEscapesRoot = (path) => path.includes("\0") || path === ".." || path.startsWith("../") || path.startsWith("/");
		artifactIdForContent = (sha256) => `art_${digestCanonicalValue({ sha256 }, "Artifact")}`;
		occurrenceIdForLocation = (input) => input.logicalPath === "." ? `occ_${digestCanonicalValue({ root: input.rootArtifactId }, "Artifact")}` : `occ_${digestCanonicalValue({
			root_artifact_id: input.rootArtifactId,
			logical_path: input.logicalPath,
			entry_kind: input.entryKind,
			...input.duplicateOrdinal === undefined ? {} : { duplicate_ordinal: input.duplicateOrdinal }
		}, "Artifact")}`;
		artifactGraphDigest = (input) => digestCanonicalValue({
			nodes: input.nodes,
			occurrences: input.occurrences,
			edges: input.edges,
			integrity_contradictions: input.contradictions
		}, "Artifact");
		artifactManifestId = (rootArtifactId, graphSha256) => `agm_${digestCanonicalValue({
			root_artifact_id: rootArtifactId,
			graph_sha256: graphSha256
		}, "Artifact")}`;
		artifactContradictionId = (input) => `ic_${digestCanonicalValue({
			root_artifact_id: input.rootArtifactId,
			logical_path: input.logicalPath,
			...artifactIntegrityPairOf(input.integrity)
		}, "Artifact")}`;
		artifactEdgeId = (edge, occurrence) => `edge_${digestCanonicalValue({
			parent_artifact_id: edge.parent_artifact_id,
			child_artifact_id: occurrence.artifact_id,
			relation: edge.relation,
			occurrence_id: edge.occurrence_id,
			logical_path: occurrence.logical_path
		}, "Artifact")}`;
	})))();
}

//#endregion
//#region dist/domain/artifactInventoryEvidence.js
var hasCompleteInventoryCoverage, ArtifactInventoryValidationError, ArtifactInventoryCompositionError, ArtifactInventoryCarrierError, parseArtifactInventoryEvidence, parseInspectionEvidencePayload, parseArtifactInspectionInventoryResult, parseInspectionInventoryPayload, validateInspectionSubject, parseArtifactInventoryResult, parseInventoryPage, parseInventoryEvidencePage, subjectMatchesInventoryRoot, validateArtifactInventorySubject, validateInventoryPage, assembleInventoryResults, orderedInventory, orderOccurrences, validateCompleteInventory, validateOccurrence, validateEdge, mergeExact, assertUnique;
function init_artifactInventoryEvidence() {
	return (init_artifactInventoryEvidence = __esmMin((() => {
		init_immutableJson();
		init_artifactGraph();
		init_unicodeCodePointOrder();
		init_comparisonSemantics();
		init_artifactIdentity();
		init_evidenceErrors();
		init_evidenceValidation();
		init_artifactInspection();
		hasCompleteInventoryCoverage = (inventory, requiredScope) => inventory.complete && inventory.coverage.scope === requiredScope && inventory.coverage.status === "complete";
		ArtifactInventoryValidationError = class extends TypeError {
			constructor(message, options) {
				super(message, options);
				this.name = "ArtifactInventoryValidationError";
			}
		};
		ArtifactInventoryCompositionError = class extends ArtifactInventoryValidationError {};
		ArtifactInventoryCarrierError = class extends Error {
			index;
			constructor(message, index = undefined, options) {
				super(message, options);
				this.index = index;
				this.name = "ArtifactInventoryCarrierError";
			}
		};
		parseArtifactInventoryEvidence = (input) => {
			const carriers = Array.isArray(input) ? input : [input];
			if (carriers.length === 0) throw new ArtifactInventoryCarrierError("Artifact inventory requires at least one Evidence carrier");
			const evidence = carriers.map((carrier) => {
				const parsed = readEvidence(carrier);
				if (!parsed.ok) throw parsed.error;
				return parsed.value;
			});
			try {
				const pageGroups = evidence.map((carrier, index) => {
					if (carrier.operation === "inventory_artifact") return [parseInventoryEvidencePage(carrier)];
					if (carrier.operation !== "inspect_artifact") throw new ArtifactInventoryCarrierError("Artifact inventory requires inventory_artifact or inspect_artifact Evidence", index);
					return parseInspectionEvidencePayload(carrier.normalized_result, carrier.subject);
				});
				for (const pages of pageGroups) if (pages.length > 1) assembleInventoryResults(pages);
				try {
					return {
						evidence,
						inventory: assembleInventoryResults(pageGroups.flat())
					};
				} catch (cause) {
					if (!(cause instanceof ArtifactInventoryCompositionError)) throw cause;
					if (pageGroups.length === 1) throw cause;
					throw new ArtifactInventoryCarrierError(cause.message, undefined, { cause });
				}
			} catch (cause) {
				if (cause instanceof ArtifactInventoryCarrierError) throw cause;
				if (!(cause instanceof ArtifactInventoryValidationError)) throw cause;
				throw new EvidenceIntegrityError(cause.message, {
					cause,
					userMessage: cause.message
				});
			}
		};
		parseInspectionEvidencePayload = (input, subject) => {
			try {
				return parseInspectionInventoryPayload(input, subject).pages;
			} catch (cause) {
				if (!(cause instanceof z$1.ZodError)) throw cause;
				throw new ArtifactInventoryValidationError(cause.message, { cause });
			}
		};
		parseArtifactInspectionInventoryResult = (input, subject) => {
			const parsed = parseInspectionInventoryPayload(input, subject);
			return {
				inspection: parsed.inspection,
				inventory: assembleInventoryResults(parsed.pages),
				evidenceIds: parsed.evidenceIds
			};
		};
		parseInspectionInventoryPayload = (input, subject) => {
			const parsedInspection = artifactInspectionResultSchema.parse(input);
			const inspection = canBorrowParsedJsonSnapshot(input, parsedInspection) ? input : isImmutableJsonSnapshot(input) ? freezeJsonSnapshot(parsedInspection) : parsedInspection;
			const sealedSubsteps = immutableJsonSnapshotMember(inspection, "substeps");
			if (inspection.coverage.substeps_completed !== inspection.substeps.length) throw new ArtifactInventoryValidationError("Artifact inspection substep count does not match its coverage declaration");
			const substeps = inspection.substeps.map((step, index) => {
				const sealedStep = immutableJsonSnapshotMember(sealedSubsteps, String(index));
				const sourceEvidence = immutableJsonSnapshotMember(sealedStep, "evidence") ?? step.evidence;
				const parsedEvidence = safeParseEvidence(sourceEvidence);
				if (!parsedEvidence.ok) throw Object.assign(new z$1.ZodError(parsedEvidence.error.issues.map((issue) => ({
					...issue,
					path: [
						"substeps",
						index,
						"evidence",
						...issue.path
					]
				}))), { cause: parsedEvidence.error });
				const evidence = canBorrowParsedJsonSnapshot(sourceEvidence, parsedEvidence.value) ? sourceEvidence : parsedEvidence.value;
				immutableJsonSnapshotMember(evidence, "normalized_result");
				if (step.evidence_id !== evidence.evidence_id) throw new ArtifactInventoryValidationError("Artifact inspection substep evidence ID does not match nested Evidence");
				return {
					evidenceId: evidence.evidence_id,
					page: parseInventoryEvidencePage(evidence)
				};
			});
			const firstPage = substeps[0]?.page;
			if (firstPage === undefined) throw new ArtifactInventoryValidationError("Artifact inspection requires inventory substeps");
			validateInspectionSubject(subject, inspection, firstPage.manifest);
			return {
				inspection,
				pages: substeps.map(({ page }) => page),
				evidenceIds: substeps.map(({ evidenceId }) => evidenceId)
			};
		};
		validateInspectionSubject = (subject, inspection, manifest) => {
			if (inspection.subject.manifest_id !== manifest.manifest_id || inspection.subject.root_artifact_id !== manifest.root_artifact_id || inspection.subject.root_sha256 !== manifest.root_sha256 || inspection.subject.root_format !== manifest.root_format) throw new ArtifactInventoryValidationError("Artifact inspection subject does not match its inventory manifest");
			if (!subjectMatchesInventoryRoot(subject, manifest)) throw new ArtifactInventoryValidationError("Artifact inspection Evidence subject does not match its root manifest");
		};
		parseArtifactInventoryResult = (input, subject) => assembleInventoryResults([parseInventoryPage(input, subject)]);
		parseInventoryPage = (input, subject) => {
			const parsed = artifactInventoryResultSchema.parse(input);
			const inventory = canBorrowParsedJsonSnapshot(input, parsed) ? input : isImmutableJsonSnapshot(input) ? freezeJsonSnapshot(parsed) : parsed;
			validateArtifactInventorySubject(subject, inventory.manifest);
			validateInventoryPage(inventory);
			return inventory;
		};
		parseInventoryEvidencePage = (evidence) => {
			if (evidence.operation !== "inventory_artifact") throw new ArtifactInventoryValidationError("Artifact inventory page must be inventory_artifact Evidence");
			try {
				return parseInventoryPage(evidence.normalized_result, evidence.subject);
			} catch (cause) {
				if (!(cause instanceof z$1.ZodError)) throw cause;
				throw new ArtifactInventoryValidationError(cause.message, { cause });
			}
		};
		subjectMatchesInventoryRoot = (subject, manifest) => subject !== null && subject.digest.sha256 === manifest.root_sha256 && subject.format === manifest.root_format;
		validateArtifactInventorySubject = (subject, manifest) => {
			if (!subjectMatchesInventoryRoot(subject, manifest)) throw new ArtifactInventoryValidationError("Artifact inventory Evidence subject does not match its root digest");
		};
		validateInventoryPage = (inventory) => {
			const manifest = inventory.manifest;
			if (manifest.root_artifact_id !== artifactIdForContent(manifest.root_sha256)) throw new ArtifactInventoryValidationError("Artifact root identity does not match its manifest digest");
			if (manifest.manifest_id !== artifactManifestId(manifest.root_artifact_id, manifest.graph_sha256)) throw new ArtifactInventoryValidationError("Artifact manifest ID does not match its commitment");
			for (const occurrence of inventory.occurrences) {
				if (occurrence.logical_path !== ".") continue;
				if (occurrence.artifact_id !== manifest.root_artifact_id || occurrence.artifact_format !== manifest.root_format || occurrence.parent_occurrence_id !== null || occurrence.entry_kind !== (manifest.root_format === "directory" ? "directory" : "file")) throw new ArtifactInventoryValidationError("Artifact root occurrence does not match its manifest representation");
				if (occurrence.occurrence_id !== occurrenceIdForLocation({
					rootArtifactId: manifest.root_artifact_id,
					logicalPath: ".",
					entryKind: occurrence.entry_kind
				})) throw new ArtifactInventoryValidationError("Artifact occurrence ID does not match its identity");
			}
			assertUnique(inventory.nodes.map(({ artifact_id: id }) => id), "node ID");
			assertUnique(inventory.occurrences.map(({ occurrence_id: id }) => id), "occurrence ID");
			assertUnique(inventory.edges.map(({ edge_id: id }) => id), "edge ID");
			for (const node of inventory.nodes) if (node.artifact_id !== artifactIdForContent(node.sha256)) throw new ArtifactInventoryValidationError("Artifact node ID is not content-addressed");
		};
		assembleInventoryResults = (pages) => {
			const first = pages[0];
			if (first === undefined) throw new ArtifactInventoryValidationError("Artifact inventory requires Evidence pages");
			const manifestJson = canonicalJson(first.manifest, "Artifact inventory");
			const coverageJson = canonicalJson(first.coverage, "Artifact inventory coverage");
			const nodes = new Map();
			const occurrences = new Map();
			const edges = new Map();
			for (const page of pages) {
				if (canonicalJson(page.manifest, "Artifact inventory") !== manifestJson) throw new ArtifactInventoryCompositionError("Artifact inventory pages do not share one manifest");
				if (canonicalJson(page.coverage, "Artifact inventory coverage") !== coverageJson) throw new ArtifactInventoryCompositionError("Artifact inventory pages do not share one coverage declaration");
				if (canonicalJson(page.integrity_contradictions, "Artifact inventory") !== canonicalJson(first.integrity_contradictions, "Artifact inventory")) throw new ArtifactInventoryCompositionError("Artifact inventory pages do not share integrity contradictions");
				for (const node of page.nodes) mergeExact(nodes, node.artifact_id, node, "node");
				for (const occurrence of page.occurrences) {
					mergeExact(occurrences, occurrence.occurrence_id, occurrence, "occurrence");
				}
				for (const edge of page.edges) mergeExact(edges, edge.edge_id, edge, "edge");
			}
			const inventory = orderedInventory(first, pages, {
				nodes,
				occurrences,
				edges
			});
			if (inventory.nodes.length > inventory.manifest.node_count || inventory.occurrences.length > inventory.manifest.occurrence_count || inventory.edges.length > inventory.manifest.edge_count) throw new ArtifactInventoryValidationError("Artifact inventory members exceed their manifest counts");
			const occurrencesById = new Map(inventory.occurrences.map((occurrence) => [occurrence.occurrence_id, occurrence]));
			for (const edge of inventory.edges) {
				const occurrence = occurrencesById.get(edge.occurrence_id);
				if (occurrence === undefined) continue;
				if (occurrence.artifact_id === null) throw new ArtifactInventoryValidationError("Artifact edge references a missing graph member");
				if (edge.edge_id !== artifactEdgeId(edge, occurrence)) throw new ArtifactInventoryValidationError("Artifact edge ID does not match its identity");
			}
			if (inventory.complete) validateCompleteInventory(inventory);
			return inventory;
		};
		orderedInventory = (first, pages, values) => {
			const nodes = [...values.nodes.values()].sort((left, right) => compareUnicodeCodePoints(left.artifact_id, right.artifact_id));
			const occurrences = orderOccurrences(first.manifest.root_artifact_id, [...values.occurrences.values()]);
			const edges = [...values.edges.values()].sort((left, right) => compareUnicodeCodePoints(left.edge_id, right.edge_id));
			const limitations = [...new Set(pages.flatMap((inventory) => inventory.limitations))].sort(compareUnicodeCodePoints);
			return {
				manifest: first.manifest,
				nodes,
				occurrences,
				edges,
				integrityContradictions: first.integrity_contradictions,
				limitations,
				coverage: first.coverage,
				complete: nodes.length === first.manifest.node_count && occurrences.length === first.manifest.occurrence_count && edges.length === first.manifest.edge_count
			};
		};
		orderOccurrences = (rootArtifactId, occurrences) => {
			const groups = new Map();
			for (const occurrence of occurrences) {
				const group = groups.get(occurrence.logical_path);
				if (group === undefined) groups.set(occurrence.logical_path, [occurrence]);
				else group.push(occurrence);
			}
			return [...groups].sort(([left], [right]) => compareUnicodeCodePoints(left, right)).flatMap(([path, group]) => {
				if (group.length < 2) return group;
				const ordinalById = new Map();
				const kinds = new Set(group.map(({ entry_kind }) => entry_kind));
				for (let ordinal = 0; ordinal < group.length; ordinal++) {
					for (const entryKind of kinds) ordinalById.set(occurrenceIdForLocation({
						rootArtifactId,
						logicalPath: path,
						entryKind,
						...ordinal === 0 ? {} : { duplicateOrdinal: ordinal }
					}), ordinal);
				}
				return group.sort((left, right) => (ordinalById.get(left.occurrence_id) ?? Number.MAX_SAFE_INTEGER) - (ordinalById.get(right.occurrence_id) ?? Number.MAX_SAFE_INTEGER) || compareUnicodeCodePoints(left.occurrence_id, right.occurrence_id));
			});
		};
		validateCompleteInventory = (inventory) => {
			const nodeIds = new Set(inventory.nodes.map(({ artifact_id: id }) => id));
			const occurrenceIds = new Set(inventory.occurrences.map(({ occurrence_id: id }) => id));
			const rootNode = inventory.nodes.find(({ artifact_id: id }) => id === inventory.manifest.root_artifact_id);
			if (rootNode?.sha256 !== inventory.manifest.root_sha256) throw new ArtifactInventoryValidationError("Artifact root node does not match its manifest digest");
			const rootOccurrence = inventory.occurrences.find(({ logical_path }) => logical_path === ".");
			if (rootOccurrence === undefined) throw new ArtifactInventoryValidationError("Artifact root occurrence does not match its manifest representation");
			const duplicateOrdinalByPath = new Map();
			for (const occurrence of inventory.occurrences) {
				const ordinal = duplicateOrdinalByPath.get(occurrence.logical_path) ?? 0;
				duplicateOrdinalByPath.set(occurrence.logical_path, ordinal + 1);
				validateOccurrence(occurrence, inventory, nodeIds, occurrenceIds, ordinal);
			}
			const occurrencesById = new Map(inventory.occurrences.map((occurrence) => [occurrence.occurrence_id, occurrence]));
			for (const edge of inventory.edges) validateEdge(edge, nodeIds, occurrencesById);
			for (const contradiction of inventory.integrityContradictions) {
				if (!nodeIds.has(contradiction.parent_artifact_id) || !occurrenceIds.has(contradiction.occurrence_id)) throw new ArtifactInventoryValidationError("Integrity contradiction references a missing graph member");
				const expectedId = artifactContradictionId({
					rootArtifactId: inventory.manifest.root_artifact_id,
					logicalPath: contradiction.logical_path,
					integrity: contradiction
				});
				if (contradiction.contradiction_id !== expectedId) throw new ArtifactInventoryValidationError("Integrity contradiction ID does not match its identity");
			}
			const graphSha256 = artifactGraphDigest({
				nodes: inventory.nodes,
				occurrences: inventory.occurrences,
				edges: inventory.edges,
				contradictions: inventory.integrityContradictions
			});
			if (graphSha256 !== inventory.manifest.graph_sha256) throw new ArtifactInventoryValidationError("Artifact graph commitment does not match its members");
		};
		validateOccurrence = (occurrence, inventory, nodeIds, occurrenceIds, duplicateOrdinal) => {
			if (occurrence.artifact_id !== null && !nodeIds.has(occurrence.artifact_id)) throw new ArtifactInventoryValidationError("Artifact occurrence references a missing node");
			if (occurrence.parent_occurrence_id !== null && !occurrenceIds.has(occurrence.parent_occurrence_id)) throw new ArtifactInventoryValidationError("Artifact occurrence references a missing parent");
			const expectedId = occurrenceIdForLocation({
				rootArtifactId: inventory.manifest.root_artifact_id,
				logicalPath: occurrence.logical_path,
				entryKind: occurrence.entry_kind,
				...duplicateOrdinal === 0 ? {} : { duplicateOrdinal }
			});
			if (occurrence.occurrence_id !== expectedId) throw new ArtifactInventoryValidationError("Artifact occurrence ID does not match its identity");
		};
		validateEdge = (edge, nodeIds, occurrences) => {
			const occurrence = occurrences.get(edge.occurrence_id);
			if (!nodeIds.has(edge.parent_artifact_id) || occurrence?.artifact_id === null || occurrence === undefined || !nodeIds.has(occurrence.artifact_id)) throw new ArtifactInventoryValidationError("Artifact edge references a missing graph member");
		};
		mergeExact = (output, key, value, label) => {
			const previous = output.get(key);
			if (previous !== undefined && canonicalJson(previous, "Artifact inventory") !== canonicalJson(value, "Artifact inventory")) throw new ArtifactInventoryCompositionError(`Artifact inventory has conflicting ${label} pages`);
			output.set(key, value);
		};
		assertUnique = (values, label) => {
			if (new Set(values).size !== values.length) throw new ArtifactInventoryValidationError(`Artifact inventory contains a duplicate ${label}`);
		};
	})))();
}

//#endregion
//#region dist/domain/managed/managedArtifact.js
var managedMetadataTokenSchema, offsetSchema, cliMetadataGuidSchema, publicKeyIdentitySchema, assemblyIdentitySchema, moduleIdentitySchema, managedArtifactReferenceSchema, managedMetadataSummarySchema, managedTokenIdentityScopeSchema, assemblyReferenceSchema, managedResourceSchema, customAttributeSchema, managedSignatureSchema, managedTypeSchema, managedExportedTypeSchema, managedFieldSchema, managedExceptionRegionSchema, managedInstructionAnchorSchema, managedMethodBodySchema, managedMethodSchema, declaringTypeNameSchema, managedMemberReferenceSchema, managedUserStringSchema, managedModuleReferenceSchema, managedNativeImportSchema, managedNativeImplementationSchema, managedCallEdgeSchema, managedFieldAccessSchema, managedParseIssueSchema, managedArtifactInspectionSchema, managedMemberInspectionSchema, managedNativeBoundaryInspectionSchema;
function init_managedArtifact() {
	return (init_managedArtifact = __esmMin((() => {
		init_digests();
		managedMetadataTokenSchema = z$1.string().regex(/^0x[0-9a-f]{8}$/u);
		offsetSchema = z$1.int().min(0);
		cliMetadataGuidSchema = z$1.string().regex(/^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$/u);
		publicKeyIdentitySchema = z$1.object({
			kind: z$1.enum([
				"none",
				"public-key",
				"public-key-token"
			]),
			byte_length: z$1.int().min(0),
			sha256: digestSchema.nullable(),
			token: z$1.string().regex(/^[a-f0-9]{16}$/u).nullable()
		});
		assemblyIdentitySchema = z$1.object({
			name: z$1.string(),
			version: z$1.string().regex(/^\d+\.\d+\.\d+\.\d+$/u),
			culture: z$1.string().nullable(),
			flags: z$1.int().min(0).max(4294967295),
			hash_algorithm: z$1.int().min(0).max(4294967295),
			public_key: publicKeyIdentitySchema,
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema
		});
		moduleIdentitySchema = z$1.object({
			name: z$1.string(),
			generation: z$1.int().min(0).max(65535),
			mvid: cliMetadataGuidSchema.nullable(),
			enc_id: cliMetadataGuidSchema.nullable(),
			enc_base_id: cliMetadataGuidSchema.nullable(),
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema
		});
		managedArtifactReferenceSchema = z$1.object({
			path: z$1.string().min(1),
			sha256: digestSchema,
			byte_length: z$1.int().min(0),
			format: z$1.literal("pe")
		});
		managedMetadataSummarySchema = z$1.object({
			status: z$1.enum([
				"absent",
				"complete",
				"partial",
				"malformed"
			]),
			version: z$1.string().nullable(),
			table_row_counts: z$1.record(z$1.string(), z$1.int().min(0).max(4294967295))
		});
		managedTokenIdentityScopeSchema = z$1.object({
			token_identity: z$1.literal("build-local"),
			requires_artifact_sha256: digestSchema,
			requires_mvid: cliMetadataGuidSchema.nullable()
		});
		assemblyReferenceSchema = z$1.object({
			name: z$1.string(),
			version: z$1.string().regex(/^\d+\.\d+\.\d+\.\d+$/u),
			culture: z$1.string().nullable(),
			flags: z$1.int().min(0).max(4294967295),
			public_key_or_token: publicKeyIdentitySchema,
			hash_value_sha256: digestSchema.nullable(),
			hash_value_length: z$1.int().min(0),
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema
		});
		managedResourceSchema = z$1.object({
			name: z$1.string(),
			flags: z$1.int().min(0).max(4294967295),
			visibility: z$1.enum([
				"public",
				"private",
				"unknown"
			]),
			implementation_token: managedMetadataTokenSchema.nullable(),
			embedded: z$1.boolean(),
			declared_offset: z$1.int().min(0).max(4294967295),
			data_length: z$1.int().min(0).nullable(),
			data_sha256: digestSchema.nullable(),
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema
		});
		customAttributeSchema = z$1.object({
			parent_token: managedMetadataTokenSchema,
			constructor_token: managedMetadataTokenSchema.nullable(),
			type_name: z$1.string().nullable(),
			value_length: z$1.int().min(0),
			value_sha256: digestSchema,
			decoded_fixed_string: z$1.string().nullable(),
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema
		});
		managedSignatureSchema = z$1.object({
			raw_length: z$1.int().min(0),
			raw_sha256: digestSchema,
			resolved_sha256: digestSchema.nullable().default(null).describe("SHA-256 of the raw signature with each TypeDef or TypeRef operand replaced by that type's namespace-qualified name; equals raw_sha256 when the signature names no types. Unlike raw_sha256 it does not depend on build-local metadata rows. Null when the signature could not be decoded or names a type REA could not resolve, such as a TypeSpec."),
			kind: z$1.enum([
				"method",
				"field",
				"unknown"
			]),
			parse_status: z$1.enum([
				"decoded",
				"partial",
				"unsupported",
				"malformed"
			]),
			calling_convention: z$1.string().nullable(),
			generic_parameter_count: z$1.int().min(0).nullable(),
			parameter_count: z$1.int().min(0).nullable(),
			return_type: z$1.string().nullable(),
			parameter_types: z$1.array(z$1.string()),
			field_type: z$1.string().nullable(),
			issue: z$1.string().nullable()
		});
		managedTypeSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			namespace: z$1.string(),
			name: z$1.string(),
			full_name: z$1.string(),
			name_sha256: digestSchema.nullable().default(null).describe("Framed nominal namespace/name/enclosing-name digest, independent of build-local rows. Null for historical Evidence or unresolved nesting; defining assemblies and CLR runtime identity are not established."),
			flags: z$1.int().min(0).max(4294967295),
			extends_token: managedMetadataTokenSchema.nullable(),
			enclosing_type_token: managedMetadataTokenSchema.nullable().default(null).describe("Observed enclosing TypeDef from NestedClass; null when no enclosing entry was available, which alone does not establish top-level identity."),
			field_list: z$1.object({
				first_row: z$1.int().min(1).nullable(),
				last_row: z$1.int().min(0).nullable(),
				count: z$1.int().min(0)
			}),
			method_list: z$1.object({
				first_row: z$1.int().min(1).nullable(),
				last_row: z$1.int().min(0).nullable(),
				count: z$1.int().min(0)
			})
		});
		managedExportedTypeSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			namespace: z$1.string(),
			name: z$1.string(),
			flags: z$1.int().min(0).max(4294967295),
			forwarder: z$1.boolean(),
			type_def_id: z$1.int().min(0).max(4294967295),
			implementation_token: managedMetadataTokenSchema.nullable()
		});
		managedFieldSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			declaring_type_token: managedMetadataTokenSchema.nullable(),
			declaring_type: z$1.string().nullable(),
			name: z$1.string(),
			flags: z$1.int().min(0).max(65535),
			signature: managedSignatureSchema
		});
		managedExceptionRegionSchema = z$1.object({
			flags: z$1.int().min(0).max(4294967295),
			try_offset: z$1.int().min(0),
			try_length: z$1.int().min(0),
			handler_offset: z$1.int().min(0),
			handler_length: z$1.int().min(0),
			class_token: managedMetadataTokenSchema.nullable().describe("Raw build-local catch type token; not a cross-artifact identity"),
			/** Resolved from this artifact's own metadata; raw token remains build-local. */
			class_type: z$1.string().nullable().default(null),
			class_type_name_sha256: digestSchema.nullable().default(null).describe("Nested nominal TypeDef/TypeRef name digest; assembly scope is compared separately and local tokens are not cross-artifact identities"),
			class_type_identity_resolved: z$1.boolean().nullable().default(null).describe("Whether this artifact's local token identifies the reported catch type; null when unexamined"),
			filter_offset: z$1.int().min(0).nullable()
		});
		managedInstructionAnchorSchema = z$1.object({
			il_offset: z$1.int().min(0),
			opcode: z$1.string().min(1),
			operand_kind: z$1.enum([
				"none",
				"branch",
				"constant",
				"field",
				"method",
				"signature",
				"string",
				"switch",
				"token",
				"type",
				"variable",
				"unknown"
			]),
			operand: z$1.string().nullable()
		});
		managedMethodBodySchema = z$1.object({
			status: z$1.enum([
				"present",
				"partial",
				"absent",
				"malformed"
			]),
			header_format: z$1.enum([
				"tiny",
				"fat",
				"none",
				"unknown"
			]),
			rva: z$1.int().min(0).max(4294967295),
			file_offset: offsetSchema.nullable(),
			max_stack: z$1.int().min(0).nullable(),
			init_locals: z$1.boolean().nullable(),
			local_var_sig_token: managedMetadataTokenSchema.nullable(),
			local_var_signature: z$1.object({
				raw_sha256: digestSchema,
				has_context_dependent_types: z$1.boolean()
			}).nullable().default(null).describe("Validated LocalVarSig blob facts; null when absent or unrecorded. Named types, modifiers and generic variables require metadata or declaring context; equal raw digests do not establish their cross-artifact type identity."),
			il_size: z$1.int().min(0),
			il_sha256: digestSchema.nullable().describe("SHA-256 of exactly the raw il_size CIL bytes; excludes the method header, locals signature, alignment, and extra sections"),
			normalized_il_sha256: digestSchema.nullable().describe("Member-result-v1 SHA-256 of UTF-8 JSON [opcode, operand_kind, operand] tuples for a complete decode; retains build-local tokens, omits switch targets, and excludes headers, locals, and exception regions"),
			instruction_count: z$1.int().min(0),
			decoded_instruction_count: z$1.int().min(0),
			truncated_instructions: z$1.int().min(0),
			opcode_counts: z$1.record(z$1.string(), z$1.int().min(1)),
			anchors: z$1.array(managedInstructionAnchorSchema),
			exception_regions: z$1.array(managedExceptionRegionSchema),
			issue: z$1.string().nullable()
		});
		managedMethodSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			declaring_type_token: managedMetadataTokenSchema.nullable(),
			declaring_type: z$1.string().nullable(),
			name: z$1.string(),
			rva: z$1.int().min(0).max(4294967295),
			impl_flags: z$1.int().min(0).max(65535),
			flags: z$1.int().min(0).max(65535),
			signature: managedSignatureSchema,
			body: managedMethodBodySchema
		});
		declaringTypeNameSchema = z$1.string().nullable().default(null);
		managedMemberReferenceSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			parent_token: managedMetadataTokenSchema.nullable(),
			parent_name: declaringTypeNameSchema.describe("Name of a TypeDef, TypeRef, or generic-instantiation TypeSpec parent; null for other parents or when unknown"),
			name: z$1.string(),
			signature: managedSignatureSchema
		});
		managedUserStringSchema = z$1.object({
			token: managedMetadataTokenSchema,
			offset: offsetSchema.describe("File offset of the #US item"),
			value: z$1.string().describe("Decoded UTF-16 code units, excluding the terminal flag byte; unpaired surrogates are kept")
		});
		managedModuleReferenceSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			name: z$1.string()
		});
		managedNativeImportSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			mapping_flags: z$1.int().min(0).max(65535),
			mapping_flags_hex: z$1.string().regex(/^0x[0-9a-f]{4}$/u),
			member_token: managedMetadataTokenSchema.nullable(),
			member_kind: z$1.enum([
				"method",
				"field",
				"unknown"
			]),
			member_name: z$1.string().nullable(),
			import_name: z$1.string(),
			import_scope_token: managedMetadataTokenSchema.nullable(),
			import_scope_name: z$1.string().nullable(),
			no_mangle: z$1.boolean(),
			char_set: z$1.enum([
				"not-specified",
				"ansi",
				"unicode",
				"auto",
				"unknown"
			]),
			call_convention: z$1.enum([
				"not-specified",
				"winapi",
				"cdecl",
				"stdcall",
				"thiscall",
				"fastcall",
				"unknown"
			]),
			supports_last_error: z$1.boolean(),
			best_fit: z$1.enum([
				"assembly-default",
				"enabled",
				"disabled",
				"unknown"
			]),
			throw_on_unmappable_char: z$1.enum([
				"assembly-default",
				"enabled",
				"disabled",
				"unknown"
			]),
			verification: z$1.literal("managed-declaration-only")
		});
		managedNativeImplementationSchema = z$1.object({
			token: managedMetadataTokenSchema,
			row_offset: offsetSchema,
			name: z$1.string(),
			rva: z$1.int().min(0).max(4294967295),
			flags: z$1.int().min(0).max(65535),
			impl_flags: z$1.int().min(0).max(65535),
			code_type: z$1.enum([
				"il",
				"native",
				"optil",
				"runtime",
				"unknown"
			]),
			managed_kind: z$1.enum([
				"managed",
				"unmanaged",
				"unknown"
			]),
			pinvoke_declared: z$1.boolean(),
			boundary_kind: z$1.enum([
				"pinvoke",
				"native-body",
				"runtime-provided",
				"unmanaged-method",
				"mixed-or-unknown"
			]),
			body_interpretation: z$1.enum([
				"managed-cil",
				"native-or-runtime",
				"not-file-backed",
				"unknown"
			])
		});
		managedCallEdgeSchema = z$1.object({
			caller_token: managedMetadataTokenSchema,
			il_offset: offsetSchema.nullable().default(null),
			target_identity_sha256: digestSchema.nullable().default(null).describe("Nominal declaring-type/name/signature digest; null when unresolved or unrecorded. Does not establish assembly or runtime binding."),
			caller: z$1.string().nullable(),
			opcode: z$1.string(),
			target_token: managedMetadataTokenSchema,
			target_kind: z$1.enum([
				"method-def",
				"member-ref",
				"method-spec",
				"unknown"
			]),
			target_name: z$1.string().nullable().describe("Method name; a method-spec target reports its generic method"),
			target_declaring_type: declaringTypeNameSchema.describe("Declaring type of the called method; null when unknown")
		});
		managedFieldAccessSchema = z$1.object({
			method_token: managedMetadataTokenSchema,
			il_offset: offsetSchema.nullable().default(null),
			target_identity_sha256: digestSchema.nullable().default(null).describe("Nominal declaring-type/name/signature digest; null when unresolved or unrecorded. Does not establish assembly or runtime binding."),
			method: z$1.string().nullable(),
			opcode: z$1.string(),
			field_token: managedMetadataTokenSchema,
			field_name: z$1.string().nullable(),
			field_declaring_type: declaringTypeNameSchema.describe("Declaring type of the accessed field; null when unknown")
		});
		managedParseIssueSchema = z$1.object({
			code: z$1.enum([
				"resource-limit",
				"invalid-cli-header",
				"invalid-directory",
				"invalid-metadata-root",
				"invalid-stream",
				"missing-stream",
				"invalid-tables",
				"unsupported-metadata",
				"invalid-row",
				"invalid-heap-index",
				"invalid-string",
				"invalid-blob",
				"unsupported-signature",
				"invalid-guid",
				"invalid-resource"
			]),
			scope: z$1.string().min(1),
			offset: offsetSchema.nullable(),
			detail: z$1.string().min(1)
		});
		managedArtifactInspectionSchema = z$1.object({
			artifact: managedArtifactReferenceSchema,
			pe: z$1.object({
				machine: z$1.int().min(0).max(65535),
				machine_hex: z$1.string().regex(/^0x[0-9a-f]{4}$/u),
				architecture: z$1.enum([
					"x86",
					"x86_64",
					"arm",
					"arm64"
				]),
				optional_header: z$1.enum(["pe32", "pe32-plus"]),
				section_count: z$1.int().min(1).max(65535),
				characteristics: z$1.int().min(0).max(65535),
				cli: z$1.object({
					header_offset: offsetSchema,
					header_size: z$1.int().min(72),
					runtime_version: z$1.string(),
					flags: z$1.int().min(0).max(4294967295),
					flag_names: z$1.array(z$1.string()),
					entry_point: z$1.object({
						kind: z$1.enum([
							"metadata-token",
							"native-rva",
							"none"
						]),
						value: z$1.string().nullable()
					}),
					metadata_rva: z$1.int().min(1).max(4294967295),
					metadata_size: z$1.int().min(1).max(4294967295),
					resources_rva: z$1.int().min(0).max(4294967295),
					resources_size: z$1.int().min(0).max(4294967295),
					strong_name_rva: z$1.int().min(0).max(4294967295),
					strong_name_size: z$1.int().min(0).max(4294967295),
					managed_native_header_rva: z$1.int().min(0).max(4294967295),
					managed_native_header_size: z$1.int().min(0).max(4294967295),
					ready_to_run_signature: z$1.boolean()
				}).nullable()
			}),
			classification: z$1.object({
				status: z$1.enum([
					"managed",
					"not-managed",
					"malformed"
				]),
				container: z$1.literal("pe"),
				runtime_family: z$1.enum([
					"dotnet-framework",
					"modern-dotnet",
					"unity-mono",
					"mixed-clr-native",
					"unknown"
				]),
				implementation: z$1.enum([
					"cil",
					"cil-and-ready-to-run",
					"cpp-cli-mixed",
					"metadata-only",
					"not-managed",
					"unknown"
				]),
				managed_architecture: z$1.enum([
					"anycpu",
					"anycpu-prefer-32",
					"x86",
					"x86_64",
					"arm",
					"arm64",
					"unknown"
				]),
				evidence: z$1.array(z$1.object({
					code: z$1.string().min(1),
					detail: z$1.string().min(1),
					file_offset: offsetSchema.nullable()
				}))
			}),
			metadata: z$1.object({
				status: z$1.enum([
					"absent",
					"complete",
					"partial",
					"malformed"
				]),
				version: z$1.string().nullable(),
				stream_names: z$1.array(z$1.string()),
				table_row_counts: z$1.record(z$1.string(), z$1.int().min(0).max(4294967295))
			}),
			module: moduleIdentitySchema.nullable(),
			assembly: assemblyIdentitySchema.nullable(),
			target_frameworks: z$1.array(z$1.string()),
			references: z$1.array(assemblyReferenceSchema),
			resources: z$1.array(managedResourceSchema),
			attributes: z$1.array(customAttributeSchema),
			coverage: z$1.object({
				state: z$1.enum([
					"complete",
					"partial",
					"unavailable"
				]),
				issues: z$1.array(managedParseIssueSchema)
			}),
			limitations: z$1.array(z$1.string())
		});
		managedMemberInspectionSchema = z$1.object({
			signature_resolution: z$1.enum(["type-names-v1", "type-names-v2"]).nullable().default(null).describe("Signature type-name resolution was examined, including unresolved operands; v2 also renders readable operand names, v1 retains raw operand text; null means no attestation, including historical or capacity-limited Evidence."),
			artifact: managedArtifactReferenceSchema,
			module: moduleIdentitySchema.nullable(),
			assembly: assemblyIdentitySchema.nullable().default(null),
			metadata: managedMetadataSummarySchema,
			identity_scope: managedTokenIdentityScopeSchema,
			types: z$1.array(managedTypeSchema),
			nesting_read: z$1.boolean().nullable().default(null).describe("Whether all NestedClass rows were read and valid. Null for historical Evidence; false means current nesting is incomplete. Individual name digests can remain unresolved for missing, cyclic or over-deep enclosing chains."),
			exported_types: z$1.array(managedExportedTypeSchema).nullable().default(null),
			fields: z$1.array(managedFieldSchema),
			methods: z$1.array(managedMethodSchema),
			member_refs: z$1.array(managedMemberReferenceSchema),
			call_edges: z$1.array(managedCallEdgeSchema),
			field_accesses: z$1.array(managedFieldAccessSchema),
			user_strings: z$1.object({
				state: z$1.enum(["complete", "partial"]),
				literals: z$1.array(managedUserStringSchema),
				issues: z$1.array(managedParseIssueSchema)
			}).nullable().default(null),
			/** Caller-selected declaring types; null when every type was inspected. */
			selection: z$1.object({
				type_names: z$1.array(z$1.string().min(1)).min(1),
				unmatched_type_names: z$1.array(z$1.string().min(1))
			}).nullable().default(null),
			method_rows: z$1.object({
				offset: z$1.int().nonnegative(),
				count: z$1.int().nonnegative(),
				total: z$1.int().nonnegative()
			}).nullable().default(null).describe("Examined zero-based MethodDef row interval before declaring-type selection; null means the row scope was not recorded. Row coordinates are build-local and cannot prove cross-build member absence for a page."),
			coverage: z$1.object({
				state: z$1.enum([
					"complete",
					"partial",
					"unavailable"
				]),
				issues: z$1.array(managedParseIssueSchema)
			}),
			limitations: z$1.array(z$1.string())
		});
		managedNativeBoundaryInspectionSchema = z$1.object({
			artifact: managedArtifactReferenceSchema,
			module: moduleIdentitySchema.nullable(),
			metadata: managedMetadataSummarySchema,
			identity_scope: managedTokenIdentityScopeSchema,
			cli_native: z$1.object({
				il_only: z$1.boolean(),
				requires_32bit: z$1.boolean(),
				strong_name_signed: z$1.boolean(),
				native_entry_point: z$1.boolean(),
				ready_to_run_signature: z$1.boolean(),
				managed_native_header_rva: z$1.int().min(0).max(4294967295),
				managed_native_header_size: z$1.int().min(0).max(4294967295)
			}).nullable(),
			module_refs: z$1.array(managedModuleReferenceSchema),
			pinvoke_imports: z$1.array(managedNativeImportSchema),
			native_implementations: z$1.array(managedNativeImplementationSchema),
			summary: z$1.object({
				module_ref_count: z$1.int().min(0),
				pinvoke_import_count: z$1.int().min(0),
				native_implementation_count: z$1.int().min(0),
				ready_to_run: z$1.boolean().nullable(),
				mixed_mode_or_native_header: z$1.boolean().nullable()
			}),
			coverage: z$1.object({
				state: z$1.enum([
					"complete",
					"partial",
					"unavailable"
				]),
				issues: z$1.array(managedParseIssueSchema)
			}),
			limitations: z$1.array(z$1.string())
		});
	})))();
}

//#endregion
//#region dist/domain/apple/plistUid.js
var plistUidValues, markPlistDictionary, copyPlistUidIdentity, plistUidValue;
function init_plistUid() {
	return (init_plistUid = __esmMin((() => {
		plistUidValues = new WeakMap();
		markPlistDictionary = (value, uid) => {
			plistUidValues.set(value, uid);
		};
		copyPlistUidIdentity = (source, projected) => {
			if (plistUidValues.has(source)) plistUidValues.set(projected, plistUidValues.get(source));
		};
		plistUidValue = (value) => {
			if (value === null || typeof value !== "object" || Array.isArray(value)) return undefined;
			if (plistUidValues.has(value)) return plistUidValues.get(value);
			const fields = Object.keys(value);
			if (fields.length !== 1) return undefined;
			const key = fields[0];
			if (key !== "CF$UID") return undefined;
			const descriptor = Object.getOwnPropertyDescriptor(value, key);
			return typeof descriptor?.value === "number" ? descriptor.value : undefined;
		};
	})))();
}

//#endregion
//#region dist/domain/apple/plistNumbers.js
var incompletePlistNumberLimitation, createPlistNumberCollector, resolvePlistNumberSource, createPlistNumberProjection;
function init_plistNumbers() {
	return (init_plistNumbers = __esmMin((() => {
		init_plistUid();
		incompletePlistNumberLimitation = "Property-list number metadata could not be completely observed; decoded numbers may lose integer precision and exact integer/real association is unavailable.";
		createPlistNumberCollector = () => {
			const integers = new Map();
			const reals = new Set();
			let unsafeIntegerLiterals = 0;
			return {
				integer: (exact) => {
					if (exact >= BigInt(Number.MIN_SAFE_INTEGER) && exact <= BigInt(Number.MAX_SAFE_INTEGER)) return;
					unsafeIntegerLiterals++;
					const rounded = Number(exact);
					integers.set(rounded, (integers.get(rounded) ?? new Set()).add(exact.toString()));
				},
				real: (value) => {
					reals.add(value);
				},
				result: (incomplete = false) => ({
					integers,
					reals,
					unsafeIntegerLiterals,
					incomplete
				})
			};
		};
		resolvePlistNumberSource = (value, literals, sourceDecimal) => {
			if (literals === undefined || literals.incomplete) return { kind: "unknown" };
			const decimals = literals.integers.get(value);
			const real = literals.reals.has(value);
			const integer = sourceDecimal === undefined ? decimals !== undefined : decimals?.has(sourceDecimal) === true;
			if (real) return { kind: integer ? "unknown" : "real" };
			if (!integer) return { kind: "unknown" };
			const decimal = sourceDecimal ?? (decimals?.size === 1 ? [...decimals][0] : undefined);
			return decimal === undefined ? { kind: "unknown" } : {
				kind: "integer",
				decimal
			};
		};
		createPlistNumberProjection = (literals) => {
			let exactIntegerCount = 0;
			let ambiguousNumberCount = 0;
			const mapNumber = (item) => {
				if (Number.isSafeInteger(item) || !Number.isInteger(item)) return item;
				const source = resolvePlistNumberSource(item, literals);
				if (source.kind !== "integer") {
					if (source.kind === "unknown") ambiguousNumberCount += 1;
					return item;
				}
				exactIntegerCount += 1;
				return {
					$plist_type: "integer",
					decimal: source.decimal
				};
			};
			const map = (item) => {
				if (typeof item === "number") return mapNumber(item);
				if (Array.isArray(item)) return item.map(map);
				if (item !== null && typeof item === "object") {
					const marker = plistUidValue(item);
					const reference = marker !== undefined;
					if (reference) {
						if (typeof marker === "number" && !Number.isSafeInteger(marker) && (literals.integers.has(marker) || !literals.reals.has(marker))) ambiguousNumberCount += 1;
						return item;
					}
					const projected = Object.fromEntries(Object.entries(item).map(([key, child]) => [key, map(child)]));
					copyPlistUidIdentity(item, projected);
					return projected;
				}
				return item;
			};
			return {
				project: map,
				limitations: () => [
					...literals.incomplete ? [incompletePlistNumberLimitation] : [],
					...literals.unsafeIntegerLiterals === 0 ? [] : [`${String(literals.unsafeIntegerLiterals)} observed integer literal(s) in the original archive exceed the exact range of a JSON number. Decoded numbers may lose integer precision unless represented as { "$plist_type": "integer", "decimal": "<exact digits>" }; the original archive bytes retain those literals.`],
					...exactIntegerCount === 0 ? [] : [`${String(exactIntegerCount)} unambiguous integer value(s) are reported with exact decimal text as { "$plist_type": "integer", "decimal": "<exact digits>" }.`],
					...ambiguousNumberCount === 0 ? [] : [`${String(ambiguousNumberCount)} number(s) beyond the exact integer range remain as decoded because their source integer/real type or reference marker cannot be associated unambiguously; integer precision loss remains possible.`]
				]
			};
		};
	})))();
}

//#endregion
//#region dist/domain/apple/interfaceBuilderKeyedArchive.js
var objectNode, connection, APPKIT_SINGLE_OBJECT_ANNOTATION_CONNECTORS, isUIKitRuntimeConnectionClass, isInterfaceBuilderConnectionClass, isSourceLessAppKitAnnotationConnector, interfaceBuilderConnectionFieldNames, interfaceBuilderRuntimeClassName, requireInterfaceBuilderArchive, parseInterfaceBuilderRecords, archiveUid, HIERARCHY_KEY, keyedArchiveTable, parseKeyedArchive, record, firstString, archivedKindBases, classifyObject, classifyConnection, jsonSafeRecord;
function init_interfaceBuilderKeyedArchive() {
	return (init_interfaceBuilderKeyedArchive = __esmMin((() => {
		init_plistUid();
		init_jsonValue();
		objectNode = z$1.strictObject({
			id: z$1.string().min(1),
			kind: z$1.enum([
				"view_controller",
				"view",
				"control",
				"constraint",
				"layout_guide",
				"resource",
				"placeholder",
				"external_object",
				"other"
			]),
			class_name: z$1.string().nullable(),
			name: z$1.string().min(1),
			attributes: jsonObjectSchema
		});
		connection = z$1.strictObject({
			id: z$1.string().min(1),
			kind: z$1.enum([
				"outlet",
				"action",
				"segue",
				"other"
			]),
			source_id: z$1.string().min(1),
			destination_id: z$1.string().nullable(),
			label: z$1.string().nullable(),
			attributes: jsonObjectSchema
		});
		APPKIT_SINGLE_OBJECT_ANNOTATION_CONNECTORS = new Set([
			"NSIBHelpConnector",
			"NSNibAXAttributeConnector",
			"NSIBUserDefinedRuntimeAttributesConnector"
		]);
		isUIKitRuntimeConnectionClass = (className) => /^UIRuntime\w*Connection$/u.test(className);
		isInterfaceBuilderConnectionClass = (className) => isUIKitRuntimeConnectionClass(className) || className.startsWith("NS") && className.endsWith("Connector");
		isSourceLessAppKitAnnotationConnector = (className, values) => APPKIT_SINGLE_OBJECT_ANNOTATION_CONNECTORS.has(className) && !Object.hasOwn(values, "NSSource");
		interfaceBuilderConnectionFieldNames = (className) => isUIKitRuntimeConnectionClass(className) ? {
			source: "UISource",
			destination: "UIDestination",
			label: "UILabel"
		} : {
			source: "NSSource",
			destination: "NSDestination",
			label: "NSLabel"
		};
		interfaceBuilderRuntimeClassName = (archivedClass, authoredName) => {
			switch (archivedClass) {
				case "NSClassSwapper":
				case "NSCustomObject":
				case "NSCustomResource": return authoredName("NSClassName") ?? archivedClass;
				case "UIClassSwapper": return authoredName("UIClassName") ?? archivedClass;
				default: return archivedClass;
			}
		};
		requireInterfaceBuilderArchive = (value) => {
			const root = record(value);
			if (root.$archiver === "NSKeyedArchiver" && Array.isArray(root.$objects)) return;
			if ([
				"objects",
				"connections",
				"hierarchy",
				"classes"
			].some((facet) => Object.hasOwn(root, `com.apple.ibtool.document.${facet}`))) return;
			throw new TypeError("Property list is not a recognized Interface Builder archive");
		};
		parseInterfaceBuilderRecords = (value) => {
			requireInterfaceBuilderArchive(value);
			const root = record(value);
			const keyed = parseKeyedArchive(root);
			if (keyed !== null) return keyed;
			const objectsRaw = record(root["com.apple.ibtool.document.objects"]);
			const connectionsRaw = record(root["com.apple.ibtool.document.connections"]);
			const hierarchyRaw = root["com.apple.ibtool.document.hierarchy"];
			const classesRaw = record(root["com.apple.ibtool.document.classes"]);
			const objects = [];
			const connections = [];
			let omittedConnections = 0;
			const objectEntries = Object.entries(objectsRaw);
			for (const [id, raw] of objectEntries.slice(0, 2e4)) {
				const attributes = record(raw);
				const className = firstString(attributes["customClass"], attributes["class"], attributes["isa"]);
				const label = firstString(attributes["label"], attributes["title"], attributes["name"], className);
				const carried = new Set();
				if (attributes["customClass"] === className) carried.add("customClass");
				if (attributes["label"] === label) carried.add("label");
				if (attributes["objectID"] === id) carried.add("objectID");
				objects.push(objectNode.parse({
					id,
					kind: classifyObject(className),
					class_name: className,
					name: label ?? id,
					attributes: jsonSafeRecord(Object.fromEntries(Object.entries(attributes).filter(([key]) => !carried.has(key))))
				}));
			}
			for (const [sourceId, rawConnections] of Object.entries(connectionsRaw)) {
				if (!Array.isArray(rawConnections)) continue;
				for (const [index, raw] of rawConnections.entries()) {
					if (connections.length >= 4e4) {
						omittedConnections += rawConnections.length - index;
						break;
					}
					const item = record(raw);
					const type = firstString(item.type, item.connectionType) ?? "unknown";
					const destination = firstString(item["destination-id"], item.destinationId);
					const label = firstString(item.label, item.selector, item.identifier);
					connections.push(connection.parse({
						id: `${sourceId}:connection:${index}`,
						kind: classifyConnection(type),
						source_id: sourceId,
						destination_id: destination,
						label,
						attributes: jsonSafeRecord(item)
					}));
				}
			}
			return {
				objects,
				connections,
				hierarchy: Array.isArray(hierarchyRaw) ? hierarchyRaw : [],
				classes: classesRaw,
				objectCount: objectEntries.length,
				omittedObjects: Math.max(0, objectEntries.length - 2e4),
				omittedConnections,
				unresolvedConnections: 0,
				omittedHierarchyReferences: 0
			};
		};
		archiveUid = (value) => {
			const uid = plistUidValue(value);
			return uid !== undefined && Number.isInteger(uid) ? uid : undefined;
		};
		HIERARCHY_KEY = /(?:subviews|contentview|childviewcontrollers|children|views)$/iu;
		keyedArchiveTable = (objectTable) => {
			const classFactsByUid = new Map();
			const parseClassFacts = (value) => {
				const descriptor = record(value);
				const rawSuperclasses = Array.isArray(descriptor.$classes) ? descriptor.$classes : [];
				if (!Object.hasOwn(descriptor, "$classname") && rawSuperclasses.length === 0) return null;
				return {
					name: firstString(descriptor.$classname),
					rawSuperclasses,
					superclasses: rawSuperclasses.filter((name) => typeof name === "string")
				};
			};
			const classFactsForUid = (uid) => {
				const cached = classFactsByUid.get(uid);
				if (cached !== undefined) return cached;
				if (!Number.isInteger(uid) || uid < 0 || uid >= objectTable.length) return null;
				const facts = parseClassFacts(objectTable[uid]);
				if (facts !== null) classFactsByUid.set(uid, facts);
				return facts;
			};
			const classFactsOfReference = (reference) => {
				const uid = archiveUid(reference);
				return uid === undefined ? parseClassFacts(reference) : classFactsForUid(uid);
			};
			const classFactsOfObject = (value) => classFactsOfReference(record(value).$class);
			const classNameOf = (value) => classFactsOfObject(value)?.name ?? null;
			const hasClassSuperclass = (value, superclass) => classFactsOfObject(value)?.superclasses.includes(superclass) ?? false;
			/** The class and superclass names an object's descriptor declares in `$classes`. */
			const classChainOf = (value) => classFactsOfObject(value)?.superclasses ?? [];
			/** The string an archived string object holds, if it is one. */
			const archivedString = (target) => {
				if (typeof target === "string") return target;
				const text = record(target)["NS.string"];
				return typeof text === "string" && /^NS(?:Mutable)?String$/u.test(classNameOf(target) ?? "") ? text : undefined;
			};
			/** Only an encoded UID proves which archived object a connector names. */
			const objectReference = (...values) => {
				for (const value of values) {
					const uid = archiveUid(value);
					if (uid !== undefined && uid !== 0 && Object.hasOwn(record(objectTable[uid]), "$class")) return String(uid);
				}
				return null;
			};
			const reference = (uid) => {
				const target = uid === 0 ? null : objectTable[uid];
				if (target === undefined || target === null) return null;
				if (typeof target !== "object") return target;
				const string = archivedString(target);
				if (string !== undefined) return string;
				return {
					archiveUID: uid,
					className: classNameOf(target)
				};
			};
			/** Resolve one object's own fields, leaving references to other objects as stubs. */
			const resolve = (value) => {
				const uid = archiveUid(value);
				if (uid !== undefined) return reference(uid);
				if (Array.isArray(value)) return value.map(resolve);
				if (typeof value !== "object" || value === null) return value;
				return Object.fromEntries(Object.entries(value).flatMap(([key, child]) => {
					return key === "$class" ? [] : [[key, resolve(child)]];
				}));
			};
			const hierarchy = (start) => {
				let omittedReferences = 0;
				const visited = new Set();
				const root = [];
				const pending = [{
					value: start,
					output: root
				}];
				const appendNode = (item, uid, output) => {
					const children = [];
					output.push({
						objectID: String(uid),
						children
					});
					for (const [key, child] of Object.entries(item).reverse()) if (HIERARCHY_KEY.test(key)) pending.push({
						value: child,
						output: children
					});
				};
				while (pending.length > 0) {
					const entry = pending.pop();
					if (entry === undefined) break;
					const { value, output } = entry;
					const uid = archiveUid(value);
					if (uid !== undefined) {
						if (uid === 0) continue;
						const target = objectTable[uid];
						if (target === undefined) {
							omittedReferences += 1;
							continue;
						}
						if (visited.has(uid)) continue;
						visited.add(uid);
						if (Array.isArray(target)) {
							for (let index = target.length - 1; index >= 0; index -= 1) {
								const child = target[index];
								if (child !== undefined) pending.push({
									value: child,
									output
								});
							}
							continue;
						}
						if (typeof target !== "object" || target === null) continue;
						const item = record(target);
						if (archivedArrayClass(item.$class)) {
							const members = item["NS.objects"];
							if (Array.isArray(members)) for (let index = members.length - 1; index >= 0; index -= 1) {
								const child = members[index];
								if (child !== undefined) pending.push({
									value: child,
									output
								});
							}
							continue;
						}
						appendNode(item, uid, output);
						continue;
					}
					if (Array.isArray(value)) {
						for (let index = value.length - 1; index >= 0; index -= 1) {
							const child = value[index];
							if (child !== undefined) pending.push({
								value: child,
								output
							});
						}
					} else if (typeof value === "object" && value !== null) {
						omittedReferences += 1;
						for (const [key, child] of Object.entries(value).reverse()) if (HIERARCHY_KEY.test(key)) pending.push({
							value: child,
							output
						});
					}
				}
				return {
					items: root,
					omittedReferences
				};
			};
			const archivedArrayClass = (classReference) => {
				const superclasses = classFactsOfReference(classReference)?.superclasses ?? [];
				return superclasses.includes("NSArray") || superclasses.includes("NSMutableArray");
			};
			const classTable = () => Object.fromEntries(objectTable.flatMap((_, uid) => {
				const facts = classFactsForUid(uid);
				return facts === null || facts.name === null ? [] : [[facts.name, { superclasses: facts.rawSuperclasses }]];
			}));
			return {
				resolve,
				hierarchy,
				classNameOf,
				hasClassSuperclass,
				classChainOf,
				classTable,
				objectReference
			};
		};
		parseKeyedArchive = (root) => {
			if (root.$archiver !== "NSKeyedArchiver" || !Array.isArray(root.$objects)) return null;
			const objectTable = root.$objects;
			const { resolve, hierarchy: toHierarchy, classNameOf, hasClassSuperclass, classChainOf, classTable, objectReference } = keyedArchiveTable(objectTable);
			const objects = [];
			const connections = [];
			let objectCount = 0;
			let omittedConnections = 0;
			let unresolvedConnections = 0;
			for (const [index, raw] of objectTable.entries()) {
				if (index === 0) continue;
				const resolved = record(resolve(raw));
				const archivedClassName = classNameOf(raw);
				if (archivedClassName === null && !Object.hasOwn(record(raw), "$class")) continue;
				objectCount += 1;
				const fields = { ...resolved };
				const className = interfaceBuilderRuntimeClassName(archivedClassName, (field) => firstString(fields[field]));
				if (className !== archivedClassName) fields.interface_builder_archived_class_name = archivedClassName;
				if (className === null) fields.$class = record(raw).$class;
				const objectId = String(index);
				const kind = classifyObject(className, classChainOf(raw));
				if (objects.length < 2e4) objects.push(objectNode.parse({
					id: objectId,
					kind,
					class_name: className,
					name: firstString(fields.label, fields.title, fields.identifier, fields.accessibilityLabel, className) ?? `object ${String(index)}`,
					attributes: jsonSafeRecord(fields)
				}));
				if (className !== null && (isInterfaceBuilderConnectionClass(className) || hasClassSuperclass(raw, "NSNibConnector"))) {
					const controlAction = /ControlConnector/iu.test(className);
					const uiKit = isUIKitRuntimeConnectionClass(className);
					const connectionFields = interfaceBuilderConnectionFieldNames(className);
					if (isSourceLessAppKitAnnotationConnector(className, fields)) continue;
					const rawFields = record(raw);
					const source = uiKit ? objectReference(rawFields[connectionFields.source]) : objectReference(controlAction ? rawFields.destination : rawFields.source, rawFields[connectionFields.source], controlAction ? rawFields.to : rawFields.from, controlAction ? rawFields.target : rawFields.owner);
					if (source === null) {
						unresolvedConnections += 1;
						continue;
					}
					const kind = controlAction ? "action" : classifyConnection(className);
					const parsedConnection = connection.parse({
						id: `archive:${objectId}`,
						kind,
						source_id: source,
						destination_id: uiKit ? objectReference(rawFields[connectionFields.destination]) : objectReference(controlAction ? rawFields.source : rawFields.destination, rawFields[connectionFields.destination], controlAction ? rawFields.from : rawFields.to, controlAction ? rawFields.owner : rawFields.target),
						label: uiKit ? firstString(fields[connectionFields.label]) : firstString(fields.label, fields[connectionFields.label], fields.selector, fields.identifier, fields.action),
						attributes: jsonSafeRecord(fields)
					});
					if (connections.length < 4e4) connections.push(parsedConnection);
					else omittedConnections += 1;
				}
			}
			const top = record(root.$top);
			const hierarchy = toHierarchy(Object.hasOwn(top, "UINibTopLevelObjectsKey") ? top.UINibTopLevelObjectsKey : top.root);
			const classes = classTable();
			return {
				objects,
				connections,
				hierarchy: hierarchy.items,
				classes,
				objectCount,
				omittedObjects: Math.max(0, objectCount - 2e4),
				omittedConnections,
				unresolvedConnections,
				omittedHierarchyReferences: hierarchy.omittedReferences
			};
		};
		record = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null) ? value : {};
		firstString = (...values) => {
			for (const value of values) if (typeof value === "string" && value.length > 0) return value;
			return null;
		};
		archivedKindBases = [
			["view_controller", [
				"UIViewController",
				"NSViewController",
				"NSWindowController"
			]],
			["control", ["UIControl", "NSControl"]],
			["view", [
				"UIView",
				"NSView",
				"UIWindow",
				"NSWindow"
			]]
		];
		classifyObject = (className, classChain = []) => {
			if (isInterfaceBuilderConnectionClass(className ?? "") || classChain.includes("NSNibConnector")) return "other";
			for (const [kind, bases] of archivedKindBases) if (bases.some((base) => classChain.includes(base))) return kind;
			const value = className?.toLowerCase() ?? "";
			if (value.includes("constraint")) return "constraint";
			if (value.includes("layoutguide")) return "layout_guide";
			if (value.includes("placeholder") || value.includes("firstresponder") || value === "uiproxyobject") return "placeholder";
			if (value.includes("external")) return "external_object";
			if (value.includes("viewcontroller") || value.includes("windowcontroller")) return "view_controller";
			if (value.includes("button") || value.includes("control") || value.includes("textfield") || value.includes("slider") || value.includes("menuitem") || value.includes("colorwell")) return "control";
			if (value.includes("view") || value.includes("window") || value.includes("cell")) return "view";
			if (value.includes("image") || value.includes("color") || value.includes("font")) return "resource";
			return "other";
		};
		classifyConnection = (type) => {
			const value = type.toLowerCase();
			if (value.includes("outlet")) return "outlet";
			if (value.includes("action") || value.includes("eventconnection")) return "action";
			if (value.includes("segue")) return "segue";
			return "other";
		};
		jsonSafeRecord = (value) => Object.fromEntries(Object.entries(value).flatMap(([key, item]) => {
			try {
				const serialized = JSON.stringify(item);
				if (serialized === undefined) return [];
				const parsed = jsonValueSchema.safeParse(JSON.parse(serialized));
				return parsed.success ? [[key, parsed.data]] : [];
			} catch (cause) {
				void cause;
				return [];
			}
		}));
	})))();
}

//#endregion
//#region dist/domain/objcClassSymbol.js
var objcClassSymbol;
function init_objcClassSymbol() {
	return (init_objcClassSymbol = __esmMin((() => {
		objcClassSymbol = (name) => {
			const namespace = name.lastIndexOf("::");
			const leaf = namespace < 0 ? name : name.slice(namespace + 2);
			const match = /^_?(OBJC_(META)?CLASS_\$_([^\s]+))$/u.exec(leaf);
			if (match?.[1] === undefined || match[3] === undefined) return undefined;
			return {
				name: match[3],
				symbol: match[1],
				metaclass: match[2] !== undefined
			};
		};
	})))();
}

//#endregion
//#region dist/domain/swiftSymbolClassification.js
var LEGACY_CATEGORIES, NOMINAL_CATEGORIES, classifySwiftSymbol, SWIFT_MANGLING_PREFIXES, isSwiftMangledSymbolName, isSwiftSymbolName, identifierEnd;
function init_swiftSymbolClassification() {
	return (init_swiftSymbolClassification = __esmMin((() => {
		LEGACY_CATEGORIES = [
			["_TtC", "classes"],
			["_TtV", "structs"],
			["_TtO", "enums"],
			["_TtP", "protocols"],
			["_TtE", "extensions"]
		];
		NOMINAL_CATEGORIES = new Map([
			["C", "classes"],
			["V", "structs"],
			["O", "enums"],
			["P", "protocols"]
		]);
		classifySwiftSymbol = (name) => {
			const prefix = /^_?(?:\$[sS]|_T0)/u.exec(name);
			if (prefix === null) {
				if (!name.startsWith("_Tt")) return undefined;
				return {
					category: LEGACY_CATEGORIES.find(([prefix]) => name.startsWith(prefix))?.[1] ?? null,
					protocolIdentity: name.startsWith("_TtP")
				};
			}
			const mangling = name.slice(prefix[0].length);
			let offset = identifierEnd(mangling, 0);
			if (offset === undefined) return {
				category: null,
				protocolIdentity: false
			};
			let category = null;
			let protocolIdentity = false;
			for (;;) {
				const end = identifierEnd(mangling, offset);
				if (end === undefined) {
					protocolIdentity = category === "protocols" && mangling.slice(offset) === "Mp";
					if (mangling.charAt(offset) === "0" || mangling.startsWith("AA", offset)) category = null;
					break;
				}
				const kind = mangling.charAt(end);
				const nominal = NOMINAL_CATEGORIES.get(kind);
				if (nominal === undefined) {
					if (mangling.slice(end) === "Mp") {
						category = "protocols";
						protocolIdentity = true;
					} else if (kind === "E" && category !== null) category = "extensions";
					break;
				}
				category = nominal;
				offset = end + 1;
			}
			return {
				category,
				protocolIdentity
			};
		};
		SWIFT_MANGLING_PREFIXES = [
			"_T0",
			"$S",
			"_$S",
			"$s",
			"_$s",
			"@__swiftmacro_",
			"$e",
			"_$e"
		];
		isSwiftMangledSymbolName = (name) => SWIFT_MANGLING_PREFIXES.some((prefix) => name.startsWith(prefix));
		isSwiftSymbolName = (name) => isSwiftMangledSymbolName(name) || classifySwiftSymbol(name) !== undefined;
		identifierEnd = (mangling, offset) => {
			const lengthToken = /^[1-9][0-9]*/u.exec(mangling.slice(offset))?.[0];
			if (lengthToken === undefined) return undefined;
			const start = offset + lengthToken.length;
			const end = start + Number(lengthToken);
			if (!Number.isSafeInteger(end) || end > mangling.length || !/^[A-Za-z_][A-Za-z0-9_]*$/u.test(mangling.slice(start, end))) return undefined;
			return end;
		};
	})))();
}

//#endregion
//#region dist/domain/native/objcSwiftMetadata.js
var isAppleDispatchMetadataTarget, objcMethodTypeSchema, objcPropertyAttributeSchema, objcMethodSchema, objcPropertySchema, objcProtocolSchema, objcClassSchema, nativeMetadataLocationSchema, nativeMetadataDecodeSchema, nativeMetadataEvidenceSchema, objcIvarSchema, objcProtocolRecordSchema, objcDispatchImplementationSchema, objcMethodSymbolOwner, parseObjcMethodSymbol, objcImplementationClassName, projectObjcClassMethods, objcCategorySchema, machoImportBindingSchema, swiftConformanceSchema, swiftDispatchSlotSchema, relativePointerSchema, swiftSymbolSchema, nativeMetadataCoverageSchema, objcClassImportIdentitySchema, objcClassImportBindingCoverageSchema, objcClassDiscoveryCoverageSchema, swiftDeclKindSchema, swiftDeclSchema, dbOperationSchema, dbSaveResultSchema, objcSwiftMetadataSchema, DEFAULT_DISPATCH_METADATA_INPUT_BYTES, MAXIMUM_DISPATCH_METADATA_INPUT_BYTES, MAX_DISPATCH_METADATA_RECORDS, DEFAULT_DISPATCH_METADATA_RECORDS, nativeDispatchMetadataInputSchema, dispatchMetadataInputAdmissionSchema, nativeDispatchMetadataResultSchema, inspectNativeDispatchMetadata, parseMetadataAddress;
function init_objcSwiftMetadata() {
	return (init_objcSwiftMetadata = __esmMin((() => {
		init_objcClassSymbol();
		init_binaryTargetTypes();
		init_evidence();
		init_swiftSymbolClassification();
		init_nativeCallReference();
		init_machoTargetSelection();
		init_nativeAddress();
		init_unicodeCodePointOrder();
		isAppleDispatchMetadataTarget = (target) => target.kind === "executable" && isMachOFormat(target.format);
		objcMethodTypeSchema = z$1.enum([
			"instance",
			"class",
			"ivar_getter",
			"ivar_setter"
		]);
		objcPropertyAttributeSchema = z$1.strictObject({
			name: z$1.string().min(1),
			value: z$1.string()
		});
		objcMethodSchema = z$1.strictObject({
			selector: z$1.string().min(1),
			method_type: objcMethodTypeSchema,
			address: z$1.int().nullable().describe("Unique unqualified implementation address; null if unknown, ambiguous, or not a safe integer."),
			is_required: z$1.boolean().nullable(),
			is_optional: z$1.boolean().nullable()
		});
		objcPropertySchema = z$1.strictObject({
			name: z$1.string().min(1),
			type_encoding: z$1.string().nullable(),
			attributes: z$1.array(objcPropertyAttributeSchema),
			atomicity: z$1.enum(["atomic", "nonatomic"]).nullable(),
			is_readonly: z$1.boolean().nullable(),
			getter: z$1.string().nullable(),
			setter: z$1.string().nullable()
		});
		objcProtocolSchema = z$1.strictObject({
			name: z$1.string().min(1),
			methods: z$1.array(objcMethodSchema).default([]),
			optional_methods: z$1.array(objcMethodSchema).default([]),
			properties: z$1.array(objcPropertySchema).default([])
		});
		objcClassSchema = z$1.strictObject({
			name: z$1.string().min(1),
			super_class: z$1.string().nullable(),
			is_meta_class: z$1.boolean().nullable(),
			is_root_class: z$1.boolean().nullable(),
			methods: z$1.array(objcMethodSchema).default([]),
			properties: z$1.array(objcPropertySchema).default([]),
			protocols: z$1.array(z$1.string()).default([]),
			ivar_count: z$1.int().nonnegative().nullable(),
			instance_size: z$1.int().nonnegative().nullable(),
			location: z$1.object({
				address: z$1.string().nullable(),
				file_offset: z$1.int().nonnegative().nullable()
			}).optional(),
			superclass_address: z$1.string().nullable().optional(),
			metaclass_address: z$1.string().nullable().optional(),
			decode: z$1.object({
				status: z$1.enum([
					"decoded",
					"partial",
					"unsupported",
					"invalid"
				]),
				reason: z$1.string().nullable()
			}).optional(),
			evidence: z$1.array(z$1.object({
				kind: z$1.literal("binary_metadata"),
				description: z$1.string(),
				location: z$1.object({
					address: z$1.string().nullable(),
					file_offset: z$1.int().nonnegative().nullable()
				}),
				artifact_path: z$1.string(),
				artifact_sha256: z$1.string()
			})).optional()
		});
		nativeMetadataLocationSchema = z$1.strictObject({
			address: z$1.string().nullable(),
			file_offset: z$1.int().nonnegative().nullable()
		});
		nativeMetadataDecodeSchema = z$1.strictObject({
			status: z$1.enum([
				"decoded",
				"partial",
				"unsupported",
				"invalid"
			]),
			reason: z$1.string().nullable()
		});
		nativeMetadataEvidenceSchema = z$1.strictObject({
			kind: z$1.enum([
				"binary_metadata",
				"interface_builder_resource",
				"symbol",
				"reference",
				"decompiler"
			]),
			description: z$1.string().min(1),
			provider: providerSchema.optional(),
			location: nativeMetadataLocationSchema,
			/** Preserve a provider's source value when it does not establish a location. */
			reported_address: z$1.string().optional(),
			call_reference: nativeCallReferenceSchema.exactOptional(),
			artifact_path: z$1.string().min(1).nullable().default(null),
			artifact_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable().default(null)
		});
		objcIvarSchema = z$1.strictObject({
			class_name: z$1.string().min(1),
			name: z$1.string().min(1),
			type_encoding: z$1.string().nullable(),
			offset: z$1.int().nonnegative().nullable(),
			size: z$1.int().nonnegative().nullable().default(null),
			alignment: z$1.int().positive().nullable().default(null),
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		objcProtocolRecordSchema = z$1.strictObject({
			name: z$1.string(),
			adopted_protocols: z$1.array(z$1.string()),
			methods: z$1.array(objcMethodSchema),
			optional_methods: z$1.array(objcMethodSchema),
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		objcDispatchImplementationSchema = z$1.strictObject({
			class_name: z$1.string().min(1),
			selector: z$1.string().min(1),
			method_type: z$1.enum(["instance", "class"]),
			implementation_address: z$1.string().nullable(),
			/** Category that adds this method, when it is not defined by the class itself. */
			category: z$1.string().nullable().optional(),
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		objcMethodSymbolOwner = (owner) => {
			const categoryOwner = /^([^()]+)\(([^()]+)\)$/u.exec(owner);
			return {
				class_name: categoryOwner?.[1] ?? owner,
				...categoryOwner?.[2] === undefined ? {} : { category: categoryOwner[2] }
			};
		};
		parseObjcMethodSymbol = (symbol) => {
			const match = /^([+-])\[([^\s\]]+)\s+([^\]]+)\]$/u.exec(symbol);
			if (match?.[1] === undefined || !match[2] || !match[3]) return undefined;
			return {
				...objcMethodSymbolOwner(match[2]),
				reported_owner: match[2],
				selector: match[3],
				method_type: match[1] === "+" ? "class" : "instance"
			};
		};
		objcImplementationClassName = (implementation) => {
			if (implementation.category !== undefined || implementation.decode.reason !== "symbol_name_only") return implementation.class_name;
			const symbols = implementation.evidence.filter(({ kind }) => kind === "symbol");
			if (symbols.length === 0 || symbols.some((item) => {
				const prefix = "Provider symbol ";
				if (!item.description.startsWith(prefix)) return true;
				const parsed = parseObjcMethodSymbol(item.description.slice(prefix.length));
				return parsed === undefined || parsed.reported_owner !== implementation.class_name || parsed.selector !== implementation.selector || parsed.method_type !== implementation.method_type;
			})) return implementation.class_name;
			return objcMethodSymbolOwner(implementation.class_name).class_name;
		};
		projectObjcClassMethods = (implementations) => {
			const methods = new Map();
			for (const implementation of implementations) {
				const key = compositeKey([implementation.selector, implementation.method_type]);
				const address = parseMetadataAddress(implementation.implementation_address);
				const previous = methods.get(key);
				if (previous !== undefined) {
					if (previous.address !== address) previous.address = null;
					continue;
				}
				methods.set(key, {
					selector: implementation.selector,
					method_type: implementation.method_type,
					address,
					is_required: null,
					is_optional: null
				});
			}
			return [...methods.values()];
		};
		objcCategorySchema = z$1.strictObject({
			name: z$1.string().min(1),
			/** Extended class; external classes come from the category's bind symbol. */
			class_name: z$1.string().min(1).nullable(),
			class_source: z$1.enum([
				"local",
				"external",
				"unresolved"
			]),
			instance_methods: z$1.array(z$1.string()),
			class_methods: z$1.array(z$1.string()),
			protocols: z$1.array(z$1.string()),
			properties: z$1.array(objcPropertySchema),
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		machoImportBindingSchema = z$1.strictObject({
			requested_address: z$1.string().min(1),
			symbol: z$1.string().min(1),
			binding_source: z$1.enum([
				"chained",
				"bind",
				"weak",
				"lazy"
			]),
			library_ordinal: z$1.number().int().min(-3).max(Number.MAX_SAFE_INTEGER),
			library: z$1.string().nullable(),
			weak: z$1.boolean(),
			addend: z$1.string().regex(/^-?\d+$/u)
		});
		swiftConformanceSchema = z$1.strictObject({
			type_name: z$1.string().min(1).nullable(),
			/** Raw three-bit Swift ABI type-reference kind; absent in older Evidence. */
			type_reference_kind: z$1.number().int().min(0).max(7).optional(),
			/** Address of the descriptor, class-name string, or resolved ObjC class reference. */
			type_reference_target: nativeMetadataLocationSchema.optional(),
			type_binding: machoImportBindingSchema.nullable().optional(),
			protocol_name: z$1.string().min(1).nullable(),
			/** Resolved protocol descriptor address, retained when its bytes are unavailable. */
			protocol_target: nativeMetadataLocationSchema.optional(),
			protocol_binding: machoImportBindingSchema.nullable().optional(),
			module: z$1.string().nullable(),
			witness_table: nativeMetadataLocationSchema,
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		swiftDispatchSlotSchema = z$1.strictObject({
			owner: z$1.string().min(1),
			table_kind: z$1.enum(["witness_table", "class_vtable"]),
			slot_index: z$1.int().nonnegative(),
			requirement: z$1.string().nullable(),
			implementation: z$1.string().nullable(),
			implementation_address: z$1.string().nullable(),
			implementation_binding: machoImportBindingSchema.nullable().optional(),
			thunk_address: z$1.string().nullable(),
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		relativePointerSchema = z$1.strictObject({
			field: nativeMetadataLocationSchema,
			target: nativeMetadataLocationSchema,
			displacement: z$1.int(),
			indirectable: z$1.boolean(),
			indirect: z$1.boolean().nullable(),
			encoding_tag: z$1.number().int().nonnegative().optional(),
			binding: machoImportBindingSchema.optional(),
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		swiftSymbolSchema = z$1.strictObject({
			mangled_name: z$1.string().min(1),
			address: z$1.string().min(1).nullable(),
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		nativeMetadataCoverageSchema = z$1.strictObject({
			facet: z$1.string().min(1),
			status: z$1.enum([
				"complete",
				"partial",
				"unsupported",
				"not_requested"
			]),
			reason: z$1.string().nullable(),
			examined: z$1.int().nonnegative(),
			decoded: z$1.int().nonnegative()
		});
		objcClassImportIdentitySchema = machoImportBindingSchema.omit({ requested_address: true });
		objcClassImportBindingCoverageSchema = nativeMetadataCoverageSchema.extend({
			facet: z$1.literal("objc_class_import_bindings"),
			examined: z$1.number().int().nonnegative(),
			decoded: z$1.number().int().nonnegative()
		});
		objcClassDiscoveryCoverageSchema = nativeMetadataCoverageSchema.pick({
			status: true,
			reason: true
		}).extend({ status: z$1.enum([
			...nativeMetadataCoverageSchema.shape.status.options,
			"unknown",
			"not_applicable"
		]) });
		swiftDeclKindSchema = z$1.enum([
			"class",
			"struct",
			"enum",
			"actor"
		]);
		swiftDeclSchema = z$1.strictObject({
			kind: swiftDeclKindSchema,
			name: z$1.string().min(1),
			qualified_name: z$1.string().min(1).nullable(),
			module: z$1.string().min(1).nullable(),
			generic: z$1.boolean(),
			/** A private or local declaration context was omitted from `qualified_name`. */
			anonymous_context: z$1.boolean(),
			accessor_address: z$1.string().min(1).nullable(),
			location: nativeMetadataLocationSchema,
			decode: nativeMetadataDecodeSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1)
		});
		dbOperationSchema = z$1.enum([
			"save",
			"readback",
			"open_database",
			"close_database",
			"export",
			"import"
		]);
		dbSaveResultSchema = z$1.strictObject({
			operation: dbOperationSchema,
			succeeded: z$1.boolean(),
			preserved_names: z$1.int().nonnegative().default(0),
			preserved_comments: z$1.int().nonnegative().default(0),
			preserved_bookmarks: z$1.int().nonnegative().default(0),
			database_path: z$1.string().nullable(),
			error: z$1.string().nullable()
		});
		objcSwiftMetadataSchema = z$1.strictObject({
			objc_classes: z$1.array(objcClassSchema).default([]),
			objc_protocols: z$1.array(objcProtocolSchema).default([]),
			objc_categories: z$1.array(objcCategorySchema).default([]),
			swift_decls: z$1.array(swiftDeclSchema).default([]),
			objc_ivars: z$1.array(objcIvarSchema).default([]),
			objc_protocol_records: z$1.array(objcProtocolRecordSchema).default([]),
			objc_dispatch_implementations: z$1.array(objcDispatchImplementationSchema).default([]),
			swift_conformances: z$1.array(swiftConformanceSchema).default([]),
			swift_dispatch_slots: z$1.array(swiftDispatchSlotSchema).default([]),
			swift_symbols: z$1.array(swiftSymbolSchema).default([]),
			objc_class_import_bindings: z$1.array(machoImportBindingSchema).optional(),
			objc_class_import_binding_coverage: objcClassImportBindingCoverageSchema.optional(),
			target_selection: machoTargetSelectionSchema.optional(),
			relative_pointers: z$1.array(relativePointerSchema).default([]),
			coverage: z$1.array(nativeMetadataCoverageSchema).default([]),
			db_save_result: dbSaveResultSchema.nullable()
		});
		DEFAULT_DISPATCH_METADATA_INPUT_BYTES = 64 * 1024 * 1024;
		MAXIMUM_DISPATCH_METADATA_INPUT_BYTES = 1024 * 1024 * 1024;
		MAX_DISPATCH_METADATA_RECORDS = 2e4;
		DEFAULT_DISPATCH_METADATA_RECORDS = 5e3;
		nativeDispatchMetadataInputSchema = z$1.strictObject({
			max_records: z$1.number().int().min(1).max(MAX_DISPATCH_METADATA_RECORDS).default(DEFAULT_DISPATCH_METADATA_RECORDS),
			objc_class_import_addresses: z$1.array(z$1.string()).max(MAX_DISPATCH_METADATA_RECORDS).describe("Optional exact pointer-slot addresses from the selected name inventory; used to report decoded Objective-C class import bindings.").optional(),
			objc_class_import_addresses_complete: z$1.boolean().describe("Whether the candidate addresses include every selected class-label row; false keeps binding coverage partial when the existing record budget truncates the scan.").optional(),
			max_input_bytes: z$1.number().int().min(1).max(MAXIMUM_DISPATCH_METADATA_INPUT_BYTES).optional().describe("Largest target file REA reads into memory for binary metadata, in bytes. Omitted: 67108864 (64 MiB). The whole file counts, including every slice of a universal Mach-O. At most 1073741824 (1 GiB).")
		});
		dispatchMetadataInputAdmissionSchema = z$1.strictObject({
			maximum_bytes: z$1.number().int().min(1).max(MAXIMUM_DISPATCH_METADATA_INPUT_BYTES),
			source: z$1.enum(["default", "caller"]),
			retained_bytes: z$1.number().int().nonnegative()
		});
		nativeDispatchMetadataResultSchema = z$1.strictObject({
			target_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable(),
			target_architecture: z$1.enum(BINARY_ARCHITECTURES$1).nullable().optional(),
			provider: z$1.strictObject({
				id: z$1.string().min(1),
				name: z$1.string().min(1),
				version: z$1.string().nullable()
			}),
			analysis_profile_digest: z$1.string().min(1).nullable(),
			/** Present when REA read the target bytes itself; symbol-only inventories have none. */
			input_admission: dispatchMetadataInputAdmissionSchema.exactOptional(),
			result: objcSwiftMetadataSchema
		});
		inspectNativeDispatchMetadata = (names, maxRecords) => {
			const symbolEvidence = (entry, address) => [{
				kind: "symbol",
				description: `Provider symbol ${entry.name}`,
				location: {
					address,
					file_offset: null
				},
				...address === null ? { reported_address: entry.address } : {},
				artifact_path: null,
				artifact_sha256: null
			}];
			const classNames = new Set();
			const implementations = new Map();
			const swiftSymbols = [];
			const examinedNames = names.slice(0, maxRecords);
			for (const entry of examinedNames) {
				const parsedAddress = nativeAddressInputSchema.safeParse(entry.address);
				const address = parsedAddress.success ? parsedAddress.data : null;
				const sourceAddress = parsedAddress.success ? entry.address : null;
				const classSymbol = objcClassSymbol(entry.name);
				if (classSymbol !== undefined) classNames.add(classSymbol.name);
				const method = parseObjcMethodSymbol(entry.name);
				if (method !== undefined) {
					const { method_type: methodType, selector, class_name: className, category } = method;
					const key = parsedAddress.success ? compositeKey([
						className,
						category ?? null,
						selector,
						methodType,
						parsedAddress.data
					]) : Symbol();
					const evidence = symbolEvidence(entry, sourceAddress);
					const previous = implementations.get(key);
					if (previous !== undefined) previous.evidence.push(...evidence);
					else implementations.set(key, {
						class_name: className,
						...category === undefined ? {} : { category },
						selector,
						method_type: methodType,
						implementation_address: address,
						location: {
							address,
							file_offset: null
						},
						decode: {
							status: "partial",
							reason: "symbol_name_only"
						},
						evidence
					});
					classNames.add(className);
				}
				if (isSwiftSymbolName(entry.name)) swiftSymbols.push({
					mangled_name: entry.name,
					address,
					decode: {
						status: "partial",
						reason: "mangled_symbol_not_demangled"
					},
					evidence: symbolEvidence(entry, sourceAddress)
				});
			}
			const implementationsByClass = new Map();
			for (const implementation of implementations.values()) {
				const candidates = implementationsByClass.get(implementation.class_name) ?? [];
				candidates.push(implementation);
				implementationsByClass.set(implementation.class_name, candidates);
			}
			const classes = [...classNames].sort().map((name) => ({
				name,
				super_class: null,
				is_meta_class: null,
				is_root_class: null,
				methods: projectObjcClassMethods(implementationsByClass.get(name) ?? []),
				properties: [],
				protocols: [],
				ivar_count: null,
				instance_size: null
			}));
			const decodedImplementations = [...implementations.values()].sort((left, right) => compareUnicodeCodePoints(compositeKey([
				left.class_name,
				left.selector,
				left.method_type,
				left.implementation_address ?? "",
				left.category ?? null
			]), compositeKey([
				right.class_name,
				right.selector,
				right.method_type,
				right.implementation_address ?? "",
				right.category ?? null
			])));
			const swift = swiftSymbols.length > 0;
			return objcSwiftMetadataSchema.parse({
				objc_classes: classes,
				objc_dispatch_implementations: decodedImplementations,
				swift_symbols: swiftSymbols,
				coverage: [
					{
						facet: "objc_class_symbols",
						status: "partial",
						reason: names.length > examinedNames.length ? "record_limit_reached_and_symbol_names_are_not_runtime_class_metadata" : "symbol_names_do_not_recover_all_runtime_class_metadata",
						examined: examinedNames.length,
						decoded: classes.length
					},
					{
						facet: "objc_dispatch_implementations",
						status: decodedImplementations.length > 0 ? "partial" : "unsupported",
						reason: names.length > examinedNames.length ? "record_limit_reached_and_only_symbolized_methods_are_resolved" : decodedImplementations.length > 0 ? "only_symbolized_methods_are_resolved" : "provider_name_inventory_has_no_supported_objc_method_symbols",
						examined: examinedNames.length,
						decoded: decodedImplementations.length
					},
					{
						facet: "objc_class_definitions",
						status: "unsupported",
						reason: "symbol_inventory_does_not_establish_class_definitions_import_origins_or_namespace_declarations",
						examined: examinedNames.length,
						decoded: 0
					},
					{
						facet: "objc_ivar_layouts",
						status: "unsupported",
						reason: "symbol_inventory_does_not_expose_runtime_ivar_layouts",
						examined: 0,
						decoded: 0
					},
					{
						facet: "swift_declarations",
						status: swift ? "partial" : "unsupported",
						reason: swift ? "symbols_are_not_demangled_declarations" : "no_swift_symbols_observed",
						examined: swiftSymbols.length,
						decoded: 0
					},
					{
						facet: "swift_dispatch_tables",
						status: "unsupported",
						reason: "provider_name_inventory_does_not_decode_witness_or_class_vtables",
						examined: 0,
						decoded: 0
					},
					{
						facet: "relative_pointers",
						status: "unsupported",
						reason: "provider_name_inventory_does_not_decode_binary_relative_pointers",
						examined: 0,
						decoded: 0
					}
				],
				db_save_result: null
			});
		};
		parseMetadataAddress = (address) => {
			const parsed = nativeAddressCoordinateInputSchema.safeParse(address);
			return parsed.success && parsed.data.space === null && parsed.data.offset <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(parsed.data.offset) : null;
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeInvestigationGraph.js
var nativeInvestigationNodeKindSchema, nativeInvestigationNodeSchema, nativeInvestigationRelationSchema, nativeInvestigationEdgeSchema, nativeInvestigationCoverageSchema, nativeInvestigationProviderSchema, nativeInvestigationGraphSchema, nativeInvestigationTraceLimitsSchema, nativeInvestigationTraceSchema, traceNativeInvestigationGraph, joinInterfaceBuilderDispatch;
function init_nativeInvestigationGraph() {
	return (init_nativeInvestigationGraph = __esmMin((() => {
		init_objcSwiftMetadata();
		init_jsonValue();
		nativeInvestigationNodeKindSchema = z$1.enum([
			"storyboard",
			"scene",
			"view_controller",
			"view",
			"control",
			"constraint",
			"layout_guide",
			"resource",
			"placeholder",
			"external_object",
			"outlet",
			"action",
			"segue",
			"objc_class",
			"objc_selector",
			"swift_declaration",
			"swift_requirement",
			"dispatch_table",
			"dispatch_slot",
			"thunk",
			"function",
			"state_value",
			"global_value",
			"field",
			"branch_condition",
			"sink",
			"unknown"
		]);
		nativeInvestigationNodeSchema = z$1.strictObject({
			id: z$1.string().min(1),
			kind: nativeInvestigationNodeKindSchema,
			name: z$1.string().min(1),
			location: nativeMetadataLocationSchema.nullable(),
			attributes: jsonObjectSchema,
			evidence: z$1.array(nativeMetadataEvidenceSchema)
		});
		nativeInvestigationRelationSchema = z$1.enum([
			"contains",
			"outlet_to",
			"target_action",
			"segue_to",
			"objc_dispatch",
			"swift_witness_dispatch",
			"swift_vtable_dispatch",
			"thunk_to",
			"direct_call",
			"indirect_call",
			"provider_call",
			"reads",
			"writes",
			"flows_to",
			"controls"
		]);
		nativeInvestigationEdgeSchema = z$1.discriminatedUnion("resolution", [z$1.strictObject({
			id: z$1.string().min(1),
			from: z$1.string().min(1),
			to: z$1.string().min(1),
			relation: nativeInvestigationRelationSchema,
			resolution: z$1.enum([
				"observed",
				"inferred",
				"resolved",
				"ambiguous"
			]),
			evidence: z$1.array(nativeMetadataEvidenceSchema).min(1),
			limitations: z$1.array(z$1.string())
		}), z$1.strictObject({
			id: z$1.string().min(1),
			from: z$1.string().min(1),
			to: z$1.null(),
			relation: nativeInvestigationRelationSchema,
			resolution: z$1.literal("unresolved"),
			reason: z$1.string().min(1),
			evidence: z$1.array(nativeMetadataEvidenceSchema),
			limitations: z$1.array(z$1.string())
		})]);
		nativeInvestigationCoverageSchema = z$1.strictObject({
			facet: z$1.string().min(1),
			status: z$1.enum([
				"complete",
				"partial",
				"unsupported",
				"not_requested"
			]),
			reason: z$1.string().nullable(),
			examined: z$1.int().nonnegative(),
			omitted: z$1.int().nonnegative()
		});
		nativeInvestigationProviderSchema = z$1.strictObject({
			id: z$1.string().min(1),
			version: z$1.string().nullable(),
			tool_version: z$1.string().min(1)
		});
		nativeInvestigationGraphSchema = z$1.strictObject({
			target_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable(),
			provider: nativeInvestigationProviderSchema,
			nodes: z$1.array(nativeInvestigationNodeSchema),
			edges: z$1.array(nativeInvestigationEdgeSchema),
			coverage: z$1.array(nativeInvestigationCoverageSchema),
			truncated: z$1.boolean()
		});
		nativeInvestigationTraceLimitsSchema = z$1.strictObject({
			max_depth: z$1.int().min(0).max(32).default(8),
			max_nodes: z$1.int().min(1).max(2e3).default(250),
			max_edges: z$1.int().min(1).max(5e3).default(500)
		});
		nativeInvestigationTraceSchema = z$1.strictObject({
			target_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u).nullable(),
			provider: nativeInvestigationProviderSchema,
			start: z$1.string().min(1),
			direction: z$1.enum(["forward", "backward"]),
			nodes: z$1.array(nativeInvestigationNodeSchema),
			edges: z$1.array(nativeInvestigationEdgeSchema),
			unresolved: z$1.array(nativeInvestigationEdgeSchema),
			reached_depth: z$1.int().nonnegative(),
			truncated: z$1.boolean(),
			reason: z$1.string().nullable(),
			coverage: z$1.array(nativeInvestigationCoverageSchema),
			limitations: z$1.array(z$1.string().min(1))
		});
		traceNativeInvestigationGraph = (graph, input) => {
			const start = graph.nodes.find(({ id }) => id === input.start);
			if (start === undefined) return {
				target_sha256: graph.target_sha256,
				provider: graph.provider,
				start: input.start,
				direction: input.direction ?? "forward",
				nodes: [],
				edges: [],
				unresolved: [],
				reached_depth: 0,
				truncated: false,
				reason: "start_node_missing",
				coverage: graph.coverage,
				limitations: ["The requested start node is absent from the supplied graph."]
			};
			const limits = nativeInvestigationTraceLimitsSchema.parse(input.limits ?? {});
			const direction = input.direction ?? "forward";
			const nodeById = new Map(graph.nodes.map((node) => [node.id, node]));
			const visited = new Set([start.id]);
			const selectedEdges = new Map();
			const unresolved = new Map();
			const queue = [{
				id: start.id,
				depth: 0
			}];
			let reachedDepth = 0;
			let truncated = false;
			let reason = null;
			const adjacency = new Map();
			for (const edge of graph.edges) {
				const nodeId = direction === "forward" ? edge.from : edge.to;
				if (nodeId === null) continue;
				const entries = adjacency.get(nodeId);
				if (entries === undefined) adjacency.set(nodeId, [edge]);
				else entries.push(edge);
			}
			while (queue.length > 0) {
				const current = queue.shift();
				if (current === undefined) break;
				const adjacent = adjacency.get(current.id) ?? [];
				for (const edge of adjacent) {
					if (selectedEdges.size + unresolved.size >= limits.max_edges) {
						truncated = true;
						reason = "max_edges_reached";
						break;
					}
					if (edge.resolution === "unresolved") {
						unresolved.set(edge.id, edge);
						continue;
					}
					const nextId = direction === "forward" ? edge.to : edge.from;
					const alreadyVisited = visited.has(nextId);
					if (!alreadyVisited && current.depth >= limits.max_depth) {
						truncated = true;
						reason ??= "max_depth_reached";
						continue;
					}
					if (!alreadyVisited && visited.size >= limits.max_nodes) {
						truncated = true;
						reason = "max_nodes_reached";
						break;
					}
					selectedEdges.set(edge.id, edge);
					if (alreadyVisited) continue;
					if (!nodeById.has(nextId)) {
						truncated = true;
						reason ??= "edge_target_missing_from_graph";
						continue;
					}
					visited.add(nextId);
					reachedDepth = Math.max(reachedDepth, current.depth + 1);
					queue.push({
						id: nextId,
						depth: current.depth + 1
					});
				}
				if (reason === "max_edges_reached" || reason === "max_nodes_reached") break;
			}
			return {
				target_sha256: graph.target_sha256,
				provider: graph.provider,
				start: start.id,
				direction,
				nodes: [...visited].flatMap((id) => {
					const node = nodeById.get(id);
					return node === undefined ? [] : [node];
				}),
				edges: [...selectedEdges.values()],
				unresolved: [...unresolved.values()],
				reached_depth: reachedDepth,
				truncated,
				reason,
				coverage: graph.coverage,
				limitations: ["Static analysis does not prove that an authored UI action is reachable or executed at runtime.", "Provider call graphs may omit unresolved indirect dispatch."]
			};
		};
		joinInterfaceBuilderDispatch = (graph, metadata) => {
			const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
			const edges = [...graph.edges];
			const existingEdgeIds = new Set(edges.map(({ id }) => id));
			const selectorNodesByAction = new Map();
			for (const edge of edges) {
				if (edge.resolution === "observed" && edge.relation === "target_action" && nodes.get(edge.to)?.kind === "objc_selector") selectorNodesByAction.set(edge.from, edge.to);
			}
			let examined = 0;
			let resolved = 0;
			let inferredWithoutOwnerClass = 0;
			for (const action of nodes.values()) {
				if (action.kind !== "action") continue;
				const selector = action.attributes.selector;
				if (typeof selector !== "string" || selector.length === 0) continue;
				const selectorNodeId = selectorNodesByAction.get(action.id);
				if (selectorNodeId === undefined) continue;
				examined += 1;
				const destinationEdge = edges.find((edge) => edge.resolution === "observed" && edge.relation === "target_action" && edge.from === action.id && edge.to !== selectorNodeId && nodes.has(edge.to));
				if (destinationEdge === undefined || destinationEdge.resolution !== "observed") {
					const edgeId = `dispatch:${selectorNodeId}:${action.id}:receiver`;
					if (!existingEdgeIds.has(edgeId)) {
						existingEdgeIds.add(edgeId);
						edges.push({
							id: edgeId,
							from: selectorNodeId,
							to: null,
							relation: "objc_dispatch",
							resolution: "unresolved",
							reason: "authored_action_receiver_unresolved",
							evidence: action.evidence,
							limitations: ["The authored action has no resolved receiver; a selector match alone cannot establish its implementation."]
						});
					}
					continue;
				}
				const owner = nodes.get(destinationEdge.to);
				const declaredClass = owner?.attributes.class_name;
				const className = typeof declaredClass === "string" && declaredClass.length > 0 && owner?.kind !== "placeholder" && owner?.kind !== "external_object" ? declaredClass : null;
				const candidates = metadata.objc_dispatch_implementations.filter((candidate) => candidate.method_type === "instance" && candidate.selector === selector && (className === null || objcImplementationClassName(candidate) === className));
				const implementation = candidates.length === 1 ? candidates[0] : undefined;
				const edgeId = `dispatch:${selectorNodeId}:${className ?? owner?.id ?? "unknown"}:${selector}`;
				if (existingEdgeIds.has(edgeId)) continue;
				existingEdgeIds.add(edgeId);
				if (implementation === undefined || implementation.implementation_address === null) {
					edges.push({
						id: edgeId,
						from: selectorNodeId,
						to: null,
						relation: "objc_dispatch",
						resolution: "unresolved",
						reason: candidates.length > 1 ? "selector_has_multiple_candidate_implementations" : "implementation_not_resolved_from_binary_metadata_or_provider_symbols",
						evidence: [...action.evidence, ...candidates.flatMap(({ evidence }) => evidence)],
						limitations: ["A missing or ambiguous symbol match does not prove that the runtime implementation is absent."]
					});
					continue;
				}
				const functionId = `native:function:${implementation.implementation_address}`;
				if (!nodes.has(functionId)) nodes.set(functionId, {
					id: functionId,
					kind: "function",
					name: `${implementation.class_name} ${selector}`,
					location: {
						address: implementation.implementation_address,
						file_offset: implementation.location.file_offset
					},
					attributes: {
						class_name: implementation.class_name,
						selector,
						method_type: implementation.method_type
					},
					evidence: implementation.evidence
				});
				edges.push({
					id: edgeId,
					from: selectorNodeId,
					to: functionId,
					relation: "objc_dispatch",
					resolution: className !== null && implementation.decode.status === "decoded" ? "resolved" : "inferred",
					evidence: [...action.evidence, ...implementation.evidence],
					limitations: className === null ? ["The selector uniquely matches a encoded or symbolized method, but the Interface Builder receiver is an unresolved placeholder; runtime dispatch was not observed."] : ["The Interface Builder target and encoded or symbolized method agree on class and selector; runtime dispatch and dynamically supplied targets were not observed."]
				});
				resolved += 1;
				if (className === null) inferredWithoutOwnerClass += 1;
			}
			return nativeInvestigationGraphSchema.parse({
				...graph,
				provider: {
					id: "rea-native-investigation",
					version: null,
					tool_version: "rea-native-investigation/1"
				},
				nodes: [...nodes.values()],
				edges,
				coverage: [...graph.coverage, {
					facet: "ui_to_objc_dispatch",
					status: examined === resolved && inferredWithoutOwnerClass === 0 ? "complete" : "partial",
					reason: examined === resolved && inferredWithoutOwnerClass === 0 ? null : inferredWithoutOwnerClass > 0 ? "some_action_receivers_remain_placeholders" : "some_action_implementations_not_resolved",
					examined,
					omitted: examined - resolved + inferredWithoutOwnerClass
				}]
			});
		};
	})))();
}

//#endregion
//#region dist/domain/apple/interfaceBuilderGraph.js
var interfaceBuilderDocumentSchema, interfaceBuilderAnalysisSchema, buildInterfaceBuilderAnalysis, interfaceBuilderLimitsSchema;
function init_interfaceBuilderGraph() {
	return (init_interfaceBuilderGraph = __esmMin((() => {
		init_bundleResourceRoot();
		init_plistNumbers();
		init_interfaceBuilderKeyedArchive();
		init_nativeInvestigationGraph();
		interfaceBuilderDocumentSchema = z$1.strictObject({
			relative_path: z$1.string().min(1),
			archive_sha256: z$1.string().regex(/^[a-f0-9]{64}$/u),
			document_kind: z$1.enum(["nib", "storyboard_scene"]),
			object_count: z$1.int().nonnegative(),
			connection_count: z$1.int().nonnegative(),
			hierarchy_complete: z$1.boolean()
		});
		interfaceBuilderAnalysisSchema = bundleResourceBoundResultSchema(z$1.string().regex(/^[a-f0-9]{64}$/u), {
			documents: z$1.array(interfaceBuilderDocumentSchema).max(64),
			graph: nativeInvestigationGraphSchema,
			limitations: z$1.array(z$1.string())
		});
		buildInterfaceBuilderAnalysis = (input) => {
			const nodes = new Map();
			const edges = [];
			const coverage = [];
			const summaries = [];
			const numberLimitations = [];
			let truncated = false;
			let omittedObjects = 0;
			let omittedConnections = 0;
			let omittedGraphNodes = 0;
			let omittedHierarchyReferences = 0;
			for (const document of input.documents.slice(0, input.limits.max_documents)) {
				const parsed = parseInterfaceBuilderRecords(document.raw);
				const numbers = document.numberLiterals === undefined ? undefined : createPlistNumberProjection(document.numberLiterals);
				const prefix = `ib:${JSON.stringify(document.relativePath)}:`;
				const graphId = (kind, parts = []) => `${prefix}${kind}:${JSON.stringify(parts)}`;
				const rootId = `${prefix}root`;
				const objectIds = new Set(parsed.objects.map(({ id }) => id));
				const evidenceFor = (description) => [{
					kind: "interface_builder_resource",
					description,
					location: {
						address: null,
						file_offset: null
					},
					artifact_path: document.relativePath,
					artifact_sha256: document.archiveSha256
				}];
				const addNode = (node) => {
					if (nodes.has(node.id)) return true;
					if (nodes.size >= input.limits.max_objects) {
						truncated = true;
						omittedGraphNodes += 1;
						return false;
					}
					nodes.set(node.id, numbers === undefined ? node : {
						...node,
						attributes: Object.fromEntries(Object.entries(node.attributes).map(([key, value]) => [key, numbers.project(value)]))
					});
					return true;
				};
				const rootNode = {
					id: rootId,
					kind: document.documentKind === "nib" ? "scene" : "storyboard",
					name: document.relativePath,
					location: null,
					attributes: { document_kind: document.documentKind },
					evidence: evidenceFor("compiled document")
				};
				addNode(rootNode);
				let documentObjectCount = 0;
				for (const object of parsed.objects.slice(0, input.limits.max_objects)) {
					const id = graphId("object", [object.id]);
					const kind = object.kind === "other" ? "unknown" : object.kind;
					if (!addNode({
						id,
						kind,
						name: object.name,
						location: null,
						attributes: {
							...object.attributes,
							interface_builder_object_id: object.id,
							class_name: object.class_name
						},
						evidence: evidenceFor(`object ${object.id}`)
					})) {
						break;
					}
					documentObjectCount += 1;
				}
				let connectionEdgeCount = 0;
				let hierarchyEdgeCount = 0;
				let documentOmittedConnections = 0;
				let connectionObjectLimit = false;
				let documentOmittedHierarchyEdges = 0;
				let hierarchyTruncated = false;
				const objectNodeId = (objectId) => graphId("object", [objectId]);
				const addEdge = (edge, isHierarchy) => {
					if (isHierarchy ? hierarchyEdgeCount >= input.limits.max_objects : connectionEdgeCount >= input.limits.max_connections * 3) {
						truncated = true;
						if (isHierarchy) {
							hierarchyTruncated = true;
							documentOmittedHierarchyEdges += 1;
						} else {
							omittedConnections += 1;
							documentOmittedConnections += 1;
						}
						return;
					}
					edges.push(edge);
					if (isHierarchy) hierarchyEdgeCount += 1;
					else connectionEdgeCount += 1;
				};
				const connect = (category, id, from, to, relation, description, reason) => {
					const isHierarchy = category === "hierarchy";
					if (!nodes.has(from)) {
						truncated = true;
						if (isHierarchy) {
							hierarchyTruncated = true;
							documentOmittedHierarchyEdges += 1;
						} else {
							omittedConnections += 1;
							documentOmittedConnections += 1;
							connectionObjectLimit = true;
						}
						return;
					}
					const evidence = evidenceFor(description);
					const unresolvedEndpoint = to !== null && !nodes.has(to);
					if (unresolvedEndpoint) {
						truncated = true;
						if (isHierarchy) hierarchyTruncated = true;
						else connectionObjectLimit = true;
					}
					const edgeTo = unresolvedEndpoint ? null : to;
					const edgeReason = unresolvedEndpoint ? "endpoint_omitted_by_object_limit" : reason ?? "destination_unresolved";
					addEdge(edgeTo === null ? {
						id,
						from,
						to: null,
						relation,
						resolution: "unresolved",
						reason: edgeReason,
						evidence,
						limitations: []
					} : {
						id,
						from,
						to: edgeTo,
						relation,
						resolution: "observed",
						evidence,
						limitations: []
					}, isHierarchy);
				};
				let hierarchyCount = 0;
				let documentOmittedHierarchyNodes = 0;
				const visitHierarchy = (initial, initialParentId) => {
					const pending = [{
						value: initial,
						parentId: initialParentId
					}];
					while (pending.length > 0) {
						const entry = pending.pop();
						if (entry === undefined) break;
						const { value, parentId } = entry;
						if (Array.isArray(value)) {
							for (let index = value.length - 1; index >= 0; index -= 1) {
								const child = value[index];
								if (child !== undefined) pending.push({
									value: child,
									parentId
								});
							}
							continue;
						}
						if (typeof value !== "object" || value === null) continue;
						const item = record(value);
						const objectId = firstString(item.objectID, item["object-id"], item.id, typeof item.archiveUID === "number" ? String(item.archiveUID) : null);
						let nextParent = parentId;
						if (objectId !== null && hierarchyCount >= input.limits.max_objects) {
							truncated = true;
							hierarchyTruncated = true;
							documentOmittedHierarchyNodes += 1;
						} else if (objectId !== null) {
							const known = objectIds.has(objectId);
							const childId = known ? objectNodeId(objectId) : graphId("unknown", [objectId]);
							if (!known && !addNode({
								id: childId,
								kind: "unknown",
								name: firstString(item.label, item.name) ?? objectId,
								location: null,
								attributes: { interface_builder_object_id: objectId },
								evidence: evidenceFor(`hierarchy item ${objectId}`)
							})) hierarchyTruncated = true;
							connect("hierarchy", graphId("hierarchy", [parentId, childId]), parentId, childId, "contains", `hierarchy ${objectId}`);
							nextParent = childId;
							hierarchyCount += 1;
						}
						pending.push({
							value: item.children,
							parentId: nextParent
						});
					}
				};
				for (const hierarchy of parsed.hierarchy) visitHierarchy(hierarchy, rootId);
				for (const [index, item] of parsed.connections.slice(0, input.limits.max_connections).entries()) {
					const sourceId = objectNodeId(item.source_id);
					if (!nodes.has(sourceId)) addNode({
						id: sourceId,
						kind: "unknown",
						name: item.source_id,
						location: null,
						attributes: { interface_builder_object_id: item.source_id },
						evidence: evidenceFor(`connection source ${item.source_id}`)
					});
					const destinationId = item.destination_id === null ? null : objectNodeId(item.destination_id);
					if (item.kind === "action") {
						const actionId = graphId("action", [item.id]);
						const selectorId = item.label === null ? null : graphId("selector", [item.destination_id, item.label]);
						addNode({
							id: actionId,
							kind: "action",
							name: item.label ?? "unlabeled action",
							location: null,
							attributes: {
								selector: item.label,
								destination_id: item.destination_id,
								...item.attributes
							},
							evidence: evidenceFor(`action ${item.id}`)
						});
						connect("connection", graphId("action-edge", [item.id, "source"]), sourceId, actionId, "target_action", `action source ${item.source_id}`);
						if (selectorId !== null) {
							addNode({
								id: selectorId,
								kind: "objc_selector",
								name: item.label ?? "unknown selector",
								location: null,
								attributes: { destination_id: item.destination_id },
								evidence: evidenceFor(`selector ${item.label}`)
							});
							connect("connection", graphId("action-edge", [item.id, "selector"]), actionId, selectorId, "target_action", `selector ${item.label}`);
						}
						if (destinationId === null || !nodes.has(destinationId)) connect("connection", graphId("action-edge", [item.id, "destination"]), actionId, null, "target_action", `action destination ${item.destination_id ?? "missing"}`, "destination_object_missing_or_external");
						else connect("connection", graphId("action-edge", [item.id, "destination"]), actionId, destinationId, "target_action", `action destination ${item.destination_id}`);
					} else if (item.kind === "outlet") {
						const outletId = graphId("outlet", [item.id]);
						addNode({
							id: outletId,
							kind: "outlet",
							name: item.label ?? item.id,
							location: null,
							attributes: item.attributes,
							evidence: evidenceFor(`outlet ${item.id}`)
						});
						connect("connection", graphId("outlet-edge", [item.id, "source"]), sourceId, outletId, "contains", `outlet source ${item.source_id}`);
						if (destinationId === null || !nodes.has(destinationId)) connect("connection", graphId("outlet-edge", [item.id, "destination"]), outletId, null, "outlet_to", `outlet ${item.label ?? item.id}`, "destination_object_missing_or_external");
						else connect("connection", graphId("outlet-edge", [item.id, "destination"]), outletId, destinationId, "outlet_to", `outlet ${item.label ?? item.id}`);
					} else if (item.kind === "segue") {
						if (destinationId === null || !nodes.has(destinationId)) connect("connection", graphId("segue", [index]), sourceId, null, "segue_to", `segue ${item.label ?? item.id}`, "destination_scene_missing");
						else connect("connection", graphId("segue", [index]), sourceId, destinationId, "segue_to", `segue ${item.label ?? item.id}`);
					} else {
						connect("connection", graphId("unknown-connection", [index]), sourceId, null, "contains", `connection type ${item.kind}`, "unsupported_connection_type");
					}
				}
				const objectsTruncated = parsed.omittedObjects > 0 || parsed.objects.length > documentObjectCount;
				const parserOmittedHierarchyReferences = parsed.omittedHierarchyReferences;
				const omittedSerializedHierarchyReferences = document.omittedSerializedHierarchyReferences ?? 0;
				omittedHierarchyReferences += parserOmittedHierarchyReferences + omittedSerializedHierarchyReferences;
				const parserOmittedConnections = parsed.omittedConnections;
				const connectionsTruncated = parserOmittedConnections > 0 || parsed.connections.length > input.limits.max_connections;
				const connectionsUnresolved = parsed.unresolvedConnections > 0;
				const unsupportedConnections = parsed.connections.some(({ kind }) => kind === "other");
				omittedObjects += parsed.omittedObjects + Math.max(0, parsed.objects.length - documentObjectCount);
				omittedConnections += Math.max(0, parsed.connections.length - input.limits.max_connections) + parserOmittedConnections + parsed.unresolvedConnections;
				const hierarchyStatus = parserOmittedHierarchyReferences > 0 || omittedSerializedHierarchyReferences > 0 ? "partial" : parsed.hierarchy.length === 0 ? "unsupported" : hierarchyTruncated ? "partial" : "complete";
				numberLimitations.push(...(numbers?.limitations() ?? []).map((note) => `${document.relativePath}: ${note}`));
				summaries.push({
					relative_path: document.relativePath,
					archive_sha256: document.archiveSha256,
					document_kind: document.documentKind,
					object_count: parsed.objectCount,
					connection_count: parsed.connections.length + parserOmittedConnections + parsed.unresolvedConnections,
					hierarchy_complete: hierarchyStatus === "complete"
				});
				coverage.push({
					facet: `objects:${document.relativePath}`,
					status: objectsTruncated ? "partial" : "complete",
					reason: objectsTruncated ? "object_limit_reached" : null,
					examined: documentObjectCount,
					omitted: parsed.omittedObjects + Math.max(0, parsed.objects.length - documentObjectCount)
				}, {
					facet: `connections:${document.relativePath}`,
					status: connectionsTruncated || documentOmittedConnections > 0 || connectionObjectLimit || connectionsUnresolved || unsupportedConnections ? "partial" : "complete",
					reason: connectionObjectLimit ? "object_limit_reached" : connectionsTruncated || documentOmittedConnections > 0 ? "connection_limit_reached" : connectionsUnresolved ? "connection_unresolved" : unsupportedConnections ? "unsupported_connection_type" : null,
					examined: Math.min(parsed.connections.length, input.limits.max_connections),
					omitted: Math.max(0, parsed.connections.length - input.limits.max_connections) + documentOmittedConnections + parserOmittedConnections + parsed.unresolvedConnections
				}, {
					facet: `hierarchy:${document.relativePath}`,
					status: hierarchyStatus,
					reason: parserOmittedHierarchyReferences > 0 ? "archive_hierarchy_references_missing" : omittedSerializedHierarchyReferences > 0 ? "serialized_view_hierarchy_incomplete" : parsed.hierarchy.length === 0 ? "archive_hierarchy_not_decoded" : hierarchyTruncated ? "graph_limit_reached" : null,
					examined: hierarchyCount,
					omitted: documentOmittedHierarchyNodes + documentOmittedHierarchyEdges + parserOmittedHierarchyReferences + omittedSerializedHierarchyReferences
				}, {
					facet: `classes:${document.relativePath}`,
					status: Object.keys(parsed.classes).length > 0 ? "complete" : "unsupported",
					reason: Object.keys(parsed.classes).length > 0 ? null : "archive_class_table_not_decoded",
					examined: Object.keys(parsed.classes).length,
					omitted: 0
				});
			}
			if (input.documents.length > input.limits.max_documents) {
				truncated = true;
				coverage.push({
					facet: "documents",
					status: "partial",
					reason: "document_limit_reached",
					examined: input.limits.max_documents,
					omitted: input.documents.length - input.limits.max_documents
				});
			}
			if (omittedGraphNodes > 0) coverage.push({
				facet: "graph_nodes",
				status: "partial",
				reason: "max_objects_reached",
				examined: nodes.size,
				omitted: omittedGraphNodes
			});
			return interfaceBuilderAnalysisSchema.parse({
				target_sha256: input.targetSha256,
				...input.resourceRoot === undefined ? {} : { resource_root: input.resourceRoot },
				documents: summaries,
				graph: {
					target_sha256: input.targetSha256,
					provider: {
						id: "rea-artifact-graph",
						version: "1",
						tool_version: input.toolVersion
					},
					nodes: [...nodes.values()],
					edges,
					coverage,
					truncated: truncated || omittedObjects > 0 || omittedConnections > 0 || omittedHierarchyReferences > 0
				},
				limitations: [
					...numberLimitations,
					"The graph reflects recognized Interface Builder archive fields and connections; omitted private or unrecognized archive fields remain unknown.",
					"A target-action selector is an Interface Builder observation and does not prove that the binary contains a matching implementation.",
					"Decoded constraints, runtime visibility, dynamic UI creation, and pixel geometry are not inferred from these archives."
				]
			});
		};
		interfaceBuilderLimitsSchema = z$1.strictObject({
			max_documents: z$1.int().min(1).max(64).default(64),
			max_objects: z$1.int().min(1).max(2e4).default(2e4),
			max_connections: z$1.int().min(1).max(4e4).default(4e4),
			trace: nativeInvestigationTraceLimitsSchema.default({
				max_depth: 8,
				max_nodes: 250,
				max_edges: 500
			})
		});
	})))();
}

//#endregion
//#region dist/domain/zipEndOfCentralDirectory.js
/**
* Observe complete classic records whose declared comment ends this window,
* latest first. Candidate recognition does not establish directory validity,
* ambiguity policy, disk support, or the meaning of Zip64 sentinel fields.
*/
function* zipEndOfCentralDirectoryCandidates(bytes) {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const earliest = Math.max(0, bytes.byteLength - 22 - ZIP_MAX_COMMENT_BYTES);
	for (let offset = bytes.byteLength - 22; offset >= earliest; offset--) {
		if (view.getUint32(offset, true) !== 101010256) continue;
		const commentLength = view.getUint16(offset + 20, true);
		if (offset + 22 + commentLength !== bytes.byteLength) continue;
		yield {
			offset,
			disk: view.getUint16(offset + 4, true),
			directoryDisk: view.getUint16(offset + 6, true),
			entriesOnDisk: view.getUint16(offset + 8, true),
			totalEntries: view.getUint16(offset + 10, true),
			directorySize: view.getUint32(offset + 12, true),
			directoryOffset: view.getUint32(offset + 16, true),
			commentLength
		};
	}
}
var ZIP_EOCD_BYTES, ZIP_MAX_COMMENT_BYTES;
function init_zipEndOfCentralDirectory() {
	return (init_zipEndOfCentralDirectory = __esmMin((() => {
		ZIP_EOCD_BYTES = 22;
		ZIP_MAX_COMMENT_BYTES = 65535;
	})))();
}

//#endregion
//#region dist/domain/apkSignature/apkV1MetadataName.js
var APK_V1_META_INF_PREFIX, APK_V1_MANIFEST_PATH, META_INF_PREFIX_BYTES, BLOCK_SUFFIXES, isV1SignatureFileName, isV1SignatureBlockName, v1SignatureFileNameForBlock, isV1SignatureMetadataName, startsWithV1MetaInfPrefix;
function init_apkV1MetadataName() {
	return (init_apkV1MetadataName = __esmMin((() => {
		APK_V1_META_INF_PREFIX = "META-INF/";
		APK_V1_MANIFEST_PATH = `${APK_V1_META_INF_PREFIX}MANIFEST.MF`;
		META_INF_PREFIX_BYTES = Uint8Array.from([...APK_V1_META_INF_PREFIX].map((character) => character.charCodeAt(0)));
		BLOCK_SUFFIXES = [
			".RSA",
			".DSA",
			".EC"
		];
		isV1SignatureFileName = (name) => name.endsWith(".SF");
		isV1SignatureBlockName = (name) => BLOCK_SUFFIXES.some((suffix) => name.endsWith(suffix));
		v1SignatureFileNameForBlock = (block) => `${block.slice(0, block.lastIndexOf("."))}.SF`;
		isV1SignatureMetadataName = (name) => name.startsWith("META-INF/") && (name === APK_V1_MANIFEST_PATH || isV1SignatureFileName(name) || isV1SignatureBlockName(name));
		startsWithV1MetaInfPrefix = (bytes, start, length) => {
			if (length < META_INF_PREFIX_BYTES.length) return false;
			for (let index = 0; index < META_INF_PREFIX_BYTES.length; index += 1) if (bytes[start + index] !== META_INF_PREFIX_BYTES[index]) return false;
			return true;
		};
	})))();
}

//#endregion
//#region dist/domain/zipPackageFormat.js
var ZIP_PACKAGE_FORMATS, isZipPackageFormat, hasZipSignature, CENTRAL_DIRECTORY_HEADER, LOCAL_FILE_HEADER, CENTRAL_HEADER_BYTES, locateTrailingZipArchive, zipPackageFormatForPath, zipRootPackageFormat, ZIP_NON_ENTRY_LIMITATION;
function init_zipPackageFormat() {
	return (init_zipPackageFormat = __esmMin((() => {
		init_zipEndOfCentralDirectory();
		ZIP_PACKAGE_FORMATS = [
			"zip",
			"ipa",
			"apk",
			"msix",
			"appx",
			"hap",
			"hsp",
			"app-pack"
		];
		isZipPackageFormat = (format) => ZIP_PACKAGE_FORMATS.some((candidate) => candidate === format);
		hasZipSignature = (bytes) => bytes.length >= 4 && bytes[0] === 80 && bytes[1] === 75 && (bytes[2] === 3 && bytes[3] === 4 || bytes[2] === 5 && bytes[3] === 6 || bytes[2] === 6 && bytes[3] === 6 || bytes[2] === 7 && bytes[3] === 8);
		CENTRAL_DIRECTORY_HEADER = 33639248;
		LOCAL_FILE_HEADER = 67324752;
		CENTRAL_HEADER_BYTES = 46;
		locateTrailingZipArchive = async (size, read) => {
			if (!Number.isSafeInteger(size) || size < 22) return undefined;
			const tailStart = Math.max(0, size - 22 - ZIP_MAX_COMMENT_BYTES);
			const tail = Buffer.from(await read(tailStart, size - tailStart));
			if (tail.length !== size - tailStart) return undefined;
			for (const candidate of zipEndOfCentralDirectoryCandidates(tail)) {
				const { offset: record, entriesOnDisk, directorySize: directoryBytes, directoryOffset: declaredDirectory } = candidate;
				if (candidate.disk !== 0 || candidate.directoryDisk !== 0 || entriesOnDisk === 0 || entriesOnDisk === 65535 || entriesOnDisk !== candidate.totalEntries || directoryBytes === 4294967295 || declaredDirectory === 4294967295) continue;
				const directory = tailStart + record - directoryBytes;
				const shift = directory - declaredDirectory;
				if (directory < 0 || shift < 0) continue;
				const header = Buffer.from(await read(directory, CENTRAL_HEADER_BYTES));
				if (header.length !== CENTRAL_HEADER_BYTES || header.readUInt32LE(0) !== CENTRAL_DIRECTORY_HEADER) continue;
				const firstLocal = header.readUInt32LE(42) + shift;
				if (firstLocal === 0 || firstLocal >= directory) continue;
				const local = Buffer.from(await read(firstLocal, 4));
				if (local.length === 4 && local.readUInt32LE(0) === LOCAL_FILE_HEADER) return { leadingBytes: firstLocal };
			}
			return undefined;
		};
		zipPackageFormatForPath = (path) => {
			const lower = path.toLowerCase();
			if (lower.endsWith(".zip")) return "zip";
			if (lower.endsWith(".ipa")) return "ipa";
			if (lower.endsWith(".apk")) return "apk";
			if (lower.endsWith(".msix") || lower.endsWith(".msixbundle")) return "msix";
			if (lower.endsWith(".appx") || lower.endsWith(".appxbundle")) return "appx";
			if (lower.endsWith(".hap")) return "hap";
			if (lower.endsWith(".hsp")) return "hsp";
			return undefined;
		};
		zipRootPackageFormat = (path) => {
			const lower = path.toLowerCase();
			return lower.endsWith(".app") ? "app-pack" : zipPackageFormatForPath(lower) ?? "zip";
		};
		ZIP_NON_ENTRY_LIMITATION = "ZIP inventory lists central-directory entries only. Non-entry bytes, including leading bytes before the first entry such as a self-extractor stub, an APK Signing Block before the central directory or a ZIP comment after it, are not occurrences.";
	})))();
}

//#endregion
//#region dist/domain/providerSelection.js
var analysisProviderIdSchema, analysisProviderSelectorSchema, PROVIDER_REJECTION_CODES;
function init_providerSelection() {
	return (init_providerSelection = __esmMin((() => {
		analysisProviderIdSchema = z$1.string().min(1).regex(/^[a-z][a-z0-9\x2d]*$/u).refine((value) => value !== "auto", { message: "auto is reserved for provider selection" });
		analysisProviderSelectorSchema = z$1.union([z$1.literal("auto"), analysisProviderIdSchema]);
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
//#region dist/config/positiveDecimalInteger.js
var decimalInteger, positiveDecimalIntegerSchema;
function init_positiveDecimalInteger() {
	return (init_positiveDecimalInteger = __esmMin((() => {
		decimalInteger = /^[1-9]\d*$/u;
		positiveDecimalIntegerSchema = (minimum, maximum, constraint) => z$1.string().regex(decimalInteger, { error: constraint }).refine((value) => {
			if (!decimalInteger.test(value)) return true;
			const parsed = BigInt(value);
			return parsed >= BigInt(minimum) && parsed <= BigInt(maximum);
		}, { error: constraint }).transform(Number);
	})))();
}

//#endregion
//#region dist/config/mcpInputSchemaProfile.js
var COMPACT_INPUT_SCHEMA_BUDGET_BYTES, mcpInputSchemaProfileSchema, resolveMcpInputSchemaProfile, compactPresentationForMcpInputSchemaProfile, profileConstraint$1, parseMcpInputSchemaProfile;
function init_mcpInputSchemaProfile() {
	return (init_mcpInputSchemaProfile = __esmMin((() => {
		init_configurationErrors();
		init_result();
		COMPACT_INPUT_SCHEMA_BUDGET_BYTES = 13 * 1024;
		mcpInputSchemaProfileSchema = z$1.enum(["full", "compact"]);
		resolveMcpInputSchemaProfile = (profile) => profile ?? "compact";
		compactPresentationForMcpInputSchemaProfile = (profile) => resolveMcpInputSchemaProfile(profile) === "full" ? undefined : { budgetBytes: COMPACT_INPUT_SCHEMA_BUDGET_BYTES };
		profileConstraint$1 = "REA_MCP_INPUT_SCHEMA_PROFILE must be \"compact\" (default) or \"full\". The compact profile advertises bounded input schemas with fewer nested annotations; full preserves complete advertised input guidance.";
		parseMcpInputSchemaProfile = (value) => {
			if (value === undefined) return ok(undefined);
			const parsed = mcpInputSchemaProfileSchema.safeParse(value);
			return parsed.success ? ok(parsed.data) : err(new ConfigurationError(profileConstraint$1, { settings: [{
				setting: "REA_MCP_INPUT_SCHEMA_PROFILE",
				constraint: profileConstraint$1
			}] }));
		};
	})))();
}

//#endregion
//#region dist/config/mcpOutputSchemaProfile.js
var COMPACT_OUTPUT_SCHEMA_BUDGET_BYTES, mcpOutputSchemaProfileSchema, compactPresentationForMcpOutputSchemaProfile, profileConstraint, parseMcpOutputSchemaProfile;
function init_mcpOutputSchemaProfile() {
	return (init_mcpOutputSchemaProfile = __esmMin((() => {
		init_configurationErrors();
		init_result();
		COMPACT_OUTPUT_SCHEMA_BUDGET_BYTES = 4 * 1024;
		mcpOutputSchemaProfileSchema = z$1.enum([
			"full",
			"compact",
			"off"
		]);
		compactPresentationForMcpOutputSchemaProfile = (profile) => profile === "compact" ? { budgetBytes: COMPACT_OUTPUT_SCHEMA_BUDGET_BYTES } : undefined;
		profileConstraint = "REA_MCP_OUTPUT_SCHEMA_PROFILE must be \"full\" (default), \"compact\", or \"off\". The compact profile advertises every output schema within a 4,096-byte budget; the off profile omits output schemas. Both keep canonical server-side validation and complete structured content.";
		parseMcpOutputSchemaProfile = (value) => {
			if (value === undefined) return ok(undefined);
			const parsed = mcpOutputSchemaProfileSchema.safeParse(value);
			return parsed.success ? ok(parsed.data) : err(new ConfigurationError(profileConstraint, { settings: [{
				setting: "REA_MCP_OUTPUT_SCHEMA_PROFILE",
				constraint: profileConstraint
			}] }));
		};
	})))();
}

//#endregion
//#region dist/config/mcpStartupBudgets.js
var MCP_PHASE_BUDGET_FLOOR_MS, MCP_PHASE_BUDGET_MAXIMUM_MS, PHASES, phaseConstraint, phaseBudgetSchema, mcpInitializeBudgetMsSchema, mcpToolsListBudgetMsSchema, mcpFirstCatalogBudgetMsSchema, mcpDoctorDeadlineMsSchema, defaultBudget, parsePhaseBudget, parseMcpStartupBudgets, resolveMcpStartupBudgets, mcpPhaseBudgetRecovery;
function init_mcpStartupBudgets() {
	return (init_mcpStartupBudgets = __esmMin((() => {
		init_positiveDecimalInteger();
		init_configurationErrors();
		init_result();
		MCP_PHASE_BUDGET_FLOOR_MS = 1;
		MCP_PHASE_BUDGET_MAXIMUM_MS = 2147483647;
		PHASES = [
			{
				key: "initialize",
				setting: "REA_MCP_INITIALIZE_BUDGET_MS",
				phase: "MCP initialize phase budget",
				defaultMilliseconds: 15e3
			},
			{
				key: "toolsList",
				setting: "REA_MCP_TOOLS_LIST_BUDGET_MS",
				phase: "MCP tools/list phase budget",
				defaultMilliseconds: 5e3
			},
			{
				key: "firstCatalog",
				setting: "REA_MCP_FIRST_CATALOG_BUDGET_MS",
				phase: "MCP first-catalog phase budget",
				defaultMilliseconds: 2e4
			},
			{
				key: "doctor",
				setting: "REA_MCP_DOCTOR_DEADLINE_MS",
				phase: "MCP doctor startup deadline",
				defaultMilliseconds: 3e4
			}
		];
		phaseConstraint = (phase) => `${phase.setting} must be a positive decimal integer from ${String(1)} to ${String(MCP_PHASE_BUDGET_MAXIMUM_MS)} ms; the default is ${String(phase.defaultMilliseconds)} ms. Node schedules a delay above that maximum as 1 ms, so a larger value is refused.`;
		phaseBudgetSchema = (phase) => positiveDecimalIntegerSchema(1, MCP_PHASE_BUDGET_MAXIMUM_MS, phaseConstraint(phase));
		mcpInitializeBudgetMsSchema = phaseBudgetSchema(PHASES[0]);
		mcpToolsListBudgetMsSchema = phaseBudgetSchema(PHASES[1]);
		mcpFirstCatalogBudgetMsSchema = phaseBudgetSchema(PHASES[2]);
		mcpDoctorDeadlineMsSchema = phaseBudgetSchema(PHASES[3]);
		defaultBudget = (phase) => ({
			setting: phase.setting,
			phase: phase.phase,
			milliseconds: phase.defaultMilliseconds,
			source: "default",
			defaultMilliseconds: phase.defaultMilliseconds,
			floorMilliseconds: 1,
			maximumMilliseconds: MCP_PHASE_BUDGET_MAXIMUM_MS
		});
		parsePhaseBudget = (phase, value) => {
			if (value === undefined) return ok(defaultBudget(phase));
			const parsed = phaseBudgetSchema(phase).safeParse(value);
			return parsed.success ? ok({
				setting: phase.setting,
				phase: phase.phase,
				milliseconds: parsed.data,
				source: "setting",
				defaultMilliseconds: phase.defaultMilliseconds,
				floorMilliseconds: 1,
				maximumMilliseconds: MCP_PHASE_BUDGET_MAXIMUM_MS
			}) : err(new ConfigurationError(phaseConstraint(phase), { settings: [{
				setting: phase.setting,
				constraint: phaseConstraint(phase)
			}] }));
		};
		parseMcpStartupBudgets = (environment) => {
			const issues = [];
			const budgets = new Map();
			for (const phase of PHASES) {
				const parsed = parsePhaseBudget(phase, environment[phase.setting]);
				if (!parsed.ok) issues.push(...parsed.error.settings);
				else budgets.set(phase.key, parsed.value);
			}
			if (issues.length > 0) return err(new ConfigurationError(issues.map(({ constraint }) => constraint).join(" "), { settings: issues }));
			const initialize = budgets.get("initialize");
			const toolsList = budgets.get("toolsList");
			const firstCatalog = budgets.get("firstCatalog");
			const doctor = budgets.get("doctor");
			if (initialize === undefined || toolsList === undefined || firstCatalog === undefined || doctor === undefined) throw new Error("MCP startup budget resolution dropped a phase");
			return ok({
				initialize,
				toolsList,
				firstCatalog,
				doctor
			});
		};
		resolveMcpStartupBudgets = (environment) => {
			const parsed = parseMcpStartupBudgets(environment);
			if (!parsed.ok) throw parsed.error;
			return parsed.value;
		};
		mcpPhaseBudgetRecovery = (budget) => [`The effective ${budget.setting} value for the ${budget.phase} is ${String(budget.milliseconds)} ms (source ${budget.source}; default ${String(budget.defaultMilliseconds)} ms, floor ${String(budget.floorMilliseconds)} ms, maximum ${String(budget.maximumMilliseconds)} ms).`, `Set ${budget.setting} in the environment that starts REA to a positive decimal integer from ${String(budget.floorMilliseconds)} to ${String(budget.maximumMilliseconds)}, then restart REA.`].join(" ");
	})))();
}

//#endregion
//#region dist/contracts/toolFamilyIds.js
var TOOL_FAMILY_IDS, isToolFamilyId;
function init_toolFamilyIds() {
	return (init_toolFamilyIds = __esmMin((() => {
		TOOL_FAMILY_IDS = [
			"direct",
			"enhanced",
			"native",
			"artifact",
			"android",
			"flutter",
			"frida",
			"apktool",
			"jeb",
			"adb",
			"application",
			"session"
		];
		isToolFamilyId = (value) => TOOL_FAMILY_IDS.includes(value);
	})))();
}

//#endregion
//#region dist/config/mcpToolFamilies.js
var toolFamiliesConstraint, toolFamilyIdSchema, mcpToolFamiliesSchema, parseMcpToolFamilies;
function init_mcpToolFamilies() {
	return (init_mcpToolFamilies = __esmMin((() => {
		init_toolFamilyIds();
		init_configurationErrors();
		init_result();
		toolFamiliesConstraint = `REA_MCP_TOOL_FAMILIES must be a non-empty comma-separated subset of the tool family ids: ${TOOL_FAMILY_IDS.join(", ")}.`;
		toolFamilyIdSchema = z$1.enum(TOOL_FAMILY_IDS);
		mcpToolFamiliesSchema = z$1.string().transform((value) => [...new Set(value.split(",").map((family) => family.trim()).filter((family) => family !== ""))]).refine((families) => families.length > 0 && families.every(isToolFamilyId), toolFamiliesConstraint).transform((families) => families.map((family) => toolFamilyIdSchema.parse(family)));
		parseMcpToolFamilies = (value) => {
			if (value === undefined) return ok(undefined);
			const parsed = mcpToolFamiliesSchema.safeParse(value);
			return parsed.success ? ok(parsed.data) : err(new ConfigurationError(toolFamiliesConstraint, { settings: [{
				setting: "REA_MCP_TOOL_FAMILIES",
				constraint: toolFamiliesConstraint
			}] }));
		};
	})))();
}

//#endregion
//#region dist/domain/native/peResources.js
var uint, range, identity, MAX_INSPECT_PE_FILE_BYTES, MAX_INSPECT_PE_DIRECTORY_ENTRIES, inspectPeResourcesInputSchema, peResourcesSchema;
function init_peResources() {
	return (init_peResources = __esmMin((() => {
		init_localPath();
		uint = z$1.number().int().min(0).max(4294967295);
		range = z$1.strictObject({
			offset: uint,
			bytes: uint
		});
		identity = z$1.discriminatedUnion("kind", [z$1.strictObject({
			kind: z$1.literal("id"),
			id: uint
		}), z$1.strictObject({
			kind: z$1.literal("name"),
			name: z$1.string(),
			utf16le_hex: z$1.string().regex(/^(?:[0-9a-f]{4})*$/),
			location: range
		})]);
		MAX_INSPECT_PE_FILE_BYTES = 536870912;
		MAX_INSPECT_PE_DIRECTORY_ENTRIES = 65536;
		inspectPeResourcesInputSchema = z$1.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute filesystem path to a PE image"),
			max_file_bytes: z$1.number().int().min(64).max(MAX_INSPECT_PE_FILE_BYTES).default(67108864).describe("Maximum stable artifact bytes to read (default 64 MiB)"),
			max_entries: z$1.number().int().min(1).max(MAX_INSPECT_PE_DIRECTORY_ENTRIES).default(16384).describe("Maximum resource directory entries to examine; exceeding the budget fails without partial success")
		});
		peResourcesSchema = z$1.strictObject({
			artifact: z$1.strictObject({
				path: z$1.string().min(1),
				sha256: z$1.string().regex(/^[a-f0-9]{64}$/),
				bytes: uint
			}),
			format: z$1.enum(["pe32", "pe32-plus"]),
			machine: uint,
			directory: z$1.strictObject({
				rva: uint,
				location: range,
				data_directory_location: range
			}).nullable(),
			directories: z$1.array(z$1.strictObject({
				path: z$1.array(identity).max(2).describe("Type/name identities leading to this directory; [] for the root"),
				entry_locations: z$1.array(range).max(2).describe("Incoming entry file ranges corresponding to path"),
				location: range,
				characteristics: uint,
				timestamp: uint,
				major_version: uint,
				minor_version: uint,
				named_entries: uint,
				id_entries: uint
			})),
			resources: z$1.array(z$1.strictObject({
				index: uint,
				type: identity,
				name: identity,
				language: identity,
				entry_locations: z$1.array(range).length(3),
				data_entry_location: range,
				code_page: uint,
				reserved: uint,
				payload: z$1.strictObject({
					rva: uint,
					location: range,
					sha256: z$1.string().regex(/^[a-f0-9]{64}$/)
				})
			})),
			icon_groups: z$1.array(z$1.strictObject({
				resource_index: uint,
				images: z$1.array(z$1.strictObject({
					location: range,
					width: uint,
					height: uint,
					color_count: uint,
					reserved: uint,
					planes: uint,
					bit_count: uint,
					declared_bytes: uint,
					resource_id: uint,
					candidate_resource_indices: z$1.array(uint),
					same_language_resource_index: uint.nullable(),
					size_matches: z$1.boolean().nullable()
				}))
			})),
			coverage: z$1.strictObject({
				status: z$1.literal("complete"),
				examined_entries: uint,
				resources: uint
			}),
			limitations: z$1.array(z$1.string())
		});
	})))();
}

//#endregion
//#region dist/identity.js
var PRODUCT_IDENTITY, SDK_IDENTITY;
function init_identity() {
	return (init_identity = __esmMin((() => {
		PRODUCT_IDENTITY = {
			displayName: "REA Android",
			packageName: PACKAGE_METADATA.name,
			packageSpecifier: `${PACKAGE_METADATA.name}@latest`,
			registrationPackageSpecifier: `${PACKAGE_METADATA.name}@${PACKAGE_METADATA.version}`,
			packageVersion: PACKAGE_METADATA.version,
			cliBinary: "rea",
			mcpCommand: `npx -y ${PACKAGE_METADATA.name}@${PACKAGE_METADATA.version} mcp`,
			mcpServerKey: "rea",
			skillName: "reverse-engineer-anything",
			skillVersion: PACKAGE_METADATA.skillVersion,
			configFileName: "rea.json"
		};
		SDK_IDENTITY = {
			server: PACKAGE_METADATA.serverSdkVersion,
			client_test: PACKAGE_METADATA.clientSdkVersion,
			core: PACKAGE_METADATA.coreSdkVersion
		};
	})))();
}

//#endregion
//#region dist/domain/native/nativeValueTrace.js
var nativeValueTraceInputSchema, nativeValueTraceSchema;
function init_nativeValueTrace() {
	return (init_nativeValueTrace = __esmMin((() => {
		init_nativeValueFlow();
		nativeValueTraceInputSchema = z$1.strictObject({
			procedure: z$1.string().min(1),
			max_depth: z$1.int().min(0).max(16).default(3),
			max_functions: z$1.int().min(1).max(64).default(16),
			max_call_sites: z$1.int().min(1).max(4096).default(256),
			max_nodes: z$1.int().min(1).max(2e4).default(5e3),
			max_edges: z$1.int().min(1).max(4e4).default(1e4),
			offset: z$1.int().min(0).default(0),
			limit: z$1.int().min(1).max(5e3).default(1e3)
		});
		nativeValueTraceSchema = z$1.strictObject({
			seed: z$1.string(),
			target_sha256: z$1.string(),
			nodes: z$1.array(z$1.strictObject({
				id: z$1.string(),
				procedure: z$1.string(),
				evidence_id: z$1.string(),
				kind: z$1.enum(["operation", "parameter"]),
				operation: nativePcodeOperationSchema.nullable(),
				parameter: z$1.strictObject({
					ordinal: z$1.int().nonnegative(),
					name: z$1.string(),
					data_type: z$1.string()
				}).nullable()
			})),
			edges: z$1.array(z$1.strictObject({
				source: z$1.string(),
				target: z$1.string(),
				input_index: z$1.int().nonnegative().nullable(),
				kind: z$1.enum([
					"def-use",
					"call",
					"parameter-use",
					"argument-binding",
					"return-binding"
				]),
				status: z$1.enum([
					"derived",
					"direct",
					"resolved-indirect",
					"candidate"
				]),
				evidence_id: z$1.string()
			})),
			procedures: z$1.array(z$1.strictObject({
				address: z$1.string(),
				depth: z$1.int().nonnegative(),
				evidence_id: z$1.string(),
				provider: z$1.string(),
				analysis_profile_digest: z$1.string().nullable()
			})),
			unknowns: z$1.array(z$1.strictObject({
				procedure: z$1.string(),
				address: z$1.string().nullable(),
				reason: z$1.string()
			})),
			total_nodes: z$1.int().nonnegative(),
			total_edges: z$1.int().nonnegative(),
			decompilations: z$1.int().nonnegative(),
			next_offset: z$1.int().nonnegative().nullable(),
			truncated: z$1.boolean(),
			limitations: z$1.array(z$1.string())
		});
	})))();
}

//#endregion
//#region dist/mcpDoctorOptions.js
var MCP_DOCTOR_OPTIONS, MCP_DOCTOR_ALIAS;
function init_mcpDoctorOptions() {
	return (init_mcpDoctorOptions = __esmMin((() => {
		init_cliOutput();
		MCP_DOCTOR_OPTIONS = z.object({
			format: z.enum(CLI_DOCUMENT_OUTPUT_FORMATS).optional().describe("Output format"),
			json: z.boolean().optional().describe("Emit the report as JSON"),
			fullOutput: z.boolean().optional().describe("Show the full output envelope"),
			help: z.boolean().optional().describe("Show help")
		});
		MCP_DOCTOR_ALIAS = { help: "h" };
	})))();
}

//#endregion
export { APK_V1_MANIFEST_PATH, APK_V1_META_INF_PREFIX, ArtifactInventoryCarrierError, ArtifactInventoryValidationError, CLI_COMMANDS, CLI_COMMAND_NAMES, COMPACT_INPUT_SCHEMA_BUDGET_BYTES, COMPACT_OUTPUT_SCHEMA_BUDGET_BYTES, DEFAULT_ASAR_MAX_HEADER_BYTES, DEFAULT_DISPATCH_METADATA_INPUT_BYTES, DEFAULT_GHIDRA_STARTUP_TIMEOUT_MS, DEFAULT_HOPPER_STARTUP_TIMEOUT_MS, DEFAULT_JADX_OPERATION_TIMEOUT_MS, DEFAULT_NATIVE_COMMAND_TIMEOUT_MS, DEFAULT_NATIVE_MATCHING_REPRESENTATION_BYTES, DEFAULT_NATIVE_UI_DEADLINE_MS, DEFAULT_PWNTOOLS_TIMEOUT_MS, DEFAULT_REGEX_MATCHING_DEADLINE_MS, IPC_COVERAGE_LIMITED_PAIRING_BASIS, JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS, JAVASCRIPT_ANALYSIS_TRANSFER_RECORD_BYTES, JAVASCRIPT_APPLICATION_NODE_KINDS, JAVASCRIPT_PARENT_CHECKPOINT_HEAP_REMEDIATION, JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS, JAVASCRIPT_PARENT_RESULT_BUDGET_REMEDIATION, JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM, JAVASCRIPT_SEMANTIC_NODE_KINDS, JAVASCRIPT_SEMANTIC_RELATIONS, JAVASCRIPT_SEMANTIC_RELATION_FAMILIES, JAVASCRIPT_SEMANTIC_RELATION_FAMILY, JAVASCRIPT_STATIC_FACT_BYTES, JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM, JavaScriptSemanticEvidenceContextRegistry, MAXIMUM_ASAR_MAX_HEADER_BYTES, MAXIMUM_CAPTURE_DECODER_OLD_GENERATION_MIB, MAXIMUM_DISPATCH_METADATA_INPUT_BYTES, MAXIMUM_NATIVE_MATCHING_REPRESENTATION_BYTES, MAXIMUM_REGEX_MATCHING_DEADLINE_MS, MAXIMUM_REGEX_WORKER_HEAP_REQUEST_MIB, MAX_BROWSER_DEADLINE_MS, MAX_DEVICETREE_FILE_BYTES, MAX_DISPATCH_METADATA_RECORDS, MAX_GHIDRA_DECOMPILE_TIMEOUT_SECONDS, MAX_INSPECT_PE_DIRECTORY_ENTRIES, MAX_INSPECT_PE_FILE_BYTES, MAX_NATIVE_TIMER_MS, MAX_PROVIDER_STARTUP_TIMEOUT_MS, MCP_DOCTOR_ALIAS, MCP_DOCTOR_OPTIONS, NATIVE_INVENTORY_OPERATIONS, NATIVE_OBSERVATION_OPERATIONS, NATIVE_UI_WAIT_STEP_MAX_MS, PRODUCT_IDENTITY, PROVIDER_REJECTION_CODES, SDK_IDENTITY, ZIP_NON_ENTRY_LIMITATION, ZIP_PACKAGE_FORMATS, addressCoordinate, addressDistance, addressedValueSchema, admitRawBinary, analysisBookmarkSchema, analysisInputErrorFromIssues, analysisOperationInputErrorFromIssues, analysisProviderIdSchema, analysisProviderSelectorSchema, analysisSettingIdSchema, analysisSettingIds, analysisSettingLimit, analysisSettingValueSchema, analysisStringSchema, analyzeJavaScriptApplicationInputSchema, applicationCoverageSchema, applicationGraphEvidenceSchema, applicationNodeIdentitySchema, applicationNodeObservationSchema, applicationNodeSchema, artifactContradictionId, artifactEdgeId, artifactEdgeSchema, artifactExtractionResultSchema, artifactFormatMetadataSchema, artifactGraphDigest, artifactGraphManifestSchema, artifactIdForContent, artifactInspectionResultSchema, artifactInspectionSources, artifactIntegrityPolicySchema, artifactInventoryCoverageSchema, artifactInventoryResultSchema, artifactManifestId, artifactNodeSchema, artifactOccurrenceSchema, artifactTraversalOmissionKindSchema, availableFunctionBodySchema, availableNativeApiBoundarySchema, availableNativeValueFlowSchema, availableReferenceKindSchema, binaryArchitectureSchema, browserAllowedOriginsSchema, browserDeadlineIncrease, browserDeadlineRetry, browserEndpointSchema, browserObservationEndpointSchema, buildInterfaceBuilderAnalysis, buildJavaScriptRouteInventorySteps, bundleResourceBoundResultSchema, bundleResourceRootSchema, canonicalJson, classifySwiftSymbol, cliMetadataGuidSchema, compactPresentationForMcpInputSchemaProfile, compactPresentationForMcpOutputSchemaProfile, compareAsciiStrings, compareJavaScriptSourcePoints, completeApplicationCoverage, containingProcedureResolutionSchema, copyPlistUidIdentity, createArtifactInspection, createEvidenceBundle, createImmutableEvidenceBundle, createJavaScriptApplicationEdge, createJavaScriptApplicationGraph, createJavaScriptApplicationNode, createJavaScriptSemanticFingerprint, createJavaScriptSemanticGraph, createJavaScriptSemanticGraphNode, createJavaScriptSemanticGraphRelation, createJavaScriptSemanticGraphUnknown, createPlistNumberCollector, createPlistNumberProjection, createResidualUnknown, describeValidationFailure, devicetreeSchema, dimensionResult, espImageSegmentDeclaration, evidenceBundleForTarget, evidenceBundleSchema, evidenceFileReferenceSchema, evidenceInputSchema, evidenceSourceInputSchema, fitImageDeclaration, fixedNativeAllowance, functionBodyEntryAgrees, functionComparisonDimensionNameSchema, functionComparisonInputSchema, functionComparisonResultSchema, functionDossierSchema, functionFacetAvailabilitySchema, functionInstructionWindowSchema, hasCompleteInventoryCoverage, hasStableNativeSymbol, hasZipSignature, incompletePlistNumberLimitation, init_addressCoordinate, init_analysisResourceLimits, init_analysisSettingDefinitions, init_apkV1MetadataName, init_artifactFormatMetadata, init_artifactGraph, init_artifactIdentity, init_artifactInspection, init_artifactIntegrityPolicy, init_artifactInventoryEvidence, init_browserDeadline, init_browserObservation, init_bundleResourceRoot, init_canonicalOrdering, init_cliCommandNames, init_comparisonSemantics, init_devicetree, init_evidenceBundle, init_evidenceReference, init_evidenceValidation, init_functionBody, init_functionComparisonResults, init_functionComparisonSchemas, init_functionDossier, init_identity, init_inputIssueProjection, init_interfaceBuilderGraph, init_interfaceBuilderKeyedArchive, init_javascriptAnalysisResourceControls, init_javascriptApplicationAnalysis, init_javascriptApplicationEvidenceSchemas, init_javascriptApplicationGraph, init_javascriptApplicationGraphSchemas, init_javascriptArtifactFiles, init_javascriptRouteFacts, init_javascriptRouteInventory, init_javascriptSemanticGraph, init_javascriptSemanticGraphSchemas, init_javascriptSemanticValueTypes, init_javascriptSourceCoordinates, init_javascriptSourceMapPaths, init_javascriptSourceSelection, init_javascriptStaticCoverage, init_jsonRecord, init_jsonStringByteLength, init_jsonValueByteLength, init_machoTargetSelection, init_managedArtifact, init_mcpDoctorOptions, init_mcpInputSchemaProfile, init_mcpOutputSchemaProfile, init_mcpStartupBudgets, init_mcpToolFamilies, init_nativeAddress, init_nativeApiBoundary, init_nativeCallReference, init_nativeDeadlines, init_nativeFactAvailability, init_nativeInventory, init_nativeInvestigationGraph, init_nativeObservation, init_nativeProviderOutput, init_nativeReference, init_nativeString, init_nativeSymbol, init_nativeValueFlow, init_nativeValueTrace, init_objcClassSymbol, init_objcSwiftMetadata, init_peResources, init_plistNumbers, init_plistUid, init_positiveDecimalInteger, init_procedureInfo, init_providerSelection, init_rawBinary, init_recordedTransportUrl, init_residualUnknown, init_safeJson, init_swiftStringLiteral, init_swiftSymbolClassification, init_toolFamilyIds, init_urlComponents, init_validationFailure, init_wasmArtifact, init_zipEndOfCentralDirectory, init_zipPackageFormat, inspectDevicetreeInputSchema, inspectNativeDispatchMetadata, inspectPeResourcesInputSchema, inspectWebPageWithSourceInputSchema, integrityContradictionSchema, interfaceBuilderAnalysisSchema, interfaceBuilderConnectionFieldNames, interfaceBuilderDocumentSchema, interfaceBuilderLimitsSchema, interfaceBuilderRuntimeClassName, invalidNativeOutput, isAppleDispatchMetadataTarget, isInterfaceBuilderConnectionClass, isJavaScriptSourcePath, isNativeInventoryOperation, isNativeObservationOperation, isSourceLessAppKitAnnotationConnector, isSwiftMangledSymbolName, isSwiftSymbolName, isUIKitRuntimeConnectionClass, isV1SignatureBlockName, isV1SignatureFileName, isV1SignatureMetadataName, isValidatedImmutableJavaScriptApplicationGraph, isZipPackageFormat, iterateUrlQueryParameters, javaScriptAnalysisCoverageLimits, javaScriptAnalysisResourceControlsSchema, javaScriptArtifactTextExclusion, javaScriptFileOccurrenceSchema, javaScriptInventoryRouteSchema, javaScriptRouteCaptureOmissionSchema, javaScriptRouteGapSchema, javaScriptRouteInventorySchema, javaScriptRouteInventorySourceSchema, javaScriptRouteMechanismSchema, javaScriptRouteOccurrenceSchema, javaScriptRouteSourceFactsSchema, javaScriptSemanticCeilingCoverage, javaScriptSemanticEvidenceContextSchema, javaScriptSemanticFingerprintSchema, javaScriptSemanticGraphInputSchema, javaScriptSemanticNodeId, javaScriptSemanticNodeSchema, javaScriptSemanticRelationSchema, javaScriptSemanticResourceLimitSchema, javaScriptSemanticSourceExclusion, javaScriptSemanticUnknownOmissionsSchema, javaScriptSemanticUnknownSchema, javaScriptSourcePathsSchema, javaScriptSourceSelectionSchema, javaScriptStaticCoverageSchema, javaScriptWorkerHeapExhaustionRecovery, javaScriptWorkerHeapRemediation, javascriptApplicationAnalysisResultSchema, javascriptApplicationGraphSchema, javascriptSourceRangeContains, javascriptSourceRangeKey, javascriptSourceRangeSchema, joinInterfaceBuilderDispatch, jsonRecordSchema, jsonStringByteLength, jsonValueByteLength, locateTrailingZipArchive, logicalPathEscapesRoot, logicalPathNfc, machoSelectionContainsRange, machoSliceArchitectureSchema, machoTargetSelectionMatchesArchitecture, machoTargetSelectionMatchesFormat, machoTargetSelectionSchema, managedArtifactInspectionSchema, managedMemberInspectionSchema, managedMetadataTokenSchema, managedNativeBoundaryInspectionSchema, managedNativeImportSchema, markPlistDictionary, mcpDoctorDeadlineMsSchema, mcpFirstCatalogBudgetMsSchema, mcpInitializeBudgetMsSchema, mcpInputSchemaProfileSchema, mcpOutputSchemaProfileSchema, mcpPhaseBudgetRecovery, mcpToolFamiliesSchema, mcpToolsListBudgetMsSchema, mergeJavaScriptApplicationNodes, metadataReportSubjectFormat, nativeAddressCoordinateInputSchema, nativeAddressInputSchema, nativeAddressListSchema, nativeAddressObservationSchema, nativeAddressSchema, nativeApiInspectionResultSchema, nativeCallClassificationSchema, nativeCommandTimeoutField, nativeDeadlineRecovery, nativeDispatchMetadataInputSchema, nativeDispatchMetadataResultSchema, nativeInventoryOperationSchema, nativeInventoryRowsSchemas, nativeInvestigationCoverageSchema, nativeInvestigationEdgeSchema, nativeInvestigationGraphSchema, nativeInvestigationNodeSchema, nativeInvestigationProviderSchema, nativeInvestigationTraceLimitsSchema, nativeInvestigationTraceSchema, nativeObservationSourceSchemas, nativePcodeOperationSchema, nativeSymbolMetadataSchema, nativeSymbolOrigin, nativeUiDeadlineField, nativeValueFlowMetadataSchema, nativeValueTraceInputSchema, nativeValueTraceSchema, nativeVarnodeSchema, noRuntimeOverrideSentence, nodeSeaEntryDeclaration, normalizeJoinedLogicalPath, objcClassDiscoveryCoverageSchema, objcClassImportIdentitySchema, objcClassSymbol, objcSwiftMetadataSchema, occurrenceIdForLocation, optionalBrowserDeadlineMs, overallStatus, parseArtifactInspectionInventoryResult, parseArtifactInventoryEvidence, parseArtifactInventoryResult, parseContainingProcedureResolution, parseEvidenceBundle, parseFunctionDossier, parseImmutableEvidenceBundle, parseMcpInputSchemaProfile, parseMcpOutputSchemaProfile, parseMcpStartupBudgets, parseMcpToolFamilies, parseNativeInventoryCount, parseOwnedJavaScriptApplicationAnalysisSteps, parseRawBinaryEntryPoint, parseRecordedTransportUrl, parseRelatedAddresses, parseUrlQueryParameterNames, partialApplicationCoverage, peResourcesSchema, plistUidValue, positiveDecimalIntegerSchema, procedureIdentitySchema, procedureInfoSchema, profileMachoTargetSelection, projectInputIssues, projectObjcClassMethods, pwntoolsTimeoutField, pyInstallerEntryDeclaration, rawBinaryEntryPointSchema, rawBinarySelectionError, readArtifactInspectionSources, readEvidence, readEvidenceBundle, readEvidencePayload, readImmutableEvidence, readNativeDeadline, recordUnknownInputSchema, recordedBrowserObservationEndpointSchema, recordedBrowserOriginSchema, referenceEdgeSchema, referenceKindSchema, requireInterfaceBuilderArchive, residualUnknownSchema, resolveJavaScriptSourceMapReferences, resolvePlistNumberSource, retainedEvidenceReferenceSchema, safeParseEvidence, safeParseEvidenceBundle, safeParseImmutableEvidence, safeParseImmutableEvidenceBundle, safeParseJson, safeParseUtf8Json, sameMachoTargetSelection, sanitizedBrowserUrlSchema, sealTransferredJavaScriptApplicationGraphSteps, sealTransferredJavaScriptSemanticGraphSteps, selectedBrowserDeadlineMs, selectedSliceAgreesWithReport, serializeEvidenceBundle, singleQueryValues, startsWithV1MetaInfPrefix, summarize, swiftLargeStringLiteralOmissionSchema, swiftLargeStringLiteralSchema, swiftSmallStringLiteralOmissionSchema, swiftSmallStringLiteralSchema, toolFamiliesConstraint, traceNativeInvestigationGraph, truncatedApplicationCoverage, unavailableNativeApiBoundarySchema, unavailableNativeFactSchema, unavailableNativeValueFlowSchema, unexaminedJavaScriptStaticCoverage, uniqueSorted$1 as uniqueSorted, uniqueSortedBy, unresolvedCallSchema, unresolvedDimension, updateResidualUnknown, updateUnknownInputSchema, urlDeclaresQueryOrFragment, v1SignatureFileNameForBlock, validateArtifactInventorySubject, validateResidualUnknownAddition, wasmArtifactMatchesSubject, wasmArtifactSchema, webRuntimeCommandTimeoutSchema, zipEndOfCentralDirectoryCandidates, zipPackageFormatForPath, zipRootPackageFormat };