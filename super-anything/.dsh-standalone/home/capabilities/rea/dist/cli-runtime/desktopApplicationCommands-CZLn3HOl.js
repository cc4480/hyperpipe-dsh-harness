import { __esmMin, __exportAll } from "./rolldown-runtime-BRchNfCz.js";
import { contractNamed, init_contractCliDescription } from "./contractCliDescription-BJcC7CcM.js";
import { init_contractCommand, registerContractCommand } from "./contractCommand-5d5VkxFw.js";
import { deliverWithService, init_contractCommandRunners } from "./contractCommandRunners-CSqKzCIJ.js";
import { createDesktopApplicationService, init_desktop } from "./desktop-Dcbu93kh.js";
import { DESKTOP_APPLICATION_TOOL_CONTRACTS, init_desktopApplicationToolContracts } from "./desktopApplicationToolContracts-CE-5blKw.js";

// dist/cli/desktopApplicationCommands.js
var desktopApplicationCommands_exports = /* @__PURE__ */ __exportAll({ registerDesktopApplicationCommands: () => registerDesktopApplicationCommands });
var registerDesktopApplicationCommands;
function init_desktopApplicationCommands() {
	return (init_desktopApplicationCommands = __esmMin((() => {
		init_desktop();
		init_desktopApplicationToolContracts();
		init_contractCliDescription();
		init_contractCommand();
		init_contractCommandRunners();
		registerDesktopApplicationCommands = (cli, logger) => {
			registerContractCommand(cli, logger, contractNamed(DESKTOP_APPLICATION_TOOL_CONTRACTS, "inspect_desktop_application"), {
				description: "Identify desktop runtime candidates from bounded directory and header observations",
				positionals: ["path"],
				callerPaths: ["path"],
				evidenceDelivery: true,
				fields: {
					path: { description: "Local installation directory" },
					max_entries: {
						name: "max_entries",
						description: "Maximum directory entries to examine; exhaustion leaves partial coverage"
					},
					max_probe_bytes: {
						name: "max_probe_bytes",
						description: "Maximum total bytes read from selected file ranges"
					}
				}
			}, deliverWithService(createDesktopApplicationService, "rea-artifact-graph"));
		};
	})))();
}

export { desktopApplicationCommands_exports, init_desktopApplicationCommands };