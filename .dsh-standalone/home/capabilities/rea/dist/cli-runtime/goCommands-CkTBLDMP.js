import { __esmMin, __exportAll } from "./rolldown-runtime-BRchNfCz.js";
import { contractNamed, init_contractCliDescription } from "./contractCliDescription-BJcC7CcM.js";
import { init_contractCommand, registerContractCommand } from "./contractCommand-5d5VkxFw.js";
import { deliverWithService, init_contractCommandRunners } from "./contractCommandRunners-CSqKzCIJ.js";
import { UNIVERSAL_SLICE_ARCHITECTURE_HELP, init_universalSliceOption } from "./universalSliceOption-DeHliOzb.js";
import { createGoBinaryService, init_go } from "./go-CnFbx7V_.js";
import { GO_TOOL_CONTRACTS, init_goToolContracts } from "./goToolContracts-D0qY4ux2.js";

// dist/cli/goCommands.js
var goCommands_exports = /* @__PURE__ */ __exportAll({ registerGoCommands: () => registerGoCommands });
var registerGoCommands;
function init_goCommands() {
	return (init_goCommands = __esmMin((() => {
		init_go();
		init_goToolContracts();
		init_contractCliDescription();
		init_contractCommand();
		init_contractCommandRunners();
		init_universalSliceOption();
		registerGoCommands = (cli, logger) => {
			const contract = contractNamed(GO_TOOL_CONTRACTS, "inspect_go_binary");
			registerContractCommand(cli, logger, contract, {
				description: "Inspect embedded Go compiler, modules, build settings and optional static (ptr, len) string literals without target execution",
				positionals: ["path"],
				callerPaths: ["path"],
				evidenceDelivery: true,
				fields: {
					path: { description: "Local ELF, PE, thin Mach-O or universal Mach-O image" },
					architecture: { description: UNIVERSAL_SLICE_ARCHITECTURE_HELP },
					include_string_literals: { description: "Also recover bounded inferred Go UTF-8 string literals from static (ptr, len) headers" }
				}
			}, deliverWithService(createGoBinaryService, "go-build-info"));
		};
	})))();
}

export { goCommands_exports, init_goCommands };