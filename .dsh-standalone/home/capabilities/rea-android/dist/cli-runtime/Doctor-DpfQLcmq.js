import { __esmMin, __exportAll } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisCancelledError, AnalysisError, err, init_analysisErrorBase, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { AnalysisCleanupLease, ArtifactReaderFailure, ArtifactResourceScope, RegularFileCleanupFailure, init_AnalysisCleanupLease, init_ArtifactReader, init_ArtifactResourceScope, init_OwnedRegularFile } from "./ArtifactResourceScope-4VmB4j-R.js";
import { BinaryTargetError, init_configurationErrors } from "./configurationErrors-Bko07jGO.js";
import { clientEvidencePaths, clientOwnershipEvidencePaths, currentClientRegistrationCommand, homeDirectoryFromEnvironment, init_ClientRegistrationIdentity, init_SetupSkill, init_SupportedClients, init_homeDirectory, inspectClientRegistrationCommand, manualRegistrationRemediation, readInstalledSkillIdentity, supportedClients } from "./SetupSkill-CPWEO2Kd.js";
import { PRODUCT_IDENTITY, SDK_IDENTITY, init_canonicalOrdering, init_identity, uniqueSorted } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { compareUnicodeCodePoints, init_unicodeCodePointOrder } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { init_jsonValue, jsonValueSchema } from "./jsonValue-ClwWH_Hr.js";
import { analysisErrorRemediationAction, init_analysisErrorPresentation, init_analysisErrorProjection, projectAnalysisError } from "./jsonLines-BlurkU3b.js";
import { analysisErrorWithCleanupFailure, init_analysisErrorCleanup } from "./analysisErrorCleanup-DPdg_BmF.js";
import { appendCallerPath, init_callerPath } from "./callerPath-DHbDi-k2.js";
import { bindArtifactFileCleanup, init_ArtifactFileOperation } from "./ArtifactFileOperation-wVMaLUwa.js";
import { SUPPORTED_NODE_VERSION_PROSE, blocksProcessStart, init_processStart, init_runtimeVersion, javaScriptRuntime, supportsJavaScriptRuntime } from "./cliOutput-CC-23QNo.js";
import { ProviderCleanupError, init_providerCleanupError } from "./machoLoadCommands-D6Nqd4u1.js";
import { init_snapshotEnvironment, snapshotEnvironment } from "./asarHeaderAdmission-BxlkPIbH.js";
import { LINUX_HOPPER_SETUP_HOSTS, hopperLauncherDiscovery, init_HopperLauncherDiscovery, init_LinuxHopper, init_MacHopperPaths, init_parseConfig, inspectLinuxHopperLauncher, inspectNativeAnalysisConfiguration, linuxSharedLibrariesAvailable, readLinuxDistribution, readMacHopperRenamedLauncherCandidates, supportsReaHost } from "./parseConfig-74Mie3fw.js";
import { ExecFileOutputCancelledError, execFileFailureCapturedOutput, execFileOutput, execFileOutputFailure, init_ExecFileOutput } from "./AbortablePromise-Bg1tBAev.js";
import { init_BinaryTargetResolver, parseBinaryTarget } from "./BinaryTargetResolver-5pgYYFMl.js";
import { CURRENT_ENTRYPOINT_PATH, init_CurrentEntrypointPath } from "./CurrentEntrypointPath-oqPV13M8.js";
import { STARTUP_OWNER_CLOSED, init_SharedStartupAttempt } from "./SharedStartupAttempt-CrC1RYQH.js";
import { DEFAULT_CATALOG_IDENTITY, init_catalogIdentity } from "./catalogIdentity-Bh8xdneJ.js";
import { MCP_STARTUP_POLICY, init_mcpStartupPolicy, mcpProviderDeadlineAllowanceMs, recommendedMcpToolTimeoutMs, recommendedMcpToolTimeoutSeconds } from "./mcpStartupPolicy-19qlPWqx.js";
import { clientConfigurationValuesEqual, clientRegistrationEntry, clientRegistrationEnvironmentDetailsWithBudget, clientRegistrationOwnershipRemediation, clientServerForcedEnabled, clientServerListedDisabled, dshDocument, effectiveClientServer, geminiServerPolicyBlock, init_ClientConfigurationDocument, init_ClientConfigurationFiles, init_ClientRegistration, init_ClientRegistrationEnvironment, init_DshCordisPatch, parseClientRegistration, parseGeminiMcpPolicy, readConfigurationFile, readConfigurationText, readEffectiveClientRegistrationConfiguration, setupPreservesDisabledActivation } from "./ClientRegistration-BalOOqZp.js";
import { constants } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { access, lstat, readFile, realpath, stat } from "node:fs/promises";
import { z } from "zod";
import { stripComments } from "jsonc-parser";

//#region dist/application/homebrew.js
var HOMEBREW_COMMANDS, probeHomebrew, caskDirectoriesSchema, caskConfigSchema, installedCaskAppdir;
function init_homebrew() {
	return (init_homebrew = __esmMin((() => {
		init_callerPath();
		HOMEBREW_COMMANDS = [
			"brew",
			"/opt/homebrew/bin/brew",
			"/usr/local/bin/brew"
		];
		probeHomebrew = async (probe) => {
			for (const command of HOMEBREW_COMMANDS) {
				const result = await probe(command);
				if (result !== undefined) return result;
			}
			return undefined;
		};
		caskDirectoriesSchema = z.object({ appdir: z.string().min(1).optional() }).loose();
		caskConfigSchema = z.object({
			default: caskDirectoriesSchema.optional(),
			env: caskDirectoriesSchema.optional(),
			explicit: caskDirectoriesSchema.optional()
		}).loose();
		installedCaskAppdir = async (caskroom, token, home) => {
			let text;
			try {
				text = await readFile(join(caskroom, token, ".metadata", "config.json"), "utf8");
			} catch (cause) {
				void cause;
				return undefined;
			}
			let parsed;
			try {
				parsed = JSON.parse(text);
			} catch (cause) {
				void cause;
				return undefined;
			}
			const config = caskConfigSchema.safeParse(parsed);
			if (!config.success) return undefined;
			const appdir = config.data.explicit?.appdir ?? config.data.env?.appdir ?? config.data.default?.appdir;
			if (appdir === undefined) return undefined;
			return appdir.startsWith("~/") ? appendCallerPath(home, appdir.slice(2)) : appdir;
		};
	})))();
}

//#endregion
//#region dist/application/GeminiClientSettings.js
var folderTrustSchema, trustRulesSchema, sourceFailure, normalizedPath, workspaceTrusted, readClientPolicyBlock;
function init_GeminiClientSettings() {
	return (init_GeminiClientSettings = __esmMin((() => {
		init_result();
		init_identity();
		init_ClientRegistrationIdentity();
		init_ClientConfigurationDocument();
		init_ClientConfigurationFiles();
		folderTrustSchema = z.object({ security: z.object({ folderTrust: z.object({ enabled: z.boolean().optional() }).passthrough().optional() }).passthrough().optional() }).passthrough();
		trustRulesSchema = z.record(z.string(), z.enum([
			"TRUST_FOLDER",
			"TRUST_PARENT",
			"DO_NOT_TRUST"
		]));
		sourceFailure = (path, cause) => ({
			kind: "malformed",
			path,
			detail: `Gemini settings in ${path} are malformed: ${cause instanceof Error ? cause.message : String(cause)}`
		});
		normalizedPath = async (path, platform) => {
			const physical = await realpath(path).catch(() => path);
			const absolute = resolve(physical).replaceAll("\\", "/");
			return platform === "win32" || platform === "darwin" ? absolute.toLowerCase() : absolute;
		};
		workspaceTrusted = async (settings, sources, resources) => {
			let enabled = true;
			for (const { path, document } of sources) {
				const parsed = folderTrustSchema.safeParse(document.document);
				if (!parsed.success) return err(sourceFailure(path, parsed.error));
				enabled = parsed.data.security?.folderTrust?.enabled ?? enabled;
			}
			if (settings.trustOverride !== undefined) return ok(settings.trustOverride);
			if (!enabled) return ok(true);
			const text = await readConfigurationText(settings.trustedFoldersPath, resources);
			if (!text.ok) return text;
			if (text.value === undefined) return ok(false);
			let rules;
			try {
				rules = trustRulesSchema.parse(JSON.parse(stripComments(text.value)));
			} catch (cause) {
				return err(sourceFailure(settings.trustedFoldersPath, cause));
			}
			const workspace = await normalizedPath(settings.workspaceDirectory, settings.platform);
			let longest = -1;
			let trusted = false;
			for (const [path, level] of Object.entries(rules)) {
				const effective = await normalizedPath(level === "TRUST_PARENT" ? dirname(path) : path, settings.platform);
				if ((workspace === effective || workspace.startsWith(effective.endsWith("/") ? effective : `${effective}/`)) && path.length > longest) {
					longest = path.length;
					trusted = level !== "DO_NOT_TRUST";
				}
			}
			return ok(trusted);
		};
		readClientPolicyBlock = async (client, userDocument, desiredRegistration, resources) => {
			if (client.name !== "gemini_cli" || client.geminiSettings === undefined) return ok(undefined);
			const settings = client.geminiSettings;
			const sources = [];
			const higher = [];
			for (const path of [
				settings.defaultsPath,
				client.configPath,
				settings.systemPath
			]) {
				const parsed = path === client.configPath ? ok(userDocument) : await readConfigurationFile(path, "json", resources);
				if (!parsed.ok) return parsed;
				if (parsed.value !== undefined) sources.push({
					path,
					document: parsed.value
				});
			}
			const workspace = await normalizedPath(settings.workspaceDirectory, settings.platform);
			const home = await normalizedPath(dirname(dirname(client.configPath)), settings.platform);
			if (workspace !== home) {
				const path = resolve(settings.workspaceDirectory, ".gemini", "settings.json");
				const present = await stat(path).then(() => ok(true), (cause) => cause instanceof Error && "code" in cause && cause.code === "ENOENT" ? ok(false) : err({
					kind: "unreadable",
					path,
					detail: `Configuration ${path} could not be read: ${cause instanceof Error ? cause.message : String(cause)}`
				}));
				if (!present.ok) return present;
				const includeWorkspace = present.value ? await workspaceTrusted(settings, sources, resources) : ok(false);
				if (!includeWorkspace.ok) return includeWorkspace;
				if (includeWorkspace.value) {
					const document = await readConfigurationFile(path, "json", resources);
					if (!document.ok) return document;
					if (document.value !== undefined) {
						const source = {
							path,
							document: document.value
						};
						const systemIndex = sources.findIndex((item) => item.path === settings.systemPath);
						sources.splice(systemIndex < 0 ? sources.length : systemIndex, 0, source);
						higher.push(source);
					}
				}
			}
			const system = sources.find(({ path }) => path === settings.systemPath);
			if (system !== undefined) higher.push(system);
			const policies = [];
			for (const { path, document } of sources) {
				try {
					policies.push(parseGeminiMcpPolicy(document));
				} catch (cause) {
					return err(sourceFailure(path, cause));
				}
			}
			const policy = geminiServerPolicyBlock(policies, PRODUCT_IDENTITY.mcpServerKey);
			if (policy !== undefined) return ok(`${policy} Settings sources: ${sources.map(({ path }) => path).join(", ")}.`);
			const override = higher.findLast(({ document }) => Object.hasOwn(document.servers, PRODUCT_IDENTITY.mcpServerKey));
			const desired = desiredRegistration ?? userDocument?.servers[PRODUCT_IDENTITY.mcpServerKey] ?? clientRegistrationEntry("json", currentClientRegistrationCommand(), {});
			if (override !== undefined && !clientConfigurationValuesEqual(override.document.servers[PRODUCT_IDENTITY.mcpServerKey], desired)) return ok(`Gemini mcpServers.${PRODUCT_IDENTITY.mcpServerKey} in ${override.path} overrides the user registration. Review that settings file before rerunning setup; REA does not modify system or workspace settings.`);
			return ok(undefined);
		};
	})))();
}

//#endregion
//#region dist/application/ClientRegistrationStatus.js
var readClientRegistrationStatuses, readClientRegistrationInspections, sharedEnableFlagBinds, sharedDisabledActivationRemediation, ignoresDisabledKey, ignoresEnabledKey, registrationActivation, registrationAligned, remediation, unknownEntryPointRemediation, configuredStatus, timeoutAdvisory, packageVersionRemediation, unavailableStatus, clientEvidencePresent, isMissing;
function init_ClientRegistrationStatus() {
	return (init_ClientRegistrationStatus = __esmMin((() => {
		init_OwnedRegularFile();
		init_GeminiClientSettings();
		init_ClientConfigurationFiles();
		init_ClientConfigurationDocument();
		init_result();
		init_identity();
		init_snapshotEnvironment();
		init_CurrentEntrypointPath();
		init_mcpStartupPolicy();
		init_ClientRegistrationIdentity();
		init_SupportedClients();
		init_unicodeCodePointOrder();
		init_DshCordisPatch();
		init_ClientRegistrationEnvironment();
		init_ClientRegistration();
		readClientRegistrationStatuses = async (home, currentCommandPath = CURRENT_ENTRYPOINT_PATH, options = {}) => (await readClientRegistrationInspections(home, currentCommandPath, options)).map(({ status }) => status);
		readClientRegistrationInspections = async (home, currentCommandPath = CURRENT_ENTRYPOINT_PATH, options = {}) => {
			const inspections = [];
			const record = (status, activation = "unknown", commandIdentity = "unknown") => {
				inspections.push({
					status,
					activation,
					commandIdentity
				});
			};
			for (const client of supportedClients(home, options.platform, options.environment)) {
				const selected = options.selectedClientIds?.includes(client.name) === true;
				if (client.configPathError !== undefined) {
					record({
						client: client.name,
						config_path: client.configPath,
						command: [],
						state: "invalid",
						remediation: client.configPathError
					});
					continue;
				}
				const presence = await clientEvidencePresent(client, {
					selected,
					ownership: options.evidence === "ownership"
				});
				if (!presence.ok) {
					record({
						client: client.name,
						config_path: presence.error.path,
						command: [],
						state: "invalid",
						remediation: presence.error.detail
					});
					continue;
				}
				if (!presence.value) continue;
				const manualRemediation = manualRegistrationRemediation(client.name);
				if (client.format === "unsupported") {
					if (manualRemediation !== undefined) record({
						client: client.name,
						config_path: client.markerPath ?? client.configPath,
						command: [],
						state: "manual",
						remediation: manualRemediation
					});
					continue;
				}
				let selectedConfigPath = client.configPath;
				try {
					const configuration = await readEffectiveClientRegistrationConfiguration(client, options.resources, options.platform);
					if (!configuration.ok) {
						if (options.resources === undefined && configuration.error.cleanupFailure !== undefined) throw configuration.error.cleanupFailure;
						record({
							client: client.name,
							config_path: configuration.error.path,
							command: [],
							state: "invalid",
							remediation: configuration.error.detail
						});
						continue;
					}
					const { document: parsed, configPath } = configuration.value;
					selectedConfigPath = configPath;
					if (parsed === undefined) {
						record(unavailableStatus(client, "missing", configPath));
						continue;
					}
					const policy = await readClientPolicyBlock(client, parsed, undefined, options.resources);
					if (!policy.ok) {
						if (options.resources === undefined && policy.error.cleanupFailure !== undefined) throw policy.error.cleanupFailure;
						record({
							client: client.name,
							config_path: configPath,
							command: [],
							state: "invalid",
							remediation: policy.error.detail
						});
						continue;
					}
					const policyBlock = policy.value;
					const raw = effectiveClientServer(parsed, PRODUCT_IDENTITY.mcpServerKey);
					if (raw === undefined) {
						const editabilityError = parsed.dialect === "dsh" ? dshDocument(parsed.document).editabilityError : undefined;
						if (editabilityError !== undefined) {
							record({
								client: client.name,
								config_path: configPath,
								command: [],
								state: "invalid",
								remediation: editabilityError.message
							});
							continue;
						}
						record(unavailableStatus(client, "missing", configPath));
						continue;
					}
					const effectiveClient = parsed.dialect === "zcode_fallback" ? {
						...client,
						configPath,
						configPaths: [configPath],
						format: "zcode_fallback"
					} : client;
					const parsedRegistration = parseClientRegistration(raw, effectiveClient);
					if (!parsedRegistration.ok) {
						record({
							client: client.name,
							config_path: configPath,
							command: [],
							state: "invalid",
							remediation: `${parsedRegistration.error.message}: ${parsedRegistration.error.settings.map(({ setting, constraint }) => `${setting}: ${constraint}`).join("; ")}`
						});
						continue;
					}
					const registration = parsedRegistration.value;
					const registrationEnvironment = client.name === "kimi" || client.name === "codex" ? await clientRegistrationEnvironmentDetailsWithBudget(parsed, {}, "effective", options.resolveProviderRequestBudget, options.platform) : undefined;
					if (registrationEnvironment !== undefined && !registrationEnvironment.ok) {
						record({
							client: client.name,
							config_path: configPath,
							command: [],
							state: "invalid",
							remediation: registrationEnvironment.error.message
						});
						continue;
					}
					const command = [registration.command, ...registration.args];
					const commandFacts = inspectClientRegistrationCommand(command, currentCommandPath);
					const packageReference = commandFacts.package?.reference;
					const activation = registrationActivation(registration, client, parsed);
					const packageVersion = commandFacts.package?.exactVersion;
					const packageVersionDrift = packageVersion !== undefined && packageVersion !== PRODUCT_IDENTITY.packageVersion;
					const alignment = registrationAligned({
						registration,
						client: effectiveClient,
						command,
						commandFacts,
						platform: options.platform ?? process.platform,
						kimiInputSchemaProfileSelected: registrationEnvironment?.ok === true && snapshotEnvironment(registrationEnvironment.value.values, options.platform).REA_MCP_INPUT_SCHEMA_PROFILE !== undefined
					});
					record(configuredStatus(effectiveClient, command, alignment === "unknown" ? "unknown" : activation === "enabled" && !packageVersionDrift && alignment === "aligned" && (parsed.dialect !== "dsh" || dshDocument(parsed.document).ready) && policyBlock === undefined ? "aligned" : "stale", (parsed.dialect !== "dsh" && commandFacts.identity !== "owned" ? clientRegistrationOwnershipRemediation(commandFacts.identity, [configPath]) : undefined) ?? policyBlock ?? (packageVersionDrift ? packageVersionRemediation(packageReference ?? "", client) : alignment === "unknown" ? unknownEntryPointRemediation() : undefined) ?? (activation === "disabled" && registration.enable === false && setupPreservesDisabledActivation(effectiveClient, effectiveClient.format) ? sharedDisabledActivationRemediation() : undefined), packageReference, registrationEnvironment?.ok === true ? timeoutAdvisory(client, registration, registrationEnvironment.value.timeoutInputs) : undefined), activation, commandFacts.identity);
				} catch (cause) {
					if (options.resources === undefined && cause instanceof RegularFileCleanupFailure) throw cause;
					record(unavailableStatus(client, isMissing(cause) ? "missing" : "invalid", selectedConfigPath));
				}
			}
			return inspections.sort((left, right) => compareUnicodeCodePoints(left.status.client, right.status.client));
		};
		sharedEnableFlagBinds = (registration, client, parsed) => (parsed.dialect === "zcode" || parsed.dialect === "zcode_fallback" || client.sharedRegistration === true) && registration.enable === false;
		sharedDisabledActivationRemediation = () => "This shared registration row carries enable: false, which binds every reader of the shared storage, including ZCode's fallback view. REA preserves that flag, so rea setup will not change this row. Re-enable it with the product that disabled it, or remove enable: false manually, then rerun rea doctor.";
		ignoresDisabledKey = new Set(["codex", "kimi"]);
		ignoresEnabledKey = new Set(["devin"]);
		registrationActivation = (registration, client, parsed) => client.format !== "grok" && !ignoresDisabledKey.has(client.name) && registration.disabled === true || registration.enabled === false && !ignoresEnabledKey.has(client.name) && !clientServerForcedEnabled(parsed, PRODUCT_IDENTITY.mcpServerKey) || sharedEnableFlagBinds(registration, client, parsed) || clientServerListedDisabled(parsed, PRODUCT_IDENTITY.mcpServerKey) ? "disabled" : "enabled";
		registrationAligned = ({ registration, client, command, commandFacts, platform, kimiInputSchemaProfileSelected }) => {
			const { identity } = commandFacts;
			if (identity === "unknown") return "unknown";
			if (identity === "foreign") return "stale";
			if (client.name === "grok_build" && registration.startup_timeout_sec === undefined) return "stale";
			if (client.name === "codex" && (registration.startup_timeout_sec === undefined || registration.tool_timeout_sec === undefined)) return "stale";
			if (client.name === "kimi" && (registration.startupTimeoutMs === undefined || registration.toolTimeoutMs === undefined)) return "stale";
			if (client.name === "kimi" && !kimiInputSchemaProfileSelected) return "stale";
			if (client.format === "dsh" && (registration.serverName !== "rea" || registration.transport !== "stdio")) return "stale";
			if (commandFacts.package !== undefined) return "stale";
			return commandFacts.launch === "runtime_script" ? "aligned" : "stale";
		};
		remediation = (client) => {
			if (client.quitBeforeSetup !== true) return "Run rea setup to refresh this registration, then restart the client.";
			const name = client.displayName ?? client.name;
			return `Quit ${name} fully, run rea setup to refresh this registration, then start ${name} again. A running ${name} can rewrite its configuration from memory and drop the registration.`;
		};
		unknownEntryPointRemediation = () => "The existing registration was retained because its executable identity cannot be verified. Check the registered launcher path, symlink targets and access permissions. Run the installed REA CLI or a supported package runner, then rerun rea doctor; no registration was changed.";
		configuredStatus = (client, command, state, policyRemediation, packageReference, advisory) => state === "aligned" ? {
			client: client.name,
			config_path: client.configPath,
			command,
			...packageReference === undefined ? {} : { package_reference: packageReference },
			state,
			remediation: null,
			...advisory === undefined ? {} : { advisory }
		} : {
			client: client.name,
			config_path: client.configPath,
			command,
			...packageReference === undefined ? {} : { package_reference: packageReference },
			state,
			remediation: policyRemediation ?? remediation(client)
		};
		timeoutAdvisory = (client, registration, timeoutInputs) => {
			const toolTimeout = client.name === "kimi" ? registration.toolTimeoutMs : client.name === "codex" ? registration.tool_timeout_sec : undefined;
			if (toolTimeout === undefined) return undefined;
			const providerAllowance = mcpProviderDeadlineAllowanceMs(timeoutInputs);
			const isKimi = client.name === "kimi";
			const toolTimeoutMs = Number(toolTimeout) * (isKimi ? 1 : 1e3);
			const batchScope = timeoutInputs.ghidraDecompileTimeoutMs !== undefined && (timeoutInputs.analysisProvider === "ghidra" || timeoutInputs.analysisProvider === "auto") ? "The derived Ghidra deadline is a single-decompile estimate. For multi-function workflows such as batch_decompile, decompile_all or trace_native_values, allow startup plus every attempted function's limit and other work; split calls, reduce trace_native_values max_functions, or select a larger client deadline when needed. Explicit caller deadlines remain unchanged." : undefined;
			if (toolTimeoutMs >= providerAllowance) return batchScope;
			const setting = isKimi ? "toolTimeoutMs" : "tool_timeout_sec";
			const currentValue = isKimi ? `${String(toolTimeout)} ms` : `${String(toolTimeout)} seconds`;
			const recommendedValue = isKimi ? `${String(recommendedMcpToolTimeoutMs(timeoutInputs))} ms` : `${String(recommendedMcpToolTimeoutSeconds(timeoutInputs))} seconds`;
			const headroom = isKimi ? `${String(MCP_STARTUP_POLICY.toolOperationHeadroomMs)} ms` : `${String(MCP_STARTUP_POLICY.toolOperationHeadroomMs / 1e3)} seconds`;
			const recommendation = `The configured ${setting} (${currentValue}) is shorter than REA's known provider allowance (${String(providerAllowance)} ms), so provider startup or an upstream request may exceed this client deadline. REA recommends ${setting} = ${recommendedValue} to cover that allowance plus ${headroom} of operation headroom; this additional headroom is a recommendation, not a guarantee for every analysis.`;
			return batchScope === undefined ? recommendation : `${recommendation} ${batchScope}`;
		};
		packageVersionRemediation = (packageReference, client) => `This registration requests ${packageReference}, while the current REA CLI package is ${PRODUCT_IDENTITY.packageVersion}. REA does not resolve package-runner requests during doctor; update the registration with rea setup --client ${client.name}, then restart the client.`;
		unavailableStatus = (client, state, configPath = client.configPath) => ({
			client: client.name,
			config_path: configPath,
			command: [],
			state,
			remediation: remediation(client)
		});
		clientEvidencePresent = async (client, evidence) => {
			if (evidence.selected) return ok(true);
			const discoveryPaths = new Set(client.discoveryPaths ?? []);
			const paths = [...clientEvidencePaths(client), ...evidence.ownership ? clientOwnershipEvidencePaths(client) : []];
			let unavailable;
			for (const path of paths) {
				try {
					await (discoveryPaths.has(path) ? stat(path) : lstat(path));
					return ok(true);
				} catch (cause) {
					if (!isMissing(cause)) unavailable ??= {
						path,
						detail: `Client configuration evidence at ${path} could not be inspected: ${cause instanceof Error ? cause.message : String(cause)}. Check file permissions and rerun rea doctor.`
					};
				}
			}
			return unavailable === undefined ? ok(false) : err(unavailable);
		};
		isMissing = (cause) => cause instanceof Error && "code" in cause && cause.code === "ENOENT";
	})))();
}

//#endregion
//#region dist/domain/macosVersion.js
var macosMajorVersion;
function init_macosVersion() {
	return (init_macosVersion = __esmMin((() => {
		macosMajorVersion = (version) => {
			if (version === undefined) return undefined;
			const match = /^\d+(?:\.\d+)*/u.exec(version);
			if (match?.[0] !== version) return undefined;
			const major = Number(version.split(".")[0]);
			return Number.isSafeInteger(major) ? major : undefined;
		};
	})))();
}

//#endregion
//#region dist/application/DoctorDiagnostics.js
var collectDoctorDiagnostics, doctorHealthy, nodeCheck, hostCheck, findHopper, firstExecutable, hopperCheck, optionalHopperStartupTimeoutCheck, runtimeConfigurationChecks, optionalHopperVersionCheck, optionalHopperDemoCheck, optionalIlspyCheck, optionalTargetCheck, check, providerDoctorChecks, unsupportedHopperRemediation, providerCheckName;
function init_DoctorDiagnostics() {
	return (init_DoctorDiagnostics = __esmMin((() => {
		init_runtimeVersion();
		init_HopperLauncherDiscovery();
		init_macosVersion();
		init_LinuxHopper();
		collectDoctorDiagnostics = async (target, host) => {
			const checks = [nodeCheck(host)];
			checks.push(await hostCheck(host));
			const hopperPath = await findHopper(host);
			checks.push(hopperCheck(host, hopperPath));
			const hopperTimeoutCheck = optionalHopperStartupTimeoutCheck(host);
			if (hopperTimeoutCheck !== undefined) checks.push(hopperTimeoutCheck);
			checks.push(...runtimeConfigurationChecks(host));
			const hopperVersionCheck = await optionalHopperVersionCheck(host, hopperPath);
			if (hopperVersionCheck !== undefined) checks.push(hopperVersionCheck);
			const providerInspections = await host.providerInspections?.();
			if (providerInspections !== undefined) checks.push(...providerInspections.flatMap(providerDoctorChecks));
			const ilspyCheck = await optionalIlspyCheck(host);
			if (ilspyCheck !== undefined) checks.push(ilspyCheck);
			const hopperDemoCheck = await optionalHopperDemoCheck(host, hopperPath);
			if (hopperDemoCheck !== undefined) checks.push(hopperDemoCheck);
			const targetCheck = await optionalTargetCheck(target, host);
			if (targetCheck !== undefined) checks.push(targetCheck);
			return {
				checks,
				...hopperPath === undefined ? {} : { hopperPath },
				...providerInspections === undefined ? {} : { providerInspections }
			};
		};
		doctorHealthy = (checks, providers) => {
			if (providers.providerInspections === undefined) return checks.every(({ ok }) => ok);
			const providerChecks = checks.filter(({ name }) => name.startsWith("hopper") || providers.providerInspections?.some((inspection) => providerCheckName(inspection.id, name)) === true);
			const coreHealthy = checks.filter((candidate) => !providerChecks.includes(candidate)).every(({ ok }) => ok);
			const configuredProvidersHealthy = providerChecks.filter(({ name }) => {
				if (name === "hopper-startup-timeout") return true;
				if (name.startsWith("hopper")) return providers.hopperConfigured;
				return providers.providerInspections?.some((inspection) => inspection.configured && providerCheckName(inspection.id, name));
			}).every(({ ok }) => ok);
			return coreHealthy && configuredProvidersHealthy && (providers.hopperAvailable || providers.providerInspections.some(({ available }) => available));
		};
		nodeCheck = ({ runtime }) => {
			const failure = {
				remediation: `Install ${SUPPORTED_NODE_VERSION_PROSE}.`,
				classification: "missing_dependency"
			};
			if (runtime.id === "node") return {
				...check("node", supportsJavaScriptRuntime(runtime), runtime.version, failure),
				details: {
					runtime: "node",
					version: runtime.version
				}
			};
			return {
				...check("node", supportsJavaScriptRuntime(runtime), `Bun ${runtime.version} (Node.js ${runtime.nodeCompatibilityVersion} compatibility)`, failure),
				details: {
					runtime: "bun",
					version: runtime.version,
					node_compatibility_version: runtime.nodeCompatibilityVersion
				}
			};
		};
		hostCheck = async (host) => {
			const macosVersion = host.platform === "darwin" ? await host.macosVersion() : undefined;
			const linuxDistribution = host.platform === "linux" ? await host.linuxDistribution() : undefined;
			const macosMajor = macosMajorVersion(macosVersion);
			if (host.platform === "darwin" && macosMajor === undefined) return {
				name: "host",
				ok: false,
				classification: "unknown",
				detail: macosVersion === undefined ? "The macOS version could not be determined." : `The macOS version probe returned an unrecognized value: ${JSON.stringify(macosVersion)}.`,
				remediation: "Check /usr/bin/sw_vers -productVersion and rerun doctor."
			};
			const supported = host.platform === "darwin" && macosMajor !== undefined && macosMajor >= 12 || host.platform === "linux" && supportsReaHost(linuxDistribution) || host.platform === "win32" && host.architecture === "x64";
			const detail = macosVersion ?? (linuxDistribution === undefined ? `${host.platform} ${host.architecture}` : `${linuxDistribution.id} ${linuxDistribution.versionId ?? "unknown"}`);
			return check("host", supported, detail, {
				remediation: `REA supports macOS 12+, Linux distributions with a recognized apt, dnf, or pacman package family, and the experimental Windows x64 Ghidra P0 boundary; automated Hopper setup on Linux additionally requires ${LINUX_HOPPER_SETUP_HOSTS}.`,
				classification: "unsupported_host"
			});
		};
		findHopper = async (host) => {
			if (host.configuredHopperPath !== undefined) return firstExecutable(host, [host.configuredHopperPath]);
			const discovery = hopperLauncherDiscovery(host.platform, host.homeDirectory);
			const fixed = await firstExecutable(host, discovery.candidates);
			if (fixed !== undefined || !discovery.probesMacApplicationBundles) return fixed;
			const renamed = await firstExecutable(host, await host.manualHopperPaths());
			if (renamed !== undefined) return renamed;
			const brewCandidate = await host.brewHopperPath();
			return firstExecutable(host, brewCandidate === undefined ? [] : [brewCandidate]);
		};
		firstExecutable = async (host, candidates) => {
			for (const candidate of new Set(candidates)) if (await host.executable(candidate)) return candidate;
			return undefined;
		};
		hopperCheck = (host, hopperPath) => check("hopper", hopperPath !== undefined, hopperPath ?? host.configuredHopperPath, {
			remediation: host.configuredHopperPath === undefined ? "Run rea setup to install Hopper, or set HOPPER_LAUNCHER_PATH." : "Unset or update HOPPER_LAUNCHER_PATH to an executable Hopper launcher.",
			classification: host.configuredHopperPath === undefined ? "missing_analysis_engine" : "config_drift"
		});
		optionalHopperStartupTimeoutCheck = (host) => {
			const parsed = host.nativeConfiguration?.configuredHopperStartupTimeout;
			if (parsed === undefined) return undefined;
			return check("hopper-startup-timeout", parsed.ok, parsed.ok ? `REA_HOPPER_STARTUP_TIMEOUT_MS=${String(parsed.value)}` : `REA_HOPPER_STARTUP_TIMEOUT_MS: ${parsed.error.settings.map(({ constraint }) => constraint).join("; ")}`, {
				classification: "config_drift",
				remediation: "Unset REA_HOPPER_STARTUP_TIMEOUT_MS to use the default, or set it to a positive decimal integer from 1 to 2147483647 milliseconds."
			});
		};
		runtimeConfigurationChecks = (host) => {
			const issues = host.nativeConfiguration?.issues;
			if (issues === undefined || issues.length === 0) return [];
			const grouped = [];
			for (const issue of issues) {
				if (issue.setting === "REA_HOPPER_STARTUP_TIMEOUT_MS") continue;
				const existing = grouped.find((item) => item.setting === issue.setting);
				if (existing === undefined) grouped.push({
					setting: issue.setting,
					constraints: [issue.constraint]
				});
				else existing.constraints.push(issue.constraint);
			}
			return grouped.map(({ setting, constraints }) => ({
				...check(`runtime-configuration:${setting}`, false, constraints.map((constraint) => constraint.includes(setting) ? constraint.replace(/\.$/u, "") : `${setting}: ${constraint}`).join("; "), {
					classification: "config_drift",
					remediation: `Correct ${setting} in the environment that starts REA (your shell or the MCP client's registration), then rerun.`
				}),
				details: { setting }
			}));
		};
		optionalHopperVersionCheck = async (host, hopperPath) => {
			if (host.platform !== "linux" || hopperPath === undefined) return undefined;
			const inspected = await host.inspectLinuxHopper(hopperPath);
			const buildCheck = check("hopper-version", inspected.ok, hopperPath, {
				remediation: unsupportedHopperRemediation(host.configuredHopperPath === hopperPath),
				classification: !inspected.ok && [
					"release_metadata",
					"download",
					"verification_unavailable",
					"cancelled",
					"cleanup_failed"
				].includes(inspected.error.reason) ? "unknown" : "config_drift"
			});
			return {
				...buildCheck,
				details: inspected.ok ? {
					reported_release_version: inspected.value.version,
					launcher_sha256: inspected.value.sha256,
					primary_fingerprint: inspected.value.primaryFingerprint,
					source: inspected.value.source
				} : {
					reason: inspected.error.reason,
					message: inspected.error.message
				}
			};
		};
		optionalHopperDemoCheck = async (host, hopperPath) => host.platform !== "linux" || hopperPath === undefined ? undefined : host.linuxDemoRuntimeCheck();
		optionalIlspyCheck = async (host) => {
			if (host.configuredIlspyCmdPath === undefined) return undefined;
			const version = await host.ilspyCmdVersion?.(host.configuredIlspyCmdPath);
			return check("ilspycmd", version !== undefined, version === undefined ? host.configuredIlspyCmdPath : `${host.configuredIlspyCmdPath} (${version})`, {
				remediation: "Unset REA_ILSPY_CMD_PATH or point it at a runnable ilspycmd executable.",
				classification: "config_drift"
			});
		};
		optionalTargetCheck = async (target, host) => target === undefined ? undefined : host.inspectTarget !== undefined ? host.inspectTarget(target) : check("target", await host.validTarget(target), target, {
			remediation: "Supply a readable local app or program path.",
			classification: "config_drift"
		});
		check = (name, ok, detail, failure) => ({
			name,
			ok,
			classification: ok ? "healthy" : failure.classification,
			...detail === undefined ? {} : { detail },
			...ok ? {} : { remediation: failure.remediation }
		});
		providerDoctorChecks = (inspection) => inspection.checks.map((candidate) => ({
			name: candidate.name === "configuration" ? inspection.id : `${inspection.id}-${candidate.name}`,
			ok: candidate.ok,
			classification: candidate.ok ? "healthy" : candidate.classification,
			detail: candidate.detail,
			...candidate.remediation === null ? {} : { remediation: candidate.remediation },
			...candidate.details === undefined ? {} : { details: candidate.details }
		}));
		unsupportedHopperRemediation = (configured) => configured ? "Check HOPPER_LAUNCHER_PATH and its publisher verification evidence. Run rea setup to install and retain an authenticated official Hopper package for offline use." : "Run rea setup to install and retain an authenticated official Hopper package for offline use.";
		providerCheckName = (providerId, name) => name === providerId || name.startsWith(`${providerId}-`);
	})))();
}

//#endregion
//#region dist/application/DoctorScope.js
var normalizeDoctorScope, scopeDoctorChecks, isProviderCheck, selectedProviderChecksFor, selectedRegistrationCheck, registrationCheck$1, selectedSkillCheck, doctorProviderCheckName;
function init_DoctorScope() {
	return (init_DoctorScope = __esmMin((() => {
		init_canonicalOrdering();
		init_processStart();
		init_SupportedClients();
		normalizeDoctorScope = (requested, target) => ({
			mode: requested === undefined ? "audit-wide" : "explicit",
			clients: uniqueSorted(requested?.clients ?? []),
			...requested?.skillClients === undefined ? {} : { skill_clients: uniqueSorted(requested.skillClients) },
			providers: uniqueSorted(requested?.providers ?? []),
			skill: requested?.skill === true,
			target: target ?? null
		});
		scopeDoctorChecks = (input) => {
			const providerChecks = input.checks.filter((candidate) => isProviderCheck(candidate.name, input.providers.providerInspections));
			const coreChecks = input.checks.filter(({ name }) => name === "node" || input.scope.target !== null && name === "target");
			const clientChecks = input.scope.clients.map((client) => selectedRegistrationCheck(client, input.registrations.find((candidate) => candidate.client === client)));
			const skillChecks = input.scope.skill ? [selectedSkillCheck(input.skillState, input.checks)] : [];
			const selectedProviderChecks = input.scope.providers.flatMap((providerId) => selectedProviderChecksFor(providerId, providerChecks, input.providers));
			const hopperHostChecks = input.scope.providers.includes("hopper") ? input.checks.filter(({ name }) => name === "host") : [];
			const blocksMcpStartup = (check) => check.name.startsWith("runtime-configuration:") || check.name === "hopper-startup-timeout";
			const blocksProcess = (check) => {
				const setting = check.details?.setting;
				return check.name.startsWith("runtime-configuration:") && typeof setting === "string" && blocksProcessStart(setting);
			};
			const exercisesMcpStartup = input.scope.clients.length > 0 || input.scope.providers.length > 0;
			const startupChecks = (exercisesMcpStartup ? input.checks.filter(blocksMcpStartup) : input.checks.filter(blocksProcess)).filter((check) => check.name !== "hopper-startup-timeout" || !input.scope.providers.includes("hopper"));
			const scopeChecks = [
				...coreChecks,
				...startupChecks,
				...hopperHostChecks,
				...selectedProviderChecks,
				...clientChecks,
				...skillChecks
			];
			const selectedNames = new Set(scopeChecks.map(({ name }) => name));
			return {
				healthy: coreChecks.every(({ ok }) => ok) && startupChecks.every(({ ok }) => ok) && hopperHostChecks.every(({ ok }) => ok) && clientChecks.every(({ ok }) => ok) && skillChecks.every(({ ok }) => ok) && selectedProviderChecks.every(({ ok }) => ok),
				scopeChecks,
				informationalChecks: input.checks.filter(({ name }) => !selectedNames.has(name))
			};
		};
		isProviderCheck = (name, inspections) => name.startsWith("hopper") || inspections?.some(({ id }) => doctorProviderCheckName(id, name)) === true;
		selectedProviderChecksFor = (providerId, checks, providers) => {
			const selected = checks.filter(({ name }) => providerId === "hopper" ? name.startsWith("hopper") : doctorProviderCheckName(providerId, name));
			const available = providerId === "hopper" ? providers.hopperAvailable : providers.providerInspections?.find(({ id }) => id === providerId)?.available === true;
			if (available && selected.every(({ ok }) => ok)) return selected;
			if (selected.some(({ ok }) => !ok)) return selected;
			return [...selected, {
				name: `provider:${providerId}`,
				ok: false,
				classification: "missing_analysis_engine",
				detail: `Requested provider ${providerId} is unavailable.`,
				remediation: `Configure the ${providerId} provider, then rerun rea doctor.`
			}];
		};
		selectedRegistrationCheck = (client, status) => {
			const manual = manualRegistrationRemediation(client);
			if (status === undefined && manual !== undefined) return {
				name: `registration:${client}`,
				ok: false,
				classification: "config_drift",
				detail: `${client} is not registered through a local configuration file.`,
				remediation: manual
			};
			return status === undefined ? {
				name: `registration:${client}`,
				ok: false,
				classification: "config_drift",
				detail: `Requested client ${client} was not detected.`,
				remediation: `Install or select ${client}, then run rea setup --client ${client}.`
			} : status.state === "aligned" ? {
				name: `registration:${client}`,
				ok: true,
				classification: "healthy",
				detail: status.config_path
			} : registrationCheck$1(status);
		};
		registrationCheck$1 = (status) => ({
			name: `registration:${status.client}`,
			ok: false,
			classification: status.state === "unknown" ? "unknown" : "config_drift",
			detail: status.config_path,
			remediation: status.remediation
		});
		selectedSkillCheck = (state, checks) => checks.find(({ name }) => name === "skill:identity") ?? {
			name: "skill:identity",
			ok: state === "aligned",
			classification: state === "aligned" ? "healthy" : state === "unknown" ? "unknown" : "config_drift",
			...state === "aligned" ? { detail: "Installed REA skill identity is aligned." } : { remediation: state === "unmanaged" ? "Use regular skill directories, or run rea setup with --skill=false to configure the client without installing the skill." : state === "unknown" ? "Verify access to the reported skill files before retrying." : "Run rea setup to update the installed REA skill." }
		};
		doctorProviderCheckName = (providerId, name) => name === providerId || name.startsWith(`${providerId}-`);
	})))();
}

//#endregion
//#region dist/application/Doctor.js
var Doctor_exports = /* @__PURE__ */ __exportAll({
	runDoctor: () => runDoctor,
	runDoctorOwned: () => runDoctorOwned,
	systemDoctorHost: () => systemDoctorHost
});
var runDoctor, runDoctorOwned, inspectDoctor, registrationAdvisoryChecks, closeDoctorHost, doctorReportWithCleanup, collectDoctorIdentity, skillIdentityAligned, skillIdentityState, skillIdentityRemediation, skillIdentityCheck, registrationCheck, installationState, systemDoctorHost, readMacosVersion, executableAvailable, uncomposedLinuxDemoRuntimeCheck, uniqueLines, firstIlspyVersionLine;
function init_Doctor() {
	return (init_Doctor = __esmMin((() => {
		init_analysisErrorProjection();
		init_analysisErrorBase();
		init_analysisErrorCore();
		init_providerCleanupError();
		init_analysisErrorCleanup();
		init_ArtifactFileOperation();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		init_SharedStartupAttempt();
		init_ArtifactResourceScope();
		init_parseConfig();
		init_homeDirectory();
		init_snapshotEnvironment();
		init_callerPath();
		init_analysisErrorPresentation();
		init_configurationErrors();
		init_BinaryTargetResolver();
		init_ExecFileOutput();
		init_jsonValue();
		init_runtimeVersion();
		init_homebrew();
		init_MacHopperPaths();
		init_LinuxHopper();
		init_SetupSkill();
		init_catalogIdentity();
		init_identity();
		init_ClientRegistrationStatus();
		init_DoctorDiagnostics();
		init_DoctorScope();
		runDoctor = async (target, selectedHost, requestedScope) => selectedHost === undefined ? runDoctorOwned(target, systemDoctorHost(), requestedScope) : inspectDoctor(target, selectedHost, requestedScope);
		runDoctorOwned = async (target, host, requestedScope) => {
			let report;
			try {
				report = await inspectDoctor(target, host, requestedScope);
			} catch (cause) {
				const cleanup = await closeDoctorHost(host);
				if (cleanup !== undefined && cause instanceof AnalysisError) {
					const cleanupError = typeof cleanup === "string" ? new ProviderCleanupError("rea", [], { reason: cleanup }, { operation: "doctor" }) : cleanup;
					throw analysisErrorWithCleanupFailure(cause, cleanupError, "doctor").bindCleanupDependencies([cause, cleanupError]);
				}
				if (cleanup !== undefined) throw new AggregateError([cause, typeof cleanup === "string" ? new Error(cleanup) : cleanup], "Doctor failed and its resource cleanup remains incomplete.", { cause });
				throw cause;
			}
			const cleanup = await closeDoctorHost(host);
			if (cleanup === undefined && report.healthy && host.signal?.aborted) throw new AnalysisCancelledError("doctor", {
				cause: host.signal.reason,
				diagnostics: { doctor_report: jsonValueSchema.parse(report) }
			});
			return cleanup === undefined ? report : doctorReportWithCleanup(report, cleanup);
		};
		inspectDoctor = async (target, host, requestedScope) => {
			if (host.signal?.aborted) throw new AnalysisCancelledError("doctor", { cause: host.signal.reason });
			const scope = normalizeDoctorScope(requestedScope, target);
			const { checks: diagnosticChecks, hopperPath, providerInspections } = await collectDoctorDiagnostics(target, host);
			const identity = await collectDoctorIdentity(host, scope);
			const checks = [
				...diagnosticChecks,
				...identity.checks,
				...registrationAdvisoryChecks(identity.value.registrations)
			];
			const providers = {
				hopperAvailable: hopperPath !== undefined && checks.filter(({ name }) => name.startsWith("hopper")).every(({ ok }) => ok),
				hopperConfigured: host.configuredHopperPath !== undefined,
				providerInspections
			};
			const environmentHealthy = doctorHealthy(checks, providers);
			const scoped = scopeDoctorChecks({
				checks,
				registrations: identity.value.registrations,
				skillState: identity.value.skill.state,
				providers,
				scope
			});
			return {
				healthy: scope.mode === "audit-wide" ? environmentHealthy : scoped.healthy,
				environment_healthy: environmentHealthy,
				scope,
				scope_checks: scope.mode === "audit-wide" ? checks : scoped.scopeChecks,
				informational_checks: scope.mode === "audit-wide" ? [] : scoped.informationalChecks,
				...hopperPath === undefined ? {} : { hopperPath },
				...providerInspections === undefined ? {} : { providerInspections },
				checks,
				identity: identity.value
			};
		};
		registrationAdvisoryChecks = (registrations) => registrations.flatMap(({ client, advisory }) => advisory === undefined ? [] : [{
			name: `registration_timeout:${client}`,
			ok: true,
			classification: "healthy",
			detail: advisory
		}]);
		closeDoctorHost = async (host) => {
			try {
				return await host.close?.();
			} catch (cause) {
				if (cause instanceof AnalysisError) return cause;
				return `Doctor host cleanup failed: ${cause instanceof Error ? cause.message : String(cause)}`;
			}
		};
		doctorReportWithCleanup = (report, cleanup) => {
			const check = {
				name: "doctor-resource-cleanup",
				ok: false,
				classification: "config_drift",
				detail: typeof cleanup === "string" ? cleanup : `${cleanup.message} ${cleanup.cleanupResources.join(", ")}`,
				...typeof cleanup === "string" ? {} : { details: { cleanup_failure: projectAnalysisError(cleanup) } },
				remediation: "Resolve the reported cleanup failure, then rerun rea doctor."
			};
			return {
				...report,
				healthy: false,
				environment_healthy: false,
				checks: [...report.checks, check],
				scope_checks: [...report.scope_checks, check]
			};
		};
		collectDoctorIdentity = async (host, scope) => {
			const installationPaths = await host.installationPaths?.() ?? [];
			const registrations = await host.clientRegistrations?.(scope.clients) ?? [];
			const skillClientIds = scope.skill_clients ?? (scope.clients.length > 0 ? scope.clients : undefined);
			const installedSkillIdentity = await host.installedSkillIdentity?.(skillClientIds);
			const skillAligned = skillIdentityAligned(installedSkillIdentity);
			return {
				checks: [...skillAligned ? [] : [skillIdentityCheck(installedSkillIdentity)], ...registrations.filter((registration) => registration.state !== "aligned" && registration.state !== "manual").map(registrationCheck)],
				value: {
					cli_package_version: PRODUCT_IDENTITY.packageVersion,
					expected_skill_version: PRODUCT_IDENTITY.skillVersion,
					sdk: SDK_IDENTITY,
					catalog: {
						counts: DEFAULT_CATALOG_IDENTITY.counts,
						digests: DEFAULT_CATALOG_IDENTITY.digests
					},
					live_server: {
						state: "unknown",
						remediation: "Call binary_session in the active client to inspect the running server identity; a registration whose saved scope omits the session family cannot report it, so include session through rea setup --tool-families and restart first."
					},
					installations: {
						paths: installationPaths,
						state: installationState(installationPaths)
					},
					skill: {
						installed_version: installedSkillIdentity?.version ?? null,
						installed_tool_count: installedSkillIdentity?.toolCount ?? null,
						state: skillIdentityState(installedSkillIdentity),
						...installedSkillIdentity?.issues === undefined ? {} : { issues: installedSkillIdentity.issues },
						remediation: skillAligned ? null : skillIdentityRemediation(installedSkillIdentity)
					},
					registrations
				}
			};
		};
		skillIdentityAligned = (identity) => identity?.version === PRODUCT_IDENTITY.skillVersion && identity.toolCount === DEFAULT_CATALOG_IDENTITY.counts.mcp_tools && identity.canonical;
		skillIdentityState = (identity) => {
			if (identity?.issues?.some(({ kind }) => kind === "unreadable" || kind === "unresolved")) return "unknown";
			if (identity?.issues?.some(({ kind }) => kind === "symbolic_link" || kind === "not_directory")) return "unmanaged";
			if (identity?.issues?.some(({ kind }) => kind === "stale")) return "stale";
			if (identity?.issues?.some(({ kind }) => kind === "missing")) return "missing";
			return identity === undefined ? "missing" : skillIdentityAligned(identity) ? "aligned" : "stale";
		};
		skillIdentityRemediation = (identity) => {
			const issues = identity?.issues;
			if (issues !== undefined && issues.length > 0) return issues.map(({ path, detail, kind, client }) => {
				const repair = kind === "stale" || kind === "missing" ? `Run rea setup --skill-client ${client ?? "shared"} --skill to repair this copy.` : "Repair the selected path/profile before rerunning setup, or use --skill=false to configure clients without installing the skill.";
				return `${detail} (${path}). ${repair}`;
			}).join(" ");
			return "Run rea setup to update the installed REA skill.";
		};
		skillIdentityCheck = (identity) => {
			const issues = identity?.issues;
			return {
				name: "skill:identity",
				ok: false,
				classification: skillIdentityState(identity) === "unknown" ? "unknown" : "config_drift",
				detail: issues !== undefined && issues.length > 0 ? `Selected skill identity is ${skillIdentityState(identity)}: ${issues.map(({ path }) => path).join(", ")}.` : identity === undefined ? "Installed REA skill identity is missing." : "Installed REA skill identity is stale.",
				remediation: skillIdentityRemediation(identity)
			};
		};
		registrationCheck = (registration) => ({
			name: `registration:${registration.client}`,
			ok: false,
			classification: registration.state === "unknown" ? "unknown" : "config_drift",
			detail: registration.config_path,
			remediation: registration.remediation
		});
		installationState = (paths) => paths.length === 0 ? "unknown" : paths.length === 1 ? "single" : "multiple";
		systemDoctorHost = (options = {}) => {
			const resources = new ArtifactResourceScope();
			const controller = new AbortController();
			const inspectionSignal = options.signal === undefined ? controller.signal : AbortSignal.any([options.signal, controller.signal]);
			const platform = options.platform ?? process.platform;
			const architecture = options.architecture ?? process.arch;
			const environment = options.environment ?? process.env;
			const nativeConfiguration = inspectNativeAnalysisConfiguration(snapshotEnvironment(environment, platform));
			const execute = options.execFileOutput ?? execFileOutput;
			const hostExecFileOutput = (command, args, input) => resources.run(async () => {
				try {
					const output = await execute(command, args, {
						...input,
						timeout: 1e4,
						maxBuffer: 64 * 1024,
						stopSignal: "SIGTERM",
						signal: inspectionSignal
					});
					if (inspectionSignal.aborted) throw new AnalysisCancelledError("doctor", {
						cause: inspectionSignal.reason,
						capturedOutput: {
							stdout: output.stdout,
							stderr: output.stderr,
							stdout_bytes: output.stdoutBytes,
							stderr_bytes: output.stderrBytes,
							exit_code: 0,
							signal: null,
							truncated: false
						}
					});
					return output;
				} catch (cause) {
					if (cause instanceof ExecFileOutputCancelledError) {
						const output = execFileOutputFailure(cause);
						throw new AnalysisCancelledError("doctor", {
							cause: cause.cause,
							...output === undefined ? {} : { capturedOutput: execFileFailureCapturedOutput(output) }
						});
					}
					throw cause;
				}
			});
			const homeDirectory = homeDirectoryFromEnvironment(environment, platform);
			const commandEnvironment = { env: environment };
			const resourceScope = {
				retain: (owner, resource) => resources.retain({
					kind: "lease",
					resource,
					lease: AnalysisCleanupLease.forCloseOwner(owner, resource)
				}),
				run: (operation) => resources.run(operation)
			};
			const resolveProviderRequestBudget = options.resolveProviderRequestBudget === undefined ? undefined : (provider, environment) => options.resolveProviderRequestBudget(provider, environment, resourceScope, inspectionSignal);
			return {
				...options.signal === undefined ? {} : { signal: options.signal },
				platform,
				architecture,
				runtime: javaScriptRuntime(process.versions),
				homeDirectory,
				...environment.HOPPER_LAUNCHER_PATH === undefined ? {} : { configuredHopperPath: environment.HOPPER_LAUNCHER_PATH },
				nativeConfiguration,
				...environment.REA_ILSPY_CMD_PATH === undefined ? {} : { configuredIlspyCmdPath: environment.REA_ILSPY_CMD_PATH },
				macosVersion: () => readMacosVersion(hostExecFileOutput, commandEnvironment),
				linuxDistribution: () => readLinuxDistribution(architecture),
				async validTarget(path) {
					return (await parseBinaryTarget(path, {
						cwd: process.cwd(),
						hostArchitecture: architecture
					})).ok;
				},
				async inspectTarget(path) {
					const result = await parseBinaryTarget(path, {
						cwd: process.cwd(),
						hostArchitecture: architecture
					});
					if (result.ok) return {
						name: "target",
						ok: true,
						classification: "healthy",
						detail: path
					};
					const error = result.error;
					const targetError = error instanceof BinaryTargetError ? error : undefined;
					return {
						name: "target",
						ok: false,
						classification: targetError?.constraint !== undefined ? "unsupported_target" : "config_drift",
						detail: path,
						details: {
							reason: targetError?.reason ?? error.message,
							...targetError?.constraint === undefined ? {} : { constraint: targetError.constraint }
						},
						remediation: analysisErrorRemediationAction(error)
					};
				},
				executable: (path) => executableAvailable(path, platform, hostExecFileOutput, commandEnvironment),
				linuxDemoRuntimeCheck: () => options.linuxDemoRuntimeCheck === undefined ? uncomposedLinuxDemoRuntimeCheck() : options.linuxDemoRuntimeCheck(resourceScope, inspectionSignal),
				inspectLinuxHopper: (path) => inspectLinuxHopperLauncher(path, environment),
				async brewHopperPath() {
					return probeHomebrew(async (command) => {
						let caskroom;
						try {
							caskroom = (await hostExecFileOutput(command, ["--caskroom"], commandEnvironment)).stdout.trim();
						} catch (cause) {
							if (cause instanceof AnalysisCancelledError) throw cause;
							void cause;
							return undefined;
						}
						const appdir = await installedCaskAppdir(caskroom, "hopper-disassembler", homeDirectory);
						return appdir === undefined ? undefined : appendCallerPath(appdir, "Hopper Disassembler.app/Contents/MacOS/hopper");
					});
				},
				manualHopperPaths: () => readMacHopperRenamedLauncherCandidates(homeDirectory),
				...options.providerInspections === undefined ? {} : { providerInspections: () => resources.run(() => options.providerInspections(resourceScope, inspectionSignal)) },
				...resolveProviderRequestBudget === undefined ? {} : { resolveProviderRequestBudget },
				async ilspyCmdVersion(path) {
					try {
						await access(path, constants.X_OK);
						return firstIlspyVersionLine((await hostExecFileOutput(path, ["--version"], commandEnvironment)).stdout);
					} catch (cause) {
						if (cause instanceof AnalysisCancelledError) throw cause;
						void cause;
						return undefined;
					}
				},
				async installationPaths() {
					try {
						const command = platform === "win32" ? "where" : "which";
						const arguments_ = platform === "win32" ? ["rea"] : ["-a", "rea"];
						return uniqueLines((await hostExecFileOutput(command, arguments_, commandEnvironment)).stdout);
					} catch (cause) {
						if (cause instanceof AnalysisCancelledError) throw cause;
						void cause;
						return [];
					}
				},
				installedSkillIdentity: (clientIds) => readInstalledSkillIdentity(homeDirectory, clientIds, environment, platform, resources),
				close: async () => {
					controller.abort(STARTUP_OWNER_CLOSED);
					try {
						await resources.close();
						return undefined;
					} catch (cause) {
						const observation = ArtifactReaderFailure.cleanupObservation(cause, "doctor resources");
						const failure = new ProviderCleanupError("rea", observation.resources, { reason: observation.reason }, {
							cause,
							operation: "doctor"
						});
						bindArtifactFileCleanup(cause, failure);
						throw failure;
					}
				},
				clientRegistrations: (selectedClientIds) => readClientRegistrationStatuses(homeDirectory, undefined, {
					platform,
					environment,
					resources,
					...selectedClientIds === undefined ? {} : { selectedClientIds },
					...resolveProviderRequestBudget === undefined ? {} : { resolveProviderRequestBudget }
				})
			};
		};
		readMacosVersion = async (run, options) => {
			try {
				return (await run("/usr/bin/sw_vers", ["-productVersion"], options)).stdout.trim();
			} catch (cause) {
				if (cause instanceof AnalysisCancelledError) throw cause;
				void cause;
				return undefined;
			}
		};
		executableAvailable = async (path, platform, run, options) => {
			try {
				await access(path, constants.X_OK);
				if (!(await stat(path)).isFile()) return false;
				if (platform !== "linux") return true;
				const linked = await run("ldd", [path], options);
				return linuxSharedLibrariesAvailable(`${linked.stdout}\n${linked.stderr}`);
			} catch (cause) {
				if (cause instanceof AnalysisCancelledError) throw cause;
				void cause;
				return false;
			}
		};
		uncomposedLinuxDemoRuntimeCheck = () => Promise.resolve({
			name: "hopper-demo-runtime",
			ok: false,
			classification: "config_drift",
			detail: "Linux Hopper private-display diagnostics were not composed",
			remediation: "Run rea doctor through the production CLI adapter."
		});
		uniqueLines = (value) => [...new Set(value.split(/\r?\n/u).map((line) => line.trim()).filter((line) => line.length > 0))];
		firstIlspyVersionLine = (value) => uniqueLines(value).find((line) => line.startsWith("ilspycmd:"));
	})))();
}

//#endregion
export { Doctor_exports, init_Doctor, init_GeminiClientSettings, init_macosVersion, macosMajorVersion, readClientPolicyBlock, runDoctor, systemDoctorHost };