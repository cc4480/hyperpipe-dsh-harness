import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { evidenceInputSchema, evidenceSourceInputSchema, init_evidenceReference, init_nativeDeadlines, init_residualUnknown, pwntoolsTimeoutField, residualUnknownSchema } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { absoluteLocalPathStringSchema, init_localPath, localPathStringSchema } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { digestSchema, evidenceSchema, fixedTupleSchema, init_digests, init_evidence, init_fixedTupleSchema, prefixedDigestSchema } from "./evidence-2hD2u_3t.js";
import { IDENTIFIER_PATTERN, analysisDetailOutputSchemaOf, apkSignaturePageViewResultSchema, apkSignatureResultSchema, apkSignatureSummaryViewResultSchema, bundleComparisonInputSchema, canonicalBase64Schema, evidenceRecordFiltersSchema, evidenceResultOf, fridaSessionObservationSchema, fridaSessionStatusInputSchema, fridaSessionStatusSchema, fridaSessionStatusSummaryViewResultSchema, init_analysisDetail, init_analysisView, init_apkSignatureQuery, init_apkSignatureReport, init_bundleComparison, init_evidenceRecordSummary, init_fridaSessionStatus, init_processTraceSpecification, init_stringPatterns, init_toolEffects, init_toolOutputSchemaPrimitives, inspectApkSignatureInputSchema, processTraceSpecificationSchema, toolContractMetadata } from "./pngHeader-BES9fmIF.js";
import { z } from "zod";

//#region dist/contracts/native/functionMatchingContracts.js
var input, observations, matchNativeFunctionsInputSchema;
function init_functionMatchingContracts() {
	return (init_functionMatchingContracts = __esmMin((() => {
		init_evidenceReference();
		input = z.unknown().nonoptional();
		input._zod.processJSONSchema = evidenceInputSchema._zod.processJSONSchema;
		observations = z.custom(Array.isArray);
		observations._zod.processJSONSchema = z.array(input)._zod.processJSONSchema;
		matchNativeFunctionsInputSchema = z.strictObject({
			left: input.describe("Left list_procedures Evidence or exact retained reference"),
			right: input.describe("Right list_procedures Evidence or exact retained reference"),
			left_observations: observations.default([]).describe("Optional same-context list_names, procedure_info, read_bytes or analyze_function Evidence"),
			right_observations: observations.default([]).describe("Optional same-context list_names, procedure_info, read_bytes or analyze_function Evidence"),
			detail: z.enum(["summary", "complete"]).default("summary")
		});
	})))();
}

//#endregion
//#region dist/contracts/apkSignature/apkSignatureToolContracts.js
var INSPECT_APK_SIGNATURE_CONTRACT, APK_SIGNATURE_TOOL_CONTRACTS;
function init_apkSignatureToolContracts() {
	return (init_apkSignatureToolContracts = __esmMin((() => {
		init_apkSignatureReport();
		init_apkSignatureQuery();
		init_analysisView();
		init_toolEffects();
		init_toolOutputSchemaPrimitives();
		INSPECT_APK_SIGNATURE_CONTRACT = {
			name: "inspect_apk_signature",
			...toolContractMetadata("inspect_apk_signature"),
			kind: "artifact-provider",
			requiresActiveTarget: true,
			description: "Inspect declared v1/v2/v3/v3.1 APK signers, certificate fingerprints, algorithm IDs, content digests, SDK ranges, rotation lineage and source stamp without executing Android code. SHA-256 identifies the exact local file. Summary retains complete Evidence; an optional view selects signers/digests/lineage using stable IDs, scheme or signer-ID batches, fields and paging. Read retained pages with inspect_analysis_view kind apk-signature after the source is removed. IDs include artifact digest, scheme and source ordinal; certificates retain raw-DER SHA-256. Content-digest equality is not cryptographic signature verification: modified declarations can match modified bytes. Authenticity, signatures, lineage trust and v1 entry coverage remain unverified. Malformed structures and resource refusals are explicit; no device, network or SDK is used by REA.",
			inputSchema: inspectApkSignatureInputSchema,
			outputSchema: evidenceResultOf(z.union([
				apkSignatureResultSchema,
				apkSignatureSummaryViewResultSchema,
				apkSignaturePageViewResultSchema
			])),
			examples: [{
				title: "Identify who signed an APK and under which schemes",
				input: { path: "/artifacts/app.apk" }
			}]
		};
		APK_SIGNATURE_TOOL_CONTRACTS = [INSPECT_APK_SIGNATURE_CONTRACT];
	})))();
}

//#endregion
//#region dist/contracts/sessionToolSchemas.js
var getEvidenceBundleInputSchema, navigationContextInputSchema, addressContextInputSchema, importEvidenceBundleInputSchema, bundleComparisonMcpInputSchema, processComparisonInputSchema, artifactComparisonInputSchema, listUnknownsInputSchema, verifyUnknownResolutionInputSchema;
function init_sessionToolSchemas() {
	return (init_sessionToolSchemas = __esmMin((() => {
		init_localPath();
		init_bundleComparison();
		init_processTraceSpecification();
		init_evidence();
		init_evidenceReference();
		init_digests();
		init_evidenceRecordSummary();
		init_residualUnknown();
		getEvidenceBundleInputSchema = z.strictObject({
			detail: z.enum(["complete", "summary"]).default("complete"),
			filters: evidenceRecordFiltersSchema.optional()
		});
		navigationContextInputSchema = z.strictObject({ document: z.string().min(1).optional() });
		addressContextInputSchema = z.strictObject({
			address: z.string().min(1),
			document: z.string().min(1).optional()
		});
		importEvidenceBundleInputSchema = z.strictObject({ path: absoluteLocalPathStringSchema.describe("Absolute local filesystem path for the evidence bundle to import; relative paths are rejected.") });
		bundleComparisonMcpInputSchema = bundleComparisonInputSchema.extend({
			left_bundle_path: absoluteLocalPathStringSchema.describe("Absolute local filesystem path to the left Evidence bundle."),
			right_bundle_path: absoluteLocalPathStringSchema.describe("Absolute local filesystem path to the right Evidence bundle.")
		});
		processComparisonInputSchema = z.strictObject({
			left: evidenceSchema,
			right: evidenceSchema,
			trace_spec: processTraceSpecificationSchema.optional(),
			max_capture_age_ms: z.int().nonnegative().optional()
		});
		artifactComparisonInputSchema = z.strictObject({
			left: evidenceSourceInputSchema,
			right: evidenceSourceInputSchema
		});
		listUnknownsInputSchema = z.strictObject({
			status: residualUnknownSchema.shape.status.optional(),
			severity: residualUnknownSchema.shape.severity.optional(),
			domain: residualUnknownSchema.shape.domain.optional(),
			offset: z.int().min(0).max(Number.MAX_SAFE_INTEGER).default(0).describe("Zero-based offset in the stable filtered unknown ID order."),
			limit: z.int().positive().max(Number.MAX_SAFE_INTEGER).optional().describe("Optional maximum number of heads to return. Omit to return every matching head from offset.")
		});
		verifyUnknownResolutionInputSchema = z.strictObject({ unknown_id: prefixedDigestSchema("unk") });
	})))();
}

//#endregion
//#region dist/domain/native/peLoadConfig.js
var uint$5, safeCount, hexVa, range$5, MAX_INSPECT_PE_LOAD_CONFIG_FILE_BYTES, MAX_INSPECT_PE_LOAD_CONFIG_CALLBACKS, TLS_STRUCT_BYTES, inspectPeLoadConfigInputSchema, locatedSchema, directorySchema$1, PE_GUARD_FLAG_NAMES, PE_GUARD_FLAG_BITS, PE_GUARD_FLAG_KNOWN_MASK, GUARD_STRIDE_MASK, PE_LOAD_CONFIG_INFERENCE_IDS, PE_LOAD_CONFIG_INFERENCE_BITS, inferenceSchema, guardFlagRecord, guardFlagsSchema, PE_LOAD_CONFIG_LOCATED_FIELDS, PE_LOAD_CONFIG_COUNT_FIELDS, PE_LOAD_CONFIG_RAW_FIELDS, PE_LOAD_CONFIG_NUMBER_FIELDS, PE32_LOAD_CONFIG_FIELDS, PE64_LOAD_CONFIG_FIELDS, loadConfigFieldLayout, loadConfigFieldCovered, TLS_ALIGNMENT_BYTES, tlsAlignment, tlsSchema, loadConfigSchema, PE_LOAD_CONFIG_LIMITATIONS, peLoadConfigSchema;
function init_peLoadConfig() {
	return (init_peLoadConfig = __esmMin((() => {
		init_digests();
		init_localPath();
		uint$5 = z.number().int().min(0).max(4294967295);
		safeCount = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
		hexVa = z.string().regex(/^0x[0-9a-f]+$/u);
		range$5 = z.strictObject({
			offset: uint$5,
			bytes: uint$5
		});
		MAX_INSPECT_PE_LOAD_CONFIG_FILE_BYTES = 536870912;
		MAX_INSPECT_PE_LOAD_CONFIG_CALLBACKS = 4096;
		TLS_STRUCT_BYTES = {
			32: 24,
			64: 40
		};
		inspectPeLoadConfigInputSchema = z.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute filesystem path to a PE image"),
			max_file_bytes: z.number().int().min(64).max(MAX_INSPECT_PE_LOAD_CONFIG_FILE_BYTES).default(67108864).describe("Maximum stable artifact bytes to read (default 64 MiB)"),
			max_callbacks: z.number().int().min(1).max(MAX_INSPECT_PE_LOAD_CONFIG_CALLBACKS).default(64).describe("Maximum non-null TLS callbacks to examine; exceeding the budget fails without partial success")
		});
		locatedSchema = z.strictObject({
			va: hexVa,
			rva: uint$5.nullable(),
			file_offset: uint$5.nullable(),
			section: z.string().min(1).nullable()
		});
		directorySchema$1 = z.strictObject({
			rva: uint$5,
			size: uint$5,
			file_offset: uint$5
		});
		PE_GUARD_FLAG_NAMES = [
			"IMAGE_GUARD_CF_INSTRUMENTED",
			"IMAGE_GUARD_CFW_INSTRUMENTED",
			"IMAGE_GUARD_CF_FUNCTION_TABLE_PRESENT",
			"IMAGE_GUARD_SECURITY_COOKIE_UNUSED",
			"IMAGE_GUARD_PROTECT_DELAYLOAD_IAT",
			"IMAGE_GUARD_DELAYLOAD_IAT_IN_ITS_OWN_SECTION",
			"IMAGE_GUARD_CF_EXPORT_SUPPRESSION_INFO_PRESENT",
			"IMAGE_GUARD_CF_ENABLE_EXPORT_SUPPRESSION",
			"IMAGE_GUARD_CF_LONGJUMP_TABLE_PRESENT",
			"IMAGE_GUARD_RF_INSTRUMENTED",
			"IMAGE_GUARD_RF_ENABLE",
			"IMAGE_GUARD_RF_STRICT",
			"IMAGE_GUARD_RETPOLINE_PRESENT",
			"IMAGE_GUARD_EH_CONTINUATION_TABLE_PRESENT",
			"IMAGE_GUARD_XFG_ENABLED",
			"IMAGE_GUARD_CASTGUARD_PRESENT",
			"IMAGE_GUARD_MEMCPY_PRESENT"
		];
		PE_GUARD_FLAG_BITS = {
			IMAGE_GUARD_CF_INSTRUMENTED: 256,
			IMAGE_GUARD_CFW_INSTRUMENTED: 512,
			IMAGE_GUARD_CF_FUNCTION_TABLE_PRESENT: 1024,
			IMAGE_GUARD_SECURITY_COOKIE_UNUSED: 2048,
			IMAGE_GUARD_PROTECT_DELAYLOAD_IAT: 4096,
			IMAGE_GUARD_DELAYLOAD_IAT_IN_ITS_OWN_SECTION: 8192,
			IMAGE_GUARD_CF_EXPORT_SUPPRESSION_INFO_PRESENT: 16384,
			IMAGE_GUARD_CF_ENABLE_EXPORT_SUPPRESSION: 32768,
			IMAGE_GUARD_CF_LONGJUMP_TABLE_PRESENT: 65536,
			IMAGE_GUARD_RF_INSTRUMENTED: 131072,
			IMAGE_GUARD_RF_ENABLE: 262144,
			IMAGE_GUARD_RF_STRICT: 524288,
			IMAGE_GUARD_RETPOLINE_PRESENT: 1048576,
			IMAGE_GUARD_EH_CONTINUATION_TABLE_PRESENT: 4194304,
			IMAGE_GUARD_XFG_ENABLED: 8388608,
			IMAGE_GUARD_CASTGUARD_PRESENT: 16777216,
			IMAGE_GUARD_MEMCPY_PRESENT: 33554432
		};
		PE_GUARD_FLAG_KNOWN_MASK = PE_GUARD_FLAG_NAMES.reduce((mask, name) => mask | PE_GUARD_FLAG_BITS[name], 0);
		GUARD_STRIDE_MASK = 4026531840;
		PE_LOAD_CONFIG_INFERENCE_IDS = [
			"cfg_instrumented",
			"cf_write_instrumented",
			"rf_instrumented",
			"retpoline_present",
			"xfg_enabled",
			"castguard_present"
		];
		PE_LOAD_CONFIG_INFERENCE_BITS = {
			cfg_instrumented: 256,
			cf_write_instrumented: 512,
			rf_instrumented: 131072,
			retpoline_present: 1048576,
			xfg_enabled: 8388608,
			castguard_present: 16777216
		};
		inferenceSchema = z.strictObject({
			id: z.enum(PE_LOAD_CONFIG_INFERENCE_IDS),
			evidence_kind: z.literal("inferred"),
			basis: z.string().min(1)
		});
		guardFlagRecord = (raw) => ({
			flags: PE_GUARD_FLAG_NAMES.filter((name) => (raw & PE_GUARD_FLAG_BITS[name]) !== 0),
			unrecognized: raw >>> 0 & ~((PE_GUARD_FLAG_KNOWN_MASK | GUARD_STRIDE_MASK) >>> 0),
			cf_function_table_stride: 4 + (raw >>> 28),
			inferences: PE_LOAD_CONFIG_INFERENCE_IDS.filter((id) => (raw & PE_LOAD_CONFIG_INFERENCE_BITS[id]) !== 0).map((id) => ({
				id,
				evidence_kind: "inferred",
				basis: `GuardFlags has ${id} set. That bit is a linker claim; this inspection did not verify the corresponding instructions.`
			}))
		});
		guardFlagsSchema = z.strictObject({
			raw: uint$5,
			flags: z.array(z.enum(PE_GUARD_FLAG_NAMES)),
			unrecognized: uint$5,
			cf_function_table_stride: z.number().int().min(4).max(19)
		});
		PE_LOAD_CONFIG_LOCATED_FIELDS = [
			"security_cookie",
			"se_handler_table",
			"guard_cf_check_function_pointer",
			"guard_cf_dispatch_function_pointer",
			"guard_cf_function_table",
			"guard_address_taken_iat_entry_table",
			"guard_long_jump_target_table",
			"guard_eh_continuation_table",
			"guard_xfg_check_function_pointer"
		];
		PE_LOAD_CONFIG_COUNT_FIELDS = [
			"se_handler_count",
			"guard_cf_function_count",
			"guard_address_taken_iat_entry_count",
			"guard_long_jump_target_count",
			"guard_eh_continuation_count"
		];
		PE_LOAD_CONFIG_RAW_FIELDS = ["dynamic_value_reloc_table", "chpe_metadata_pointer"];
		PE_LOAD_CONFIG_NUMBER_FIELDS = ["dynamic_value_reloc_table_offset", "dynamic_value_reloc_table_section"];
		PE32_LOAD_CONFIG_FIELDS = {
			security_cookie: {
				offset: 60,
				width: 4
			},
			se_handler_table: {
				offset: 64,
				width: 4
			},
			se_handler_count: {
				offset: 68,
				width: 4
			},
			guard_cf_check_function_pointer: {
				offset: 72,
				width: 4
			},
			guard_cf_dispatch_function_pointer: {
				offset: 76,
				width: 4
			},
			guard_cf_function_table: {
				offset: 80,
				width: 4
			},
			guard_cf_function_count: {
				offset: 84,
				width: 4
			},
			guard_flags: {
				offset: 88,
				width: 4
			},
			guard_address_taken_iat_entry_table: {
				offset: 104,
				width: 4
			},
			guard_address_taken_iat_entry_count: {
				offset: 108,
				width: 4
			},
			guard_long_jump_target_table: {
				offset: 112,
				width: 4
			},
			guard_long_jump_target_count: {
				offset: 116,
				width: 4
			},
			dynamic_value_reloc_table: {
				offset: 120,
				width: 4
			},
			chpe_metadata_pointer: {
				offset: 124,
				width: 4
			},
			dynamic_value_reloc_table_offset: {
				offset: 136,
				width: 4
			},
			dynamic_value_reloc_table_section: {
				offset: 140,
				width: 2
			},
			guard_eh_continuation_table: {
				offset: 164,
				width: 4
			},
			guard_eh_continuation_count: {
				offset: 168,
				width: 4
			},
			guard_xfg_check_function_pointer: {
				offset: 172,
				width: 4
			}
		};
		PE64_LOAD_CONFIG_FIELDS = {
			security_cookie: {
				offset: 88,
				width: 8
			},
			se_handler_table: {
				offset: 96,
				width: 8
			},
			se_handler_count: {
				offset: 104,
				width: 8
			},
			guard_cf_check_function_pointer: {
				offset: 112,
				width: 8
			},
			guard_cf_dispatch_function_pointer: {
				offset: 120,
				width: 8
			},
			guard_cf_function_table: {
				offset: 128,
				width: 8
			},
			guard_cf_function_count: {
				offset: 136,
				width: 8
			},
			guard_flags: {
				offset: 144,
				width: 4
			},
			guard_address_taken_iat_entry_table: {
				offset: 160,
				width: 8
			},
			guard_address_taken_iat_entry_count: {
				offset: 168,
				width: 8
			},
			guard_long_jump_target_table: {
				offset: 176,
				width: 8
			},
			guard_long_jump_target_count: {
				offset: 184,
				width: 8
			},
			dynamic_value_reloc_table: {
				offset: 192,
				width: 8
			},
			chpe_metadata_pointer: {
				offset: 200,
				width: 8
			},
			dynamic_value_reloc_table_offset: {
				offset: 224,
				width: 4
			},
			dynamic_value_reloc_table_section: {
				offset: 228,
				width: 2
			},
			guard_eh_continuation_table: {
				offset: 264,
				width: 8
			},
			guard_eh_continuation_count: {
				offset: 272,
				width: 8
			},
			guard_xfg_check_function_pointer: {
				offset: 280,
				width: 8
			}
		};
		loadConfigFieldLayout = (bits, name) => (bits === 32 ? PE32_LOAD_CONFIG_FIELDS : PE64_LOAD_CONFIG_FIELDS)[name];
		loadConfigFieldCovered = (bits, size, name) => {
			if (bits === 64 && (name === "se_handler_table" || name === "se_handler_count")) return false;
			const field = loadConfigFieldLayout(bits, name);
			return size >= field.offset + field.width;
		};
		TLS_ALIGNMENT_BYTES = [
			null,
			1,
			2,
			4,
			8,
			16,
			32,
			64,
			128,
			256,
			512,
			1024,
			2048,
			4096,
			8192,
			null
		];
		tlsAlignment = (characteristics) => TLS_ALIGNMENT_BYTES[characteristics >>> 20 & 15] ?? null;
		tlsSchema = z.strictObject({
			directory: directorySchema$1,
			start_address_of_raw_data: hexVa,
			end_address_of_raw_data: hexVa,
			raw_data_size: uint$5,
			raw_data_file_offset: uint$5.nullable(),
			raw_data_section: z.string().min(1).nullable(),
			address_of_index: locatedSchema,
			address_of_callbacks: hexVa,
			size_of_zero_fill: uint$5,
			characteristics: uint$5,
			alignment: z.number().int().positive().nullable(),
			callbacks: z.array(locatedSchema),
			callback_array_locations: z.array(range$5)
		}).nullable();
		loadConfigSchema = z.strictObject({
			directory: directorySchema$1,
			size: uint$5,
			/** File span of the `Size` bytes checked as file-backed; may exceed `directory`. */
			structure_location: range$5,
			security_cookie: locatedSchema.nullable(),
			se_handler_table: locatedSchema.nullable(),
			se_handler_count: safeCount.nullable(),
			guard_cf_check_function_pointer: locatedSchema.nullable(),
			guard_cf_dispatch_function_pointer: locatedSchema.nullable(),
			guard_cf_function_table: locatedSchema.nullable(),
			guard_cf_function_count: safeCount.nullable(),
			guard_flags: guardFlagsSchema.nullable(),
			guard_address_taken_iat_entry_table: locatedSchema.nullable(),
			guard_address_taken_iat_entry_count: safeCount.nullable(),
			guard_long_jump_target_table: locatedSchema.nullable(),
			guard_long_jump_target_count: safeCount.nullable(),
			dynamic_value_reloc_table: hexVa.nullable(),
			chpe_metadata_pointer: hexVa.nullable(),
			dynamic_value_reloc_table_offset: uint$5.nullable(),
			dynamic_value_reloc_table_section: z.number().int().min(0).max(65535).nullable(),
			guard_eh_continuation_table: locatedSchema.nullable(),
			guard_eh_continuation_count: safeCount.nullable(),
			guard_xfg_check_function_pointer: locatedSchema.nullable(),
			inferences: z.array(inferenceSchema)
		}).nullable();
		PE_LOAD_CONFIG_LIMITATIONS = [
			"TLS callbacks and load-config fields reproduce IMAGE_DIRECTORY_ENTRY_TLS and IMAGE_DIRECTORY_ENTRY_LOAD_CONFIG. They do not establish that a callback runs or that a mitigation is enforced at load.",
			"Claims such as CFG instrumentation are inferred from GuardFlags bits and are not observations of instrumented instructions.",
			"A missing TLS or load-config directory is observed absence of that table, not proof the image never registered callbacks or mitigations through another mechanism.",
			"SafeSEH table and count are reported only for PE32. PE32+ struct slots that share those names are not a SafeSEH table.",
			"CHPE metadata and dynamic value relocation pointers are raw virtual addresses. Dynamic relocation table offset and section are separate source values; their target is not derived or decoded.",
			"Load-config fields newer than GuardXFGCheckFunctionPointer stay unread. A Size larger than the fields this version knows does not fail the read."
		];
		peLoadConfigSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: digestSchema,
				bytes: uint$5
			}),
			format: z.enum(["pe32", "pe32-plus"]),
			machine: uint$5,
			bits: z.union([z.literal(32), z.literal(64)]),
			architecture: z.string().min(1),
			tls: tlsSchema,
			load_config: loadConfigSchema,
			examined_callbacks: uint$5,
			limitations: z.array(z.string().min(1))
		});
	})))();
}

//#endregion
//#region dist/domain/native/recordedCrashNoteCoverage.js
/** Require exact aligned note layouts and one complete, nonoverlapping physical coverage. */
function recordedNoteCoverageIssues(segments, notes, padding) {
	const issues = [];
	const bySegment = new Map();
	const all = [];
	const add = (segment, range) => {
		const ranges = bySegment.get(segment) ?? [];
		ranges.push(range);
		bySegment.set(segment, ranges);
		all.push(range);
	};
	for (const note of notes) {
		if (!layoutMatches(note)) issues.push("Recorded note layout differs from its aligned header/owner/descriptor ranges.");
		add(note.segment_index, note.location);
	}
	for (const item of padding) {
		if (!paddingMatches(item, segments[item.segment_index])) issues.push("Recorded note padding must be a short zero-filled segment tail.");
		add(item.segment_index, item.location);
	}
	const compare = (left, right) => BigInt(left.offset) < BigInt(right.offset) ? -1 : BigInt(left.offset) > BigInt(right.offset) ? 1 : 0;
	let end = 0n;
	for (const range of all.sort(compare)) {
		const start = BigInt(range.offset);
		if (start < end) issues.push("Physical recorded note/padding ranges overlap or repeat.");
		if (start + BigInt(range.bytes) > end) end = start + BigInt(range.bytes);
	}
	for (const segment of segments) {
		if (segment.type_id !== 4) continue;
		let cursor = BigInt(segment.offset);
		for (const range of (bySegment.get(segment.index) ?? []).sort(compare)) {
			if (BigInt(range.offset) !== cursor) issues.push("Recorded note/padding ranges leave a gap or overlap in their segment.");
			cursor = BigInt(range.offset) + BigInt(range.bytes);
		}
		if (cursor !== BigInt(segment.offset) + BigInt(segment.file_size)) issues.push("Recorded note/padding ranges do not completely cover their segment.");
	}
	return issues;
}
var align, layoutMatches, paddingMatches;
function init_recordedCrashNoteCoverage() {
	return (init_recordedCrashNoteCoverage = __esmMin((() => {
		align = (size) => (size + 3n) / 4n * 4n;
		layoutMatches = (note) => {
			const start = BigInt(note.location.offset);
			const owner = BigInt(note.owner_location.bytes);
			const descriptor = BigInt(note.descriptor_location.bytes);
			return BigInt(note.owner_location.offset) === start + 12n && BigInt(note.descriptor_location.offset) === start + 12n + align(owner) && BigInt(note.location.bytes) === 12n + align(owner) + align(descriptor);
		};
		paddingMatches = (item, segment) => {
			const bytes = BigInt(item.location.bytes);
			const decodedLength = Buffer.byteLength(item.bytes_base64, "base64");
			return bytes > 0n && bytes < 12n && BigInt(decodedLength) === bytes && /^A*={0,2}$/.test(item.bytes_base64) && segment !== undefined && BigInt(item.location.offset) + bytes === BigInt(segment.offset) + BigInt(segment.file_size);
		};
	})))();
}

//#endregion
//#region dist/domain/native/recordedCrash.js
var hex$1, index, signed32, base64, range$4, diagnostics, LINUX_CORE_OWNER_BASE64, isLinuxCoreNote, RECORDED_LINUX_AMD64_REGISTERS, RECORDED_LINUX_AARCH64_REGISTERS, RECORDED_LINUX_CORE_ARCHITECTURES, RECORDED_LINUX_CORE_PROFILES, recordedCoreRegisterSets, inspectRecordedCrashInputSchema, recordedCrashDebuggerSchema, recordedCrashObjectSchema, recordedCrashPayloadSchema, recordedCrashSchema;
function init_recordedCrash() {
	return (init_recordedCrash = __esmMin((() => {
		init_nativeDeadlines();
		init_localPath();
		init_stringPatterns();
		init_recordedCrashNoteCoverage();
		hex$1 = z.string().regex(/^0x(?:0|[1-9a-f][0-9a-f]{0,15})$/);
		index = z.int().nonnegative();
		signed32 = z.int().min(-2147483648).max(2147483647);
		base64 = canonicalBase64Schema;
		range$4 = z.strictObject({
			offset: hex$1,
			bytes: hex$1
		});
		diagnostics = z.strictObject({
			stdout: z.string(),
			stderr: z.string(),
			truncated: z.boolean()
		});
		LINUX_CORE_OWNER_BASE64 = "Q09SRQA=";
		isLinuxCoreNote = (note, type) => note?.owner_bytes_base64 === LINUX_CORE_OWNER_BASE64 && note.type_id === type;
		RECORDED_LINUX_AMD64_REGISTERS = [
			"r15",
			"r14",
			"r13",
			"r12",
			"rbp",
			"rbx",
			"r11",
			"r10",
			"r9",
			"r8",
			"rax",
			"rcx",
			"rdx",
			"rsi",
			"rdi",
			"orig_rax",
			"rip",
			"cs",
			"eflags",
			"rsp",
			"ss",
			"fs_base",
			"gs_base",
			"ds",
			"es",
			"fs",
			"gs"
		];
		RECORDED_LINUX_AARCH64_REGISTERS = [
			"x0",
			"x1",
			"x2",
			"x3",
			"x4",
			"x5",
			"x6",
			"x7",
			"x8",
			"x9",
			"x10",
			"x11",
			"x12",
			"x13",
			"x14",
			"x15",
			"x16",
			"x17",
			"x18",
			"x19",
			"x20",
			"x21",
			"x22",
			"x23",
			"x24",
			"x25",
			"x26",
			"x27",
			"x28",
			"x29",
			"x30",
			"sp",
			"pc",
			"pstate"
		];
		RECORDED_LINUX_CORE_ARCHITECTURES = ["x86_64-little-endian", "aarch64-little-endian"];
		RECORDED_LINUX_CORE_PROFILES = {
			"x86_64-little-endian": {
				machine: 62,
				evidenceArchitecture: "x86_64",
				registers: RECORDED_LINUX_AMD64_REGISTERS,
				registerBytes: 8,
				registerOffset: 112,
				prstatusBytes: 336
			},
			"aarch64-little-endian": {
				machine: 183,
				evidenceArchitecture: "arm64",
				registers: RECORDED_LINUX_AARCH64_REGISTERS,
				registerBytes: 8,
				registerOffset: 112,
				prstatusBytes: 392
			}
		};
		recordedCoreRegisterSets = {
			"x86_64-little-endian": new Set(RECORDED_LINUX_AMD64_REGISTERS),
			"aarch64-little-endian": new Set(RECORDED_LINUX_AARCH64_REGISTERS)
		};
		inspectRecordedCrashInputSchema = z.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute filesystem path to a supplied Linux ELF core"),
			include_debugger_context: z.boolean().default(false).describe("Add core-only mapping candidates through caller-supplied GDB/pwndbg"),
			pwntools_timeout_ms: pwntoolsTimeoutField
		});
		recordedCrashDebuggerSchema = z.discriminatedUnion("status", [z.strictObject({ status: z.literal("not-requested") }), z.strictObject({
			status: z.literal("available"),
			gdb_version: z.string().min(1),
			pwndbg_version: z.string().min(1),
			connection: z.literal("core"),
			executable: z.null(),
			historical_pid: signed32,
			reported_limits: z.strictObject({
				address_space_bytes: index,
				cpu_seconds: index,
				file_size_bytes: index
			}),
			maps: z.array(z.strictObject({
				start: hex$1,
				end: hex$1,
				offset: hex$1,
				reported_flags: index,
				permissions: z.strictObject({
					read: z.boolean(),
					write: z.boolean(),
					execute: z.boolean()
				}).nullable(),
				pathname_display: z.string(),
				current_file_identity: z.literal("unknown")
			})),
			confidence: z.literal("derived"),
			completeness: z.literal("unknown"),
			diagnostics
		})]);
		recordedCrashObjectSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: z.string().regex(/^[a-f0-9]{64}$/),
				bytes: index
			}),
			format: z.literal("elf-core"),
			architecture: z.enum(RECORDED_LINUX_CORE_ARCHITECTURES),
			target_execution: z.literal("not-performed"),
			live_process_identity: z.literal("unknown"),
			segments: z.array(z.strictObject({
				index,
				type: z.union([z.string(), index]),
				type_id: index.max(4294967295),
				header_location: range$4,
				offset: hex$1,
				file_size: hex$1,
				memory_size: hex$1,
				virtual_address: hex$1,
				physical_address: hex$1,
				alignment: hex$1,
				flags: hex$1,
				file_backing: z.enum(["file", "none"])
			})),
			notes: z.array(z.strictObject({
				index,
				segment_index: index,
				type: z.union([z.string(), index]),
				type_id: index.max(4294967295),
				location: range$4,
				owner_location: range$4,
				owner_bytes_base64: base64,
				owner_display: z.string().nullable(),
				descriptor_location: range$4,
				descriptor_bytes_base64: base64
			})),
			note_padding: z.array(z.strictObject({
				segment_index: index,
				location: range$4,
				bytes_base64: base64
			})),
			threads: z.array(z.strictObject({
				note_index: index,
				historical_pid: signed32,
				recorded_current_signal: z.int().min(-32768).max(32767),
				registers: z.array(z.strictObject({
					name: z.string().min(1),
					value: hex$1,
					location: range$4
				}))
			})),
			signals: z.array(z.strictObject({
				note_index: index,
				number: signed32,
				code: signed32,
				errno: signed32,
				fault_address: hex$1.nullable(),
				fault_address_meaning: z.enum(["recorded-sigsegv-address", "unknown"]),
				thread_association: z.literal("unknown")
			})),
			debugger: recordedCrashDebuggerSchema,
			note_interpretation_completeness: z.literal("unknown"),
			decoder_diagnostics: diagnostics,
			diagnostics,
			limitations: z.array(z.string())
		});
		recordedCrashPayloadSchema = recordedCrashObjectSchema.omit({
			artifact: true,
			diagnostics: true,
			debugger: true,
			decoder_diagnostics: true
		});
		recordedCrashSchema = recordedCrashObjectSchema.superRefine((value, context) => {
			const fail = (message) => context.addIssue({
				code: "custom",
				message
			});
			const within = (item, start = 0n, end = BigInt(value.artifact.bytes)) => {
				const offset = BigInt(item.offset);
				const bytes = BigInt(item.bytes);
				return offset >= start && offset <= end && bytes <= end - offset;
			};
			for (const issue of recordedNoteCoverageIssues(value.segments, value.notes, value.note_padding)) fail(issue);
			for (const [position, segment] of value.segments.entries()) {
				if (typeof segment.type === "number" && segment.type !== segment.type_id) fail("Numeric segment type differs from its source identity.");
				if (position !== segment.index || !within(segment.header_location)) fail("Invalid original segment identity or header range.");
				if (segment.file_backing === "file" && !within({
					offset: segment.offset,
					bytes: segment.file_size
				})) fail("Recorded segment exceeds artifact bytes.");
				if (segment.type_id === 1 && BigInt(segment.file_size) > BigInt(segment.memory_size)) fail("Recorded PT_LOAD file size exceeds memory size.");
			}
			for (const [position, note] of value.notes.entries()) {
				const segment = value.segments[note.segment_index];
				if (position !== note.index || segment?.type_id !== 4) {
					fail("Invalid original note identity or segment reference.");
					continue;
				}
				const ownerBytes = Buffer.from(note.owner_bytes_base64, "base64");
				const terminator = ownerBytes.indexOf(0);
				const ownerDisplay = ownerBytes.length === 0 ? null : ownerBytes.subarray(0, terminator).toString("utf8");
				if (ownerBytes.length > 0 && terminator < 0 || note.owner_display !== ownerDisplay) fail("Note owner display differs from its retained bytes.");
				if (typeof note.type === "number" && note.type !== note.type_id) fail("Numeric note type differs from its source identity.");
				if (note.owner_bytes_base64 !== LINUX_CORE_OWNER_BASE64 && note.type !== note.type_id) fail("Uninterpreted note owners must retain their numeric type identity.");
				if (BigInt(ownerBytes.length) !== BigInt(note.owner_location.bytes) || BigInt(Buffer.byteLength(note.descriptor_bytes_base64, "base64")) !== BigInt(note.descriptor_location.bytes)) fail("Raw note lengths differ from their source ranges.");
				const start = BigInt(segment.offset);
				const end = start + BigInt(segment.file_size);
				if (!within(note.location, start, end) || !within(note.owner_location, BigInt(note.location.offset), BigInt(note.location.offset) + BigInt(note.location.bytes)) || !within(note.descriptor_location, BigInt(note.location.offset), BigInt(note.location.offset) + BigInt(note.location.bytes))) fail("Note source ranges exceed their recorded segment.");
			}
			for (const padding of value.note_padding) {
				const segment = value.segments[padding.segment_index];
				if (segment?.type_id !== 4 || !within(padding.location, BigInt(segment.offset), BigInt(segment.offset) + BigInt(segment.file_size))) fail("Invalid recorded note padding range.");
			}
			for (const [kind, rows] of [[1, value.threads], [1397311305, value.signals]]) {
				const matchingNotes = value.notes.filter((note) => isLinuxCoreNote(note, kind));
				if (rows.length !== matchingNotes.length || new Set(rows.map(({ note_index }) => note_index)).size !== rows.length) fail("Each supported raw note requires exactly one corresponding interpretation.");
			}
			const profile = RECORDED_LINUX_CORE_PROFILES[value.architecture];
			const profileRegisters = recordedCoreRegisterSets[value.architecture];
			for (const thread of value.threads) {
				const note = value.notes[thread.note_index];
				if (note === undefined || !isLinuxCoreNote(note, 1)) {
					fail("Thread references a different note kind.");
					continue;
				}
				if (thread.registers.length !== profile.registers.length || !thread.registers.every(({ name }) => profileRegisters.has(name)) || new Set(thread.registers.map(({ name }) => name)).size !== thread.registers.length) fail("Each recorded thread requires every supported register exactly once.");
				for (const register of thread.registers) if (BigInt(register.location.bytes) !== BigInt(profile.registerBytes) || !within(register.location, BigInt(note.descriptor_location.offset), BigInt(note.descriptor_location.offset) + BigInt(note.descriptor_location.bytes))) fail("Register source exceeds its descriptor.");
			}
			for (const signal of value.signals) {
				if (!isLinuxCoreNote(value.notes[signal.note_index], 1397311305)) fail("Signal references a different note kind.");
				const known = signal.number === 11 && (signal.code === 1 || signal.code === 2);
				if (known !== (signal.fault_address !== null) || signal.fault_address !== null !== (signal.fault_address_meaning === "recorded-sigsegv-address")) fail("Signal union meaning does not match recorded SIGSEGV code.");
			}
			if (value.debugger.status === "available") for (const map of value.debugger.maps) {
				if (BigInt(map.end) < BigInt(map.start)) fail("Debugger mapping end precedes its start.");
				if (map.permissions !== null && (map.permissions.read !== Boolean(map.reported_flags & 4) || map.permissions.write !== Boolean(map.reported_flags & 2) || map.permissions.execute !== Boolean(map.reported_flags & 1))) fail("Mapping permissions differ from reported flags.");
				if ((map.reported_flags === 0 || map.reported_flags > 7) !== (map.permissions === null)) fail("Unreported or unfamiliar map flags require unknown permissions.");
			}
		});
	})))();
}

//#endregion
//#region dist/domain/native/peCertificates.js
var uint$4, range$3, MAX_INSPECT_PE_CERTIFICATE_FILE_BYTES, MAX_INSPECT_PE_CERTIFICATE_ENTRIES, PE_CERTIFICATE_TYPES, peCertificateTypeName, inspectPeCertificatesInputSchema, distinguishedNameSchema, x509CertificateSchema, signerInfoSchema, pkcs7Schema, certificateEntrySchema, peCertificatesSchema;
function init_peCertificates() {
	return (init_peCertificates = __esmMin((() => {
		init_digests();
		init_localPath();
		uint$4 = z.number().int().min(0).max(4294967295);
		range$3 = z.strictObject({
			offset: uint$4,
			bytes: uint$4
		});
		MAX_INSPECT_PE_CERTIFICATE_FILE_BYTES = 536870912;
		MAX_INSPECT_PE_CERTIFICATE_ENTRIES = 64;
		PE_CERTIFICATE_TYPES = [
			"x509",
			"pkcs7",
			"reserved",
			"ts_stack_signed",
			"unknown"
		];
		peCertificateTypeName = (type) => {
			switch (type) {
				case 1: return "x509";
				case 2: return "pkcs7";
				case 3: return "reserved";
				case 4: return "ts_stack_signed";
				default: return "unknown";
			}
		};
		inspectPeCertificatesInputSchema = z.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute filesystem path to a PE image"),
			max_file_bytes: z.number().int().min(64).max(MAX_INSPECT_PE_CERTIFICATE_FILE_BYTES).default(67108864).describe("Maximum stable artifact bytes to read (default 64 MiB)"),
			max_entries: z.number().int().min(1).max(64).default(8).describe("Maximum WIN_CERTIFICATE entries to examine; exceeding the budget fails without partial success")
		});
		distinguishedNameSchema = z.strictObject({
			text: z.string(),
			attributes: z.array(z.strictObject({
				oid: z.string(),
				oid_name: z.string().nullable(),
				value: z.string()
			}))
		});
		x509CertificateSchema = z.strictObject({
			location: range$3,
			der_sha256: digestSchema,
			serial_hex: z.string().regex(/^[0-9a-f]*$/),
			issuer: distinguishedNameSchema,
			subject: distinguishedNameSchema,
			not_before: z.string(),
			not_after: z.string(),
			signature_algorithm_oid: z.string(),
			signature_algorithm_name: z.string().nullable()
		});
		signerInfoSchema = z.strictObject({
			digest_algorithm_oid: z.string(),
			digest_algorithm_name: z.string().nullable(),
			signature_algorithm_oid: z.string(),
			signature_algorithm_name: z.string().nullable(),
			issuer: distinguishedNameSchema.nullable(),
			serial_hex: z.string().regex(/^[0-9a-f]*$/).nullable(),
			subject_key_identifier_hex: z.string().regex(/^[0-9a-f]*$/).nullable(),
			authenticated_attributes: z.boolean(),
			unsigned_attribute_oids: z.array(z.string()).nullable().optional()
		});
		pkcs7Schema = z.strictObject({
			content_type_oid: z.string(),
			content_type_name: z.string().nullable(),
			digest_algorithm_oids: z.array(z.string()),
			certificates: z.array(x509CertificateSchema),
			signers: z.array(signerInfoSchema)
		});
		certificateEntrySchema = z.strictObject({
			index: uint$4,
			location: range$3,
			length: uint$4,
			revision: uint$4,
			certificate_type: uint$4,
			certificate_type_name: z.enum(PE_CERTIFICATE_TYPES),
			payload: z.strictObject({
				location: range$3,
				bytes: uint$4,
				sha256: digestSchema
			}),
			pkcs7: pkcs7Schema.nullable()
		});
		peCertificatesSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: digestSchema,
				bytes: uint$4
			}),
			format: z.enum(["pe32", "pe32-plus"]),
			machine: uint$4,
			table: z.strictObject({
				location: range$3,
				data_directory_location: range$3
			}).nullable(),
			entries: z.array(certificateEntrySchema),
			coverage: z.strictObject({
				status: z.enum(["complete", "partial"]),
				examined_entries: uint$4,
				certificates: uint$4
			}),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/native/peImports.js
var uint$3, range$2, md5Schema, MAX_INSPECT_PE_IMPORT_FILE_BYTES, MAX_INSPECT_PE_IMPORT_DLLS, MAX_INSPECT_PE_IMPORT_FUNCTIONS, MAX_INSPECT_PE_IMPORT_RETAINED_TEXT_BYTES, inspectPeImportsInputSchema, peImportFunctionSchema, peImportDllSchema, peDelayImportDllSchema, directorySchema, peImportIssueSchema, coverageSchema$1, imphashSchema, peImportsSchema;
function init_peImports() {
	return (init_peImports = __esmMin((() => {
		init_digests();
		init_localPath();
		uint$3 = z.number().int().min(0).max(4294967295);
		range$2 = z.strictObject({
			offset: uint$3,
			bytes: uint$3
		});
		md5Schema = z.string().regex(/^[a-f0-9]{32}$/u);
		MAX_INSPECT_PE_IMPORT_FILE_BYTES = 536870912;
		MAX_INSPECT_PE_IMPORT_DLLS = 4096;
		MAX_INSPECT_PE_IMPORT_FUNCTIONS = 262144;
		MAX_INSPECT_PE_IMPORT_RETAINED_TEXT_BYTES = 16 * 1024 * 1024;
		inspectPeImportsInputSchema = z.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute filesystem path to a PE image"),
			max_file_bytes: z.number().int().min(64).max(MAX_INSPECT_PE_IMPORT_FILE_BYTES).default(67108864).describe("Maximum stable artifact bytes to read (default 64 MiB)"),
			max_dlls: z.number().int().min(1).max(MAX_INSPECT_PE_IMPORT_DLLS).default(256).describe("Maximum import and delay-load descriptors to examine; exceeding the budget fails without partial success"),
			max_functions: z.number().int().min(1).max(MAX_INSPECT_PE_IMPORT_FUNCTIONS).default(8192).describe("Maximum imported functions to examine across every table; exceeding the budget fails without partial success")
		});
		peImportFunctionSchema = z.strictObject({
			hint: uint$3.nullable(),
			name: z.string().min(1).nullable(),
			ordinal: z.number().int().min(0).max(65535).nullable(),
			ilt_rva: uint$3.nullable(),
			iat_rva: uint$3,
			thunk_hex: z.string().regex(/^[0-9a-f]+$/u)
		});
		peImportDllSchema = z.strictObject({
			index: uint$3,
			name: z.string().min(1).nullable(),
			name_rva: uint$3,
			original_first_thunk_rva: uint$3,
			first_thunk_rva: uint$3,
			time_date_stamp: uint$3,
			forwarder_chain: uint$3,
			location: range$2,
			functions: z.array(peImportFunctionSchema)
		});
		peDelayImportDllSchema = z.strictObject({
			index: uint$3,
			name: z.string().min(1).nullable(),
			name_rva: uint$3,
			attributes: uint$3,
			import_address_table_rva: uint$3,
			import_name_table_rva: uint$3,
			bound_import_rva: uint$3,
			unload_information_table_rva: uint$3,
			module_handle_rva: uint$3,
			time_date_stamp: uint$3,
			location: range$2,
			functions: z.array(peImportFunctionSchema)
		});
		directorySchema = z.strictObject({
			rva: uint$3,
			size: uint$3,
			locations: z.array(range$2)
		}).nullable();
		peImportIssueSchema = z.strictObject({
			code: z.enum([
				"malformed_entry",
				"descriptor_unreadable",
				"name_unreadable",
				"thunk_unreadable",
				"unsupported_form"
			]),
			location: z.string().min(1).nullable(),
			message: z.string().min(1)
		});
		coverageSchema$1 = z.strictObject({
			status: z.enum(["complete", "partial"]),
			reason: z.string().min(1).nullable(),
			examined_dlls: uint$3,
			imports: uint$3,
			delay_imports: uint$3
		});
		imphashSchema = z.strictObject({
			algorithm: z.literal("pefile"),
			md5: md5Schema.nullable(),
			reason: z.string().min(1).nullable()
		});
		peImportsSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: digestSchema,
				bytes: uint$3
			}),
			format: z.enum(["pe32", "pe32-plus"]),
			machine: uint$3,
			bits: z.union([z.literal(32), z.literal(64)]),
			architecture: z.string().min(1),
			import_directory: directorySchema,
			delay_import_directory: directorySchema,
			imports: z.array(peImportDllSchema),
			delay_imports: z.array(peDelayImportDllSchema),
			imphash: imphashSchema,
			coverage: coverageSchema$1,
			issues: z.array(peImportIssueSchema),
			limitations: z.array(z.string().min(1))
		});
	})))();
}

//#endregion
//#region dist/domain/native/elfNotes.js
var uint$2, range$1, MAX_INSPECT_ELF_NOTE_FILE_BYTES, MAX_INSPECT_ELF_NOTE_ENTRIES, ELF_NOTE_TYPE_NAMES, ELF_OBJECT_TYPE_NAMES, elfObjectTypeName, gnuNoteTypeName, inspectElfNotesInputSchema, gnuAbiTagSchema, noteEntrySchema, elfNotesSchema;
function init_elfNotes() {
	return (init_elfNotes = __esmMin((() => {
		init_digests();
		init_localPath();
		uint$2 = z.number().int().min(0).max(4294967295);
		range$1 = z.strictObject({
			offset: uint$2,
			bytes: uint$2
		});
		MAX_INSPECT_ELF_NOTE_FILE_BYTES = 536870912;
		MAX_INSPECT_ELF_NOTE_ENTRIES = 256;
		ELF_NOTE_TYPE_NAMES = [
			"gnu_abi_tag",
			"gnu_hwcap",
			"gnu_build_id",
			"gnu_gold_version",
			"gnu_property",
			"unknown"
		];
		ELF_OBJECT_TYPE_NAMES = [
			"relocatable",
			"executable",
			"shared",
			"core",
			"unknown"
		];
		elfObjectTypeName = (type) => {
			switch (type) {
				case 1: return "relocatable";
				case 2: return "executable";
				case 3: return "shared";
				case 4: return "core";
				default: return "unknown";
			}
		};
		gnuNoteTypeName = (type) => {
			switch (type) {
				case 1: return "gnu_abi_tag";
				case 2: return "gnu_hwcap";
				case 3: return "gnu_build_id";
				case 4: return "gnu_gold_version";
				case 5: return "gnu_property";
				default: return "unknown";
			}
		};
		inspectElfNotesInputSchema = z.strictObject({
			path: localPathStringSchema.describe("Absolute filesystem path to an ELF image"),
			max_file_bytes: z.number().int().min(64).max(MAX_INSPECT_ELF_NOTE_FILE_BYTES).default(67108864).describe("Maximum stable artifact bytes to read (default 64 MiB)"),
			max_entries: z.number().int().min(1).max(256).default(32).describe("Maximum note entries to examine across every table; exceeding the budget fails without partial success")
		});
		gnuAbiTagSchema = z.strictObject({
			os: uint$2,
			os_name: z.string().nullable(),
			major: uint$2,
			minor: uint$2,
			subminor: uint$2
		});
		noteEntrySchema = z.strictObject({
			index: uint$2,
			table_kind: z.enum(["program", "section"]),
			table_index: uint$2,
			location: range$1,
			namesz: uint$2,
			descsz: uint$2,
			type: uint$2,
			type_name: z.enum(ELF_NOTE_TYPE_NAMES),
			owner: z.string(),
			owner_bytes_hex: z.string().regex(/^[0-9a-f]*$/),
			descriptor: z.strictObject({
				location: range$1,
				bytes: uint$2,
				sha256: digestSchema,
				hex: z.string().regex(/^[0-9a-f]*$/).nullable()
			}),
			gnu: z.strictObject({
				build_id_hex: z.string().regex(/^[0-9a-f]*$/).nullable(),
				abi_tag: gnuAbiTagSchema.nullable(),
				gold_version: z.string().nullable()
			}).nullable()
		});
		elfNotesSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: digestSchema,
				bytes: uint$2
			}),
			format: z.enum(["elf32", "elf64"]),
			byte_order: z.enum(["little", "big"]),
			machine: uint$2,
			type: uint$2,
			type_name: z.enum(ELF_OBJECT_TYPE_NAMES),
			tables: z.array(z.strictObject({
				kind: z.enum(["program", "section"]),
				index: uint$2,
				name: z.string().nullable(),
				location: range$1,
				alignment: uint$2
			})),
			entries: z.array(noteEntrySchema),
			coverage: z.strictObject({
				status: z.literal("complete"),
				examined_tables: uint$2,
				examined_entries: uint$2
			}),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/native/appleIps.js
var uint$1, recordedIntegerSchema, MAX_INSPECT_APPLE_IPS_FILE_BYTES, MAX_INSPECT_APPLE_IPS_THREADS, MAX_INSPECT_APPLE_IPS_FRAMES, MAX_INSPECT_APPLE_IPS_IMAGES, MAX_INSPECT_APPLE_IPS_REGISTERS, DEFAULT_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES, MAX_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES, APPLE_IPS_IMAGE_SOURCES, APPLE_IPS_IMAGE_SOURCE_MEANING, inspectAppleIpsInputSchema, uuidSchema, metadataSchema, exceptionSchema, terminationSchema, registerSchema, frameSchema, threadSchema, imageSchema, classificationMatchSchema, typeMismatchSchema, coverageSchema, osVersionSchema, appleIpsSchema, appleIpsIntegerTextBytes, appleIpsReportIntegerTextBytes;
function init_appleIps() {
	return (init_appleIps = __esmMin((() => {
		init_digests();
		init_localPath();
		uint$1 = z.number().int().min(0).max(4294967295);
		recordedIntegerSchema = z.strictObject({
			decimal: z.string().regex(/^-?(?:0|[1-9][0-9]*)$/u),
			hex: z.string().regex(/^0x[0-9a-f]+$/u).nullable()
		});
		MAX_INSPECT_APPLE_IPS_FILE_BYTES = 16777216;
		MAX_INSPECT_APPLE_IPS_THREADS = 4096;
		MAX_INSPECT_APPLE_IPS_FRAMES = 65536;
		MAX_INSPECT_APPLE_IPS_IMAGES = 4096;
		MAX_INSPECT_APPLE_IPS_REGISTERS = 262144;
		DEFAULT_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES = 8 * 1024 * 1024;
		MAX_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES = 64 * 1024 * 1024;
		APPLE_IPS_IMAGE_SOURCES = [
			"P",
			"S",
			"C",
			"K",
			"U",
			"T",
			"A"
		];
		APPLE_IPS_IMAGE_SOURCE_MEANING = {
			P: "process",
			S: "shared cache",
			C: "shared cache library",
			K: "kernel",
			U: "kernel cache",
			T: "kernel text exec",
			A: "absolute"
		};
		inspectAppleIpsInputSchema = z.strictObject({
			path: localPathStringSchema.describe("Absolute filesystem path to an Apple .ips crash report"),
			max_file_bytes: z.number().int().min(2).max(MAX_INSPECT_APPLE_IPS_FILE_BYTES).default(1048576).describe("Maximum stable artifact bytes to read (default 1 MiB)"),
			max_threads: z.number().int().min(1).max(MAX_INSPECT_APPLE_IPS_THREADS).default(256).describe("Maximum threads to examine; exceeding the budget fails without partial success"),
			max_frames: z.number().int().min(1).max(MAX_INSPECT_APPLE_IPS_FRAMES).default(8192).describe("Maximum frames across every thread; exceeding the budget fails without partial success"),
			max_images: z.number().int().min(1).max(MAX_INSPECT_APPLE_IPS_IMAGES).default(1024).describe("Maximum usedImages rows to examine; exceeding the budget fails without partial success"),
			max_registers: z.number().int().min(1).max(MAX_INSPECT_APPLE_IPS_REGISTERS).default(16384).describe("Maximum threadState register slots across every thread; exceeding the budget fails without partial success"),
			max_integer_text_bytes: z.number().int().min(1).max(MAX_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES).default(DEFAULT_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES).describe("Conservative UTF-16 byte allowance for all retained decimal/hex integer text, including derived addresses (default 8 MiB, maximum 64 MiB); checked before conversion and allocation")
		});
		uuidSchema = z.string().regex(/^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/u);
		metadataSchema = z.strictObject({
			bug_type: z.literal("309"),
			timestamp: z.string().nullable(),
			os_version: z.string().nullable(),
			bundle_id: z.string().nullable(),
			incident_id: z.string().nullable(),
			name: z.string().nullable(),
			build_version: z.string().nullable(),
			platform: recordedIntegerSchema.nullable(),
			unlisted_keys: z.array(z.string())
		});
		exceptionSchema = z.strictObject({
			type: z.string().nullable(),
			signal: z.string().nullable(),
			subtype: z.string().nullable(),
			codes: z.string().nullable(),
			message: z.string().nullable(),
			unlisted_keys: z.array(z.string())
		}).nullable();
		terminationSchema = z.strictObject({
			namespace: z.string().nullable(),
			code: recordedIntegerSchema.nullable(),
			indicator: z.string().nullable(),
			flags: recordedIntegerSchema.nullable(),
			by_pid: recordedIntegerSchema.nullable(),
			by_proc: z.string().nullable(),
			reasons: z.array(z.string()).nullable(),
			unlisted_keys: z.array(z.string())
		}).nullable();
		registerSchema = z.strictObject({
			name: z.string(),
			value: recordedIntegerSchema,
			description: z.string().nullable()
		});
		frameSchema = z.strictObject({
			thread_index: uint$1,
			frame_index: uint$1,
			image_index: uint$1.nullable().describe("Recorded index into images; image metadata and its uncertainty belong to that row."),
			image_offset: recordedIntegerSchema.nullable(),
			runtime_address: recordedIntegerSchema.nullable(),
			role: z.enum([
				"faulting_instruction",
				"current_instruction",
				"return_address",
				"unknown"
			]),
			inline: z.boolean().nullable(),
			recorded_symbol: z.string().nullable(),
			symbol_location: recordedIntegerSchema.nullable().describe("Recorded byte offset of the address from the start of recorded_symbol.")
		});
		threadSchema = z.strictObject({
			index: uint$1,
			id: recordedIntegerSchema.nullable(),
			triggered: z.boolean().nullable(),
			name: z.string().nullable(),
			queue: z.string().nullable(),
			frames: z.array(frameSchema),
			state_flavor: z.string().nullable(),
			registers: z.array(registerSchema)
		});
		imageSchema = z.strictObject({
			index: uint$1,
			source: z.string().nullable(),
			source_meaning: z.string().min(1).nullable(),
			arch: z.string().nullable(),
			base: recordedIntegerSchema.nullable(),
			size: recordedIntegerSchema.nullable(),
			uuid: uuidSchema.nullable(),
			uuid_unknown: z.boolean(),
			name: z.string().nullable(),
			path: z.string().nullable()
		});
		classificationMatchSchema = z.strictObject({
			rule: z.enum([
				"watchdog",
				"dead10cc",
				"thermal",
				"guarded_file_descriptor",
				"guarded_mach_port",
				"possible_pointer_authentication_failure",
				"dyld_missing_library"
			]),
			fields: z.array(z.strictObject({
				name: z.string().min(1),
				value: z.string().min(1)
			}))
		});
		typeMismatchSchema = z.strictObject({
			path: z.string().min(1),
			expected: z.string().min(1),
			observed: z.string().min(1),
			recorded_value: z.string().exactOptional().describe("Exact source spelling when a string fails its documented format"),
			recorded_integer: z.string().regex(/^-?(?:0|[1-9][0-9]*)$/u).exactOptional().describe("Exact decimal literal of a rejected integer lookup; charged to the integer text allowance")
		});
		coverageSchema = z.strictObject({
			status: z.enum(["complete", "partial"]),
			reason: z.string().min(1).nullable(),
			threads: uint$1,
			frames: uint$1,
			images: uint$1,
			registers: uint$1,
			type_mismatches: z.array(typeMismatchSchema)
		});
		osVersionSchema = z.discriminatedUnion("form", [z.strictObject({
			form: z.literal("text"),
			text: z.string()
		}), z.strictObject({
			form: z.literal("structured"),
			train: z.string().nullable(),
			build: z.string().nullable(),
			release_type: z.string().nullable(),
			is_embedded: z.boolean().nullable(),
			unlisted_keys: z.array(z.string())
		})]).nullable();
		appleIpsSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: digestSchema,
				bytes: uint$1
			}),
			metadata: metadataSchema,
			process: z.strictObject({
				name: z.string().nullable(),
				path: z.string().nullable(),
				pid: recordedIntegerSchema.nullable(),
				parent: z.string().nullable(),
				parent_pid: recordedIntegerSchema.nullable(),
				cpu_type: z.string().nullable(),
				translated: z.boolean().nullable(),
				os_version: osVersionSchema
			}),
			exception: exceptionSchema,
			termination: terminationSchema,
			faulting_thread: uint$1.nullable(),
			threads: z.array(threadSchema),
			images: z.array(imageSchema),
			classification: z.discriminatedUnion("status", [z.strictObject({
				status: z.literal("classified"),
				matches: z.array(classificationMatchSchema).min(1)
			}), z.strictObject({
				status: z.literal("unclassified"),
				matches: z.array(classificationMatchSchema).max(0)
			})]),
			coverage: coverageSchema,
			unlisted_body_keys: z.array(z.string()),
			limitations: z.array(z.string().min(1))
		});
		appleIpsIntegerTextBytes = (value) => value === null ? 0 : 2 * (value.decimal.length + (value.hex?.length ?? 0));
		appleIpsReportIntegerTextBytes = (report) => {
			let bytes = appleIpsIntegerTextBytes(report.metadata.platform) + appleIpsIntegerTextBytes(report.process.pid) + appleIpsIntegerTextBytes(report.process.parent_pid) + appleIpsIntegerTextBytes(report.termination?.code ?? null) + appleIpsIntegerTextBytes(report.termination?.flags ?? null) + appleIpsIntegerTextBytes(report.termination?.by_pid ?? null);
			for (const image of report.images) bytes += appleIpsIntegerTextBytes(image.base) + appleIpsIntegerTextBytes(image.size);
			for (const thread of report.threads) {
				bytes += appleIpsIntegerTextBytes(thread.id);
				for (const register of thread.registers) bytes += appleIpsIntegerTextBytes(register.value);
				for (const frame of thread.frames) bytes += appleIpsIntegerTextBytes(frame.image_offset) + appleIpsIntegerTextBytes(frame.runtime_address) + appleIpsIntegerTextBytes(frame.symbol_location);
			}
			for (const mismatch of report.coverage.type_mismatches) bytes += 2 * (mismatch.recorded_integer?.length ?? 0);
			return bytes;
		};
	})))();
}

//#endregion
//#region dist/domain/native/kernelModule.js
var uint, uint8, range, hex, MAX_INSPECT_KERNEL_MODULE_FILE_BYTES, MAX_INSPECT_KERNEL_MODULE_ENTRIES, MAX_KERNEL_MODULE_KEY_BYTES, MAX_KERNEL_MODULE_VALUE_BYTES, MAX_KERNEL_MODULE_SECTION_NAME_BYTES, MAX_KERNEL_MODULE_RAW_BYTES, KERNEL_MODULE_VERSION_ENTRY_BYTES, MODULE_SIGNATURE_INFO_BYTES, MODULE_SIGNATURE_MAGIC, MODULE_SIGNATURE_PKCS7_ID_TYPE, KERNEL_MODULE_APPLICABILITY, KERNEL_MODULE_MODINFO_ENTRY_REASONS, KERNEL_MODULE_MODINFO_SECTION_REASONS, KERNEL_MODULE_VERSION_ENTRY_REASONS, KERNEL_MODULE_VERSION_SECTION_REASONS, KERNEL_MODULE_KSYMTAB_SECTION_REASONS, KERNEL_MODULE_SIGNATURE_REASONS, KERNEL_MODULE_VERSION_LAYOUTS, sectionStatus, entryStatus, modinfoEntrySchema, modinfoSchema, versionEntrySchema, versionsSchema, thisModuleSchema, sizedSectionSchema, ksymtabSchema, signatureInfoSchema, signatureSchema, inspectKernelModuleInputSchema, kernelModuleSchema;
function init_kernelModule() {
	return (init_kernelModule = __esmMin((() => {
		init_digests();
		init_fixedTupleSchema();
		init_localPath();
		init_elfNotes();
		uint = z.number().int().min(0).max(4294967295);
		uint8 = z.number().int().min(0).max(255);
		range = z.strictObject({
			offset: uint,
			bytes: uint
		});
		hex = z.string().regex(/^[0-9a-f]*$/u);
		MAX_INSPECT_KERNEL_MODULE_FILE_BYTES = 536870912;
		MAX_INSPECT_KERNEL_MODULE_ENTRIES = 65536;
		MAX_KERNEL_MODULE_KEY_BYTES = 256;
		MAX_KERNEL_MODULE_VALUE_BYTES = 4096;
		MAX_KERNEL_MODULE_SECTION_NAME_BYTES = 256;
		MAX_KERNEL_MODULE_RAW_BYTES = 4096;
		KERNEL_MODULE_VERSION_ENTRY_BYTES = 64;
		MODULE_SIGNATURE_INFO_BYTES = 12;
		MODULE_SIGNATURE_MAGIC = "~Module signature appended~\n";
		MODULE_SIGNATURE_PKCS7_ID_TYPE = 2;
		KERNEL_MODULE_APPLICABILITY = [
			"applicable",
			"not_applicable",
			"unsupported"
		];
		KERNEL_MODULE_MODINFO_ENTRY_REASONS = [
			"unterminated_modinfo_entry",
			"modinfo_missing_separator",
			"modinfo_empty_key",
			"modinfo_field_exceeds_limit"
		];
		KERNEL_MODULE_MODINFO_SECTION_REASONS = ["modinfo_section_compressed", "modinfo_section_not_file_backed"];
		KERNEL_MODULE_VERSION_ENTRY_REASONS = ["version_name_unterminated"];
		KERNEL_MODULE_VERSION_SECTION_REASONS = [
			"versions_size_not_multiple",
			"versions_section_compressed",
			"versions_section_not_file_backed"
		];
		KERNEL_MODULE_KSYMTAB_SECTION_REASONS = ["ksymtab_name_exceeds_limit"];
		KERNEL_MODULE_SIGNATURE_REASONS = [
			"signature_trailer_truncated",
			"signature_length_inconsistent",
			"signature_parameters_nonzero",
			"signature_id_type_not_pkcs7"
		];
		KERNEL_MODULE_VERSION_LAYOUTS = ["elf32_unsigned_long_name60", "elf64_unsigned_long_name56"];
		sectionStatus = z.enum([
			"present",
			"absent",
			"unknown",
			"malformed",
			"unsupported"
		]);
		entryStatus = z.enum(["observed", "malformed"]);
		modinfoEntrySchema = z.strictObject({
			index: uint,
			location: range,
			key: z.string().nullable(),
			value: z.string().nullable(),
			raw_sha256: digestSchema,
			raw_hex: hex.nullable(),
			status: entryStatus,
			reason: z.enum(KERNEL_MODULE_MODINFO_ENTRY_REASONS).nullable()
		});
		modinfoSchema = z.strictObject({
			status: sectionStatus,
			location: range.nullable(),
			sha256: digestSchema.nullable(),
			entries: z.array(modinfoEntrySchema),
			reason: z.enum(KERNEL_MODULE_MODINFO_SECTION_REASONS).nullable()
		});
		versionEntrySchema = z.strictObject({
			index: uint,
			location: range,
			crc_hex: z.string().regex(/^(?:[0-9a-f]{8}|[0-9a-f]{16})$/u),
			name: z.string().nullable(),
			status: entryStatus,
			reason: z.enum(KERNEL_MODULE_VERSION_ENTRY_REASONS).nullable()
		});
		versionsSchema = z.strictObject({
			status: sectionStatus,
			layout: z.enum(KERNEL_MODULE_VERSION_LAYOUTS).nullable(),
			entry_bytes: z.literal(64).nullable(),
			location: range.nullable(),
			sha256: digestSchema.nullable(),
			entries: z.array(versionEntrySchema),
			reason: z.enum(KERNEL_MODULE_VERSION_SECTION_REASONS).nullable()
		});
		thisModuleSchema = z.strictObject({
			status: z.enum([
				"present",
				"absent",
				"unknown",
				"unsupported"
			]),
			location: range.nullable(),
			/** `struct module` changes with the kernel version and is not decoded. */
			layout: z.literal("unknown")
		});
		sizedSectionSchema = z.strictObject({
			status: z.enum([
				"present",
				"absent",
				"unknown"
			]),
			location: range.nullable(),
			/** Observed file-backed size. Null when the section is not file-backed. */
			bytes: uint.nullable(),
			compressed: z.boolean().nullable()
		});
		ksymtabSchema = z.strictObject({
			status: z.enum(["observed", "unknown"]),
			sections: z.array(z.strictObject({
				name: z.string().min(1).max(256).nullable(),
				location: range,
				compressed: z.boolean(),
				reason: z.enum(KERNEL_MODULE_KSYMTAB_SECTION_REASONS).nullable()
			}))
		});
		signatureInfoSchema = z.strictObject({
			location: range,
			algo: uint8,
			hash: uint8,
			id_type: uint8,
			signer_len: uint8,
			key_id_len: uint8,
			pad: fixedTupleSchema([
				uint8,
				uint8,
				uint8
			]),
			sig_len: uint
		});
		signatureSchema = z.strictObject({
			status: z.enum([
				"absent",
				"present",
				"malformed",
				"unsupported"
			]),
			magic: range.nullable(),
			info: signatureInfoSchema.nullable(),
			pkcs7: z.strictObject({
				location: range,
				sha256: digestSchema
			}).nullable(),
			reason: z.enum(KERNEL_MODULE_SIGNATURE_REASONS).nullable()
		});
		inspectKernelModuleInputSchema = z.strictObject({
			path: localPathStringSchema.describe("Absolute filesystem path to an ELF kernel module or a compressed .ko container"),
			max_file_bytes: z.number().int().min(64).max(MAX_INSPECT_KERNEL_MODULE_FILE_BYTES).default(67108864).describe("Maximum stable artifact bytes to read (default 64 MiB)"),
			max_entries: z.number().int().min(1).max(MAX_INSPECT_KERNEL_MODULE_ENTRIES).default(8192).describe("Maximum .modinfo and __versions entries plus file-backed __ksymtab* sections to examine; exceeding the budget fails without partial success")
		});
		kernelModuleSchema = z.strictObject({
			artifact: z.strictObject({
				path: z.string().min(1),
				sha256: digestSchema,
				bytes: uint
			}),
			format: z.enum(["elf32", "elf64"]).nullable(),
			byte_order: z.enum(["little", "big"]).nullable(),
			machine: uint.nullable(),
			type: uint.nullable(),
			type_name: z.enum(ELF_OBJECT_TYPE_NAMES).nullable(),
			applicability: z.enum(KERNEL_MODULE_APPLICABILITY),
			compression: z.strictObject({
				codec: z.enum([
					"gzip",
					"xz",
					"zstd"
				]),
				status: z.literal("unsupported")
			}).nullable(),
			next_probe: z.strictObject({
				operation: z.literal("external_decompression").describe("External decompression with a codec utility, not a REA tool"),
				rationale: z.string().min(1)
			}).nullable(),
			modinfo: modinfoSchema.nullable(),
			versions: versionsSchema.nullable(),
			this_module: thisModuleSchema.nullable(),
			ksymtab: ksymtabSchema.nullable(),
			init_text: sizedSectionSchema.nullable(),
			exit_text: sizedSectionSchema.nullable(),
			signature: signatureSchema.nullable(),
			coverage: z.strictObject({
				status: z.enum([
					"complete",
					"not_applicable",
					"unsupported"
				]),
				examined_entries: uint
			}),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/fridaRemoteAddress.js
var isValidFridaRemoteAddress;
function init_fridaRemoteAddress() {
	return (init_fridaRemoteAddress = __esmMin((() => {
		isValidFridaRemoteAddress = (address) => {
			if (address.length === 0 || address.length > 2048) return false;
			if (/[?@#\s\u0000-\u001f\u007f/]/u.test(address)) return false;
			if (address.endsWith(":")) return false;
			try {
				const parsed = new URL(`tcp://${address}`);
				const port = parsed.port === "" ? undefined : Number(parsed.port);
				return parsed.hostname.length > 0 && (port === undefined || port > 0 && port <= 65535) && parsed.username.length === 0 && parsed.password.length === 0 && (parsed.pathname === "" || parsed.pathname === "/") && parsed.search.length === 0 && parsed.hash.length === 0;
			} catch {
				return false;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/fridaDiscovery.js
var fridaDeviceListSchema, fridaProcessListSchema;
function init_fridaDiscovery() {
	return (init_fridaDiscovery = __esmMin((() => {
		fridaDeviceListSchema = z.strictObject({
			devices: z.array(z.strictObject({
				device_id: z.string(),
				name: z.string(),
				type: z.string()
			})),
			cleanup_error: z.string().nullable()
		});
		fridaProcessListSchema = z.strictObject({
			device_id: z.string(),
			processes: z.array(z.strictObject({
				pid: z.int().nonnegative(),
				name: z.string(),
				identifier: z.string().nullable()
			})),
			cleanup_error: z.string().nullable()
		});
	})))();
}

//#endregion
//#region dist/contracts/fridaToolContracts.js
var FRIDA_KEEPALIVE_INTERVAL_DESCRIPTION, remoteConnection, deviceSelector, exclusiveDeviceSelector, sessionId, scriptOutput, FRIDA_TOOL_CONTRACTS;
function init_fridaToolContracts() {
	return (init_fridaToolContracts = __esmMin((() => {
		init_localPath();
		init_toolOutputSchemaPrimitives();
		init_analysisDetail();
		init_toolEffects();
		init_fridaRemoteAddress();
		init_fridaSessionStatus();
		init_analysisView();
		init_fridaDiscovery();
		FRIDA_KEEPALIVE_INTERVAL_DESCRIPTION = "Remote keepalive interval in seconds";
		remoteConnection = z.strictObject({
			address: z.string().min(1).max(2048).refine(isValidFridaRemoteAddress, { message: "Expected a Frida host address, optionally followed by a port" }),
			token: z.string().min(1).optional(),
			certificate: z.string().min(1).optional(),
			origin: z.string().min(1).optional(),
			keepalive_interval: z.int().positive().describe(FRIDA_KEEPALIVE_INTERVAL_DESCRIPTION).optional()
		});
		deviceSelector = z.strictObject({
			device_id: z.string().min(1).optional(),
			remote: remoteConnection.optional()
		});
		exclusiveDeviceSelector = (schema) => schema.refine((value) => !(typeof value === "object" && value !== null && "device_id" in value && "remote" in value && value.device_id !== undefined && value.remote !== undefined), "Choose either device_id or remote, not both");
		sessionId = z.string().uuid();
		scriptOutput = z.strictObject({
			script_id: z.string().uuid(),
			source_kind: z.enum(["inline", "file"]),
			source_path: z.string().nullable(),
			source_sha256: z.string().regex(/^[a-f0-9]{64}$/u),
			messages: z.array(z.unknown()),
			messages_truncated: z.boolean()
		});
		FRIDA_TOOL_CONTRACTS = [
			{
				name: "list_frida_devices",
				...toolContractMetadata("list_frida_devices"),
				kind: "native-provider",
				description: "List Frida devices currently available to this host, optionally connecting to the caller-selected remote Frida endpoint. Remote authentication options are used for this call only and are never returned or recorded.",
				inputSchema: z.strictObject({ remote: remoteConnection.optional() }),
				outputSchema: fridaDeviceListSchema,
				examples: [{
					title: "List Frida devices",
					input: {}
				}]
			},
			{
				name: "list_frida_processes",
				...toolContractMetadata("list_frida_processes"),
				kind: "native-provider",
				description: "List processes observed on a selected Frida device or caller-supplied remote endpoint. A remote connection is closed after discovery; authentication values are never returned or recorded.",
				inputSchema: exclusiveDeviceSelector(deviceSelector).refine((value) => value.device_id !== undefined || value.remote !== undefined, "Select a device_id or a remote endpoint").describe("Provide exactly one of device_id or remote. device_id selects a device (use \"local\" for this host); remote requires an address."),
				outputSchema: fridaProcessListSchema,
				examples: [{
					title: "List local Frida processes",
					input: { device_id: "local" }
				}]
			},
			{
				name: "start_frida_session",
				...toolContractMetadata("start_frida_session"),
				kind: "native-provider",
				description: "Attach Frida to one selected process or spawn one selected target. Spawned targets remain paused until resume_frida_session, allowing scripts to load before execution. Closing a session detaches instrumentation; it does not kill the target.",
				inputSchema: z.strictObject({
					mode: z.enum(["attach", "spawn"]),
					...deviceSelector.shape,
					pid: z.int().positive().optional(),
					program: localPathStringSchema.optional(),
					argv: z.array(z.string()).optional()
				}).refine((value) => (value.mode === "attach" && value.pid !== undefined && value.program === undefined && value.argv === undefined || value.mode === "spawn" && value.program !== undefined && value.pid === undefined) && !(value.device_id !== undefined && value.remote !== undefined), "Select one device; attach requires pid; spawn requires program and rejects pid"),
				outputSchema: fridaSessionObservationSchema,
				examples: [{
					title: "Attach to a process",
					input: {
						mode: "attach",
						device_id: "local",
						pid: 1234
					}
				}]
			},
			{
				name: "load_frida_script",
				...toolContractMetadata("load_frida_script"),
				kind: "native-provider",
				description: "Load caller-supplied JavaScript into a Frida session. Scripts can read or change target memory and behavior and can access the target process's capabilities. Messages and script errors are returned inline as Evidence; source content is not persisted.",
				inputSchema: z.strictObject({
					session_id: sessionId,
					source_kind: z.enum(["inline", "file"]),
					source: z.string().optional(),
					path: localPathStringSchema.optional()
				}).refine((value) => value.source_kind === "inline" && value.source !== undefined && value.path === undefined || value.source_kind === "file" && value.path !== undefined && value.source === undefined, "Inline source requires source; file source requires path"),
				outputSchema: evidenceResultOf(scriptOutput),
				examples: [{
					title: "Load an inline Frida script",
					input: {
						session_id: "00000000-0000-4000-8000-000000000001",
						source_kind: "inline",
						source: "send(Process.id);"
					}
				}]
			},
			{
				name: "resume_frida_session",
				...toolContractMetadata("resume_frida_session"),
				kind: "native-provider",
				description: "Resume the process created by a paused Frida spawn session. Attached processes are already running and cannot be resumed through this operation.",
				inputSchema: z.strictObject({ session_id: sessionId }),
				outputSchema: z.strictObject({ state: z.literal("running") }),
				examples: [{
					title: "Resume an instrumented process",
					input: { session_id: "00000000-0000-4000-8000-000000000001" }
				}]
			},
			{
				name: "unload_frida_script",
				...toolContractMetadata("unload_frida_script"),
				kind: "native-provider",
				description: "Unload one caller-selected Frida script from a live session. This removes that script's instrumentation from the target.",
				inputSchema: z.strictObject({
					session_id: sessionId,
					script_id: z.string().uuid()
				}),
				outputSchema: z.strictObject({ unloaded: z.literal(true) }),
				examples: [{
					title: "Unload a script",
					input: {
						session_id: "00000000-0000-4000-8000-000000000001",
						script_id: "00000000-0000-4000-8000-000000000002"
					}
				}]
			},
			{
				name: "frida_session_status",
				...toolContractMetadata("frida_session_status"),
				kind: "native-provider",
				description: "Read observed Frida session state on each call. Default detail=complete returns queued script messages and capture truncation. detail=summary retains the complete observation in this session and returns identity, state, scripts, retained message count and truncation without payloads. Export the complete parent with export_evidence_bundle; retained summaries are historical and never refresh live state.",
				inputSchema: fridaSessionStatusInputSchema,
				outputSchema: analysisDetailOutputSchemaOf(fridaSessionStatusSchema, fridaSessionStatusSummaryViewResultSchema),
				examples: [{
					title: "Check Frida session",
					input: { session_id: "00000000-0000-4000-8000-000000000001" }
				}]
			},
			{
				name: "close_frida_session",
				...toolContractMetadata("close_frida_session"),
				kind: "native-provider",
				description: "Unload session scripts and attempt to detach REA's Frida session. Then resume a still-paused spawned process if script cleanup or session detach confirms instrumentation was released. Cleanup failures are reported. REA never kills the target; its final state is reported as unknown.",
				inputSchema: z.strictObject({ session_id: sessionId }),
				outputSchema: z.strictObject({ target_state: z.literal("unknown") }),
				examples: [{
					title: "Close Frida session",
					input: { session_id: "00000000-0000-4000-8000-000000000001" }
				}]
			},
			{
				name: "instrument_with_frida",
				...toolContractMetadata("instrument_with_frida"),
				kind: "native-provider",
				description: "Run one caller-authored Frida script against an explicitly selected process and detach when the observation window ends. The CLI and MCP share this ephemeral workflow; use MCP session operations for persistent sessions. Remote authentication is used only for this call and excluded from Evidence.",
				inputSchema: z.strictObject({
					mode: z.enum(["attach", "spawn"]),
					...deviceSelector.shape,
					pid: z.int().positive().optional(),
					program: localPathStringSchema.optional(),
					argv: z.array(z.string()).optional(),
					source_kind: z.enum(["inline", "file"]),
					source: z.string().optional(),
					path: localPathStringSchema.optional(),
					duration_ms: z.int().min(0).max(6e4).default(1e3)
				}).refine((value) => !(value.device_id !== undefined && value.remote !== undefined) && (value.mode === "attach" && value.pid !== undefined && value.program === undefined && value.argv === undefined || value.mode === "spawn" && value.program !== undefined && value.pid === undefined) && (value.source_kind === "inline" && value.source !== undefined && value.path === undefined || value.source_kind === "file" && value.path !== undefined && value.source === undefined), "Select one device and provide fields matching the mode and source_kind"),
				outputSchema: evidenceResultOf(fridaSessionStatusSchema.extend({
					source_kind: z.enum(["inline", "file"]),
					source_path: z.string().nullable(),
					source_sha256: z.string().regex(/^[a-f0-9]{64}$/u),
					cleanup_error: z.string().nullable()
				})),
				examples: [{
					title: "Instrument a selected process briefly",
					input: {
						mode: "attach",
						device_id: "local",
						pid: 1234,
						source_kind: "inline",
						source: "send(Process.id);",
						duration_ms: 1e3
					}
				}]
			}
		];
	})))();
}

//#endregion
//#region dist/domain/apktool/apktoolResourceAnalysis.js
var MAX_STRINGS, MAX_SELECTED_LOCALES, MAX_AGGREGATE_STRINGS, AGGREGATE_STRINGS_XML_MAX_BYTES, DEFAULT_APKTOOL_DECODE_TIMEOUT_MS, MAX_APKTOOL_DECODE_TIMEOUT_MS, ANDROID_NON_LOCALE_QUALIFIERS, MAX_ANDROID_LOCALE_SUFFIX, androidLocaleQualifierSchema, androidLocaleDirectorySuffix, classifyAndroidStringsTable, apktoolInputSchemas, apktoolRequestSchema, client$1, stringTableSchema, apktoolResultSchemas;
function init_apktoolResourceAnalysis() {
	return (init_apktoolResourceAnalysis = __esmMin((() => {
		init_localPath();
		init_digests();
		MAX_STRINGS = 2e3;
		MAX_SELECTED_LOCALES = 20;
		MAX_AGGREGATE_STRINGS = 1e4;
		AGGREGATE_STRINGS_XML_MAX_BYTES = 32 * 1024 * 1024;
		DEFAULT_APKTOOL_DECODE_TIMEOUT_MS = 6e5;
		MAX_APKTOOL_DECODE_TIMEOUT_MS = 2147483647;
		ANDROID_NON_LOCALE_QUALIFIERS = new Set([
			"car",
			"desk",
			"television",
			"appliance",
			"watch",
			"vrheadset",
			"night",
			"notnight"
		]);
		MAX_ANDROID_LOCALE_SUFFIX = 2 + 3 + (1 + 4) + (1 + 3) + (1 + 8);
		androidLocaleQualifierSchema = z.string().min(2).max(MAX_ANDROID_LOCALE_SUFFIX).regex(/^(?:[a-z]{2,3}(?:-(?:r?[A-Z]{2}|[0-9]{3}))?|b\+[a-z]{2,3}(?:\+[A-Za-z0-9]{2,8})*)$/u, "Locale must look like de, pt-BR, pt-rBR, es-419, or b+zh+Hans+CN").refine((value) => !ANDROID_NON_LOCALE_QUALIFIERS.has(value.toLowerCase()), "Android resource configuration qualifiers are not locales");
		androidLocaleDirectorySuffix = (locale) => locale.replace(/^([a-z]{2,3})-([A-Z]{2})$/u, "$1-r$2").replace(/^([a-z]{2,3})-([0-9]{3})$/u, "b+$1+$2");
		classifyAndroidStringsTable = (suffix) => {
			const parsed = androidLocaleQualifierSchema.safeParse(suffix);
			return parsed.success && androidLocaleDirectorySuffix(parsed.data) === suffix ? {
				kind: "locale",
				locale: parsed.data
			} : {
				kind: "other",
				suffix
			};
		};
		apktoolInputSchemas = {
			inspect_apktool_client: z.strictObject({}),
			decode_android_resources: z.strictObject({
				path: localPathStringSchema.describe("Local APK file to decode"),
				include_strings: z.boolean().default(true).describe(`Project res/values/strings.xml entries (bounded to ${String(MAX_STRINGS)} entries)`),
				string_tables_only: z.boolean().optional().describe("Return selected strings only in string_tables, leaving top-level strings empty. Omit to preserve the primary strings field."),
				locale: androidLocaleQualifierSchema.optional().describe("Project strings from res/values-<locale>/strings.xml instead of the default table"),
				locales: z.array(androidLocaleQualifierSchema).min(1).max(20).optional().describe(`Project multiple localized string tables from res/values-<locale>/strings.xml alongside the default table (bounded to ${String(20)} locales)`),
				decode_timeout_ms: z.number().int().min(1).max(MAX_APKTOOL_DECODE_TIMEOUT_MS).exactOptional().describe(`Decode wall-clock budget in milliseconds (default ${String(DEFAULT_APKTOOL_DECODE_TIMEOUT_MS)}), from apktool d start through process exit. Omitted means ${String(DEFAULT_APKTOOL_DECODE_TIMEOUT_MS)}. Applies on the next decode. Does not raise the fixed output capture allowance or the version probe.`)
			})
		};
		apktoolRequestSchema = z.discriminatedUnion("operation", [z.strictObject({
			operation: z.literal("inspect_apktool_client"),
			input: apktoolInputSchemas.inspect_apktool_client
		}), z.strictObject({
			operation: z.literal("decode_android_resources"),
			input: apktoolInputSchemas.decode_android_resources
		})]);
		client$1 = z.strictObject({
			command: z.string().min(1),
			command_source: z.enum(["environment", "path"]),
			apktool_version: z.string().min(1).nullable()
		});
		stringTableSchema = z.strictObject({
			locale: z.string().nullable().describe("null for default res/values/strings.xml, or the locale qualifier"),
			status: z.enum([
				"present",
				"missing",
				"oversized",
				"malformed",
				"skipped"
			]).describe("Table availability: present, missing from APK, oversized, malformed XML, or skipped due to limits"),
			strings: z.array(z.strictObject({
				name: z.string().min(1),
				value: z.string()
			})),
			total_count: z.int().nonnegative().nullable().describe("Total valid string entries before output limits, or null if the table was not examined or was malformed"),
			unparsed_count: z.int().nonnegative().nullable().describe("Entries skipped due to nested markup or missing attributes, or null if the table was not examined or was malformed"),
			coverage: z.enum(["complete", "partial"])
		});
		apktoolResultSchemas = {
			inspect_apktool_client: z.strictObject({ client: client$1 }),
			decode_android_resources: z.strictObject({
				client: client$1,
				target: z.strictObject({
					path: localPathStringSchema,
					bytes: z.int().nonnegative(),
					sha256: digestSchema
				}),
				metadata: z.strictObject({
					version_name: z.string().nullable(),
					version_code: z.string().nullable().describe("Version code exactly as apktool.yml prints it, e.g. '45' or '45.1'"),
					min_sdk_version: z.string().nullable(),
					target_sdk_version: z.string().nullable(),
					package_name: z.string().nullable()
				}),
				manifest: z.string().nullable(),
				strings: z.array(z.strictObject({
					name: z.string().min(1),
					value: z.string()
				})).describe("Primary string entries; empty when include_strings is false or string_tables_only is true. An unrequested field does not establish an empty table."),
				locale: z.string().nullable(),
				locales: z.array(z.string().min(1)),
				string_tables: z.array(stringTableSchema).optional().describe("Selected table facts, included when locales is supplied or string_tables_only is true"),
				decoded_file_count: z.int().nonnegative(),
				coverage: z.enum(["complete", "partial"])
			})
		};
	})))();
}

//#endregion
//#region dist/domain/jeb/jebAnalysis.js
var jebInputSchemas, jebRequestSchema, engine, unit, jebResultSchemas;
function init_jebAnalysis() {
	return (init_jebAnalysis = __esmMin((() => {
		init_localPath();
		jebInputSchemas = {
			inspect_jeb_client: z.strictObject({}),
			open_jeb_project: z.strictObject({ path: localPathStringSchema.describe("Artifact file or existing .jdb2 project database, resolved by the running JEB client") }),
			list_jeb_units: z.strictObject({
				filter: z.string().optional().describe("Wildcard filter matched against unit paths; '*' allowed"),
				parent_unit_path: z.string().min(1).optional().describe("Restrict results to descendants of this unit path"),
				index: z.number().int().nonnegative().default(0).describe("Zero-based index of the first result to return"),
				count: z.number().int().min(1).max(100).default(100).describe("Maximum results to return; the engine protocol caps pages at 100")
			}),
			decompile_jeb_item: z.strictObject({
				unit_path: z.string().min(1).optional().describe("Target code unit; the engine's first code unit in the project when omitted"),
				item_address: z.string().min(1).describe("Type or method address within the unit, as listed by the engine"),
				item_kind: z.enum(["type", "method"]).describe("Kind of item to decompile")
			})
		};
		jebRequestSchema = z.discriminatedUnion("operation", [
			z.strictObject({
				operation: z.literal("inspect_jeb_client"),
				input: jebInputSchemas.inspect_jeb_client
			}),
			z.strictObject({
				operation: z.literal("open_jeb_project"),
				input: jebInputSchemas.open_jeb_project
			}),
			z.strictObject({
				operation: z.literal("list_jeb_units"),
				input: jebInputSchemas.list_jeb_units
			}),
			z.strictObject({
				operation: z.literal("decompile_jeb_item"),
				input: jebInputSchemas.decompile_jeb_item
			})
		]);
		engine = z.strictObject({
			name: z.string().min(1),
			version: z.string().nullable(),
			endpoint: z.string().min(1),
			gui_client: z.boolean().nullable()
		});
		unit = z.strictObject({
			unit_path: z.string(),
			unit_type: z.string()
		});
		jebResultSchemas = {
			inspect_jeb_client: z.strictObject({
				engine,
				startup_ts: z.number().int().nonnegative().nullable(),
				message: z.string().nullable()
			}),
			open_jeb_project: z.strictObject({
				engine,
				project_name: z.string().nullable(),
				creation_datetime: z.string().nullable(),
				input_files: z.array(z.strictObject({
					file_name: z.string(),
					file_size: z.number().int().nonnegative(),
					contents_sha256_hash: z.string()
				})),
				units: z.array(unit)
			}),
			list_jeb_units: z.strictObject({
				engine,
				filter: z.string().nullable(),
				parent_unit_path: z.string().nullable(),
				index: z.number().int().nonnegative(),
				count: z.number().int().positive(),
				units: z.array(unit),
				coverage: z.enum(["complete", "partial"])
			}),
			decompile_jeb_item: z.strictObject({
				engine,
				unit_path: z.string().nullable(),
				item_address: z.string(),
				item_kind: z.enum(["type", "method"]),
				text: z.string()
			})
		};
	})))();
}

//#endregion
//#region dist/domain/adb/adbDeviceAnalysis.js
var deviceSerialSchema, packageNameSchema, ADB_DEVICE_STATES, adbDeviceStateSchema, keyStringSchema, keyPattern, activityExtraKeySchema, activityExtraStringValueSchema, activityExtraNonEmptyValueSchema, MAX_ADB_ACTIVITY_EXTRAS, javaFloatValuePattern, activityExtraSchema, adbInputSchemas, adbRequestSchema, client, device, pulledArtifact, pullFailure, adbWindowFocusContextSchema, displayNumericReason, displayNumericIssue, adbDisplayNumericIssuesSchema, adbPackageNumericIssuesSchema, adbResultSchemas, adbDisplayPartialObservationSchema;
function init_adbDeviceAnalysis() {
	return (init_adbDeviceAnalysis = __esmMin((() => {
		init_localPath();
		init_stringPatterns();
		deviceSerialSchema = z.string().min(1).max(256).regex(/^[^\x00\s"']+$/u, "Device serial cannot contain whitespace or quotes");
		packageNameSchema = z.string().min(1).max(256).regex(/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)*$/u, "Package name must be dot-separated Java identifiers");
		ADB_DEVICE_STATES = [
			"no permissions",
			"unauthorized",
			"authorizing",
			"offline",
			"recovery",
			"sideload",
			"connecting",
			"bootloader",
			"device",
			"unknown",
			"host",
			"rescue",
			"detached"
		];
		adbDeviceStateSchema = z.enum(ADB_DEVICE_STATES);
		keyStringSchema = z.string().min(1).max(256);
		keyPattern = /^[A-Za-z0-9._\x2d]+$/u;
		activityExtraKeySchema = keyStringSchema.regex(keyPattern, "Extra keys are identifiers").describe("Extra key");
		activityExtraStringValueSchema = z.string().max(2048).regex(/^[^\x00]*$/u, "Extra values cannot contain NUL");
		activityExtraNonEmptyValueSchema = activityExtraStringValueSchema.min(1);
		MAX_ADB_ACTIVITY_EXTRAS = 16;
		javaFloatValuePattern = /^[\x01-\x20]*(?:\+|-)?(?:NaN|Infinity|(?:(?:\d+(?:\.\d*)?|\.\d+)(?:[eE](?:\+|-)?\d+)?[fFdD]?|0[xX](?:[\da-fA-F]+(?:\.[\da-fA-F]*)?|\.[\da-fA-F]+)[pP](?:\+|-)?\d+[fFdD]?))[\x01-\x20]*$/u;
		activityExtraSchema = z.discriminatedUnion("type", [
			z.strictObject({
				key: activityExtraKeySchema,
				type: z.literal("string").describe("String extra value type"),
				value: activityExtraStringValueSchema.describe("String extra value as text; an explicitly empty value is preserved")
			}),
			z.strictObject({
				key: activityExtraKeySchema,
				type: z.literal("boolean").describe("Boolean extra value type"),
				value: activityExtraNonEmptyValueSchema.regex(/^(true|false)$/u, "Boolean extra values must be true or false").describe("Boolean extra value as true or false text")
			}),
			z.strictObject({
				key: activityExtraKeySchema,
				type: z.literal("int").describe("Integer extra value type"),
				value: activityExtraNonEmptyValueSchema.regex(/^-?\d+$/u, "Integer extra values must be an integer").describe("Integer extra value as signed decimal text")
			}),
			z.strictObject({
				key: activityExtraKeySchema,
				type: z.literal("long").describe("Long extra value type"),
				value: activityExtraNonEmptyValueSchema.regex(/^-?\d+$/u, "Long extra values must be an integer").describe("Long extra value as signed decimal text")
			}),
			z.strictObject({
				key: activityExtraKeySchema,
				type: z.literal("float").describe("Float extra value type"),
				value: activityExtraNonEmptyValueSchema.regex(javaFloatValuePattern, "Float extra value must be valid Java float text").describe("Float extra text parsed by Android am without changing its spelling")
			})
		]);
		adbInputSchemas = {
			inspect_adb_client: z.strictObject({}),
			list_adb_devices: z.strictObject({}),
			inspect_adb_device: z.strictObject({ serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it") }),
			list_adb_packages: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				scope: z.enum([
					"all",
					"third_party",
					"system"
				]).default("all").describe("Package scope: all packages, third-party only (-3), or system only (-s)")
			}),
			pull_adb_package: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				package: packageNameSchema.describe("Installed package name whose APK set is pulled"),
				output_directory: localPathStringSchema.describe("Local directory for the pulled APK set; REA creates a package-named subdirectory inside it")
			}),
			read_adb_logcat: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				count: z.int().min(1).max(1e4).default(500).describe("Number of most recent lines to read (logcat -d -t)"),
				buffer: z.enum([
					"main",
					"system",
					"radio",
					"events",
					"crash"
				]).default("main").describe("Log buffer to read (logcat -b)"),
				pid: z.int().positive().optional().describe("Restrict to one process id (logcat --pid)")
			}),
			inspect_adb_package: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				package: packageNameSchema.describe("Installed package to inspect")
			}),
			pull_adb_file: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				device_path: z.string().min(1).regex(/^\/[^\x00]*$/u, "Device path must be absolute").describe("Absolute device filesystem path to pull"),
				output_directory: localPathStringSchema.describe("Local directory for the pulled file; must not already contain the file")
			}),
			push_adb_file: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				local_path: localPathStringSchema.describe("Existing local regular file to push"),
				device_path: z.string().min(1).regex(/^\/[^\x00]*$/u, "Device path must be absolute").describe("Absolute destination path on the device"),
				overwrite: z.boolean().default(false).describe("Allow replacing an existing device file; refused by default")
			}),
			capture_adb_screen: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				output_directory: localPathStringSchema.describe("Local directory for the captured PNG; must not already contain it")
			}),
			list_adb_processes: z.strictObject({ serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it") }),
			list_adb_directory: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				device_path: z.string().min(1).regex(/^\/[^\x00]*$/u, "Device path must be absolute").describe("Absolute device directory path to list, including hidden children")
			}),
			list_adb_features: z.strictObject({ serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it") }),
			list_adb_services: z.strictObject({ serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it") }),
			inspect_adb_display: z.strictObject({ serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it") }),
			inspect_adb_window: z.strictObject({ serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it") }),
			read_adb_setting: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				namespace: z.enum([
					"system",
					"secure",
					"global"
				]).describe("Settings namespace to read"),
				key: keyStringSchema.regex(keyPattern, "Setting keys are restricted to identifiers").describe("Setting key to read")
			}),
			collect_adb_bugreport: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				output_directory: localPathStringSchema.describe("Local directory for the bugreport archive; REA writes exactly one new zip into it")
			}),
			resolve_adb_packages: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				query: z.string().min(2).max(256).describe("Case-insensitive substring matched against installed package names (e.g. whatsapp)")
			}),
			install_adb_package: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				apk_path: localPathStringSchema.describe("Existing local APK file to install"),
				replace: z.boolean().default(false).describe("Request replacement mode and keep existing app data if present (adb install -r); does not establish whether the app was already installed")
			}),
			uninstall_adb_package: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				package: packageNameSchema.describe("Installed package to uninstall")
			}),
			start_adb_app: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				package: packageNameSchema.describe("Installed package whose launcher activity is started")
			}),
			start_adb_activity: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				action: z.string().min(1).max(256).regex(IDENTIFIER_PATTERN, "Intent action must be a dotted identifier such as android.intent.action.VIEW").describe("Intent action to start"),
				data_uri: z.string().min(1).max(2048).regex(/^[^\x00\s]+$/u, "Data URI cannot contain whitespace or NUL").optional().describe("Intent data URI (-d)"),
				component: z.string().min(1).max(512).regex(/^[A-Za-z0-9._\x2d]+(?:\/[A-Za-z0-9._$\x2d]*)?$/u, "Component must be package/activity form").optional().describe("Explicit component to start (-n)"),
				extras: z.array(activityExtraSchema).max(16).default([]).describe("Typed intent extras (--es/--ez/--ei/--el/--ef)")
			}),
			stop_adb_app: z.strictObject({
				serial: deviceSerialSchema.describe("Device serial exactly as `adb devices` reports it"),
				package: packageNameSchema.describe("Package whose processes are force-stopped")
			})
		};
		adbRequestSchema = z.discriminatedUnion("operation", [
			z.strictObject({
				operation: z.literal("inspect_adb_client"),
				input: adbInputSchemas.inspect_adb_client
			}),
			z.strictObject({
				operation: z.literal("list_adb_devices"),
				input: adbInputSchemas.list_adb_devices
			}),
			z.strictObject({
				operation: z.literal("inspect_adb_device"),
				input: adbInputSchemas.inspect_adb_device
			}),
			z.strictObject({
				operation: z.literal("list_adb_packages"),
				input: adbInputSchemas.list_adb_packages
			}),
			z.strictObject({
				operation: z.literal("pull_adb_package"),
				input: adbInputSchemas.pull_adb_package
			}),
			z.strictObject({
				operation: z.literal("read_adb_logcat"),
				input: adbInputSchemas.read_adb_logcat
			}),
			z.strictObject({
				operation: z.literal("inspect_adb_package"),
				input: adbInputSchemas.inspect_adb_package
			}),
			z.strictObject({
				operation: z.literal("pull_adb_file"),
				input: adbInputSchemas.pull_adb_file
			}),
			z.strictObject({
				operation: z.literal("push_adb_file"),
				input: adbInputSchemas.push_adb_file
			}),
			z.strictObject({
				operation: z.literal("capture_adb_screen"),
				input: adbInputSchemas.capture_adb_screen
			}),
			z.strictObject({
				operation: z.literal("list_adb_processes"),
				input: adbInputSchemas.list_adb_processes
			}),
			z.strictObject({
				operation: z.literal("list_adb_directory"),
				input: adbInputSchemas.list_adb_directory
			}),
			z.strictObject({
				operation: z.literal("list_adb_features"),
				input: adbInputSchemas.list_adb_features
			}),
			z.strictObject({
				operation: z.literal("list_adb_services"),
				input: adbInputSchemas.list_adb_services
			}),
			z.strictObject({
				operation: z.literal("inspect_adb_display"),
				input: adbInputSchemas.inspect_adb_display
			}),
			z.strictObject({
				operation: z.literal("inspect_adb_window"),
				input: adbInputSchemas.inspect_adb_window
			}),
			z.strictObject({
				operation: z.literal("read_adb_setting"),
				input: adbInputSchemas.read_adb_setting
			}),
			z.strictObject({
				operation: z.literal("collect_adb_bugreport"),
				input: adbInputSchemas.collect_adb_bugreport
			}),
			z.strictObject({
				operation: z.literal("resolve_adb_packages"),
				input: adbInputSchemas.resolve_adb_packages
			}),
			z.strictObject({
				operation: z.literal("install_adb_package"),
				input: adbInputSchemas.install_adb_package
			}),
			z.strictObject({
				operation: z.literal("uninstall_adb_package"),
				input: adbInputSchemas.uninstall_adb_package
			}),
			z.strictObject({
				operation: z.literal("start_adb_app"),
				input: adbInputSchemas.start_adb_app
			}),
			z.strictObject({
				operation: z.literal("start_adb_activity"),
				input: adbInputSchemas.start_adb_activity
			}),
			z.strictObject({
				operation: z.literal("stop_adb_app"),
				input: adbInputSchemas.stop_adb_app
			})
		]);
		client = z.strictObject({
			binary_path: z.string().min(1),
			path_source: z.enum(["environment", "path"]),
			version: z.string().min(1).nullable(),
			installed_path: z.string().min(1).nullable()
		});
		device = z.strictObject({
			serial: z.string().min(1),
			state: adbDeviceStateSchema,
			transport: z.enum([
				"usb",
				"tcp",
				"unknown"
			]),
			product: z.string().nullable(),
			model: z.string().nullable(),
			device: z.string().nullable(),
			transport_id: z.int().positive().nullable(),
			/**
			* Inferred device kind with its evidence basis. The serial prefix and the
			* `device:` metadata line are observations; the kind itself is derived.
			*/
			kind: z.enum([
				"emulator",
				"physical",
				"unknown"
			]),
			kind_basis: z.enum([
				"emulator_serial_prefix",
				"usb_transport",
				"none"
			])
		});
		pulledArtifact = z.strictObject({
			device_path: z.string().min(1),
			file_name: z.string().min(1),
			local_path: z.string().min(1),
			bytes: z.int().nonnegative(),
			sha256: z.string().regex(/^[a-f0-9]{64}$/u),
			role: z.enum([
				"base",
				"split",
				"unknown"
			]),
			role_basis: z.literal("file_name")
		});
		pullFailure = z.strictObject({
			device_path: z.string().min(1).nullable(),
			stage: z.enum([
				"resolve_paths",
				"pull",
				"digest"
			]),
			message: z.string().min(1)
		});
		adbWindowFocusContextSchema = z.strictObject({
			scope: z.enum(["display", "unscoped"]),
			display_id: z.string().nullable(),
			header_line: z.string().nullable(),
			declarations: z.array(z.strictObject({
				field: z.enum(["mCurrentFocus", "mFocusedApp"]),
				value: z.string().nullable(),
				raw_line: z.string().min(1)
			}))
		});
		displayNumericReason = z.enum([
			"invalid_format",
			"unsafe_integer",
			"nonpositive"
		]);
		displayNumericIssue = z.discriminatedUnion("command", [z.strictObject({
			command: z.literal("wm size"),
			field: z.enum(["physical_size", "override_size"]),
			reason: displayNumericReason,
			raw_line: z.string().min(1)
		}), z.strictObject({
			command: z.literal("wm density"),
			field: z.enum(["physical_density", "override_density"]),
			reason: displayNumericReason,
			raw_line: z.string().min(1)
		})]);
		adbDisplayNumericIssuesSchema = z.strictObject({
			sample: z.array(displayNumericIssue),
			total: z.int().nonnegative()
		});
		adbPackageNumericIssuesSchema = z.strictObject({
			sample: z.array(z.strictObject({
				command: z.literal("dumpsys package"),
				field: z.literal("user_id"),
				reason: z.enum(["invalid_format", "unsafe_integer"]),
				raw_line: z.string().min(1)
			})),
			total: z.int().nonnegative()
		});
		adbResultSchemas = {
			inspect_adb_client: z.strictObject({
				client,
				/**
				* `adb version` never contacts the adb server; this tool starts nothing.
				* Recorded explicitly so the session keeps the distinction observable.
				*/
				contacted_adb_server: z.literal(false)
			}),
			list_adb_devices: z.strictObject({
				client,
				devices: z.array(device),
				/**
				* Starting the local adb server is an adb client behavior on first use;
				* REA observes whichever server state the caller's environment has.
				*/
				may_have_started_adb_server: z.boolean()
			}),
			inspect_adb_device: z.strictObject({
				client,
				serial: z.string().min(1),
				properties: z.array(z.strictObject({
					name: z.string().min(1),
					value: z.string()
				})),
				property_count: z.int().nonnegative(),
				emulator_observed: z.boolean().nullable()
			}),
			list_adb_packages: z.strictObject({
				client,
				serial: z.string().min(1),
				scope: z.enum([
					"all",
					"third_party",
					"system"
				]),
				packages: z.array(z.strictObject({
					package_name: packageNameSchema,
					/** Device filesystem path; not a host-local path. */
					base_apk_device_path: z.string().min(1)
				})),
				unparsed_lines: z.array(z.string().min(1)),
				coverage: z.enum(["complete", "partial"])
			}),
			pull_adb_package: z.strictObject({
				client,
				serial: z.string().min(1),
				package_name: packageNameSchema,
				output_directory: z.string().min(1),
				artifacts: z.array(pulledArtifact),
				failures: z.array(pullFailure),
				coverage: z.enum(["complete", "partial"])
			}),
			read_adb_logcat: z.strictObject({
				client,
				serial: z.string().min(1),
				count: z.int().positive(),
				buffer: z.enum([
					"main",
					"system",
					"radio",
					"events",
					"crash"
				]),
				pid: z.int().positive().nullable(),
				lines: z.array(z.string()),
				total_bytes: z.int().nonnegative(),
				coverage: z.enum(["complete", "partial"])
			}),
			inspect_adb_package: z.strictObject({
				client,
				serial: z.string().min(1),
				package_name: packageNameSchema,
				version_name: z.string().nullable(),
				version_code: z.string().regex(/^-?\d+$/u).nullable().describe("Long version code exactly as dumpsys package prints it; may exceed the JSON safe-integer range"),
				first_install_time: z.string().nullable(),
				last_update_time: z.string().nullable(),
				installer_package_name: z.string().nullable(),
				user_id: z.int().nonnegative().nullable(),
				pkg_flags: z.string().nullable(),
				requested_permissions_count: z.int().nonnegative().nullable(),
				numeric_issues: adbPackageNumericIssuesSchema,
				coverage: z.enum(["complete", "partial"])
			}),
			pull_adb_file: z.strictObject({
				client,
				serial: z.string().min(1),
				device_path: z.string().min(1),
				local_path: z.string().min(1),
				bytes: z.int().nonnegative(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u)
			}),
			push_adb_file: z.strictObject({
				client,
				serial: z.string().min(1),
				local_path: z.string().min(1),
				device_path: z.string().min(1),
				bytes: z.int().nonnegative(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u),
				device_sha256: z.string().regex(/^[a-f0-9]{64}$/u).nullable(),
				overwritten: z.boolean(),
				device_digest_source: z.enum(["device_sha256sum", "unavailable"])
			}),
			capture_adb_screen: z.strictObject({
				client,
				serial: z.string().min(1),
				local_path: z.string().min(1),
				bytes: z.int().nonnegative(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u),
				width: z.int().positive().nullable(),
				height: z.int().positive().nullable()
			}),
			list_adb_processes: z.strictObject({
				client,
				serial: z.string().min(1),
				columns: z.string().nullable(),
				processes: z.array(z.strictObject({
					user: z.string(),
					pid: z.int().nonnegative(),
					ppid: z.int().nullable(),
					rss: z.int().nullable(),
					state: z.string().nullable(),
					name: z.string()
				})),
				unparsed_lines: z.array(z.string().min(1)),
				coverage: z.enum(["complete", "partial"])
			}),
			list_adb_directory: z.strictObject({
				client,
				serial: z.string().min(1),
				device_path: z.string().min(1),
				entries: z.array(z.strictObject({
					name: z.string().min(1),
					kind: z.enum([
						"directory",
						"file",
						"symlink",
						"other"
					]),
					permissions: z.string().nullable(),
					owner: z.string().nullable(),
					group: z.string().nullable(),
					bytes: z.int().nullable(),
					date: z.string().nullable(),
					link_target: z.string().nullable()
				})),
				unparsed_lines: z.array(z.string().min(1)),
				coverage: z.enum(["complete", "partial"])
			}),
			list_adb_features: z.strictObject({
				client,
				serial: z.string().min(1),
				features: z.array(z.strictObject({
					name: z.string().min(1),
					version: z.int().nullable()
				})),
				unparsed_lines: z.array(z.string().min(1)),
				coverage: z.enum(["complete", "partial"])
			}),
			list_adb_services: z.strictObject({
				client,
				serial: z.string().min(1),
				services: z.array(z.strictObject({
					name: z.string().min(1),
					interface: z.string().nullable()
				})),
				unparsed_lines: z.array(z.string().min(1)),
				coverage: z.enum(["complete", "partial"])
			}),
			inspect_adb_display: z.strictObject({
				client,
				serial: z.string().min(1),
				physical_size: z.strictObject({
					width: z.int().positive(),
					height: z.int().positive()
				}),
				override_size: z.strictObject({
					width: z.int().positive(),
					height: z.int().positive()
				}).nullable(),
				physical_density: z.int().positive().nullable(),
				override_density: z.int().positive().nullable(),
				numeric_issues: adbDisplayNumericIssuesSchema,
				coverage: z.enum(["complete", "partial"])
			}),
			inspect_adb_window: z.strictObject({
				client,
				serial: z.string().min(1),
				source_section: z.enum(["windows", "displays"]),
				focus_contexts: z.array(adbWindowFocusContextSchema),
				focus_summary: z.enum([
					"single_context",
					"ambiguous",
					"unavailable"
				]),
				focused_window: z.string().nullable(),
				focused_app: z.string().nullable(),
				observed_lines: z.array(z.string().min(1))
			}),
			read_adb_setting: z.strictObject({
				client,
				serial: z.string().min(1),
				namespace: z.enum([
					"system",
					"secure",
					"global"
				]),
				key: z.string().min(1),
				value: z.string().nullable(),
				device_reported_null: z.boolean()
			}),
			collect_adb_bugreport: z.strictObject({
				client,
				serial: z.string().min(1),
				local_path: z.string().min(1),
				bytes: z.int().nonnegative(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u),
				adb_reported_path: z.string().nullable()
			}),
			resolve_adb_packages: z.strictObject({
				client,
				serial: z.string().min(1),
				query: z.string().min(1),
				matches: z.array(z.strictObject({
					package_name: packageNameSchema,
					base_apk_device_path: z.string().min(1)
				})),
				exact_match: z.boolean(),
				unparsed_lines: z.array(z.string().min(1)),
				coverage: z.enum(["complete", "partial"])
			}),
			install_adb_package: z.strictObject({
				client,
				serial: z.string().min(1),
				apk_path: z.string().min(1),
				bytes: z.int().nonnegative(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u),
				replace_requested: z.boolean(),
				replaced: z.boolean().nullable()
			}),
			uninstall_adb_package: z.strictObject({
				client,
				serial: z.string().min(1),
				package_name: packageNameSchema
			}),
			start_adb_app: z.strictObject({
				client,
				serial: z.string().min(1),
				package_name: packageNameSchema,
				component: z.string().min(1),
				started_activity: z.string().nullable(),
				reported_activity: z.string().nullable().optional(),
				reported_status: z.string().nullable().optional()
			}),
			start_adb_activity: z.strictObject({
				client,
				serial: z.string().min(1),
				action: z.string().min(1),
				data_uri: z.string().nullable(),
				component: z.string().nullable(),
				extras: z.array(z.strictObject({
					key: z.string().min(1),
					type: z.enum([
						"string",
						"boolean",
						"int",
						"long",
						"float"
					]),
					value: z.string()
				})),
				started_activity: z.string().nullable(),
				reported_activity: z.string().nullable().optional(),
				reported_status: z.string().nullable().optional()
			}),
			stop_adb_app: z.strictObject({
				client,
				serial: z.string().min(1),
				package_name: packageNameSchema
			})
		};
		adbDisplayPartialObservationSchema = z.strictObject({
			provider_id: z.literal("adb"),
			operation: z.literal("inspect_adb_display"),
			reason: z.enum(["physical_size_absent", "physical_size_malformed"]),
			result: adbResultSchemas.inspect_adb_display.extend({
				physical_size: z.null(),
				coverage: z.literal("partial")
			})
		});
	})))();
}

//#endregion
//#region dist/contracts/guidanceContracts.js
var searchGuidanceLimitSchema, searchGuidanceInputSchema, readGuidanceSectionInputSchema, searchGuidanceOutputSchema, readGuidanceSectionOutputSchema;
function init_guidanceContracts() {
	return (init_guidanceContracts = __esmMin((() => {
		searchGuidanceLimitSchema = z.number().int().min(1).max(20);
		searchGuidanceInputSchema = z.strictObject({
			query: z.string().min(1).max(2048).describe("Lexical query: every non-generic word must occur in the section; generic-only queries return no matches.").refine((value) => value.trim().length > 0),
			limit: searchGuidanceLimitSchema.default(8),
			cursor: z.string().min(1).max(4096).optional()
		});
		readGuidanceSectionInputSchema = z.strictObject({ locator: z.string().min(1).max(4096) });
		searchGuidanceOutputSchema = z.discriminatedUnion("status", [
			z.strictObject({
				status: z.literal("matches"),
				source: z.literal("installed_rea_guidance"),
				content_kind: z.literal("documentation"),
				package: z.string(),
				bundle_sha256: z.string().length(64),
				query: z.string(),
				matches: z.array(z.strictObject({
					guide: z.string(),
					heading: z.string(),
					locator: z.string(),
					matched_terms: z.array(z.string()),
					relevance: z.string(),
					context: z.string()
				})),
				total_matches: z.number().int().nonnegative(),
				offset: z.number().int().nonnegative(),
				limit: z.number().int().positive(),
				has_more: z.boolean(),
				next_cursor: z.string().min(1).max(4096).optional()
			}),
			z.strictObject({
				status: z.literal("no_matches"),
				source: z.literal("installed_rea_guidance"),
				content_kind: z.literal("documentation"),
				query: z.string(),
				message: z.string(),
				total_matches: z.literal(0)
			}),
			z.strictObject({
				status: z.literal("bundle_unavailable"),
				source: z.literal("installed_rea_guidance"),
				content_kind: z.literal("documentation"),
				message: z.string()
			}),
			z.strictObject({
				status: z.literal("stale_continuation"),
				source: z.literal("installed_rea_guidance"),
				content_kind: z.literal("documentation"),
				message: z.string()
			})
		]);
		readGuidanceSectionOutputSchema = z.discriminatedUnion("status", [z.strictObject({
			status: z.literal("section"),
			source: z.literal("installed_rea_guidance"),
			content_kind: z.literal("documentation"),
			package: z.string(),
			bundle_sha256: z.string().length(64),
			guide: z.string(),
			heading: z.string(),
			locator: z.string(),
			content: z.string()
		}), z.strictObject({
			status: z.enum(["stale_locator", "bundle_unavailable"]),
			source: z.literal("installed_rea_guidance"),
			content_kind: z.literal("documentation"),
			message: z.string()
		})]);
	})))();
}

//#endregion
export { ADB_DEVICE_STATES, AGGREGATE_STRINGS_XML_MAX_BYTES, APK_SIGNATURE_TOOL_CONTRACTS, APPLE_IPS_IMAGE_SOURCES, APPLE_IPS_IMAGE_SOURCE_MEANING, DEFAULT_APKTOOL_DECODE_TIMEOUT_MS, DEFAULT_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES, FRIDA_KEEPALIVE_INTERVAL_DESCRIPTION, FRIDA_TOOL_CONTRACTS, INSPECT_APK_SIGNATURE_CONTRACT, MAX_AGGREGATE_STRINGS, MAX_APKTOOL_DECODE_TIMEOUT_MS, MAX_INSPECT_APPLE_IPS_FILE_BYTES, MAX_INSPECT_APPLE_IPS_FRAMES, MAX_INSPECT_APPLE_IPS_IMAGES, MAX_INSPECT_APPLE_IPS_INTEGER_TEXT_BYTES, MAX_INSPECT_APPLE_IPS_REGISTERS, MAX_INSPECT_APPLE_IPS_THREADS, MAX_INSPECT_ELF_NOTE_FILE_BYTES, MAX_INSPECT_KERNEL_MODULE_ENTRIES, MAX_INSPECT_KERNEL_MODULE_FILE_BYTES, MAX_INSPECT_PE_CERTIFICATE_FILE_BYTES, MAX_INSPECT_PE_IMPORT_DLLS, MAX_INSPECT_PE_IMPORT_FILE_BYTES, MAX_INSPECT_PE_IMPORT_FUNCTIONS, MAX_INSPECT_PE_IMPORT_RETAINED_TEXT_BYTES, MAX_INSPECT_PE_LOAD_CONFIG_CALLBACKS, MAX_INSPECT_PE_LOAD_CONFIG_FILE_BYTES, MAX_KERNEL_MODULE_RAW_BYTES, MAX_KERNEL_MODULE_VALUE_BYTES, MAX_STRINGS, MODULE_SIGNATURE_MAGIC, PE_LOAD_CONFIG_LIMITATIONS, RECORDED_LINUX_CORE_PROFILES, TLS_STRUCT_BYTES, adbDisplayPartialObservationSchema, adbInputSchemas, adbRequestSchema, adbResultSchemas, addressContextInputSchema, androidLocaleDirectorySuffix, apktoolInputSchemas, apktoolRequestSchema, apktoolResultSchemas, appleIpsIntegerTextBytes, appleIpsReportIntegerTextBytes, appleIpsSchema, artifactComparisonInputSchema, bundleComparisonMcpInputSchema, classifyAndroidStringsTable, elfNotesSchema, elfObjectTypeName, getEvidenceBundleInputSchema, gnuNoteTypeName, guardFlagRecord, importEvidenceBundleInputSchema, init_adbDeviceAnalysis, init_apkSignatureToolContracts, init_apktoolResourceAnalysis, init_appleIps, init_elfNotes, init_fridaRemoteAddress, init_fridaToolContracts, init_functionMatchingContracts, init_guidanceContracts, init_jebAnalysis, init_kernelModule, init_peCertificates, init_peImports, init_peLoadConfig, init_recordedCrash, init_sessionToolSchemas, inspectAppleIpsInputSchema, inspectElfNotesInputSchema, inspectKernelModuleInputSchema, inspectPeCertificatesInputSchema, inspectPeImportsInputSchema, inspectPeLoadConfigInputSchema, inspectRecordedCrashInputSchema, isLinuxCoreNote, isValidFridaRemoteAddress, jebInputSchemas, jebRequestSchema, jebResultSchemas, kernelModuleSchema, listUnknownsInputSchema, loadConfigFieldCovered, loadConfigFieldLayout, matchNativeFunctionsInputSchema, navigationContextInputSchema, peCertificateTypeName, peCertificatesSchema, peImportsSchema, peLoadConfigSchema, processComparisonInputSchema, readGuidanceSectionInputSchema, readGuidanceSectionOutputSchema, recordedCrashDebuggerSchema, recordedCrashPayloadSchema, recordedCrashSchema, searchGuidanceInputSchema, searchGuidanceLimitSchema, searchGuidanceOutputSchema, tlsAlignment, verifyUnknownResolutionInputSchema };