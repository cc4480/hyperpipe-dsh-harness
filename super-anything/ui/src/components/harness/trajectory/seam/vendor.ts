// Host seam for the two npm packages the trajectory clone imports. STAGE 2:
// the real packages are installed (@tanstack/react-virtual 3.14.10 and
// diff 9.0.0 — the exact versions packages/client/ui-trajectory's own
// package.json and the monorepo lockfile pin) and re-exported here, so the
// cloned files keep importing them through this seam unchanged.
export { useVirtualizer } from '@tanstack/react-virtual'
export { structuredPatch } from 'diff'
