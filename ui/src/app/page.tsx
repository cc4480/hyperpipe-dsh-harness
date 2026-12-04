"use client";
import "@openuidev/react-ui/styles/index.css";

import { AnythingWordmark } from "@/components/AnythingWordmark";
import { ImmersiveCommandDeck } from "@/components/ImmersiveCommandDeck";
import { StatusPill } from "@/components/StatusPill";
import { library } from "@/lib/library";
import { ANYTHING_LOGO, STARTERS } from "@/lib/starters";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import {
  AgentInterface,
  fetchLLM,
  langGraphAdapter,
  langGraphMessageFormat,
  useThemeModePreference,
} from "@openuidev/react-ui";
import { LayoutGrid, MessageSquare } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

const llm = fetchLLM({
  url: "/api/chat",
  streamAdapter: langGraphAdapter(),
  messageFormat: langGraphMessageFormat,
});

export default function Home() {
  const { setPreference, mode } = useThemeModePreference();
  const [view, setView] = useState<"chat" | "deck">("chat");
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  // Default to immersive dark mode on first visit if user hasn't explicitly chosen light
  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("openui-theme-mode")) {
      setPreference("dark");
    }
  }, [setPreference]);

  function handleAskAgent(prompt: string) {
    setPendingPrompt(prompt);
    setView("chat");
  }

  return (
    <ThemeProvider mode={mode}>
      <div className="sa-shell" data-mode={mode}>
        <div className="sa-ambient-bg" aria-hidden="true" />
        <div className="sa-ambient-grid" aria-hidden="true" />

        <div className="sa-top-switcher">
          <button
            type="button"
            className={`sa-switch-btn ${view === "chat" ? "is-active" : ""}`}
            onClick={() => setView("chat")}
          >
            <MessageSquare size={13} /> AI Studio
          </button>
          <button
            type="button"
            className={`sa-switch-btn ${view === "deck" ? "is-active" : ""}`}
            onClick={() => setView("deck")}
          >
            <LayoutGrid size={13} /> Command Deck
          </button>
        </div>

        {view === "deck" ? (
          <main className="sa-deck-shell">
            <header className="sa-deck-header">
              <AnythingWordmark mode={mode} />
              <StatusPill />
            </header>
            <ImmersiveCommandDeck onAskAgent={handleAskAgent} />
          </main>
        ) : (
          <AgentInterface
            llm={llm}
            componentLibrary={library}
            logoUrl={ANYTHING_LOGO}
            theme={{ mode }}
            starters={
              pendingPrompt
                ? [
                    { displayText: "Continue from Command Deck", prompt: pendingPrompt },
                    ...STARTERS,
                  ]
                : STARTERS
            }
          >
            <AgentInterface.SidebarHeader agentName={<AnythingWordmark mode={mode} />} />
            <AgentInterface.SidebarFooter>
              <AgentInterface.ThemeModeToggle mode={mode} onModeChange={setPreference} />
            </AgentInterface.SidebarFooter>
            <AgentInterface.ThreadHeader>
              <StatusPill />
            </AgentInterface.ThreadHeader>
            <AgentInterface.Welcome
              image={
                <Image
                  src={ANYTHING_LOGO}
                  alt="Anything"
                  width={68}
                  height={68}
                  style={{ borderRadius: 16 }}
                />
              }
              title="One call. Every capability."
              description="650 tools · 16 apps · Superagent & Autonomy-Anything rendered with OpenUI"
              starterVariant="card"
              glowAnimation
            />
          </AgentInterface>
        )}
      </div>
    </ThemeProvider>
  );
}
