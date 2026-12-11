"use client";

/**
 * Composer slot integration for the OpenUI AgentInterface shell.
 *
 * Package: @openuidev/react-ui 0.20.3 (installed)
 * Slot:    src/openui/composer/  (AgentInterface.Composer)
 *
 * `AgentInterface.Composer` is a direct-child slot: AgentInterface matches it
 * by component reference and renders it (or the built-in default) in the
 * composer area below the thread.
 *
 * Installed props (0.20.3):
 *   className?       extra class on the slot wrapper
 *   placeholder?     textarea placeholder
 *   starters?        starter chips shown above the input while the chat is empty
 *   starterVariant?  "short" | "long" | "card"
 *   children?        Mode C: replaces the whole composer area (auto-starters off)
 *
 * Attachments / actions are NOT first-class slots in 0.20.3 - the built-in
 * composer renders only a textarea plus a send/stop button. The supported
 * extension point is Mode C (`children`), so this module also provides
 * `ComposerWithSlots`: a typed custom composer with an attachment picker and an
 * action bar, wired to the chat store through `useThread`, while re-implementing
 * the starter chips Mode C disables.
 *
 * See INTEGRATION.md in this directory for the wiring plan.
 */

import {
  AgentInterface,
  useThread,
  type ConversationStarterProps,
  type ConversationStarterVariant,
  type CreateMessage,
  type InputContent,
} from "@openuidev/react-ui";
import { ArrowUp, Lightbulb, Paperclip, Square, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";

/* -------------------------------------------------------------------------- */
/* Official slot                                                              */
/* -------------------------------------------------------------------------- */

/**
 * The canonical composer slot.
 *
 * Same component reference as `AgentInterface.Composer`, which matters:
 * AgentInterface matches slots by reference. Render it as a DIRECT child of
 * `<AgentInterface>`; wrapping it in memo/HOC/another component makes slot
 * detection silently fall back to the default composer.
 */
export const Composer = AgentInterface.Composer;

/** Props accepted by `AgentInterface.Composer` (derived from the installed component). */
export type ComposerProps = ComponentProps<typeof Composer>;

/** Starter chip entry: `{ displayText, prompt, icon? }`. */
export type ComposerStarter = ConversationStarterProps;

/** Starter layout variant: `"short"` (pills) | `"long"` (rows) | `"card"` (cards). */
export type ComposerStarterVariant = ConversationStarterVariant;

/** One content part of a user message: text, image, audio, video, document or binary. */
export type ComposerContentPart = InputContent;

/** Create the composer slot element with the official props. */
export function createComposer(props: ComposerProps = {}): ReactElement {
  return <Composer {...props} />;
}

/* -------------------------------------------------------------------------- */
/* Attachments                                                                */
/* -------------------------------------------------------------------------- */

/**
 * A picked file, already converted to the AG-UI content part that the thread
 * sends and `UserMessageContent` renders (inline media or a file chip).
 */
export interface ComposerAttachment {
  /** Stable id for React keys and removal. */
  id: string;
  /** Original file name. */
  filename: string;
  /** MIME type, e.g. "image/png". */
  mimeType: string;
  /** Size in bytes. */
  size: number;
  /** Content part forwarded to the chat store inside the user message. */
  part: ComposerContentPart;
}

/** Configuration for the attachment picker. Pass `false` to hide it entirely. */
export interface ComposerAttachmentsConfig {
  /** File-input `accept` attribute, e.g. "image/*,.pdf". Default: all files. */
  accept?: string;
  /** Allow selecting several files at once. Default: true. */
  multiple?: boolean;
  /** Maximum number of pending attachments. Default: 8. */
  max?: number;
  /** Maximum size per file, in bytes. Default: 20 MiB. */
  maxSizeBytes?: number;
  /** Accessible label for the paperclip button. Default: "Attach files". */
  buttonLabel?: string;
}

const DEFAULT_MAX_ATTACHMENTS = 8;
const DEFAULT_MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;

/** Common extensions, used when the browser reports an empty `File.type`. */
const EXTENSION_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  txt: "text/plain",
  md: "text/markdown",
  json: "application/json",
  csv: "text/csv",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  mp4: "video/mp4",
  webm: "video/webm",
};

function resolveMimeType(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MIME[extension] ?? "application/octet-stream";
}

/** Read a File as base64 (the payload AG-UI `data` sources expect). */
function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const { result } = reader;
      if (typeof result !== "string") {
        reject(new Error(`Could not read ${file.name}.`));
        return;
      }
      // readAsDataURL gives "data:<mime>;base64,<payload>" - keep the payload.
      const comma = result.indexOf(",");
      resolve(comma === -1 ? result : result.slice(comma + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

/** Map a file to the closest AG-UI InputContent variant. */
function inputPartForFile(
  filename: string,
  mimeType: string,
  data: string,
): ComposerContentPart {
  const metadata = { filename };
  const source = { type: "data" as const, value: data, mimeType };

  if (mimeType.startsWith("image/")) return { type: "image", source, metadata };
  if (mimeType.startsWith("audio/")) return { type: "audio", source, metadata };
  if (mimeType.startsWith("video/")) return { type: "video", source, metadata };

  const isDocument =
    mimeType === "application/pdf" ||
    mimeType.startsWith("text/") ||
    mimeType.includes("json") ||
    mimeType.includes("xml") ||
    mimeType.includes("word") ||
    mimeType.includes("document") ||
    mimeType.includes("sheet") ||
    mimeType.includes("presentation");
  if (isDocument) return { type: "document", source, metadata };

  return { type: "binary", mimeType, data, filename };
}

let attachmentSequence = 0;

/** Convert a browser File into a ComposerAttachment (base64 data part). */
export async function fileToAttachment(file: File): Promise<ComposerAttachment> {
  const mimeType = resolveMimeType(file);
  const data = await readFileAsBase64(file);
  attachmentSequence += 1;
  return {
    id: `composer-attachment-${attachmentSequence}`,
    filename: file.name,
    mimeType,
    size: file.size,
    part: inputPartForFile(file.name, mimeType, data),
  };
}

/**
 * Build the user message for the thread.
 *
 * Text-only drafts send a plain string (same shape as the built-in composer).
 * Drafts with attachments send the AG-UI `InputContent[]` array, which the
 * thread's `UserMessageContent` renders as text + media/file chips.
 * Returns `null` when there is nothing to send.
 */
export function buildComposerMessage(
  draft: string,
  attachments: readonly ComposerAttachment[] = [],
): CreateMessage | null {
  const text = draft.trim();
  if (!text && attachments.length === 0) return null;
  if (attachments.length === 0) return { role: "user", content: text };

  const content: ComposerContentPart[] = [];
  if (text) content.push({ type: "text", text });
  for (const attachment of attachments) content.push(attachment.part);
  return { role: "user", content };
}

/* -------------------------------------------------------------------------- */
/* Mode C composer                                                            */
/* -------------------------------------------------------------------------- */

/** Extra button rendered in the composer action bar. */
export interface ComposerAction {
  id: string;
  /** Accessible label / tooltip. */
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}

/** Props for {@link ComposerWithSlots}. */
export interface ComposerWithSlotsProps {
  className?: string;
  placeholder?: string;
  /** Starter chips above the input; clicking sends the prompt (parity with the built-in composer). */
  starters?: ComposerStarter[];
  starterVariant?: ComposerStarterVariant;
  /** Extra content above the input, rendered after the starters. */
  header?: ReactNode;
  /**
   * Attachment picker config.
   * Omitted: enabled with defaults. `false`: no paperclip button.
   */
  attachments?: ComposerAttachmentsConfig | false;
  /** Extra action-bar buttons, rendered before send/stop. */
  actions?: ComposerAction[];
  /** Initial draft value. */
  initialValue?: string;
  /**
   * Intercept the built message before it reaches the chat store.
   * Return `false` to handle it yourself: the composer clears but does not send.
   */
  onSend?: (message: CreateMessage) => boolean | void;
}

/**
 * IME-aware Enter handling, mirroring the library's internal
 * `shouldSubmitOnEnter`: Enter sends, Shift+Enter inserts a newline, and Enter
 * that belongs to an open IME composition never sends.
 */
const IME_KEY_CODE = 229;
function shouldSubmitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>): boolean {
  if (event.key !== "Enter" || event.shiftKey) return false;
  return !event.nativeEvent.isComposing && event.keyCode !== IME_KEY_CODE;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value >= 10 || exponent === 0 ? Math.round(value) : value.toFixed(1)} ${units[exponent]}`;
}

function fileBadge(mimeType: string): string {
  if (mimeType.includes("pdf")) return "PDF";
  if (mimeType.includes("sheet") || mimeType.includes("excel")) return "XLS";
  if (mimeType.includes("presentation") || mimeType.includes("powerpoint")) return "PPT";
  if (mimeType.includes("word") || mimeType.includes("document")) return "DOC";
  if (mimeType.startsWith("text/")) return "TXT";
  if (mimeType.startsWith("image/")) return "IMG";
  if (mimeType.startsWith("audio/")) return "AUD";
  if (mimeType.startsWith("video/")) return "VID";
  return "FILE";
}

function starterContainerStyle(variant: ComposerStarterVariant): CSSProperties {
  if (variant === "card") {
    return {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: 8,
      marginBottom: 10,
    };
  }
  if (variant === "long") {
    return { display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 };
  }
  return { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 };
}

function starterButtonStyle(variant: ComposerStarterVariant): CSSProperties {
  if (variant === "card") {
    return {
      ...styles.starterButton,
      flexDirection: "column",
      alignItems: "flex-start",
      textAlign: "left",
      padding: "10px 12px",
    };
  }
  if (variant === "long") {
    return { ...styles.starterButton, justifyContent: "space-between", textAlign: "left" };
  }
  return styles.starterButton;
}

function StarterChips({
  starters,
  variant,
  onPick,
  disabled,
}: {
  starters: ComposerStarter[];
  variant: ComposerStarterVariant;
  onPick: (starter: ComposerStarter) => void;
  disabled: boolean;
}) {
  return (
    <div style={starterContainerStyle(variant)}>
      {starters.map((starter, index) => (
        <button
          key={`${starter.displayText}-${index}`}
          type="button"
          onClick={() => onPick(starter)}
          disabled={disabled}
          style={{ ...starterButtonStyle(variant), opacity: disabled ? 0.5 : 1 }}
        >
          <span aria-hidden="true" style={styles.starterIcon}>
            {/* undefined = library default icon; an empty fragment = no icon. */}
            {starter.icon === undefined ? <Lightbulb size={14} /> : starter.icon}
          </span>
          <span style={styles.starterText}>{starter.displayText}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * A fully custom composer for the `AgentInterface.Composer` slot (Mode C).
 *
 * Must be rendered inside an `<AgentInterface>` tree (it reads the chat store
 * through `useThread`). Mount it as:
 *
 *   <AgentInterface.Composer>
 *     <ComposerWithSlots attachments={{ accept: "image/*,.pdf" }} />
 *   </AgentInterface.Composer>
 */
export function ComposerWithSlots({
  className,
  placeholder = "Ask anything...",
  starters,
  starterVariant = "short",
  header,
  attachments: attachmentsConfig,
  actions,
  initialValue = "",
  onSend,
}: ComposerWithSlotsProps): ReactElement {
  const processMessage = useThread((state) => state.processMessage);
  const cancelMessage = useThread((state) => state.cancelMessage);
  const isRunning = useThread((state) => state.isRunning);
  const isLoadingMessages = useThread((state) => state.isLoadingMessages);
  const messages = useThread((state) => state.messages);

  const [draft, setDraft] = useState(initialValue);
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([]);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const attachmentsEnabled = attachmentsConfig !== false;
  const maxAttachments = attachmentsConfig
    ? (attachmentsConfig.max ?? DEFAULT_MAX_ATTACHMENTS)
    : DEFAULT_MAX_ATTACHMENTS;
  const maxAttachmentBytes = attachmentsConfig
    ? (attachmentsConfig.maxSizeBytes ?? DEFAULT_MAX_ATTACHMENT_BYTES)
    : DEFAULT_MAX_ATTACHMENT_BYTES;
  const canSend = !isRunning && !isLoadingMessages && !isReadingFiles;
  const hasPayload = draft.trim().length > 0 || attachments.length > 0;
  // Same rule as the built-in composer: starters only while the chat is empty.
  const showStarters =
    (starters?.length ?? 0) > 0 && !isLoadingMessages && messages.length === 0;

  // Auto-grow the textarea like the built-in composer (1..200px).
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 24), 200)}px`;
  }, [draft]);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((current) => current.filter((attachment) => attachment.id !== id));
  }, []);

  const handleFiles = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? []);
      // Reset so picking the same file again still fires onChange.
      event.target.value = "";
      if (files.length === 0) return;

      setIsReadingFiles(true);
      setError(null);
      try {
        const accepted: ComposerAttachment[] = [];
        for (const file of files) {
          if (attachments.length + accepted.length >= maxAttachments) {
            setError(`Up to ${maxAttachments} attachments per message.`);
            break;
          }
          if (file.size > maxAttachmentBytes) {
            setError(`${file.name} is larger than ${formatBytes(maxAttachmentBytes)}.`);
            continue;
          }
          accepted.push(await fileToAttachment(file));
        }
        if (accepted.length > 0) {
          setAttachments((current) => [...current, ...accepted]);
        }
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not read the attachment.");
      } finally {
        setIsReadingFiles(false);
      }
    },
    [attachments.length, maxAttachmentBytes, maxAttachments],
  );

  const send = useCallback(() => {
    if (!canSend) return;
    const message = buildComposerMessage(draft, attachments);
    if (!message) return;

    if (onSend?.(message) === false) {
      // The consumer handled the message (e.g. a slash command) - just clear.
      setDraft("");
      setAttachments([]);
      setError(null);
      return;
    }

    processMessage(message).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : "Could not send the message.");
    });
    setDraft("");
    setAttachments([]);
    setError(null);
  }, [attachments, canSend, draft, onSend, processMessage]);

  const pickStarter = useCallback(
    (starter: ComposerStarter) => {
      if (isRunning) return;
      processMessage({ role: "user", content: starter.prompt }).catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : "Could not send the starter.");
      });
    },
    [isRunning, processMessage],
  );

  const accept = attachmentsConfig ? attachmentsConfig.accept : undefined;
  const multiple = attachmentsConfig ? (attachmentsConfig.multiple ?? true) : true;
  const attachLabel = attachmentsConfig
    ? (attachmentsConfig.buttonLabel ?? "Attach files")
    : "Attach files";

  return (
    <div className={className} style={styles.root}>
      {header}
      {showStarters ? (
        <StarterChips
          starters={starters ?? []}
          variant={starterVariant}
          onPick={pickStarter}
          disabled={isRunning}
        />
      ) : null}

      <div style={styles.inputWrapper}>
        {attachments.length > 0 ? (
          <ul style={styles.attachmentList} aria-label="Pending attachments">
            {attachments.map((attachment) => (
              <li key={attachment.id} style={styles.attachmentChip}>
                <span style={styles.attachmentBadge} aria-hidden="true">
                  {fileBadge(attachment.mimeType)}
                </span>
                <span style={styles.attachmentName} title={attachment.filename}>
                  {attachment.filename}
                </span>
                <span style={styles.attachmentMeta}>{formatBytes(attachment.size)}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(attachment.id)}
                  aria-label={`Remove ${attachment.filename}`}
                  style={styles.attachmentRemove}
                >
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <textarea
          ref={textareaRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (shouldSubmitOnEnter(event)) {
              event.preventDefault();
              send();
            }
          }}
          placeholder={placeholder}
          rows={1}
          aria-label={placeholder}
          style={styles.textarea}
        />

        {error ? (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        ) : null}

        <div style={styles.actionBar}>
          {attachmentsEnabled ? (
            <>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept={accept}
                multiple={multiple}
                onChange={handleFiles}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={!canSend || isReadingFiles}
                aria-label={attachLabel}
                title={attachLabel}
                style={{
                  ...styles.iconButton,
                  opacity: !canSend || isReadingFiles ? 0.4 : 1,
                }}
              >
                <Paperclip size={15} />
              </button>
            </>
          ) : null}

          {actions?.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={action.onClick}
              disabled={action.disabled}
              aria-label={action.label}
              title={action.label}
              style={{ ...styles.iconButton, opacity: action.disabled ? 0.4 : 1 }}
            >
              {action.icon}
            </button>
          ))}

          <span style={styles.spacer} />

          <button
            type="button"
            onClick={isRunning ? cancelMessage : send}
            disabled={!isRunning && (!canSend || !hasPayload)}
            aria-label={isRunning ? "Cancel message" : "Send message"}
            title={isRunning ? "Cancel message" : "Send message"}
            style={{
              ...styles.sendButton,
              opacity: !isRunning && (!canSend || !hasPayload) ? 0.4 : 1,
            }}
          >
            {isRunning ? <Square size={12} fill="currentColor" /> : <ArrowUp size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Build the composer slot element in Mode C:
 *
 *   {createComposerWithSlots({ attachments: { accept: "image/*" } })}
 *
 * Equivalent to `<AgentInterface.Composer><ComposerWithSlots .../></AgentInterface.Composer>`.
 */
export function createComposerWithSlots(props: ComposerWithSlotsProps = {}): ReactElement {
  return (
    <Composer>
      <ComposerWithSlots {...props} />
    </Composer>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles (inline, theme-token driven)                                         */
/* -------------------------------------------------------------------------- */

const styles = {
  root: {
    width: "100%",
    maxWidth: 860,
    margin: "0 auto",
    padding: "0 24px 20px",
    boxSizing: "border-box",
    fontFamily: "var(--openui-font-body, system-ui, sans-serif)",
  },
  inputWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    padding: "12px 14px 10px 18px",
    border: "1px solid var(--openui-border-default, rgba(127, 127, 127, 0.28))",
    borderRadius: "var(--openui-radius-6xl, 24px)",
    background: "var(--openui-elevated, rgba(127, 127, 127, 0.06))",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
  },
  textarea: {
    width: "100%",
    resize: "none",
    border: "none",
    outline: "none",
    background: "transparent",
    color: "var(--openui-text-neutral-primary, inherit)",
    fontSize: 15,
    lineHeight: "20px",
    fontFamily: "inherit",
    maxHeight: 200,
    overflowY: "auto",
    padding: "6px 0",
  },
  actionBar: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  spacer: { flex: 1 },
  iconButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 30,
    height: 30,
    padding: 0,
    border: "none",
    borderRadius: "var(--openui-radius-full, 999px)",
    background: "transparent",
    color: "var(--openui-text-neutral-secondary, inherit)",
    cursor: "pointer",
  },
  sendButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    padding: 0,
    border: "none",
    borderRadius: "var(--openui-radius-full, 999px)",
    background: "var(--openui-foreground, #111)",
    color: "var(--openui-background, #fff)",
    cursor: "pointer",
  },
  attachmentList: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  attachmentChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    maxWidth: "100%",
    padding: "3px 6px 3px 8px",
    borderRadius: "var(--openui-radius-full, 999px)",
    background: "var(--openui-elevated-strong, rgba(127, 127, 127, 0.14))",
    fontSize: 12,
  },
  attachmentBadge: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.04em",
    color: "var(--openui-text-neutral-secondary, inherit)",
  },
  attachmentName: {
    maxWidth: 180,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  attachmentMeta: { fontSize: 11, opacity: 0.7 },
  attachmentRemove: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
    border: "none",
    borderRadius: "var(--openui-radius-full, 999px)",
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
  },
  error: {
    margin: 0,
    fontSize: 12,
    color: "var(--openui-text-danger-primary, #c0392b)",
  },
  starterButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 12px",
    border: "1px solid var(--openui-border-default, rgba(127, 127, 127, 0.28))",
    borderRadius: "var(--openui-radius-full, 999px)",
    background: "transparent",
    color: "var(--openui-text-neutral-primary, inherit)",
    fontFamily: "inherit",
    fontSize: 13,
    cursor: "pointer",
  },
  starterIcon: { display: "inline-flex", alignItems: "center" },
  starterText: { minWidth: 0 },
} satisfies Record<string, CSSProperties>;
