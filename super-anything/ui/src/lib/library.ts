/**
 * Entry point for `openui generate src/lib/library.ts --spec --out src/generated/spec.json`.
 * Combines @openuidev/intelligent-ui-library with Super-Anything's domain components
 * (CapabilityCard, ToolExecutionCard, AutonomyStatusPanel, SuperagentTicketCard).
 */
import {
  AutonomyStatusPanel,
  CapabilityCard,
  SuperagentTicketCard,
  ToolExecutionCard,
} from "@/components/super-anything";
import {
  componentGroups as baseGroups,
  intelligentComponents,
  promptOptions as basePromptOptions,
} from "@openuidev/intelligent-ui-library";
import { createLibrary, type Library } from "@openuidev/react-lang";

export const componentGroups = [
  ...baseGroups,
  {
    name: "SuperAnything",
    components: [
      "CapabilityCard",
      "ToolExecutionCard",
      "AutonomyStatusPanel",
      "SuperagentTicketCard",
    ],
    notes: [
      "- Use AutonomyStatusPanel whenever displaying autonomy-anything status, observe/armed mode, or goal queue counts.",
      "- Use CapabilityCard when showcasing or comparing Super-Anything apps (rea, alterego, autonomy-anything, superagent, etc.).",
      "- Use ToolExecutionCard to summarize codemode.execute results with status, duration, and raw output.",
      "- Use SuperagentTicketCard to display orchestrator tickets from superagent.",
    ],
  },
];

export const library: Required<Library> = createLibrary({
  root: "Col",
  components: [
    ...intelligentComponents,
    CapabilityCard,
    ToolExecutionCard,
    AutonomyStatusPanel,
    SuperagentTicketCard,
  ],
  componentGroups,
});

export const promptOptions = {
  ...basePromptOptions,
  additionalRules: [
    ...(basePromptOptions.additionalRules ?? []),
    "When the user asks about Super-Anything capabilities, tools, or apps, inspect them with load_capability_skill or codemode_search first, then present results with CapabilityCard, Table, or Grid.",
    "When running tools with codemode_execute, summarize the outcome with ToolExecutionCard and any structured data with Table, Chart, or Card.",
    "When inspecting autonomy-anything or superagent state, render AutonomyStatusPanel and SuperagentTicketCard so the user can interact directly.",
  ],
};
