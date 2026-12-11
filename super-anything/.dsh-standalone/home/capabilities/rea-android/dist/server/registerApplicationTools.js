import { registerProjectMobileApplicationGraphTools } from "./registerApplicationTools/projectMobileApplicationGraph.js";
import { registerGuidanceTools } from "./registerGuidanceTools.js";
import { registerGuidedWorkflowTool } from "./registerGuidedWorkflowTool.js";
/** Register Android guidance and application-graph workflows. */
export const registerApplicationTools = (server, options) => {
    registerGuidanceTools(server, options.artifactResources);
    registerGuidedWorkflowTool(server);
    registerProjectMobileApplicationGraphTools(server, options);
};
