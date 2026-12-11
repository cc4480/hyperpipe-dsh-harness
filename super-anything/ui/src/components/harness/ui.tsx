import type { CSSProperties, ReactNode } from "react";

/**
 * Small shared visual primitives for the harness panels.
 *
 * Everything here is dependency-free (React types only) and leans on the
 * `sa-*` classes / CSS variables from globals.css. Surfaces and borders use
 * `currentColor` via `color-mix`, so the same primitive reads correctly on the
 * dark default shell and in `[data-mode="light"]` without a second stylesheet.
 */

export type Tone = "default" | "signal" | "warn" | "danger" | "muted";

type ClassValue = string | false | null | undefined;

/** Join truthy class names. */
export function cx(...parts: ClassValue[]): string {
  return parts.filter((p): p is string => typeof p === "string" && p.length > 0).join(" ");
}

/**
 * One type scale for every harness surface: micro labels, secondary copy,
 * body copy and titles. Panels compose these instead of inventing sizes.
 */
const typography: Record<"micro" | "small" | "body" | "title", CSSProperties> = {
  micro: { fontSize: 11, fontWeight: 650, letterSpacing: "0.05em", lineHeight: 1.3, textTransform: "uppercase" },
  small: { fontSize: 12, lineHeight: 1.5 },
  body: { fontSize: 13, lineHeight: 1.5 },
  title: { fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1.35 },
};

const mutedText: CSSProperties = { color: "var(--sa-muted)" };

/**
 * Shared header row for a docked panel or sidebar: title block on the left,
 * optional middle content (a tab strip, a search field), actions and a close
 * button on the right. Keeps one height so the panel and right sidebar
 * headers line up when both are open.
 */
export function PanelHeader({
  title,
  subtitle,
  section,
  leading,
  children,
  actions,
  onClose,
  closeLabel = "Close panel",
  closeIcon,
  dense = false,
  divided = true,
  sticky = true,
  titleId,
  className,
  style,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Secondary line used when `subtitle` is not given (e.g. a registry section id). */
  section?: ReactNode;
  leading?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  closeIcon?: ReactNode;
  /** Tighter horizontal padding for sidebars; same height as a full header. */
  dense?: boolean;
  divided?: boolean;
  sticky?: boolean;
  titleId?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const sub = subtitle ?? section;
  return (
    <header
      className={cx("sa-panel-header", className)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: dense ? 4 : 10,
        flex: "none",
        // One fixed height for every header: title + subtitle must not make a
        // panel header taller than the right sidebar's tab strip.
        height: 48,
        padding: dense ? "0 8px" : "0 20px",
        borderBottom: divided ? "1px solid color-mix(in srgb, currentColor 14%, transparent)" : "none",
        background: "color-mix(in srgb, var(--sa-panel-bg) 92%, transparent)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        position: sticky ? "sticky" : "relative",
        top: 0,
        zIndex: 3,
        ...style,
      }}
    >
      {leading != null ? (
        <div style={{ display: "inline-flex", alignItems: "center", flex: "none" }}>{leading}</div>
      ) : null}
      {title != null || sub != null ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            minWidth: 0,
            overflow: "hidden",
            flex: children != null ? "0 1 auto" : "1 1 auto",
          }}
        >
          {title != null ? (
            <h2
              id={titleId}
              title={typeof title === "string" ? title : undefined}
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 650,
                letterSpacing: "-0.015em",
                lineHeight: 1.3,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </h2>
          ) : null}
          {sub != null ? (
            <div
              title={typeof sub === "string" ? sub : undefined}
              style={{
                ...typography.small,
                ...mutedText,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>
      ) : null}
      {children != null ? (
        <div style={{ display: "flex", alignItems: "center", flex: "1 1 auto", minWidth: 0 }}>{children}</div>
      ) : null}
      {actions != null ? (
        <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "none" }}>{actions}</div>
      ) : null}
      {onClose ? (
        <button
          type="button"
          className="sa-btn sa-btn-ghost"
          onClick={onClose}
          aria-label={closeLabel}
          title={closeLabel}
          style={{ flex: "none", padding: 5, lineHeight: 0, borderRadius: 8 }}
        >
          {closeIcon ?? (
            <span aria-hidden="true" style={{ fontSize: 13, lineHeight: 1 }}>
              ✕
            </span>
          )}
        </button>
      ) : null}
    </header>
  );
}

/** Titled block used to group related content inside a harness panel. */
export function PanelSection({
  title,
  hint,
  actions,
  children,
  className,
  style,
}: {
  title: ReactNode;
  hint?: ReactNode;
  /** Optional trailing controls, right-aligned with the title. */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <section
      className={cx("sa-section", className)}
      style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0, ...style }}
    >
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, minWidth: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <h3 style={{ margin: 0, ...typography.micro, ...mutedText }}>{title}</h3>
          {hint ? <div style={{ ...typography.small, ...mutedText }}>{hint}</div> : null}
        </div>
        {actions != null ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "none" }}>{actions}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** Designed empty state: icon, one-line title, optional hint/action. */
export function EmptyState({
  icon,
  title,
  hint,
  action,
  className,
  style,
}: {
  icon?: ReactNode;
  title: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      role="status"
      className={cx("sa-empty", className)}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "24px 16px",
        textAlign: "center",
        borderRadius: 10,
        border: "1px dashed color-mix(in srgb, currentColor 20%, transparent)",
        background: "color-mix(in srgb, currentColor 3%, transparent)",
        ...style,
      }}
    >
      {icon ? (
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 30,
            height: 30,
            borderRadius: 9,
            background: "color-mix(in srgb, currentColor 7%, transparent)",
            color: "var(--sa-muted)",
          }}
        >
          {icon}
        </span>
      ) : null}
      <div style={{ ...typography.title, fontSize: 13 }}>{title}</div>
      {hint ? (
        <div style={{ ...typography.small, ...mutedText, maxWidth: 320 }}>{hint}</div>
      ) : null}
      {action != null ? <div style={{ marginTop: 2 }}>{action}</div> : null}
    </div>
  );
}

/** Designed error state with an optional retry action. */
export function ErrorState({
  message,
  retry,
  retryLabel = "Retry",
  busy,
  className,
  style,
}: {
  message: ReactNode;
  retry?: () => void;
  retryLabel?: string;
  busy?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      role="alert"
      className={cx("sa-error", className)}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 9,
        border: "1px solid color-mix(in srgb, var(--sa-danger) 38%, transparent)",
        background: "color-mix(in srgb, var(--sa-danger) 9%, transparent)",
        color: "var(--sa-danger)",
        ...typography.small,
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 18,
          height: 18,
          marginTop: 1,
          borderRadius: 999,
          flex: "none",
          background: "color-mix(in srgb, var(--sa-danger) 16%, transparent)",
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1,
        }}
      >
        !
      </span>
      <div style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{message}</div>
      {retry ? (
        <button
          type="button"
          className="sa-btn sa-btn-ghost"
          disabled={busy}
          onClick={retry}
          style={{ padding: "3px 8px", fontSize: 11.5, flex: "none" }}
        >
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

/** Skeleton rows for a first load, announced once to assistive tech. */
export function LoadingRows({
  rows = 3,
  label = "Loading…",
  className,
  style,
}: {
  rows?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const widths = ["100%", "82%", "91%", "70%", "88%"];
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cx("sa-loading", className)}
      style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 0", ...style }}
    >
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
      {Array.from({ length: Math.max(1, rows) }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{
            display: "block",
            height: 10,
            width: widths[i % widths.length],
            borderRadius: 999,
            background: "color-mix(in srgb, currentColor 10%, transparent)",
          }}
        />
      ))}
    </div>
  );
}

/** Compact label/value pill; tone maps onto the existing sa-pill variants. */
export function StatChip({
  label,
  value,
  tone = "muted",
  title,
  className,
  style,
}: {
  label?: ReactNode;
  value: ReactNode;
  tone?: Tone;
  title?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const toneClass =
    tone === "signal"
      ? "sa-pill-signal"
      : tone === "warn"
        ? "sa-pill-warn"
        : tone === "danger"
          ? "sa-pill-danger"
          : tone === "default"
            ? ""
            : "sa-pill-muted";
  return (
    <span
      className={cx("sa-pill", toneClass, className)}
      title={title}
      style={{ maxWidth: "100%", ...style }}
    >
      {label != null ? (
        <span style={{ opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.04em", fontSize: 10 }}>
          {label}
        </span>
      ) : null}
      <span
        style={{
          fontVariantNumeric: "tabular-nums",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </span>
    </span>
  );
}

/** Micro label for a form control, with an optional inline hint. */
export function FieldLabel({
  htmlFor,
  children,
  hint,
  className,
  style,
}: {
  htmlFor?: string;
  children: ReactNode;
  hint?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cx("sa-field-label", className)}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        ...typography.micro,
        ...mutedText,
        ...style,
      }}
    >
      <span>{children}</span>
      {hint ? (
        <span
          style={{
            ...typography.small,
            fontWeight: 400,
            letterSpacing: 0,
            textTransform: "none",
            opacity: 0.85,
          }}
        >
          {hint}
        </span>
      ) : null}
    </label>
  );
}
