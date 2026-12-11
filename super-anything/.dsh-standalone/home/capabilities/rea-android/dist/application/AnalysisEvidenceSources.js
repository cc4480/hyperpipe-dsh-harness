import { readArtifactInspectionSources } from "../domain/artifactInspection.js";
import { err, ok } from "../domain/result.js";
/** Resolve the embedded publication closure without reinterpreting it in delivery adapters. */
export const analysisEvidenceSources = (complete) => {
    const embedded = complete.operation === "inspect_artifact"
        ? readArtifactInspectionSources(complete.normalized_result)
        : ok([]);
    if (!embedded.ok)
        return err(embedded.error.retainPartialObservation(complete));
    return ok([...embedded.value, complete]);
};
