import { __esmMin } from "./rolldown-runtime-BRchNfCz.js";
import { init_peMachine, peSubjectArchitecture } from "./peMachine-oiBP18Mz.js";
import { init_observedFileEvidence, observedFileEvidence } from "./observedFileEvidence-ql_BicNb.js";

// dist/application/binaryDiagnostics/observedPeEvidence.js
var observedPeEvidence;
function init_observedPeEvidence() {
	return (init_observedPeEvidence = __esmMin((() => {
		init_peMachine();
		init_observedFileEvidence();
		observedPeEvidence = (report, provider, operation, parameters, locations = []) => {
			const architecture = peSubjectArchitecture(report.machine, report.format);
			return observedFileEvidence(report, provider, operation, parameters, locations, {
				format: "pe",
				...architecture === undefined ? {} : { architecture }
			});
		};
	})))();
}

export { init_observedPeEvidence, observedPeEvidence };