import { __esmMin } from "./rolldown-runtime-BRchNfCz.js";

// dist/contracts/catalog/recordedCatalogDigests.js
var RECORDED_CATALOG_DIGEST_PROFILES, RECORDED_DEFAULT_CATALOG_IDENTITY;
function init_recordedCatalogDigests() {
	return (init_recordedCatalogDigests = __esmMin((() => {
		RECORDED_CATALOG_DIGEST_PROFILES = Object.freeze({
			"off": Object.freeze({
				"tools_sha256": "30abc57d2bdfee1a2db144ab797d38915c95b49fa0730a7a0babb936eced4452",
				"prompts_sha256": "60078bd8ef8bd152b51440e7579fba2059beec18fec5148dd0ec10ef013213fe",
				"combined_sha256": "e6ad00a2a38f902276cdf4d7b5c564d88eac86bf7b71202517c5a15861cd5bd1"
			}),
			"compact": Object.freeze({
				"tools_sha256": "dc906f8ba2d41464c4711999dfa67da685ac2db1d7513fde168ccb20b89886c7",
				"prompts_sha256": "60078bd8ef8bd152b51440e7579fba2059beec18fec5148dd0ec10ef013213fe",
				"combined_sha256": "522ec3425fb6558bdd853e8e8a6a0038f8acb22c11a7ec692f8218d2fd377f50"
			})
		});
		RECORDED_DEFAULT_CATALOG_IDENTITY = Object.freeze({
			counts: Object.freeze({
				"cli_commands": 217,
				"mcp_tools": 274,
				"mcp_prompts": 6
			}),
			digests: Object.freeze({
				"tools_sha256": "30abc57d2bdfee1a2db144ab797d38915c95b49fa0730a7a0babb936eced4452",
				"prompts_sha256": "60078bd8ef8bd152b51440e7579fba2059beec18fec5148dd0ec10ef013213fe",
				"combined_sha256": "e6ad00a2a38f902276cdf4d7b5c564d88eac86bf7b71202517c5a15861cd5bd1"
			})
		});
	})))();
}

export { RECORDED_CATALOG_DIGEST_PROFILES, RECORDED_DEFAULT_CATALOG_IDENTITY, init_recordedCatalogDigests };