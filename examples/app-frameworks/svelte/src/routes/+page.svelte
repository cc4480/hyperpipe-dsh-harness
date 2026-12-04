<script lang="ts">
  import { Chat } from "@ai-sdk/svelte";
  import type { UIMessage } from "ai";
  import { BuiltinActionType, type ActionEvent } from "@openuidev/svelte-lang";
  import { library } from "$lib/library";
  import ChatHeader from "./ChatHeader.svelte";
  import WelcomeScreen from "./WelcomeScreen.svelte";
  import UserMessage from "./UserMessage.svelte";
  import AssistantMessage from "./AssistantMessage.svelte";
  import LoadingIndicator from "./LoadingIndicator.svelte";
  import ChatInput from "./ChatInput.svelte";
  import Sidebar, { type Pack, type SavedItem } from "./Sidebar.svelte";
  import DiffPanel from "./DiffPanel.svelte";
  import { DEFAULT_MODEL, MODELS, modelInfo } from "$lib/models";
  import { parseDataFile, buildDataBlock } from "$lib/datafile";

  let messagesEnd = $state<HTMLDivElement>();
  const MESSAGES_KEY = "openui-svelte:messages";
  const MODEL_KEY = "openui-svelte:model";
  const SAVED_KEY = "openui-svelte:saved";
  function loadMessages(): UIMessage[] {
    try {
      return JSON.parse(localStorage.getItem(MESSAGES_KEY) ?? "[]");
    } catch {
      return [];
    }
  }
  const chat = new Chat({ messages: loadMessages() });

  let model = $state(
    (() => {
      try {
        return localStorage.getItem(MODEL_KEY) ?? DEFAULT_MODEL;
      } catch {
        return DEFAULT_MODEL;
      }
    })(),
  );
  type LaneStatusMap = Record<string, "up" | "configured" | "down" | "unconfigured">;
  let laneStatus = $state<LaneStatusMap>({});
  let shareState = $state<"idle" | "saving" | "copied">("idle");
  let saved = $state<SavedItem[]>(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
      } catch {
        return [];
      }
    })(),
  );

  const isLoading = $derived(chat.status === "submitted" || chat.status === "streaming");

  const packs: Pack[] = [
    {
      title: "Sales pipeline",
      blurb: "Deals, stages, forecast",
      prompt:
        "Build a sales pipeline dashboard: KPI tiles for pipeline value, win rate, deals closing this month and average deal size, each with previous-period values; a funnel from lead to qualified to proposal to negotiation to closed-won; a bar chart of pipeline value by stage; and a table of the top open deals with owner, value, close date and progress.",
    },
    {
      title: "Incident console",
      blurb: "For ops and support teams",
      prompt:
        "Build an incident response console: KPI tiles for open incidents, mean time to resolve, SLA breaches and uptime with previous-period values and sparklines; a time series of incidents over the last 12 weeks with markers on two major outages; a table of current incidents with severity badges, owners and progress; and a funnel from detected to triaged to contained to resolved.",
    },
    {
      title: "Business cash flow",
      blurb: "Money in, money out, runway",
      prompt:
        "Build a small business cash flow dashboard: KPI tiles for revenue this month, expenses, net profit and months of runway with previous-period comparisons; a time series of revenue vs expenses over 12 months; a donut of expenses by category; and a table of recent invoices with client, amount, status badges and due dates.",
    },
    {
      title: "Inventory & orders",
      blurb: "Stock levels and order flow",
      prompt:
        "Build an inventory and orders dashboard: KPI tiles for SKUs in stock, low-stock items, orders today and fulfillment rate; a bar chart of orders by day this week; a table of low-stock products with current stock, reorder point and status badges; and a heatmap of orders by weekday and hour.",
    },
    {
      title: "Team workload",
      blurb: "Who is loaded, what is stuck",
      prompt:
        "Build a team workload dashboard: KPI tiles for active projects, tasks completed this week, overdue tasks and average utilization; horizontal bars of workload per team member; a table of projects with owner, status badges and progress; and a timeline of this week's milestones.",
    },
    {
      title: "Personal budget",
      blurb: "Spending, trends, savings goals",
      prompt:
        "Build a personal budget dashboard: KPI tiles for spending this month, income, savings rate and emergency fund progress toward its target; a donut of spending by category; a time series of monthly spending over the last 6 months; and a table of recent transactions with category and amount.",
    },
  ];

  function handleSend(text: string, dataBlock?: string) {
    const trimmed = text.trim();
    if ((!trimmed && !dataBlock) || isLoading) return;
    const full =
      (trimmed || "Build a dashboard from this data.") + (dataBlock ? "\n\n" + dataBlock : "");
    chat.sendMessage({ text: full }, { body: { model } });
  }

  // Change diff: attach a newer version of the dashboard's data and see
  // exactly which traced figures moved, before deciding to rebuild.
  type DiffData = {
    changes: { label: string; before: number | null; after: number; derivation: string }[];
    rowsBefore: number;
    rowsAfter: number;
    traced: number;
    insights: string[];
    block: string;
  };
  let diff = $state<DiffData | null>(null);
  let diffError = $state("");
  let diffBusy = $state(false);
  let diffInput = $state<HTMLInputElement>();

  async function handleDiffFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file || diffBusy) return;
    diffBusy = true;
    diffError = "";
    try {
      const text = await file.text();
      const parsed = parseDataFile(file.name, text);
      if (!parsed) {
        diffError = "That file doesn't look like CSV, TSV or JSON data.";
        return;
      }
      const csv = [parsed.columns, ...parsed.rows].map((r) => r.join(",")).join("\n");
      const res = await fetch("/api/diff", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: chat.messages, newData: csv }),
      });
      const body = await res.json();
      if (!res.ok) {
        diffError = body?.error ?? "Could not compute the diff.";
        return;
      }
      diff = { ...body, block: buildDataBlock(parsed) };
    } catch {
      diffError = "Could not read that file.";
    } finally {
      diffBusy = false;
    }
  }

  function handleRebuild() {
    if (!diff) return;
    const block = diff.block;
    diff = null;
    handleSend(
      "Rebuild this dashboard with the updated data — keep the same layout and components, and recompute every figure from the new data.",
      block,
    );
  }

  let exportBusy = $state(false);
  async function handleExport() {
    if (exportBusy) return;
    exportBusy = true;
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: chat.messages }),
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "dashboard-report.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      /* the button simply stays available */
    } finally {
      exportBusy = false;
    }
  }

  function handleModelChange(next: string) {
    model = next;
    try {
      localStorage.setItem(MODEL_KEY, next);
    } catch {}
  }

  function persistSaved() {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch {}
  }

  async function loadShared(id: string) {
    try {
      const r = await fetch(`/api/share/${id}`);
      if (!r.ok) return;
      const data = await r.json();
      if (data?.messages) chat.messages = data.messages as UIMessage[];
    } catch {}
  }

  async function handleShare() {
    if (!chat.messages.length || shareState === "saving") return;
    shareState = "saving";
    try {
      const firstUser = chat.messages.find((m) => m.role === "user");
      const title =
        firstUser?.parts
          ?.map((p) => (p.type === "text" ? p.text : ""))
          .join(" ")
          .split("\n")[0]
          .slice(0, 60) || "Shared dashboard";
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, messages: chat.messages }),
      });
      const data = (await res.json()) as { id?: string };
      if (!data.id) throw new Error("no id");
      const url = `${location.origin}${location.pathname}?s=${data.id}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {}
      history.replaceState(null, "", url);
      saved = [{ id: data.id, title, ts: Date.now() }, ...saved.filter((s) => s.id !== data.id)].slice(0, 24);
      persistSaved();
      shareState = "copied";
      setTimeout(() => (shareState = "idle"), 3000);
    } catch {
      shareState = "idle";
    }
  }

  function handleDeleteSaved(id: string) {
    saved = saved.filter((s) => s.id !== id);
    persistSaved();
  }

  // Spotlight hover: one delegated pointermove listener feeds --mx/--my
  // to whichever [data-spot] card is under the cursor (see polish.css).
  $effect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const card = (e.target as HTMLElement)?.closest?.("[data-spot]") as HTMLElement | null;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  });

  // Lane health for the header dot. Cheap, cached server-side; refresh slowly.
  $effect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/models");
        if (!res.ok) return;
        const body = (await res.json()) as { lanes?: LaneStatusMap };
        if (alive && body.lanes) laneStatus = body.lanes;
      } catch {
        /* the dot just stays neutral */
      }
    };
    void load();
    const timer = setInterval(load, 45_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  });

  // Open a shared dashboard link (?s=<id>) once, on load.
  $effect(() => {
    const id = new URLSearchParams(location.search).get("s");
    if (!id) return;
    history.replaceState(null, "", location.pathname);
    void loadShared(id);
  });

  function startNewChat() {
    chat.messages = [];
    chat.clearError();
    try {
      localStorage.removeItem(MESSAGES_KEY);
    } catch {}
  }

  function handleAction(event: ActionEvent) {
    if (event.type === BuiltinActionType.ContinueConversation && event.humanFriendlyMessage) {
      handleSend(event.humanFriendlyMessage);
    }
  }

  $effect(() => {
    if (chat.status !== "ready" || chat.messages.length === 0) return;
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(chat.messages));
    } catch {}
  });

  $effect(() => {
    // Read the messages (including the one still streaming) so this re-runs as they change.
    void chat.messages.length;
    void JSON.stringify(chat.messages.at(-1));
    messagesEnd?.scrollIntoView({ behavior: "smooth" });
  });
</script>

<div class="oui-app h-screen flex">
  <Sidebar
    {packs}
    {saved}
    onStarter={handleSend}
    onOpenSaved={loadShared}
    onDeleteSaved={handleDeleteSaved}
    onNewChat={startNewChat}
    {laneStatus}
  />

  <div class="flex min-w-0 flex-1 flex-col">
    <ChatHeader
      onNewChat={chat.messages.length > 0 || chat.error ? startNewChat : undefined}
      disabled={isLoading}
      {model}
      onModelChange={handleModelChange}
      onShare={chat.messages.length > 0 ? handleShare : undefined}
      {shareState}
      models={MODELS}
      {laneStatus}
      messageCount={chat.messages.length}
    />

    <div class="flex-1 overflow-y-auto">
      {#if chat.messages.length === 0}
        <WelcomeScreen {packs} onSend={handleSend} />
      {:else}
        <div class="max-w-6xl mx-auto px-4 py-6 space-y-6" data-oui-root>
          {#each chat.messages as message (message.id)}
            {#if message.role === "user"}
              <UserMessage parts={message.parts} />
            {:else if message.role === "assistant"}
              <AssistantMessage
                parts={message.parts}
                {library}
                isStreaming={isLoading && message.id === chat.messages[chat.messages.length - 1]?.id}
                onAction={handleAction}
                modelLabel={modelInfo(model).short}
              />
            {/if}
          {/each}

          {#if diff}
            <DiffPanel data={diff} onRebuild={handleRebuild} />
          {:else if !isLoading}
            <div class="flex items-center gap-2">
              <button
                type="button"
                onclick={() => diffInput?.click()}
                disabled={diffBusy}
                class="rounded-lg border border-zinc-300 px-3 py-1.5 text-[13px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {diffBusy ? "Comparing…" : "↻ Update data — see what changed"}
              </button>
              <button
                type="button"
                onclick={handleExport}
                disabled={exportBusy}
                class="rounded-lg border border-zinc-300 px-3 py-1.5 text-[13px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {exportBusy ? "Preparing…" : "⭳ Export data report (HTML)"}
              </button>
              {#if diffError}
                <span class="text-[13px] text-red-500 dark:text-red-400">{diffError}</span>
              {/if}
            </div>
          {/if}
          <input
            bind:this={diffInput}
            type="file"
            accept=".csv,.tsv,.txt,.json"
            class="hidden"
            onchange={handleDiffFile}
          />

          {#if isLoading && (chat.messages.length === 0 || chat.messages[chat.messages.length - 1]?.role === "user")}
            <LoadingIndicator modelLabel={modelInfo(model).short} />
          {/if}

          <div bind:this={messagesEnd}></div>
        </div>
      {/if}
    </div>

    {#if chat.error && !isLoading}
      <div role="alert" class="oui-error mx-auto mb-2 w-[calc(100%-2rem)] max-w-6xl rounded-xl px-4 py-3 text-sm">
        <div class="flex items-start gap-3">
          <svg class="mt-0.5 h-4 w-4 shrink-0 text-rose-300" viewBox="0 0 24 24" fill="none">
            <path d="M12 9v4m0 4h.01M10.3 3.9 2.4 17a1.6 1.6 0 0 0 1.4 2.4h16.4a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <div class="min-w-0 flex-1">
            <div class="font-medium text-rose-100">The model could not finish</div>
            <p class="mt-0.5 whitespace-pre-wrap text-[13px] text-rose-200/80">{chat.error.message}</p>
            <div class="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onclick={() => chat.regenerate({ body: { model } })}
                class="oui-error-btn"
              >
                Retry
              </button>
              {#if /free-model requests|quota|rate.?limit/i.test(chat.error.message)}
                <button
                  type="button"
                  onclick={() => {
                    handleModelChange("zen-deepseek");
                    chat.regenerate({ body: { model: "zen-deepseek" } });
                  }}
                  class="oui-error-btn"
                >
                  Retry on DeepSeek V4.1
                </button>
              {/if}
            </div>
          </div>
        </div>
      </div>
    {/if}

    <ChatInput {isLoading} onSubmit={handleSend} onStop={() => chat.stop()} />
  </div>
</div>
