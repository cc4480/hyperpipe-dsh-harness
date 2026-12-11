import { __esmMin } from "./rolldown-runtime-BRchNfCz.js";
import { init_result, ok } from "./cliBuiltinArguments-DuQ9Hr4h.js";
import { evidenceFileTarget, init_evidence } from "./evidence-DtQS0jlt.js";
import { init_machoTargetSelection, metadataReportSubjectFormat } from "./nativeProviderOutput-CNTFjRkr.js";
import { init_analysisViewErrors, invalidAnalysisViewSubject } from "./analysisViewErrors-DWo-VdjP.js";
import { binaryMetadataArchitecture, init_binaryMetadataArchitecture } from "./binaryMetadataArchitecture-Dd7H1nSR.js";

// dist/domain/analysisView/metadataReportSubject.js
var requireMetadataReportSubject;
function init_metadataReportSubject() {
	return (init_metadataReportSubject = __esmMin((() => {
		init_machoTargetSelection();
		init_binaryMetadataArchitecture();
		init_evidence();
		init_result();
		init_analysisViewErrors();
		requireMetadataReportSubject = (parent, report, message) => {
			const subject = evidenceFileTarget(parent);
			if (subject == null || subject.sha256 !== report.artifact.sha256 || subject.format !== metadataReportSubjectFormat(report) || subject.architecture !== (binaryMetadataArchitecture(report.architecture) ?? null)) return invalidAnalysisViewSubject(message);
			return ok(undefined);
		};
	})))();
}

export { init_metadataReportSubject, requireMetadataReportSubject };