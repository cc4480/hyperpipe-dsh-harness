import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { err, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { canonicalJson, hasStableNativeSymbol, init_canonicalOrdering, init_comparisonSemantics, init_nativeAddress, init_nativeSymbol, nativeAddressCoordinateInputSchema, uniqueSorted } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { compareUnicodeCodePoints, init_unicodeCodePointOrder } from "./unicodeCodePointOrder-A0UdoU3k.js";
import { init_relationshipCoverage, relationshipCoverageLimitations } from "./evidence-2hD2u_3t.js";
import { init_processCapture, processCaptureSchema } from "./pngHeader-BES9fmIF.js";
import { z } from "zod";

//#region dist/domain/process/processCaptureParsing.js
var verifiedProcessCaptureSchema, safeParseProcessCapture, parseProcessCapture;
function init_processCaptureParsing() {
	return (init_processCaptureParsing = __esmMin((() => {
		init_processCapture();
		verifiedProcessCaptureSchema = processCaptureSchema.brand();
		safeParseProcessCapture = (input) => verifiedProcessCaptureSchema.safeParse(input);
		parseProcessCapture = (input) => verifiedProcessCaptureSchema.parse(input);
	})))();
}

//#endregion
//#region dist/domain/functionComparisonNormalization.js
var identityProjection, functionMatch, normalizeCfg, commentProjection, referencedStringProjection, nameAndSwiftProjection, swiftLiteralSitesConflict, swiftLiteralCoverage, swiftLiteralSites, sorted, parseAddress, relativeAddress;
function init_functionComparisonNormalization() {
	return (init_functionComparisonNormalization = __esmMin((() => {
		init_nativeSymbol();
		init_comparisonSemantics();
		init_unicodeCodePointOrder();
		init_nativeAddress();
		identityProjection = (snapshot) => ({
			name: snapshot.dossier.procedure.name,
			signature: snapshot.dossier.procedure.signature,
			locals: snapshot.dossier.procedure.locals.map(({ description }) => description).sort()
		});
		functionMatch = (left, right) => {
			const leftName = left.dossier.procedure.name;
			const rightName = right.dossier.procedure.name;
			const stableNames = hasStableNativeSymbol(leftName, left.dossier.procedure.symbol) && hasStableNativeSymbol(rightName, right.dossier.procedure.symbol);
			if (stableNames && leftName === rightName) return {
				status: "matched",
				method: "symbol",
				left_name: leftName,
				right_name: rightName
			};
			return {
				status: stableNames ? "mismatched" : "ambiguous",
				method: "explicit",
				left_name: leftName,
				right_name: rightName
			};
		};
		normalizeCfg = (blocks) => {
			const parsed = [];
			let space;
			for (const block of blocks) {
				const start = parseAddress(block.start);
				const end = parseAddress(block.end);
				if (start === null || end === null || start.space !== end.space || space !== undefined && start.space !== space || end.offset <= start.offset) return null;
				space = start.space;
				parsed.push({
					block,
					start: start.offset,
					end: end.offset
				});
			}
			const ordered = parsed.sort((left, right) => left.start < right.start ? -1 : left.start > right.start ? 1 : 0);
			if (new Set(ordered.map(({ start }) => start)).size !== ordered.length) return null;
			const indices = new Map(ordered.map(({ start }, index) => [start, index]));
			const graph = [];
			for (const { block, start, end } of ordered) {
				const successors = [];
				for (const address of block.successors) {
					const parsedAddress = parseAddress(address);
					if (parsedAddress === null || parsedAddress.space !== space) return null;
					const index = indices.get(parsedAddress.offset);
					if (index === undefined) return null;
					successors.push(index);
				}
				graph.push({
					size: String(end - start),
					successors: successors.sort((left, right) => left - right)
				});
			}
			return graph;
		};
		commentProjection = (snapshot) => {
			const values = snapshot.dossier.comments.map(({ address, kind, text }) => ({
				offset: relativeAddress(address, snapshot.dossier.procedure.address),
				kind,
				text
			}));
			return values.some(({ offset }) => offset === null) ? null : sorted(values);
		};
		referencedStringProjection = (snapshot) => {
			const values = snapshot.dossier.referenced_strings.map(({ source_address: sourceAddress, value, decoding, string }) => ({
				source_offset: relativeAddress(sourceAddress, snapshot.dossier.procedure.address),
				content: decoding === undefined ? value : null,
				decoding_reason: decoding?.reason ?? null,
				metadata: string === undefined ? null : {
					encoding: string.encoding,
					termination: string.termination,
					byte_length: string.byte_length
				}
			}));
			return sorted(values);
		};
		nameAndSwiftProjection = (snapshot, includeSwiftLiterals = true) => {
			const values = [...snapshot.dossier.referenced_names.map(({ source_address: sourceAddress, value }) => ({
				kind: "name",
				source_offset: relativeAddress(sourceAddress, snapshot.dossier.procedure.address),
				value
			})), ...(includeSwiftLiterals ? snapshot.dossier.swift_string_literals ?? [] : []).map(({ source_address: sourceAddress, value, representation, registers }) => ({
				kind: "swift_string",
				source_offset: relativeAddress(sourceAddress, snapshot.dossier.procedure.address),
				value,
				representation,
				registers
			}))];
			return values.some(({ source_offset: offset }) => offset === null) ? null : sorted(values);
		};
		swiftLiteralSitesConflict = (left, right) => {
			const leftSites = swiftLiteralSites(left);
			const rightSites = swiftLiteralSites(right);
			for (const site of new Set([...leftSites.values.keys(), ...rightSites.values.keys()])) {
				const leftValues = leftSites.values.get(site) ?? (leftSites.complete ? [] : undefined);
				const rightValues = rightSites.values.get(site) ?? (rightSites.complete ? [] : undefined);
				if (leftValues === undefined || rightValues === undefined) continue;
				const leftFacts = new Set(leftValues);
				const rightFacts = new Set(rightValues);
				if (rightSites.complete && leftValues.some((value) => !rightFacts.has(value)) || leftSites.complete && rightValues.some((value) => !leftFacts.has(value))) return true;
			}
			return false;
		};
		swiftLiteralCoverage = (snapshot) => (snapshot.dossier.swift_string_literal_omissions ?? []).length > 0 ? "partial" : snapshot.dossier.swift_string_literals === undefined ? "absent" : "complete";
		swiftLiteralSites = (snapshot) => {
			const base = snapshot.dossier.procedure.address;
			const site = (sourceAddress, registers) => {
				const offset = relativeAddress(sourceAddress, base);
				return offset === null ? null : canonicalJson([offset, registers]);
			};
			const values = new Map();
			for (const literal of snapshot.dossier.swift_string_literals ?? []) {
				const key = site(literal.source_address, literal.registers);
				if (key === null) continue;
				values.set(key, [...values.get(key) ?? [], canonicalJson([literal.value, literal.representation])].sort(compareUnicodeCodePoints));
			}
			const complete = swiftLiteralCoverage(snapshot) === "complete";
			return {
				values,
				complete
			};
		};
		sorted = (values) => values.map((value) => ({
			value,
			json: canonicalJson(value, "Function normalization")
		})).sort((left, right) => compareUnicodeCodePoints(left.json, right.json)).map(({ value }) => value);
		parseAddress = (value) => {
			const parsed = nativeAddressCoordinateInputSchema.safeParse(value);
			return parsed.success ? parsed.data : null;
		};
		relativeAddress = (value, base) => {
			const parsed = parseAddress(value);
			const parsedBase = parseAddress(base);
			return parsed === null || parsedBase === null || parsed.space !== parsedBase.space || parsed.offset < parsedBase.offset ? null : String(parsed.offset - parsedBase.offset);
		};
	})))();
}

//#endregion
//#region dist/domain/functionCallCoverage.js
var callerCoveragePrefix, calleeCoveragePrefix, combineFunctionRelationshipCoverage, isCallerOnlyIncompleteCoverage, assessFunctionCallCoverage;
function init_functionCallCoverage() {
	return (init_functionCallCoverage = __esmMin((() => {
		init_relationshipCoverage();
		init_canonicalOrdering();
		callerCoveragePrefix = "Callers: ";
		calleeCoveragePrefix = "Callees: ";
		combineFunctionRelationshipCoverage = (callers, callees) => {
			const reads = [{
				direction: "callers",
				coverage: callers
			}, {
				direction: "callees",
				coverage: callees
			}];
			const diagnostics = uniqueSorted(reads.flatMap(({ coverage }) => coverage?.diagnostics ?? []));
			const details = diagnostics.length > 0 ? { diagnostics } : {};
			const callersLimited = callers?.status !== "complete";
			const calleesLimited = callees?.status !== "complete";
			const limited_directions = callersLimited ? calleesLimited ? ["callers", "callees"] : ["callers"] : ["callees"];
			const reasons = reads.flatMap(({ direction, coverage }) => {
				const label = direction === "callers" ? callerCoveragePrefix : calleeCoveragePrefix;
				return relationshipCoverageLimitations(coverage).map((reason) => `${label}${reason}`);
			});
			if (reads.some(({ coverage }) => coverage === undefined || coverage.status === "unknown")) return {
				status: "unknown",
				reason: uniqueSorted(reasons).join(" "),
				limited_directions,
				...details
			};
			if (reasons.length > 0) return {
				status: "partial",
				limitations: uniqueSorted(reasons),
				limited_directions,
				...details
			};
			return {
				status: "complete",
				...details
			};
		};
		isCallerOnlyIncompleteCoverage = (coverage) => {
			if (coverage.status === "complete") return false;
			if (coverage.limited_directions !== undefined) return !coverage.limited_directions.some((direction) => direction === "callees");
			return coverage.status === "unknown" && coverage.reason.startsWith(callerCoveragePrefix) && !coverage.reason.includes(calleeCoveragePrefix);
		};
		assessFunctionCallCoverage = (coverage, dossier) => {
			const unresolvedCallCaveats = uniqueSorted((dossier.unresolved_calls ?? []).map(({ address, reason }) => `Unresolved call at ${address}: ${reason}`));
			return {
				blockers: uniqueSorted([...relationshipCoverageLimitations(coverage), ...unresolvedCallCaveats]),
				unresolvedCallCaveats,
				diagnostics: uniqueSorted(coverage?.diagnostics ?? [])
			};
		};
	})))();
}

//#endregion
//#region dist/domain/dosCom.js
var executableFormatHintSchema, validateDosComLength;
function init_dosCom() {
	return (init_dosCom = __esmMin((() => {
		init_result();
		executableFormatHintSchema = z.enum([
			"dos-com",
			"raw-binary",
			"gamecube-dol"
		]);
		validateDosComLength = (length) => Number.isSafeInteger(length) && length >= 1 && length <= 65280 ? ok(null) : err("DOS COM requires 1..65280 file bytes (64 KiB segment minus the 256-byte PSP prefix)");
	})))();
}

//#endregion
export { assessFunctionCallCoverage, combineFunctionRelationshipCoverage, commentProjection, executableFormatHintSchema, functionMatch, identityProjection, init_dosCom, init_functionCallCoverage, init_functionComparisonNormalization, init_processCaptureParsing, nameAndSwiftProjection, normalizeCfg, parseProcessCapture, referencedStringProjection, safeParseProcessCapture, sorted, swiftLiteralCoverage, swiftLiteralSitesConflict, validateDosComLength };