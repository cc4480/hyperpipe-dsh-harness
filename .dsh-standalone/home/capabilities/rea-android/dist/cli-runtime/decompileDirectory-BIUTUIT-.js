import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { absoluteLocalPathStringSchema, init_localPath } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { digestSchema, init_digests } from "./evidence-2hD2u_3t.js";
import { z } from "zod";

//#region dist/domain/native/nativeInstruction.js
var nativeInstructionInputSchema, reference, nativeInstructionSchema, nativeCallTargetsSchema;
function init_nativeInstruction() {
	return (init_nativeInstruction = __esmMin((() => {
		nativeInstructionInputSchema = z.strictObject({
			address: z.string().min(1),
			document: z.string().optional()
		});
		reference = z.strictObject({
			target_address: z.string(),
			type: z.string(),
			call: z.boolean(),
			jump: z.boolean(),
			indirect: z.boolean(),
			computed: z.boolean(),
			operand_index: z.int(),
			source_address: z.string().min(1).nullable().optional(),
			data: z.boolean().nullable().optional(),
			read: z.boolean().nullable().optional(),
			write: z.boolean().nullable().optional(),
			primary: z.boolean().nullable().optional().describe("Provider primary-reference status, not proof of literal addressing or a runtime access. Null or omission means unavailable."),
			provenance: z.string().min(1).nullable().optional().describe("Provider subsystem reporting this reference; null or omission means unavailable."),
			source: z.string().min(1).nullable().optional().describe("Provider reference origin, such as analysis, default, imported or user_defined; null or omission means unavailable.")
		});
		nativeInstructionSchema = z.strictObject({
			address: z.string(),
			status: z.enum([
				"decoded",
				"not-instruction-boundary",
				"data",
				"not-in-listing",
				"undecodable",
				"outside-memory"
			]).describe("decoded is an instruction at the address; not-instruction-boundary is inside a listed instruction; data is defined data; outside-memory is outside the program's memory. Ghidra's not-in-listing means the address is in memory with no listed instruction or defined data; no decode was attempted, and memory may be uninitialized. The legacy undecodable value in older Evidence has the same ambiguous meaning and does not prove decoding failed."),
			procedure: z.string().nullable(),
			architecture: z.string(),
			mode: z.string().describe("Provider-reported mode label. Per-address decoder context, when available, is reported separately; a program-wide label does not establish runtime encoding mode."),
			decoder_context: z.array(z.strictObject({
				register: z.string().min(1),
				value: z.string().min(1).nullable(),
				source: z.string().min(1)
			})).optional().describe("Observed per-address decoder context. Null means no value was available; omission means the provider or older capture does not expose this facet. The separate mode field retains the program language variant."),
			bytes: z.string().nullable(),
			length: z.int().positive().nullable(),
			mnemonic: z.string().nullable(),
			raw_disassembly: z.string().nullable(),
			operands: z.array(z.strictObject({
				index: z.int().nonnegative(),
				raw: z.string(),
				provider_type: z.int(),
				components: z.array(z.strictObject({
					kind: z.enum([
						"register",
						"immediate",
						"address",
						"unknown"
					]),
					text: z.string(),
					value: z.string().nullable(),
					bit_width: z.int().nonnegative().nullable()
				})),
				memory_addressing: z.literal("unavailable")
			})),
			flow: z.strictObject({
				kind: z.enum([
					"call",
					"jump",
					"return",
					"fallthrough",
					"terminal",
					"unavailable"
				]),
				conditional: z.boolean(),
				computed: z.boolean(),
				direct_destinations: z.array(z.string()),
				classification_evidence: z.array(z.strictObject({
					source: z.string().min(1),
					value: z.string().min(1)
				})).optional().describe("Observed provider facts used to classify flow; older captures or other providers may omit them.")
			}),
			references: z.array(reference),
			incoming_references: z.array(reference).nullable().optional().describe("Static references to this exact code or data address, excluding synthetic entry-point references. An empty array means the provider examined the address and found none; null or omission means unavailable. Analyzer references do not prove literal addressing or runtime access."),
			limitations: z.array(z.string())
		});
		nativeCallTargetsSchema = z.strictObject({
			call_site: z.string(),
			procedure: z.string().nullable(),
			status: z.enum([
				"direct",
				"resolved-indirect",
				"ambiguous",
				"unresolved",
				"not-call",
				"unavailable"
			]),
			mechanism: z.enum([
				"direct",
				"computed",
				"indirect",
				"unavailable"
			]),
			targets: z.array(z.strictObject({
				address: z.string(),
				procedure: z.string().nullable(),
				status: z.enum([
					"direct",
					"resolved-indirect",
					"candidate"
				]),
				basis: z.literal("provider-reference"),
				references: z.array(reference)
			})),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/contracts/decompileDirectory.js
var DECOMPILE_DIRECTORY_JOURNAL_NAME, DECOMPILE_DIRECTORY_INDEX_NAME, DECOMPILE_DIRECTORY_FUNCTIONS_DIRECTORY, DECOMPILE_DIRECTORY_VERSION, DECOMPILE_DIRECTORY_INLINE_FAILURE_LIMIT, DECOMPILE_DIRECTORY_INLINE_FAILURE_BYTES, layoutSchema, exportProviderSchema, bodySchema, functionStatusSchema, failureFields, failureSchema, countSchema, decompileDirectoryInputSchema, decompileDirectoryManifestSchema, decompileDirectoryFunctionSchema, decompileJournalHeaderSchema, decompileJournalFunctionSchema, decompileJournalLineSchema, decompileDirectoryIndexSchema, isDecompileFunctionRelativePath;
function init_decompileDirectory() {
	return (init_decompileDirectory = __esmMin((() => {
		init_digests();
		init_localPath();
		DECOMPILE_DIRECTORY_JOURNAL_NAME = "decompile-journal.jsonl";
		DECOMPILE_DIRECTORY_INDEX_NAME = "decompile-index.json";
		DECOMPILE_DIRECTORY_FUNCTIONS_DIRECTORY = "functions";
		DECOMPILE_DIRECTORY_VERSION = 1;
		DECOMPILE_DIRECTORY_INLINE_FAILURE_LIMIT = 32;
		DECOMPILE_DIRECTORY_INLINE_FAILURE_BYTES = 2048;
		layoutSchema = z.enum(["address", "dwarf"]);
		exportProviderSchema = z.strictObject({
			id: z.string().min(1),
			name: z.string().min(1),
			version: z.string().min(1).nullable()
		});
		bodySchema = z.discriminatedUnion("available", [z.strictObject({
			available: z.literal(false),
			reason: z.string().min(1)
		}), z.strictObject({
			available: z.literal(true),
			ranges: z.array(z.strictObject({
				start: z.string().min(1),
				end: z.string().min(1).describe("Inclusive last address of this body range.")
			})),
			non_contiguous: z.boolean()
		})]);
		functionStatusSchema = z.enum([
			"written",
			"failed",
			"external"
		]);
		failureFields = {
			address: z.string().min(1),
			code: z.string().min(1),
			message: z.string().min(1)
		};
		failureSchema = z.union([z.strictObject({
			...failureFields,
			name: z.string().nullable().describe("Observed name, or null when unknown.")
		}), z.strictObject(failureFields).describe("Name omitted to fit the inline text budget; the index retains the full observed name.")]);
		countSchema = (description) => z.number().int().min(0).describe(description);
		decompileDirectoryInputSchema = z.strictObject({
			output_directory: absoluteLocalPathStringSchema.describe("Absolute output directory. The parent must exist. The directory itself must be absent unless resume is true. One run at a time may use a directory; a second run is refused while the first holds it."),
			layout: layoutSchema.default("address").describe("address names files by canonical address. dwarf asks for compilation-unit paths and is reported unavailable when the provider has no such fact."),
			resume: z.boolean().default(false).describe("Continue a journal for the same target SHA-256, provider, analysis profile, and layout. Both digests must be known. Verified files and functions recorded as external are skipped, conflicting files are left unchanged, and functions not yet tried run before retries of recorded failures."),
			name: z.string().min(1).optional().describe("Case-sensitive literal substring of the provider function name."),
			namespace: z.string().min(1).optional().describe("Case-sensitive prefix of the provider function name, including any separator such as Foo:: or Class."),
			address_start: z.string().min(1).optional().describe("Inclusive lower bound as 0xoffset or space:0xoffset. Must use the same address space as address_end."),
			address_end: z.string().min(1).optional().describe("Inclusive upper bound as 0xoffset or space:0xoffset. Must use the same address space as address_start."),
			limit: z.number().int().min(1).optional().describe("Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume.")
		});
		decompileDirectoryManifestSchema = z.strictObject({
			output_directory: z.string().min(1).describe("Absolute directory containing the function files."),
			index_path: z.string().min(1).describe("Absolute path of the index. The index lists functions and does not contain pseudocode."),
			layout: layoutSchema,
			layout_status: z.enum(["address", "debug_layout_unavailable"]).describe("address when files are named by address on request. debug_layout_unavailable when dwarf was requested and no compilation-unit fact exists."),
			counts: z.strictObject({
				selected: countSchema("Functions matching the filter."),
				excluded: countSchema("Inventory functions excluded by the filter."),
				requested: countSchema("Functions this call attempted."),
				written: countSchema("Function files created by this call."),
				failed: countSchema("Functions this call could not write."),
				external: countSchema("Functions this call found procedure_info classifies as external. No file is written and no pseudocode is requested. A function without a matching procedure_info classification is decompiled as usual."),
				skipped: countSchema("Selected functions already settled: existing files that still hold the same bytes, whether recorded in the journal or found on disk, and functions the journal records as external."),
				remaining: countSchema("Selected functions not attempted because the limit was reached.")
			}),
			failures: z.array(failureSchema).max(32).describe("At most 32 failure details within 2,048 JSON-encoded UTF-8 bytes. Names may be omitted to preserve addresses and reasons; the index retains complete records."),
			failures_omitted: countSchema("Failure records omitted from failures because of the inline count or encoded-text budget."),
			provider: exportProviderSchema.describe("Provider that produced the pseudocode."),
			analysis_profile_digest: digestSchema.nullable().describe("Provider analysis-profile digest, or null when the provider did not commit one."),
			target_sha256: digestSchema.nullable().describe("SHA-256 of the analyzed target, or null when the observation has no file subject."),
			limitations: z.array(z.string()).describe("Limits of this export. Pseudocode is not included."),
			resume: z.boolean().describe("Whether this call continued a journal.")
		}).superRefine((manifest, context) => {
			const { counts } = manifest;
			if (counts.written + counts.failed + counts.external !== counts.requested) context.addIssue({
				code: "custom",
				path: ["counts", "requested"],
				message: "requested must equal written plus failed plus external"
			});
			if (counts.requested + counts.skipped + counts.remaining !== counts.selected) context.addIssue({
				code: "custom",
				path: ["counts", "selected"],
				message: "selected must equal requested plus skipped plus remaining"
			});
			if (manifest.failures.length + manifest.failures_omitted !== counts.failed) context.addIssue({
				code: "custom",
				path: ["failures_omitted"],
				message: "failures plus failures_omitted must equal failed"
			});
		});
		decompileDirectoryFunctionSchema = z.strictObject({
			address: z.string().min(1),
			name: z.string().nullable(),
			status: functionStatusSchema,
			relative_path: z.string().min(1).refine((path) => isDecompileFunctionRelativePath(path), "Function paths must remain inside functions/.").optional(),
			sha256: digestSchema.optional(),
			body: bodySchema,
			failure: z.strictObject({
				code: z.string().min(1),
				message: z.string().min(1)
			}).optional(),
			/** Complete provider caveats of the observations this attempt used. */
			limitations: z.array(z.string().min(1)).min(1).optional()
		}).superRefine((record, context) => {
			const valid = record.status === "written" ? record.relative_path !== undefined && record.sha256 !== undefined : record.status === "failed" ? record.failure !== undefined : record.relative_path === undefined && record.sha256 === undefined && record.failure === undefined;
			if (!valid) context.addIssue({
				code: "custom",
				path: ["status"],
				message: "Function record fields do not match its status."
			});
		});
		decompileJournalHeaderSchema = z.strictObject({
			kind: z.literal("header"),
			version: z.literal(1),
			target_sha256: digestSchema.nullable(),
			provider: exportProviderSchema,
			analysis_profile_digest: digestSchema.nullable(),
			layout: layoutSchema
		});
		decompileJournalFunctionSchema = decompileDirectoryFunctionSchema.safeExtend({ kind: z.literal("function") });
		decompileJournalLineSchema = z.discriminatedUnion("kind", [decompileJournalHeaderSchema, decompileJournalFunctionSchema]);
		decompileDirectoryIndexSchema = z.strictObject({
			version: z.literal(1),
			target_sha256: digestSchema.nullable(),
			provider: exportProviderSchema,
			analysis_profile_digest: digestSchema.nullable(),
			layout: layoutSchema,
			layout_status: z.enum(["address", "debug_layout_unavailable"]),
			limitations: z.array(z.string()),
			functions: z.array(decompileDirectoryFunctionSchema)
		});
		isDecompileFunctionRelativePath = (value) => {
			if (value.includes("\\") || value.includes("\0")) return false;
			const [directory, name, extra] = value.split("/");
			return extra === undefined && directory === "functions" && name !== undefined && /^[A-Za-z0-9._-]+\.c$/u.test(name);
		};
	})))();
}

//#endregion
export { DECOMPILE_DIRECTORY_FUNCTIONS_DIRECTORY, DECOMPILE_DIRECTORY_INDEX_NAME, DECOMPILE_DIRECTORY_INLINE_FAILURE_BYTES, DECOMPILE_DIRECTORY_JOURNAL_NAME, decompileDirectoryIndexSchema, decompileDirectoryInputSchema, decompileDirectoryManifestSchema, decompileJournalHeaderSchema, decompileJournalLineSchema, init_decompileDirectory, init_nativeInstruction, isDecompileFunctionRelativePath, nativeCallTargetsSchema, nativeInstructionInputSchema, nativeInstructionSchema };