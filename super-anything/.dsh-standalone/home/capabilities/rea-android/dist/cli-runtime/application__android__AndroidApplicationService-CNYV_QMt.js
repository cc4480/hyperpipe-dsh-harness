import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { createEvidence, init_evidence } from "./evidence-2hD2u_3t.js";
import { ANDROID_APPLICATION_PROVIDER, init_investigationProviders } from "./investigationProviders-D99iB-K4.js";
import { init_androidApplication, init_mobileApplicationGraphProjection, projectAndroidInventory, readApplicationInventoryProjection } from "./androidApplication-5zJ1h9MI.js";

//#region dist/application/InventoryProjectionEvidence.js
var projectInventoryEvidence;
function init_InventoryProjectionEvidence() {
	return (init_InventoryProjectionEvidence = __esmMin((() => {
		init_evidence();
		init_mobileApplicationGraphProjection();
		init_result();
		projectInventoryEvidence = (options) => {
			const source = readApplicationInventoryProjection(options.rawInput, options.operation);
			if (!source.ok) return source;
			const projected = options.project(source.value);
			if (!projected.ok) return projected;
			const result = projected.value;
			const first = source.value.evidence[0];
			return ok({
				evidence: createEvidence(first?.subject === null || first?.subject === undefined ? undefined : {
					path: first.subject.local_path,
					sha256: result.root_sha256,
					format: options.subjectFormat(first)
				}, options.provider, {
					predicateType: options.predicateType,
					operation: options.operation,
					parameters: { inventory_evidence_ids: [...result.source_evidence_ids] },
					result,
					rawResult: null,
					confidence: "inferred",
					authority: "analyst-inference",
					environment: null,
					limitations: result.limitations,
					evidenceLinks: result.source_evidence_ids
				}),
				sources: source.value.evidence
			});
		};
	})))();
}

//#endregion
//#region dist/application/android/AndroidApplicationService.js
var OPERATION, projectAndroidApplicationEvidence;
function init_AndroidApplicationService() {
	return (init_AndroidApplicationService = __esmMin((() => {
		init_androidApplication();
		init_investigationProviders();
		init_InventoryProjectionEvidence();
		OPERATION = "project_android_application_graph";
		projectAndroidApplicationEvidence = (rawInput) => {
			return projectInventoryEvidence({
				rawInput,
				project: projectAndroidInventory,
				operation: OPERATION,
				predicateType: "rea.android-application-graph",
				provider: ANDROID_APPLICATION_PROVIDER,
				subjectFormat: () => "apk"
			});
		};
	})))();
}

//#endregion
init_AndroidApplicationService();
export { projectAndroidApplicationEvidence };