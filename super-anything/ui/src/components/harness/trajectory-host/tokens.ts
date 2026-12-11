// Host seam: --dsw-* design tokens for the trajectory surface (clone CSS
// modules + vendored ui-primitives CSS). Values resolved from
// packages/client/ui-theme/src/styles/*.css (dark theme cascade, var()
// chains flattened) for exactly the tokens the trajectory CSS references —
// same method as right/guide/tokens.ts. Injected at :root while the
// Trajectory pane is mounted (portals escape the pane subtree).
export const TRAJECTORY_TOKENS_CSS = ":root {\n  --dsw-alias-bg-base: rgb(21, 21, 23);\n  --dsw-alias-bg-layer-1: rgb(35, 35, 36);\n  --dsw-alias-bg-layer-2: rgb(44, 44, 46);\n  --dsw-alias-bg-layer-3: rgb(53, 54, 56);\n  --dsw-alias-bg-mask-1: rgba(0, 0, 0, 0.5);\n  --dsw-alias-bg-module-platform: rgb(53, 54, 56);\n  --dsw-alias-border-l1: rgba(255, 255, 255, 0.06);\n  --dsw-alias-border-l2: rgba(255, 255, 255, 0.12);\n  --dsw-alias-border-l2-darkmode-thin: rgba(255, 255, 255, 0.06);\n  --dsw-alias-border-l3: rgba(255, 255, 255, 0.16);\n  --dsw-alias-border-l4: rgba(255, 255, 255, 0.2);\n  --dsw-alias-brand-primary-new-colorprimary-new-color: rgb(86, 134, 254);\n  --dsw-alias-button-ghost-active-fill: rgb(67, 69, 74);\n  --dsw-alias-file-diff-added-bg: rgb(31, 49, 36);\n  --dsw-alias-file-diff-added-marker: rgb(65, 201, 119);\n  --dsw-alias-file-diff-deleted-bg: rgb(60, 31, 27);\n  --dsw-alias-file-diff-deleted-marker: rgb(250, 66, 62);\n  --dsw-alias-hovercard-bg: rgb(44, 44, 46);\n  --dsw-alias-hovercard-label-primary: rgb(255, 255, 255);\n  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.14);\n  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.08);\n  --dsw-alias-interactive-bg-hover-danger: rgba(242, 90, 90, 0.15);\n  --dsw-alias-json-tree-hover: rgb(232 234 237 / 5%);\n  --dsw-alias-json-tree-icon: #9aa0a6;\n  --dsw-alias-json-tree-keyword: #99c8ff;\n  --dsw-alias-json-tree-number: #99c8ff;\n  --dsw-alias-json-tree-property: #5db0d7;\n  --dsw-alias-json-tree-punctuation: #e8eaed;\n  --dsw-alias-json-tree-string: #f28b82;\n  --dsw-alias-label-caption: rgb(129, 133, 140);\n  --dsw-alias-label-dimmed: rgb(67, 69, 74);\n  --dsw-alias-label-primary: rgb(249, 250, 251);\n  --dsw-alias-label-primary-foreground: rgb(15, 17, 21);\n  --dsw-alias-label-secondary: rgb(207, 211, 214);\n  --dsw-alias-label-tertiary: rgb(173, 178, 184);\n  --dsw-alias-link: rgb(122, 170, 255);\n  --dsw-alias-markdown-citation: rgb(53, 54, 56);\n  --dsw-alias-markdown-code-block: rgb(27, 27, 28);\n  --dsw-alias-markdown-code-block-banner: rgb(44, 44, 46);\n  --dsw-alias-markdown-inline-code: rgb(41, 41, 41);\n  --dsw-alias-menu-icon: rgb(235, 238, 242);\n  --dsw-alias-scrollbar-bg-l2: rgb(84, 85, 87);\n  --dsw-alias-scrollbar-hover-l2: rgb(101, 103, 107);\n  --dsw-alias-state-business-primary: rgb(122, 170, 255);\n  --dsw-alias-state-business-tertiary: rgb(52, 65, 91);\n  --dsw-alias-state-error-primary: rgb(242, 90, 90);\n  --dsw-alias-state-error-secondary: rgb(242, 90, 90);\n  --dsw-alias-state-idle-primary: rgb(84, 85, 87);\n  --dsw-alias-state-success-primary: rgb(34, 197, 94);\n  --dsw-alias-state-success-tertiary: rgb(35, 60, 44);\n  --dsw-alias-state-warn-label: rgb(221, 134, 41);\n  --dsw-alias-state-warn-primary: rgb(245, 158, 11);\n  --dsw-alias-state-warn-tertiary: rgb(39, 36, 31);\n  --dsw-alias-tooltip-bg: rgb(67, 69, 74);\n  --dsw-alias-tooltip-key-bg: color-mix(in srgb, rgb(67, 69, 74), white 18%);\n  --dsw-alias-tooltip-label: rgb(255, 255, 255);\n  --dsw-alias-trajectory-accent: rgb(59, 130, 246);\n  --dsw-elevation-panel: 0 0 0 0.5px rgba(255, 255, 255, 0.2), 0 3px 8px 0 rgba(0, 0, 0, 0.03), 0 0 16px 0 rgba(0, 0, 0, 0.02);\n  --dsw-elevation-prominent: 0 0 0 0.5px rgba(255, 255, 255, 0.16), 0 3px 8px 0 rgba(0, 0, 0, 0.04), 0 0 20px 0 rgba(0, 0, 0, 0.05);\n  --dsw-focus-ring-color: transparent;\n  --dsw-focus-ring-width: 2px;\n  --dsw-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-base: 14px / calc(24px + calc(14px - 14px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-base-strong: 600 14px / calc(24px + calc(14px - 14px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-code: calc(12px + calc(11px - 11px)) / calc(19px + calc(11px - 11px)) 'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei', 'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei';\n  --dsw-font-markdown-code-block: 11px / calc(19px + calc(11px - 11px)) 'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei', 'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei';\n  --dsw-font-markdown-h1: 700 calc(21px + calc(14px - 14px)) / calc(30px + calc(14px - 14px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-h2: 700 calc(19px + calc(14px - 14px)) / calc(28px + calc(14px - 14px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-h3: 700 calc(18px + calc(14px - 14px)) / calc(26px + calc(14px - 14px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-h4: 600 14px / calc(24px + calc(14px - 14px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-table: min(calc(14px - 1px), max(13px, calc(14px - 2px)))/calc(22px + calc(min(calc(14px - 1px), max(13px, calc(14px - 2px))) - 13px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-markdown-table-head: 500 min(calc(14px - 1px), max(13px, calc(14px - 2px)))/calc(22px + calc(min(calc(14px - 1px), max(13px, calc(14px - 2px))) - 13px)) -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-xs-13: 13px/20px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-xs-strong-13: 500 13px/20px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-xxs-12: 12px/18px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-font-xxxs-11: 11px/14px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;\n  --dsw-mask-blur: none;\n  --dsw-menu-backdrop-filter: blur(40px) saturate(150%);\n  --dsw-menu-surface-fill: rgba(48, 49, 54, 0.64);\n  --dsw-radius-lg: 16px;\n  --dsw-radius-md: 12px;\n  --dsw-radius-sm: 8px;\n  --dsw-radius-xs: 4px;\n  --dsw-shadow-lv3: 0 0 1px 0 rgba(0, 0, 0, 0.2), 0 0 4px 0 rgba(0, 0, 0, 0.02), 0 12px 32px 0 rgba(0, 0, 0, 0.08);\n  --dsw-specific-input-major: rgb(44, 44, 46);\n  --dsw-specific-menu: rgba(48, 49, 54, 0.64);\n  --dsw-specific-sidebar-fill: rgb(27, 27, 28);\n  --dsw-static-amber-400: rgb(247, 173, 49);\n  --dsw-static-amber-500: rgb(245, 158, 11);\n  --dsw-static-deepseek-450: rgb(86, 134, 254);\n  --dsw-static-deepseek-500: rgb(65, 118, 230);\n  --dsw-static-green-500: rgb(34, 197, 94);\n  --dsw-static-neutral-bluish-300: rgb(207, 211, 214);\n  --dsw-static-red-600: rgb(236, 19, 19);\n}";

// Host chrome for the Trajectory pane itself: the always-present pane
// header (title + the pane's own return-to-chat control — the conversation
// tab strip lives inside the chat wrapper that page layout hides while
// this pane is selected, so the pane carries its own exit) and the task
// list section (TodoTimeline). globals.css owns .sa-traj-pane /
// .sa-traj-empty; these rules ride the same injected style block.
export const TRAJECTORY_PANE_CSS = `
.sa-traj-pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: none;
  padding: 10px 16px;
  border-bottom: 1px solid var(--sa-hover);
}
.sa-traj-pane-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--sa-text);
}
.sa-traj-back {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border: 0;
  border-radius: calc(var(--sa-radius-sm) - 2px);
  background: var(--sa-hover);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--sa-muted);
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.sa-traj-back:hover {
  color: var(--sa-text);
}
.sa-traj-back:focus-visible {
  outline: 2px solid var(--sa-accent);
  outline-offset: 1px;
}
.sa-traj-todo {
  flex: none;
  padding: 12px 16px 4px;
}
.sa-traj-todo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 760px;
  margin: 0 auto 8px;
}
.sa-traj-todo-label {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--sa-muted);
}
.sa-traj-todo-refresh {
  padding: 2px 8px;
  border: 0;
  border-radius: calc(var(--sa-radius-sm) - 2px);
  background: transparent;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--sa-muted);
  cursor: pointer;
}
.sa-traj-todo-refresh:hover {
  color: var(--sa-text);
  background: var(--sa-hover);
}
.sa-traj-todo-note {
  max-width: 760px;
  margin: 0 auto;
  padding: 10px 12px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  font-size: 13px;
  line-height: 20px;
  color: var(--sa-muted);
}
`;
