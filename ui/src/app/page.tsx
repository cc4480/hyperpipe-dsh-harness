"use client";
import "@openuidev/react-ui/styles/index.css";

import { AnythingWordmark } from "@/components/AnythingWordmark";
import { HarnessMenu } from "@/components/HarnessMenu";
import { ImmersiveCommandDeck } from "@/components/ImmersiveCommandDeck";
import { StatusPill } from "@/components/StatusPill";
import SeatStrip from "@/components/harness/messagebox-host/SeatStrip";
import CurrentModelIndicator from "@/components/harness/CurrentModelIndicator";
import SubagentDock from "@/components/harness/SubagentDock";
import TokenLab from "@/components/harness/TokenLab";
import { ConversationViewTabs, TrajectoryHost, TrajectorySessionBridge, showChatTab, useConvTab } from "@/components/harness/trajectory-host/TrajectoryHost";
import { liveTokensFetch } from "@/lib/liveTokens";
import { RightSidebar, RightSidebarRail } from "@/components/harness/right/RightSidebar";
import { WorkspaceThreadList } from "@/components/WorkspaceThreadList";
import { PanelHost } from "@/components/harness/PanelHost";
import { RemoteConnectionOverlays } from "@/components/harness/remote-connection-host/host";
import { ThreadPersistence } from "@/components/ThreadPersistence";
import { appStorage } from "@/lib/appStorage";
import { library } from "@/lib/library";
import { ANYTHING_LOGO, STARTERS } from "@/lib/starters";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import {
  AgentInterface,
  fetchLLM,
  langGraphAdapter,
  langGraphMessageFormat,
  THEME_MODE_STORAGE_KEY,
  useThemeModePreference,
  useThread,
  useThreadList,
  type ThemeMode,
  type ThemeModePreference,
} from "@openuidev/react-ui";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const llm = fetchLLM({
  url: "/api/chat",
  streamAdapter: langGraphAdapter(),
  messageFormat: langGraphMessageFormat,
  // Tee the SSE stream so Token Lab can count tokens as they arrive
  // and name the model that actually served (see lib/liveTokens.ts).
  fetch: liveTokensFetch,
});

interface CatalogCounts {
  tools: number;
  apps: number;
}

/** Sidebar footer: harness menu + theme toggle. Lives inside AgentInterface so it can use the chat store. */
function StudioSidebarFooter({
  mode,
  onModeChange,
  onOpen,
}: {
  mode: ThemeMode;
  onModeChange: (next: ThemeModePreference) => void;
  onOpen: (panel: string) => void;
}) {
  const switchToNewThread = useThreadList((state) => state.switchToNewThread);

  return (
    <>
      <HarnessMenu
        onOpen={(id) => {
          // "New Session" is a chat-store action, not a harness panel.
          if (id === "new-chat") switchToNewThread();
          onOpen(id);
        }}
      />
      <AgentInterface.ThemeModeToggle mode={mode} onModeChange={onModeChange} />
    </>
  );
}


/** Auto-sends a Command Deck handoff prompt as the first message of a fresh
 * chat thread, through the same store action a starter click uses
 * (processMessage in @openuidev/react-headless). Waits out an in-flight run
 * instead of cancelling it; the ref guard keeps a re-render from sending the
 * same handoff twice. Rendered inside AgentInterface so the chat store hooks
 * resolve. */
function DeckPromptSender({
  prompt,
  onSent,
}: {
  prompt: string | null;
  onSent: () => void;
}) {
  const processMessage = useThread((s) => s.processMessage);
  const isRunning = useThread((s) => s.isRunning);
  const switchToNewThread = useThreadList((s) => s.switchToNewThread);
  const sentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!prompt) {
      sentRef.current = null;
      return;
    }
    if (isRunning || sentRef.current === prompt) return;
    sentRef.current = prompt;
    switchToNewThread();
    void processMessage({ role: "user", content: prompt });
    onSent();
  }, [prompt, isRunning, processMessage, switchToNewThread, onSent]);

  return null;
}

/** Starts the chat store's standard new thread when the Command Deck's
 * plain "Open Chat" button asks for a fresh conversation. Rendered inside
 * AgentInterface so the chat store hooks resolve, like DeckPromptSender. */
function PlainChatStarter({
  request,
  onStarted,
}: {
  request: number | null;
  onStarted: () => void;
}) {
  const switchToNewThread = useThreadList((s) => s.switchToNewThread);
  const startedRef = useRef<number | null>(null);

  useEffect(() => {
    if (request === null || startedRef.current === request) return;
    startedRef.current = request;
    switchToNewThread();
    onStarted();
  }, [request, switchToNewThread, onStarted]);

  return null;
}

export default function Home() {
  const { setPreference, mode } = useThemeModePreference();
  const [right, setRight] = useState(false);
  const [panel, setPanel] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogCounts | null>(null);
  // The Command Deck is the landing page: the app opens on the start page;
  // chat is reached from the deck via the Open in AI handoffs.
  const [view, setView] = useState<"chat" | "deck">("deck");
  const [convTab] = useConvTab();
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [plainChatRequest, setPlainChatRequest] = useState<number | null>(null);

  // The Command Deck hands a prompt to the chat: switch back and let
  // DeckPromptSender send it as the first message of a fresh thread.
  function handleAskAgent(prompt: string) {
    setPendingPrompt(prompt);
    setView("chat");
    setRight(true); // entering chat brings the guide dock (owner order 2026-12-08)
    showChatTab();
  }

  // The deck's plain chat entry: switch views, then let PlainChatStarter
  // select the standard new-thread state inside the chat. No prompt is
  // handed off and no deck capability is invoked.
  function handleOpenChat() {
    setPendingPrompt(null);
    setPanel(null);
    setPlainChatRequest((request) => (request ?? 0) + 1);
    setView("chat");
    setRight(true); // entering chat brings the guide dock (owner order 2026-12-08)
    showChatTab();
  }

  // Default to immersive dark mode on first visit if user hasn't explicitly chosen light
  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem(THEME_MODE_STORAGE_KEY)) {
      setPreference("dark");
    }
  }, [setPreference]);

  // The guide dock (right sidebar) opens on entry to the chat view via the
  // two deck handlers above (setRight(true)). Both are reachable only from
  // the deck, so this fires on deck->chat transitions, never on re-renders
  // within a view: closing the sidebar inside chat sticks for the rest of
  // that chat stay. The deck view is untouched (the sidebar renders only
  // inside the chat branch below).

  // Welcome copy comes from the live catalog; if /api/status is unavailable we
  // keep generic copy rather than showing counts that can drift.
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/status", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { totals?: { entries?: number; unique?: number; apps?: number } } | null) => {
        const totals = data?.totals;
        if (!totals) return;
        const tools = totals.entries ?? totals.unique;
        if (typeof tools === "number" && tools > 0 && typeof totals.apps === "number" && totals.apps > 0) {
          setCatalog({ tools, apps: totals.apps });
        }
      })
      .catch(() => {
        // Quiet fallback: keep the generic welcome copy.
      });
    return () => controller.abort();
  }, []);

  const welcomeDescription = catalog
    ? `${catalog.tools} tools · ${catalog.apps} apps · Superagent & Autonomy-Anything rendered with OpenUI`
    : "Superagent & Autonomy-Anything rendered with OpenUI";

  return (
    <ThemeProvider mode={mode}>
      <div
        className={`sa-shell${right ? " sa-has-right" : ""}${view === "deck" ? " sa-shell--deck" : ""}`}
        data-mode={mode}
        onClickCapture={(e) => {
          // Using the Studio's own sidebar (new chat, history, threads) leaves the harness panel.
          const t = e.target as HTMLElement;
          if (panel && t.closest(".openui-agent-sidebar-container") && !t.closest(".sa-harness-menu")) setPanel(null);
        }}
      >
        <div className="sa-ambient-bg" aria-hidden="true" />
        <div className="sa-ambient-grid" aria-hidden="true" />

        <a
          href="#sa-main"
          style={{
            position: "fixed",
            top: 10,
            left: 10,
            zIndex: 100,
            padding: "8px 12px",
            borderRadius: 8,
            background: "var(--sa-signal)",
            color: "#06120c",
            fontSize: 13,
            fontWeight: 600,
            transform: "translateY(-200%)",
            transition: "transform 120ms ease",
          }}
          onFocus={(event) => {
            event.currentTarget.style.transform = "translateY(0)";
          }}
          onBlur={(event) => {
            event.currentTarget.style.transform = "translateY(-200%)";
          }}
        >
          Skip to chat
        </a>

        {panel ? <PanelHost panel={panel} onClose={() => setPanel(null)} /> : null}
        <RemoteConnectionOverlays />

        <main id="sa-main" tabIndex={-1}>
          {view === "deck" ? (
            <ImmersiveCommandDeck onAskAgent={handleAskAgent} onOpenChat={handleOpenChat} />
          ) : (
          <>
          <div className="sa-conv-wrap" style={convTab === "trajectory" ? { display: "none" } : undefined}>
          <AgentInterface
            llm={llm}
            componentLibrary={library}
            storage={appStorage}
            logoUrl={ANYTHING_LOGO}
            theme={{ mode }}
            starters={STARTERS}
          >
            <DeckPromptSender prompt={pendingPrompt} onSent={() => setPendingPrompt(null)} />
            <PlainChatStarter request={plainChatRequest} onStarted={() => setPlainChatRequest(null)} />
            <SeatStrip>
              <StatusPill />
              <CurrentModelIndicator />
              {/* Token Lab holds the chat's token usage and the live turn readout. */}
              <TokenLab />
            </SeatStrip>
            {/* Custom sidebar (OpenUI "Mode C"): the stock header and actions, with the
                thread list grouped by workspace (components/WorkspaceThreadList.tsx). */}
            <AgentInterface.Sidebar>
              <div className="openui-agent-sidebar-actions">
                <AgentInterface.SidebarHeader agentName={<AnythingWordmark mode={mode} />} />
                <div className="openui-agent-sidebar-primary-actions">
                  <AgentInterface.NewChatButton />
                  <AgentInterface.HistoryButton />
                  <AgentInterface.ArtifactNav className="openui-agent-sidebar-artifact-nav" />
                </div>
              </div>
              <div className="openui-agent-sidebar-content sa-ws-sidebar-content">
                <WorkspaceThreadList />
              </div>
              <AgentInterface.SidebarFooter>
                <StudioSidebarFooter
                  mode={mode}
                  onModeChange={setPreference}
                  onOpen={(id) => setPanel(id === "new-chat" ? null : id)}
                />
              </AgentInterface.SidebarFooter>
            </AgentInterface.Sidebar>
            {/* Status and token widgets sit with the composer (SeatStrip above). The view
                tabs stay here: the Trajectory view hides the composer, so tabs placed there
                could not switch back. SubagentDock floats and ThreadPersistence draws nothing. */}
            <AgentInterface.ThreadHeader>
              <ConversationViewTabs />
              <SubagentDock />
              <ThreadPersistence />
            </AgentInterface.ThreadHeader>
            <AgentInterface.Welcome
              image={
                <Image
                  src={ANYTHING_LOGO}
                  alt="Anything"
                  width={136}
                  height={136}
                  style={{ borderRadius: 28 }}
                />
              }
              title="One call. Every capability."
              description={welcomeDescription}
              starterVariant="card"
              glowAnimation
            />
            {/* Rendered as a child slot so its tabs sit inside the chat
                provider: they read the selected thread/session from it. */}
            <TrajectorySessionBridge />
            {right ? (
              <RightSidebar
                onClose={() => setRight(false)}
                onOpenPanel={(id) => setPanel(id)}
                onOpenDeck={() => {
                  setPanel(null);
                  setView("deck");
                  setRight(false);
                }}
              />
            ) : (
              <RightSidebarRail onOpen={() => setRight(true)} />
            )}
          </AgentInterface>
          </div>
          {convTab === "trajectory" ? <TrajectoryHost /> : null}
          </>
          )}
        </main>
      </div>
    </ThemeProvider>
  );
}
