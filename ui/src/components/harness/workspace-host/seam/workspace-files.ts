/**
 * Host seam for the workspace-files API module (Agent AR, Phase 4):
 * the one runtime member the deliverables clone imports from it —
 * resolveWorkspacePath — is the workspace-path package's own function,
 * already vendored verbatim in this folder (util-workspace-path.ts).
 */
export { resolveWorkspacePath } from "./util-workspace-path.ts";
