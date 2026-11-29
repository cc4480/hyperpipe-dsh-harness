import { __esmMin } from "./rolldown-runtime-BRchNfCz.js";
import { AnalysisInputError, AnalysisResourceConstraintError, init_analysisErrorCore } from "./cliOutput-BG7hi0hn.js";
import { err, init_result } from "./cliBuiltinArguments-DuQ9Hr4h.js";

// dist/domain/analysisView/analysisViewErrors.js
var INSPECT_ANALYSIS_VIEW_OPERATION, ANALYSIS_VIEW_PAGE_BYTES, ANALYSIS_VIEW_PAGE_BUDGET_RECOVERY, analysisViewPageTooLarge, analysisViewInputError, invalidAnalysisView, invalidAnalysisViewSubject;
function init_analysisViewErrors() {
	return (init_analysisViewErrors = __esmMin((() => {
		init_result();
		init_analysisErrorCore();
		INSPECT_ANALYSIS_VIEW_OPERATION = "inspect_analysis_view";
		ANALYSIS_VIEW_PAGE_BYTES = 1024 * 1024;
		ANALYSIS_VIEW_PAGE_BUDGET_RECOVERY = {
			retryable: false,
			remediationAction: "The 1,048,576-byte analysis-view page allowance is fixed and has no runtime override. For a pageable collection, select fewer fields or a smaller selection; one oversized field may not fit even in a one-row page. If the error includes details.partial_observation, use that complete parent Evidence. Otherwise, read the parent directly from the caller-supplied bundle, or retrieve/export the retained parent in the same MCP session. Reading the parent does not increase the page allowance."
		};
		analysisViewPageTooLarge = (parentEvidenceId, reason, { remediationAction = ANALYSIS_VIEW_PAGE_BUDGET_RECOVERY.remediationAction, ...selection } = {}) => err(new AnalysisResourceConstraintError(INSPECT_ANALYSIS_VIEW_OPERATION, "transport", reason, {
			parent_evidence_id: parentEvidenceId,
			limit_bytes: ANALYSIS_VIEW_PAGE_BYTES,
			...selection
		}, {
			retryable: false,
			remediationAction
		}));
		analysisViewInputError = (issues) => new AnalysisInputError(INSPECT_ANALYSIS_VIEW_OPERATION, undefined, issues);
		invalidAnalysisView = (message, ...fields) => err(analysisViewInputError([{
			path: ["view", ...fields],
			reason: "invalid_value",
			message
		}]));
		invalidAnalysisViewSubject = (message) => err(analysisViewInputError([{
			path: ["source", "subject"],
			reason: "invalid_value",
			message
		}]));
	})))();
}

export { ANALYSIS_VIEW_PAGE_BUDGET_RECOVERY, ANALYSIS_VIEW_PAGE_BYTES, INSPECT_ANALYSIS_VIEW_OPERATION, analysisViewInputError, analysisViewPageTooLarge, init_analysisViewErrors, invalidAnalysisView, invalidAnalysisViewSubject };