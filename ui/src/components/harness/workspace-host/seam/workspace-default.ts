// Host seam (Agent AR, Phase 3): the alpha.4 default-workspace pure fold,
// copied verbatim from packages/api/workspace-controller/src/default-workspace.ts
// (a pure function with no imports, inlined by client bundles upstream too).
export const DEFAULT_WORKSPACE_DIRECTORY = 'default-workspace'

export function workspaceDisplayTitle(title: string, localizedDefault: string): string {
  return title === DEFAULT_WORKSPACE_DIRECTORY ? localizedDefault : title
}
