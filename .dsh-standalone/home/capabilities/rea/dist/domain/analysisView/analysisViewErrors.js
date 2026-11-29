import { err } from "../result.js";
import { AnalysisInputError, AnalysisResourceConstraintError, } from "../analysisErrorCore.js";
export const INSPECT_ANALYSIS_VIEW_OPERATION = "inspect_analysis_view";
export const ANALYSIS_VIEW_PAGE_BYTES = 1024 * 1024;
/** Recovery belongs to the view projection, not to the MCP transport. */
export const ANALYSIS_VIEW_PAGE_BUDGET_RECOVERY = {
    retryable: false,
    remediationAction: "The 1,048,576-byte analysis-view page allowance is fixed and has no runtime override. For a pageable collection, select fewer fields or a smaller selection; one oversized field may not fit even in a one-row page. If the error includes details.partial_observation, use that complete parent Evidence. Otherwise, read the parent directly from the caller-supplied bundle, or retrieve/export the retained parent in the same MCP session. Reading the parent does not increase the page allowance.",
};
/** Refuse an oversized page while retaining the view's selection and recovery. */
export const analysisViewPageTooLarge = (parentEvidenceId, reason, { remediationAction = ANALYSIS_VIEW_PAGE_BUDGET_RECOVERY.remediationAction, ...selection } = {}) => err(new AnalysisResourceConstraintError(INSPECT_ANALYSIS_VIEW_OPERATION, "transport", reason, {
    parent_evidence_id: parentEvidenceId,
    limit_bytes: ANALYSIS_VIEW_PAGE_BYTES,
    ...selection,
}, { retryable: false, remediationAction }));
/** Construct a typed input failure for one selected-view constraint. */
export const analysisViewInputError = (issues) => new AnalysisInputError(INSPECT_ANALYSIS_VIEW_OPERATION, undefined, issues);
/** An invalid selection or field within the requested view. */
export const invalidAnalysisView = (message, ...fields) => err(analysisViewInputError([
    { path: ["view", ...fields], reason: "invalid_value", message },
]));
/** The parent Evidence subject does not identify the artifact required by the view. */
export const invalidAnalysisViewSubject = (message) => err(analysisViewInputError([
    { path: ["source", "subject"], reason: "invalid_value", message },
]));
