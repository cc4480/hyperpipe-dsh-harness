"use client";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, BookOpen, Check, Copy, Eye, Plus, X } from "lucide-react";
import { harness, useHarness } from "./useHarness";
import PresetConfigView from "./PresetConfigView";
import PresetGuide from "./PresetGuide";

type Preset = { id: string; isDefault: boolean; name?: string; description?: string; broken?: string; order?: number };
type Guide = { intro: string; explanation: string; usage: string };
type GuidePage = "explanation" | "usage";
type SourceState = { content?: string; error?: string; loading?: boolean };
type Status = { tone: "ok" | "warn" | "error"; text: string };

const BUILTIN: Record<string, { name: string; desc: string }> = {
  standard: { name: "Standard mode", desc: "Work with code, files, and information. Suitable for most tasks, with search, editing, terminal commands, and other tools available as needed." },
  ptc: { name: "PTC mode", desc: "Includes all Standard mode capabilities. Better suited to tasks that call tools in batches and then filter, organize, deduplicate, count, or summarize the results." },
  minimal: { name: "Minimal mode", desc: "The agent uses a terminal and image reading, with context compaction. Useful for testing and comparing its basic performance." },
  cordis: { name: "Creator mode", desc: "Customize DSH through conversation. Let the agent write plugins that add features or UI, or combine tools and prompts to create your own mode." },
};

const GUIDES: Record<string, Guide> = {"standard":{"intro":"Choose Standard mode when starting a new task. Describe what you want to accomplish, point to the relevant files, and explain how to check the result.","explanation":"### How it works\n\nThe agent calls tools directly to read and edit files, search, and run terminal commands. It includes Skills, planning, goals, subagents, workflows, plugin management, read-only runtime inspection, and context compaction.\n\nFor questions about DSH and plugin or preset work you request, the dsh-doc skill guides the agent to the installed documentation and source. Its instructions load only when requested or relevant; loading it does not change files, tools, or the profile.\n\n### When to choose it\n\nStart here for everyday coding, file work, and research. Standard mode can also write scripts and process files in batches. PTC changes how tool calls are organized; it is not required for batch tasks.","usage":"### Fix a bug\n\n> Find out why submitting the search form twice makes the results disappear. Fix it and run the relevant tests. Explain the cause and what changed.\n\nExpected output: a code change, the relevant test results, and an explanation of the cause.\n\n### Organize project notes\n\n> Read the Markdown notes in this project. Summarize the agreed decisions and open questions, with links to the source files.\n\nExpected output: a summary with references that you can check against the original notes."},"ptc":{"intro":"Choose PTC mode when starting a new task. Specify the input files, processing rules, and output format. The agent writes the code.","explanation":"### How tools are called\n\nPTC means Programmatic Tool Calling. In this built-in preset, the agent uses run_code to write a TypeScript program that calls tools through a generated SDK. The program can use loops, conditions, error handling, and concurrent calls where appropriate.\n\n### What reaches the model\n\nTool results first reach the program, which can filter and combine them. The model receives what the program prints or returns; image results are attached separately. Nested tool calls are still recorded and remain subject to tool permissions.\n\n### Compared with Standard mode\n\nBoth modes can handle coding and batch tasks. Standard mode exposes individual tools directly; PTC organizes tool calls in code. The current PTC preset leaves the workflow tool disabled. Speed and token use depend on the task and how the program handles its results.","usage":"### Check a set of configuration files\n\n> Check all JSON files in configs/. List missing required fields and invalid values against schema.json. Save a CSV with one row per issue. Include unreadable files in the report and keep checking the rest. Leave the original files unchanged.\n\nExpected output: an issue summary and a CSV report. The program can repeat the same checks, handle individual failures, and collect the results.\n\n### Summarize error logs\n\n> Analyze the log files in logs/. Group errors by service and error type. Show the ten most frequent groups and one example from each. Save the full counts to a CSV.\n\nExpected output: the top error groups and a complete count table. Intermediate data can be aggregated in the program before the summary reaches the model."},"minimal":{"intro":"Choose Minimal mode for a new task. For a comparison, hold the model, permissions, input, and starting workspace state constant across runs.","explanation":"### What is included\n\nOne persistent shell tool, read_image, and a fixed system prompt. Image reading requires an image-capable model. Older history is compacted automatically under context pressure; use /compact while the agent is idle to compact it manually. The built-in preset does not load Skills, planning, or the standard runtime context.\n\n### When to choose it\n\nUse it as a baseline for experiments and comparisons. It can still read files and execute scripts through shell commands, but offers fewer built-in ways to manage a long task. Fewer tools does not necessarily make it easier for a beginner.","usage":"### Compare performance on a small bug fix\n\n> Run the tests for this project, find the cause of the failure, and make the smallest fix. Run the relevant tests again and report the result.\n\nRun the same task separately in Standard and Minimal modes from the same starting state. Compare task completion, tool calls, and the resulting changes. Minimal mode performs the work through terminal commands."},"cordis":{"intro":"Choose Creator mode for a new task. Describe the capability you want, where it should appear, and how you will verify it.","explanation":"### What you can create\n\nCreator mode focuses on customizing DSH. It shares read-only runtime inspection and dsh-doc guidance with Standard mode. The agent can create a plugin that adds a capability or UI, or a preset that combines tools and prompts for a particular job.\n\n### Plugins and modes\n\nA plugin adds capabilities to DSH, such as a tool, a service connection, or a UI entry. A mode is an agent preset that selects tools and defines how the agent works in a task. A plugin can be included in a custom preset.\n\n### How the result takes effect\n\nAsk the agent to install and verify the result, not just generate source code. A plugin may load immediately or require a restart, depending on what it changes. A newly created preset is selected when starting a new task.","usage":"### Add a UI\n\n> Create a DSH plugin that adds a project notes entry to the sidebar. Let me browse the Markdown files in this workspace and preview a selected note. Install it and verify that the page opens.\n\nExpected output: an installed plugin with a working entry and preview page, plus any remaining activation steps.\n\n### Add a tool\n\n> Create a plugin with a tool that reads this project’s test report and summarizes the failed tests. Register it and verify it with a sample report.\n\nExpected output: a plugin with a callable tool and a verified sample call.\n\n### Create my own mode\n\n> Create a “Code review” mode based on Standard mode. Have it prioritize potential bugs and test gaps, cite file paths and lines, and ask before modifying files. Save it as a selectable preset.\n\nExpected output: a custom preset for new tasks. These review instructions guide the agent; permission settings determine which actions it can execute."}};

/** Clipboard API first, hidden-textarea fallback for insecure (plain HTTP) origins. */
async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to execCommand */
    }
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Clipboard button with a guarded write and inline feedback. */
function CopyButton({ text, label = "Copy", className = "sa-btn sa-btn-ghost" }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  const settle = (ok: boolean) => {
    setState(ok ? "ok" : "fail");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };
  const copy = () => {
    void copyText(text).then(settle);
  };
  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {state === "ok" ? <Check size={12} /> : state === "fail" ? <X size={12} /> : <Copy size={12} />}
      {state === "ok" ? "Copied" : state === "fail" ? "Copy failed" : label}
    </button>
  );
}

const CREATOR_PROMPT =
  "Help me create a new agent preset for DSH. Start by asking what workflow it should optimize for and which tools it needs. Then author the preset, install it, and verify that it appears under Settings → Agent presets. Base it on Standard mode unless Minimal or PTC fits better, and explain what the preset changes.";

/** Explains the Creator flow and offers the prompt to paste into a Creator task. */
function CreatorDialog({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onCloseRef.current(); return; }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const nodes = dialogRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); trigger?.focus(); };
  }, []);
  return createPortal(
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(3px)" }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} style={{ width: "min(640px, 100%)", maxHeight: "92vh", overflow: "auto", display: "flex", flexDirection: "column", gap: 12, padding: 16, outline: "none", background: "var(--sa-surface)", color: "var(--sa-text)", border: "1px solid var(--sa-line)", borderRadius: "var(--sa-radius-lg)", boxShadow: "0 24px 70px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div id={titleId} style={{ flex: 1, fontSize: 14, fontWeight: 650 }}>Create a preset with the agent</div>
          <button type="button" className="sa-btn sa-btn-ghost" aria-label="Close creator dialog" onClick={onClose}><X size={13} /> Close</button>
        </div>
        <div className="sa-hmuted" style={{ fontSize: 13 }}>
          Presets are authored in conversation with Creator mode. The agent writes the preset, installs it, and checks that it appears on this page.
        </div>
        <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          <li>Start a new task and choose <strong>Creator mode</strong> (cordis).</li>
          <li>Describe the workflow, the tools it should use, and when to pick it over Standard mode.</li>
          <li>Send the prompt below - edit it first if you like. The finished preset appears under <strong>Custom</strong>.</li>
        </ol>
        <div>
          <div className="sa-hmuted" style={{ marginBottom: 4 }}>Prompt</div>
          <pre style={{ margin: 0, padding: 10, borderRadius: "var(--sa-radius-sm)", border: "1px solid var(--sa-line)", background: "var(--sa-chip)", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 12, lineHeight: 1.5 }}>{CREATOR_PROMPT}</pre>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <CopyButton text={CREATOR_PROMPT} label="Copy prompt" className="sa-btn sa-btn-primary" />
          <span className="sa-hmuted" style={{ flex: 1, minWidth: 160 }}>Open the embedded Harness UI from the Harness menu in the sidebar to chat with the Creator.</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Fixed-position feedback so action results stay visible while the panel is scrolled. */
function StatusToast({ status, onClose }: { status: Status; onClose: () => void }) {
  const color = status.tone === "error" ? "var(--sa-danger)" : status.tone === "warn" ? "var(--sa-warn)" : "var(--sa-signal)";
  const icon = status.tone === "ok" ? <Check size={13} /> : <AlertTriangle size={13} />;
  return (
    <div role={status.tone === "error" ? "alert" : "status"} aria-live={status.tone === "error" ? "assertive" : "polite"}
      style={{ position: "fixed", right: 16, bottom: 16, zIndex: 90, width: "min(420px, calc(100vw - 32px))", display: "flex", alignItems: "flex-start", gap: 8, padding: "10px 12px", borderRadius: 9, border: `1px solid color-mix(in srgb, ${color} 45%, transparent)`, background: "var(--sa-surface)", color: "var(--sa-text)", boxShadow: "0 10px 30px rgba(0,0,0,0.35)", fontSize: 12.5, lineHeight: 1.5 }}>
      <span aria-hidden="true" style={{ color, flex: "none", marginTop: 2 }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{status.text}</div>
      <button type="button" className="sa-btn sa-btn-ghost" aria-label="Dismiss message" onClick={onClose}><X size={12} /></button>
    </div>
  );
}

/** Guide text for a custom preset, built from its name/description and definition source. */
function customGuideMarkdown(id: string, description: string, page: GuidePage, source: SourceState | undefined): string {
  const config = source?.content !== undefined
    ? "```\n" + source.content.replace(/\s+$/, "") + "\n```"
    : source?.loading
      ? "Fetching the preset definition from the harness…"
      : `The preset definition is unavailable${source?.error ? `: ${source.error}.` : "."} Open “View configuration” to retry.`;
  if (page === "explanation") {
    return [
      "### What this preset is",
      description,
      "### Configuration",
      `The harness returned this definition for ${id}:`,
      config,
    ].join("\n\n");
  }
  return [
    "### Start a task with it",
    "Choose “Set as new task default” to use it for new tasks, or pick it for one session in the session tools before the first message.",
    "### What it changes",
    description,
    "### Inspect it",
    config,
    "> Compare it with Standard mode on a small task before relying on it.",
  ].join("\n\n");
}

export default function SettingsPresets({ section }: { section?: string }) {
  void section;
  const list = useHarness<{ presets: Preset[] }>("agentPresets/list", {});
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [guide, setGuide] = useState<{ id: string; page: GuidePage } | null>(null);
  const [viewedId, setViewedId] = useState<string | null>(null);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [sources, setSources] = useState<Record<string, SourceState>>({});
  const loadingIds = useRef(new Set<string>());

  const presets = [...(list.data?.presets ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const isBuiltIn = (p: Preset) => Object.hasOwn(BUILTIN, p.id) && !p.name;
  const display = (p: Preset) => (isBuiltIn(p) ? { name: BUILTIN[p.id].name, desc: BUILTIN[p.id].desc } : { name: p.name ?? p.id, desc: p.description ?? "No description." });

  const loadSource = async (id: string) => {
    if (loadingIds.current.has(id)) return;
    loadingIds.current.add(id);
    setSources((s) => ({ ...s, [id]: { ...s[id], loading: true, error: undefined } }));
    const r = await harness<{ content: string }>("agentPresets/read", { agentPreset: id });
    loadingIds.current.delete(id);
    setSources((s) => ({ ...s, [id]: r.ok ? { content: r.value.content, loading: false } : { error: r.error.message, loading: false } }));
  };

  const ensureSource = (id: string) => {
    if (sources[id]?.content === undefined) void loadSource(id);
  };

  const openGuide = (p: Preset, page: GuidePage) => {
    setViewedId(null);
    setCreatorOpen(false);
    setGuide({ id: p.id, page });
    if (!isBuiltIn(p)) ensureSource(p.id);
  };

  const openConfig = (p: Preset) => {
    setGuide(null);
    setCreatorOpen(false);
    setViewedId(p.id);
    ensureSource(p.id);
  };

  const openCreator = () => {
    setGuide(null);
    setViewedId(null);
    setCreatorOpen(true);
  };

  const makeDefault = async (p: Preset) => {
    const id = p.id;
    const name = display(p).name;
    setBusy(id);
    setStatus(null);
    const r = await harness("settings/update", { ns: "agent-preset-registry", patch: { selectedDefault: id } });
    if (r.ok) {
      setBusy(null);
      setStatus({ tone: "ok", text: `“${name}” is now the default preset for new tasks.` });
      void list.reload();
      return;
    }
    const primary = `Could not set “${name}” as the new-task default: ${r.error.message} (${r.error.code})`;
    // Documented fallback: a fresh session can still be pinned to the preset when the RPC exists.
    const created = await harness<{ sessionId: string }>("session/create", { request: {} });
    if (!created.ok) {
      setBusy(null);
      setStatus({ tone: "error", text: created.error.code === "not-supported" ? primary : `${primary} Fallback session/create failed: ${created.error.message} (${created.error.code})` });
      return;
    }
    const selected = await harness("agentPresets/select", { agentId: created.value.sessionId, agentPreset: id });
    setBusy(null);
    if (selected.ok) {
      setStatus({ tone: "warn", text: `${primary} Fallback: selected “${name}” for fresh session ${created.value.sessionId}.` });
    } else if (selected.error.code === "not-supported") {
      setStatus({ tone: "error", text: primary });
    } else {
      setStatus({ tone: "error", text: `${primary} Fallback agentPresets/select failed: ${selected.error.message} (${selected.error.code})` });
    }
  };

  const card = (p: Preset) => {
    const d = display(p);
    return (
      <div key={p.id} className="sa-hrow" data-agent-preset-id={p.id} style={{ flexDirection: "column", alignItems: "stretch", gap: 6, borderColor: p.isDefault ? "var(--sa-signal, #3fb950)" : undefined }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div>
          <span className="sa-hmuted">{p.isDefault ? "New task default" : isBuiltIn(p) ? "Built-in" : "Custom"}</span>
          <code className="sa-hmuted" style={{ marginLeft: "auto" }}>{p.id}</code>
        </div>
        <div className="sa-hmuted" style={{ fontSize: 13 }}>{d.desc}</div>
        {p.broken ? <div role="alert" style={{ color: "var(--sa-danger)", fontSize: 12 }}>Failed to load: {p.broken}</div> : null}
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="sa-btn sa-btn-primary" disabled={p.isDefault || !!p.broken || busy !== null} aria-busy={busy === p.id} onClick={() => void makeDefault(p)}>
            {p.isDefault ? "In use" : busy === p.id ? "Saving…" : "Set as new task default"}
          </button>
          <button type="button" className="sa-btn sa-btn-ghost" aria-haspopup="dialog" onClick={() => openGuide(p, "explanation")}><BookOpen size={12} /> Mode details</button>
          <button type="button" className="sa-btn sa-btn-ghost" aria-haspopup="dialog" onClick={() => openGuide(p, "usage")}>How to use</button>
          <button type="button" className="sa-btn sa-btn-ghost" aria-label={`View configuration: ${d.name}`} aria-haspopup="dialog" onClick={() => openConfig(p)}><Eye size={12} /> View configuration</button>
        </div>
      </div>
    );
  };

  const builtIn = presets.filter(isBuiltIn);
  const custom = presets.filter((p) => !isBuiltIn(p));
  const viewedSource = viewedId ? sources[viewedId] : undefined;

  let guideProps: { title: string; intro: string; markdown: string } | null = null;
  if (guide) {
    const preset = presets.find((p) => p.id === guide.id);
    const builtin = preset ? isBuiltIn(preset) : Object.hasOwn(BUILTIN, guide.id);
    const d = preset
      ? display(preset)
      : Object.hasOwn(BUILTIN, guide.id)
        ? { name: BUILTIN[guide.id].name, desc: BUILTIN[guide.id].desc }
        : { name: guide.id, desc: "Custom preset." };
    const pageLabel = guide.page === "explanation" ? "Mode details" : "How to use";
    const builtinGuide = builtin && Object.hasOwn(GUIDES, guide.id) ? GUIDES[guide.id] : undefined;
    guideProps = builtinGuide
      ? { title: `${d.name} · ${pageLabel}`, intro: builtinGuide.intro, markdown: guide.page === "explanation" ? builtinGuide.explanation : builtinGuide.usage }
      : builtin
        ? { title: `${d.name} · ${pageLabel}`, intro: d.desc, markdown: "No written guide is available for this preset. Open “View configuration” to read its definition." }
        : { title: `${d.name} · ${pageLabel}`, intro: d.desc, markdown: customGuideMarkdown(guide.id, d.desc, guide.page, sources[guide.id]) };
  }

  return (
    <div className="sa-hpanel-body">
      <h3 style={{ margin: 0 }}>Agent presets</h3>
      <div className="sa-hmuted">Choose the agent’s tools and how it works. Use Standard mode for everyday tasks, or Creator mode to add capabilities to DSH.</div>
      {list.loading && !list.data ? <div className="sa-hmuted" role="status">Loading…</div> : null}
      {list.error ? (
        <div role="alert" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--sa-danger)", fontSize: 12 }}>
          <span style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{list.error}</span>
          <button type="button" className="sa-btn sa-btn-ghost" onClick={() => void list.reload()}>Retry</button>
        </div>
      ) : null}
      <h3 style={{ margin: "8px 0 0", fontSize: 13 }}>Built-in</h3>
      {builtIn.map(card)}
      <h3 style={{ margin: "8px 0 0", fontSize: 13 }}>Custom</h3>
      {custom.length ? custom.map(card) : <div className="sa-hmuted">No custom presets yet. Ask the agent to create one below.</div>}
      <button type="button" className="sa-hrow" aria-haspopup="dialog" aria-expanded={creatorOpen} style={{ justifyContent: "center", cursor: "pointer", background: "none", color: "inherit", borderStyle: "dashed" }} onClick={openCreator}>
        <Plus size={14} /> Let the agent help me create a preset
      </button>
      {guideProps ? <PresetGuide title={guideProps.title} intro={guideProps.intro} markdown={guideProps.markdown} onClose={() => setGuide(null)} /> : null}
      {viewedId ? (
        <PresetConfigView
          presetId={viewedId}
          content={viewedSource?.content}
          error={viewedSource?.error}
          loading={viewedSource?.loading}
          onClose={() => setViewedId(null)}
        />
      ) : null}
      {creatorOpen ? <CreatorDialog onClose={() => setCreatorOpen(false)} /> : null}
      {status ? <StatusToast status={status} onClose={() => setStatus(null)} /> : null}
    </div>
  );
}
