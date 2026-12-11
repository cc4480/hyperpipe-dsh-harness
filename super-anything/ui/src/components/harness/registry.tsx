"use client";
import type { ComponentType } from "react";
import AccountPanel from "./AccountPanel";
import AutomationPanel from "./AutomationPanel";
import PluginsPanel from "./PluginsPanel";
import SessionToolsPanel from "./SessionToolsPanel";
import SessionsPanel from "./SessionsPanel";
import SettingsGeneral from "./SettingsGeneral";
import SettingsModels from "./SettingsModels";
import SettingsPlugins from "./SettingsPlugins";
import SettingsPresets from "./SettingsPresets";
import RemoteConnectionPanel from "./remote-connection-host/host";
import HyperPipePanel from "./HyperPipePanel";
import SelfCheckPanel from "./SelfCheckPanel";
import ShortcutsPanel from "./ShortcutsPanel";
import SkillsPanel from "./SkillsPanel";
import SuperagentPanel from "./SuperagentPanel";

export type PanelProps = { section?: string };
export type PanelDef = {
  id: string;
  title: string;
  Component: ComponentType<PanelProps>;
  section?: string;
  /** Full-bleed panels (embedded UIs) skip the 960px readable-width cap. */
  wide?: boolean;
};

/** Every harness option, as a native Studio panel (id -> component). */
export const PANELS: Record<string, PanelDef> = {
  plugins: { id: "plugins", title: "Plugins", Component: PluginsPanel, section: "installed" },
  "plugins-browse": { id: "plugins-browse", title: "Browse other plugins", Component: PluginsPanel, section: "browse" },
  "plugins-create": { id: "plugins-create", title: "Create your plugin", Component: PluginsPanel, section: "create" },
  automation: { id: "automation", title: "Automation tasks", Component: AutomationPanel },
  sessions: { id: "sessions", title: "Sessions", Component: SessionsPanel, section: "search" },
  "sessions-view": { id: "sessions-view", title: "Sessions · View options", Component: SessionsPanel, section: "view" },
  "workspace-add": { id: "workspace-add", title: "Add workspace", Component: SessionsPanel, section: "add-workspace" },
  "workspace-choose": { id: "workspace-choose", title: "Choose workspace", Component: SessionsPanel, section: "workspaces" },
  "settings-general": { id: "settings-general", title: "Settings · General", Component: SettingsGeneral },
  "settings-models": { id: "settings-models", title: "Settings · Models", Component: SettingsModels },
  "settings-plugins": { id: "settings-plugins", title: "Settings · Plugins", Component: SettingsPlugins },
  "settings-agent-loop": { id: "settings-agent-loop", title: "Settings · Agent loop", Component: SettingsPlugins, section: "agent-loop" },
  "settings-shell": { id: "settings-shell", title: "Settings · Shell", Component: SettingsPlugins, section: "shell" },
  "settings-subagent": { id: "settings-subagent", title: "Settings · Subagent", Component: SettingsPlugins, section: "subagent" },
  "settings-web-search": { id: "settings-web-search", title: "Settings · Web search & fetch", Component: SettingsPlugins, section: "web" },
  "settings-presets": { id: "settings-presets", title: "Settings · Agent presets", Component: SettingsPresets },
  "settings-remote": { id: "settings-remote", title: "Settings · Remote connection", Component: RemoteConnectionPanel },
  feedback: { id: "feedback", title: "Feedback", Component: AccountPanel, section: "feedback" },
  "sign-in": { id: "sign-in", title: "Sign in", Component: AccountPanel, section: "sign-in" },
  "api-key": { id: "api-key", title: "Add API Key", Component: AccountPanel, section: "api-key" },
  "tools-agent-preset": { id: "tools-agent-preset", title: "Agent preset", Component: SessionToolsPanel, section: "preset" },
  "tools-access": { id: "tools-access", title: "Access mode", Component: SessionToolsPanel, section: "access" },
  "tools-model": { id: "tools-model", title: "Model", Component: SessionToolsPanel, section: "model" },
  "tools-goal": { id: "tools-goal", title: "Goal", Component: SessionToolsPanel, section: "goal" },
  "tools-plan": { id: "tools-plan", title: "Plan", Component: SessionToolsPanel, section: "plan" },
  "tools-compact": { id: "tools-compact", title: "Compact", Component: SessionToolsPanel, section: "compact" },
  "tools-permission": { id: "tools-permission", title: "Permission", Component: SessionToolsPanel, section: "permission" },
  "tools-subagents": { id: "tools-subagents", title: "Subagents", Component: SessionToolsPanel, section: "subagents" },
  "tools-shared-tasks": { id: "tools-shared-tasks", title: "Shared tasks", Component: SessionToolsPanel, section: "shared-tasks" },
  "tools-export": { id: "tools-export", title: "Export session", Component: SessionToolsPanel, section: "export" },
  skills: { id: "skills", title: "Skills & capabilities", Component: SkillsPanel },
  hyperpipe: { id: "hyperpipe", title: "HyperPipe", Component: HyperPipePanel },
  "self-check": { id: "self-check", title: "Self-check", Component: SelfCheckPanel },
  superagent: { id: "superagent", title: "Superagent", Component: SuperagentPanel },
  shortcuts: { id: "shortcuts", title: "Keyboard shortcuts", Component: ShortcutsPanel },
};
