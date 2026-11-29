import { EvidenceReferenceError } from "../domain/evidenceErrors.js";
import { err, ok } from "../domain/result.js";
import { readEvidenceFileSource, } from "./analysisView/evidenceFileSource.js";
/** Resolve an exact reference without selecting a target or running analysis. */
export const resolveEvidenceInput = (input, lookup) => {
    if (!("kind" in input))
        return ok(input);
    const record = lookup?.(input.evidence_id);
    if (record === undefined)
        return err(new EvidenceReferenceError(input.evidence_id, "missing", "Evidence available to the selected source", null));
    if (record.evidence_id !== input.evidence_id)
        return err(new EvidenceReferenceError(input.evidence_id, "identity_mismatch", input.evidence_id, record.evidence_id));
    return ok(record);
};
/** Resolve an application's Evidence before its existing semantic validation. */
export const resolveApplicationEvidenceRequest = (input, lookup) => {
    const application = resolveEvidenceInput(input.application, lookup);
    if (!application.ok)
        return application;
    return ok({ ...input, application: application.value });
};
/** Resolve explicitly paired Evidence without guessing another session's record. */
export const resolvePairedEvidenceRequest = (input, lookup) => {
    const left = resolveEvidenceInput(input.left, lookup);
    if (!left.ok)
        return left;
    const right = resolveEvidenceInput(input.right, lookup);
    if (!right.ok)
        return right;
    return ok({ ...input, left: left.value, right: right.value });
};
/** Resolve paired sources like resolvePairedEvidenceRequest; Evidence files use the shared file reader. */
export const resolvePairedEvidenceSources = async (input, lookup, options) => {
    const left = await resolveEvidenceSource(input.left, "left", lookup, options);
    if (!left.ok)
        return left;
    const right = await resolveEvidenceSource(input.right, "right", lookup, options);
    if (!right.ok)
        return right;
    return ok({ ...input, left: left.value, right: right.value });
};
const resolveEvidenceSource = async (input, side, lookup, options) => {
    if ("kind" in input && input.kind === "evidence-file")
        return readEvidenceFileSource(input.path, options, input.evidence_id, {
            operation: options.operation,
            path: [side],
            resolveSelected: (selected, fileLookup) => options.resolveEvidence?.(selected, (id) => fileLookup(id) ?? lookup?.(id), side) ?? ok(selected),
        });
    const selected = resolveEvidenceInput(input, lookup);
    return selected.ok
        ? (options.resolveEvidence?.(selected.value, lookup, side) ?? selected)
        : selected;
};
