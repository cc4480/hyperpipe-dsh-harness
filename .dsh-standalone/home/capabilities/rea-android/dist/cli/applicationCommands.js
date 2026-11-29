import { Cli, z } from "incur";
import { CLI_COMMANDS } from "../cliCommandNames.js";
import { parseCliJsonInput } from "../cliJsonInput.js";
import { logCliCommand } from "../cliLogging.js";
import { projectAnalysisError } from "../domain/analysisErrorProjection.js";
/** Register Android application graph projection as a JSON workflow. */
export const registerApplicationCommands = (cli, logger) => {
    registerJsonCommand({
        cli,
        logger,
        name: CLI_COMMANDS.projectAndroidApplicationGraph,
        description: "Project authenticated APK inventory Evidence into an Android application graph",
        workflow: async (input) => {
            const { projectAndroidApplicationEvidence } = await import("../application/android/AndroidApplicationService.js");
            const result = projectAndroidApplicationEvidence(input);
            return result.ok ? { ok: true, value: result.value.evidence } : result;
        },
    });
};
const registerJsonCommand = ({ cli, logger, name, description, workflow, }) => {
    cli.command(name, {
        description,
        args: z.object({
            inputJson: z.string().describe("Inline workflow JSON or JSON file path"),
        }),
        run: ({ args }) => logCliCommand(logger, name, async () => {
            const input = await parseCliJsonInput(args.inputJson, name);
            if (!input.ok)
                return input.error;
            const result = await workflow(input.value);
            return result.ok ? result.value : projectAnalysisError(result.error);
        }),
    });
};
