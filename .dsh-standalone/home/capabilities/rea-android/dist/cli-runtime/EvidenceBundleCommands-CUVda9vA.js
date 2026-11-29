import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisCancelledError, AnalysisCapabilityUnavailableError, AnalysisInputError, AnalysisResourceConstraintError, err, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { ArtifactResourceScope, init_ArtifactResourceScope } from "./ArtifactResourceScope-4VmB4j-R.js";
import { analysisInputErrorFromIssues, createImmutableEvidenceBundle, describeValidationFailure, init_artifactInspection, init_evidenceBundle, init_evidenceValidation, init_inputIssueProjection, init_nativeObservation, init_validationFailure, isNativeObservationOperation, projectInputIssues, readArtifactInspectionSources, safeParseEvidence, safeParseEvidenceBundle, safeParseImmutableEvidence, safeParseImmutableEvidenceBundle } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { createEvidence, init_evidence, rebindEvidenceToTargetPath, withEvidenceCallerInputPath } from "./evidence-2hD2u_3t.js";
import { immutableJsonSnapshotMember, init_immutableJson, init_jsonValue, isImmutableJsonSnapshot, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { EvidenceFileError, EvidenceIntegrityError, EvidenceReferenceError, init_evidenceErrors } from "./evidenceErrors-KDTmlFA4.js";
import { bufferedJsonParts, canonicalJsonParts, init_analysisErrorProjection, init_jsonSerialization, jsonStringCodeUnits, projectAnalysisErrorWithoutCapturedOutput } from "./jsonLines-BlurkU3b.js";
import { analysisErrorWithCleanupFailure, init_analysisErrorCleanup } from "./analysisErrorCleanup-DPdg_BmF.js";
import { absoluteCallerPath, init_callerPath } from "./callerPath-DHbDi-k2.js";
import { INSPECT_ANALYSIS_VIEW_OPERATION, compareBundles, init_analysisView, init_analysisViewErrors, init_bundleComparison, init_evidenceRecordSummary, inspectAnalysisViewInputSchema, prepareAnalysisViewProjection, summarizeEvidenceBundle } from "./pngHeader-BES9fmIF.js";
import { init_processCaptureParsing, safeParseProcessCapture } from "./dosCom-DqZYG2tJ.js";
import { init_JsonFiles, readJsonFile, writeTextParts } from "./JsonFiles-Dog-ruw4.js";
import { init_AnalysisInput, parseAnalysisInput } from "./ProviderOperationExecution-DSUQZh0B.js";
import { ANALYSIS_VIEW_PROVIDER, init_investigationProviders } from "./investigationProviders-D99iB-K4.js";
import { setImmediate } from "node:timers/promises";
import { getHeapStatistics } from "node:v8";

//#region dist/application/JsonAuthenticationHeadroom.js
var AUTHENTICATION_COPIES, estimateJsonStorage, requireAuthenticationHeadroom;
function init_JsonAuthenticationHeadroom() {
	return (init_JsonAuthenticationHeadroom = __esmMin((() => {
		init_jsonSerialization();
		init_analysisErrorCore();
		init_result();
		AUTHENTICATION_COPIES = 2;
		estimateJsonStorage = (value) => {
			let valueBytes = 0;
			let serializedCharacters = 0;
			const stack = [[value][Symbol.iterator]()];
			while (stack.length > 0) {
				const next = stack[stack.length - 1].next();
				if (next.done) {
					stack.pop();
					continue;
				}
				const item = next.value;
				if (typeof item === "string") {
					valueBytes += 64 + item.length * 2;
					serializedCharacters += jsonStringCodeUnits(item);
				} else if (Array.isArray(item)) {
					valueBytes += 128 + item.length * 16;
					serializedCharacters += 2 + Math.max(0, item.length - 1);
					stack.push(item.values());
				} else if (typeof item === "object" && item !== null) {
					valueBytes += 128;
					serializedCharacters += 2;
					stack.push((function* () {
						let count = 0;
						for (const key in item) {
							if (!Object.hasOwn(item, key)) continue;
							valueBytes += 64 + key.length * 2;
							serializedCharacters += jsonStringCodeUnits(key) + 1 + (count++ === 0 ? 0 : 1);
							yield item[key];
						}
					})());
				} else {
					valueBytes += 16;
					serializedCharacters += typeof item === "number" ? String(item).length : item === true ? 4 : item === false ? 5 : 4;
				}
			}
			return {
				valueBytes,
				serializedUtf16Bytes: serializedCharacters * 2
			};
		};
		requireAuthenticationHeadroom = (value, options) => {
			const availableBytes = options.availableBytes ?? getHeapStatistics().total_available_size;
			const { valueBytes, serializedUtf16Bytes } = estimateJsonStorage(value);
			const requiredBytes = (valueBytes + serializedUtf16Bytes) * AUTHENTICATION_COPIES;
			if (requiredBytes <= availableBytes) return ok(undefined);
			return err(new AnalysisResourceConstraintError(options.operation, "memory", options.description, {
				input_path: options.path,
				projected_value_bytes: valueBytes,
				serialized_json_utf16_bytes: serializedUtf16Bytes,
				authentication_bytes: requiredBytes,
				available_heap_bytes: availableBytes
			}));
		};
	})))();
}

//#endregion
//#region dist/application/EvidenceBundleFiles.js
var evidenceBundleExportReceipt, readEvidenceBundle, readImmutableEvidenceBundle, readComparisonEvidenceBundles, readBundle, authenticateEvidenceBundleValue, validateBundlePayloads, writeEvidenceBundle;
function init_EvidenceBundleFiles() {
	return (init_EvidenceBundleFiles = __esmMin((() => {
		init_analysisErrorCleanup();
		init_JsonAuthenticationHeadroom();
		init_callerPath();
		init_validationFailure();
		init_evidenceBundle();
		init_evidenceErrors();
		init_result();
		init_analysisErrorCore();
		init_processCaptureParsing();
		init_jsonSerialization();
		init_JsonFiles();
		evidenceBundleExportReceipt = (bundle, published) => ({
			path: published.path,
			bytes: published.bytes,
			records: bundle.records.length,
			unknowns: bundle.unknowns.length
		});
		readEvidenceBundle = (path, signal, resources, operation = "import_evidence_bundle") => readBundle(path, false, signal, resources, operation);
		readImmutableEvidenceBundle = (path, signal, resources, operation = "import_evidence_bundle") => readBundle(path, true, signal, resources, operation);
		readComparisonEvidenceBundles = async (leftPath, rightPath, signal, resources, operation = "compare_bundles") => {
			const [left, right] = await Promise.all([readImmutableEvidenceBundle(leftPath, signal, resources, operation), readImmutableEvidenceBundle(rightPath, signal, resources, operation)]);
			if (!left.ok) {
				if (!right.ok && right.error.cleanupIncomplete) return err(analysisErrorWithCleanupFailure(left.error, right.error, operation).bindCleanupDependencies([left.error, right.error]));
				return left;
			}
			if (!right.ok) return right;
			return ok({
				left: left.value,
				right: right.value
			});
		};
		readBundle = async (path, immutable, signal, resources, operation = "import_evidence_bundle") => {
			if (signal?.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
			const loaded = await readJsonFile(path, signal, resources, operation);
			if (!loaded.ok) return loaded;
			if (signal?.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
			return authenticateEvidenceBundleValue(loaded.value, path, {
				operation,
				immutable
			});
		};
		authenticateEvidenceBundleValue = (value, path, options) => {
			const { operation } = options;
			const headroom = requireAuthenticationHeadroom(value, {
				operation,
				path: absoluteCallerPath(path),
				description: "Insufficient heap headroom to authenticate the Evidence bundle"
			});
			if (!headroom.ok) return headroom;
			const parsed = options.immutable === true ? safeParseImmutableEvidenceBundle(value) : safeParseEvidenceBundle(value);
			if (!parsed.ok) {
				const failure = parsed.error;
				if (failure.kind === "single-record") return err(new EvidenceFileError("read", "wrong-kind", {
					path: absoluteCallerPath(path),
					cause: failure.cause,
					userMessage: failure.message
				}));
				return err(new EvidenceIntegrityError("Evidence bundle validation failed", {
					cause: failure.cause,
					userMessage: failure.message
				}));
			}
			return validateBundlePayloads(parsed.value);
		};
		validateBundlePayloads = (bundle) => {
			for (const record of bundle.records) {
				if (record.predicate_type !== "rea.process-capture") continue;
				const parsedCapture = safeParseProcessCapture(record.normalized_result);
				if (!parsedCapture.success) {
					return err(new EvidenceIntegrityError("Evidence bundle validation failed", {
						cause: parsedCapture.error,
						userMessage: `Process capture record ${record.evidence_id} has an invalid normalized_result (${describeValidationFailure(parsedCapture.error)}). Recreate or re-export the bundle, then try again.`
					}));
				}
			}
			return ok(bundle);
		};
		writeEvidenceBundle = async (bundle, path, overwrite, resources, signal, operation = "export_evidence_bundle") => {
			if (signal?.aborted === true) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
			const checked = safeParseEvidenceBundle(bundle);
			if (!checked.ok) {
				return err(new EvidenceIntegrityError("Evidence bundle validation failed", { cause: checked.error.cause }));
			}
			const validated = validateBundlePayloads(checked.value);
			if (!validated.ok) return validated;
			return writeTextParts(bufferedJsonParts(canonicalJsonParts(validated.value)), path, overwrite, resources, signal === undefined ? undefined : {
				signal,
				operation
			});
		};
	})))();
}

//#endregion
//#region dist/application/analysisView/evidenceFileSource.js
var ANALYSIS_VIEW_SOURCE, selectionError, RECORD_REFERENCE_PREVIEW_BYTES, selectBundleRecord, listRecordIds, readEvidenceFileSource;
function init_evidenceFileSource() {
	return (init_evidenceFileSource = __esmMin((() => {
		init_JsonAuthenticationHeadroom();
		init_EvidenceBundleFiles();
		init_analysisErrorCore();
		init_analysisViewErrors();
		init_result();
		init_evidenceValidation();
		init_evidenceErrors();
		init_inputIssueProjection();
		init_JsonFiles();
		ANALYSIS_VIEW_SOURCE = {
			operation: INSPECT_ANALYSIS_VIEW_OPERATION,
			path: ["source"]
		};
		selectionError = (site, message) => new AnalysisInputError(site.operation, { userMessage: message }, [{
			path: [...site.path, "evidence_id"],
			reason: "invalid_value",
			message
		}]);
		RECORD_REFERENCE_PREVIEW_BYTES = 2048;
		selectBundleRecord = (records, path, evidenceId, site) => {
			if (evidenceId !== undefined) {
				const selected = records.find((record) => record.evidence_id === evidenceId);
				return selected === undefined ? err(selectionError(site, `Evidence bundle ${path} holds no record ${evidenceId}. It holds ${listRecordIds(records)}.`)) : ok(selected);
			}
			const only = records[0];
			if (only === undefined) return err(selectionError(site, `Evidence bundle ${path} holds no records.`));
			if (records.length > 1) return err(selectionError(site, `Evidence bundle ${path} holds ${String(records.length)} records; select one with ${[...site.path, "evidence_id"].join(".")}. It holds ${listRecordIds(records)}.`));
			return ok(only);
		};
		listRecordIds = (records) => {
			const labels = [];
			let bytes = 0;
			for (const record of records) {
				const separator = labels.length === 0 ? "" : ", ";
				const remaining = RECORD_REFERENCE_PREVIEW_BYTES - bytes;
				let label = `${record.evidence_id} (operation omitted)`;
				if (record.operation.length <= remaining) {
					const complete = `${record.evidence_id} (${record.operation})`;
					if (Buffer.byteLength(JSON.stringify(separator + complete), "utf8") <= remaining) label = complete;
				}
				const encodedBytes = Buffer.byteLength(JSON.stringify(separator + label), "utf8");
				if (encodedBytes > remaining) break;
				labels.push(label);
				bytes += encodedBytes;
			}
			const omitted = records.length - labels.length;
			const listed = labels.join(", ");
			return omitted > 0 ? `${listed} and ${String(omitted)} more` : listed;
		};
		readEvidenceFileSource = async (path, options = {}, evidenceId, site = ANALYSIS_VIEW_SOURCE) => {
			const { signal, resources } = options;
			const { operation } = site;
			const resolveSelected = site.resolveSelected ?? ((selected) => ok(selected));
			if (signal?.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
			const loaded = await readJsonFile(path, signal, resources, operation);
			if (!loaded.ok) return loaded;
			if (signal?.aborted) return err(new AnalysisCancelledError(operation, { cause: signal.reason }));
			const value = loaded.value;
			if (typeof value === "object" && value !== null && !Array.isArray(value) && Object.hasOwn(value, "records")) {
				const bundle = authenticateEvidenceBundleValue(value, path, {
					operation,
					immutable: true
				});
				if (!bundle.ok) return bundle;
				const selected = selectBundleRecord(bundle.value.records, path, evidenceId, site);
				return selected.ok ? resolveSelected(selected.value, (id) => bundle.value.records.find((record) => record.evidence_id === id)) : selected;
			}
			const headroom = requireAuthenticationHeadroom(value, {
				operation,
				path,
				description: "Insufficient heap headroom to authenticate the Evidence file"
			});
			if (!headroom.ok) return headroom;
			const parsed = safeParseImmutableEvidence(value);
			if (!parsed.ok) return err(new EvidenceFileError("read", "wrong-kind", {
				path,
				cause: parsed.error,
				contentIssues: projectInputIssues(parsed.error.issues, value),
				userMessage: "The selected file does not contain valid Evidence. Repair or recreate the file and try again."
			}));
			if (evidenceId !== undefined && parsed.value.evidence_id !== evidenceId) return err(selectionError(site, `Evidence file ${path} holds ${parsed.value.evidence_id}, not selected record ${evidenceId}.`));
			return resolveSelected(parsed.value, (id) => parsed.value.evidence_id === id ? parsed.value : undefined);
		};
	})))();
}

//#endregion
//#region dist/application/EvidenceInputResolver.js
var resolveEvidenceInput, resolveApplicationEvidenceRequest, resolvePairedEvidenceRequest, resolvePairedEvidenceSources, resolveEvidenceSource;
function init_EvidenceInputResolver() {
	return (init_EvidenceInputResolver = __esmMin((() => {
		init_evidenceErrors();
		init_result();
		init_evidenceFileSource();
		resolveEvidenceInput = (input, lookup) => {
			if (!("kind" in input)) return ok(input);
			const record = lookup?.(input.evidence_id);
			if (record === undefined) return err(new EvidenceReferenceError(input.evidence_id, "missing", "Evidence available to the selected source", null));
			if (record.evidence_id !== input.evidence_id) return err(new EvidenceReferenceError(input.evidence_id, "identity_mismatch", input.evidence_id, record.evidence_id));
			return ok(record);
		};
		resolveApplicationEvidenceRequest = (input, lookup) => {
			const application = resolveEvidenceInput(input.application, lookup);
			if (!application.ok) return application;
			return ok({
				...input,
				application: application.value
			});
		};
		resolvePairedEvidenceRequest = (input, lookup) => {
			const left = resolveEvidenceInput(input.left, lookup);
			if (!left.ok) return left;
			const right = resolveEvidenceInput(input.right, lookup);
			if (!right.ok) return right;
			return ok({
				...input,
				left: left.value,
				right: right.value
			});
		};
		resolvePairedEvidenceSources = async (input, lookup, options) => {
			const left = await resolveEvidenceSource(input.left, "left", lookup, options);
			if (!left.ok) return left;
			const right = await resolveEvidenceSource(input.right, "right", lookup, options);
			if (!right.ok) return right;
			return ok({
				...input,
				left: left.value,
				right: right.value
			});
		};
		resolveEvidenceSource = async (input, side, lookup, options) => {
			if ("kind" in input && input.kind === "evidence-file") return readEvidenceFileSource(input.path, options, input.evidence_id, {
				operation: options.operation,
				path: [side],
				resolveSelected: (selected, fileLookup) => options.resolveEvidence?.(selected, (id) => fileLookup(id) ?? lookup?.(id), side) ?? ok(selected)
			});
			const selected = resolveEvidenceInput(input, lookup);
			return selected.ok ? options.resolveEvidence?.(selected.value, lookup, side) ?? selected : selected;
		};
	})))();
}

//#endregion
//#region dist/application/AnalysisEvidenceSources.js
var analysisEvidenceSources;
function init_AnalysisEvidenceSources() {
	return (init_AnalysisEvidenceSources = __esmMin((() => {
		init_artifactInspection();
		init_result();
		analysisEvidenceSources = (complete) => {
			const embedded = complete.operation === "inspect_artifact" ? readArtifactInspectionSources(complete.normalized_result) : ok([]);
			if (!embedded.ok) return err(embedded.error.retainPartialObservation(complete));
			return ok([...embedded.value, complete]);
		};
	})))();
}

//#endregion
//#region dist/process/queuedInterrupts.js
var dispatchQueuedInterrupts;
function init_queuedInterrupts() {
	return (init_queuedInterrupts = __esmMin((() => {
		dispatchQueuedInterrupts = async () => {
			await setImmediate();
			await setImmediate();
		};
	})))();
}

//#endregion
//#region dist/application/investigation/InspectEvidenceBundle.js
var inspectEvidenceBundle;
function init_InspectEvidenceBundle() {
	return (init_InspectEvidenceBundle = __esmMin((() => {
		init_analysisErrorCore();
		init_result();
		init_evidenceRecordSummary();
		inspectEvidenceBundle = (bundle, options) => {
			if (options.detail === "complete" && options.filters !== undefined) return err(new AnalysisInputError("get_evidence_bundle", undefined, [{
				path: ["filters"],
				reason: "invalid_value",
				message: "Record filters require detail: summary; complete returns the canonical bundle.",
				expected: "detail: summary"
			}]));
			return ok(options.detail === "summary" ? summarizeEvidenceBundle(bundle, options.filters) : bundle);
		};
	})))();
}

//#endregion
//#region dist/application/analysisView/AnalysisViewService.js
var inspectAnalysisView, inspectFileView, inspectBundleView, cancelledFileViewResult, inspectAnalysisViewValidated, projectResolvedAnalysisView, requireAnalysisViewRetention, summarizeRetainedAnalysis, projectRetainedAnalysis, resolveAnalysisViewSource, authenticateEvidence, createAnalysisViewEvidence;
function init_AnalysisViewService() {
	return (init_AnalysisViewService = __esmMin((() => {
		init_analysisErrorProjection();
		init_analysisErrorCleanup();
		init_AnalysisInput();
		init_nativeObservation();
		init_queuedInterrupts();
		init_EvidenceBundleFiles();
		init_analysisViewErrors();
		init_investigationProviders();
		init_EvidenceInputResolver();
		init_analysisErrorCore();
		init_inputIssueProjection();
		init_evidenceErrors();
		init_evidenceValidation();
		init_evidence();
		init_analysisView();
		init_immutableJson();
		init_result();
		init_evidenceFileSource();
		inspectAnalysisView = async (rawInput, lookup, options = {}) => {
			const parsed = parseAnalysisInput(INSPECT_ANALYSIS_VIEW_OPERATION, rawInput, inspectAnalysisViewInputSchema, options.signal);
			if (!parsed.ok) return parsed;
			if (options.evidenceBundlePath !== undefined) return inspectBundleView(parsed.value, options.evidenceBundlePath, options);
			const source = parsed.value.source;
			if (source.kind === "evidence-file") return inspectFileView({
				...parsed.value,
				source
			}, lookup, options);
			return inspectAnalysisViewValidated({
				...parsed.value,
				source
			}, lookup);
		};
		inspectFileView = async (input, lookup, options = {}) => {
			const loaded = await readEvidenceFileSource(input.source.path, options, input.source.evidence_id);
			await dispatchQueuedInterrupts();
			const admitted = cancelledFileViewResult(loaded, options.signal, loaded.ok ? loaded.value : undefined);
			if (!admitted.ok) return admitted;
			const id = admitted.value.evidence_id;
			const projected = inspectAnalysisViewValidated({
				...input,
				source: {
					kind: "retained-evidence",
					evidence_id: id
				}
			}, (evidenceId) => evidenceId === id ? admitted.value : lookup?.(evidenceId));
			await dispatchQueuedInterrupts();
			if (!projected.ok) return projected;
			return cancelledFileViewResult(projected, options.signal, projected.value);
		};
		inspectBundleView = async (input, bundlePath, { resources, signal }) => {
			if (input.source.kind !== "retained-evidence") return err(new AnalysisInputError("inspect_analysis_view", undefined, [{
				path: ["source", "kind"],
				reason: "invalid_value",
				message: "--evidence-bundle requires a retained-evidence source with the exact parent evidence_id; inline Evidence already supplies its source"
			}]));
			const loaded = await readImmutableEvidenceBundle(bundlePath, signal, resources, "inspect_analysis_view");
			await dispatchQueuedInterrupts();
			if (!loaded.ok) return loaded;
			const parentId = input.source.evidence_id;
			const admitted = cancelledFileViewResult(loaded, signal, signal?.aborted ? loaded.value.records.find((record) => record.evidence_id === parentId) : undefined);
			if (!admitted.ok) return admitted;
			const projected = inspectAnalysisViewValidated({
				source: input.source,
				view: input.view
			}, (id) => admitted.value.records.find((record) => record.evidence_id === id));
			await dispatchQueuedInterrupts();
			if (!projected.ok) return projected;
			return cancelledFileViewResult(projected, signal, projected.value);
		};
		cancelledFileViewResult = (result, signal, completedEvidence) => {
			if (!signal?.aborted) return result;
			const cancellation = new AnalysisCancelledError(INSPECT_ANALYSIS_VIEW_OPERATION, {
				cause: signal.reason,
				...completedEvidence !== undefined ? { partialObservation: completedEvidence } : {}
			});
			if (!result.ok) cancellation.retainSecondaryFailure(result.error, { source_error: projectAnalysisErrorWithoutCapturedOutput(result.error) });
			return err(!result.ok && result.error.cleanupIncomplete ? analysisErrorWithCleanupFailure(cancellation, result.error, INSPECT_ANALYSIS_VIEW_OPERATION).bindCleanupDependencies([result.error]) : cancellation);
		};
		inspectAnalysisViewValidated = (input, lookup) => {
			const projection = prepareAnalysisViewProjection(input.view);
			if (input.source.kind === "inline") {
				const admitted = projection.admitInlineEvidence(input.source.evidence);
				if (!admitted.ok) return admitted;
			}
			const resolved = resolveAnalysisViewSource(input.source, lookup);
			if (!resolved.ok) return resolved;
			return projectResolvedAnalysisView(input, projection, resolved.value);
		};
		projectResolvedAnalysisView = (input, projection, parent, selectedTarget) => {
			const presentation = selectedTarget === undefined ? parent : rebindEvidenceToTargetPath(parent, selectedTarget);
			const projected = projection.project({
				evidenceId: parent.evidence_id,
				operation: parent.operation,
				provider: parent.provider,
				analysisProfile: parent.analysis_profile,
				authority: parent.authority,
				environment: parent.environment,
				normalizedResult: immutableJsonSnapshotMember(parent, "normalized_result") ?? parent.normalized_result,
				sealedResult: isImmutableJsonSnapshot(parent),
				subject: presentation.subject,
				limitations: parent.limitations,
				parameters: parent.parameters,
				artifact: presentation.subject === null ? null : {
					path: presentation.subject.local_path,
					sha256: presentation.subject.digest.sha256
				}
			});
			if (!projected.ok) return projected;
			if (parent.subject !== null && parent.subject.digest.sha256 !== projected.value.artifact?.sha256) return err(new EvidenceIntegrityError(`Parent subject SHA-256 ${parent.subject.digest.sha256} differs from analysis artifact SHA-256 ${projected.value.artifact?.sha256 ?? "unknown"}.`));
			return ok(createAnalysisViewEvidence(input, presentation, projected.value));
		};
		requireAnalysisViewRetention = (operation, retention) => {
			if (retention.recordEvidence === undefined || retention.evidenceById === undefined) return err(new AnalysisCapabilityUnavailableError(ANALYSIS_VIEW_PROVIDER.id, operation, "summary detail requires a server session that retains Evidence for later views", { userMessage: "This server does not retain Evidence. Select detail complete to receive the complete analysis inline." }));
			return ok({
				evidenceById: retention.evidenceById,
				recordEvidence: retention.recordEvidence
			});
		};
		summarizeRetainedAnalysis = (evidence, retention) => projectRetainedAnalysis(evidence, retention, { kind: "summary" });
		projectRetainedAnalysis = (evidence, retention, view) => {
			const ready = requireAnalysisViewRetention(evidence.operation, retention);
			if (!ready.ok) return ready;
			const recorded = ready.value.recordEvidence(evidence);
			if (!recorded.ok) return recorded;
			const source = {
				kind: "retained-evidence",
				evidence_id: evidence.evidence_id
			};
			const retained = resolveEvidenceInput(source, ready.value.evidenceById);
			if (!retained.ok) return retained;
			const subject = evidence.subject;
			return projectResolvedAnalysisView({
				source,
				view
			}, prepareAnalysisViewProjection(view), retained.value, subject === null ? undefined : {
				path: subject.local_path,
				sha256: subject.digest.sha256,
				format: subject.format,
				...subject.architecture === null ? {} : { architecture: subject.architecture }
			});
		};
		resolveAnalysisViewSource = (source, lookup) => {
			if (source.kind === "retained-evidence") return resolveEvidenceInput(source, lookup);
			return authenticateEvidence(source.evidence, ["source", "evidence"], { source });
		};
		authenticateEvidence = (value, path, input) => {
			const parsed = safeParseEvidence(value);
			if (parsed.ok) return parsed;
			const cause = parsed.error;
			return err(analysisInputErrorFromIssues(INSPECT_ANALYSIS_VIEW_OPERATION, cause.issues.map((issue) => ({
				...issue,
				path: [...path, ...issue.path]
			})), input, { cause }));
		};
		createAnalysisViewEvidence = (input, parent, result) => {
			const target = parent.subject === null ? undefined : {
				path: parent.subject.local_path,
				sha256: parent.subject.digest.sha256,
				format: parent.subject.format,
				...parent.subject.architecture === null ? {} : { architecture: parent.subject.architecture }
			};
			const nativeFunctionView = result.kind === "native" || result.kind === "summary" && result.parent_operation === "analyze_function" ? result : undefined;
			const nativeObservationView = result.kind === "native-observation" || result.kind === "native-context" || result.kind === "summary" && isNativeObservationOperation(result.parent_operation);
			return createEvidence(target, ANALYSIS_VIEW_PROVIDER, {
				predicateType: "rea.analysis-view",
				operation: INSPECT_ANALYSIS_VIEW_OPERATION,
				parameters: {
					parent_evidence_id: parent.evidence_id,
					view: input.view
				},
				result,
				rawResult: null,
				confidence: result.kind === "environment-state" || result.kind === "environment-coverage" || (result.kind === "api-surface" || result.kind === "environment-manifest") && result.templated_groups > 0 ? "inferred" : "derived",
				authority: parent.authority,
				environment: parent.environment,
				limitations: result.limitations,
				...(nativeFunctionView !== undefined || nativeObservationView) && parent.relationship_coverage !== null ? { relationshipCoverage: parent.relationship_coverage } : {},
				locations: [...result.artifact != null && result.artifact.path.length > 0 ? [{
					kind: "artifact-path",
					path: result.artifact.path
				}] : [], ...nativeFunctionView !== undefined && nativeFunctionView.procedure_address !== null && nativeFunctionView.procedure_address.length > 0 ? [{
					kind: "address",
					address: nativeFunctionView.procedure_address
				}] : []],
				evidenceLinks: [parent.evidence_id]
			}, { immutable: true });
		};
	})))();
}

//#endregion
//#region dist/application/EvidenceBundleCommands.js
var importEvidenceBundleCommand, exportEvidenceBundleCommand, deliverAnalysisEvidence, publishEvidenceDelivery, persistEvidenceBundleCommand, compareEvidenceBundlesCommand, projectWrite, inspectEvidenceBundleCommand, withBundleReadResources;
function init_EvidenceBundleCommands() {
	return (init_EvidenceBundleCommands = __esmMin((() => {
		init_AnalysisEvidenceSources();
		init_queuedInterrupts();
		init_callerPath();
		init_JsonAuthenticationHeadroom();
		init_evidenceErrors();
		init_analysisErrorCore();
		init_evidence();
		init_evidenceBundle();
		init_jsonValue();
		init_result();
		init_bundleComparison();
		init_ArtifactResourceScope();
		init_EvidenceBundleFiles();
		init_InspectEvidenceBundle();
		init_AnalysisViewService();
		importEvidenceBundleCommand = async (path, signal) => {
			return withBundleReadResources(async (resources) => {
				const loaded = await readEvidenceBundle(path, signal, resources, "import_evidence_bundle");
				if (!loaded.ok) return loaded;
				return ok({
					imported: loaded.value.records.length,
					unknowns_added: loaded.value.unknowns.length,
					total: loaded.value.records.length
				});
			}, "import_evidence_bundle", signal);
		};
		exportEvidenceBundleCommand = async (sourcePath, outputPath, overwrite, signal) => {
			const loaded = await withBundleReadResources((resources) => readImmutableEvidenceBundle(sourcePath, signal, resources, "export_evidence_bundle"), "export_evidence_bundle", signal);
			if (!loaded.ok) return loaded;
			const written = await persistEvidenceBundleCommand(loaded.value, outputPath, overwrite, signal, "export_evidence_bundle");
			await dispatchQueuedInterrupts();
			if (written.ok && signal?.aborted) return err(new AnalysisCancelledError("export_evidence_bundle", {
				cause: signal.reason,
				diagnostics: { evidence_bundle: { ...written.value } }
			}));
			return projectWrite(loaded.value, written);
		};
		deliverAnalysisEvidence = async (evidence, outputPath, detail = "complete", signal) => {
			const headroom = requireAuthenticationHeadroom(evidence, {
				operation: evidence.operation,
				path: absoluteCallerPath(outputPath),
				description: "Insufficient heap headroom to authenticate the complete parent Evidence"
			});
			if (!headroom.ok) return err(headroom.error.retainPartialObservation(evidence));
			const sourceEvidence = analysisEvidenceSources(evidence);
			if (!sourceEvidence.ok) return sourceEvidence;
			const bundle = createImmutableEvidenceBundle(sourceEvidence.value);
			const delivered = detail === "summary" ? inspectAnalysisViewValidated({
				source: {
					kind: "retained-evidence",
					evidence_id: evidence.evidence_id
				},
				view: { kind: "summary" }
			}, (id) => bundle.records.find((record) => record.evidence_id === id)) : ok(evidence);
			if (!delivered.ok) return delivered;
			const selected = detail === "summary" && evidence.caller_input_path !== undefined ? withEvidenceCallerInputPath(delivered.value, evidence.caller_input_path) : delivered.value;
			const published = await publishEvidenceDelivery({
				bundle,
				complete: evidence,
				delivered: selected,
				outputPath,
				operation: evidence.operation,
				signal
			});
			return published.ok ? ok(published.value.delivered) : published;
		};
		publishEvidenceDelivery = async (input) => {
			const { signal, operation } = input;
			const written = await persistEvidenceBundleCommand(input.bundle, input.outputPath, false, signal, operation);
			await dispatchQueuedInterrupts();
			if (!written.ok) {
				const original = written.error;
				const failure = original instanceof EvidenceFileError && original.reason === "exists" ? new EvidenceFileError(original.operation, original.reason, {
					cause: original,
					...original.path === undefined ? {} : { path: original.path },
					userMessage: "Evidence file already exists. Choose another output path.",
					cleanup: original.cleanup,
					diagnostics: original.diagnostics
				}).bindCleanupDependencies([original]) : original;
				return err(failure.retainPartialObservation(input.complete));
			}
			if (signal?.aborted) return err(new AnalysisCancelledError(operation, {
				cause: signal.reason,
				partialObservation: input.delivered,
				diagnostics: { evidence_bundle: { ...written.value } }
			}));
			return ok({
				delivered: input.delivered,
				evidenceBundle: written.value
			});
		};
		persistEvidenceBundleCommand = async (bundle, outputPath, overwrite, signal, operation) => {
			const resources = new ArtifactResourceScope();
			const written = await writeEvidenceBundle(bundle, outputPath, overwrite, resources, signal, operation);
			if (written.ok) return written;
			await resources.close().catch(() => undefined);
			if (!written.error.cleanupIncomplete && written.error instanceof EvidenceFileError && written.error.published?.path !== undefined) {
				return ok({
					path: written.error.published.path,
					bytes: written.error.published.bytes
				});
			}
			return written;
		};
		compareEvidenceBundlesCommand = async (input) => {
			return withBundleReadResources(async (resources) => {
				const loaded = await readComparisonEvidenceBundles(input.leftPath, input.rightPath, input.signal, resources);
				if (!loaded.ok) return loaded;
				const { left, right } = loaded.value;
				try {
					return ok(jsonValueSchema.parse(compareBundles(left, right, input.recordPairs)));
				} catch (cause) {
					if (cause instanceof AnalysisInputError) return err(cause);
					throw cause;
				}
			}, "compare_bundles", input.signal);
		};
		projectWrite = (bundle, written) => written.ok ? ok(evidenceBundleExportReceipt(bundle, written.value)) : err(written.error);
		inspectEvidenceBundleCommand = async (input, signal) => {
			return withBundleReadResources(async (resources) => {
				const loaded = await readEvidenceBundle(input.path, signal, resources, "get_evidence_bundle");
				return loaded.ok ? inspectEvidenceBundle(loaded.value, input) : loaded;
			}, "get_evidence_bundle", signal);
		};
		withBundleReadResources = async (read, operation, signal) => {
			const resources = new ArtifactResourceScope();
			let result;
			try {
				result = await read(resources);
			} finally {
				await resources.close().catch(() => undefined);
				await dispatchQueuedInterrupts();
			}
			return result.ok && signal?.aborted ? err(new AnalysisCancelledError(operation, {
				cause: signal.reason,
				diagnostics: { completed_result: result.value }
			})) : result;
		};
	})))();
}

//#endregion
export { analysisEvidenceSources, compareEvidenceBundlesCommand, deliverAnalysisEvidence, dispatchQueuedInterrupts, exportEvidenceBundleCommand, importEvidenceBundleCommand, init_AnalysisEvidenceSources, init_AnalysisViewService, init_EvidenceBundleCommands, init_EvidenceBundleFiles, init_EvidenceInputResolver, init_queuedInterrupts, inspectAnalysisView, inspectAnalysisViewValidated, inspectEvidenceBundleCommand, projectRetainedAnalysis, publishEvidenceDelivery, readImmutableEvidenceBundle, requireAnalysisViewRetention, resolveEvidenceInput, resolvePairedEvidenceSources, summarizeRetainedAnalysis };