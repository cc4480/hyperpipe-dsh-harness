import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisCapabilityUnavailableError, AnalysisError, AnalysisInputError, err, init_analysisErrorBase, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { NoBinaryOpenError, init_configurationErrors } from "./configurationErrors-Bko07jGO.js";
import { analysisInputErrorFromIssues, binaryArchitectureSchema, createEvidenceBundle, createImmutableEvidenceBundle, createResidualUnknown, evidenceBundleForTarget, evidenceBundleSchema, init_evidenceBundle, init_evidenceValidation, init_inputIssueProjection, init_rawBinary, init_residualUnknown, parseEvidenceBundle, parseImmutableEvidenceBundle, rawBinaryEntryPointSchema, safeParseImmutableEvidence, safeParseImmutableEvidenceBundle, updateResidualUnknown, validateResidualUnknownAddition } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { absoluteLocalPathStringSchema, compareUnicodeCodePoints, compositeKey, init_localPath, init_unicodeCodePointOrder, localPathStringSchema } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { BINARY_ARCHITECTURES, RAW_ONLY_ARCHITECTURES, analysisProfileSchema, analysisProfilesEqual, canonicalJsonDigestSteps, committedProviderSchema, committedProvidersEqual, createAnalysisProfile, digestSchema, evidenceLocationSchema, evidenceSemanticContent, init_analysisProfile, init_binaryTargetTypes, init_canonicalJsonDigestSteps, init_digests, init_evidence, init_evidenceSubject, init_relationshipCoverage, prefixedDigestSchema, rebindEvidenceSubjectTargetPath, rebindEvidenceToTargetPath, relationshipCoverageSchema, withEvidenceSubjectDeclaration } from "./evidence-2hD2u_3t.js";
import { freezeJsonSnapshot, init_immutableJson, init_jsonValue, jsonObjectSchema, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { AnalysisSnapshotMismatchError, EvidenceIntegrityError, init_evidenceErrors } from "./evidenceErrors-KDTmlFA4.js";
import { InvalidResidualUnknownGraphError, UnknownRegistryError, init_residualUnknownGraphError, init_unknownRegistryError } from "./jsonLines-BlurkU3b.js";
import { analysisErrorWithCleanupFailure, init_analysisErrorCleanup } from "./analysisErrorCleanup-DPdg_BmF.js";
import { analysisDetailSchema, init_analysisDetail, init_toolEffects, init_toolOutputSchemaPrimitives, requireOutputSchema, toolContractMetadata } from "./pngHeader-BES9fmIF.js";
import { ProviderCleanupError, init_providerCleanupError } from "./machoLoadCommands-D6Nqd4u1.js";
import { REA_WORKFLOW_PROVIDER, init_investigationProviders } from "./investigationProviders-D99iB-K4.js";
import { ENHANCED_TOOL_CONTRACTS, OFFICIAL_TOOL_CONTRACTS, init_enhancedToolContracts, init_officialToolContracts, init_toolOutputSchemaGroups, managedOutputSchemas } from "./artifactToolContracts-Cj6G1IHx.js";
import { createHash } from "node:crypto";
import { z } from "zod";
import canonicalize from "canonicalize";

//#region dist/application/binary/SessionProviderPolicy.js
var OFFICIAL_OPERATIONS, ENHANCED_OPERATIONS, routeProviderIdentity, routeAllowsSnapshotReplay;
function init_SessionProviderPolicy() {
	return (init_SessionProviderPolicy = __esmMin((() => {
		init_enhancedToolContracts();
		init_officialToolContracts();
		OFFICIAL_OPERATIONS = new Set(OFFICIAL_TOOL_CONTRACTS.map(({ name }) => name));
		ENHANCED_OPERATIONS = new Set(ENHANCED_TOOL_CONTRACTS.map(({ name }) => name));
		routeProviderIdentity = (route, operation) => {
			let selected = route.binding?.identity ?? route.identity;
			if (operation !== undefined) {
				const exact = route.capabilities.get(operation)?.provider;
				if (exact !== undefined) selected = exact;
				else if (ENHANCED_OPERATIONS.has(operation)) {
					const providers = new Map();
					for (const descriptor of route.capabilities.values()) if (descriptor.available && OFFICIAL_OPERATIONS.has(descriptor.operation)) providers.set(descriptor.provider.id, descriptor.provider);
					if (providers.size === 1) {
						const provider = providers.values().next().value;
						if (provider !== undefined) selected = provider;
					}
				}
			}
			return structuredClone(selected);
		};
		routeAllowsSnapshotReplay = (route, operation) => {
			const descriptor = route?.capabilities.get(operation);
			if (descriptor !== undefined) return descriptor.cachePolicy !== "live";
			return ![...route?.capabilities.values() ?? []].some(({ cachePolicy }) => cachePolicy === "live");
		};
	})))();
}

//#endregion
//#region dist/application/investigation/recordEvidenceSources.js
var withEvidenceSources, retainAnalysisResultSources, recordEvidenceSources;
function init_recordEvidenceSources() {
	return (init_recordEvidenceSources = __esmMin((() => {
		init_evidenceErrors();
		init_result();
		init_analysisErrorCore();
		withEvidenceSources = (result, sources) => sources.length === 0 ? result : {
			...result,
			sourceEvidence: sources
		};
		retainAnalysisResultSources = (operation, recordEvidence, result) => {
			const sources = result.sourceEvidence ?? [];
			const retained = sources.length > 0 && recordEvidence === undefined ? err(new AnalysisCapabilityUnavailableError("rea", operation, "Provider source Evidence requires an explicit retention owner.", { userMessage: "Use an analysis session that retains provider source Evidence, or supply an Evidence recorder when registering this adapter." })) : recordEvidenceSources(recordEvidence, sources);
			if (retained.ok) return result;
			if (result.ok) return retained;
			result.error.retainSecondaryFailure(retained.error);
			return result;
		};
		recordEvidenceSources = (recordEvidence, sources) => {
			for (const source of sources) {
				const recorded = recordEvidence?.(source);
				if (recorded !== undefined && !recorded.ok) return recorded;
			}
			return ok(null);
		};
	})))();
}

//#endregion
//#region dist/contracts/managed/managedToolContracts.js
var managedTargetInputSchema, managedArtifactInputSchema, managedMembersInputSchema, outputSchema, memberOutputSchema, nativeBoundaryOutputSchema, MANAGED_TOOL_CONTRACTS, isManagedToolName;
function init_managedToolContracts() {
	return (init_managedToolContracts = __esmMin((() => {
		init_toolOutputSchemaPrimitives();
		init_toolOutputSchemaGroups();
		init_toolEffects();
		init_localPath();
		init_analysisDetail();
		managedTargetInputSchema = z.strictObject({ path: absoluteLocalPathStringSchema.describe("Explicit absolute managed PE/CLI path; omit to reuse the previously selected managed target").optional() });
		managedArtifactInputSchema = managedTargetInputSchema.extend({ detail: analysisDetailSchema });
		managedMembersInputSchema = managedArtifactInputSchema.extend({ type_names: z.array(z.string().min(1).describe("Exact declaring-type full_name: namespace-qualified for top-level types (System.Threading.Monitor); nested types report their bare name, so it selects every nested type of that name")).min(1).refine((names) => new Set(names).size === names.length, { message: "type_names must not repeat a name" }).meta({ uniqueItems: true }).describe("Inspect only the fields, methods, call edges, and field accesses declared by these exact type full names, and the user strings their method bodies load; omit to inspect every type. Unmatched names are reported in selection.unmatched_type_names.").optional() });
		outputSchema = requireOutputSchema(managedOutputSchemas, "inspect_managed_artifact");
		memberOutputSchema = requireOutputSchema(managedOutputSchemas, "inspect_managed_members");
		nativeBoundaryOutputSchema = requireOutputSchema(managedOutputSchemas, "inspect_managed_native_boundaries");
		MANAGED_TOOL_CONTRACTS = [
			{
				name: "inspect_managed_artifact",
				retainedSummary: { evidenceParameters: "omit-detail" },
				...toolContractMetadata("inspect_managed_artifact"),
				description: "Inspect an explicit PE/CLI path, or the selected managed target, without loading or executing target code. Omitted or complete detail returns complete metadata inventories with original coverage. Select detail: \"summary\" on the first call for complete identity, PE/CLI, classification with its evidence, module/MVID, assembly, frameworks, returned-collection counts, coverage/issues and limitations. It retains complete Evidence and returns a distinct linked inspect_analysis_view summary. Page original references/resources/attributes with view kind managed and normalized_result.parent_evidence_id. Counts cover producer-returned rows; partial, unavailable or malformed metadata remains explicit and tokens remain build-local.",
				kind: "managed-provider",
				inputSchema: managedArtifactInputSchema,
				outputSchema,
				examples: [{
					title: "Example inspect managed artifact request",
					input: { path: "/tmp/Example.dll" }
				}, {
					title: "Inspect identity and coverage without unrelated metadata inventories",
					input: {
						path: "/tmp/Example.dll",
						detail: "summary"
					}
				}]
			},
			{
				name: "inspect_managed_members",
				retainedSummary: { evidenceParameters: "omit-detail" },
				...toolContractMetadata("inspect_managed_members"),
				description: "Inspect PE/CLI metadata members, signatures, raw CIL hashes, decoded-instruction-tuple hashes, separately reported exception regions, call edges, field-access anchors, and the #US string literals that ldstr loads, without loading or executing target code. Select type_names to decode only the members of those exact declaring types and the literals their bodies load, which keeps large assemblies such as a base class library within the representation budget. Metadata tokens are reported as build-local coordinates bound to the artifact SHA-256 and MVID; the tuple hash does not resolve them or fully commit control flow. Omitted or complete detail returns every collection, including the assembly-wide member_refs and exported_types, which type_names does not narrow. Select detail: \"summary\" for identity, metadata status, selection with unmatched names, coverage/issues, limitations and per-collection counts; it retains complete Evidence and returns a linked inspect_analysis_view summary. Page original rows with view kind managed-members, normalized_result.parent_evidence_id and collection types/exported_types/fields/methods/member_refs/call_edges/field_accesses/user_strings. Filter retained members by exact names/declaring_types and select fields; omit body to avoid returning IL anchors.",
				kind: "managed-provider",
				inputSchema: managedMembersInputSchema,
				outputSchema: memberOutputSchema,
				examples: [
					{
						title: "Example inspect managed members request",
						input: {}
					},
					{
						title: "Example inspect selected managed types request",
						input: {
							path: "/tmp/mscorlib.dll",
							type_names: ["System.Threading.Monitor"]
						}
					},
					{
						title: "Summarize selected managed types and retain their members",
						input: {
							path: "/tmp/mscorlib.dll",
							type_names: ["System.Threading.Monitor"],
							detail: "summary"
						}
					}
				]
			},
			{
				name: "inspect_managed_native_boundaries",
				...toolContractMetadata("inspect_managed_native_boundaries"),
				description: "Inspect PE/CLI ModuleRef, ImplMap/PInvoke declarations, CLI native-header indicators, and non-IL method implementation flags without loading or executing target code. Results are managed declarations and degraded native-boundary observations, not verified native exports or addresses.",
				kind: "managed-provider",
				inputSchema: managedTargetInputSchema,
				outputSchema: nativeBoundaryOutputSchema,
				examples: [{
					title: "Example inspect managed/native boundary request",
					input: {}
				}]
			}
		];
		isManagedToolName = (name) => MANAGED_TOOL_CONTRACTS.some((contract) => contract.name === name);
	})))();
}

//#endregion
//#region dist/domain/analysisSnapshot.js
var architectureSchema, formatSchema, kindSchema, subjectBaseSchema, subjectSchema, targetIdentitySchema, targetSchema, bindingSchema, entrySchema, workflowEntrySchema, analysisSnapshotSchema, preparedEntryBrand, preparedEntries, prepareSnapshotEntry, snapshotFileHeaderSchema, parsePreparedAnalysisSnapshot, contentDigest, snapshotContentDigest, evidenceContentDigest, snapshotExecutionProjection, canonicalJson, snapshotTarget, snapshotBinding, snapshotMatchesTarget, snapshotMatchesProfile, snapshotMatchesBinding, snapshotEvidenceForQuery, createAnalysisSnapshotWorkflowEntry, evidenceMatchesEntry, analysisQueryId, createAnalysisSnapshotEntry, validatedSnapshots, parseAnalysisSnapshot, authenticateSnapshot, immutableAnalysisSnapshot, sealSnapshot, restoreSnapshot, hasCanonicalQueryOrder, isCorrespondingEvidence, evidenceQueryKey, entryQueryKey, entryEvidenceKey, workflowEntryQueryKey, workflowEntryEvidenceKey, isWorkflowEvidence, evidenceMatchesWorkflowEntry, evidenceContentMetadata, serializeAnalysisSnapshot;
function init_analysisSnapshot() {
	return (init_analysisSnapshot = __esmMin((() => {
		init_evidenceSubject();
		init_unicodeCodePointOrder();
		init_localPath();
		init_analysisProfile();
		init_binaryTargetTypes();
		init_evidenceBundle();
		init_evidence();
		init_jsonValue();
		init_digests();
		init_canonicalJsonDigestSteps();
		init_immutableJson();
		init_rawBinary();
		init_relationshipCoverage();
		architectureSchema = z.enum(BINARY_ARCHITECTURES);
		formatSchema = z.enum([
			"analysis-database",
			"mach-o",
			"mach-o-universal",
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
			"dmg",
			"pkg",
			"intel-hex",
			"srec",
			"esp-image",
			"fit",
			"plist",
			"javascript",
			"source-map",
			"uimage"
		]);
		kindSchema = z.enum([
			"executable",
			"database",
			"archive",
			"artifact"
		]);
		subjectBaseSchema = z.object({
			path: localPathStringSchema,
			sha256: digestSchema
		});
		subjectSchema = withEvidenceSubjectDeclaration(subjectBaseSchema);
		targetIdentitySchema = z.object({
			sha256: digestSchema,
			kind: kindSchema,
			architecture: architectureSchema.nullable()
		});
		targetSchema = z.discriminatedUnion("format", [
			targetIdentitySchema.extend({
				format: z.enum(formatSchema.options.filter((format) => format !== "raw-binary" && format !== "gamecube-dol")),
				architecture: architectureSchema.exclude([...RAW_ONLY_ARCHITECTURES]).nullable()
			}),
			targetIdentitySchema.extend({
				format: z.literal("raw-binary"),
				kind: z.literal("executable"),
				architecture: binaryArchitectureSchema,
				entry_point: rawBinaryEntryPointSchema
			}),
			targetIdentitySchema.extend({
				format: z.literal("gamecube-dol"),
				kind: z.literal("executable"),
				architecture: z.literal("powerpc"),
				entry_point: rawBinaryEntryPointSchema
			})
		]);
		bindingSchema = z.object({
			provider: committedProviderSchema,
			analysis_profile: analysisProfileSchema
		}).superRefine((binding, context) => {
			if (!committedProvidersEqual(binding.provider, binding.analysis_profile.provider)) context.addIssue({
				code: "custom",
				path: ["provider"],
				message: "Snapshot binding provider does not match analysis profile"
			});
		});
		entrySchema = z.object({
			query_id: prefixedDigestSchema("query"),
			operation: z.string().min(1),
			parameters: jsonObjectSchema,
			execution: z.object({
				result: jsonValueSchema,
				raw_result: jsonValueSchema.nullable(),
				provider: committedProviderSchema,
				limitations: z.array(z.string()),
				relationship_coverage: relationshipCoverageSchema.nullable(),
				locations: z.array(evidenceLocationSchema),
				subject: subjectSchema.nullable()
			})
		});
		workflowEntrySchema = entrySchema.extend({ execution: entrySchema.shape.execution.extend({ analysis_profile: analysisProfileSchema }) });
		analysisSnapshotSchema = z.object({
			target: targetSchema,
			binding: bindingSchema,
			entries: z.array(entrySchema),
			workflow_entries: z.array(workflowEntrySchema),
			evidence_bundle: evidenceBundleSchema
		});
		preparedEntryBrand = Symbol("prepared-snapshot-entry");
		preparedEntries = new WeakMap();
		prepareSnapshotEntry = (input, kind) => {
			const handle = Object.freeze({ [preparedEntryBrand]: true });
			if (kind === "provider") {
				const entry = entrySchema.parse(input);
				const { result, raw_result, ...execution } = entry.execution;
				preparedEntries.set(handle, {
					kind,
					entry: {
						...entry,
						execution
					},
					digest: snapshotContentDigest(result, raw_result, execution)
				});
			} else {
				const entry = workflowEntrySchema.parse(input);
				const { result, raw_result, ...execution } = entry.execution;
				preparedEntries.set(handle, {
					kind,
					entry: {
						...entry,
						execution
					},
					digest: snapshotContentDigest(result, raw_result, execution)
				});
			}
			return handle;
		};
		snapshotFileHeaderSchema = z.object({
			target: targetSchema,
			binding: bindingSchema,
			evidence_bundle: z.unknown()
		});
		parsePreparedAnalysisSnapshot = (input, entries, workflowEntries) => {
			const header = snapshotFileHeaderSchema.parse(input);
			const bundle = parseImmutableEvidenceBundle(header.evidence_bundle);
			const providerRows = entries.map((handle) => {
				const row = preparedEntries.get(handle);
				if (row?.kind !== "provider") throw new TypeError("Analysis snapshot entry was not parsed in this realm");
				return row;
			});
			const workflowRows = workflowEntries.map((handle) => {
				const row = preparedEntries.get(handle);
				if (row?.kind !== "workflow") throw new TypeError("Analysis snapshot workflow entry was not parsed in this realm");
				return row;
			});
			const restored = sealSnapshot(restoreSnapshot(header, bundle, providerRows, workflowRows));
			for (const handle of [...entries, ...workflowEntries]) preparedEntries.delete(handle);
			return restored;
		};
		contentDigest = (value) => {
			const steps = canonicalJsonDigestSteps(value);
			let step = steps.next();
			while (!step.done) step = steps.next();
			return step.value;
		};
		snapshotContentDigest = (result, rawResult, execution) => {
			const metadata = jsonObjectSchema.parse({
				limitations: execution.limitations,
				locations: execution.locations,
				subject: execution.subject === null ? null : {
					local_path: execution.subject.path,
					sha256: execution.subject.sha256,
					format: execution.subject.format,
					architecture: execution.subject.architecture
				},
				relationship_coverage: execution.relationship_coverage
			});
			return contentDigest({
				...metadata,
				normalized_result: result,
				raw_result: rawResult
			});
		};
		evidenceContentDigest = (evidence) => {
			return contentDigest({
				...jsonObjectSchema.parse(evidenceContentMetadata(evidence)),
				normalized_result: evidence.normalized_result,
				raw_result: evidence.raw_result
			});
		};
		snapshotExecutionProjection = (execution, provider) => entrySchema.shape.execution.parse({
			result: execution.result,
			raw_result: execution.rawResult,
			provider,
			limitations: execution.limitations,
			relationship_coverage: execution.relationshipCoverage ?? null,
			locations: execution.locations,
			subject: execution.subject === null ? null : {
				...execution.subject,
				architecture: execution.subject.architecture ?? null
			}
		});
		canonicalJson = (value) => {
			const json = jsonValueSchema.parse(value);
			const encoded = canonicalize(json);
			if (encoded === undefined) throw new TypeError("RFC 8785 canonicalization rejected snapshot data");
			return encoded;
		};
		snapshotTarget = (target) => target.format === "raw-binary" ? {
			sha256: target.sha256,
			kind: target.kind,
			architecture: target.architecture,
			format: target.format,
			entry_point: target.entryPoint
		} : target.format === "gamecube-dol" ? {
			sha256: target.sha256,
			kind: target.kind,
			architecture: target.architecture,
			format: target.format,
			entry_point: target.entryPoint
		} : {
			sha256: target.sha256,
			kind: target.kind,
			architecture: target.architecture ?? null,
			format: target.format
		};
		snapshotBinding = (profile) => bindingSchema.parse({
			provider: profile.provider,
			analysis_profile: profile
		});
		snapshotMatchesTarget = (snapshot, target) => snapshot.sha256 === target.sha256 && snapshot.kind === target.kind && snapshot.format === target.format && snapshot.architecture === (target.architecture ?? null) && (snapshot.format !== "raw-binary" || target.format === "raw-binary" && snapshot.entry_point === target.entryPoint) && (snapshot.format !== "gamecube-dol" || target.format === "gamecube-dol" && snapshot.entry_point === target.entryPoint);
		snapshotMatchesProfile = (binding, profile) => committedProvidersEqual(binding.provider, profile.provider) && analysisProfilesEqual(binding.analysis_profile, profile);
		snapshotMatchesBinding = (snapshot, target, profile) => snapshotMatchesTarget(snapshot.target, target) && snapshotMatchesProfile(snapshot.binding, profile);
		snapshotEvidenceForQuery = (snapshot, query) => {
			const { target, bindingProfile, operation, parameters, provider, evidenceProfile } = query;
			if (!snapshotMatchesBinding(snapshot, target, bindingProfile)) return undefined;
			const encodedParameters = canonicalJson(parameters);
			const queryId = analysisQueryId(snapshot.target, snapshot.binding, operation, parameters);
			const entry = snapshot.entries.find((candidate) => candidate.query_id === queryId);
			const workflowEntry = snapshot.workflow_entries.find((candidate) => candidate.query_id === queryId);
			if (entry === undefined && workflowEntry === undefined) return undefined;
			let evidence;
			for (const record of snapshot.evidence_bundle.records) {
				if (!(record.subject?.digest.sha256 === target.sha256 && record.operation === operation && committedProvidersEqual(record.provider, provider) && record.analysis_profile !== null && analysisProfilesEqual(record.analysis_profile, evidenceProfile) && canonicalJson(record.parameters) === encodedParameters && (entry !== undefined && evidenceMatchesEntry(record, entry, snapshot) || workflowEntry !== undefined && evidenceMatchesWorkflowEntry(record, workflowEntry, snapshot)))) continue;
				if (evidence !== undefined && evidence.evidence_id !== record.evidence_id) return undefined;
				evidence = record;
			}
			return evidence === undefined ? undefined : rebindEvidenceToTargetPath(evidence, target);
		};
		createAnalysisSnapshotWorkflowEntry = (input) => {
			const { target, binding, operation, parameters, execution } = input;
			if (!committedProvidersEqual(execution.provider, execution.analysisProfile.provider)) throw new TypeError("Workflow snapshot execution provider does not match its profile");
			return {
				query_id: analysisQueryId(target, binding, operation, parameters),
				operation,
				parameters: jsonObjectSchema.parse(parameters),
				execution: {
					...snapshotExecutionProjection(execution, execution.analysisProfile.provider),
					analysis_profile: analysisProfileSchema.parse(execution.analysisProfile)
				}
			};
		};
		evidenceMatchesEntry = (evidence, entry, snapshot) => isCorrespondingEvidence(evidence, snapshot) && compositeKey([evidenceQueryKey(evidence), evidenceContentDigest(evidence)]) === entryEvidenceKey(entry, snapshot.binding);
		analysisQueryId = (target, binding, operation, parameters) => `query_${createHash("sha256").update(canonicalJson({
			target,
			binding,
			operation,
			parameters
		})).digest("hex")}`;
		createAnalysisSnapshotEntry = (input) => {
			const { target, binding, operation, parameters, execution } = input;
			if (execution.analysisProfile === undefined || !snapshotMatchesProfile(binding, execution.analysisProfile) || !committedProvidersEqual(execution.provider, binding.provider)) throw new TypeError("Snapshot execution does not match its provider/profile binding");
			return {
				query_id: analysisQueryId(target, binding, operation, parameters),
				operation,
				parameters: jsonObjectSchema.parse(parameters),
				execution: snapshotExecutionProjection(execution, binding.provider)
			};
		};
		validatedSnapshots = new WeakMap();
		parseAnalysisSnapshot = (input) => authenticateSnapshot(input).parsed;
		authenticateSnapshot = (input) => {
			if (typeof input === "object" && input !== null) {
				const owned = validatedSnapshots.get(input);
				if (owned !== undefined) return {
					parsed: owned,
					restored: owned
				};
			}
			const parsed = analysisSnapshotSchema.parse(input);
			const restored = restoreSnapshot(parsed, parseEvidenceBundle(parsed.evidence_bundle), parsed.entries.map((entry) => ({
				kind: "provider",
				entry,
				digest: snapshotContentDigest(entry.execution.result, entry.execution.raw_result, entry.execution)
			})), parsed.workflow_entries.map((entry) => ({
				kind: "workflow",
				entry,
				digest: snapshotContentDigest(entry.execution.result, entry.execution.raw_result, entry.execution)
			})));
			return {
				parsed,
				restored
			};
		};
		immutableAnalysisSnapshot = (input) => sealSnapshot(authenticateSnapshot(input).restored);
		sealSnapshot = (snapshot) => {
			for (const entry of [...snapshot.entries, ...snapshot.workflow_entries]) {
				freezeJsonSnapshot(entry.execution.result);
				freezeJsonSnapshot(entry.execution.raw_result);
			}
			freezeJsonSnapshot(snapshot);
			validatedSnapshots.set(snapshot, snapshot);
			return snapshot;
		};
		restoreSnapshot = (header, bundle, providerRows, workflowRows) => {
			const scopedEvidence = evidenceBundleForTarget(bundle, header.target.sha256);
			if (scopedEvidence.records.length !== bundle.records.length || scopedEvidence.unknowns.length !== bundle.unknowns.length) throw new TypeError("Analysis snapshot evidence contains records for another target");
			if (!hasCanonicalQueryOrder(providerRows.map(({ entry }) => entry))) throw new TypeError("Analysis snapshot entries are not canonical");
			if (!hasCanonicalQueryOrder(workflowRows.map(({ entry }) => entry))) throw new TypeError("Analysis snapshot workflow entries are not canonical");
			const ids = new Set();
			const corresponding = new Set();
			const matching = new Map();
			for (const evidence of bundle.records) {
				if (evidence.predicate_type !== "rea.analysis" || evidence.authority !== "shipped-artifact" || evidence.subject?.digest.sha256 !== header.target.sha256 || evidence.analysis_profile === null || evidence.confidence !== "observed" && evidence.confidence !== "derived") continue;
				if (evidence.confidence === "observed" && !isCorrespondingEvidence(evidence, header)) continue;
				const query = compositeKey([evidence.confidence, evidenceQueryKey(evidence)]);
				corresponding.add(query);
				matching.set(compositeKey([query, evidenceContentDigest(evidence)]), evidence);
			}
			const find = (query, digest, label, operation) => {
				const evidence = matching.get(compositeKey([query, digest]));
				if (evidence !== undefined) return evidence;
				throw new TypeError(corresponding.has(query) ? `Analysis snapshot ${label} ${operation} differs from its Evidence record` : `Analysis snapshot ${label} ${operation} has no profile-bound Evidence record`);
			};
			const checkId = (entry, workflow) => {
				const expected = analysisQueryId(header.target, header.binding, entry.operation, entry.parameters);
				if (entry.query_id !== expected) throw new TypeError(workflow ? "Analysis snapshot workflow query identifier does not match" : "Analysis snapshot query identifier does not match");
				if (ids.has(entry.query_id)) throw new TypeError("Analysis snapshot contains duplicate queries");
				ids.add(entry.query_id);
			};
			const entries = providerRows.map(({ entry, digest }) => {
				if (!committedProvidersEqual(entry.execution.provider, header.binding.provider)) throw new TypeError("Analysis snapshot entry provider does not match");
				checkId(entry, false);
				const evidence = find(compositeKey(["observed", entryQueryKey(entry, header.binding)]), digest, "entry", entry.operation);
				return {
					...entry,
					execution: {
						...entry.execution,
						result: evidence.normalized_result,
						raw_result: evidence.raw_result
					}
				};
			});
			const workflow_entries = workflowRows.map(({ entry, digest }) => {
				const provider = entry.execution.analysis_profile.provider;
				if (!committedProvidersEqual(entry.execution.provider, provider)) throw new TypeError("Analysis snapshot workflow entry provider does not match its profile");
				checkId(entry, true);
				const evidence = find(compositeKey(["derived", workflowEntryQueryKey(entry)]), digest, "workflow entry", entry.operation);
				return {
					...entry,
					execution: {
						...entry.execution,
						result: evidence.normalized_result,
						raw_result: evidence.raw_result
					}
				};
			});
			return {
				target: header.target,
				binding: header.binding,
				entries,
				workflow_entries,
				evidence_bundle: bundle
			};
		};
		hasCanonicalQueryOrder = (entries) => {
			let previous;
			for (const { query_id: queryId } of entries) {
				if (previous !== undefined && compareUnicodeCodePoints(previous, queryId) > 0) return false;
				previous = queryId;
			}
			return true;
		};
		isCorrespondingEvidence = (evidence, snapshot) => evidence.predicate_type === "rea.analysis" && evidence.confidence === "observed" && evidence.authority === "shipped-artifact" && evidence.subject?.digest.sha256 === snapshot.target.sha256 && evidence.analysis_profile !== null && analysisProfilesEqual(evidence.analysis_profile, snapshot.binding.analysis_profile);
		evidenceQueryKey = (evidence) => contentDigest({
			operation: evidence.operation,
			parameters: evidence.parameters,
			provider: evidence.provider,
			analysis_profile: evidence.analysis_profile
		});
		entryQueryKey = (entry, binding) => contentDigest({
			operation: entry.operation,
			parameters: entry.parameters,
			provider: entry.execution.provider,
			analysis_profile: binding.analysis_profile
		});
		entryEvidenceKey = (entry, binding) => compositeKey([entryQueryKey(entry, binding), snapshotContentDigest(entry.execution.result, entry.execution.raw_result, entry.execution)]);
		workflowEntryQueryKey = (entry) => contentDigest({
			operation: entry.operation,
			parameters: entry.parameters,
			provider: entry.execution.provider,
			analysis_profile: entry.execution.analysis_profile
		});
		workflowEntryEvidenceKey = (entry) => compositeKey([workflowEntryQueryKey(entry), snapshotContentDigest(entry.execution.result, entry.execution.raw_result, entry.execution)]);
		isWorkflowEvidence = (evidence, snapshot, entry) => evidence.predicate_type === "rea.analysis" && evidence.confidence === "derived" && evidence.authority === "shipped-artifact" && evidence.subject?.digest.sha256 === snapshot.target.sha256 && evidence.analysis_profile !== null && analysisProfilesEqual(evidence.analysis_profile, entry.execution.analysis_profile) && committedProvidersEqual(evidence.provider, entry.execution.provider);
		evidenceMatchesWorkflowEntry = (evidence, entry, snapshot) => isWorkflowEvidence(evidence, snapshot, entry) && compositeKey([evidenceQueryKey(evidence), evidenceContentDigest(evidence)]) === workflowEntryEvidenceKey(entry);
		evidenceContentMetadata = (evidence) => {
			return {
				limitations: evidence.limitations,
				relationship_coverage: evidence.relationship_coverage,
				locations: evidence.locations,
				subject: evidence.subject === null ? null : {
					local_path: evidence.subject.local_path,
					sha256: evidence.subject.digest.sha256,
					format: evidence.subject.format,
					architecture: evidence.subject.architecture
				}
			};
		};
		serializeAnalysisSnapshot = (snapshot) => `${canonicalJson(parseAnalysisSnapshot(snapshot))}\n`;
	})))();
}

//#endregion
//#region dist/application/binary/AnalysisSnapshotReplayBinding.js
var snapshotReplayBinding;
function init_AnalysisSnapshotReplayBinding() {
	return (init_AnalysisSnapshotReplayBinding = __esmMin((() => {
		snapshotReplayBinding = (evidence, records) => {
			if (evidence.evidence_links.length === 0) return { evidenceId: evidence.evidence_id };
			const sources = [];
			for (const id of evidence.evidence_links) {
				const source = records.get(id);
				if (source === undefined) return null;
				sources.push(source);
			}
			return {
				evidenceId: evidence.evidence_id,
				sourceEvidence: Object.freeze(sources)
			};
		};
	})))();
}

//#endregion
//#region dist/application/binary/AnalysisSnapshotCache.js
var RELATIONSHIP_OPERATIONS, RESOURCE_SCOPED_OPERATIONS, STATEFUL_OPERATIONS, CURSOR_DEFAULT_OPERATIONS, DOCUMENT_SCOPED_OPERATIONS, SNAPSHOT_CACHE_ENTRY_CEILING, isSnapshotCacheable, requiresNativeSourceAdmissionBeforeReplay, AnalysisSnapshotCache;
function init_AnalysisSnapshotCache() {
	return (init_AnalysisSnapshotCache = __esmMin((() => {
		init_evidenceErrors();
		init_configurationErrors();
		init_evidence();
		init_result();
		init_analysisSnapshot();
		init_officialToolContracts();
		init_unicodeCodePointOrder();
		init_AnalysisSnapshotReplayBinding();
		RELATIONSHIP_OPERATIONS = new Set(["procedure_callers", "procedure_callees"]);
		RESOURCE_SCOPED_OPERATIONS = new Set([
			"decode_interface_builder",
			"inspect_asset_catalog",
			"inspect_keyed_archive",
			"trace_dylib_resolution"
		]);
		STATEFUL_OPERATIONS = new Set([
			"health",
			"current_address",
			"current_procedure",
			"current_document",
			"goto_address",
			"list_documents"
		]);
		CURSOR_DEFAULT_OPERATIONS = new Set([
			"address_name",
			"comment",
			"inline_comment",
			"next_address",
			"prev_address",
			"xrefs"
		]);
		DOCUMENT_SCOPED_OPERATIONS = new Set(OFFICIAL_TOOL_CONTRACTS.map(({ name }) => name).filter((name) => name !== "current_document" && name !== "list_documents"));
		SNAPSHOT_CACHE_ENTRY_CEILING = 1e4;
		isSnapshotCacheable = (operation, descriptor, parameters) => !STATEFUL_OPERATIONS.has(operation) && !RESOURCE_SCOPED_OPERATIONS.has(operation) && (!DOCUMENT_SCOPED_OPERATIONS.has(operation) || typeof parameters.document === "string") && (!CURSOR_DEFAULT_OPERATIONS.has(operation) || typeof parameters.address === "string") && descriptor?.effects.mutatesArtifact === false && descriptor.cachePolicy !== "live" && (descriptor.cachePolicy === "snapshot" || descriptor.effects.mayWriteFilesystem === false) && descriptor.effects.changesPermissions === false;
		requiresNativeSourceAdmissionBeforeReplay = (providerId) => process.platform === "win32" && providerId === "ghidra";
		AnalysisSnapshotCache = class {
			#entries = new Map();
			#replayBindings = new Map();
			#workflowEntries = new Map();
			#target;
			#binding;
			/** Whether staged entries belong to the supplied target and profile. */
			matches(target, profile) {
				return this.#target === undefined && this.#binding === undefined || this.#target !== undefined && this.#binding !== undefined && profile !== undefined && snapshotMatchesTarget(this.#target, target) && snapshotMatchesProfile(this.#binding, profile);
			}
			/** Replace cache state when the target or selected profile changes. */
			select(target, profile) {
				if (!this.matches(target, profile)) this.#clearEntries();
				this.#target = snapshotTarget(target);
				this.#binding = snapshotBinding(profile);
			}
			/** Merge already-validated entries and return the new-entry count. */
			stage(snapshot) {
				snapshot = immutableAnalysisSnapshot(snapshot);
				if (this.#target !== undefined && JSON.stringify(this.#target) !== JSON.stringify(snapshot.target) || this.#binding !== undefined && !snapshotMatchesProfile(this.#binding, snapshot.binding.analysis_profile)) this.#clearEntries();
				this.#target = structuredClone(snapshot.target);
				this.#binding = structuredClone(snapshot.binding);
				let imported = 0;
				const stagedQueryIds = new Set();
				for (const entry of snapshot.entries) {
					if (!this.#entries.has(entry.query_id) && !this.#hasCapacity()) continue;
					if (!this.#entries.has(entry.query_id)) imported += 1;
					this.#entries.set(entry.query_id, entry);
					stagedQueryIds.add(entry.query_id);
					this.#replayBindings.delete(entry.query_id);
				}
				const evidenceByQuery = new Map();
				const records = new Map(snapshot.evidence_bundle.records.map((record) => [record.evidence_id, record]));
				const ambiguous = new Set();
				for (const evidence of snapshot.evidence_bundle.records) {
					const queryId = analysisQueryId(snapshot.target, snapshot.binding, evidence.operation, evidence.parameters);
					if (!stagedQueryIds.has(queryId)) continue;
					const entry = this.#entries.get(queryId);
					if (entry === undefined || !evidenceMatchesEntry(evidence, entry, snapshot)) continue;
					const previous = evidenceByQuery.get(queryId);
					if (previous !== undefined && previous.evidence_id !== evidence.evidence_id) ambiguous.add(queryId);
					else evidenceByQuery.set(queryId, evidence);
				}
				for (const [queryId, evidence] of evidenceByQuery) {
					this.#replayBindings.set(queryId, ambiguous.has(queryId) ? null : snapshotReplayBinding(evidence, records));
				}
				for (const entry of snapshot.workflow_entries) {
					if (!this.#workflowEntries.has(entry.query_id) && !this.#hasCapacity()) continue;
					if (!this.#workflowEntries.has(entry.query_id)) imported += 1;
					this.#workflowEntries.set(entry.query_id, entry);
				}
				return imported;
			}
			/** Refresh subject bindings backed by replaced authenticated metadata. */
			refreshEvidenceMetadata(replacements) {
				if (replacements.length === 0 || this.#target === undefined || this.#binding === undefined) return;
				const currentRecords = new Map(replacements.map(({ current }) => [current.evidence_id, current]));
				for (const [queryId, binding] of this.#replayBindings) {
					if (binding === null || binding.sourceEvidence === undefined) continue;
					const sources = binding.sourceEvidence;
					if (!sources.some((source) => currentRecords.has(source.evidence_id))) continue;
					this.#replayBindings.set(queryId, {
						evidenceId: binding.evidenceId,
						sourceEvidence: Object.freeze(sources.map((source) => currentRecords.get(source.evidence_id) ?? source))
					});
				}
				const header = {
					target: this.#target,
					binding: this.#binding
				};
				for (const { previous, current } of replacements) {
					if (current.subject === null || previous.subject?.local_path === current.subject.local_path) continue;
					const queryId = analysisQueryId(header.target, header.binding, previous.operation, previous.parameters);
					const entry = this.#entries.get(queryId);
					if (entry !== undefined && entry.execution.subject !== null && evidenceMatchesEntry(previous, entry, header)) this.#entries.set(queryId, {
						...entry,
						execution: {
							...entry.execution,
							subject: {
								...entry.execution.subject,
								path: current.subject.local_path
							}
						}
					});
					const workflow = this.#workflowEntries.get(queryId);
					if (workflow !== undefined && workflow.execution.subject !== null && evidenceMatchesWorkflowEntry(previous, workflow, header)) this.#workflowEntries.set(queryId, {
						...workflow,
						execution: {
							...workflow.execution,
							subject: {
								...workflow.execution.subject,
								path: current.subject.local_path
							}
						}
					});
				}
			}
			/** Build a complete snapshot for an active target. */
			export(target, profile, evidenceBundle) {
				if (target === undefined || profile === undefined) return err(new NoBinaryOpenError());
				try {
					const snapshotTargetIdentity = snapshotTarget(target);
					const binding = snapshotBinding(profile);
					const entries = [...this.#entries.values()].filter((entry) => entry.execution.subject?.sha256 === target.sha256).sort((left, right) => compareUnicodeCodePoints(left.query_id, right.query_id));
					const workflows = [...this.#workflowEntries.values()].filter((entry) => entry.execution.subject?.sha256 === target.sha256).sort((left, right) => compareUnicodeCodePoints(left.query_id, right.query_id));
					return ok(parseAnalysisSnapshot({
						target: snapshotTargetIdentity,
						binding,
						entries,
						workflow_entries: workflows,
						evidence_bundle: evidenceBundle
					}));
				} catch (cause) {
					return err(new EvidenceIntegrityError("Analysis snapshot validation failed", { cause }));
				}
			}
			/** Validate target identity, merge evidence atomically, then stage entries. */
			import(snapshot, active, mergeEvidence) {
				let validated;
				try {
					validated = immutableAnalysisSnapshot(snapshot);
				} catch (cause) {
					return err(new EvidenceIntegrityError("Analysis snapshot validation failed", { cause }));
				}
				if (active !== undefined && (!snapshotMatchesTarget(validated.target, active.target) || !snapshotMatchesProfile(validated.binding, active.profile))) return err(new AnalysisSnapshotMismatchError("Analysis snapshot profile_mismatch: target, provider, or analysis profile does not match the active binary"));
				const importedEvidence = mergeEvidence(validated.evidence_bundle);
				return importedEvidence.ok ? ok(this.stage(validated)) : importedEvidence;
			}
			/** Return canonical entries for persistence. */
			entries() {
				return [...this.#entries.values()].sort((left, right) => compareUnicodeCodePoints(left.query_id, right.query_id)).map((entry) => structuredClone(entry));
			}
			/** Return canonical composed-workflow entries for persistence. */
			workflowEntries() {
				return [...this.#workflowEntries.values()].sort((left, right) => compareUnicodeCodePoints(left.query_id, right.query_id)).map((entry) => structuredClone(entry));
			}
			/** Record one exact derived workflow result unless the shared cache is full. */
			recordWorkflow(input) {
				this.select(input.target, input.profile);
				const queryId = analysisQueryId(snapshotTarget(input.target), snapshotBinding(input.profile), input.operation, input.parameters);
				if (!this.#workflowEntries.has(queryId) && !this.#hasCapacity()) return;
				const entry = createAnalysisSnapshotWorkflowEntry({
					target: snapshotTarget(input.target),
					binding: snapshotBinding(input.profile),
					operation: input.operation,
					parameters: input.parameters,
					execution: input.execution
				});
				this.#workflowEntries.set(entry.query_id, entry);
			}
			/** Replay an exact provider-specific query, marking its cached provenance. */
			lookup(target, profile, operation, parameters) {
				const queryId = analysisQueryId(snapshotTarget(target), snapshotBinding(profile), operation, parameters);
				const cached = this.#entries.get(queryId);
				if (cached === undefined) return undefined;
				const binding = this.#replayBindings.get(queryId);
				if (binding === null) return undefined;
				const cachedSubject = cached.execution.subject;
				const subject = cachedSubject == null ? null : rebindEvidenceSubjectTargetPath({
					path: cachedSubject.path,
					sha256: cachedSubject.sha256,
					format: cachedSubject.format,
					...cachedSubject.architecture === null ? {} : { architecture: cachedSubject.architecture }
				}, target);
				const execution = structuredClone({
					...binding === undefined ? {} : { evidenceId: binding.evidenceId },
					result: cached.execution.result,
					rawResult: cached.execution.raw_result,
					provider: cached.execution.provider,
					analysisProfile: structuredClone(profile),
					limitations: [...cached.execution.limitations, "Loaded from a local REA analysis snapshot; this call did not re-run the provider."],
					...cached.execution.relationship_coverage === null && RELATIONSHIP_OPERATIONS.has(operation) ? { relationshipCoverage: {
						status: "unknown",
						reason: "Snapshot entry does not report relationship coverage."
					} } : cached.execution.relationship_coverage === null ? {} : { relationshipCoverage: cached.execution.relationship_coverage },
					locations: cached.execution.locations,
					subject: subject ?? null
				});
				return binding?.sourceEvidence === undefined ? execution : {
					...execution,
					sourceEvidence: binding.sourceEvidence
				};
			}
			/** Record one successful immutable call unless the cache is full. */
			record(input) {
				const { target, profile, operation, parameters, execution } = input;
				this.select(target, profile);
				if (execution.referencesTruncated === true) return;
				if ((execution.sourceEvidence?.length ?? 0) > 0) return;
				const queryId = analysisQueryId(snapshotTarget(target), snapshotBinding(profile), operation, parameters);
				if (!this.#entries.has(queryId) && !this.#hasCapacity()) return;
				const entry = createAnalysisSnapshotEntry({
					target: snapshotTarget(target),
					binding: snapshotBinding(profile),
					operation,
					parameters,
					execution: {
						...execution,
						subject: execution.subject === undefined ? {
							path: target.path,
							sha256: target.sha256,
							format: target.format,
							...target.architecture === undefined ? {} : { architecture: target.architecture }
						} : execution.subject
					}
				});
				this.#entries.set(entry.query_id, entry);
				if (execution.evidenceId === undefined) this.#replayBindings.delete(entry.query_id);
				else this.#replayBindings.set(entry.query_id, { evidenceId: execution.evidenceId });
			}
			/** Forget all target-bound entries. */
			clear() {
				this.#clearEntries();
				this.#target = undefined;
				this.#binding = undefined;
			}
			#clearEntries() {
				this.#entries.clear();
				this.#replayBindings.clear();
				this.#workflowEntries.clear();
			}
			#hasCapacity() {
				return this.#entries.size + this.#workflowEntries.size < SNAPSHOT_CACHE_ENTRY_CEILING;
			}
		};
	})))();
}

//#endregion
//#region dist/application/WorkflowAnalysisProfile.js
var workflowAnalysisProfile;
function init_WorkflowAnalysisProfile() {
	return (init_WorkflowAnalysisProfile = __esmMin((() => {
		init_analysisProfile();
		init_investigationProviders();
		workflowAnalysisProfile = (upstream, operation) => createAnalysisProfile(REA_WORKFLOW_PROVIDER, {
			upstream_analysis_profile: upstream,
			source_limitations: "provider-operation-caveats-v1",
			...operation === "binary_overview" ? { workflow_revision: 4 } : operation === "batch_decompile" || operation === "get_call_graph" || operation === "trace_feature" ? { workflow_revision: 3 } : { workflow_revision: 1 }
		});
	})))();
}

//#endregion
//#region dist/application/binary/ProfilelessNativeWorkflowSnapshot.js
var profilelessNativeDispatchProfile, isProfilelessNativeDispatchSnapshot, hasOnlyProfilelessNativeDispatchEntries;
function init_ProfilelessNativeWorkflowSnapshot() {
	return (init_ProfilelessNativeWorkflowSnapshot = __esmMin((() => {
		init_analysisProfile();
		init_analysisSnapshot();
		init_WorkflowAnalysisProfile();
		profilelessNativeDispatchProfile = (route) => {
			const descriptor = route.capabilities.get("inspect_native_dispatch_metadata");
			const profile = descriptor?.analysisProfile;
			if (descriptor === undefined || descriptor.operation !== "inspect_native_dispatch_metadata" || !descriptor.available || descriptor.provider.id !== "native-macos" || profile === undefined || profile.provider.id !== descriptor.provider.id || profile.provider.name !== descriptor.provider.name || profile.provider.version.length === 0) return undefined;
			return structuredClone(profile);
		};
		isProfilelessNativeDispatchSnapshot = (snapshot, target, profile) => snapshotMatchesBinding(snapshot, target, profile) && snapshot.entries.length === 0 && hasOnlyProfilelessNativeDispatchEntries(snapshot.workflow_entries, profile);
		hasOnlyProfilelessNativeDispatchEntries = (entries, profile) => entries.length > 0 && entries.every((entry) => entry.operation === "inspect_native_dispatch_metadata" && analysisProfilesEqual(entry.execution.analysis_profile, workflowAnalysisProfile(profile, entry.operation)));
	})))();
}

//#endregion
//#region dist/application/investigation/EvidenceLedger.js
var EvidenceLedger, readLedgerEvidence, unknownRevisionKey, recordsAgree, displayMetadataAgree;
function init_EvidenceLedger() {
	return (init_EvidenceLedger = __esmMin((() => {
		init_residualUnknownGraphError();
		init_evidenceBundle();
		init_analysisErrorCore();
		init_evidenceErrors();
		init_unknownRegistryError();
		init_evidence();
		init_evidenceValidation();
		init_residualUnknown();
		init_result();
		init_unicodeCodePointOrder();
		init_inputIssueProjection();
		EvidenceLedger = class {
			#records = new Map();
			#unknownRevisions = new Map();
			#unknownHeads = new Map();
			/** Record evidence idempotently; conflicting content is rejected. */
			record(input) {
				const authenticated = readLedgerEvidence(input, "Evidence record validation failed");
				if (!authenticated.ok) return authenticated;
				const evidence = authenticated.value;
				const existing = this.#records.get(evidence.evidence_id);
				if (existing !== undefined) {
					if (existing === evidence) return ok("duplicate");
					return recordsAgree(existing, evidence) ? ok("duplicate") : err(new EvidenceIntegrityError("Conflicting evidence record"));
				}
				this.#records.set(evidence.evidence_id, evidence);
				return ok("added");
			}
			/** Validate an entire bundle before atomically merging its records. */
			import(input) {
				const parsed = safeParseImmutableEvidenceBundle(input);
				if (!parsed.ok) {
					const { kind, message, cause } = parsed.error;
					if (kind === "single-record") return err(new AnalysisInputError("import_evidence_bundle", {
						cause,
						userMessage: message
					}));
					return err(new EvidenceIntegrityError("Evidence bundle validation failed", {
						cause,
						userMessage: message
					}));
				}
				const bundle = parsed.value;
				const recordChanges = new Map();
				let recordsAdded = 0;
				const replacements = [];
				for (const evidence of bundle.records) {
					const existing = this.#records.get(evidence.evidence_id);
					if (existing === undefined) {
						recordChanges.set(evidence.evidence_id, evidence);
						recordsAdded += 1;
						continue;
					}
					if (!recordsAgree(existing, evidence)) return err(new EvidenceIntegrityError("Conflicting evidence record"));
					if (!displayMetadataAgree(existing, evidence)) {
						recordChanges.set(evidence.evidence_id, evidence);
						replacements.push({
							kind: "metadata",
							previous: existing,
							current: evidence
						});
					}
				}
				if (bundle.unknowns.length === 0) {
					for (const evidence of recordChanges.values()) this.#records.set(evidence.evidence_id, evidence);
					return ok({
						recordsAdded,
						unknownsAdded: 0,
						changed: recordChanges.size > 0,
						replacements
					});
				}
				const pending = new Map(this.#records);
				for (const evidence of recordChanges.values()) pending.set(evidence.evidence_id, evidence);
				const pendingUnknowns = new Map(this.#unknownRevisions);
				let unknownsAdded = 0;
				for (const unknown of bundle.unknowns) {
					const key = unknownRevisionKey(unknown);
					const existing = pendingUnknowns.get(key);
					if (existing !== undefined && existing.revision_digest !== unknown.revision_digest) return err(new EvidenceIntegrityError("Conflicting unknown revision", {
						userMessage: "The incoming residual-unknown history conflicts with a revision retained in this session. Inspect each history in a separate session; importing the unchanged bundle into this session cannot reconcile them.",
						diagnostics: {
							unknown_id: unknown.unknown_id,
							revision: unknown.revision
						}
					}));
					pendingUnknowns.set(key, unknown);
					if (existing === undefined) unknownsAdded += 1;
				}
				const checked = this.#validateCandidate(pending, pendingUnknowns);
				if (!checked.ok) {
					return err(new EvidenceIntegrityError("Evidence bundle unknown registry failed", { cause: checked.error }));
				}
				this.#commit(checked.value);
				return ok({
					recordsAdded,
					unknownsAdded,
					changed: recordChanges.size > 0 || unknownsAdded > 0,
					replacements
				});
			}
			/** Export records in deterministic, semantically irrelevant ID order. */
			export() {
				return structuredClone(createEvidenceBundle([...this.#records.values()], [...this.#unknownRevisions.values()]));
			}
			/** Borrow an authenticated immutable bundle without copying its records. */
			immutableBundle() {
				return createImmutableEvidenceBundle([...this.#records.values()], [...this.#unknownRevisions.values()]);
			}
			/** Borrow immutable source records without constructing or hashing a bundle. */
			recordsForAnalysis() {
				return [...this.#records.values()];
			}
			/** Check whether one immutable Evidence ID is present in this ledger. */
			has(evidenceId) {
				return this.#records.has(evidenceId);
			}
			/** Return a detached immutable Evidence value by semantic ID. */
			get(evidenceId) {
				const evidence = this.#records.get(evidenceId);
				return evidence === undefined ? undefined : structuredClone(evidence);
			}
			/** Borrow authenticated immutable Evidence for read-only analysis without a full clone. */
			forAnalysis(evidenceId) {
				return this.#records.get(evidenceId);
			}
			/** Create one approved unknown and atomically append its mutation evidence. */
			recordUnknown(input, mutationEvidence) {
				const authenticated = readLedgerEvidence(mutationEvidence, "Unknown mutation evidence is invalid");
				if (!authenticated.ok) return authenticated;
				const parsedMutation = authenticated.value;
				let unknown;
				try {
					unknown = createResidualUnknown(input, parsedMutation.evidence_id, parsedMutation.subject?.digest.sha256 ?? null);
				} catch (cause) {
					if (!(cause instanceof z.ZodError)) throw cause;
					return err(analysisInputErrorFromIssues("record_unknown", cause.issues, input, { cause }));
				}
				if (this.#unknownHeads.has(unknown.unknown_id)) return err(new UnknownRegistryError("already-exists"));
				return this.#appendUnknown(unknown, parsedMutation);
			}
			/** Atomically record derived Evidence and a linked residual unknown. */
			recordWithUnknown(evidenceInput, input, mutationInput) {
				const authenticatedEvidence = readLedgerEvidence(evidenceInput, "Atomic Evidence validation failed");
				if (!authenticatedEvidence.ok) return authenticatedEvidence;
				const authenticatedMutation = readLedgerEvidence(mutationInput, "Atomic Evidence validation failed");
				if (!authenticatedMutation.ok) return authenticatedMutation;
				const evidence = authenticatedEvidence.value;
				const mutation = authenticatedMutation.value;
				const existingEvidence = this.#records.get(evidence.evidence_id);
				if (existingEvidence !== undefined && !recordsAgree(existingEvidence, evidence)) return err(new EvidenceIntegrityError("Conflicting evidence record"));
				let unknown;
				try {
					unknown = createResidualUnknown(input, mutation.evidence_id, mutation.subject?.digest.sha256 ?? null);
				} catch (cause) {
					if (!(cause instanceof z.ZodError)) throw cause;
					return err(new UnknownRegistryError("invalid-transition", { cause }));
				}
				const creationUnknown = this.#unknownRevisions.get(unknownRevisionKey(unknown));
				if (creationUnknown !== undefined) {
					if (creationUnknown.revision_digest !== unknown.revision_digest) return err(new UnknownRegistryError("already-exists"));
					const checked = this.#appendIncremental([evidence]);
					if (!checked.ok) return checked;
					return ok(null);
				}
				const checked = this.#appendIncremental([evidence, mutation], unknown);
				if (!checked.ok) return checked;
				return ok(structuredClone(unknown));
			}
			/** Apply one approved full-state update using optimistic revision matching. */
			updateUnknown(input, mutationEvidence) {
				const current = this.#unknownHeads.get(input.unknown_id);
				if (current === undefined) return err(new UnknownRegistryError("not-found"));
				if (current.revision !== input.expected_revision) return err(new UnknownRegistryError("revision-conflict"));
				let unknown;
				try {
					unknown = updateResidualUnknown(current, input, mutationEvidence.evidence_id);
				} catch (cause) {
					if (!(cause instanceof z.ZodError)) throw cause;
					return err(analysisInputErrorFromIssues("update_unknown", cause.issues, input, { cause }));
				}
				const authenticated = readLedgerEvidence(mutationEvidence, "Unknown mutation evidence is invalid");
				if (!authenticated.ok) return authenticated;
				return this.#appendUnknown(unknown, authenticated.value);
			}
			/** Query current heads in stable ID order. */
			listUnknowns(filters = {}) {
				return this.listUnknownsPage(filters).items;
			}
			/** Select a stable page of current heads before detaching record payloads. */
			listUnknownsPage(query = {}) {
				const offset = query.offset ?? 0;
				const matching = [...this.#unknownHeads.values()].filter((unknown) => (query.status === undefined || unknown.status === query.status) && (query.severity === undefined || unknown.severity === query.severity) && (query.domain === undefined || unknown.domain === query.domain)).sort((left, right) => compareUnicodeCodePoints(left.unknown_id, right.unknown_id));
				const start = Math.min(offset, matching.length);
				const end = query.limit === undefined ? undefined : start + Math.min(query.limit, matching.length - start);
				const page = matching.slice(start, end);
				const nextOffset = offset <= matching.length && start + page.length < matching.length ? start + page.length : null;
				return {
					items: page.map((unknown) => structuredClone(unknown)),
					total: matching.length,
					offset,
					next_offset: nextOffset
				};
			}
			/** Return current resolution validity; imported invalid states are rejected. */
			verifyUnknownResolution(unknownId) {
				const unknown = this.#unknownHeads.get(unknownId);
				if (unknown === undefined) return err(new UnknownRegistryError("not-found"));
				return ok({
					valid: unknown.status === "resolved",
					truthVerified: unknown.resolution?.disposition === "verified",
					unknown: structuredClone(unknown)
				});
			}
			/** Clear records when the owning session closes. */
			clear() {
				this.#records.clear();
				this.#unknownRevisions.clear();
				this.#unknownHeads.clear();
			}
			#appendUnknown(unknown, mutationEvidence) {
				const checked = this.#appendIncremental([mutationEvidence], unknown);
				if (!checked.ok) return checked;
				return ok(structuredClone(unknown));
			}
			/** Incoming records were authenticated and sealed at the ingestion boundary. */
			#appendIncremental(records, unknown) {
				const additions = new Map();
				for (const evidence of records) {
					const existing = additions.get(evidence.evidence_id) ?? this.#records.get(evidence.evidence_id);
					if (existing !== undefined) {
						if (!recordsAgree(existing, evidence)) return err(new EvidenceIntegrityError("Conflicting evidence record"));
						continue;
					}
					additions.set(evidence.evidence_id, evidence);
				}
				const unknownKey = unknown === undefined ? undefined : unknownRevisionKey(unknown);
				if (unknownKey !== undefined && this.#unknownRevisions.has(unknownKey)) return err(new UnknownRegistryError("integrity"));
				if (unknown !== undefined) try {
					validateResidualUnknownAddition(unknown, {
						get: (id) => additions.get(id) ?? this.#records.get(id),
						has: (id) => additions.has(id) || this.#records.has(id)
					}, this.#unknownHeads);
				} catch (cause) {
					if (!(cause instanceof InvalidResidualUnknownGraphError)) throw cause;
					return err(new UnknownRegistryError(cause.constraint, { cause }));
				}
				for (const [id, evidence] of additions) this.#records.set(id, evidence);
				if (unknown !== undefined && unknownKey !== undefined) {
					this.#unknownRevisions.set(unknownKey, unknown);
					this.#unknownHeads.set(unknown.unknown_id, unknown);
				}
				return ok(undefined);
			}
			/** Return the sealed candidate facts that the commit will adopt. */
			#validateCandidate(records, unknowns) {
				try {
					return ok(createImmutableEvidenceBundle([...records.values()], [...unknowns.values()]));
				} catch (cause) {
					if (!(cause instanceof z.ZodError) && !(cause instanceof InvalidResidualUnknownGraphError)) throw cause;
					return err(new UnknownRegistryError(cause instanceof InvalidResidualUnknownGraphError ? cause.constraint : "integrity", { cause }));
				}
			}
			#commit(bundle) {
				const records = new Map(bundle.records.map((evidence) => [evidence.evidence_id, evidence]));
				const unknownRevisions = new Map(bundle.unknowns.map((unknown) => [unknownRevisionKey(unknown), unknown]));
				const unknownHeads = new Map();
				for (const unknown of bundle.unknowns) {
					const head = unknownHeads.get(unknown.unknown_id);
					if (head === undefined || head.revision < unknown.revision) unknownHeads.set(unknown.unknown_id, unknown);
				}
				this.#records = records;
				this.#unknownRevisions = unknownRevisions;
				this.#unknownHeads = unknownHeads;
			}
		};
		readLedgerEvidence = (input, message) => {
			const checked = safeParseImmutableEvidence(input);
			return checked.ok ? checked : err(new EvidenceIntegrityError(message, { cause: checked.error }));
		};
		unknownRevisionKey = (unknown) => `${unknown.unknown_id}:${String(unknown.revision)}`;
		recordsAgree = (left, right) => canonicalize(evidenceSemanticContent(left)) === canonicalize(evidenceSemanticContent(right));
		displayMetadataAgree = (left, right) => left.subject?.name === right.subject?.name && left.subject?.local_path === right.subject?.local_path && left.caller_input_path === right.caller_input_path;
	})))();
}

//#endregion
//#region dist/application/AnalysisClientCleanup.js
var closeAnalysisClient;
function init_AnalysisClientCleanup() {
	return (init_AnalysisClientCleanup = __esmMin((() => {
		init_providerCleanupError();
		init_result();
		init_analysisErrorBase();
		closeAnalysisClient = async (client, providerId, options = {}) => {
			const reported = new Set();
			const report = (failure) => {
				if (reported.has(failure)) return;
				reported.add(failure);
				options.onCleanupFailure?.(failure);
			};
			let result;
			try {
				result = await client.close({
					...options,
					...options.onCleanupFailure === undefined ? {} : { onCleanupFailure: report }
				});
			} catch (cause) {
				const failure = cause instanceof AnalysisError && cause.cleanupIncomplete ? cause : new ProviderCleanupError(providerId, ["provider-client"], { reason: "provider client close rejected unexpectedly" }, { cause });
				result = err(failure);
			}
			if (!result.ok) report(result.error);
			return result;
		};
	})))();
}

//#endregion
//#region dist/application/binary/BundleResourceSession.js
var BUNDLE_NATIVE_RESOURCE_OPERATIONS, BUNDLE_ARTIFACT_RESOURCE_OPERATIONS, BUNDLE_RESOURCE_OPERATIONS, combineBundleResourceClients;
function init_BundleResourceSession() {
	return (init_BundleResourceSession = __esmMin((() => {
		init_analysisErrorCore();
		init_analysisErrorCleanup();
		init_result();
		init_AnalysisClientCleanup();
		BUNDLE_NATIVE_RESOURCE_OPERATIONS = new Set(["inspect_plist"]);
		BUNDLE_ARTIFACT_RESOURCE_OPERATIONS = new Set([
			"decode_interface_builder",
			"inspect_asset_catalog",
			"inspect_keyed_archive"
		]);
		BUNDLE_RESOURCE_OPERATIONS = new Set([...BUNDLE_NATIVE_RESOURCE_OPERATIONS, ...BUNDLE_ARTIFACT_RESOURCE_OPERATIONS]);
		combineBundleResourceClients = (artifactClient, nativeClient) => ({
			execute: (operation, parameters, options) => {
				if (operation === "health") return artifactClient.execute(operation, parameters, options);
				if (!BUNDLE_RESOURCE_OPERATIONS.has(operation)) return Promise.resolve(err(new AnalysisCapabilityUnavailableError("bundle-resources", operation, "This session provides read-only app resource inspection only.")));
				return BUNDLE_NATIVE_RESOURCE_OPERATIONS.has(operation) ? nativeClient.execute(operation, parameters, options) : artifactClient.execute(operation, parameters, options);
			},
			close: async (options) => {
				const [artifact, native] = await Promise.all([closeAnalysisClient(artifactClient, "bundle-resources", options), closeAnalysisClient(nativeClient, "bundle-resources", options)]);
				if (!artifact.ok && !native.ok) {
					const failure = analysisErrorWithCleanupFailure(artifact.error, native.error, "close_binary");
					if (artifact.error.cleanupIncomplete && native.error.cleanupIncomplete) failure.bindCleanupDependencies([artifact.error, native.error]);
					return err(failure);
				}
				if (!artifact.ok) return artifact;
				if (!native.ok) return native;
				return ok(null);
			}
		});
	})))();
}

//#endregion
export { AnalysisSnapshotCache, BUNDLE_ARTIFACT_RESOURCE_OPERATIONS, BUNDLE_RESOURCE_OPERATIONS, EvidenceLedger, MANAGED_TOOL_CONTRACTS, closeAnalysisClient, hasOnlyProfilelessNativeDispatchEntries, init_AnalysisClientCleanup, init_AnalysisSnapshotCache, init_BundleResourceSession, init_EvidenceLedger, init_ProfilelessNativeWorkflowSnapshot, init_SessionProviderPolicy, init_WorkflowAnalysisProfile, init_analysisSnapshot, init_managedToolContracts, init_recordEvidenceSources, isManagedToolName, isProfilelessNativeDispatchSnapshot, isSnapshotCacheable, managedMembersInputSchema, managedTargetInputSchema, parsePreparedAnalysisSnapshot, prepareSnapshotEntry, profilelessNativeDispatchProfile, recordEvidenceSources, requiresNativeSourceAdmissionBeforeReplay, retainAnalysisResultSources, routeAllowsSnapshotReplay, routeProviderIdentity, serializeAnalysisSnapshot, snapshotEvidenceForQuery, snapshotMatchesBinding, snapshotMatchesTarget, snapshotTarget, withEvidenceSources, workflowAnalysisProfile };