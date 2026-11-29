import { __esmMin } from "./rolldown-runtime-BRchNfCz.js";
import { TOOL_FAMILY_IDS, init_toolFamilyIds } from "./toolFamilyIds-DHksvxFV.js";

// dist/cli/cliCommandRegistration.js
var plain, cliRegistrar, cliRegistrarWithEnvironment, withAnalysis;
function init_cliCommandRegistration() {
	return (init_cliCommandRegistration = __esmMin((() => {
		plain = (load, register) => ({
			analysis: false,
			load,
			register
		});
		cliRegistrar = (load, name) => plain(load, (module, context) => module[name](context.cli, context.logger));
		cliRegistrarWithEnvironment = (load, name) => plain(load, (module, context) => module[name](context.cli, context.logger, context.environment));
		withAnalysis = (load, register) => ({
			analysis: true,
			load,
			register
		});
	})))();
}

// dist/cli/cliCommandRegistrations.js
var CLI_COMMAND_REGISTRATIONS, CLI_FAMILY_REGISTRATIONS, CLI_REGISTRATION_ORDER;
function init_cliCommandRegistrations() {
	return (init_cliCommandRegistrations = __esmMin((() => {
		init_toolFamilyIds();
		init_cliCommandRegistration();
		CLI_COMMAND_REGISTRATIONS = {
			setup: plain(() => import("./setupCommands-Dq8_7E21.js").then((n) => (n.init_setupCommands(), n.setupCommands_exports)), (module, context) => module.registerSetupCommands(context.cli, context.logger, context.environment, context.savedDefaults)),
			coreAnalysis: withAnalysis(() => import("./coreAnalysisCommands-BkzPPgOx.js").then((n) => (n.init_coreAnalysisCommands(), n.coreAnalysisCommands_exports)), (module, context) => module.registerCoreAnalysisCommands(context.cli, context.logger, context.analysis.runDirectAnalysis, context.environment)),
			reverseEngineering: cliRegistrarWithEnvironment(() => import("./reverseEngineeringCommands-DBfddFKA.js").then((n) => (n.init_reverseEngineeringCommands(), n.reverseEngineeringCommands_exports)), "registerReverseEngineeringCommands"),
			cutter: cliRegistrarWithEnvironment(() => import("./cutterCommands-BaEjy-dK.js").then((n) => (n.init_cutterCommands(), n.cutterCommands_exports)), "registerCutterCommands"),
			userConfig: cliRegistrarWithEnvironment(() => import("./userConfigCommands-BAiYpj9T.js").then((n) => (n.init_userConfigCommands(), n.userConfigCommands_exports)), "registerUserConfigCommands"),
			utility: withAnalysis(() => import("./utilityCommands-Bfjfm_9_.js").then((n) => (n.init_utilityCommands(), n.utilityCommands_exports)), (module, context) => module.registerUtilityCommands(context.cli, context.logger, context.environment, context.analysis)),
			binaryDiagnostics: cliRegistrarWithEnvironment(() => import("./binaryDiagnosticsCommands-C3LvvYpx.js").then((n) => (n.init_binaryDiagnosticsCommands(), n.binaryDiagnosticsCommands_exports)), "registerBinaryDiagnosticsCommands"),
			wasm: cliRegistrarWithEnvironment(() => import("./wasmCommands-BcyXqQFZ.js").then((n) => (n.init_wasmCommands(), n.wasmCommands_exports)), "registerWasmCommands"),
			apkSignature: cliRegistrarWithEnvironment(() => import("./apkSignatureCommands-CAlkc1R5.js").then((n) => (n.init_apkSignatureCommands(), n.apkSignatureCommands_exports)), "registerApkSignatureCommands"),
			capture: cliRegistrarWithEnvironment(() => import("./captureCommands-DIaKgN3T.js").then((n) => (n.init_captureCommands(), n.captureCommands_exports)), "registerCaptureCommands"),
			signal: cliRegistrarWithEnvironment(() => import("./signalCommands-C1krH2LN.js").then((n) => (n.init_signalCommands(), n.signalCommands_exports)), "registerSignalCommands"),
			evm: cliRegistrarWithEnvironment(() => import("./evmCommands-Dv9EGueE.js").then((n) => (n.init_evmCommands(), n.evmCommands_exports)), "registerEvmCommands"),
			desktopApplication: cliRegistrar(() => import("./desktopApplicationCommands-CZLn3HOl.js").then((n) => (n.init_desktopApplicationCommands(), n.desktopApplicationCommands_exports)), "registerDesktopApplicationCommands"),
			releaseExposure: cliRegistrarWithEnvironment(() => import("./releaseExposureCommands-BxZCC38R.js").then((n) => (n.init_releaseExposureCommands(), n.releaseExposureCommands_exports)), "registerReleaseExposureCommands"),
			go: cliRegistrar(() => import("./goCommands-CkTBLDMP.js").then((n) => (n.init_goCommands(), n.goCommands_exports)), "registerGoCommands"),
			labview: cliRegistrar(() => import("./labviewCommands-Jkb6V8Uy.js").then((n) => (n.init_labviewCommands(), n.labviewCommands_exports)), "registerLabviewCommands"),
			il2cpp: cliRegistrar(() => import("./il2cppCommands-CcdJ3hzT.js").then((n) => (n.init_il2cppCommands(), n.il2cppCommands_exports)), "registerIl2cppCommands"),
			model: cliRegistrar(() => import("./modelCommands-DdE_k85n.js").then((n) => (n.init_modelCommands(), n.modelCommands_exports)), "registerModelCommands"),
			gpu: cliRegistrar(() => import("./gpuCommands-CZwo4ae2.js").then((n) => (n.init_gpuCommands(), n.gpuCommands_exports)), "registerGpuCommands"),
			rust: cliRegistrar(() => import("./rustCommands-0g1-Z_Al.js").then((n) => (n.init_rustCommands(), n.rustCommands_exports)), "registerRustCommands"),
			pythonPyc: cliRegistrar(() => import("./pythonPycCommands-vAGUVb2n.js").then((n) => (n.init_pythonPycCommands(), n.pythonPycCommands_exports)), "registerPythonPycCommands"),
			debPackage: cliRegistrar(() => import("./debPackageCommands-oIIoYF87.js").then((n) => (n.init_debPackageCommands(), n.debPackageCommands_exports)), "registerDebPackageCommands"),
			nugetNupkg: cliRegistrar(() => import("./nugetNupkgCommands-CqSElDIc.js").then((n) => (n.init_nugetNupkgCommands(), n.nugetNupkgCommands_exports)), "registerNugetNupkgCommands"),
			vsixPackage: cliRegistrar(() => import("./vsixPackageCommands-BgO6zaCd.js").then((n) => (n.init_vsixPackageCommands(), n.vsixPackageCommands_exports)), "registerVsixPackageCommands"),
			ociImageLayout: cliRegistrar(() => import("./ociImageLayoutCommands-AKqfpgYM.js").then((n) => (n.init_ociImageLayoutCommands(), n.ociImageLayoutCommands_exports)), "registerOciImageLayoutCommands"),
			yara: cliRegistrarWithEnvironment(() => import("./yaraCommands-vYDnxny5.js").then((n) => (n.init_yaraCommands(), n.yaraCommands_exports)), "registerYaraCommands"),
			erlang: cliRegistrar(() => import("./erlangCommands-DSY-XMAt.js").then((n) => (n.init_erlangCommands(), n.erlangCommands_exports)), "registerErlangCommands"),
			v8CodeCache: cliRegistrar(() => import("./v8CodeCacheCommands-tltTT57v.js").then((n) => (n.init_v8CodeCacheCommands(), n.v8CodeCacheCommands_exports)), "registerV8CodeCacheCommands"),
			mavenGradleMetadata: cliRegistrar(() => import("./mavenGradleMetadataCommands-BCV6fFri.js").then((n) => (n.init_mavenGradleMetadataCommands(), n.mavenGradleMetadataCommands_exports)), "registerMavenGradleMetadataCommands"),
			sqlite: cliRegistrarWithEnvironment(() => import("./sqliteCommands-DIDuW7ou.js").then((n) => (n.init_sqliteCommands(), n.sqliteCommands_exports)), "registerSqliteCommands"),
			artifact: withAnalysis(() => import("./artifactCommands-DARzE9Ys.js").then((n) => (n.init_artifactCommands(), n.artifactCommands_exports)), (module, context) => module.registerArtifactCommands(context.cli, context.logger, context.analysis.runProviderAnalysis, context.environment)),
			managed: withAnalysis(() => import("./managedCommands-Be81926f.js").then((n) => (n.init_managedCommands(), n.managedCommands_exports)), (module, context) => module.registerManagedCommands(context.cli, context.logger, context.analysis)),
			firmware: cliRegistrarWithEnvironment(() => import("./firmwareCommands-BH59rvph.js").then((n) => (n.init_firmwareCommands(), n.firmwareCommands_exports)), "registerFirmwareCommands"),
			uefi: cliRegistrar(() => import("./uefiCommands-BZNixW9M.js").then((n) => (n.init_uefiCommands(), n.uefiCommands_exports)), "registerUefiCommands"),
			android: cliRegistrarWithEnvironment(() => import("./androidCommands-D8aHfZBS.js").then((n) => (n.init_androidCommands(), n.androidCommands_exports)), "registerAndroidCommands"),
			pcap: cliRegistrarWithEnvironment(() => import("./pcapCommands-BNjIOf19.js").then((n) => (n.init_pcapCommands(), n.pcapCommands_exports)), "registerPcapCommands"),
			flutter: cliRegistrar(() => import("./flutterCommands-BjlEzM4Q.js").then((n) => (n.init_flutterCommands(), n.flutterCommands_exports)), "registerFlutterCommands"),
			frida: plain(() => import("./fridaCommands-DrH7jUVg.js").then((n) => (n.init_fridaCommands(), n.fridaCommands_exports)), (module, context) => module.registerFridaCommands(context.cli, context.logger, context.fridaInstrumentation)),
			apktool: cliRegistrarWithEnvironment(() => import("./apktoolCommands-BcYolgRH.js").then((n) => (n.init_apktoolCommands(), n.apktoolCommands_exports)), "registerApktoolCommands"),
			jeb: cliRegistrarWithEnvironment(() => import("./jebCommands-NZiz3B8Z.js").then((n) => (n.init_jebCommands(), n.jebCommands_exports)), "registerJebCommands"),
			adb: cliRegistrarWithEnvironment(() => import("./adbCommands-DbCpVFYd.js").then((n) => (n.init_adbCommands(), n.adbCommands_exports)), "registerAdbCommands"),
			browser: cliRegistrarWithEnvironment(() => import("./browserCommands-ClVlahj7.js").then((n) => (n.init_browserCommands(), n.browserCommands_exports)), "registerBrowserCommands"),
			webRuntime: cliRegistrar(() => import("./webRuntimeCommands-Q2P0G4Vv.js").then((n) => (n.init_webRuntimeCommands(), n.webRuntimeCommands_exports)), "registerWebRuntimeCommands"),
			webNetworkCapture: cliRegistrarWithEnvironment(() => import("./webNetworkCaptureCommands-DmViHqFl.js").then((n) => (n.init_webNetworkCaptureCommands(), n.webNetworkCaptureCommands_exports)), "registerWebNetworkCaptureCommands"),
			advancedBrowser: cliRegistrar(() => import("./browserAdvancedCommands-BJ-fW20v.js").then((n) => (n.init_browserAdvancedCommands(), n.browserAdvancedCommands_exports)), "registerAdvancedBrowserCommands"),
			browserScenario: cliRegistrarWithEnvironment(() => import("./browserScenarioCommands-CRZPqWJB.js").then((n) => (n.init_browserScenarioCommands(), n.browserScenarioCommands_exports)), "registerBrowserScenarioCommands"),
			electron: cliRegistrarWithEnvironment(() => import("./electronCommands-bVTcvgyj.js").then((n) => (n.init_electronCommands(), n.electronCommands_exports)), "registerElectronCommands"),
			javaScriptRuntimeObservation: cliRegistrarWithEnvironment(() => import("./javascriptRuntimeCommands-BdKkev-a.js").then((n) => (n.init_javascriptRuntimeCommands(), n.javascriptRuntimeCommands_exports)), "registerJavaScriptRuntimeObservationCommands"),
			guidance: cliRegistrar(() => import("./guidanceCommands-RoHwIhAI.js").then((n) => (n.init_guidanceCommands(), n.guidanceCommands_exports)), "registerGuidanceCommands"),
			guidedWorkflow: cliRegistrar(() => import("./guidedWorkflowCommands-DCYhADtv.js").then((n) => (n.init_guidedWorkflowCommands(), n.guidedWorkflowCommands_exports)), "registerGuidedWorkflowCommands"),
			sourceToBundle: cliRegistrar(() => import("./sourceToBundleCommand-BIFCxaEj.js").then((n) => (n.init_sourceToBundleCommand(), n.sourceToBundleCommand_exports)), "registerSourceToBundleCommand"),
			staticObservedEndpoints: cliRegistrar(() => import("./staticObservedEndpointsCommand-XC7g374O.js").then((n) => (n.init_staticObservedEndpointsCommand(), n.staticObservedEndpointsCommand_exports)), "registerStaticObservedEndpointsCommand"),
			analysisView: cliRegistrar(() => import("./analysisViewCommands-HYnKVa3A.js").then((n) => (n.init_analysisViewCommands(), n.analysisViewCommands_exports)), "registerAnalysisViewCommands"),
			evidence: cliRegistrar(() => import("./evidenceCommands--iSn-C6P.js").then((n) => (n.init_evidenceCommands(), n.evidenceCommands_exports)), "registerEvidenceCommands"),
			environment: cliRegistrarWithEnvironment(() => import("./environmentCommands-BV3xyYb9.js").then((n) => (n.init_environmentCommands(), n.environmentCommands_exports)), "registerEnvironmentCommands"),
			process: cliRegistrarWithEnvironment(() => import("./processCommands-D3se7hCG.js").then((n) => (n.init_processCommands(), n.processCommands_exports)), "registerProcessCommands"),
			desktopCapture: cliRegistrarWithEnvironment(() => import("./desktopCaptureCommands-DoJu-rfs.js").then((n) => (n.init_desktopCaptureCommands(), n.desktopCaptureCommands_exports)), "registerDesktopCaptureCommands"),
			javaScriptRecovery: cliRegistrarWithEnvironment(() => import("./javascriptRecoveryCommands-BxwXlVfj.js").then((n) => (n.init_javascriptRecoveryCommands(), n.javascriptRecoveryCommands_exports)), "registerJavaScriptRecoveryCommands"),
			webScript: cliRegistrar(() => import("./webScriptCommands-BCrfT9hU.js").then((n) => (n.init_webScriptCommands(), n.webScriptCommands_exports)), "registerWebScriptCommands"),
			webModule: cliRegistrarWithEnvironment(() => import("./webModuleCommands-DB99_o-j.js").then((n) => (n.init_webModuleCommands(), n.webModuleCommands_exports)), "registerWebModuleCommands"),
			webSourceLocation: cliRegistrarWithEnvironment(() => import("./webSourceLocationCommands-CHieLC6W.js").then((n) => (n.init_webSourceLocationCommands(), n.webSourceLocationCommands_exports)), "registerWebSourceLocationCommands"),
			application: cliRegistrar(() => import("./applicationCommands-CeiMCR3d.js").then((n) => (n.init_applicationCommands(), n.applicationCommands_exports)), "registerApplicationCommands"),
			nativeFunctionMatching: cliRegistrarWithEnvironment(() => import("./nativeFunctionMatchingCommands-BvC7GZgY.js").then((n) => (n.init_nativeFunctionMatchingCommands(), n.nativeFunctionMatchingCommands_exports)), "registerNativeFunctionMatchingCommands")
		};
		CLI_FAMILY_REGISTRATIONS = {
			setup: ["setup", "userConfig"],
			direct: ["coreAnalysis"],
			enhanced: [],
			native: [
				"reverseEngineering",
				"cutter",
				"utility",
				"binaryDiagnostics"
			],
			artifact: [
				"wasm",
				"apkSignature",
				"capture",
				"signal",
				"evm",
				"desktopApplication",
				"releaseExposure",
				"go",
				"il2cpp",
				"labview",
				"model",
				"gpu",
				"rust",
				"pythonPyc",
				"debPackage",
				"nugetNupkg",
				"vsixPackage",
				"ociImageLayout",
				"yara",
				"erlang",
				"v8CodeCache",
				"mavenGradleMetadata",
				"sqlite",
				"artifact"
			],
			managed: ["managed"],
			firmware: ["firmware"],
			uefi: ["uefi"],
			android: ["android"],
			pcap: ["pcap"],
			flutter: ["flutter"],
			frida: ["frida"],
			apktool: ["apktool"],
			jeb: ["jeb"],
			adb: ["adb"],
			browser: [
				"browser",
				"webRuntime",
				"webNetworkCapture",
				"advancedBrowser",
				"browserScenario"
			],
			electron: ["electron"],
			"javascript-runtime": ["javaScriptRuntimeObservation"],
			application: [
				"guidance",
				"guidedWorkflow",
				"sourceToBundle",
				"staticObservedEndpoints",
				"analysisView",
				"evidence",
				"environment",
				"process",
				"desktopCapture",
				"javaScriptRecovery",
				"webScript",
				"webModule",
				"webSourceLocation",
				"application"
			],
			session: ["nativeFunctionMatching"]
		};
		CLI_REGISTRATION_ORDER = ["setup", ...TOOL_FAMILY_IDS].flatMap((family) => CLI_FAMILY_REGISTRATIONS[family]);
	})))();
}

export { CLI_COMMAND_REGISTRATIONS, CLI_REGISTRATION_ORDER, init_cliCommandRegistrations };