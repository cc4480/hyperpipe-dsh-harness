"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { panelError, panelMuted } from "./tabStyle";

type Props = {
  children: ReactNode;
  /** Id of the mounted tab; switching tabs clears a previous error. */
  tabId?: string;
  /** Human-readable tab name for the fallback UI. */
  label?: string;
};

type State = { error: Error | null };

const cardStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 8,
  padding: 12,
  borderRadius: 8,
  border: "1px solid rgba(245, 92, 92, .35)",
  background: "rgba(245, 92, 92, .08)",
} as const;

/**
 * Error boundary around the active right-sidebar tab so one broken tab
 * never takes down the whole sidebar. Reset re-renders the tab.
 */
export class TabErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(
      `Right sidebar tab "${this.props.label ?? this.props.tabId ?? "unknown"}" failed to render`,
      error,
      info.componentStack,
    );
  }

  componentDidUpdate(prev: Props): void {
    if (prev.tabId !== this.props.tabId && this.state.error) this.setState({ error: null });
  }

  private reset = (): void => this.setState({ error: null });

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    const name = this.props.label ?? "This tab";
    return (
      <div role="alert" style={cardStyle}>
        <strong style={{ fontSize: 13 }}>{name} failed to render</strong>
        <div style={panelError}>{error.message || "Unknown error"}</div>
        <div style={panelMuted}>The rest of the sidebar still works.</div>
        <button type="button" className="sa-btn sa-btn-ghost" onClick={this.reset} aria-label={`Reset ${name}`}>
          Reset
        </button>
      </div>
    );
  }
}
