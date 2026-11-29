import { __esmMin } from "./rolldown-runtime-BRchNfCz.js";
import { AnalysisOutputError, init_analysisErrorCore } from "./cliOutput-BG7hi0hn.js";
import { err, init_result } from "./cliBuiltinArguments-DuQ9Hr4h.js";
import { completeProviderEvidence, init_ProviderOperationExecution, retainCompletedArtifactEvidence } from "./ProviderOperationExecution-_qGI_Tvz.js";
import { init_AnalysisViewRetention, requireAnalysisViewRetention } from "./AnalysisViewRetention-4ylpBeQY.js";
import { init_AnalysisInput, parseAnalysisInput } from "./AnalysisInput-2ZvbvG5K.js";

// dist/application/ArtifactInspectionExecution.js
var NO_RETENTION, executeArtifactInspection;
function init_ArtifactInspectionExecution() {
	return (init_ArtifactInspectionExecution = __esmMin((() => {
		init_analysisErrorCore();
		init_result();
		init_AnalysisInput();
		init_AnalysisViewRetention();
		init_ProviderOperationExecution();
		NO_RETENTION = {
			evidenceById: undefined,
			recordEvidence: undefined
		};
		executeArtifactInspection = async (spec, rawInput, options, retention = NO_RETENTION) => {
			const input = parseAnalysisInput(spec.operation, rawInput, spec.inputSchema, options?.signal);
			if (!input.ok) return input;
			const retainedView = spec.selectRetainedView?.(input.value);
			if (retainedView !== undefined) {
				const ready = requireAnalysisViewRetention(spec.operation, retention);
				if (!ready.ok) return ready;
			}
			const parameters = spec.toParameters(input.value);
			const inspected = await spec.provider.inspect(parameters, options);
			const report = inspected.ok ? inspected.value : spec.retainCompletedReport === true ? inspected.error.partialObservation : undefined;
			if (!inspected.ok && report === undefined) return inspected;
			const checked = spec.outputSchema.safeParse(report);
			if (!checked.success || !spec.validateReport(checked.data, parameters)) return inspected.ok ? err(new AnalysisOutputError(spec.operation, spec.invalidOutputMessage)) : inspected;
			const evidence = spec.buildEvidence(checked.data, spec.provider.identity, parameters);
			if (!inspected.ok) {
				retainCompletedArtifactEvidence(inspected.error, evidence);
				return inspected;
			}
			const completed = completeProviderEvidence(evidence, options?.signal);
			if (!completed.ok || retainedView === undefined) return completed;
			const service = await import("./AnalysisViewService-DVlfhuLD.js").then((n) => (n.init_AnalysisViewService(), n.AnalysisViewService_exports));
			const ready = completeProviderEvidence(completed.value, options?.signal);
			if (!ready.ok) return ready;
			return service.projectRetainedAnalysis(ready.value, retention, retainedView);
		};
	})))();
}

export { executeArtifactInspection, init_ArtifactInspectionExecution };