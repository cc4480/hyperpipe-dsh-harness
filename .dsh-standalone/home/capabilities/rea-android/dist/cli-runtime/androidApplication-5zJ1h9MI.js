import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { AnalysisInputError, err, init_analysisErrorCore, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { ArtifactInventoryCarrierError, analysisInputErrorFromIssues, hasCompleteInventoryCoverage, init_apkV1MetadataName, init_artifactInventoryEvidence, init_inputIssueProjection, isV1SignatureMetadataName, parseArtifactInventoryEvidence } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { compareUnicodeCodePoints, init_unicodeCodePointOrder } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { digestCanonicalValue, digestSchema, evidenceSchema, init_canonicalDigest, init_digests, init_evidence, prefixedDigestSchema } from "./evidence-2hD2u_3t.js";
import { EvidenceIntegrityError, init_evidenceErrors } from "./evidenceErrors-KDTmlFA4.js";
import { z } from "zod";

//#region dist/domain/mobileApplicationGraphProjection.js
var projectionEvidenceIdSchema, projectionPathSchema, applicationInventoryProjectionInputSchema, applicationInventoryRequestSchema, readApplicationInventoryProjection, projectedComponentSchema, unavailableComponentSchema, projectedBridgeCandidateSchema, projectionCoverage, projectedInventoryEntries, projectedFileComponents;
function init_mobileApplicationGraphProjection() {
	return (init_mobileApplicationGraphProjection = __esmMin((() => {
		init_artifactInventoryEvidence();
		init_evidence();
		init_analysisErrorCore();
		init_evidenceErrors();
		init_inputIssueProjection();
		init_result();
		init_digests();
		projectionEvidenceIdSchema = prefixedDigestSchema("ev");
		projectionPathSchema = z.string().min(1);
		applicationInventoryProjectionInputSchema = z.strictObject({ inventory_evidence: z.array(evidenceSchema).min(1) });
		applicationInventoryRequestSchema = applicationInventoryProjectionInputSchema.extend({ inventory_evidence: z.array(z.unknown()).min(1) });
		readApplicationInventoryProjection = (input, operation) => {
			const frame = applicationInventoryRequestSchema.safeParse(input);
			if (!frame.success) return err(analysisInputErrorFromIssues(operation, frame.error.issues, input, { cause: frame.error }));
			try {
				return ok(parseArtifactInventoryEvidence(frame.data.inventory_evidence));
			} catch (cause) {
				if (cause instanceof EvidenceIntegrityError) return err(cause);
				if (!(cause instanceof ArtifactInventoryCarrierError)) throw cause;
				return err(new AnalysisInputError(operation, {
					cause,
					userMessage: cause.message
				}, [{
					path: ["inventory_evidence", ...cause.index === undefined ? [] : [cause.index, "operation"]],
					reason: "invalid_value",
					message: cause.message
				}]));
			}
		};
		projectedComponentSchema = z.strictObject({
			path: projectionPathSchema,
			artifact_id: prefixedDigestSchema("art"),
			sha256: digestSchema,
			format: z.string().min(1)
		});
		unavailableComponentSchema = z.strictObject({
			path: projectionPathSchema,
			artifact_id: z.null(),
			sha256: z.null(),
			format: z.string().min(1),
			encrypted: z.boolean(),
			limitations: z.array(z.string())
		});
		projectedBridgeCandidateSchema = (basis) => z.strictObject({
			managed_path: projectionPathSchema,
			native_path: projectionPathSchema,
			basis: z.enum(basis)
		});
		projectionCoverage = (inventory, budgetComplete) => ({
			status: hasCompleteInventoryCoverage(inventory, "container-entries") && budgetComplete ? "complete-within-inventory" : "partial",
			inventory_complete: inventory.complete
		});
		projectedInventoryEntries = (inventory) => {
			const nodes = new Map(inventory.nodes.map((node) => [node.artifact_id, node]));
			const limitations = [];
			const entries = inventory.occurrences.filter(({ logical_path }) => logical_path !== ".").map((occurrence) => {
				const path = occurrence.logical_path;
				const kind = occurrence.entry_kind;
				if (occurrence.artifact_id === null) return {
					path,
					kind,
					component: undefined,
					unavailable: {
						path,
						artifact_id: null,
						sha256: null,
						format: occurrence.artifact_format,
						encrypted: occurrence.encrypted,
						limitations: occurrence.limitations
					}
				};
				const node = nodes.get(occurrence.artifact_id);
				if (node === undefined) {
					limitations.push(`Inventory occurrence ${JSON.stringify(path)} references ${occurrence.artifact_id} (${occurrence.artifact_format}), whose node is outside the supplied pages. Its content SHA-256 and component classification remain unknown; the source Evidence retains the occurrence.`);
					return {
						path,
						kind,
						component: undefined,
						unavailable: undefined
					};
				}
				return {
					path,
					kind,
					component: {
						path,
						artifact_id: node.artifact_id,
						sha256: node.sha256,
						format: occurrence.artifact_format
					},
					unavailable: undefined
				};
			});
			return {
				entries,
				limitations
			};
		};
		projectedFileComponents = (entries) => entries.flatMap(({ kind, component }) => (kind === "file" || kind === "slice") && component !== undefined ? [component] : []);
	})))();
}

//#endregion
//#region dist/domain/bridgeCandidateProjection.js
var bridgeCandidateCoverageSchema, MAX_BRIDGE_CANDIDATE_JSON_BYTES, jsonText, projectCartesianCandidates;
function init_bridgeCandidateProjection() {
	return (init_bridgeCandidateProjection = __esmMin((() => {
		bridgeCandidateCoverageSchema = z.strictObject({
			status: z.enum(["complete", "partial"]),
			total_candidates: z.int().nonnegative(),
			emitted_candidates: z.int().nonnegative(),
			omitted_candidates: z.int().nonnegative()
		});
		MAX_BRIDGE_CANDIDATE_JSON_BYTES = 2 * 1024 * 1024;
		jsonText = (value) => {
			const serialized = JSON.stringify(value);
			if (serialized === undefined) throw new TypeError("Bridge candidate is not JSON serializable");
			return serialized;
		};
		projectCartesianCandidates = (input) => {
			const total = input.groups.reduce((sum, group) => sum + group.left.length * group.right.length, 0);
			const preparedGroups = input.groups.map((group) => ({
				left: group.left.map((value) => ({
					value,
					pathBytes: Buffer.byteLength(jsonText(value.path))
				})),
				right: group.right.map((value) => {
					const emptyLeftCandidate = jsonText(input.createCandidate("", value));
					return {
						value,
						rowOverhead: Buffer.byteLength(emptyLeftCandidate) - 2
					};
				})
			}));
			let estimatedFullBytes = 2 + Math.max(0, total - 1);
			for (const group of preparedGroups) {
				estimatedFullBytes += group.left.length * group.right.reduce((sum, { rowOverhead }) => sum + rowOverhead, 0) + group.right.length * group.left.reduce((sum, { pathBytes }) => sum + pathBytes, 0);
			}
			const shouldEmitAll = estimatedFullBytes <= MAX_BRIDGE_CANDIDATE_JSON_BYTES;
			const candidates = [];
			let estimatedRetainedBytes = 2;
			candidateLoop: for (const group of preparedGroups) {
				for (const left of group.left) {
					for (const right of group.right) {
						const candidateBytes = right.rowOverhead + left.pathBytes;
						const additionalBytes = candidateBytes + (candidates.length > 0 ? 1 : 0);
						if (!shouldEmitAll && estimatedRetainedBytes + additionalBytes > 2097152) break candidateLoop;
						candidates.push(input.createCandidate(left.value.path, right.value));
						estimatedRetainedBytes += additionalBytes;
					}
				}
			}
			return {
				candidates,
				coverage: {
					status: candidates.length === total ? "complete" : "partial",
					total_candidates: total,
					emitted_candidates: candidates.length,
					omitted_candidates: total - candidates.length
				}
			};
		};
	})))();
}

//#endregion
//#region dist/domain/nativeConvention.js
var foldSegment, REACT_NATIVE_SEGMENTS, FLUTTER_SEGMENTS, UNITY_SEGMENTS, DESKTOP_IL2CPP_LIBRARIES, nativeRuntimeConvention, isSwiftRuntimeLibrary, desktopPathConventions;
function init_nativeConvention() {
	return (init_nativeConvention = __esmMin((() => {
		foldSegment = (segment) => segment.toLocaleLowerCase("en-US");
		REACT_NATIVE_SEGMENTS = new Set([
			"react.framework",
			"reactnative.framework",
			"libreactnative.so",
			"libreactnativejni.so",
			"libhermes_executor.so",
			"libhermes.so",
			"hermes.framework"
		]);
		FLUTTER_SEGMENTS = new Set(["libflutter.so", "flutter.framework"]);
		UNITY_SEGMENTS = new Set(["libunity.so", "unityframework.framework"]);
		DESKTOP_IL2CPP_LIBRARIES = new Set([
			"gameassembly.dll",
			"gameassembly.so",
			"gameassembly.dylib",
			"libil2cpp.so"
		]);
		nativeRuntimeConvention = (path) => {
			const segments = path.split("/");
			for (const [index, segment] of segments.entries()) {
				const folded = foldSegment(segment);
				if (index !== segments.length - 1 && !folded.endsWith(".framework")) continue;
				if (REACT_NATIVE_SEGMENTS.has(folded)) return "react-native";
				if (FLUTTER_SEGMENTS.has(folded)) return "flutter";
				if (UNITY_SEGMENTS.has(folded)) return "unity";
			}
			return null;
		};
		isSwiftRuntimeLibrary = (path) => path.split("/").some((segment) => /^libswift.+\.dylib$/u.test(foldSegment(segment)));
		desktopPathConventions = (path) => {
			const segments = path.split("/");
			const folded = segments.map(foldSegment);
			let unityManagedDirectory = null;
			for (let index = 0; index + 2 < folded.length; index++) {
				const segment = folded[index];
				const namedDataDirectory = segment !== undefined && segment.length > 5 && segment.endsWith("_data");
				const bundleDataDirectory = segment === "data" && folded[index - 1] === "resources" && folded[index - 2] === "contents";
				if ((namedDataDirectory || bundleDataDirectory) && folded[index + 1] === "managed") unityManagedDirectory = segments.slice(0, index + 2).join("/");
			}
			const name = folded.at(-1) ?? "";
			return {
				unityManagedDirectory,
				il2cppLibrary: DESKTOP_IL2CPP_LIBRARIES.has(name),
				electronArchive: folded.at(-2) === "resources" && (name === "app.asar" || name === "default_app.asar"),
				unrealContainer: (name.endsWith(".pak") || name.endsWith(".utoc")) && folded.some((segment, index) => segment === "content" && folded[index + 1] === "paks" && index + 2 < folded.length)
			};
		};
	})))();
}

//#endregion
//#region dist/domain/android/androidApplication.js
var androidApplicationProjectionResultSchema, projectAndroidInventory, classify, runtimeFamilies, bridgeCandidates, bridgeBasis;
function init_androidApplication() {
	return (init_androidApplication = __esmMin((() => {
		init_bridgeCandidateProjection();
		init_analysisErrorCore();
		init_artifactInventoryEvidence();
		init_digests();
		init_canonicalDigest();
		init_nativeConvention();
		init_mobileApplicationGraphProjection();
		init_unicodeCodePointOrder();
		init_result();
		init_apkV1MetadataName();
		androidApplicationProjectionResultSchema = z.strictObject({
			projection_id: prefixedDigestSchema("adp"),
			root_sha256: digestSchema,
			root_format: z.literal("apk"),
			source_evidence_ids: z.array(projectionEvidenceIdSchema).min(1),
			components: z.strictObject({
				manifests: z.array(projectedComponentSchema),
				resources: z.array(projectedComponentSchema),
				dex: z.array(projectedComponentSchema),
				jvm_classes: z.array(projectedComponentSchema),
				native_libraries: z.array(projectedComponentSchema),
				javascript: z.array(projectedComponentSchema),
				signing: z.array(projectedComponentSchema)
			}),
			unavailable_components: z.array(unavailableComponentSchema),
			runtime_families: z.array(z.enum([
				"dalvik-art",
				"java-kotlin",
				"native",
				"javascript",
				"react-native",
				"flutter",
				"unity"
			])),
			bridge_candidates: z.array(projectedBridgeCandidateSchema([
				"managed-and-native-content",
				"jni-library-convention",
				"react-native-convention",
				"flutter-convention",
				"unity-convention"
			])),
			bridge_candidate_coverage: bridgeCandidateCoverageSchema,
			coverage: z.strictObject({
				status: z.enum(["complete-within-inventory", "partial"]),
				inventory_complete: z.boolean()
			}),
			limitations: z.array(z.string())
		});
		projectAndroidInventory = (source) => {
			const { evidence, inventory } = source;
			if (inventory.manifest.root_format !== "apk") return err(new AnalysisInputError("project_android_application_graph", {}, [{
				path: [
					"inventory_evidence",
					0,
					"normalized_result",
					"manifest",
					"root_format"
				],
				reason: "invalid_value",
				message: `Android application projection requires APK inventory Evidence; the inventory root format is ${inventory.manifest.root_format}. APK is chosen for a ZIP archive whose name ends in .apk.`
			}]));
			const { entries, limitations: unresolved } = projectedInventoryEntries(inventory);
			const all = projectedFileComponents(entries);
			const unavailable = entries.flatMap(({ unavailable }) => unavailable === undefined ? [] : [unavailable]);
			const classified = classify(all);
			const bridgeProjection = bridgeCandidates([...classified.dex, ...classified.jvm_classes], classified.native_libraries);
			const components = classified;
			const limitations = [
				...unresolved,
				...inventory.limitations,
				...!hasCompleteInventoryCoverage(inventory, "container-entries") ? ["Source inventory coverage is partial; absence is unknown."] : [],
				"Manifest, resource, signing, and bytecode semantics require a dedicated Android provider; this projection reports exact inventory paths and hashes only.",
				"Runtime families are inferred from inventory formats and paths; filename suffixes do not establish valid DEX or JVM class bytes.",
				"Bridge candidates are path-based hypotheses, not decoded JNI declarations or observed runtime calls.",
				"A bridge basis is inferred from the native path and is repeated for every managed component.",
				"ZIP inventory cannot see the APK Signing Block, so an empty signing array does not mean the APK is unsigned.",
				...entries.some(({ path, kind }) => path === "AndroidManifest.xml" && (kind === "file" || kind === "slice")) ? [] : ["No root AndroidManifest.xml occurrence was observed. The APK family comes from the .apk suffix of a ZIP archive, so these bytes may not be an APK."],
				...bridgeProjection.coverage.status === "partial" ? [`Bridge candidate pairs exceeded the projection safety budget; ${bridgeProjection.coverage.omitted_candidates} hypotheses are omitted. Component arrays still include every component from the supplied inventory pages.`] : [],
				...unavailable.length > 0 ? ["Some inventoried occurrences have no authenticated content identity. Their paths and limitations are retained in unavailable_components; component absence is unknown."] : []
			];
			const withoutId = {
				root_sha256: inventory.manifest.root_sha256,
				root_format: "apk",
				source_evidence_ids: evidence.map(({ evidence_id: id }) => id).sort(compareUnicodeCodePoints),
				components,
				unavailable_components: unavailable,
				runtime_families: runtimeFamilies(all, classified),
				bridge_candidates: bridgeProjection.candidates,
				bridge_candidate_coverage: bridgeProjection.coverage,
				coverage: projectionCoverage(inventory, bridgeProjection.coverage.status === "complete" && unavailable.length === 0),
				limitations
			};
			return ok(androidApplicationProjectionResultSchema.parse({
				...withoutId,
				projection_id: `adp_${digestCanonicalValue(withoutId, "Android application projection")}`
			}));
		};
		classify = (all) => ({
			manifests: all.filter(({ path }) => /(?:^|\/)AndroidManifest\.xml$/u.test(path)),
			resources: all.filter(({ path }) => /(?:^|\/)resources\.arsc$/u.test(path)),
			dex: all.filter(({ path }) => /(?:^|\/)[^/]+\.dex$/iu.test(path)),
			jvm_classes: all.filter(({ path }) => /(?:^|\/)[^/]+\.class$/iu.test(path)),
			native_libraries: all.filter(({ path, format }) => format === "elf" || /(?:^|\/)lib\/[^/]+\/[^/]+\.so$/iu.test(path)),
			javascript: all.filter(({ format }) => format === "javascript-bundle"),
			signing: all.filter(({ path }) => isV1SignatureMetadataName(path))
		});
		runtimeFamilies = (all, components) => {
			const families = new Set();
			if (components.dex.length > 0) families.add("dalvik-art");
			if (components.jvm_classes.length > 0) families.add("java-kotlin");
			if (all.some(({ format }) => format === "elf")) families.add("native");
			if (all.some(({ format }) => format === "javascript-bundle")) families.add("javascript");
			for (const { path } of components.native_libraries) {
				const convention = nativeRuntimeConvention(path);
				if (convention !== null) families.add(convention);
			}
			return [...families].sort(compareUnicodeCodePoints);
		};
		bridgeCandidates = (managed, native) => {
			return projectCartesianCandidates({
				groups: [{
					left: managed,
					right: native
				}],
				createCandidate: (managed_path, target) => ({
					managed_path,
					native_path: target.path,
					basis: bridgeBasis(target.path)
				})
			});
		};
		bridgeBasis = (path) => {
			const convention = nativeRuntimeConvention(path);
			if (convention === "react-native") return "react-native-convention";
			if (convention === "flutter") return "flutter-convention";
			if (convention === "unity") return "unity-convention";
			if (/(?:^|\/)lib\/[^/]+\/lib[^/]+\.so$/iu.test(path)) return "jni-library-convention";
			return "managed-and-native-content";
		};
	})))();
}

//#endregion
export { androidApplicationProjectionResultSchema, applicationInventoryProjectionInputSchema, bridgeCandidateCoverageSchema, init_androidApplication, init_bridgeCandidateProjection, init_mobileApplicationGraphProjection, init_nativeConvention, isSwiftRuntimeLibrary, nativeRuntimeConvention, projectAndroidInventory, projectCartesianCandidates, projectedBridgeCandidateSchema, projectedComponentSchema, projectedFileComponents, projectedInventoryEntries, projectionCoverage, projectionEvidenceIdSchema, projectionPathSchema, readApplicationInventoryProjection, unavailableComponentSchema };