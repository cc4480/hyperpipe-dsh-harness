import { t as __esmMin } from "./rolldown-runtime-BYLsi1D2.js";
import { n as init_AnalysisInput, r as parseAnalysisInput } from "./AnalysisInput-BuJnJ-kQ.js";
import { a as init_functionDossier, o as parseFunctionDossier } from "./functionDossier-DH9kWorb.js";
import { Au as init_nativeProcedureInput, Bl as carrySessionExecutionProvenance, Cl as withEvidenceSources, Dl as init_EvidenceLedger, El as EvidenceLedger, Hl as init_SessionEvidenceReuse, Ol as completeProviderEvidence, Sl as recordEvidenceSources, Vl as completedOperationEvidence, ju as nativeProcedureInputSchema, kl as init_ProviderOperationExecution, xl as init_recordEvidenceSources } from "./createServer-BUqEDvKx.js";

// dist/application/FunctionAnalysisEvidence.js
var executeFunctionAnalysisEvidence;
function init_FunctionAnalysisEvidence() {
	return (init_FunctionAnalysisEvidence = __esmMin((() => {
		init_SessionEvidenceReuse();
		init_AnalysisInput();
		init_nativeProcedureInput();
		init_functionDossier();
		init_ProviderOperationExecution();
		init_EvidenceLedger();
		init_recordEvidenceSources();
		executeFunctionAnalysisEvidence = async (analysis, parameters, target, options, materialization = {}) => {
			const input = parseAnalysisInput("analyze_function", parameters, nativeProcedureInputSchema, options?.signal);
			if (!input.ok) return input;
			const arguments_ = input.value;
			const execution = await analysis.execute("analyze_function", arguments_, options);
			if (!execution.ok) return execution;
			const sourceLedger = new EvidenceLedger();
			const recorded = recordEvidenceSources((source) => sourceLedger.record(source), execution.value.sourceEvidence ?? []);
			const sources = sourceLedger.recordsForAnalysis();
			if (!recorded.ok) return withEvidenceSources(recorded, sources);
			const observation = {
				...execution.value,
				sourceEvidence: sources,
				...execution.value.subject === undefined && target !== undefined ? { subject: target } : {}
			};
			const dossier = parseFunctionDossier(execution.value.result);
			const materialized = completedOperationEvidence("analyze_function", arguments_, carrySessionExecutionProvenance(execution.value, dossier.ok ? {
				...observation,
				result: dossier.value
			} : observation), {
				target: target ?? null,
				...materialization
			});
			if (!materialized.ok) return withEvidenceSources(materialized, sources);
			const evidence = materialized.value;
			if (!dossier.ok) {
				dossier.error.retainPartialObservation(evidence);
				return withEvidenceSources(dossier, sources);
			}
			return withEvidenceSources(completeProviderEvidence(evidence, options?.signal), sources);
		};
	})))();
}

init_FunctionAnalysisEvidence();
export { executeFunctionAnalysisEvidence };