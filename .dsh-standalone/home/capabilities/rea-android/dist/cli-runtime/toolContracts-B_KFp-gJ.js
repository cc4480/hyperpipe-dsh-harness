import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisInputError, err, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS, JAVASCRIPT_APPLICATION_NODE_KINDS, JAVASCRIPT_SEMANTIC_NODE_KINDS, JAVASCRIPT_SEMANTIC_RELATIONS, JAVASCRIPT_SEMANTIC_RELATION_FAMILIES, JavaScriptSemanticEvidenceContextRegistry, analysisProviderSelectorSchema, analysisSettingIdSchema, analysisSettingIds, analysisSettingValueSchema, artifactGraphDigest, artifactIdForContent, artifactInventoryResultSchema, artifactManifestId, binaryArchitectureSchema, browserAllowedOriginsSchema, browserEndpointSchema, canonicalJson, completeApplicationCoverage, createJavaScriptApplicationEdge, createJavaScriptApplicationGraph, createJavaScriptApplicationNode, createJavaScriptSemanticGraph, createJavaScriptSemanticGraphNode, devicetreeSchema, evidenceBundleSchema, evidenceInputSchema, functionComparisonInputSchema, hasCompleteInventoryCoverage, init_analysisSettingDefinitions, init_artifactGraph, init_artifactIdentity, init_artifactInventoryEvidence, init_browserDeadline, init_browserObservation, init_canonicalOrdering, init_comparisonSemantics, init_devicetree, init_evidenceBundle, init_evidenceReference, init_evidenceValidation, init_functionComparisonSchemas, init_inputIssueProjection, init_javascriptAnalysisResourceControls, init_javascriptApplicationAnalysis, init_javascriptApplicationEvidenceSchemas, init_javascriptApplicationGraph, init_javascriptApplicationGraphSchemas, init_javascriptSemanticGraph, init_javascriptSemanticGraphSchemas, init_javascriptSourceCoordinates, init_peResources, init_providerSelection, init_rawBinary, init_residualUnknown, inspectDevicetreeInputSchema, inspectPeResourcesInputSchema, isValidatedImmutableJavaScriptApplicationGraph, javaScriptSemanticEvidenceContextSchema, javaScriptSemanticNodeSchema, javaScriptSemanticRelationSchema, javaScriptSemanticUnknownSchema, javascriptApplicationAnalysisResultSchema, javascriptApplicationGraphSchema, javascriptSourceRangeContains, javascriptSourceRangeKey, javascriptSourceRangeSchema, logicalPathEscapesRoot, mergeJavaScriptApplicationNodes, normalizeJoinedLogicalPath, occurrenceIdForLocation, partialApplicationCoverage, peResourcesSchema, projectInputIssues, rawBinaryEntryPointSchema, rawBinarySelectionError, readEvidenceBundle, recordUnknownInputSchema, recordedBrowserObservationEndpointSchema, safeParseEvidence, uniqueSorted, uniqueSortedBy, updateUnknownInputSchema, webRuntimeCommandTimeoutSchema } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { absoluteLocalPathStringSchema, compareUnicodeCodePoints, compositeKey, init_localPath, init_unicodeCodePointOrder, isPathWithinRoot, localPathStringSchema } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { createEvidence, digestCanonicalValue, digestSchema, evidenceAuthoritySchema, evidenceSchema, init_canonicalDigest, init_digests, init_evidence, prefixedDigestSchema, providerSchema } from "./evidence-2hD2u_3t.js";
import { STABLE_IDENTIFIER_PATTERN, analysisDetailOutputSchemaOf, analysisDetailSchema, analysisViewResultSchema, androidClassSummaryViewResultSchema, androidComponentSummaryViewResultSchema, androidComponentsViewResultSchema, androidInputSchemas, androidJniInspectionInputSchema, androidJniPageViewResultSchema, androidJniSummaryViewResultSchema, androidManifestViewResultSchema, androidMethodSummaryViewResultSchema, androidPackageInspectionInputSchema, androidPackageSummaryViewResultSchema, androidResultSchemas, androidSymbolInspectionInputSchemas, binaryLayoutSchema, binaryLayoutSummaryViewResultSchema, binarySessionInputSchema, browserCompletenessSchema, browserVersionSchema, cdpDomSnapshotSchema, cdpScriptMetadataSchema, cdpScriptSourceSchema, classifyBrowserCompleteness, compareOffsetDateTimeInstants, compareSourceToBundleInputSchema, createHistoricalSourceGraph, createWebTextArtifact, dartAotInspectionInputSchema, dartAotSummaryViewResultSchema, devicetreeSummaryViewResultSchema, emptyArraySchema, evidenceResultOf, flutterInputSchemas, flutterResultSchemas, init_analysisDetail, init_analysisView, init_androidAnalysis, init_binaryLayout, init_browserCompleteness, init_browserObservationSchemas, init_byteEntropy, init_cdpObservationSchemas, init_emptyArraySchema, init_flutterBuildAnalysis, init_nativeExports, init_offsetDateTime, init_processScenario, init_referenceSourceGraph, init_sessionStatusContract, init_sourceToBundleComparisonSchemas, init_sourceToBundleView, init_stringPatterns, init_toolEffects, init_toolOutputSchemaPrimitives, init_webContentArtifact, inspectAnalysisViewInputSchema, inspectBinaryLayoutInputSchema, inspectByteEntropyInputSchema, inspectNativeExportsInputSchema, nativeExportsSchema, nativeExportsSummaryViewResultSchema, offsetDateTimeInstantFromEpochMilliseconds, offsetDateTimeSchema, parseOffsetDateTimeInstant, processScenarioSchema, requireOutputSchema, sourceToBundleComparisonResultSchema, sourceToBundlePageViewResultSchema, sourceToBundleSummaryViewResultSchema, sourceToBundleViewRequestSchema, toolContractMetadata, utcDateTimeSchema, webPageInspectionSchema } from "./pngHeader-BES9fmIF.js";
import { executableFormatHintSchema, init_dosCom } from "./dosCom-DqZYG2tJ.js";
import { APK_SIGNATURE_TOOL_CONTRACTS, FRIDA_TOOL_CONTRACTS, adbInputSchemas, adbResultSchemas, addressContextInputSchema, apktoolInputSchemas, apktoolResultSchemas, appleIpsSchema, artifactComparisonInputSchema, bundleComparisonMcpInputSchema, elfNotesSchema, getEvidenceBundleInputSchema, importEvidenceBundleInputSchema, init_adbDeviceAnalysis, init_apkSignatureToolContracts, init_apktoolResourceAnalysis, init_appleIps, init_elfNotes, init_fridaToolContracts, init_functionMatchingContracts, init_guidanceContracts, init_jebAnalysis, init_kernelModule, init_peCertificates, init_peImports, init_peLoadConfig, init_recordedCrash, init_sessionToolSchemas, inspectAppleIpsInputSchema, inspectElfNotesInputSchema, inspectKernelModuleInputSchema, inspectPeCertificatesInputSchema, inspectPeImportsInputSchema, inspectPeLoadConfigInputSchema, inspectRecordedCrashInputSchema, jebInputSchemas, jebResultSchemas, kernelModuleSchema, listUnknownsInputSchema, matchNativeFunctionsInputSchema, navigationContextInputSchema, peCertificatesSchema, peImportsSchema, peLoadConfigSchema, processComparisonInputSchema, readGuidanceSectionInputSchema, readGuidanceSectionOutputSchema, recordedCrashSchema, searchGuidanceInputSchema, searchGuidanceOutputSchema, verifyUnknownResolutionInputSchema } from "./guidanceContracts-CkSV5uSf.js";
import { analysisErrorProjectionSchema, init_errorSchemas } from "./errorSchemas-CQcctlpS.js";
import { androidApplicationProjectionResultSchema, applicationInventoryProjectionInputSchema, bridgeCandidateCoverageSchema, init_androidApplication, init_bridgeCandidateProjection, init_mobileApplicationGraphProjection, init_nativeConvention, isSwiftRuntimeLibrary, nativeRuntimeConvention, projectCartesianCandidates, projectedBridgeCandidateSchema, projectedComponentSchema, projectedFileComponents, projectedInventoryEntries, projectionCoverage, projectionEvidenceIdSchema, projectionPathSchema, unavailableComponentSchema } from "./androidApplication-5zJ1h9MI.js";
import { guidedWorkflowsInputSchema, guidedWorkflowsOutputSchema, init_guidedWorkflowSchemas } from "./guidedWorkflowSchemas-vLmfHf7h.js";
import { BUILTIN_RESOURCE_METHODS, BUILTIN_RESOURCE_RELEASE_METHODS, BUILTIN_RESOURCE_SPECIFIERS, ELECTRON_MODULE, RETURNED_REFERENCE_WIDENING_LIMITATION, SemanticPropertyPathCoverage, argumentValue, assignmentValueSources, calleeName, childNodes, clearSemanticValueCaches, collectJavaScriptIdentityWritesSteps, collectSemanticCallable, collectSemanticModuleLink, collectSemanticReferences, collectSemanticReferencesSteps, collectSemanticReturns, commonJsExportApplicability, commonJsRuntimeExportValues, completeSemanticSteps, createAmbientPathResolver, createSemanticModuleInterop, createSemanticOpaqueGlobalObserver, createSemanticReturnedReferences, currentSemanticScope, electronExportPath, electronMemberPath, evaluateSemanticBinding, evaluateSemanticExpression, evaluateSemanticProvenance, evaluateSemanticProvenanceAtRead, hasSemanticCreateRequireFactoryOrigin, hasUncertainTypeOnlyModuleSideEffect, immutableSemanticBindings, immutableSemanticScopes, indexCommonJsExportReceiversSteps, indexJavaScriptAmbientWritesSteps, indexSemanticOpaqueEffects, init_javascriptAstValues, init_javascriptBuiltinResourceMethods, init_javascriptCommonJsExportReceivers, init_javascriptElectronMemberWrites, init_javascriptExportReturnShapeProjection, init_javascriptModuleDeclaration, init_javascriptModuleInterop, init_javascriptRuntimeObservation, init_javascriptRuntimeReconciliationSchemas, init_javascriptSemanticAliasSelections, init_javascriptSemanticAmbientWrites, init_javascriptSemanticCallableResults, init_javascriptSemanticCoverage, init_javascriptSemanticEvaluationOrder, init_javascriptSemanticGetterResults, init_javascriptSemanticIterationSources, init_javascriptSemanticMutationInitializers, init_javascriptSemanticObjectReferences, init_javascriptSemanticOpaqueEffects, init_javascriptSemanticPrimitives, init_javascriptSemanticProjectedSources, init_javascriptSemanticProjection, init_javascriptSemanticPropertyKeys, init_javascriptSemanticPropertyPaths, init_javascriptSemanticProvenance, init_javascriptSemanticReferenceSources, init_javascriptSemanticRequireOrigin, init_javascriptSemanticResourceLimits, init_javascriptSemanticReturnedReferences, init_javascriptSemanticReturns, init_javascriptSemanticSlots, init_javascriptSemanticState, init_javascriptSemanticTraversal, init_javascriptSemanticValues, init_javascriptSourceParser, init_javascriptStaticAnalysisHelpers, invalidateSemanticRequireDelegateWrites, isErasedJavaScriptDeclaration, isErasedJavaScriptValueChild, isNullishJavaScriptSyntax, isTypeOnlyImportDeclaration, isTypeOnlyImportSpecifier, isUnmodeledJavaScriptRuntimeScope, isUnmodifiedGlobalReference, isUnshadowedGlobal, javaScriptExpressionWrapperTarget, javaScriptProgramStrictness, javaScriptRuntimeContext, javascriptRuntimeKindSchema, javascriptRuntimeObservationSchema, javascriptRuntimeReconciliationResultSchema, joinSemanticPropertyPaths, moduleFactory, modulePropertyName, observePossibleCommonJsDelegateWrite, parseJavaScriptSource, projectJavaScriptExportReturnShapes, range, readExactJavaScriptLiteral, reconcileJavaScriptRuntimeInputSchema, recordSemanticValueLimit, resolveSemanticBindingFromScope, resolveSemanticBindingState, resolveSemanticModuleCallables, retainSemanticAmbientEffect, runtimeFunctionParameters, semanticAliasSelectionChoices, semanticArrayIndex, semanticArrayPropertyReferences, semanticBindingAtRead, semanticBindingCanBeRebound, semanticBindingId, semanticBindingLookupAt, semanticBindingLookupFromScope, semanticBranchMayBeSkipped, semanticBuiltinNamespacePath, semanticCallableIdForNode, semanticCallableResultExpressions, semanticCallableResultKind, semanticCaptureOrderingIdentity, semanticCapturedSelectionsAfterPropertyRead, semanticClassAccessorReferences, semanticClassCandidates, semanticClassPropertyReferences, semanticComputedMethodKey, semanticContainer, semanticCopiedReferencePath, semanticCoverage, semanticEffectTiming, semanticEffectTimingWithinActivation, semanticFinalObjectProperty, semanticFinalObjectStringProperty, semanticGetterReceiverReferences, semanticGlobalProcessOrigin, semanticGlobalProcessPathOrigin, semanticIdentifierRole, semanticImportEqualsSpecifier, semanticIterationCardinality, semanticIterationSources, semanticKnownArrayIteration, semanticKnownSymbolKey, semanticMemberChain, semanticMutableBuiltinOrigin, semanticMutationInitializers, semanticNormalizeCapturedSelections, semanticObjectAccessorReferences, semanticObjectPatternKeys, semanticObjectPropertyReferences, semanticOpaqueBindingEffects, semanticOpaqueBindingReadMayHaveChanged, semanticOpaqueGlobalMayHaveChanged, semanticOpaqueNameMayHaveChanged, semanticOriginalGlobalProcessAt, semanticPrimitiveSet, semanticPriorStatementMayExit, semanticProjectedSourceFactsAtRead, semanticPropertyPathKeyMatches, semanticPropertyReadSources, semanticReferenceRole, semanticReferenceSourcesInactive, semanticRequireExportsIdentity, semanticRequireLoaderAt, semanticRequireOrigin, semanticResolutionBlocked, semanticResourceLimitReason, semanticRuntimeExportValueSources, semanticScopeExitEffect, semanticScopeId, semanticSelectedReferenceSlot, semanticShiftCapturedSelections, semanticStableInitializer, semanticStaticPropertyKey, semanticStaticPropertyName, semanticTopLevelEffectFollowsCapture, semanticVariableScope, semanticWriteSiteReadsFirst, semanticWriteSiteTarget, semanticWriteTargets, staticJavaScriptTruthiness, staticObjectProperty, traverseJavaScriptAst, traverseJavaScriptAstSteps, traverseJavaScriptValueAst, traverseJavaScriptValueAstSteps, unwrapJavaScriptExpression } from "./javascriptExportReturnShapeProjection-DRDDy--g.js";
import { ARTIFACT_TOOL_CONTRACTS, ENHANCED_TOOL_CONTRACTS, OFFICIAL_TOOL_CONTRACTS, byteEntropyOutputSchema, callPathInputSchema, changedBehaviorInputSchema, examplesFor, init_artifactToolContracts, init_callPathSchemas, init_changedBehavior, init_enhancedToolContracts, init_officialToolContracts, init_reconstructionVerificationSchemas, init_staticRuntimeCorrelation, init_toolContractHelpers, init_toolOutputSchemaGroups, reconstructionVerificationInputSchema, sessionOutputSchemas, staticRuntimeCorrelationInputSchema } from "./artifactToolContracts-Cj6G1IHx.js";
import { isAbsolute, posix, win32 } from "node:path";
import { createHash } from "node:crypto";
import { z } from "zod";
import * as t from "@babel/types";

//#region dist/contracts/analysisSettingsContracts.js
var inspectAnalysisSettingsInputSchema, updateAnalysisSettingsInputSchema, descriptor, analysisSettingsResultSchema, updateAnalysisSettingsResultSchema, ANALYSIS_SETTINGS_TOOL_CONTRACTS;
function init_analysisSettingsContracts() {
	return (init_analysisSettingsContracts = __esmMin((() => {
		init_errorSchemas();
		init_analysisSettingDefinitions();
		init_toolEffects();
		inspectAnalysisSettingsInputSchema = z.strictObject({
			settings: z.array(analysisSettingIdSchema).max(analysisSettingIds.length).optional(),
			operation: z.string().min(1).optional(),
			provider: z.string().min(1).optional()
		});
		updateAnalysisSettingsInputSchema = z.strictObject({
			changes: z.array(z.union([...analysisSettingIds.map((setting) => z.strictObject({
				setting: z.literal(setting),
				action: z.literal("set"),
				value: analysisSettingValueSchema(setting)
			})), z.strictObject({
				setting: analysisSettingIdSchema,
				action: z.literal("reset")
			})])).min(1).max(analysisSettingIds.length),
			expected_revision: z.number().int().nonnegative().optional()
		});
		descriptor = z.strictObject({
			setting: analysisSettingIdSchema,
			value: z.number().nullable().optional(),
			launch_value: z.number().nullable().optional(),
			default_value: z.number().nullable(),
			source: z.enum([
				"default",
				"setting",
				"runtime",
				"invalid"
			]),
			configuration_error: analysisErrorProjectionSchema.optional(),
			unit: z.enum([
				"bytes",
				"ms",
				"seconds",
				"MiB"
			]),
			minimum: z.number(),
			maximum: z.number(),
			applies_at: z.enum([
				"next_operation",
				"next_worker",
				"next_startup"
			]),
			provider: z.string(),
			operations: z.array(z.string()),
			environment: z.string().optional(),
			parameter: z.string().optional(),
			agent_editable: z.literal(true)
		});
		analysisSettingsResultSchema = z.strictObject({
			revision: z.number().int().nonnegative(),
			scope: z.literal("rea-runtime"),
			active_values: z.strictObject({ status: z.literal("not_observed") }),
			settings: z.array(descriptor),
			constraints: z.array(z.strictObject({
				control: z.string(),
				authority: z.enum([
					"operator",
					"external",
					"fixed"
				]),
				value: z.number().nullable(),
				unit: z.string(),
				observation: z.enum(["known", "unknown"]),
				recovery: z.string()
			})).optional()
		});
		updateAnalysisSettingsResultSchema = analysisSettingsResultSchema.extend({
			changed: z.boolean(),
			changes: z.array(z.strictObject({
				setting: analysisSettingIdSchema,
				old_value: z.number().nullable().optional(),
				new_value: z.number().nullable().optional()
			})),
			active_work_changed: z.literal(false),
			rea_restart_required: z.literal(false)
		});
		ANALYSIS_SETTINGS_TOOL_CONTRACTS = [{
			name: "inspect_analysis_settings",
			...toolContractMetadata("inspect_analysis_settings"),
			kind: "application",
			description: "Inspect REA's editable runtime admission sizes, deadlines and worker heaps, their bounds, launch values and application points. No active target is required. Filters intersect. If an error already names a setting and its bounds, update_analysis_settings can be called directly. Explicit per-call arguments override runtime defaults. Active worker values are not observed by this configuration view.",
			inputSchema: inspectAnalysisSettingsInputSchema,
			outputSchema: analysisSettingsResultSchema,
			examples: [{
				title: "Inspect archive header admission",
				input: { settings: ["asar.max_header_bytes"] }
			}]
		}, {
			name: "update_analysis_settings",
			...toolContractMetadata("update_analysis_settings"),
			kind: "application",
			description: "When REA names an adjustable limit, atomically set or reset its runtime default, then retry once work and cleanup have settled. No inspection call is required when the error supplies the bounds. Changes apply only to new work, survive target close/open, and disappear on REA restart. Reset restores launch configuration. Does not edit files, restart providers, raise host limits, or override explicit per-call arguments.",
			inputSchema: updateAnalysisSettingsInputSchema,
			outputSchema: updateAnalysisSettingsResultSchema,
			examples: [{
				title: "Raise ASAR header admission for a retry",
				input: { changes: [{
					setting: "asar.max_header_bytes",
					action: "set",
					value: 33554432
				}] }
			}]
		}];
	})))();
}

//#endregion
//#region dist/contracts/analysisViewApiSurfaceExample.js
var API_SURFACE_EXAMPLE;
function init_analysisViewApiSurfaceExample() {
	return (init_analysisViewApiSurfaceExample = __esmMin((() => {
		API_SURFACE_EXAMPLE = {
			input: {
				source: {
					kind: "retained-evidence",
					evidence_id: "ev_1cfc841a51d771fb713db42cab9979d799226b4b88efab7d9616ca4ef9316ad6"
				},
				view: {
					kind: "api-surface",
					offset: 0,
					limit: 50
				}
			},
			output: {
				parent_evidence_id: "ev_1cfc841a51d771fb713db42cab9979d799226b4b88efab7d9616ca4ef9316ad6",
				parent_operation: "inspect_web_network_capture",
				parent_digest: "1cfc841a51d771fb713db42cab9979d799226b4b88efab7d9616ca4ef9316ad6",
				view_digest: "fea1ecf2d7c23f1a25f4f2e1ba6b538a8d6e9c6a8748dad3a756a44bad64e3c2",
				artifact: {
					path: "/fixtures/api-surface.har",
					sha256: "bf58e2c06e55bfe7e0628157c4ad027ce0aeb81a10e8edef8a7f95b8e5f14225"
				},
				coverage: {
					status: "page",
					examined: 1,
					total: 1,
					next_offset: null,
					exhausted: true
				},
				limitations: ["Grouping does not establish handler identity, URL-space schemas or causality.", "HAR text without an encoding declaration is producer-decoded Unicode. Unsupported declared body encodings remain opaque; original body bytes remain unknown unless content explicitly uses valid base64. Declared sizes are preserved independently of retained bytes. mitmproxy 12.2.3 SaveHar may report null optional postData.text; that null is retained and omitted only from the upstream validation copy."],
				unknowns: [],
				records: {
					examined: 2,
					total: 2,
					excluded: 0
				},
				templated_groups: 1,
				groups: [{
					method: "GET",
					origin: "https://api.example.test",
					path_template: "/users/{numeric}",
					templated_segments: [{
						segment_index: 1,
						rule: "numeric",
						basis: "inferred",
						observed_values: ["8812", "9031"]
					}],
					record_ordinals: [0, 1],
					statuses: [200, 404],
					content_types: ["application/json", "text/plain"],
					flags: ["mixed-statuses", "mixed-content-types"]
				}],
				excluded_records: [],
				kind: "api-surface",
				view: {
					kind: "api-surface",
					offset: 0,
					limit: 50
				}
			}
		};
	})))();
}

//#endregion
//#region dist/contracts/analysisViewEnvironmentManifestExample.js
var ENVIRONMENT_MANIFEST_EXAMPLE;
function init_analysisViewEnvironmentManifestExample() {
	return (init_analysisViewEnvironmentManifestExample = __esmMin((() => {
		ENVIRONMENT_MANIFEST_EXAMPLE = {
			input: {
				source: {
					kind: "retained-evidence",
					evidence_id: "ev_3f40227d7f1cad9a068f750f06191eac1a348f4eb04b57afba758b12800adffb"
				},
				view: {
					kind: "environment-manifest",
					template_rules: ["after-uid-literal"]
				}
			},
			output: {
				parent_evidence_id: "ev_3f40227d7f1cad9a068f750f06191eac1a348f4eb04b57afba758b12800adffb",
				parent_operation: "inspect_web_network_capture",
				parent_digest: "3f40227d7f1cad9a068f750f06191eac1a348f4eb04b57afba758b12800adffb",
				view_digest: "1796278f74478e3f932ddb79f6871dee5c6ef8b58ceee1653c471e69b7e971b3",
				artifact: {
					path: "/fixtures/environment-manifest.har",
					sha256: "5bee3e93d69fa5f8650737417615da7fda09f1d8f3e39c1fae8ee69fbcb03420"
				},
				coverage: {
					status: "complete-within-view",
					examined: 2,
					total: 2,
					next_offset: null,
					exhausted: true
				},
				limitations: [
					"Body shapes list top-level JSON key types from one recorded request each; they do not establish required fields or a complete schema.",
					"HAR text without an encoding declaration is producer-decoded Unicode. Unsupported declared body encodings remain opaque; original body bytes remain unknown unless content explicitly uses valid base64. Declared sizes are preserved independently of retained bytes. mitmproxy 12.2.3 SaveHar may report null optional postData.text; that null is retained and omitted only from the upstream validation copy.",
					"Observed query parameter names do not establish required parameters, value types or a complete API schema.",
					"Opt-in template rules after-uid-literal merge recorded literals by shape; merged parameters may conflate distinct resources.",
					"Tool templates, parameters and names are inferences from recorded request lines; they do not establish handler identity, URL-space schemas or causality."
				],
				unknowns: [
					{
						kind: "authorization-model",
						statement: "Authorization headers and cookies are structurally excluded from captures; the manifest states no authorization model."
					},
					{
						kind: "response-semantics",
						statement: "Recorded statuses and bodies are retained only as pointers to parent records; the manifest states no response semantics."
					},
					{
						kind: "state-transition",
						statement: "Recorded exchanges are independent observations; the manifest states no ordering, side effects or state transitions between tools."
					}
				],
				origin: "http://grafana.example",
				name: "grafana-example",
				tools: [{
					name: "get_dashboards_by_uid",
					method: "GET",
					path_template: "/api/dashboards/uid/{uid}",
					api_surface_template: "/api/dashboards/uid/acb4v6",
					params: [{
						index: 3,
						name: "uid",
						rule: "after-uid-literal",
						basis: "inferred",
						observed_values: ["acb4v6"]
					}],
					query_parameter_names: [],
					body_shape: null,
					statuses: [200],
					content_types: ["application/json"],
					record_ordinals: [0]
				}, {
					name: "post_folders",
					method: "POST",
					path_template: "/api/folders",
					api_surface_template: "/api/folders",
					params: [],
					query_parameter_names: [],
					body_shape: {
						type: "object",
						properties: { title: "string" }
					},
					statuses: [200],
					content_types: ["application/json"],
					record_ordinals: [1]
				}],
				records: [{
					ordinal: 0,
					method: "GET",
					path: "/api/dashboards/uid/acb4v6",
					status: 200,
					content_type: "application/json"
				}, {
					ordinal: 1,
					method: "POST",
					path: "/api/folders",
					status: 200,
					content_type: "application/json"
				}],
				excluded: [{
					method: "GET",
					origin: "http://grafana.example",
					path_template: "/avatar/{hex}",
					reason: "ui-page-or-asset"
				}],
				templated_groups: 2,
				kind: "environment-manifest",
				view: {
					kind: "environment-manifest",
					template_rules: ["after-uid-literal"],
					include_query_parameter_names: true
				}
			}
		};
	})))();
}

//#endregion
//#region dist/contracts/analysisViewToolContracts.js
var RETAINED_EXAMPLE_ID, ANALYSIS_VIEW_TOOL_CONTRACTS;
function init_analysisViewToolContracts() {
	return (init_analysisViewToolContracts = __esmMin((() => {
		init_analysisViewApiSurfaceExample();
		init_analysisViewEnvironmentManifestExample();
		init_analysisView();
		init_toolEffects();
		init_toolOutputSchemaPrimitives();
		RETAINED_EXAMPLE_ID = `ev_${"a".repeat(64)}`;
		ANALYSIS_VIEW_TOOL_CONTRACTS = [{
			name: "inspect_analysis_view",
			...toolContractMetadata("inspect_analysis_view"),
			kind: "application",
			description: "Use javascript-routes collections to query route patterns, source-linked occurrences, source status, unknowns or summary counts from retained JavaScript application or web-bundle Evidence. Use web-bundle collections endpoints or inferences to page endpoint observations and inferences from retained analyze_web_bundle Evidence; summary returns target URL, origin, and counts. Inspect selected views of supported completed Evidence without repeating analysis. Choose a view compatible with the parent operation described below. Command summary views preserve ordered GDB records or opaque objdump stdout/stderr once, source parameters, completion facts and parent identity. They do not establish current target state. Historical capture summaries return identity and counts without bodies or archive inventories. Capture views page retained records: view {kind: \"capture\", detail: \"preview\" | \"complete\", offset: 0, limit: 20}; preview selects recorded headline fields and binary descriptors, complete returns exact records with all sidecars. Offsets follow the selected parent record order, preserving original producer ordinals. Paging never reopens the source or reruns the decoder. Native export tables use kind native-exports, collection exports/issues, exact names or original indices, selected fields and matching-row pagination; parent Evidence plus source_index identifies each row. Source coverage stays separate from page coverage. BEAM views use kind beam, collections atoms/exports/imports/lambdas/chunks, exact names/indices/fields and matching-row pages; import modules intersects function names. source_index identifies original parent-and-collection rows, preserving every arity and raw atom index. beam.counts preserves null missing tables versus decoded empty tables; runtime absence remains unknown. PYC views use kind python-pyc, collection code_objects, names/indices/fields and paging; source_index scopes every same-name alternative to the parent, nested_code keeps code-constant references, and pyc.coverage preserves source coverage. Go metadata uses kind go, collection dependencies/settings, exact paths/keys or indices, fields and pagination. Row index refers to the original collection; empty selections return no rows, and dependency coverage remains unknown. Rust metadata uses kind rust, collection packages/edges, exact names/versions or original indices, selected fields, edge from_indices/to_indices and matching-row pagination. Embedded-record coverage is separate from unknown runtime dependencies. For inspect_pcap_capture parents, kind pcap pages endpoints, dns-queries, tls-sni, protocols, http-uris or unattributed-addresses. Select an exact query for dns-addresses, or a tshark/capinfos stream for UTF-16 diagnostics text. Page totals count retained facts; source coverage remains explicit. Qlog summaries keep profile/scope and counts; kind qlog pages traces, streams, loss-declarations, incomplete-records, contributions, ranges or final-sizes. Except traces, select trace_index; stream-specific facets also require exact stream_id and direction. Facts retain all-recorded-events-before-selection scope, and interval overlap or endpoint loss declarations do not prove retransmission or network loss. The api-surface view groups retained HAR requests by method, origin and format-rule path template; templated segments are inferences. It reads no headers or bodies and reports no query values. The environment-manifest view projects the same HAR requests on the primary origin (most JSON-like records) into a replayable tool surface: view {kind: \"environment-manifest\", template_rules: [\"after-uid-literal\", \"opaque-token\", \"sibling-variance\"], include_query_parameter_names: true}. Each tool has a deterministic name, a path template and parameters from the four format rules plus the selected opt-in rules, observed query parameter names, a value-free body shape for POST/PUT/PATCH, status and content-type sets and record ordinals; records are pointers into the parent, excluded groups carry a reason and three fixed unknowns are always stated. Templates, parameters and names are inferences; the view copies no header, cookie or body values and refuses parents inspected with sensitive values. A capture_browser_scenario parent also supports summary and browser-scenario steps/events/transactions/text pages, preserving step_indices, event_kinds, transaction_ids and selected artifacts. A capture_browser_scenario parent that selected response bodies or header values projects the same way, one record per network transaction in request order; it relies on capture-time redaction of declared secrets instead of that refusal, and a transaction whose URL was redacted is left unrepresented. The environment-state view extracts, from the same parents, the initial state the recorded reads observed: view {kind: \"environment-state\", template_rules: [...]} with the rules of the manifest it accompanies. It reads response bodies recorded before the first related write and reports entity types with an identity field (proved by a path parameter or inferred from a field name), entities in collection order with per-view values where views differ, documents for non-parameterized reads that are not entities and have one initial request line (item-shaped paths stay recorded), and a render plan per read tool: item and list views reproduce their latest recordings from the state (a list also learns the filters, search, sort and paging its recordings verify, and answers new values of them from the state), and every other read tool is a recorded view with a reason. It also reports a write plan per state-changing tool (create, update, delete or document, built from its first successful call) and write_clock; a plan is served only when replaying the capture shows a later read confirming its effect and none contradicting it. Types and identity are inferences; values are recorded data, so it refuses parents inspected with sensitive values, and a scenario parent must have selected response bodies; its values keep the capture redaction markers, and a write whose URL it redacted ends the state of every type. The environment-coverage view, view {kind: \"environment-coverage\", template_rules: [...]}, summarizes that state without its entities: reads.state and reads.recorded count read tools answered from the state and replayed (recorded_reasons per view reason), writes.served lists the served write tools, and writes.withheld lists each other write tool with its reason, plan record, contradicting read and a hint about what to record next; it refuses what the environment-state view refuses. For a retained record use source: {kind: \"retained-evidence\", evidence_id: \"<parent_evidence_id>\"}. Use normalized_result.parent_evidence_id from a summary receipt. Source kind is required. Portable source uses {kind: \"inline\", evidence: <complete Evidence>}. A completed Evidence JSON file on this host uses {kind: \"evidence-file\", path: \"<absolute path>\"}: REA reads and authenticates it, then projects it like retained Evidence, so a large capture is bounded by the file reader rather than by inline-input accounting. The file may also be an Evidence bundle written by CLI --evidence_output or export_evidence_bundle; select evidence_id when it contains more than one record. For layout, JavaScript, inventory, WASM, Mach-O, Interface Builder, EVM, managed artifact, Android package and Dart AOT sources, request a summary with view: {kind: \"summary\"}; summary is a view kind and has no facet. The WASM summary gives validation, counts, WAT digest/length, tool profile and execution/network states without reading WAT text. Select a layout mitigations/linkage facet, one section/symbol/module, or a stable page. Module pages include assets, bundled and source modules; use node_id for ambiguous or unavailable paths. Typed module references use view {kind: \"javascript\", collection: \"modules\", projection: \"references\", where: {path: \"main.js\", kind: \"javascript-module\"}, offset: 0, limit: 64}; where matches exact retained strings (null selects unavailable paths). Rows include canonical identity, retained source-range count and observation support states. Source coverage and selection remain explicit; exhausting matching rows does not prove runtime loading or complete analysis. For exact file/native facts and processing gaps, use view {kind: \"javascript-facts\", where: {paths: [\"package.json\"]}, property_keys: [\"name\", \"operation\", \"analysis_status\"]}. Rows page original observations with canonical identities and Evidence; missing properties remain omitted. Paths match recorded artifact-path/source-range locations; optional kinds filter nodes. To discover field names without values, opt into include_available_property_keys: true with property_keys: []. Canonical identity and Evidence are separate from properties; keep each node_id/observation_id pair together when composing results. Inventory uses view: {kind: \"inventory\", collection: \"occurrences\", logical_paths: [\"package.json\"], offset: 0, limit: 64}. Inventory views page nodes, occurrences, edges or integrity contradictions. Occurrences accept exact logical_paths and occurrence_ids; nodes accept artifact_ids. Batch filters intersect (omitted means all available, [] means none); fields selects columns while retaining identity links. source_complete describes retained graph membership; source_coverage describes producer coverage, including unknown encrypted PCK directories. Page exhaustion does not prove absence in a partial source. WASM views use kind wasm and facet sections/imports/exports/candidates/glue/wat/headers/details/tool_profile; text facets use UTF-16 code units and source forms remain exact. Mach-O views use kind macho and facet entrypoints/architectures/build_metadata/load_commands/dependencies/imports/exports/segments/provenance; source_exhaustive false means unreturned rows may exist. Interface Builder views use kind interface-builder and collection documents/nodes/edges/coverage; nodes and edges accept an exact document relative_path. EVM summary returns all inferred interface candidates, carrier/decoded identities and explicit unknowns without hex or duplicate stdout. EVM views use kind evm and facet functions/bytecode_hex/stdout/stderr; function pages preserve the original candidate rows, and text offsets/limits count UTF-16 code units (hex has two characters per decoded byte). Exhausting candidate pages does not establish global interface completeness. Managed artifact summaries preserve complete identity/classification, metadata status, module/MVID, frameworks, coverage and limitations without unrelated inventories. Managed pages use kind managed and collection references/resources/attributes, retaining source coverage and build-local token scope; page exhaustion does not establish complete metadata. Managed member summaries keep identity, selection with unmatched names, coverage and per-collection counts; managed-members pages use collection types/exported_types/fields/methods/member_refs/call_edges/field_accesses/user_strings. Exact names and declaring_types filters intersect before paging where supported; fields selects columns (distinct from collection: \"fields\"). Identity/source_index, module MVID, source coverage and unresolved filter counts remain; omit body to avoid IL anchors. Omitted fields preserves full rows. Android package summaries retain all declarations, engine identity and counts without decoded manifest text. Android manifest pages use kind android, facet manifest, offset and limit in UTF-16 code units; source_status preserves partial decoded coverage even when the retained text page is exhausted. Dart AOT summary preserves target/ABI/library identity, snapshot headers and pool lower bounds. String pages use kind dart-aot, collection package_uris/dart_uris/class_like_tokens; source coverage remains partial when the producer says partial. Protobuf views use kind protobuf, collection bodies/frames/fields, with record_ordinals, body_pointers and fields; field pages also select frame_indices, field_ids, field_numbers or schema_names. Byte identity, offset basis and body status remain present. Text and schema_value are opt-in page columns. APK signing views use kind apk-signature and collection signers/digests/lineage, with ids, signer_ids, schemes, fields and paging. Identity links remain when fields is empty. Declared identities and digest matches do not establish signature verification or authenticity. Model views use kind model-artifact and collection metadata (keys), tensors (names/types) or types (derived totals), with indices, fields and paging. Header SHA-256 scopes declarations; full-file identity remains unknown unless full hashing was selected. Arrays retain typed eight-element previews with explicit omissions. IL2CPP metadata views use kind il2cpp-metadata and collection sections/images/types/methods/fields/properties/events/parameters/string_literals/code_gen_modules/method_addresses/return_types/field_types/parameter_types/generic_method_instances/generic_method_issues. Select indices, fields and pages; sections/images/types/methods/fields/properties/events/parameters/return_types/field_types/parameter_types/generic_method_instances accept exact names (native type names match retained rendered values, preserving same-name rows; null names never match), types also accept image_indices/namespaces/declaring_types, and methods/members accept declaring_types. Parameters and parameter_types accept method_indices; code_gen_modules accept image_indices; method_addresses and generic_method_instances accept addresses/states (generic_method_instances also method_indices), preserving every folded alternative; generic_method_issues accept rows. Row index is scoped to the metadata digest; native pages add binary_source. Uncollected native tables have null counts and remain unavailable. Desktop directory views use kind desktop-application and collection files/omissions/candidates/components/next_probes, with fields and pagination; files and omissions accept exact paths or their stable IDs, and candidates accept families. Source coverage and stable row IDs remain available. Native load-image Evidence uses kind native-load-image with collection source_files/mappings/relocations/entry_points/entry_context/checks/sections, original indices, collection-specific fields and offset/limit paging. Null collections remain unrecorded or inapplicable; pages preserve unsupported verification. Native inventory Evidence from list_names, list/search_procedures or list/search_strings uses view: {kind: \"native-inventory\", offset: 0, limit: 64, fields: [\"value\"]}. Rows keep source_index and address even with selected fields. Summary counts describe retained rows; provider discovery coverage remains unknown. Native function Evidence accepts kind summary for identity, availability and facet counts, or kind native for selected facts: view: {kind: \"native\", facet: \"procedure\"}. Facets select procedure, pseudocode, assembly, basic blocks, comments, callers/callees, references, unresolved calls, referenced strings/names, native API and high-pcode. Use nonnegative offset and a positive caller-selected limit (defaults 0 and 64); pseudocode uses UTF-16 code units, other native pages use rows. Returns artifact identity, parent Evidence ID, a distinct view digest, coverage, limitations and unknowns. Actual serialized size determines MCP transport admission; choose a smaller page or export the complete retained Evidence if needed.",
			inputSchema: inspectAnalysisViewInputSchema,
			outputSchema: evidenceResultOf(analysisViewResultSchema),
			examples: [
				{
					title: "Page endpoint observations from retained web bundle analysis Evidence",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "web-bundle",
							collection: "endpoints",
							offset: 0,
							limit: 32
						}
					}
				},
				{
					title: "Page selected native inventory fields without repeating the complete list",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "native-inventory",
							offset: 0,
							limit: 32,
							fields: ["value"]
						}
					}
				},
				{
					title: "Read exact inventory paths from retained inspection Evidence",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "inventory",
							collection: "occurrences",
							logical_paths: ["package.json", "main.js"],
							offset: 0,
							limit: 32
						}
					}
				},
				{
					title: "Group requests from retained HAR Evidence",
					input: API_SURFACE_EXAMPLE.input
				},
				{
					title: "Project an environment manifest from retained HAR Evidence",
					input: ENVIRONMENT_MANIFEST_EXAMPLE.input
				},
				{
					title: "Summarize retained analysis Evidence, including WASM",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: { kind: "summary" }
					}
				},
				{
					title: "Read one ELF section from retained layout Evidence",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "item",
							collection: "sections",
							selector: { name: ".text" }
						}
					}
				},
				{
					title: "Page native high-pcode operations from retained Evidence",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "native",
							facet: "value_flow_operations",
							offset: 0,
							limit: 32
						}
					}
				},
				{
					title: "Page module identities from retained application Evidence",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "page",
							collection: "modules",
							offset: 0,
							limit: 32
						}
					}
				},
				{
					title: "Read selected metadata and native facts by exact retained paths",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "javascript-facts",
							where: { paths: ["package.json", "build/Release/addon.node"] },
							property_keys: [
								"name",
								"version",
								"bytes",
								"availability",
								"operation",
								"analysis_status"
							],
							include_available_property_keys: true,
							offset: 0,
							limit: 32
						}
					}
				},
				{
					title: "Read typed module reference facts from retained application Evidence",
					input: {
						source: {
							kind: "retained-evidence",
							evidence_id: RETAINED_EXAMPLE_ID
						},
						view: {
							kind: "javascript",
							collection: "modules",
							projection: "references",
							where: {
								path: "main.js",
								kind: "javascript-module"
							},
							offset: 0,
							limit: 64
						}
					}
				}
			]
		}];
	})))();
}

//#endregion
//#region dist/contracts/android/androidToolContracts.js
var ANDROID_TOOL_CONTRACTS;
function init_androidToolContracts() {
	return (init_androidToolContracts = __esmMin((() => {
		init_androidAnalysis();
		init_analysisView();
		init_toolOutputSchemaPrimitives();
		init_toolEffects();
		ANDROID_TOOL_CONTRACTS = [
			{
				name: "inspect_android_jni_bindings",
				...toolContractMetadata("inspect_android_jni_bindings"),
				description: "Link raw APK DEX ACC_NATIVE declarations to observed Java_* function exports and relocated static JNINativeMethod table candidates, per ABI and exact library occurrence. Optional class_name/method_names/descriptors narrow bindings; abis/library_paths narrow parsed libraries. RegisterNatives class attribution always uses the global native declaration inventory before these filters. Matched records establish observed candidate presence; partial coverage does not establish uniqueness, and empty partial scans remain unknown. Includes APK/library digests, stable relation IDs and table slot/relocation provenance. No target execution, library load or runtime registration claim. Omitted detail defaults to summary: a bounded relation preview retaining complete Evidence. Optional view:{kind:\"android-jni\",collection:\"bindings\"|\"declarations\"|\"candidates\"|\"libraries\",offset:0,limit:64,fields:[...]} selects exact columns/pages; [] matches none. Read later pages with inspect_analysis_view and the returned parent_evidence_id without reopening files or rerunning analysis. Explicit complete detail returns full retained facts inline. Requires caller-supplied JADX MCP JAR and JDK.",
				kind: "android-provider",
				inputSchema: androidJniInspectionInputSchema,
				outputSchema: evidenceResultOf(z.union([
					androidResultSchemas.inspect_android_jni_bindings,
					androidJniSummaryViewResultSchema,
					androidJniPageViewResultSchema
				])),
				examples: [{
					title: "Find one Conscrypt native implementation",
					input: {
						path: "/tmp/Example.apk",
						class_name: "org.conscrypt.NativeCrypto",
						method_names: ["EVP_PKEY_new_RSA"],
						abis: ["arm64-v8a"],
						detail: "summary"
					}
				}]
			},
			{
				name: "inspect_android_package",
				...toolContractMetadata("inspect_android_package"),
				description: "Inspect a local APK's package, SDK and permission declarations, decoded manifest and class/resource counts, with a bounded static component projection. Omitted or complete detail preserves the complete result. Select detail: \"summary\" for all declarations, engine identity and counts without decoded manifest text or duplicate raw calls; retains the complete source and returns a distinct linked inspect_analysis_view summary. With summary detail, optionally select view kind android: facet components supports offset/limit, fields and exact kinds/names/actions/exported filters; source_index preserves the retained parent array ordinal and declaration_coverage preserves historical unknowns. Facet component-summary counts selected kinds and exported declarations separately from defaults. Facet manifest pages exact UTF-16 text. Reuse the same views with inspect_analysis_view and normalized_result.parent_evidence_id; complete detail rejects view selection. Does not execute the APK or verify signatures. Requires a caller-supplied JADX MCP JAR and JDK; uses one worker in an isolated temporary workspace.",
				kind: "android-provider",
				inputSchema: androidPackageInspectionInputSchema,
				outputSchema: evidenceResultOf(z.union([
					androidResultSchemas.inspect_android_package,
					androidPackageSummaryViewResultSchema,
					androidManifestViewResultSchema,
					androidComponentsViewResultSchema,
					androidComponentSummaryViewResultSchema
				])),
				examples: [
					{
						title: "Inspect an APK",
						input: { path: "/tmp/Example.apk" }
					},
					{
						title: "Inspect APK declarations with retained manifest",
						input: {
							path: "/tmp/Example.apk",
							detail: "summary"
						}
					},
					{
						title: "Read selected VIEW handlers with retained complete Evidence",
						input: {
							path: "/tmp/Example.apk",
							detail: "summary",
							view: {
								kind: "android",
								facet: "components",
								offset: 0,
								limit: 20,
								actions: ["android.intent.action.VIEW"],
								fields: [
									"kind",
									"name",
									"enabled",
									"process",
									"intent_filters",
									"location"
								]
							}
						}
					}
				]
			},
			{
				name: "search_android_classes",
				...toolContractMetadata("search_android_classes"),
				description: "Search complete top-level decompiler class-name rows in an explicit local APK by case-sensitive substring. Empty query inventories all rows. Repeated names remain repeated and appear in duplicate_names; the provider accepts only class names for lookup, so these rows do not identify which same-name class node a later lookup selects. Retains artifact and engine identity; no APK execution.",
				kind: "android-provider",
				inputSchema: androidInputSchemas.search_android_classes,
				outputSchema: evidenceResultOf(androidResultSchemas.search_android_classes),
				examples: [{
					title: "Find activity classes",
					input: {
						path: "/tmp/Example.apk",
						query: "Activity"
					}
				}]
			},
			{
				name: "inspect_android_class",
				...toolContractMetadata("inspect_android_class"),
				description: "Inspect one exact Android class's parsed methods, fields and inner classes, including synthetic members. Returns display signatures, exact DEX prototypes and encoded static final field values without generating source. A prototype is not a complete raw method ID; overload indices remain consistent within the artifact and engine session. Optional mapping_path annotates observed raw DEX names with R8/ProGuard mapped names in a separate mapping block, verified by DEX type or prototype; observed names stay primary. Select detail summary to retain complete Evidence and return these normalized symbols without duplicate raw provider calls; omitted or complete detail preserves the complete inline response.",
				kind: "android-provider",
				inputSchema: androidSymbolInspectionInputSchemas.inspect_android_class,
				outputSchema: evidenceResultOf(z.union([androidResultSchemas.inspect_android_class, androidClassSummaryViewResultSchema])),
				examples: [{
					title: "Inspect a class",
					input: {
						path: "/tmp/Example.apk",
						class_name: "example.MainActivity"
					}
				}, {
					title: "Annotate an obfuscated class with its R8 mapping",
					input: {
						path: "/tmp/Example.apk",
						class_name: "a.b",
						mapping_path: "/tmp/mapping.txt",
						detail: "summary"
					}
				}]
			},
			{
				name: "inspect_android_method",
				...toolContractMetadata("inspect_android_method"),
				description: "Decompile one Android method with smali fallback. Requires explicit overload_index when multiple methods share a name. Reports its DEX prototype, representation, fallback markers and source truncation; display signatures may be aliases. Optional mapping_path adds R8/ProGuard mapped names for the class and selected method without replacing observed names. Prefer detail summary to retain complete Evidence and return the selected body and annotations without repeating raw class metadata. Omitted or complete detail preserves complete inline Evidence.",
				kind: "android-provider",
				inputSchema: androidSymbolInspectionInputSchemas.inspect_android_method,
				outputSchema: evidenceResultOf(z.union([androidResultSchemas.inspect_android_method, androidMethodSummaryViewResultSchema])),
				examples: [{
					title: "Decompile a method",
					input: {
						path: "/tmp/Example.apk",
						class_name: "example.MainActivity",
						method_name: "onCreate"
					}
				}]
			},
			{
				name: "trace_android_references",
				...toolContractMetadata("trace_android_references"),
				description: "Trace incoming static using nodes to an exact Android class or selected method overload. The total counts containing nodes, not individual invoke instructions. Use inspect_android_class to choose an overload_index when names collide. Source lines and the containing node dex_offset remain unknown. direct_invokes carries exact DEX code-unit instruction offsets when available; direct_invokes_exhaustive false marks byte-bounded partial instruction evidence, and null means coverage is unknown. Using-node coverage remains separate; no runtime calls are inferred.",
				kind: "android-provider",
				inputSchema: androidInputSchemas.trace_android_references,
				outputSchema: evidenceResultOf(androidResultSchemas.trace_android_references),
				examples: [{
					title: "Find references to a class",
					input: {
						path: "/tmp/Example.apk",
						class_name: "example.MainActivity"
					}
				}]
			}
		];
	})))();
}

//#endregion
//#region dist/contracts/apktool/apktoolToolContracts.js
var APKTOOL_TOOL_CONTRACTS;
function init_apktoolToolContracts() {
	return (init_apktoolToolContracts = __esmMin((() => {
		init_apktoolResourceAnalysis();
		init_toolOutputSchemaPrimitives();
		init_toolEffects();
		APKTOOL_TOOL_CONTRACTS = [{
			name: "inspect_apktool_client",
			...toolContractMetadata("inspect_apktool_client"),
			description: "Inspect the caller-selected apktool launcher: resolved command, selection source, and version. Decodes nothing. REA never installs Apktool or Java; select a launcher with REA_APKTOOL_COMMAND (absolute) or apktool on PATH.",
			kind: "apktool-provider",
			inputSchema: apktoolInputSchemas.inspect_apktool_client,
			outputSchema: evidenceResultOf(apktoolResultSchemas.inspect_apktool_client),
			examples: [{
				title: "Check the Apktool launcher",
				input: {}
			}]
		}, {
			name: "decode_android_resources",
			...toolContractMetadata("decode_android_resources"),
			description: "Decode one local APK's resources with `apktool d --no-src` in a provider-owned workspace that is removed after projection: the readable AndroidManifest.xml, apktool.yml version and SDK facts, the app's string resources (default or selected locales, bounded to 2000 entries per table), selectable string locales, and the decoded file count. The target APK is digest with SHA-256 before decoding; smali is skipped because Java-source recovery belongs to the JADX family. Optional decode_timeout_ms is the decode wall clock in milliseconds (default 600000, range 1..2147483647); omitted means 600000 and the value applies on the next decode. It does not raise the fixed output capture allowance or the version probe.",
			kind: "apktool-provider",
			inputSchema: apktoolInputSchemas.decode_android_resources,
			outputSchema: evidenceResultOf(apktoolResultSchemas.decode_android_resources),
			examples: [
				{
					title: "Decode an APK's resources",
					input: { path: "/targets/Example.apk" }
				},
				{
					title: "Decode one locale's strings",
					input: {
						path: "/targets/Example.apk",
						locale: "de"
					}
				},
				{
					title: "Decode multiple locale string tables in one pass",
					input: {
						path: "/targets/Example.apk",
						locales: ["de", "fr"],
						string_tables_only: true
					}
				}
			]
		}];
	})))();
}

//#endregion
//#region dist/contracts/flutter/flutterToolContracts.js
var FLUTTER_TOOL_CONTRACTS;
function init_flutterToolContracts() {
	return (init_flutterToolContracts = __esmMin((() => {
		init_flutterBuildAnalysis();
		init_analysisView();
		init_toolOutputSchemaPrimitives();
		init_toolEffects();
		FLUTTER_TOOL_CONTRACTS = [{
			name: "identify_flutter_build",
			...toolContractMetadata("identify_flutter_build"),
			description: "Identify a Flutter app's build facts by pure parsing: observed Dart snapshot hashes from lib/<abi>/libapp.so, per-ABI library digests, the engine library's GNU build-id, and any labeled Dart version or toolchain strings libflutter.so carries. Complete snapshot coverage currently expects two independent headers in the legacy split VM/isolate profile; unified and other layouts can yield partial build facts. The snapshot hash maps to a Dart SDK release through an external dataset; REA performs no lookup. No engine, no execution, no external tools.",
			kind: "flutter-provider",
			inputSchema: flutterInputSchemas.identify_flutter_build,
			outputSchema: evidenceResultOf(flutterResultSchemas.identify_flutter_build),
			examples: [{
				title: "Identify a Flutter build",
				input: { path: "/targets/Example.apk" }
			}]
		}, {
			name: "inspect_dart_aot",
			...toolContractMetadata("inspect_dart_aot"),
			description: "Inspect one ABI's legacy split VM/isolate Dart AOT snapshot inside an APK (complete structural coverage: Dart 2.14 FullAOT kind 3). Unified _kDartSnapshotData/_kDartSnapshotText profiles are unsupported. Returns the four snapshot exports through the ELF dynamic symbol table with offsets, sizes and headers (magic, kind, length), snapshot hash, and a bounded string-pool projection from isolate data (package: source URIs, dart: SDK URIs, identifier-like tokens). String-pool entries are byte-pattern observations, not deserialized cluster semantics; typed class and function recovery needs an SDK-specific parser. Omitted or complete detail returns the full observation. Select detail: \"summary\" for target/ABI/library identity, all snapshot headers, coverage and original lower-bound counts without string lists. The complete source stays retained; read returned strings via inspect_analysis_view with parent_evidence_id and kind dart-aot, collection package_uris/dart_uris/class_like_tokens, offset and limit. Exhausting pages does not imply complete pool coverage. No engine, no execution.",
			kind: "flutter-provider",
			inputSchema: dartAotInspectionInputSchema,
			outputSchema: evidenceResultOf(z.union([flutterResultSchemas.inspect_dart_aot, dartAotSummaryViewResultSchema])),
			examples: [
				{
					title: "Inspect the preferred ABI's AOT snapshot",
					input: { path: "/targets/Example.apk" }
				},
				{
					title: "Inspect one ABI explicitly",
					input: {
						path: "/targets/Example.apk",
						abi: "arm64-v8a"
					}
				},
				{
					title: "Inspect snapshot identity with retained string lists",
					input: {
						path: "/targets/Example.apk",
						detail: "summary"
					}
				}
			]
		}];
	})))();
}

//#endregion
//#region dist/contracts/jeb/jebToolContracts.js
var JEB_TOOL_CONTRACTS;
function init_jebToolContracts() {
	return (init_jebToolContracts = __esmMin((() => {
		init_jebAnalysis();
		init_toolOutputSchemaPrimitives();
		init_toolEffects();
		JEB_TOOL_CONTRACTS = [
			{
				name: "inspect_jeb_client",
				...toolContractMetadata("inspect_jeb_client"),
				description: "Inspect the running JEB client serving MCP: engine version, GUI or headless mode, and startup time. Does not open a target. Requires a caller-started JEB client reachable at REA_JEB_MCP_URL (default http://127.0.0.1:8425/mcp); REA never installs or launches JEB.",
				kind: "jeb-provider",
				inputSchema: jebInputSchemas.inspect_jeb_client,
				outputSchema: evidenceResultOf(jebResultSchemas.inspect_jeb_client),
				examples: [{
					title: "Check the engine",
					input: {}
				}]
			},
			{
				name: "open_jeb_project",
				...toolContractMetadata("open_jeb_project"),
				description: "Open or create a JEB project from an artifact file or existing .jdb2 database on the engine host. Returns the project's input-file digests and top-level units. The engine analyzes the target itself; REA does not read the file or execute it. Fails when a project is already open.",
				kind: "jeb-provider",
				inputSchema: jebInputSchemas.open_jeb_project,
				outputSchema: evidenceResultOf(jebResultSchemas.open_jeb_project),
				examples: [{
					title: "Open a target for analysis",
					input: { path: "/tmp/Example.apk" }
				}]
			},
			{
				name: "list_jeb_units",
				...toolContractMetadata("list_jeb_units"),
				description: "List project units by stable unit path and type, with optional wildcard filter, parent restriction, and pagination. The engine caps pages at 100 units; a full page reports partial coverage because more units may exist. Read-only.",
				kind: "jeb-provider",
				inputSchema: jebInputSchemas.list_jeb_units,
				outputSchema: evidenceResultOf(jebResultSchemas.list_jeb_units),
				examples: [{
					title: "List units",
					input: {}
				}, {
					title: "Find DEX units",
					input: { filter: "*.dex" }
				}]
			},
			{
				name: "decompile_jeb_item",
				...toolContractMetadata("decompile_jeb_item"),
				description: "Decompile one type or method to engine pseudo-code using its decompiler (Dalvik, Java, or native). item_address comes from the engine's code item listing; unit_path defaults to the engine's first code unit and stays unknown when omitted. Read-only with respect to the target file.",
				kind: "jeb-provider",
				inputSchema: jebInputSchemas.decompile_jeb_item,
				outputSchema: evidenceResultOf(jebResultSchemas.decompile_jeb_item),
				examples: [{
					title: "Decompile a method",
					input: {
						item_address: "Lcom/example/Main;->onCreate()V",
						item_kind: "method"
					}
				}]
			}
		];
	})))();
}

//#endregion
//#region dist/contracts/adb/adbToolContracts.js
var ADB_TOOL_CONTRACTS;
function init_adbToolContracts() {
	return (init_adbToolContracts = __esmMin((() => {
		init_adbDeviceAnalysis();
		init_toolOutputSchemaPrimitives();
		init_toolEffects();
		ADB_TOOL_CONTRACTS = [
			{
				name: "inspect_adb_client",
				...toolContractMetadata("inspect_adb_client"),
				description: "Inspect the caller-selected adb client: resolved binary, version, and install path. Never contacts devices and never starts the adb server. REA never installs platform tools; select a binary with REA_ADB_PATH (absolute) or adb on PATH.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.inspect_adb_client,
				outputSchema: evidenceResultOf(adbResultSchemas.inspect_adb_client),
				examples: [{
					title: "Check the adb client",
					input: {}
				}]
			},
			{
				name: "list_adb_devices",
				...toolContractMetadata("list_adb_devices"),
				description: "List attached devices exactly as `adb devices -l` reports them: serial, state, transport, model metadata, and an inferred emulator/physical kind with its evidence basis. Emulators and USB or network devices appear alike; REA neither starts nor manages them. May start the local adb server on first use.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.list_adb_devices,
				outputSchema: evidenceResultOf(adbResultSchemas.list_adb_devices),
				examples: [{
					title: "List attached devices",
					input: {}
				}]
			},
			{
				name: "inspect_adb_device",
				...toolContractMetadata("inspect_adb_device"),
				description: "Inspect one device's build identity through a fixed `getprop` whitelist: Android and SDK versions, security patch, fingerprint, product identity, CPU ABIs, and debuggable flag, plus the observed emulator indicator ro.kernel.qemu. Present properties retain empty values; omitted keys were not reported. Read-only with respect to the device.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.inspect_adb_device,
				outputSchema: evidenceResultOf(adbResultSchemas.inspect_adb_device),
				examples: [{
					title: "Inspect one device",
					input: { serial: "emulator-5554" }
				}]
			},
			{
				name: "list_adb_packages",
				...toolContractMetadata("list_adb_packages"),
				description: "List installed packages on one device with each base APK's device path, optionally scoped to third-party or system packages. Paths are device filesystem paths, not host-local. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.list_adb_packages,
				outputSchema: evidenceResultOf(adbResultSchemas.list_adb_packages),
				examples: [{
					title: "List third-party packages",
					input: {
						serial: "emulator-5554",
						scope: "third_party"
					}
				}]
			},
			{
				name: "pull_adb_package",
				...toolContractMetadata("pull_adb_package"),
				description: "Pull one installed package's complete APK set (base plus every split, as `pm path` reports) from the device into a caller-selected output directory, creating a package-named subdirectory that must not already exist. Every pulled file is digested with SHA-256; partial pulls keep successful artifacts and per-file failure reasons. The device keeps the originals.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.pull_adb_package,
				outputSchema: evidenceResultOf(adbResultSchemas.pull_adb_package),
				examples: [{
					title: "Pull a package APK set",
					input: {
						serial: "emulator-5554",
						package: "com.example.app",
						output_directory: "/tmp/rea-pulls"
					}
				}]
			},
			{
				name: "read_adb_logcat",
				...toolContractMetadata("read_adb_logcat"),
				description: "Read a bounded dump of the device log (`logcat -d -t`) for one buffer, optionally restricted to a process id. No streaming, no clearing; the newest lines are kept when the count cap trims. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.read_adb_logcat,
				outputSchema: evidenceResultOf(adbResultSchemas.read_adb_logcat),
				examples: [{
					title: "Read the last 200 main-buffer lines",
					input: {
						serial: "emulator-5554",
						count: 200,
						buffer: "main"
					}
				}]
			},
			{
				name: "inspect_adb_package",
				...toolContractMetadata("inspect_adb_package"),
				description: "Inspect installed-package versions, install times, installer, user id, flags, and requested-permission count through read-only `dumpsys package`. Malformed numeric declarations are retained in bounded numeric_issues and make coverage partial; version_code stays exact text. Unknown sections are not inferred.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.inspect_adb_package,
				outputSchema: evidenceResultOf(adbResultSchemas.inspect_adb_package),
				examples: [{
					title: "Inspect an installed package",
					input: {
						serial: "emulator-5554",
						package: "com.example.app"
					}
				}]
			},
			{
				name: "pull_adb_file",
				...toolContractMetadata("pull_adb_file"),
				description: "Pull one absolute device path (a database, shared-preferences XML, or any readable file) into a caller-selected output directory, digesting it with SHA-256. The local copy must not already exist. Read-only with respect to the device.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.pull_adb_file,
				outputSchema: evidenceResultOf(adbResultSchemas.pull_adb_file),
				examples: [{
					title: "Pull an app database",
					input: {
						serial: "emulator-5554",
						device_path: "/data/data/com.example.app/databases/app.db",
						output_directory: "/tmp/rea-pulls"
					}
				}]
			},
			{
				name: "push_adb_file",
				...toolContractMetadata("push_adb_file"),
				description: "Push one local file to an absolute device path. If the destination is an existing directory, adb places the file inside it under the local basename and the result reports that file path. A device-mutating tool: checks for an existing destination file before transfer and refuses it unless overwrite is explicitly requested; this check is not atomic and another process can create the path before adb writes. The private staged copy remains non-writable and preserves source executable bits. When the device provides sha256sum, the transfer is verified by comparing it with the local digest.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.push_adb_file,
				outputSchema: evidenceResultOf(adbResultSchemas.push_adb_file),
				examples: [{
					title: "Push a script to tmp",
					input: {
						serial: "emulator-5554",
						local_path: "/tmp/frida-server",
						device_path: "/data/local/tmp/frida-server"
					}
				}]
			},
			{
				name: "capture_adb_screen",
				...toolContractMetadata("capture_adb_screen"),
				description: "Capture one frame of the device screen as a PNG (`screencap -p` through exec-out, no device-side file) into a caller-selected output directory, digesting it and reporting its dimensions. No recording or interaction.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.capture_adb_screen,
				outputSchema: evidenceResultOf(adbResultSchemas.capture_adb_screen),
				examples: [{
					title: "Capture the current screen",
					input: {
						serial: "emulator-5554",
						output_directory: "/tmp/rea-captures"
					}
				}]
			},
			{
				name: "list_adb_processes",
				...toolContractMetadata("list_adb_processes"),
				description: "List running processes exactly as `ps -A` reports them: user, pid, ppid, rss, state, and name. Useful for pairing with instrumentation lanes. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.list_adb_processes,
				outputSchema: evidenceResultOf(adbResultSchemas.list_adb_processes),
				examples: [{
					title: "List processes",
					input: { serial: "emulator-5554" }
				}]
			},
			{
				name: "list_adb_directory",
				...toolContractMetadata("list_adb_directory"),
				description: "List the immediate children of one absolute device directory, including hidden entries: names, kinds, permissions, owner, group, sizes, dates, and symlink targets. Names and targets preserve embedded newlines. Recognizes the standard errors for absent paths and denied reads. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.list_adb_directory,
				outputSchema: evidenceResultOf(adbResultSchemas.list_adb_directory),
				examples: [{
					title: "List an app's data directory",
					input: {
						serial: "emulator-5554",
						device_path: "/data/data/com.example.app"
					}
				}]
			},
			{
				name: "list_adb_features",
				...toolContractMetadata("list_adb_features"),
				description: "List the device's declared hardware and software features (`pm list features`) for device fingerprinting. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.list_adb_features,
				outputSchema: evidenceResultOf(adbResultSchemas.list_adb_features),
				examples: [{
					title: "List features",
					input: { serial: "emulator-5554" }
				}]
			},
			{
				name: "list_adb_services",
				...toolContractMetadata("list_adb_services"),
				description: "List the device's binder services with their interfaces (`service list`). Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.list_adb_services,
				outputSchema: evidenceResultOf(adbResultSchemas.list_adb_services),
				examples: [{
					title: "List services",
					input: { serial: "emulator-5554" }
				}]
			},
			{
				name: "inspect_adb_display",
				...toolContractMetadata("inspect_adb_display"),
				description: "Read physical and override size/density from `wm size` and `wm density`. Malformed numeric declarations are retained in numeric_issues with partial coverage; optional values remain null. Required physical-size failures retain partial display facts. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.inspect_adb_display,
				outputSchema: evidenceResultOf(adbResultSchemas.inspect_adb_display),
				examples: [{
					title: "Inspect the display",
					input: { serial: "emulator-5554" }
				}]
			},
			{
				name: "inspect_adb_window",
				...toolContractMetadata("inspect_adb_window"),
				description: "Report the window manager's focus declarations with display context, original lines and explicit summary status. Reads `dumpsys window windows`, falling back to `displays` only when no focus field is declared. Singular fields are unknown for multiple contexts or repeated declarations; inspect focus_contexts for every observation. Read-only; no interaction occurs.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.inspect_adb_window,
				outputSchema: evidenceResultOf(adbResultSchemas.inspect_adb_window),
				examples: [{
					title: "Inspect window focus",
					input: { serial: "emulator-5554" }
				}]
			},
			{
				name: "read_adb_setting",
				...toolContractMetadata("read_adb_setting"),
				description: "Read one settings value (`settings get`) from the system, secure, or global namespace. Absent keys report the device's own null observation. Read-only; writing settings is not exposed.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.read_adb_setting,
				outputSchema: evidenceResultOf(adbResultSchemas.read_adb_setting),
				examples: [{
					title: "Read the ADB-enabled setting",
					input: {
						serial: "emulator-5554",
						namespace: "secure",
						key: "adb_enabled"
					}
				}]
			},
			{
				name: "collect_adb_bugreport",
				...toolContractMetadata("collect_adb_bugreport"),
				description: "Collect one device-generated bugreport archive (`adb bugreport`) into a caller-selected output directory, digesting the zip. The archive contains the device's own dumpstate, dumpsys, and logcat report; collection can take minutes. Read-only with respect to configuration.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.collect_adb_bugreport,
				outputSchema: evidenceResultOf(adbResultSchemas.collect_adb_bugreport),
				examples: [{
					title: "Collect a bugreport",
					input: {
						serial: "emulator-5554",
						output_directory: "/tmp/rea-bugreports"
					}
				}]
			},
			{
				name: "resolve_adb_packages",
				...toolContractMetadata("resolve_adb_packages"),
				description: "Find installed packages by case-insensitive substring of the package name (e.g. `whatsapp` → `com.whatsapp`), returning each match's base APK device path. The first step of an easy get: resolve, then pull_adb_package the exact name. Read-only.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.resolve_adb_packages,
				outputSchema: evidenceResultOf(adbResultSchemas.resolve_adb_packages),
				examples: [{
					title: "Find a package by partial name",
					input: {
						serial: "emulator-5554",
						query: "whatsapp"
					}
				}]
			},
			{
				name: "install_adb_package",
				...toolContractMetadata("install_adb_package"),
				description: "Install one local APK on the device (`adb install [-r]`), recording the APK's host digest and byte size. A device-mutating tool: `replace_requested` records whether `-r` was selected; `replaced` is null because install success does not establish prior package state. The device's own Success/Failure verdict is preserved with its reason.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.install_adb_package,
				outputSchema: evidenceResultOf(adbResultSchemas.install_adb_package),
				examples: [{
					title: "Install an APK",
					input: {
						serial: "emulator-5554",
						apk_path: "/tmp/app.apk"
					}
				}, {
					title: "Request reinstall mode to keep existing app data",
					input: {
						serial: "emulator-5554",
						apk_path: "/tmp/app.apk",
						replace: true
					}
				}]
			},
			{
				name: "uninstall_adb_package",
				...toolContractMetadata("uninstall_adb_package"),
				description: "Request package removal for user 0 (`adb shell pm uninstall --user 0`) without data retention. A device-mutating tool; absent packages report the device's own refusal reason.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.uninstall_adb_package,
				outputSchema: evidenceResultOf(adbResultSchemas.uninstall_adb_package),
				examples: [{
					title: "Uninstall a package",
					input: {
						serial: "emulator-5554",
						package: "com.example.app"
					}
				}]
			},
			{
				name: "start_adb_app",
				...toolContractMetadata("start_adb_app"),
				description: "Start one installed app's resolved launcher activity with `am start -W -n`. A device-mutating tool for dynamic analysis. The full wait report determines success; failures retain launch-attempt facts and raw output. Pair with `read_adb_logcat` (pid filter) and `list_adb_processes` to observe the app, and `stop_adb_app` to end the run.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.start_adb_app,
				outputSchema: evidenceResultOf(adbResultSchemas.start_adb_app),
				examples: [{
					title: "Start an app",
					input: {
						serial: "emulator-5554",
						package: "com.example.app"
					}
				}]
			},
			{
				name: "start_adb_activity",
				...toolContractMetadata("start_adb_activity"),
				description: "Start an intent with `am start -W`: one action, optional data URI, optional explicit component, and up to 16 typed extras (string, boolean, int, long, float). A device-mutating tool; the full wait report determines success, with failed-attempt facts and raw output retained.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.start_adb_activity,
				outputSchema: evidenceResultOf(adbResultSchemas.start_adb_activity),
				examples: [{
					title: "Open a deep link",
					input: {
						serial: "emulator-5554",
						action: "android.intent.action.VIEW",
						data_uri: "https://example.com/path"
					}
				}, {
					title: "Start with typed extras",
					input: {
						serial: "emulator-5554",
						action: "com.example.APP_ACTION",
						extras: [{
							key: "level",
							type: "int",
							value: "3"
						}]
					}
				}]
			},
			{
				name: "stop_adb_app",
				...toolContractMetadata("stop_adb_app"),
				description: "Force-stop every process of one package (`am force-stop`), ending a dynamic-analysis run. A device-mutating tool; it succeeds whether or not the package had running processes.",
				kind: "adb-provider",
				inputSchema: adbInputSchemas.stop_adb_app,
				outputSchema: evidenceResultOf(adbResultSchemas.stop_adb_app),
				examples: [{
					title: "Stop an app",
					input: {
						serial: "emulator-5554",
						package: "com.example.app"
					}
				}]
			}
		];
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptApplicationVersionComparisonSchemas.js
var evidenceIdSchema$5, nodeIdSchema$2, textSchema$2, validateApplicationVersionIdentities, evidenceIdentitySchema$1, applicationVersionIdentitiesSchema, compareApplicationVersionsInputSchema, candidateNodesSchema, exactMatchSchema, sourceMapMatchSchema, inferredMatchSchema, matchedItemMatchSchema, unmatchedItemMatchSchema, leftAmbiguousMatchSchema, rightAmbiguousMatchSchema, comparisonItemContextShape, comparisonItemSchema, comparisonCoverageSchema, applicationVersionComparisonResultSchema, ownedApplicationVersionComparisonResultSchema;
function init_javascriptApplicationVersionComparisonSchemas() {
	return (init_javascriptApplicationVersionComparisonSchemas = __esmMin((() => {
		init_emptyArraySchema();
		init_evidence();
		init_javascriptApplicationGraph();
		init_javascriptApplicationGraphSchemas();
		init_digests();
		evidenceIdSchema$5 = prefixedDigestSchema("ev");
		nodeIdSchema$2 = prefixedDigestSchema("jag_node");
		textSchema$2 = z.string().min(1);
		validateApplicationVersionIdentities = (input, context) => {
			if (input.left.evidence_id === input.right.evidence_id) context.addIssue({
				code: "custom",
				path: ["right"],
				message: "Application version Evidence must be distinct"
			});
			for (const side of ["left_native_observations", "right_native_observations"]) {
				const ids = input[side].map(({ evidence_id: id }) => id);
				if (new Set(ids).size !== ids.length) context.addIssue({
					code: "custom",
					path: [side],
					message: "Native observations must be unique on each side"
				});
			}
		};
		evidenceIdentitySchema$1 = z.object({ evidence_id: evidenceIdSchema$5 });
		applicationVersionIdentitiesSchema = z.object({
			left: evidenceIdentitySchema$1,
			right: evidenceIdentitySchema$1,
			left_native_observations: z.array(evidenceIdentitySchema$1),
			right_native_observations: z.array(evidenceIdentitySchema$1)
		}).superRefine(validateApplicationVersionIdentities);
		compareApplicationVersionsInputSchema = z.strictObject({
			left: evidenceSchema,
			right: evidenceSchema,
			left_native_observations: z.array(evidenceSchema).default([]),
			right_native_observations: z.array(evidenceSchema).default([])
		}).superRefine(validateApplicationVersionIdentities);
		candidateNodesSchema = z.tuple([nodeIdSchema$2], nodeIdSchema$2).check(z.minLength(1));
		exactMatchSchema = z.strictObject({
			status: z.literal("matched"),
			basis: z.enum([
				"exact-node-identity",
				"exact-content-digest",
				"exact-module-source-digest"
			]),
			confidence: z.literal("exact"),
			candidate_left_node_ids: emptyArraySchema,
			candidate_right_node_ids: emptyArraySchema
		});
		sourceMapMatchSchema = z.strictObject({
			status: z.literal("matched"),
			basis: z.literal("source-map-identity"),
			confidence: z.literal("high"),
			candidate_left_node_ids: emptyArraySchema,
			candidate_right_node_ids: emptyArraySchema
		});
		inferredMatchSchema = z.strictObject({
			status: z.literal("matched"),
			basis: z.enum(["structural-fingerprint", "semantic-key"]),
			confidence: z.literal("medium"),
			candidate_left_node_ids: emptyArraySchema,
			candidate_right_node_ids: emptyArraySchema
		});
		matchedItemMatchSchema = z.union([
			exactMatchSchema,
			sourceMapMatchSchema,
			inferredMatchSchema
		]);
		unmatchedItemMatchSchema = z.strictObject({
			status: z.literal("unmatched"),
			basis: z.literal("none"),
			confidence: z.literal("unknown"),
			candidate_left_node_ids: emptyArraySchema,
			candidate_right_node_ids: emptyArraySchema
		});
		leftAmbiguousMatchSchema = z.strictObject({
			status: z.literal("ambiguous"),
			basis: z.literal("none"),
			confidence: z.literal("unknown"),
			candidate_left_node_ids: emptyArraySchema,
			candidate_right_node_ids: candidateNodesSchema
		});
		rightAmbiguousMatchSchema = z.strictObject({
			status: z.literal("ambiguous"),
			basis: z.literal("none"),
			confidence: z.literal("unknown"),
			candidate_left_node_ids: candidateNodesSchema,
			candidate_right_node_ids: emptyArraySchema
		});
		comparisonItemContextShape = {
			item_id: prefixedDigestSchema("javc_item"),
			node_kind: z.enum(JAVASCRIPT_APPLICATION_NODE_KINDS),
			dimensions: z.array(z.enum([
				"content",
				"location",
				"properties",
				"relationships",
				"availability",
				"coverage"
			])),
			evidence_links: z.array(evidenceIdSchema$5).min(2),
			limitations: z.array(textSchema$2)
		};
		comparisonItemSchema = z.union([
			z.strictObject({
				...comparisonItemContextShape,
				status: z.enum([
					"unchanged",
					"changed",
					"unknown"
				]),
				left_node_id: nodeIdSchema$2,
				right_node_id: nodeIdSchema$2,
				match: matchedItemMatchSchema
			}),
			z.strictObject({
				...comparisonItemContextShape,
				status: z.enum(["removed", "unknown"]),
				left_node_id: nodeIdSchema$2,
				right_node_id: z.null(),
				match: unmatchedItemMatchSchema
			}),
			z.strictObject({
				...comparisonItemContextShape,
				status: z.enum(["added", "unknown"]),
				left_node_id: z.null(),
				right_node_id: nodeIdSchema$2,
				match: unmatchedItemMatchSchema
			}),
			z.strictObject({
				...comparisonItemContextShape,
				status: z.literal("unknown"),
				left_node_id: nodeIdSchema$2,
				right_node_id: z.null(),
				match: leftAmbiguousMatchSchema
			}),
			z.strictObject({
				...comparisonItemContextShape,
				status: z.literal("unknown"),
				left_node_id: z.null(),
				right_node_id: nodeIdSchema$2,
				match: rightAmbiguousMatchSchema
			})
		]);
		comparisonCoverageSchema = z.strictObject({
			left_graph_status: z.enum([
				"complete",
				"partial",
				"unknown",
				"unavailable"
			]),
			right_graph_status: z.enum([
				"complete",
				"partial",
				"unknown",
				"unavailable"
			]),
			left_graph_omitted_count: z.int().min(0).nullable(),
			right_graph_omitted_count: z.int().min(0).nullable(),
			status: z.enum([
				"complete-within-inputs",
				"partial",
				"truncated"
			])
		});
		applicationVersionComparisonResultSchema = z.strictObject({
			comparison_id: prefixedDigestSchema("javc"),
			left: z.strictObject({
				evidence_id: evidenceIdSchema$5,
				graph_id: prefixedDigestSchema("jag"),
				root_artifact_sha256: z.string().regex(/^[a-f0-9]{64}$/u)
			}),
			right: z.strictObject({
				evidence_id: evidenceIdSchema$5,
				graph_id: prefixedDigestSchema("jag"),
				root_artifact_sha256: z.string().regex(/^[a-f0-9]{64}$/u)
			}),
			summary: z.strictObject({
				unchanged: z.int().min(0),
				added: z.int().min(0),
				removed: z.int().min(0),
				changed: z.int().min(0),
				unknown: z.int().min(0)
			}),
			matching: z.strictObject({
				exact_node_identity: z.int().min(0),
				exact_content_digest: z.int().min(0),
				exact_module_source_digest: z.int().min(0),
				source_map_identity: z.int().min(0),
				structural_fingerprint: z.int().min(0),
				semantic_key: z.int().min(0),
				ambiguous: z.int().min(0),
				unmatched: z.int().min(0)
			}),
			items: z.array(comparisonItemSchema),
			graph: javascriptApplicationGraphSchema,
			coverage: comparisonCoverageSchema,
			evidence_links: z.array(evidenceIdSchema$5).min(2),
			limitations: z.array(textSchema$2)
		}).superRefine((result, context) => {
			const sourceGraphsComplete = result.coverage.left_graph_status === "complete" && result.coverage.right_graph_status === "complete";
			if (result.coverage.status === "complete-within-inputs" !== sourceGraphsComplete) context.addIssue({
				code: "custom",
				path: ["coverage", "status"],
				message: "Comparison coverage must match source graph completeness"
			});
		});
		ownedApplicationVersionComparisonResultSchema = applicationVersionComparisonResultSchema.safeExtend({ graph: z.custom(isValidatedImmutableJavaScriptApplicationGraph) });
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptFeatureTraceSchemas.js
var evidenceIdSchema$4, nodeIdSchema$1, edgeIdSchema, boundedTextSchema$1, featureSeedMatchMode, apiSeedSchema, apiPathSeedSchema, applicationFeatureSeedSchema, validateApplicationTraceIdentities, applicationTraceIdentitiesSchema, traceApplicationFeatureInputSchema, seedMatchSchema, tracePathSchema, nativeHandoffSchema, applicationFeatureTraceResultSchema;
function init_javascriptFeatureTraceSchemas() {
	return (init_javascriptFeatureTraceSchemas = __esmMin((() => {
		init_evidence();
		init_javascriptApplicationGraph();
		init_digests();
		evidenceIdSchema$4 = prefixedDigestSchema("ev");
		nodeIdSchema$1 = prefixedDigestSchema("jag_node");
		edgeIdSchema = prefixedDigestSchema("jag_edge");
		boundedTextSchema$1 = z.string().min(1);
		featureSeedMatchMode = (seed) => seed.match ?? (seed.kind === "string" ? "contains" : "exact");
		apiSeedSchema = z.union([z.strictObject({
			kind: z.literal("api"),
			value: boundedTextSchema$1,
			match: z.enum(["exact", "contains"]).nullable().default(null),
			case_sensitive: z.boolean().default(false)
		}), z.strictObject({
			kind: z.literal("api"),
			value: z.literal(""),
			match: z.literal("exact"),
			case_sensitive: z.boolean().default(false)
		})]);
		apiPathSeedSchema = z.union([z.strictObject({
			kind: z.literal("api"),
			value: boundedTextSchema$1,
			match: z.enum(["exact", "contains"]).nullable().default(null),
			case_sensitive: z.boolean().default(false),
			entry_path: z.array(z.string()).min(1)
		}), z.strictObject({
			kind: z.literal("api"),
			value: z.literal(""),
			match: z.literal("exact"),
			case_sensitive: z.boolean().default(false),
			entry_path: z.array(z.string()).min(1)
		})]);
		applicationFeatureSeedSchema = z.union([
			z.strictObject({
				kind: z.enum([
					"node-id",
					"route",
					"string",
					"channel",
					"module",
					"native-export"
				]),
				value: boundedTextSchema$1,
				match: z.enum(["exact", "contains"]).nullable().default(null),
				case_sensitive: z.boolean().default(false)
			}),
			z.strictObject({
				kind: z.enum([
					"route",
					"string",
					"channel",
					"module",
					"native-export"
				]),
				value: z.literal(""),
				match: z.literal("exact"),
				case_sensitive: z.boolean().default(false)
			}),
			apiSeedSchema,
			apiPathSeedSchema
		]);
		validateApplicationTraceIdentities = (input, context) => {
			const ids = input.native_observations.map(({ evidence_id: id }) => id);
			if (new Set(ids).size !== ids.length) context.addIssue({
				code: "custom",
				path: ["native_observations"],
				message: "Native observations must be unique"
			});
		};
		applicationTraceIdentitiesSchema = z.object({ native_observations: z.array(z.object({ evidence_id: evidenceIdSchema$4 })) }).superRefine(validateApplicationTraceIdentities);
		traceApplicationFeatureInputSchema = z.strictObject({
			application: evidenceSchema,
			native_observations: z.array(evidenceSchema).default([]),
			seed: applicationFeatureSeedSchema,
			semantic_page: z.strictObject({
				offset: z.int().nonnegative().default(0),
				limit: z.int().positive().default(64)
			}).optional().describe("Page retained semantic label matches when a string seed has no application match. Defaults to offset 0 and limit 64."),
			direction: z.enum([
				"outgoing",
				"incoming",
				"both"
			]).default("both")
		}).superRefine(validateApplicationTraceIdentities);
		seedMatchSchema = z.strictObject({
			node_id: nodeIdSchema$1,
			kind: z.string().min(1),
			basis: z.enum([
				"node-id",
				"label",
				"identity",
				"property"
			]),
			field: z.string().min(1)
		});
		tracePathSchema = z.strictObject({
			path_id: prefixedDigestSchema("jatp"),
			start_node_id: nodeIdSchema$1,
			end_node_id: nodeIdSchema$1,
			end_kind: z.string().min(1),
			node_ids: z.array(nodeIdSchema$1).min(1),
			edge_ids: z.array(edgeIdSchema),
			authorities: z.array(z.string().min(1)),
			contains_inference: z.boolean()
		});
		nativeHandoffSchema = z.strictObject({
			native_node_id: nodeIdSchema$1,
			artifact_sha256: digestSchema,
			artifact_path: z.string().min(1).nullable(),
			export_node_ids: z.array(nodeIdSchema$1),
			requested_exports: z.array(boundedTextSchema$1),
			status: z.enum(["evidence-linked", "requires-provider-analysis"]),
			providers: z.array(providerSchema),
			evidence_ids: z.array(evidenceIdSchema$4),
			recommended_tools: z.array(z.enum([
				"open_binary",
				"binary_overview",
				"search_procedures",
				"analyze_function",
				"xrefs"
			]))
		});
		applicationFeatureTraceResultSchema = z.strictObject({
			trace_id: prefixedDigestSchema("jatr"),
			source_evidence_id: evidenceIdSchema$4,
			source_graph_id: prefixedDigestSchema("jag"),
			seed: applicationFeatureSeedSchema,
			direction: z.enum([
				"outgoing",
				"incoming",
				"both"
			]),
			seed_matches: z.array(seedMatchSchema),
			semantic_discovery: z.strictObject({
				source_graph_id: prefixedDigestSchema("jsrg"),
				source_coverage: z.enum([
					"complete",
					"partial",
					"unknown",
					"unavailable"
				]),
				total: z.int().nonnegative(),
				offset: z.int().nonnegative(),
				limit: z.int().positive(),
				next_offset: z.int().nonnegative().nullable(),
				matches: z.array(z.strictObject({
					node_id: prefixedDigestSchema("jsrg_node"),
					kind: z.string().min(1),
					trace_seed: z.strictObject({
						kind: z.literal("semantic-node"),
						node_id: prefixedDigestSchema("jsrg_node")
					})
				}))
			}).optional().describe("On an unmatched string seed, retained semantic labels and direct string call arguments use the requested match mode and case sensitivity. Use a trace_seed with trace_javascript_semantics; source coverage limits absence claims."),
			graph: javascriptApplicationGraphSchema.nullable(),
			paths: z.array(tracePathSchema),
			native_handoffs: z.array(nativeHandoffSchema),
			summary: z.strictObject({
				matched_seeds: z.int().min(0),
				traced_nodes: z.int().min(0),
				traced_edges: z.int().min(0),
				terminal_paths: z.int().min(0),
				native_handoffs: z.int().min(0),
				observed_facts: z.int().min(0),
				inferred_facts: z.int().min(0),
				unknown_facts: z.int().min(0),
				unavailable_facts: z.int().min(0)
			}),
			coverage: z.strictObject({
				status: z.enum([
					"complete-within-source",
					"partial",
					"no-match"
				]),
				source_graph_status: z.enum([
					"complete",
					"partial",
					"unknown",
					"unavailable"
				]),
				total_seed_matches: z.int().min(0)
			}),
			evidence_links: z.array(evidenceIdSchema$4).min(1),
			limitations: z.array(boundedTextSchema$1)
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticQuerySchemas.js
var semanticNodeIdSchema, literalValueSchema, literalSeedSchema, javaScriptSemanticQuerySeedSchema, javaScriptSemanticQueryInputSchema, javaScriptSemanticQueryResultSchema;
function init_javascriptSemanticQuerySchemas() {
	return (init_javascriptSemanticQuerySchemas = __esmMin((() => {
		init_javascriptSemanticGraphSchemas();
		init_digests();
		semanticNodeIdSchema = prefixedDigestSchema("jsrg_node");
		literalValueSchema = z.union([
			z.string(),
			z.number(),
			z.boolean(),
			z.null()
		]);
		literalSeedSchema = z.strictObject({
			kind: z.literal("literal"),
			value: literalValueSchema
		});
		javaScriptSemanticQuerySeedSchema = z.discriminatedUnion("kind", [
			z.strictObject({
				kind: z.literal("semantic-node"),
				node_id: semanticNodeIdSchema
			}),
			z.strictObject({
				kind: z.literal("application-node"),
				node_id: prefixedDigestSchema("jag_node")
			}),
			literalSeedSchema,
			z.strictObject({
				kind: z.literal("function"),
				fingerprint_sha256: digestSchema
			}),
			z.strictObject({
				kind: z.literal("property"),
				name: z.string()
			}),
			z.strictObject({
				kind: z.literal("endpoint"),
				value: z.string().min(1)
			}),
			z.strictObject({
				kind: z.literal("event"),
				name: z.string()
			}),
			z.strictObject({
				kind: z.literal("boundary-field"),
				field: z.string().min(1)
			})
		]);
		javaScriptSemanticQueryInputSchema = z.strictObject({
			seed: javaScriptSemanticQuerySeedSchema,
			direction: z.enum([
				"backward-provenance",
				"forward-influence",
				"callers",
				"ownership"
			]),
			allowed_relations: z.array(z.enum(JAVASCRIPT_SEMANTIC_RELATIONS)).min(1).optional(),
			include_ambiguous_dynamic_edges: z.boolean().default(false),
			expected: z.strictObject({
				role: z.enum(["source", "sink"]),
				classes: z.array(z.enum(JAVASCRIPT_SEMANTIC_NODE_KINDS)).min(1)
			}).nullable().default(null)
		});
		javaScriptSemanticQueryResultSchema = z.strictObject({
			query_id: prefixedDigestSchema("jsrq"),
			source_graph_id: prefixedDigestSchema("jsrg"),
			seed: javaScriptSemanticQuerySeedSchema,
			direction: javaScriptSemanticQueryInputSchema.shape.direction,
			status: z.enum([
				"found",
				"no-match",
				"ambiguous",
				"partial",
				"unsupported"
			]),
			seed_node_ids: z.array(semanticNodeIdSchema),
			evidence_contexts: z.array(javaScriptSemanticEvidenceContextSchema),
			nodes: z.array(javaScriptSemanticNodeSchema),
			relations: z.array(javaScriptSemanticRelationSchema),
			unknowns: z.array(javaScriptSemanticUnknownSchema),
			expected_match_node_ids: z.array(semanticNodeIdSchema),
			summary: z.strictObject({
				total_seed_matches: z.int().min(0),
				traversed_nodes: z.int().min(0),
				traversed_relations: z.int().min(0),
				traversed_functions: z.int().min(0),
				traversed_modules: z.int().min(0),
				relevant_unknowns: z.int().min(0)
			}),
			coverage: z.strictObject({ status: z.enum([
				"complete",
				"partial",
				"unavailable"
			]) }),
			limitations: z.array(z.string().min(1))
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticTraceSchemas.js
var evidenceIdSchema$3, traceJavaScriptSemanticsInputSchema, javaScriptSemanticTraceResultSchema;
function init_javascriptSemanticTraceSchemas() {
	return (init_javascriptSemanticTraceSchemas = __esmMin((() => {
		init_evidence();
		init_javascriptSemanticQuerySchemas();
		init_digests();
		evidenceIdSchema$3 = prefixedDigestSchema("ev");
		traceJavaScriptSemanticsInputSchema = z.strictObject({
			application: evidenceSchema,
			query: javaScriptSemanticQueryInputSchema
		});
		javaScriptSemanticTraceResultSchema = javaScriptSemanticQueryResultSchema.extend({
			source_evidence_id: evidenceIdSchema$3,
			evidence_links: z.array(evidenceIdSchema$3).length(1)
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptExportShapeComparisonSchemas.js
function isJsonPointer(value) {
	if (value === "") return true;
	if (!value.startsWith("/")) return false;
	for (let index = 0; index < value.length; index += 1) {
		if (value[index] !== "~") continue;
		const escaped = value[index + 1];
		if (escaped !== "0" && escaped !== "1") return false;
		index += 1;
	}
	return true;
}
var evidenceIdSchema$2, graphIdSchema, nodeIdSchema, textSchema$1, exportNameSchema, semanticPrimitiveSchema, jsonPointerSchema, validateJavaScriptExportShapeIdentities, evidenceIdentitySchema, javaScriptExportShapeIdentitiesSchema, compareJavaScriptExportShapesInputSchema, projectedReturnFieldShape, projectedReturnFieldSchema, projectedPropertyCoverageSchema, projectedReturnShapeSchema, projectedExportReturnShapesSchema, exportCandidateSchema, selectorResultShape, selectorResultSchema, valueAvailabilitySchema, discriminantSchema, propertyPresenceSchema, javaScriptExportShapeComparisonChangeSchema, inventoryPropertyCoverageSchema, propertyInventorySchema, javaScriptExportShapeComparisonResultSchema;
function init_javascriptExportShapeComparisonSchemas() {
	return (init_javascriptExportShapeComparisonSchemas = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_evidence();
		init_digests();
		evidenceIdSchema$2 = prefixedDigestSchema("ev");
		graphIdSchema = prefixedDigestSchema("jag");
		nodeIdSchema = prefixedDigestSchema("jag_node");
		textSchema$1 = z.string().min(1);
		exportNameSchema = z.string();
		semanticPrimitiveSchema = z.union([
			z.string(),
			z.number().finite(),
			z.boolean(),
			z.null()
		]);
		jsonPointerSchema = z.string().refine(isJsonPointer, "Expected an RFC 6901 JSON Pointer");
		validateJavaScriptExportShapeIdentities = (input, context) => {
			if (input.left.evidence_id === input.right.evidence_id) context.addIssue({
				code: "custom",
				path: ["right"],
				message: "JavaScript export shape Evidence must be distinct"
			});
		};
		evidenceIdentitySchema = z.object({ evidence_id: evidenceIdSchema$2 });
		javaScriptExportShapeIdentitiesSchema = z.object({
			left: evidenceIdentitySchema,
			right: evidenceIdentitySchema
		}).superRefine(validateJavaScriptExportShapeIdentities);
		compareJavaScriptExportShapesInputSchema = z.strictObject({
			left: evidenceSchema,
			right: evidenceSchema,
			left_module_path: textSchema$1,
			left_export_name: exportNameSchema,
			right_module_path: textSchema$1,
			right_export_name: exportNameSchema
		}).superRefine(validateJavaScriptExportShapeIdentities);
		projectedReturnFieldShape = {
			path: jsonPointerSchema,
			presence: z.enum([
				"present",
				"absent",
				"unknown-coverage"
			])
		};
		projectedReturnFieldSchema = z.discriminatedUnion("state", [
			z.strictObject({
				...projectedReturnFieldShape,
				state: z.literal("literal"),
				value: semanticPrimitiveSchema,
				reason: z.null()
			}),
			z.strictObject({
				...projectedReturnFieldShape,
				state: z.literal("union"),
				value: z.array(semanticPrimitiveSchema).min(1),
				reason: z.null()
			}),
			z.strictObject({
				...projectedReturnFieldShape,
				state: z.literal("unknown"),
				value: z.null(),
				reason: textSchema$1
			})
		]);
		projectedPropertyCoverageSchema = z.discriminatedUnion("status", [z.strictObject({
			path: jsonPointerSchema,
			status: z.literal("complete"),
			omitted: z.literal(0)
		}), z.strictObject({
			path: jsonPointerSchema,
			status: z.literal("partial"),
			omitted: z.union([z.int().positive(), z.null()])
		})]);
		projectedReturnShapeSchema = z.strictObject({
			source_range: javascriptSourceRangeSchema,
			value_status: z.enum([
				"literal",
				"union",
				"object",
				"array",
				"unknown",
				"ambiguous",
				"cycle"
			]),
			fields: z.array(projectedReturnFieldSchema),
			property_coverage: z.array(projectedPropertyCoverageSchema)
		}).superRefine((shape, context) => {
			const fieldPaths = shape.fields.map(({ path }) => path);
			if (new Set(fieldPaths).size !== fieldPaths.length) context.addIssue({
				code: "custom",
				path: ["fields"],
				message: "Projected return field paths must be unique"
			});
			const coveragePaths = shape.property_coverage.map(({ path }) => path);
			if (new Set(coveragePaths).size !== coveragePaths.length) context.addIssue({
				code: "custom",
				path: ["property_coverage"],
				message: "Projected property coverage paths must be unique"
			});
		});
		projectedExportReturnShapesSchema = z.strictObject({
			semantic_role: z.literal("export-return-shapes"),
			module_path: textSchema$1,
			exported_name: exportNameSchema,
			callable_id: textSchema$1,
			callable_kind: z.enum([
				"function",
				"class",
				"method"
			]),
			static_return_shapes: z.array(projectedReturnShapeSchema),
			return_shape_coverage: z.strictObject({
				status: z.enum([
					"complete",
					"partial",
					"truncated"
				]),
				retained_return_sites: z.int().min(0),
				omitted_return_sites: z.int().min(0).nullable(),
				omitted_fields: z.int().min(0),
				omitted_property_coverage: z.int().min(0),
				projection_complete: z.boolean()
			})
		}).superRefine((projection, context) => {
			if (projection.return_shape_coverage.retained_return_sites !== projection.static_return_shapes.length) context.addIssue({
				code: "custom",
				path: ["return_shape_coverage", "retained_return_sites"],
				message: "Retained return-site count must match projected shapes"
			});
		});
		exportCandidateSchema = z.strictObject({
			node_id: nodeIdSchema,
			module_path: textSchema$1,
			export_name: exportNameSchema,
			matches_requested_module: z.boolean(),
			matches_requested_export: z.boolean()
		});
		selectorResultShape = {
			evidence_id: evidenceIdSchema$2,
			graph_id: graphIdSchema,
			requested_module_path: textSchema$1,
			requested_export_name: exportNameSchema,
			candidates: z.array(exportCandidateSchema),
			omitted_candidates: z.int().min(0)
		};
		selectorResultSchema = z.union([
			z.strictObject({
				...selectorResultShape,
				status: z.literal("selected"),
				selected_node_id: nodeIdSchema
			}),
			z.strictObject({
				...selectorResultShape,
				status: z.enum(["missing", "ambiguous"]),
				selected_node_id: z.null()
			}),
			z.strictObject({
				...selectorResultShape,
				status: z.literal("unavailable"),
				selected_node_id: nodeIdSchema.nullable()
			})
		]);
		valueAvailabilitySchema = z.discriminatedUnion("availability", [
			z.strictObject({ availability: z.literal("absent") }),
			z.strictObject({
				availability: z.literal("literal"),
				value: semanticPrimitiveSchema
			}),
			z.strictObject({
				availability: z.literal("union"),
				values: z.array(semanticPrimitiveSchema).min(1)
			}),
			z.strictObject({
				availability: z.literal("unknown"),
				reason: textSchema$1
			})
		]);
		discriminantSchema = z.strictObject({
			path: jsonPointerSchema,
			value: semanticPrimitiveSchema
		});
		propertyPresenceSchema = z.enum([
			"present",
			"absent",
			"unknown-coverage"
		]);
		javaScriptExportShapeComparisonChangeSchema = z.strictObject({
			change_id: prefixedDigestSchema("jesc_change"),
			status: z.enum([
				"added",
				"removed",
				"changed",
				"unknown"
			]),
			path: jsonPointerSchema,
			discriminant: discriminantSchema.nullable(),
			presence: z.strictObject({
				left: propertyPresenceSchema,
				right: propertyPresenceSchema
			}),
			left: valueAvailabilitySchema,
			right: valueAvailabilitySchema,
			left_source_range: javascriptSourceRangeSchema.nullable(),
			right_source_range: javascriptSourceRangeSchema.nullable(),
			evidence_links: z.array(evidenceIdSchema$2).length(2),
			limitations: z.array(textSchema$1)
		});
		inventoryPropertyCoverageSchema = z.strictObject({
			path: jsonPointerSchema,
			status: z.enum(["complete", "partial"])
		});
		propertyInventorySchema = z.strictObject({
			side: z.enum(["left", "right"]),
			variant_index: z.int().nonnegative(),
			discriminant: discriminantSchema.nullable(),
			paired: z.boolean(),
			source_range: javascriptSourceRangeSchema,
			properties: z.array(jsonPointerSchema),
			property_coverage: z.array(inventoryPropertyCoverageSchema)
		});
		javaScriptExportShapeComparisonResultSchema = z.strictObject({
			comparison_id: prefixedDigestSchema("jesc"),
			left: selectorResultSchema,
			right: selectorResultSchema,
			property_inventories: z.array(propertyInventorySchema),
			summary: z.strictObject({
				added: z.int().min(0),
				removed: z.int().min(0),
				changed: z.int().min(0),
				unknown: z.int().min(0)
			}),
			changes: z.array(javaScriptExportShapeComparisonChangeSchema),
			coverage: z.strictObject({
				status: z.enum([
					"complete-within-inputs",
					"partial",
					"truncated"
				]),
				left_graph_status: z.enum([
					"complete",
					"partial",
					"unknown",
					"unavailable"
				]),
				right_graph_status: z.enum([
					"complete",
					"partial",
					"unknown",
					"unavailable"
				]),
				paired_variants: z.int().min(0),
				unpaired_left_variants: z.int().min(0),
				unpaired_right_variants: z.int().min(0),
				omitted_left_variants: z.int().min(0),
				omitted_right_variants: z.int().min(0),
				left_source_omitted_variants: z.int().min(0).nullable(),
				right_source_omitted_variants: z.int().min(0).nullable(),
				left_omitted_fields: z.int().min(0),
				right_omitted_fields: z.int().min(0),
				left_omitted_property_coverage: z.int().min(0),
				right_omitted_property_coverage: z.int().min(0),
				omitted_candidates: z.int().min(0),
				omitted_changes: z.int().min(0)
			}),
			evidence_links: z.array(evidenceIdSchema$2).length(2),
			limitations: z.array(textSchema$1)
		});
	})))();
}

//#endregion
//#region dist/contracts/javascript/applicationWorkflowInputContracts.js
var traceApplicationFeatureFacts, traceApplicationFeatureRequestSchema, traceJavaScriptSemanticsRequestSchema, compareApplicationVersionsFacts, compareApplicationVersionsRequestSchema, referenceFile, sourceToBundleSelection, compareSourceToBundleCliInputSchema, compareSourceToBundleRequestSchema, compareJavaScriptExportShapesFacts, compareJavaScriptExportShapesRequestSchema;
function init_applicationWorkflowInputContracts() {
	return (init_applicationWorkflowInputContracts = __esmMin((() => {
		init_localPath();
		init_sourceToBundleView();
		init_evidence();
		init_evidenceReference();
		init_javascriptApplicationVersionComparisonSchemas();
		init_javascriptExportShapeComparisonSchemas();
		init_javascriptFeatureTraceSchemas();
		init_javascriptSemanticQuerySchemas();
		init_sourceToBundleComparisonSchemas();
		traceApplicationFeatureFacts = {
			native_observations: traceApplicationFeatureInputSchema.shape.native_observations,
			seed: traceApplicationFeatureInputSchema.shape.seed,
			semantic_page: traceApplicationFeatureInputSchema.shape.semantic_page,
			direction: traceApplicationFeatureInputSchema.shape.direction
		};
		traceApplicationFeatureRequestSchema = z.strictObject({
			...traceApplicationFeatureFacts,
			application: evidenceInputSchema
		});
		traceJavaScriptSemanticsRequestSchema = z.strictObject({
			application: evidenceInputSchema,
			query: javaScriptSemanticQueryInputSchema
		});
		compareApplicationVersionsFacts = {
			left_native_observations: compareApplicationVersionsInputSchema.shape.left_native_observations,
			right_native_observations: compareApplicationVersionsInputSchema.shape.right_native_observations
		};
		compareApplicationVersionsRequestSchema = z.strictObject({
			...compareApplicationVersionsFacts,
			left: evidenceInputSchema,
			right: evidenceInputSchema
		});
		referenceFile = z.strictObject({
			kind: z.literal("file"),
			path: localPathStringSchema
		});
		sourceToBundleSelection = { view: z.union([z.strictObject({ kind: z.literal("summary") }), sourceToBundleViewRequestSchema]).optional() };
		compareSourceToBundleCliInputSchema = z.strictObject({
			reference: z.union([compareSourceToBundleInputSchema.shape.reference, referenceFile]),
			application: evidenceSchema
		});
		compareSourceToBundleRequestSchema = z.strictObject({
			reference: z.union([compareSourceToBundleInputSchema.shape.reference, referenceFile.extend({ path: absoluteLocalPathStringSchema })]),
			application: evidenceInputSchema,
			...sourceToBundleSelection
		});
		compareJavaScriptExportShapesFacts = {
			left_module_path: compareJavaScriptExportShapesInputSchema.shape.left_module_path,
			left_export_name: compareJavaScriptExportShapesInputSchema.shape.left_export_name,
			right_module_path: compareJavaScriptExportShapesInputSchema.shape.right_module_path,
			right_export_name: compareJavaScriptExportShapesInputSchema.shape.right_export_name
		};
		compareJavaScriptExportShapesRequestSchema = z.strictObject({
			...compareJavaScriptExportShapesFacts,
			left: evidenceInputSchema,
			right: evidenceInputSchema
		});
	})))();
}

//#endregion
//#region dist/domain/reconstructionCoverageScope.js
var reconstructionCoverageScope, reachableSurfaces;
function init_reconstructionCoverageScope() {
	return (init_reconstructionCoverageScope = __esmMin((() => {
		reconstructionCoverageScope = (parsed, boundary) => {
			const claimIds = new Set(boundary.required_claim_ids);
			const claimSurfaceIds = new Map();
			for (const claimId of claimIds) {
				const claim = parsed.claims.get(claimId);
				if (claim !== undefined) claimSurfaceIds.set(claimId, reachableSurfaces(claim.surface_ids, parsed.surfaces).surfaceIds);
			}
			return {
				...reachableSurfaces([...boundary.required_surface_ids, ...[...claimSurfaceIds.values()].flatMap((ids) => [...ids])], parsed.surfaces),
				claimIds,
				claimSurfaceIds
			};
		};
		reachableSurfaces = (roots, surfaces) => {
			const surfaceIds = new Set(roots);
			const pending = [...surfaceIds];
			const missingDependencies = new Map();
			for (let index = 0; index < pending.length; index += 1) {
				const surface = surfaces.get(pending[index]);
				if (surface === undefined) continue;
				for (const dependencyId of surface.dependency_surface_ids) {
					if (!surfaces.has(dependencyId)) {
						const dependents = missingDependencies.get(dependencyId) ?? new Set();
						dependents.add(surface.surface_id);
						missingDependencies.set(dependencyId, dependents);
					}
					if (!surfaceIds.has(dependencyId)) {
						surfaceIds.add(dependencyId);
						pending.push(dependencyId);
					}
				}
			}
			return {
				surfaceIds,
				missingDependencies
			};
		};
	})))();
}

//#endregion
//#region dist/domain/reconstructionCoverageEvidence.js
var evidenceAuthorities, packageAuthorities, verifierHasComparableEvidence, packageProofHasComparableEvidence, hasComparableEvidence;
function init_reconstructionCoverageEvidence() {
	return (init_reconstructionCoverageEvidence = __esmMin((() => {
		evidenceAuthorities = {
			"shipped-artifact": ["shipped-artifact"],
			"controlled-replay": ["controlled-replay"],
			"live-observation": ["controlled-replay", "external-service"],
			external: ["external-service"]
		};
		packageAuthorities = {
			build: ["live-observation"],
			"clean-install": ["live-observation"],
			"package-contents": ["shipped-artifact", "live-observation"],
			"runtime-routing": ["live-observation"],
			"authority-independence": ["shipped-artifact", "live-observation"]
		};
		verifierHasComparableEvidence = (result, contract, records) => hasComparableEvidence(result.evidence_ids, [contract.authority], records);
		packageProofHasComparableEvidence = (proof, records) => hasComparableEvidence(proof.evidence_ids, packageAuthorities[proof.kind], records);
		hasComparableEvidence = (evidenceIds, requirements, records) => evidenceIds.some((id) => {
			const evidence = records.get(id);
			if (evidence === undefined) return false;
			return requirements.some((required) => evidenceAuthorities[required].includes(evidence.authority) && (evidence.confidence === "observed" || required === "shipped-artifact" && evidence.confidence === "derived"));
		});
	})))();
}

//#endregion
//#region dist/domain/reconstructionCoverageVerifierResults.js
var latestVerifierObservationsByVerifier, sameVerifierAssessment, verifierAssessmentIdentity;
function init_reconstructionCoverageVerifierResults() {
	return (init_reconstructionCoverageVerifierResults = __esmMin((() => {
		init_canonicalOrdering();
		init_offsetDateTime();
		latestVerifierObservationsByVerifier = (results) => {
			const latestByVerifier = new Map();
			for (const result of results) {
				const observation = {
					result,
					instant: parseOffsetDateTimeInstant(result.observed_at)
				};
				const latest = latestByVerifier.get(result.verifier_id);
				const latestInstant = latest?.[0]?.instant;
				const comparison = latestInstant === undefined ? 1 : compareOffsetDateTimeInstants(observation.instant, latestInstant);
				if (latest === undefined || comparison > 0) latestByVerifier.set(result.verifier_id, [observation]);
				else if (comparison === 0) latest.push(observation);
			}
			return latestByVerifier;
		};
		sameVerifierAssessment = (left, right) => verifierAssessmentIdentity(left) === verifierAssessmentIdentity(right);
		verifierAssessmentIdentity = (result) => JSON.stringify({
			verifier_id: result.verifier_id,
			contract_sha256: result.contract_sha256,
			status: result.status,
			covered_claim_ids: uniqueSorted(result.covered_claim_ids),
			covered_dimensions: uniqueSorted(result.covered_dimensions),
			artifact_sha256s: uniqueSorted(result.artifact_sha256s),
			owner_sha256s: uniqueSorted(result.owner_sha256s),
			normalization_sha256: result.normalization_sha256,
			repeats: result.repeats
		});
	})))();
}

//#endregion
//#region dist/domain/reconstructionCoverageEvaluation.js
var recommendedReconstructionProbes, probeOperation, evaluateReconstructionSurfaces, evaluateOwner, evaluateReconstructionClaims, createVerifierIndexes, evaluateVerifierResult, verifierResultMatchesContract, evaluateReconstructionCoverageRisks, evaluateReconstructionPackageProofs, addReason, addEvidence;
function init_reconstructionCoverageEvaluation() {
	return (init_reconstructionCoverageEvaluation = __esmMin((() => {
		init_reconstructionCoverageEvidence();
		init_offsetDateTime();
		init_reconstructionCoverageVerifierResults();
		recommendedReconstructionProbes = (reasons) => reasons.map((reason) => ({
			operation: probeOperation(reason.code),
			subject_id: reason.subject_id,
			rationale: reason.detail
		}));
		probeOperation = (code) => {
			if (code.startsWith("owner-") || code.startsWith("authority-routing")) return "reconcile_reconstruction_owner";
			if (code.startsWith("verifier-")) return "run_reconstruction_verifier";
			if (code.startsWith("package-proof")) return "verify_reconstruction_package";
			if (code === "active-contradiction") return "resolve_contradiction";
			if (code === "active-unknown") return "probe_residual_unknown";
			return "update_authoritative_inventory";
		};
		evaluateReconstructionSurfaces = (context) => {
			for (const surfaceId of context.scope.surfaceIds) {
				const surface = context.surfaces.get(surfaceId);
				if (surface === undefined) {
					const dependents = context.scope.missingDependencies.get(surfaceId);
					if (dependents === undefined) addReason(context, "surface-missing", surfaceId, "Required surface is absent from the authoritative inventory.");
					else for (const dependentId of dependents) addReason(context, "dependency-surface-missing", dependentId, `Declared dependency surface is absent: ${surfaceId}`);
					continue;
				}
				addEvidence(context, surface.evidence_ids);
				evaluateOwner(context, surfaceId);
			}
		};
		evaluateOwner = (context, surfaceId) => {
			const owners = context.ownersBySurface.get(surfaceId) ?? [];
			if (owners.length === 0) {
				addReason(context, "owner-missing", surfaceId, "Required surface has no reconstructed owner or explicit disposition.");
				return;
			}
			if (owners.length > 1) {
				addReason(context, "owner-duplicate", surfaceId, "Required surface has conflicting ownership declarations.");
				return;
			}
			const owner = owners[0]?.ownership;
			if (owner === undefined) return;
			if (owner.disposition !== "implemented") {
				if (!context.boundary.allowed_dispositions.includes(owner.disposition)) addReason(context, "disposition-not-allowed", surfaceId, `${owner.disposition} is not allowed by this completion boundary.`);
				return;
			}
			const ownerChecks = [
				[
					owner.path_state === "missing",
					"owner-path-missing",
					"Declared owner path is missing."
				],
				[
					owner.path_state === "unknown",
					"owner-path-unknown",
					"Declared owner path has not been checked."
				],
				[
					owner.package_state === "missing",
					"owner-undistributed",
					"Declared owner is absent from the distributable."
				],
				[
					owner.package_state === "unknown",
					"owner-distribution-unknown",
					"Owner distribution state is unknown."
				],
				[
					owner.authority_route === "detected",
					"authority-routing-detected",
					"Reconstructed owner routes into the authority."
				],
				[
					owner.authority_route === "unknown",
					"authority-routing-unknown",
					"Authority independence has not been established."
				]
			];
			for (const [matches, code, detail] of ownerChecks) if (matches) addReason(context, code, surfaceId, detail);
		};
		evaluateReconstructionClaims = (context) => {
			const indexes = createVerifierIndexes(context);
			for (const claimId of context.scope.claimIds) {
				const claim = context.claims.get(claimId);
				if (claim === undefined) {
					addReason(context, "claim-missing", claimId, "Required finite claim is absent.");
					continue;
				}
				const contracts = indexes.contractsByClaim.get(claimId) ?? [];
				if (contracts.length === 0) {
					addReason(context, "verifier-missing", claimId, "No verifier contract covers this claim.");
					continue;
				}
				if (contracts.length > 1) {
					addReason(context, "verifier-duplicate", claimId, "Multiple verifier contracts claim primary coverage.");
					continue;
				}
				const contract = contracts[0];
				if (contract !== undefined) evaluateVerifierResult(context, claim, contract, indexes);
			}
		};
		createVerifierIndexes = (context) => {
			const { coverage } = context;
			const contractsByClaim = new Map();
			for (const contract of coverage.verifier_contracts) for (const claimId of new Set(contract.claim_ids)) {
				const contracts = contractsByClaim.get(claimId) ?? [];
				contracts.push(contract);
				contractsByClaim.set(claimId, contracts);
			}
			return {
				claimSurfaceIds: context.scope.claimSurfaceIds,
				contractsByClaim,
				latestResultsByVerifier: latestVerifierObservationsByVerifier(coverage.verifier_results),
				artifactDigests: new Set(coverage.artifacts.map(({ artifact_sha256: value }) => value)),
				ownerDigests: new Set(coverage.owners.flatMap(({ ownership }) => ownership.disposition === "implemented" ? [ownership.owner_sha256] : [])),
				surfaces: context.surfaces,
				artifacts: context.artifacts,
				ownersBySurface: context.ownersBySurface
			};
		};
		evaluateVerifierResult = (context, claim, contract, indexes) => {
			const latestResults = indexes.latestResultsByVerifier.get(contract.verifier_id);
			if (latestResults === undefined) {
				addReason(context, "verifier-result-missing", claim.claim_id, "Verifier has no recorded result.");
				return;
			}
			addEvidence(context, latestResults.flatMap(({ result }) => result.evidence_ids));
			const latest = latestResults[0];
			if (latest === undefined) return;
			if (!latestResults.every((candidate) => sameVerifierAssessment(latest.result, candidate.result))) {
				addReason(context, "verifier-result-ambiguous", claim.claim_id, "Latest verifier observations have conflicting assessment content.");
				return;
			}
			const comparable = latestResults.find(({ result }) => verifierHasComparableEvidence(result, contract, context.evidenceById));
			if (comparable === undefined) {
				addReason(context, "verifier-result-incompatible", claim.claim_id, `Latest verifier observation has no cited Evidence with comparable ${contract.authority} authority and confidence.`);
				return;
			}
			const { result } = comparable;
			if (!verifierResultMatchesContract(claim, contract, result, indexes)) {
				addReason(context, "verifier-result-incompatible", claim.claim_id, "Latest verifier result does not match current artifacts, owners, dimensions, authority, normalization, repeats, or contract.");
				return;
			}
			const cutoffEpochMs = context.nowEpochMs - contract.max_age_ms;
			if (compareOffsetDateTimeInstants(comparable.instant, context.nowInstant) > 0 || cutoffEpochMs >= -Number.MAX_SAFE_INTEGER && compareOffsetDateTimeInstants(comparable.instant, offsetDateTimeInstantFromEpochMilliseconds(cutoffEpochMs)) < 0) {
				addReason(context, "verifier-result-stale", claim.claim_id, "Latest compatible verifier result is stale.");
				return;
			}
			if (result.status === "fail") addReason(context, "verifier-failed", claim.claim_id, "Latest compatible verifier result failed.");
			else if (result.status !== "pass") addReason(context, "verifier-unknown", claim.claim_id, `Latest compatible verifier result is ${result.status}.`);
		};
		verifierResultMatchesContract = (claim, contract, result, indexes) => {
			const requiredSurfaceIds = [...indexes.claimSurfaceIds.get(claim.claim_id) ?? []];
			const expectedArtifactDigests = requiredSurfaceIds.flatMap((surfaceId) => {
				const surface = indexes.surfaces.get(surfaceId);
				const artifact = surface === undefined ? undefined : indexes.artifacts.get(surface.artifact_id);
				return artifact === undefined ? [] : [artifact.artifact_sha256];
			});
			const expectedOwnerDigests = requiredSurfaceIds.flatMap((surfaceId) => (indexes.ownersBySurface.get(surfaceId) ?? []).flatMap(({ ownership }) => ownership.disposition === "implemented" ? [ownership.owner_sha256] : []));
			return result.contract_sha256 === contract.contract_sha256 && result.normalization_sha256 === contract.normalization_sha256 && result.covered_claim_ids.includes(claim.claim_id) && result.covered_claim_ids.every((item) => contract.claim_ids.includes(item)) && claim.required_dimensions.every((item) => contract.dimensions.includes(item)) && claim.required_dimensions.every((item) => result.covered_dimensions.includes(item)) && result.covered_dimensions.every((item) => contract.dimensions.includes(item)) && result.artifact_sha256s.every((item) => indexes.artifactDigests.has(item)) && expectedArtifactDigests.every((item) => result.artifact_sha256s.includes(item)) && result.owner_sha256s.every((item) => indexes.ownerDigests.has(item)) && expectedOwnerDigests.every((item) => result.owner_sha256s.includes(item)) && result.repeats >= contract.minimum_repeats && claim.required_authority === contract.authority;
		};
		evaluateReconstructionCoverageRisks = (context) => {
			for (const unknownId of context.coverage.residual_unknown_ids) if (!context.boundary.allowed_unknown_ids.includes(unknownId)) addReason(context, "active-unknown", unknownId, "Active residual unknown is not permitted by the completion boundary.");
			for (const contradiction of context.coverage.contradictions) if (contradiction.status === "active" && (contradiction.surface_ids.some((id) => context.scope.surfaceIds.has(id)) || contradiction.claim_ids.some((id) => context.scope.claimIds.has(id)))) {
				addEvidence(context, contradiction.evidence_ids);
				addReason(context, "active-contradiction", contradiction.contradiction_id, "Active contradiction affects the completion boundary.");
			}
		};
		evaluateReconstructionPackageProofs = (context) => {
			const requiredArtifactDigests = [...context.scope.surfaceIds].flatMap((surfaceId) => {
				const surface = context.surfaces.get(surfaceId);
				const artifact = surface === undefined ? undefined : context.artifacts.get(surface.artifact_id);
				return artifact === undefined ? [] : [artifact.artifact_sha256];
			});
			for (const kind of context.boundary.required_package_proof_kinds) {
				const proofs = context.coverage.package_proofs.filter((proof) => proof.kind === kind);
				const applicable = (proof) => requiredArtifactDigests.every((digest) => proof.artifact_sha256s.includes(digest)) && packageProofHasComparableEvidence(proof, context.evidenceById);
				const applicableProofs = proofs.filter(applicable);
				addEvidence(context, applicableProofs.flatMap((proof) => proof.evidence_ids));
				if (applicableProofs.some((proof) => proof.status === "fail")) {
					addReason(context, "package-proof-failed", kind, "Required package or integration proof failed; all applicable outcomes are retained.");
				} else if (applicableProofs.length > 0 && applicableProofs.every((proof) => proof.status === "pass")) {
					continue;
				} else if (proofs.length > 0) {
					if (applicableProofs.length === 0) addEvidence(context, proofs.flatMap((proof) => proof.evidence_ids));
					addReason(context, "package-proof-unknown", kind, "Required package or integration proof has unresolved or unqualified outcomes.");
				} else addReason(context, "package-proof-missing", kind, "Required package or integration proof is missing.");
			}
		};
		addReason = (context, code, subjectId, detail) => {
			context.reasons.push({
				code,
				subject_id: subjectId,
				detail
			});
		};
		addEvidence = (context, evidenceIds) => {
			for (const evidenceId of evidenceIds) context.evidenceIds.add(evidenceId);
		};
	})))();
}

//#endregion
//#region dist/domain/reconstructionCoverage.js
var evidenceIdSchema$1, stableIdSchema$1, boundedTextSchema, authoritySchema, artifactSchema, surfaceSchema, implementationOwnerSchema, externalOwnerSchema, ownerSchema, claimSchema, verifierContractSchema, verifierResultSchema, contradictionSchema, packageProofSchema, boundarySchema, reconstructionCoverageDataSchema, coverageEnvelopeSchema, readReconstructionCoverageData, closureReasonSchema, reconstructionClosureResultSchema, evaluateParsedReconstructionClosure, validateCoverageReferences, indexUnique, coverageInputError, closureStatus, reasonOrder;
function init_reconstructionCoverage() {
	return (init_reconstructionCoverage = __esmMin((() => {
		init_reconstructionCoverageScope();
		init_analysisErrorCore();
		init_inputIssueProjection();
		init_result();
		init_unicodeCodePointOrder();
		init_evidenceBundle();
		init_reconstructionCoverageEvaluation();
		init_digests();
		init_canonicalDigest();
		init_offsetDateTime();
		evidenceIdSchema$1 = prefixedDigestSchema("ev");
		stableIdSchema$1 = z.string().regex(/^[A-Za-z][A-Za-z0-9._:\x2f\x2d]{0,199}$/u);
		boundedTextSchema = z.string().trim().min(1);
		authoritySchema = z.enum([
			"observed",
			"derived",
			"inferred",
			"historical",
			"external"
		]);
		artifactSchema = z.strictObject({
			artifact_id: stableIdSchema$1,
			artifact_sha256: digestSchema,
			version: z.string().trim().min(1),
			environment_sha256: digestSchema,
			evidence_ids: z.array(evidenceIdSchema$1).min(1)
		});
		surfaceSchema = z.strictObject({
			surface_id: stableIdSchema$1,
			family: z.string().trim().min(1),
			artifact_id: stableIdSchema$1,
			occurrence_id: z.string().trim().min(1).nullable(),
			location: boundedTextSchema,
			authority: authoritySchema,
			dependency_surface_ids: z.array(stableIdSchema$1),
			evidence_ids: z.array(evidenceIdSchema$1).min(1)
		});
		implementationOwnerSchema = z.strictObject({
			disposition: z.literal("implemented"),
			owner_path: boundedTextSchema,
			owner_export: z.string().trim().min(1).nullable(),
			owner_sha256: digestSchema,
			path_state: z.enum([
				"present",
				"missing",
				"unknown"
			]),
			package_state: z.enum([
				"distributed",
				"missing",
				"unknown"
			]),
			authority_route: z.enum([
				"none",
				"detected",
				"unknown"
			])
		});
		externalOwnerSchema = z.strictObject({
			disposition: z.enum(["external", "non-goal"]),
			rationale: boundedTextSchema
		});
		ownerSchema = z.strictObject({
			surface_id: stableIdSchema$1,
			ownership: z.discriminatedUnion("disposition", [implementationOwnerSchema, externalOwnerSchema])
		});
		claimSchema = z.strictObject({
			claim_id: stableIdSchema$1,
			title: z.string().trim().min(1),
			kind: z.string().trim().min(1),
			surface_ids: z.array(stableIdSchema$1).min(1),
			required_dimensions: z.array(stableIdSchema$1).min(1),
			required_authority: z.enum([
				"shipped-artifact",
				"controlled-replay",
				"live-observation",
				"external"
			])
		});
		verifierContractSchema = z.strictObject({
			verifier_id: stableIdSchema$1,
			claim_ids: z.array(stableIdSchema$1).min(1),
			dimensions: z.array(stableIdSchema$1).min(1),
			authority: z.enum([
				"shipped-artifact",
				"controlled-replay",
				"live-observation",
				"external"
			]),
			max_age_ms: z.int().min(1),
			minimum_repeats: z.int().min(1),
			normalization_sha256: digestSchema,
			normalization_removes_dimensions: z.literal(false),
			contract_sha256: digestSchema
		});
		verifierResultSchema = z.strictObject({
			verifier_id: stableIdSchema$1,
			contract_sha256: digestSchema,
			observed_at: offsetDateTimeSchema,
			status: z.enum([
				"pass",
				"fail",
				"unknown",
				"unsupported",
				"truncated",
				"skipped"
			]),
			covered_claim_ids: z.array(stableIdSchema$1).min(1),
			covered_dimensions: z.array(stableIdSchema$1).min(1),
			artifact_sha256s: z.array(digestSchema).min(1),
			owner_sha256s: z.array(digestSchema),
			normalization_sha256: digestSchema,
			repeats: z.int().min(1),
			evidence_ids: z.array(evidenceIdSchema$1).min(1)
		});
		contradictionSchema = z.strictObject({
			contradiction_id: stableIdSchema$1,
			status: z.enum(["active", "resolved"]),
			surface_ids: z.array(stableIdSchema$1),
			claim_ids: z.array(stableIdSchema$1),
			evidence_ids: z.array(evidenceIdSchema$1).min(2)
		});
		packageProofSchema = z.strictObject({
			proof_id: stableIdSchema$1,
			kind: z.enum([
				"build",
				"clean-install",
				"package-contents",
				"runtime-routing",
				"authority-independence"
			]),
			status: z.enum([
				"pass",
				"fail",
				"unknown",
				"unsupported",
				"skipped"
			]),
			artifact_sha256s: z.array(digestSchema).min(1),
			evidence_ids: z.array(evidenceIdSchema$1).min(1)
		});
		boundarySchema = z.strictObject({
			boundary_id: stableIdSchema$1,
			title: z.string().trim().min(1),
			required_surface_ids: z.array(stableIdSchema$1).min(1),
			required_claim_ids: z.array(stableIdSchema$1).min(1),
			required_package_proof_kinds: z.array(packageProofSchema.shape.kind).min(1),
			allowed_dispositions: z.array(z.enum(["external", "non-goal"])),
			allowed_unknown_ids: z.array(stableIdSchema$1)
		});
		reconstructionCoverageDataSchema = z.strictObject({
			evidence_bundle: evidenceBundleSchema,
			artifacts: z.array(artifactSchema),
			surfaces: z.array(surfaceSchema),
			owners: z.array(ownerSchema),
			claims: z.array(claimSchema),
			verifier_contracts: z.array(verifierContractSchema),
			verifier_results: z.array(verifierResultSchema),
			residual_unknown_ids: z.array(stableIdSchema$1),
			contradictions: z.array(contradictionSchema),
			package_proofs: z.array(packageProofSchema),
			boundaries: z.array(boundarySchema)
		});
		coverageEnvelopeSchema = reconstructionCoverageDataSchema.extend({ evidence_bundle: z.unknown() });
		readReconstructionCoverageData = (input, path = []) => {
			const parsed = coverageEnvelopeSchema.safeParse(input);
			if (!parsed.success) return err(new AnalysisInputError("evaluate_reconstruction_coverage", { cause: parsed.error }, projectInputIssues(parsed.error.issues, input).map((issue) => ({
				...issue,
				path: [...path, ...issue.path]
			}))));
			const bundle = readEvidenceBundle(parsed.data.evidence_bundle, {
				operation: "evaluate_reconstruction_coverage",
				path: [...path, "evidence_bundle"]
			});
			if (!bundle.ok) return bundle;
			const coverage = {
				...parsed.data,
				evidence_bundle: bundle.value
			};
			try {
				return ok({
					coverage,
					...validateCoverageReferences(coverage, path)
				});
			} catch (cause) {
				if (cause instanceof AnalysisInputError) return err(cause);
				throw cause;
			}
		};
		closureReasonSchema = z.strictObject({
			code: z.enum([
				"surface-missing",
				"owner-missing",
				"owner-duplicate",
				"owner-path-missing",
				"owner-path-unknown",
				"owner-undistributed",
				"owner-distribution-unknown",
				"authority-routing-detected",
				"authority-routing-unknown",
				"disposition-not-allowed",
				"dependency-surface-missing",
				"claim-missing",
				"verifier-missing",
				"verifier-duplicate",
				"verifier-result-missing",
				"verifier-result-stale",
				"verifier-result-incompatible",
				"verifier-result-ambiguous",
				"verifier-failed",
				"verifier-unknown",
				"active-unknown",
				"active-contradiction",
				"package-proof-missing",
				"package-proof-failed",
				"package-proof-unknown"
			]),
			subject_id: stableIdSchema$1,
			detail: boundedTextSchema
		});
		reconstructionClosureResultSchema = z.strictObject({
			boundary_id: stableIdSchema$1,
			status: z.enum([
				"partial",
				"failed",
				"unknown",
				"ready"
			]),
			summary: z.strictObject({
				required_surfaces: z.int().min(0),
				required_claims: z.int().min(0),
				reasons: z.int().min(0)
			}),
			reasons: z.array(closureReasonSchema),
			recommended_probes: z.array(z.strictObject({
				operation: stableIdSchema$1,
				subject_id: stableIdSchema$1,
				rationale: boundedTextSchema
			})),
			evidence_ids: z.array(evidenceIdSchema$1)
		});
		evaluateParsedReconstructionClosure = (parsed, boundaryId, nowEpochMs) => {
			const boundary = parsed.coverage.boundaries.find(({ boundary_id: id }) => id === boundaryId);
			if (boundary === undefined) return err(coverageInputError(["boundary_id"], `Unknown reconstruction boundary: ${boundaryId}`));
			const nowInstant = offsetDateTimeInstantFromEpochMilliseconds(nowEpochMs);
			const context = {
				...parsed,
				boundary,
				scope: reconstructionCoverageScope(parsed, boundary),
				nowEpochMs,
				nowInstant,
				reasons: [],
				evidenceIds: new Set()
			};
			evaluateReconstructionSurfaces(context);
			evaluateReconstructionClaims(context);
			evaluateReconstructionCoverageRisks(context);
			evaluateReconstructionPackageProofs(context);
			const reasons = [...context.reasons].sort(reasonOrder);
			return ok(reconstructionClosureResultSchema.parse({
				boundary_id: boundary.boundary_id,
				status: closureStatus(reasons),
				summary: {
					required_surfaces: context.scope.surfaceIds.size,
					required_claims: context.scope.claimIds.size,
					reasons: reasons.length
				},
				reasons,
				recommended_probes: recommendedReconstructionProbes(reasons),
				evidence_ids: [...context.evidenceIds].sort()
			}));
		};
		validateCoverageReferences = (workspace, path) => {
			const invalid = (location, message) => coverageInputError([...path, ...location], message);
			const evidenceById = new Map(workspace.evidence_bundle.records.map((record) => [record.evidence_id, record]));
			const unknownIds = new Set(workspace.evidence_bundle.unknowns.map(({ unknown_id: id }) => id));
			const artifacts = indexUnique(workspace.artifacts, "artifact_id", [...path, "artifacts"]);
			const surfaces = indexUnique(workspace.surfaces, "surface_id", [...path, "surfaces"]);
			const claims = indexUnique(workspace.claims, "claim_id", [...path, "claims"]);
			const contracts = indexUnique(workspace.verifier_contracts, "verifier_id", [...path, "verifier_contracts"]);
			indexUnique(workspace.contradictions, "contradiction_id", [...path, "contradictions"]);
			indexUnique(workspace.package_proofs, "proof_id", [...path, "package_proofs"]);
			indexUnique(workspace.boundaries, "boundary_id", [...path, "boundaries"]);
			for (const [index, contract] of workspace.verifier_contracts.entries()) {
				const { contract_sha256: contractSha256, ...base } = contract;
				if (contractSha256 !== digestCanonicalValue(base, "Reconstruction coverage")) throw invalid([
					"verifier_contracts",
					index,
					"contract_sha256"
				], `Verifier contract digest is invalid: ${contract.verifier_id}`);
			}
			for (const [index, surface] of workspace.surfaces.entries()) if (!artifacts.has(surface.artifact_id)) throw invalid([
				"surfaces",
				index,
				"artifact_id"
			], `Surface artifact is missing: ${surface.surface_id}`);
			const ownersBySurface = new Map();
			for (const [index, owner] of workspace.owners.entries()) {
				if (!surfaces.has(owner.surface_id)) throw invalid([
					"owners",
					index,
					"surface_id"
				], `Owner surface is missing: ${owner.surface_id}`);
				const owners = ownersBySurface.get(owner.surface_id);
				if (owners === undefined) ownersBySurface.set(owner.surface_id, [owner]);
				else owners.push(owner);
			}
			for (const [index, claim] of workspace.claims.entries()) {
				const missingSurface = claim.surface_ids.findIndex((id) => !surfaces.has(id));
				if (missingSurface !== -1) throw invalid([
					"claims",
					index,
					"surface_ids",
					missingSurface
				], `Claim surface is missing: ${claim.claim_id}`);
			}
			for (const [index, contract] of workspace.verifier_contracts.entries()) {
				const missingClaim = contract.claim_ids.findIndex((id) => !claims.has(id));
				if (missingClaim !== -1) throw invalid([
					"verifier_contracts",
					index,
					"claim_ids",
					missingClaim
				], `Verifier claim is missing: ${contract.verifier_id}`);
			}
			for (const [index, result] of workspace.verifier_results.entries()) if (!contracts.has(result.verifier_id)) throw invalid([
				"verifier_results",
				index,
				"verifier_id"
			], `Verifier result contract is missing: ${result.verifier_id}`);
			const evidenceSources = [
				["artifacts", workspace.artifacts],
				["surfaces", workspace.surfaces],
				["verifier_results", workspace.verifier_results],
				["contradictions", workspace.contradictions],
				["package_proofs", workspace.package_proofs]
			];
			for (const [collection, items] of evidenceSources) for (const [index, item] of items.entries()) for (const [referenceIndex, id] of item.evidence_ids.entries()) if (!evidenceById.has(id)) throw invalid([
				collection,
				index,
				"evidence_ids",
				referenceIndex
			], `Coverage workspace Evidence is missing: ${id}`);
			for (const [index, id] of workspace.residual_unknown_ids.entries()) if (!unknownIds.has(id)) throw invalid(["residual_unknown_ids", index], `Coverage workspace residual unknown is missing: ${id}`);
			return {
				evidenceById,
				artifacts,
				surfaces,
				claims,
				ownersBySurface
			};
		};
		indexUnique = (items, key, path) => {
			const values = new Map();
			for (const [index, item] of items.entries()) {
				if (values.has(item[key])) throw coverageInputError([
					...path,
					index,
					String(key)
				], `Duplicate reconstruction coverage ${String(key)}`);
				values.set(item[key], item);
			}
			return values;
		};
		coverageInputError = (path, message) => new AnalysisInputError("evaluate_reconstruction_coverage", { userMessage: message }, [{
			path,
			reason: "invalid_value",
			message
		}]);
		closureStatus = (reasons) => {
			if (reasons.length === 0) return "ready";
			if (reasons.some(({ code }) => [
				"verifier-failed",
				"active-contradiction",
				"authority-routing-detected",
				"owner-path-missing",
				"owner-undistributed",
				"package-proof-failed"
			].includes(code))) return "failed";
			if (reasons.some(({ code }) => [
				"verifier-result-stale",
				"verifier-result-incompatible",
				"verifier-result-ambiguous",
				"verifier-unknown",
				"active-unknown",
				"owner-path-unknown",
				"owner-distribution-unknown",
				"authority-routing-unknown",
				"package-proof-unknown"
			].includes(code))) return "unknown";
			return "partial";
		};
		reasonOrder = (left, right) => compareUnicodeCodePoints(compositeKey([left.code, left.subject_id]), compositeKey([right.code, right.subject_id]));
	})))();
}

//#endregion
//#region dist/domain/reconstructionCoverageInput.js
var reconstructionCoverageEvaluationInputSchema;
function init_reconstructionCoverageInput() {
	return (init_reconstructionCoverageInput = __esmMin((() => {
		init_reconstructionCoverage();
		reconstructionCoverageEvaluationInputSchema = z.strictObject({
			coverage: reconstructionCoverageDataSchema,
			boundary_id: z.string().min(1)
		});
	})))();
}

//#endregion
//#region dist/domain/reconstructionObligationLedgerIntegrity.js
var summarizeReconstructionObligations, reconstructionObligationLedgerStatus, reconstructionObligationCoverage, reconstructionObligationReports, reconstructionObligationOwnershipGraph, reconstructionObligationDependencyGraph, reconstructionObligationEvidenceIds, obligationEdgeOrder, obligationIdsWith, hasReconstructionObligationDiagnostic, reconstructionObligationLedgerClosureDigest, countBy$1;
function init_reconstructionObligationLedgerIntegrity() {
	return (init_reconstructionObligationLedgerIntegrity = __esmMin((() => {
		init_canonicalDigest();
		init_comparisonSemantics();
		init_evidence();
		init_unicodeCodePointOrder();
		summarizeReconstructionObligations = (obligations) => ({
			total: obligations.length,
			required: obligations.filter(({ required }) => required).length,
			verified: obligations.filter(({ status }) => status === "verified").length,
			required_open: obligations.filter(({ required, status }) => required && status !== "verified").length,
			by_status: countBy$1(obligations, [
				"unowned",
				"characterized",
				"implemented",
				"verified",
				"contradicted",
				"blocked",
				"out-of-scope",
				"unknown"
			], ({ status }) => status),
			by_application_layer: countBy$1(obligations, [
				"cli",
				"protocol",
				"electron",
				"persistence",
				"process",
				"runtime",
				"packaging",
				"native-abi",
				"application",
				"other"
			], ({ application_layer }) => application_layer),
			by_evidence_authority: countBy$1(obligations, evidenceAuthoritySchema.options, ({ authority_references: references }) => references.map(({ authority }) => authority)),
			by_source_state: countBy$1(obligations, [
				"candidate",
				"observed",
				"reviewed",
				"unknown"
			], ({ source_state }) => source_state)
		});
		reconstructionObligationLedgerStatus = (obligations, limitations) => {
			if (obligations.length === 0) return "unknown";
			const requiredOpen = obligations.filter(({ required, status }) => required && status !== "verified");
			if (requiredOpen.some(({ status, diagnostics }) => status === "contradicted" || hasReconstructionObligationDiagnostic(diagnostics, "verifier-failed") || hasReconstructionObligationDiagnostic(diagnostics, "fixture-failed"))) return "failed";
			if (limitations.length > 0) return "unknown";
			if (requiredOpen.some(({ status }) => status === "unknown")) return "unknown";
			return requiredOpen.length === 0 ? "ready" : "open";
		};
		reconstructionObligationCoverage = (limitations) => ({ status: limitations.length === 0 ? "complete" : "partial" });
		reconstructionObligationReports = (obligations) => ({
			missing_owner_obligation_ids: obligationIdsWith(obligations, "missing-owner"),
			missing_verifier_obligation_ids: obligationIdsWith(obligations, "missing-verifier"),
			contradicted_obligation_ids: obligationIdsWith(obligations, "contradiction"),
			residual_unknown_ids: [...new Set(obligations.flatMap(({ residual_unknown_ids: ids }) => ids))].sort(compareUnicodeCodePoints)
		});
		reconstructionObligationOwnershipGraph = (obligations) => obligations.flatMap((obligation) => obligation.binding === null ? [] : [{
			obligation_id: obligation.obligation_id,
			module_path: obligation.binding.owner.module_path,
			symbol: obligation.binding.owner.symbol
		}]).sort(obligationEdgeOrder);
		reconstructionObligationDependencyGraph = (obligations) => obligations.flatMap((obligation) => obligation.dependency_obligation_ids.map((dependencyId) => ({
			obligation_id: obligation.obligation_id,
			depends_on_obligation_id: dependencyId
		}))).sort(obligationEdgeOrder);
		reconstructionObligationEvidenceIds = (obligations) => [...new Set(obligations.flatMap((obligation) => [
			...obligation.authority_references.map(({ evidence_id: id }) => id),
			...obligation.observed_cases.map(({ evidence_id: id }) => id),
			...obligation.binding === null ? [] : [
				...obligation.binding.original_cases.map(({ evidence_id: id }) => id),
				...obligation.binding.fixtures.flatMap(({ evidence_ids: ids }) => ids),
				...obligation.binding.verifier === null ? [] : [obligation.binding.verifier.result_evidence_id]
			]
		]))].sort(compareUnicodeCodePoints);
		obligationEdgeOrder = (left, right) => compareUnicodeCodePoints(canonicalJson(left), canonicalJson(right));
		obligationIdsWith = (obligations, code) => obligations.filter(({ diagnostics }) => hasReconstructionObligationDiagnostic(diagnostics, code)).map(({ obligation_id: id }) => id).sort(compareUnicodeCodePoints);
		hasReconstructionObligationDiagnostic = (diagnostics, code) => diagnostics.some((diagnostic) => diagnostic.code === code);
		reconstructionObligationLedgerClosureDigest = (ledger) => digestCanonicalValue({
			schema: "ReconstructionObligationClosure",
			status: ledger.status,
			coverage: ledger.coverage,
			summary: ledger.summary,
			reports: ledger.reports,
			ownership_graph: ledger.ownership_graph,
			dependency_graph: ledger.dependency_graph,
			obligations: ledger.obligations,
			evidence_links: ledger.evidence_links,
			limitations: ledger.limitations
		}, "Reconstruction obligation ledger");
		countBy$1 = (items, values, valuesFor) => {
			const counts = new Map();
			for (const item of items) {
				const itemValues = valuesFor(item);
				for (const value of new Set(typeof itemValues === "string" ? [itemValues] : itemValues)) counts.set(value, (counts.get(value) ?? 0) + 1);
			}
			return values.map((value) => ({
				key: value,
				count: counts.get(value) ?? 0
			}));
		};
	})))();
}

//#endregion
//#region dist/domain/reconstructionObligationLedgerSchemas.js
var evidenceIdSchema, stableIdSchema, textSchema, sameProjection, obligationStatusSchema, obligationLayerSchema, obligationCaseKindSchema, obligationProofAuthoritySchema, obligationOriginalAuthoritySchema, obligationEvidenceStateSchema, obligationTargetSchema, authorityReferenceSchema, observedCaseSchema, ownerBindingSchema, parserTypeBindingSchema, fixtureBindingSchema, nondeterminismSchema, verifierBindingSchema, reconstructionObligationManifestBindingSchema, reconstructionObligationManifestSchema, reviewedReconstructionObligationSchema, diagnosticSchema, reconstructionObligationSchema, countBySchema, countEntriesMatch, obligationSummariesMatch, reconstructionObligationLedgerSchema, reconstructionObligationLedgerInputSchema;
function init_reconstructionObligationLedgerSchemas() {
	return (init_reconstructionObligationLedgerSchemas = __esmMin((() => {
		init_stringPatterns();
		init_evidence();
		init_evidenceBundle();
		init_digests();
		init_comparisonSemantics();
		init_reconstructionObligationLedgerIntegrity();
		evidenceIdSchema = prefixedDigestSchema("ev");
		stableIdSchema = z.string().regex(STABLE_IDENTIFIER_PATTERN);
		textSchema = z.string().trim().min(1);
		sameProjection = (actual, expected) => {
			if (actual.length !== expected.length) return false;
			const counts = new Map();
			for (const value of actual) {
				const key = canonicalJson(value, "Reconstruction obligation ledger");
				counts.set(key, (counts.get(key) ?? 0) + 1);
			}
			for (const value of expected) {
				const key = canonicalJson(value, "Reconstruction obligation ledger");
				const count = counts.get(key);
				if (count === undefined) return false;
				if (count === 1) counts.delete(key);
				else counts.set(key, count - 1);
			}
			return counts.size === 0;
		};
		obligationStatusSchema = z.enum([
			"unowned",
			"characterized",
			"implemented",
			"verified",
			"contradicted",
			"blocked",
			"out-of-scope",
			"unknown"
		]);
		obligationLayerSchema = z.enum([
			"cli",
			"protocol",
			"electron",
			"persistence",
			"process",
			"runtime",
			"packaging",
			"native-abi",
			"application",
			"other"
		]);
		obligationCaseKindSchema = z.enum([
			"positive",
			"negative",
			"malformed",
			"cancellation",
			"teardown"
		]);
		obligationProofAuthoritySchema = z.enum([
			"unit",
			"integration",
			"protocol",
			"renderer",
			"packaged-process",
			"native-abi",
			"live-observation",
			"external"
		]);
		obligationOriginalAuthoritySchema = z.enum([
			"static",
			"runtime",
			"process",
			"external"
		]);
		obligationEvidenceStateSchema = z.enum([
			"candidate",
			"observed",
			"reviewed",
			"unknown"
		]);
		obligationTargetSchema = z.strictObject({
			artifact_sha256: digestSchema.nullable(),
			application_node_id: z.string().regex(/^jag_node_[a-f0-9]{64}$/u).nullable(),
			semantic_node_id: z.string().regex(/^jsrg_node_[a-f0-9]{64}$/u).nullable(),
			location: textSchema
		});
		authorityReferenceSchema = z.strictObject({
			evidence_id: evidenceIdSchema,
			authority: evidenceAuthoritySchema,
			state: obligationEvidenceStateSchema,
			location: textSchema
		});
		observedCaseSchema = z.strictObject({
			kind: obligationCaseKindSchema,
			evidence_id: evidenceIdSchema,
			location: textSchema
		});
		ownerBindingSchema = z.strictObject({
			module_path: textSchema,
			symbol: textSchema,
			owner_sha256: digestSchema
		});
		parserTypeBindingSchema = z.strictObject({
			parser: textSchema,
			schema: textSchema,
			domain_type: textSchema
		});
		fixtureBindingSchema = z.strictObject({
			fixture_id: stableIdSchema,
			case_kind: obligationCaseKindSchema,
			authority: obligationProofAuthoritySchema,
			evidence_ids: z.array(evidenceIdSchema).min(1)
		});
		nondeterminismSchema = z.strictObject({
			mode: z.enum([
				"total-order",
				"partial-order",
				"finite-traces"
			]),
			specification: textSchema
		});
		verifierBindingSchema = z.strictObject({
			verifier_id: stableIdSchema,
			claim_id: stableIdSchema,
			command: textSchema,
			authority: obligationProofAuthoritySchema,
			status: z.enum([
				"pass",
				"fail",
				"unknown",
				"unsupported",
				"skipped"
			]),
			result_evidence_id: evidenceIdSchema,
			enumerated_obligation_ids: z.array(stableIdSchema).min(1),
			nondeterminism: nondeterminismSchema
		});
		reconstructionObligationManifestBindingSchema = z.strictObject({
			obligation_id: stableIdSchema,
			owner: ownerBindingSchema,
			parser_type: parserTypeBindingSchema.nullable(),
			original_cases: z.array(observedCaseSchema),
			fixtures: z.array(fixtureBindingSchema),
			verifier: verifierBindingSchema.nullable()
		});
		reconstructionObligationManifestSchema = z.strictObject({
			bindings: z.array(reconstructionObligationManifestBindingSchema),
			contradictions: z.array(z.strictObject({
				obligation_id: stableIdSchema,
				evidence_ids: z.array(evidenceIdSchema).min(2)
			}))
		});
		reviewedReconstructionObligationSchema = z.strictObject({
			obligation_id: stableIdSchema,
			obligation_version: z.int().min(1),
			title: textSchema,
			application_layer: obligationLayerSchema,
			family: textSchema,
			target: obligationTargetSchema,
			required: z.boolean(),
			required_case_kinds: z.array(obligationCaseKindSchema).min(1),
			required_original_authority: obligationOriginalAuthoritySchema,
			required_fixture_authority: obligationProofAuthoritySchema,
			required_verifier_authority: obligationProofAuthoritySchema,
			requires_parser_type: z.boolean(),
			dependency_obligation_ids: z.array(stableIdSchema),
			residual_unknown_ids: z.array(stableIdSchema),
			unavailable_authority: z.array(textSchema),
			required_next_evidence: z.array(textSchema),
			disposition: z.enum([
				"active",
				"blocked",
				"out-of-scope"
			]),
			review_evidence_ids: z.array(evidenceIdSchema).min(1)
		});
		diagnosticSchema = z.strictObject({
			code: z.enum([
				"duplicate-definition",
				"missing-owner",
				"ambiguous-owner",
				"missing-parser-type",
				"missing-original-case",
				"weak-original-case-authority",
				"missing-case",
				"weak-fixture-authority",
				"inapplicable-fixture-proof",
				"fixture-failed",
				"missing-verifier",
				"verifier-does-not-enumerate",
				"missing-verifier-result",
				"weak-verifier-authority",
				"verifier-failed",
				"verifier-unavailable",
				"inapplicable-verifier-proof",
				"static-only",
				"contradiction",
				"contradiction-evidence-missing",
				"residual-unknown",
				"dependency-missing",
				"dependency-open",
				"unavailable-authority",
				"blocked",
				"out-of-scope"
			]),
			detail: textSchema
		});
		reconstructionObligationSchema = z.strictObject({
			obligation_id: stableIdSchema,
			obligation_version: z.int().min(1),
			title: textSchema,
			origin: z.enum(["generated", "reviewed"]),
			application_layer: obligationLayerSchema,
			family: textSchema,
			target: obligationTargetSchema,
			authority_references: z.array(authorityReferenceSchema).min(1),
			source_state: obligationEvidenceStateSchema,
			observed_cases: z.array(observedCaseSchema),
			required: z.boolean(),
			required_case_kinds: z.array(obligationCaseKindSchema).min(1),
			required_original_authority: obligationOriginalAuthoritySchema,
			required_fixture_authority: obligationProofAuthoritySchema,
			required_verifier_authority: obligationProofAuthoritySchema,
			requires_parser_type: z.boolean(),
			dependency_obligation_ids: z.array(stableIdSchema),
			residual_unknown_ids: z.array(stableIdSchema),
			unavailable_authority: z.array(textSchema),
			required_next_evidence: z.array(textSchema),
			binding: reconstructionObligationManifestBindingSchema.nullable(),
			status: obligationStatusSchema,
			diagnostics: z.array(diagnosticSchema)
		});
		countBySchema = (key) => z.array(z.strictObject({
			key,
			count: z.int().min(0)
		}));
		countEntriesMatch = (actual, expected) => {
			const actualCounts = new Map(actual.map(({ key, count }) => [key, count]));
			return actualCounts.size === actual.length && actual.length === expected.length && expected.every(({ key, count }) => actualCounts.get(key) === count);
		};
		obligationSummariesMatch = (actual, expected) => actual.total === expected.total && actual.required === expected.required && actual.verified === expected.verified && actual.required_open === expected.required_open && countEntriesMatch(actual.by_status, expected.by_status) && countEntriesMatch(actual.by_application_layer, expected.by_application_layer) && countEntriesMatch(actual.by_evidence_authority, expected.by_evidence_authority) && countEntriesMatch(actual.by_source_state, expected.by_source_state);
		reconstructionObligationLedgerSchema = z.strictObject({
			schema: z.literal("ReconstructionObligationLedger"),
			ledger_id: prefixedDigestSchema("rol"),
			closure_digest: digestSchema,
			status: z.enum([
				"ready",
				"open",
				"failed",
				"unknown"
			]),
			coverage: z.strictObject({ status: z.enum(["complete", "partial"]) }),
			summary: z.strictObject({
				total: z.int().min(0),
				required: z.int().min(0),
				verified: z.int().min(0),
				required_open: z.int().min(0),
				by_status: countBySchema(obligationStatusSchema),
				by_application_layer: countBySchema(obligationLayerSchema),
				by_evidence_authority: countBySchema(evidenceAuthoritySchema).describe("Obligations per Evidence authority. An obligation counts once under each distinct authority among its authority_references, so counts can sum above total."),
				by_source_state: countBySchema(obligationEvidenceStateSchema).describe("Obligations per source_state; each obligation counts once.")
			}),
			reports: z.strictObject({
				missing_owner_obligation_ids: z.array(stableIdSchema),
				missing_verifier_obligation_ids: z.array(stableIdSchema),
				contradicted_obligation_ids: z.array(stableIdSchema),
				residual_unknown_ids: z.array(stableIdSchema)
			}),
			ownership_graph: z.array(z.strictObject({
				obligation_id: stableIdSchema,
				module_path: textSchema,
				symbol: textSchema
			})),
			dependency_graph: z.array(z.strictObject({
				obligation_id: stableIdSchema,
				depends_on_obligation_id: stableIdSchema
			})),
			obligations: z.array(reconstructionObligationSchema),
			evidence_links: z.array(evidenceIdSchema),
			limitations: z.array(textSchema)
		}).superRefine((ledger, context) => {
			if (ledger.status !== reconstructionObligationLedgerStatus(ledger.obligations, ledger.limitations)) context.addIssue({
				code: "custom",
				path: ["status"],
				message: "Ledger status does not match its obligations"
			});
			if (!obligationSummariesMatch(ledger.summary, summarizeReconstructionObligations(ledger.obligations))) context.addIssue({
				code: "custom",
				path: ["summary"],
				message: "Ledger summary does not match its obligations"
			});
			if (ledger.closure_digest !== reconstructionObligationLedgerClosureDigest(ledger)) context.addIssue({
				code: "custom",
				path: ["closure_digest"],
				message: "Ledger closure digest does not match its contents"
			});
			if (ledger.coverage.status !== reconstructionObligationCoverage(ledger.limitations).status) context.addIssue({
				code: "custom",
				path: ["coverage"],
				message: "Ledger coverage does not match its limitations"
			});
			const expectedReports = reconstructionObligationReports(ledger.obligations);
			for (const key of [
				"missing_owner_obligation_ids",
				"missing_verifier_obligation_ids",
				"contradicted_obligation_ids",
				"residual_unknown_ids"
			]) if (!sameProjection(ledger.reports[key], expectedReports[key])) context.addIssue({
				code: "custom",
				path: ["reports", key],
				message: "Ledger report does not match its obligations"
			});
			if (!sameProjection(ledger.ownership_graph, reconstructionObligationOwnershipGraph(ledger.obligations))) context.addIssue({
				code: "custom",
				path: ["ownership_graph"],
				message: "Ownership graph does not match its obligations"
			});
			if (!sameProjection(ledger.dependency_graph, reconstructionObligationDependencyGraph(ledger.obligations))) context.addIssue({
				code: "custom",
				path: ["dependency_graph"],
				message: "Dependency graph does not match its obligations"
			});
			const ledgerEvidenceIds = new Set(ledger.evidence_links);
			if (ledgerEvidenceIds.size !== ledger.evidence_links.length) context.addIssue({
				code: "custom",
				path: ["evidence_links"],
				message: "Evidence links must be unique"
			});
			if (reconstructionObligationEvidenceIds(ledger.obligations).some((evidenceId) => !ledgerEvidenceIds.has(evidenceId))) context.addIssue({
				code: "custom",
				path: ["evidence_links"],
				message: "Evidence links omit Evidence referenced by an obligation"
			});
		});
		reconstructionObligationLedgerInputSchema = z.strictObject({
			evidence_bundle: evidenceBundleSchema,
			reviewed_obligations: z.array(reviewedReconstructionObligationSchema),
			manifest: reconstructionObligationManifestSchema
		});
	})))();
}

//#endregion
//#region dist/domain/apple/appleBundleAnatomy.js
function* directoryPaths(tree) {
	for (const [parent, names] of tree.directories) for (const name of names) yield joinPath(parent, name);
}
var pathSchema, BUNDLE_EXTENSION, MACH_O_FORMATS, appleBundleSchema, isMachOFormat, isSidecar, isWithin, anatomyNameIs, anatomyChild, anatomyTailMatches, projectAppleBundleAnatomy, applicationRoots, detectBundles, indexTree, joinPath, directoryOf, enclosingBundle, bundleLayout, bundleRole, directFiles, contentDirectories, namedDirectory, namedFile, infoPlistPath, executableCandidates, signingPaths, platformsOf;
function init_appleBundleAnatomy() {
	return (init_appleBundleAnatomy = __esmMin((() => {
		init_unicodeCodePointOrder();
		pathSchema = z.string().min(1);
		BUNDLE_EXTENSION = /\.(?:app|appex|xpc|framework|systemextension|dext|bundle|plugin|qlgenerator|mdimporter)$/iu;
		MACH_O_FORMATS = ["mach-o", "mach-o-universal"];
		appleBundleSchema = z.strictObject({
			path: pathSchema,
			parent_path: pathSchema.nullable(),
			layout: z.enum([
				"shallow",
				"macos-deep",
				"versioned-framework"
			]),
			role: z.enum([
				"application",
				"app-extension",
				"xpc-service",
				"framework",
				"login-item",
				"system-extension",
				"driver-extension",
				"plug-in",
				"resource-bundle",
				"bundle",
				"helper-application",
				"nested-application"
			]),
			role_basis: z.literal("path-convention"),
			info_plist_path: pathSchema.nullable(),
			executable_candidates: z.array(pathSchema),
			signing_paths: z.array(pathSchema)
		});
		isMachOFormat = (format) => MACH_O_FORMATS.includes(format);
		isSidecar = (path) => {
			const segments = path.split("/");
			return segments.includes("__MACOSX") || (segments.at(-1) ?? "").startsWith("._");
		};
		isWithin = (path, root) => root === "." || path === root || path.startsWith(`${root}/`);
		anatomyNameIs = (actual, expected) => actual.toLocaleLowerCase("en-US") === expected.toLocaleLowerCase("en-US");
		anatomyChild = (names, expected) => {
			if (names === undefined) return null;
			let exact;
			let folded;
			for (const name of names) {
				if (name === expected) exact = name;
				else if (anatomyNameIs(name, expected) && (folded === undefined || compareUnicodeCodePoints(name, folded) < 0)) folded = name;
			}
			return exact ?? folded ?? null;
		};
		anatomyTailMatches = (path, expected) => {
			const actual = path.split("/");
			if (actual.length < expected.length) return false;
			const tail = actual.slice(-expected.length);
			return expected.every((name, index) => {
				const segment = tail[index];
				if (segment === undefined || segment.length === 0) return false;
				return name === "*" || anatomyNameIs(segment, name);
			});
		};
		projectAppleBundleAnatomy = (entries, subject) => {
			const tree = indexTree(entries);
			const roots = applicationRoots(tree, subject);
			return {
				roots,
				bundles: detectBundles(tree, roots)
			};
		};
		applicationRoots = (tree, subject) => {
			if (subject.format === "directory" && /\.app$/iu.test(subject.name)) return ["."];
			const found = new Set();
			for (const path of directoryPaths(tree)) {
				const segments = path.split("/");
				const app = segments[1];
				if (subject.format === "ipa") {
					if (anatomyNameIs(segments[0] ?? "", "Payload") && app !== undefined && /\.app$/iu.test(app)) found.add(`${segments[0]}/${app}`);
					continue;
				}
				const index = segments.findIndex((segment, position) => /\.app$/iu.test(segment) && anatomyNameIs(segments[position + 1] ?? "", "Contents"));
				if (index >= 0) found.add(segments.slice(0, index + 1).join("/"));
			}
			const roots = [...found];
			return roots.filter((root) => !roots.some((other) => other !== root && isWithin(root, other))).sort(compareUnicodeCodePoints);
		};
		detectBundles = (tree, roots) => {
			const paths = new Set(roots);
			for (const path of directoryPaths(tree)) {
				if (BUNDLE_EXTENSION.test(path.split("/").at(-1) ?? "") && roots.some((root) => isWithin(path, root))) paths.add(path);
			}
			return [...paths].sort(compareUnicodeCodePoints).map((path) => {
				const layout = bundleLayout(path, tree);
				return {
					path,
					parent_path: enclosingBundle(path, paths),
					layout,
					role: roots.includes(path) ? "application" : bundleRole(path),
					role_basis: "path-convention",
					info_plist_path: infoPlistPath(path, layout, tree),
					executable_candidates: executableCandidates(path, layout, tree),
					signing_paths: signingPaths(path, layout, tree)
				};
			});
		};
		indexTree = (entries) => {
			const directories = new Map();
			const files = new Map();
			for (const entry of entries) {
				const { path, kind } = entry;
				if (isSidecar(path)) continue;
				const segments = path.split("/");
				let parent = "";
				for (const [index, segment] of segments.entries()) {
					const leaf = index === segments.length - 1;
					if (!leaf || kind === "directory") {
						const names = directories.get(parent) ?? new Set();
						names.add(segment);
						directories.set(parent, names);
					} else if (kind === "file") {
						const children = files.get(parent) ?? new Map();
						children.set(segment, entry);
						files.set(parent, children);
					}
					parent = joinPath(parent, segment);
				}
			}
			return {
				directories,
				files
			};
		};
		joinPath = (directory, name) => directory === "" ? name : `${directory}/${name}`;
		directoryOf = (bundle) => bundle === "." ? "" : bundle;
		enclosingBundle = (path, bundles) => {
			if (path === ".") return null;
			const segments = path.split("/");
			for (let length = segments.length - 1; length > 0; length--) {
				const candidate = segments.slice(0, length).join("/");
				if (bundles.has(candidate)) return candidate;
			}
			return bundles.has(".") ? "." : null;
		};
		bundleLayout = (bundle, tree) => {
			const directory = directoryOf(bundle);
			if (namedDirectory(tree, directory, "Contents") !== null) return "macos-deep";
			if (namedDirectory(tree, directory, "Versions") !== null) return "versioned-framework";
			return "shallow";
		};
		bundleRole = (bundle) => {
			const segments = bundle.split("/");
			const name = (segments.at(-1) ?? "").toLowerCase();
			const container = segments.at(-2);
			if (name.endsWith(".appex")) return "app-extension";
			if (name.endsWith(".xpc")) return "xpc-service";
			if (name.endsWith(".framework")) return "framework";
			if (name.endsWith(".systemextension")) return "system-extension";
			if (name.endsWith(".dext")) return "driver-extension";
			if (name.endsWith(".bundle")) {
				if (anatomyNameIs(container ?? "", "PlugIns")) return "plug-in";
				return anatomyNameIs(container ?? "", "Resources") ? "resource-bundle" : "bundle";
			}
			if (!name.endsWith(".app")) return "plug-in";
			if (anatomyNameIs(container ?? "", "LoginItems") && anatomyNameIs(segments.at(-3) ?? "", "Library")) return "login-item";
			if (anatomyNameIs(container ?? "", "Helpers")) return "helper-application";
			return "nested-application";
		};
		directFiles = (directory, tree) => [...tree.files.get(directory)?.values() ?? []].sort((left, right) => compareUnicodeCodePoints(left.path, right.path));
		contentDirectories = (bundle, layout, tree) => {
			const directory = directoryOf(bundle);
			if (layout === "macos-deep") {
				const contents = namedDirectory(tree, directory, "Contents");
				return contents === null ? [] : [contents];
			}
			if (layout === "shallow") return [directory];
			const versions = namedDirectory(tree, directory, "Versions");
			if (versions === null) return [];
			return [...tree.directories.get(versions) ?? []].filter((version) => !anatomyNameIs(version, "Current")).map((version) => joinPath(versions, version)).sort(compareUnicodeCodePoints);
		};
		namedDirectory = (tree, directory, expected) => {
			const name = anatomyChild(tree.directories.get(directory), expected);
			return name === null ? null : joinPath(directory, name);
		};
		namedFile = (tree, directory, expected) => {
			const name = anatomyChild(tree.files.get(directory)?.keys(), expected);
			return name === null ? null : joinPath(directory, name);
		};
		infoPlistPath = (bundle, layout, tree) => {
			const directories = contentDirectories(bundle, layout, tree);
			if (directories.length !== 1) return null;
			const directory = directories[0];
			if (directory === undefined) return null;
			const parent = layout === "versioned-framework" ? namedDirectory(tree, directory, "Resources") : directory;
			if (parent === null) return null;
			return namedFile(tree, parent, "Info.plist");
		};
		executableCandidates = (bundle, layout, tree) => contentDirectories(bundle, layout, tree).flatMap((directory) => {
			const executableDirectory = layout === "macos-deep" ? namedDirectory(tree, directory, "MacOS") : directory;
			return executableDirectory === null ? [] : directFiles(executableDirectory, tree);
		}).filter(({ component }) => component !== undefined && isMachOFormat(component.format)).map(({ path }) => path);
		signingPaths = (bundle, layout, tree) => contentDirectories(bundle, layout, tree).flatMap((directory) => {
			const signature = namedDirectory(tree, directory, "_CodeSignature");
			return [
				signature === null ? null : namedFile(tree, signature, "CodeResources"),
				namedFile(tree, directory, "embedded.provisionprofile"),
				namedFile(tree, directory, "embedded.mobileprovision")
			];
		}).filter((path) => path !== null).sort(compareUnicodeCodePoints);
		platformsOf = (bundles) => [...new Set(bundles.flatMap(({ role, layout, info_plist_path: plist }) => {
			if (role !== "application") return [];
			if (layout === "macos-deep") return ["macos"];
			if (layout === "shallow" && plist !== null) return ["ios"];
			return [];
		}))].sort(compareUnicodeCodePoints);
	})))();
}

//#endregion
//#region dist/domain/apple/appleApplication.js
var APPLE_ROOT_FORMATS, appleApplicationProjectionResultSchema, projectAppleInventory, appleProjectionId, attributeComponents, appleRootFormat, isNativeLibrary, launchdDomain, classifyComponents, identifyRuntimeFamilies, identifyBridgeCandidates, bridgeBasis, projectionLimitations;
function init_appleApplication() {
	return (init_appleApplication = __esmMin((() => {
		init_analysisErrorCore();
		init_appleBundleAnatomy();
		init_nativeConvention();
		init_artifactInventoryEvidence();
		init_digests();
		init_canonicalDigest();
		init_bridgeCandidateProjection();
		init_mobileApplicationGraphProjection();
		init_canonicalOrdering();
		init_unicodeCodePointOrder();
		init_result();
		APPLE_ROOT_FORMATS = [
			"ipa",
			"directory",
			"zip",
			"dmg"
		];
		appleApplicationProjectionResultSchema = z.strictObject({
			projection_id: prefixedDigestSchema("aap"),
			root_sha256: digestSchema,
			root_format: z.enum(APPLE_ROOT_FORMATS),
			platforms: z.array(z.enum(["ios", "macos"])),
			source_evidence_ids: z.array(projectionEvidenceIdSchema).min(1),
			application_roots: z.array(projectionPathSchema),
			bundles: z.array(appleBundleSchema),
			components: z.strictObject({
				bundle_metadata: z.array(projectedComponentSchema),
				executables: z.array(projectedComponentSchema),
				frameworks: z.array(projectedComponentSchema),
				native_libraries: z.array(projectedComponentSchema),
				javascript: z.array(projectedComponentSchema),
				signing: z.array(projectedComponentSchema),
				privileged_helpers: z.array(projectedComponentSchema),
				launchd_plists: z.array(projectedComponentSchema.extend({ domain: z.enum(["agent", "daemon"]) })),
				helpers: z.array(projectedComponentSchema)
			}),
			unavailable_components: z.array(unavailableComponentSchema),
			symlinks: z.array(projectionPathSchema),
			runtime_families: z.array(z.enum([
				"native",
				"swift-objective-c",
				"javascript",
				"react-native",
				"flutter",
				"unity"
			])),
			bridge_candidates: z.array(z.strictObject({
				source_path: projectionPathSchema,
				native_path: projectionPathSchema,
				basis: z.enum([
					"javascript-and-native-content",
					"react-native-convention",
					"flutter-convention",
					"unity-convention"
				])
			})),
			bridge_candidate_coverage: bridgeCandidateCoverageSchema,
			coverage: z.strictObject({
				status: z.enum(["complete-within-inventory", "partial"]),
				inventory_complete: z.boolean()
			}),
			limitations: z.array(z.string())
		});
		projectAppleInventory = (source) => {
			const { evidence, inventory } = source;
			const rootFormatResult = appleRootFormat(inventory.manifest.root_format);
			if (!rootFormatResult.ok) return rootFormatResult;
			const rootFormat = rootFormatResult.value;
			const { entries, limitations: unresolved } = projectedInventoryEntries(inventory);
			const inventoried = projectedFileComponents(entries);
			const { roots, bundles } = projectAppleBundleAnatomy(entries, {
				name: evidence[0]?.subject?.name ?? "",
				format: rootFormat
			});
			const { all, unattributed } = attributeComponents(inventoried, roots, rootFormat);
			const unavailable = attributeComponents(entries.flatMap(({ kind, unavailable }) => (kind === "file" || kind === "slice") && unavailable !== undefined ? [unavailable] : []), roots, rootFormat);
			const classified = classifyComponents(entries, all, roots, bundles);
			const runtimeFamilies = identifyRuntimeFamilies(all);
			const bridgeProjection = identifyBridgeCandidates(classified.javascript, uniqueSortedBy([...classified.executables, ...classified.native_libraries], (component) => component.path), roots);
			const uninventoriedImage = rootFormat === "dmg" && inventory.occurrences.length === 1;
			const inventoryComplete = hasCompleteInventoryCoverage(inventory, "container-entries");
			const complete = inventoryComplete && !uninventoriedImage;
			const limitations = [
				...unresolved,
				...inventory.limitations,
				...projectionLimitations({
					complete: inventoryComplete,
					uninventoriedImage,
					roots,
					bundles,
					sidecars: entries.some(({ path }) => isSidecar(path)),
					symlinks: entries.some(({ kind }) => kind === "symlink"),
					unattributed: unattributed + unavailable.unattributed,
					unavailable: unavailable.all.length > 0,
					bridgeCandidateCoverage: bridgeProjection.coverage
				})
			];
			const withoutId = {
				root_sha256: inventory.manifest.root_sha256,
				root_format: rootFormat,
				platforms: platformsOf(bundles),
				source_evidence_ids: evidence.map(({ evidence_id: id }) => id).sort(compareUnicodeCodePoints),
				application_roots: roots,
				bundles,
				components: classified,
				unavailable_components: unavailable.all,
				symlinks: entries.filter(({ kind }) => kind === "symlink").map(({ path }) => path).sort(compareUnicodeCodePoints),
				runtime_families: runtimeFamilies,
				bridge_candidates: bridgeProjection.candidates,
				bridge_candidate_coverage: bridgeProjection.coverage,
				coverage: {
					status: complete && unavailable.all.length === 0 && bridgeProjection.coverage.status === "complete" ? "complete-within-inventory" : "partial",
					inventory_complete: inventory.complete
				},
				limitations
			};
			return ok(appleApplicationProjectionResultSchema.parse({
				...withoutId,
				projection_id: appleProjectionId(withoutId)
			}));
		};
		appleProjectionId = (projection) => `aap_${digestCanonicalValue(projection, "Apple application projection")}`;
		attributeComponents = (inventoried, roots, rootFormat) => {
			const visible = inventoried.filter(({ path }) => !isSidecar(path));
			if (rootFormat === "ipa") return {
				all: visible,
				unattributed: 0
			};
			const all = visible.filter(({ path }) => roots.some((root) => isWithin(path, root)));
			return {
				all,
				unattributed: visible.length - all.length
			};
		};
		appleRootFormat = (format) => {
			const root = APPLE_ROOT_FORMATS.find((candidate) => candidate === format);
			if (root === undefined) return err(new AnalysisInputError("project_apple_application_graph", {}, [{
				path: [
					"inventory_evidence",
					0,
					"normalized_result",
					"manifest",
					"root_format"
				],
				reason: "invalid_value",
				message: `Apple application projection requires IPA, directory, ZIP, or DMG inventory Evidence (got ${format})`
			}]));
			return ok(root);
		};
		isNativeLibrary = (path) => /\.(?:dylib|so)$/iu.test(path);
		launchdDomain = (path) => {
			if (anatomyTailMatches(path, [
				"Contents",
				"Library",
				"LaunchAgents",
				"*"
			])) return "agent";
			if (anatomyTailMatches(path, [
				"Contents",
				"Library",
				"LaunchDaemons",
				"*"
			])) return "daemon";
			return undefined;
		};
		classifyComponents = (entries, all, roots, bundles) => {
			const frameworkRoots = bundles.filter(({ role }) => role === "framework").map(({ path }) => path);
			const withinApp = (path) => roots.some((root) => isWithin(path, root));
			const matching = (predicate) => entries.flatMap(({ path, kind, component }) => kind === "file" && component !== undefined && !isSidecar(path) && withinApp(path) && predicate(path) ? [component] : []);
			const lastSegment = (path) => path.split("/").at(-1) ?? "";
			return {
				bundle_metadata: all.filter(({ path }) => anatomyNameIs(lastSegment(path), "Info.plist")),
				executables: all.filter(({ path, format }) => isMachOFormat(format) && (withinApp(path) || !isNativeLibrary(path))),
				frameworks: all.filter(({ path }) => frameworkRoots.some((root) => isWithin(path, root))),
				native_libraries: all.filter(({ path }) => isNativeLibrary(path)),
				javascript: all.filter(({ format }) => format === "javascript-bundle"),
				signing: all.filter(({ path }) => anatomyTailMatches(path, ["_CodeSignature", "CodeResources"]) || anatomyNameIs(lastSegment(path), "embedded.mobileprovision") || anatomyNameIs(lastSegment(path), "embedded.provisionprofile")),
				privileged_helpers: matching((path) => anatomyTailMatches(path, [
					"Contents",
					"Library",
					"LaunchServices",
					"*"
				])),
				launchd_plists: matching((path) => path.endsWith(".plist")).flatMap((component) => {
					const domain = launchdDomain(component.path);
					return domain === undefined ? [] : [{
						...component,
						domain
					}];
				}),
				helpers: matching((path) => anatomyTailMatches(path, [
					"Contents",
					"Helpers",
					"*"
				]))
			};
		};
		identifyRuntimeFamilies = (all) => {
			const families = new Set();
			if (all.some(({ format }) => ["mach-o", "mach-o-universal"].includes(format))) families.add("native");
			if (all.some(({ path }) => isSwiftRuntimeLibrary(path))) families.add("swift-objective-c");
			if (all.some(({ format }) => format === "javascript-bundle")) families.add("javascript");
			for (const { path } of all) {
				const convention = nativeRuntimeConvention(path);
				if (convention !== null) families.add(convention);
			}
			return [...families].sort(compareUnicodeCodePoints);
		};
		identifyBridgeCandidates = (scripts, native, roots) => {
			const owner = (path) => roots.find((root) => isWithin(path, root)) ?? null;
			const scriptGroups = [];
			for (const script of scripts) {
				const root = owner(script.path);
				const last = scriptGroups.at(-1);
				if (last?.root === root) last.left.push(script);
				else scriptGroups.push({
					root,
					left: [script]
				});
			}
			const nativeByRoot = new Map();
			for (const item of native) {
				const root = owner(item.path);
				const scoped = nativeByRoot.get(root) ?? [];
				scoped.push(item);
				nativeByRoot.set(root, scoped);
			}
			const groups = scriptGroups.map(({ root, left }) => ({
				left,
				right: nativeByRoot.get(root) ?? []
			}));
			return projectCartesianCandidates({
				groups,
				createCandidate: (source_path, item) => ({
					source_path,
					native_path: item.path,
					basis: bridgeBasis(item.path)
				})
			});
		};
		bridgeBasis = (path) => {
			const convention = nativeRuntimeConvention(path);
			if (convention === "react-native") return "react-native-convention";
			if (convention === "flutter") return "flutter-convention";
			if (convention === "unity") return "unity-convention";
			return "javascript-and-native-content";
		};
		projectionLimitations = (facts) => [
			...!facts.complete ? ["Source inventory coverage is partial; absence is unknown."] : [],
			...facts.uninventoriedImage ? ["The DMG's contents were not inventoried on this host; bundle absence is unknown."] : [],
			...facts.roots.length === 0 ? ["No application bundle (Payload/*.app or *.app/Contents) was present in the supplied inventory pages."] : [],
			...facts.bundles.some(({ layout, info_plist_path: plist }) => layout === "versioned-framework" && plist === null) ? ["A versioned framework has several version directories or no Versions/*/Resources/Info.plist; the Info.plist that Versions/Current selects is unknown because symlink targets are not inventoried."] : [],
			...facts.symlinks ? ["Symlinks are reported by path only; their targets are not inventoried, so bundles are reported at their real paths."] : [],
			...facts.unattributed > 0 ? [`${facts.unattributed} inventoried entries outside every application root are not attributed to the application.`] : [],
			...facts.sidecars ? ["AppleDouble sidecar entries (._* files and __MACOSX/) describe neighbouring files and are excluded from bundle roles."] : [],
			...facts.bridgeCandidateCoverage.status === "partial" ? [`Bridge candidate pairs exceeded the projection safety budget; ${facts.bridgeCandidateCoverage.omitted_candidates} hypotheses are omitted. Component arrays still include every component from the supplied inventory pages.`] : [],
			...facts.unavailable ? ["Some inventoried files have no authenticated content identity. Their paths and limitations are retained in unavailable_components; component absence is unknown."] : [],
			"Bundle roles follow path conventions. Read each info_plist_path with inspect_plist for CFBundleExecutable, identifiers, and declared services.",
			"Bundle identifiers and signing claims require dedicated plist and CMS parsing; this projection reports only exact paths and hashes.",
			"Runtime families are inferred from inventory formats and bounded framework path conventions, not observed runtime loading.",
			"Generic framework and dylib paths do not establish Swift or Objective-C; this inventory projection does not decode language metadata.",
			"Bridge candidates are path-based hypotheses, not observed runtime calls.",
			"A bridge basis is inferred from the native path and is repeated for every managed component."
		];
	})))();
}

//#endregion
//#region dist/domain/harmony/harmonyApplication.js
var HARMONY_ROOT_FORMATS, harmonyApplicationProjectionResultSchema, projectHarmonyInventory, harmonyRootFormat, classifyManifests, classify, isResourcePath, runtimeFamilies, bridgeCandidates, napiBasis;
function init_harmonyApplication() {
	return (init_harmonyApplication = __esmMin((() => {
		init_bridgeCandidateProjection();
		init_analysisErrorCore();
		init_artifactInventoryEvidence();
		init_digests();
		init_canonicalDigest();
		init_nativeConvention();
		init_mobileApplicationGraphProjection();
		init_unicodeCodePointOrder();
		init_result();
		HARMONY_ROOT_FORMATS = [
			"hap",
			"hsp",
			"app-pack"
		];
		harmonyApplicationProjectionResultSchema = z.strictObject({
			projection_id: prefixedDigestSchema("hmp"),
			root_sha256: digestSchema,
			root_format: z.enum(HARMONY_ROOT_FORMATS),
			source_evidence_ids: z.array(projectionEvidenceIdSchema).min(1),
			packaging_model: z.enum([
				"stage",
				"fa",
				"unknown"
			]),
			components: z.strictObject({
				manifests: z.array(projectedComponentSchema),
				bytecode: z.array(projectedComponentSchema),
				resources: z.array(projectedComponentSchema),
				native_libraries: z.array(projectedComponentSchema),
				javascript: z.array(projectedComponentSchema),
				signing: z.array(projectedComponentSchema)
			}),
			unavailable_components: z.array(unavailableComponentSchema),
			app_pack_children: z.array(z.union([projectedComponentSchema, unavailableComponentSchema])),
			runtime_families: z.array(z.enum([
				"ark",
				"native",
				"javascript",
				"react-native",
				"flutter",
				"unity"
			])),
			bridge_candidates: z.array(projectedBridgeCandidateSchema(["managed-and-native-content", "napi-library-convention"])),
			bridge_candidate_coverage: bridgeCandidateCoverageSchema,
			coverage: z.strictObject({
				status: z.enum(["complete-within-inventory", "partial"]),
				inventory_complete: z.boolean()
			}),
			limitations: z.array(z.string())
		});
		projectHarmonyInventory = (source) => {
			const { evidence, inventory } = source;
			const rootFormatResult = harmonyRootFormat(inventory.manifest.root_format);
			if (!rootFormatResult.ok) return rootFormatResult;
			const rootFormat = rootFormatResult.value;
			const { entries, limitations: unresolved } = projectedInventoryEntries(inventory);
			const all = projectedFileComponents(entries);
			const fileEntries = entries.filter(({ kind }) => kind === "file" || kind === "slice");
			const unavailable = fileEntries.flatMap(({ unavailable }) => unavailable === undefined ? [] : [unavailable]);
			const children = [];
			if (rootFormat === "app-pack") {
				for (const entry of fileEntries) {
					if (!/\.(?:hap|hsp)$/iu.test(entry.path)) continue;
					const child = entry.component ?? entry.unavailable;
					if (child !== undefined) children.push(child);
				}
			}
			const manifests = classifyManifests(fileEntries);
			const classified = classify(all, manifests.components);
			const bridgeProjection = bridgeCandidates(classified.bytecode, classified.native_libraries);
			const limitations = [
				...unresolved,
				...inventory.limitations,
				...!hasCompleteInventoryCoverage(inventory, "container-entries") ? ["Source inventory coverage is partial; absence is unknown."] : [],
				...unavailable.length > 0 ? ["Some inventoried files or slices have no authenticated content identity. Their paths and limitations are retained in unavailable_components; component and runtime absence is unknown."] : [],
				"Manifest, module, resource, and signing semantics require a dedicated HarmonyOS provider; this projection reports exact inventory paths and hashes only.",
				"The packaging model is a path-presence heuristic: a Stage model is claimed only from module.json and a FA model only from config.json; both can coexist with unusual layouts.",
				"Runtime families are inferred from inventory formats and paths; filename suffixes do not establish valid Ark bytecode.",
				"The signing component lists META-INF certificate-entry suffixes only; signatures applied by the packaging tool live in the ZIP signing block rather than archive entries, so an empty signing list does not mean the package is unsigned.",
				"Bridge candidates are path-based hypotheses, not decoded N-API declarations or observed runtime calls.",
				...rootFormat === "app-pack" ? ["App Pack child packages are listed by inventory path only; their contents are not recursively inventoried by this projection.", "The app-pack root classification is a verified-ZIP-magic plus .app suffix rule; the projection does not require pack.info or child packages before reporting the root format."] : [],
				"HarmonyOS .har shared libraries are not identified by this projection; the .har suffix also names HTTP Archive JSON, so that classification requires verified ZIP bytes.",
				...bridgeProjection.coverage.status === "partial" ? [`Bridge candidate pairs exceeded the projection safety budget; ${bridgeProjection.coverage.omitted_candidates} hypotheses are omitted. Component arrays still include every component from the supplied inventory pages.`] : []
			];
			const withoutId = {
				root_sha256: inventory.manifest.root_sha256,
				root_format: rootFormat,
				source_evidence_ids: evidence.map(({ evidence_id: id }) => id).sort(compareUnicodeCodePoints),
				packaging_model: manifests.packagingModel,
				components: classified,
				unavailable_components: unavailable,
				app_pack_children: children,
				runtime_families: runtimeFamilies(all, classified),
				bridge_candidates: bridgeProjection.candidates,
				bridge_candidate_coverage: bridgeProjection.coverage,
				coverage: projectionCoverage(inventory, bridgeProjection.coverage.status === "complete" && unavailable.length === 0),
				limitations
			};
			return ok(harmonyApplicationProjectionResultSchema.parse({
				...withoutId,
				projection_id: `hmp_${digestCanonicalValue(withoutId, "HarmonyOS application projection")}`
			}));
		};
		harmonyRootFormat = (format) => {
			const root = HARMONY_ROOT_FORMATS.find((candidate) => candidate === format);
			if (root === undefined) return err(new AnalysisInputError("project_harmony_application_graph", {}, [{
				path: [
					"inventory_evidence",
					0,
					"normalized_result",
					"manifest",
					"root_format"
				],
				reason: "invalid_value",
				message: `HarmonyOS application projection requires HAP, HSP, or App Pack inventory Evidence (got ${format})`
			}]));
			return ok(root);
		};
		classifyManifests = (entries) => {
			const components = [];
			let packagingModel = "unknown";
			for (const { path, component } of entries) {
				const name = /(?:^|\/)(module\.json|config\.json|pack\.info)$/u.exec(path)?.[1];
				if (name === undefined || isResourcePath(path)) continue;
				if (component !== undefined) components.push(component);
				if (name === "module.json") packagingModel = "stage";
				else if (name === "config.json" && packagingModel === "unknown") packagingModel = "fa";
			}
			return {
				components,
				packagingModel
			};
		};
		classify = (all, manifests) => ({
			manifests,
			bytecode: all.filter(({ path }) => /\.(?:abc|pa)$/iu.test(path)),
			resources: all.filter(({ path }) => isResourcePath(path)),
			native_libraries: all.filter(({ path, format }) => format === "elf" || /(?:^|\/)libs\/[^/]+\/[^/]+\.so$/iu.test(path)),
			javascript: all.filter(({ path, format }) => format === "javascript-bundle" || /\.(?:m?js|cjs)$/iu.test(path)),
			signing: all.filter(({ path }) => /^META-INF\/[^/]+\.(?:p7b|sig|cer|crt|pem|provision|rsa|dsa|ec)$/iu.test(path))
		});
		isResourcePath = (path) => /(?:^|\/)resources\.index$/iu.test(path) || /^(?:resources\/|assets\/[^/]+\/resources\/)/iu.test(path);
		runtimeFamilies = (all, components) => {
			const families = new Set();
			if (components.bytecode.length > 0) families.add("ark");
			if (all.some(({ format }) => format === "elf")) families.add("native");
			if (components.javascript.length > 0) families.add("javascript");
			for (const { path } of all) {
				const convention = nativeRuntimeConvention(path);
				if (convention !== null) families.add(convention);
			}
			return [...families].sort(compareUnicodeCodePoints);
		};
		bridgeCandidates = (managed, native) => {
			return projectCartesianCandidates({
				groups: [{
					left: managed,
					right: native
				}],
				createCandidate: (managed_path, target) => ({
					managed_path,
					native_path: target.path,
					basis: napiBasis(target.path)
				})
			});
		};
		napiBasis = (path) => /(?:^|\/)libs\/[^/]+\/lib[^/]+\.so$/iu.test(path) ? "napi-library-convention" : "managed-and-native-content";
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeStaticCandidates.js
var collectStaticRuntimeCandidates, mappedRuntimePaths, createStaticRuntimeScope, staticNodeRuntimeScope, candidatesForLayer, candidateCategory, isStaticSourceModule, indexStaticPaths, nodePaths, hasOwnedArtifactPath, ownedApplicationPath, isRawApplicationFileObservation, usesApplicationFileDeclaration, nativeDeclarationPaths, nativeDeclarationSource, candidateDigests, pathBelowRoot, absoluteFilePathStyle, OUTSIDE_MAPPING, translateRuntimeLocation, pathBelowUrlPrefix, decodeUrlPathSegments, exercisedArtifactPrefixes, normalizeArtifactPrefix, pathWithinPrefix, safeArtifactPath, relativeLogicalPath, uniqueMappedPaths;
function init_javascriptRuntimeStaticCandidates() {
	return (init_javascriptRuntimeStaticCandidates = __esmMin((() => {
		init_artifactIdentity();
		init_canonicalOrdering();
		init_unicodeCodePointOrder();
		collectStaticRuntimeCandidates = (layers) => layers.flatMap((layer) => candidatesForLayer(layer)).sort((left, right) => compareUnicodeCodePoints(left.layer.layerId, right.layer.layerId) || compareUnicodeCodePoints(left.node.node_id, right.node.node_id));
		mappedRuntimePaths = (layer, entity) => {
			const paths = [];
			const fileStyle = entity.location.kind === "file" ? absoluteFilePathStyle(entity.location.value) : null;
			if (entity.location.kind === "file" && layer.result.format === "directory") {
				const path = pathBelowRoot(layer.result.input_path, entity.location.value);
				if (path !== null) paths.push({
					path,
					fileStyle,
					nativeRelativePath: path,
					artifactPrefix: "",
					basis: "artifact-path"
				});
			}
			for (const mapping of layer.runtimeMappings) {
				const translation = translateRuntimeLocation(mapping, entity.location);
				if (translation.kind !== "translated") continue;
				const suffix = translation.suffix;
				const path = safeArtifactPath(mapping.artifact_prefix, suffix);
				if (path === null) continue;
				paths.push({
					path,
					fileStyle,
					nativeRelativePath: mapping.kind === "file-root" ? suffix : null,
					artifactPrefix: normalizeArtifactPrefix(mapping.artifact_prefix),
					basis: mapping.kind === "file-root" ? "operator-file-mapping" : "operator-url-mapping"
				});
			}
			return uniqueMappedPaths(paths);
		};
		createStaticRuntimeScope = (layer, entities) => ({
			...exercisedArtifactPrefixes(layer, entities),
			pathsByNodeId: indexStaticPaths(layer.graph)
		});
		staticNodeRuntimeScope = (node, scope) => {
			const paths = scope.pathsByNodeId.get(node.node_id) ?? [];
			const beneath = (prefixes) => paths.some((path) => prefixes.some((prefix) => pathWithinPrefix(path, prefix)));
			if (beneath(scope.untranslatedArtifactPrefixes)) return "uncertain";
			return beneath(scope.artifactPrefixes) ? "within" : "outside";
		};
		candidatesForLayer = (layer) => {
			const graph = layer.graph;
			const pathsByNodeId = indexStaticPaths(graph);
			return graph.nodes.flatMap((node) => {
				const category = candidateCategory(node);
				if (category === null) return [];
				return [{
					layer,
					node,
					category,
					paths: pathsByNodeId.get(node.node_id) ?? [],
					nativeDeclarationPaths: nativeDeclarationPaths(node),
					digests: candidateDigests(node)
				}];
			});
		};
		candidateCategory = (node) => {
			if (node.kind === "electron-renderer") return "renderer";
			if (node.kind === "javascript-asset" || node.kind === "javascript-module" && !isStaticSourceModule(node)) return "javascript";
			if (node.kind === "worker") return "worker";
			if (node.kind === "service-worker") return "service-worker";
			return null;
		};
		isStaticSourceModule = (node) => node.observations.some(({ properties }) => properties.semantic_role === "source-module");
		indexStaticPaths = (graph) => {
			const nodes = new Map(graph.nodes.map((candidate) => [candidate.node_id, candidate]));
			const relatedBySource = new Map();
			for (const edge of graph.edges) {
				if (edge.relation !== "maps_to") continue;
				const target = nodes.get(edge.target_node_id);
				if (target === undefined) continue;
				const related = relatedBySource.get(edge.source_node_id);
				if (related === undefined) relatedBySource.set(edge.source_node_id, [target]);
				else related.push(target);
			}
			return new Map(graph.nodes.map((node) => [node.node_id, uniqueSorted([...nodePaths(node), ...usesApplicationFileDeclaration(node) ? [] : (relatedBySource.get(node.node_id) ?? []).flatMap(nodePaths)])]));
		};
		nodePaths = (node) => {
			const paths = [];
			if (node.identity.strategy === "canonical-path") paths.push(node.identity.path);
			for (const observation of node.observations) {
				const rawApplicationFile = node.kind === "electron-renderer" && isRawApplicationFileObservation(observation);
				if (typeof observation.properties.path === "string") paths.push(observation.properties.path);
				const applicationPath = ownedApplicationPath(observation);
				if (applicationPath !== undefined) paths.push(applicationPath);
				if (rawApplicationFile) continue;
				if (typeof observation.properties.resolved_path === "string") paths.push(observation.properties.resolved_path);
				const declaration = observation.properties.declared_path;
				if (!hasOwnedArtifactPath(node) && typeof declaration === "string" && !declaration.includes("\\")) paths.push(declaration);
				if (observation.evidence.location.available && observation.evidence.location.value.kind === "artifact-path") paths.push(observation.evidence.location.value.path);
			}
			return paths.map(relativeLogicalPath).filter((path) => path !== null && path !== "artifact-root");
		};
		hasOwnedArtifactPath = (node) => node.identity.strategy === "canonical-path" || node.observations.some(({ properties }) => typeof properties.path === "string") || node.observations.some((observation) => ownedApplicationPath(observation) !== undefined || !isRawApplicationFileObservation(observation) && typeof observation.properties.resolved_path === "string");
		ownedApplicationPath = (observation) => {
			const properties = observation.properties;
			if (properties.runtime_path_base !== "application-root") return undefined;
			if (properties.resolution_status === "resolved" && typeof properties.resolved_path === "string") return properties.resolved_path;
			if (properties.runtime_path_base_proven === true && (properties.resolution_status === "not-found" || properties.resolution_status === "unavailable") && typeof properties.candidate_path === "string") return properties.candidate_path;
			return undefined;
		};
		isRawApplicationFileObservation = (observation) => observation.properties.runtime_path_base === "application-root" ? ownedApplicationPath(observation) === undefined : observation.properties.resolution_context === "filesystem-expression" && typeof observation.properties.mechanism === "string" && observation.properties.mechanism.startsWith("call:") && observation.properties.mechanism.endsWith("loadFile");
		usesApplicationFileDeclaration = (node) => node.kind === "electron-renderer" && !hasOwnedArtifactPath(node) && node.observations.some(isRawApplicationFileObservation);
		nativeDeclarationPaths = (node) => {
			if (hasOwnedArtifactPath(node)) return {
				posix: [],
				windows: []
			};
			const declarations = node.observations.flatMap((observation) => {
				const { properties } = observation;
				return properties.resolution_context === "filesystem-expression" && typeof properties.declared_path === "string" && (isRawApplicationFileObservation(observation) || properties.declared_path.includes("\\")) ? [{
					path: properties.declared_path,
					sourcePath: nativeDeclarationSource(observation)
				}] : [];
			});
			const normalized = (windows) => {
				const values = declarations.flatMap(({ path, sourcePath }) => {
					if (windows && (win32.isAbsolute(path) || /^[a-z]:/iu.test(path))) return [];
					const normalizedPath = relativeLogicalPath(windows ? path.replaceAll("\\", "/") : path);
					return normalizedPath === null ? [] : [{
						path: normalizedPath,
						sourcePath
					}];
				});
				return [...new Map(values.map((value) => [JSON.stringify(value), value])).values()].sort((left, right) => compareUnicodeCodePoints(left.path, right.path) || compareUnicodeCodePoints(left.sourcePath ?? "", right.sourcePath ?? ""));
			};
			return {
				posix: normalized(false),
				windows: normalized(true)
			};
		};
		nativeDeclarationSource = (observation) => {
			const location = observation.evidence.location;
			if (!location.available) return null;
			const source = location.value.kind === "source-range" ? location.value.source : location.value.kind === "artifact-path" ? location.value.path : null;
			return source === null || source === "artifact-root" ? null : relativeLogicalPath(source);
		};
		candidateDigests = (node) => {
			const values = [];
			if (node.kind === "javascript-asset" && node.identity.strategy === "content-digest") values.push({
				sha256: node.identity.sha256,
				basis: "content-sha256"
			});
			if (node.kind === "javascript-module") for (const observation of node.observations) {
				const digest = observation.properties.source_sha256;
				if (typeof digest === "string" && /^[a-f0-9]{64}$/u.test(digest)) values.push({
					sha256: digest,
					basis: "module-source-sha256"
				});
			}
			return [...new Map(values.map((value) => [`${value.basis}:${value.sha256}`, value])).values()];
		};
		pathBelowRoot = (root, value) => {
			const rootStyle = absoluteFilePathStyle(root);
			if (rootStyle === null || rootStyle !== absoluteFilePathStyle(value)) return null;
			const remainder = rootStyle === "windows" ? win32.relative(root, value) : posix.relative(root, value);
			const portableRemainder = rootStyle === "windows" ? remainder.replaceAll("\\", "/") : remainder;
			if (remainder === "" || rootStyle === "windows" && win32.isAbsolute(remainder) || portableRemainder === ".." || portableRemainder.startsWith("../")) return null;
			return relativeLogicalPath(portableRemainder);
		};
		absoluteFilePathStyle = (path) => {
			if (/^[a-z]:[\\/]/iu.test(path) || /^(?:\\\\|\/\/)[^\\/]+[\\/][^\\/]+(?:[\\/]|$)/u.test(path)) return "windows";
			return path.startsWith("/") ? "posix" : null;
		};
		OUTSIDE_MAPPING = { kind: "outside" };
		translateRuntimeLocation = (mapping, location) => {
			if (mapping.kind === "url-prefix") return location.kind === "url" ? pathBelowUrlPrefix(mapping.prefix, location.value) : OUTSIDE_MAPPING;
			const suffix = location.kind === "file" ? pathBelowRoot(mapping.root, location.value) : null;
			return suffix === null ? OUTSIDE_MAPPING : {
				kind: "translated",
				suffix
			};
		};
		pathBelowUrlPrefix = (prefix, value) => {
			const base = URL.parse(prefix);
			const candidate = URL.parse(value);
			if (base === null || candidate === null || base.origin !== candidate.origin || !candidate.pathname.startsWith(base.pathname)) return OUTSIDE_MAPPING;
			const encoded = candidate.pathname.slice(base.pathname.length);
			if (encoded === "") return OUTSIDE_MAPPING;
			const decoded = decodeUrlPathSegments(encoded);
			const suffix = decoded === null ? null : relativeLogicalPath(decoded);
			return suffix === null ? { kind: "untranslatable" } : {
				kind: "translated",
				suffix
			};
		};
		decodeUrlPathSegments = (value) => {
			const segments = [];
			for (const segment of value.split("/")) {
				let decoded;
				try {
					decoded = decodeURIComponent(segment);
				} catch (cause) {
					void cause;
					return null;
				}
				if (decoded.includes("/")) return null;
				segments.push(decoded);
			}
			return segments.join("/");
		};
		exercisedArtifactPrefixes = (layer, entities) => {
			const prefixes = new Set();
			const untranslated = new Set();
			if (layer.result.format === "directory" && entities.some(({ location }) => location.kind === "file" && pathBelowRoot(layer.result.input_path, location.value) !== null)) prefixes.add("");
			for (const mapping of layer.runtimeMappings) {
				const prefix = normalizeArtifactPrefix(mapping.artifact_prefix);
				for (const entity of entities) {
					if (prefixes.has(prefix) && untranslated.has(prefix)) break;
					const translation = translateRuntimeLocation(mapping, entity.location);
					if (translation.kind === "translated") prefixes.add(prefix);
					else if (translation.kind === "untranslatable" && (entity.kind === "script" || entity.kind === "worker")) untranslated.add(prefix);
				}
			}
			return {
				artifactPrefixes: [...prefixes].sort(compareUnicodeCodePoints),
				untranslatedArtifactPrefixes: [...untranslated].sort(compareUnicodeCodePoints)
			};
		};
		normalizeArtifactPrefix = (prefix) => prefix === "" ? "" : normalizeJoinedLogicalPath(prefix);
		pathWithinPrefix = (path, prefix) => prefix === "" || path === prefix || path.startsWith(`${prefix}/`);
		safeArtifactPath = (prefix, suffix) => relativeLogicalPath(prefix === "" ? suffix : posix.join(prefix, suffix));
		relativeLogicalPath = (value) => {
			const normalized = normalizeJoinedLogicalPath(value);
			return normalized !== "" && normalized !== "." && !logicalPathEscapesRoot(normalized) ? normalized : null;
		};
		uniqueMappedPaths = (values) => [...new Map(values.map((value) => [JSON.stringify([
			value.basis,
			value.path,
			value.fileStyle,
			value.nativeRelativePath,
			value.artifactPrefix
		]), value])).values()].sort((left, right) => compareUnicodeCodePoints(left.path, right.path) || compareUnicodeCodePoints(left.basis, right.basis) || compareUnicodeCodePoints(left.nativeRelativePath ?? "", right.nativeRelativePath ?? "") || compareUnicodeCodePoints(left.artifactPrefix, right.artifactPrefix));
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeLoadState.js
var classifyStaticLoadStates, classifyLayer, residentNodes, append, isLoadStateNode, state;
function init_javascriptRuntimeLoadState() {
	return (init_javascriptRuntimeLoadState = __esmMin((() => {
		init_canonicalOrdering();
		init_javascriptRuntimeStaticCandidates();
		classifyStaticLoadStates = (layers, captures, runtimeEntities, matches, options) => {
			const states = [];
			for (const layer of layers) {
				const projection = classifyLayer(layer, captures, runtimeEntities, matches, { reconciliationComplete: options.reconciliationComplete });
				states.push(...projection.states);
			}
			return {
				states,
				omittedStates: 0
			};
		};
		classifyLayer = (layer, captures, runtimeEntities, matches, options) => {
			const nodes = layer.graph.nodes.filter(isLoadStateNode);
			const direct = new Map();
			const ambiguous = new Set();
			const incomplete = new Set();
			for (const match of matches) if (match.status === "matched" && match.static_layer_id === layer.layerId && match.static_node_id !== null) append(direct, match.static_node_id, match.runtime_node_id);
			else if (match.status === "ambiguous" || match.status === "unknown") {
				const uncertain = match.status === "ambiguous" ? ambiguous : incomplete;
				for (const candidate of match.candidate_static_nodes) if (candidate.static_layer_id === layer.layerId) uncertain.add(candidate.static_node_id);
			}
			const resident = residentNodes(layer, new Set(direct.keys()));
			const runtimeScope = createStaticRuntimeScope(layer, runtimeEntities);
			const scopedEntities = runtimeEntities.filter((entity) => mappedRuntimePaths(layer, entity).length > 0);
			const layerComplete = options.reconciliationComplete && layer.graph.coverage.status === "complete" && scopedEntities.length > 0 && captures.every(({ codeInventoryCompleteWithinScope }) => codeInventoryCompleteWithinScope);
			const states = nodes.map((node) => {
				const runtimeNodeIds = uniqueSorted(direct.get(node.node_id) ?? []);
				if (runtimeNodeIds.length > 0) return state(layer, node, {
					status: "loaded",
					runtimeNodeIds,
					reason: "runtime-script-correspondence"
				});
				if (resident.has(node.node_id)) return state(layer, node, {
					status: "resident-in-loaded-asset",
					runtimeNodeIds: [],
					reason: "containing-asset-was-loaded"
				});
				if (incomplete.has(node.node_id) || ambiguous.has(node.node_id)) return state(layer, node, {
					status: "unknown",
					runtimeNodeIds: [],
					reason: incomplete.has(node.node_id) ? "static-or-runtime-coverage-incomplete" : "ambiguous-runtime-candidate"
				});
				const membership = staticNodeRuntimeScope(node, runtimeScope);
				if (layerComplete && membership === "within") return state(layer, node, {
					status: "not-observed-in-capture",
					runtimeNodeIds: [],
					reason: "not-observed-in-bounded-capture"
				});
				return state(layer, node, {
					status: "unknown",
					runtimeNodeIds: [],
					reason: membership === "outside" ? "layer-outside-runtime-scope" : "static-or-runtime-coverage-incomplete"
				});
			});
			return { states };
		};
		residentNodes = (layer, directlyLoaded) => {
			const nodeKinds = new Map(layer.graph.nodes.map(({ node_id: id, kind }) => [id, kind]));
			const children = new Map();
			for (const edge of layer.graph.edges) if (edge.relation === "contains") append(children, edge.source_node_id, edge.target_node_id);
			const pending = [...directlyLoaded].filter((nodeId) => nodeKinds.get(nodeId) === "javascript-asset");
			const resident = new Set();
			for (let index = 0; index < pending.length; index += 1) {
				const current = pending[index];
				if (current === undefined) break;
				for (const child of children.get(current) ?? []) {
					if (resident.has(child)) continue;
					resident.add(child);
					pending.push(child);
				}
			}
			return resident;
		};
		append = (values, key, value) => {
			const current = values.get(key);
			if (current === undefined) values.set(key, [value]);
			else current.push(value);
		};
		isLoadStateNode = (node) => node.kind === "javascript-asset" || node.kind === "javascript-chunk" || node.kind === "javascript-module";
		state = (layer, node, input) => ({
			static_layer_id: layer.layerId,
			static_node_id: node.node_id,
			kind: node.kind,
			status: input.status,
			runtime_node_ids: [...input.runtimeNodeIds],
			reason: input.reason
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationGraph.js
var buildReconciledApplicationGraph, boundGraphContent, preferredRootIds, graphCoverageFacts, graphCoverage, uniqueEdges;
function init_javascriptRuntimeReconciliationGraph() {
	return (init_javascriptRuntimeReconciliationGraph = __esmMin((() => {
		init_javascriptApplicationGraph();
		init_canonicalOrdering();
		init_unicodeCodePointOrder();
		buildReconciledApplicationGraph = (input) => {
			const merged = mergeJavaScriptApplicationNodes([...input.layers.flatMap(({ graph }) => graph.nodes), ...input.runtime.nodes]);
			const allEdges = uniqueEdges([
				...input.layers.flatMap(({ graph }) => graph.edges),
				...input.runtime.edges,
				...input.reconciliationEdges
			]);
			const bounded = boundGraphContent(input, merged, allEdges);
			const facts = graphCoverageFacts(input, bounded.omittedItems);
			const graph = createJavaScriptApplicationGraph({
				schema: "JavaScriptApplicationGraph",
				root_node_ids: bounded.rootNodeIds,
				nodes: bounded.nodes,
				edges: bounded.edges,
				coverage: graphCoverage(input, facts, bounded.nodes.length),
				limitations: uniqueSorted([
					...input.layers.flatMap(({ graph }) => graph.limitations),
					"Runtime presence is bounded to passive capture windows and does not prove feature execution.",
					"Cross-layer observed_as edges are inferences; digest equality proves byte identity only.",
					"Source-map relationships retain their original static authority and are not promoted into runtime matches.",
					...facts.inputStatus === "truncated" ? ["One or more source graphs or passive captures were incomplete or truncated."] : [],
					...facts.outputTruncated ? ["The reconciled graph omitted entities or classifications during projection."] : []
				])
			});
			return {
				graph,
				omittedGraphItems: bounded.omittedItems
			};
		};
		boundGraphContent = (input, nodes, edges) => {
			const allRoots = preferredRootIds(input);
			const rootNodeIds = allRoots;
			const sortedNodes = [...nodes].sort((left, right) => compareUnicodeCodePoints(left.node_id, right.node_id));
			const retainedNodes = sortedNodes;
			const retainedIds = new Set(retainedNodes.map(({ node_id: id }) => id));
			const retainedEdges = [...edges].sort((left, right) => compareUnicodeCodePoints(left.edge_id, right.edge_id)).filter(({ source_node_id: source, target_node_id: target }) => retainedIds.has(source) && retainedIds.has(target));
			return {
				rootNodeIds,
				nodes: retainedNodes,
				edges: retainedEdges,
				omittedItems: 0
			};
		};
		preferredRootIds = (input) => {
			const runtime = [...input.runtime.targetNodeByEvidenceId.values()].map(({ node_id: id }) => id);
			const application = input.layers.filter(({ role }) => role === "application").flatMap(({ graph }) => graph.root_node_ids);
			const supplemental = input.layers.filter(({ role }) => role !== "application").flatMap(({ graph }) => graph.root_node_ids);
			return [...new Set([
				...runtime,
				...application,
				...supplemental
			])];
		};
		graphCoverageFacts = (input, omittedNodeObservations) => {
			const projectionOmissions = input.runtime.omittedEntities + input.omittedReconciliationItems + omittedNodeObservations;
			const captureTruncated = input.captures.some(({ inspection }) => inspection.completeness.conditions.includes("truncated"));
			const captureHasUnknownOmissions = input.captures.some(({ inspection }) => inspection.completeness.unavailable_sections.length > 0);
			const inputTruncated = input.layers.some(({ graph }) => graph.coverage.truncated) || captureTruncated;
			const inputComplete = input.layers.every(({ graph }) => graph.coverage.status === "complete") && input.captures.every(({ inspection }) => inspection.completeness.status === "complete_within_window");
			const outputTruncated = projectionOmissions > 0;
			const sourceOmissions = input.layers.reduce((total, { graph }) => total + (graph.coverage.omitted_count ?? 0), 0);
			const omissionsKnown = !captureTruncated && !captureHasUnknownOmissions && input.layers.every(({ graph }) => graph.coverage.omitted_count !== null);
			return {
				projectionOmissions,
				knownOmissions: projectionOmissions + sourceOmissions,
				omissionsKnown,
				inputStatus: inputTruncated ? "truncated" : inputComplete ? "complete" : "partial",
				outputTruncated
			};
		};
		graphCoverage = (input, facts, nodeCount) => facts.inputStatus === "complete" && !facts.outputTruncated ? {
			status: "complete",
			truncated: false,
			omitted_count: 0,
			limits: []
		} : facts.inputStatus === "truncated" || facts.outputTruncated ? {
			status: "partial",
			truncated: true,
			omitted_count: facts.omissionsKnown ? facts.knownOmissions : null,
			limits: [...facts.inputStatus === "truncated" ? [{
				name: "runtime-reconciliation-input-coverage",
				value: input.layers.length + input.captures.length,
				unit: "items"
			}] : [], ...facts.outputTruncated ? [{
				name: "runtime-reconciliation-output-limits",
				value: nodeCount,
				unit: "items"
			}] : []]
		} : {
			status: "partial",
			truncated: false,
			omitted_count: facts.omissionsKnown ? facts.knownOmissions : null,
			limits: []
		};
		uniqueEdges = (edges) => [...new Map(edges.map((edge) => [edge.edge_id, edge])).values()];
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationMatching.js
var reconcileRuntimeEntities, reconcileEntity, withoutStaticCandidate, reconcileCapturedSource, locateEntity, indexCandidates, indexContainingAssets, appendIndex, categoryDigestKey, layerCategoryPathKey, matched, unresolved, createItem, reconciliationEvidence$1, strongestLocationBasis, candidateKey, uniqueCandidateReferences;
function init_javascriptRuntimeReconciliationMatching() {
	return (init_javascriptRuntimeReconciliationMatching = __esmMin((() => {
		init_javascriptApplicationGraph();
		init_canonicalDigest();
		init_unicodeCodePointOrder();
		init_javascriptRuntimeStaticCandidates();
		reconcileRuntimeEntities = (input) => {
			const index = indexCandidates(input.candidates);
			const evaluated = input.entities.map((entity) => reconcileEntity(entity, index, input.layers));
			const retained = evaluated.sort((left, right) => compareUnicodeCodePoints(left.item.reconciliation_id, right.item.reconciliation_id));
			return {
				items: retained.map(({ item }) => item),
				edges: retained.flatMap(({ edge }) => edge === null ? [] : [edge]),
				omittedItems: 0
			};
		};
		reconcileEntity = (entity, index, layers) => {
			if (entity.location.kind === "unresolved") return unresolved(entity, {
				status: "unknown",
				basis: "none",
				confidence: "unknown",
				reason: "runtime-location-unresolved",
				candidates: []
			});
			const { locations, mapped } = locateEntity(entity, index, layers);
			if (entity.sourceSha256 !== null) return reconcileCapturedSource(entity, entity.sourceSha256, {
				locations,
				mapped,
				index
			});
			const locatedAssets = new Set(locations.flatMap(({ candidate, mapping }) => candidate.node.kind === "javascript-asset" ? [JSON.stringify([
				candidate.layer.layerId,
				mapping.path,
				candidate.node.node_id
			])] : []));
			const wholeFileLocations = locations.filter(({ candidate, mapping }) => {
				if (candidate.node.kind !== "javascript-module") return true;
				const assets = index.containingAssets.get(candidateKey(candidate));
				return ![...assets ?? []].some((asset) => locatedAssets.has(JSON.stringify([
					candidate.layer.layerId,
					mapping.path,
					asset
				])));
			});
			const location = wholeFileLocations.at(0);
			if (wholeFileLocations.length === 1 && location !== undefined) {
				const located = location;
				return matched(entity, located.candidate, {
					basis: located.mapping.basis,
					confidence: "medium",
					reason: "unique-location-match"
				});
			}
			if (wholeFileLocations.length > 1) return unresolved(entity, {
				status: "ambiguous",
				basis: strongestLocationBasis(wholeFileLocations),
				confidence: "unknown",
				reason: "ambiguous-static-candidates",
				candidates: wholeFileLocations.map(({ candidate }) => candidate)
			});
			return withoutStaticCandidate(entity, mapped, "unknown");
		};
		withoutStaticCandidate = (entity, mapped, absenceConfidence) => unresolved(entity, mapped ? {
			status: "unmatched",
			basis: "none",
			confidence: absenceConfidence,
			reason: "no-static-content-match",
			candidates: []
		} : {
			status: "unknown",
			basis: "none",
			confidence: "unknown",
			reason: "no-authorized-location-mapping",
			candidates: []
		});
		reconcileCapturedSource = (entity, sourceSha256, { locations, mapped, index }) => {
			const content = locations.length > 0 ? locations.map(({ candidate }) => candidate).filter(({ digests }) => digests.some(({ sha256 }) => sha256 === sourceSha256)) : index.byCategoryDigest.get(categoryDigestKey(entity.staticKind, sourceSha256)) ?? [];
			const candidate = content.at(0);
			if (content.length === 1 && candidate !== undefined) return matched(entity, candidate, {
				basis: locations.length > 0 ? "content-and-location" : candidate.digests.find(({ sha256 }) => sha256 === sourceSha256)?.basis ?? "content-sha256",
				confidence: "high",
				reason: locations.length > 0 ? "content-and-location-match" : "unique-content-match"
			});
			if (content.length > 1) return unresolved(entity, {
				status: "ambiguous",
				basis: locations.length > 0 ? "content-and-location" : "none",
				confidence: "unknown",
				reason: "ambiguous-static-candidates",
				candidates: content
			});
			if (locations.length > 0) {
				const digestUnavailable = locations.some(({ candidate: { digests } }) => digests.length === 0);
				return unresolved(entity, {
					status: digestUnavailable ? "unknown" : "unmatched",
					basis: strongestLocationBasis(locations),
					confidence: digestUnavailable ? "unknown" : "high",
					reason: digestUnavailable ? "static-or-runtime-coverage-incomplete" : "captured-content-disagrees-with-static-location",
					candidates: locations.map(({ candidate: located }) => located)
				});
			}
			return withoutStaticCandidate(entity, mapped, "high");
		};
		locateEntity = (entity, index, layers) => {
			const located = new Map();
			let mapped = false;
			for (const layer of layers) for (const mapping of mappedRuntimePaths(layer, entity)) {
				mapped = true;
				for (const candidate of [...index.byLayerCategoryPath.get(layerCategoryPathKey(layer.layerId, entity.staticKind, mapping.path)) ?? [], ...mapping.fileStyle === null || mapping.nativeRelativePath === null ? [] : (index.byNativeDeclarationPath.get(`${mapping.fileStyle}\0${layerCategoryPathKey(layer.layerId, entity.staticKind, mapping.nativeRelativePath)}`) ?? []).filter(({ sourcePath }) => mapping.artifactPrefix === "" || sourcePath !== null && sourcePath.startsWith(`${mapping.artifactPrefix}/`)).map(({ candidate }) => candidate)]) {
					const key = candidateKey(candidate);
					if (!located.has(key)) located.set(key, {
						candidate,
						mapping
					});
				}
			}
			return {
				locations: [...located.values()].sort((left, right) => compareUnicodeCodePoints(candidateKey(left.candidate), candidateKey(right.candidate))),
				mapped
			};
		};
		indexCandidates = (candidates) => {
			const byCategoryDigest = new Map();
			const byLayerCategoryPath = new Map();
			const byNativeDeclarationPath = new Map();
			for (const candidate of candidates) {
				for (const { sha256 } of candidate.digests) appendIndex(byCategoryDigest, categoryDigestKey(candidate.category, sha256), candidate);
				for (const path of candidate.paths) appendIndex(byLayerCategoryPath, layerCategoryPathKey(candidate.layer.layerId, candidate.category, path), candidate);
				for (const style of ["posix", "windows"]) for (const { path, sourcePath } of candidate.nativeDeclarationPaths[style]) appendIndex(byNativeDeclarationPath, `${style}\0${layerCategoryPathKey(candidate.layer.layerId, candidate.category, path)}`, {
					candidate,
					sourcePath
				});
			}
			return {
				byCategoryDigest,
				byLayerCategoryPath,
				byNativeDeclarationPath,
				containingAssets: indexContainingAssets(candidates)
			};
		};
		indexContainingAssets = (candidates) => {
			const layers = new Map(candidates.map(({ layer }) => [layer.layerId, layer]));
			const result = new Map();
			for (const layer of layers.values()) {
				const nodes = new Map(layer.graph.nodes.map((node) => [node.node_id, node]));
				const chunks = new Map();
				for (const edge of layer.graph.edges) {
					if (edge.relation !== "contains") continue;
					const source = nodes.get(edge.source_node_id);
					const target = nodes.get(edge.target_node_id);
					if (source?.kind !== "javascript-asset" || target === undefined) continue;
					if (target.kind === "javascript-chunk") {
						const assets = chunks.get(target.node_id) ?? new Set();
						assets.add(source.node_id);
						chunks.set(target.node_id, assets);
					} else if (target.kind === "javascript-module") {
						const key = `${layer.layerId}:${target.node_id}`;
						const assets = result.get(key) ?? new Set();
						assets.add(source.node_id);
						result.set(key, assets);
					}
				}
				for (const edge of layer.graph.edges) {
					if (edge.relation !== "contains") continue;
					const assets = chunks.get(edge.source_node_id);
					const target = nodes.get(edge.target_node_id);
					if (assets === undefined || target?.kind !== "javascript-module") continue;
					const key = `${layer.layerId}:${target.node_id}`;
					const existing = result.get(key) ?? new Set();
					for (const asset of assets) existing.add(asset);
					result.set(key, existing);
				}
			}
			return result;
		};
		appendIndex = (index, key, candidate) => {
			const values = index.get(key);
			if (values === undefined) index.set(key, [candidate]);
			else values.push(candidate);
		};
		categoryDigestKey = (category, digest) => `${category}\0${digest}`;
		layerCategoryPathKey = (layerId, category, path) => `${layerId}\0${category}\0${path}`;
		matched = (entity, candidate, input) => {
			const item = createItem(entity, {
				layer: candidate.layer,
				staticNodeId: candidate.node.node_id,
				status: "matched",
				basis: input.basis,
				confidence: input.confidence,
				reason: input.reason,
				candidates: [candidate]
			});
			return {
				item,
				edge: createJavaScriptApplicationEdge({
					source_node_id: candidate.node.node_id,
					target_node_id: entity.node.node_id,
					relation: "observed_as",
					properties: {
						reconciliation_id: item.reconciliation_id,
						basis: input.basis,
						static_layer_id: candidate.layer.layerId
					},
					evidence: reconciliationEvidence$1(entity, candidate.layer, input.basis, input.confidence)
				})
			};
		};
		unresolved = (entity, input) => ({
			item: createItem(entity, {
				layer: null,
				staticNodeId: null,
				status: input.status,
				basis: input.basis,
				confidence: input.confidence,
				reason: input.reason,
				candidates: input.candidates
			}),
			edge: null
		});
		createItem = (entity, input) => {
			const candidateReferences = uniqueCandidateReferences(input.candidates);
			const staticMatch = input.status === "matched" ? {
				static_layer_id: input.layer.layerId,
				static_node_id: input.staticNodeId,
				status: input.status
			} : {
				static_layer_id: null,
				static_node_id: null,
				status: input.status
			};
			const semantic = {
				entity_kind: entity.kind,
				runtime_evidence_id: entity.capture.evidence.evidence_id,
				runtime_node_id: entity.node.node_id,
				...staticMatch,
				basis: input.basis,
				confidence: input.confidence,
				reason: input.reason,
				candidate_static_count: candidateReferences.count,
				candidate_static_nodes: candidateReferences.items
			};
			return {
				reconciliation_id: `jrr_item_${digestCanonicalValue(semantic, "Runtime reconciliation")}`,
				...semantic
			};
		};
		reconciliationEvidence$1 = (entity, layer, basis, confidence) => {
			const observation = entity.node.observations.at(0);
			if (observation === undefined) throw new TypeError("Runtime reconciliation entity has no observation");
			return {
				authority: "cross-layer-reconciliation",
				state: "inferred",
				confidence: confidence === "medium" ? "medium" : "high",
				artifact: entity.sourceSha256 === null ? {
					available: false,
					reason: "not-observed",
					detail: "Runtime source bytes were not captured for this mapping."
				} : {
					available: true,
					artifact_id: `art_${entity.sourceSha256}`,
					sha256: entity.sourceSha256
				},
				location: observation.evidence.location,
				extractor: {
					name: "rea-javascript-runtime-reconciliation",
					version: "1",
					operation: "reconcile_javascript_runtime",
					executable_sha256: null
				},
				coverage: layer.graph.coverage.status === "complete" && entity.capture.scriptsCompleteWithinScope ? {
					status: "complete",
					truncated: false,
					omitted_count: 0,
					limits: []
				} : {
					status: "partial",
					truncated: false,
					omitted_count: null,
					limits: []
				},
				limitations: [basis === "content-sha256" || basis === "module-source-sha256" || basis === "content-and-location" ? "Equal content digests establish byte identity, not execution causality." : "Location correspondence is inferred from an artifact root or caller-declared mapping.", "Passive script parsing or target presence does not prove feature execution."],
				evidence_ids: [layer.evidence.evidence_id, entity.capture.evidence.evidence_id].sort()
			};
		};
		strongestLocationBasis = (values) => {
			const bases = new Set(values.map(({ mapping }) => mapping.basis));
			if (bases.has("artifact-path")) return "artifact-path";
			if (bases.has("operator-file-mapping")) return "operator-file-mapping";
			return "operator-url-mapping";
		};
		candidateKey = (candidate) => `${candidate.layer.layerId}:${candidate.node.node_id}`;
		uniqueCandidateReferences = (candidates) => {
			const seen = new Set();
			let count = 0;
			const items = [];
			for (const { layer, node } of candidates) {
				const key = `${layer.layerId}:${node.node_id}`;
				if (seen.has(key)) continue;
				seen.add(key);
				count += 1;
				items.push({
					static_layer_id: layer.layerId,
					static_node_id: node.node_id
				});
			}
			return {
				count,
				items
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationInputValidation.js
var OPERATION, parseInputAtPath, authenticateRuntimeEvidence, invalidInput, assertEvidenceIdentity, inputErrorAtPath;
function init_javascriptRuntimeReconciliationInputValidation() {
	return (init_javascriptRuntimeReconciliationInputValidation = __esmMin((() => {
		init_analysisErrorCore();
		init_inputIssueProjection();
		init_evidenceValidation();
		OPERATION = "reconcile_javascript_runtime";
		parseInputAtPath = (schema, input, path) => {
			const parsed = schema.safeParse(input);
			if (!parsed.success) throw inputErrorAtPath(parsed.error.issues, input, path, parsed.error);
			return parsed.data;
		};
		authenticateRuntimeEvidence = (input, path) => {
			const parsed = safeParseEvidence(input);
			if (parsed.ok) return parsed.value;
			throw inputErrorAtPath(parsed.error.issues, input, path, parsed.error);
		};
		invalidInput = (path, message) => new AnalysisInputError(OPERATION, undefined, [{
			path: [...path],
			reason: "invalid_value",
			message
		}]);
		assertEvidenceIdentity = (evidence, expected, path) => {
			if (evidence.operation !== expected.operation || evidence.predicate_type !== expected.predicate || evidence.provider.id !== expected.providerId || evidence.provider.name !== expected.providerName || evidence.provider.version !== expected.providerVersion || evidence.authority !== expected.authority || evidence.confidence !== expected.confidence) throw invalidInput(path, `Evidence does not match the supported ${expected.operation} contract`);
		};
		inputErrorAtPath = (issues, input, path, cause) => new AnalysisInputError(OPERATION, { cause }, projectInputIssues(issues, input).map((issue) => ({
			...issue,
			path: [...path, ...issue.path]
		})));
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationParsing.js
var parseStaticLayers, parseStaticLayer;
function init_javascriptRuntimeReconciliationParsing() {
	return (init_javascriptRuntimeReconciliationParsing = __esmMin((() => {
		init_canonicalDigest();
		init_unicodeCodePointOrder();
		init_javascriptApplicationAnalysis();
		init_javascriptRuntimeReconciliationInputValidation();
		parseStaticLayers = (layers, path = ["static_layers"]) => layers.map((layer, index) => parseStaticLayer(layer, [
			...path,
			index,
			"analysis"
		])).sort((left, right) => compareUnicodeCodePoints(left.layerId, right.layerId));
		parseStaticLayer = (layer, evidencePath) => {
			const evidence = authenticateRuntimeEvidence(layer.analysis, evidencePath);
			const result = parseInputAtPath(javascriptApplicationAnalysisResultSchema, evidence.normalized_result, [...evidencePath, "normalized_result"]);
			assertEvidenceIdentity(evidence, {
				operation: "analyze_javascript_application",
				predicate: "rea.javascript-application-analysis",
				providerId: "rea-javascript-application",
				providerName: "REA JavaScript application analyzer",
				providerVersion: "1",
				authority: "shipped-artifact",
				confidence: "derived"
			}, evidencePath);
			if (evidence.subject === null || evidence.subject.digest.sha256 !== result.root_artifact_sha256 || evidence.subject.format !== result.format || evidence.subject.local_path !== result.input_path) throw invalidInput([...evidencePath, "subject"], "JavaScript application Evidence subject disagrees with its result");
			return {
				layerId: `jrl_${digestCanonicalValue({
					role: layer.role,
					evidence_id: evidence.evidence_id,
					runtime_mappings: layer.runtime_mappings
				}, "Runtime reconciliation")}`,
				role: layer.role,
				evidence,
				result,
				graph: result.graph,
				runtimeMappings: layer.runtime_mappings
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/electronObservation.js
var approvedElectronInput, listElectronTargetsInputSchema, inspectElectronPageFacts, inspectElectronPageInputSchema, electronTargetSchema, electronTargetListSchema, electronScriptFrameClaimsSchema, electronPageInspectionSchema;
function init_electronObservation() {
	return (init_electronObservation = __esmMin((() => {
		init_offsetDateTime();
		init_browserDeadline();
		init_browserCompleteness();
		init_browserObservation();
		init_browserObservationSchemas();
		init_cdpObservationSchemas();
		init_digests();
		approvedElectronInput = { cdp_endpoint: browserEndpointSchema };
		listElectronTargetsInputSchema = z.strictObject({ ...approvedElectronInput });
		inspectElectronPageFacts = {
			...approvedElectronInput,
			target_id: z.string().min(1),
			observation_ms: z.int().min(0).default(100),
			command_timeout_ms: webRuntimeCommandTimeoutSchema
		};
		inspectElectronPageInputSchema = z.union([z.strictObject({
			...inspectElectronPageFacts,
			include_script_sources: z.literal(false).default(false)
		}), z.strictObject({
			...inspectElectronPageFacts,
			include_script_sources: z.literal(true)
		})]);
		electronTargetSchema = z.object({
			target_id: z.string(),
			type: z.string(),
			title: z.string(),
			file_path: z.string(),
			attached: z.boolean().nullable().describe("Discovery-reported debugger attachment state; null means unknown")
		});
		electronTargetListSchema = z.object({
			browser: browserVersionSchema,
			targets: z.array(electronTargetSchema),
			excluded: z.object({
				unsupported_url: z.int().min(0),
				non_page: z.int().min(0)
			}),
			limitations: z.array(z.string())
		});
		electronScriptFrameClaimsSchema = z.object({
			script_event_frame_id: z.string().exactOptional(),
			execution_context_frame_id: z.string().exactOptional()
		});
		electronPageInspectionSchema = z.object({
			browser: browserVersionSchema,
			target: electronTargetSchema,
			capture_window: z.object({
				started_at: utcDateTimeSchema,
				ended_at: utcDateTimeSchema,
				observation_ms: z.int().min(0)
			}),
			completeness: browserCompletenessSchema,
			frames: z.array(z.object({
				frame_id: z.string(),
				parent_frame_id: z.string().nullable(),
				file_path: z.string()
			})),
			dom: cdpDomSnapshotSchema,
			scripts: z.object({
				total: z.int().min(0),
				items: z.array(z.object({
					script_key: prefixedDigestSchema("electron_script"),
					frame_id: z.string().nullable().default(null),
					frame_scope: z.enum(["authorized", "unknown"]).exactOptional(),
					frame_claims: electronScriptFrameClaimsSchema.exactOptional(),
					file_path: z.string(),
					has_source_url: z.boolean().nullable().exactOptional(),
					reported_url: z.string().exactOptional(),
					...cdpScriptMetadataSchema.shape,
					source: cdpScriptSourceSchema
				}))
			}),
			resources: z.array(z.object({
				resource_key: prefixedDigestSchema("electron_resource"),
				file_path: z.string(),
				type: z.string(),
				mime_type: z.string(),
				content_size: z.number().min(0).nullable()
			})),
			workers: z.array(z.object({
				target_id: z.string().min(1),
				type: z.string().min(1),
				file_path: z.string(),
				attached: z.boolean(),
				opener_target_id: z.string().min(1).nullable(),
				parent_frame_id: z.string().min(1).nullable()
			})).default([]),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/electronActiveObservation.js
var absolutePathSchema$1, windowIndexSchema, deepLinkUrlSchema, actionSchema, electronActiveObservationInputSchema, electronActiveTimelineEventSchema, ipcEventSchema, electronActiveProcessMetricSchema, electronActiveWindowSchema, coverageSchema, actionResultContextShape, actionResultSchema, electronActiveObservationResultSchema;
function init_electronActiveObservation() {
	return (init_electronActiveObservation = __esmMin((() => {
		init_localPath();
		absolutePathSchema$1 = z.string().min(1).refine((value) => value.startsWith("/") || /^[A-Za-z]:[\\/]/u.test(value) || value.startsWith("\\\\"), "provider path must be absolute");
		windowIndexSchema = z.int().min(0);
		deepLinkUrlSchema = z.string().min(1).refine((value) => {
			try {
				return new URL(value).protocol.length > 0;
			} catch (cause) {
				void cause;
				return false;
			}
		}, "deep-link url must be an absolute URL");
		actionSchema = z.discriminatedUnion("kind", [
			z.strictObject({
				step_id: z.string().min(1),
				kind: z.literal("click"),
				selector: z.string().min(1),
				window_index: windowIndexSchema.default(0)
			}),
			z.strictObject({
				step_id: z.string().min(1),
				kind: z.literal("wait"),
				duration_ms: z.int().min(0),
				window_index: windowIndexSchema.optional()
			}),
			z.strictObject({
				step_id: z.string().min(1),
				kind: z.literal("renderer-reload"),
				window_index: windowIndexSchema.default(0)
			}),
			z.strictObject({
				step_id: z.string().min(1),
				kind: z.literal("renderer-crash"),
				window_index: windowIndexSchema.default(0)
			}),
			z.strictObject({
				step_id: z.string().min(1),
				kind: z.literal("deep-link"),
				delivery: z.enum(["open-url", "second-instance"]),
				url: deepLinkUrlSchema
			})
		]);
		electronActiveObservationInputSchema = z.strictObject({
			executable_path: absoluteLocalPathStringSchema.describe("Absolute local filesystem path for the Electron executable; relative paths are rejected."),
			application_path: absoluteLocalPathStringSchema.describe("Absolute local filesystem path for the Electron application; relative paths are rejected."),
			application_root: absoluteLocalPathStringSchema.optional().describe("Absolute local filesystem root for application-relative paths; omit to derive it from the application path. Relative paths are rejected."),
			args: z.array(z.string().regex(/^[^\x00]*$/u, "Electron arguments must not contain NUL")).default([]),
			actions: z.array(actionSchema).default([])
		});
		electronActiveTimelineEventSchema = z.strictObject({
			sequence: z.int().min(1),
			correlation_id: z.string().nullable(),
			kind: z.enum([
				"main-handler-invocation",
				"main-event-invocation",
				"ipc-observation-gap",
				"utility-process-fork",
				"utility-process-message",
				"ipc-main-to-renderer",
				"ipc-utility-to-main",
				"ipc-renderer-send",
				"ipc-renderer-invoke",
				"ipc-renderer-post-message",
				"app-lifecycle",
				"window-lifecycle",
				"web-contents-lifecycle",
				"navigation",
				"shell-attempt",
				"process-lifecycle",
				"permission",
				"popup-attempt",
				"download",
				"protocol",
				"preload",
				"native-addon",
				"updater",
				"error"
			]),
			event: z.string().nullable(),
			phase: z.enum([
				"attempted",
				"completed",
				"blocked",
				"failed",
				"observed"
			]),
			channel: z.string().nullable(),
			direction: z.enum([
				"renderer-to-main",
				"main-to-renderer",
				"main-to-utility",
				"utility-to-main"
			]).nullable(),
			sender: z.string().nullable(),
			receiver: z.string().nullable(),
			frame: z.string().nullable(),
			target: z.string().nullable(),
			argument_shapes: z.array(z.string()),
			result_shape: z.string().nullable(),
			process_type: z.string().nullable(),
			source: z.string(),
			capture_method: z.enum([
				"api-wrapper",
				"event-emitter",
				"process-hook"
			]),
			artifact_path: z.string().nullable(),
			artifact_sha256: z.string().regex(/^[a-f0-9]{64}$/u).nullable(),
			error: z.boolean()
		});
		ipcEventSchema = electronActiveTimelineEventSchema.extend({ kind: z.enum([
			"main-handler-invocation",
			"main-event-invocation",
			"utility-process-fork",
			"utility-process-message",
			"ipc-main-to-renderer",
			"ipc-utility-to-main",
			"ipc-renderer-send",
			"ipc-renderer-invoke",
			"ipc-renderer-post-message"
		]) });
		electronActiveProcessMetricSchema = z.strictObject({
			pid: z.int().min(1),
			type: z.string().min(1),
			name: z.string().nullable(),
			service_name: z.string().nullable()
		});
		electronActiveWindowSchema = z.strictObject({
			window_id: z.string(),
			web_contents_id: z.string(),
			url: z.string(),
			title: z.string(),
			visible: z.boolean().nullable(),
			destroyed: z.boolean()
		});
		coverageSchema = z.strictObject({
			status: z.enum([
				"complete",
				"partial_attach",
				"hook_conflict",
				"target_exited",
				"cleanup_failed"
			]),
			observed_event_families: z.array(z.string()),
			unavailable_event_families: z.array(z.string()),
			observed_roles: z.array(z.string()),
			pre_capture_activity: z.literal("unavailable")
		});
		actionResultContextShape = {
			step_id: z.string().min(1),
			kind: z.enum([
				"click",
				"wait",
				"renderer-reload",
				"renderer-crash",
				"deep-link"
			]),
			window_index: windowIndexSchema.nullable(),
			target: z.string().nullable(),
			elapsed_ms: z.int().min(0)
		};
		actionResultSchema = z.discriminatedUnion("status", [z.strictObject({
			...actionResultContextShape,
			status: z.literal("completed"),
			error: z.null()
		}), z.strictObject({
			...actionResultContextShape,
			status: z.enum(["failed", "cancelled"]),
			error: z.string()
		})]);
		electronActiveObservationResultSchema = z.strictObject({
			application: z.strictObject({
				executable_path: absolutePathSchema$1,
				application_path: absolutePathSchema$1,
				electron_version: z.string().min(1),
				process_ownership: z.literal("provider-owned"),
				cleanup: z.literal("terminated-owned-process")
			}),
			actions: z.array(actionResultSchema),
			windows: z.array(electronActiveWindowSchema),
			processes: z.strictObject({ items: z.array(electronActiveProcessMetricSchema) }),
			ipc: z.strictObject({
				events: z.array(ipcEventSchema),
				observed: z.int().min(0),
				dropped: z.int().min(0)
			}),
			timeline: z.strictObject({
				events: z.array(electronActiveTimelineEventSchema),
				observed: z.int().min(0),
				dropped: z.int().min(0)
			}),
			retention: z.strictObject({
				budget_bytes: z.int().min(0),
				estimated_retained_bytes: z.int().min(0),
				event_serialized_byte_upper_bound: z.int().min(0),
				retained: z.int().min(0),
				dropped: z.int().min(0),
				dropped_event_families: z.array(z.strictObject({
					family: z.string().min(1),
					count: z.int().min(1)
				})),
				dropped_event_roles: z.array(z.strictObject({
					role: z.string().min(1),
					count: z.int().min(1)
				})),
				observed_ipc: z.int().min(0),
				dropped_ipc: z.int().min(0),
				observed_runtime: z.int().min(0),
				dropped_runtime: z.int().min(0)
			}),
			coverage: coverageSchema,
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationActive.js
var parseActiveElectronCapture, absolutePathSchema, normalizeInspection;
function init_javascriptRuntimeReconciliationActive() {
	return (init_javascriptRuntimeReconciliationActive = __esmMin((() => {
		init_canonicalDigest();
		init_localPath();
		init_javascriptRuntimeReconciliationInputValidation();
		init_browserCompleteness();
		init_electronActiveObservation();
		parseActiveElectronCapture = (evidence, path) => {
			assertEvidenceIdentity(evidence, {
				operation: "capture_electron_scenario",
				predicate: "rea.electron-active-scenario",
				providerId: "rea-playwright-electron-active",
				providerName: "REA Playwright active Electron observation provider",
				providerVersion: "1",
				authority: "controlled-replay",
				confidence: "observed"
			}, path);
			const result = parseInputAtPath(electronActiveObservationResultSchema, evidence.normalized_result, [...path, "normalized_result"]);
			const parameters = parseInputAtPath(z.object({
				application_path: absolutePathSchema,
				application_root: absolutePathSchema.optional(),
				resolved_paths: z.strictObject({
					executable_path: absolutePathSchema,
					application_path: absolutePathSchema,
					application_root: absolutePathSchema
				}).optional()
			}).passthrough(), evidence.parameters, [...path, "parameters"]);
			const executionPaths = parameters.resolved_paths ?? parameters;
			if (executionPaths.application_root === undefined || result.application.application_path !== executionPaths.application_path || parameters.resolved_paths !== undefined && result.application.executable_path !== parameters.resolved_paths.executable_path || !isPathWithinRoot(executionPaths.application_root, result.application.application_path)) throw invalidInput([
				...path,
				"normalized_result",
				"application",
				"application_path"
			], "Active Electron Evidence application path disagrees with its configured root");
			return {
				kind: "electron-active",
				evidence,
				inspection: normalizeInspection(result),
				captureSha256: digestCanonicalValue(result, "Runtime reconciliation"),
				scriptsCompleteWithinScope: false,
				codeInventoryCompleteWithinScope: false
			};
		};
		absolutePathSchema = z.string().min(1).refine(isAbsolute);
		normalizeInspection = (result) => ({
			target: {
				target_id: `electron-active:${digestCanonicalValue(result.application.application_path, "Runtime reconciliation").slice(0, 32)}`,
				type: "electron-application",
				title: result.application.application_path,
				attached: true,
				file_path: result.application.application_path
			},
			frames: [],
			scripts: { items: [] },
			workers: [],
			completeness: classifyBrowserCompleteness({
				policyFilteredSections: new Set(),
				attachLimitedSections: new Set(),
				truncatedSections: new Set(),
				unavailableSections: new Set([
					"frames",
					"scripts",
					"script_sources",
					"workers"
				]),
				excluded: [],
				droppedEvents: {
					scripts: 0,
					network_requests: 0,
					console_events: 0,
					websocket_connections: 0,
					websocket_frames: 0,
					webmcp_tools: 0,
					timeline_events: 0
				}
			})
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationCaptureParsing.js
var parseRuntimeCaptures, parseRuntimeCapture, parseBrowserCapture, parseElectronCapture, parseV8Capture, assertV8RuntimeParameters, normalizeV8Inspection, runtimeLocation, v8ScriptExclusions, assertRuntimeParameters, scriptsComplete, codeInventoryComplete;
function init_javascriptRuntimeReconciliationCaptureParsing() {
	return (init_javascriptRuntimeReconciliationCaptureParsing = __esmMin((() => {
		init_browserObservation();
		init_browserObservationSchemas();
		init_browserCompleteness();
		init_electronObservation();
		init_javascriptRuntimeObservation();
		init_canonicalDigest();
		init_unicodeCodePointOrder();
		init_javascriptRuntimeReconciliationActive();
		init_javascriptRuntimeReconciliationInputValidation();
		parseRuntimeCaptures = (observations, path = ["runtime_observations"]) => observations.map((observation, index) => parseRuntimeCapture(observation, [...path, index])).sort((left, right) => compareUnicodeCodePoints(left.evidence.evidence_id, right.evidence.evidence_id));
		parseRuntimeCapture = (input, evidencePath) => {
			const evidence = authenticateRuntimeEvidence(input, evidencePath);
			if (evidence.operation === "inspect_web_page") return parseBrowserCapture(evidence, evidencePath);
			if (evidence.operation === "inspect_electron_page") return parseElectronCapture(evidence, evidencePath);
			if (evidence.operation === "observe_javascript_runtime") return parseV8Capture(evidence, evidencePath);
			if (evidence.operation === "capture_electron_scenario") {
				return parseActiveElectronCapture(evidence, evidencePath);
			}
			throw invalidInput(evidencePath, "Runtime reconciliation requires inspect_web_page, inspect_electron_page, observe_javascript_runtime, or capture_electron_scenario Evidence");
		};
		parseBrowserCapture = (evidence, path) => {
			assertEvidenceIdentity(evidence, {
				operation: "inspect_web_page",
				predicate: "rea.web-page-inspection",
				providerId: "rea-cdp-browser",
				providerName: "REA Chrome DevTools Protocol observation provider",
				providerVersion: "2",
				authority: "external-service",
				confidence: "observed"
			}, path);
			const inspection = parseInputAtPath(webPageInspectionSchema, evidence.normalized_result, [...path, "normalized_result"]);
			assertRuntimeParameters(evidence, {
				kind: "browser",
				targetId: inspection.target.target_id,
				targetOrigin: inspection.target.origin,
				sourceIncluded: inspection.scripts.items.some(({ source }) => source.included)
			}, path);
			return {
				kind: "browser",
				evidence,
				inspection,
				captureSha256: digestCanonicalValue(inspection, "Runtime reconciliation"),
				scriptsCompleteWithinScope: scriptsComplete(inspection.completeness),
				codeInventoryCompleteWithinScope: codeInventoryComplete(inspection.completeness)
			};
		};
		parseElectronCapture = (evidence, path) => {
			assertEvidenceIdentity(evidence, {
				operation: "inspect_electron_page",
				predicate: "rea.electron-page-inspection",
				providerId: "rea-cdp-electron",
				providerName: "REA Electron file-page CDP observation provider",
				providerVersion: "1",
				authority: "external-service",
				confidence: "observed"
			}, path);
			const inspection = parseInputAtPath(electronPageInspectionSchema, evidence.normalized_result, [...path, "normalized_result"]);
			assertRuntimeParameters(evidence, {
				kind: "electron",
				targetId: inspection.target.target_id,
				sourceIncluded: inspection.scripts.items.some(({ source }) => source.included)
			}, path);
			return {
				kind: "electron",
				evidence,
				inspection,
				captureSha256: digestCanonicalValue(inspection, "Runtime reconciliation"),
				scriptsCompleteWithinScope: scriptsComplete(inspection.completeness),
				codeInventoryCompleteWithinScope: codeInventoryComplete(inspection.completeness)
			};
		};
		parseV8Capture = (evidence, path) => {
			assertEvidenceIdentity(evidence, {
				operation: "observe_javascript_runtime",
				predicate: "rea.javascript-runtime-observation",
				providerId: "rea-v8-inspector",
				providerName: "REA passive Node/Electron V8 Inspector provider",
				providerVersion: "1",
				authority: "external-service",
				confidence: "observed"
			}, path);
			const result = parseInputAtPath(javascriptRuntimeObservationSchema, evidence.normalized_result, [...path, "normalized_result"]);
			assertV8RuntimeParameters(evidence, result, path);
			return {
				kind: "v8-inspector",
				evidence,
				inspection: normalizeV8Inspection(result),
				captureSha256: digestCanonicalValue(result, "Runtime reconciliation"),
				scriptsCompleteWithinScope: false,
				codeInventoryCompleteWithinScope: false
			};
		};
		assertV8RuntimeParameters = (evidence, result, path) => {
			const parameters = parseInputAtPath(z.object({
				inspector_endpoint: browserEndpointSchema,
				target_id: z.string().min(1),
				runtime_kind: javascriptRuntimeKindSchema.optional()
			}).passthrough(), evidence.parameters, [...path, "parameters"]);
			if (parameters.target_id !== result.target.target_id) throw invalidInput([
				...path,
				"parameters",
				"target_id"
			], "Runtime Evidence target disagrees with its result");
			if (parameters.runtime_kind !== undefined && parameters.runtime_kind !== result.target.runtime_kind) throw invalidInput([
				...path,
				"parameters",
				"runtime_kind"
			], "Runtime Evidence declared role disagrees with its result");
			if (result.target.location.kind === "builtin" && !result.target.location.specifier.startsWith("node:")) throw invalidInput([
				...path,
				"normalized_result",
				"target",
				"location"
			], "Runtime Evidence contains an invalid builtin location");
			for (const [index, { location }] of result.scripts.items.entries()) if (location.kind === "builtin" && !location.specifier.startsWith("node:")) throw invalidInput([
				...path,
				"normalized_result",
				"scripts",
				"items",
				index,
				"location"
			], "Runtime Evidence contains an invalid builtin location");
		};
		normalizeV8Inspection = (result) => ({
			target: {
				target_id: result.target.target_id,
				type: result.target.protocol_type,
				title: result.target.runtime_kind,
				attached: result.target.attached,
				...result.target.location.kind === "unresolved" ? { unresolved_location: result.target.location } : runtimeLocation(result.target.location)
			},
			frames: [],
			scripts: { items: result.scripts.items.map((script) => ({
				script_key: script.script_key,
				frame_id: script.execution_context_key,
				...runtimeLocation(script.location),
				..."reported_url" in script && script.reported_url !== undefined ? { reported_url: script.reported_url } : {},
				cdp_hash: script.cdp_hash,
				length: script.length,
				is_module: script.is_module,
				language: null,
				source: {
					included: false,
					reason: "V8 Inspector source capture is outside passive authority."
				}
			})) },
			workers: [],
			completeness: classifyBrowserCompleteness({
				policyFilteredSections: new Set(result.scripts.excluded.unsupported_location > 0 ? ["scripts"] : []),
				attachLimitedSections: new Set([
					"frames",
					"scripts",
					"script_sources",
					"workers"
				]),
				truncatedSections: new Set(result.capture.truncated ? ["scripts"] : []),
				unavailableSections: new Set([
					"frames",
					"script_sources",
					"workers",
					...result.scripts.excluded.invalid_protocol_value > 0 ? ["scripts"] : []
				]),
				excluded: v8ScriptExclusions(result),
				droppedEvents: {
					scripts: result.capture.events_dropped,
					network_requests: 0,
					console_events: 0,
					websocket_connections: 0,
					websocket_frames: 0,
					webmcp_tools: 0,
					timeline_events: 0
				}
			})
		});
		runtimeLocation = (location) => {
			if (location.kind === "unresolved") return { unresolved_location: location };
			if (location.kind === "file") return { file_path: location.file_path };
			if (location.kind === "url") return { url: location.sanitized_url };
			return { url: location.specifier };
		};
		v8ScriptExclusions = (result) => {
			const { unsupported_location, invalid_protocol_value } = result.scripts.excluded;
			return [...unsupported_location > 0 ? [{
				section: "scripts",
				reason: "out_of_target_scope",
				count: unsupported_location
			}] : [], ...invalid_protocol_value > 0 ? [{
				section: "scripts",
				reason: "invalid_protocol_value",
				count: invalid_protocol_value
			}] : []];
		};
		assertRuntimeParameters = (evidence, expected, path) => {
			const common = {
				target_id: z.string().min(1),
				include_script_sources: z.boolean()
			};
			if (expected.kind === "browser") {
				const parameters = parseInputAtPath(z.object({
					...common,
					cdp_endpoint: recordedBrowserObservationEndpointSchema,
					allowed_origins: browserAllowedOriginsSchema
				}).passthrough(), evidence.parameters, [...path, "parameters"]);
				if (parameters.target_id !== expected.targetId) throw invalidInput([
					...path,
					"parameters",
					"target_id"
				], "Runtime Evidence target disagrees with its captured result");
				if (!parameters.allowed_origins.includes(expected.targetOrigin)) throw invalidInput([
					...path,
					"parameters",
					"allowed_origins"
				], "Browser Evidence target is outside its recorded origin scope");
				if (expected.sourceIncluded && !parameters.include_script_sources) throw invalidInput([
					...path,
					"parameters",
					"include_script_sources"
				], "Runtime Evidence contains source without source-capture selection");
				return;
			}
			const parameters = parseInputAtPath(z.object({
				...common,
				cdp_endpoint: browserEndpointSchema
			}).passthrough(), evidence.parameters, [...path, "parameters"]);
			if (parameters.target_id !== expected.targetId) throw invalidInput([
				...path,
				"parameters",
				"target_id"
			], "Runtime Evidence target disagrees with its captured result");
			if (expected.sourceIncluded && !parameters.include_script_sources) throw invalidInput([
				...path,
				"parameters",
				"include_script_sources"
			], "Runtime Evidence contains source without source-capture selection");
		};
		scriptsComplete = (completeness) => !completeness.attach_limited_sections.includes("scripts") && !completeness.truncated_sections.includes("scripts") && !completeness.unavailable_sections.includes("scripts") && completeness.dropped_events.scripts === 0;
		codeInventoryComplete = (completeness) => scriptsComplete(completeness) && !completeness.unavailable_sections.includes("workers") && !completeness.truncated_sections.includes("workers") && !completeness.attach_limited_sections.includes("workers");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationResult.js
var createJavaScriptRuntimeReconciliationResult, staticLayerSummaries, captureSummaries, reconciliationSummary, sourceMapAuthority, reconciliationCoverage, completionFlags, reconciliationLimitations, countBy;
function init_javascriptRuntimeReconciliationResult() {
	return (init_javascriptRuntimeReconciliationResult = __esmMin((() => {
		init_canonicalDigest();
		init_canonicalOrdering();
		init_javascriptRuntimeReconciliationSchemas();
		createJavaScriptRuntimeReconciliationResult = (input) => {
			const completion = completionFlags(input);
			const semantic = {
				static_layers: staticLayerSummaries(input.layers),
				runtime_captures: captureSummaries(input.captures, input.runtime),
				graph: input.graph,
				summary: reconciliationSummary(input),
				reconciliations: input.matching.items,
				static_load_states: input.loadStates.states,
				source_map_authority: sourceMapAuthority(input),
				coverage: reconciliationCoverage(input, completion),
				evidence_links: uniqueSorted([...input.layers.map(({ evidence }) => evidence.evidence_id), ...input.captures.map(({ evidence }) => evidence.evidence_id)]),
				limitations: reconciliationLimitations(completion)
			};
			return javascriptRuntimeReconciliationResultSchema.parse({
				reconciliation_id: `jrr_${digestCanonicalValue(semantic, "Runtime reconciliation")}`,
				...semantic
			});
		};
		staticLayerSummaries = (layers) => layers.map((layer) => ({
			layer_id: layer.layerId,
			role: layer.role,
			evidence_id: layer.evidence.evidence_id,
			graph_id: layer.graph.graph_id,
			root_artifact_sha256: layer.result.root_artifact_sha256,
			input_path: layer.result.input_path,
			format: layer.result.format,
			runtime_mappings: [...layer.runtimeMappings]
		}));
		captureSummaries = (captures, runtime) => captures.map((capture) => {
			const targetNode = runtime.targetNodeByEvidenceId.get(capture.evidence.evidence_id);
			if (targetNode === undefined) throw new TypeError("Runtime projection omitted a required target node");
			return {
				evidence_id: capture.evidence.evidence_id,
				capture_sha256: capture.captureSha256,
				kind: capture.kind,
				target_node_id: targetNode.node_id,
				target_key: capture.inspection.target.target_id,
				target_location: "unresolved_location" in capture.inspection.target ? capture.inspection.target.unresolved_location : "url" in capture.inspection.target ? capture.inspection.target.url : capture.inspection.target.file_path,
				frames: capture.inspection.frames.length,
				scripts: capture.inspection.scripts.items.length,
				workers: capture.inspection.workers.length,
				scripts_complete_within_scope: capture.scriptsCompleteWithinScope
			};
		});
		reconciliationSummary = (input) => ({
			runtime_targets: countBy(input.runtime.entities, "kind", "target"),
			runtime_frames: countBy(input.runtime.entities, "kind", "frame"),
			runtime_scripts: countBy(input.runtime.entities, "kind", "script"),
			runtime_workers: countBy(input.runtime.entities, "kind", "worker"),
			matched: countBy(input.matching.items, "status", "matched"),
			ambiguous: countBy(input.matching.items, "status", "ambiguous"),
			unmatched: countBy(input.matching.items, "status", "unmatched"),
			unknown: countBy(input.matching.items, "status", "unknown"),
			static_loaded: countBy(input.loadStates.states, "status", "loaded"),
			static_resident: countBy(input.loadStates.states, "status", "resident-in-loaded-asset"),
			static_not_observed: countBy(input.loadStates.states, "status", "not-observed-in-capture"),
			static_unknown: countBy(input.loadStates.states, "status", "unknown")
		});
		sourceMapAuthority = (input) => ({
			used_for_primary_matching: false,
			static_layer_count: input.layers.length,
			runtime_script_declarations: input.captures.reduce((total, capture) => total + (capture.kind === "browser" ? capture.inspection.scripts.items.filter(({ source_map_url: url }) => url !== null).length : 0), 0),
			limitation: "Source-map declarations and original-source content retain separate static authority and are not used as primary runtime byte matches."
		});
		reconciliationCoverage = (input, completion) => ({
			status: completion.outputTruncated || completion.inputStatus === "truncated" ? "truncated" : completion.inputStatus === "partial" ? "partial" : "complete-within-inputs",
			truncated: completion.outputTruncated || completion.inputStatus === "truncated",
			omitted_runtime_entities: input.runtime.omittedEntities,
			omitted_reconciliation_items: input.matching.omittedItems,
			omitted_static_load_states: input.loadStates.omittedStates,
			omitted_graph_items: input.omittedGraphItems
		});
		completionFlags = (input) => {
			const inputTruncated = input.layers.some(({ graph }) => graph.coverage.truncated) || input.captures.some(({ inspection }) => inspection.completeness.conditions.includes("truncated"));
			const inputPartial = input.layers.some(({ graph }) => graph.coverage.status !== "complete") || input.captures.some(({ inspection }) => inspection.completeness.status !== "complete_within_window");
			return {
				outputTruncated: input.runtime.omittedEntities > 0 || input.matching.omittedItems > 0 || input.loadStates.omittedStates > 0 || input.omittedGraphItems > 0,
				inputStatus: inputTruncated ? "truncated" : inputPartial ? "partial" : "complete"
			};
		};
		reconciliationLimitations = (completion) => uniqueSorted([
			"Only caller-supplied, semantically verified Evidence records were reconciled.",
			"Digest equality establishes byte identity but not code reachability, module initialization, or feature execution.",
			"A static module resident in an observed bundle is not reported as executed.",
			"Not-observed means absent from the bounded captures in scope, never globally unloaded.",
			"Caller-declared file and URL mappings are inference inputs and do not expand CDP origin or filesystem-root authority.",
			"Source-map authority remains separate from passive runtime authority.",
			...completion.inputStatus !== "complete" ? ["One or more static graphs or passive captures were incomplete."] : [],
			...completion.outputTruncated ? ["Runtime reconciliation omitted entities or classifications during projection."] : []
		]);
		countBy = (items, key, value) => items.filter((item) => item[key] === value).length;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliationRuntime.js
var projectRuntimeCaptures, projectCapture, targetEntity, frameEntities, scriptEntities, workerEntities, runtimeEntity, runtimeEvidence$1, runtimeEdges, runtimeRelationshipEvidence, runtimeSectionComplete, runtimeSectionCoverage, runtimeSectionCount;
function init_javascriptRuntimeReconciliationRuntime() {
	return (init_javascriptRuntimeReconciliationRuntime = __esmMin((() => {
		init_javascriptApplicationGraph();
		projectRuntimeCaptures = (captures) => {
			const all = captures.flatMap(projectCapture);
			const retained = all;
			const retainedIds = new Set(retained.map(({ node }) => node.node_id));
			const nodes = retained.map(({ node }) => node);
			const edges = captures.flatMap((capture) => runtimeEdges(capture, all)).filter(({ source_node_id: source, target_node_id: target }) => retainedIds.has(source) && retainedIds.has(target));
			const targetNodeByEvidenceId = new Map(retained.filter(({ kind }) => kind === "target").map(({ capture, node }) => [capture.evidence.evidence_id, node]));
			return {
				entities: retained,
				nodes,
				edges,
				targetNodeByEvidenceId,
				omittedEntities: 0
			};
		};
		projectCapture = (capture) => {
			const target = targetEntity(capture);
			return [
				target,
				...frameEntities(capture),
				...scriptEntities(capture),
				...workerEntities(capture)
			];
		};
		targetEntity = (capture) => {
			const target = capture.inspection.target;
			const location = "unresolved_location" in target ? {
				kind: "unresolved",
				value: target.unresolved_location.reported_url
			} : "url" in target ? {
				kind: "url",
				value: target.url
			} : {
				kind: "file",
				value: target.file_path
			};
			return runtimeEntity(capture, {
				kind: "target",
				nodeKind: "target",
				runtimeKey: target.target_id,
				targetKey: target.target_id,
				frameKey: null,
				scriptKey: null,
				location,
				staticKind: "renderer",
				sourceSha256: null,
				label: target.title,
				properties: {
					runtime_type: target.type,
					...location.kind === "unresolved" ? {
						reported_url: location.value,
						location_kind: "unresolved",
						location_reason: "unverifiable-file-location"
					} : { location: location.value },
					attached: target.attached
				},
				section: "target"
			});
		};
		frameEntities = (capture) => capture.inspection.frames.map((frame) => {
			const location = "url" in frame ? {
				kind: "url",
				value: frame.url
			} : {
				kind: "file",
				value: frame.file_path
			};
			return runtimeEntity(capture, {
				kind: "frame",
				nodeKind: "frame",
				runtimeKey: frame.frame_id,
				targetKey: capture.inspection.target.target_id,
				frameKey: frame.frame_id,
				scriptKey: null,
				location,
				staticKind: "renderer",
				sourceSha256: null,
				label: location.value,
				properties: {
					parent_frame_id: frame.parent_frame_id,
					location: location.value
				},
				section: "frames"
			});
		});
		scriptEntities = (capture) => capture.inspection.scripts.items.map((script) => {
			const location = "unresolved_location" in script ? {
				kind: "unresolved",
				value: script.unresolved_location.reported_url
			} : "url" in script ? {
				kind: "url",
				value: script.url
			} : {
				kind: "file",
				value: script.file_path
			};
			return runtimeEntity(capture, {
				kind: "script",
				nodeKind: "runtime-script-instance",
				runtimeKey: script.script_key,
				targetKey: capture.inspection.target.target_id,
				frameKey: "frame_scope" in script && script.frame_scope === "unknown" ? null : script.frame_id,
				scriptKey: script.script_key,
				location,
				staticKind: "javascript",
				sourceSha256: script.source.included ? script.source.artifact.sha256 : null,
				label: location.value,
				properties: {
					..."unresolved_location" in script ? {
						location_kind: "unresolved",
						reported_url: script.unresolved_location.reported_url,
						location_reason: script.unresolved_location.reason
					} : { location: location.value },
					..."reported_url" in script && script.reported_url !== undefined ? { reported_url: script.reported_url } : {},
					..."frame_scope" in script && script.frame_scope !== undefined ? {
						frame_scope: script.frame_scope,
						reported_frame_id: script.frame_id
					} : {},
					..."has_source_url" in script && script.has_source_url !== undefined ? { has_source_url: script.has_source_url } : {},
					..."frame_claims" in script && script.frame_claims !== undefined ? { frame_claims: script.frame_claims } : {},
					cdp_hash: script.cdp_hash,
					length: script.length,
					is_module: script.is_module,
					language: script.language,
					source_sha256: script.source.included ? script.source.artifact.sha256 : null,
					..."source_map_url" in script ? { source_map_url: script.source_map_url } : {}
				},
				section: "scripts",
				...script.source.included ? { artifactSha256: script.source.artifact.sha256 } : {}
			});
		});
		workerEntities = (capture) => capture.inspection.workers.map((worker) => {
			const location = "url" in worker ? {
				kind: "url",
				value: worker.url
			} : {
				kind: "file",
				value: worker.file_path
			};
			const serviceWorker = worker.type.includes("service");
			return runtimeEntity(capture, {
				kind: "worker",
				nodeKind: serviceWorker ? "service-worker" : "worker",
				runtimeKey: worker.target_id,
				targetKey: worker.target_id,
				frameKey: worker.parent_frame_id,
				scriptKey: null,
				location,
				staticKind: serviceWorker ? "service-worker" : "worker",
				sourceSha256: null,
				label: location.value,
				properties: {
					runtime_type: worker.type,
					location: location.value,
					attached: worker.attached,
					opener_target_id: worker.opener_target_id,
					parent_frame_id: worker.parent_frame_id
				},
				section: "workers"
			});
		});
		runtimeEntity = (capture, input) => ({
			kind: input.kind,
			section: input.section,
			capture,
			runtimeKey: input.runtimeKey,
			location: input.location,
			frameKey: input.frameKey,
			sourceSha256: input.sourceSha256,
			staticKind: input.staticKind,
			node: createJavaScriptApplicationNode({
				kind: input.nodeKind,
				identity: {
					strategy: "runtime-instance",
					stability: "capture-only",
					capture_sha256: capture.captureSha256,
					runtime_key: input.runtimeKey
				},
				observations: [{
					label: input.label || null,
					properties: input.properties,
					evidence: runtimeEvidence$1(capture, input)
				}]
			})
		});
		runtimeEvidence$1 = (capture, input) => ({
			authority: "passive-cdp-runtime",
			state: "observed",
			confidence: "exact",
			artifact: input.artifactSha256 === undefined ? {
				available: false,
				reason: input.section === "scripts" ? "not-observed" : "not-applicable",
				detail: input.section === "scripts" ? "Script source bytes were not included in this passive capture." : "This runtime entity has no standalone artifact bytes."
			} : {
				available: true,
				artifact_id: `art_${input.artifactSha256}`,
				sha256: input.artifactSha256
			},
			location: {
				available: true,
				value: {
					kind: "runtime",
					capture_sha256: capture.captureSha256,
					target_key: input.targetKey,
					frame_key: input.frameKey,
					script_key: input.scriptKey
				}
			},
			extractor: {
				name: capture.evidence.provider.id,
				version: capture.evidence.provider.version ?? (capture.kind === "browser" ? "2" : "1"),
				operation: capture.evidence.operation,
				executable_sha256: null
			},
			coverage: runtimeSectionCoverage(capture, input.section),
			limitations: ["The entity was observed only within one bounded passive CDP capture.", ...runtimeSectionComplete(capture, input.section) ? [] : [`The runtime ${input.section} inventory was incomplete within this capture.`]],
			evidence_ids: [capture.evidence.evidence_id]
		});
		runtimeEdges = (capture, entities) => {
			const local = entities.filter(({ capture: candidate }) => candidate.evidence.evidence_id === capture.evidence.evidence_id);
			const target = local.find(({ kind }) => kind === "target");
			if (target === undefined) return [];
			const frames = new Map(local.filter(({ kind }) => kind === "frame").map((entity) => [entity.runtimeKey, entity]));
			return local.flatMap((entity) => {
				if (entity === target) return [];
				const parent = (entity.kind === "script" || entity.kind === "worker") && entity.frameKey !== null ? frames.get(entity.frameKey) ?? target : target;
				return [createJavaScriptApplicationEdge({
					source_node_id: parent.node.node_id,
					target_node_id: entity.node.node_id,
					relation: entity.kind === "script" ? "loads" : "contains",
					properties: { basis: "passive-cdp-observation" },
					evidence: runtimeRelationshipEvidence(capture, entity)
				})];
			});
		};
		runtimeRelationshipEvidence = (capture, entity) => ({
			authority: "passive-cdp-runtime",
			state: "observed",
			confidence: "exact",
			artifact: {
				available: false,
				reason: "not-applicable",
				detail: "The relationship is runtime metadata, not standalone bytes."
			},
			location: {
				available: true,
				value: {
					kind: "runtime",
					capture_sha256: capture.captureSha256,
					target_key: capture.inspection.target.target_id,
					frame_key: entity.frameKey,
					script_key: entity.kind === "script" ? entity.runtimeKey : null
				}
			},
			extractor: {
				name: capture.evidence.provider.id,
				version: capture.evidence.provider.version ?? (capture.kind === "browser" ? "2" : "1"),
				operation: capture.evidence.operation,
				executable_sha256: null
			},
			coverage: runtimeSectionCoverage(capture, entity.section),
			limitations: ["The relationship was observed only within one bounded passive CDP capture."],
			evidence_ids: [capture.evidence.evidence_id]
		});
		runtimeSectionComplete = (capture, section) => {
			if (section === "target") return true;
			if (section === "scripts") return capture.scriptsCompleteWithinScope;
			return !capture.inspection.completeness.truncated_sections.includes(section) && !capture.inspection.completeness.unavailable_sections.includes(section);
		};
		runtimeSectionCoverage = (capture, section) => {
			if (runtimeSectionComplete(capture, section)) return {
				status: "complete",
				truncated: false,
				omitted_count: 0,
				limits: []
			};
			const truncated = section !== "target" && capture.inspection.completeness.truncated_sections.includes(section);
			return {
				status: "partial",
				truncated,
				omitted_count: null,
				limits: truncated ? [{
					name: `passive-cdp-${section}-limit`,
					value: runtimeSectionCount(capture, section),
					unit: "items"
				}] : []
			};
		};
		runtimeSectionCount = (capture, section) => {
			switch (section) {
				case "target": return 1;
				case "frames": return capture.inspection.frames.length;
				case "scripts": return capture.inspection.scripts.items.length;
				case "workers": return capture.inspection.workers.length;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRuntimeReconciliation.js
var readRuntimeReconciliationInput, reconcileJavaScriptRuntime;
function init_javascriptRuntimeReconciliation() {
	return (init_javascriptRuntimeReconciliation = __esmMin((() => {
		init_javascriptRuntimeLoadState();
		init_javascriptRuntimeReconciliationGraph();
		init_javascriptRuntimeReconciliationMatching();
		init_javascriptRuntimeReconciliationParsing();
		init_javascriptRuntimeReconciliationCaptureParsing();
		init_javascriptRuntimeReconciliationResult();
		init_javascriptRuntimeReconciliationRuntime();
		init_javascriptRuntimeStaticCandidates();
		init_analysisErrorCore();
		init_result();
		readRuntimeReconciliationInput = (input) => {
			try {
				return ok({
					input,
					layers: parseStaticLayers(input.static_layers, ["static_layers"]),
					captures: parseRuntimeCaptures(input.runtime_observations, ["runtime_observations"])
				});
			} catch (cause) {
				if (cause instanceof AnalysisInputError) return err(cause);
				throw cause;
			}
		};
		reconcileJavaScriptRuntime = (parsed) => {
			const { layers, captures } = parsed;
			const runtime = projectRuntimeCaptures(captures);
			const candidates = collectStaticRuntimeCandidates(layers);
			const matching = reconcileRuntimeEntities({
				entities: runtime.entities,
				candidates,
				layers
			});
			const loadStates = classifyStaticLoadStates(layers, captures, runtime.entities, matching.items, { reconciliationComplete: runtime.omittedEntities === 0 && matching.omittedItems === 0 });
			const graph = buildReconciledApplicationGraph({
				layers,
				captures,
				runtime,
				reconciliationEdges: matching.edges,
				omittedReconciliationItems: matching.omittedItems
			});
			return createJavaScriptRuntimeReconciliationResult({
				layers,
				captures,
				runtime,
				matching,
				loadStates,
				graph: graph.graph,
				omittedGraphItems: graph.omittedGraphItems
			});
		};
	})))();
}

//#endregion
//#region dist/contracts/javascript/javascriptRuntimeReconciliationExample.js
function browserCompleteness() {
	return {
		status: "complete_within_window",
		conditions: ["complete_within_window"],
		policy_filtered_sections: [],
		attach_limited_sections: [],
		truncated_sections: [],
		unavailable_sections: [],
		excluded: [],
		dropped_events: {
			scripts: 0,
			network_requests: 0,
			console_events: 0,
			websocket_connections: 0,
			websocket_frames: 0,
			webmcp_tools: 0,
			timeline_events: 0,
			total: 0
		}
	};
}
var applicationSha256, script, inputPath, scriptPath, completeCoverage, graphEvidence, asset, graph, evidenceContexts, semanticNode, semanticGraph, JAVASCRIPT_APPLICATION_EVIDENCE_EXAMPLE, runtimeEvidence, JAVASCRIPT_RUNTIME_RECONCILIATION_EXAMPLE;
function init_javascriptRuntimeReconciliationExample() {
	return (init_javascriptRuntimeReconciliationExample = __esmMin((() => {
		init_evidence();
		init_javascriptApplicationGraph();
		init_webContentArtifact();
		init_javascriptSemanticGraph();
		init_javascriptSemanticGraphSchemas();
		applicationSha256 = "1".repeat(64);
		script = createWebTextArtifact("export const example = true;\n", "text/javascript");
		inputPath = "/Applications/Example.app/Contents/Resources/app";
		scriptPath = `${inputPath}/renderer.js`;
		completeCoverage = {
			status: "complete",
			truncated: false,
			omitted_count: 0,
			limits: []
		};
		graphEvidence = {
			authority: "artifact-bytes",
			state: "observed",
			confidence: "exact",
			artifact: {
				available: true,
				artifact_id: `art_${script.sha256}`,
				sha256: script.sha256
			},
			location: {
				available: true,
				value: {
					kind: "artifact-path",
					path: "renderer.js"
				}
			},
			extractor: {
				name: "rea-javascript-application",
				version: "1",
				operation: "inventory-relevant-file",
				executable_sha256: null
			},
			coverage: completeCoverage,
			limitations: [],
			evidence_ids: []
		};
		asset = createJavaScriptApplicationNode({
			kind: "javascript-asset",
			identity: {
				strategy: "content-digest",
				stability: "global-exact",
				sha256: script.sha256
			},
			observations: [{
				label: "renderer.js",
				properties: {
					path: "renderer.js",
					bytes: script.bytes
				},
				evidence: graphEvidence
			}]
		});
		graph = createJavaScriptApplicationGraph({
			schema: "JavaScriptApplicationGraph",
			root_node_ids: [asset.node_id],
			nodes: [asset],
			edges: [],
			coverage: completeCoverage,
			limitations: []
		});
		evidenceContexts = new JavaScriptSemanticEvidenceContextRegistry();
		semanticNode = createJavaScriptSemanticGraphNode({
			kind: "module",
			identity: {
				artifact_sha256: applicationSha256,
				module_path: "renderer.js",
				source_range: null,
				role_key: "example-module"
			},
			function_node_id: null,
			application_node_ids: [asset.node_id],
			label: "renderer.js",
			properties: {},
			evidence: graphEvidence
		}, evidenceContexts);
		semanticGraph = createJavaScriptSemanticGraph({
			schema: "JavaScriptSemanticRelationGraph",
			root_artifact_sha256: applicationSha256,
			application_graph_id: graph.graph_id,
			root_node_ids: [semanticNode.node_id],
			evidence_contexts: evidenceContexts.contexts,
			nodes: [semanticNode],
			relations: [],
			fingerprints: [],
			unknowns: [],
			coverage: {
				status: "unknown",
				truncated: false,
				omitted_nodes: 0,
				omitted_relations: 0,
				limits: [],
				families: JAVASCRIPT_SEMANTIC_RELATION_FAMILIES.map((family) => ({
					family,
					status: "unknown",
					retained_relations: 0,
					omitted_relations: 0,
					unknown_ids: []
				}))
			},
			limitations: ["Semantic relations are unavailable in this minimal example."]
		});
		JAVASCRIPT_APPLICATION_EVIDENCE_EXAMPLE = createEvidence({
			path: inputPath,
			sha256: applicationSha256,
			format: "directory"
		}, {
			id: "rea-javascript-application",
			name: "REA JavaScript application analyzer",
			version: "1"
		}, {
			predicateType: "rea.javascript-application-analysis",
			operation: "analyze_javascript_application",
			parameters: {},
			result: {
				input_path: inputPath,
				format: "directory",
				root_artifact_sha256: applicationSha256,
				inventory_manifest_id: `agm_${"2".repeat(64)}`,
				inventory_graph_sha256: "3".repeat(64),
				integrity_contradictions: [],
				graph,
				semantic_graph: semanticGraph,
				summary: {
					browser_windows: 0,
					explicit_web_preferences: 0,
					preload_entrypoints: 0,
					context_bridge_apis: 0,
					exposed_api_members: 0,
					ipc: {
						operations: 0,
						literal_channels: 0,
						dynamic_channel_operations: 0,
						renderer_transmissions: 0,
						renderer_listeners: 0,
						main_handlers: 0,
						paired_renderer_transmissions: 0,
						ambiguous_renderer_transmissions: 0,
						unpaired_literal_renderer_transmissions: 0
					},
					sender_validation_observations: 0,
					utility_processes: 0,
					resolved_utility_entrypoints: 0,
					native_addon_bindings: 0,
					resolved_native_addon_bindings: 0
				},
				statistics: {
					relevant_files: 1,
					nested_asar_containers: 0,
					text_bytes_read: script.bytes,
					invalid_utf8_files: 0,
					parsed_javascript_files: 1,
					skipped_javascript_files: 0,
					visited_ast_nodes: 7,
					findings: 1,
					modules: 0,
					parse_failures: 0
				},
				limitations: []
			},
			confidence: "derived",
			authority: "shipped-artifact"
		});
		runtimeEvidence = createEvidence(undefined, {
			id: "rea-cdp-electron",
			name: "REA Electron file-page CDP observation provider",
			version: "1"
		}, {
			predicateType: "rea.electron-page-inspection",
			operation: "inspect_electron_page",
			parameters: {
				cdp_endpoint: "http://127.0.0.1:9223",
				target_id: "example-target",
				include_script_sources: true
			},
			result: {
				browser: {
					product: "Electron/example",
					protocol_version: "1.3",
					revision: "example",
					user_agent: "Electron example",
					js_version: "1"
				},
				target: {
					target_id: "example-target",
					type: "page",
					title: "Example",
					file_path: `${inputPath}/index.html`,
					attached: false
				},
				capture_window: {
					started_at: "2026-07-15T00:00:00.000Z",
					ended_at: "2026-07-15T00:00:00.100Z",
					observation_ms: 100
				},
				completeness: browserCompleteness(),
				frames: [],
				dom: {
					total_nodes: 0,
					nodes: []
				},
				scripts: {
					total: 1,
					items: [{
						script_key: `electron_script_${"4".repeat(64)}`,
						frame_id: null,
						file_path: scriptPath,
						cdp_hash: "example",
						length: script.bytes,
						is_module: true,
						language: "JavaScript",
						source: {
							included: true,
							artifact: script
						}
					}]
				},
				resources: [],
				workers: [],
				limitations: ["Example passive capture."]
			},
			confidence: "observed",
			authority: "external-service"
		});
		JAVASCRIPT_RUNTIME_RECONCILIATION_EXAMPLE = {
			static_layers: [{ analysis: JAVASCRIPT_APPLICATION_EVIDENCE_EXAMPLE }],
			runtime_observations: [runtimeEvidence]
		};
	})))();
}

//#endregion
//#region dist/contracts/javascript/javascriptApplicationWorkflowExamples.js
var reconciliationInput, reconciliation, reconciliationEvidence, TRACE_SEED, JAVASCRIPT_FEATURE_TRACE_EXAMPLE, JAVASCRIPT_APPLICATION_VERSION_COMPARISON_EXAMPLE, SOURCE_TO_BUNDLE_COMPARISON_EXAMPLE;
function init_javascriptApplicationWorkflowExamples() {
	return (init_javascriptApplicationWorkflowExamples = __esmMin((() => {
		init_evidence();
		init_javascriptRuntimeReconciliation();
		init_javascriptRuntimeReconciliationExample();
		init_referenceSourceGraph();
		init_javascriptRuntimeReconciliationSchemas();
		reconciliationInput = readRuntimeReconciliationInput(reconcileJavaScriptRuntimeInputSchema.parse(JAVASCRIPT_RUNTIME_RECONCILIATION_EXAMPLE));
		if (!reconciliationInput.ok) throw new Error("The JavaScript runtime reconciliation contract example is invalid", { cause: reconciliationInput.error });
		reconciliation = reconcileJavaScriptRuntime(reconciliationInput.value);
		reconciliationEvidence = createEvidence(undefined, {
			id: "rea-javascript-runtime-reconciliation",
			name: "REA JavaScript runtime reconciliation",
			version: "1"
		}, {
			predicateType: "rea.javascript-runtime-reconciliation",
			operation: "reconcile_javascript_runtime",
			parameters: {
				static_layers: JAVASCRIPT_RUNTIME_RECONCILIATION_EXAMPLE.static_layers.map(({ analysis }) => ({
					role: "application",
					evidence_id: analysis.evidence_id,
					runtime_mappings: []
				})),
				runtime_evidence_ids: JAVASCRIPT_RUNTIME_RECONCILIATION_EXAMPLE.runtime_observations.map(({ evidence_id: id }) => id)
			},
			result: reconciliation,
			confidence: "inferred",
			authority: "analyst-inference",
			limitations: reconciliation.limitations,
			evidenceLinks: reconciliation.evidence_links
		});
		TRACE_SEED = {
			kind: "module",
			value: "renderer.js",
			match: "exact",
			case_sensitive: false
		};
		JAVASCRIPT_FEATURE_TRACE_EXAMPLE = {
			application: JAVASCRIPT_APPLICATION_EVIDENCE_EXAMPLE,
			seed: TRACE_SEED,
			direction: "both"
		};
		JAVASCRIPT_APPLICATION_VERSION_COMPARISON_EXAMPLE = {
			left: JAVASCRIPT_APPLICATION_EVIDENCE_EXAMPLE,
			right: reconciliationEvidence
		};
		SOURCE_TO_BUNDLE_COMPARISON_EXAMPLE = {
			reference: createHistoricalSourceGraph({
				schema: "HistoricalSourceGraph",
				authority: "historical-reference",
				root_alias: "$REFERENCE_ROOT",
				inventory_state: "complete",
				entries: [{
					path: "src",
					kind: "directory",
					classifications: ["source"],
					tree_state: "enumerated",
					limitations: []
				}, {
					path: "src/main.ts",
					kind: "file",
					sha256: "2".repeat(64),
					size: 128,
					language: "TypeScript",
					classifications: ["source"],
					content_state: "hashed",
					limitations: []
				}],
				relationships: [],
				parse_failures: [],
				exclusions: [],
				languages: ["TypeScript"],
				manifests: [],
				vcs: {
					kind: "none",
					head: null,
					dirty: null
				},
				provenance: {
					importer: "rea",
					importer_version: "1",
					caller: "contract-example"
				},
				limitations: []
			}),
			application: JAVASCRIPT_APPLICATION_EVIDENCE_EXAMPLE
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticIr.js
var failedJavaScriptSemanticIr;
function init_javascriptSemanticIr() {
	return (init_javascriptSemanticIr = __esmMin((() => {
		failedJavaScriptSemanticIr = () => ({
			schema: "JavaScriptSemanticIR",
			scopes: [],
			bindings: [],
			callables: [],
			references: [],
			moduleLinks: [],
			callSites: [],
			argumentFlows: [],
			callReturnFlows: [],
			callResultFlows: [],
			closureCaptures: [],
			promiseOperations: [],
			eventOperations: [],
			timerOperations: [],
			childProcessSpawns: [],
			childProcessInteractions: [],
			configurationOperations: [],
			requestOperations: [],
			boundaryOperations: [],
			resourceOperations: [],
			assignmentFlows: [],
			expressionFlows: [],
			initializerFlows: [],
			literalReturns: [],
			expressionFlowsTruncated: false,
			objectOperations: [],
			functionFingerprints: [],
			frontiers: [],
			coverage: {
				status: "failed",
				omittedCount: null
			},
			limitations: ["JavaScript parsing failed; no semantic absence claim is available.", "No JavaScript was executed."]
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBootstrap.js
var javascriptBootstrapAt, dispatchedTableBinding, bindingId;
function init_javascriptBootstrap() {
	return (init_javascriptBootstrap = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticState();
		javascriptBootstrapAt = (call, state) => {
			if (!t.isFunctionExpression(call.callee) && !t.isArrowFunctionExpression(call.callee) || !t.isBlockStatement(call.callee.body) || runtimeFunctionParameters(call.callee).length !== 0 || call.arguments.length !== 0) return undefined;
			const body = call.callee.body;
			const tables = new Map();
			for (const statement of body.body) {
				if (!t.isVariableDeclaration(statement)) continue;
				for (const declaration of statement.declarations) {
					if (t.isIdentifier(declaration.id) && t.isObjectExpression(declaration.init) && declaration.init.properties.length > 0 && declaration.init.properties.every((property) => moduleFactory(property) !== undefined)) {
						const binding = resolveSemanticBindingState(state, declaration.id, declaration.id.name);
						if (binding !== undefined && semanticStableInitializer(binding, state)?.node === declaration.init) tables.set(binding.bindingId, declaration.init);
					}
				}
			}
			if (tables.size === 0) return undefined;
			for (const loader of body.body) {
				if (!t.isFunctionDeclaration(loader) || loader.id === null || loader.id === undefined || runtimeFunctionParameters(loader).length !== 1) continue;
				const parameter = runtimeFunctionParameters(loader)[0];
				if (!t.isIdentifier(parameter)) continue;
				const loaderName = loader.id.name;
				const loaderBindingId = bindingId(state, loader.id);
				const parameterBindingId = bindingId(state, parameter);
				if (loaderBindingId === undefined || parameterBindingId === undefined) continue;
				let tableBindingId;
				traverseJavaScriptAst(loader.body, { enter: (node, _parent, ancestors) => {
					if (!t.isCallExpression(node) || ancestors().some((node) => t.isFunction(node))) return;
					const candidate = dispatchedTableBinding(node, loaderBindingId, parameterBindingId, state);
					if (candidate !== undefined && tables.has(candidate)) tableBindingId = candidate;
				} });
				const table = tableBindingId === undefined ? undefined : tables.get(tableBindingId);
				if (table !== undefined && tableBindingId !== undefined) return {
					body,
					table,
					loaderName,
					loaderBindingId,
					tableBindingId
				};
			}
			return undefined;
		};
		dispatchedTableBinding = (call, loaderBindingId, keyBindingId, state) => {
			const member = call.callee;
			const viaCall = t.isMemberExpression(member) && semanticStaticPropertyKey(member.property, member.computed) === "call";
			const dispatch = viaCall && t.isMemberExpression(member) ? member.object : member;
			if (!t.isMemberExpression(dispatch) || !dispatch.computed || !t.isIdentifier(dispatch.object) || !t.isIdentifier(dispatch.property) || bindingId(state, dispatch.property) !== keyBindingId) return undefined;
			const args = viaCall ? call.arguments.slice(1) : call.arguments;
			const [module, exports, require] = args;
			if (args.length !== 3 || !t.isIdentifier(module) || bindingId(state, module) === undefined || !t.isMemberExpression(exports) || !t.isIdentifier(exports.object) || bindingId(state, exports.object) !== bindingId(state, module) || semanticStaticPropertyKey(exports.property, exports.computed) !== "exports" || !t.isIdentifier(require) || bindingId(state, require) !== loaderBindingId) return undefined;
			if (viaCall && (!t.isNode(call.arguments[0]) || !t.isNodesEquivalent(call.arguments[0], exports))) return undefined;
			return bindingId(state, dispatch.object);
		};
		bindingId = (state, identifier) => resolveSemanticBindingState(state, identifier, identifier.name)?.bindingId;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBundlerFactoryRoles.js
var roleOrder, javascriptBundlerFactoryRoles, moduleExportsAliases, boundLater, withoutUnusedFactoryDefaults;
function init_javascriptBundlerFactoryRoles() {
	return (init_javascriptBundlerFactoryRoles = __esmMin((() => {
		init_javascriptAstValues();
		roleOrder = (runtime) => runtime === "esbuild-commonjs" ? ["exports", "module"] : runtime.startsWith("esbuild-") ? [] : [
			"module",
			"exports",
			"loader"
		];
		javascriptBundlerFactoryRoles = (factory, runtime) => {
			const parameters = runtimeFunctionParameters(factory);
			const roles = {
				module: undefined,
				exports: [],
				loader: undefined
			};
			const unusedDefaults = new Set();
			let exact = true;
			const bindingIdentifier = (node) => {
				if (t.isIdentifier(node)) return node;
				if (t.isAssignmentPattern(node) && t.isIdentifier(node.left)) {
					unusedDefaults.add(node.right);
					return node.left;
				}
				return undefined;
			};
			for (const [index, role] of roleOrder(runtime).entries()) {
				const parameter = parameters[index];
				if (parameter === undefined) break;
				if (t.isRestElement(parameter)) {
					exact = false;
					break;
				}
				const pattern = t.isAssignmentPattern(parameter) ? parameter.left : parameter;
				if (t.isAssignmentPattern(parameter)) unusedDefaults.add(parameter.right);
				if (t.isIdentifier(pattern) && (role !== "loader" || pattern === parameter)) {
					if (boundLater(parameters, index, pattern.name)) continue;
					if (role === "exports") roles.exports.push(pattern);
					else roles[role] = pattern;
					continue;
				}
				if (role === "module" && t.isObjectPattern(pattern)) {
					if (!moduleExportsAliases(pattern, bindingIdentifier, roles.exports)) exact = false;
					continue;
				}
				exact = false;
			}
			return {
				...roles,
				unusedDefaults,
				exact
			};
		};
		moduleExportsAliases = (pattern, bindingIdentifier, output) => {
			for (const property of pattern.properties) {
				if (t.isRestElement(property)) return false;
				const key = semanticStaticPropertyKey(property.key, property.computed);
				if (key === null) return false;
				if (key !== "exports") continue;
				const alias = bindingIdentifier(property.value);
				if (alias === undefined) return false;
				output.push(alias);
			}
			return true;
		};
		boundLater = (parameters, index, name) => parameters.slice(index + 1).some((parameter) => Object.hasOwn(t.getBindingIdentifiers(parameter), name));
		withoutUnusedFactoryDefaults = (binding, roles) => {
			const unused = ({ node, assignment }) => assignment !== true && roles.unusedDefaults.has(node);
			return binding.referenceInitializers.some(unused) ? {
				...binding,
				referenceInitializers: binding.referenceInitializers.filter((initializer) => !unused(initializer))
			} : binding;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBootstrapIntegrity.js
var proveJavaScriptBootstrapIntegrity, loaderShape, completesNormally, tableDispatch, moduleCache, startsEmpty, isPlainObject, runsUnconditionally, moduleObjectContained, moduleUse, withCacheReads, returnsModuleExports, sideEffectBeforeReturn, keyedSlot, referencesAreContained, unreadRuntimeDefinitions, containedUse, isRuntimeExposure, exposedTableUse, exposedSlotWrite, bindingOf;
function init_javascriptBootstrapIntegrity() {
	return (init_javascriptBootstrapIntegrity = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticProjection();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticValues();
		proveJavaScriptBootstrapIntegrity = (call, bootstrap, loaderIds, state) => {
			if (bootstrap.table.properties.some((property) => t.isSpreadElement(property) ? true : semanticStaticPropertyKey(property.key, property.computed) === null)) return undefined;
			const loader = bootstrap.body.body.find((statement) => t.isFunctionDeclaration(statement) && statement.id !== null && statement.id !== undefined && bindingOf(state, statement.id) === bootstrap.loaderBindingId);
			const shape = loader === undefined ? undefined : loaderShape(loader, bootstrap.tableBindingId, state);
			if (shape === undefined) return undefined;
			return referencesAreContained(call, {
				bootstrap,
				shape,
				loaderIds
			}, state);
		};
		loaderShape = (loader, tableId, state) => {
			const [parameter] = loader.params;
			const parameterId = t.isIdentifier(parameter) ? bindingOf(state, parameter) : undefined;
			if (parameterId === undefined || state.bindingsById.get(parameterId)?.definitions.length !== 1 || loader.async || loader.generator || completesNormally(loader.body)) return undefined;
			const dispatches = new Set();
			const calls = [];
			const modules = new Set();
			const returns = [];
			traverseJavaScriptValueAst(loader.body, state.erasedSyntaxNodes, {
				skip: (node) => t.isFunction(node),
				enter: (node) => {
					if (t.isReturnStatement(node)) returns.push(node.argument);
					if (!t.isCallExpression(node)) return;
					const dispatch = tableDispatch(node, tableId, parameterId, state);
					if (dispatch === undefined) return;
					dispatches.add(dispatch.table);
					calls.push(node);
					if (dispatch.moduleId !== undefined) modules.add(dispatch.moduleId);
				}
			});
			const [moduleId] = modules;
			const [dispatch] = calls;
			if (calls.length !== 1 || dispatch === undefined || modules.size !== 1 || moduleId === undefined || !runsUnconditionally(dispatch, loader, state)) return undefined;
			const cache = moduleCache(moduleId, parameterId, state);
			if (cache === null || !moduleObjectContained(loader, moduleId, dispatch, state)) return undefined;
			const shape = {
				parameterId,
				dispatch,
				dispatches,
				moduleId,
				cacheId: cache?.cacheId,
				cacheSites: new Set(cache === undefined ? [] : [cache.site])
			};
			return returns.every((argument) => returnsModuleExports(argument, shape, state)) ? withCacheReads(loader, shape, state) : undefined;
		};
		completesNormally = (statement) => {
			if (t.isReturnStatement(statement) || t.isThrowStatement(statement)) return false;
			if (t.isBlockStatement(statement)) return statement.body.every(completesNormally);
			if (t.isIfStatement(statement)) return statement.alternate === null || statement.alternate === undefined || completesNormally(statement.consequent) || completesNormally(statement.alternate);
			if (t.isTryStatement(statement)) return (statement.finalizer === null || statement.finalizer === undefined || completesNormally(statement.finalizer)) && (completesNormally(statement.block) || statement.handler !== null && statement.handler !== undefined && completesNormally(statement.handler.body));
			return true;
		};
		tableDispatch = (call, tableId, parameterId, state) => {
			const viaCall = t.isMemberExpression(call.callee) && semanticStaticPropertyKey(call.callee.property, call.callee.computed) === "call";
			const slot = viaCall && t.isMemberExpression(call.callee) ? call.callee.object : call.callee;
			if (!t.isMemberExpression(slot) || !slot.computed || !t.isIdentifier(slot.object) || !t.isIdentifier(slot.property) || bindingOf(state, slot.object) !== tableId || bindingOf(state, slot.property) !== parameterId) return undefined;
			const module = call.arguments[viaCall ? 1 : 0];
			const moduleId = t.isIdentifier(module) ? bindingOf(state, module) : undefined;
			return moduleId === undefined ? { table: slot.object } : {
				table: slot.object,
				moduleId
			};
		};
		moduleCache = (moduleId, parameterId, state) => {
			const binding = state.bindingsById.get(moduleId);
			const initializer = semanticStableInitializer(binding, state);
			if (binding?.definitions.length !== 1 || initializer === undefined || initializer.projection.length !== 0) return null;
			const value = initializer.node;
			if (isPlainObject(value)) return undefined;
			if (!t.isAssignmentExpression(value, { operator: "=" }) || !isPlainObject(value.right)) return null;
			const cacheId = keyedSlot(value.left, parameterId, state);
			return cacheId !== undefined && startsEmpty(cacheId, state) ? {
				cacheId,
				site: value.left
			} : null;
		};
		startsEmpty = (cacheId, state) => {
			const binding = state.bindingsById.get(cacheId);
			const initializer = semanticStableInitializer(binding, state);
			return binding?.definitions.length === 1 && initializer?.projection.length === 0 && t.isObjectExpression(initializer.node) && initializer.node.properties.length === 0;
		};
		isPlainObject = (node) => t.isObjectExpression(node) && node.properties.every((property) => t.isObjectProperty(property) && !property.computed && semanticStaticPropertyKey(property.key, false) !== "__proto__");
		runsUnconditionally = (dispatch, loader, state) => {
			let child = dispatch;
			let parent = state.parentsByNode.get(child);
			while (parent !== undefined && child !== loader.body) {
				const ordered = t.isSequenceExpression(parent) || t.isExpressionStatement(parent) || t.isReturnStatement(parent) || t.isBlockStatement(parent) || t.isMemberExpression(parent) && parent.object === child || t.isCallExpression(parent) && parent.callee === child || t.isTryStatement(parent) && parent.block === child;
				if (!ordered) return false;
				child = parent;
				parent = state.parentsByNode.get(parent);
			}
			return child === loader.body;
		};
		moduleObjectContained = (loader, moduleId, dispatch, state) => {
			let contained = true;
			traverseJavaScriptValueAst(loader.body, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
				if (!contained || !t.isIdentifier(node) || parent === null) return;
				const ancestors = readAncestors();
				if (semanticIdentifierRole(node, parent, () => ancestors) === null) return;
				if (bindingOf(state, node) !== moduleId) return;
				contained = !ancestors.some((ancestor) => t.isFunction(ancestor)) && moduleUse(node, [parent, ancestors.at(-2)], dispatch);
			} });
			return contained;
		};
		moduleUse = (node, [parent, grandparent], dispatch) => {
			if (parent === dispatch) return dispatch.arguments.includes(node);
			if (!t.isMemberExpression(parent) || parent.object !== node) return false;
			const key = semanticStaticPropertyKey(parent.property, parent.computed);
			const written = t.isAssignmentExpression(grandparent) && grandparent.left === parent || t.isUpdateExpression(grandparent) || t.isUnaryExpression(grandparent, { operator: "delete" });
			if (written) return key !== null && key !== "exports";
			if (key !== "exports") return false;
			return grandparent === dispatch || (parent.start ?? -1) > (dispatch.end ?? Number.POSITIVE_INFINITY);
		};
		withCacheReads = (loader, shape, state) => {
			if (shape.cacheId === undefined) return shape;
			const sites = new Set(shape.cacheSites);
			let contained = true;
			traverseJavaScriptValueAst(loader.body, state.erasedSyntaxNodes, {
				skip: (node) => t.isFunction(node),
				enter: (node, parent) => {
					if (!t.isMemberExpression(node) || keyedSlot(node, shape.parameterId, state) !== shape.cacheId) return;
					const read = t.isVariableDeclarator(parent) && parent.init === node;
					const deleted = t.isUnaryExpression(parent, { operator: "delete" });
					if (read || deleted || sites.has(node)) sites.add(node);
					else contained = false;
				}
			});
			return contained ? {
				...shape,
				cacheSites: sites
			} : undefined;
		};
		returnsModuleExports = (argument, shape, state) => {
			const value = t.isSequenceExpression(argument) ? argument.expressions.at(-1) : argument;
			const before = t.isSequenceExpression(argument) ? argument.expressions.slice(0, -1) : [];
			if (!before.every((expression) => sideEffectBeforeReturn(expression, shape, state))) return false;
			if (!t.isMemberExpression(value) || !t.isIdentifier(value.object) || semanticStaticPropertyKey(value.property, value.computed) !== "exports") return false;
			const id = bindingOf(state, value.object);
			if (id === shape.moduleId) return true;
			if (id === undefined || shape.cacheId === undefined) return false;
			const binding = state.bindingsById.get(id);
			const initializer = semanticStableInitializer(binding, state);
			return binding?.definitions.length === 1 && initializer?.projection.length === 0 && keyedSlot(initializer.node, shape.parameterId, state) === shape.cacheId;
		};
		sideEffectBeforeReturn = (expression, shape, state) => {
			if (expression === shape.dispatch) return true;
			if (!t.isAssignmentExpression(expression) || !t.isMemberExpression(expression.left) || !t.isIdentifier(expression.left.object) || bindingOf(state, expression.left.object) !== shape.moduleId) return false;
			const key = semanticStaticPropertyKey(expression.left.property, expression.left.computed);
			return key !== null && key !== "exports";
		};
		keyedSlot = (node, parameterId, state) => t.isMemberExpression(node) && node.computed && t.isIdentifier(node.object) && t.isIdentifier(node.property) && bindingOf(state, node.property) === parameterId ? bindingOf(state, node.object) : undefined;
		referencesAreContained = (call, { bootstrap, shape, loaderIds }, state) => {
			const tracked = new Map([
				[bootstrap.tableBindingId, "table"],
				...shape.cacheId === undefined ? [] : [[shape.cacheId, "cache"]],
				...[...loaderIds].map((id) => [id, "loader"])
			]);
			const names = new Set([...tracked.keys()].flatMap((id) => state.bindingsById.get(id)?.name ?? []));
			const replacedKeys = new Set();
			const unreadDefinitions = unreadRuntimeDefinitions(call, shape, loaderIds, state);
			let contained = true;
			traverseJavaScriptValueAst(call, state.erasedSyntaxNodes, {
				skip: () => !contained,
				enter: (node, parent, readAncestors) => {
					if (!t.isIdentifier(node) || !names.has(node.name) || parent === null) return;
					const ancestors = readAncestors();
					if (semanticIdentifierRole(node, parent, () => ancestors) === null) return;
					const id = bindingOf(state, node);
					const role = id === undefined ? undefined : tracked.get(id);
					if (role === undefined) return;
					const use = {
						node,
						parent,
						ancestors,
						shape,
						loaderIds,
						state
					};
					if (role !== "loader") contained = containedUse(role, use);
					else if (exposedTableUse(use) === "escaped") contained = false;
					else {
						const activation = [...ancestors].reverse().find((ancestor) => t.isFunction(ancestor));
						contained = activation !== undefined && unreadDefinitions.has(activation) || exposedSlotWrite(use, replacedKeys);
					}
				}
			});
			return contained ? { replacedKeys } : undefined;
		};
		unreadRuntimeDefinitions = (call, shape, loaderIds, state) => {
			const definitions = new Map();
			const readKeys = new Set();
			let confined = true;
			traverseJavaScriptValueAst(call, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
				if (t.isThisExpression(node)) confined = false;
				if (!t.isIdentifier(node) || parent === null) return;
				const ancestors = readAncestors();
				if (semanticIdentifierRole(node, parent, () => ancestors) === null || !loaderIds.has(bindingOf(state, node) ?? "")) return;
				if (t.isCallExpression(parent) && (parent.callee === node || parent === shape.dispatch && parent.arguments.at(-1) === node)) return;
				if (!t.isMemberExpression(parent) || parent.object !== node) {
					confined = false;
					return;
				}
				const key = semanticStaticPropertyKey(parent.property, parent.computed);
				if (key === null) {
					confined = false;
					return;
				}
				const assignment = ancestors.at(-2);
				if (t.isAssignmentExpression(assignment, { operator: "=" }) && assignment.left === parent) {
					if (key !== "m" && key !== "c" && t.isFunction(assignment.right) && t.isExpressionStatement(ancestors.at(-3))) definitions.set(assignment.right, key);
					return;
				}
				readKeys.add(key);
			} });
			return new Set(confined ? [...definitions].filter(([, key]) => !readKeys.has(key)).map(([node]) => node) : []);
		};
		containedUse = (role, use) => {
			if (role === "table" && use.shape.dispatches.has(use.node)) return true;
			if (role === "cache" && use.shape.cacheSites.has(use.parent)) return true;
			return isRuntimeExposure(use, role === "table" ? "m" : "c");
		};
		isRuntimeExposure = (use, key) => {
			const { parent, node, loaderIds, state } = use;
			return t.isAssignmentExpression(parent, { operator: "=" }) && parent.right === node && t.isMemberExpression(parent.left) && t.isIdentifier(parent.left.object) && semanticStaticPropertyKey(parent.left.property, parent.left.computed) === key && loaderIds.has(bindingOf(state, parent.left.object) ?? "");
		};
		exposedTableUse = (use) => {
			const { parent, ancestors } = use;
			if (!t.isMemberExpression(parent) || parent.object !== use.node || !["m", "c"].includes(semanticStaticPropertyKey(parent.property, parent.computed) ?? "")) return "other";
			const outer = ancestors.at(-2);
			const assigned = t.isAssignmentExpression(outer, { operator: "=" }) && outer.left === parent;
			const indexed = t.isMemberExpression(outer) && outer.object === parent && outer.computed;
			if (assigned) return "contained";
			if (!indexed) return "escaped";
			const member = ancestors.at(-3);
			const target = ancestors.at(-4);
			const entryWritten = t.isMemberExpression(member) && member.object === outer && (t.isAssignmentExpression(target) && target.left === member || t.isUpdateExpression(target) || t.isUnaryExpression(target, { operator: "delete" }));
			return entryWritten ? "escaped" : "contained";
		};
		exposedSlotWrite = (use, replacedKeys) => {
			const { parent, ancestors, state } = use;
			const slot = ancestors.at(-2);
			const write = ancestors.at(-3);
			if (!t.isMemberExpression(parent) || parent.object !== use.node || !["m", "c"].includes(semanticStaticPropertyKey(parent.property, parent.computed) ?? "") || !t.isMemberExpression(slot) || slot.object !== parent || !(t.isAssignmentExpression(write) && write.left === slot || t.isUnaryExpression(write, { operator: "delete" }) || t.isUpdateExpression(write))) return true;
			if (!slot.computed) {
				const key = semanticStaticPropertyKey(slot.property, false);
				if (key === null) return false;
				replacedKeys.add(key);
				return true;
			}
			const key = evaluateSemanticExpression(slot.property, state);
			if (key.status !== "literal" || typeof key.value !== "string" && typeof key.value !== "number") return false;
			replacedKeys.add(String(key.value));
			return true;
		};
		bindingOf = (state, identifier) => resolveSemanticBindingState(state, identifier, identifier.name)?.bindingId;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBundledRequireOrigin.js
var BOOTSTRAP_RUNTIME, proofs, semanticBundledRequireOrigin, canonicalWebpackInteropBindings, isCanonicalGetter, isInstalledBeforeEntryDispatch, bootstrapProofForLoaderCall, sameBinding, getterReturnsDefault, getterReturnsModule, bootstrapExternals, proveBootstrapExternals, externalSpecifier, singleDefinition;
function init_javascriptBundledRequireOrigin() {
	return (init_javascriptBundledRequireOrigin = __esmMin((() => {
		init_javascriptBootstrap();
		init_javascriptBundlerFactoryRoles();
		init_javascriptBootstrapIntegrity();
		init_javascriptAstValues();
		init_javascriptElectronMemberWrites();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticResourceLimits();
		init_javascriptModuleInterop();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticState();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticTraversal();
		BOOTSTRAP_RUNTIME = "webpack-bootstrap";
		proofs = new WeakMap();
		semanticBundledRequireOrigin = (node, state) => {
			const chain = semanticMemberChain(node);
			const current = chain?.root;
			if (chain?.members.length === 0 && t.isCallExpression(current) && t.isMemberExpression(current.callee) && semanticStaticPropertyKey(current.callee.property, current.callee.computed) === "n" && t.isIdentifier(current.callee.object) && current.arguments.length === 1) {
				const nested = semanticBundledRequireOrigin(current.arguments[0], state);
				const loaderBinding = resolveSemanticBindingState(state, current.callee.object, current.callee.object.name);
				const proof = nested === undefined || loaderBinding === undefined ? undefined : bootstrapProofForLoaderCall(nested.call, loaderBinding.bindingId, state);
				const nestedCallee = nested?.call.callee;
				const loaderBindingId = loaderBinding?.bindingId;
				if (nested !== undefined && nested.origin.importedPath.length === 0 && t.isIdentifier(nestedCallee) && loaderBindingId !== undefined && loaderBindingId === resolveSemanticBindingState(state, nestedCallee, nestedCallee.name)?.bindingId && proof?.loaderBindingIds.has(loaderBindingId) === true && proof.interopGetterBindingIds.has(loaderBindingId)) return nested;
			}
			if (chain === undefined || !t.isCallExpression(current) || !t.isIdentifier(current.callee) || current.arguments.length !== 1) return undefined;
			const key = argumentValue(current.arguments[0]);
			if (key === undefined) return undefined;
			const loader = current.callee;
			if (semanticResolutionBlocked(state, loader, loader.name)) return undefined;
			const binding = resolveSemanticBindingState(state, loader, loader.name);
			if (binding === undefined || binding.definitions.length !== 1 || binding.definitions[0]?.kind === "assignment") return undefined;
			for (let ancestor = state.parentsByNode.get(current); ancestor !== undefined; ancestor = state.parentsByNode.get(ancestor)) {
				if (!t.isCallExpression(ancestor)) continue;
				const proof = bootstrapExternals(ancestor, state);
				if (proof === null || !proof.loaderBindingIds.has(binding.bindingId)) continue;
				const specifier = proof.externals.get(key);
				return typeof specifier === "string" ? {
					origin: {
						specifier,
						importedPath: chain.members,
						resolutionMode: "require"
					},
					call: current
				} : undefined;
			}
			return undefined;
		};
		canonicalWebpackInteropBindings = (loaderBindingIds, bootstrapBody, state) => {
			const writes = new Set();
			const loaderMayOwnReference = (root) => {
				const pending = [root];
				const seen = new Set();
				while (pending.length > 0) {
					const reference = pending.pop();
					if (reference === undefined || seen.has(reference)) continue;
					seen.add(reference);
					if (seen.size > 512) {
						state.valueResourceLimits.add("alias-selections");
						return true;
					}
					const node = unwrapJavaScriptExpression(reference).node;
					if (!t.isIdentifier(node)) continue;
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined) continue;
					if (loaderBindingIds.has(binding.bindingId)) return true;
					const selected = semanticBindingAtRead(binding, node, state.parentsByNode).binding;
					for (const source of [...selected.initializers, ...selected.referenceInitializers]) if (source.projection.length === 0) pending.push(source.node);
				}
				return false;
			};
			const interop = createSemanticModuleInterop(state);
			completeSemanticSteps(collectJavaScriptIdentityWritesSteps(state.program, state.erasedSyntaxNodes, (root, kind) => {
				return kind === "member" && loaderMayOwnReference(root) ? [["loader"]] : [];
			}, interop.intrinsicInvocation, interop.staticString, interop.isFreshObject, (node, path) => {
				if (path.length < 2 || path[1] === "n" || path[1] === null) writes.add(node);
			}));
			const proven = new Set();
			const [write] = writes;
			if (writes.size === 1 && t.isAssignmentExpression(write) && isInstalledBeforeEntryDispatch(write, bootstrapBody, loaderBindingIds, state) && isCanonicalGetter(write, state)) for (const bindingId of loaderBindingIds) proven.add(bindingId);
			return proven;
		};
		isCanonicalGetter = (write, state) => {
			if (!t.isArrowFunctionExpression(write.right) || write.right.params.length !== 1 || !t.isIdentifier(write.right.params[0])) return false;
			const parameter = write.right.params[0];
			const parameterBinding = resolveSemanticBindingState(state, parameter, parameter.name);
			const body = write.right.body;
			return parameterBinding !== undefined && t.isConditionalExpression(body) && t.isLogicalExpression(body.test, { operator: "&&" }) && sameBinding(body.test.left, parameterBinding.bindingId, state) && t.isMemberExpression(body.test.right) && semanticStaticPropertyKey(body.test.right.property, body.test.right.computed) === "__esModule" && sameBinding(body.test.right.object, parameterBinding.bindingId, state) && getterReturnsDefault(body.consequent, parameterBinding.bindingId, state) && getterReturnsModule(body.alternate, parameterBinding.bindingId, state);
		};
		isInstalledBeforeEntryDispatch = (write, body, loaderBindingIds, state) => {
			const statement = state.parentsByNode.get(write);
			if (!t.isExpressionStatement(statement)) return false;
			const writeIndex = body.body.indexOf(statement);
			if (writeIndex < 0) return false;
			let entryIndex = -1;
			for (let index = 0; index < body.body.length; index += 1) {
				const topLevel = body.body[index];
				if (topLevel === undefined) continue;
				traverseJavaScriptValueAst(topLevel, state.erasedSyntaxNodes, { enter: (node, _parent, ancestors) => {
					if (entryIndex < 0 && t.isCallExpression(node) && t.isIdentifier(node.callee) && ancestors().every((ancestor) => !t.isFunction(ancestor)) && loaderBindingIds.has(resolveSemanticBindingState(state, node.callee, node.callee.name)?.bindingId ?? "")) entryIndex = index;
				} });
				if (entryIndex >= 0) break;
			}
			return entryIndex > writeIndex;
		};
		bootstrapProofForLoaderCall = (call, loaderBindingId, state) => {
			for (let ancestor = state.parentsByNode.get(call); ancestor !== undefined; ancestor = state.parentsByNode.get(ancestor)) {
				if (!t.isCallExpression(ancestor)) continue;
				const proof = bootstrapExternals(ancestor, state);
				if (proof?.loaderBindingIds.has(loaderBindingId)) return proof;
			}
			return undefined;
		};
		sameBinding = (node, bindingId, state) => t.isIdentifier(node) && resolveSemanticBindingState(state, node, node.name)?.bindingId === bindingId;
		getterReturnsDefault = (node, bindingId, state) => t.isArrowFunctionExpression(node) && node.params.length === 0 && t.isMemberExpression(node.body) && semanticStaticPropertyKey(node.body.property, node.body.computed) === "default" && sameBinding(node.body.object, bindingId, state);
		getterReturnsModule = (node, bindingId, state) => t.isArrowFunctionExpression(node) && node.params.length === 0 && sameBinding(node.body, bindingId, state);
		bootstrapExternals = (call, state) => {
			let byCall = proofs.get(state);
			if (byCall === undefined) {
				byCall = new WeakMap();
				proofs.set(state, byCall);
			}
			const cached = byCall.get(call);
			if (cached !== undefined) return cached;
			const proof = proveBootstrapExternals(call, state);
			byCall.set(call, proof);
			return proof;
		};
		proveBootstrapExternals = (call, state) => {
			const bootstrap = javascriptBootstrapAt(call, state);
			if (bootstrap === undefined || !singleDefinition(state, bootstrap.loaderBindingId, "function")) return null;
			const loaderBindingIds = new Set([bootstrap.loaderBindingId]);
			const factories = bootstrap.table.properties.flatMap((property) => {
				const factory = moduleFactory(property);
				return factory === undefined ? [] : [{
					property,
					factory
				}];
			});
			for (const { factory } of factories) {
				const loaderParameter = javascriptBundlerFactoryRoles(factory, BOOTSTRAP_RUNTIME).loader;
				const bindingId = loaderParameter === undefined ? undefined : resolveSemanticBindingState(state, loaderParameter, loaderParameter.name)?.bindingId;
				if (bindingId !== undefined && singleDefinition(state, bindingId, "parameter")) loaderBindingIds.add(bindingId);
			}
			const integrity = proveJavaScriptBootstrapIntegrity(call, bootstrap, loaderBindingIds, state);
			if (integrity === undefined) return null;
			const externals = new Map();
			for (const { property, factory } of factories) {
				const key = modulePropertyName(property);
				const specifier = integrity.replacedKeys.has(key) ? undefined : externalSpecifier(factory, state);
				if (externals.has(key)) externals.set(key, null);
				else externals.set(key, specifier ?? null);
			}
			return {
				loaderBindingIds,
				interopGetterBindingIds: canonicalWebpackInteropBindings(loaderBindingIds, bootstrap.body, state),
				externals
			};
		};
		externalSpecifier = (factory, state) => {
			const moduleParameter = javascriptBundlerFactoryRoles(factory, BOOTSTRAP_RUNTIME).module;
			if (moduleParameter === undefined || factory.generator || factory.async || t.isObjectMethod(factory) && factory.kind !== "method") return undefined;
			let expression;
			if (t.isBlockStatement(factory.body)) {
				const [statement] = factory.body.body;
				if (factory.body.body.length !== 1 || !t.isExpressionStatement(statement)) return undefined;
				expression = statement.expression;
			} else expression = factory.body;
			if (!t.isAssignmentExpression(expression, { operator: "=" }) || !t.isMemberExpression(expression.left) || !t.isIdentifier(expression.left.object) || semanticStaticPropertyKey(expression.left.property, expression.left.computed) !== "exports") return undefined;
			const moduleBinding = resolveSemanticBindingState(state, moduleParameter, moduleParameter.name);
			const target = resolveSemanticBindingState(state, expression.left.object, expression.left.object.name);
			if (moduleBinding === undefined || target?.bindingId !== moduleBinding.bindingId) return undefined;
			const required = semanticRequireOrigin(expression.right, state)?.origin;
			return required !== undefined && required.importedPath.length === 0 ? required.specifier : undefined;
		};
		singleDefinition = (state, bindingId, kind) => {
			const definitions = state.bindingsById.get(bindingId)?.definitions;
			return definitions?.length === 1 && definitions[0]?.kind === kind;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticMapOperations.js
var isIntrinsicMapLookup;
function init_javascriptSemanticMapOperations() {
	return (init_javascriptSemanticMapOperations = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticOpaqueEffects();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticState();
		isIntrinsicMapLookup = (node, bindings, index) => {
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return false;
			const method = semanticStaticPropertyName(callee.property, callee.computed);
			if (method !== "get" && method !== "delete") return false;
			const prototypeMemberMayHaveChanged = (member) => ["Map", "Object"].some((owner) => {
				const path = [
					"global",
					owner,
					"prototype",
					member
				];
				return bindings.ambientWrites.covers(path) || bindings.ambientEscapes.covers(path);
			});
			if (prototypeMemberMayHaveChanged(method)) return false;
			let receiver = unwrapJavaScriptExpression(callee.object).node;
			const seen = new Set();
			while (t.isIdentifier(receiver)) {
				if (index !== undefined && (index.referenceMayHaveChangedAt(node, receiver, [method]) || index.referenceMayHaveChangedAt(node, receiver, ["__proto__"]))) return false;
				const binding = resolveSemanticBindingState(bindings, receiver, receiver.name);
				if (binding === undefined || seen.has(binding.bindingId)) return false;
				seen.add(binding.bindingId);
				const initializer = semanticStableInitializer(binding, bindings);
				if (initializer === undefined || initializer.projection.length !== 0 || !semanticBindingAtRead(binding, receiver, bindings.parentsByNode).hasDefiniteInitializer) return false;
				receiver = unwrapJavaScriptExpression(initializer.node).node;
			}
			if (!t.isNewExpression(receiver) || !isUnmodifiedGlobalReference(receiver.callee, bindings, "Map")) return false;
			if (receiver.arguments.length > 0 && prototypeMemberMayHaveChanged("set")) return false;
			if (semanticOpaqueGlobalMayHaveChanged(callee, bindings)) return false;
			return index === undefined && seen.size > 0 ? undefined : true;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticTypedArrays.js
var typedArrayConstructors, isIntrinsicTypedArrayConstruction, hasNumberResult, isTypedArrayNumericIndex;
function init_javascriptSemanticTypedArrays() {
	return (init_javascriptSemanticTypedArrays = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticOpaqueEffects();
		typedArrayConstructors = [
			"Int8Array",
			"Uint8Array",
			"Uint8ClampedArray",
			"Int16Array",
			"Uint16Array",
			"Int32Array",
			"Uint32Array",
			"Float16Array",
			"Float32Array",
			"Float64Array",
			"BigInt64Array",
			"BigUint64Array"
		];
		isIntrinsicTypedArrayConstruction = (node, state) => !semanticOpaqueGlobalMayHaveChanged(node, state) && typedArrayConstructors.some((name) => isUnmodifiedGlobalReference(node.callee, state, name) && !state.ambientEscapes.covers(["global", name]));
		hasNumberResult = (node) => {
			const pending = [node];
			while (pending.length > 0) {
				const expression = unwrapJavaScriptExpression(pending.pop()).node;
				if (t.isNumericLiteral(expression)) return true;
				if (t.isUnaryExpression(expression)) {
					if (expression.operator === "+") return true;
					if (expression.operator === "-" || expression.operator === "~") pending.push(expression.argument);
				} else if (t.isBinaryExpression(expression)) {
					if (expression.operator === ">>>") return true;
					if ([
						"-",
						"*",
						"/",
						"%",
						"**",
						"<<",
						">>",
						"&",
						"|",
						"^"
					].includes(expression.operator)) pending.push(expression.left, expression.right);
				}
			}
			return false;
		};
		isTypedArrayNumericIndex = (key, computed) => {
			if (!computed) return false;
			const expression = unwrapJavaScriptExpression(key).node;
			if (t.isStringLiteral(expression)) return expression.value === "-0" || String(Number(expression.value)) === expression.value;
			return hasNumberResult(expression);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticLanguageInvocations.js
var semanticCoercionOperands;
function init_javascriptSemanticLanguageInvocations() {
	return (init_javascriptSemanticLanguageInvocations = __esmMin((() => {
		semanticCoercionOperands = (node, isObject = () => false) => {
			if (t.isBinaryExpression(node)) {
				if (["===", "!=="].includes(node.operator)) return [];
				if (node.operator === "instanceof") return [node.left, node.right];
				if (["==", "!="].includes(node.operator) && (t.isThisExpression(node.left) && t.isThisExpression(node.right) || isObject(node.left) && isObject(node.right))) return [];
				return node.operator === "in" ? [node.left] : [node.left, node.right];
			}
			if (t.isUnaryExpression(node) && [
				"+",
				"-",
				"~"
			].includes(node.operator)) return [node.argument];
			if (t.isUpdateExpression(node)) return [node.argument];
			if (t.isAssignmentExpression(node) && ![
				"=",
				"&&=",
				"||=",
				"??="
			].includes(node.operator)) return [node.left, node.right];
			if ((t.isMemberExpression(node) || t.isOptionalMemberExpression(node) || t.isObjectProperty(node) || t.isObjectMethod(node) || t.isClassProperty(node) || t.isClassMethod(node) || t.isClassAccessorProperty(node)) && node.computed) return [t.isMemberExpression(node) || t.isOptionalMemberExpression(node) ? node.property : node.key];
			return [];
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticMemberMutations.js
function* collectSemanticMemberMutationsSteps(program, state, referenceMayHaveChangedAt) {
	const deferredMapReceivers = new Set();
	const accessorKeys = {
		get: new Set(),
		set: new Set()
	};
	for (const node of state.callableNodesById.values()) if ((t.isObjectMethod(node) || t.isClassMethod(node)) && (node.kind === "get" || node.kind === "set")) accessorKeys[node.kind].add(semanticStaticPropertyKey(node.key, node.computed));
	const accessorKeyMayExist = (key, kind) => {
		const keys = accessorKeys[kind];
		return keys.has(null) || (key === null || typeof key === "object" ? keys.size > 0 : keys.has(String(key)));
	};
	const returnedReferences = createSemanticReturnedReferences(state);
	const getterEffects = (root, path, lookup = "prototype") => {
		if (!accessorKeyMayExist(path.at(-1), "get")) return [];
		const pending = [{
			node: root,
			path,
			lookup
		}];
		const examined = new Set();
		const effects = [];
		for (let cursor = 0; cursor < pending.length; cursor++) {
			const { node: selectedRoot, path: selected, lookup: selectedLookup } = pending[cursor];
			const identity = JSON.stringify([
				selectedRoot.start,
				selectedRoot.end,
				selected,
				selectedLookup
			]);
			if (examined.has(identity)) continue;
			examined.add(identity);
			if (examined.size > 512) {
				state.valueResourceLimits.add("alias-selections");
				return [{
					node: root,
					path: []
				}];
			}
			const methods = localAccessorMethods(selectedRoot, selected, "get", state, accessorKeyMayExist, selectedLookup);
			const receiver = selected.slice(0, -1);
			if (methods === undefined) {
				effects.push({
					node: selectedRoot,
					path: receiver
				});
				continue;
			}
			for (const method of methods) {
				const callables = [method];
				const visitedCallables = new Set();
				for (let index = 0; index < callables.length; index++) {
					const callable = callables[index];
					if (visitedCallables.has(callable)) continue;
					visitedCallables.add(callable);
					for (const operand of accessorEffectOperands(callable)) {
						if (operand.kind === "invoke") {
							for (const target of returnedReferences(operand.node, operand.invocation).callables) if (!target.generator) callables.push(target);
							continue;
						}
						if (operand.kind === "read" && (!accessorKeyMayExist(operand.path.at(-1), "get") || operand.guards !== undefined && semanticReferenceSourcesInactive(operand.guards, state))) continue;
						for (const reference of semanticGetterReceiverReferences(method, operand.node, state)) {
							const receiverReference = reference.node === method;
							const targetRoot = receiverReference ? selectedRoot : reference.node;
							const target = receiverReference ? [...receiver, ...reference.path] : reference.path;
							if (operand.kind === "escape" || t.isSuper(operand.node)) effects.push({
								node: targetRoot,
								path: target
							});
							else pending.push({
								node: targetRoot,
								path: [...target, ...operand.path],
								lookup: operand.lookup
							});
						}
					}
				}
			}
		}
		return effects;
	};
	const parents = state.parentsByNode;
	const observablePaths = observableMutationPaths(state);
	const recordedRequiredEffects = new Set();
	let recordedEffectCount = 0;
	const recordRequiredEffect = (specifier, path, effect, node) => {
		const identity = semanticRequireExportsIdentity(specifier, path);
		let effectPath = identity.path;
		if (effect === "escape" && identity.specifier === "process" && effectPath.length === 2 && (effectPath[0] === "env" || effectPath[0] === "argv")) {
			const selected = effectPath[1];
			if ((typeof selected === "string" || typeof selected === "number") && (effectPath[0] === "env" ? !Object.hasOwn(Object.prototype, selected) : selected === "length" || semanticArrayIndex(selected) !== null)) return;
			effectPath = [effectPath[0], null];
		}
		const key = JSON.stringify([
			"required",
			identity.specifier,
			effect,
			effectPath,
			node?.start,
			node?.end
		]);
		if (recordedRequiredEffects.has(key)) return;
		recordedRequiredEffects.add(key);
		recordedEffectCount += 1;
		const effects = state.requiredModuleEffects.get(identity.specifier) ?? [];
		effects.push({
			path: effectPath,
			node,
			kind: effect
		});
		state.requiredModuleEffects.set(identity.specifier, effects);
	};
	for (const { path, node } of state.ambientWriteEffects) if (path[0] === "global" && path[1] === "process" && path.length > 2 && node !== undefined && semanticOriginalGlobalProcessAt(node, state)) recordRequiredEffect("node:process", path.slice(2), "write", node);
	const selections = new Map();
	const coveringPaths = new Map();
	state.arrayIterationUnknown = false;
	const resolvedBindings = new WeakMap();
	const resolveBinding = (node, name) => {
		const cached = resolvedBindings.get(node);
		if (cached !== undefined) return cached ?? undefined;
		const resolved = resolveSemanticBindingState(state, node, name);
		resolvedBindings.set(node, resolved ?? null);
		return resolved;
	};
	const nodeIdentities = new WeakMap();
	let nextNodeIdentity = 0;
	const nodeIdentity = (node) => {
		if (node === undefined) return null;
		const prior = nodeIdentities.get(node);
		if (prior !== undefined) return prior;
		const identity = nextNodeIdentity++;
		nodeIdentities.set(node, identity);
		return identity;
	};
	const captureIdentity = ({ at, ownEnumerable }) => ownEnumerable ? at : semanticCaptureOrderingIdentity(at, parents);
	const capturedSelectionKey = (captures) => captures?.map((capture) => [
		nodeIdentity(captureIdentity(capture)),
		capture.depth,
		capture.ownEnumerable === true
	]);
	const captureKeys = new WeakMap();
	const captureKeyOf = (binding, originAt, ownerInitializer) => {
		let byPosition = captureKeys.get(binding);
		if (byPosition === undefined) {
			byPosition = new Map();
			captureKeys.set(binding, byPosition);
		}
		const positionKey = `${originAt?.start ?? "u"}:${originAt?.end ?? "u"}:${ownerInitializer?.start ?? "u"}:${ownerInitializer?.end ?? "u"}`;
		const cached = byPosition.get(positionKey);
		if (cached !== undefined) return cached;
		const created = JSON.stringify([
			binding.bindingId,
			originAt?.start,
			originAt?.end,
			ownerInitializer?.start,
			ownerInitializer?.end
		]);
		byPosition.set(positionKey, created);
		return created;
	};
	const lifetimeKey = (captureKey, path) => `${captureKey.slice(0, -1)},${JSON.stringify(path)}]`;
	const pendingReferences = [];
	const iterableReferences = [];
	const iterableReferenceKeys = new WeakMap();
	const deferIterable = (reference) => {
		const keys = iterableReferenceKeys.get(reference.node) ?? new Set();
		const key = JSON.stringify([
			reference.projection,
			reference.path,
			reference.fallbackPath,
			reference.effect,
			reference.mutation?.start,
			reference.mutation?.end,
			reference.originAt?.start,
			reference.originAt?.end,
			reference.memberReadAt?.start,
			reference.memberReadAt?.end,
			capturedSelectionKey(reference.capturedSelections),
			reference.iterationOnly,
			reference.widenedGetterResult === true,
			reference.definiteReceiver === true,
			reference.assignedSources?.[0]?.target?.start,
			reference.requiredSources?.map((source) => [
				source.node.start,
				source.node.end,
				source.projection,
				source.iterationSources?.map((iterable) => [
					iterable.node.start,
					iterable.node.end,
					iterable.projection
				])
			]),
			reference.fallbackSources?.map((source) => [
				source.node.start,
				source.node.end,
				source.projection,
				source.iterationSources?.map((iterable) => [
					iterable.node.start,
					iterable.node.end,
					iterable.projection
				])
			]),
			[...reference.bindings].sort(compareUnicodeCodePoints)
		]);
		if (keys.has(key)) return;
		keys.add(key);
		iterableReferenceKeys.set(reference.node, keys);
		iterableReferences.push(reference);
	};
	const ambientPaths = createAmbientPathResolver(state, true);
	const markValue = (node, path, bindings, effect = "write", mutation, originAt = mutation, ownerInitializer, widenedGetterResult = false, assignedSources, definiteReceiver = true, selection) => {
		const pending = [];
		const joinedProjections = new Map();
		const exactProjections = new Map();
		let additionalAlternatives = 0;
		let projectionsWidened = false;
		const enqueue = (candidate) => {
			const value = candidate.capturedSelections?.length ? {
				...candidate,
				capturedSelections: semanticNormalizeCapturedSelections(candidate.capturedSelections, candidate.path.length)
			} : candidate;
			const expression = unwrapJavaScriptExpression(value.node).node;
			const binding = t.isIdentifier(expression) ? resolveBinding(expression, expression.name) : undefined;
			if (binding === undefined) {
				pending.push(value);
				return;
			}
			const observablePath = observablePaths.normalize(binding.bindingId, value.path, effect);
			const unobservedPrefix = observablePath === null ? value.path : observablePath !== value.path ? observablePath.slice(0, -1) : undefined;
			const context = JSON.stringify([
				binding.bindingId,
				nodeIdentity(value.originAt),
				nodeIdentity(value.ownerInitializer),
				nodeIdentity(value.memberReadAt),
				value.definiteReceiver,
				value.path.length,
				value.widenedGetterResult === true,
				unobservedPrefix
			]);
			const captures = capturedSelectionKey(value.capturedSelections);
			const key = JSON.stringify([context, captures]);
			if (!projectionsWidened) {
				const exact = exactProjections.get(context) ?? new Set();
				const selection = JSON.stringify([captures, value.path]);
				if (exact.has(selection)) return;
				if (exact.size > 0 && ++additionalAlternatives > 512) {
					projectionsWidened = true;
					state.valueResourceLimits.add("alias-selections");
					exactProjections.clear();
				} else {
					exact.add(selection);
					exactProjections.set(context, exact);
				}
			}
			const prior = joinedProjections.get(key);
			const path = prior === undefined ? value.path : joinSemanticPropertyPaths(prior.path, value.path);
			if (path === undefined) throw new Error("Projection depth key mismatch");
			const definiteReceiver = value.definiteReceiver && (prior?.definiteReceiver ?? true) && path.every((key) => key !== null && typeof key !== "object");
			const joined = prior !== undefined && path === prior.path && definiteReceiver === prior.definiteReceiver ? prior : {
				path,
				definiteReceiver,
				scheduled: false
			};
			joinedProjections.set(key, joined);
			if (!projectionsWidened) {
				pending.push({
					...value,
					exactKey: key
				});
				return;
			}
			if (joined.scheduled) return;
			joined.scheduled = true;
			pending.push({
				...value,
				path,
				definiteReceiver,
				joined: {
					key,
					value: joined
				}
			});
		};
		enqueue({
			node,
			path,
			bindings,
			originAt,
			definiteReceiver,
			memberReadAt: selection?.memberReadAt ?? mutation ?? originAt,
			capturedSelections: selection?.capturedSelections,
			...ownerInitializer === undefined ? {} : { ownerInitializer }
		});
		for (let cursor = 0; cursor < pending.length; cursor++) {
			const current = pending[cursor];
			if (current === undefined) break;
			if (current.exactKey !== undefined && joinedProjections.get(current.exactKey)?.scheduled === true || current.joined !== undefined && joinedProjections.get(current.joined.key) !== current.joined.value) continue;
			const expression = unwrapJavaScriptExpression(current.node).node;
			const required = semanticRequireOrigin(expression, state);
			if (required !== undefined) {
				recordRequiredEffect(required.origin.specifier, [...required.origin.importedPath, ...current.path], effect, mutation);
				continue;
			}
			const globalProcess = semanticGlobalProcessPathOrigin(expression, state);
			if (globalProcess !== undefined) {
				recordRequiredEffect(globalProcess.specifier, [...globalProcess.importedPath, ...current.path], effect, mutation);
				continue;
			}
			if (t.isIdentifier(expression)) {
				let binding = resolveBinding(expression, expression.name);
				const lookup = binding === undefined ? semanticBindingLookupAt(state, expression, expression.name) : undefined;
				if (binding === undefined) {
					for (const path of ambientPaths(expression, current.originAt, effect === "escape", current.path.map((key) => key === null || typeof key === "object" ? null : String(key))).paths) if (retainSemanticAmbientEffect(state, effect, path, mutation)) {
						recordedEffectCount += 1;
						clearSemanticValueCaches(state);
					}
					const processOrigin = semanticGlobalProcessOrigin(expression, state);
					if (processOrigin !== undefined) recordRequiredEffect(processOrigin.specifier, current.path, effect, mutation);
					if (["Array", "Object"].includes(expression.name) && (current.path[0] === "prototype" || current.path[0] === null) && arrayPrototypeIterationMayChange(current.path.slice(1)) || [
						"globalThis",
						"global",
						"window",
						"self"
					].includes(expression.name) && (["Array", "Object"].includes(String(current.path[0])) || current.path[0] === null) && (current.path[1] === "prototype" || current.path[1] === null) && arrayPrototypeIterationMayChange(current.path.slice(2))) state.arrayIterationUnknown = true;
					if (lookup?.kind !== "uncertain-binding") continue;
					binding = lookup.binding;
				}
				const definiteReceiver = current.definiteReceiver && lookup?.kind !== "uncertain-binding";
				const captureSelectionIdentity = JSON.stringify([
					current.memberReadAt?.start,
					current.memberReadAt?.end,
					capturedSelectionKey(current.capturedSelections)
				]);
				const captureKey = JSON.stringify([
					captureKeyOf(binding, current.originAt, current.ownerInitializer),
					current.memberReadAt?.start,
					current.memberReadAt?.end
				]);
				const lifetime = lifetimeKey(captureKey, current.path);
				if (current.bindings.has(lifetime)) continue;
				let path = observablePaths.normalize(binding.bindingId, current.path, effect);
				if (path === null) continue;
				const selectorIndex = path.findIndex((key) => key !== null && typeof key === "object");
				const selector = path[selectorIndex];
				if (selector !== null && typeof selector === "object") {
					const selectionIdentity = JSON.stringify([
						binding.bindingId,
						effect,
						path.map((key, index) => index === selectorIndex ? { startIndex: selector.startIndex } : key),
						mutation?.start,
						mutation?.end,
						current.originAt?.start,
						current.originAt?.end,
						current.ownerInitializer?.start,
						current.ownerInitializer?.end,
						captureSelectionIdentity
					]);
					const previous = selections.get(selectionIdentity);
					const excludedKeys = previous === undefined ? selector.excludedKeys : previous.filter((key) => selector.excludedKeys.includes(key));
					if (previous !== undefined && excludedKeys.length === previous.length) continue;
					selections.set(selectionIdentity, excludedKeys);
					path = path.map((key, index) => index === selectorIndex ? {
						...selector,
						excludedKeys
					} : key);
				}
				const origins = current.ownerInitializer !== undefined ? {
					initializers: binding.initializers.filter(({ node }) => node === current.ownerInitializer),
					referenceInitializers: [],
					directOrigins: []
				} : current.originAt === undefined ? binding : semanticMutationInitializers(binding, current.originAt, parents);
				const pathState = `${JSON.stringify(binding.bindingId)}\u0001${effect}\u0001${effect === "write" ? path.length : -1}\u0001${mutation?.start ?? -1}\u0001${mutation?.end ?? -1}\u0001${current.originAt?.start ?? -1}\u0001${current.originAt?.end ?? -1}\u0001${current.ownerInitializer?.start ?? -1}\u0001${current.ownerInitializer?.end ?? -1}\u0001${widenedGetterResult}\u0001${definiteReceiver}\u0001${assignedSources?.[0]?.target?.start ?? -1}\u0001${current.memberReadAt?.start ?? -1}\u0001${current.memberReadAt?.end ?? -1}`;
				let covering = coveringPaths.get(pathState);
				if (covering === undefined) {
					covering = new SemanticPropertyPathCoverage();
					coveringPaths.set(pathState, covering);
				}
				const captures = semanticNormalizeCapturedSelections(current.capturedSelections, path.length);
				let captureIndex = 0;
				const captureContexts = captures?.length ? path.map((_, index) => {
					while ((captures[captureIndex]?.depth ?? Infinity) < index + 1) captureIndex++;
					const capture = captures[captureIndex];
					if (capture === undefined) return undefined;
					return JSON.stringify([nodeIdentity(captureIdentity(capture)), capture.depth === index + 1 && capture.ownEnumerable === true]);
				}) : undefined;
				if (!covering.retain(path, captureContexts)) continue;
				const revisited = current.bindings.has(captureKey);
				let repeatedPrefix;
				let repeatedBase = 0;
				repeat: for (let base = 0; revisited && base < current.path.length; base++) for (let end = base + 1; end <= current.path.length; end++) {
					const shorter = base === 0 ? current.path.slice(end) : [...current.path.slice(0, base), ...current.path.slice(end)];
					if (!current.bindings.has(lifetimeKey(captureKey, shorter))) continue;
					repeatedPrefix = current.path.slice(0, end);
					repeatedBase = base;
					break repeat;
				}
				if (repeatedPrefix !== undefined && observablePaths.repeatsUnpruned(binding.bindingId, repeatedPrefix.slice(0, repeatedBase), repeatedPrefix.slice(repeatedBase))) {
					markValue(current.node, repeatedPrefix, new Set(), "escape", mutation, current.originAt, current.ownerInitializer, widenedGetterResult, undefined, undefined, current);
					continue;
				}
				if (effect === "write" && !t.isUnaryExpression(mutation, { operator: "delete" })) {
					const selectedPath = path;
					if (origins.initializers.some((source) => (localAccessorMethods(source.node, [...source.projection, ...selectedPath], "set", state, accessorKeyMayExist)?.length ?? 1) > 0)) markValue(current.node, selectedPath.slice(0, -1), new Set(), "escape", mutation, current.originAt, current.ownerInitializer, false, undefined, undefined, current);
				}
				const value = effect === "write" && binding.memberWrites.length === 0 ? evaluateSemanticBinding(binding, state) : undefined;
				const primitiveWrite = value?.status === "literal" || value?.status === "union";
				recordedEffectCount += 1;
				const nested = new Set(current.bindings);
				nested.add(lifetime);
				nested.add(captureKey);
				let retainsInitializers = true;
				if (!primitiveWrite) {
					for (const origin of origins.directOrigins) {
						const shared = semanticMutableBuiltinOrigin(origin, path);
						if (shared !== undefined) recordRequiredEffect(shared.specifier, shared.path, effect, mutation);
					}
					const receiverInitializers = [...origins.initializers, ...origins.referenceInitializers];
					const receiver = effect === "write" && current.path.length > 1 && binding.memberWrites.some((write) => write.assignedSources !== undefined && write.path.length < current.path.length) ? semanticProjectedSourceFactsAtRead(binding, current.node, current.path.slice(0, -1), state, false, current.memberReadAt ?? current.originAt ?? current.node, current.capturedSelections) : undefined;
					retainsInitializers = receiver?.retainsOrigin !== false;
					if (effect === "escape") binding.escapedPaths.push({
						path,
						node: mutation,
						receiverInitializers,
						...current.originAt === undefined ? {} : { receiverAt: current.memberReadAt ?? current.originAt }
					});
					else binding.memberWrites.push({
						receiverIdentity: definiteReceiver ? "definite" : "possible",
						path,
						node: mutation,
						receiverInitializers,
						...current.originAt === undefined ? {} : { receiverAt: current.memberReadAt ?? current.originAt },
						...assignedSources === undefined ? {} : { assignedSources }
					});
					clearSemanticValueCaches(state);
					if (receiver !== undefined) {
						for (const source of receiver.storedSources) enqueue({
							node: source.node,
							path: [...source.path, current.path.at(-1)],
							bindings: nested,
							definiteReceiver: false,
							originAt: source.node,
							memberReadAt: current.memberReadAt,
							capturedSelections: semanticNormalizeCapturedSelections([...semanticShiftCapturedSelections(current.capturedSelections, source.path.length - (current.path.length - 1)) ?? [], ...source.capturedSelections ?? []])
						});
					}
					for (const initializer of retainsInitializers ? origins.initializers : []) enqueue({
						node: initializer.node,
						path: [...initializer.projection, ...path],
						bindings: nested,
						definiteReceiver: definiteReceiver && origins.initializers.length + origins.referenceInitializers.length === 1,
						originAt: initializer.node,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, initializer.projection.length)
					});
				}
				for (const initializer of retainsInitializers ? origins.referenceInitializers : []) {
					const copiedPath = semanticCopiedReferencePath(initializer, path, effect);
					if (copiedPath === null) continue;
					pendingReferences.push({
						initializer,
						path: copiedPath,
						bindings: nested,
						definiteReceiver: definiteReceiver && origins.initializers.length + origins.referenceInitializers.length === 1 && copiedPath.every((key) => key !== null && typeof key !== "object"),
						...assignedSources === undefined ? {} : { assignedSources },
						effect,
						...widenedGetterResult ? { widenedGetterResult: true } : {},
						originAt: initializer.node,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, copiedPath.length - path.length),
						...mutation === undefined ? {} : { mutation }
					});
				}
			} else if (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) {
				const key = semanticStaticPropertyKey(expression.property, expression.computed);
				enqueue({
					node: expression.object,
					path: [key, ...current.path],
					bindings: current.bindings,
					definiteReceiver: current.definiteReceiver && key !== null,
					originAt: current.originAt,
					memberReadAt: current.memberReadAt,
					capturedSelections: semanticNormalizeCapturedSelections([...semanticShiftCapturedSelections(current.capturedSelections, 1) ?? [], ...current.originAt !== undefined && unwrapJavaScriptExpression(current.originAt).node === expression ? [{
						at: current.originAt,
						depth: 1
					}] : []])
				});
			} else {
				const references = effect === "escape" ? escapedReferenceLeaves(expression, current.path, widenedGetterResult) : expandedValues(expression, current.path, effect);
				for (const value of references) {
					if (value.inherited && current.capturedSelections?.some((capture) => capture.depth === 1 && capture.ownEnumerable)) continue;
					if (value.escapes && (effect !== "escape" || value.widenedGetterResult && !widenedGetterResult)) markValue(value.node, value.path, new Set(), "escape", mutation, current.originAt, value.ownerInitializer, widenedGetterResult || value.widenedGetterResult === true, undefined, undefined, current);
					else if (value.iterableFallbackPath !== undefined) deferIterable({
						node: value.node,
						projection: [],
						path: value.path,
						fallbackPath: value.iterableFallbackPath,
						bindings: current.bindings,
						definiteReceiver: false,
						...assignedSources === undefined ? {} : { assignedSources },
						effect,
						originAt: current.originAt,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, value.path.length - current.path.length),
						...widenedGetterResult ? { widenedGetterResult: true } : {},
						...mutation === undefined ? {} : { mutation }
					});
					else enqueue({
						...value,
						bindings: current.bindings,
						definiteReceiver: current.definiteReceiver && references.length === 1 && value.inherited !== true && value.escapes !== true && value.widenedGetterResult !== true && value.iterableFallbackPath === undefined && value.ownerInitializer === undefined && !t.isAwaitExpression(expression) && current.path.every((key) => key !== null && typeof key !== "object") && value.path.every((key) => key !== null && typeof key !== "object"),
						originAt: current.originAt,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticNormalizeCapturedSelections([...semanticShiftCapturedSelections(current.capturedSelections, value.path.length - current.path.length) ?? [], ...value.capturedSelectionAt === undefined ? [] : [{
							at: value.capturedSelectionAt,
							depth: value.path.length - current.path.length + 1,
							...value.ownEnumerable ? { ownEnumerable: true } : {}
						}]])
					});
				}
			}
		}
	};
	const markEscaped = (node, mutation, path = []) => markValue(node, path, new Set(), "escape", mutation);
	function expandedValues(expression, path, effect, widenedGetterResult = false) {
		if (t.isArrayExpression(expression) && (path[0] === "__proto__" && (effect === "escape" || path.length > 1) && arrayPrototypeIterationMayChange(path.slice(1)) || path[0] === "constructor" && path[1] === "prototype" && arrayPrototypeIterationMayChange(path.slice(2)))) state.arrayIterationUnknown = true;
		const references = referencedValues(expression, path, effect, state, widenedGetterResult);
		return widenedGetterResult ? references.map((reference) => ({
			...reference,
			escapes: true,
			widenedGetterResult: true
		})) : references;
	}
	const escapedLeaves = new WeakMap();
	function escapedReferenceLeaves(root, rootPath, widenedGetterResult) {
		if (!t.isNode(root)) return [];
		const rootKey = JSON.stringify([rootPath, widenedGetterResult]);
		const cached = escapedLeaves.get(root)?.get(rootKey);
		if (cached !== undefined) return cached;
		const leaves = collectEscapedLeaves([...expandedValues(root, rootPath, "escape", widenedGetterResult)]);
		const byPath = escapedLeaves.get(root) ?? new Map();
		byPath.set(rootKey, leaves);
		escapedLeaves.set(root, byPath);
		return leaves;
	}
	function retainEscapedLeaf(value, node, leaves, identities) {
		if (value.iterableFallbackPath !== undefined || t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
			leaves.push(value);
			return true;
		}
		if (!t.isIdentifier(node)) return false;
		const binding = resolveBinding(node, node.name);
		const identity = JSON.stringify([
			binding === undefined ? null : binding.bindingId,
			binding === undefined ? node.name : null,
			value.path,
			value.widenedGetterResult === true,
			value.ownerInitializer?.start,
			value.ownerInitializer?.end
		]);
		if (!identities.has(identity)) {
			identities.add(identity);
			leaves.push(value);
		}
		return true;
	}
	function collectEscapedLeaves(pending) {
		const leaves = [];
		const identities = new Set();
		const expanded = new WeakMap();
		for (let cursor = 0; cursor < pending.length; cursor++) {
			const value = pending[cursor];
			if (value === undefined) break;
			const node = unwrapJavaScriptExpression(value.node).node;
			if (!t.isNode(node) || retainEscapedLeaf(value, node, leaves, identities)) continue;
			const key = JSON.stringify([value.path, value.widenedGetterResult === true]);
			const paths = expanded.get(node) ?? new Set();
			if (paths.has(key)) continue;
			paths.add(key);
			expanded.set(node, paths);
			for (const reference of expandedValues(node, value.path, "escape", value.widenedGetterResult === true)) pending.push(reference);
		}
		return leaves;
	}
	const markReceiver = (callee, mutation) => {
		const expression = unwrapJavaScriptExpression(callee).node;
		if ((t.isCallExpression(mutation) || t.isOptionalCallExpression(mutation)) && (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) && semanticStaticPropertyKey(expression.property, expression.computed) === "resolve" && ["commonjs-loader", "create-require"].includes(semanticRequireLoaderAt(mutation, state, new Set()))) return;
		if ((t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) && !state.retainedGlobalCallReceivers.has(expression.object)) markEscaped(expression.object, mutation);
	};
	const markTarget = (node, mutation) => {
		const sources = semanticIterationSources(mutation, state.parentsByNode.get(mutation) ?? null);
		const sourcesByTarget = new Map();
		for (const source of sources) {
			if (source.kind !== "reference-store" || source.target === undefined) continue;
			const selected = sourcesByTarget.get(source.target) ?? [];
			selected.push(source);
			sourcesByTarget.set(source.target, selected);
		}
		for (const target of semanticWriteTargets(node)) if (!t.isIdentifier(target)) markValue(target.object, [semanticStaticPropertyKey(target.property, target.computed)], new Set(), "write", mutation, mutation, undefined, false, sourcesByTarget.get(target) ?? []);
	};
	const writeOnlyMembers = new WeakSet();
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
		const writeTarget = semanticWriteSiteTarget(node);
		if (writeTarget !== null && !semanticWriteSiteReadsFirst(node)) for (const target of semanticWriteTargets(writeTarget)) writeOnlyMembers.add(target);
		for (const source of semanticIterationSources(node, parent)) {
			if (source.kind === "reference-store" && source.target !== undefined && !state.escapingReferenceStores.has(source.target) && (localAccessorMethods(source.target.object, [semanticStaticPropertyKey(source.target.property, source.target.computed)], "set", state, accessorKeyMayExist)?.length ?? 1) === 0) continue;
			deferIterable({
				...source,
				path: source.projection,
				fallbackPath: source.projection,
				bindings: new Set(),
				effect: "escape",
				originAt: source.mutation,
				iterationOnly: source.kind === "iteration"
			});
		}
		for (const operand of semanticCoercionOperands(node, (operand) => {
			const value = evaluateSemanticExpression(operand, state, node);
			return value.status === "object" || value.status === "array";
		})) if (!semanticKnownSymbolKey(operand, state)) markEscaped(operand, node);
		if (t.isTemplateLiteral(node) && !t.isTaggedTemplateExpression(parent)) for (const expression of node.expressions) markEscaped(expression, node);
		if (t.isVariableDeclarator(node) && t.isVariableDeclaration(parent) && (parent.kind === "using" || parent.kind === "await using")) {
			const scope = readAncestors().findLast((ancestor) => t.isBlockStatement(ancestor) || t.isProgram(ancestor) || t.isStaticBlock(ancestor) || t.isSwitchStatement(ancestor) || t.isLoop(ancestor));
			if (scope !== undefined) {
				const exit = semanticScopeExitEffect(scope);
				if (t.isIdentifier(node.id)) markValue(node.id, [], new Set(), "escape", exit, node.id, node.init ?? undefined);
				else if (node.init != null) markEscaped(node.init, exit);
			}
		}
		for (const source of semanticPropertyReadSources(node, parent)) {
			if (semanticReferenceSourcesInactive(source, state)) continue;
			for (const effect of getterEffects(source.node, source.projection, source.lookup)) markEscaped(effect.node, source.mutation, effect.path);
		}
		if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
			if (!writeOnlyMembers.has(node)) for (const effect of getterEffects(node.object, [semanticStaticPropertyKey(node.property, node.computed)])) markEscaped(effect.node, node, effect.path);
		}
		if (writeTarget !== null) markTarget(writeTarget, node);
		else if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) {
			for (const source of returnedReferences(node.callee).references) markEscaped(source.node, node, source.projection);
			for (const argument of node.arguments) if (t.isSpreadElement(argument)) deferIterable({
				node: argument.argument,
				projection: [],
				path: [null],
				fallbackPath: [],
				bindings: new Set(),
				effect: "escape",
				mutation: node,
				originAt: node
			});
			else markEscaped(argument, node);
			if (!t.isNewExpression(node)) {
				const mapLookup = isIntrinsicMapLookup(node, state);
				if (mapLookup === undefined) deferredMapReceivers.add(node);
				else if (!mapLookup) markReceiver(node.callee, node);
			}
		} else if (t.isTaggedTemplateExpression(node)) {
			for (const source of returnedReferences(node.tag).references) markEscaped(source.node, node, source.projection);
			markReceiver(node.tag, node);
			for (const expression of node.quasi.expressions) markEscaped(expression, node);
		}
	} });
	while (pendingReferences.length > 0 || iterableReferences.length > 0 || deferredMapReceivers.size > 0) {
		const effectsBefore = recordedEffectCount;
		const iterablesBefore = iterableReferences.length;
		const iterationBefore = state.arrayIterationUnknown;
		for (const [index, reference] of pendingReferences.splice(0).entries()) {
			if (index % 64 === 0) yield;
			const { initializer } = reference;
			if (semanticReferenceSourcesInactive(initializer, state)) pendingReferences.push(reference);
			else if (t.isForOfStatement(initializer.node)) deferIterable({
				node: initializer.node.right,
				projection: [],
				path: [null, ...reference.path],
				fallbackPath: [],
				bindings: reference.bindings,
				definiteReceiver: false,
				...reference.assignedSources === undefined ? {} : { assignedSources: reference.assignedSources },
				effect: reference.effect,
				...reference.widenedGetterResult ? { widenedGetterResult: true } : {},
				originAt: initializer.node,
				memberReadAt: reference.memberReadAt,
				capturedSelections: reference.capturedSelections,
				...reference.mutation === undefined ? {} : { mutation: reference.mutation }
			});
			else if (initializer.copyKind === "array-rest" && initializer.copyProjectionOffset !== undefined) {
				const offset = initializer.copyProjectionOffset;
				const projection = initializer.projection.slice(0, offset);
				deferIterable({
					node: initializer.node,
					projection,
					path: reference.path,
					fallbackPath: projection,
					bindings: reference.bindings,
					definiteReceiver: false,
					...reference.assignedSources === undefined ? {} : { assignedSources: reference.assignedSources },
					effect: reference.effect,
					...reference.widenedGetterResult ? { widenedGetterResult: true } : {},
					originAt: reference.originAt,
					memberReadAt: reference.memberReadAt,
					capturedSelections: reference.capturedSelections,
					...reference.mutation === undefined ? {} : { mutation: reference.mutation }
				});
			} else markValue(initializer.node, reference.path, reference.bindings, reference.effect, reference.mutation, reference.originAt, undefined, reference.widenedGetterResult === true, reference.assignedSources, reference.definiteReceiver, reference);
		}
		for (const [index, reference] of [...iterableReferences].entries()) {
			if (index % 64 === 0) yield;
			if (semanticReferenceSourcesInactive(reference, state)) continue;
			if (reference.iterationOnly) {
				const expanded = expandedIterationReferences(reference, state);
				if (expanded !== null) {
					for (const selected of expanded) deferIterable(selected);
					continue;
				}
			}
			const slot = semanticSelectedReferenceSlot(reference, state);
			const knownArray = semanticKnownArrayIteration(slot?.value, state);
			if (knownArray && reference.iterationOnly) continue;
			markValue(reference.node, knownArray ? reference.path : reference.fallbackPath, reference.bindings, knownArray ? reference.effect : "escape", reference.mutation, reference.originAt, undefined, reference.widenedGetterResult === true, reference.assignedSources, reference.definiteReceiver === true, reference);
		}
		let receiverIndex = 0;
		for (const node of deferredMapReceivers) {
			if (receiverIndex++ % 64 === 0) yield;
			if (isIntrinsicMapLookup(node, state, { referenceMayHaveChangedAt }) === true) continue;
			deferredMapReceivers.delete(node);
			markReceiver(node.callee, node);
		}
		if (recordedEffectCount === effectsBefore && iterableReferences.length === iterablesBefore && state.arrayIterationUnknown === iterationBefore) break;
	}
	clearSemanticValueCaches(state);
}
var arrayPrototypeIterationMayChange, localAccessorMethods, accessorOperands, accessorEffectOperands, expandedIterationReferences, referencedValues, constructedReferenceValues, branchReferenceValues, observableMutationPaths;
function init_javascriptSemanticMemberMutations() {
	return (init_javascriptSemanticMemberMutations = __esmMin((() => {
		init_javascriptSemanticPropertyKeys();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticMapOperations();
		init_javascriptSemanticTypedArrays();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticState();
		init_javascriptSemanticValues();
		init_javascriptSemanticSlots();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticIterationSources();
		init_javascriptSemanticGetterResults();
		init_javascriptSemanticCallableResults();
		init_javascriptSemanticReturnedReferences();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticLanguageInvocations();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticPropertyPaths();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptAstValues();
		arrayPrototypeIterationMayChange = (path) => {
			let offset = 0;
			while (path[offset] === "constructor" && path[offset + 1] === "prototype") offset += 2;
			const key = path[offset];
			return key === undefined || key === null || typeof key === "object" || semanticArrayIndex(key) !== null || key === "__proto__";
		};
		localAccessorMethods = (root, path, accessor, state, keyMayExist, lookup = "prototype") => {
			if (!keyMayExist(path.at(-1), accessor)) return [];
			const methods = new Set();
			const pending = [{
				node: root,
				path
			}];
			const examined = new WeakMap();
			let selections = 0;
			for (let cursor = 0; cursor < pending.length; cursor++) {
				const current = pending[cursor];
				const node = unwrapJavaScriptExpression(current.node).node;
				const key = JSON.stringify(current.path);
				const paths = examined.get(node) ?? new Set();
				if (paths.has(key)) continue;
				paths.add(key);
				examined.set(node, paths);
				if (++selections > 512) {
					state.valueResourceLimits.add("alias-selections");
					return undefined;
				}
				if ((t.isObjectMethod(node) || t.isClassMethod(node)) && current.path.length === 0) {
					methods.add(node);
					continue;
				}
				if (t.isIdentifier(node)) {
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined) continue;
					const selected = semanticBindingAtRead(binding, node, state.parentsByNode).binding;
					for (const source of [...selected.initializers, ...selected.referenceInitializers]) pending.push({
						node: source.node,
						path: [...source.projection, ...current.path]
					});
				} else if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
					pending.push({
						node: node.object,
						path: [semanticStaticPropertyKey(node.property, node.computed), ...current.path]
					});
				} else if (current.path.length > 0 && (t.isObjectExpression(node) || t.isArrayExpression(node))) {
					const [selected, ...remaining] = current.path;
					const references = t.isArrayExpression(node) ? semanticArrayPropertyReferences(node, [selected]) : remaining.length === 0 ? semanticObjectAccessorReferences(node, selected, state, accessor, lookup) : semanticObjectPropertyReferences(node, [selected], state);
					for (const source of references) pending.push({
						node: source.node,
						path: [...source.path, ...remaining]
					});
				} else if ((t.isClass(node) || t.isNewExpression(node)) && current.path.length > 0) {
					const [selected, ...remaining] = current.path;
					const owners = t.isClass(node) ? [node] : semanticClassCandidates(node.callee, state);
					for (const owner of owners) {
						const selection = {
							owner,
							kind: t.isClass(node) ? "static" : "instance"
						};
						const references = remaining.length > 0 ? semanticClassPropertyReferences(selection, [selected], state) : lookup === "own" ? [] : semanticClassAccessorReferences(selection, selected, state, accessor);
						for (const source of references) pending.push({
							node: source.node,
							path: [...source.path, ...remaining]
						});
					}
				} else {
					for (const source of branchReferenceValues(node, current.path)) pending.push(source);
				}
			}
			return [...methods];
		};
		accessorOperands = new WeakMap();
		accessorEffectOperands = (method) => {
			const cached = accessorOperands.get(method);
			if (cached !== undefined) return cached;
			const operands = [];
			const pending = [{
				node: method.body,
				parent: method
			}];
			const writeOnly = new WeakSet();
			while (pending.length > 0) {
				const { node, parent } = pending.pop();
				if (t.isFunction(node) || t.isClass(node)) continue;
				const write = semanticWriteSiteTarget(node);
				if (write !== null) {
					for (const target of semanticWriteTargets(write)) {
						if (!semanticWriteSiteReadsFirst(node)) writeOnly.add(target);
						if (!t.isIdentifier(target)) operands.push({
							kind: "escape",
							node: target.object
						});
					}
				}
				if ((t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) && !writeOnly.has(node)) operands.push({
					kind: "read",
					node: node.object,
					path: [semanticStaticPropertyKey(node.property, node.computed)],
					lookup: "prototype"
				});
				if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) {
					const callee = unwrapJavaScriptExpression(node.callee).node;
					operands.push({
						kind: "invoke",
						node: node.callee,
						...t.isNewExpression(node) ? {} : { invocation: node }
					});
					if (!t.isNewExpression(node) && (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee))) operands.push({
						kind: "escape",
						node: callee.object
					});
					for (const argument of node.arguments) operands.push({
						kind: "escape",
						node: t.isSpreadElement(argument) ? argument.argument : argument
					});
				} else if (t.isTaggedTemplateExpression(node)) {
					operands.push({
						kind: "invoke",
						node: node.tag
					});
					const tag = unwrapJavaScriptExpression(node.tag).node;
					if (t.isMemberExpression(tag) || t.isOptionalMemberExpression(tag)) operands.push({
						kind: "escape",
						node: tag.object
					});
					for (const expression of node.quasi.expressions) operands.push({
						kind: "escape",
						node: expression
					});
				}
				for (const operand of semanticCoercionOperands(node)) operands.push({
					kind: "escape",
					node: operand
				});
				if (t.isTemplateLiteral(node) && !t.isTaggedTemplateExpression(parent)) for (const expression of node.expressions) operands.push({
					kind: "escape",
					node: expression
				});
				for (const source of semanticPropertyReadSources(node, parent)) operands.push({
					kind: "read",
					node: source.node,
					path: source.projection,
					lookup: source.lookup,
					guards: source
				});
				if (t.isVariableDeclarator(node) && t.isVariableDeclaration(parent) && (parent.kind === "using" || parent.kind === "await using")) operands.push({
					kind: "escape",
					node: node.init ?? node.id
				});
				for (const child of childNodes(node).reverse()) pending.push({
					node: child,
					parent: node
				});
			}
			accessorOperands.set(method, operands);
			return operands;
		};
		expandedIterationReferences = (reference, state) => {
			if (!t.isForOfStatement(reference.mutation)) return null;
			const iterable = reference.mutation.right;
			const source = [
				reference,
				...reference.requiredSources ?? [],
				...reference.fallbackSources ?? []
			].find((source) => source.node === iterable && source.projection[0] === null);
			if (source === undefined) return null;
			const slot = semanticSelectedReferenceSlot({
				node: iterable,
				projection: []
			}, state);
			const container = slot === undefined ? null : semanticContainer(slot.value);
			if (container?.coverage.status !== "complete") return null;
			const select = (candidate, name) => ({
				...candidate,
				projection: candidate.node === iterable && candidate.projection[0] === null ? [name, ...candidate.projection.slice(1)] : candidate.projection
			});
			return container.slots.map((slot) => {
				const { projection } = select(reference, slot.name);
				return {
					...reference,
					projection,
					path: projection,
					fallbackPath: projection,
					...reference.requiredSources === undefined ? {} : { requiredSources: reference.requiredSources.map((source) => select(source, slot.name)) },
					...reference.fallbackSources === undefined ? {} : { fallbackSources: reference.fallbackSources.map((source) => select(source, slot.name)) }
				};
			});
		};
		referencedValues = (node, path, effect, state, widenedGetterResult = false) => {
			if (effect === "escape" && t.isFunction(node)) return semanticCallableResultExpressions(node).flatMap(({ node, delegated }) => node === null ? [] : [{
				node,
				path: delegated ? [null] : []
			}]);
			if (t.isObjectExpression(node) || t.isArrayExpression(node)) {
				if (effect === "write" && path.length < 2) return [];
				return t.isObjectExpression(node) ? semanticObjectPropertyReferences(node, path, state) : semanticArrayPropertyReferences(node, path);
			}
			if (t.isClass(node) || t.isNewExpression(node)) return constructedReferenceValues(node, path, effect, state, widenedGetterResult);
			return branchReferenceValues(node, path);
		};
		constructedReferenceValues = (node, path, effect, state, widenedGetterResult) => {
			const [key = effect === "escape" || widenedGetterResult ? null : undefined, ...remaining] = path;
			if (key === undefined || effect === "write" && remaining.length === 0) return [];
			const classes = t.isClass(node) ? [node] : semanticClassCandidates(node.callee, state);
			return classes.flatMap((owner) => semanticClassPropertyReferences({
				owner,
				kind: t.isClass(node) ? "static" : "instance"
			}, [key, ...remaining], state));
		};
		branchReferenceValues = (node, path) => {
			if (t.isAssignmentExpression(node)) return node.operator === "||=" || node.operator === "??=" ? [{
				node: node.left,
				path
			}, {
				node: node.right,
				path
			}] : [{
				node: node.right,
				path
			}];
			if (t.isAwaitExpression(node)) return [{
				node: node.argument,
				path
			}];
			if (t.isSequenceExpression(node)) {
				const last = node.expressions.at(-1);
				return last === undefined ? [] : [{
					node: last,
					path
				}];
			}
			if (t.isConditionalExpression(node)) return [{
				node: node.consequent,
				path
			}, {
				node: node.alternate,
				path
			}];
			if (t.isLogicalExpression(node)) return [{
				node: node.left,
				path
			}, {
				node: node.right,
				path
			}];
			return [];
		};
		observableMutationPaths = (state) => {
			const ambientPaths = createAmbientPathResolver(state, false);
			const bindingNodes = new Map();
			const expressions = new WeakMap();
			const pendingExpressions = [];
			const pending = [];
			const queued = new Set();
			const schedule = (node) => {
				if (queued.has(node)) return;
				queued.add(node);
				pending.push(node);
			};
			const create = (read) => read === undefined ? {} : { read };
			const link = (source, target) => {
				if (target.sources?.has(source) === true) return;
				(target.sources ??= new Set()).add(source);
				(source.dependents ??= new Set()).add(target);
				schedule(target);
			};
			const expressionNode = (node) => {
				const expression = unwrapJavaScriptExpression(node).node;
				const existing = expressions.get(expression);
				if (existing !== undefined) return existing;
				const observer = create();
				expressions.set(expression, observer);
				pendingExpressions.push({
					expression,
					observer
				});
				return observer;
			};
			const project = (source, path, numericIndex = false) => {
				let observer = source;
				for (const key of path) {
					const identity = `${numericIndex ? "numeric:" : ""}${JSON.stringify(key === null || typeof key === "object" ? key : String(key))}`;
					let selected = observer.projections?.get(identity);
					if (selected === undefined) {
						selected = create({
							source: observer,
							key,
							numericIndex
						});
						(observer.projections ??= new Map()).set(identity, selected);
						(observer.dependents ??= new Set()).add(selected);
						schedule(selected);
					}
					observer = selected;
				}
				return observer;
			};
			for (const binding of state.bindingsById.values()) bindingNodes.set(binding.bindingId, create());
			for (const binding of state.bindingsById.values()) {
				const observer = bindingNodes.get(binding.bindingId);
				if (observer === undefined) continue;
				const hasParsedRequireOrigin = binding.initializers.some(({ node }) => semanticRequireOrigin(node, state) !== undefined || hasSemanticCreateRequireFactoryOrigin(node, state));
				if (binding.kind === "parameter" || binding.kind === "catch" || binding.directOrigins.length > 0 || hasParsedRequireOrigin || binding.hostOrigin !== undefined) (observer.origins ??= new Set()).add("opaque");
				for (const initializer of binding.initializers) {
					link(project(expressionNode(initializer.node), initializer.projection), observer);
				}
				if (binding.referenceInitializers.length > 0) (observer.origins ??= new Set()).add("opaque");
				for (const initializer of binding.referenceInitializers) {
					for (const source of [
						initializer,
						...initializer.requiredSources ?? [],
						...initializer.fallbackSources ?? []
					]) link(expressionNode(source.node), observer);
				}
			}
			const settle = () => {
				while (pendingExpressions.length > 0 || pending.length > 0) {
					while (pendingExpressions.length > 0) {
						const selected = pendingExpressions.pop();
						if (selected === undefined) break;
						const { expression, observer } = selected;
						if (t.isFunction(expression)) (observer.origins ??= new Set()).add("function");
						if (t.isNewExpression(expression) && isIntrinsicTypedArrayConstruction(expression, state)) (observer.origins ??= new Set()).add("typed-array");
						else if (t.isNewExpression(expression) && semanticClassCandidates(expression.callee, state).length === 0) (observer.origins ??= new Set()).add("opaque");
						else if (t.isObjectExpression(expression) || t.isArrayExpression(expression) || t.isClass(expression) || t.isNewExpression(expression)) (observer.origins ??= new Set()).add(expression);
						else if (t.isIdentifier(expression)) {
							const binding = resolveSemanticBindingState(state, expression, expression.name);
							if (binding !== undefined) {
								const origin = bindingNodes.get(binding.bindingId);
								if (origin !== undefined) link(origin, observer);
							} else if (expression.name === "Array") (observer.origins ??= new Set()).add("array");
							else if ([
								"globalThis",
								"global",
								"window",
								"self"
							].includes(expression.name)) (observer.origins ??= new Set()).add("ambient");
							else if (ambientPaths(expression).paths.length > 0) (observer.origins ??= new Set()).add("opaque");
						} else if (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) link(project(expressionNode(expression.object), [semanticStaticPropertyKey(expression.property, expression.computed)], isTypedArrayNumericIndex(expression.property, expression.computed)), observer);
						else for (const reference of referencedValues(expression, [], "escape", state)) link(project(expressionNode(reference.node), reference.path), observer);
						schedule(observer);
					}
					const observer = pending.pop();
					if (observer === undefined) continue;
					queued.delete(observer);
					let changed = false;
					const add = (origin) => {
						if (observer.origins?.has(origin) === true) return;
						(observer.origins ??= new Set()).add(origin);
						changed = true;
					};
					for (const source of observer.sources ?? []) for (const origin of source.origins ?? []) add(origin);
					if (observer.read !== undefined) {
						const { source, key, numericIndex } = observer.read;
						if (key === null || typeof key === "object") {
							for (const origin of source.origins ?? []) add(origin === "typed-array" && numericIndex ? "typed-array-element" : "opaque");
						} else for (const origin of source.origins ?? []) {
							if (typeof origin === "string") {
								if (origin === "typed-array") {
									add(numericIndex ? "typed-array-element" : "opaque");
								} else if (origin === "typed-array-element") {
									add("opaque");
								} else if (origin === "array-prototype" || origin === "opaque") add(origin);
								else if (origin === "ambient") add(semanticPropertyPathKeyMatches(key, "Array") ? "array" : "opaque");
								else if (origin === "array" && semanticPropertyPathKeyMatches(key, "prototype")) add("array-prototype");
							} else {
								for (const reference of referencedValues(origin, [key], "escape", state)) {
									link(project(expressionNode(reference.node), reference.path), observer);
									if (reference.iterableFallbackPath !== undefined) link(project(expressionNode(reference.node), reference.iterableFallbackPath), observer);
								}
							}
						}
					}
					if (changed) for (const dependent of observer.dependents ?? []) schedule(dependent);
				}
			};
			settle();
			const normalize = (bindingId, path, effect) => {
				let observer = bindingNodes.get(bindingId);
				if (observer === undefined) return path;
				if (effect === "escape" && !path.some((key) => key !== null && typeof key === "object")) {
					observer = project(observer, path);
					settle();
					const origins = observer.origins;
					return origins === undefined || origins.size === 0 || origins.size === 1 && origins.has("typed-array-element") ? null : path;
				}
				if ((observer.origins?.size ?? 0) === 0) return path.length === 0 ? path : [null];
				for (let offset = 0; offset < path.length; offset++) {
					const key = path[offset];
					if (key === undefined) break;
					if (key !== null && typeof key === "object") break;
					observer = project(observer, [key]);
					settle();
					if ((observer.origins?.size ?? 0) === 0 && offset + 1 < path.length) return [...path.slice(0, offset + 1), null];
				}
				return path;
			};
			const repeated = new Map();
			const repeatsUnpruned = (bindingId, base, segment) => {
				const key = JSON.stringify([
					bindingId,
					base,
					segment
				]);
				const cached = repeated.get(key);
				if (cached !== undefined) return cached;
				let observer = bindingNodes.get(bindingId);
				if (observer !== undefined && base.length > 0) {
					observer = project(observer, base);
					settle();
				}
				const signatures = new Set();
				let result = false;
				while (observer !== undefined && segment.length > 0) {
					observer = project(observer, segment);
					settle();
					if ((observer.origins?.size ?? 0) === 0) break;
					const signature = JSON.stringify([...observer.origins ?? []].map((origin) => typeof origin === "string" ? origin : `${String(origin.start)}:${String(origin.end)}`).sort(compareUnicodeCodePoints));
					if (signatures.has(signature)) {
						result = true;
						break;
					}
					signatures.add(signature);
				}
				repeated.set(key, result);
				return result;
			};
			return {
				normalize,
				repeatsUnpruned
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCallableStack.js
var createSemanticCallableStack, createSemanticCallableIdStack;
function init_javascriptSemanticCallableStack() {
	return (init_javascriptSemanticCallableStack = __esmMin((() => {
		init_javascriptSemanticEvaluationOrder();
		init_javascriptSemanticProjection();
		createSemanticCallableStack = (admit, callables = []) => {
			const frames = [];
			const suspendedMethods = new Map();
			callables.length = 0;
			const push = (frame) => {
				frames.push(frame);
				callables.push(frame.callable);
			};
			const pop = () => {
				callables.pop();
				return frames.pop();
			};
			return {
				callables,
				enter: (node, parent) => {
					if (parent !== null && semanticComputedMethodKey(parent, node) && frames.at(-1)?.callableId === semanticCallableIdForNode(parent)) {
						const method = pop();
						if (method !== undefined) suspendedMethods.set(node, method);
					}
					const callableId = semanticCallableIdForNode(node);
					if (callableId === null) return;
					const callable = admit(callableId);
					if (callable !== undefined) push({
						callableId,
						callable
					});
				},
				exit: (node) => {
					const callableId = semanticCallableIdForNode(node);
					if (callableId !== null && frames.at(-1)?.callableId === callableId) pop();
					const method = suspendedMethods.get(node);
					if (method !== undefined) {
						suspendedMethods.delete(node);
						push(method);
					}
				}
			};
		};
		createSemanticCallableIdStack = (admitted, callables = []) => createSemanticCallableStack((callableId) => admitted.has(callableId) ? callableId : undefined, callables);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDataEffectHelpers.js
var assignedSemanticResultBindings, assignedSourceIs, projectedPatternBindings, semanticProjectedBindingFacts, scalarAssignedResultBinding, builtinDataEffectMethod, builtinDataEffectCallablePath, semanticBoundMemberPath, builtinBindingPath, computeBuiltinBindingPath, builtinNamespaceOrigin, affectsBuiltinPath, BUILTIN_RECEIVER_METHODS, builtinEffectIndexes, builtinEffectIndex, builtinEscapes, builtinModuleEffects, requiredModuleChanged, originalBuiltinReceiver, computeOriginalBuiltinReceiver, semanticExpressionModuleOrigin, isSemanticProcessObject, outerDataEffectBinding, traverseDataEffects, dataEffectArgumentBindingId, dataEffectLiteralString, dataEffectMemberCallee;
function init_javascriptSemanticDataEffectHelpers() {
	return (init_javascriptSemanticDataEffectHelpers = __esmMin((() => {
		init_javascriptBuiltinResourceMethods();
		init_javascriptSemanticProvenance();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticValues();
		init_javascriptSemanticPropertyPaths();
		init_javascriptSemanticProjection();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticCallableStack();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptAstValues();
		assignedSemanticResultBindings = (node, ancestors, state) => {
			for (let index = ancestors.length - 1; index >= 0; index -= 1) {
				const owner = ancestors[index];
				if (owner === undefined) continue;
				let pattern;
				let source = null;
				if (t.isVariableDeclarator(owner)) {
					pattern = owner.id;
					source = owner.init ?? null;
				} else if (t.isAssignmentExpression(owner, { operator: "=" })) {
					pattern = owner.left;
					source = owner.right;
				}
				if (pattern !== undefined && source !== null && assignedSourceIs(node, source)) return projectedPatternBindings(pattern, state);
				if (semanticCallableIdForNode(owner) !== null) return [];
			}
			return [];
		};
		assignedSourceIs = (node, source) => {
			let value = source;
			while (true) {
				if (t.isAwaitExpression(value)) value = value.argument;
				else {
					const unwrapped = unwrapJavaScriptExpression(value).node;
					if (unwrapped === value) break;
					value = unwrapped;
				}
			}
			return value === node;
		};
		projectedPatternBindings = (pattern, state) => {
			const output = [];
			const visit = (current, path, partial) => {
				if (t.isIdentifier(current)) {
					const binding = resolveSemanticBindingState(state, current, current.name);
					if (binding !== undefined) output.push({
						bindingId: binding.bindingId,
						identifier: current,
						projectionPath: path,
						resolution: partial ? "partial" : "complete"
					});
					return;
				}
				if (t.isAssignmentPattern(current)) return visit(current.left, path, true);
				if (t.isRestElement(current)) return visit(current.argument, [...path, null], true);
				if (t.isObjectPattern(current)) {
					for (const property of current.properties) {
						if (t.isRestElement(property)) visit(property.argument, [...path, null], true);
						else visit(property.value, [...path, semanticStaticPropertyKey(property.key, property.computed)], partial || semanticStaticPropertyKey(property.key, property.computed) === null);
					}
				} else if (t.isArrayPattern(current)) {
					current.elements.forEach((element, index) => {
						if (element !== null) visit(element, [...path, index], partial);
					});
				}
			};
			visit(pattern, [], false);
			return output;
		};
		semanticProjectedBindingFacts = (bindings) => bindings.map(({ identifier: _identifier, ...fact }) => fact);
		scalarAssignedResultBinding = (bindings) => bindings.length === 1 && bindings[0]?.projectionPath.length === 0 ? bindings[0]?.bindingId ?? null : null;
		builtinDataEffectMethod = (callee, state, specifiers) => {
			const path = builtinDataEffectCallablePath(callee, state, specifiers);
			return path?.length === 1 ? path[0] ?? null : null;
		};
		builtinDataEffectCallablePath = (callee, state, specifiers) => {
			const expression = unwrapJavaScriptExpression(callee).node;
			if (expression !== callee) return builtinDataEffectCallablePath(expression, state, specifiers);
			if (t.isSequenceExpression(expression)) {
				const final = expression.expressions.at(-1);
				return final === undefined ? null : builtinDataEffectCallablePath(final, state, specifiers);
			}
			const required = semanticRequireOrigin(callee, state);
			if (required !== undefined) {
				const origin = builtinNamespaceOrigin(required.origin);
				return specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier) && !requiredModuleChanged(required.origin.specifier, required.origin.importedPath, callee, state, true) ? origin.importedPath : null;
			}
			if (t.isIdentifier(callee)) {
				const binding = resolveSemanticBindingState(state, callee, callee.name);
				const path = builtinBindingPath(binding, state, specifiers, callee, [], true);
				return path;
			}
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return null;
			if (!t.isIdentifier(callee.object)) {
				const method = semanticStaticPropertyKey(callee.property, callee.computed);
				const receiver = semanticBoundMemberPath(callee.object, state);
				if (method !== null && receiver !== undefined) {
					const provenance = evaluateSemanticProvenance(receiver.binding, state);
					if (provenance.status === "module") {
						const origin = builtinNamespaceOrigin({
							...provenance.origins[0],
							importedPath: [...provenance.origins[0].importedPath, ...receiver.path]
						});
						if (specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier)) return builtinBindingPath(receiver.binding, state, specifiers, callee, [...receiver.path, method], true) !== null ? [...origin.importedPath, method] : null;
					}
				}
				const source = semanticExpressionModuleOrigin(callee.object, state);
				if (method === null || source === undefined) return null;
				const origin = builtinNamespaceOrigin(source);
				return specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier) && !requiredModuleChanged(origin.specifier, [...source.importedPath, method], callee, state, true, callee.object) ? [...origin.importedPath, method] : null;
			}
			const binding = resolveSemanticBindingState(state, callee.object, callee.object.name);
			const method = semanticStaticPropertyKey(callee.property, callee.computed);
			if (method === null) return null;
			const resolvedPath = builtinBindingPath(binding, state, specifiers, callee, [method], true);
			if (resolvedPath !== null) return [...resolvedPath, method];
			const initializer = binding?.initializers[0];
			if (initializer === undefined || binding?.initializers.length !== 1 || !t.isMemberExpression(initializer.node) && !t.isOptionalMemberExpression(initializer.node)) {
				return null;
			}
			const provenance = evaluateSemanticProvenance(binding, state);
			if (provenance.status !== "module") return null;
			const origin = builtinNamespaceOrigin(provenance.origins[0]);
			const selected = [...origin.importedPath, method];
			return specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier) && builtinBindingPath(binding, state, specifiers, initializer.node, [method], true)?.length === 0 && !requiredModuleChanged(provenance.origins[0].specifier, selected, callee, state, true, initializer.node) ? [method] : null;
		};
		semanticBoundMemberPath = (node, state) => {
			const chain = semanticMemberChain(node);
			if (chain === undefined || !t.isIdentifier(chain.root)) return undefined;
			const binding = resolveSemanticBindingState(state, chain.root, chain.root.name);
			return binding === undefined ? undefined : {
				binding,
				path: chain.members
			};
		};
		builtinBindingPath = (binding, state, specifiers, capture, selectedPath = [], callableValue = false, visited = new Set(), memo = new Map(), provenanceCapture, savedObjectCapture) => {
			if (binding === undefined) return null;
			const key = JSON.stringify([
				binding.bindingId,
				selectedPath,
				callableValue,
				provenanceCapture?.start,
				provenanceCapture?.end,
				savedObjectCapture?.start,
				savedObjectCapture?.end
			]);
			let captured = memo.get(capture);
			if (captured?.has(key)) return captured.get(key) ?? null;
			if (visited.has(binding.bindingId)) return null;
			if (captured === undefined) {
				captured = new Map();
				memo.set(capture, captured);
			}
			const result = computeBuiltinBindingPath(binding, state, specifiers, capture, selectedPath, callableValue, visited, memo, provenanceCapture, savedObjectCapture);
			captured.set(key, result);
			return result;
		};
		computeBuiltinBindingPath = (binding, state, specifiers, capture, selectedPath = [], callableValue = false, visited, memo, provenanceCapture, savedObjectCapture) => {
			if (binding === undefined || visited.has(binding.bindingId)) return null;
			if (binding.memberWrites.some(({ path, node }) => affectsBuiltinPath(path, selectedPath) && !(semanticTopLevelEffectFollowsCapture(path.length === 0 && provenanceCapture !== undefined ? provenanceCapture : capture, node, state.parentsByNode) || savedObjectCapture !== undefined && path.length < selectedPath.length && semanticTopLevelEffectFollowsCapture(savedObjectCapture, node, state.parentsByNode))) || builtinEscapes(binding, state).some(({ path, node }) => affectsBuiltinPath(path, selectedPath) && (!callableValue || path.length < selectedPath.length) && !semanticTopLevelEffectFollowsCapture(capture, node, state.parentsByNode))) return null;
			const provenance = provenanceCapture === undefined ? evaluateSemanticProvenance(binding, state) : evaluateSemanticProvenanceAtRead(binding, provenanceCapture, state);
			if (provenance.status !== "module") return null;
			const { importedPath } = provenance.origins[0];
			const namespace = builtinNamespaceOrigin(provenance.origins[0]);
			if (!specifiers.some((item) => {
				const name = item.replace(/^node:/u, "");
				return name === namespace.specifier || namespace.specifier === "fs" && selectedPath[0] === "promises" && name === "fs/promises";
			})) return null;
			let resolvedPath = importedPath;
			for (const origin of binding.directOrigins) {
				const shared = semanticMutableBuiltinOrigin(origin, selectedPath);
				if (shared !== undefined && requiredModuleChanged(shared.specifier, shared.path, capture, state, callableValue)) return null;
			}
			const ancestors = new Set([...visited, binding.bindingId]);
			for (const initializer of binding.initializers) {
				const pending = [{
					node: initializer.node,
					path: [...initializer.projection.map(String), ...selectedPath],
					savedObjectCapture: selectedPath.length > 0 && (t.isMemberExpression(initializer.node) || t.isOptionalMemberExpression(initializer.node)) ? initializer.node : savedObjectCapture,
					capture: callableValue && selectedPath.length === 0 && initializer.projection.length > 0 ? initializer.node : capture
				}];
				while (pending.length > 0) {
					const current = pending.pop();
					const node = unwrapJavaScriptExpression(current.node).node;
					if (t.isIdentifier(node)) {
						const source = resolveSemanticBindingState(state, node, node.name);
						const sourcePath = builtinBindingPath(source, state, specifiers, current.capture, current.path, callableValue, ancestors, memo, node, current.savedObjectCapture);
						if (sourcePath === null) return null;
						resolvedPath = [...sourcePath, ...current.path].slice(0, sourcePath.length + current.path.length - selectedPath.length);
					} else if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
						const key = semanticStaticPropertyKey(node.property, node.computed);
						if (key === null) return null;
						pending.push({
							node: node.object,
							path: [key, ...current.path],
							savedObjectCapture: current.savedObjectCapture,
							capture: callableValue && selectedPath.length === 0 ? node : current.capture
						});
					} else if (t.isSequenceExpression(node)) {
						const final = node.expressions.at(-1);
						if (final === undefined) return null;
						pending.push({
							...current,
							node: final
						});
					} else if (t.isAssignmentExpression(node) && node.operator === "=") {
						pending.push({
							...current,
							node: node.right
						});
					} else if (t.isConditionalExpression(node)) {
						pending.push({
							...current,
							node: node.consequent
						}, {
							...current,
							node: node.alternate
						});
					} else if (t.isLogicalExpression(node)) {
						pending.push({
							...current,
							node: node.left
						}, {
							...current,
							node: node.right
						});
					} else {
						const required = semanticRequireOrigin(node, state);
						if (required !== undefined && requiredModuleChanged(required.origin.specifier, [...required.origin.importedPath, ...current.path], current.capture, state, callableValue, current.savedObjectCapture)) return null;
					}
				}
			}
			return binding.directOrigins.length > 0 && semanticBuiltinNamespacePath(importedPath) ? [] : builtinNamespaceOrigin({
				...provenance.origins[0],
				importedPath: resolvedPath
			}).importedPath;
		};
		builtinNamespaceOrigin = (origin) => {
			const specifier = origin.specifier.replace(/^node:/u, "");
			const importedPath = origin.resolutionMode !== "require" && origin.importedPath[0] === "default" ? origin.importedPath.slice(1) : origin.importedPath;
			return specifier === "fs" && importedPath[0] === "promises" ? {
				...origin,
				specifier: "fs/promises",
				importedPath: importedPath.slice(1)
			} : {
				...origin,
				specifier,
				importedPath
			};
		};
		affectsBuiltinPath = (path, selected) => path.length <= selected.length && path.every((key, index) => semanticPropertyPathKeyMatches(key, selected[index]));
		BUILTIN_RECEIVER_METHODS = {
			path: new Set([
				"resolve",
				"join",
				"dirname"
			]),
			"path/posix": new Set([
				"resolve",
				"join",
				"dirname"
			]),
			url: new Set(["fileURLToPath"]),
			fs: new Set([
				"readFile",
				"readFileSync",
				"writeFile",
				"writeFileSync",
				"close",
				"closeSync",
				"existsSync",
				...BUILTIN_RESOURCE_METHODS.fs
			]),
			"fs/promises": new Set([
				"readFile",
				"writeFile",
				...BUILTIN_RESOURCE_METHODS["fs/promises"]
			]),
			net: new Set(BUILTIN_RESOURCE_METHODS.net),
			tls: new Set(BUILTIN_RESOURCE_METHODS.tls),
			http: new Set(["request", "get"]),
			https: new Set(["request", "get"]),
			child_process: new Set([
				"spawn",
				"exec",
				"execFile",
				"fork"
			]),
			process: new Set([
				"cwd",
				"uptime",
				"hrtime",
				"nextTick"
			]),
			timers: new Set([
				"setTimeout",
				"setInterval",
				"setImmediate",
				"clearTimeout",
				"clearInterval",
				"clearImmediate"
			])
		};
		builtinEffectIndexes = new WeakMap();
		builtinEffectIndex = (state) => {
			let index = builtinEffectIndexes.get(state);
			if (index === undefined) {
				index = {
					writesByModule: new Map([...state.requiredModuleEffects].map(([name, effects]) => [name, effects.filter(({ kind }) => kind === "write")])),
					moduleEffects: new Map(),
					bindingEscapes: new Map(),
					receivers: new WeakMap()
				};
				builtinEffectIndexes.set(state, index);
			}
			return index;
		};
		builtinEscapes = (binding, state) => {
			const cache = builtinEffectIndex(state).bindingEscapes;
			let effects = cache.get(binding.bindingId);
			if (effects === undefined) {
				effects = binding.escapedPaths.filter(({ node }) => !originalBuiltinReceiver(node, state));
				cache.set(binding.bindingId, effects);
			}
			return effects;
		};
		builtinModuleEffects = (specifier, state) => {
			const cache = builtinEffectIndex(state).moduleEffects;
			let effects = cache.get(specifier);
			if (effects === undefined) {
				effects = (state.requiredModuleEffects.get(specifier) ?? []).filter(({ kind, node }) => kind === "write" || !originalBuiltinReceiver(node, state));
				if (specifier === "fs/promises") {
					const sharedFsEscapes = (state.requiredModuleEffects.get("fs") ?? []).filter(({ kind, path, node }) => kind === "escape" && (path.length === 0 || path[0] === "promises") && !originalBuiltinReceiver(node, state)).map((effect) => ({
						...effect,
						path: effect.path[0] === "promises" ? effect.path.slice(1) : effect.path
					}));
					effects = [...effects, ...sharedFsEscapes];
				}
				cache.set(specifier, effects);
			}
			return effects;
		};
		requiredModuleChanged = (specifier, selected, capture, state, callableValue = false, savedObjectCapture) => {
			const identity = semanticRequireExportsIdentity(specifier, selected);
			return builtinModuleEffects(identity.specifier, state).some(({ path, node, kind }) => !(savedObjectCapture !== undefined && path.length < identity.path.length && semanticTopLevelEffectFollowsCapture(savedObjectCapture, node, state.parentsByNode)) && affectsBuiltinPath(path, identity.path) && !semanticTopLevelEffectFollowsCapture(capture, node, state.parentsByNode) && (kind === "write" || !callableValue || path.length < identity.path.length));
		};
		originalBuiltinReceiver = (node, state) => {
			if (node === undefined) return false;
			const receivers = builtinEffectIndex(state).receivers;
			const previous = receivers.get(node);
			if (previous !== undefined) return previous;
			const result = computeOriginalBuiltinReceiver(node, state);
			receivers.set(node, result);
			return result;
		};
		computeOriginalBuiltinReceiver = (node, state) => {
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return false;
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return false;
			const receiver = t.isIdentifier(callee.object) ? resolveSemanticBindingState(state, callee.object, callee.object.name) : undefined;
			const provenance = receiver === undefined ? undefined : evaluateSemanticProvenance(receiver, state);
			const sourceOrigin = provenance?.status === "module" ? provenance.origins[0] : semanticExpressionModuleOrigin(callee.object, state) ?? semanticRequireOrigin(callee.object, state)?.origin ?? semanticGlobalProcessOrigin(callee.object, state);
			if (sourceOrigin === undefined) return false;
			const origin = builtinNamespaceOrigin(sourceOrigin);
			const posixReceiver = origin.specifier === "path" && origin.importedPath.length === 1 && origin.importedPath[0] === "posix";
			if (origin.importedPath.length !== 0 && !posixReceiver) return false;
			const method = semanticStaticPropertyKey(callee.property, callee.computed);
			const identity = semanticRequireExportsIdentity(origin.specifier, [...origin.importedPath, method ?? ""]);
			if (method === null || !BUILTIN_RECEIVER_METHODS[posixReceiver ? "path/posix" : origin.specifier]?.has(method) || receiver?.memberWrites.some(({ path, node: write }) => affectsBuiltinPath(path, [method]) && !semanticTopLevelEffectFollowsCapture(node, write, state.parentsByNode)) || (builtinEffectIndex(state).writesByModule.get(identity.specifier) ?? []).some(({ path, node: write }) => affectsBuiltinPath(path, identity.path) && !semanticTopLevelEffectFollowsCapture(node, write, state.parentsByNode))) return false;
			return !node.arguments.some((argument) => {
				if (!t.isIdentifier(argument)) return false;
				const passed = resolveSemanticBindingState(state, argument, argument.name);
				if (passed === undefined) return false;
				const passedOrigin = evaluateSemanticProvenance(passed, state);
				return passedOrigin.status === "module" && builtinNamespaceOrigin(passedOrigin.origins[0]).specifier === origin.specifier && builtinNamespaceOrigin(passedOrigin.origins[0]).importedPath.length === 0;
			});
		};
		semanticExpressionModuleOrigin = (expression, state, visited = new Set()) => {
			const node = unwrapJavaScriptExpression(expression).node;
			const required = semanticRequireOrigin(node, state);
			if (required !== undefined) return required.origin;
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(state, node, node.name);
				if (binding === undefined || visited.has(binding.bindingId)) return undefined;
				const provenance = evaluateSemanticProvenance(binding, state);
				return provenance.status === "module" ? provenance.origins[0] : undefined;
			}
			if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
				const base = semanticExpressionModuleOrigin(node.object, state, visited);
				const key = semanticStaticPropertyKey(node.property, node.computed);
				return base === undefined || key === null ? undefined : {
					...base,
					importedPath: [...base.importedPath, key]
				};
			}
			return undefined;
		};
		isSemanticProcessObject = (node, state, family, key) => {
			if (!t.isIdentifier(node)) return false;
			const binding = resolveSemanticBindingState(state, node, node.name);
			const selected = key === undefined || key === null ? [family] : [family, key];
			if (binding === undefined) return semanticGlobalProcessOrigin(node, state) !== undefined && !requiredModuleChanged("process", selected, node, state);
			return builtinBindingPath(binding, state, ["process", "node:process"], node, selected)?.length === 0;
		};
		outerDataEffectBinding = (node, context) => {
			return scalarAssignedResultBinding(assignedSemanticResultBindings(node, context.ancestors, context.state));
		};
		traverseDataEffects = (program, context, visit) => {
			const callableStack = createSemanticCallableIdStack(context.callableIds, context.callableStack);
			context.ancestors.length = 0;
			traverseJavaScriptValueAst(program, context.state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					visit(node, parent);
					context.ancestors.push(node);
				},
				exit: (node) => {
					context.ancestors.pop();
					callableStack.exit(node);
				}
			});
		};
		dataEffectArgumentBindingId = (node, state) => t.isIdentifier(node) ? resolveSemanticBindingState(state, node, node.name)?.bindingId ?? null : null;
		dataEffectLiteralString = (node) => {
			if (node === undefined) return null;
			const literal = readExactJavaScriptLiteral(node);
			return literal.found && typeof literal.value === "string" ? literal.value : null;
		};
		dataEffectMemberCallee = (node) => t.isMemberExpression(node.callee) || t.isOptionalMemberExpression(node.callee) ? node.callee : null;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticAsyncEffects.js
var EVENT_REGISTER_METHODS, EVENT_REMOVE_METHODS, EVENT_LISTENER_METHODS, EVENT_METHODS, TIMER_SCHEDULE_METHODS, TIMER_CANCEL_METHODS, collectJavaScriptSemanticAsyncEffects, collectEvent, eventKind, emitterIdentity, collectTimer, resolveTimers, timerMethod, admittedTimerMethod, timerDelay, timerId;
function init_javascriptSemanticAsyncEffects() {
	return (init_javascriptSemanticAsyncEffects = __esmMin((() => {
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticAmbientWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticDataEffectHelpers();
		EVENT_REGISTER_METHODS = [
			"on",
			"once",
			"addListener",
			"prependListener",
			"prependOnceListener"
		];
		EVENT_REMOVE_METHODS = [
			"off",
			"removeListener",
			"removeAllListeners"
		];
		EVENT_LISTENER_METHODS = [
			...EVENT_REGISTER_METHODS,
			"off",
			"removeListener"
		];
		EVENT_METHODS = [
			...EVENT_REGISTER_METHODS,
			...EVENT_REMOVE_METHODS,
			"emit"
		];
		TIMER_SCHEDULE_METHODS = [
			"setTimeout",
			"setInterval",
			"setImmediate"
		];
		TIMER_CANCEL_METHODS = [
			"clearTimeout",
			"clearInterval",
			"clearImmediate"
		];
		collectJavaScriptSemanticAsyncEffects = (program, state, callables) => {
			const events = [];
			const timers = [];
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(callableIds);
			const ancestors = [];
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
						const ownerCallableId = callableStack.callables.at(-1) ?? null;
						collectEvent(node, ownerCallableId, state, events);
						collectTimer({
							node,
							ownerCallableId,
							state,
							output: timers,
							ancestors
						});
					}
					ancestors.push(node);
				},
				exit: (node) => {
					ancestors.pop();
					callableStack.exit(node);
				}
			});
			return {
				eventOperations: events,
				timerOperations: resolveTimers(timers)
			};
		};
		collectEvent = (node, ownerCallableId, state, output) => {
			const member = dataEffectMemberCallee(node);
			if (member === null) return;
			const method = EVENT_METHODS.find((candidate) => candidate === semanticStaticPropertyName(member.property, member.computed));
			if (method === undefined) return;
			const kind = eventKind(method);
			const eventArgument = node.arguments[0];
			const listenerArgument = EVENT_LISTENER_METHODS.includes(method) ? node.arguments[1] : undefined;
			const emitter = emitterIdentity(member.object, state);
			const eventName = dataEffectLiteralString(eventArgument);
			output.push({
				eventId: `event:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
				kind,
				method,
				location: range(node),
				ownerCallableId,
				emitterKey: emitter.key,
				emitterBindingId: emitter.bindingId,
				eventName,
				listenerBindingId: dataEffectArgumentBindingId(listenerArgument, state),
				listenerLocation: t.isNode(listenerArgument) ? range(listenerArgument) : null,
				resolution: eventName === null ? "unresolved" : emitter.complete ? "complete" : "partial"
			});
		};
		eventKind = (method) => {
			if (EVENT_REGISTER_METHODS.some((candidate) => candidate === method)) return "register";
			if (EVENT_REMOVE_METHODS.some((candidate) => candidate === method)) return "remove";
			return "dispatch";
		};
		emitterIdentity = (node, state) => {
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(state, node, node.name);
				if (binding !== undefined) {
					const read = semanticBindingAtRead(binding, node, state.parentsByNode);
					const origins = [...read.binding.initializers, ...read.binding.referenceInitializers];
					const replaced = binding.definitions.some(({ kind }) => kind === "assignment");
					const origin = origins.length === 1 ? origins[0] : undefined;
					const complete = !replaced || read.status === "ordered" && read.hasDefiniteInitializer && origin !== undefined;
					return {
						key: !replaced ? `binding:${binding.bindingId}` : complete ? `binding:${binding.bindingId}:origin:${origin?.node.start ?? -1}:${origin?.node.end ?? -1}` : `expression:${node.start ?? -1}:${node.end ?? -1}`,
						bindingId: binding.bindingId,
						complete
					};
				}
				return {
					key: `global:${node.name}`,
					bindingId: null,
					complete: !semanticResolutionBlocked(state, node, node.name)
				};
			}
			if (t.isThisExpression(node)) {
				let owner = state.parentsByNode.get(node);
				while (owner !== undefined && !t.isClass(owner) && !(t.isFunction(owner) && !t.isArrowFunctionExpression(owner))) owner = state.parentsByNode.get(owner);
				return {
					key: `this:${owner?.start ?? -1}:${owner?.end ?? -1}`,
					bindingId: null,
					complete: false
				};
			}
			return {
				key: `expression:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
				bindingId: null,
				complete: false
			};
		};
		collectTimer = (input) => {
			const { node, ownerCallableId, state, output, ancestors } = input;
			const method = timerMethod(node.callee, state);
			if (method === null) return;
			const kind = TIMER_SCHEDULE_METHODS.some((candidate) => candidate === method) ? "schedule" : "cancel";
			const projectedResultBindings = assignedSemanticResultBindings(node, ancestors, state);
			const handle = kind === "cancel" && t.isIdentifier(node.arguments[0]) ? resolveSemanticBindingState(state, node.arguments[0], node.arguments[0].name) : undefined;
			const handleRead = handle === undefined || !t.isIdentifier(node.arguments[0]) ? null : (() => {
				const snapshot = semanticBindingAtRead(handle, node.arguments[0], state.parentsByNode);
				const stableClosureCapture = !handle.mutable && handle.initializers.length === 1 && handle.referenceInitializers.length === 0;
				const origins = [...snapshot.binding.initializers, ...snapshot.binding.referenceInitializers];
				return {
					origins: origins.map(({ node: origin }) => origin),
					complete: snapshot.status === "ordered" || stableClosureCapture
				};
			})();
			output.push({
				node,
				method,
				kind,
				ownerCallableId,
				handleBindingId: kind === "schedule" ? scalarAssignedResultBinding(projectedResultBindings) : dataEffectArgumentBindingId(node.arguments[0], state),
				projectedResultBindings: kind === "schedule" ? semanticProjectedBindingFacts(projectedResultBindings.filter(({ projectionPath }) => projectionPath.length > 0)) : [],
				handleRead
			});
		};
		resolveTimers = (candidates) => {
			const schedules = new Map(candidates.filter(({ kind }) => kind === "schedule").map((candidate) => [candidate.node, candidate]));
			return candidates.map((candidate) => {
				const linked = candidate.handleRead?.origins.flatMap((origin) => {
					const schedule = schedules.get(origin);
					return schedule === undefined ? [] : [schedule];
				}) ?? [];
				const incompleteOrigins = candidate.handleRead !== null && candidate.handleRead.origins.length !== linked.length;
				return {
					timerId: timerId(candidate),
					kind: candidate.kind,
					method: candidate.method,
					location: range(candidate.node),
					ownerCallableId: candidate.ownerCallableId,
					handleBindingId: candidate.handleBindingId,
					projectedResultBindings: candidate.projectedResultBindings,
					linkedTimerId: linked.length === 1 && linked[0] !== undefined ? timerId(linked[0]) : null,
					delayMilliseconds: timerDelay(candidate),
					resolution: candidate.kind === "schedule" ? "complete" : linked.length === 1 && candidate.handleRead?.complete && !incompleteOrigins && !linked[0]?.projectedResultBindings.some(({ bindingId }) => bindingId === candidate.handleBindingId) ? "complete" : linked.length > 0 ? "partial" : "unresolved"
				};
			});
		};
		timerMethod = (callee, state) => {
			if (t.isIdentifier(callee)) {
				const binding = resolveSemanticBindingState(state, callee, callee.name);
				if (binding === undefined) {
					const method = admittedTimerMethod(callee.name);
					if (method === null) return null;
					return semanticResolutionBlocked(state, callee, callee.name) || !isUnmodifiedGlobalReference(callee, state, callee.name) ? null : method;
				}
			}
			return admittedTimerMethod(builtinDataEffectMethod(callee, state, ["timers", "node:timers"]) ?? "");
		};
		admittedTimerMethod = (value) => [...TIMER_SCHEDULE_METHODS, ...TIMER_CANCEL_METHODS].find((candidate) => candidate === value) ?? null;
		timerDelay = (candidate) => {
			if (candidate.kind !== "schedule" || candidate.method === "setImmediate") return null;
			const delay = candidate.node.arguments[1];
			return t.isNumericLiteral(delay) && Number.isFinite(delay.value) ? delay.value : null;
		};
		timerId = (candidate) => `timer:${candidate.kind}:${String(candidate.node.start ?? -1)}:${String(candidate.node.end ?? -1)}`;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCallResolution.js
var resolveLocalCallables, resolveCallables, resolveIdentifier, resolveAlternatives, resolveBindingCallables, missingBindingInitializer, parameterBindings, parameterAcceptsArgument, uniqueCallableIds;
function init_javascriptSemanticCallResolution() {
	return (init_javascriptSemanticCallResolution = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_unicodeCodePointOrder();
		init_javascriptSemanticProjection();
		init_javascriptSemanticMutationInitializers();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptStaticAnalysisHelpers();
		resolveLocalCallables = (input) => resolveCallables(input.node, {
			state: input.state,
			callableById: input.callableById,
			seenInitializers: input.seenInitializers,
			seenBindings: new Set(),
			bindingCache: input.bindingCache
		});
		resolveCallables = (node, context) => {
			const unwrapped = unwrapJavaScriptExpression(node).node;
			if (unwrapped !== node) return resolveCallables(unwrapped, context);
			const direct = semanticCallableIdForNode(node);
			if (direct !== null && context.callableById.has(direct)) return {
				callableIds: [direct],
				complete: true,
				reason: "Direct local callable."
			};
			if (t.isIdentifier(node)) return resolveIdentifier(node, context);
			if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) return resolveAlternatives(t.isConditionalExpression(node) ? node.consequent : node.left, t.isConditionalExpression(node) ? node.alternate : node.right, context);
			return {
				callableIds: [],
				complete: false,
				reason: `Unsupported ${node.type} call target.`
			};
		};
		resolveIdentifier = (node, context) => {
			const cached = context.bindingCache.get(node);
			if (cached !== undefined) return cached;
			const binding = resolveSemanticBindingState(context.state, node, node.name);
			if (binding === undefined) return {
				callableIds: [],
				complete: false,
				reason: `Unresolved call target ${node.name}.`
			};
			const read = semanticBindingAtRead(binding, node, context.state.parentsByNode);
			const selectsAll = read.binding === binding;
			if (selectsAll && context.seenBindings.has(binding)) return {
				callableIds: [],
				complete: false,
				cycleDependent: true,
				reason: `Call target initializer cycle at ${binding.name}.`
			};
			const candidates = resolveBindingCallables(read.binding, node, selectsAll ? {
				...context,
				seenBindings: new Set(context.seenBindings).add(binding)
			} : context);
			const covered = read.hasDefiniteInitializer;
			const resolution = candidates.complete && !covered ? {
				...candidates,
				complete: false,
				reason: `Call target ${binding.name} may retain an incoming value or an unordered assignment.`
			} : candidates;
			if (!resolution.cycleDependent) context.bindingCache.set(node, resolution);
			return resolution;
		};
		resolveAlternatives = (left, right, context) => {
			const candidates = [left, right].map((candidate) => resolveCallables(candidate, context));
			return {
				callableIds: uniqueCallableIds(candidates.flatMap(({ callableIds }) => callableIds)),
				complete: candidates.every(({ complete }) => complete),
				reason: "Conditional or logical call target has multiple candidates.",
				...candidates.some((candidate) => candidate.cycleDependent) ? { cycleDependent: true } : {}
			};
		};
		resolveBindingCallables = (binding, site, context) => {
			if (binding.initializers.length === 0) return missingBindingInitializer(binding);
			const candidates = binding.initializers.map((initializer) => {
				if (context.seenInitializers.has(initializer)) return {
					callableIds: [],
					complete: false,
					cycleDependent: true,
					reason: `Call target initializer cycle at ${binding.name}.`
				};
				return initializer.projection.length === 0 ? resolveCallables(initializer.node, {
					...context,
					seenInitializers: new Set([...context.seenInitializers, initializer])
				}) : {
					callableIds: [],
					complete: false,
					reason: `Projected call target ${binding.name} is unresolved.`
				};
			});
			const callableIds = uniqueCallableIds(candidates.flatMap((candidate) => candidate.callableIds));
			const complete = !binding.referenceInitializers.some((initializer) => initializer.assignment && semanticEffectTiming(site, initializer.node, context.state) !== "after") && candidates.every(({ complete }) => complete);
			const resolution = {
				callableIds,
				complete,
				reason: callableIds.length === 1 && complete ? "Unique local callable target." : `Call target ${binding.name} has ambiguous or unsupported assignments.`,
				...candidates.some((candidate) => candidate.cycleDependent) ? { cycleDependent: true } : {}
			};
			return resolution;
		};
		missingBindingInitializer = (binding) => ({
			callableIds: [],
			complete: false,
			reason: binding.kind === "import" ? `Call target ${binding.name} is imported from outside this source.` : `Call target ${binding.name} has no local initializer.`
		});
		parameterBindings = (callable, index, state) => {
			if (callable.bodyScopeId === null) return [];
			const scope = state.scopesById.get(callable.bodyScopeId);
			if (scope === undefined) return [];
			return [...scope.bindings.values()].filter((binding) => binding.kind === "parameter" && binding.definitions.some(({ kind, location }) => kind === "parameter" && parameterAcceptsArgument(callable, location, index, state))).sort((left, right) => compareUnicodeCodePoints(left.bindingId, right.bindingId));
		};
		parameterAcceptsArgument = (callable, location, argumentIndex, state) => {
			const node = state.callableNodesById.get(callable.callableId);
			if (!t.isFunction(node)) return false;
			const parameters = runtimeFunctionParameters(node);
			const parameterIndex = parameters.findIndex((parameter) => javascriptSourceRangeContains(range(parameter), location));
			if (parameterIndex === argumentIndex) return true;
			return parameterIndex >= 0 && parameterIndex < argumentIndex && t.isRestElement(parameters[parameterIndex]);
		};
		uniqueCallableIds = (values) => [...new Set(values)].sort(compareUnicodeCodePoints);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCalls.js
var collectJavaScriptSemanticCalls, callResultIsUsed, collectCallSite, collectCallResultFlow, retainedArguments, directLiteral, collectArgumentFlows, cachedParameterBindings, collectReturnFlows, collectCapture, collectDynamicProperty, collectDynamicScope, addFrontier, bindingIsWithinCallable, enclosingFunction, semanticCallSiteId;
function init_javascriptSemanticCalls() {
	return (init_javascriptSemanticCalls = __esmMin((() => {
		init_javascriptSemanticProjection();
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticCallResolution();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticCallableResults();
		init_javascriptSemanticDataEffectHelpers();
		init_javascriptSemanticPrimitives();
		collectJavaScriptSemanticCalls = (program, state, callables) => {
			const output = {
				callSites: [],
				argumentFlows: [],
				callReturnFlows: [],
				callResultFlows: [],
				closureCaptures: [],
				frontiers: []
			};
			const callableById = new Map(callables.map((callable) => [callable.callableId, callable]));
			const context = {
				state,
				callableById,
				output,
				bindingResolutionCache: new WeakMap(),
				parameterBindingCache: new Map(),
				ancestors: []
			};
			const callableStack = createSemanticCallableStack((callableId) => callableById.get(callableId));
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					const owner = enclosingFunction(callableStack.callables);
					collectCapture(node, parent, owner, context);
					collectDynamicProperty(node, owner, state, output);
					collectDynamicScope(node, owner, state, output);
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) collectCallSite(node, parent, owner, context);
					context.ancestors.push(node);
				},
				exit: (node) => {
					context.ancestors.pop();
					callableStack.exit(node);
				}
			});
			return {
				callSites: output.callSites,
				argumentFlows: output.argumentFlows,
				callReturnFlows: output.callReturnFlows,
				callResultFlows: output.callResultFlows,
				closureCaptures: output.closureCaptures,
				frontiers: output.frontiers
			};
		};
		callResultIsUsed = (call, parent, ancestors) => {
			let current = parent;
			let child = call;
			let index = ancestors.length - 1;
			while (current !== null && javaScriptExpressionWrapperTarget(current) !== undefined) {
				child = current;
				index -= 1;
				current = index >= 0 ? ancestors[index] ?? null : null;
			}
			if (t.isExpressionStatement(current)) return false;
			return !(t.isForStatement(current) && (current.init === child || current.update === child));
		};
		collectCallSite = (node, parent, owner, context) => {
			const { state, callableById, output } = context;
			const resolution = resolveLocalCallables({
				node: node.callee,
				state,
				callableById,
				seenInitializers: new Set(),
				bindingCache: context.bindingResolutionCache
			});
			const callSiteId = semanticCallSiteId(node);
			const argumentsValue = retainedArguments(node.arguments, state);
			const site = {
				callSiteId,
				kind: t.isNewExpression(node) ? "construct" : "call",
				callerCallableId: owner?.callableId ?? null,
				location: range(node),
				calleeLocation: range(node.callee),
				resultUsed: callResultIsUsed(node, parent, context.ancestors),
				resolution: resolution.callableIds.length === 1 && resolution.complete ? "exact" : resolution.callableIds.length > 0 ? "ambiguous" : "unresolved",
				calleeCallableIds: resolution.callableIds,
				arguments: argumentsValue
			};
			output.callSites.push(site);
			collectCallResultFlow(site, node, context);
			if (site.resolution !== "exact") addFrontier({
				kind: "dynamic-call",
				callableId: owner?.callableId ?? null,
				location: range(node.callee),
				reason: resolution.reason
			}, state, output);
			collectArgumentFlows(site, node, context);
			if (site.kind === "call") collectReturnFlows(site, callableById, state, output);
		};
		collectCallResultFlow = (site, node, context) => {
			for (const assigned of assignedSemanticResultBindings(node, context.ancestors, context.state).filter(({ projectionPath }) => projectionPath.length === 0)) {
				const binding = context.state.bindingsById.get(assigned.bindingId);
				if (binding === undefined) continue;
				const identifierRange = range(assigned.identifier);
				const definition = binding.definitions.find(({ location }) => location.start.line === identifierRange.start.line && location.start.column === identifierRange.start.column && location.end.line === identifierRange.end.line && location.end.column === identifierRange.end.column);
				if (definition === undefined) continue;
				context.output.callResultFlows.push({
					callSiteId: site.callSiteId,
					bindingId: binding.bindingId,
					definitionLocation: definition.location
				});
			}
		};
		retainedArguments = (nodes, state) => {
			const retained = [];
			for (const [index, node] of nodes.entries()) {
				if (node === null) continue;
				const valueNode = t.isExpression(node) && !t.isSpreadElement(node) ? unwrapJavaScriptExpression(node).node : null;
				retained.push({
					index,
					location: range(node),
					valueExpressionLocation: valueNode === null ? null : range(valueNode),
					spread: t.isSpreadElement(node),
					...valueNode === null ? {} : directLiteral(valueNode, state)
				});
			}
			return retained;
		};
		directLiteral = (node, state) => {
			const literal = readExactJavaScriptLiteral(node);
			if (!literal.found) return {};
			const parsed = semanticPrimitiveSet([literal.value]);
			if (parsed.status === "literal") return { literal: parsed.value };
			if (parsed.status === "unknown" && parsed.resourceLimit === "primitive-bytes") {
				state.valueResourceLimits.add(parsed.resourceLimit);
				return { literalResourceLimit: parsed.resourceLimit };
			}
			return {};
		};
		collectArgumentFlows = (site, node, context) => {
			const { callableById, output } = context;
			const retainedIndexes = new Set(site.arguments.map(({ index }) => index));
			let positionIsExact = true;
			for (const [index, argument] of node.arguments.entries()) {
				if (t.isSpreadElement(argument)) {
					positionIsExact = false;
					continue;
				}
				if (!positionIsExact || !retainedIndexes.has(index) || !t.isExpression(argument)) continue;
				for (const callableId of site.calleeCallableIds) {
					const callable = callableById.get(callableId);
					if (callable === undefined) continue;
					for (const parameter of cachedParameterBindings(callable, index, context)) {
						const definition = parameter.definitions.find(({ kind }) => kind === "parameter");
						if (definition === undefined) continue;
						output.argumentFlows.push({
							callSiteId: site.callSiteId,
							argumentIndex: index,
							argumentLocation: range(argument),
							callableId,
							parameterBindingId: parameter.bindingId,
							parameterLocation: definition.location
						});
					}
				}
			}
		};
		cachedParameterBindings = (callable, index, context) => {
			const key = `${callable.callableId}:${String(index)}`;
			const cached = context.parameterBindingCache.get(key);
			if (cached !== undefined) return cached;
			const bindings = parameterBindings(callable, index, context.state);
			context.parameterBindingCache.set(key, bindings);
			return bindings;
		};
		collectReturnFlows = (site, callableById, state, output) => {
			for (const callableId of site.calleeCallableIds) {
				const callable = callableById.get(callableId);
				if (callable === undefined) continue;
				const source = state.callableNodesById.get(callableId);
				const kind = source === undefined ? "value" : semanticCallableResultKind(source);
				if (kind !== "value") {
					addFrontier({
						kind: "dynamic-call",
						callableId: site.callerCallableId,
						location: site.location,
						reason: `Direct invocation produces ${kind}; body results require separate consumption.`
					}, state, output);
					continue;
				}
				for (const returnSite of callable.returnSites) {
					output.callReturnFlows.push({
						callSiteId: site.callSiteId,
						callableId,
						returnSiteId: returnSite.returnSiteId,
						returnLocation: returnSite.location
					});
				}
			}
		};
		collectCapture = (node, parent, owner, context) => {
			const { state, output } = context;
			if (!t.isIdentifier(node) || parent === null || owner === undefined || owner.bodyScopeId === null) return;
			if (semanticIdentifierRole(node, parent, () => context.ancestors) === null) return;
			const binding = resolveSemanticBindingState(state, node, node.name);
			if (binding === undefined || bindingIsWithinCallable(binding, owner.bodyScopeId, state)) return;
			output.closureCaptures.push({
				callableId: owner.callableId,
				bindingId: binding.bindingId,
				referenceLocation: range(node)
			});
		};
		collectDynamicProperty = (node, owner, state, output) => {
			if ((t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) && semanticStaticPropertyKey(node.property, node.computed) === null) addFrontier({
				kind: "dynamic-property",
				callableId: owner?.callableId ?? null,
				location: range(node.property),
				reason: "Computed member property is not a static string or number."
			}, state, output);
			else if ((t.isObjectProperty(node) || t.isObjectMethod(node)) && node.computed && semanticStaticPropertyKey(node.key, true) === null) addFrontier({
				kind: "dynamic-property",
				callableId: owner?.callableId ?? null,
				location: range(node.key),
				reason: "Computed object property is not a static string or number."
			}, state, output);
		};
		collectDynamicScope = (node, owner, state, output) => {
			const reason = t.isWithStatement(node) ? "`with` introduces a runtime binding environment; names inside are not statically resolvable." : state.opaqueEffects.sites.has(node) ? "`eval` can change bindings and reachable objects at runtime; its effects are not statically resolvable." : null;
			if (reason === null) return;
			addFrontier({
				kind: "dynamic-scope",
				callableId: owner?.callableId ?? null,
				location: range(node),
				reason
			}, state, output);
		};
		addFrontier = (frontier, state, output) => {
			output.frontiers.push(frontier);
		};
		bindingIsWithinCallable = (binding, bodyScopeId, state) => {
			let scope = state.scopesById.get(binding.scopeId);
			while (scope !== undefined) {
				if (scope.scopeId === bodyScopeId) return true;
				scope = scope.parentScopeId === null ? undefined : state.scopesById.get(scope.parentScopeId);
			}
			return false;
		};
		enclosingFunction = (stack) => stack.findLast(({ kind }) => kind !== "class");
		semanticCallSiteId = (node) => [
			"call",
			t.isNewExpression(node) ? "construct" : "call",
			String(node.start ?? -1),
			String(node.end ?? -1)
		].join(":");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticExpressionShapes.js
var commonJsWrapperParameterNames, createSemanticExpressionShapeResolver, optionsAfterOptionalArgv;
function init_javascriptSemanticExpressionShapes() {
	return (init_javascriptSemanticExpressionShapes = __esmMin((() => {
		init_javascriptSemanticOpaqueEffects();
		init_javascriptAstValues();
		init_javascriptModuleDeclaration();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptSourceParser();
		commonJsWrapperParameterNames = new Set([
			"exports",
			"require",
			"module",
			"__filename",
			"__dirname"
		]);
		createSemanticExpressionShapeResolver = (state) => {
			let blocked;
			const namedProofBlocked = () => {
				if (blocked !== undefined) return blocked;
				blocked = false;
				traverseJavaScriptAst(state.program, { enter(node) {
					blocked ||= isErasedJavaScriptDeclaration(node) || isUnmodeledJavaScriptRuntimeScope(node);
				} });
				return blocked;
			};
			const shape = (input) => {
				const seen = new Set();
				let node = input;
				let depth = 0;
				while (true) {
					const unwrapped = unwrapJavaScriptExpression(node);
					node = unwrapped.node;
					depth += unwrapped.depth;
					if (depth > 256) {
						state.valueResourceLimits.add("expression-depth");
						return "unknown";
					}
					if (seen.has(node)) return "unknown";
					seen.add(node);
					if (t.isArrayExpression(node)) return "array";
					if (!t.isIdentifier(node)) return "unknown";
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined || binding.referenceInitializers.length > 0) return "unknown";
					if (state.scopesById.get(binding.scopeId)?.kind === "program") {
						const context = javaScriptRuntimeContext(state.program);
						if (context === "unknown" || context === "commonjs" && commonJsWrapperParameterNames.has(binding.name)) return "unknown";
					}
					if (namedProofBlocked() || semanticOpaqueBindingReadMayHaveChanged(binding, node, state)) return "unknown";
					const initializer = semanticStableInitializer(binding, state);
					if (initializer === undefined || initializer.projection.length > 0) return "unknown";
					const read = semanticBindingAtRead(binding, node, state.parentsByNode);
					if (read.status !== "ordered" || !read.hasDefiniteInitializer) return "unknown";
					node = initializer.node;
					depth++;
				}
			};
			return {
				isArray: (node) => shape(node) === "array",
				isNullish: (input) => {
					const { node } = unwrapJavaScriptExpression(input);
					return isNullishJavaScriptSyntax(node) || isUnshadowedGlobal(node, state, "undefined") && !namedProofBlocked() && !semanticOpaqueNameMayHaveChanged(node, state);
				}
			};
		};
		optionsAfterOptionalArgv = (args, shapes) => {
			const [first, second, third] = args;
			if (t.isSpreadElement(first)) return first;
			if (second === undefined) return undefined;
			const options = shapes.isArray(second) || shapes.isNullish(second) ? third : second;
			return options === undefined ? undefined : unwrapJavaScriptExpression(options).node;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticChildProcesses.js
var CHILD_PROCESS_METHODS, CHILD_LISTENER_METHODS, collectJavaScriptSemanticChildProcesses, collectSpawns, immutableSpawn, collectInteractions, childInteraction, killSignalName, classifyInteraction, childProcessMethod, resolveChildCandidates, spawnArguments, environmentSupplied, stdioMode, forkRejectsStdioArray, unsetStdioMode, objectBinding, spawnId;
function init_javascriptSemanticChildProcesses() {
	return (init_javascriptSemanticChildProcesses = __esmMin((() => {
		init_javascriptSemanticCallableStack();
		init_javascriptSemanticExpressionShapes();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticDataEffectHelpers();
		CHILD_PROCESS_METHODS = [
			"spawn",
			"exec",
			"execFile",
			"fork"
		];
		CHILD_LISTENER_METHODS = [
			"on",
			"once",
			"addListener"
		];
		collectJavaScriptSemanticChildProcesses = (program, state, callables) => {
			const context = createSemanticExpressionShapeResolver(state);
			const candidates = collectSpawns(program, state, callables).filter((candidate) => !forkRejectsStdioArray(candidate, context));
			const childProcessSpawns = candidates.map((candidate) => immutableSpawn(candidate, context));
			return {
				childProcessSpawns,
				childProcessInteractions: collectInteractions(program, state, callables, candidates)
			};
		};
		collectSpawns = (program, state, callables) => {
			const output = [];
			const admittedCallables = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(admittedCallables);
			const ancestors = [];
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
						const method = childProcessMethod(node.callee, state);
						if (method !== null) {
							const projectedResultBindings = assignedSemanticResultBindings(node, ancestors, state);
							output.push({
								node,
								method,
								ownerCallableId: callableStack.callables.at(-1) ?? null,
								resultBindingId: scalarAssignedResultBinding(projectedResultBindings),
								projectedResultBindings: semanticProjectedBindingFacts(projectedResultBindings.filter(({ projectionPath }) => projectionPath.length > 0))
							});
						}
					}
					ancestors.push(node);
				},
				exit: (node) => {
					ancestors.pop();
					callableStack.exit(node);
				}
			});
			return output;
		};
		immutableSpawn = (candidate, context) => {
			const { options, argvCount } = spawnArguments(candidate, context);
			const command = dataEffectLiteralString(candidate.node.arguments[0]);
			return {
				processId: spawnId(candidate),
				method: candidate.method,
				location: range(candidate.node),
				ownerCallableId: candidate.ownerCallableId,
				resultBindingId: candidate.resultBindingId,
				projectedResultBindings: candidate.projectedResultBindings,
				command,
				argvCount,
				environmentSupplied: environmentSupplied(options, context),
				stdioMode: stdioMode(options, candidate.method, context),
				resolution: command === null ? "partial" : "complete"
			};
		};
		collectInteractions = (program, state, callables, spawns) => {
			const output = [];
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(callableIds);
			const spawnByNode = new WeakMap();
			const spawnsByBinding = new Map();
			for (const spawn of spawns) {
				spawnByNode.set(spawn.node, spawn);
				const ids = [...spawn.resultBindingId === null ? [] : [spawn.resultBindingId], ...spawn.projectedResultBindings.map(({ bindingId }) => bindingId)];
				for (const id of ids) {
					const existing = spawnsByBinding.get(id) ?? [];
					existing.push(spawn);
					spawnsByBinding.set(id, existing);
				}
			}
			const context = {
				state,
				spawnByNode,
				spawnsByBinding
			};
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
					const interaction = childInteraction(node, callableStack.callables.at(-1) ?? null, context);
					if (interaction === null) return;
					output.push(interaction);
				},
				exit: (node) => callableStack.exit(node)
			});
			return output;
		};
		childInteraction = (node, ownerCallableId, context) => {
			const { state } = context;
			const member = dataEffectMemberCallee(node);
			if (member === null) return null;
			const method = semanticStaticPropertyName(member.property, member.computed);
			const classification = classifyInteraction(method, node.arguments[0]);
			if (classification === null) return null;
			const binding = objectBinding(member.object, state);
			const { candidates: linked, complete } = resolveChildCandidates(member.object, context);
			if (linked.length === 0) return null;
			const { kind, interactionMethod, eventName } = classification;
			const listener = node.arguments[1];
			return {
				interactionId: `child:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
				kind,
				method: interactionMethod,
				location: range(node),
				ownerCallableId,
				processBindingId: binding?.bindingId ?? null,
				linkedProcessIds: linked.map((candidate) => spawnId(candidate)).sort(compareUnicodeCodePoints),
				eventName: kind === "listener" ? eventName : null,
				signalName: kind === "signal" ? killSignalName(node.arguments, state) : null,
				listenerLocation: kind === "listener" && t.isNode(listener) ? range(listener) : null,
				resolution: complete ? "complete" : "partial"
			};
		};
		killSignalName = (args, state) => {
			const [signal] = args;
			if (signal === undefined) return "SIGTERM";
			const expression = unwrapJavaScriptExpression(signal).node;
			if (t.isUnaryExpression(expression, { operator: "void" }) || isUnshadowedGlobal(expression, state, "undefined")) return "SIGTERM";
			return dataEffectLiteralString(signal);
		};
		classifyInteraction = (method, argument) => {
			if (method === "kill") return {
				kind: "signal",
				interactionMethod: "kill",
				eventName: null
			};
			const listenerMethod = CHILD_LISTENER_METHODS.find((candidate) => candidate === method);
			const eventName = dataEffectLiteralString(argument);
			return listenerMethod !== undefined && (eventName === "exit" || eventName === "error") ? {
				kind: "listener",
				interactionMethod: listenerMethod,
				eventName
			} : null;
		};
		childProcessMethod = (callee, state) => {
			const method = builtinDataEffectMethod(callee, state, ["child_process", "node:child_process"]);
			return CHILD_PROCESS_METHODS.find((candidate) => candidate === method) ?? null;
		};
		resolveChildCandidates = (node, context) => {
			const { state, spawnByNode, spawnsByBinding } = context;
			const candidates = new Set();
			const fallback = new Set();
			const pending = [node];
			const visited = new Set();
			let complete = true;
			while (pending.length > 0) {
				const current = unwrapJavaScriptExpression(pending.pop()).node;
				if (visited.has(current)) {
					complete = false;
					continue;
				}
				visited.add(current);
				if (t.isAwaitExpression(current)) {
					pending.push(current.argument);
					continue;
				}
				const direct = spawnByNode.get(current);
				if (direct !== undefined) {
					candidates.add(direct);
					continue;
				}
				const binding = t.isIdentifier(current) ? resolveSemanticBindingState(state, current, current.name) : undefined;
				if (binding === undefined) {
					complete = false;
					continue;
				}
				for (const candidate of spawnsByBinding.get(binding.bindingId) ?? []) fallback.add(candidate);
				const snapshot = semanticBindingAtRead(binding, current, state.parentsByNode);
				const selected = snapshot.binding;
				const initializers = [...selected.initializers, ...selected.referenceInitializers];
				if (initializers.length !== 1 || selected.referenceInitializers.length > 0) complete = false;
				const stable = semanticStableInitializer(binding, state);
				for (const initializer of initializers) {
					if (state.conditionallySkippedExpressions.has(initializer.node)) complete = false;
					if (initializer.projection.length > 0) {
						complete = false;
						continue;
					}
					if (!(stable === initializer && !binding.declarationKinds.has("var")) && snapshot.status !== "ordered") complete = false;
					pending.push(initializer.node);
				}
			}
			if (!complete) for (const candidate of fallback) candidates.add(candidate);
			return {
				candidates: [...candidates],
				complete: complete && candidates.size === 1
			};
		};
		spawnArguments = (candidate, context) => {
			const args = candidate.node.arguments;
			if (t.isSpreadElement(args[0])) return {
				options: args[0],
				argvCount: null
			};
			const second = args[1] && unwrapJavaScriptExpression(args[1]).node;
			const argv = candidate.method !== "exec" && t.isArrayExpression(second) ? second : undefined;
			const options = candidate.method === "exec" ? second : optionsAfterOptionalArgv(args, context);
			return {
				options,
				argvCount: argv !== undefined && !argv.elements.some((element) => t.isSpreadElement(element)) ? argv.elements.length : null
			};
		};
		environmentSupplied = (options, context) => {
			const lookup = staticObjectProperty(options, "env", context.isNullish);
			if (lookup.status !== "explicit") return false;
			const value = unwrapJavaScriptExpression(lookup.value).node;
			if (context.isNullish(value)) return false;
			return staticJavaScriptTruthiness(value) !== false;
		};
		stdioMode = (options, method, context) => {
			if (method === "exec" || method === "execFile") return "default";
			if (options === undefined) return "default";
			const expression = unwrapJavaScriptExpression(options).node;
			if (context.isNullish(expression)) return "default";
			const lookup = staticObjectProperty(expression, "stdio", context.isNullish);
			if (lookup.status === "missing") return unsetStdioMode(expression, method, context);
			if (lookup.status !== "explicit") return "dynamic";
			const value = unwrapJavaScriptExpression(lookup.value).node;
			if (context.isNullish(value)) return unsetStdioMode(expression, method, context);
			if (t.isStringLiteral(value)) return value.value;
			if (t.isArrayExpression(value)) return "array";
			if (method === "fork" && staticJavaScriptTruthiness(value) !== undefined) return unsetStdioMode(expression, method, context);
			return "dynamic";
		};
		forkRejectsStdioArray = (candidate, context) => {
			if (candidate.method !== "fork") return false;
			const { options } = spawnArguments(candidate, context);
			if (options === undefined) return false;
			const expression = unwrapJavaScriptExpression(options).node;
			if (context.isNullish(expression)) return false;
			const lookup = staticObjectProperty(expression, "stdio", context.isNullish);
			if (lookup.status !== "explicit") return false;
			const value = unwrapJavaScriptExpression(lookup.value).node;
			if (!t.isArrayExpression(value)) return false;
			const literals = value.elements.map((element) => element === null || t.isSpreadElement(element) ? undefined : readExactJavaScriptLiteral(element));
			if (literals.some((literal) => literal === undefined || !literal.found)) return false;
			return !literals.some((literal) => literal !== undefined && literal.found && literal.value === "ipc");
		};
		unsetStdioMode = (options, method, context) => {
			if (method !== "fork") return "default";
			const silent = staticObjectProperty(options, "silent", context.isNullish);
			if (silent.status === "missing") return "default";
			if (silent.status !== "explicit") return "dynamic";
			const value = unwrapJavaScriptExpression(silent.value).node;
			if (context.isNullish(value)) return "default";
			const truthy = staticJavaScriptTruthiness(value);
			if (truthy === undefined) return "dynamic";
			return truthy ? "pipe" : "default";
		};
		objectBinding = (node, state) => t.isIdentifier(node) ? resolveSemanticBindingState(state, node, node.name) : undefined;
		spawnId = (candidate) => `child:spawn:${String(candidate.node.start ?? -1)}:${String(candidate.node.end ?? -1)}`;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticFingerprints.js
/** Build bounded rename- and formatting-resistant components per callable, yielding between callables. */
function* collectJavaScriptSemanticFingerprintsSteps(input) {
	const { state, callables, calls, promises, events, timers, childProcessSpawns, childProcessInteractions, requestOperations, resourceOperations, parserPartial } = input;
	const callSitesByCaller = groupByOwner(calls.callSites, ({ callerCallableId }) => callerCallableId);
	const captureCountByCallable = countByOwner(calls.closureCaptures, ({ callableId }) => callableId);
	const promiseEffectsByOwner = groupByOwner(promises, ownerId);
	const eventEffectsByOwner = groupByOwner(events, ownerId);
	const timerEffectsByOwner = groupByOwner(timers, ownerId);
	const childProcessEffectsByOwner = groupByOwner([...childProcessSpawns, ...childProcessInteractions], ownerId);
	const networkEffectsByOwner = groupByOwner(requestOperations, ownerId);
	const resourceEffectsByOwner = groupByOwner(resourceOperations, ownerId);
	const fingerprints = [];
	for (const callable of callables) {
		if (callable.kind === "class") continue;
		const node = state.callableNodesById.get(callable.callableId);
		if (node === undefined) continue;
		yield;
		const syntax = yield* fingerprintSyntaxSteps(node);
		const promiseEffects = promiseEffectsByOwner.get(callable.callableId) ?? [];
		const eventEffects = eventEffectsByOwner.get(callable.callableId) ?? [];
		const timerEffects = timerEffectsByOwner.get(callable.callableId) ?? [];
		const childProcessEffects = childProcessEffectsByOwner.get(callable.callableId) ?? [];
		const networkEffects = networkEffectsByOwner.get(callable.callableId) ?? [];
		const resourceEffects = resourceEffectsByOwner.get(callable.callableId) ?? [];
		fingerprints.push({
			callableId: callable.callableId,
			status: parserPartial || callable.returnCoverage.status !== "complete" ? "partial" : "complete",
			components: {
				parameterArity: callableParameterArity(node),
				normalizedAstSha256: digest(syntax.normalizedTokens),
				controlFlowSha256: digest(syntax.controlFlowTokens),
				relationShapeSha256: digest(relationShape(callable, callSitesByCaller.get(callable.callableId) ?? [], captureCountByCallable.get(callable.callableId) ?? 0, promiseEffects)),
				literalSetSha256: digest([...new Set(syntax.literals)].sort(compareUnicodeCodePoints)),
				effects: [
					...isAsyncCallable(node) ? ["async"] : [],
					...childProcessEffects.length > 0 ? ["child-process"] : [],
					...eventEffects.length > 0 ? ["event"] : [],
					...networkEffects.length > 0 ? ["network"] : [],
					...promiseEffects.length > 0 ? ["promise"] : [],
					...resourceEffects.length > 0 ? ["resource"] : [],
					...timerEffects.length > 0 ? ["timer"] : []
				]
			},
			limitations: ["The fingerprint is a static candidate and does not prove behavioral equivalence.", ...parserPartial ? ["Incomplete semantic recovery makes this fingerprint partial."] : []]
		});
	}
	return fingerprints;
}
function* fingerprintSyntaxSteps(root) {
	const normalizedTokens = [];
	const controlFlowTokens = [];
	const literals = [];
	yield* traverseJavaScriptAstSteps(root, {
		skip: (node) => semanticCallableIdForNode(node) !== null,
		enter: (node, parent) => {
			normalizedTokens.push(normalizedNodeToken(node, parent));
			const control = controlFlowToken(node);
			if (control !== null) controlFlowTokens.push(control);
			const literal = semanticLiteral(node);
			if (literal !== null) literals.push(literal);
		}
	});
	return {
		normalizedTokens,
		controlFlowTokens,
		literals
	};
}
var ownerId, groupByOwner, countByOwner, normalizedNodeToken, primitiveAttribute, propertyIdentity, controlFlowToken, semanticLiteral, relationShape, callableParameterArity, isAsyncCallable, digest;
function init_javascriptSemanticFingerprints() {
	return (init_javascriptSemanticFingerprints = __esmMin((() => {
		init_javascriptAstValues();
		init_unicodeCodePointOrder();
		init_javascriptSemanticProjection();
		init_javascriptSemanticTraversal();
		ownerId = (value) => value.ownerCallableId;
		groupByOwner = (values, getOwner) => {
			const grouped = new Map();
			for (const value of values) {
				const owner = getOwner(value);
				const ownedValues = grouped.get(owner);
				if (ownedValues === undefined) grouped.set(owner, [value]);
				else ownedValues.push(value);
			}
			return grouped;
		};
		countByOwner = (values, getOwner) => {
			const counts = new Map();
			for (const value of values) {
				const owner = getOwner(value);
				counts.set(owner, (counts.get(owner) ?? 0) + 1);
			}
			return counts;
		};
		normalizedNodeToken = (node, parent) => {
			if (t.isIdentifier(node)) return propertyIdentity(node, parent) ? `property:${node.name}` : "identifier";
			if (t.isStringLiteral(node)) return propertyIdentity(node, parent) ? `property:${node.value}` : "string-literal";
			const attributes = [
				primitiveAttribute(node, "operator"),
				primitiveAttribute(node, "kind"),
				primitiveAttribute(node, "computed"),
				primitiveAttribute(node, "optional"),
				primitiveAttribute(node, "async"),
				primitiveAttribute(node, "generator"),
				primitiveAttribute(node, "delegate"),
				primitiveAttribute(node, "prefix")
			].filter((value) => value !== null);
			return [node.type, ...attributes].join(":");
		};
		primitiveAttribute = (node, key) => {
			const value = Reflect.get(node, key);
			return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? `${key}=${String(value)}` : null;
		};
		propertyIdentity = (node, parent) => {
			if (parent === null) return false;
			if ((t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) && parent.property === node) return !parent.computed || t.isStringLiteral(node);
			if ((t.isObjectProperty(parent) || t.isObjectMethod(parent) || t.isClassMethod(parent) || t.isClassProperty(parent)) && parent.key === node) return !parent.computed || t.isStringLiteral(node);
			return false;
		};
		controlFlowToken = (node) => {
			if (!t.isIfStatement(node) && !t.isConditionalExpression(node) && !t.isSwitchStatement(node) && !t.isSwitchCase(node) && !t.isLoop(node) && !t.isTryStatement(node) && !t.isCatchClause(node) && !t.isReturnStatement(node) && !t.isThrowStatement(node) && !t.isAwaitExpression(node) && !t.isYieldExpression(node) && !t.isLogicalExpression(node)) return null;
			const operator = primitiveAttribute(node, "operator");
			return operator === null ? node.type : `${node.type}:${operator}`;
		};
		semanticLiteral = (node) => {
			if (t.isDirectiveLiteral(node)) return `directive:${node.value}`;
			if (t.isStringLiteral(node)) return `string:${node.value}`;
			if (t.isNumericLiteral(node)) return `number:${String(node.value)}`;
			if (t.isBooleanLiteral(node)) return `boolean:${String(node.value)}`;
			if (t.isNullLiteral(node)) return "null";
			if (t.isBigIntLiteral(node)) return `bigint:${node.value}`;
			if (t.isRegExpLiteral(node)) return `regexp:${node.pattern}/${node.flags}`;
			if (t.isTemplateElement(node)) return `template:${node.value.cooked ?? node.value.raw}`;
			return null;
		};
		relationShape = (callable, callSites, captureCount, promises) => [
			`returns:${String(callable.returnSites.length)}:${callable.returnCoverage.status}`,
			...callSites.map(({ kind, resolution, arguments: args, calleeCallableIds }) => `call:${kind}:${resolution}:${String(args.length)}:${String(calleeCallableIds.length)}`),
			`captures:${String(captureCount)}`,
			...promises.map(({ kind, method, ownership, sourceResolution }) => `promise:${kind}:${method}:${ownership}:${sourceResolution}`)
		];
		callableParameterArity = (node) => t.isFunction(node) ? runtimeFunctionParameters(node).length : 0;
		isAsyncCallable = (node) => t.isFunction(node) && node.async;
		digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDataEffects.js
var collectJavaScriptSemanticDataEffects, collectConfigurations, configurationDetails, processConfigurationMember, isArrayIndexKey, collectDefaults, collectRequests, soleWriteReachesRead, collectResponseConsumers, collectBoundaries, boundaryDetails, requestMethod, requestFields, requestEndpoint;
function init_javascriptSemanticDataEffects() {
	return (init_javascriptSemanticDataEffects = __esmMin((() => {
		init_unicodeCodePointOrder();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticDataEffectHelpers();
		init_javascriptSemanticAmbientWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticPrimitives();
		collectJavaScriptSemanticDataEffects = (program, state, callables) => {
			const context = {
				state,
				callableIds: new Set(callables.map(({ callableId }) => callableId)),
				callableStack: [],
				ancestors: []
			};
			const configuration = collectConfigurations(program, context);
			const requests = collectRequests(program, context);
			return {
				configurationOperations: [...configuration.map(({ operation }) => operation), ...collectDefaults(program, context, configuration)],
				requestOperations: [...requests.map(({ operation }) => operation), ...collectResponseConsumers(program, context, requests)],
				boundaryOperations: collectBoundaries(program, context)
			};
		};
		collectConfigurations = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				const details = configurationDetails(node, context);
				if (details === null) return;
				const operation = {
					configId: `config:${details.kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: details.kind,
					location: range(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context),
					key: details.key,
					sourceConfigId: null,
					value: null,
					resolution: details.resolution
				};
				output.push({
					node,
					operation
				});
			});
			return output;
		};
		configurationDetails = (node, context) => {
			if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
				const processMember = processConfigurationMember(node, context.state);
				if (processMember !== null) return processMember;
			}
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return null;
			const fileMethod = builtinDataEffectMethod(node.callee, context.state, ["fs", "node:fs"]);
			return fileMethod === "readFile" || fileMethod === "readFileSync" ? {
				kind: "file",
				key: dataEffectLiteralString(node.arguments[0]),
				resolution: dataEffectLiteralString(node.arguments[0]) === null ? "partial" : "complete"
			} : null;
		};
		processConfigurationMember = (node, state) => {
			const object = node.object;
			if (!t.isMemberExpression(object) && !t.isOptionalMemberExpression(object)) return null;
			const family = semanticStaticPropertyName(object.property, object.computed);
			if (family !== "env" && family !== "argv") return null;
			const key = semanticStaticPropertyKey(node.property, node.computed);
			if (family === "argv" && key !== null && !isArrayIndexKey(key)) return null;
			if (!isSemanticProcessObject(object.object, state, family, key)) return null;
			return {
				kind: family === "env" ? "environment" : "argv",
				key,
				resolution: key === null ? "partial" : "complete"
			};
		};
		isArrayIndexKey = (key) => {
			if (!/^(?:0|[1-9][0-9]*)$/u.test(key)) return false;
			const index = Number(key);
			return Number.isSafeInteger(index) && index < 2 ** 32 - 1;
		};
		collectDefaults = (program, context, configurations) => {
			const output = [];
			const configurationsByNode = new Map(configurations.map((candidate) => [candidate.node, candidate]));
			traverseDataEffects(program, context, (node) => {
				if (!t.isLogicalExpression(node) || node.operator !== "??" && node.operator !== "||") return;
				const source = unwrapJavaScriptExpression(node.left).node;
				const candidate = configurationsByNode.get(source);
				if (candidate === undefined) return;
				const literal = readExactJavaScriptLiteral(node.right);
				const value = literal.found ? semanticPrimitiveSet([literal.value]) : {
					status: "unknown",
					reason: "Default is not an exact primitive."
				};
				recordSemanticValueLimit(context.state, value);
				output.push({
					configId: `config:default:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: "default",
					location: range(node.right),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context),
					key: candidate.operation.key,
					sourceConfigId: candidate.operation.configId,
					value: value.status === "literal" ? value.value : null,
					...value.status === "unknown" && value.resourceLimit !== undefined ? { valueResourceLimit: value.resourceLimit } : {},
					resolution: value.status === "literal" ? "complete" : "partial"
				});
			});
			return output;
		};
		collectRequests = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node) && !t.isNewExpression(node)) return;
				const method = requestMethod(node, context.state);
				if (method === null) return;
				const endpoint = requestEndpoint(node);
				output.push({
					node,
					operation: {
						requestId: `request:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
						kind: "request",
						method,
						location: range(node),
						ownerCallableId: context.callableStack.at(-1) ?? null,
						resultBindingId: outerDataEffectBinding(node, context),
						projectedResultBindings: semanticProjectedBindingFacts(assignedSemanticResultBindings(node, context.ancestors, context.state).filter(({ projectionPath }) => projectionPath.length > 0)),
						linkedRequestIds: [],
						endpoint,
						fields: requestFields(node, method, context.state),
						resolution: endpoint === null ? "partial" : "complete"
					}
				});
			});
			return output;
		};
		soleWriteReachesRead = (binding, read, context, request) => {
			if (binding === undefined || request === undefined) return false;
			const snapshot = semanticBindingAtRead(binding, read, context.state.parentsByNode);
			const initializers = snapshot.binding.initializers.filter(({ node }) => semanticEffectTiming(read, node, context.state) !== "after");
			const [initializer] = initializers;
			if (initializers.length !== 1 || initializer === undefined) return false;
			let source = unwrapJavaScriptExpression(initializer.node).node;
			while (t.isAwaitExpression(source)) source = unwrapJavaScriptExpression(source.argument).node;
			return source === request && !snapshot.binding.referenceInitializers.some(({ assignment, node }) => assignment && semanticEffectTiming(read, node, context.state) !== "after") && (semanticStableInitializer(binding, context.state) !== undefined || snapshot.hasDefiniteInitializer);
		};
		collectResponseConsumers = (program, context, requests) => {
			const requestsByBinding = new Map();
			for (const request of requests) {
				const bindingIds = [...request.operation.resultBindingId === null ? [] : [request.operation.resultBindingId], ...request.operation.projectedResultBindings.map(({ bindingId }) => bindingId)];
				for (const bindingId of bindingIds) {
					const existing = requestsByBinding.get(bindingId) ?? [];
					existing.push(request);
					requestsByBinding.set(bindingId, existing);
				}
			}
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const member = dataEffectMemberCallee(node);
				if (member === null || !t.isIdentifier(member.object)) return;
				const method = semanticStaticPropertyName(member.property, member.computed);
				if (method !== "json" && method !== "text" && method !== "arrayBuffer") return;
				const binding = resolveSemanticBindingState(context.state, member.object, member.object.name);
				const linked = binding === undefined ? [] : requestsByBinding.get(binding.bindingId) ?? [];
				if (linked.length === 0) return;
				const uniqueRequest = linked.length === 1 && !linked[0]?.operation.projectedResultBindings.some(({ bindingId }) => bindingId === binding?.bindingId) ? linked[0] : undefined;
				const soleWrite = soleWriteReachesRead(binding, member.object, context, uniqueRequest?.node);
				output.push({
					requestId: `response:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: "response-consumer",
					method,
					location: range(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context),
					projectedResultBindings: semanticProjectedBindingFacts(assignedSemanticResultBindings(node, context.ancestors, context.state).filter(({ projectionPath }) => projectionPath.length > 0)),
					linkedRequestIds: linked.map(({ operation }) => operation.requestId).sort(compareUnicodeCodePoints),
					endpoint: soleWrite ? uniqueRequest?.operation.endpoint ?? null : null,
					fields: [],
					resolution: uniqueRequest === undefined ? "partial" : "complete"
				});
			});
			return output;
		};
		collectBoundaries = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const details = boundaryDetails(node, context.state);
				if (details === null) return;
				output.push({
					boundaryId: `boundary:${details.kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: details.kind,
					method: details.method,
					location: range(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					sourceBindingId: dataEffectArgumentBindingId(node.arguments[0], context.state),
					resultBindingId: outerDataEffectBinding(node, context),
					resolution: details.resolution
				});
			});
			return output;
		};
		boundaryDetails = (node, state) => {
			if (t.isIdentifier(node.callee)) {
				const name = node.callee.name;
				const unbound = resolveSemanticBindingState(state, node.callee, name) === undefined && !semanticResolutionBlocked(state, node.callee, name);
				if (unbound && [
					"String",
					"Number",
					"Boolean",
					"parseInt",
					"parseFloat"
				].includes(name) && isUnmodifiedGlobalReference(node.callee, state, name)) return {
					kind: "coerce",
					method: name,
					resolution: "complete"
				};
			}
			const member = dataEffectMemberCallee(node);
			if (member === null) return null;
			const method = semanticStaticPropertyName(member.property, member.computed);
			if (method === "parse" && t.isIdentifier(member.object, { name: "JSON" }) && resolveSemanticBindingState(state, member.object, "JSON") === undefined && !semanticResolutionBlocked(state, member.object, "JSON") && isUnmodifiedGlobalReference(node.callee, state, ["JSON", "parse"])) return {
				kind: "parse",
				method: "JSON.parse",
				resolution: "complete"
			};
			if (method === "parse" || method === "safeParse") return {
				kind: "parse",
				method,
				resolution: "partial"
			};
			if (method === "validate" || method === "assert" || method === "is") return {
				kind: "validate",
				method,
				resolution: "partial"
			};
			return null;
		};
		requestMethod = (node, state) => {
			if (t.isIdentifier(node.callee)) {
				const name = node.callee.name;
				const unbound = resolveSemanticBindingState(state, node.callee, name) === undefined && !semanticResolutionBlocked(state, node.callee, name);
				const global = t.isNewExpression(node) ? "WebSocket" : "fetch";
				if (unbound && name === global && isUnmodifiedGlobalReference(node.callee, state, name)) return global;
			}
			const method = builtinDataEffectMethod(node.callee, state, [
				"http",
				"https",
				"node:http",
				"node:https"
			]);
			return method === "request" || method === "get" ? method : null;
		};
		requestFields = (node, method, state) => {
			const candidate = method === "fetch" || method === "WebSocket" ? node.arguments[1] : t.isObjectExpression(node.arguments[0]) ? node.arguments[0] : node.arguments[1];
			if (!t.isObjectExpression(candidate)) return [];
			return candidate.properties.flatMap((property) => {
				if (!t.isObjectProperty(property)) return [];
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (name === null) return [];
				return [{
					name,
					sourceBindingId: t.isIdentifier(property.value) ? resolveSemanticBindingState(state, property.value, property.value.name)?.bindingId ?? null : null
				}];
			});
		};
		requestEndpoint = (node) => t.isObjectExpression(node.arguments[0]) ? null : dataEffectLiteralString(node.arguments[0]);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticPromises.js
var collectJavaScriptSemanticPromises, collectCandidates, promiseCandidateDetails, isPromiseProducer, semanticPromiseId, promiseOwnership, ownershipAtAncestor, isUnmodeledCall, assignedPromiseBinding, returnedPromiseOwnership, outerConsumesCandidate, emptyOwnership, indexReturnSites, createReturnSiteLookup, indexCallablesById, promiseSources, aggregateSources, resolvePromiseExpression, promiseResolutionContext, combinePromiseResolutions, completePromise, unresolvedPromise, isObviouslyNonPromise;
function init_javascriptSemanticPromises() {
	return (init_javascriptSemanticPromises = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_javascriptSemanticProjection();
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticAmbientWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticDataEffectHelpers();
		collectJavaScriptSemanticPromises = (program, state, callables) => {
			const candidates = collectCandidates(program, state, callables);
			const returnSiteIdFor = createReturnSiteLookup(callables);
			const candidateByNode = new WeakMap();
			for (const candidate of candidates) candidateByNode.set(candidate.node, candidate);
			return candidates.map((candidate) => {
				const ownership = promiseOwnership(candidate, candidateByNode, state, returnSiteIdFor);
				const sources = promiseSources(candidate, candidateByNode, state);
				return {
					promiseId: candidate.promiseId,
					kind: candidate.kind,
					method: candidate.method,
					location: range(candidate.node),
					ownerCallableId: candidate.ownerCallableId,
					...ownership,
					sourcePromiseIds: [...new Set(sources.promiseIds)].sort(compareUnicodeCodePoints),
					sourceResolution: sources.status
				};
			});
		};
		collectCandidates = (program, state, callables) => {
			const output = [];
			const admittedCallables = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(admittedCallables);
			const ancestors = [];
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					const details = promiseCandidateDetails(node, state);
					if (details !== null) {
						output.push({
							node,
							...details,
							promiseId: semanticPromiseId(details.kind, node),
							ownerCallableId: callableStack.callables.at(-1) ?? null,
							ancestors: [...ancestors]
						});
					}
					ancestors.push(node);
				},
				exit: (node) => {
					ancestors.pop();
					callableStack.exit(node);
				}
			});
			return output;
		};
		promiseCandidateDetails = (node, state) => {
			if (t.isNewExpression(node) && t.isIdentifier(node.callee, { name: "Promise" }) && isUnmodifiedGlobalReference(node.callee, state, "Promise")) return {
				kind: "constructor",
				method: "new"
			};
			if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
				const member = dataEffectMemberCallee(node);
				if (member === null) return null;
				const method = semanticStaticPropertyName(member.property, member.computed);
				if (t.isIdentifier(member.object, { name: "Promise" }) && isUnmodifiedGlobalReference(node.callee, state, ["Promise", method ?? ""])) {
					if (method === "all" || method === "allSettled") return {
						kind: "aggregate",
						method
					};
					if (method === "resolve" || method === "reject") return {
						kind: "static",
						method
					};
				}
				if (method === "then" || method === "catch" || method === "finally") return {
					kind: "chain",
					method
				};
			}
			if (t.isAwaitExpression(node) && !isPromiseProducer(node.argument, state)) return {
				kind: "awaited-expression",
				method: "await"
			};
			return null;
		};
		isPromiseProducer = (node, state) => promiseCandidateDetails(unwrapJavaScriptExpression(node).node, state) !== null;
		semanticPromiseId = (kind, node) => `promise:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`;
		promiseOwnership = (candidate, candidateByNode, state, returnSiteIdFor) => {
			if (candidate.kind === "awaited-expression") return emptyOwnership("awaited");
			const context = {
				candidate,
				candidateByNode,
				state,
				returnSiteIdFor
			};
			for (let index = candidate.ancestors.length - 1; index >= 0; index -= 1) {
				const ancestor = candidate.ancestors[index];
				if (ancestor === undefined) continue;
				const ownership = ownershipAtAncestor(ancestor, context);
				if (ownership === "boundary") break;
				if (ownership !== null) return ownership;
			}
			return emptyOwnership("unknown");
		};
		ownershipAtAncestor = (ancestor, context) => {
			const { candidate, candidateByNode, state, returnSiteIdFor } = context;
			if (t.isAwaitExpression(ancestor)) return unwrapJavaScriptExpression(ancestor.argument).node === candidate.node ? emptyOwnership("awaited") : "boundary";
			const outer = candidateByNode.get(ancestor);
			if (outer !== undefined && outer.ownerCallableId === candidate.ownerCallableId && outerConsumesCandidate(outer, candidate)) return outer.kind === "chain" ? emptyOwnership("chained") : emptyOwnership("aggregated");
			if (isUnmodeledCall(ancestor, outer)) return "boundary";
			const assigned = assignedPromiseBinding(ancestor, candidate.node, state);
			if (assigned !== undefined) return {
				ownership: "assigned",
				ownerBindingId: assigned,
				returnSiteId: null
			};
			if (t.isReturnStatement(ancestor)) {
				if (ancestor.argument == null || unwrapJavaScriptExpression(ancestor.argument).node !== candidate.node) return "boundary";
				return returnedPromiseOwnership(candidate.ownerCallableId, range(ancestor), returnSiteIdFor);
			}
			if (t.isExpressionStatement(ancestor)) return unwrapJavaScriptExpression(ancestor.expression).node === candidate.node ? emptyOwnership("detached") : "boundary";
			const callableId = semanticCallableIdForNode(ancestor);
			if (callableId === null || callableId !== candidate.ownerCallableId) return null;
			return t.isArrowFunctionExpression(ancestor) && unwrapJavaScriptExpression(ancestor.body).node === candidate.node ? returnedPromiseOwnership(candidate.ownerCallableId, range(ancestor.body), returnSiteIdFor) : "boundary";
		};
		isUnmodeledCall = (node, candidate) => candidate === undefined && (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node));
		assignedPromiseBinding = (ancestor, candidate, state) => {
			if (!t.isVariableDeclarator(ancestor) && !t.isAssignmentExpression(ancestor)) return undefined;
			const source = t.isVariableDeclarator(ancestor) ? ancestor.init : ancestor.right;
			if (source == null) return undefined;
			if (unwrapJavaScriptExpression(source).node !== candidate) return undefined;
			return scalarAssignedResultBinding(assignedSemanticResultBindings(source, [ancestor], state));
		};
		returnedPromiseOwnership = (callableId, location, returnSiteIdFor) => ({
			ownership: "returned",
			ownerBindingId: null,
			returnSiteId: returnSiteIdFor(callableId, location)
		});
		outerConsumesCandidate = (outer, candidate) => {
			if (outer.kind === "chain" && (t.isCallExpression(outer.node) || t.isOptionalCallExpression(outer.node))) {
				const member = dataEffectMemberCallee(outer.node);
				return member !== null && unwrapJavaScriptExpression(member.object).node === candidate.node;
			}
			if (outer.kind === "aggregate" && (t.isCallExpression(outer.node) || t.isOptionalCallExpression(outer.node))) {
				const input = outer.node.arguments[0];
				return t.isArrayExpression(input) && input.elements.some((element) => element !== null && !t.isSpreadElement(element) && unwrapJavaScriptExpression(element).node === candidate.node);
			}
			return false;
		};
		emptyOwnership = (ownership) => ({
			ownership,
			ownerBindingId: null,
			returnSiteId: null
		});
		indexReturnSites = (callable) => {
			const output = new Map();
			for (const site of callable.returnSites) {
				const key = javascriptSourceRangeKey(site.location);
				if (!output.has(key)) output.set(key, site.returnSiteId);
			}
			return output;
		};
		createReturnSiteLookup = (callables) => {
			let callablesById;
			let returnSiteIdsByCallable;
			return (callableId, location) => {
				if (callableId === null) return null;
				callablesById ??= indexCallablesById(callables);
				const callable = callablesById.get(callableId);
				if (callable === undefined) return null;
				returnSiteIdsByCallable ??= new Map();
				let returnSiteIds = returnSiteIdsByCallable.get(callableId);
				if (returnSiteIds === undefined) {
					returnSiteIds = indexReturnSites(callable);
					returnSiteIdsByCallable.set(callableId, returnSiteIds);
				}
				return returnSiteIds.get(javascriptSourceRangeKey(location)) ?? null;
			};
		};
		indexCallablesById = (callables) => {
			const output = new Map();
			for (const callable of callables) {
				if (output.has(callable.callableId)) continue;
				output.set(callable.callableId, callable);
			}
			return output;
		};
		promiseSources = (candidate, candidateByNode, state) => {
			if (candidate.kind === "chain") {
				const member = t.isCallExpression(candidate.node) || t.isOptionalCallExpression(candidate.node) ? dataEffectMemberCallee(candidate.node) : null;
				return member === null ? unresolvedPromise() : resolvePromiseExpression(member.object, promiseResolutionContext(candidate, candidateByNode, state));
			}
			if (candidate.kind === "aggregate") return aggregateSources(candidate, candidateByNode, state);
			if (candidate.kind === "awaited-expression") return t.isAwaitExpression(candidate.node) ? resolvePromiseExpression(candidate.node.argument, promiseResolutionContext(candidate, candidateByNode, state)) : unresolvedPromise();
			return {
				promiseIds: [],
				status: "complete"
			};
		};
		aggregateSources = (candidate, candidateByNode, state) => {
			if (!t.isCallExpression(candidate.node) && !t.isOptionalCallExpression(candidate.node)) return unresolvedPromise();
			const input = candidate.node.arguments[0];
			if (!t.isArrayExpression(input)) return unresolvedPromise();
			const resolutions = input.elements.map((element) => {
				if (element === null) return completePromise();
				if (t.isSpreadElement(element)) return unresolvedPromise();
				if (isObviouslyNonPromise(element)) return completePromise();
				return resolvePromiseExpression(element, promiseResolutionContext(candidate, candidateByNode, state));
			});
			return combinePromiseResolutions(resolutions);
		};
		resolvePromiseExpression = (rawNode, context) => {
			const { current, candidateByNode, state, seenBindings } = context;
			const node = unwrapJavaScriptExpression(rawNode).node;
			const direct = candidateByNode.get(node);
			if (direct !== undefined && direct.promiseId !== current.promiseId) return {
				promiseIds: [direct.promiseId],
				status: "complete"
			};
			if (!t.isIdentifier(node)) return unresolvedPromise();
			const binding = resolveSemanticBindingState(state, node, node.name);
			if (binding === undefined || seenBindings.has(binding.bindingId)) return unresolvedPromise();
			const read = semanticBindingAtRead(binding, node, state.parentsByNode);
			if (read.status !== "ordered" || !read.hasDefiniteInitializer || read.binding.initializers.length !== 1) return unresolvedPromise();
			const initializer = read.binding.initializers[0];
			if (initializer === undefined || initializer.projection.length > 0) return unresolvedPromise();
			const nestedSeen = new Set(seenBindings);
			nestedSeen.add(binding.bindingId);
			return resolvePromiseExpression(initializer.node, {
				...context,
				seenBindings: nestedSeen
			});
		};
		promiseResolutionContext = (current, candidateByNode, state) => ({
			current,
			candidateByNode,
			state,
			seenBindings: new Set()
		});
		combinePromiseResolutions = (resolutions) => ({
			promiseIds: resolutions.flatMap(({ promiseIds }) => promiseIds),
			status: resolutions.some(({ status }) => status === "unresolved") ? resolutions.some(({ status }) => status === "complete") ? "partial" : "unresolved" : resolutions.some(({ status }) => status === "partial") ? "partial" : "complete"
		});
		completePromise = () => ({
			promiseIds: [],
			status: "complete"
		});
		unresolvedPromise = () => ({
			promiseIds: [],
			status: "unresolved"
		});
		isObviouslyNonPromise = (node) => t.isLiteral(node) || t.isObjectExpression(node) || t.isFunction(node) || t.isClassExpression(node);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticObjects.js
var collectJavaScriptSemanticObjects, collectMember, collectDestructuring, addObjectOperation, expressionObjectIdentity;
function init_javascriptSemanticObjects() {
	return (init_javascriptSemanticObjects = __esmMin((() => {
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		collectJavaScriptSemanticObjects = (program, state, callables) => {
			const output = [];
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(callableIds);
			const context = {
				state,
				output,
				writeTargets: new Map()
			};
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					const ownerCallableId = callableStack.callables.at(-1) ?? null;
					const writeTarget = semanticWriteSiteTarget(node);
					if (writeTarget !== null) {
						for (const leaf of semanticWriteTargets(writeTarget)) if (!t.isIdentifier(leaf)) context.writeTargets.set(leaf, node);
					}
					if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) collectMember(node, parent, ownerCallableId, context);
					else if (t.isSpreadElement(node) && parent !== null && t.isObjectExpression(parent)) {
						const identity = expressionObjectIdentity(node.argument, state);
						addObjectOperation({
							node,
							kind: "spread",
							ownerCallableId,
							objectBindingId: identity.bindingId,
							targetBindingId: null,
							propertyPath: identity.path
						}, state, output);
					} else if (t.isVariableDeclarator(node) && (t.isObjectPattern(node.id) || t.isArrayPattern(node.id))) collectDestructuring(node.id, node.init, ownerCallableId, state, output);
					else if (t.isAssignmentExpression(node, { operator: "=" }) && (t.isObjectPattern(node.left) || t.isArrayPattern(node.left))) collectDestructuring(node.left, node.right, ownerCallableId, state, output);
				},
				exit: (node) => callableStack.exit(node)
			});
			return output;
		};
		collectMember = (node, parent, ownerCallableId, context) => {
			const { state, output } = context;
			if ((t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) && parent.object === node) return;
			const identity = expressionObjectIdentity(node, state);
			const writeSite = context.writeTargets.get(node);
			context.writeTargets.delete(node);
			const write = writeSite !== undefined;
			const readsBeforeWrite = writeSite !== undefined && semanticWriteSiteReadsFirst(writeSite);
			if (readsBeforeWrite) addObjectOperation({
				node,
				kind: "read",
				ownerCallableId,
				objectBindingId: identity.bindingId,
				targetBindingId: null,
				propertyPath: identity.path
			}, state, output);
			addObjectOperation({
				node,
				kind: write ? "write" : "read",
				ownerCallableId,
				objectBindingId: identity.bindingId,
				targetBindingId: null,
				propertyPath: identity.path
			}, state, output);
		};
		collectDestructuring = (root, initializer, ownerCallableId, state, output) => {
			const source = expressionObjectIdentity(initializer, state);
			const pending = [{
				pattern: root,
				path: []
			}];
			while (pending.length > 0) {
				const next = pending.pop();
				if (next === undefined) break;
				const { path } = next;
				const occurrence = unwrapJavaScriptExpression(next.pattern).node;
				const pattern = t.isAssignmentPattern(occurrence) ? unwrapJavaScriptExpression(occurrence.left).node : occurrence;
				if (t.isObjectPattern(pattern)) {
					for (const property of pattern.properties.toReversed()) {
						if (!t.isObjectProperty(property)) continue;
						const name = semanticStaticPropertyKey(property.key, property.computed);
						if (name !== null) pending.push({
							pattern: property.value,
							path: [...path, name]
						});
					}
					continue;
				}
				if (t.isArrayPattern(pattern)) {
					for (let index = pattern.elements.length - 1; index >= 0; index -= 1) {
						const element = pattern.elements[index];
						if (element !== null && element !== undefined && !t.isRestElement(element)) pending.push({
							pattern: element,
							path: [...path, String(index)]
						});
					}
					continue;
				}
				if (!t.isIdentifier(pattern)) continue;
				addObjectOperation({
					node: occurrence,
					kind: "destructure",
					ownerCallableId,
					objectBindingId: source.bindingId,
					targetBindingId: resolveSemanticBindingState(state, pattern, pattern.name)?.bindingId ?? null,
					propertyPath: source.path === null ? null : [...source.path, ...path]
				}, state, output);
			}
		};
		addObjectOperation = (input, state, output) => {
			output.push({
				objectOperationId: [
					"object",
					input.kind,
					String(input.node.start ?? -1),
					String(input.node.end ?? -1)
				].join(":"),
				kind: input.kind,
				location: range(input.node),
				ownerCallableId: input.ownerCallableId,
				objectBindingId: input.objectBindingId,
				targetBindingId: input.targetBindingId,
				propertyPath: input.propertyPath,
				resolution: input.objectBindingId === null || input.propertyPath === null || input.kind === "destructure" && input.targetBindingId === null ? "partial" : "complete"
			});
		};
		expressionObjectIdentity = (node, state) => {
			const path = [];
			let current = node;
			let staticPath = true;
			while (current !== null && current !== undefined) {
				current = unwrapJavaScriptExpression(current).node;
				if (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
					const name = semanticStaticPropertyKey(current.property, current.computed);
					if (name === null) staticPath = false;
					else path.push(name);
					current = current.object;
				} else break;
			}
			return {
				bindingId: t.isIdentifier(current) ? resolveSemanticBindingState(state, current, current.name)?.bindingId ?? null : null,
				path: staticPath ? path.reverse() : null
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticResources.js
var RELEASE_METHODS, releaseMethodsFor, collectJavaScriptSemanticResources, collectAcquisitions, collectReleases, holdsOnlyAcquisitions, isNullishPlaceholder, immutableAcquisition, acquisitionMethod, resourceCandidateId;
function init_javascriptSemanticResources() {
	return (init_javascriptSemanticResources = __esmMin((() => {
		init_javascriptBuiltinResourceMethods();
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticState();
		init_javascriptSemanticDataEffectHelpers();
		init_javascriptStaticAnalysisHelpers();
		RELEASE_METHODS = [
			"close",
			"destroy",
			"end"
		];
		releaseMethodsFor = (acquisition) => {
			const key = `${acquisition.specifier}:${acquisition.method}`;
			const table = BUILTIN_RESOURCE_RELEASE_METHODS;
			return table[key] ?? [];
		};
		collectJavaScriptSemanticResources = (program, state, callables) => {
			const context = {
				state,
				callableIds: new Set(callables.map(({ callableId }) => callableId)),
				callableStack: [],
				ancestors: []
			};
			const acquisitions = collectAcquisitions(program, context);
			return [...acquisitions.map(immutableAcquisition), ...collectReleases(program, context, acquisitions)];
		};
		collectAcquisitions = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const reference = acquisitionMethod(node.callee, context.state);
				if (reference === null) return;
				output.push({
					node,
					specifier: reference.specifier,
					method: reference.method,
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context)
				});
			});
			return output;
		};
		collectReleases = (program, context, acquisitions) => {
			const byBinding = new Map();
			for (const acquisition of acquisitions) {
				if (acquisition.resultBindingId === null) continue;
				const existing = byBinding.get(acquisition.resultBindingId) ?? [];
				existing.push(acquisition);
				byBinding.set(acquisition.resultBindingId, existing);
			}
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const member = dataEffectMemberCallee(node);
				if (member === null || !t.isIdentifier(member.object)) return;
				const method = RELEASE_METHODS.find((candidate) => candidate === semanticStaticPropertyName(member.property, member.computed));
				if (method === undefined) return;
				const binding = resolveSemanticBindingState(context.state, member.object, member.object.name);
				const candidates = binding === undefined ? [] : byBinding.get(binding.bindingId) ?? [];
				if (binding === undefined || candidates.length === 0) return;
				const linked = candidates.filter((acquisition) => releaseMethodsFor(acquisition).includes(method));
				if (linked.length === 0) return;
				output.push({
					resourceId: `resource:release:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: "release",
					method,
					location: range(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: binding.bindingId,
					linkedResourceIds: linked.map(resourceCandidateId).sort(),
					resolution: linked.length === 1 && holdsOnlyAcquisitions(binding, linked, context.state) ? "complete" : "partial"
				});
			});
			return output;
		};
		holdsOnlyAcquisitions = (binding, linked, state) => [...binding.initializers, ...binding.referenceInitializers].every(({ node, projection }) => {
			if (projection.length > 0) return false;
			let value = unwrapJavaScriptExpression(node).node;
			if (t.isAwaitExpression(value)) value = unwrapJavaScriptExpression(value.argument).node;
			return isNullishPlaceholder(value, state) || linked.some((acquisition) => acquisition.node === value);
		});
		isNullishPlaceholder = (value, state) => t.isNullLiteral(value) || t.isUnaryExpression(value, { operator: "void" }) || isUnmodifiedGlobalReference(value, state, "undefined");
		immutableAcquisition = (candidate) => ({
			resourceId: resourceCandidateId(candidate),
			kind: "acquire",
			method: candidate.method,
			location: range(candidate.node),
			ownerCallableId: candidate.ownerCallableId,
			resultBindingId: candidate.resultBindingId,
			linkedResourceIds: [],
			resolution: "complete"
		});
		acquisitionMethod = (callee, state) => {
			for (const specifier of BUILTIN_RESOURCE_SPECIFIERS) {
				const method = builtinDataEffectMethod(callee, state, [specifier]);
				if (method !== null && BUILTIN_RESOURCE_METHODS[specifier].includes(method)) return {
					specifier,
					method
				};
			}
			return null;
		};
		resourceCandidateId = (candidate) => `resource:acquire:${String(candidate.node.start ?? -1)}:${String(candidate.node.end ?? -1)}`;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDerivedAnalysis.js
/** Compose bounded semantic passes after lexical definitions are available. */
/**
* Collect derived semantics with a yield between collectors. Each collector
* completes before the next starts, so results equal the synchronous form.
*/
function* collectJavaScriptDerivedSemanticsSteps(program, state, callables, references, parserPartial, expressionNodeBudget = JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticNodesPerFile) {
	const calls = collectJavaScriptSemanticCalls(program, state, callables);
	yield;
	const promiseOperations = collectJavaScriptSemanticPromises(program, state, callables);
	yield;
	const asyncEffects = collectJavaScriptSemanticAsyncEffects(program, state, callables);
	yield;
	const childProcesses = collectJavaScriptSemanticChildProcesses(program, state, callables);
	yield;
	const dataEffects = collectJavaScriptSemanticDataEffects(program, state, callables);
	yield;
	const resourceOperations = collectJavaScriptSemanticResources(program, state, callables);
	yield;
	const objectOperations = collectJavaScriptSemanticObjects(program, state, callables);
	yield;
	const assignmentFlows = yield* collectAssignmentFlowsSteps(program, state, callables);
	const expressionFlows = yield* collectExpressionFlowsSteps(program, state, callables, expressionNodeBudget);
	const initializerFlows = expressionFlows.initializers;
	const functionFingerprints = yield* collectJavaScriptSemanticFingerprintsSteps({
		state,
		callables,
		calls,
		promises: promiseOperations,
		events: asyncEffects.eventOperations,
		timers: asyncEffects.timerOperations,
		childProcessSpawns: childProcesses.childProcessSpawns,
		childProcessInteractions: childProcesses.childProcessInteractions,
		requestOperations: dataEffects.requestOperations,
		resourceOperations,
		parserPartial
	});
	return {
		assignmentFlows,
		expressionFlows: expressionFlows.expressions,
		initializerFlows,
		literalReturns: expressionFlows.literalReturns,
		expressionFlowsTruncated: expressionFlows.truncated,
		...calls,
		promiseOperations,
		...asyncEffects,
		...childProcesses,
		...dataEffects,
		resourceOperations,
		objectOperations,
		functionFingerprints
	};
}
/** One cooperative pass retains only immediate value operands, not subtree ranges. */
function* collectExpressionFlowsSteps(program, state, callables, budget) {
	const expressions = [];
	const initializers = [];
	const literalReturns = [];
	const candidates = [];
	let truncated = false;
	const stack = createSemanticCallableIdStack(new Set(callables.map((item) => item.callableId)));
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, {
		enter: (node, parent) => {
			stack.enter(node, parent);
			const returnValue = t.isReturnStatement(node) ? node.argument : t.isArrowFunctionExpression(node) && !t.isBlockStatement(node.body) ? node.body : null;
			if (returnValue != null) {
				const expression = unwrapJavaScriptExpression(returnValue).node;
				const exact = readExactJavaScriptLiteral(expression);
				if (exact.found) {
					const value = semanticPrimitiveSet([exact.value]);
					if (value.status === "literal" && literalReturns.length < budget) literalReturns.push({
						location: range(expression),
						value: value.value
					});
					else if (value.status === "literal") truncated = true;
					else if (value.status === "unknown" && value.resourceLimit === "primitive-bytes") state.valueResourceLimits.add("primitive-bytes");
				}
			}
			if (t.isVariableDeclarator(node) && t.isIdentifier(node.id) && node.init != null) {
				const init = unwrapJavaScriptExpression(node.init).node;
				if (isInfluenceExpression(init)) {
					if (initializers.length < budget) initializers.push({
						target: range(node.id),
						source: range(init)
					});
					else truncated = true;
				}
			}
			if (isInfluenceExpression(node) && !(t.isTemplateLiteral(node) && t.isTaggedTemplateExpression(parent))) if (candidates.length < budget) candidates.push({
				node,
				ownerCallableId: stack.callables.at(-1) ?? null
			});
			else truncated = true;
		},
		exit: (node) => stack.exit(node)
	});
	let processedOperands = 0;
	for (const [candidateIndex, { node, ownerCallableId }] of candidates.entries()) {
		if (candidateIndex % 64 === 0) yield;
		let operator;
		let values;
		if (t.isBinaryExpression(node) || t.isLogicalExpression(node)) {
			operator = node.operator;
			values = [node.left, node.right];
		} else if (t.isUnaryExpression(node)) {
			operator = node.operator;
			values = [node.argument];
		} else if (t.isTemplateLiteral(node)) {
			operator = "template";
			values = node.expressions;
		} else if (t.isConditionalExpression(node)) {
			operator = "?:";
			values = [
				node.test,
				node.consequent,
				node.alternate
			];
		} else if (t.isSequenceExpression(node)) {
			operator = ",";
			values = node.expressions;
		} else continue;
		const operands = [];
		for (const [index, value] of values.entries()) {
			if (processedOperands >= budget) {
				truncated = true;
				break;
			}
			if (processedOperands % 64 === 0) yield;
			processedOperands += 1;
			const conditional = t.isLogicalExpression(node) && index === 1 || t.isConditionalExpression(node) && index > 0;
			const unsupported = t.isUnaryExpression(node) && (node.operator === "void" || node.operator === "delete") || t.isSequenceExpression(node) && index !== values.length - 1;
			const operand = unwrapJavaScriptExpression(value).node;
			const exact = readExactJavaScriptLiteral(operand);
			const literal = exact.found ? semanticPrimitiveSet([exact.value]) : null;
			if (literal?.status === "unknown" && literal.resourceLimit === "primitive-bytes") state.valueResourceLimits.add("primitive-bytes");
			operands.push({
				location: range(operand),
				conditional,
				kind: unsupported ? "unsupported" : t.isIdentifier(operand) ? "reference" : literal?.status === "literal" ? "literal" : isInfluenceExpression(operand) ? "expression" : "unsupported",
				...!unsupported && literal?.status === "literal" ? { literal: literal.value } : {}
			});
		}
		expressions.push({
			location: range(node),
			operator,
			ownerCallableId,
			operands
		});
	}
	return {
		expressions,
		initializers,
		literalReturns,
		truncated
	};
}
/** Keep assignment syntax in the IR so graph consumers never reparse source. */
function* collectAssignmentFlowsSteps(program, state, callables) {
	const flows = [];
	const stack = createSemanticCallableIdStack(new Set(callables.map((item) => item.callableId)));
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, {
		enter: (node, parent) => {
			stack.enter(node, parent);
			if (!t.isAssignmentExpression(node)) return;
			const target = unwrapJavaScriptExpression(node.left).node;
			if (!t.isIdentifier(target) && !t.isMemberExpression(target)) return;
			const source = unwrapJavaScriptExpression(node.right).node;
			flows.push({
				target: range(target),
				source: range(source),
				sourceIsReference: t.isIdentifier(source) || t.isMemberExpression(source),
				operator: node.operator,
				ownerCallableId: stack.callables.at(-1) ?? null
			});
		},
		exit: (node) => stack.exit(node)
	});
	return flows;
}
var isInfluenceExpression;
function init_javascriptSemanticDerivedAnalysis() {
	return (init_javascriptSemanticDerivedAnalysis = __esmMin((() => {
		init_javascriptSemanticAsyncEffects();
		init_javascriptSemanticCalls();
		init_javascriptSemanticChildProcesses();
		init_javascriptSemanticFingerprints();
		init_javascriptSemanticDataEffects();
		init_javascriptSemanticPromises();
		init_javascriptSemanticObjects();
		init_javascriptSemanticResources();
		init_javascriptSemanticCallableStack();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptAstValues();
		init_javascriptSemanticPrimitives();
		init_javascriptAnalysisResourceControls();
		isInfluenceExpression = (node) => t.isBinaryExpression(node) || t.isLogicalExpression(node) || t.isUnaryExpression(node) || t.isTemplateLiteral(node) || t.isConditionalExpression(node) || t.isSequenceExpression(node);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptGraphqlOperations.js
function* graphqlSourceReferenceIndexSteps(copies) {
	const allowed = new Map();
	const neighbors = new Map();
	const byName = new Map();
	let examined = 0;
	for (const { dependencies } of copies) {
		const first = dependencies[0]?.bindingId;
		for (const { bindingId, name, location } of dependencies) {
			if (++examined % 1024 === 0) yield;
			const sites = allowed.get(bindingId) ?? new Set();
			if (location !== undefined) sites.add(JSON.stringify(location));
			allowed.set(bindingId, sites);
			const names = byName.get(name) ?? new Set();
			names.add(bindingId);
			byName.set(name, names);
			if (first === undefined || first === bindingId) continue;
			const left = neighbors.get(first) ?? new Set();
			const right = neighbors.get(bindingId) ?? new Set();
			left.add(bindingId);
			right.add(first);
			neighbors.set(first, left);
			neighbors.set(bindingId, right);
		}
	}
	return {
		allowed,
		neighbors,
		byName
	};
}
function* uncertainGraphqlSourceBindingsSteps(index, references) {
	const { allowed, neighbors, byName } = index;
	const uncertain = new Set();
	let examined = 0;
	for (const reference of references) {
		if (++examined % 1024 === 0) yield;
		if (reference.name === "eval") return new Set(allowed.keys());
		if (reference.bindingId !== null) {
			const sites = allowed.get(reference.bindingId);
			if (sites !== undefined && (reference.role !== "read" || !sites.has(JSON.stringify(reference.location)))) uncertain.add(reference.bindingId);
		} else if (reference.resolution === "unknown" || reference.resolution === "ambiguous") for (const bindingId of byName.get(reference.name) ?? []) uncertain.add(bindingId);
	}
	const pending = [...uncertain];
	for (let bindingId = pending.pop(); bindingId !== undefined; bindingId = pending.pop()) for (const neighbor of neighbors.get(bindingId) ?? []) {
		if (++examined % 1024 === 0) yield;
		if (!uncertain.has(neighbor)) {
			uncertain.add(neighbor);
			pending.push(neighbor);
		}
	}
	return uncertain;
}
function* provenGraphqlSourceCopiesSteps(copies, references) {
	const index = yield* graphqlSourceReferenceIndexSteps(copies);
	const uncertain = yield* uncertainGraphqlSourceBindingsSteps(index, references);
	for (const copy of copies) yield copy.dependencies.every(({ bindingId }) => !uncertain.has(bindingId)) ? copy : undefined;
}
var graphqlSourceBodyLiterals, GRAPHQL_OPERATION_TYPES, isGraphqlIgnoredCharacter, skipGraphqlIgnored, graphqlNameAt, graphqlOperationFromText, graphqlOperationFromDocumentNode, graphqlPrivateBinding, graphqlSourceObjectValue, graphqlDocumentSource, graphqlContainerOwnership, graphqlDocumentOperations, graphqlOperationKey, graphqlOperationFromTemplate, createJavaScriptGraphqlScan;
function init_javascriptGraphqlOperations() {
	return (init_javascriptGraphqlOperations = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticState();
		graphqlSourceBodyLiterals = (node) => {
			const hasLocationOffset = node.properties.some((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === "locationOffset");
			if (!hasLocationOffset) return undefined;
			const bodyStrings = (object) => object.properties.flatMap((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === "body" && t.isStringLiteral(property.value) ? [property.value] : []);
			const bodies = bodyStrings(node);
			const visited = new WeakSet();
			visited.add(node);
			const pending = node.properties.flatMap((property) => {
				if (!t.isSpreadElement(property)) return [];
				const spread = unwrapJavaScriptExpression(property.argument).node;
				return t.isObjectExpression(spread) ? [spread] : [];
			});
			while (pending.length > 0) {
				const current = pending.pop();
				if (current === undefined || visited.has(current)) continue;
				visited.add(current);
				bodies.push(...bodyStrings(current));
				for (const property of current.properties) {
					if (t.isSpreadElement(property)) {
						const spread = unwrapJavaScriptExpression(property.argument).node;
						if (t.isObjectExpression(spread)) pending.push(spread);
					}
				}
			}
			return bodies.length === 0 ? undefined : bodies;
		};
		GRAPHQL_OPERATION_TYPES = new Set([
			"query",
			"mutation",
			"subscription"
		]);
		isGraphqlIgnoredCharacter = (character) => character === "," || character === "﻿" || character === "	" || character === " " || character === "\n" || character === "\r";
		skipGraphqlIgnored = (text, start) => {
			const limit = text.length;
			let index = start;
			while (index < limit) {
				const character = text.charAt(index);
				if (isGraphqlIgnoredCharacter(character)) index += 1;
				else if (character === "#") {
					while (index < limit && !/[\n\r]/u.test(text.charAt(index))) index += 1;
				} else break;
			}
			return index;
		};
		graphqlNameAt = (text, index) => {
			const name = /^[_A-Za-z][_0-9A-Za-z]*/u.exec(text.slice(index))?.[0];
			return name === undefined ? undefined : {
				value: name,
				end: index + name.length
			};
		};
		graphqlOperationFromText = (text) => {
			const type = graphqlNameAt(text, skipGraphqlIgnored(text, 0));
			if (type === undefined || !GRAPHQL_OPERATION_TYPES.has(type.value)) return undefined;
			const name = graphqlNameAt(text, skipGraphqlIgnored(text, type.end));
			if (name === undefined) return undefined;
			const index = skipGraphqlIgnored(text, name.end);
			const next = text.charAt(index);
			const hasHeader = next === "(" ? text.charAt(skipGraphqlIgnored(text, index + 1)) === "$" : (next === "@" || next === "{") && graphqlNameAt(text, skipGraphqlIgnored(text, index + 1)) !== undefined;
			return hasHeader ? {
				value: name.value,
				mechanism: `graphql:${type.value}`
			} : undefined;
		};
		graphqlOperationFromDocumentNode = (node) => {
			if (semanticFinalObjectStringProperty(node, "kind") !== "OperationDefinition") return undefined;
			const type = semanticFinalObjectStringProperty(node, "operation");
			if (type === undefined || !GRAPHQL_OPERATION_TYPES.has(type)) return undefined;
			const name = semanticFinalObjectProperty(node, "name");
			if (!t.isObjectExpression(name) || semanticFinalObjectStringProperty(name, "kind") !== "Name") return undefined;
			const value = semanticFinalObjectStringProperty(name, "value");
			return value === undefined ? undefined : {
				value,
				mechanism: `graphql:${type}`
			};
		};
		graphqlPrivateBinding = (node, state, sourceType) => {
			const binding = resolveSemanticBindingState(state, node, node.name);
			if (binding === undefined || binding.mutable) return undefined;
			const scope = state.scopesById.get(binding.scopeId);
			if (scope === undefined || scope.kind === "program" && sourceType !== "module") return undefined;
			const initializer = semanticStableInitializer(binding, state);
			if (initializer?.projection.length !== 0) return undefined;
			const declaration = state.parentsByNode.get(initializer.node);
			const statement = t.isVariableDeclarator(declaration) ? state.parentsByNode.get(declaration) : undefined;
			return t.isVariableDeclaration(statement) && !t.isExportNamedDeclaration(state.parentsByNode.get(statement)) ? {
				binding,
				initializer
			} : undefined;
		};
		graphqlSourceObjectValue = (node, index, dependencies) => {
			if (node === undefined) return undefined;
			const state = index.bindings;
			const visited = new Set();
			while (node !== undefined && !visited.has(node)) {
				visited.add(node);
				node = unwrapJavaScriptExpression(node).node;
				if (t.isObjectExpression(node)) return node;
				if (!t.isIdentifier(node)) return undefined;
				const owner = graphqlPrivateBinding(node, state, index.sourceType);
				if (owner === undefined) return undefined;
				const { binding, initializer } = owner;
				if (initializer.node.end == null || node.start == null || node.loc == null || initializer.node.end > node.start) return undefined;
				dependencies.push({
					bindingId: binding.bindingId,
					name: binding.name,
					location: range(node)
				});
				node = initializer.node;
			}
			return undefined;
		};
		graphqlDocumentSource = (node, index) => {
			const dependencies = [];
			const loc = graphqlSourceObjectValue(semanticFinalObjectProperty(node, "loc"), index, dependencies);
			const source = loc === undefined ? undefined : graphqlSourceObjectValue(semanticFinalObjectProperty(loc, "source"), index, dependencies);
			return source !== undefined && graphqlContainerOwnership(node, index, dependencies) ? {
				source,
				dependencies
			} : undefined;
		};
		graphqlContainerOwnership = (document, index, dependencies) => {
			const state = index.bindings;
			let node = document;
			for (;;) {
				const parent = state.parentsByNode.get(node);
				if (parent === undefined) return false;
				if (t.isObjectProperty(parent) && parent.value === node) {
					const object = state.parentsByNode.get(parent);
					if (!t.isObjectExpression(object)) return false;
					node = object;
				} else if (t.isArrayExpression(parent) || unwrapJavaScriptExpression(parent).node === node) node = parent;
				else if (t.isExpressionStatement(parent)) return true;
				else if (t.isVariableDeclarator(parent) && parent.init === node) {
					if (!t.isIdentifier(parent.id)) return false;
					const owner = graphqlPrivateBinding(parent.id, state, index.sourceType);
					if (owner?.initializer.node !== node) return false;
					const { binding } = owner;
					dependencies.push({
						bindingId: binding.bindingId,
						name: binding.name
					});
					return true;
				} else return false;
			}
		};
		graphqlDocumentOperations = (node, operation) => {
			if (operation !== undefined) return [operation];
			if (semanticFinalObjectStringProperty(node, "kind") !== "Document") return [];
			const definitions = semanticFinalObjectProperty(node, "definitions");
			return t.isArrayExpression(definitions) ? definitions.elements.flatMap((definition) => {
				const recovered = t.isObjectExpression(definition) ? graphqlOperationFromDocumentNode(definition) : undefined;
				return recovered === undefined ? [] : [recovered];
			}) : [];
		};
		graphqlOperationKey = (operation) => `${operation.mechanism}:${operation.value}`;
		graphqlOperationFromTemplate = (node) => {
			for (const quasi of node.quasis) {
				const cooked = quasi.value.cooked;
				if (cooked === undefined || cooked === null) return undefined;
				if (skipGraphqlIgnored(cooked, 0) === cooked.length) continue;
				return graphqlOperationFromText(cooked);
			}
			return undefined;
		};
		createJavaScriptGraphqlScan = (index) => {
			const bodies = new WeakSet();
			const copied = new WeakMap();
			const copies = [];
			const sources = [];
			const retainCopy = ({ source, operations }) => {
				const keys = copied.get(source) ?? new Set();
				for (const operation of operations) keys.add(graphqlOperationKey(operation));
				copied.set(source, keys);
			};
			return {
				inspect: (node) => {
					if (t.isStringLiteral(node)) return bodies.has(node) ? undefined : graphqlOperationFromText(node.value);
					if (t.isTemplateLiteral(node)) return graphqlOperationFromTemplate(node);
					if (!t.isObjectExpression(node)) return undefined;
					const operation = graphqlOperationFromDocumentNode(node);
					if (semanticFinalObjectProperty(node, "loc") !== undefined) {
						const operations = graphqlDocumentOperations(node, operation);
						const source = operations.length === 0 ? undefined : graphqlDocumentSource(node, index);
						if (source !== undefined) {
							copies.push({
								...source,
								operations
							});
						}
					}
					const owned = graphqlSourceBodyLiterals(node);
					if (owned !== undefined) {
						for (const body of owned) bodies.add(body);
						const body = semanticFinalObjectProperty(node, "body");
						const recovered = t.isStringLiteral(body) ? graphqlOperationFromText(body.value) : undefined;
						if (t.isStringLiteral(body) && recovered !== undefined) sources.push({
							source: node,
							node: body,
							operation: recovered
						});
					}
					return operation;
				},
				*finish() {
					if (sources.length > 0 && copies.length > 0) {
						const references = yield* index.referencesSteps();
						for (const copy of provenGraphqlSourceCopiesSteps(copies, references)) {
							if (copy !== undefined) retainCopy(copy);
							yield;
						}
					}
					for (const { source, node, operation } of sources) yield copied.get(source)?.has(graphqlOperationKey(operation)) ? undefined : {
						node,
						...operation
					};
					sources.length = 0;
					copies.length = 0;
				}
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRpcEndpoints.js
var TRPC_HOOK_METHODS, TRPC_REQUEST_METHODS, TRPC_SUBSCRIPTION_CALLBACKS, TRPC_CLIENT_FACTORIES, TRPC_URL_LINKS, TRPC_SOURCE_MARKERS, BROWSER_GLOBAL_NAMES, PROCEDURE_SEGMENT, memberPath, objectKeys, rpcFactoryName, isJavaScriptRpcClientFactory, trpcLinkUrl, createJavaScriptRpcScan;
function init_javascriptRpcEndpoints() {
	return (init_javascriptRpcEndpoints = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptGraphqlOperations();
		TRPC_HOOK_METHODS = new Set([
			"useQuery",
			"useSuspenseQuery",
			"useInfiniteQuery",
			"useSuspenseInfiniteQuery",
			"usePrefetchQuery",
			"usePrefetchInfiniteQuery",
			"useMutation",
			"useSubscription",
			"queryOptions",
			"infiniteQueryOptions",
			"mutationOptions",
			"subscriptionOptions"
		]);
		TRPC_REQUEST_METHODS = new Set(["query", "mutate"]);
		TRPC_SUBSCRIPTION_CALLBACKS = new Set([
			"onStarted",
			"onData",
			"onError",
			"onStopped",
			"onComplete",
			"onConnectionStateChange"
		]);
		TRPC_CLIENT_FACTORIES = new Set(["createTRPCClient", "createTRPCProxyClient"]);
		TRPC_URL_LINKS = new Set([
			"httpLink",
			"httpBatchLink",
			"httpBatchStreamLink",
			"httpSubscriptionLink"
		]);
		TRPC_SOURCE_MARKERS = [
			"TRPCClientError",
			"trpc-accept",
			"/trpc"
		];
		BROWSER_GLOBAL_NAMES = new Set([
			"window",
			"self",
			"globalThis",
			"document",
			"navigator",
			"location",
			"history",
			"console",
			"performance",
			"screen",
			"top",
			"parent",
			"frames"
		]);
		PROCEDURE_SEGMENT = /^[A-Za-z_$][\w$]*$/u;
		memberPath = (callee) => {
			const reversed = [];
			let current = callee;
			while (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
				const property = semanticStaticPropertyKey(current.property, current.computed);
				if (property === null || !PROCEDURE_SEGMENT.test(property)) return undefined;
				reversed.push(property);
				current = current.object;
			}
			return {
				root: current,
				properties: reversed.reverse()
			};
		};
		objectKeys = (node) => t.isObjectExpression(node) ? node.properties.flatMap((property) => {
			if (!t.isObjectProperty(property) && !t.isObjectMethod(property)) return [];
			const key = semanticStaticPropertyKey(property.key, property.computed);
			return key === null ? [] : [key];
		}) : [];
		rpcFactoryName = (callee) => {
			let current = unwrapJavaScriptExpression(callee).node;
			while (t.isSequenceExpression(current)) {
				const last = current.expressions.at(-1);
				if (last === undefined) return "";
				current = unwrapJavaScriptExpression(last).node;
			}
			return calleeName(current);
		};
		isJavaScriptRpcClientFactory = (node) => {
			const call = unwrapJavaScriptExpression(node).node;
			return (t.isCallExpression(call) || t.isOptionalCallExpression(call)) && TRPC_CLIENT_FACTORIES.has(rpcFactoryName(call.callee).split(".").pop() ?? "");
		};
		trpcLinkUrl = (node) => {
			const name = rpcFactoryName(node.callee);
			const factory = name.slice(name.lastIndexOf(".") + 1);
			if (!TRPC_URL_LINKS.has(factory)) return undefined;
			const options = node.arguments[0];
			if (!t.isObjectExpression(options)) return undefined;
			const url = semanticFinalObjectStringProperty(options, "url");
			return url === undefined ? undefined : {
				value: url,
				mechanism: `trpc:link:${factory}`
			};
		};
		createJavaScriptRpcScan = (source, clientRoots, index) => {
			let marker;
			const hasMarker = () => marker ??= TRPC_SOURCE_MARKERS.some((value) => source.includes(value));
			const graphql = createJavaScriptGraphqlScan(index);
			const procedure = (node) => {
				const path = memberPath(node.callee);
				if (path === undefined || t.isThisExpression(path.root)) return undefined;
				const bound = clientRoots.has(path.root);
				if (t.isIdentifier(path.root) && BROWSER_GLOBAL_NAMES.has(path.root.name) && index.bindingForReferenceAt(path.root) === undefined) return undefined;
				const method = path.properties[path.properties.length - 1];
				const segments = path.properties.slice(0, -1);
				const first = segments[0];
				if (method === undefined || first === undefined) return undefined;
				if (!bound && segments.includes("endpoints")) return undefined;
				const recognized = TRPC_HOOK_METHODS.has(method) ? true : TRPC_REQUEST_METHODS.has(method) ? bound || segments.length >= 2 && hasMarker() : method === "subscribe" && (bound || hasMarker()) && objectKeys(node.arguments[1]).some((key) => TRPC_SUBSCRIPTION_CALLBACKS.has(key));
				return recognized ? {
					value: segments.join("."),
					mechanism: `trpc:procedure:${method}`
				} : undefined;
			};
			return {
				inspect: (node) => {
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) return trpcLinkUrl(node) ?? procedure(node);
					return graphql.inspect(node);
				},
				finish: graphql.finish
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptElectronAppPathChanges.js
var isSetterPath, createSemanticElectronAppPathChangeQuery;
function init_javascriptElectronAppPathChanges() {
	return (init_javascriptElectronAppPathChanges = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAliasSelections();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticReturnedReferences();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticState();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticRequireOrigin();
		init_javascriptModuleDeclaration();
		init_javascriptCommonJsExportReceivers();
		init_javascriptSemanticTraversal();
		isSetterPath = (path) => path.length >= 2 && path.every((segment, index) => semanticAliasSelectionChoices(segment).some((key) => key === null || (index < 2 ? key === ["app", "setAppPath"][index] : [
			"call",
			"apply",
			"bind"
		].includes(String(key)))));
		createSemanticElectronAppPathChangeQuery = (state, exportPath, interop) => {
			const directReturns = createSemanticReturnedReferences(state, "direct-call");
			const awaitedReturns = createSemanticReturnedReferences(state, "awaited-call");
			let commonJsReceivers;
			const possiblePath = (root, escaping = false, projection = [], ownEnumerable = false) => {
				const pending = [];
				const seen = new WeakMap();
				let scheduled = 0;
				let widened = false;
				const enqueue = (candidate) => {
					const node = unwrapJavaScriptExpression(candidate.node).node;
					if (!widened && scheduled >= 512) {
						state.valueResourceLimits.add("alias-selections");
						widened = true;
					}
					if (widened) candidate = {
						node,
						path: undefined,
						awaitDepths: candidate.awaitDepths.length > 0 ? [0] : [],
						...candidate.escaping ? { escaping: true } : {}
					};
					const capturedSelections = semanticNormalizeCapturedSelections(candidate.capturedSelections, candidate.path?.length);
					const key = JSON.stringify([
						candidate.path,
						candidate.readAt?.start,
						candidate.readAt?.end,
						capturedSelections?.map(({ at, depth, ownEnumerable }) => [
							at.start,
							at.end,
							depth,
							ownEnumerable
						]),
						candidate.awaitDepths,
						candidate.escaping
					]);
					const contexts = seen.get(node) ?? new Set();
					if (contexts.has(key)) return;
					scheduled++;
					contexts.add(key);
					seen.set(node, contexts);
					pending.push({
						...candidate,
						node,
						capturedSelections
					});
				};
				enqueue({
					node: root,
					path: projection,
					awaitDepths: [],
					...escaping ? { escaping: true } : {},
					...ownEnumerable ? { capturedSelections: [{
						at: root,
						depth: 1,
						ownEnumerable: true
					}] } : {}
				});
				while (pending.length > 0) {
					const current = pending.pop();
					if (widened && current.path !== undefined) {
						enqueue(current);
						continue;
					}
					const { node, path } = current;
					const binding = t.isIdentifier(node) ? resolveSemanticBindingState(state, node, node.name) : undefined;
					const selected = binding === undefined || path === undefined ? undefined : semanticProjectedSourceFactsAtRead(binding, node, path, state, false, current.readAt ?? node, current.capturedSelections);
					const exported = !t.isIdentifier(node) || binding?.directOrigins.length || binding?.initializers.some((source) => t.isCallExpression(unwrapJavaScriptExpression(source.node).node)) ? exportPath(node) : undefined;
					if (current.escaping && path?.length === 0 && exported !== undefined && (exported.length === 0 || exported.length === 1 && exported[0] === "app")) {
						enqueue({
							...current,
							path: exported.length === 0 ? ["app", "setAppPath"] : ["setAppPath"]
						});
					}
					if (exported !== undefined && selected?.retainsOrigin !== false && (path === undefined ? exported.length === 0 || exported.length === 1 && exported[0] === "app" || isSetterPath(exported) : isSetterPath([...exported, ...path]))) return true;
					if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
						enqueue({
							...current,
							node: node.object,
							path: path === undefined ? undefined : [semanticStaticPropertyKey(node.property, node.computed), ...path],
							readAt: current.readAt ?? node,
							capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, 1)
						});
					} else if (t.isIdentifier(node)) {
						if (binding === undefined) continue;
						const sources = selected?.sources;
						if (sources === undefined) {
							for (const sources of [binding.initializers, binding.referenceInitializers]) for (const source of sources) {
								if (semanticReferenceSourcesInactive(source, state)) continue;
								enqueue({
									...current,
									node: source.node,
									path: path === undefined ? undefined : [...source.projection, ...path]
								});
							}
							for (const effect of binding.memberWrites) for (const source of effect.assignedSources ?? []) {
								if (semanticReferenceSourcesInactive(source, state)) continue;
								enqueue({
									...current,
									node: source.node,
									path: undefined
								});
							}
							continue;
						}
						for (const source of sources) enqueue({
							...current,
							...source,
							readAt: path?.length === 0 ? undefined : current.readAt ?? node,
							capturedSelections: [...semanticShiftCapturedSelections(current.capturedSelections, source.path.length - (path?.length ?? 0)) ?? [], ...source.capturedSelections ?? []]
						});
					} else if (t.isAwaitExpression(node)) {
						enqueue({
							...current,
							node: node.argument,
							awaitDepths: [...new Set([...current.awaitDepths, path?.length ?? 0])].sort((left, right) => left - right)
						});
					} else if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
						const returned = current.awaitDepths.includes(path?.length ?? 0) ? awaitedReturns : directReturns;
						for (const source of returned(node.callee, node).references) enqueue({
							...current,
							node: source.node,
							path: path === undefined ? undefined : [...source.projection, ...path],
							capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, source.projection.length)
						});
					} else if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) {
						enqueue({
							...current,
							node: t.isConditionalExpression(node) ? node.consequent : node.left
						});
						enqueue({
							...current,
							node: t.isConditionalExpression(node) ? node.alternate : node.right
						});
					} else if (t.isSequenceExpression(node)) {
						const last = node.expressions.at(-1);
						if (last !== undefined) enqueue({
							...current,
							node: last
						});
					} else if (t.isAssignmentExpression(node)) {
						for (const source of assignmentValueSources(node)) enqueue({
							...current,
							node: source
						});
					} else if ((t.isObjectExpression(node) || t.isArrayExpression(node)) && (path === undefined || path.length > 0 || current.escaping)) {
						const [key, ...remaining] = path?.length === 0 ? [null] : path ?? [null];
						for (const choice of semanticAliasSelectionChoices(key)) {
							const sources = t.isObjectExpression(node) ? semanticObjectPropertyReferences(node, [choice], state) : semanticArrayPropertyReferences(node, [choice]);
							for (const source of sources) if (!source.inherited || !current.capturedSelections?.some((capture) => capture.depth === 1 && capture.ownEnumerable)) enqueue({
								...current,
								node: source.node,
								path: path === undefined ? undefined : [...source.path, ...remaining],
								awaitDepths: current.awaitDepths.filter((depth) => depth !== path?.length),
								capturedSelections: semanticCapturedSelectionsAfterPropertyRead(current.capturedSelections, source)
							});
						}
					}
				}
				return false;
			};
			return (node) => {
				if ((t.isCallExpression(node) || t.isOptionalCallExpression(node)) && (possiblePath(node.callee) || interop.intrinsicInvocation(node, (callee) => possiblePath(callee) ? ["electron-app-path-change"] : interop.intrinsicPath(callee))?.path[0] === "electron-app-path-change")) return true;
				if (semanticRuntimeExportValueSources(node).some((value) => possiblePath(value, true))) return true;
				const exported = commonJsRuntimeExportValues(node, state);
				if (!exported.some(({ value, iterationSource }) => value !== null || iterationSource !== undefined) || !t.isAssignmentExpression(node) && !t.isCallExpression(node)) return false;
				const receivers = commonJsReceivers ??= completeSemanticSteps(indexCommonJsExportReceiversSteps(state));
				return exported.some(({ exportedName, value, projection, ownEnumerable, iterationSource }) => commonJsExportApplicability(receivers.get(node), exportedName) !== "detached" && (value !== null ? possiblePath(value, true, projection, ownEnumerable) : iterationSource !== undefined && possiblePath(iterationSource, true)));
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticAnalysis.js
function* indexSemanticAmbientWritesSteps(state) {
	if (indexedAmbientWriteStates.has(state)) return;
	yield* indexJavaScriptAmbientWritesSteps(state.program, state, createSemanticOpaqueGlobalObserver(state), (node) => observePossibleCommonJsDelegateWrite(node, state));
	if (state.opaqueEffects.globalSites.length > 0) clearSemanticValueCaches(state);
	indexedAmbientWriteStates.add(state);
}
/** Index alias-aware mutation facts only for consumers that request them. */
function* indexSemanticMemberMutationFactsSteps(state) {
	if (indexedMemberMutationStates.has(state)) return;
	yield* indexSemanticAmbientWritesSteps(state);
	yield* collectSemanticMemberMutationsSteps(state.program, state, (site, reference, path) => referenceEffectsMayHaveChanged(state, site, reference, path));
	indexedMemberMutationStates.add(state);
	invalidateSemanticRequireDelegateWrites(state);
}
/** Share the lexical index with bounded, demand-driven boundary analyses. */
function* indexJavaScriptBindingsSteps(program) {
	const state = createState(program);
	yield* collectDefinitionsSteps(program, state);
	yield* indexSemanticAmbientWritesSteps(state);
	return state;
}
/**
* Recover semantics from a parsed artifact with a yield between analysis
* phases, so a caller can serve control messages within one large file.
* Each phase completes before the next starts; results equal the synchronous
* form.
*/
function* analyzeParsedJavaScriptSemanticsSteps(file, staticImportResolutionMode = "import", expressionNodeBudget) {
	const state = createState(file.program, staticImportResolutionMode);
	yield* collectDefinitionsSteps(file.program, state);
	yield* indexSemanticAmbientWritesSteps(state);
	yield* indexSemanticMemberMutationFactsSteps(state);
	const commonJsReceivers = yield* indexCommonJsExportReceiversSteps(state);
	yield* traverseJavaScriptAstSteps(file.program, { enter: (node) => collectSemanticModuleLink(node, state, commonJsReceivers) });
	yield;
	const references = yield* collectSemanticReferencesSteps(file.program, state);
	const parserPartial = file.errors.length > 0;
	const bindings = immutableSemanticBindings(state);
	yield;
	const callables = collectSemanticReturns(state, parserPartial);
	yield;
	const moduleLinks = resolveSemanticModuleCallables(state, callables, bindings);
	const derived = yield* collectJavaScriptDerivedSemanticsSteps(file.program, state, callables, references, parserPartial, expressionNodeBudget);
	const coverage = semanticCoverage(parserPartial, [...new Set([...state.valueResourceLimits, ...state.getterResourceLimits])].sort(), [...state.returnedReferenceWidenings].map(range));
	return {
		schema: "JavaScriptSemanticIR",
		scopes: immutableSemanticScopes(state),
		bindings,
		callables,
		references,
		moduleLinks,
		...derived,
		coverage: derived.expressionFlowsTruncated ? {
			...coverage,
			status: "partial",
			omittedCount: null
		} : coverage,
		limitations: [
			...derived.expressionFlowsTruncated ? ["The offered semantic node capacity bounded expression dependencies; omitted influence remains unknown."] : [],
			...state.valueResourceLimits.has("alias-selections") ? [semanticResourceLimitReason("alias-selections")] : [],
			...state.returnedReferenceWidenings.size > 0 ? [RETURNED_REFERENCE_WIDENING_LIMITATION] : [],
			...[...state.getterResourceLimits].sort().map(semanticResourceLimitReason),
			...parserPartial ? ["The parser recovered from syntax errors; affected bindings are partial."] : [],
			...hasUncertainTypeOnlyModuleSideEffect(file.program) ? ["Compiler options are unavailable; inline type-only imports or re-exports may preserve a module side-effect dependency."] : [],
			"Values and aliases were recovered from inert syntax only; no JavaScript was executed.",
			"Return sites include only direct callable returns; nested callable returns remain separate.",
			"Local call, argument, return, and closure relations are static candidates and do not prove runtime invocation.",
			"Promise ownership covers explicit unshadowed Promise construction, static factories, aggregation, chaining, and await syntax only.",
			"Cross-function mutation and dynamic property resolution remain unknown."
		]
	};
}
/**
* Index bindings and classify receivers from one definitions pass. Receiver
* facts read the definitions-only phase. Consumers request ambient writes and
* lexical references only when needed; each optional index is built once.
*/
function* indexJavaScriptBindingsWithReceiversSteps(program, hostContext) {
	const state = createState(program);
	if (hostContext === "commonjs-wrapper") {
		const scope = currentSemanticScope(state.scopes);
		const binding = {
			...createBinding(scope, "require", "parameter", false),
			hostOrigin: "commonjs-wrapper"
		};
		scope.bindings.set(binding.name, binding);
		state.bindingsById.set(binding.bindingId, binding);
	}
	yield* collectDefinitionsSteps(program, state);
	const receivers = yield* classifyDefinitionReceiversSteps(program, state);
	let references;
	return {
		sourceType: program.sourceType,
		bindings: state,
		receivers,
		*indexAmbientWritesSteps() {
			yield* indexSemanticAmbientWritesSteps(state);
		},
		*indexMemberMutationFactsSteps() {
			yield* indexSemanticMemberMutationFactsSteps(state);
		},
		bindingForReferenceAt(referenceNode) {
			const { root } = semanticReferenceRoot(referenceNode);
			return t.isIdentifier(root) ? resolveSemanticBindingState(state, root, root.name) : undefined;
		},
		effectsForReferenceAt(site, referenceNode, propertyPath) {
			return semanticReferenceEffectsAtSite(state, site, referenceNode, propertyPath);
		},
		effectsForReferenceWithinActivationAt(site, referenceNode, propertyPath) {
			return semanticReferenceEffectsAtSite(state, site, referenceNode, propertyPath, semanticEffectTimingWithinActivation);
		},
		referenceMayHaveChangedAt(site, referenceNode, propertyPath) {
			if (!indexedMemberMutationStates.has(state)) return true;
			return referenceEffectsMayHaveChanged(state, site, referenceNode, propertyPath);
		},
		*referencesSteps() {
			references ??= yield* collectSemanticReferencesSteps(program, state);
			return references;
		}
	};
}
function* classifyDefinitionReceiversSteps(program, state) {
	const facts = new Map();
	const extensionStateReads = [];
	const roots = new Set();
	const clients = new Map();
	const classifyRpcRoot = (node) => {
		if (!t.isMemberExpression(node) && !t.isOptionalMemberExpression(node)) return;
		const root = node.object;
		if (!t.isIdentifier(root)) return;
		const binding = resolveSemanticBindingState(state, root, root.name);
		if (binding === undefined) return;
		let client = clients.get(binding.bindingId);
		if (client === undefined) {
			const initializer = semanticStableInitializer(binding, state);
			client = initializer !== undefined && initializer.projection.length === 0 && isJavaScriptRpcClientFactory(initializer.node);
			clients.set(binding.bindingId, client);
		}
		if (client) roots.add(root);
	};
	const classifyOpenReceiver = (node) => {
		if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
		const callee = unwrapJavaScriptExpression(node.callee).node;
		if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return;
		const object = unwrapJavaScriptExpression(callee.object).node;
		const method = semanticStaticPropertyKey(callee.property, callee.computed);
		if (method === "get") {
			if (isConfigurationReceiver(state, object)) facts.set(node.start ?? -1, "configuration");
			else if (isExtensionStateMember(object)) extensionStateReads.push(node.start ?? -1);
			return;
		}
		if (method !== "open" || !t.isIdentifier(object)) return;
		const receiver = object.name;
		const binding = resolveSemanticBindingState(state, node, receiver);
		if (binding === undefined) {
			if (semanticResolutionBlocked(state, node, receiver)) return;
			const fact = openGlobalFact(receiver);
			if (fact !== undefined) facts.set(node.start ?? -1, fact);
			return;
		}
		facts.set(node.start ?? -1, "local");
		if (receiver === "indexedDB" || receiver === "caches") {
			facts.set(node.start ?? -1, receiver === "indexedDB" ? "local-indexed-db" : "local-cache-storage");
			return;
		}
		if (binding.mutable || binding.initializers.length !== 1) return;
		const initializerSource = binding.initializers[0]?.node;
		if (initializerSource === undefined) return;
		const initializer = unwrapJavaScriptExpression(initializerSource).node;
		if (!t.isIdentifier(initializer)) return;
		const initializerBinding = resolveSemanticBindingState(state, initializer, initializer.name);
		if (initializerBinding !== undefined) {
			if (initializer.name === "indexedDB" || initializer.name === "caches") {
				const localFact = initializer.name === "indexedDB" ? "local-indexed-db" : "local-cache-storage";
				facts.set(node.start ?? -1, localFact);
				if (initializerBinding.mutable || initializerBinding.initializers.length !== 1) return;
				const nestedSource = initializerBinding.initializers[0]?.node;
				if (nestedSource === undefined) return;
				const nested = unwrapJavaScriptExpression(nestedSource).node;
				if (t.isIdentifier(nested)) {
					const nestedFact = resolveGlobalAliasFact(state, initializer, nested.name);
					if (nestedFact !== undefined) facts.set(node.start ?? -1, nestedFact);
				}
			} else if (initializer.name === "window") {
				facts.set(node.start ?? -1, "local");
			}
			return;
		}
		const aliasFact = resolveGlobalAliasFact(state, initializer, initializer.name);
		if (aliasFact !== undefined) facts.set(node.start ?? -1, aliasFact);
	};
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node) => {
		classifyRpcRoot(node);
		classifyOpenReceiver(node);
	} });
	if (extensionStateReads.length > 0 && importsVsCodeModule(state)) for (const start of extensionStateReads) facts.set(start, "extension-state");
	return {
		openReceivers: facts,
		rpcClientRoots: roots
	};
}
function* indexJavaScriptElectronIdentitySteps(program, state) {
	const facts = new Map();
	const interop = createSemanticModuleInterop(state);
	const writes = new SemanticPropertyPathCoverage();
	let collectedWrites = false;
	const exportsByBinding = new Map();
	const rootOrigin = (root) => {
		if (t.isIdentifier(root)) {
			if (semanticResolutionBlocked(state, root, root.name)) return undefined;
			const binding = resolveSemanticBindingState(state, root, root.name);
			if (binding === undefined) return undefined;
			let exported = exportsByBinding.get(binding.bindingId);
			if (exported === undefined) {
				exported = electronExport(binding, state, interop);
				exportsByBinding.set(binding.bindingId, exported);
			}
			return collectedWrites && interop.invalidated(binding) ? undefined : exported ?? undefined;
		}
		const wrapped = interop.callOrigin(root);
		const origin = wrapped === undefined ? electronRequireOrigin(root, state)?.origin : collectedWrites && interop.invalidatedCall(root) ? undefined : wrapped.origin;
		return origin !== undefined && ELECTRON_MODULE.test(origin.specifier) ? electronExportPath(origin.importedPath) : undefined;
	};
	const rootExport = (root) => {
		if (state.opaqueEffects.byScope.size > 0 && t.isIdentifier(root)) {
			const binding = resolveSemanticBindingState(state, root, root.name);
			if (binding !== undefined && semanticOpaqueBindingReadMayHaveChanged(binding, root, state)) return undefined;
		}
		return rootOrigin(root);
	};
	yield* collectJavaScriptIdentityWritesSteps(program, state.erasedSyntaxNodes, (node, kind) => {
		if (kind === "opaque-call") return [interop.opaqueMutationPath(node)];
		const { root, members } = electronMemberPath(node);
		const exported = kind === "binding" ? undefined : rootOrigin(root);
		const path = exported === undefined ? interop.intrinsicPath(root) ?? (kind === "member" ? interop.boundIntrinsic(root)?.path : undefined) : ["electron", ...exported];
		return path === undefined ? [] : [[...path, ...members]];
	}, interop.intrinsicInvocation, interop.staticString, interop.isFreshObject, (node, path) => {
		if (path[0] === "electron") writes.retain(path);
		else interop.retainWrite(node, path);
	});
	collectedWrites = true;
	const intactExport = (path) => ELECTRON_MODULE.test(path[0] ?? "") && !writes.covers(["electron", ...path.slice(1)]);
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node) => {
		if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node) && !t.isNewExpression(node)) return;
		const { root, members } = electronMemberPath(node.callee);
		const exported = rootExport(root);
		if (exported !== undefined && intactExport([
			"electron",
			...exported,
			...members
		])) facts.set(root.start ?? -1, exported);
	} });
	const invocationPath = (node) => {
		const invocation = interop.intrinsicInvocation(node, (callee) => {
			const { root, members } = electronMemberPath(callee);
			const exported = rootExport(root);
			if (exported !== undefined && members.every((member) => member !== null) && intactExport([
				"electron",
				...exported,
				...members
			])) return [
				"electron",
				...exported,
				...members
			];
			return interop.intrinsicPath(callee);
		});
		return invocation?.path[0] === "electron" ? invocation.path.slice(1) : undefined;
	};
	return {
		bindings: facts,
		intactExport,
		exportPath: rootExport,
		invocationPath,
		mayChangeAppPath: createSemanticElectronAppPathChangeQuery(state, rootOrigin, interop)
	};
}
function* collectDefinitionsSteps(program, state) {
	const stack = [currentSemanticScope(state.scopes)];
	const openedScopes = new WeakMap();
	const assignments = [];
	const opaqueCandidates = [];
	const displacedVarInitializers = [];
	const thrownValues = [];
	const legacyBlockFunctions = [];
	let needsPrototypeFacts = false;
	const functionBodies = [];
	yield* traverseJavaScriptAstSteps(program, {
		enter: (node, parent, readAncestors) => {
			if (parent !== null) state.parentsByNode.set(node, parent);
			if (parent !== null && state.erasedSyntaxNodes.has(parent) || isErasedJavaScriptValueChild(node, parent)) {
				state.erasedSyntaxNodes.add(node);
				return;
			}
			if (t.isWithStatement(node) || t.isForInStatement(node) || t.isForOfStatement(node)) needsPrototypeFacts = true;
			let parentScope = currentSemanticScope(stack);
			if (semanticComputedMethodKey(parent ?? undefined, node) && parentScope.parentScopeId !== null) {
				const keyScope = state.scopesById.get(parentScope.parentScopeId);
				if (keyScope !== undefined) {
					stack.push(keyScope);
					openedScopes.set(node, 1);
					parentScope = keyScope;
				}
			}
			if (parent !== null && t.isWithStatement(parent) && parent.body === node) {
				const dynamicScope = {
					scopeId: `${semanticScopeId("block", parent)}:with`,
					parentScopeId: parentScope.scopeId,
					kind: "block",
					location: range(parent),
					bindingsComplete: false,
					bindings: new Map(),
					dynamicWithStatement: parent
				};
				state.scopes.push(dynamicScope);
				state.scopesById.set(dynamicScope.scopeId, dynamicScope);
				stack.push(dynamicScope);
				openedScopes.set(node, 1);
				parentScope = dynamicScope;
			}
			bindOuterDeclaration(node, parentScope, state);
			if (t.isFunctionDeclaration(node) && node.id != null && parentScope.kind === "block") legacyBlockFunctions.push({
				node,
				scope: parentScope
			});
			if (t.isVariableDeclarator(node) && node.init != null) {
				const owner = semanticVariableScope(parentScope, parent, state);
				if (owner !== parentScope) displacedVarInitializers.push({
					node,
					scope: parentScope,
					owner
				});
			}
			const nested = nestedScope(node, parent, parentScope, state);
			if (nested !== undefined) {
				stack.push(nested);
				openedScopes.set(node, (openedScopes.get(node) ?? 0) + 1);
				if (t.isBlockStatement(node) && t.isFunction(parent)) functionBodies.push({
					body: node,
					scope: nested,
					parameters: runtimeFunctionParameters(parent)
				});
			}
			const scope = currentSemanticScope(stack);
			if (parent === null || openedScopes.has(node)) state.scopeByNode.set(node, scope);
			collectSemanticCallable({
				node,
				parent,
				containerScope: parentScope,
				bodyScope: nested,
				state
			});
			bindInnerDeclaration(node, parent, scope, state);
			if (t.isThrowStatement(node)) thrownValues.push({
				node,
				ancestors: readAncestors()
			});
			if (t.isIdentifier(node) && globalEvalRoots.has(node.name)) state.opaqueEffects.mayReferenceGlobalEval = true;
			if (t.isCallExpression(node) && t.isIdentifier(unwrapJavaScriptExpression(node.callee).node, { name: "eval" })) opaqueCandidates.push({
				node,
				scopeId: scope.scopeId
			});
			if (t.isVariableDeclarator(node) && node.init != null && parent !== null && t.isVariableDeclaration(parent, { kind: "var" }) && writeMayBeSkipped(node, readAncestors())) state.conditionallySkippedExpressions.add(node.init);
			if (t.isAssignmentExpression(node) || t.isUpdateExpression(node) || t.isForOfStatement(node) || t.isForInStatement(node)) assignments.push({
				node,
				scope,
				conditionallySkipped: t.isForOfStatement(node) || t.isForInStatement(node) || writeMayBeSkipped(node, readAncestors())
			});
		},
		exit: (node) => {
			for (let count = openedScopes.get(node) ?? 0; count > 0; count--) stack.pop();
		}
	});
	for (const { node, scope, owner } of displacedVarInitializers) {
		for (const identifier of semanticWriteTargets(node.id)) {
			if (!t.isIdentifier(identifier)) continue;
			const selected = resolveSemanticBindingFromScope(scope, identifier.name, state);
			const declared = owner.bindings.get(identifier.name);
			if (selected === undefined || selected === declared || declared === undefined) continue;
			const belongsToDeclaration = (value) => {
				let candidate = value;
				while (candidate !== undefined && candidate !== node) candidate = state.parentsByNode.get(candidate);
				return candidate === node;
			};
			for (let index = 0; index < declared.initializers.length; index++) {
				const initializer = declared.initializers[index];
				if (initializer !== undefined && belongsToDeclaration(initializer.node)) {
					declared.initializers.splice(index, 1);
					index--;
					selected.initializers.push(initializer);
				}
			}
			for (let index = 0; index < declared.referenceInitializers.length; index++) {
				const initializer = declared.referenceInitializers[index];
				if (initializer !== undefined && belongsToDeclaration(initializer.node)) {
					declared.referenceInitializers.splice(index, 1);
					index--;
					selected.referenceInitializers.push({
						...initializer,
						assignment: true
					});
				}
			}
			addAssignment(identifier, null, scope, state, node.init !== null && node.init !== undefined && state.conditionallySkippedExpressions.has(node.init), node);
		}
	}
	for (const { node, ancestors } of thrownValues) {
		let child = node;
		for (let index = ancestors.length - 1; index >= 0; index--) {
			const parent = ancestors[index];
			if (t.isFunction(parent) || t.isClass(parent)) break;
			if (t.isTryStatement(parent) && parent.handler != null && child === parent.block) {
				const scope = state.scopeByNode.get(parent.handler);
				if (scope !== undefined && parent.handler.param != null) bindPattern({
					pattern: parent.handler.param,
					initializer: node.argument,
					scope,
					state,
					mutable: true,
					referenceOnly: true,
					entryBody: parent.handler.body
				});
				break;
			}
			child = parent;
		}
	}
	for (const { node, scope } of legacyBlockFunctions) {
		if (node.id == null || semanticStrictnessAt(state.parentsByNode.get(node) ?? node, state) === "strict") continue;
		let outer = scope.parentScopeId === null ? undefined : state.scopesById.get(scope.parentScopeId);
		while (outer !== undefined) {
			const binding = outer.bindings.get(node.id.name);
			if (binding !== undefined && !binding.declarationKinds.has("var") && binding.kind !== "parameter") break;
			if (outer.kind === "function" || outer.kind === "program" || outer.kind === "static-block") {
				if (binding !== undefined) addAssignment(node.id, node, outer, state, false, node);
				break;
			}
			outer = outer.parentScopeId === null ? undefined : state.scopesById.get(outer.parentScopeId);
		}
	}
	if (needsPrototypeFacts) yield* indexPrototypeUncertaintySteps(program, state);
	for (const [index, { node, scope, conditionallySkipped }] of assignments.entries()) {
		if (index % 64 === 0) yield;
		bindAssignment(node, scope, state, conditionallySkipped);
	}
	for (const [index, { body, scope, parameters }] of functionBodies.entries()) {
		if (index % 64 === 0) yield;
		for (const parameter of parameters) for (const identifier of semanticWriteTargets(t.isTSParameterProperty(parameter) ? parameter.parameter : parameter)) if (t.isIdentifier(identifier)) copyParameterToBody({
			identifier,
			body,
			scope,
			state
		});
	}
	indexSemanticOpaqueEffects(opaqueCandidates, state);
	if (state.opaqueEffects.byScope.size > 0) clearSemanticValueCaches(state);
}
/** Preserve uncertainty when source can change or expose a built-in prototype. */
function* indexPrototypeUncertaintySteps(program, state) {
	const taint = (owner) => {
		if (owner === "Object") state.prototypeRequireMutationObserved = undefined;
		state.prototypeEnumerationMayAffect = undefined;
	};
	const globalOwner = (node) => {
		const value = unwrapJavaScriptExpression(node).node;
		for (const owner of prototypeOwners) {
			if (isUnmodifiedGlobalReference(value, state, owner)) return owner;
			if (t.isIdentifier(value, { name: owner }) && resolveSemanticBindingState(state, value, owner) === undefined) return owner;
		}
		return undefined;
	};
	const prototypeOwner = (node) => {
		const value = unwrapJavaScriptExpression(node).node;
		return (t.isMemberExpression(value) || t.isOptionalMemberExpression(value)) && semanticStaticPropertyKey(value.property, value.computed) === "prototype" ? globalOwner(value.object) : undefined;
	};
	const objectMethod = (node) => {
		const callee = unwrapJavaScriptExpression(node).node;
		return (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && globalOwner(callee.object) === "Object" ? semanticStaticPropertyKey(callee.property, callee.computed) ?? undefined : undefined;
	};
	const mutators = new Set([
		"defineProperty",
		"defineProperties",
		"setPrototypeOf"
	]);
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node, parent) => {
		const write = semanticWriteSiteTarget(node);
		if (write !== null) {
			for (const target of semanticWriteTargets(write)) {
				const value = unwrapJavaScriptExpression(target).node;
				if (t.isMemberExpression(value) || t.isOptionalMemberExpression(value)) {
					const owner = prototypeOwner(value.object) ?? globalOwner(value.object);
					if (owner !== undefined) taint(owner);
				} else {
					const owner = globalOwner(value);
					if (owner !== undefined) taint(owner);
				}
			}
		}
		if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
			const method = objectMethod(node.callee);
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) {
				const owner = prototypeOwner(callee.object);
				if (owner !== undefined) taint(owner);
			}
			for (const [index, argument] of node.arguments.entries()) {
				const owner = prototypeOwner(argument) ?? globalOwner(argument);
				if (owner === undefined) continue;
				if (method !== undefined && mutators.has(method) && index !== 0) continue;
				taint(owner);
			}
		}
		const owner = prototypeOwner(node) ?? globalOwner(node);
		if (owner === undefined || parent === null) return;
		if ((t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) && parent.object === node) return;
		if ((t.isCallExpression(parent) || t.isOptionalCallExpression(parent)) && parent.arguments.includes(node)) return;
		if (t.isIdentifier(node) && semanticReferenceRole(node, parent, state.parentsByNode.get(parent)) === null) return;
		taint(owner);
	} });
}
var analyzeJavaScriptSemantics, analyzeParsedJavaScriptReferences, indexedAmbientWriteStates, indexedMemberMutationStates, visitSemanticReferenceEffectsAtSite, referenceEffectsMayHaveChanged, semanticReferenceEffectsAtSite, semanticReferenceRoot, semanticPathsOverlap, analyzeParsedJavaScriptSemantics, isExtensionStateMember, importsVsCodeModule, isConfigurationAccessorCall, isConfigurationReceiver, openGlobalFact, resolveGlobalAliasFact, electronExport, electronRequireOrigin, bindingOrigin, createState, globalEvalRoots, prototypeOwners, copyParameterToBody, writeMayBeSkipped, bindOuterDeclaration, bindInnerDeclaration, bindImportEquals, hasIncomingValue, bindAssignment, mappedArgumentsOwner, semanticStrictnessAt, bindMappedArgumentWrite, nestedScope, functionNameScope, scopeKind, functionParametersHaveExpressions, bindImports, bindFunctionLocals, bindPattern, addBinding, createBinding, addAssignment;
function init_javascriptSemanticAnalysis() {
	return (init_javascriptSemanticAnalysis = __esmMin((() => {
		init_javascriptSemanticOpaqueEffects();
		init_javascriptSemanticEvaluationOrder();
		init_javascriptSemanticIr();
		init_javascriptSemanticProjection();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticRequireOrigin();
		init_javascriptBundledRequireOrigin();
		init_javascriptSemanticMemberMutations();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticAmbientWrites();
		init_javascriptModuleDeclaration();
		init_javascriptSemanticReturns();
		init_javascriptSemanticDerivedAnalysis();
		init_javascriptSemanticValues();
		init_javascriptElectronMemberWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticCoverage();
		init_javascriptSemanticResourceLimits();
		init_javascriptSourceParser();
		init_javascriptRpcEndpoints();
		init_javascriptModuleInterop();
		init_javascriptSemanticPropertyPaths();
		init_javascriptCommonJsExportReceivers();
		init_javascriptElectronAppPathChanges();
		analyzeJavaScriptSemantics = (source) => {
			const file = parseJavaScriptSource(source);
			return file === null ? failedJavaScriptSemanticIr() : analyzeParsedJavaScriptSemantics(file);
		};
		analyzeParsedJavaScriptReferences = (file, name) => {
			const state = createState(file.program);
			completeSemanticSteps(collectDefinitionsSteps(file.program, state));
			return collectSemanticReferences(file.program, state, name);
		};
		indexedAmbientWriteStates = new WeakSet();
		indexedMemberMutationStates = new WeakSet();
		visitSemanticReferenceEffectsAtSite = (state, site, referenceNode, visit, requestedPath, effectTiming = semanticEffectTiming) => {
			const { root, path: inferredPath } = semanticReferenceRoot(referenceNode);
			const memberEffectsIndexed = indexedMemberMutationStates.has(state);
			if (!t.isIdentifier(root)) return {
				bindingId: null,
				resolution: "unknown",
				memberEffectsIndexed
			};
			const lookup = semanticBindingLookupAt(state, root, root.name);
			const binding = "binding" in lookup ? lookup.binding : undefined;
			const blocked = lookup.kind !== "binding" && lookup.kind !== "ambient";
			const resolution = lookup.kind === "binding" ? "resolved" : blocked ? "unknown" : "unbound";
			const path = requestedPath ?? inferredPath;
			const metadata = {
				bindingId: binding?.bindingId ?? null,
				resolution,
				memberEffectsIndexed
			};
			const retain = (kind, node, effectPath) => {
				if (effectPath !== undefined && !semanticPathsOverlap(path, effectPath)) return true;
				return visit({
					kind,
					...effectPath === undefined ? {} : { path: effectPath },
					timing: effectTiming(site, node, state)
				});
			};
			if (binding !== undefined) {
				if (semanticBindingCanBeRebound(binding)) {
					for (const node of semanticOpaqueBindingEffects(binding, state)) if (!retain("binding-write", node)) return metadata;
				}
				for (const node of semanticOpaqueBindingEffects(binding, state, "reference")) if (!retain("escape", node, [])) return metadata;
				for (const node of state.bindingWrites.get(binding.bindingId) ?? []) if (!retain("binding-write", node)) return metadata;
				for (const effect of binding.memberWrites) if (!retain("member-write", effect.node, effect.path)) return metadata;
				for (const effect of binding.escapedPaths) if (!retain("escape", effect.node, effect.path)) return metadata;
			} else if (lookup.kind === "ambient" || lookup.kind === "uncertain-ambient") {
				for (const node of state.ambientBindingWrites.get(root.name) ?? []) if (!retain("ambient-write", node)) return metadata;
				const ambientRoots = createAmbientPathResolver(state, false)(root).paths;
				for (const ambientRoot of ambientRoots) {
					const selectedPath = [...ambientRoot, ...path];
					for (const [kind, effects] of [["member-write", state.ambientWriteEffects], ["escape", state.ambientEscapeEffects]]) for (const effect of effects) if (semanticPathsOverlap(selectedPath, effect.path) && !retain(kind, effect.node, effect.path.slice(ambientRoot.length))) return metadata;
				}
			}
			return metadata;
		};
		referenceEffectsMayHaveChanged = (state, site, referenceNode, propertyPath) => {
			let changed = false;
			const metadata = visitSemanticReferenceEffectsAtSite(state, site, referenceNode, (effect) => {
				changed = effect.timing !== "after";
				return !changed;
			}, propertyPath);
			return metadata.resolution !== "resolved" || changed;
		};
		semanticReferenceEffectsAtSite = (state, site, referenceNode, requestedPath, effectTiming = semanticEffectTiming) => {
			const effects = [];
			const metadata = visitSemanticReferenceEffectsAtSite(state, site, referenceNode, (effect) => {
				effects.push(effect);
				return true;
			}, requestedPath, effectTiming);
			return {
				...metadata,
				effects
			};
		};
		semanticReferenceRoot = (node) => {
			const path = [];
			let current = unwrapJavaScriptExpression(node).node;
			while (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
				const key = semanticStaticPropertyKey(current.property, current.computed);
				path.unshift(key ?? null);
				current = unwrapJavaScriptExpression(current.object).node;
			}
			return {
				root: current,
				path
			};
		};
		semanticPathsOverlap = (left, right) => {
			for (let index = 0; index < Math.min(left.length, right.length); index++) {
				const leftKey = left[index];
				const rightKey = right[index];
				if (leftKey === undefined || rightKey === undefined) return true;
				const leftMatchesRight = typeof rightKey === "string" || typeof rightKey === "number" ? semanticPropertyPathKeyMatches(leftKey, String(rightKey)) : true;
				const rightMatchesLeft = typeof leftKey === "string" || typeof leftKey === "number" ? semanticPropertyPathKeyMatches(rightKey, String(leftKey)) : true;
				if (!leftMatchesRight && !rightMatchesLeft) return false;
			}
			return true;
		};
		analyzeParsedJavaScriptSemantics = (file, staticImportResolutionMode = "import") => completeSemanticSteps(analyzeParsedJavaScriptSemanticsSteps(file, staticImportResolutionMode));
		isExtensionStateMember = (receiver) => (t.isMemberExpression(receiver) || t.isOptionalMemberExpression(receiver)) && (() => {
			const key = semanticStaticPropertyKey(receiver.property, receiver.computed);
			return key === "globalState" || key === "workspaceState";
		})();
		importsVsCodeModule = (state) => [...state.bindingsById.values()].some((binding) => binding.directOrigins.some(({ specifier }) => specifier === "vscode") || semanticRequireOrigin(semanticStableInitializer(binding, state)?.node, state)?.origin.specifier === "vscode");
		isConfigurationAccessorCall = (state, node) => {
			node = unwrapJavaScriptExpression(node).node;
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return false;
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee) || semanticStaticPropertyKey(callee.property, callee.computed) !== "getConfiguration") return false;
			const host = unwrapJavaScriptExpression(callee.object).node;
			const matchesSpelling = t.isIdentifier(host) ? host.name === "workspace" : (t.isMemberExpression(host) || t.isOptionalMemberExpression(host)) && semanticStaticPropertyKey(host.property, host.computed) === "workspace";
			if (!matchesSpelling) return false;
			const root = t.isIdentifier(host) ? host : t.isMemberExpression(host) || t.isOptionalMemberExpression(host) ? unwrapJavaScriptExpression(host.object).node : undefined;
			if (!t.isIdentifier(root)) return false;
			const binding = resolveSemanticBindingState(state, root, root.name);
			if (binding === undefined) return !semanticResolutionBlocked(state, root, root.name);
			const initializer = semanticStableInitializer(binding, state);
			const origins = [...binding.directOrigins, ...initializer === undefined ? [] : [semanticRequireOrigin(initializer.node, state)?.origin]];
			return origins.some((origin) => origin?.specifier === "vscode" && (t.isIdentifier(host) ? origin.importedPath.at(-1) === "workspace" || initializer?.projection.at(-1) === "workspace" : origin.importedPath.length === 0 || origin.importedPath.length === 1 && (origin.importedPath[0] === "*" || origin.importedPath[0] === "default")));
		};
		isConfigurationReceiver = (state, receiver) => {
			if (isConfigurationAccessorCall(state, receiver)) return true;
			if (!t.isIdentifier(receiver)) return false;
			const binding = resolveSemanticBindingState(state, receiver, receiver.name);
			const initializer = semanticStableInitializer(binding, state);
			return initializer !== undefined && initializer.projection.length === 0 && isConfigurationAccessorCall(state, initializer.node);
		};
		openGlobalFact = (name) => {
			if (name === "window" || name === "self" || name === "globalThis" || name === "top" || name === "parent" || name === "opener" || name === "frames" || name === "document") return "window";
			if (name === "indexedDB") return "indexed-db";
			if (name === "caches") return "cache-storage";
			return undefined;
		};
		resolveGlobalAliasFact = (state, node, name) => {
			if (resolveSemanticBindingState(state, node, name) !== undefined || semanticResolutionBlocked(state, node, name)) return undefined;
			return openGlobalFact(name);
		};
		electronExport = (binding, state, interop) => {
			const reassigned = binding.definitions.some(({ kind }) => kind === "assignment");
			const converted = interop.origin(binding);
			if (reassigned && converted === undefined) return null;
			const directOrigin = converted?.origin ?? bindingOrigin(binding, state);
			const initializer = semanticStableInitializer(binding, state);
			if (directOrigin === undefined && initializer === undefined) return null;
			const provenance = directOrigin === undefined ? evaluateSemanticProvenance(binding, state) : undefined;
			const origin = directOrigin ?? (provenance?.status === "module" && provenance.origins.length === 1 ? provenance.origins[0] : undefined);
			return origin !== undefined && ELECTRON_MODULE.test(origin.specifier) ? electronExportPath(origin.importedPath) : null;
		};
		electronRequireOrigin = (node, state) => semanticRequireOrigin(node, state) ?? semanticBundledRequireOrigin(node, state);
		bindingOrigin = (binding, state) => {
			if (binding.directOrigins.length > 0) return binding.directOrigins.length === 1 ? binding.directOrigins[0] : undefined;
			const initializer = semanticStableInitializer(binding, state);
			if (initializer === undefined) return undefined;
			const origin = electronRequireOrigin(initializer.node, state)?.origin;
			const projection = initializer.projection;
			return origin === undefined || !projection.every((key) => typeof key === "string") ? undefined : {
				...origin,
				importedPath: [...origin.importedPath, ...projection]
			};
		};
		createState = (program, staticImportResolutionMode = "import") => {
			const root = {
				scopeId: semanticScopeId("program", program),
				parentScopeId: null,
				kind: "program",
				location: range(program),
				bindingsComplete: true,
				bindings: new Map()
			};
			return {
				arrayIterationUnknown: false,
				program,
				opaqueEffects: {
					mayReferenceGlobalEval: false,
					sites: new WeakSet(),
					sloppySites: new WeakSet(),
					byScope: new Map(),
					children: new Map(),
					globalSites: []
				},
				staticImportResolutionMode,
				valueResourceLimits: new Set(),
				getterResourceLimits: new Set(),
				returnedReferenceWidenings: new Set(),
				parentsByNode: new WeakMap(),
				erasedSyntaxNodes: new WeakSet(),
				scopes: [root],
				scopesById: new Map([[root.scopeId, root]]),
				scopeByNode: new WeakMap([[program, root]]),
				bindingsById: new Map(),
				bindingWrites: new Map(),
				prototypeRequireMutationObserved: false,
				prototypeEnumerationMayAffect: false,
				callables: [],
				callableNodesById: new Map(),
				moduleLinks: [],
				linkedRequireCalls: new WeakSet(),
				moduleLinkBindings: new WeakMap(),
				defaultExportExpressions: new WeakMap(),
				conditionallySkippedExpressions: new WeakSet(),
				requiredModuleEffects: new Map(),
				ambientBindingWrites: new Map(),
				ambientWrites: new SemanticPropertyPathCoverage(),
				escapingReferenceStores: new WeakSet(),
				retainedGlobalCallReceivers: new WeakSet(),
				ambientEscapes: new SemanticPropertyPathCoverage(),
				ambientEscapeEffects: [],
				ambientWriteEffects: []
			};
		};
		globalEvalRoots = new Set([
			"eval",
			"globalThis",
			"global",
			"window",
			"self"
		]);
		prototypeOwners = [
			"Object",
			"Array",
			"String"
		];
		copyParameterToBody = (input) => {
			const { identifier, body, scope, state } = input;
			const binding = scope.bindings.get(identifier.name);
			if (binding === undefined || binding.kind !== "variable" || binding.definitions.some(({ kind }) => kind === "function")) return;
			binding.initializers.unshift({
				node: identifier,
				projection: [],
				entryBody: body
			});
			for (let index = binding.initializers.length - 1; index >= 0; index -= 1) {
				const initializer = binding.initializers[index];
				if (initializer !== undefined && initializer.entryBody === undefined && initializer.projection.length === 0 && t.isIdentifier(initializer.node) && resolveSemanticBindingState(state, initializer.node, initializer.node.name) === binding) binding.initializers.splice(index, 1);
			}
		};
		writeMayBeSkipped = (node, ancestors) => {
			let child = node;
			for (let index = ancestors.length - 1; index >= 0; index -= 1) {
				const parent = ancestors[index];
				if (parent === undefined || t.isFunction(parent) || t.isProgram(parent) || t.isStaticBlock(parent)) return false;
				if (semanticBranchMayBeSkipped(parent, child) || semanticPriorStatementMayExit(parent, child)) return true;
				child = parent;
			}
			return false;
		};
		bindOuterDeclaration = (node, scope, state) => {
			if (t.isFunctionDeclaration(node) && t.isIdentifier(node.id)) addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "function",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
			else if (t.isClassDeclaration(node) && t.isIdentifier(node.id)) addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "class",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
		};
		bindInnerDeclaration = (node, parent, scope, state) => {
			if (t.isImportDeclaration(node)) bindImports(node, scope, state);
			else if (t.isTSImportEqualsDeclaration(node)) bindImportEquals(node, scope, state);
			else if (t.isVariableDeclarator(node)) bindPattern({
				pattern: node.id,
				initializer: node.init ?? null,
				scope: semanticVariableScope(scope, parent, state),
				state,
				mutable: parent !== null && t.isVariableDeclaration(parent) ? parent.kind !== "const" : true,
				...parent !== null && t.isVariableDeclaration(parent) ? { declarationKind: parent.kind } : {}
			});
			else if (t.isClass(node) && t.isIdentifier(node.id)) addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "class",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
			else if (t.isFunction(node)) bindFunctionLocals(node, scope, state);
			else if (t.isCatchClause(node) && node.param != null) bindPattern({
				pattern: node.param,
				initializer: null,
				scope,
				state,
				mutable: true,
				kind: "catch"
			});
		};
		bindImportEquals = (node, scope, state) => {
			const specifier = semanticImportEqualsSpecifier(node);
			if (specifier === null) return;
			addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "import",
				mutable: false,
				definitionNode: node.id,
				initializer: null,
				directOrigin: {
					specifier,
					importedPath: [],
					resolutionMode: "require"
				}
			});
		};
		hasIncomingValue = (identifier, scope, state) => {
			const kind = resolveSemanticBindingFromScope(scope, identifier.name, state)?.kind;
			return kind === "parameter" || kind === "catch";
		};
		bindAssignment = (node, scope, state, conditionallySkipped) => {
			if (t.isAssignmentExpression(node)) {
				const left = unwrapJavaScriptExpression(node.left).node;
				bindMappedArgumentWrite(left, node, state, conditionallySkipped);
				const selectedPattern = node.operator === "=" && (t.isObjectPattern(left) || t.isArrayPattern(left));
				if (t.isIdentifier(left)) addAssignment(left, node.operator === "=" || (node.operator === "||=" || node.operator === "??=") && !hasIncomingValue(left, scope, state) ? node.right : node, scope, state, conditionallySkipped, node);
				else {
					for (const identifier of semanticWriteTargets(node.left)) if (t.isIdentifier(identifier)) addAssignment(identifier, selectedPattern ? null : node, scope, state, conditionallySkipped, node);
					if (selectedPattern) bindPattern({
						pattern: left,
						initializer: node.right,
						scope,
						state,
						mutable: true,
						referenceOnly: true,
						assignmentReference: true
					});
				}
			} else if (t.isUpdateExpression(node)) {
				const argument = unwrapJavaScriptExpression(node.argument).node;
				bindMappedArgumentWrite(argument, node, state, conditionallySkipped);
				if (t.isIdentifier(argument)) addAssignment(argument, node, scope, state, conditionallySkipped);
			} else if (t.isForOfStatement(node) || t.isForInStatement(node)) {
				if (semanticIterationCardinality(node, state.prototypeEnumerationMayAffect) === "empty") return;
				for (const pattern of t.isVariableDeclaration(node.left) ? node.left.declarations.map(({ id }) => id) : [node.left]) {
					for (const identifier of semanticWriteTargets(pattern)) if (t.isIdentifier(identifier)) addAssignment(identifier, node, scope, state, conditionallySkipped, node);
					if (t.isForOfStatement(node)) bindPattern({
						pattern,
						initializer: node,
						scope,
						state,
						mutable: true,
						referenceOnly: true
					});
				}
			}
		};
		mappedArgumentsOwner = (expression, state, seen = new Set()) => {
			let value = unwrapJavaScriptExpression(expression).node;
			while (t.isIdentifier(value) && value.name !== "arguments") {
				const binding = resolveSemanticBindingState(state, value, value.name);
				if (binding === undefined || seen.has(binding.bindingId)) return undefined;
				seen.add(binding.bindingId);
				const initializer = semanticStableInitializer(binding, state);
				if (initializer === undefined) return undefined;
				value = unwrapJavaScriptExpression(initializer.node).node;
			}
			if (!t.isIdentifier(value)) return undefined;
			const lookup = semanticBindingLookupAt(state, value, "arguments");
			if (lookup.kind !== "implicit-arguments" && lookup.kind !== "ambient") return undefined;
			let owner;
			for (let current = value; current !== undefined; current = state.parentsByNode.get(current)) {
				if (t.isFunction(current) && !t.isArrowFunctionExpression(current)) {
					owner = current;
					break;
				}
			}
			if (owner === undefined) return undefined;
			const scope = state.scopeByNode.get(owner);
			if (scope === undefined) return undefined;
			const parameters = runtimeFunctionParameters(owner);
			if (parameters.some((parameter) => {
				const node = t.isTSParameterProperty(parameter) ? parameter.parameter : parameter;
				return !t.isIdentifier(node);
			})) return undefined;
			const mapped = new Map();
			const names = new Set();
			for (let index = parameters.length - 1; index >= 0; index -= 1) {
				const parameter = parameters[index];
				if (parameter === undefined) continue;
				const node = t.isTSParameterProperty(parameter) ? parameter.parameter : parameter;
				if (!t.isIdentifier(node) || names.has(node.name)) continue;
				names.add(node.name);
				mapped.set(index, node);
			}
			if (mapped.size === 0) return undefined;
			return {
				scope,
				parameters: mapped,
				strictness: semanticStrictnessAt(owner, state)
			};
		};
		semanticStrictnessAt = (owner, state) => {
			for (let current = owner; current !== undefined; current = state.parentsByNode.get(current)) {
				if (t.isClass(current)) return "strict";
				if (t.isFunction(current) && t.isBlockStatement(current.body) && current.body.directives.some(({ value }) => value.value === "use strict")) return "strict";
				if (t.isProgram(current)) return javaScriptProgramStrictness(current);
			}
			return "unknown";
		};
		bindMappedArgumentWrite = (target, writeSite, state, conditionallySkipped) => {
			for (const writeTarget of semanticWriteTargets(target)) {
				if (!t.isMemberExpression(writeTarget) && !t.isOptionalMemberExpression(writeTarget)) continue;
				const root = semanticReferenceRoot(writeTarget);
				if (root.path.length !== 1) continue;
				const owner = mappedArgumentsOwner(root.root, state);
				if (owner === undefined || owner.strictness === "strict") continue;
				const key = root.path[0];
				const index = typeof key === "number" ? key : typeof key === "string" && /^(?:0|[1-9][0-9]*)$/u.test(key) ? Number(key) : undefined;
				const parameters = key === null ? [...owner.parameters.values()] : index !== undefined && owner.parameters.has(index) ? [owner.parameters.get(index)] : [];
				for (const parameter of parameters) {
					addAssignment(parameter, writeTarget, owner.scope, state, conditionallySkipped, writeSite);
				}
			}
		};
		nestedScope = (node, parent, parentScope, state) => {
			const switchOwner = t.isSwitchCase(node) && parent !== null && t.isSwitchStatement(parent) ? parent : undefined;
			if (switchOwner !== undefined) {
				const existing = state.scopesById.get(semanticScopeId("block", switchOwner));
				if (existing !== undefined) return existing;
			}
			const kind = scopeKind(node, parent);
			if (kind === undefined) return undefined;
			const scope = {
				scopeId: semanticScopeId(kind, switchOwner ?? node),
				parentScopeId: functionNameScope(node, parentScope, state)?.scopeId ?? parentScope.scopeId,
				kind,
				location: range(switchOwner ?? node),
				bindingsComplete: true,
				bindings: new Map(),
				...t.isFunction(node) && !t.isArrowFunctionExpression(node) ? { implicitArguments: true } : {}
			};
			state.scopes.push(scope);
			state.scopesById.set(scope.scopeId, scope);
			return scope;
		};
		functionNameScope = (node, parentScope, state) => {
			if (!t.isFunctionExpression(node) || !t.isIdentifier(node.id)) return undefined;
			const scope = {
				scopeId: `${semanticScopeId("block", node)}:function-name`,
				parentScopeId: parentScope.scopeId,
				kind: "block",
				location: range(node),
				bindingsComplete: true,
				bindings: new Map()
			};
			state.scopes.push(scope);
			state.scopesById.set(scope.scopeId, scope);
			addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "function",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
			return scope;
		};
		scopeKind = (node, parent) => {
			if (t.isFunction(node)) return "function";
			if (t.isClass(node)) return "class";
			if (t.isCatchClause(node)) return "catch";
			if (t.isForStatement(node) || t.isForOfStatement(node) || t.isForInStatement(node)) return "block";
			if (t.isSwitchCase(node)) return "block";
			if (t.isStaticBlock(node)) return "static-block";
			if (t.isBlockStatement(node) && parent !== null && t.isFunction(parent) && parent.body === node) {
				return functionParametersHaveExpressions(parent) ? "function" : undefined;
			}
			if (t.isBlockStatement(node)) return "block";
			return undefined;
		};
		functionParametersHaveExpressions = (node) => {
			const pending = [...runtimeFunctionParameters(node)];
			while (pending.length > 0) {
				const parameter = pending.pop();
				if (t.isAssignmentPattern(parameter)) return true;
				if (t.isTSParameterProperty(parameter)) pending.push(parameter.parameter);
				else if (t.isRestElement(parameter)) pending.push(parameter.argument);
				else if (t.isArrayPattern(parameter)) {
					for (const element of parameter.elements) if (element !== null) pending.push(element);
				} else if (t.isObjectPattern(parameter)) {
					for (const property of parameter.properties) {
						if (t.isRestElement(property)) pending.push(property.argument);
						else {
							if (property.computed) return true;
							pending.push(property.value);
						}
					}
				}
			}
			return false;
		};
		bindImports = (node, scope, state) => {
			if (isTypeOnlyImportDeclaration(node)) return;
			for (const specifier of node.specifiers) {
				if (t.isImportSpecifier(specifier) && isTypeOnlyImportSpecifier(specifier)) continue;
				const importedPath = t.isImportDefaultSpecifier(specifier) ? ["default"] : t.isImportNamespaceSpecifier(specifier) ? [] : [semanticStaticPropertyKey(specifier.imported, false) ?? "[dynamic]"];
				addBinding({
					state,
					scope,
					name: specifier.local.name,
					kind: "import",
					mutable: false,
					definitionNode: specifier.local,
					initializer: null,
					directOrigin: {
						specifier: node.source.value,
						importedPath
					},
					runtimeImport: true
				});
			}
		};
		bindFunctionLocals = (node, scope, state) => {
			for (const parameter of runtimeFunctionParameters(node)) bindPattern({
				pattern: t.isTSParameterProperty(parameter) ? parameter.parameter : parameter,
				initializer: null,
				scope,
				state,
				mutable: true,
				kind: "parameter"
			});
		};
		bindPattern = (input) => {
			const { pattern, initializer, scope, state, mutable, declarationKind, kind = "variable", projection = [], referenceOnly = false, assignmentReference, copyKind, copyProjectionOffset, copyExcludedKeys, copyStartIndex, fallbackSources, requiredSources, iterationSources } = input;
			if (t.isTSParameterProperty(pattern)) {
				bindPattern({
					...input,
					pattern: pattern.parameter
				});
				return;
			}
			if (t.isIdentifier(pattern)) {
				if (referenceOnly) {
					const binding = resolveSemanticBindingFromScope(scope, pattern.name, state);
					if (binding !== undefined && initializer !== null) binding.referenceInitializers.push({
						node: initializer,
						projection,
						...input.entryBody === undefined ? {} : { entryBody: input.entryBody },
						...assignmentReference === undefined ? {} : { assignment: true },
						...copyKind === undefined ? {} : { copyKind },
						...copyProjectionOffset === undefined ? {} : { copyProjectionOffset },
						...copyExcludedKeys === undefined ? {} : { copyExcludedKeys },
						...copyStartIndex === undefined ? {} : { copyStartIndex },
						...fallbackSources === undefined ? {} : { fallbackSources },
						...requiredSources === undefined ? {} : { requiredSources },
						...iterationSources === undefined ? {} : { iterationSources }
					});
					return;
				}
				addBinding({
					state,
					scope,
					name: pattern.name,
					kind,
					mutable,
					...declarationKind === undefined ? {} : { declarationKind },
					definitionNode: pattern,
					initializer,
					projection,
					...iterationSources === undefined ? {} : { iterationSources }
				});
				return;
			}
			if (t.isAssignmentPattern(pattern)) {
				bindPattern({
					...input,
					pattern: pattern.left,
					initializer: kind === "parameter" || kind === "catch" ? initializer : initializer ?? pattern.right,
					requiredSources: [...requiredSources ?? [], ...initializer === null ? [] : [{
						node: initializer,
						projection,
						...iterationSources === undefined ? {} : { iterationSources }
					}]]
				});
				bindPattern({
					state,
					scope,
					mutable,
					kind,
					pattern: pattern.left,
					initializer: pattern.right,
					projection: [],
					referenceOnly: true,
					...assignmentReference === undefined ? {} : { assignmentReference },
					fallbackSources: [...fallbackSources ?? [], ...initializer === null ? [] : [{
						node: initializer,
						projection,
						...iterationSources === undefined ? {} : { iterationSources }
					}]],
					...requiredSources === undefined ? {} : { requiredSources }
				});
				return;
			}
			if (t.isRestElement(pattern)) {
				bindPattern({
					...input,
					pattern: pattern.argument,
					initializer: null,
					mutable: true
				});
				return;
			}
			if (t.isObjectPattern(pattern)) for (const property of pattern.properties) {
				if (t.isRestElement(property)) {
					bindPattern({
						...input,
						pattern: property.argument,
						initializer: null,
						mutable: true,
						projection: []
					});
					bindPattern({
						...input,
						pattern: property.argument,
						projection: [...projection, null],
						referenceOnly: true,
						copyKind: "object-rest",
						copyProjectionOffset: projection.length,
						copyExcludedKeys: semanticObjectPatternKeys(pattern)
					});
				} else {
					const name = semanticStaticPropertyKey(property.key, property.computed);
					bindPattern({
						...input,
						pattern: property.value,
						projection: [...projection, name]
					});
				}
			}
			else if (t.isArrayPattern(pattern)) {
				const arrayInput = {
					...input,
					...initializer === null ? {} : { iterationSources: [...iterationSources ?? [], {
						node: initializer,
						projection
					}] }
				};
				pattern.elements.forEach((element, index) => {
					if (element !== null) {
						bindPattern({
							...arrayInput,
							pattern: element,
							projection: [...projection, index]
						});
						if (t.isRestElement(element)) bindPattern({
							...arrayInput,
							pattern: element.argument,
							projection: [...projection, null],
							referenceOnly: true,
							copyKind: "array-rest",
							copyProjectionOffset: projection.length,
							copyStartIndex: index
						});
					}
				});
			}
		};
		addBinding = (input) => {
			const { state, scope, name, kind, mutable, declarationKind, definitionNode, initializer, directOrigin, runtimeImport, projection = [], iterationSources } = input;
			let binding = scope.bindings.get(name);
			if (binding === undefined) {
				if (!scope.bindingsComplete) return;
				binding = createBinding(scope, name, kind, mutable);
				scope.bindings.set(name, binding);
				state.bindingsById.set(binding.bindingId, binding);
			}
			binding.mutable ||= mutable;
			if (declarationKind !== undefined) binding.declarationKinds.add(declarationKind);
			binding.definitions.push({
				kind,
				location: range(definitionNode)
			});
			if (initializer !== null) binding.initializers.push({
				node: initializer,
				projection,
				...iterationSources === undefined ? {} : { iterationSources }
			});
			if (directOrigin !== undefined) binding.directOrigins.push(directOrigin.resolutionMode === undefined && state.staticImportResolutionMode !== "import" ? {
				...directOrigin,
				resolutionMode: state.staticImportResolutionMode
			} : directOrigin);
			binding.runtimeImport ||= runtimeImport === true;
		};
		createBinding = (scope, name, kind, mutable) => ({
			bindingId: semanticBindingId(scope.scopeId, name),
			scopeId: scope.scopeId,
			name,
			kind,
			mutable,
			declarationKinds: new Set(),
			memberWrites: [],
			escapedPaths: [],
			definitions: [],
			initializers: [],
			referenceInitializers: [],
			directOrigins: [],
			runtimeImport: false
		});
		addAssignment = (identifier, initializer, scope, state, conditionallySkipped, writeSite) => {
			const mutation = writeSite ?? initializer;
			if (mutation === null) return;
			const lookup = semanticBindingLookupFromScope(scope, identifier.name, state);
			if (lookup.kind === "captured" || lookup.kind === "implicit-arguments") return;
			const binding = "binding" in lookup ? lookup.binding : undefined;
			conditionallySkipped ||= lookup.kind !== "binding" && lookup.kind !== "ambient";
			if (binding === undefined) {
				const writes = state.ambientBindingWrites.get(identifier.name) ?? [];
				writes.push(mutation);
				state.ambientBindingWrites.set(identifier.name, writes);
				return;
			}
			const writes = state.bindingWrites.get(binding.bindingId) ?? [];
			writes.push(mutation);
			state.bindingWrites.set(binding.bindingId, writes);
			binding.mutable = true;
			binding.definitions.push({
				kind: "assignment",
				location: range(identifier)
			});
			if (initializer !== null) binding.initializers.push({
				node: initializer,
				projection: []
			});
			if (conditionallySkipped) state.conditionallySkippedExpressions.add(initializer ?? mutation);
		};
	})))();
}

//#endregion
//#region dist/contracts/javascript/javascriptExportShapeComparisonExample.js
var captures, summary, statistics, modulePath, limitations, exampleEvidence, JAVASCRIPT_EXPORT_SHAPE_COMPARISON_EXAMPLE;
function init_javascriptExportShapeComparisonExample() {
	return (init_javascriptExportShapeComparisonExample = __esmMin((() => {
		init_evidence();
		init_webContentArtifact();
		init_javascriptSemanticAnalysis();
		init_javascriptExportReturnShapeProjection();
		init_javascriptApplicationEvidenceSchemas();
		init_javascriptApplicationGraph();
		init_javascriptSemanticGraph();
		init_javascriptSemanticGraphSchemas();
		init_javascriptApplicationAnalysis();
		captures = {
			count: {
				input_path: "/examples/javascript-export-presence/left",
				root_artifact_sha256: "5005ebc2f35719a2fc014f19a81c669f3a1ab471b7245ef6985a111b6845a747",
				inventory_manifest_id: "agm_f30ded9a83d43a3980417bbe63dfad569e83386f243c4d6a01af0166372cb9e6",
				inventory_graph_sha256: "4b8aceaf67e43fd8317ec1f5fd1df5235f8fa402335accf011683e008c6bc62c",
				integrity_contradictions: []
			},
			total: {
				input_path: "/examples/javascript-export-presence/right",
				root_artifact_sha256: "269ae72a601ad5ac02f1c2dda6ff9accffa2d2e4f4a9e406facee0d5a78a5377",
				inventory_manifest_id: "agm_d3ceaa1af38fb3474070ca25c0d4644282e5fb7d5824cee3e3a81391481e9fc1",
				inventory_graph_sha256: "3e9bc926951480c35385efe5650d9d781631bd74c37a523d543b5fbe06b01ce6",
				integrity_contradictions: []
			}
		};
		summary = {
			browser_windows: 0,
			explicit_web_preferences: 0,
			preload_entrypoints: 0,
			context_bridge_apis: 0,
			exposed_api_members: 0,
			ipc: {
				operations: 0,
				literal_channels: 0,
				dynamic_channel_operations: 0,
				renderer_transmissions: 0,
				renderer_listeners: 0,
				main_handlers: 0,
				paired_renderer_transmissions: 0,
				ambiguous_renderer_transmissions: 0,
				unpaired_literal_renderer_transmissions: 0
			},
			sender_validation_observations: 0,
			utility_processes: 0,
			resolved_utility_entrypoints: 0,
			native_addon_bindings: 0,
			resolved_native_addon_bindings: 0
		};
		statistics = {
			relevant_files: 1,
			nested_asar_containers: 0,
			text_bytes_read: 60,
			invalid_utf8_files: 0,
			parsed_javascript_files: 1,
			skipped_javascript_files: 0,
			visited_ast_nodes: 12,
			findings: 1,
			modules: 0,
			parse_failures: 0
		};
		modulePath = "parser.mjs";
		limitations = ["This example retains export and return-shape facts only; other application and semantic relationships are omitted."];
		exampleEvidence = (property) => {
			const metadata = captures[property];
			const source = `export default () => ({ kind: "results", ${property}: query() });\n`;
			const artifact = createWebTextArtifact(source, "text/javascript");
			const ir = analyzeJavaScriptSemantics(source);
			const link = ir.moduleLinks.find(({ exportedName }) => exportedName === "default");
			if (link === undefined) throw new Error("Example source must define a default export");
			const coverage = ir.coverage.status === "complete" ? completeApplicationCoverage() : partialApplicationCoverage([], ir.coverage.omittedCount);
			const projection = projectJavaScriptExportReturnShapes({
				ir,
				link,
				modulePath,
				baseCoverage: coverage
			});
			if (projection === null) throw new Error("Example export must retain return shapes");
			const evidence = {
				artifact: {
					available: true,
					artifact_id: `art_${artifact.sha256}`,
					sha256: artifact.sha256
				},
				location: {
					available: true,
					value: {
						kind: "source-range",
						source: modulePath,
						...link.location
					}
				},
				extractor: {
					name: "rea-javascript-artifact-reconstruction",
					version: "1",
					operation: "recover-module-export",
					executable_sha256: null
				},
				coverage,
				limitations: ir.limitations,
				evidence_ids: []
			};
			const exported = createJavaScriptApplicationNode({
				kind: "javascript-module",
				identity: {
					strategy: "artifact-local-key",
					stability: "artifact-version",
					artifact_sha256: artifact.sha256,
					namespace: "module-export",
					key: `${metadata.root_artifact_sha256}:${modulePath}:default`
				},
				observations: [{
					label: `${modulePath}:default`,
					properties: {
						semantic_role: "export-binding",
						module_path: modulePath,
						relationship_kind: link.kind,
						exported_name: link.exportedName,
						local_name: link.localName,
						imported_name: link.importedName,
						declared_specifier: link.specifier
					},
					evidence: {
						...evidence,
						authority: "ast-static-analysis",
						state: "observed",
						confidence: "exact"
					}
				}, {
					label: `${modulePath}:default:return-shapes`,
					properties: projection.properties,
					evidence: {
						...evidence,
						authority: "static-relationship-inference",
						state: "inferred",
						confidence: "high",
						location: {
							available: true,
							value: {
								kind: "source-range",
								source: modulePath,
								...projection.range
							}
						},
						extractor: {
							...evidence.extractor,
							operation: "recover-export-return-shapes"
						},
						coverage: projection.coverage,
						limitations: projection.limitations
					}
				}]
			});
			const graph = createJavaScriptApplicationGraph({
				schema: "JavaScriptApplicationGraph",
				root_node_ids: [exported.node_id],
				nodes: [exported],
				edges: [],
				coverage: partialApplicationCoverage([], null),
				limitations
			});
			const evidenceContexts = new JavaScriptSemanticEvidenceContextRegistry();
			const module = createJavaScriptSemanticGraphNode({
				kind: "module",
				identity: {
					artifact_sha256: artifact.sha256,
					module_path: modulePath,
					source_range: null,
					role_key: "example-module"
				},
				function_node_id: null,
				application_node_ids: [exported.node_id],
				label: modulePath,
				properties: {},
				evidence: {
					...evidence,
					authority: "ast-static-analysis",
					state: "observed",
					confidence: "exact"
				}
			}, evidenceContexts);
			const semanticGraph = createJavaScriptSemanticGraph({
				schema: "JavaScriptSemanticRelationGraph",
				root_artifact_sha256: metadata.root_artifact_sha256,
				application_graph_id: graph.graph_id,
				root_node_ids: [module.node_id],
				evidence_contexts: evidenceContexts.contexts,
				nodes: [module],
				relations: [],
				fingerprints: [],
				unknowns: [],
				coverage: {
					status: "unknown",
					truncated: false,
					omitted_nodes: null,
					omitted_relations: null,
					limits: [],
					families: JAVASCRIPT_SEMANTIC_RELATION_FAMILIES.map((family) => ({
						family,
						status: "unknown",
						retained_relations: 0,
						omitted_relations: null,
						unknown_ids: []
					}))
				},
				limitations
			});
			const result = javascriptApplicationAnalysisResultSchema.parse({
				...metadata,
				format: "directory",
				graph,
				semantic_graph: semanticGraph,
				summary,
				statistics,
				limitations
			});
			return createEvidence({
				path: result.input_path,
				sha256: result.root_artifact_sha256,
				format: "directory"
			}, {
				id: "rea-javascript-application",
				name: "REA JavaScript application analyzer",
				version: "1"
			}, {
				predicateType: "rea.javascript-application-analysis",
				operation: "analyze_javascript_application",
				parameters: {},
				result,
				confidence: "derived",
				authority: "shipped-artifact",
				limitations
			});
		};
		JAVASCRIPT_EXPORT_SHAPE_COMPARISON_EXAMPLE = {
			left: exampleEvidence("count"),
			right: exampleEvidence("total"),
			left_module_path: modulePath,
			left_export_name: "default",
			right_module_path: modulePath,
			right_export_name: "default"
		};
	})))();
}

//#endregion
//#region dist/contracts/mobileApplicationGraphExamples.js
var inventory, provider, ANDROID_APPLICATION_GRAPH_EXAMPLE, APPLE_APPLICATION_GRAPH_EXAMPLE, MACOS_APPLICATION_GRAPH_EXAMPLE, HARMONY_APPLICATION_GRAPH_EXAMPLE;
function init_mobileApplicationGraphExamples() {
	return (init_mobileApplicationGraphExamples = __esmMin((() => {
		init_evidence();
		init_artifactGraph();
		init_artifactIdentity();
		inventory = (format, digit) => {
			const sha = digit.repeat(64);
			const artifactId = artifactIdForContent(sha);
			const rootEntryKind = format === "directory" ? "directory" : "file";
			const occurrenceId = occurrenceIdForLocation({
				rootArtifactId: artifactId,
				logicalPath: ".",
				entryKind: rootEntryKind
			});
			const nodes = [{
				artifact_id: artifactId,
				format: format === "directory" ? "directory" : "zip",
				sha256: sha,
				size: 1,
				media_type: null,
				architecture: null,
				content_state: "materialized",
				limitations: []
			}];
			const occurrences = [{
				occurrence_id: occurrenceId,
				artifact_id: artifactId,
				parent_occurrence_id: null,
				logical_path: ".",
				entry_kind: rootEntryKind,
				artifact_kind: "resource",
				artifact_format: format,
				declared_size: 1,
				compressed_size: null,
				executable: false,
				encrypted: false,
				hash_status: "verified",
				source_location: null,
				limitations: []
			}];
			const graphSha256 = artifactGraphDigest({
				nodes,
				occurrences,
				edges: [],
				contradictions: []
			});
			return artifactInventoryResultSchema.parse({
				manifest: {
					manifest_id: artifactManifestId(artifactId, graphSha256),
					root_artifact_id: artifactId,
					root_sha256: sha,
					root_format: format,
					graph_sha256: graphSha256,
					node_count: nodes.length,
					occurrence_count: occurrences.length,
					edge_count: 0
				},
				nodes,
				occurrences,
				edges: [],
				provenance: [],
				integrity_contradictions: [],
				coverage: {
					scope: "root",
					status: "complete"
				},
				limitations: []
			});
		};
		provider = {
			id: "rea-artifact-graph",
			name: "REA safe artifact graph provider",
			version: "1"
		};
		ANDROID_APPLICATION_GRAPH_EXAMPLE = { inventory_evidence: [createEvidence({
			path: "Fixture.apk",
			sha256: "a".repeat(64),
			format: "apk"
		}, provider, {
			operation: "inventory_artifact",
			parameters: {},
			result: inventory("apk", "a"),
			confidence: "observed",
			authority: "shipped-artifact"
		})] };
		APPLE_APPLICATION_GRAPH_EXAMPLE = { inventory_evidence: [createEvidence({
			path: "Fixture.ipa",
			sha256: "b".repeat(64),
			format: "ipa"
		}, provider, {
			operation: "inventory_artifact",
			parameters: {},
			result: inventory("ipa", "b"),
			confidence: "observed",
			authority: "shipped-artifact"
		})] };
		MACOS_APPLICATION_GRAPH_EXAMPLE = { inventory_evidence: [createEvidence({
			path: "Fixture.app",
			sha256: "c".repeat(64),
			format: "directory"
		}, provider, {
			operation: "inventory_artifact",
			parameters: {},
			result: inventory("directory", "c"),
			confidence: "observed",
			authority: "shipped-artifact"
		})] };
		HARMONY_APPLICATION_GRAPH_EXAMPLE = { inventory_evidence: [createEvidence({
			path: "Fixture.hap",
			sha256: "d".repeat(64),
			format: "hap"
		}, provider, {
			operation: "inventory_artifact",
			parameters: {},
			result: inventory("hap", "d"),
			confidence: "observed",
			authority: "shipped-artifact"
		})] };
	})))();
}

//#endregion
//#region dist/contracts/applicationToolContracts.js
var traceOutputSchema, semanticTraceOutputSchema, comparisonOutputSchema, sourceToBundleOutputSchema, exportShapeComparisonOutputSchema, reconstructionObligationLedgerOutputSchema, HASH, retained, APPLICATION_TOOL_CONTRACTS;
function init_applicationToolContracts() {
	return (init_applicationToolContracts = __esmMin((() => {
		init_mobileApplicationGraphProjection();
		init_analysisView();
		init_javascriptApplicationVersionComparisonSchemas();
		init_javascriptFeatureTraceSchemas();
		init_javascriptSemanticTraceSchemas();
		init_javascriptExportShapeComparisonSchemas();
		init_sourceToBundleComparisonSchemas();
		init_applicationWorkflowInputContracts();
		init_reconstructionCoverageInput();
		init_reconstructionCoverage();
		init_reconstructionObligationLedgerSchemas();
		init_androidApplication();
		init_appleApplication();
		init_harmonyApplication();
		init_toolEffects();
		init_guidanceContracts();
		init_guidedWorkflowSchemas();
		init_toolOutputSchemaPrimitives();
		init_javascriptApplicationWorkflowExamples();
		init_javascriptExportShapeComparisonExample();
		init_mobileApplicationGraphExamples();
		traceOutputSchema = evidenceResultOf(applicationFeatureTraceResultSchema);
		semanticTraceOutputSchema = evidenceResultOf(javaScriptSemanticTraceResultSchema);
		comparisonOutputSchema = evidenceResultOf(applicationVersionComparisonResultSchema);
		sourceToBundleOutputSchema = evidenceResultOf(z.union([
			sourceToBundleComparisonResultSchema,
			sourceToBundleSummaryViewResultSchema,
			sourceToBundlePageViewResultSchema
		]));
		exportShapeComparisonOutputSchema = evidenceResultOf(javaScriptExportShapeComparisonResultSchema);
		reconstructionObligationLedgerOutputSchema = evidenceResultOf(reconstructionObligationLedgerSchema);
		HASH = "0".repeat(64);
		retained = (evidence_id) => ({
			kind: "retained-evidence",
			evidence_id
		});
		APPLICATION_TOOL_CONTRACTS = [
			{
				name: "search_guidance",
				...toolContractMetadata("search_guidance"),
				description: "Search only the installed REA workflow guidance. Every non-generic query word must occur in a section. Returns ranked sections, bounded pages, and locators for read_guidance_section. No target or provider is accessed.",
				kind: "application",
				inputSchema: searchGuidanceInputSchema,
				outputSchema: searchGuidanceOutputSchema,
				examples: [{
					title: "Find exact JavaScript module guidance",
					input: { query: "exact JavaScript module" }
				}]
			},
			{
				name: "guided_workflows",
				...toolContractMetadata("guided_workflows"),
				description: "List or render REA's existing guided workflows. Rendering returns guidance only; it does not inspect targets, start analysis, or change session state.",
				kind: "application",
				inputSchema: guidedWorkflowsInputSchema,
				outputSchema: guidedWorkflowsOutputSchema,
				examples: [{
					title: "List the available guided workflows",
					input: { action: "list" }
				}, {
					title: "Render feature investigation guidance",
					input: {
						action: "render",
						workflow_id: "investigate_feature",
						arguments: { feature: "offline search" }
					}
				}]
			},
			{
				name: "read_guidance_section",
				...toolContractMetadata("read_guidance_section"),
				description: "Retrieve a section selected by search_guidance from the installed REA guidance bundle. Reports stale locators and unavailable bundles explicitly. Returns documentation, not target observations or Evidence.",
				kind: "application",
				inputSchema: readGuidanceSectionInputSchema,
				outputSchema: readGuidanceSectionOutputSchema,
				examples: []
			},
			{
				name: "trace_application_feature",
				...toolContractMetadata("trace_application_feature"),
				description: "Trace a typed literal seed through every reachable part of an authenticated JavaScript Application Graph supplied as inline Evidence or exact same-session retained references. Original static, native, passive-runtime, inferred, and unknown authorities remain distinct; native addon handoffs never open a provider or execute the application.",
				kind: "application",
				inputSchema: traceApplicationFeatureRequestSchema,
				outputSchema: traceOutputSchema,
				examples: [{
					title: "Trace one module seed through a retained application graph",
					input: JAVASCRIPT_FEATURE_TRACE_EXAMPLE
				}, {
					title: "Use exact Evidence already retained in this session",
					input: {
						...JAVASCRIPT_FEATURE_TRACE_EXAMPLE,
						application: retained(JAVASCRIPT_FEATURE_TRACE_EXAMPLE.application.evidence_id)
					}
				}]
			},
			{
				name: "trace_javascript_semantics",
				...toolContractMetadata("trace_javascript_semantics"),
				description: "Trace static JavaScript data-flow, direct call/return, and closure relations from inline application Evidence or an exact same-session retained reference. Dynamic or unsupported semantics remain explicit unknowns; static reachability never claims runtime execution.",
				kind: "application",
				inputSchema: traceJavaScriptSemanticsRequestSchema,
				outputSchema: semanticTraceOutputSchema,
				examples: [{
					title: "Trace backward provenance from one semantic node",
					input: {
						application: JAVASCRIPT_FEATURE_TRACE_EXAMPLE.application,
						query: {
							seed: {
								kind: "semantic-node",
								node_id: `jsrg_node_${HASH}`
							},
							direction: "backward-provenance"
						}
					}
				}]
			},
			{
				name: "compare_application_versions",
				...toolContractMetadata("compare_application_versions"),
				description: "Compare two authenticated JavaScript Application Graph versions supplied as inline Evidence or exact same-session retained references. Uses unique-only exact digest, module source digest, source-map identity, structural fingerprint, and non-module semantic-key tiers. Reports added, removed, changed, ambiguous, and unknown entities plus the complete matching changed_from graph without fuzzy or module-ordinal pairing.",
				kind: "application",
				inputSchema: compareApplicationVersionsRequestSchema,
				outputSchema: comparisonOutputSchema,
				examples: [{
					title: "Compare authenticated static and reconciled application graphs",
					input: JAVASCRIPT_APPLICATION_VERSION_COMPARISON_EXAMPLE
				}, {
					title: "Use exact Evidence already retained in this session",
					input: {
						...JAVASCRIPT_APPLICATION_VERSION_COMPARISON_EXAMPLE,
						left: retained(JAVASCRIPT_APPLICATION_VERSION_COMPARISON_EXAMPLE.left.evidence_id),
						right: retained(JAVASCRIPT_APPLICATION_VERSION_COMPARISON_EXAMPLE.right.evidence_id)
					}
				}]
			},
			{
				name: "compare_source_to_bundle",
				...toolContractMetadata("compare_source_to_bundle"),
				description: "Compare a cryptographically committed HistoricalSourceGraph supplied inline or as reference {kind:file,path:absolute-local-JSON-path} with authenticated JavaScript Application Graph Evidence supplied inline or by exact same-session retained reference. Omitted view preserves the full report. Optional view {kind:summary} or {kind:source-to-bundle,collection:mappings|candidates,source_paths?,mapping_ids?,statuses?,fields?,offset?,limit?} retains the full parent and returns selected facts. Query it again using inspect_analysis_view. Empty filters select none; identity fields always remain. Candidate signals are opt-in; classifications use the full comparison. Page coverage never upgrades source coverage. Uses explicit exact-digest, source-map path, current-path, suffix, and basename signals with stable weights. Classifies unchanged, modified, removed, split, merged, duplicated, and unknown; incomplete coverage and ambiguous weak signals never become absence or forced matches.",
				kind: "application",
				inputSchema: compareSourceToBundleRequestSchema,
				outputSchema: sourceToBundleOutputSchema,
				examples: [{
					title: "Compare committed historical source with a shipped bundle graph",
					input: SOURCE_TO_BUNDLE_COMPARISON_EXAMPLE
				}]
			},
			{
				name: "compare_javascript_export_shapes",
				...toolContractMetadata("compare_javascript_export_shapes"),
				description: "Compare static return shapes for one exact module/export selector on each authenticated JavaScript Application Graph supplied as inline Evidence or exact same-session retained references. Variants pair only by reciprocal unique literal discriminants. Each retained variant lists observed return-property names even when values stay unknown. Presence (present, absent, or unknown-coverage) is separate from value resolution: a name present on only one paired shape is added or removed when parent-property coverage is complete on both sides, including when the static value is unresolved. Dynamic values, incomplete parent coverage, and unpaired variants remain unknown. Reports JSON Pointer changes without executing JavaScript; runtime behavior requires a separate agent-run probe.",
				kind: "application",
				inputSchema: compareJavaScriptExportShapesRequestSchema,
				outputSchema: exportShapeComparisonOutputSchema,
				examples: [{
					title: "Report observed return-property presence when static values stay unknown",
					input: JAVASCRIPT_EXPORT_SHAPE_COMPARISON_EXAMPLE
				}, {
					title: "Use exact Evidence already retained in this session",
					input: {
						...JAVASCRIPT_EXPORT_SHAPE_COMPARISON_EXAMPLE,
						left: retained(JAVASCRIPT_EXPORT_SHAPE_COMPARISON_EXAMPLE.left.evidence_id),
						right: retained(JAVASCRIPT_EXPORT_SHAPE_COMPARISON_EXAMPLE.right.evidence_id)
					}
				}]
			},
			{
				name: "build_reconstruction_obligation_ledger",
				...toolContractMetadata("build_reconstruction_obligation_ledger"),
				description: "Generate the complete deterministic ReconstructionObligationLedger from an authenticated Evidence bundle, reviewed obligations, and an explicit reconstruction manifest. Static candidates remain candidates; duplicate ownership, missing original or reconstruction cases, missing parser/type, weak verifier authority, unenumerated claims, contradictions, dependencies, and residual unknowns fail closed. The inline result carries the full-ledger closure digest and typed per-obligation diagnostics.",
				kind: "application",
				inputSchema: reconstructionObligationLedgerInputSchema,
				outputSchema: reconstructionObligationLedgerOutputSchema,
				examples: [{
					title: "Generate the complete obligation ledger",
					input: {
						evidence_bundle: {
							artifacts: [],
							providers: [],
							environments: [],
							scenarios: [],
							captures: [],
							unknowns: [],
							records: []
						},
						reviewed_obligations: [],
						manifest: {
							bindings: [],
							contradictions: []
						}
					}
				}]
			},
			{
				name: "evaluate_reconstruction_coverage",
				...toolContractMetadata("evaluate_reconstruction_coverage"),
				description: "Evaluate inline evidence-backed reconstruction coverage against one named boundary. Missing ownership or inventory is partial; stale, weak, truncated, skipped, unresolved, or conflicting tied verifier proof is unknown; contradictions, failed proof, missing owners, and authority routing fail closed.",
				kind: "application",
				inputSchema: reconstructionCoverageEvaluationInputSchema,
				outputSchema: reconstructionClosureResultSchema,
				examples: [{
					title: "Evaluate one replacement boundary",
					input: {
						coverage: {
							evidence_bundle: {
								artifacts: [],
								providers: [],
								environments: [],
								scenarios: [],
								captures: [],
								unknowns: [],
								records: []
							},
							artifacts: [],
							surfaces: [],
							owners: [],
							claims: [],
							verifier_contracts: [],
							verifier_results: [],
							residual_unknown_ids: [],
							contradictions: [],
							package_proofs: [],
							boundaries: [{
								boundary_id: "replacement.cli",
								title: "CLI replacement",
								required_surface_ids: ["cli.help"],
								required_claim_ids: ["claim.cli.help"],
								required_package_proof_kinds: ["clean-install", "authority-independence"],
								allowed_dispositions: [],
								allowed_unknown_ids: []
							}]
						},
						boundary_id: "replacement.cli"
					}
				}]
			},
			{
				name: "project_android_application_graph",
				...toolContractMetadata("project_android_application_graph"),
				description: "Project authenticated APK inventory_artifact Evidence into an execution-free Android application inventory. Reports exact component paths and hashes, runtime-family hints, and path-based bridge hypotheses without decoding DEX, executing the APK, or claiming observed runtime calls.",
				kind: "application",
				inputSchema: applicationInventoryProjectionInputSchema,
				outputSchema: evidenceResultOf(androidApplicationProjectionResultSchema),
				examples: [{
					title: "Project APK inventory Evidence into an Android application graph",
					input: ANDROID_APPLICATION_GRAPH_EXAMPLE
				}]
			},
			{
				name: "project_apple_application_graph",
				...toolContractMetadata("project_apple_application_graph"),
				description: "Project authenticated IPA, macOS .app directory, ZIP, or DMG inventory Evidence into an execution-free Apple application inventory. Reports application roots, nested bundles with path-convention roles (app extensions, XPC services, login items, privileged helpers, system extensions, frameworks), launchd plists, exact component paths and hashes, runtime-family hints, and path-based bridge hypotheses without parsing plist/CMS semantics or claiming observed runtime calls.",
				kind: "application",
				inputSchema: applicationInventoryProjectionInputSchema,
				outputSchema: evidenceResultOf(appleApplicationProjectionResultSchema),
				examples: [{
					title: "Project IPA inventory Evidence into an Apple application graph",
					input: APPLE_APPLICATION_GRAPH_EXAMPLE
				}, {
					title: "Project a macOS .app directory inventory into its bundle anatomy",
					input: MACOS_APPLICATION_GRAPH_EXAMPLE
				}]
			},
			{
				name: "project_harmony_application_graph",
				...toolContractMetadata("project_harmony_application_graph"),
				description: "Project authenticated HarmonyOS HAP, HSP, or App Pack inventory Evidence into an execution-free application inventory. Reports packaging-model hints (Stage module.json versus FA config.json), exact component paths and hashes (manifests, Ark bytecode, resources, native libraries, JavaScript, signing), App Pack child packages, runtime-family hints, and path-based N-API bridge hypotheses without decoding Ark bytecode, parsing manifest semantics, or claiming observed runtime calls.",
				kind: "application",
				inputSchema: applicationInventoryProjectionInputSchema,
				outputSchema: evidenceResultOf(harmonyApplicationProjectionResultSchema),
				examples: [{
					title: "Project HAP inventory Evidence into a HarmonyOS application graph",
					input: HARMONY_APPLICATION_GRAPH_EXAMPLE
				}]
			}
		];
	})))();
}

//#endregion
//#region dist/contracts/sessionLifecycleInputs.js
var snapshotPathSchema, binaryTargetPathSchema, openBinaryInputSchema, openBundleResourcesInputSchema, closeBinaryInputSchema;
function init_sessionLifecycleInputs() {
	return (init_sessionLifecycleInputs = __esmMin((() => {
		init_dosCom();
		init_localPath();
		init_rawBinary();
		init_providerSelection();
		snapshotPathSchema = absoluteLocalPathStringSchema.describe("Absolute local filesystem path for the analysis snapshot; relative paths are rejected.");
		binaryTargetPathSchema = absoluteLocalPathStringSchema.describe("Absolute local filesystem path for the analysis target; relative paths are rejected.");
		openBinaryInputSchema = z.strictObject({
			path: binaryTargetPathSchema,
			format: executableFormatHintSchema.optional().describe("Explicit interpretation: dos-com or raw-binary (headerless), or gamecube-dol (GameCube/Wii DOL, never auto-detected). Omission preserves header-based detection."),
			architecture: binaryArchitectureSchema.optional().describe("Caller-supplied CPU family. Required with format=raw-binary; rejected otherwise. format=gamecube-dol takes powerpc from the header, so it must be omitted."),
			entry_point: rawBinaryEntryPointSchema.optional().describe("Caller-supplied load and entry address (0xhex). File offset 0 is mapped here. Required with format=raw-binary; rejected otherwise. Optional with format=gamecube-dol; must equal the DOL header entry."),
			provider_id: analysisProviderSelectorSchema.optional(),
			snapshot_path: snapshotPathSchema.optional()
		}).superRefine((value, context) => {
			const pairing = rawBinarySelectionError({
				...value.format === undefined ? {} : { format: value.format },
				...value.architecture === undefined ? {} : { architecture: value.architecture },
				...value.entry_point === undefined ? {} : { entryPoint: value.entry_point }
			});
			if (pairing === undefined) return;
			context.addIssue({
				code: "custom",
				path: value.format === "raw-binary" ? value.architecture === undefined ? ["architecture"] : ["entry_point"] : value.architecture === undefined ? ["entry_point"] : ["architecture"],
				message: pairing
			});
		});
		openBundleResourcesInputSchema = z.strictObject({ path: binaryTargetPathSchema });
		closeBinaryInputSchema = z.strictObject({
			snapshot_path: snapshotPathSchema.optional(),
			overwrite: z.boolean().default(false)
		});
	})))();
}

//#endregion
//#region dist/contracts/sessionToolContracts.js
var session, exportEvidenceBundleInputSchema, SESSION_TOOL_CONTRACTS;
function init_sessionToolContracts() {
	return (init_sessionToolContracts = __esmMin((() => {
		init_toolOutputSchemaPrimitives();
		init_functionMatchingContracts();
		init_localPath();
		init_callPathSchemas();
		init_changedBehavior();
		init_functionComparisonSchemas();
		init_processScenario();
		init_residualUnknown();
		init_reconstructionVerificationSchemas();
		init_staticRuntimeCorrelation();
		init_toolOutputSchemaGroups();
		init_sessionLifecycleInputs();
		init_sessionStatusContract();
		init_sessionToolSchemas();
		init_toolContractHelpers();
		init_toolEffects();
		session = (name, description, inputSchema) => ({
			name,
			...toolContractMetadata(name),
			description,
			kind: "session",
			inputSchema,
			outputSchema: requireOutputSchema(sessionOutputSchemas, name),
			examples: examplesFor(name, inputSchema)
		});
		exportEvidenceBundleInputSchema = z.strictObject({
			path: absoluteLocalPathStringSchema.describe("Absolute local filesystem path for the exported evidence bundle; relative paths are rejected."),
			overwrite: z.boolean().default(false)
		});
		SESSION_TOOL_CONTRACTS = [
			session("open_binary", "Open a local executable, application bundle, archive, JavaScript, source map, plist, or analysis database after validation. format=dos-com explicitly interprets 1..65280 headerless bytes as a DOS COM analysis image. format=raw-binary interprets headerless bytes with a required architecture and entry_point; file offset 0 maps at that address. Omission preserves header-based detection. provider_id selects one deep provider or deterministic auto selection; the binding remains stable until close or an explicit switch, with no failure fallback. Reopening the same target and profile retains its active database and metadata edits. An optional analysis snapshot is imported atomically and must match the binary identity, concrete provider, and canonical analysis profile exactly; importing into a session with metadata mutations requires closing and reopening it first. Call close_binary when the investigation is finished.", openBinaryInputSchema),
			session("open_bundle_resources", "Open a local app bundle for read-only plist, Interface Builder, asset catalog, and keyed archive inspection without resolving or inventing its executable identity. This switches the shared session to a resource-only lane; executable analysis is unavailable until another target is opened.", openBundleResourcesInputSchema),
			session("close_binary", "When the investigation is finished, drain earlier provider requests, optionally write a provider-neutral analysis snapshot atomically to the caller-supplied path, then close the active analysis session and every provider resource started for it. Resource-only app sessions have no binary snapshot binding, so close them without snapshot_path. Later provider requests wait until this lifecycle operation finishes. Existing files require explicit overwrite; a failed save leaves the session open so cached analysis is not lost. Metadata edits prevent immutable snapshot saves until the session is recreated; export_evidence_bundle preserves mutable observations before closing without a snapshot.", closeBinaryInputSchema),
			session("binary_session", "Report the active binary target or resource-only app root, provider and capability availability when applicable, client-feature, analysis, and server-identity status without starting analysis. The default summary lists omitted_fields; detail: \"complete\" adds provider diagnostics, candidate capabilities and static tool flags.", binarySessionInputSchema),
			session("export_evidence_bundle", "Atomically write the session's deterministic Evidence bundle to the requested local path. Existing files require overwrite: true; records and manifests use canonical byte-stable ordering.", exportEvidenceBundleInputSchema),
			session("import_evidence_bundle", "Read the JSON bundle at the supplied local path, validate every Evidence ID and canonical manifest, then atomically merge it. Imported content is data only and is never executed.", importEvidenceBundleInputSchema),
			session("capture_process_scenario", "Run one caller-selected command under a PTY and return process capture Evidence with residual unknowns. The renderer admits at most 1,000,000 combined terminal cells, computed as columns × (rows + scrollback); every resize uses the selected scrollback and must fit the same budget. Supply a smaller terminal shape when that product is too large; dimensions are never clamped. This release has no runtime override for that cell budget. A command name resolves through the inherited PATH; the working directory defaults to the caller's current directory; host environment variables are inherited with scenario overrides. Environment keys cannot contain '=' or NUL, and REA_PROCESS_RUN_ID is reserved for process ownership. Filesystem snapshots are opt-in through filesystem_observation_paths. A positive finalization_ms makes a timeout or idle deadline send SIGTERM to the captured root through its start identity, keep observing, and send SIGKILL once after the interval; exit.finalization records each attempt with its delivery result and the observed exit, and cancellation still ends the run at once. The target runs with the current user's permissions; this is not a security sandbox.", processScenarioSchema),
			session("compare_process_captures", "Compare two compatible process capture observations across terminal, interaction, lifecycle, process, filesystem, command-shim, HTTP, and WebSocket evidence. Optional trace_spec validates exact events against an explicit partial order or finite trace language; concurrency is never inferred from timestamps or broad sorting. Missing, journal-free, or truncated observations are never treated as equivalent.", processComparisonInputSchema),
			session("compare_artifacts", "Compare complete artifact inventories by logical occurrence path, content identity, metadata, and graph relations. Name each side once without resending Evidence: {kind: \"retained-evidence\", evidence_id} selects an inspect_artifact result, its nested inventory, or its inspect_analysis_view summary retained in this session; {kind: \"evidence-file\", path, evidence_id?} reads one record from a local Evidence file or bundle at an absolute path. Complete inline Evidence is also accepted. Summary facts are not treated as a complete inventory; comparison resolves the exact complete parent from the same source bundle or the retained session. Every delta cites both complete inputs, and gaps yield truncated or unknown, never equivalence. Returns every change inline.", artifactComparisonInputSchema),
			session("match_native_functions", "Match two retained list_procedures inventories by unique exact reported symbols, then unique identical observed function bytes. Optional same-context list_names/procedure_info/read_bytes/analyze_function Evidence supplies symbol origin, exact bodies, bytes and dossier links as supplied static facts. Optional compatible CFG/call/string fingerprints from supplied dossiers propose unresolved groups only. Duplicate candidates remain unresolved groups; only_left/right mean unpaired within supplied observations, never proof of addition/removal. Default summary retains complete Evidence for filtered, selected-column, paged function-matches views. Complete detail returns every group. Existing dossier pairs provide direct retained-reference compare_functions inputs.", matchNativeFunctionsInputSchema),
			session("compare_functions", "Compare two explicit analyze_function Evidence records or exact retained session references across identity, exact provider text, calls, references, strings, and address-normalized CFG topology. Missing or provider-incompatible facets remain truncated or unknown; every conclusion cites both Evidence sets.", functionComparisonInputSchema),
			session("compare_bundles", "Compare two canonical Evidence bundles by exact record membership, explicit one-to-one observation pairs, and complete residual-unknown revision histories. Supply absolute local filesystem paths; relative paths are rejected. Missing bundle members describe omission only, never behavioral equivalence; output is digest-anchored and returns every change inline.", bundleComparisonMcpInputSchema),
			session("find_changed_behavior", "Aggregate validated process, artifact, and function comparison Evidence. Runtime observations remain distinct from static behavior candidates; missing or incomplete comparisons produce unresolved findings, never causal claims. Returns every finding inline.", changedBehaviorInputSchema),
			session("build_call_path", "Build every shortest direct-callee path inline from complete analyze_function Evidence records using exact canonical addresses. Missing dossiers and provider mixing remain unknown; every node and edge cites source Evidence.", callPathInputSchema),
			session("correlate_static_and_runtime", "Evaluate every explicit caller-declared hypothesis between exact static comparison findings and runtime comparison dimensions. Similar names or paths are never auto-matched, consistent cochange never proves causality, and unknown or truncated inputs remain unresolved. Returns all correlations and their complete Evidence closure inline.", staticRuntimeCorrelationInputSchema),
			session("verify_reconstruction", "Verify a finite typed behavioral and structural specification against a canonical Evidence bundle. Pass means every declared claim has complete comparable authority—not global source equivalence; changed claims fail and missing, limited, or unresolved evidence stays unknown.", reconstructionVerificationInputSchema),
			session("list_unknowns", "List current residual-unknown heads in deterministic ID order, with optional exact status, severity, and domain filters. Results are complete inline by default; supply offset and limit to page the filtered order. total is the matching-head count and next_offset is null when the page exhausts the result. This is read-only; unresolved, contradicted, and non-truth dispositions remain distinct.", listUnknownsInputSchema),
			session("record_unknown", "Create one deterministic residual unknown and immutable mutation evidence. Validates all evidence and relationship references, and rejects duplicate stable identity.", recordUnknownInputSchema),
			session("update_unknown", "Append one immutable full-state revision and mutation evidence. Requires exact expected_revision; stale concurrent writers fail instead of overwriting newer analysis.", updateUnknownInputSchema),
			session("verify_unknown_resolution", "Revalidate the current residual-unknown head against live bundled evidence, exact authority/confidence/environment requirements, and revision integrity. Withdrawn and out-of-scope dispositions are not truth claims.", verifyUnknownResolutionInputSchema),
			session("get_evidence_bundle", "Return every retained Evidence record and residual unknown as a complete canonical bundle by default. detail=summary discovers retained records without copying or transferring their payloads; optionally filter by exact Evidence ID, operation, target SHA-256, analysis-profile digest or canonical native procedure address. Metadata distinguishes complete record retention from native value-flow truncation or unavailable/unknown coverage. Use a discovered evidence_id with inspect_analysis_view without restarting a provider. Filters apply only to summary delivery.", getEvidenceBundleInputSchema),
			{
				...session("get_navigation_context", "Return the selected document, current address, and containing/current procedure in one provider-neutral result. The result reflects sequential provider observations, not an atomic cursor snapshot; a cursor outside any procedure returns procedure: null.", navigationContextInputSchema),
				requiresActiveTarget: true
			},
			session("inspect_address_context", "Inspect one explicit reproducible address for its analyzed name, containing procedure, regular and inline comments, and matching bookmarks. Each unsupported facet returns a typed unavailable outcome; use xrefs, assembly, or pseudocode for those deeper views.", addressContextInputSchema)
		];
	})))();
}

//#endregion
//#region dist/contracts/androidToolAllowlist.js
var ANDROID_TOOL_ALLOWLIST, selectToolContracts;
function init_androidToolAllowlist() {
	return (init_androidToolAllowlist = __esmMin((() => {
		ANDROID_TOOL_ALLOWLIST = {
			official: [
				"annotate_native_function",
				"inspect_native_load_image",
				"inspect_native_data_type",
				"inspect_native_instruction",
				"resolve_native_call_targets",
				"address_name",
				"list_documents",
				"list_names",
				"list_procedures",
				"list_segments",
				"list_strings",
				"procedure_address",
				"procedure_assembly",
				"procedure_callees",
				"procedure_callers",
				"procedure_info",
				"read_function_instructions",
				"procedure_references",
				"procedure_pseudo_code",
				"resolve_containing_procedure",
				"search_procedures",
				"search_strings",
				"xrefs",
				"read_bytes",
				"search_bytes",
				"address_to_file_offset"
			],
			enhanced: [
				"batch_decompile",
				"decompile_all",
				"get_call_graph",
				"find_xrefs_to_name",
				"binary_overview",
				"analyze_function",
				"inspect_native_api",
				"trace_feature",
				"trace_call_path",
				"trace_native_values"
			],
			native: [
				"inspect_elf_notes",
				"inspect_native_exports",
				"inspect_binary_layout",
				"inspect_byte_entropy"
			],
			artifact: [
				"inspect_artifact",
				"extract_artifact",
				"inspect_apk_signature"
			],
			application: [
				"search_guidance",
				"guided_workflows",
				"read_guidance_section",
				"project_android_application_graph",
				"inspect_analysis_settings",
				"update_analysis_settings",
				"inspect_analysis_view"
			],
			session: [
				"open_binary",
				"close_binary",
				"binary_session",
				"export_evidence_bundle",
				"import_evidence_bundle",
				"compare_artifacts",
				"match_native_functions",
				"compare_functions",
				"compare_bundles",
				"find_changed_behavior",
				"build_call_path",
				"correlate_static_and_runtime",
				"verify_reconstruction",
				"list_unknowns",
				"record_unknown",
				"update_unknown",
				"verify_unknown_resolution",
				"get_evidence_bundle",
				"get_navigation_context",
				"inspect_address_context"
			]
		};
		selectToolContracts = (contracts, names) => names.map((name) => {
			const contract = contracts.find((candidate) => candidate.name === name);
			if (contract === undefined) throw new Error(`Android allowlist names missing contract: ${name}`);
			return contract;
		});
	})))();
}

//#endregion
//#region dist/contracts/native/binaryDiagnosticsToolContracts.js
var inspectBinaryLayoutRequestSchema, inspectNativeExportsRequestSchema, inspectByteEntropyRequestSchema, BINARY_DIAGNOSTICS_TOOL_CONTRACTS;
function init_binaryDiagnosticsToolContracts() {
	return (init_binaryDiagnosticsToolContracts = __esmMin((() => {
		init_devicetree();
		init_analysisView();
		init_peLoadConfig();
		init_byteEntropy();
		init_toolOutputSchemaGroups();
		init_recordedCrash();
		init_binaryLayout();
		init_analysisDetail();
		init_nativeExports();
		init_toolEffects();
		init_toolOutputSchemaPrimitives();
		init_peResources();
		init_peCertificates();
		init_peImports();
		init_elfNotes();
		init_appleIps();
		init_kernelModule();
		inspectBinaryLayoutRequestSchema = inspectBinaryLayoutInputSchema.extend({ detail: analysisDetailSchema });
		inspectNativeExportsRequestSchema = inspectNativeExportsInputSchema.extend({ detail: analysisDetailSchema });
		inspectByteEntropyRequestSchema = inspectByteEntropyInputSchema.extend({ detail: analysisDetailSchema });
		BINARY_DIAGNOSTICS_TOOL_CONTRACTS = [
			{
				name: "inspect_devicetree",
				...toolContractMetadata("inspect_devicetree"),
				kind: "native-provider",
				description: "Inspect an explicit local flattened devicetree blob (FDT v16/v17) without execution or external tools. Returns validated header, memory reservations, full node/property tree with bounded raw hex, derived standard strings, cells and parent-sized reg tuples, aliases and selected single-cell phandle references with unresolved targets. Binding-specific arrays, overlays and runtime hardware remain unknown. Malformed structure or exhausted named budgets fails without partial success. Complete detail returns all Evidence inline; summary retains it for inspect_analysis_view kind devicetree, collections nodes, properties (requires exact path), reservations and references, with offset/limit pagination.",
				inputSchema: inspectDevicetreeInputSchema.extend({ detail: analysisDetailSchema }),
				outputSchema: analysisDetailOutputSchemaOf(devicetreeSchema, devicetreeSummaryViewResultSchema),
				examples: [{
					title: "Inspect a firmware hardware description",
					input: {
						path: "/artifacts/board.dtb",
						detail: "summary"
					}
				}]
			},
			{
				name: "inspect_pe_load_config",
				...toolContractMetadata("inspect_pe_load_config"),
				kind: "native-provider",
				description: "Inspect PE32/PE32+ TLS callbacks and sized load configuration without executing the image. Returns callback VA/RVA/file offsets and sections, security cookie, SafeSEH (PE32), CFG flags and table pointers/counts, EH continuation and XFG fields. Flag-derived mitigation claims are labeled inferred. Absent directories are null; malformed structures and exhausted budgets fail without partial success. Reads a stable local regular file without a disassembler.",
				inputSchema: inspectPeLoadConfigInputSchema,
				outputSchema: evidenceResultOf(peLoadConfigSchema),
				examples: [{
					title: "Inspect PE TLS callbacks and load configuration",
					input: { path: "/artifacts/program" }
				}]
			},
			{
				name: "inspect_elf_notes",
				...toolContractMetadata("inspect_elf_notes"),
				kind: "native-provider",
				description: "Inspect one explicit local ELF32/ELF64 image's PT_NOTE program headers and SHT_NOTE sections without executing it or opening a disassembler. Returns note-table file ranges, owners, types, descriptor SHA-256 and hex previews, plus GNU build-id, ABI-tag and gold-version fields when those descriptors match. A missing table is observed absence of those declarations, not proof the image never carried notes in another container. Reads a stable regular file; malformed ELF headers, truncated notes and exhausted budgets return no partial success. Portable on supported Node hosts; no debug package or catalog is required.",
				inputSchema: inspectElfNotesInputSchema,
				outputSchema: evidenceResultOf(elfNotesSchema),
				examples: [{
					title: "Inspect ELF GNU build-id and ABI-tag notes",
					input: { path: "/artifacts/program" }
				}]
			},
			{
				name: "inspect_apple_ips",
				...toolContractMetadata("inspect_apple_ips"),
				kind: "native-provider",
				description: "Inspect one explicit local Apple .ips crash report without executing a target, launching atos, or opening a disassembler. Parses the first-line metadata object and, when bug_type is the string 309, the crash body: process identity, exception and termination facts, threads, usedImages, lossless integer registers, and deterministic classification from documented SIGKILL, EXC_GUARD, pointer-authentication and dyld strings. Other bug_type values, including 288 stackshots, return no crash result. A missing or truncated body fails without partial success. Opened Mach-O and dSYM UUID joins remain unobserved. Portable on supported Node hosts; no Xcode or pwntools required.",
				inputSchema: inspectAppleIpsInputSchema,
				outputSchema: evidenceResultOf(appleIpsSchema),
				examples: [{
					title: "Inspect an Apple .ips crash report",
					input: { path: "/artifacts/app.ips" }
				}]
			},
			{
				name: "inspect_kernel_module",
				...toolContractMetadata("inspect_kernel_module"),
				kind: "native-provider",
				description: "Inspect one explicit local ELF32/ELF64 ET_REL Linux kernel module without executing it or opening a disassembler. Returns ordered .modinfo key/value entries (duplicates preserved), __versions symbol CRCs, presence of .gnu.linkonce.this_module and __ksymtab sections, observed .init.text and .exit.text sizes, and an appended module signature trailer with its module_signature fields plus a PKCS#7 byte range and SHA-256. Does not execute the module, decode struct module, or validate certificates. A missing section is observed absence when section names are known, not proof the module never carried that metadata. Other ELF types are not applicable. gzip, xz, and zstd containers are unsupported and name external_decompression as the next probe; neither this tool nor extract_artifact decodes those codecs, so decompress with an external utility and inspect the result. Reads a stable regular file; malformed ELF headers and exhausted entry budgets return no partial success. Portable on supported Node hosts.",
				inputSchema: inspectKernelModuleInputSchema,
				outputSchema: evidenceResultOf(kernelModuleSchema),
				examples: [{
					title: "Inspect Linux kernel module license, vermagic, and dependencies",
					input: { path: "/artifacts/demo.ko" }
				}]
			},
			{
				name: "inspect_byte_entropy",
				...toolContractMetadata("inspect_byte_entropy"),
				kind: "native-provider",
				description: "Inspect Shannon byte entropy for one explicit local file offline, without execution, extraction or external tools. Returns file-wide SHA-256 and entropy, fixed-block entropy for an optional offset/length window, and adjacent high (>=7.2) and low (<=1.0) runs with exact file offsets. Block size is a power of two from 256 to 65536 (default 4096). Complete output can become very large because it includes one row per selected block, and summary detail still retains that full list. Use a shorter length or a larger block_size; the selected window is limited to 32,768 output blocks. Entropy cannot distinguish compression from encryption. Summary detail returns file entropy plus the ten longest runs; retrieve parent Evidence for the full series. The entire file is read even for a window.",
				inputSchema: inspectByteEntropyRequestSchema,
				outputSchema: byteEntropyOutputSchema,
				examples: [{
					title: "Profile firmware bytes before extraction",
					input: { path: "/artifacts/firmware.bin" }
				}, {
					title: "Summarize a selected byte window",
					input: {
						path: "/artifacts/firmware.bin",
						offset: 4096,
						length: 65536,
						block_size: 4096,
						detail: "summary"
					}
				}]
			},
			{
				name: "inspect_pe_certificates",
				...toolContractMetadata("inspect_pe_certificates"),
				kind: "native-provider",
				description: "Inspect one explicit local PE32/PE32+ image's IMAGE_DIRECTORY_ENTRY_SECURITY table without executing it, verifying signatures or opening a disassembler. Returns WIN_CERTIFICATE file ranges, types and payload SHA-256, plus structurally decoded PKCS#7 signedData digest algorithms, embedded X.509 serial/issuer/subject/validity fields and signer identifiers, including a subject key identifier, when type 2 is present. A missing directory is observed absence of that table, not proof the image is unsigned in every catalog or overlay sense. Authenticode digest coverage, chain validity and timestamp trust remain unobserved. Reads a stable regular file; malformed PE headers, truncated WIN_CERTIFICATE entries, X.509 certificates missing subjectPublicKeyInfo or signatureValue, and non-signedData PKCS#7 return no partial success. Portable on supported Node hosts; no Windows SDK or engine installation required.",
				inputSchema: inspectPeCertificatesInputSchema,
				outputSchema: evidenceResultOf(peCertificatesSchema),
				examples: [{
					title: "Inspect PE Authenticode certificate identities",
					input: { path: "/artifacts/application.exe" }
				}]
			},
			{
				name: "inspect_pe_imports",
				...toolContractMetadata("inspect_pe_imports"),
				kind: "native-provider",
				description: "Inspect one explicit local PE32/PE32+ image's IMAGE_DIRECTORY_ENTRY_IMPORT and delay-load tables without executing it or opening a disassembler. Returns DLL names, named and ordinal functions, ILT/IAT RVAs, delay-load descriptors, and the pefile import hash of the standard import table, withheld with a reason when that table is partial or pefile would hash a different row sequence. A missing import directory is observed absence of that table, not proof the image never imported APIs through another table or overlay. Bound snapshots, loaded IAT contents and export-forward resolution remain unobserved. Reads a stable regular file; malformed PE headers and exhausted DLL or function budgets return no partial success. Unreadable names or thunks and descriptors missing a required table are reported as partial coverage with issues. Portable on supported Node hosts; no Windows SDK or engine installation required.",
				inputSchema: inspectPeImportsInputSchema,
				outputSchema: evidenceResultOf(peImportsSchema),
				examples: [{
					title: "Inspect PE import and delay-load identities",
					input: { path: "/artifacts/application.exe" }
				}]
			},
			{
				name: "inspect_pe_resources",
				...toolContractMetadata("inspect_pe_resources"),
				kind: "native-provider",
				description: "Inspect one explicit local PE32/PE32+ image's complete bounded type/name/language resource tree without executing it or opening a disassembler. Returns numeric IDs versus original UTF-16 names, directory identity paths including empty branches, directory/data-entry file locations, payload RVA/file ranges, complete SHA-256 hashes and static RT_GROUP_ICON image-resource candidates. Language fallback, image decoding and actual shell/window loading remain unobserved. Reads a stable regular file; malformed or ambiguous mappings, non-identical overlapping ranges and exhausted budgets return no partial success. Portable on supported Node hosts; no Windows SDK or engine installation required.",
				inputSchema: inspectPeResourcesInputSchema,
				outputSchema: evidenceResultOf(peResourcesSchema),
				examples: [{
					title: "Inspect PE resource identities and icon relationships",
					input: { path: "/artifacts/application.exe" }
				}]
			},
			{
				name: "inspect_native_exports",
				...toolContractMetadata("inspect_native_exports"),
				kind: "native-provider",
				description: "Inspect one explicit local PE or ELF image's export table without executing it or opening an engine: PE export-directory names, ordinals, addresses and forwarders, or ELF defined default/protected global, weak and unique .dynsym symbols with type, binding and symbol version. Ordinal-only, forwarded and hidden-version exports stay distinct. Portable on any supported host. Coverage is partial when table entries are unreadable and unsupported when ELF dynamic symbols cannot be enumerated from the available section metadata; an empty complete inventory means the image declares no exports. Mach-O exports use inspect_macho. Omitted/complete detail preserves inline delivery. Select detail summary to retain complete Evidence and return identity, counts and source coverage. Query inspect_analysis_view kind native-exports, collection exports or issues, with exact names/original indices, fields and matching-row pagination. Names return every version or alias; source_index is scoped to the parent Evidence. ELF name projections keep raw-byte and encoding qualifications.",
				inputSchema: inspectNativeExportsRequestSchema,
				outputSchema: analysisDetailOutputSchemaOf(nativeExportsSchema, nativeExportsSummaryViewResultSchema),
				examples: [{
					title: "List a native library's exports",
					input: { path: "/artifacts/native/libexample.so" }
				}]
			},
			{
				name: "inspect_binary_layout",
				...toolContractMetadata("inspect_binary_layout"),
				kind: "native-provider",
				description: "Inspect an explicit local binary without launching it as a host process. Returns file-backed section/segment ranges, linked addresses, original symbol/REL/RELA table identities, complete encoded RELR tables and upstream-derived offsets with unknown per-word locations/addends, raw name bytes, dependency/interpreter names and static mitigation inferences inline with artifact SHA-256 Evidence. Profile: EXEC/DYN/REL ELF64 x86-64, ELF32 i386, ELF32 little-endian ARM and ELF32 little- or big-endian MIPS on Linux x64 via caller-supplied Python with unchanged pwntools 4.15.0, pyelftools 0.33 and Unicorn 2.1.2. Runtime addresses/library paths, overall relocation inventory completeness and complete derived GOT/PLT coverage remain unknown. Zero executable entry values mean absence; relocatable entries are not applicable. Upstream can emulate PLT instructions with Unicorn for derived static maps. Uses bounded complete output and owned temporary files/processes; malformed, unsupported or oversized objects return no partial success. Select detail summary to retain the complete layout Evidence in this session and receive only its summary view, then inspect sections, symbols, mitigations or linkage with inspect_analysis_view. pwntools_timeout_ms is each owned pwntools command's deadline (omitted means 30000 ms, range 1..2147483647, next call). cpuSeconds 30 and the output, diagnostic, and address-space byte allowances have no runtime override.",
				inputSchema: inspectBinaryLayoutRequestSchema,
				outputSchema: analysisDetailOutputSchemaOf(binaryLayoutSchema, binaryLayoutSummaryViewResultSchema),
				examples: [{
					title: "Inspect ELF linked and file layout",
					input: { path: "/artifacts/application.elf" }
				}, {
					title: "Retain the complete layout and return its summary view",
					input: {
						path: "/artifacts/application.elf",
						detail: "summary"
					}
				}]
			},
			{
				name: "inspect_recorded_crash",
				...toolContractMetadata("inspect_recorded_crash"),
				kind: "native-provider",
				description: "Inspect a supplied Linux ELF64 amd64 or AArch64 little-endian core without launching its target or attaching to any live PID. Returns all recorded segments, raw note owners/descriptors and source ranges, every Linux CORE PRSTATUS thread/register and SIGINFO fields inline with SHA-256 Evidence. Historical PID is recorded metadata; current process/file identity, note coverage and signal-thread associations stay unknown. Optionally add derived core-only GDB/pwndbg mapping candidates through explicit BYO configuration; zero map flags mean unknown permissions. Uses the same stable snapshot for both stages, bounded complete output and owned cleanup. Linux x64 host profile: unchanged pwntools 4.15.0/pyelftools 0.33/Unicorn 2.1.2; optional unchanged pwndbg 2026.09.15. No implicit executable/library pairing, GDB command language, host configuration changes or dependency installation. pwntools_timeout_ms is each owned pwntools command's deadline (omitted means 30000 ms, range 1..2147483647, next call). cpuSeconds 30 and the output, diagnostic, and address-space byte allowances have no runtime override.",
				inputSchema: inspectRecordedCrashInputSchema,
				outputSchema: evidenceResultOf(recordedCrashSchema),
				examples: [{
					title: "Inspect recorded registers and signal evidence",
					input: { path: "/artifacts/crash.core" }
				}, {
					title: "Add core-only debugger mapping candidates",
					input: {
						path: "/artifacts/crash.core",
						include_debugger_context: true
					}
				}]
			}
		];
	})))();
}

//#endregion
//#region dist/contracts/toolContracts.js
var ANDROID_OFFICIAL_TOOL_CONTRACTS, ANDROID_ENHANCED_TOOL_CONTRACTS, ANDROID_NATIVE_TOOL_CONTRACTS, ANDROID_ARCHIVE_TOOL_CONTRACTS, ANDROID_APK_SIGNATURE_TOOL_CONTRACTS, ANDROID_ARTIFACT_TOOL_CONTRACTS, ANDROID_APPLICATION_TOOL_CONTRACTS, ANDROID_SESSION_TOOL_CONTRACTS, TOOL_CONTRACTS, toolContract;
function init_toolContracts() {
	return (init_toolContracts = __esmMin((() => {
		init_analysisSettingsContracts();
		init_apkSignatureToolContracts();
		init_analysisViewToolContracts();
		init_binaryDiagnosticsToolContracts();
		init_artifactToolContracts();
		init_androidToolContracts();
		init_apktoolToolContracts();
		init_flutterToolContracts();
		init_jebToolContracts();
		init_adbToolContracts();
		init_applicationToolContracts();
		init_officialToolContracts();
		init_enhancedToolContracts();
		init_sessionToolContracts();
		init_fridaToolContracts();
		init_androidToolAllowlist();
		ANDROID_OFFICIAL_TOOL_CONTRACTS = selectToolContracts(OFFICIAL_TOOL_CONTRACTS, ANDROID_TOOL_ALLOWLIST.official);
		ANDROID_ENHANCED_TOOL_CONTRACTS = selectToolContracts(ENHANCED_TOOL_CONTRACTS, ANDROID_TOOL_ALLOWLIST.enhanced);
		ANDROID_NATIVE_TOOL_CONTRACTS = selectToolContracts(BINARY_DIAGNOSTICS_TOOL_CONTRACTS, ANDROID_TOOL_ALLOWLIST.native);
		ANDROID_ARCHIVE_TOOL_CONTRACTS = selectToolContracts(ARTIFACT_TOOL_CONTRACTS, ["inspect_artifact", "extract_artifact"]);
		ANDROID_APK_SIGNATURE_TOOL_CONTRACTS = APK_SIGNATURE_TOOL_CONTRACTS;
		ANDROID_ARTIFACT_TOOL_CONTRACTS = [...ANDROID_ARCHIVE_TOOL_CONTRACTS, ...ANDROID_APK_SIGNATURE_TOOL_CONTRACTS];
		ANDROID_APPLICATION_TOOL_CONTRACTS = [
			...selectToolContracts(APPLICATION_TOOL_CONTRACTS, [
				"search_guidance",
				"guided_workflows",
				"read_guidance_section",
				"project_android_application_graph"
			]),
			...ANALYSIS_SETTINGS_TOOL_CONTRACTS,
			...ANALYSIS_VIEW_TOOL_CONTRACTS
		];
		ANDROID_SESSION_TOOL_CONTRACTS = selectToolContracts(SESSION_TOOL_CONTRACTS, ANDROID_TOOL_ALLOWLIST.session);
		TOOL_CONTRACTS = [
			...ANDROID_OFFICIAL_TOOL_CONTRACTS,
			...ANDROID_ENHANCED_TOOL_CONTRACTS,
			...ANDROID_NATIVE_TOOL_CONTRACTS,
			...ANDROID_ARTIFACT_TOOL_CONTRACTS,
			...ANDROID_TOOL_CONTRACTS,
			...APKTOOL_TOOL_CONTRACTS,
			...FLUTTER_TOOL_CONTRACTS,
			...JEB_TOOL_CONTRACTS,
			...ADB_TOOL_CONTRACTS,
			...FRIDA_TOOL_CONTRACTS,
			...ANDROID_APPLICATION_TOOL_CONTRACTS,
			...ANDROID_SESSION_TOOL_CONTRACTS
		];
		toolContract = (name) => {
			const contract = TOOL_CONTRACTS.find((candidate) => candidate.name === name);
			if (contract === undefined) throw new Error(`Missing tool contract: ${name}`);
			return contract;
		};
	})))();
}

//#endregion
export { ADB_TOOL_CONTRACTS, ANDROID_TOOL_ALLOWLIST, ANDROID_TOOL_CONTRACTS, APKTOOL_TOOL_CONTRACTS, FLUTTER_TOOL_CONTRACTS, JEB_TOOL_CONTRACTS, SESSION_TOOL_CONTRACTS, TOOL_CONTRACTS, init_adbToolContracts, init_analysisSettingsContracts, init_analysisViewToolContracts, init_androidToolAllowlist, init_androidToolContracts, init_apktoolToolContracts, init_applicationToolContracts, init_flutterToolContracts, init_jebToolContracts, init_sessionToolContracts, init_toolContracts, selectToolContracts, toolContract };