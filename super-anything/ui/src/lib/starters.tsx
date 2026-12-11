import type { ConversationStarterProps } from "@openuidev/react-ui";
import { Boxes, ListPlus, Search, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

export const ANYTHING_LOGO = "/anything-mark.png";

/**
 * The starter card's icon slot is 16px square and inherits a muted color.
 * A tiny accent badge keeps the four cards visually consistent, and the icon
 * stays decorative because `displayText` is the card's accessible label.
 */
function StarterIcon({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 16,
        height: 16,
        borderRadius: 5,
        background: "var(--sa-signal-dim)",
        color: "var(--sa-accent)",
      }}
    >
      {children}
    </span>
  );
}

// ConversationStarterProps only supports displayText/prompt/icon, so each
// starter is a self-contained card: a short label, a decorative icon, and the
// full prompt that is sent when the card is picked.
export const STARTERS: ConversationStarterProps[] = [
  {
    displayText: "Autonomy & Superagent status",
    prompt:
      "Check the current autonomy_status and superagent bridge state, then render an AutonomyStatusPanel with any active queue or ticket details.",
    icon: (
      <StarterIcon>
        <ShieldCheck size={13} strokeWidth={1.9} />
      </StarterIcon>
    ),
  },
  {
    displayText: "Explore apps & tools",
    prompt:
      "List the Super-Anything capability apps and group them by domain using CapabilityCard and a summary Table.",
    icon: (
      <StarterIcon>
        <Boxes size={13} strokeWidth={1.9} />
      </StarterIcon>
    ),
  },
  {
    displayText: "Search tools by intent",
    prompt:
      "Search the codemode catalog for desktop control and web research tools, describe the top matches, and show how to call them.",
    icon: (
      <StarterIcon>
        <Search size={13} strokeWidth={1.9} />
      </StarterIcon>
    ),
  },
  {
    displayText: "Queue an autonomy goal",
    prompt:
      "Help me add a new goal to the autonomy-anything queue. Start with a Form to ask for the goal title, description, and whether to stay in observe mode.",
    icon: (
      <StarterIcon>
        <ListPlus size={13} strokeWidth={1.9} />
      </StarterIcon>
    ),
  },
];
