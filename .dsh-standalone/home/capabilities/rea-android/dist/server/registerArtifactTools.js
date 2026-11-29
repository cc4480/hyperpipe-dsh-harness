import { createArtifactExtractionDestination } from "../application/artifacts/ArtifactExtractionDestination.js";
import { ANDROID_ARCHIVE_TOOL_CONTRACTS } from "../contracts/toolContracts.js";
import { registerEvidenceTools } from "./registerEvidenceTools.js";
/** Register deterministic artifact inventory and safe extraction operations. */
export const registerArtifactTools = (server, options) => {
    registerEvidenceTools(server, ANDROID_ARCHIVE_TOOL_CONTRACTS, {
        ...options,
        parametersForExecution: (operation, parameters) => operation === "extract_artifact"
            ? {
                ...parameters,
                output_root: createArtifactExtractionDestination(),
            }
            : parameters,
    });
};
