import { createRequire } from "node:module";
import * as t from "@babel/types";
import { parse, parseExpression } from "@babel/parser";
import { createHash } from "node:crypto";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { lstat, open, stat } from "node:fs/promises";
import { getHeapStatistics } from "node:v8";
import { StringDecoder } from "node:string_decoder";
import { constants } from "node:fs";
import { constants as constants$1 } from "node:os";
import { satisfies } from "semver";
import { types } from "node:util";
import { isProxy } from "node:util/types";

//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function() {
	if (err) throw err[0];
	try {
		return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
	} catch (e) {
		throw err = [e], e;
	}
};
var __esmMin = (fn, res, err) => () => {
	if (err) throw err[0];
	try {
		return fn && (res = fn(fn = 0)), res;
	} catch (e) {
		throw err = [e], e;
	}
};
var __commonJS = (cb, mod) => function() {
	return mod || ((0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), cb = null), mod.exports;
};
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) {
		__defProp(target, name, {
			get: all[name],
			enumerable: true
		});
	}
	if (!no_symbols) {
		__defProp(target, Symbol.toStringTag, { value: "Module" });
	}
	return target;
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
			key = keys[i];
			if (!__hasOwnProp.call(to, key) && key !== except) {
				__defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
		}
	}
	return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
var __toCommonJS = (mod) => __hasOwnProp.call(mod, "module.exports") ? mod["module.exports"] : __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __share_factories = /* @__PURE__ */ __create(null);
var __share_records = /* @__PURE__ */ __create(null);
var __share = (id, factory) => {
	if (!(id in __share_factories)) __share_factories[id] = factory;
};
var __share_require = (id) => {
	var record = __share_records[id];
	if (record) {
		if (record.failed) throw record.error;
		return record.exports;
	}
	var factory = __share_factories[id];
	if (!factory) throw new Error("Shared chunk \"" + id + "\" was not registered before it was required.");
	record = __share_records[id] = {
		exports: {},
		failed: false,
		error: void 0
	};
	try {
		factory(record.exports);
	} catch (error) {
		record.failed = true;
		record.error = error;
		throw error;
	}
	return record.exports;
};
var __share_export = (target, all) => {
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
};
var __toBinaryNode = (base64) => new Uint8Array(Buffer.from(base64, "base64"));
var __toBinary = /* @__PURE__ */ (() => {
	var table = new Uint8Array(128);
	for (var i = 0; i < 64; i++) {
		table[i < 26 ? i + 65 : i < 52 ? i + 71 : i < 62 ? i - 4 : i * 4 - 205] = i;
	}
	return (base64) => {
		var n = base64.length, bytes = new Uint8Array((n - (base64[n - 1] == "=") - (base64[n - 2] == "=")) * 3 / 4 | 0);
		for (var i = 0, j = 0; i < n;) {
			var c0 = table[base64.charCodeAt(i++)], c1 = table[base64.charCodeAt(i++)];
			var c2 = table[base64.charCodeAt(i++)], c3 = table[base64.charCodeAt(i++)];
			bytes[j++] = c0 << 2 | c1 >> 4;
			bytes[j++] = c1 << 4 | c2 >> 2;
			bytes[j++] = c2 << 6 | c3;
		}
		return bytes;
	};
})();
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();

//#endregion
//#region dist/domain/javascript/javascriptSemanticResourceLimits.js
var SEMANTIC_PRIMITIVE_CANDIDATE_LIMIT, SEMANTIC_EXPRESSION_DEPTH_LIMIT, SEMANTIC_GETTER_EXPANSION_LIMIT, SEMANTIC_ALIAS_SELECTION_LIMIT, SEMANTIC_PRIMITIVE_JSON_BYTES_LIMIT, RESOURCE_LIMIT_REASON, jsonStringBytesFromLength, exceedsSemanticPrimitiveStringByteBudget, exceedsSemanticPrimitiveAdditionByteBudget, exceedsSemanticTemplateByteBudget, semanticResourceLimitUnknown, semanticResourceLimitReason;
function init_javascriptSemanticResourceLimits() {
	return (init_javascriptSemanticResourceLimits = __esmMin((() => {
		SEMANTIC_PRIMITIVE_CANDIDATE_LIMIT = 256;
		SEMANTIC_EXPRESSION_DEPTH_LIMIT = 256;
		SEMANTIC_GETTER_EXPANSION_LIMIT = 512;
		SEMANTIC_ALIAS_SELECTION_LIMIT = 512;
		SEMANTIC_PRIMITIVE_JSON_BYTES_LIMIT = 1048576;
		RESOURCE_LIMIT_REASON = {
			"primitive-candidates": "Primitive candidate budget exceeded (maximum 256 alternatives).",
			"primitive-bytes": "Primitive string-byte budget exceeded (maximum 1048576 estimated JSON bytes).",
			"expression-depth": "Semantic expression depth budget exceeded (maximum 256 nested expressions).",
			"getter-expansion": "Getter expansion was conservatively bounded (maximum 512 scheduled states or a growing receiver cycle).",
			"alias-selections": "Alias selection expansion was conservatively bounded (maximum 512 additional selector states); selected paths remain unknown."
		};
		jsonStringBytesFromLength = (codeUnits) => codeUnits * 6 + 2;
		exceedsSemanticPrimitiveStringByteBudget = (strings) => {
			let total = 0;
			for (const value of strings) {
				total += jsonStringBytesFromLength(value.length);
				if (total > 1048576) return true;
			}
			return false;
		};
		exceedsSemanticPrimitiveAdditionByteBudget = (left, right) => {
			let total = 0;
			for (const leftValue of left) {
				for (const rightValue of right) {
					if (typeof leftValue !== "string" && typeof rightValue !== "string") continue;
					const length = String(leftValue).length + String(rightValue).length;
					total += jsonStringBytesFromLength(length);
					if (total > 1048576) return true;
				}
			}
			return false;
		};
		exceedsSemanticTemplateByteBudget = (prefixes, suffixes) => {
			let total = 0;
			for (const prefix of prefixes) {
				for (const suffix of suffixes) {
					total += jsonStringBytesFromLength(prefix.length + suffix.length);
					if (total > 1048576) return true;
				}
			}
			return false;
		};
		semanticResourceLimitUnknown = (resourceLimit) => ({
			status: "unknown",
			reason: RESOURCE_LIMIT_REASON[resourceLimit],
			resourceLimit
		});
		semanticResourceLimitReason = (resourceLimit) => RESOURCE_LIMIT_REASON[resourceLimit];
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticPropertyPaths.js
function joinSemanticPropertyPaths(previous, incoming) {
	if (previous.length !== incoming.length) return undefined;
	const joined = previous.map((key, index) => joinPropertySelections(key, incoming[index]));
	return joined.every((key, index) => key === previous[index]) ? previous : joined;
}
var joinPropertySelections, semanticArrayIndex, semanticPropertyPathKeyMatches, coverageNode, SemanticPropertyPathCoverage, keyCovers;
function init_javascriptSemanticPropertyPaths() {
	return (init_javascriptSemanticPropertyPaths = __esmMin((() => {
		joinPropertySelections = (previous, incoming) => {
			if (keyCovers(previous, incoming)) return previous;
			if (keyCovers(incoming, previous)) return incoming;
			if (previous === null || incoming === null) return null;
			if (typeof previous !== "object" && typeof incoming !== "object") return null;
			if (typeof previous === "object" && typeof incoming === "object") return {
				excludedKeys: previous.excludedKeys.filter((key) => incoming.excludedKeys.includes(key)),
				...previous.startIndex === undefined || incoming.startIndex === undefined ? {} : { startIndex: Math.min(previous.startIndex, incoming.startIndex) }
			};
			const selected = typeof previous === "object" ? previous : incoming;
			const scalar = typeof previous === "object" ? incoming : previous;
			if (typeof selected !== "object" || typeof scalar === "object") return null;
			const index = semanticArrayIndex(scalar);
			return {
				excludedKeys: selected.excludedKeys.filter((key) => key !== String(scalar)),
				...selected.startIndex === undefined || index === null ? {} : { startIndex: Math.min(selected.startIndex, index) }
			};
		};
		semanticArrayIndex = (key) => {
			const index = Number(key);
			return Number.isInteger(index) && index >= 0 && index < 4294967295 && String(index) === String(key) ? index : null;
		};
		semanticPropertyPathKeyMatches = (key, name) => {
			if (key === null) return true;
			if (typeof key !== "object") return String(key) === name;
			if (key.excludedKeys.includes(name)) return false;
			if (key.startIndex === undefined) return true;
			const index = semanticArrayIndex(name);
			return index !== null && index >= key.startIndex;
		};
		coverageNode = () => ({
			terminal: false,
			exact: new Map(),
			selectors: new Map()
		});
		SemanticPropertyPathCoverage = class {
			#root = coverageNode();
			/** Match optional per-slot receiver identities along the covering prefix. */
			retain(path, contexts) {
				if (this.covers(path, contexts)) return false;
				let node = this.#root;
				for (const [offset, key] of path.entries()) {
					const context = contexts?.[offset];
					if (key !== null && typeof key !== "object") {
						const name = JSON.stringify([String(key), context]);
						let child = node.exact.get(name);
						if (child === undefined) {
							child = coverageNode();
							node.exact.set(name, child);
						}
						node = child;
					} else {
						const identity = JSON.stringify([key, context]);
						let selected = node.selectors.get(identity);
						if (selected === undefined) {
							selected = {
								key,
								context,
								node: coverageNode()
							};
							node.selectors.set(identity, selected);
						}
						node = selected.node;
					}
				}
				node.terminal = true;
				node.exact.clear();
				node.selectors.clear();
				return true;
			}
			/** Query retained prefixes without changing the coverage index. */
			covers(path, contexts) {
				const pending = [{
					node: this.#root,
					offset: 0
				}];
				while (pending.length > 0) {
					const current = pending.pop();
					if (current === undefined) break;
					if (current.node.terminal) return true;
					const key = path[current.offset];
					if (key === undefined) continue;
					const context = contexts?.[current.offset];
					if (key !== null && typeof key !== "object") {
						const exact = current.node.exact.get(JSON.stringify([String(key), context]));
						if (exact !== undefined) pending.push({
							node: exact,
							offset: current.offset + 1
						});
					}
					for (const selected of current.node.selectors.values()) {
						if (selected.context === context && keyCovers(selected.key, key)) pending.push({
							node: selected.node,
							offset: current.offset + 1
						});
					}
				}
				return false;
			}
		};
		keyCovers = (covering, key) => {
			if (covering === null) return true;
			if (key === null) return false;
			if (typeof key !== "object") return typeof covering === "object" ? semanticPropertyPathKeyMatches(covering, String(key)) : String(covering) === String(key);
			return typeof covering === "object" && covering.excludedKeys.every((name) => key.excludedKeys.includes(name)) && (covering.startIndex === undefined || key.startIndex !== undefined && covering.startIndex <= key.startIndex);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptAstValues.js
/** Visit binding and member leaves in direct and destructuring write targets. */
function* semanticWriteTargets(root) {
	const pending = [root];
	while (pending.length > 0) {
		const next = pending.pop();
		if (next === undefined) break;
		const node = unwrapJavaScriptExpression(next).node;
		if (t.isIdentifier(node) || t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) yield node;
		else if (t.isRestElement(node)) pending.push(node.argument);
		else if (t.isAssignmentPattern(node)) pending.push(node.left);
		else if (t.isArrayPattern(node)) {
			for (const element of node.elements.toReversed()) if (element !== null) pending.push(element);
		} else if (t.isObjectPattern(node)) {
			for (const property of node.properties.toReversed()) pending.push(t.isRestElement(property) ? property.argument : property.value);
		}
	}
}
var isRuntimeJavaScriptClassProperty, runtimeFunctionParameters, javaScriptExpressionWrapperTarget, unwrapJavaScriptExpression, readExactJavaScriptLiteral, propertyName, semanticStaticPropertyName, semanticStaticPropertyKey, staticJavaScriptTruthiness, isNullishJavaScriptSyntax, objectDataPropertyValue, PROPERTYLESS_UNARY, PROPERTYLESS_BINARY, primitiveOwnKeys, UNKNOWN_STATIC_OBJECT_MEMBER, isObjectPrototypeSetter, appendStaticObjectMembers, staticObjectMembers, staticObjectPropertySource, readStaticObjectProperty, staticObjectPropertyReader, staticObjectProperty, staticObjectPropertyNames, semanticFinalObjectProperty, semanticFinalObjectStringProperty, semanticObjectPatternKeys, semanticWriteSiteTarget, semanticWriteSiteReadsFirst, semanticWrappedWriteSite, javascriptDisplayText, semanticMemberChain;
function init_javascriptAstValues() {
	return (init_javascriptAstValues = __esmMin((() => {
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticPropertyPaths();
		isRuntimeJavaScriptClassProperty = (node) => t.isClassProperty(node) && node.declare !== true && node.abstract !== true;
		runtimeFunctionParameters = (node) => t.isIdentifier(node.params[0], { name: "this" }) ? node.params.slice(1) : node.params;
		javaScriptExpressionWrapperTarget = (node) => t.isParenthesizedExpression(node) || t.isTSAsExpression(node) || t.isTSTypeAssertion(node) || t.isTSNonNullExpression(node) || t.isTSSatisfiesExpression(node) || t.isTSInstantiationExpression(node) || t.isTypeCastExpression(node) ? node.expression : undefined;
		unwrapJavaScriptExpression = (node, options) => {
			let current = node;
			let depth = 0;
			for (;;) {
				const target = javaScriptExpressionWrapperTarget(current);
				if (target === undefined) break;
				if (options?.stopAtParentheses === true && (t.isParenthesizedExpression(current) || current.extra?.parenthesized === true)) break;
				current = target;
				depth += 1;
			}
			return {
				node: current,
				depth
			};
		};
		readExactJavaScriptLiteral = (node) => {
			node = unwrapJavaScriptExpression(node).node;
			if (t.isStringLiteral(node)) return {
				found: true,
				value: node.value
			};
			if (t.isNumericLiteral(node) && Number.isFinite(node.value)) return {
				found: true,
				value: node.value
			};
			if (t.isBooleanLiteral(node)) return {
				found: true,
				value: node.value
			};
			if (t.isNullLiteral(node)) return {
				found: true,
				value: null
			};
			if (t.isUnaryExpression(node) && (node.operator === "+" || node.operator === "-")) {
				const operand = unwrapJavaScriptExpression(node.argument).node;
				if (t.isNumericLiteral(operand)) {
					const value = node.operator === "-" ? -operand.value : operand.value;
					if (Number.isFinite(value) && !Object.is(value, -0)) return {
						found: true,
						value
					};
				}
			}
			if (t.isTemplateLiteral(node) && node.expressions.length === 0 && node.quasis.length === 1) {
				const cooked = node.quasis[0]?.value.cooked;
				return cooked === null || cooked === undefined ? { found: false } : {
					found: true,
					value: cooked
				};
			}
			return { found: false };
		};
		propertyName = (node) => {
			if (t.isIdentifier(node)) return node.name;
			if (t.isStringLiteral(node) || t.isNumericLiteral(node)) return String(node.value);
			return "";
		};
		semanticStaticPropertyName = (property, computed) => semanticStaticPropertyKey(property, computed) ?? "";
		semanticStaticPropertyKey = (property, computed) => {
			property = unwrapJavaScriptExpression(property).node;
			if (t.isStringLiteral(property) || t.isNumericLiteral(property) || t.isBooleanLiteral(property)) return String(property.value);
			if (t.isNullLiteral(property)) return "null";
			if (t.isBigIntLiteral(property)) return String(property.value);
			if (t.isUnaryExpression(property, { operator: "void" })) return "undefined";
			if (t.isUnaryExpression(property, { operator: "+" })) {
				const argument = unwrapJavaScriptExpression(property.argument).node;
				if (t.isNumericLiteral(argument)) return String(argument.value);
			}
			if (t.isUnaryExpression(property, { operator: "-" })) {
				const argument = unwrapJavaScriptExpression(property.argument).node;
				if (t.isNumericLiteral(argument)) return String(-argument.value);
				if (t.isBigIntLiteral(argument)) return String(-BigInt(argument.value));
			}
			if (t.isTemplateLiteral(property) && property.expressions.length === 0 && property.quasis.length === 1) {
				const cooked = property.quasis[0]?.value.cooked;
				return cooked === null || cooked === undefined ? null : cooked;
			}
			return !computed && t.isIdentifier(property) ? property.name : null;
		};
		staticJavaScriptTruthiness = (node) => {
			const value = unwrapJavaScriptExpression(node).node;
			if (t.isBooleanLiteral(value)) return value.value;
			if (t.isNullLiteral(value)) return false;
			if (t.isStringLiteral(value)) return value.value.length > 0;
			if (t.isNumericLiteral(value)) return value.value !== 0 && !Number.isNaN(value.value);
			if (t.isBigIntLiteral(value)) return String(value.value) !== "0";
			if (t.isUnaryExpression(value) && value.operator === "-" && t.isNumericLiteral(value.argument)) return value.argument.value !== 0 && !Number.isNaN(value.argument.value);
			if (t.isObjectExpression(value) || t.isArrayExpression(value) || t.isFunctionExpression(value) || t.isArrowFunctionExpression(value)) return true;
			return undefined;
		};
		isNullishJavaScriptSyntax = (node) => {
			node = unwrapJavaScriptExpression(node).node;
			return t.isNullLiteral(node) || t.isUnaryExpression(node, { operator: "void" });
		};
		objectDataPropertyValue = (property) => t.isObjectProperty(property) ? property.value : property.kind === "method" ? property : undefined;
		PROPERTYLESS_UNARY = new Set([
			"+",
			"-",
			"~",
			"!",
			"void",
			"delete"
		]);
		PROPERTYLESS_BINARY = new Set([
			"-",
			"*",
			"/",
			"%",
			"**",
			"<<",
			">>",
			">>>",
			"|",
			"^",
			"&",
			"==",
			"!=",
			"===",
			"!==",
			"<",
			"<=",
			">",
			">=",
			"in",
			"instanceof"
		]);
		primitiveOwnKeys = (node, isNullish) => {
			if (t.isStringLiteral(node) || t.isTemplateLiteral(node) || t.isUnaryExpression(node) && node.operator === "typeof" || t.isBinaryExpression(node) && node.operator === "+") return "indices";
			return t.isNumericLiteral(node) || t.isBooleanLiteral(node) || t.isBigIntLiteral(node) || t.isNullLiteral(node) || t.isUnaryExpression(node) && PROPERTYLESS_UNARY.has(node.operator) || t.isUpdateExpression(node) || t.isBinaryExpression(node) && PROPERTYLESS_BINARY.has(node.operator) || isNullish?.(node) === true ? "none" : null;
		};
		UNKNOWN_STATIC_OBJECT_MEMBER = { kind: "unknown" };
		isObjectPrototypeSetter = (property, key = semanticStaticPropertyKey(property.key, property.computed)) => t.isObjectProperty(property) && !property.computed && !property.shorthand && key === "__proto__";
		appendStaticObjectMembers = (members, object, depth, isNullish) => {
			for (const property of object.properties) {
				if (!t.isSpreadElement(property)) {
					const key = semanticStaticPropertyKey(property.key, property.computed);
					if (t.isObjectProperty(property) && isObjectPrototypeSetter(property, key)) {
						if (depth === 0) {
							const prototype = unwrapJavaScriptExpression(property.value).node;
							const primitive = primitiveOwnKeys(prototype, isNullish);
							members.push({
								kind: "prototype-setter",
								prototype: t.isNullLiteral(prototype) ? "null" : primitive !== null ? "ignored" : "unknown"
							});
						}
						continue;
					}
					members.push({
						kind: "property",
						property,
						key
					});
					continue;
				}
				const { node: spread, depth: wrappers } = unwrapJavaScriptExpression(property.argument);
				if (t.isObjectExpression(spread)) {
					const nextDepth = depth + wrappers + 1;
					if (nextDepth > 256 || spread.properties.some((entry) => t.isObjectMethod(entry, { kind: "get" }))) {
						members.push(UNKNOWN_STATIC_OBJECT_MEMBER);
						continue;
					}
					appendStaticObjectMembers(members, spread, nextDepth, isNullish);
					continue;
				}
				if (t.isArrayExpression(spread)) {
					let firstSpread = -1;
					let hasElements = false;
					for (let index = 0; index < spread.elements.length; index++) {
						const element = spread.elements[index];
						if (element == null) continue;
						hasElements = true;
						if (t.isSpreadElement(element)) {
							firstSpread = index;
							break;
						}
					}
					if (hasElements) members.push({
						kind: "array-indices",
						elements: spread.elements,
						firstSpread
					});
					continue;
				}
				const primitive = primitiveOwnKeys(spread, isNullish);
				if (primitive === "indices") {
					const literal = readExactJavaScriptLiteral(spread);
					const length = literal.found && typeof literal.value === "string" ? literal.value.length : null;
					if (length !== 0) members.push({
						kind: "primitive-indices",
						length
					});
					continue;
				}
				if (primitive === "none" || t.isFunctionExpression(spread) || t.isArrowFunctionExpression(spread) || t.isRegExpLiteral(spread)) continue;
				members.push(UNKNOWN_STATIC_OBJECT_MEMBER);
			}
		};
		staticObjectMembers = (object, depth, isNullish) => {
			const members = [];
			appendStaticObjectMembers(members, object, depth, isNullish);
			return members;
		};
		staticObjectPropertySource = (object, isNullish) => object === undefined ? "missing" : t.isObjectExpression(object) ? staticObjectMembers(object, 0, isNullish) : "dynamic";
		readStaticObjectProperty = (source, name) => {
			if (typeof source === "string") return { status: source };
			let prototypeMaySupply = false;
			for (let index = source.length - 1; index >= 0; index--) {
				const member = source[index];
				if (member.kind === "prototype-setter") {
					prototypeMaySupply ||= member.prototype === "unknown";
					continue;
				}
				if (member.kind === "unknown") return { status: "dynamic" };
				if (member.kind === "primitive-indices") {
					const index = semanticArrayIndex(name);
					if (index !== null && (member.length === null || index < member.length)) return { status: "dynamic" };
					continue;
				}
				if (member.kind === "array-indices") {
					const index = semanticArrayIndex(name);
					if (index !== null && (member.firstSpread >= 0 && index >= member.firstSpread || index < member.elements.length && member.elements[index] != null)) return { status: "dynamic" };
					continue;
				}
				const { property, key } = member;
				if (key === null) return { status: "dynamic" };
				if (key !== name) continue;
				const value = objectDataPropertyValue(property);
				return value === undefined ? { status: "dynamic" } : {
					status: "explicit",
					property,
					value
				};
			}
			return prototypeMaySupply ? { status: "dynamic" } : { status: "missing" };
		};
		staticObjectPropertyReader = (object, isNullish) => {
			const source = staticObjectPropertySource(object, isNullish);
			return (name) => readStaticObjectProperty(source, name);
		};
		staticObjectProperty = (object, name, isNullish) => readStaticObjectProperty(staticObjectPropertySource(object, isNullish), name);
		staticObjectPropertyNames = (object, isNullish) => {
			if (object === undefined) return { status: "missing" };
			if (!t.isObjectExpression(object)) return { status: "dynamic" };
			const names = new Set();
			let complete = true;
			for (const member of staticObjectMembers(object, 0, isNullish)) {
				if (member.kind === "prototype-setter") continue;
				if (member.kind === "unknown" || member.kind === "primitive-indices" || member.kind === "array-indices") {
					complete = false;
					continue;
				}
				const { key } = member;
				if (key === null) {
					complete = false;
					continue;
				}
				names.add(key);
			}
			return complete ? {
				status: "complete",
				names: [...names]
			} : {
				status: "partial",
				names: [...names]
			};
		};
		semanticFinalObjectProperty = (node, key) => {
			const property = staticObjectProperty(node, key);
			return property.status === "explicit" ? property.value : undefined;
		};
		semanticFinalObjectStringProperty = (node, key) => {
			const value = semanticFinalObjectProperty(node, key);
			return t.isStringLiteral(value) ? value.value : undefined;
		};
		semanticObjectPatternKeys = (pattern) => pattern.properties.flatMap((property) => {
			if (t.isRestElement(property)) return [];
			const key = semanticStaticPropertyKey(property.key, property.computed);
			return key === null ? [] : [key];
		});
		semanticWriteSiteTarget = (node) => {
			if (t.isAssignmentExpression(node)) return node.left;
			if (t.isUpdateExpression(node)) return node.argument;
			if (t.isUnaryExpression(node, { operator: "delete" })) return node.argument;
			if (t.isForOfStatement(node) || t.isForInStatement(node)) return node.left;
			return null;
		};
		semanticWriteSiteReadsFirst = (site) => t.isAssignmentExpression(site) && site.operator !== "=" || t.isUpdateExpression(site);
		semanticWrappedWriteSite = (node, parent, ancestors) => {
			const chain = ancestors.at(-1) === parent ? ancestors : [...ancestors, parent];
			for (let index = chain.length - 1; index >= 0; index -= 1) {
				const candidate = chain[index];
				if (candidate === undefined) return null;
				const target = semanticWriteSiteTarget(candidate);
				if (target !== null) return unwrapJavaScriptExpression(target).node === node ? candidate : null;
				if (unwrapJavaScriptExpression(candidate).depth === 0) return null;
			}
			return null;
		};
		javascriptDisplayText = (value) => value === "" ? "\"\"" : value;
		semanticMemberChain = (node, admit) => {
			const members = [];
			let current = node;
			while (current !== null && current !== undefined) {
				current = unwrapJavaScriptExpression(current).node;
				if (admit?.(current) === false) return undefined;
				if (!t.isMemberExpression(current) && !t.isOptionalMemberExpression(current)) break;
				const member = semanticStaticPropertyKey(current.property, current.computed);
				if (member === null || !t.isNode(current.object)) return undefined;
				members.push(member);
				current = current.object;
			}
			return {
				root: current,
				members: members.reverse()
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptModuleDeclaration.js
var isErasedJavaScriptDeclaration, isUnmodeledJavaScriptRuntimeScope, isTypeOnlyImportDeclaration, isTypeOnlyExportDeclaration, semanticStaticModuleSource, semanticImportEqualsSpecifier, isTypeOnlyImportSpecifier, isTypeOnlyExportSpecifier, semanticRuntimeExportValueSources, hasOnlyInlineTypeImportSpecifiers, hasOnlyInlineTypeExportSpecifiers, hasUncertainTypeOnlyModuleSideEffect;
function init_javascriptModuleDeclaration() {
	return (init_javascriptModuleDeclaration = __esmMin((() => {
		init_javascriptAstValues();
		isErasedJavaScriptDeclaration = (node) => t.isTSInterfaceDeclaration(node) || t.isTSTypeAliasDeclaration(node) || t.isTSDeclareFunction(node) || (t.isVariableDeclaration(node) || t.isClassDeclaration(node) || t.isTSEnumDeclaration(node) || t.isTSModuleDeclaration(node)) && node.declare === true;
		isUnmodeledJavaScriptRuntimeScope = (node) => t.isTSModuleDeclaration(node) || t.isTSEnumDeclaration(node);
		isTypeOnlyImportDeclaration = (node) => node.importKind === "type" || node.importKind === "typeof";
		isTypeOnlyExportDeclaration = (node) => node.exportKind === "type" || t.isExportNamedDeclaration(node) && node.declaration != null && isErasedJavaScriptDeclaration(node.declaration);
		semanticStaticModuleSource = (node) => {
			if (t.isImportDeclaration(node)) return isTypeOnlyImportDeclaration(node) ? null : node.source;
			if (t.isExportAllDeclaration(node) || t.isExportNamedDeclaration(node)) return isTypeOnlyExportDeclaration(node) ? null : node.source ?? null;
			return null;
		};
		semanticImportEqualsSpecifier = (node) => node.importKind !== "type" && t.isTSExternalModuleReference(node.moduleReference) && t.isStringLiteral(node.moduleReference.expression) ? node.moduleReference.expression.value : null;
		isTypeOnlyImportSpecifier = (node) => node.importKind === "type" || node.importKind === "typeof";
		isTypeOnlyExportSpecifier = (node) => node.exportKind === "type";
		semanticRuntimeExportValueSources = (node) => {
			if (t.isExportDefaultDeclaration(node)) return isErasedJavaScriptDeclaration(node.declaration) ? [] : [node.declaration];
			if (!t.isExportNamedDeclaration(node) || node.source != null || isTypeOnlyExportDeclaration(node)) return [];
			const values = [];
			if (t.isVariableDeclaration(node.declaration)) for (const declaration of node.declaration.declarations) values.push(...semanticWriteTargets(declaration.id));
			else if ((t.isFunctionDeclaration(node.declaration) || t.isClassDeclaration(node.declaration)) && node.declaration.id != null) values.push(node.declaration.id);
			for (const specifier of node.specifiers) if (t.isExportSpecifier(specifier) && !isTypeOnlyExportSpecifier(specifier)) values.push(specifier.local);
			return values;
		};
		hasOnlyInlineTypeImportSpecifiers = (node) => !isTypeOnlyImportDeclaration(node) && node.specifiers.length > 0 && node.specifiers.every((specifier) => t.isImportSpecifier(specifier) && isTypeOnlyImportSpecifier(specifier));
		hasOnlyInlineTypeExportSpecifiers = (node) => !isTypeOnlyExportDeclaration(node) && node.source != null && node.specifiers.length > 0 && node.specifiers.every((specifier) => t.isExportSpecifier(specifier) && isTypeOnlyExportSpecifier(specifier));
		hasUncertainTypeOnlyModuleSideEffect = (program) => program.body.some((node) => t.isImportDeclaration(node) && hasOnlyInlineTypeImportSpecifiers(node) || t.isExportNamedDeclaration(node) && hasOnlyInlineTypeExportSpecifiers(node));
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticTraversal.js
/** Cooperative value-only view of the same deterministic AST traversal. */
function* traverseJavaScriptValueAstSteps(root, erasedSyntaxNodes, visitor) {
	if (erasedSyntaxNodes.has(root)) return;
	yield* traverseJavaScriptAstSteps(root, {
		...visitor,
		skip: (node) => erasedSyntaxNodes.has(node) || visitor.skip?.(node) === true
	});
}
/**
* {@link traverseJavaScriptAst} with a yield every 1,024 visited nodes, so a
* caller can serve control messages during one large traversal. Visit order
* and callbacks are identical.
*/
function* traverseJavaScriptAstSteps(root, visitor) {
	const ancestors = [];
	const enter = (node, parent) => {
		visitor.enter(node, parent, () => [...ancestors]);
		ancestors.push(node);
		return {
			node,
			parent,
			children: childNodes(node),
			nextIndex: 0
		};
	};
	const pending = [enter(root, null)];
	let visited = 1;
	while (pending.length > 0) {
		const current = pending.at(-1);
		if (current === undefined) break;
		const child = current.children[current.nextIndex];
		if (child !== undefined) {
			current.nextIndex += 1;
			if (visited % 1024 === 0) yield;
			visited += 1;
			if (visitor.skip?.(child) === true) continue;
			pending.push(enter(child, current.node));
		} else {
			visitor.exit?.(current.node, current.parent);
			ancestors.pop();
			pending.pop();
		}
	}
}
var isErasedJavaScriptValueChild, traverseJavaScriptAst, traverseJavaScriptValueAst, completeSemanticSteps, childNodes, javaScriptAstChildKeys;
function init_javascriptSemanticTraversal() {
	return (init_javascriptSemanticTraversal = __esmMin((() => {
		init_javascriptModuleDeclaration();
		isErasedJavaScriptValueChild = (node, parent) => {
			if (isErasedJavaScriptDeclaration(node) || t.isTSType(node) || t.isTSTypeElement(node) || t.isTSDeclareMethod(node) || t.isTSTypeAnnotation(node) || t.isTSTypeParameterDeclaration(node) || t.isTSTypeParameterInstantiation(node) || t.isTSClassImplements(node) || t.isTSInterfaceHeritage(node) || t.isTSInterfaceBody(node) || t.isImportDeclaration(node) && isTypeOnlyImportDeclaration(node) || (t.isExportNamedDeclaration(node) || t.isExportAllDeclaration(node)) && isTypeOnlyExportDeclaration(node) || t.isImportSpecifier(node) && isTypeOnlyImportSpecifier(node) || t.isExportSpecifier(node) && isTypeOnlyExportSpecifier(node) || t.isTSImportEqualsDeclaration(node) && node.importKind === "type") return true;
			return t.isClassProperty(parent) && (parent.declare === true || parent.abstract === true) && !t.isDecorator(node) && !(node === parent.key && parent.computed === true && (parent.decorators?.length ?? 0) > 0);
		};
		traverseJavaScriptAst = (root, visitor) => completeSemanticSteps(traverseJavaScriptAstSteps(root, visitor));
		traverseJavaScriptValueAst = (root, erasedSyntaxNodes, visitor) => completeSemanticSteps(traverseJavaScriptValueAstSteps(root, erasedSyntaxNodes, visitor));
		completeSemanticSteps = (steps) => {
			for (;;) {
				const step = steps.next();
				if (step.done === true) return step.value;
			}
		};
		childNodes = (node) => {
			const keys = javaScriptAstChildKeys(node);
			const children = [];
			for (const key of keys) {
				const value = Reflect.get(node, key);
				if (t.isNode(value)) {
					children.push(value);
					continue;
				}
				if (!Array.isArray(value)) continue;
				for (const item of value) {
					if (t.isNode(item)) children.push(item);
				}
			}
			return children;
		};
		javaScriptAstChildKeys = (node) => t.VISITOR_KEYS[node.type] ?? [];
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticEvaluationOrder.js
var preserveGrouping, semanticComputedMethodKey, semanticIterationCardinality, delayedInstanceFieldValue, semanticBranchMayBeSkipped, optionalChainMayShortCircuit, emptyAbruptLabels, emptyAbruptSummary, abruptSummaries, abruptPrefixes, abruptSummary, semanticPriorStatementMayExit;
function init_javascriptSemanticEvaluationOrder() {
	return (init_javascriptSemanticEvaluationOrder = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticTraversal();
		preserveGrouping = { stopAtParentheses: true };
		semanticComputedMethodKey = (parent, child) => (t.isObjectMethod(parent) || t.isClassMethod(parent)) && parent.computed && parent.key === child;
		semanticIterationCardinality = (loop, prototypeMayAffectEnumeration) => {
			const iterable = unwrapJavaScriptExpression(loop.right).node;
			const literal = readExactJavaScriptLiteral(iterable);
			if (t.isForOfStatement(loop)) {
				if (prototypeMayAffectEnumeration !== false) return "unknown";
				if (t.isArrayExpression(iterable)) {
					if (iterable.elements.length === 0) return "empty";
					if (iterable.elements.some((element) => element === null || !t.isSpreadElement(element))) return "nonempty";
					return "unknown";
				}
				if (literal.found && typeof literal.value === "string") return literal.value.length === 0 ? "empty" : "nonempty";
				return "unknown";
			}
			if (t.isObjectExpression(iterable)) {
				let prototype;
				for (const property of iterable.properties) {
					if (t.isSpreadElement(property)) return "unknown";
					const key = semanticStaticPropertyKey(property.key, property.computed);
					if (t.isObjectProperty(property) && !property.computed && !property.shorthand && key === "__proto__") {
						prototype = unwrapJavaScriptExpression(property.value).node;
						continue;
					}
					if (key === null) return "unknown";
					return "nonempty";
				}
				if (t.isNullLiteral(prototype)) return "empty";
				if (prototype !== undefined && !readExactJavaScriptLiteral(prototype).found) return "unknown";
				return prototypeMayAffectEnumeration === false ? "empty" : "unknown";
			}
			if (literal.found && literal.value === null) return "empty";
			if (literal.found && typeof literal.value === "string" && literal.value.length > 0) return "nonempty";
			if (literal.found) return prototypeMayAffectEnumeration === false ? "empty" : "unknown";
			return "unknown";
		};
		delayedInstanceFieldValue = (parent, child) => (t.isClassProperty(parent) || t.isClassPrivateProperty(parent) || t.isClassAccessorProperty(parent)) && !parent.static && parent.value === child;
		semanticBranchMayBeSkipped = (parent, child) => {
			if (delayedInstanceFieldValue(parent, child)) return true;
			if (t.isIfStatement(parent)) return child === parent.consequent || child === parent.alternate;
			if (t.isSwitchCase(parent)) return true;
			if (t.isTryStatement(parent)) return child === parent.block || child === parent.handler;
			if (t.isForStatement(parent)) return child === parent.body || child === parent.update;
			if (t.isWhileStatement(parent)) return child === parent.body;
			if (t.isDoWhileStatement(parent)) return child === parent.test;
			if (t.isForInStatement(parent) || t.isForOfStatement(parent)) return child === parent.left || child === parent.body;
			if (t.isLogicalExpression(parent)) return child === parent.right;
			if (t.isAssignmentPattern(parent)) return child === parent.right;
			if (t.isAssignmentExpression(parent)) return [
				"&&=",
				"||=",
				"??="
			].includes(parent.operator) && child === parent.right;
			if (t.isConditionalExpression(parent)) return child === parent.consequent || child === parent.alternate;
			if (t.isOptionalCallExpression(parent) || t.isCallExpression(parent)) return parent.arguments.includes(child) && (t.isOptionalCallExpression(parent) && parent.optional || optionalChainMayShortCircuit(parent.callee));
			if (t.isOptionalMemberExpression(parent)) return parent.computed && child === parent.property && (parent.optional || optionalChainMayShortCircuit(parent.object));
			return false;
		};
		optionalChainMayShortCircuit = (expression) => {
			let current = expression;
			while (true) {
				if (current.extra?.parenthesized === true) return false;
				const unwrapped = unwrapJavaScriptExpression(current, preserveGrouping).node;
				if (unwrapped !== current) {
					current = unwrapped;
					continue;
				}
				if (t.isOptionalMemberExpression(current)) {
					if (current.optional) return true;
					current = current.object;
				} else if (t.isMemberExpression(current)) current = current.object;
				else if (t.isOptionalCallExpression(current)) {
					if (current.optional) return true;
					current = current.callee;
				} else if (t.isCallExpression(current)) current = current.callee;
				else return false;
			}
		};
		emptyAbruptLabels = new Set();
		emptyAbruptSummary = {
			breaks: emptyAbruptLabels,
			continues: emptyAbruptLabels
		};
		abruptSummaries = new WeakMap();
		abruptPrefixes = new WeakMap();
		abruptSummary = (root) => {
			const pending = [{
				node: root,
				visited: false
			}];
			while (pending.length > 0) {
				const { node, visited } = pending.pop();
				if (abruptSummaries.has(node)) continue;
				const children = t.isFunction(node) || t.isClass(node) ? [] : childNodes(node).filter((child) => t.isStatement(child) || t.isSwitchCase(child) || t.isCatchClause(child));
				if (!visited) {
					pending.push({
						node,
						visited: true
					});
					for (const child of children) if (!abruptSummaries.has(child)) pending.push({
						node: child,
						visited: false
					});
					continue;
				}
				let breaks, continues;
				if (t.isBreakStatement(node)) (breaks ??= new Set()).add(node.label?.name ?? null);
				if (t.isContinueStatement(node)) (continues ??= new Set()).add(node.label?.name ?? null);
				for (const child of children) {
					const summary = abruptSummaries.get(child);
					for (const label of summary.breaks) (breaks ??= new Set()).add(label);
					for (const label of summary.continues) (continues ??= new Set()).add(label);
				}
				if (t.isLoop(node) || t.isSwitchStatement(node)) breaks?.delete(null);
				if (t.isLoop(node)) continues?.delete(null);
				if (t.isLabeledStatement(node)) {
					breaks?.delete(node.label.name);
					continues?.delete(node.label.name);
				}
				abruptSummaries.set(node, (breaks?.size ?? 0) > 0 || (continues?.size ?? 0) > 0 ? {
					breaks: breaks ?? emptyAbruptLabels,
					continues: continues ?? emptyAbruptLabels
				} : emptyAbruptSummary);
			}
			return abruptSummaries.get(root);
		};
		semanticPriorStatementMayExit = (parent, child) => {
			if (!t.isBlockStatement(parent) && !t.isProgram(parent)) return false;
			let skipped = abruptPrefixes.get(parent);
			if (skipped === undefined) {
				const prefixes = new Set();
				let exits = false;
				for (const statement of parent.body) {
					if (exits) prefixes.add(statement);
					const summary = abruptSummary(statement);
					exits ||= summary.breaks.size > 0 || summary.continues.size > 0;
				}
				skipped = prefixes;
				abruptPrefixes.set(parent, skipped);
			}
			return skipped.has(child);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticState.js
var recordSemanticValueLimit, semanticStableInitializer, currentSemanticScope, semanticScopeId, semanticBindingId, resolveSemanticBindingState, semanticResolutionBlocked, semanticScopeForNode, semanticBindingLookupFromScope, semanticBindingLookupAt, resolveSemanticBindingFromScope, semanticUnscopablesKey, semanticWithRequireLookup, semanticWithPropertyName, finalSemanticWithSymbolProperty, semanticWithPrototypeKind, finalSemanticWithStringProperty, isSemanticWithPrimitive, semanticVariableScope, isUnshadowedGlobal, isUnmodifiedCommonJsWrapperBinding, semanticBindingHasPriorValueWrite, commonJsWrapperBindingDeclaration;
function init_javascriptSemanticState() {
	return (init_javascriptSemanticState = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticMutationInitializers();
		recordSemanticValueLimit = (state, value) => {
			if (value.status === "unknown" && value.resourceLimit !== undefined) state.valueResourceLimits.add(value.resourceLimit);
		};
		semanticStableInitializer = (binding, state) => {
			const [initializer] = binding?.initializers ?? [];
			const [definition] = binding?.definitions ?? [];
			return binding !== undefined && (definition?.kind === "variable" && binding.definitions.every(({ kind }) => kind === "variable") || binding.definitions.length === 1 && (definition?.kind === "function" || definition?.kind === "class")) && binding.initializers.length === 1 && initializer !== undefined && !state.conditionallySkippedExpressions.has(initializer.node) ? initializer : undefined;
		};
		currentSemanticScope = (stack) => {
			const scope = stack.at(-1);
			if (scope === undefined) throw new TypeError("Missing semantic scope");
			return scope;
		};
		semanticScopeId = (kind, node) => `scope:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`;
		semanticBindingId = (scopeId, name) => `${scopeId}:binding:${encodeURIComponent(name)}`;
		resolveSemanticBindingState = (state, node, name) => {
			const lookup = semanticBindingLookupAt(state, node, name);
			return lookup.kind === "binding" ? lookup.binding : undefined;
		};
		semanticResolutionBlocked = (state, node, name) => {
			const lookup = semanticBindingLookupAt(state, node, name);
			return lookup.kind !== "binding" && lookup.kind !== "ambient";
		};
		semanticScopeForNode = (state, node) => {
			let candidate = node;
			while (candidate !== undefined) {
				const scope = state.scopeByNode.get(candidate);
				if (scope !== undefined) {
					let descendant = node;
					while (descendant !== undefined && descendant !== candidate) {
						state.scopeByNode.set(descendant, scope);
						descendant = state.parentsByNode.get(descendant);
					}
					return scope;
				}
				candidate = state.parentsByNode.get(candidate);
			}
			return undefined;
		};
		semanticBindingLookupFromScope = (scope, name, state) => {
			let uncertain = false;
			while (scope !== undefined) {
				const binding = scope.bindings.get(name);
				if (binding !== undefined) return {
					kind: uncertain ? "uncertain-binding" : "binding",
					binding
				};
				if (name === "arguments" && scope.implicitArguments === true) return { kind: "implicit-arguments" };
				if (!scope.bindingsComplete) {
					if (scope.dynamicWithStatement === undefined) return { kind: "unknown" };
					const lookup = semanticWithRequireLookup(state, scope.dynamicWithStatement, name);
					if (lookup === "captures") return { kind: "captured" };
					if (lookup === "unknown") uncertain = true;
				}
				scope = scope.parentScopeId === null ? undefined : state.scopesById.get(scope.parentScopeId);
			}
			return { kind: uncertain ? "uncertain-ambient" : "ambient" };
		};
		semanticBindingLookupAt = (state, node, name) => semanticBindingLookupFromScope(semanticScopeForNode(state, node), name, state);
		resolveSemanticBindingFromScope = (scope, name, state) => {
			const lookup = semanticBindingLookupFromScope(scope, name, state);
			return lookup.kind === "binding" ? lookup.binding : undefined;
		};
		semanticUnscopablesKey = Symbol("semantic-unscopables-key");
		semanticWithRequireLookup = (state, statement, name) => {
			if (name !== "require") return "unknown";
			const object = unwrapJavaScriptExpression(statement.object).node;
			if (!t.isObjectExpression(object)) return "unknown";
			let ownRequire = false;
			let hasUnknownOwnProperties = false;
			let prototypeIsNull = false;
			let unknownPrototype = false;
			for (const property of object.properties) {
				if (t.isSpreadElement(property)) {
					hasUnknownOwnProperties = true;
					continue;
				}
				const key = semanticWithPropertyName(property.key, property.computed, state);
				if (key === "require") ownRequire = true;
				else if (key === "__proto__" && t.isObjectProperty(property) && !property.computed && !property.shorthand) {
					const prototype = unwrapJavaScriptExpression(property.value).node;
					if (t.isNullLiteral(prototype)) prototypeIsNull = true;
					else unknownPrototype = true;
				} else if (key === null && property.computed) {
					hasUnknownOwnProperties = true;
				}
			}
			if (ownRequire) {
				const unscopablesValue = finalSemanticWithSymbolProperty(object, state);
				if (unscopablesValue === "unknown") return "unknown";
				if (unscopablesValue === undefined) return prototypeIsNull || !unknownPrototype && state.prototypeRequireMutationObserved === false ? "captures" : "unknown";
				const unscopables = unwrapJavaScriptExpression(unscopablesValue).node;
				if (!t.isObjectExpression(unscopables)) return isSemanticWithPrimitive(unscopables) ? "captures" : "unknown";
				const entry = finalSemanticWithStringProperty(unscopables, "require");
				if (entry === "unknown") return "unknown";
				if (entry === undefined) {
					const prototype = semanticWithPrototypeKind(unscopables);
					return prototype === "null" || prototype === "ordinary" && state.prototypeRequireMutationObserved === false ? "captures" : "unknown";
				}
				const truthiness = staticJavaScriptTruthiness(entry);
				return truthiness === true ? "skips" : truthiness === false ? "captures" : "unknown";
			}
			if (hasUnknownOwnProperties || unknownPrototype) return "unknown";
			if (prototypeIsNull) return "skips";
			return state.prototypeRequireMutationObserved === false ? "skips" : "unknown";
		};
		semanticWithPropertyName = (key, computed, state) => {
			if (computed && t.isMemberExpression(key) && !key.computed && t.isIdentifier(key.object, { name: "Symbol" }) && semanticStaticPropertyKey(key.property, false) === "unscopables" && resolveSemanticBindingState(state, key.object, "Symbol") === undefined && !semanticResolutionBlocked(state, key.object, "Symbol")) return semanticUnscopablesKey;
			return semanticStaticPropertyKey(key, computed);
		};
		finalSemanticWithSymbolProperty = (object, state) => {
			for (let index = object.properties.length - 1; index >= 0; index -= 1) {
				const property = object.properties[index];
				if (property === undefined || t.isSpreadElement(property)) return "unknown";
				const name = semanticWithPropertyName(property.key, property.computed, state);
				if (name === semanticUnscopablesKey) return t.isObjectProperty(property) ? property.value : "unknown";
				if (name === null && property.computed) return "unknown";
			}
			return undefined;
		};
		semanticWithPrototypeKind = (object) => {
			for (const property of object.properties) {
				if (t.isObjectProperty(property) && !property.computed && !property.shorthand && t.isIdentifier(property.key, { name: "__proto__" })) return t.isNullLiteral(unwrapJavaScriptExpression(property.value).node) ? "null" : "other";
			}
			return "ordinary";
		};
		finalSemanticWithStringProperty = (object, sought) => {
			for (let index = object.properties.length - 1; index >= 0; index -= 1) {
				const property = object.properties[index];
				if (property === undefined || t.isSpreadElement(property)) return "unknown";
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (name === sought) return t.isObjectProperty(property) ? property.value : "unknown";
				if (name === null && property.computed) return "unknown";
			}
			return undefined;
		};
		isSemanticWithPrimitive = (node) => t.isNullLiteral(node) || t.isBooleanLiteral(node) || t.isStringLiteral(node) || t.isNumericLiteral(node) || t.isBigIntLiteral(node) || t.isUnaryExpression(node, { operator: "-" }) && (t.isNumericLiteral(node.argument) || t.isBigIntLiteral(node.argument));
		semanticVariableScope = (scope, parent, state) => {
			if (!(parent !== null && t.isVariableDeclaration(parent, { kind: "var" }))) return scope;
			let candidate = scope;
			while (candidate.kind === "block" || candidate.kind === "catch") {
				const outer = candidate.parentScopeId === null ? undefined : state.scopesById.get(candidate.parentScopeId);
				if (outer === undefined) break;
				candidate = outer;
			}
			return candidate;
		};
		isUnshadowedGlobal = (node, state, name) => t.isIdentifier(node, { name }) && (resolveSemanticBindingState(state, node, name) === undefined ? !semanticResolutionBlocked(state, node, name) : isUnmodifiedCommonJsWrapperBinding(node, name, state));
		isUnmodifiedCommonJsWrapperBinding = (node, name, state) => {
			const binding = commonJsWrapperBindingDeclaration(node, name, state);
			return binding !== undefined && !semanticBindingHasPriorValueWrite(node, binding, state);
		};
		semanticBindingHasPriorValueWrite = (site, binding, state) => {
			if (binding.definitions.some(({ kind }) => kind === "function")) return true;
			const writes = state.bindingWrites.get(binding.bindingId) ?? [];
			const read = semanticBindingAtRead(binding, site, state.parentsByNode);
			const retained = read.status === "ordered" ? new Set([...read.binding.initializers, ...read.binding.referenceInitializers]) : undefined;
			const representedWrites = new Set();
			const retainedWrites = new Set();
			for (const source of [...binding.initializers, ...binding.referenceInitializers]) {
				let owner = source.node;
				while (owner !== undefined && !writes.includes(owner)) owner = state.parentsByNode.get(owner);
				if (owner !== undefined) {
					representedWrites.add(owner);
					if (retained === undefined || retained.has(source)) retainedWrites.add(owner);
				} else if ((retained === undefined || retained.has(source)) && semanticEffectTiming(site, source.node, state) !== "after") return true;
			}
			return writes.some((write) => (!representedWrites.has(write) || retainedWrites.has(write)) && semanticEffectTiming(site, write, state) !== "after");
		};
		commonJsWrapperBindingDeclaration = (node, name, state) => {
			if (![
				"module",
				"exports",
				"require",
				"__dirname",
				"__filename"
			].includes(name) || !t.isIdentifier(node, { name })) return undefined;
			const binding = resolveSemanticBindingState(state, node, name);
			if (binding === undefined) return undefined;
			const scope = state.scopesById.get(binding.scopeId);
			if (scope?.kind !== "program" || ![...binding.declarationKinds].every((kind) => kind === "var")) return undefined;
			if (binding.hostOrigin === "commonjs-wrapper") return binding;
			return state.program.sourceType === "script" && binding.declarationKinds.size > 0 ? binding : undefined;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticMutationInitializers.js
var initializerPositionCaches, initializerPositionCache, statementPosition, positionPrecedes, semanticTopLevelEffectFollowsCapture, scopeExitMarkers, scopeExitOwners, semanticScopeExitEffect, withinScopeExit, semanticEffectFollowsReference, semanticEffectTiming, semanticEnclosingIteration, expressionSiblings, expressionChildIndices, expressionEvaluationOrder, computeDirectInitializerPosition, directInitializerPosition, computeDirectMutationPosition, directMutationPosition, semanticDefiniteEffectPrecedesReference, semanticReadPrecedesEffectWithinActivation, semanticEffectTimingWithinActivation, computeReferenceInitializerPosition, referenceInitializerPosition, initializerPosition, semanticMutationInitializers, bindingReadPosition, semanticCaptureOrderingIdentity, semanticBindingAtRead, selectInitializers, initializerMayRetainEntry, retainedInitializerOrigins, semanticCapturePosition, semanticBindingPrecedesCapture, semanticBindingEffectFollowsCapture, semanticBindingEffectFollowsRead, semanticEscapeFollowsCapture;
function init_javascriptSemanticMutationInitializers() {
	return (init_javascriptSemanticMutationInitializers = __esmMin((() => {
		init_javascriptSemanticEvaluationOrder();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		initializerPositionCaches = new WeakMap();
		initializerPositionCache = (parents) => {
			const cached = initializerPositionCaches.get(parents);
			if (cached !== undefined) return cached;
			const created = {
				direct: new WeakMap(),
				mutation: new WeakMap(),
				reference: new WeakMap(),
				read: new WeakMap(),
				evaluationChildren: new WeakMap(),
				expressionAncestry: undefined
			};
			initializerPositionCaches.set(parents, created);
			return created;
		};
		statementPosition = (statement, parents, declarator) => {
			const directParent = parents.get(statement);
			const enclosing = (t.isExportNamedDeclaration(directParent) || t.isExportDefaultDeclaration(directParent)) && directParent.declaration === statement ? directParent : statement;
			const parent = parents.get(enclosing);
			if (!t.isProgram(parent) && !t.isBlockStatement(parent)) return null;
			const index = parent.body.indexOf(enclosing);
			return index < 0 ? null : {
				body: parent.body,
				index,
				declaratorIndex: t.isVariableDeclaration(statement) && declarator !== undefined ? statement.declarations.indexOf(declarator) : -1
			};
		};
		positionPrecedes = (left, right) => left.body === right.body && (left.index < right.index || left.index === right.index && left.declaratorIndex >= 0 && left.declaratorIndex < right.declaratorIndex);
		semanticTopLevelEffectFollowsCapture = (capture, effect, parents) => {
			const position = (node) => {
				let selected = null;
				let declarator;
				let child;
				while (node !== undefined) {
					if (t.isFunction(node) && (child === undefined || !semanticComputedMethodKey(node, child)) || t.isLoop(node)) return null;
					if (delayedInstanceFieldValue(node, child)) return null;
					if (t.isVariableDeclarator(node)) declarator = node;
					if (t.isStatement(node)) {
						const enclosing = statementPosition(node, parents, declarator);
						if (enclosing !== null) selected = enclosing;
					}
					if (t.isProgram(node)) return selected;
					child = node;
					node = parents.get(node);
				}
				return null;
			};
			const before = position(capture);
			const after = position(effect);
			if (before === null || after === null) return false;
			if (positionPrecedes(before, after)) return true;
			if (before.body !== after.body || before.index !== after.index || before.declaratorIndex !== after.declaratorIndex) return false;
			return expressionEvaluationOrder(capture, effect, parents) === "before";
		};
		scopeExitMarkers = new WeakMap();
		scopeExitOwners = new WeakMap();
		semanticScopeExitEffect = (scope) => {
			const cached = scopeExitMarkers.get(scope);
			if (cached !== undefined) return cached;
			const marker = t.emptyStatement();
			if (scope.end !== undefined) {
				marker.start = scope.end;
				marker.end = scope.end;
			}
			if (scope.loc != null) marker.loc = {
				...scope.loc,
				start: scope.loc.end,
				end: scope.loc.end
			};
			scopeExitMarkers.set(scope, marker);
			scopeExitOwners.set(marker, scope);
			return marker;
		};
		withinScopeExit = (reference, scope, parents) => {
			for (let node = reference; node !== undefined; node = parents.get(node)) {
				if (node === scope) {
					for (let owner = parents.get(scope); owner !== undefined; owner = parents.get(owner)) {
						if (t.isLoop(owner)) return false;
						if (t.isFunction(owner)) break;
					}
					return !t.isLoop(scope);
				}
				if (t.isFunction(node) || t.isLoop(node)) return false;
			}
			return false;
		};
		semanticEffectFollowsReference = (reference, effect, parents) => {
			if (reference === effect) return false;
			const exit = effect === undefined ? undefined : scopeExitOwners.get(effect);
			if (exit !== undefined) {
				if (withinScopeExit(reference, exit, parents)) return true;
				effect = exit;
			}
			let current = reference;
			let child;
			while (current !== undefined && current !== effect) {
				if (t.isFunction(current)) break;
				child = current;
				current = parents.get(current);
			}
			const loopInput = (t.isForInStatement(effect) || t.isForOfStatement(effect)) && child === effect.right;
			let once = current;
			child = undefined;
			while (once !== undefined) {
				const initialLoopInput = t.isForStatement(once) && child === once.init || (t.isForInStatement(once) || t.isForOfStatement(once)) && child === once.right || once === effect && loopInput;
				if (t.isFunction(once) || t.isLoop(once) && !initialLoopInput || delayedInstanceFieldValue(once, child)) break;
				child = once;
				once = parents.get(once);
			}
			return current === effect && once === undefined && (t.isAssignmentExpression(effect) || t.isUpdateExpression(effect) || t.isVariableDeclarator(effect) || t.isCallExpression(effect) || t.isOptionalCallExpression(effect) || t.isNewExpression(effect)) || current === effect && once === undefined && loopInput || semanticTopLevelEffectFollowsCapture(reference, effect, parents);
		};
		semanticEffectTiming = (site, effect, state) => {
			if (effect === undefined) return "unknown";
			const exit = scopeExitOwners.get(effect);
			if (exit !== undefined) {
				if (withinScopeExit(site, exit, state.parentsByNode)) return "after";
				effect = exit;
			}
			if (site === effect && (t.isCallExpression(site) || t.isOptionalCallExpression(site) || t.isNewExpression(site))) return "after";
			const loop = semanticEnclosingIteration(effect, state);
			if (loop !== undefined) {
				const cardinality = semanticIterationCardinality(loop, state.prototypeEnumerationMayAffect);
				if (cardinality === "empty") return "after";
				if (cardinality === "nonempty") {
					const loopParent = state.parentsByNode.get(loop);
					const crossesFunction = (node) => {
						let current = node;
						while (current !== undefined) {
							if (t.isFunction(current)) return true;
							current = state.parentsByNode.get(current);
						}
						return false;
					};
					if (loopParent === state.program && !crossesFunction(site) && typeof loop.start === "number" && typeof loop.end === "number" && typeof site.start === "number") {
						if (site.start > loop.end) return "before";
						if (site.start < loop.start) return "after";
					}
				}
			}
			if (semanticEffectFollowsReference(site, effect, state.parentsByNode)) return "after";
			if (semanticEffectFollowsReference(effect, site, state.parentsByNode)) return "before";
			return "unknown";
		};
		semanticEnclosingIteration = (node, state) => {
			let current = node;
			while (current !== undefined) {
				if (t.isForInStatement(current) || t.isForOfStatement(current)) return current;
				if (t.isFunction(current)) return undefined;
				current = state.parentsByNode.get(current);
			}
			return undefined;
		};
		expressionSiblings = (earlier, later, parents) => {
			const cache = initializerPositionCache(parents);
			let context = cache.expressionAncestry;
			if (context?.source !== earlier) {
				const ancestors = new Map();
				let child;
				for (let node = earlier; node !== undefined; node = parents.get(node)) {
					ancestors.set(node, child);
					child = node;
				}
				context = {
					source: earlier,
					ancestors,
					siblings: new WeakMap()
				};
				cache.expressionAncestry = context;
			}
			const path = [];
			let result = null;
			for (let node = later; node !== undefined; node = parents.get(node)) {
				if (context.ancestors.has(node)) {
					const sourceChild = context.ancestors.get(node);
					const readChild = path.at(-1);
					if (sourceChild !== undefined && readChild !== undefined) result = {
						common: node,
						earlier: sourceChild,
						later: readChild
					};
					break;
				}
				const cached = context.siblings.get(node);
				if (cached !== undefined) {
					result = cached;
					break;
				}
				path.push(node);
			}
			for (const node of path) context.siblings.set(node, result);
			return result;
		};
		expressionChildIndices = (node, parents) => {
			const cache = initializerPositionCache(parents).evaluationChildren;
			const cached = cache.get(node);
			if (cached !== undefined) return cached;
			const children = (() => {
				if (t.isSequenceExpression(node)) return node.expressions;
				if (t.isArrayExpression(node)) return node.elements;
				if (t.isObjectExpression(node)) return node.properties;
				if (t.isObjectProperty(node)) return node.computed ? [node.key, node.value] : [node.value];
				if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) return node.arguments;
				if (t.isBinaryExpression(node) || t.isLogicalExpression(node)) return [node.left, node.right];
				if (t.isConditionalExpression(node)) return [node.test];
				return null;
			})();
			if (children === null) {
				cache.set(node, null);
				return null;
			}
			const indices = new Map();
			let index = 0;
			if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) indices.set(node.callee, index++);
			for (const child of children) {
				if (child !== null) indices.set(child, index);
				index++;
			}
			cache.set(node, indices);
			return indices;
		};
		expressionEvaluationOrder = (earlier, later, parents) => {
			if (later === undefined) return "unresolved";
			const siblings = expressionSiblings(earlier, later, parents);
			if (siblings === null) return "unresolved";
			const children = expressionChildIndices(siblings.common, parents);
			const earlierIndex = children?.get(siblings.earlier);
			const laterIndex = children?.get(siblings.later);
			if (earlierIndex === undefined || laterIndex === undefined || earlierIndex === laterIndex) return "unresolved";
			return earlierIndex < laterIndex ? "before" : "after";
		};
		computeDirectInitializerPosition = (node, parents) => {
			if (t.isClassDeclaration(node) && node.id !== null) return statementPosition(node, parents);
			if (t.isAssignmentExpression(node) && t.isIdentifier(unwrapJavaScriptExpression(node.left).node) || t.isUpdateExpression(node)) return directMutationPosition(node, parents);
			const parent = parents.get(node);
			if (t.isVariableDeclarator(parent) && parent.init === node) {
				const declaration = parents.get(parent);
				return t.isVariableDeclaration(declaration) ? statementPosition(declaration, parents, parent) : null;
			}
			if (t.isAssignmentExpression(parent) && parent.right === node && t.isIdentifier(parent.left)) {
				return directMutationPosition(parent, parents);
			}
			return null;
		};
		directInitializerPosition = (node, parents) => {
			const cache = initializerPositionCache(parents);
			const cached = cache.direct.get(node);
			if (cached !== undefined) return cached;
			const computed = computeDirectInitializerPosition(node, parents);
			cache.direct.set(node, computed);
			return computed;
		};
		computeDirectMutationPosition = (node, parents) => {
			if (t.isForOfStatement(node)) return statementPosition(node, parents);
			if (t.isVariableDeclarator(node)) {
				const declaration = parents.get(node);
				return t.isVariableDeclaration(declaration) ? statementPosition(declaration, parents, node) : null;
			}
			if (t.isSpreadElement(node)) {
				const array = parents.get(node);
				return t.isArrayExpression(array) ? semanticCapturePosition(array, parents) : null;
			}
			if (!t.isAssignmentExpression(node) && !t.isUpdateExpression(node) && !t.isUnaryExpression(node, { operator: "delete" }) && !t.isCallExpression(node) && !t.isOptionalCallExpression(node) && !t.isNewExpression(node) && !t.isTaggedTemplateExpression(node)) return null;
			let current = node;
			while (true) {
				const parent = parents.get(current);
				if (parent === undefined || t.isFunction(parent) || semanticBranchMayBeSkipped(parent, current)) return null;
				if (t.isStatement(parent)) return statementPosition(parent, parents);
				if (t.isVariableDeclarator(parent)) {
					const declaration = parents.get(parent);
					return t.isVariableDeclaration(declaration) ? statementPosition(declaration, parents, parent) : null;
				}
				current = parent;
			}
		};
		directMutationPosition = (node, parents) => {
			const cache = initializerPositionCache(parents);
			const cached = cache.mutation.get(node);
			if (cached !== undefined) return cached;
			const computed = computeDirectMutationPosition(node, parents);
			cache.mutation.set(node, computed);
			return computed;
		};
		semanticDefiniteEffectPrecedesReference = (effect, reference, parents) => {
			const before = directMutationPosition(effect, parents);
			const after = bindingReadPosition(reference, parents);
			if (before === null || after.position === null || after.repeatingLoop) return false;
			if (positionPrecedes(before, after.position)) return true;
			return before.body === after.position.body && before.index === after.position.index && before.declaratorIndex === after.position.declaratorIndex && expressionEvaluationOrder(effect, reference, parents) === "before";
		};
		semanticReadPrecedesEffectWithinActivation = (read, effect, parents) => {
			const before = bindingReadPosition(read, parents);
			const after = directMutationPosition(effect, parents);
			if (before.position === null || before.repeatingLoop || after === null) return false;
			if (positionPrecedes(before.position, after)) return true;
			return before.position.body === after.body && before.position.index === after.index && before.position.declaratorIndex === after.declaratorIndex && expressionEvaluationOrder(read, effect, parents) === "before";
		};
		semanticEffectTimingWithinActivation = (site, effect, state) => {
			if (effect !== undefined) {
				if (semanticDefiniteEffectPrecedesReference(site, effect, state.parentsByNode)) return "after";
				if (semanticDefiniteEffectPrecedesReference(effect, site, state.parentsByNode)) return "before";
			}
			return semanticEffectTiming(site, effect, state);
		};
		computeReferenceInitializerPosition = (node, parents) => {
			let current = node;
			while (true) {
				const direct = directInitializerPosition(current, parents);
				if (direct !== null) return direct;
				const parent = parents.get(current);
				if (t.isAssignmentExpression(parent, { operator: "=" }) && (t.isObjectPattern(parent.left) || t.isArrayPattern(parent.left))) return directMutationPosition(parent, parents);
				if (t.isFunction(parent)) return t.isBlockStatement(parent.body) ? {
					body: parent.body.body,
					index: -1,
					declaratorIndex: -1
				} : null;
				if (parent === undefined || t.isStatement(parent) || delayedInstanceFieldValue(parent, current)) return null;
				if (t.isVariableDeclarator(parent)) {
					const declaration = parents.get(parent);
					return t.isVariableDeclaration(declaration) ? statementPosition(declaration, parents, parent) : null;
				}
				current = parent;
			}
		};
		referenceInitializerPosition = (node, parents) => {
			const cache = initializerPositionCache(parents);
			const cached = cache.reference.get(node);
			if (cached !== undefined) return cached;
			const computed = computeReferenceInitializerPosition(node, parents);
			cache.reference.set(node, computed);
			return computed;
		};
		initializerPosition = (initializer, parents, reference = false) => {
			if (initializer.entryBody !== undefined) return {
				body: initializer.entryBody.body,
				index: -1,
				declaratorIndex: -1
			};
			return reference ? referenceInitializerPosition(initializer.node, parents) : directInitializerPosition(initializer.node, parents);
		};
		semanticMutationInitializers = (binding, mutation, parents) => {
			const mutationPosition = directMutationPosition(mutation, parents) ?? referenceInitializerPosition(mutation, parents);
			if (mutationPosition === null) return binding;
			const origins = [...binding.initializers.map((initializer) => ({
				initializer,
				position: initializerPosition(initializer, parents)
			})), ...binding.referenceInitializers.map((initializer) => ({
				initializer,
				position: initializerPosition(initializer, parents, true)
			}))];
			if (origins.some(({ position }) => position === null || !positionPrecedes(position, mutationPosition))) return binding;
			const { retained, replacesEntry } = retainedInitializerOrigins(origins, binding, parents);
			return {
				directOrigins: replacesEntry ? [] : binding.directOrigins,
				initializers: binding.initializers.filter((initializer) => retained.has(initializer)),
				referenceInitializers: binding.referenceInitializers.filter((initializer) => retained.has(initializer))
			};
		};
		bindingReadPosition = (read, parents) => {
			const cache = initializerPositionCache(parents).read;
			const path = [];
			let current = read;
			let result;
			while (true) {
				const cached = cache.get(current);
				if (cached !== undefined) {
					result = cached;
					break;
				}
				path.push(current);
				const parent = parents.get(current);
				if (t.isLoop(parent)) {
					result = {
						position: null,
						repeatingLoop: parent
					};
					break;
				}
				if (parent === undefined || t.isFunction(parent) && !semanticComputedMethodKey(parent, current) || delayedInstanceFieldValue(parent, current)) {
					result = {
						position: null,
						repeatingLoop: undefined
					};
					break;
				}
				current = parent;
			}
			for (let index = path.length - 1; index >= 0; index--) {
				const node = path[index];
				if (node === undefined) continue;
				const parent = parents.get(node);
				let position = null;
				if (t.isVariableDeclarator(parent)) {
					const declaration = parents.get(parent);
					if (t.isVariableDeclaration(declaration)) position = statementPosition(declaration, parents, parent);
				} else if (t.isStatement(parent) && !t.isLoop(parent) && !t.isFunction(parent)) position = statementPosition(parent, parents);
				if (position !== null && position !== result.position) result = {
					...result,
					position
				};
				cache.set(node, result);
			}
			return result;
		};
		semanticCaptureOrderingIdentity = (capture, parents) => {
			if (!t.isMemberExpression(capture) && !t.isOptionalMemberExpression(capture)) return capture;
			const loop = bindingReadPosition(capture, parents).repeatingLoop;
			if (loop === undefined) return capture;
			let child = capture;
			for (let parent = parents.get(child); parent !== undefined && parent !== loop; parent = parents.get(child)) child = parent;
			if (t.isForStatement(loop) && child === loop.init || (t.isForInStatement(loop) || t.isForOfStatement(loop)) && child === loop.right) return capture;
			return loop;
		};
		semanticBindingAtRead = (binding, read, parents) => {
			if (binding.initializers.length === 0 && binding.referenceInitializers.length === 0) return {
				status: "ordered",
				binding,
				hasDefiniteInitializer: false
			};
			const [soleInitializer] = binding.initializers;
			if (binding.initializers.length === 1 && binding.referenceInitializers.length === 0 && binding.declarationKinds.size === 0 && binding.definitions.length === 1 && binding.definitions[0]?.kind === "function" && soleInitializer !== undefined && t.isFunctionDeclaration(soleInitializer.node)) return {
				status: "ordered",
				binding,
				hasDefiniteInitializer: true
			};
			if (soleInitializer !== undefined && t.isClass(soleInitializer.node) && binding.scopeId === semanticScopeId("class", soleInitializer.node) && !binding.mutable && binding.initializers.length === 1 && binding.referenceInitializers.length === 0 && !binding.definitions.some(({ kind }) => kind === "assignment")) {
				const owner = soleInitializer.node;
				let child = read;
				let memberPart;
				for (let parent = parents.get(child); parent !== undefined; child = parent, parent = parents.get(parent)) {
					if (parents.get(parent) === owner.body) memberPart = child;
					if (parent === owner.body) {
						if (t.isClassMethod(child) || t.isClassPrivateMethod(child) ? memberPart === child.body : t.isStaticBlock(child) || (t.isClassProperty(child) || t.isClassPrivateProperty(child) || t.isClassAccessorProperty(child)) && memberPart === child.value) return {
							status: "ordered",
							binding,
							hasDefiniteInitializer: true
						};
						break;
					}
					if (parent === owner) break;
				}
			}
			const initializer = binding.initializers[0];
			const reference = binding.referenceInitializers[0];
			const origin = initializer ?? reference;
			const sourcePosition = initializer === undefined ? reference === undefined ? null : initializerPosition(reference, parents, true) : initializerPosition(initializer, parents);
			const { position, repeatingLoop } = bindingReadPosition(read, parents);
			const hasDefiniteInitializer = position !== null && [...binding.initializers, ...binding.referenceInitializers.filter(({ assignment }) => assignment)].some((initializer) => {
				const source = initializerPosition(initializer, parents, binding.referenceInitializers.includes(initializer));
				return source !== null && positionPrecedes(source, position) && !initializerMayRetainEntry(initializer, binding, parents);
			});
			if (!repeatingLoop && origin !== undefined && binding.initializers.length + binding.referenceInitializers.length === 1 && sourcePosition !== null && position !== null && positionPrecedes(sourcePosition, position)) return {
				status: "ordered",
				binding,
				hasDefiniteInitializer
			};
			const uncertainOrder = repeatingLoop || sourcePosition === null || position === null || sourcePosition.body !== position.body;
			if (uncertainOrder) return {
				status: "unresolved",
				binding,
				hasDefiniteInitializer
			};
			const selected = selectInitializers(binding, position, read, parents);
			if (selected === undefined) return {
				status: "unresolved",
				binding,
				hasDefiniteInitializer
			};
			if (selected.binding === binding) return {
				status: "ordered",
				binding,
				hasDefiniteInitializer: hasDefiniteInitializer || selected.hasDefiniteInitializer
			};
			return {
				status: "ordered",
				hasDefiniteInitializer: hasDefiniteInitializer || selected.hasDefiniteInitializer,
				binding: {
					...binding,
					...selected.binding,
					definitions: binding.definitions.filter(({ kind }) => kind !== "assignment")
				}
			};
		};
		selectInitializers = (binding, position, read, parents) => {
			if (position === null) return undefined;
			const origins = [...binding.initializers.map((initializer) => ({
				initializer,
				position: initializerPosition(initializer, parents)
			})), ...binding.referenceInitializers.map((initializer) => ({
				initializer,
				position: initializerPosition(initializer, parents, true)
			}))];
			const preceding = [];
			for (const origin of origins) {
				const source = origin.position;
				if (source === null || source.body !== position.body) return undefined;
				if (positionPrecedes(source, position)) preceding.push(origin);
				else if (!positionPrecedes(position, source)) {
					if (source.index !== position.index || source.declaratorIndex !== position.declaratorIndex) return undefined;
					const order = expressionEvaluationOrder(origin.initializer.node, read, parents);
					if (order === "unresolved") return undefined;
					if (order === "before") preceding.push(origin);
				}
			}
			const { retained, replacesEntry } = retainedInitializerOrigins(preceding, binding, parents);
			if (binding.initializers.every((initializer) => retained.has(initializer)) && binding.referenceInitializers.every((initializer) => retained.has(initializer))) return {
				binding,
				hasDefiniteInitializer: replacesEntry
			};
			return {
				hasDefiniteInitializer: replacesEntry,
				binding: {
					initializers: binding.initializers.filter((initializer) => retained.has(initializer)),
					referenceInitializers: binding.referenceInitializers.filter((initializer) => retained.has(initializer))
				}
			};
		};
		initializerMayRetainEntry = (initializer, binding, parents) => {
			const node = initializer.node, parent = parents.get(node);
			const assignment = t.isAssignmentExpression(node) ? node : t.isAssignmentExpression(parent) && parent.right === node ? parent : undefined;
			if (assignment === undefined || ![
				"&&=",
				"||=",
				"??="
			].includes(assignment.operator)) return false;
			const emptyLocal = node === assignment.right && binding.kind === "variable" && !binding.runtimeImport && binding.initializers.length === 1 && binding.initializers[0] === initializer && binding.referenceInitializers.length === 0 && binding.directOrigins.length === 0 && binding.definitions.some(({ kind }) => kind === "variable") && binding.definitions.every(({ kind }) => kind === "variable" || kind === "assignment");
			return !emptyLocal;
		};
		retainedInitializerOrigins = (origins, binding, parents) => {
			const latest = origins.reduce((latest, { initializer, position }) => position !== null && !initializerMayRetainEntry(initializer, binding, parents) && (latest === null || positionPrecedes(latest, position)) ? position : latest, null);
			return {
				replacesEntry: latest !== null,
				retained: new Set(origins.filter(({ position }) => latest === null || position?.index === latest.index && position?.declaratorIndex === latest.declaratorIndex || position !== null && positionPrecedes(latest, position)).map(({ initializer }) => initializer))
			};
		};
		semanticCapturePosition = (node, parents) => {
			let current = node;
			while (true) {
				const direct = directInitializerPosition(current, parents);
				if (direct !== null) return direct;
				const parent = parents.get(current);
				if (t.isReturnStatement(parent) && parent.argument === current) return statementPosition(parent, parents);
				if (t.isObjectProperty(parent) && parent.value === current && semanticStaticPropertyKey(parent.key, parent.computed) !== null) current = parent;
				else if (t.isSpreadElement(parent) && parent.argument === current && t.isObjectExpression(parents.get(parent))) current = parent;
				else if (t.isObjectExpression(parent) || t.isArrayExpression(parent)) current = parent;
				else return null;
			}
		};
		semanticBindingPrecedesCapture = (binding, capture, parents) => {
			const initializer = binding.initializers[0];
			if (binding.initializers.length !== 1 || initializer === undefined) return false;
			const sourcePosition = initializerPosition(initializer, parents);
			const capturePosition = semanticCapturePosition(capture, parents);
			return sourcePosition !== null && capturePosition !== null && positionPrecedes(sourcePosition, capturePosition);
		};
		semanticBindingEffectFollowsCapture = (binding, capture, effect, parents) => {
			if (!semanticBindingPrecedesCapture(binding, capture, parents)) return false;
			const captured = semanticCapturePosition(capture, parents);
			const written = directMutationPosition(effect, parents);
			return captured !== null && written !== null && positionPrecedes(captured, written);
		};
		semanticBindingEffectFollowsRead = (binding, read, effect, parents) => {
			const initializer = binding.initializers[0];
			if (binding.initializers.length !== 1 || initializer === undefined) return false;
			const declaration = parents.get(initializer.node);
			if (!t.isVariableDeclarator(declaration) || declaration.init !== initializer.node) return false;
			const initialized = initializerPosition(initializer, parents);
			const selected = bindingReadPosition(read, parents).position;
			return initialized !== null && selected !== null && positionPrecedes(initialized, selected) && semanticReadPrecedesEffectWithinActivation(read, effect, parents);
		};
		semanticEscapeFollowsCapture = (binding, capture, escape, parents) => {
			const initializer = binding.initializers[0];
			if (escape === undefined || initializer === undefined || !semanticBindingPrecedesCapture(binding, capture, parents)) return false;
			const origin = unwrapJavaScriptExpression(initializer.node).node;
			if (!t.isObjectExpression(origin) && !t.isArrayExpression(origin) && !t.isIdentifier(origin) && !t.isMemberExpression(origin) && !t.isOptionalMemberExpression(origin)) return false;
			const capturePosition = semanticCapturePosition(capture, parents);
			const exit = scopeExitOwners.get(escape);
			if (exit !== undefined) {
				const exitPosition = t.isStatement(exit) ? statementPosition(exit, parents) : null;
				return withinScopeExit(capture, exit, parents) || capturePosition !== null && exitPosition !== null && positionPrecedes(capturePosition, exitPosition);
			}
			const escapePosition = directMutationPosition(escape, parents);
			return capturePosition !== null && escapePosition !== null && positionPrecedes(capturePosition, escapePosition);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSourceParser.js
var runtimeContextByProgram, javaScriptRuntimeContext, javaScriptProgramStrictness, hasRuntimeModuleDeclaration, parseWithRuntimeContext, parserPluginsForPath, isExplicitModuleSourcePath, runtimeSourceTypeForPath, parseRecoveredJavaScript, parseJavaScriptSource;
function init_javascriptSourceParser() {
	return (init_javascriptSourceParser = __esmMin((() => {
		init_javascriptModuleDeclaration();
		runtimeContextByProgram = new WeakMap();
		javaScriptRuntimeContext = (program) => runtimeContextByProgram.get(program) ?? "unknown";
		javaScriptProgramStrictness = (program) => {
			if (program.directives.some(({ value }) => value.value === "use strict")) return "strict";
			const context = javaScriptRuntimeContext(program);
			return context === "module" ? "strict" : context === "commonjs" ? "sloppy" : "unknown";
		};
		hasRuntimeModuleDeclaration = (program) => program.body.some((node) => {
			if (t.isTSImportEqualsDeclaration(node)) return semanticImportEqualsSpecifier(node) !== null;
			if (t.isImportDeclaration(node)) return !isTypeOnlyImportDeclaration(node) && !hasOnlyInlineTypeImportSpecifiers(node);
			if (t.isExportNamedDeclaration(node) || t.isExportAllDeclaration(node)) return !isTypeOnlyExportDeclaration(node) && (!t.isExportNamedDeclaration(node) || !hasOnlyInlineTypeExportSpecifiers(node) && (node.declaration == null || !isErasedJavaScriptDeclaration(node.declaration)));
			return t.isExportDefaultDeclaration(node) && !isErasedJavaScriptDeclaration(node.declaration);
		});
		parseWithRuntimeContext = (source, sourcePath, options, packageContext) => {
			const file = parse(source, options);
			runtimeContextByProgram.set(file.program, /\.c[jt]s$/iu.test(sourcePath ?? "") ? /\.d\.cts$/iu.test(sourcePath ?? "") ? "unknown" : "commonjs" : isExplicitModuleSourcePath(sourcePath) ? "module" : packageContext === "module" || packageContext === "commonjs" ? packageContext : packageContext === "unspecified" && /\.js$/iu.test(sourcePath ?? "") ? file.program.sourceType === "module" ? "module" : "commonjs" : file.program.body.some((node) => t.isTSExportAssignment(node)) ? "commonjs" : file.program.sourceType === "module" && hasRuntimeModuleDeclaration(file.program) ? "module" : "unknown");
			return file;
		};
		parserPluginsForPath = (sourcePath) => {
			const path = sourcePath ?? "";
			const syntax = ["decorators-legacy", "sourcePhaseImports"];
			if (/\.(?:js|jsx|mjs|cjs)$/iu.test(path)) return [...syntax, "jsx"];
			const dts = /\.d\.(?:ts|mts|cts)$/iu.test(path);
			const isTsLike = /\.(?:ts|cts|mts)$/iu.test(path);
			const isTsx = /\.tsx$/iu.test(path);
			const isMts = /\.mts$/iu.test(path);
			const typescript = ["typescript", {
				dts,
				...isMts ? { disallowAmbiguousJSXLike: true } : {}
			}];
			const jsxCapable = !dts && (isTsx || !isTsLike);
			return jsxCapable ? [
				...syntax,
				"jsx",
				typescript
			] : [...syntax, typescript];
		};
		isExplicitModuleSourcePath = (path) => /\.m[jt]s$/iu.test(path ?? "");
		runtimeSourceTypeForPath = (path) => /\.cjs$/iu.test(path ?? "") ? "commonjs" : isExplicitModuleSourcePath(path) ? "module" : "unambiguous";
		parseRecoveredJavaScript = (source, sourcePath, options, observedPackageType) => {
			const filenameType = runtimeSourceTypeForPath(sourcePath);
			const packageContext = /\.(?:js|ts)$/iu.test(sourcePath ?? "") && !/\.d\.ts$/iu.test(sourcePath ?? "") ? observedPackageType : undefined;
			const sourceType = filenameType !== "unambiguous" ? filenameType : packageContext === "module" ? "module" : packageContext === "commonjs" && /\.js$/iu.test(sourcePath ?? "") ? "commonjs" : "unambiguous";
			if (sourceType !== "unambiguous") {
				const normalizedOptions = { ...options };
				if (sourceType === "commonjs") {
					delete normalizedOptions.allowAwaitOutsideFunction;
					delete normalizedOptions.allowReturnOutsideFunction;
					delete normalizedOptions.allowNewTargetOutsideFunction;
				}
				return {
					file: parseWithRuntimeContext(source, sourcePath, {
						...normalizedOptions,
						sourceType,
						errorRecovery: true
					}, packageContext),
					moduleOnlyErrors: []
				};
			}
			const file = parseWithRuntimeContext(source, sourcePath, {
				...options,
				sourceType: "unambiguous",
				errorRecovery: true
			}, packageContext);
			if (file.program.sourceType !== "script" || file.errors.length === 0) return {
				file,
				moduleOnlyErrors: []
			};
			const script = parseWithRuntimeContext(source, sourcePath, {
				...options,
				sourceType: "script",
				errorRecovery: true
			}, packageContext);
			const scriptErrors = new Set(script.errors.map((error) => error.message));
			return {
				file: script,
				moduleOnlyErrors: javaScriptRuntimeContext(script.program) === "commonjs" ? [] : file.errors.map((error) => error.message).filter((message) => !scriptErrors.has(message))
			};
		};
		parseJavaScriptSource = (source, sourcePath) => {
			try {
				const runtimeSourceType = runtimeSourceTypeForPath(sourcePath);
				const commonjs = runtimeSourceType === "commonjs";
				const options = {
					errorRecovery: true,
					attachComment: false,
					plugins: parserPluginsForPath(sourcePath)
				};
				const file = parseWithRuntimeContext(source, sourcePath, {
					...options,
					sourceType: commonjs ? "unambiguous" : runtimeSourceType,
					allowReturnOutsideFunction: commonjs,
					allowNewTargetOutsideFunction: commonjs
				});
				return commonjs && file.program.sourceType === "script" && file.errors.length > 0 ? parseWithRuntimeContext(source, sourcePath, {
					...options,
					sourceType: "commonjs"
				}) : file;
			} catch (cause) {
				void cause;
				return null;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptElectronMemberWrites.js
/**
* Index writes through possible lexical object identities. Resolve the complete
* object before appending the written key: self-reference properties can denote
* the same object, while replacing that property is a distinct write.
*/
function* collectJavaScriptIdentityWritesSteps(program, erasedSyntaxNodes, origin, intrinsicInvocation, staticString, freshObject, retain, observeInvocation) {
	const objectMutators = new Set([
		"defineProperty",
		"defineProperties",
		"assign",
		"setPrototypeOf"
	]);
	const reflectMutators = new Set([
		"set",
		"deleteProperty",
		"defineProperty",
		"setPrototypeOf"
	]);
	const keyedMutators = new Set([
		"set",
		"deleteProperty",
		"defineProperty"
	]);
	yield* traverseJavaScriptValueAstSteps(program, erasedSyntaxNodes, { enter: (node) => {
		if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node) || t.isTaggedTemplateExpression(node)) {
			const invocation = t.isNewExpression(node) || t.isTaggedTemplateExpression(node) ? undefined : intrinsicInvocation(node);
			observeInvocation?.(node, invocation);
			if (t.isNewExpression(node) || t.isTaggedTemplateExpression(node)) return;
			if (invocation?.kind === "opaque") {
				for (const scope of origin(node, "opaque-call", node)) retain(node, scope);
				return;
			}
			const callee = invocation?.path;
			const arguments_ = invocation?.arguments;
			const method = callee?.at(-1);
			const owner = callee?.length === 3 ? callee[1] : undefined;
			if (owner === "Object" && objectMutators.has(method ?? "") || owner === "Reflect" && reflectMutators.has(method ?? "")) {
				const targets = owner === "Reflect" && method === "set" && arguments_ !== undefined && (arguments_.length >= 4 || arguments_.some(t.isSpreadElement)) ? [arguments_[0], arguments_.some(t.isSpreadElement) ? undefined : arguments_[3]] : [arguments_?.[0]];
				for (const target of targets) {
					if (target === undefined || t.isSpreadElement(target)) {
						for (const scope of origin(node, "opaque-call", node)) retain(node, scope);
					}
					if (t.isNode(target) && !t.isSpreadElement(target)) {
						const identities = origin(target, "member", node);
						if (identities.length > 0) {
							const key = keyedMutators.has(method ?? "") ? [staticString(arguments_?.[1]) ?? null] : [null];
							for (const identity of identities) retain(node, [...identity, ...key]);
						} else if (!freshObject(target)) {
							for (const scope of origin(node, "opaque-call", node)) retain(node, scope);
						}
					}
				}
			}
		}
		const target = semanticWriteSiteTarget(node);
		if (target === null) return;
		for (const leaf of semanticWriteTargets(target)) {
			if (t.isIdentifier(leaf)) {
				for (const identity of origin(leaf, "binding", node)) retain(node, identity);
				continue;
			}
			const member = unwrapJavaScriptExpression(leaf).node;
			if (!t.isMemberExpression(member) && !t.isOptionalMemberExpression(member)) continue;
			const key = semanticStaticPropertyKey(member.property, member.computed);
			for (const identity of origin(member.object, "member", node)) retain(node, [...identity, key]);
		}
	} });
}
var ELECTRON_MODULE, electronExportPath, ELECTRON_IDENTITY_LIMITATION, electronMemberPath;
function init_javascriptElectronMemberWrites() {
	return (init_javascriptElectronMemberWrites = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticTraversal();
		ELECTRON_MODULE = /^electron(?:\/(?:common|main|renderer|utility))?$/u;
		electronExportPath = (importedPath) => importedPath[0] === "default" ? importedPath.slice(1) : importedPath;
		ELECTRON_IDENTITY_LIMITATION = "Electron API identity follows proven lexical module aliases and structurally verified module-namespace interop. Other reassignments, dynamic selections, and visibly overwritten namespace members are unresolved; missing findings do not establish absence. Arbitrary call side effects and runtime registration are not evaluated.";
		electronMemberPath = (node) => {
			let root = unwrapJavaScriptExpression(node).node;
			const members = [];
			while (t.isMemberExpression(root) || t.isOptionalMemberExpression(root)) {
				members.push(semanticStaticPropertyKey(root.property, root.computed));
				root = unwrapJavaScriptExpression(root.object).node;
			}
			return {
				root,
				members: members.toReversed()
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticPropertyKeys.js
var wellKnownSymbols, semanticKnownSymbolKey;
function init_javascriptSemanticPropertyKeys() {
	return (init_javascriptSemanticPropertyKeys = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		wellKnownSymbols = new Set([
			"asyncIterator",
			"hasInstance",
			"isConcatSpreadable",
			"iterator",
			"match",
			"matchAll",
			"replace",
			"search",
			"species",
			"split",
			"toPrimitive",
			"toStringTag",
			"unscopables",
			"dispose",
			"asyncDispose"
		]);
		semanticKnownSymbolKey = (node, state) => {
			const key = unwrapJavaScriptExpression(node).node;
			if (!t.isMemberExpression(key)) return false;
			const name = semanticStaticPropertyKey(key.property, key.computed);
			return name !== null && wellKnownSymbols.has(name) && isUnmodifiedGlobalReference(key, state, ["Symbol", name]);
		};
	})))();
}

//#endregion
//#region dist/domain/unicodeCodePointOrder.js
var compareUnicodeCodePoints, compositeKey;
function init_unicodeCodePointOrder() {
	return (init_unicodeCodePointOrder = __esmMin((() => {
		compareUnicodeCodePoints = (left, right) => {
			let leftIndex = 0;
			let rightIndex = 0;
			while (leftIndex < left.length && rightIndex < right.length) {
				const leftPoint = left.codePointAt(leftIndex) ?? 0;
				const rightPoint = right.codePointAt(rightIndex) ?? 0;
				const difference = leftPoint - rightPoint;
				if (difference !== 0) return difference;
				leftIndex += leftPoint > 65535 ? 2 : 1;
				rightIndex += rightPoint > 65535 ? 2 : 1;
			}
			if (leftIndex === left.length && rightIndex === right.length) return 0;
			return leftIndex === left.length ? -1 : 1;
		};
		compositeKey = (parts) => JSON.stringify(parts);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticGetterQueries.js
var SemanticObjectReferenceSet, SemanticGetterQuery;
function init_javascriptSemanticGetterQueries() {
	return (init_javascriptSemanticGetterQueries = __esmMin((() => {
		init_javascriptSemanticResourceLimits();
		SemanticObjectReferenceSet = class {
			#nodes = new Map();
			#owners = new WeakMap();
			#ownerCount = 0;
			add(reference) {
				const owner = reference.ownerInitializer;
				if (owner !== undefined && !this.#owners.has(owner)) this.#owners.set(owner, ++this.#ownerCount);
				const key = JSON.stringify([
					reference.path,
					owner === undefined ? null : this.#owners.get(owner),
					reference.escapes === true,
					reference.widenedGetterResult === true
				]);
				const paths = this.#nodes.get(reference.node) ?? new Map();
				paths.set(key, reference);
				this.#nodes.set(reference.node, paths);
			}
			values() {
				return [...this.#nodes.values()].flatMap((paths) => [...paths.values()]);
			}
		};
		SemanticGetterQuery = class {
			state;
			#memo = new WeakMap();
			#references = new SemanticObjectReferenceSet();
			#pending = [];
			#current;
			#limited = false;
			#visits = 0;
			#fallback = false;
			constructor(state) {
				this.state = state;
			}
			get widening() {
				return this.#fallback;
			}
			/** Charge retained local work and getter jobs to the same precise query. */
			reserveResult() {
				if (this.#limited) return false;
				if (!this.#fallback && this.#visits >= 512) {
					this.#limited = true;
					return false;
				}
				this.#visits++;
				return true;
			}
			retain(reference, escapes = false) {
				this.#references.add({
					...reference,
					...escapes ? { escapes: true } : {},
					...this.#fallback && this.#current !== undefined ? { widenedGetterResult: true } : {}
				});
			}
			#known(invocation, path, escapes) {
				const receiver = invocation.receiver ?? invocation.owner;
				const receivers = this.#memo.get(invocation.getter);
				const paths = receivers?.get(receiver);
				const key = JSON.stringify([path, escapes]);
				if (paths?.has(key)) return true;
				if (!this.reserveResult()) return true;
				const selections = paths ?? new Set();
				const owners = receivers ?? new WeakMap();
				selections.add(key);
				owners.set(receiver, selections);
				this.#memo.set(invocation.getter, owners);
				return false;
			}
			#ancestor(invocation) {
				const receiver = invocation.receiver ?? invocation.owner;
				for (let visit = this.#current?.ancestry; visit !== undefined; visit = visit.parent) if (visit.getter === invocation.getter && visit.receiver === receiver) return visit;
				return undefined;
			}
			#grows(invocation, path) {
				if (this.#fallback) return false;
				const previous = this.#ancestor(invocation);
				if (previous === undefined || previous.length >= path.length) return false;
				this.#limited = true;
				return true;
			}
			schedule(invocation, path, escaped = false) {
				if (this.#limited) return;
				const escapes = escaped || this.#fallback || this.#current?.escapes === true;
				const selection = this.#fallback ? [] : path;
				if (this.#grows(invocation, selection)) return;
				if (this.#known(invocation, selection, escapes)) return;
				this.#pending.push({
					invocation,
					path: selection,
					escapes,
					ancestry: {
						getter: invocation.getter,
						receiver: invocation.receiver ?? invocation.owner,
						length: selection.length,
						...this.#current === undefined ? {} : { parent: this.#current.ancestry }
					}
				});
			}
			#collect(root, expand) {
				for (const reference of root()) this.retain(reference);
				for (let cursor = 0; cursor < this.#pending.length && !this.#limited; cursor++) {
					const job = this.#pending[cursor];
					if (job === undefined) break;
					this.#current = job;
					expand(job);
				}
				this.#current = undefined;
			}
			run(root, expand) {
				this.#collect(root, expand);
				if (this.#limited) {
					this.state.getterResourceLimits.add("getter-expansion");
					this.#fallback = true;
					this.#limited = false;
					this.#memo = new WeakMap();
					this.#references = new SemanticObjectReferenceSet();
					this.#pending = [];
					this.#collect(root, expand);
				}
				return this.#references.values();
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCallableResults.js
var resultExpressions, semanticCallableResultExpressions, semanticCallableResultKind;
function init_javascriptSemanticCallableResults() {
	return (init_javascriptSemanticCallableResults = __esmMin((() => {
		init_javascriptSemanticTraversal();
		resultExpressions = new WeakMap();
		semanticCallableResultExpressions = (callable) => {
			const cached = resultExpressions.get(callable);
			if (cached !== undefined) return cached;
			if (t.isArrowFunctionExpression(callable) && !t.isBlockStatement(callable.body)) {
				const result = [{
					node: callable.body,
					site: callable.body,
					kind: "return",
					delegated: false
				}];
				resultExpressions.set(callable, result);
				return result;
			}
			if (!t.isFunction(callable)) return [];
			const output = [];
			const pending = childNodes(callable.body).reverse();
			while (pending.length > 0) {
				const node = pending.pop();
				if (node === undefined || t.isFunction(node) || t.isClass(node)) continue;
				if (t.isReturnStatement(node)) {
					output.push({
						node: node.argument ?? null,
						site: node,
						kind: "return",
						delegated: false
					});
				}
				if (t.isYieldExpression(node)) output.push({
					node: node.argument ?? null,
					site: node,
					kind: "yield",
					delegated: node.delegate
				});
				for (const child of childNodes(node).reverse()) pending.push(child);
			}
			resultExpressions.set(callable, output);
			return output;
		};
		semanticCallableResultKind = (callable) => {
			if (!t.isFunction(callable)) return "value";
			if (callable.generator) return callable.async ? "async-iterator" : "iterator";
			return callable.async ? "promise" : "value";
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSymbolicValues.js
var symbolicUnknown, symbolicVariants, symbolicUnion, symbolicTruth, symbolicCondition, symbolicConditionsUnresolved;
function init_javascriptSymbolicValues() {
	return (init_javascriptSymbolicValues = __esmMin((() => {
		symbolicUnknown = (reason) => ({
			kind: "unknown",
			reason
		});
		symbolicVariants = (value) => value.kind === "union" ? value.values : [value];
		symbolicUnion = (values) => {
			const unique = [...new Set(values.flatMap(symbolicVariants))];
			return unique.length === 1 ? unique[0] : {
				kind: "union",
				values: unique
			};
		};
		symbolicTruth = (value) => {
			if (value.kind === "namespace" && value.runtimeValueUnknown) return undefined;
			if (value.kind === "union") {
				const choices = value.values.map(symbolicTruth);
				return choices.length > 0 && choices.every((choice) => choice === choices[0]) ? choices[0] : undefined;
			}
			return value.kind === "literal" ? Boolean(value.value) : [
				"function",
				"object",
				"namespace",
				"array",
				"record",
				"loader",
				"promise",
				"iterator"
			].includes(value.kind) ? true : undefined;
		};
		symbolicCondition = (value, condition) => {
			if (value.kind === "union") return symbolicUnion(value.values.map((variant) => symbolicCondition(variant, condition)));
			return {
				...value,
				conditions: [...value.conditions ?? [], condition]
			};
		};
		symbolicConditionsUnresolved = (value) => {
			if (value.kind === "union") return symbolicUnion(value.values.map(symbolicConditionsUnresolved));
			return {
				...value,
				conditionUnresolved: true
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSymbolicControlFlow.js
var logicalRightOperand, symbolicLogicalRight;
function init_javascriptSymbolicControlFlow() {
	return (init_javascriptSymbolicControlFlow = __esmMin((() => {
		init_javascriptSymbolicValues();
		logicalRightOperand = (operator, truth, nullish) => operator === "??" ? nullish : truth === undefined ? undefined : operator === "&&" ? truth : !truth;
		symbolicLogicalRight = (operator, left) => {
			if (left.kind === "namespace" && left.runtimeValueUnknown) return undefined;
			if (left.kind === "union") {
				const choices = left.values.map((value) => symbolicLogicalRight(operator, value));
				return choices.length > 0 && choices.every((choice) => choice === choices[0]) ? choices[0] : undefined;
			}
			if (operator === "??") {
				if (left.kind === "literal") return left.value === null || left.value === undefined;
				return [
					"function",
					"object",
					"namespace",
					"array",
					"record",
					"loader",
					"promise",
					"iterator"
				].includes(left.kind) ? false : undefined;
			}
			const truth = symbolicTruth(left);
			return logicalRightOperand(operator, truth, undefined);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDependencies.js
var SemanticDependencyProofs;
function init_javascriptSemanticDependencies() {
	return (init_javascriptSemanticDependencies = __esmMin((() => {
		SemanticDependencyProofs = class SemanticDependencyProofs {
			layout;
			unions = new WeakMap();
			constructor(layout) {
				this.layout = layout;
			}
			static forBindings(bindings) {
				const indices = new Map();
				for (const binding of bindings) indices.set(binding, indices.size);
				return new SemanticDependencyProofs({
					indices,
					singletons: new Map(),
					height: Math.ceil(Math.log2(Math.max(1, indices.size)))
				});
			}
			/** Share identity proofs while retaining unions for only one query. */
			forQuery() {
				return new SemanticDependencyProofs(this.layout);
			}
			binding(binding) {
				const prior = this.layout.singletons.get(binding);
				if (prior !== undefined) return prior;
				const index = this.index(binding);
				let proof = true;
				for (let bit = 0; bit < this.layout.height; bit++) {
					const one = Math.floor(index / 2 ** bit) % 2 === 1;
					proof = Object.freeze({
						zero: one ? undefined : proof,
						one: one ? proof : undefined
					});
				}
				this.layout.singletons.set(binding, proof);
				return proof;
			}
			union(first, second) {
				if (first === second || second === undefined) return first;
				if (first === undefined) return second;
				if (first === true || second === true) return true;
				const cached = this.unions.get(first)?.get(second) ?? this.unions.get(second)?.get(first);
				if (cached !== undefined) return cached;
				const zero = this.union(first.zero, second.zero);
				const one = this.union(first.one, second.one);
				const result = zero === first.zero && one === first.one ? first : zero === second.zero && one === second.one ? second : Object.freeze({
					zero,
					one
				});
				let unions = this.unions.get(first);
				if (unions === undefined) {
					unions = new WeakMap();
					this.unions.set(first, unions);
				}
				unions.set(second, result);
				return result;
			}
			intersects(proof, active) {
				for (const binding of active.keys()) if (this.has(proof, binding)) return true;
				return false;
			}
			has(proof, binding) {
				const index = this.index(binding);
				for (let bit = this.layout.height - 1; bit >= 0; bit--) {
					if (proof === undefined) return false;
					if (proof === true) return true;
					proof = Math.floor(index / 2 ** bit) % 2 === 1 ? proof.one : proof.zero;
				}
				return proof === true;
			}
			index(binding) {
				const index = this.layout.indices.get(binding);
				if (index === undefined) throw new TypeError(`Unindexed semantic dependency: ${binding}`);
				return index;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticSlots.js
function semanticContainer(value) {
	if (value.status === "object") return {
		slots: value.properties,
		coverage: value.unknownProperties ? {
			status: "partial",
			omitted: value.omittedProperties
		} : {
			status: "complete",
			omitted: 0
		}
	};
	if (value.status === "array") return {
		slots: value.items,
		coverage: value.unknownItems ? {
			status: "partial",
			omitted: value.omittedItems
		} : {
			status: "complete",
			omitted: 0
		}
	};
	return null;
}
var semanticSlotAtPath, semanticPropertyPointer;
function init_javascriptSemanticSlots() {
	return (init_javascriptSemanticSlots = __esmMin((() => {
		semanticSlotAtPath = (value, path) => {
			const leafName = path.at(-1) ?? "";
			let current = {
				name: "",
				presence: "present",
				value
			};
			for (const [index, name] of path.entries()) {
				const container = semanticContainer(current.value);
				if (current.presence !== "present" || container === null) return {
					name: leafName,
					presence: "unknown-coverage",
					value: "reason" in current.value ? {
						...current.value,
						reason: `${current.value.reason} Cannot continue ${semanticPropertyPointer(path)} through receiver ${semanticPropertyPointer(path.slice(0, index))}.`
					} : {
						status: "unknown",
						reason: `Cannot resolve ${semanticPropertyPointer(path)} through ${current.value.status} receiver ${semanticPropertyPointer(path.slice(0, index))}.`
					}
				};
				if (current.value.status === "array" && name === "length") {
					current = {
						name,
						presence: "present",
						value: {
							status: "unknown",
							reason: "Array length is present but its value is not retained."
						}
					};
					continue;
				}
				const observed = container.slots.find((slot) => slot.name === name);
				current = observed ?? {
					name,
					presence: container.coverage.status === "complete" ? "absent" : "unknown-coverage",
					value: {
						status: "unknown",
						reason: `Own property ${name} was not observed.`
					}
				};
			}
			return current;
		};
		semanticPropertyPointer = (path) => path.map((key) => `/${key.replaceAll("~", "~0").replaceAll("/", "~1")}`).join("");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticMutationValues.js
var invalidateSemanticEscapedPath, invalidateSemanticMutationPaths;
function init_javascriptSemanticMutationValues() {
	return (init_javascriptSemanticMutationValues = __esmMin((() => {
		init_javascriptSemanticPropertyPaths();
		invalidateSemanticEscapedPath = (value, path) => {
			if (value.status !== "object" && value.status !== "array") return value;
			const [key, ...remaining] = path;
			if (key === undefined) return {
				status: "unknown",
				reason: "This object reference may have been mutated by a call."
			};
			const invalidateChild = (property) => semanticPropertyPathKeyMatches(key, property.name) ? {
				...property,
				value: invalidateSemanticEscapedPath(property.value, remaining)
			} : property;
			return value.status === "object" ? {
				...value,
				properties: value.properties.map(invalidateChild)
			} : {
				...value,
				items: value.items.map(invalidateChild)
			};
		};
		invalidateSemanticMutationPaths = (value, paths) => {
			if (paths.length === 0) return value;
			if (value.status !== "object" && value.status !== "array" || paths.some(([key]) => key === undefined || key === null)) return {
				status: "unknown",
				reason: "This property may have been mutated."
			};
			const reset = value.status === "array" ? paths.findLastIndex(([key]) => key === "length") : -1;
			const base = reset < 0 ? value : {
				status: "array",
				items: [],
				unknownItems: true,
				omittedItems: null
			};
			const slots = base.status === "object" ? base.properties : base.items;
			const slotsByName = new Map();
			slots.forEach((property, index) => {
				const indexes = slotsByName.get(property.name) ?? [];
				indexes.push(index);
				slotsByName.set(property.name, indexes);
			});
			const slotPaths = new Map();
			const replacedSlots = new Set();
			const select = (index, remaining) => {
				const selected = slotPaths.get(index) ?? [];
				selected.push(remaining);
				slotPaths.set(index, selected);
				if (remaining.length === 0) replacedSlots.add(index);
			};
			const added = new Set();
			for (const [key, ...remaining] of paths.slice(reset + 1)) {
				if (key === undefined || key === null) continue;
				if (typeof key === "object") {
					slots.forEach((property, index) => {
						if (semanticPropertyPathKeyMatches(key, property.name)) select(index, remaining);
					});
					continue;
				}
				const indexes = slotsByName.get(String(key));
				if (indexes === undefined) added.add(String(key));
				else for (const index of indexes) select(index, remaining);
			}
			const properties = slots.map((property, index) => {
				const selected = slotPaths.get(index);
				return selected === undefined ? property : {
					...property,
					...replacedSlots.has(index) ? { presence: "unknown-coverage" } : {},
					value: invalidateSemanticMutationPaths(property.value, selected)
				};
			});
			for (const name of added) properties.push({
				name,
				value: {
					status: "unknown",
					reason: "This property may have been mutated."
				},
				presence: "unknown-coverage"
			});
			return base.status === "object" ? {
				...base,
				properties
			} : {
				...base,
				items: properties
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticProvenance.js
var semanticLocalProvenance, semanticUnresolvedProvenance, semanticAmbiguousProvenance, semanticOriginsProvenance, uniqueSemanticOrigins, semanticOriginKey, semanticPrimitiveKey, semanticBuiltinNamespacePath;
function init_javascriptSemanticProvenance() {
	return (init_javascriptSemanticProvenance = __esmMin((() => {
		init_unicodeCodePointOrder();
		semanticLocalProvenance = () => ({
			status: "local",
			origins: [],
			reason: null
		});
		semanticUnresolvedProvenance = (status, reason) => ({
			status,
			origins: [],
			reason
		});
		semanticAmbiguousProvenance = (origins, reason) => ({
			status: "ambiguous",
			origins,
			reason
		});
		semanticOriginsProvenance = (origins) => {
			const unique = uniqueSemanticOrigins(origins);
			const origin = unique[0];
			return unique.length === 1 && origin !== undefined ? {
				status: "module",
				origins: [origin],
				reason: null
			} : semanticAmbiguousProvenance(unique, "Multiple module origins.");
		};
		uniqueSemanticOrigins = (origins) => [...new Map(origins.map((origin) => [semanticOriginKey(origin), origin])).values()].sort((left, right) => compareUnicodeCodePoints(semanticOriginKey(left), semanticOriginKey(right)));
		semanticOriginKey = (origin) => JSON.stringify([
			origin.specifier,
			origin.importedPath,
			origin.resolutionMode ?? "import"
		]);
		semanticPrimitiveKey = (value) => `${value === null ? "null" : typeof value}:${JSON.stringify(value)}`;
		semanticBuiltinNamespacePath = (importedPath) => importedPath.length === 0 || importedPath.length === 1 && importedPath[0] === "default";
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticPrimitives.js
var semanticPrimitiveSet, semanticPrimitiveCandidates;
function init_javascriptSemanticPrimitives() {
	return (init_javascriptSemanticPrimitives = __esmMin((() => {
		init_unicodeCodePointOrder();
		init_javascriptSemanticProvenance();
		init_javascriptSemanticResourceLimits();
		semanticPrimitiveSet = (values) => {
			let uniqueValues;
			for (const value of values) {
				if (typeof value === "number" && !Number.isFinite(value)) return {
					status: "unknown",
					reason: "Nonfinite numbers are outside the JSON primitive lattice."
				};
				if (typeof value === "number" && Object.is(value, -0)) return {
					status: "unknown",
					reason: "Negative zero cannot be preserved by JSON primitive evidence."
				};
				if (values.length === 1) return typeof value === "string" && exceedsSemanticPrimitiveStringByteBudget([value]) ? semanticResourceLimitUnknown("primitive-bytes") : {
					status: "literal",
					value
				};
				uniqueValues ??= new Set();
				uniqueValues.add(value);
				if (uniqueValues.size > 256) return semanticResourceLimitUnknown("primitive-candidates");
			}
			if (uniqueValues === undefined) return {
				status: "union",
				values: []
			};
			if (exceedsSemanticPrimitiveStringByteBudget([...uniqueValues].flatMap((value) => typeof value === "string" ? [value] : []))) return semanticResourceLimitUnknown("primitive-bytes");
			const unique = [...uniqueValues].map((value) => ({
				key: semanticPrimitiveKey(value),
				value
			})).sort((left, right) => compareUnicodeCodePoints(left.key, right.key)).map(({ value }) => value);
			const only = unique[0];
			return unique.length === 1 && only !== undefined ? {
				status: "literal",
				value: only
			} : {
				status: "union",
				values: unique
			};
		};
		semanticPrimitiveCandidates = (value) => value.status === "literal" ? [value.value] : value.status === "union" ? value.values : null;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticValues.js
var definitelyDefinedValues, definedNonPrimitiveValue, semanticValueDefinitelyDefined, dependencyProofsByState, createEvaluationMemo, CALLER_INDEPENDENT, EVERY_CALLER, callerIndependentBindingValuesByState, primitiveBindingValuesByState, primitiveExpressionValuesByState, capturedBindingValuesByState, clearSemanticValueCaches, callerIndependentBindingValuesFor, primitiveBindingValuesFor, isSemanticResourceLimit, evaluateSemanticBinding, evaluateSemanticExpression, evaluateSemanticExpressionProvenance, evaluateSemanticProvenance, evaluateSemanticProvenanceAtRead, readMemoizedEvaluation, retainDependencyProof, recordBindingDependency, collectEvaluationDependencies, readSnapshotValuesFor, evaluateBinding, evaluateExpression, evaluateExpressionValue, evaluateTemplate, semanticSelectedBranches, semanticCondition, evaluateObject, evaluateArray, evaluateMember, evaluateAddition, addPrimitiveValues, evaluateUnary, projectValue, provenanceForBinding, provenanceForBindingUncached, provenanceForBindingValue, provenanceForBindingInitializers, provenanceForExpression, provenanceForBindingAtRead, isLocallyCreatedValue, mergeValues, nestedContext, isPrimitive, canCapturePrimitive, primitiveCaptureContext, captureContextAt, evaluateCapturedExpression;
function init_javascriptSemanticValues() {
	return (init_javascriptSemanticValues = __esmMin((() => {
		init_javascriptSemanticOpaqueEffects();
		init_javascriptSemanticPropertyKeys();
		init_javascriptSymbolicControlFlow();
		init_javascriptSemanticDependencies();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticSlots();
		init_javascriptSemanticMutationValues();
		init_javascriptSemanticState();
		init_javascriptSemanticRequireOrigin();
		init_unicodeCodePointOrder();
		init_javascriptAstValues();
		init_javascriptSemanticProvenance();
		init_javascriptSemanticPrimitives();
		init_javascriptSemanticResourceLimits();
		definitelyDefinedValues = new WeakSet();
		definedNonPrimitiveValue = (reason) => {
			const value = {
				status: "unknown",
				reason
			};
			definitelyDefinedValues.add(value);
			return value;
		};
		semanticValueDefinitelyDefined = (value) => value.status === "literal" || value.status === "union" || value.status === "object" || value.status === "array" || definitelyDefinedValues.has(value);
		dependencyProofsByState = new WeakMap();
		createEvaluationMemo = (state) => {
			let dependencies = dependencyProofsByState.get(state);
			if (dependencies === undefined) {
				dependencies = SemanticDependencyProofs.forBindings(state.bindingsById.keys());
				dependencyProofsByState.set(state, dependencies);
			}
			return {
				provenance: new Map(),
				dependencyFrames: [],
				dependencies: dependencies.forQuery()
			};
		};
		CALLER_INDEPENDENT = Number.POSITIVE_INFINITY;
		EVERY_CALLER = -1;
		callerIndependentBindingValuesByState = new WeakMap();
		primitiveBindingValuesByState = new WeakMap();
		primitiveExpressionValuesByState = new WeakMap();
		capturedBindingValuesByState = new WeakMap();
		clearSemanticValueCaches = (state) => {
			primitiveBindingValuesByState.delete(state);
			capturedBindingValuesByState.delete(state);
			primitiveExpressionValuesByState.delete(state);
			callerIndependentBindingValuesByState.delete(state);
		};
		callerIndependentBindingValuesFor = (state) => {
			const existing = callerIndependentBindingValuesByState.get(state);
			if (existing !== undefined) return existing;
			const values = new Map();
			callerIndependentBindingValuesByState.set(state, values);
			return values;
		};
		primitiveBindingValuesFor = (state) => {
			const existing = primitiveBindingValuesByState.get(state);
			if (existing !== undefined) return existing;
			const values = new Map();
			primitiveBindingValuesByState.set(state, values);
			return values;
		};
		isSemanticResourceLimit = (value) => value.status === "unknown" && value.resourceLimit !== undefined;
		evaluateSemanticBinding = (binding, state) => semanticBindingCanBeRebound(binding) && semanticBindingMayHaveOpaqueEffect(binding, state) ? {
			status: "unknown",
			reason: "Direct eval may have changed this lexical binding."
		} : evaluateBinding(binding, {
			state,
			bindings: new Map(),
			expressionDepth: 0,
			primitiveBindingValues: primitiveBindingValuesFor(state),
			dependence: { lowest: CALLER_INDEPENDENT },
			memo: createEvaluationMemo(state)
		});
		evaluateSemanticExpression = (node, state, capturePoint) => {
			const context = {
				state,
				bindings: new Map(),
				expressionDepth: 0,
				primitiveBindingValues: primitiveBindingValuesFor(state),
				dependence: { lowest: CALLER_INDEPENDENT },
				memo: createEvaluationMemo(state)
			};
			return capturePoint === undefined ? evaluateCapturedExpression(node, context) : evaluateExpression(node, captureContextAt(capturePoint, context) ?? context);
		};
		evaluateSemanticExpressionProvenance = (node, state) => provenanceForExpression(node, {
			state,
			bindings: new Map(),
			expressionDepth: 0,
			primitiveBindingValues: primitiveBindingValuesFor(state),
			dependence: { lowest: CALLER_INDEPENDENT },
			memo: createEvaluationMemo(state)
		});
		evaluateSemanticProvenance = (binding, state) => {
			const provenance = provenanceForBinding(binding, {
				state,
				bindings: new Map(),
				expressionDepth: 0,
				primitiveBindingValues: primitiveBindingValuesFor(state),
				dependence: { lowest: CALLER_INDEPENDENT },
				memo: createEvaluationMemo(state)
			});
			return semanticBindingCanBeRebound(binding) && semanticBindingMayHaveOpaqueEffect(binding, state) ? semanticAmbiguousProvenance(provenance.origins, "Direct eval may have changed this runtime value.") : provenance;
		};
		evaluateSemanticProvenanceAtRead = (binding, read, state) => provenanceForBindingAtRead(binding, read, {
			state,
			bindings: new Map(),
			expressionDepth: 0,
			primitiveBindingValues: primitiveBindingValuesFor(state),
			dependence: { lowest: CALLER_INDEPENDENT },
			memo: createEvaluationMemo(state)
		});
		readMemoizedEvaluation = (entry, context) => {
			if (entry === undefined || context.memo.dependencies.intersects(entry.dependencies, context.bindings)) return undefined;
			retainDependencyProof(entry.dependencies, context);
			return entry.value;
		};
		retainDependencyProof = (proof, context) => {
			const parent = context.memo.dependencyFrames.at(-1);
			if (parent !== undefined) parent.proof = context.memo.dependencies.union(parent.proof, proof);
		};
		recordBindingDependency = (binding, context) => retainDependencyProof(context.memo.dependencies.binding(binding.bindingId), context);
		collectEvaluationDependencies = (binding, context, evaluate) => {
			const frame = { proof: context.memo.dependencies.binding(binding.bindingId) };
			context.memo.dependencyFrames.push(frame);
			try {
				return {
					value: evaluate(),
					dependencies: frame.proof
				};
			} finally {
				context.memo.dependencyFrames.pop();
				retainDependencyProof(frame.proof, context);
			}
		};
		readSnapshotValuesFor = (binding, context) => {
			const initializer = binding.initializers[0];
			if (binding.initializers.length !== 1 || initializer === undefined) return undefined;
			let values;
			if (context.capturePoint === undefined) values = context.memo.snapshotValues ??= new WeakMap();
			else {
				const captures = context.memo.capturedSnapshotValues ??= new WeakMap();
				let captured = captures.get(context.capturePoint);
				if (captured === undefined) {
					captured = new WeakMap();
					captures.set(context.capturePoint, captured);
				}
				values = captured;
			}
			let entries = values.get(initializer);
			if (entries === undefined) {
				entries = new Map();
				values.set(initializer, entries);
			}
			let depths = entries.get(binding.bindingId);
			if (depths === undefined) {
				depths = new Map();
				entries.set(binding.bindingId, depths);
			}
			return depths;
		};
		evaluateBinding = (binding, context, wholeBinding = true) => {
			recordBindingDependency(binding, context);
			const cycleHead = context.bindings.get(binding.bindingId);
			if (cycleHead !== undefined) {
				context.dependence.lowest = Math.min(context.dependence.lowest, cycleHead);
				return {
					status: "cycle",
					reason: `Alias cycle at ${binding.name}.`
				};
			}
			if (wholeBinding && context.capturePoint !== undefined && !semanticBindingPrecedesCapture(binding, context.capturePoint, context.state.parentsByNode)) {
				const { capturePoint: _capturePoint, ...liveContext } = context;
				return evaluateBinding(binding, {
					...liveContext,
					primitiveBindingValues: primitiveBindingValuesFor(context.state)
				});
			}
			const cached = wholeBinding ? context.primitiveBindingValues.get(binding.bindingId) : undefined;
			if (cached !== undefined) return cached;
			const snapshots = wholeBinding ? undefined : readSnapshotValuesFor(binding, context);
			const snapshot = snapshots?.get(context.expressionDepth);
			const snapshotValue = readMemoizedEvaluation(snapshot, context);
			if (snapshotValue !== undefined) {
				if (snapshot?.depthDependent === true) context.dependence.lowest = EVERY_CALLER;
				return snapshotValue;
			}
			const independent = wholeBinding && context.capturePoint === undefined ? callerIndependentBindingValuesFor(context.state) : undefined;
			const retained = independent?.get(binding.bindingId);
			if (retained !== undefined && context.expressionDepth <= retained.expressionDepth) {
				const reusable = readMemoizedEvaluation(retained, context);
				if (reusable !== undefined) return reusable;
			}
			if (binding.referenceInitializers.some(({ assignment }) => assignment) && (binding.initializers.length > 0 || (context.state.bindingsById.get(binding.bindingId)?.initializers.length ?? 0) > 0)) return {
				status: "ambiguous",
				reason: `Binding ${binding.name} has value and projected-reference assignments.`
			};
			if (binding.initializers.length === 0) return {
				status: "unknown",
				reason: wholeBinding ? `Binding ${binding.name} has no constant initializer.` : `Binding ${binding.name} has no proven initializer at this read.`
			};
			if (binding.initializers.some(({ node }) => t.isUpdateExpression(node) || t.isAssignmentExpression(node) && node.operator !== "=" && node.operator !== "&&=" && node.operator !== "||=" && node.operator !== "??=")) return {
				status: "unknown",
				reason: `Binding ${binding.name} has a compound or update write.`
			};
			if (binding.initializers.length > 1) return {
				status: "ambiguous",
				reason: `Binding ${binding.name} has multiple possible assignments.`
			};
			const initializer = binding.initializers[0];
			if (initializer === undefined) return {
				status: "unknown",
				reason: "Missing binding initializer."
			};
			if (context.state.conditionallySkippedExpressions.has(initializer.node)) return {
				status: "unknown",
				reason: `Binding ${binding.name} may remain uninitialized.`
			};
			const position = context.bindings.size;
			const callerDependence = context.dependence.lowest;
			context.dependence.lowest = CALLER_INDEPENDENT;
			context.bindings.set(binding.bindingId, position);
			let value;
			let callerIndependent = false;
			let depthDependent = false;
			let evaluated;
			try {
				evaluated = collectEvaluationDependencies(binding, context, () => {
					const nested = nestedContext(context);
					let value = projectValue(evaluateExpression(initializer.node, nested), initializer.projection);
					if (canCapturePrimitive(value)) {
						const captureContext = primitiveCaptureContext(initializer.node, nested);
						if (captureContext !== undefined) {
							const captured = projectValue(evaluateExpression(initializer.node, captureContext), initializer.projection);
							if (isPrimitive(captured)) value = captured;
						}
					}
					return value;
				});
				value = evaluated.value;
				callerIndependent = context.dependence.lowest > position;
				depthDependent = context.dependence.lowest === EVERY_CALLER;
			} finally {
				context.bindings.delete(binding.bindingId);
				context.dependence.lowest = callerIndependent ? callerDependence : Math.min(callerDependence, context.dependence.lowest);
			}
			let projected = invalidateSemanticMutationPaths(value, binding.memberWrites.filter(({ node }) => context.capturePoint === undefined || node === undefined || !semanticBindingEffectFollowsCapture(binding, context.capturePoint, node, context.state.parentsByNode)).map(({ path }) => path));
			for (const escape of binding.escapedPaths) {
				if (projected.status !== "object" && projected.status !== "array") break;
				if (context.capturePoint !== undefined && semanticEscapeFollowsCapture(binding, context.capturePoint, escape.node, context.state.parentsByNode)) continue;
				projected = invalidateSemanticEscapedPath(projected, escape.path);
			}
			if ((projected.status === "object" || projected.status === "array") && semanticBindingMayHaveOpaqueEffect(binding, context.state, context.capturePoint, "reference")) projected = {
				status: "unknown",
				reason: "Direct eval may have mutated this object reference."
			};
			if (callerIndependent && independent !== undefined && (retained === undefined || retained.expressionDepth < context.expressionDepth)) independent.set(binding.bindingId, {
				value: projected,
				dependencies: evaluated.dependencies,
				expressionDepth: context.expressionDepth
			});
			if (snapshots !== undefined && (callerIndependent || depthDependent) && !context.memo.dependencies.intersects(evaluated.dependencies, context.bindings)) snapshots.set(context.expressionDepth, {
				value: projected,
				dependencies: evaluated.dependencies,
				depthDependent
			});
			if (wholeBinding && (context.capturePoint !== undefined || projected.status === "literal" || projected.status === "union" || isSemanticResourceLimit(projected) && (projected.resourceLimit === "primitive-bytes" || projected.resourceLimit === "primitive-candidates"))) context.primitiveBindingValues.set(binding.bindingId, projected);
			return projected;
		};
		evaluateExpression = (node, context) => {
			const value = evaluateExpressionValue(node, context);
			recordSemanticValueLimit(context.state, value);
			return value;
		};
		evaluateExpressionValue = (node, context) => {
			if (context.expressionDepth > 256) {
				context.dependence.lowest = EVERY_CALLER;
				return semanticResourceLimitUnknown("expression-depth");
			}
			const unwrapped = unwrapJavaScriptExpression(node);
			if (unwrapped.depth > 0) {
				if (context.expressionDepth + unwrapped.depth > 256) {
					context.dependence.lowest = EVERY_CALLER;
					return semanticResourceLimitUnknown("expression-depth");
				}
				return evaluateExpression(unwrapped.node, {
					...context,
					expressionDepth: context.expressionDepth + unwrapped.depth
				});
			}
			const literal = readExactJavaScriptLiteral(node);
			if (literal.found) return semanticPrimitiveSet([literal.value]);
			if (t.isFunctionExpression(node) || t.isFunctionDeclaration(node) || t.isArrowFunctionExpression(node) || t.isClassExpression(node) || t.isClassDeclaration(node)) return definedNonPrimitiveValue(`Unsupported ${node.type} value.`);
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(context.state, node, node.name);
				if (binding === undefined) return {
					status: "unknown",
					reason: `Unbound identifier ${node.name}.`
				};
				const read = semanticBindingAtRead(binding, node, context.state.parentsByNode);
				if (read.status === "unresolved" && binding.mutable && binding.definitions.some(({ kind }) => kind === "assignment")) {
					const value = evaluateBinding(binding, nestedContext(context));
					if (value.status === "unknown" || value.status === "ambiguous" || value.status === "cycle") return value;
					return {
						status: "unknown",
						reason: `Binding ${binding.name} has unresolved ordering at this read.`
					};
				}
				const atRead = read.binding;
				if (semanticOpaqueBindingReadMayHaveChanged(binding, context.capturePoint ?? node, context.state)) return {
					status: "unknown",
					reason: "Direct eval may have changed this lexical binding."
				};
				return evaluateBinding(atRead, nestedContext(context), atRead === binding);
			}
			if (t.isTemplateLiteral(node)) return evaluateTemplate(node, context);
			if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) return mergeValues(semanticSelectedBranches(node, context).map((branch) => branch.value ?? evaluateExpression(branch.node, nestedContext(context))));
			if (t.isObjectExpression(node)) return evaluateObject(node, context);
			if (t.isArrayExpression(node)) return evaluateArray(node, context);
			if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) return evaluateMember(node, context);
			if (t.isBinaryExpression(node, { operator: "+" })) return evaluateAddition(node, context);
			if (t.isUnaryExpression(node)) return evaluateUnary(node, context);
			return {
				status: "unknown",
				reason: `Unsupported ${node.type} value.`
			};
		};
		evaluateTemplate = (node, context) => {
			let candidates = [""];
			for (let index = 0; index < node.quasis.length; index += 1) {
				const quasi = node.quasis[index];
				const text = quasi?.value.cooked;
				if (text === undefined || text === null) return {
					status: "unknown",
					reason: "Template text has no cooked representation."
				};
				if (exceedsSemanticTemplateByteBudget(candidates, [text])) return semanticResourceLimitUnknown("primitive-bytes");
				candidates = candidates.map((prefix) => `${prefix}${text}`);
				const expression = node.expressions[index];
				if (expression === undefined) continue;
				const evaluated = evaluateExpression(expression, nestedContext(context));
				const values = semanticPrimitiveCandidates(evaluated);
				if (values === null) {
					if (isSemanticResourceLimit(evaluated)) return evaluated;
					return {
						status: "unknown",
						reason: "Template expression is not a bounded primitive."
					};
				}
				if (candidates.length > 256 / values.length) return semanticResourceLimitUnknown("primitive-candidates");
				const suffixes = values.map((value) => String(value));
				if (exceedsSemanticTemplateByteBudget(candidates, suffixes)) return semanticResourceLimitUnknown("primitive-bytes");
				candidates = candidates.flatMap((prefix) => suffixes.map((suffix) => `${prefix}${suffix}`));
			}
			return semanticPrimitiveSet(candidates);
		};
		semanticSelectedBranches = (node, context) => {
			if (t.isConditionalExpression(node)) {
				const test = evaluateExpression(node.test, nestedContext(context));
				const choice = semanticCondition(test, Boolean);
				return choice === undefined ? [{ node: node.consequent }, { node: node.alternate }] : [{ node: choice ? node.consequent : node.alternate }];
			}
			const value = evaluateExpression(node.left, nestedContext(context));
			const left = {
				node: node.left,
				value
			};
			const choice = logicalRightOperand(node.operator, semanticCondition(value, Boolean), semanticCondition(value, (candidate) => candidate === null, false));
			return choice === undefined ? [left, { node: node.right }] : [choice ? { node: node.right } : left];
		};
		semanticCondition = (value, select, objectResult = true) => {
			if (value.status === "object" || value.status === "array") return objectResult;
			const choices = semanticPrimitiveCandidates(value)?.map(select);
			return choices !== undefined && choices.length > 0 && choices.every((choice) => choice === choices[0]) ? choices[0] : undefined;
		};
		evaluateObject = (node, context) => {
			const propertiesByName = new Map();
			let unknownProperties = false;
			let omittedProperties = 0;
			const invalidateEarlierProperties = () => {
				for (const [name] of propertiesByName) propertiesByName.set(name, {
					name,
					presence: "present",
					value: {
						status: "unknown",
						reason: "A later property may overwrite this value."
					}
				});
			};
			for (const property of node.properties) {
				if (t.isSpreadElement(property)) {
					const copied = evaluateExpression(property.argument, captureContextAt(property.argument, nestedContext(context)) ?? nestedContext(context));
					if (copied.status === "object" || copied.status === "array") {
						const unknown = copied.status === "object" ? copied.unknownProperties : copied.unknownItems;
						if (unknown) {
							unknownProperties = true;
							omittedProperties = null;
							invalidateEarlierProperties();
						}
						for (const field of semanticContainer(copied).slots) {
							if (field.presence === "absent") continue;
							propertiesByName.set(field.name, {
								...field,
								value: isPrimitive(field.value) ? field.value : {
									status: "unknown",
									reason: "Copied reference fields retain live identity rather than a scalar snapshot."
								}
							});
						}
					} else if (copied.status !== "literal" || typeof copied.value === "string") {
						unknownProperties = true;
						omittedProperties = null;
						invalidateEarlierProperties();
					}
					continue;
				}
				if (property.computed && semanticKnownSymbolKey(property.key, context.state)) {
					unknownProperties = true;
					if (omittedProperties !== null) omittedProperties += 1;
					continue;
				}
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (name === null) {
					unknownProperties = true;
					if (omittedProperties !== null) omittedProperties += 1;
					invalidateEarlierProperties();
					continue;
				}
				if (t.isObjectProperty(property) && !property.computed && !property.shorthand && name === "__proto__") {
					unknownProperties = true;
					if (omittedProperties !== null) omittedProperties += 1;
					continue;
				}
				propertiesByName.set(name, {
					name,
					presence: "present",
					value: t.isObjectProperty(property) ? evaluateCapturedExpression(property.value, nestedContext(context)) : property.kind === "method" ? definedNonPrimitiveValue("Object method or accessor value is not a primitive.") : {
						status: "unknown",
						reason: "Object method or accessor value is not a primitive."
					}
				});
			}
			const properties = [...propertiesByName.values()].sort((left, right) => compareUnicodeCodePoints(left.name, right.name));
			return unknownProperties ? {
				status: "object",
				properties,
				unknownProperties: true,
				omittedProperties
			} : {
				status: "object",
				properties,
				unknownProperties: false,
				omittedProperties: 0
			};
		};
		evaluateArray = (node, context) => {
			const items = [];
			let unknownItems = false;
			let omittedItems = 0;
			for (const element of node.elements) {
				if (t.isSpreadElement(element)) {
					unknownItems = true;
					omittedItems = null;
					break;
				}
				if (element === null) {
					items.push({
						name: String(items.length),
						presence: "absent",
						value: {
							status: "unknown",
							reason: "Array hole has no own value."
						}
					});
					continue;
				}
				items.push({
					name: String(items.length),
					presence: "present",
					value: evaluateCapturedExpression(element, nestedContext(context))
				});
			}
			return unknownItems ? {
				status: "array",
				items,
				unknownItems: true,
				omittedItems
			} : {
				status: "array",
				items,
				unknownItems: false,
				omittedItems: 0
			};
		};
		evaluateMember = (node, context) => {
			const keys = [];
			let current = node;
			let value;
			while (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
				if (!t.isNode(current.object)) {
					value = {
						status: "unknown",
						reason: "Unsupported member base."
					};
					break;
				}
				const key = semanticStaticPropertyKey(current.property, current.computed);
				if (key === null) {
					value = {
						status: "unknown",
						reason: "Dynamic member key."
					};
					break;
				}
				keys.push(key);
				current = current.object;
			}
			value ??= evaluateExpression(current, nestedContext(context));
			for (const key of keys.reverse()) value = projectValue(value, [key]);
			return value;
		};
		evaluateAddition = (node, context) => {
			const pending = [];
			let current = node;
			while (true) {
				if (t.isBinaryExpression(current, { operator: "+" })) {
					pending.push({
						node: current,
						left: undefined
					});
					current = current.left;
					continue;
				}
				let value = evaluateExpression(current, nestedContext(context));
				while (true) {
					const parent = pending.at(-1);
					if (parent === undefined) return value;
					if (parent.left === undefined) {
						parent.left = value;
						current = parent.node.right;
						break;
					}
					value = addPrimitiveValues(parent.left, value);
					pending.pop();
				}
			}
		};
		addPrimitiveValues = (leftValue, rightValue) => {
			const left = semanticPrimitiveCandidates(leftValue);
			const right = semanticPrimitiveCandidates(rightValue);
			if (left === null || right === null) {
				if (isSemanticResourceLimit(leftValue)) return leftValue;
				if (isSemanticResourceLimit(rightValue)) return rightValue;
				return {
					status: "unknown",
					reason: "Non-primitive addition."
				};
			}
			if (left.length > 256 / right.length) return semanticResourceLimitUnknown("primitive-candidates");
			if (exceedsSemanticPrimitiveAdditionByteBudget(left, right)) return semanticResourceLimitUnknown("primitive-bytes");
			const values = left.flatMap((leftValue) => right.map((rightValue) => typeof leftValue === "string" || typeof rightValue === "string" ? `${String(leftValue)}${String(rightValue)}` : Number(leftValue) + Number(rightValue)));
			return semanticPrimitiveSet(values);
		};
		evaluateUnary = (node, context) => {
			const evaluated = evaluateExpression(node.argument, nestedContext(context));
			const argument = semanticPrimitiveCandidates(evaluated);
			if (argument === null) {
				if (isSemanticResourceLimit(evaluated)) return evaluated;
				return {
					status: "unknown",
					reason: "Non-primitive unary operand."
				};
			}
			if (node.operator === "!") return semanticPrimitiveSet(argument.map((value) => !value));
			if (node.operator === "+") return semanticPrimitiveSet(argument.map((value) => Number(value)));
			if (node.operator === "-") return semanticPrimitiveSet(argument.map((value) => -Number(value)));
			return {
				status: "unknown",
				reason: `Unsupported unary ${node.operator}.`
			};
		};
		projectValue = (value, projection) => {
			if (isSemanticResourceLimit(value)) return value;
			if (projection.includes(null)) return {
				status: "unknown",
				reason: "Cannot project a dynamic property."
			};
			const path = projection.map((key) => String(key));
			const slot = semanticSlotAtPath(value, path);
			return slot.presence === "present" || isSemanticResourceLimit(slot.value) ? slot.value : {
				status: "unknown",
				reason: `Own property ${path.join("/")} is ${slot.presence}.`
			};
		};
		provenanceForBinding = (binding, context) => {
			recordBindingDependency(binding, context);
			const cycleHead = context.bindings.get(binding.bindingId);
			if (cycleHead !== undefined) {
				context.dependence.lowest = Math.min(context.dependence.lowest, cycleHead);
				return semanticUnresolvedProvenance("cycle", `Alias cycle at ${binding.name}.`);
			}
			let depths = context.memo.provenance.get(binding.bindingId);
			const prior = readMemoizedEvaluation(depths?.get(context.expressionDepth), context);
			if (prior !== undefined) return prior;
			const position = context.bindings.size;
			const callerDependence = context.dependence.lowest;
			context.dependence.lowest = CALLER_INDEPENDENT;
			let result;
			let callerIndependent = false;
			try {
				result = collectEvaluationDependencies(binding, context, () => provenanceForBindingUncached(binding, context));
				callerIndependent = context.dependence.lowest > position;
			} finally {
				context.dependence.lowest = callerIndependent ? callerDependence : Math.min(callerDependence, context.dependence.lowest);
			}
			if (callerIndependent) {
				if (depths === undefined) {
					depths = new Map();
					context.memo.provenance.set(binding.bindingId, depths);
				}
				depths.set(context.expressionDepth, result);
			}
			return result.value;
		};
		provenanceForBindingUncached = (binding, context) => {
			const provenance = provenanceForBindingValue(binding, context);
			const assigned = binding.definitions.some(({ kind }) => kind === "assignment");
			const conditionallyInitialized = binding.initializers.some(({ node }) => context.state.conditionallySkippedExpressions.has(node));
			if (provenance.status !== "module" || !assigned && !conditionallyInitialized) return provenance;
			return semanticAmbiguousProvenance(provenance.origins, assigned ? `Binding ${binding.name} may be reassigned.` : `Binding ${binding.name} may remain uninitialized.`);
		};
		provenanceForBindingValue = (binding, context) => {
			const provenance = provenanceForBindingInitializers(binding, context);
			if (!binding.referenceInitializers.some(({ assignment }) => assignment)) return provenance;
			if (provenance.status === "local") return semanticUnresolvedProvenance("unknown", `Binding ${binding.name} has projected reference assignments whose module provenance is unresolved.`);
			return provenance.status === "module" ? semanticAmbiguousProvenance(provenance.origins, `Binding ${binding.name} has projected reference assignments that may replace its module origin.`) : provenance;
		};
		provenanceForBindingInitializers = (binding, context) => {
			if (binding.kind === "parameter" || binding.kind === "catch") return semanticUnresolvedProvenance("unknown", binding.kind === "parameter" ? "Parameter provenance depends on caller arguments." : "Catch binding provenance depends on the thrown value.");
			if (binding.directOrigins.length > 0) return semanticOriginsProvenance(binding.directOrigins);
			if (binding.initializers.length === 0) return semanticLocalProvenance();
			if (binding.initializers.length > 1) return semanticAmbiguousProvenance([], `Binding ${binding.name} has multiple possible assignments.`);
			const initializer = binding.initializers[0];
			if (initializer === undefined) return semanticUnresolvedProvenance("unknown", "Missing binding initializer.");
			if (initializer.projection.includes(null)) return semanticUnresolvedProvenance("unknown", "Dynamic provenance projection.");
			context.bindings.set(binding.bindingId, context.bindings.size);
			let resolved;
			try {
				resolved = provenanceForExpression(initializer.node, nestedContext(context));
			} finally {
				context.bindings.delete(binding.bindingId);
			}
			if (resolved.status !== "module" || initializer.projection.length === 0) return resolved;
			return semanticOriginsProvenance(resolved.origins.map((origin) => ({
				...origin,
				importedPath: [...origin.importedPath, ...initializer.projection.map((segment) => String(segment))]
			})));
		};
		provenanceForExpression = (node, context) => {
			if (context.expressionDepth > 256) {
				context.dependence.lowest = EVERY_CALLER;
				context.state.valueResourceLimits.add("expression-depth");
				return semanticUnresolvedProvenance("unknown", semanticResourceLimitReason("expression-depth"));
			}
			const unwrapped = unwrapJavaScriptExpression(node);
			if (unwrapped.depth > 0) {
				if (context.expressionDepth + unwrapped.depth > 256) {
					context.dependence.lowest = EVERY_CALLER;
					context.state.valueResourceLimits.add("expression-depth");
					return semanticUnresolvedProvenance("unknown", semanticResourceLimitReason("expression-depth"));
				}
				return provenanceForExpression(unwrapped.node, {
					...context,
					expressionDepth: context.expressionDepth + unwrapped.depth
				});
			}
			const required = semanticRequireOrigin(node, context.state);
			if (required !== undefined) return semanticOriginsProvenance([required.origin]);
			if (t.isSequenceExpression(node)) {
				const finalExpression = node.expressions.at(-1);
				return finalExpression === undefined ? semanticUnresolvedProvenance("unknown", "Empty sequence expression.") : provenanceForExpression(finalExpression, nestedContext(context));
			}
			if (t.isAssignmentExpression(node) && node.operator === "=") return provenanceForExpression(node.right, nestedContext(context));
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(context.state, node, node.name);
				return binding === undefined ? semanticUnresolvedProvenance("unknown", `Unbound identifier ${node.name}.`) : provenanceForBindingAtRead(binding, node, nestedContext(context));
			}
			if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
				const members = [];
				let current = node;
				while (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
					if (!t.isNode(current.object)) return semanticUnresolvedProvenance("unknown", "Unsupported member base.");
					const member = semanticStaticPropertyKey(current.property, current.computed);
					if (member === null) return semanticUnresolvedProvenance("unknown", "Dynamic provenance member.");
					members.push(member);
					current = current.object;
				}
				const base = provenanceForExpression(current, nestedContext(context));
				const path = members.reverse();
				return base.status !== "module" ? base : semanticOriginsProvenance(base.origins.map((origin) => ({
					...origin,
					importedPath: [...origin.importedPath, ...path]
				})));
			}
			if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) {
				const candidates = semanticSelectedBranches(node, context).map((branch) => provenanceForExpression(branch.node, nestedContext(context)));
				const origins = uniqueSemanticOrigins(candidates.flatMap((candidate) => candidate.origins));
				const allModuleOrigins = candidates.every(({ status }) => status === "module");
				if (allModuleOrigins && origins.length === 1) return semanticOriginsProvenance(origins);
				return origins.length > 0 ? semanticAmbiguousProvenance(origins, allModuleOrigins ? "Multiple module origins." : "Conditional provenance includes a non-module alternative.") : semanticUnresolvedProvenance("unknown", "Conditional provenance is unresolved.");
			}
			if (isLocallyCreatedValue(node)) return semanticLocalProvenance();
			return semanticUnresolvedProvenance("unknown", `Unsupported ${node.type} provenance.`);
		};
		provenanceForBindingAtRead = (binding, read, context) => {
			if (semanticOpaqueBindingReadMayHaveChanged(binding, read, context.state)) return semanticAmbiguousProvenance(provenanceForBinding(binding, context).origins, "Direct eval may have changed this runtime value.");
			const { binding: snapshot } = semanticBindingAtRead(binding, read, context.state.parentsByNode);
			if (snapshot === binding) return provenanceForBinding(binding, context);
			if (context.bindings.has(binding.bindingId)) return semanticUnresolvedProvenance("cycle", `Alias cycle at ${binding.name}.`);
			context.bindings.set(binding.bindingId, context.bindings.size);
			try {
				return provenanceForBindingValue(snapshot, context);
			} finally {
				context.bindings.delete(binding.bindingId);
			}
		};
		isLocallyCreatedValue = (node) => readExactJavaScriptLiteral(node).found || t.isObjectExpression(node) || t.isArrayExpression(node) || t.isFunctionExpression(node) || t.isFunctionDeclaration(node) || t.isArrowFunctionExpression(node) || t.isClassExpression(node) || t.isClassDeclaration(node) || t.isTemplateLiteral(node) || t.isUnaryExpression(node) || t.isBinaryExpression(node) || t.isUpdateExpression(node);
		mergeValues = (values) => {
			const resourceLimit = values.find(isSemanticResourceLimit);
			if (resourceLimit !== undefined) return resourceLimit;
			const primitives = values.flatMap((value) => semanticPrimitiveCandidates(value) ?? []);
			const merged = values.every((value) => value.status === "union" || value.status === "literal") ? semanticPrimitiveSet(primitives) : {
				status: "ambiguous",
				reason: "Branches have incompatible values."
			};
			if (values.length > 0 && values.every(semanticValueDefinitelyDefined)) definitelyDefinedValues.add(merged);
			return merged;
		};
		nestedContext = (context) => ({
			state: context.state,
			primitiveBindingValues: context.primitiveBindingValues,
			...context.capturePoint === undefined ? {} : { capturePoint: context.capturePoint },
			expressionDepth: context.expressionDepth + 1,
			bindings: context.bindings,
			dependence: context.dependence,
			memo: context.memo
		});
		isPrimitive = (value) => value.status === "literal" || value.status === "union";
		canCapturePrimitive = (value) => !isPrimitive(value) && !(isSemanticResourceLimit(value) && value.resourceLimit === "expression-depth");
		primitiveCaptureContext = (node, context) => {
			if (t.isObjectExpression(node) || t.isArrayExpression(node)) return undefined;
			return captureContextAt(node, context);
		};
		captureContextAt = (node, context) => {
			if (context.capturePoint !== undefined || semanticCapturePosition(node, context.state.parentsByNode) === null) return undefined;
			let captures = capturedBindingValuesByState.get(context.state);
			if (captures === undefined) {
				captures = new WeakMap();
				capturedBindingValuesByState.set(context.state, captures);
			}
			let values = captures.get(node);
			if (values === undefined) {
				values = new Map();
				captures.set(node, values);
			}
			return {
				...context,
				capturePoint: node,
				primitiveBindingValues: values
			};
		};
		evaluateCapturedExpression = (node, context) => {
			let values = primitiveExpressionValuesByState.get(context.state);
			const cached = values?.get(node);
			if (cached !== undefined) return cached;
			let value = evaluateExpression(node, context);
			if (canCapturePrimitive(value)) {
				const captureContext = primitiveCaptureContext(node, context);
				if (captureContext !== undefined) {
					const captured = evaluateExpression(node, captureContext);
					if (isPrimitive(captured)) value = captured;
				}
			}
			if (context.capturePoint === undefined && isPrimitive(value)) {
				if (values === undefined) {
					values = new WeakMap();
					primitiveExpressionValuesByState.set(context.state, values);
				}
				values.set(node, value);
			}
			return value;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticReferenceSources.js
var semanticCommonJsRequireOwnEnumerableAt, semanticKnownArrayIteration, semanticKnownArrayIterationAt, semanticReferenceIterationUnknown, selectedReferenceIterationKnown, semanticReferenceSourcesInactive, semanticSelectedReferenceSlot, semanticCopiedReferencePath;
function init_javascriptSemanticReferenceSources() {
	return (init_javascriptSemanticReferenceSources = __esmMin((() => {
		init_javascriptSemanticPropertyPaths();
		init_unicodeCodePointOrder();
		init_javascriptSemanticValues();
		init_javascriptSemanticSlots();
		init_javascriptSemanticMutationInitializers();
		semanticCommonJsRequireOwnEnumerableAt = (capture, state) => {
			const selected = ["commonjs-module", "require"];
			const mayAffect = (effect) => effect.path.length <= selected.length && effect.path.every((key, index) => semanticPropertyPathKeyMatches(key, selected[index] ?? "")) && semanticEffectTiming(capture, effect.node, state) !== "after";
			return state.ambientWriteEffects.some(mayAffect) || state.ambientEscapeEffects.some(mayAffect);
		};
		semanticKnownArrayIteration = (value, state) => !state.arrayIterationUnknown && value?.status === "array" && value.items.every((item) => semanticArrayIndex(item.name) !== null);
		semanticKnownArrayIterationAt = (node, state) => semanticKnownArrayIteration(evaluateSemanticExpression(node, state, node), state);
		semanticReferenceIterationUnknown = (source, state) => source.iterationSources?.some((iterable) => !selectedReferenceIterationKnown(iterable, state)) === true;
		selectedReferenceIterationKnown = (source, state) => {
			let values = [evaluateSemanticExpression(source.node, state, source.node)];
			for (const key of source.projection) {
				if (typeof key === "object" && key !== null) return false;
				const selected = new Set();
				for (const value of values) {
					if (key === null) {
						if (!semanticKnownArrayIteration(value, state) || value.status !== "array" || value.unknownItems) return false;
						for (const slot of value.items) {
							if (slot.presence !== "present") return false;
							selected.add(slot.value);
						}
					} else {
						const slot = semanticSlotAtPath(value, [String(key)]);
						if (slot.presence !== "present") return false;
						selected.add(slot.value);
					}
				}
				values = [...selected];
			}
			return values.every((value) => semanticKnownArrayIteration(value, state));
		};
		semanticReferenceSourcesInactive = (reference, state) => reference.requiredSources?.some((source) => !semanticReferenceIterationUnknown(source, state) && semanticSelectedReferenceSlot(source, state, source.node)?.presence === "absent") === true || reference.fallbackSources?.some((source) => {
			const slot = semanticSelectedReferenceSlot(source, state, source.node);
			return !semanticReferenceIterationUnknown(source, state) && slot?.presence === "present" && semanticValueDefinitelyDefined(slot.value);
		}) === true;
		semanticSelectedReferenceSlot = (source, state, capturePoint) => {
			const path = [];
			for (const key of source.projection) {
				if (key === null || typeof key === "object") return undefined;
				path.push(String(key));
			}
			return semanticSlotAtPath(evaluateSemanticExpression(source.node, state, capturePoint), path);
		};
		semanticCopiedReferencePath = (initializer, path, effect) => {
			const offset = initializer.copyProjectionOffset;
			if (offset === undefined) return [...initializer.projection, ...path];
			const copiedPath = [...initializer.projection.slice(offset + 1), ...path];
			if (effect === "identity" && copiedPath.length === 0) return null;
			if (effect === "write" && copiedPath.length < 2) return null;
			let [key, ...remaining] = copiedPath;
			if (initializer.copyKind === "array-rest") {
				const startIndex = initializer.copyStartIndex ?? 0;
				if (key === undefined || key === null) key = {
					excludedKeys: [],
					startIndex
				};
				else if (typeof key === "object") key = {
					excludedKeys: key.excludedKeys.flatMap((name) => {
						const index = semanticArrayIndex(name);
						return index === null ? [] : [String(index + startIndex)];
					}),
					startIndex: (key.startIndex ?? 0) + startIndex
				};
				else {
					const index = semanticArrayIndex(key);
					if (index === null) return null;
					key = index + startIndex;
				}
			} else {
				const excludedKeys = initializer.copyExcludedKeys ?? [];
				if (key === undefined || key === null) key = { excludedKeys };
				else if (typeof key === "object") key = {
					...key,
					excludedKeys: [...new Set([...key.excludedKeys, ...excludedKeys])].sort(compareUnicodeCodePoints)
				};
				else if (excludedKeys.includes(String(key))) return null;
			}
			return [
				...initializer.projection.slice(0, offset),
				key,
				...remaining
			];
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticGetterResults.js
var resultBranches, GetterResultWalker, expandSemanticGetterResult, semanticGetterReceiverReferences;
function init_javascriptSemanticGetterResults() {
	return (init_javascriptSemanticGetterResults = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticCallableResults();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticState();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticGetterQueries();
		resultBranches = (node) => {
			if (t.isConditionalExpression(node)) return [node.consequent, node.alternate];
			if (t.isLogicalExpression(node)) return [node.left, node.right];
			if (t.isSequenceExpression(node)) {
				const last = node.expressions.at(-1);
				return last === undefined ? [] : [last];
			}
			if (t.isAssignmentExpression(node)) {
				if (node.operator === "=") return [node.right];
				if ([
					"&&=",
					"||=",
					"??="
				].includes(node.operator)) return [node.left, node.right];
			}
			return undefined;
		};
		GetterResultWalker = class {
			job;
			query;
			resolvers;
			#pending = [];
			#aliases = new Map();
			#scope;
			constructor(job, query, resolvers, roots = semanticCallableResultExpressions(job.invocation.getter)) {
				this.job = job;
				this.query = query;
				this.resolvers = resolvers;
				for (const { node } of roots) if (node !== null) this.#enqueue(() => ({
					node,
					path: job.path
				}));
				this.#scope = query.state.scopeByNode.get(job.invocation.getter)?.scopeId;
			}
			run() {
				for (let cursor = 0; cursor < this.#pending.length; cursor++) {
					const current = this.#pending[cursor];
					if (current !== undefined) this.#visit(current);
				}
			}
			#enqueue(create) {
				if (!this.query.reserveResult()) return;
				const work = create();
				this.#pending.push(this.query.widening ? {
					...work,
					path: [],
					escapes: true,
					...work.privateRead === undefined ? {} : { privateRead: {
						...work.privateRead,
						path: []
					} }
				} : work);
			}
			#retain(current, reference) {
				this.query.retain(reference, current.escapes || this.job.escapes);
			}
			#privateRead(current) {
				if (current.privateRead !== undefined) this.#retain(current, {
					node: current.privateRead.node,
					path: current.escapes ? [] : current.privateRead.path
				});
			}
			#localBinding(expression) {
				const state = this.query.state;
				const binding = resolveSemanticBindingState(state, expression, expression.name);
				let scope = binding === undefined ? undefined : state.scopesById.get(binding.scopeId);
				while (scope !== undefined && scope.scopeId !== this.#scope) {
					if (scope.kind === "function" || scope.parentScopeId === null) return undefined;
					scope = state.scopesById.get(scope.parentScopeId);
				}
				return scope !== undefined && binding?.referenceInitializers.every((initializer) => initializer.copyKind === undefined) ? binding : undefined;
			}
			#cycle(current, identity) {
				for (let visit = current.aliases; visit !== undefined; visit = visit.parent) if (visit.identity === identity) return visit;
				return undefined;
			}
			#alias(current, expression) {
				const binding = this.#localBinding(expression);
				if (binding === undefined) return false;
				const identity = JSON.stringify([
					binding.bindingId,
					expression.start,
					expression.end
				]);
				const previous = this.#cycle(current, identity);
				if (previous !== undefined) {
					if (current.path.length > previous.pathLength && !current.escapes) this.#enqueue(() => ({
						...current,
						path: [],
						aliases: undefined,
						escapes: true
					}));
					return true;
				}
				const key = JSON.stringify([
					current.path,
					current.privateRead?.name,
					current.privateRead?.path,
					current.escapes
				]);
				const known = this.#aliases.get(identity) ?? new Set();
				if (!known.has(key)) {
					known.add(key);
					this.#aliases.set(identity, known);
					this.#aliasOrigins(current, expression, binding, identity);
				}
				return true;
			}
			#aliasOrigins(current, expression, binding, identity) {
				const state = this.query.state;
				const { binding: origins } = semanticBindingAtRead(binding, expression, state.parentsByNode);
				const aliases = {
					identity,
					pathLength: current.path.length,
					...current.aliases === undefined ? {} : { parent: current.aliases }
				};
				for (const initializer of [...origins.initializers, ...origins.referenceInitializers.filter((origin) => !semanticReferenceSourcesInactive(origin, state))]) this.#enqueue(() => ({
					...current,
					node: initializer.node,
					path: [...initializer.projection, ...current.path],
					aliases
				}));
			}
			#ownsThis(expression) {
				let owner = this.query.state.parentsByNode.get(expression);
				while (owner !== undefined && !t.isClass(owner) && !(t.isFunction(owner) && !t.isArrowFunctionExpression(owner))) owner = this.query.state.parentsByNode.get(owner);
				return owner === this.job.invocation.getter;
			}
			#privateValue(current, owner) {
				const read = current.privateRead;
				if (read === undefined) return;
				const { getter, receiver = owner } = this.job.invocation;
				const isStatic = t.isClassMethod(getter) && getter.static;
				if (!t.isClass(receiver) || !this.resolvers.privateReceiver(receiver, owner, current.path, isStatic)) {
					this.#privateRead(current);
					return;
				}
				for (const member of owner.body.body) if (t.isClassPrivateProperty(member) && member.static === isStatic && member.key.id.name === read.name && member.value != null) this.#retain(current, {
					node: member.value,
					path: current.escapes ? [] : read.path
				});
			}
			#thisValue(current, expression) {
				if (!this.#ownsThis(expression)) return;
				const { getter, owner, receiver = owner } = this.job.invocation;
				if (current.privateRead !== undefined && t.isClass(owner)) {
					this.#privateValue(current, owner);
					return;
				}
				const references = t.isClass(receiver) ? this.resolvers.classReferences({
					owner: receiver,
					kind: t.isClassMethod(getter) && getter.static ? "static" : "instance"
				}, current.path, current.escapes || this.job.escapes) : this.resolvers.objectReferences(receiver, current.path);
				for (const reference of references) this.#retain(current, reference);
			}
			#superValue(current, expression) {
				const { getter, owner, receiver = owner } = this.job.invocation;
				if (!t.isSuper(expression.object) || !t.isClass(owner) || owner.superClass == null) return false;
				const key = semanticStaticPropertyKey(expression.property, expression.computed);
				for (const base of this.resolvers.bases(owner.superClass)) for (const reference of this.resolvers.classReferences({
					owner: base,
					receiver: t.isClass(receiver) ? receiver : owner,
					kind: t.isClassMethod(getter) && getter.static ? "static" : "prototype"
				}, [key, ...current.path], current.escapes || this.job.escapes)) this.#retain(current, reference);
				return true;
			}
			#member(current, expression) {
				if (current.privateRead !== undefined && t.isPrivateName(expression.property)) {
					this.#privateRead(current);
					return;
				}
				if (t.isPrivateName(expression.property) && t.isClass(this.job.invocation.owner)) {
					const name = expression.property.id.name;
					this.#enqueue(() => ({
						...current,
						node: expression.object,
						path: [],
						privateRead: {
							node: expression,
							name,
							path: current.path
						}
					}));
					return;
				}
				if (!this.#superValue(current, expression)) this.#enqueue(() => ({
					...current,
					node: expression.object,
					path: [semanticStaticPropertyKey(expression.property, expression.computed), ...current.path]
				}));
			}
			#visit(current) {
				const expression = unwrapJavaScriptExpression(current.node).node;
				if (t.isIdentifier(expression) && this.#alias(current, expression)) return;
				if (t.isForOfStatement(expression)) {
					this.#enqueue(() => ({
						...current,
						node: expression.right,
						path: [null, ...current.path]
					}));
					return;
				}
				if (t.isThisExpression(expression) || t.isSuper(expression)) this.#thisValue(current, expression);
				else if (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) this.#member(current, expression);
				else {
					const branches = resultBranches(expression);
					if (branches !== undefined) for (const node of branches) this.#enqueue(() => ({
						...current,
						node
					}));
					else if (current.privateRead !== undefined) this.#privateRead(current);
					else if (current.path.length > 0 && (t.isObjectExpression(expression) || t.isArrayExpression(expression)) && this.resolvers.containerReferences !== undefined) {
						for (const reference of this.resolvers.containerReferences(expression, current.path)) this.#enqueue(() => ({
							...current,
							node: reference.node,
							path: reference.path
						}));
					} else this.#retain(current, {
						node: expression,
						path: current.path
					});
				}
			}
		};
		expandSemanticGetterResult = (job, query, resolvers) => new GetterResultWalker(job, query, resolvers).run();
		semanticGetterReceiverReferences = (getter, operand, state) => {
			const parent = state.parentsByNode.get(getter);
			const owner = t.isClassBody(parent) ? state.parentsByNode.get(parent) : parent;
			if (!t.isObjectExpression(owner) && !t.isClass(owner)) return [];
			const query = new SemanticGetterQuery(state);
			let privateReceiver = false;
			const references = query.run(() => {
				query.schedule({
					getter,
					owner
				}, []);
				return [];
			}, (job) => new GetterResultWalker(job, query, {
				objectReferences: (_receiver, path) => [{
					node: getter,
					path
				}],
				classReferences: (_lookup, path) => [{
					node: getter,
					path
				}],
				privateReceiver: () => {
					privateReceiver = true;
					return true;
				},
				bases: () => [],
				containerReferences: (node, path) => t.isObjectExpression(node) ? semanticObjectPropertyReferences(node, path, state) : semanticArrayPropertyReferences(node, path)
			}, [{ node: operand }]).run());
			return references.filter(({ node }) => node === getter || privateReceiver);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticObjectReferences.js
var semanticClassCandidates, instanceFieldReferences, classPropertyDescriptors, semanticClassPropertyReferences, semanticClassAccessorReferences, ClassReferenceWalk, classPropertyReferences, objectReceiverReference, privateReceiverProjection, expandGetterResult, propertyIndexes, objectPropertyIndex, relevantPropertiesInReverse, semanticObjectPropertyReferences, semanticObjectAccessorReferences, ObjectReferenceWalk, objectPropertyReferences, objectExpressionDefinesKey, semanticArrayPropertyReferences;
function init_javascriptSemanticObjectReferences() {
	return (init_javascriptSemanticObjectReferences = __esmMin((() => {
		init_javascriptSemanticPropertyKeys();
		init_javascriptSemanticState();
		init_javascriptAstValues();
		init_javascriptSemanticPropertyPaths();
		init_unicodeCodePointOrder();
		init_javascriptSemanticGetterQueries();
		init_javascriptSemanticGetterResults();
		semanticClassCandidates = (root, state) => {
			const pending = [root];
			const seenNodes = new Set();
			const seenBindings = new Set();
			const classes = [];
			for (let cursor = 0; cursor < pending.length; cursor++) {
				const node = pending[cursor];
				if (node === undefined) continue;
				const expression = unwrapJavaScriptExpression(node).node;
				if (seenNodes.has(expression)) continue;
				seenNodes.add(expression);
				if (t.isClass(expression)) {
					classes.push(expression);
				} else if (t.isIdentifier(expression)) {
					const binding = resolveSemanticBindingState(state, expression, expression.name);
					if (binding === undefined || seenBindings.has(binding.bindingId)) continue;
					seenBindings.add(binding.bindingId);
					for (const initializer of binding.initializers) pending.push(initializer.node);
				} else if (t.isConditionalExpression(expression) || t.isLogicalExpression(expression)) {
					pending.push(t.isConditionalExpression(expression) ? expression.consequent : expression.left, t.isConditionalExpression(expression) ? expression.alternate : expression.right);
				} else if (t.isSequenceExpression(expression)) {
					const last = expression.expressions.at(-1);
					if (last !== undefined) pending.push(last);
				}
			}
			return classes;
		};
		instanceFieldReferences = (root, propertyName, path, state, initializedBefore) => {
			const references = [];
			const pending = [{
				klass: root,
				excluded: new Set()
			}];
			const selections = new Map();
			let definiteNames;
			for (let cursor = 0; cursor < pending.length; cursor++) {
				const current = pending[cursor];
				if (current === undefined) continue;
				const previous = selections.get(current.klass);
				const excluded = previous === undefined ? current.excluded : new Set([...previous].filter((name) => current.excluded.has(name)));
				if (previous !== undefined && previous.size === excluded.size) continue;
				selections.set(current.klass, excluded);
				const shadowed = new Set(excluded);
				const before = initializedBefore === undefined ? -1 : current.klass.body.body.indexOf(initializedBefore);
				const members = before < 0 ? current.klass.body.body : current.klass.body.body.slice(0, before);
				for (const member of [...members].reverse()) {
					if (!isRuntimeJavaScriptClassProperty(member) || member.static) continue;
					if (propertyName !== null && member.computed && semanticKnownSymbolKey(member.key, state)) continue;
					const key = semanticStaticPropertyKey(member.key, member.computed);
					if (key !== null && shadowed.has(key)) continue;
					if (key !== null) shadowed.add(key);
					if ((propertyName === null || key === null || key === propertyName) && member.value != null) references.push({
						node: member.value,
						path
					});
				}
				const bases = current.klass.superClass == null ? [] : semanticClassCandidates(current.klass.superClass, state);
				if (bases.length === 0) definiteNames = definiteNames === undefined ? shadowed : new Set([...definiteNames].filter((name) => shadowed.has(name)));
				for (const klass of bases) pending.push({
					klass,
					excluded: shadowed
				});
			}
			return {
				references,
				definiteNames: definiteNames ?? new Set()
			};
		};
		classPropertyDescriptors = (klass, propertyName, kind, state, initializedBefore, accessor = "get") => {
			const isStatic = kind === "static";
			const selectedAccessors = [];
			const fields = [];
			const indexedMembers = [];
			const before = initializedBefore === undefined ? -1 : klass.body.body.indexOf(initializedBefore);
			klass.body.body.forEach((member, index) => {
				if ((t.isClassMethod(member) || t.isClassProperty(member)) && propertyName !== null && member.computed && semanticKnownSymbolKey(member.key, state)) return;
				if (before >= 0 && index >= before && isRuntimeJavaScriptClassProperty(member)) return;
				if ((t.isClassMethod(member) || kind === "static" && isRuntimeJavaScriptClassProperty(member)) && member.static === isStatic) indexedMembers.push({
					member,
					index,
					key: semanticStaticPropertyKey(member.key, member.computed)
				});
			});
			const matchingMembers = propertyName === null ? [] : indexedMembers.filter(({ key }) => key === propertyName);
			const uncertainAccessors = indexedMembers.filter((entry) => {
				const { member, key } = entry;
				return t.isClassMethod(member) && member.kind === accessor && (propertyName === null || member.computed && key === null);
			});
			const getters = matchingMembers.filter((entry) => t.isClassMethod(entry.member) && entry.member.kind === accessor);
			const getter = getters.at(-1);
			const getterIndex = getter?.index ?? -1;
			const laterDataMember = matchingMembers.some(({ member, index }) => t.isClassProperty(member) || t.isClassMethod(member) && member.kind === "method" && index > getterIndex);
			const seenFields = new Set();
			for (const { member, key } of [...indexedMembers].reverse()) {
				if (!t.isClassProperty(member)) continue;
				if (key !== null && seenFields.has(key)) continue;
				if (key !== null) seenFields.add(key);
				if (propertyName === null || key === null || key === propertyName) fields.push(member);
			}
			if (getters.length > 0 && !laterDataMember && getter !== undefined) selectedAccessors.push(getter.member);
			for (const { member, index } of uncertainAccessors) if (!matchingMembers.some(({ member: matching, index: matchingIndex }) => (t.isClassProperty(matching) || t.isClassMethod(matching) && (matching.kind === "method" || matching.kind === accessor)) && matchingIndex > index)) selectedAccessors.push(member);
			return {
				accessors: selectedAccessors,
				fields,
				inherits: matchingMembers.length === 0
			};
		};
		semanticClassPropertyReferences = (lookup, selection, state) => {
			const query = new SemanticGetterQuery(state);
			return query.run(() => classPropertyReferences(lookup, selection, state, { query }), (job) => expandGetterResult(job, query));
		};
		semanticClassAccessorReferences = (lookup, key, state, accessor) => new ClassReferenceWalk(lookup, [key], state, {
			query: new SemanticGetterQuery(state),
			accessor
		}).run();
		ClassReferenceWalk = class {
			lookup;
			state;
			context;
			#references = [];
			#pending;
			#seen = new Set();
			#name;
			#path;
			#fields = new Set();
			constructor(lookup, selection, state, context) {
				this.lookup = lookup;
				this.state = state;
				this.context = context;
				const [key, ...path] = selection;
				this.#name = key == null || typeof key === "object" ? null : String(key);
				this.#path = path;
				this.#pending = [lookup.owner];
			}
			#instanceFields() {
				if (this.lookup.kind !== "instance") return false;
				const fields = instanceFieldReferences(this.lookup.owner, this.#name, this.#path, this.state, this.lookup.initializedBefore);
				if (this.context.accessor === undefined) for (const reference of fields.references) this.#references.push(reference);
				this.#fields = fields.definiteNames;
				return this.#name !== null && this.#fields.has(this.#name);
			}
			#getter(klass, getter) {
				const key = semanticStaticPropertyKey(getter.key, getter.computed);
				if (key !== null && this.#fields.has(key)) return;
				if (this.context.accessor !== undefined) {
					this.#references.push({
						node: getter,
						path: []
					});
					return;
				}
				this.context.query.schedule({
					getter,
					owner: klass,
					receiver: this.lookup.receiver ?? this.lookup.owner
				}, this.#path, this.context.escapes);
			}
			#visit(klass) {
				const descriptors = classPropertyDescriptors(klass, this.#name, this.lookup.kind, this.state, this.lookup.initializedBefore, this.context.accessor);
				for (const field of this.context.accessor === undefined ? descriptors.fields : []) if (field.value != null) this.#references.push({
					node: field.value,
					path: this.#path
				});
				for (const getter of this.lookup.fieldsOnly ? [] : descriptors.accessors) this.#getter(klass, getter);
				if (descriptors.inherits && klass.superClass != null) for (const base of semanticClassCandidates(klass.superClass, this.state)) this.#pending.push(base);
			}
			run() {
				if (this.#instanceFields()) return this.#references;
				for (let cursor = 0; cursor < this.#pending.length; cursor++) {
					const klass = this.#pending[cursor];
					if (klass === undefined || this.#seen.has(klass)) continue;
					this.#seen.add(klass);
					this.#visit(klass);
				}
				return this.#references;
			}
		};
		classPropertyReferences = (lookup, selection, state, context) => new ClassReferenceWalk(lookup, selection, state, context).run();
		objectReceiverReference = (object, path, state) => {
			let current = object;
			const projection = [];
			while (true) {
				const parent = state.parentsByNode.get(current);
				if (t.isVariableDeclarator(parent) && parent.init === current && t.isIdentifier(parent.id)) return [{
					node: parent.id,
					path: [...projection, ...path],
					ownerInitializer: current
				}];
				if (t.isAssignmentExpression(parent, { operator: "=" }) && parent.right === current && t.isIdentifier(parent.left)) return [{
					node: parent.left,
					path: [...projection, ...path],
					ownerInitializer: current
				}];
				if (t.isArrayExpression(parent)) {
					let minimumIndex = 0;
					let uncertainIndex = false;
					for (const element of parent.elements) {
						if (element === current) break;
						if (t.isSpreadElement(element)) uncertainIndex = true;
						else minimumIndex++;
					}
					projection.unshift(uncertainIndex ? {
						excludedKeys: [],
						startIndex: minimumIndex
					} : minimumIndex);
					current = parent;
					continue;
				}
				if (t.isObjectProperty(parent) && parent.value === current) {
					projection.unshift(semanticStaticPropertyKey(parent.key, parent.computed));
					const container = state.parentsByNode.get(parent);
					if (t.isObjectExpression(container)) {
						current = container;
						continue;
					}
				}
				break;
			}
			return [{
				node: object,
				path
			}];
		};
		privateReceiverProjection = (receiver, owner, path, isStatic, state) => {
			if (path.some((key) => key === null || typeof key === "object")) return false;
			const pending = [{
				receiver,
				path: path.map((key) => ({ key: String(key) })),
				visits: new Map()
			}];
			const seen = new Set();
			const declaringClass = (field) => {
				const body = state.parentsByNode.get(field);
				return body === undefined ? undefined : state.parentsByNode.get(body);
			};
			for (let cursor = 0; cursor < pending.length; cursor++) {
				const current = pending[cursor];
				if (current === undefined) break;
				const [selection, ...remaining] = current.path;
				if (selection === undefined) {
					if (!isStatic || current.receiver === owner) return true;
					continue;
				}
				const origin = JSON.stringify([
					current.receiver.start,
					selection.key,
					selection.before?.start
				]);
				const previous = current.visits.get(origin);
				if (previous !== undefined && previous <= current.path.length) continue;
				const visits = new Map(current.visits).set(origin, current.path.length);
				const identity = JSON.stringify([current.receiver.start, current.path.map(({ key, before }) => [key, before?.start])]);
				if (seen.has(identity)) continue;
				seen.add(identity);
				const lookupOwner = selection.before === undefined ? current.receiver : declaringClass(selection.before);
				if (!t.isClass(lookupOwner)) continue;
				for (const reference of semanticClassPropertyReferences({
					owner: lookupOwner,
					receiver: current.receiver,
					kind: isStatic ? "static" : "instance",
					fieldsOnly: true,
					...selection.before === undefined ? {} : { initializedBefore: selection.before }
				}, [selection.key], state)) {
					const field = state.parentsByNode.get(reference.node);
					if (!t.isClassProperty(field)) continue;
					const fieldOwner = declaringClass(field);
					if (!t.isClass(fieldOwner)) continue;
					const projection = [];
					let value = unwrapJavaScriptExpression(reference.node).node;
					while (t.isMemberExpression(value) || t.isOptionalMemberExpression(value)) {
						const key = semanticStaticPropertyKey(value.property, value.computed);
						if (key === null || t.isPrivateName(value.property)) break;
						projection.unshift({
							key,
							before: field
						});
						value = unwrapJavaScriptExpression(value.object).node;
					}
					if (!t.isThisExpression(value)) continue;
					pending.push({
						receiver: isStatic ? fieldOwner : current.receiver,
						path: [...projection, ...remaining],
						visits
					});
				}
			}
			return false;
		};
		expandGetterResult = (job, query) => {
			const state = query.state;
			expandSemanticGetterResult(job, query, {
				classReferences: (lookup, path, escapes) => classPropertyReferences(lookup, path, state, {
					query,
					escapes
				}),
				objectReferences: (receiver, path) => objectReceiverReference(receiver, path, state),
				privateReceiver: (receiver, owner, path, isStatic) => privateReceiverProjection(receiver, owner, path, isStatic, state),
				bases: (node) => semanticClassCandidates(node, state)
			});
		};
		propertyIndexes = new WeakMap();
		objectPropertyIndex = (node) => {
			const cached = propertyIndexes.get(node);
			if (cached !== undefined) return cached;
			const keyIndependent = [];
			const byName = new Map();
			node.properties.forEach((property, index) => {
				const name = t.isSpreadElement(property) ? null : semanticStaticPropertyKey(property.key, property.computed);
				if (name === null || t.isObjectProperty(property) && !property.computed && !property.shorthand && name === "__proto__") {
					keyIndependent.push(index);
					return;
				}
				const positions = byName.get(name);
				if (positions === undefined) byName.set(name, [index]);
				else positions.push(index);
			});
			const index = {
				keyIndependent,
				byName
			};
			propertyIndexes.set(node, index);
			return index;
		};
		relevantPropertiesInReverse = (node, key) => {
			if (typeof key !== "string" && typeof key !== "number") return [...node.properties].reverse();
			const { keyIndependent, byName } = objectPropertyIndex(node);
			const named = byName.get(String(key)) ?? [];
			const relevant = [];
			let left = keyIndependent.length - 1;
			let right = named.length - 1;
			while (left >= 0 || right >= 0) {
				const fromLeft = right < 0 || left >= 0 && (keyIndependent[left] ?? -1) > (named[right] ?? -1);
				const position = fromLeft ? keyIndependent[left--] : named[right--];
				const property = position === undefined ? undefined : node.properties[position];
				if (property !== undefined) relevant.push(property);
			}
			return relevant;
		};
		semanticObjectPropertyReferences = (node, path, state) => {
			const query = new SemanticGetterQuery(state);
			return query.run(() => objectPropertyReferences(node, path, query), (job) => expandGetterResult(job, query));
		};
		semanticObjectAccessorReferences = (node, key, state, accessor, lookup = "prototype") => new ObjectReferenceWalk(node, [key], new SemanticGetterQuery(state), accessor, lookup).run();
		ObjectReferenceWalk = class {
			node;
			query;
			accessor;
			accessorLookup;
			#references = [];
			#overwritten = new Set();
			#data = new Set();
			#accessors = new Set();
			#getters = new Set();
			#setters = new Set();
			#key;
			#remaining;
			constructor(node, path, query, accessor, accessorLookup = "prototype") {
				this.node = node;
				this.query = query;
				this.accessor = accessor;
				this.accessorLookup = accessorLookup;
				[this.#key, ...this.#remaining] = path;
			}
			#spreadKey() {
				const selected = this.#key ?? null;
				return typeof selected !== "object" ? selected : {
					...selected,
					excludedKeys: [...new Set([...selected?.excludedKeys ?? [], ...this.#overwritten])].sort(compareUnicodeCodePoints)
				};
			}
			#spread(property) {
				const selected = this.#key ?? null;
				if (typeof selected !== "object" && this.#overwritten.has(String(selected))) return;
				if (this.accessor === undefined) this.#references.push({
					node: property.argument,
					path: [this.#spreadKey(), ...this.#remaining],
					capturedSelectionAt: property.argument,
					ownEnumerable: true
				});
				if (selected !== null && typeof selected !== "object" && t.isObjectExpression(property.argument) && objectExpressionDefinesKey(property.argument, String(selected))) {
					this.#overwritten.add(String(selected));
					this.#data.add(String(selected));
				}
			}
			#prototype(property, name) {
				if (!t.isObjectProperty(property) || property.computed || property.shorthand || name !== "__proto__") return false;
				const selected = this.#key ?? null;
				if (this.accessor !== undefined && this.accessorLookup === "own") return true;
				if (t.isExpression(property.value) && (selected === null || typeof selected === "object" || typeof selected === "string" && !objectExpressionDefinesKey(this.node, selected))) this.#references.push({
					node: property.value,
					path: [selected, ...this.#remaining],
					inherited: true
				});
				return true;
			}
			#read(property, name) {
				if (name === null && this.#key != null && typeof this.#key !== "object" && (t.isObjectMethod(property) && property.kind === (this.accessor ?? "get") ? this.#data.has(String(this.#key)) || (this.accessor === "set" ? this.#setters : this.#getters).has(String(this.#key)) : this.#overwritten.has(String(this.#key)))) return;
				if (name !== null && !semanticPropertyPathKeyMatches(this.#key ?? null, name)) return;
				if (this.accessor !== undefined) {
					if (t.isObjectMethod(property) && property.kind === this.accessor) this.#references.push({
						node: property,
						path: []
					});
					return;
				}
				if (t.isObjectMethod(property)) {
					if (property.kind === "get") this.query.schedule({
						getter: property,
						owner: this.node
					}, this.#remaining);
					if (property.kind === "get" || property.kind === "set") return;
				}
				this.#references.push({
					node: t.isObjectProperty(property) ? property.value : property,
					path: this.#remaining
				});
			}
			#record(name, kind) {
				this.#overwritten.add(name);
				if (kind === "data") this.#data.add(name);
				else {
					this.#accessors.add(name);
					(kind === "get" ? this.#getters : this.#setters).add(name);
				}
			}
			#visit(property) {
				if (t.isSpreadElement(property)) {
					this.#spread(property);
					return;
				}
				if (property.computed && this.#key !== undefined && this.#key !== null && typeof this.#key !== "object" && semanticKnownSymbolKey(property.key, this.query.state)) return;
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (this.#prototype(property, name)) return;
				const kind = t.isObjectMethod(property) && property.kind !== "method" ? property.kind : "data";
				if (name !== null && (kind === "data" ? this.#data.has(name) || this.#accessors.has(name) : this.#data.has(name) || (kind === "get" ? this.#getters : this.#setters).has(name))) return;
				this.#read(property, name);
				if (name !== null) this.#record(name, kind);
			}
			run() {
				for (const property of relevantPropertiesInReverse(this.node, this.#key)) this.#visit(property);
				return this.#references;
			}
		};
		objectPropertyReferences = (node, path, query) => new ObjectReferenceWalk(node, path, query).run();
		objectExpressionDefinesKey = (root, key) => {
			const pending = [root];
			const seen = new Set();
			for (let cursor = 0; cursor < pending.length; cursor++) {
				const object = pending[cursor];
				if (object === undefined || seen.has(object)) continue;
				seen.add(object);
				for (const property of object.properties) {
					if (t.isSpreadElement(property)) {
						if (t.isObjectExpression(property.argument)) pending.push(property.argument);
						continue;
					}
					const name = semanticStaticPropertyKey(property.key, property.computed);
					if (name === key && !(t.isObjectProperty(property) && !property.computed && !property.shorthand && name === "__proto__")) return true;
				}
			}
			return false;
		};
		semanticArrayPropertyReferences = (node, path) => {
			const [key, ...remaining] = path;
			const selected = key ?? null;
			const selectedIndex = typeof selected === "object" ? null : semanticArrayIndex(selected);
			if (typeof selected !== "object" && selectedIndex === null) return [];
			const references = [];
			let minimumIndex = 0;
			let uncertainIndex = false;
			for (const element of node.elements) {
				if (t.isSpreadElement(element)) {
					if (selectedIndex === null || selectedIndex >= minimumIndex) {
						let sourceKey = null;
						if (!uncertainIndex) {
							if (selectedIndex !== null) sourceKey = selectedIndex - minimumIndex;
							else if (selected !== null && typeof selected === "object") sourceKey = {
								excludedKeys: selected.excludedKeys.flatMap((name) => {
									const index = semanticArrayIndex(name);
									return index === null || index < minimumIndex ? [] : [String(index - minimumIndex)];
								}),
								startIndex: Math.max(0, (selected.startIndex ?? 0) - minimumIndex)
							};
						}
						references.push({
							node: element.argument,
							path: [sourceKey, ...remaining],
							capturedSelectionAt: element.argument,
							iterableFallbackPath: []
						});
					}
					uncertainIndex = true;
					continue;
				}
				if (element !== null && (uncertainIndex ? selectedIndex === null || selectedIndex >= minimumIndex : semanticPropertyPathKeyMatches(selected, String(minimumIndex)))) references.push({
					node: element,
					path: remaining
				});
				minimumIndex++;
			}
			return references;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticIterationSources.js
var semanticStoredSourceSelection, add, project, visit, emptySourceFacts, sourceFacts, semanticSourceFacts, semanticIterationSources, semanticPropertyReadSources;
function init_javascriptSemanticIterationSources() {
	return (init_javascriptSemanticIterationSources = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticPropertyPaths();
		init_unicodeCodePointOrder();
		init_javascriptSemanticReferenceSources();
		semanticStoredSourceSelection = (source, selected) => {
			const copy = source.projection.at(-1);
			if (copy === null || typeof copy !== "object") return { projection: [...source.projection, ...selected] };
			const projection = semanticCopiedReferencePath({
				projection: source.projection,
				copyProjectionOffset: source.projection.length - 1,
				copyKind: copy.startIndex === undefined ? "object-rest" : "array-rest",
				copyExcludedKeys: copy.excludedKeys,
				...copy.startIndex === undefined ? {} : { copyStartIndex: copy.startIndex }
			}, selected, "identity");
			return projection === null ? null : {
				projection,
				capturedSelectionDepth: source.projection.length,
				...copy.startIndex === undefined ? { ownEnumerable: true } : {}
			};
		};
		add = (sources, source, mutation, guards, kind = "iteration", target) => {
			sources.push({
				kind,
				node: source.node,
				projection: source.projection,
				mutation,
				...guards,
				...target === undefined ? {} : { target }
			});
		};
		project = (source, key) => {
			if (source === undefined) return undefined;
			const index = key === null ? null : semanticArrayIndex(key);
			return {
				node: source.node,
				projection: [...source.projection, source.restStartIndex !== undefined && index !== null ? source.restStartIndex + index : key]
			};
		};
		visit = (context, pattern, source, guards = {}) => {
			pattern = unwrapJavaScriptExpression(pattern).node;
			const { sources, mutation } = context;
			if (t.isMemberExpression(pattern)) {
				if (source !== undefined) add(sources, source.restStartIndex === undefined ? source : {
					node: source.node,
					projection: [...source.projection, {
						excludedKeys: [],
						startIndex: source.restStartIndex
					}]
				}, mutation, guards, "reference-store", pattern);
				return;
			}
			if (t.isTSParameterProperty(pattern)) {
				visit(context, pattern.parameter, source, guards);
				return;
			}
			if (t.isAssignmentPattern(pattern)) {
				visit(context, pattern.left, source, {
					...guards,
					requiredSources: [...guards.requiredSources ?? [], ...source === undefined ? [] : [{
						...source,
						...guards.iterationSources === undefined ? {} : { iterationSources: guards.iterationSources }
					}]]
				});
				visit(context, pattern.left, {
					node: pattern.right,
					projection: []
				}, {
					...guards,
					fallbackSources: [...guards.fallbackSources ?? [], ...source === undefined ? [] : [{
						...source,
						...guards.iterationSources === undefined ? {} : { iterationSources: guards.iterationSources }
					}]]
				});
				return;
			}
			if (t.isObjectPattern(pattern)) {
				for (const property of pattern.properties) {
					if (t.isRestElement(property)) {
						const rest = source === undefined ? undefined : {
							node: source.node,
							projection: [...source.projection, { excludedKeys: [...new Set(semanticObjectPatternKeys(pattern))].sort(compareUnicodeCodePoints) }]
						};
						if (rest !== undefined) context.propertyReads.push({
							...rest,
							...guards,
							mutation,
							lookup: "own"
						});
						visit(context, property.argument, rest, guards);
						continue;
					}
					const selected = project(source, semanticStaticPropertyKey(property.key, property.computed));
					if (selected !== undefined) context.propertyReads.push({
						...selected,
						...guards,
						mutation,
						lookup: "prototype"
					});
					visit(context, property.value, selected, guards);
				}
				return;
			}
			if (t.isArrayPattern(pattern)) {
				if (source !== undefined && source.restStartIndex === undefined) add(sources, source, mutation, guards);
				const selectedGuards = {
					...guards,
					iterationSources: [...guards.iterationSources ?? [], ...source === undefined ? [] : [source]]
				};
				pattern.elements.forEach((element, index) => {
					if (element === null) return;
					if (t.isRestElement(element)) visit(context, element.argument, source === undefined ? undefined : {
						node: source.node,
						projection: source.projection,
						restStartIndex: (source.restStartIndex ?? 0) + index
					}, selectedGuards);
					else visit(context, element, project(source, index), selectedGuards);
				});
				return;
			}
			if (t.isRestElement(pattern)) visit(context, pattern.argument, undefined, guards);
		};
		emptySourceFacts = {
			iterations: [],
			propertyReads: []
		};
		sourceFacts = new WeakMap();
		semanticSourceFacts = (node, parent) => {
			if (!(t.isVariableDeclarator(node) || t.isAssignmentExpression(node) || t.isForOfStatement(node) || t.isSpreadElement(node) || t.isYieldExpression(node) || t.isFunction(node))) return emptySourceFacts;
			const cached = sourceFacts.get(node);
			if (cached?.parent === parent) return cached.facts;
			const sources = [];
			const propertyReads = [];
			const context = {
				sources,
				propertyReads,
				mutation: node
			};
			if (t.isVariableDeclarator(node) && node.init != null) visit(context, node.id, {
				node: node.init,
				projection: []
			});
			else if (t.isAssignmentExpression(node) && [
				"=",
				"||=",
				"&&=",
				"??="
			].includes(node.operator)) visit(context, node.left, {
				node: node.right,
				projection: []
			});
			else if (t.isForOfStatement(node)) {
				add(sources, {
					node: node.right,
					projection: []
				}, node, {});
				const source = {
					node: node.right,
					projection: [null]
				};
				if (t.isVariableDeclaration(node.left)) {
					for (const declaration of node.left.declarations) visit(context, declaration.id, source);
				} else visit(context, node.left, source);
			} else if (t.isSpreadElement(node)) {
				if (t.isArrayExpression(parent)) add(sources, {
					node: node.argument,
					projection: []
				}, node, {});
				else if (t.isObjectExpression(parent)) propertyReads.push({
					node: node.argument,
					projection: [{ excludedKeys: [] }],
					mutation: node,
					lookup: "own"
				});
			} else if (t.isYieldExpression(node) && node.delegate && node.argument != null) add(sources, {
				node: node.argument,
				projection: []
			}, node, {});
			else if (t.isFunction(node)) for (const parameter of runtimeFunctionParameters(node)) visit(context, parameter, undefined);
			const facts = {
				iterations: sources,
				propertyReads
			};
			sourceFacts.set(node, {
				parent,
				facts
			});
			return facts;
		};
		semanticIterationSources = (node, parent) => semanticSourceFacts(node, parent).iterations;
		semanticPropertyReadSources = (node, parent) => semanticSourceFacts(node, parent).propertyReads;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticAliasSelections.js
var semanticAliasSelectionChoices, selection, selectionCovers, pathCovers, joinSelections, SemanticAliasSelections;
function init_javascriptSemanticAliasSelections() {
	return (init_javascriptSemanticAliasSelections = __esmMin((() => {
		init_javascriptSemanticResourceLimits();
		semanticAliasSelectionChoices = (key) => key !== null && typeof key === "object" && "alternatives" in key ? key.alternatives : [key];
		selection = (choices) => {
			if (choices.includes(null)) return null;
			const alternatives = [...new Map(choices.map((choice) => [JSON.stringify(choice), choice]))].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0).map(([, choice]) => choice);
			return alternatives.length === 1 ? alternatives[0] : { alternatives };
		};
		selectionCovers = (prior, next) => {
			if (prior === null) return true;
			const choices = new Set(semanticAliasSelectionChoices(prior).map((key) => JSON.stringify(key)));
			return semanticAliasSelectionChoices(next).every((key) => choices.has(JSON.stringify(key)));
		};
		pathCovers = (prior, next) => prior.every((key, index) => next[index] !== undefined && selectionCovers(key, next[index]));
		joinSelections = (prior, next) => {
			let changed = -1;
			for (let index = 0; index < prior.length; index++) {
				if (JSON.stringify(prior[index]) === JSON.stringify(next[index])) continue;
				if (changed !== -1) return undefined;
				changed = index;
			}
			return prior.map((key, index) => index === changed ? selection([...semanticAliasSelectionChoices(key), ...semanticAliasSelectionChoices(next[index])]) : key);
		};
		SemanticAliasSelections = class {
			onLimit;
			#paths = new WeakMap();
			#calls = 0;
			#limited = false;
			constructor(onLimit) {
				this.onLimit = onLimit;
			}
			get limited() {
				return this.#limited;
			}
			normalize(node, next) {
				if (this.#limited) return next.map(() => null);
				const existing = this.#paths.get(node);
				const byDepth = existing ?? new Map();
				const paths = [...byDepth.get(next.length) ?? []];
				let candidate = next.map((key) => selection(semanticAliasSelectionChoices(key)));
				const covered = paths.find((prior) => pathCovers(prior, candidate));
				if (covered !== undefined) return covered;
				if (existing !== undefined && ++this.#calls > 512) {
					this.#limited = true;
					this.#paths = new WeakMap();
					this.onLimit();
					return next.map(() => null);
				}
				for (let index = 0; index < paths.length;) {
					const prior = paths[index];
					if (pathCovers(prior, candidate)) return prior;
					const joined = pathCovers(candidate, prior) ? candidate : joinSelections(prior, candidate);
					if (joined === undefined) {
						index++;
						continue;
					}
					candidate = [...joined];
					paths.splice(index, 1);
					index = 0;
				}
				paths.push(candidate);
				byDepth.set(candidate.length, paths);
				this.#paths.set(node, byDepth);
				return candidate;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticProjectedSources.js
function semanticProjectedSourceFactsAtRead(...arguments_) {
	return projectedSourceFactsAtRead(...arguments_);
}
var semanticNormalizeCapturedSelections, semanticShiftCapturedSelections, semanticCapturedSelectionsAfterPropertyRead, hasFreshProjectedReceiver, semanticProjectedSourcesAtRead, semanticProjectedSourceEligibilityAtRead, projectedSourceFactsAtRead;
function init_javascriptSemanticProjectedSources() {
	return (init_javascriptSemanticProjectedSources = __esmMin((() => {
		init_javascriptSemanticPropertyPaths();
		init_javascriptAstValues();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticIterationSources();
		init_javascriptSemanticAliasSelections();
		semanticNormalizeCapturedSelections = (selections, pathLength) => {
			const byDepth = new Map();
			for (const capture of selections ?? []) if (capture.depth > 0 && (pathLength === undefined || capture.depth <= pathLength)) byDepth.set(capture.depth, capture);
			const normalized = [...byDepth.values()].sort((left, right) => left.depth - right.depth);
			return normalized.length ? normalized : undefined;
		};
		semanticShiftCapturedSelections = (selections, delta) => {
			const shifted = selections?.flatMap((selection) => selection.depth + delta > 0 ? [{
				...selection,
				depth: selection.depth + delta
			}] : []);
			return semanticNormalizeCapturedSelections(shifted);
		};
		semanticCapturedSelectionsAfterPropertyRead = (selections, source) => [...semanticShiftCapturedSelections(selections, source.path.length - 1) ?? [], ...source.capturedSelectionAt === undefined ? [] : [{
			at: source.capturedSelectionAt,
			depth: source.path.length,
			...source.ownEnumerable ? { ownEnumerable: true } : {}
		}]];
		hasFreshProjectedReceiver = (root, path, state) => {
			const pending = [{
				node: root,
				path
			}];
			const examined = new WeakMap();
			let selections = 0;
			while (pending.length > 0) {
				const current = pending.pop();
				const node = unwrapJavaScriptExpression(current.node).node;
				const key = JSON.stringify(current.path);
				const paths = examined.get(node) ?? new Set();
				if (paths.has(key)) return false;
				paths.add(key);
				examined.set(node, paths);
				if (++selections > 512) {
					state.valueResourceLimits.add("alias-selections");
					return false;
				}
				if (current.path.length === 0) {
					if (!t.isObjectExpression(node) && !t.isArrayExpression(node) && !t.isFunction(node) && !t.isClassExpression(node)) return false;
					continue;
				}
				const [selected, ...remaining] = current.path;
				const sources = t.isObjectExpression(node) ? semanticObjectPropertyReferences(node, [selected], state) : t.isArrayExpression(node) ? semanticArrayPropertyReferences(node, [selected]) : [];
				if (sources.length === 0) return false;
				if (selections + pending.length + sources.length > 512) {
					state.valueResourceLimits.add("alias-selections");
					return false;
				}
				pending.push(...sources.map((source) => ({
					node: source.node,
					path: [...source.path, ...remaining]
				})));
			}
			return true;
		};
		semanticProjectedSourcesAtRead = (...arguments_) => semanticProjectedSourceFactsAtRead(...arguments_)?.sources;
		semanticProjectedSourceEligibilityAtRead = (binding, reference, path, state, memberReadAt = reference, capturedSelections = []) => projectedSourceFactsAtRead(binding, reference, path, state, false, memberReadAt, capturedSelections, true)?.sources;
		projectedSourceFactsAtRead = (binding, reference, path, state, includeUnknown, memberReadAt = reference, capturedSelections = [], retainEligibility = false) => {
			const read = semanticBindingAtRead(binding, reference, state.parentsByNode);
			const captured = [...read.binding.initializers, ...read.binding.referenceInitializers];
			const normalizedCaptures = semanticNormalizeCapturedSelections(capturedSelections, path.length);
			const captureForDepth = (depth) => normalizedCaptures?.find((capture) => capture.depth >= depth)?.at;
			const selectedAt = (depth) => captureForDepth(depth) ?? memberReadAt;
			const samePrefix = (prefix, effect) => prefix.path.length < effect.path.length && prefix.path.every((key, index) => key !== null && typeof key !== "object" && effect.path[index] !== null && typeof effect.path[index] !== "object" && String(key) === String(effect.path[index]));
			const prefixReplacements = normalizedCaptures === undefined ? [] : binding.memberWrites.filter((replacement) => replacement.receiverIdentity === "definite" && t.isAssignmentExpression(replacement.node, { operator: "=" }) && replacement.path.length < path.length);
			const targetsReplacedPrefix = (effect) => capturedSelections.length > 0 && prefixReplacements.some((replacement) => {
				const capture = captureForDepth(replacement.path.length);
				const receiverAt = effect.receiverAt ?? effect.node;
				return capture !== undefined && receiverAt !== undefined && samePrefix(replacement, effect) && semanticTopLevelEffectFollowsCapture(capture, replacement.node, state.parentsByNode) && semanticDefiniteEffectPrecedesReference(replacement.node, receiverAt, state.parentsByNode) && hasFreshProjectedReceiver(replacement.node.right, effect.path.slice(replacement.path.length, -1), state);
			});
			const matches = (effect) => (effect.receiverInitializers === undefined || effect.receiverInitializers.length === 0 || captured.length === 0 || effect.receiverInitializers.some((receiver) => captured.some((source) => source.node === receiver.node && JSON.stringify(source.projection) === JSON.stringify(receiver.projection)))) && path.length > 0 && effect.path.length <= path.length && effect.path.every((key, index) => {
				const selected = path[index];
				return selected !== undefined && semanticAliasSelectionChoices(selected).some((choice) => choice === null || typeof choice === "object" || semanticPropertyPathKeyMatches(key, String(choice)));
			}) && semanticEffectTiming(selectedAt(effect.path.length), effect.node, state) !== "after" && !targetsReplacedPrefix(effect);
			const writes = binding.memberWrites.filter(matches);
			let replacement;
			for (const effect of writes) {
				if (effect.receiverIdentity === "definite" && t.isAssignmentExpression(effect.node, { operator: "=" }) && effect.path.every((key, index) => key !== null && typeof key !== "object" && path[index] !== null && typeof path[index] !== "object" && String(key) === String(path[index])) && semanticDefiniteEffectPrecedesReference(effect.node, selectedAt(effect.path.length), state.parentsByNode) && (replacement === undefined || semanticDefiniteEffectPrecedesReference(replacement.node, effect.node, state.parentsByNode) || replacement.node === effect.node && (replacement.assignedSources?.[0]?.target?.start ?? -1) < (effect.assignedSources?.[0]?.target?.start ?? -1))) replacement = effect;
			}
			const superseded = (effect) => replacement !== undefined && effect.node !== undefined && effect !== replacement && (semanticEffectTiming(replacement.node, effect.node, state) === "before" || effect.node === replacement.node && (effect.assignedSources?.[0]?.target?.start ?? -1) < (replacement.assignedSources?.[0]?.target?.start ?? -1));
			if (includeUnknown && binding.escapedPaths.some((effect) => matches(effect) && !superseded(effect))) return undefined;
			const sources = [];
			const sourceKeys = new WeakMap();
			const captureIds = new WeakMap();
			let nextCaptureId = 0;
			const appendSource = (source) => {
				const captures = semanticNormalizeCapturedSelections(source.capturedSelections)?.map(({ at, depth, ownEnumerable }) => {
					let id = captureIds.get(at);
					if (id === undefined) {
						id = nextCaptureId++;
						captureIds.set(at, id);
					}
					return [
						id,
						depth,
						ownEnumerable
					];
				});
				const key = JSON.stringify([source.path, captures]);
				const keys = sourceKeys.get(source.node) ?? new Set();
				if (keys.has(key)) return;
				keys.add(key);
				sourceKeys.set(source.node, keys);
				sources.push(source);
			};
			for (const effect of writes) {
				if (!retainEligibility && superseded(effect)) continue;
				if (!t.isAssignmentExpression(effect.node) || ![
					"=",
					"||=",
					"&&=",
					"??="
				].includes(effect.node.operator)) {
					if (includeUnknown) return undefined;
					continue;
				}
				if (effect.assignedSources === undefined) {
					if (includeUnknown) return undefined;
					continue;
				}
				const remaining = path.slice(effect.path.length);
				for (const source of effect.assignedSources) {
					if (semanticReferenceIterationUnknown(source, state)) return undefined;
					if (semanticReferenceSourcesInactive(source, state)) continue;
					const [key, ...suffix] = remaining;
					for (const choice of key === undefined ? [undefined] : semanticAliasSelectionChoices(key)) {
						const selection = semanticStoredSourceSelection(source, choice === undefined ? [] : [choice]);
						if (selection !== null) appendSource({
							node: source.node,
							path: [...selection.projection, ...suffix],
							...selection.capturedSelectionDepth === undefined ? {} : { capturedSelections: [{
								at: source.node,
								depth: selection.capturedSelectionDepth,
								...selection.ownEnumerable ? { ownEnumerable: true } : {}
							}] }
						});
					}
				}
			}
			const storedSources = [...sources];
			if (!retainEligibility && replacement !== undefined) return {
				sources,
				storedSources,
				retainsOrigin: false
			};
			for (const initializer of read.binding.initializers) {
				if (semanticReferenceIterationUnknown(initializer, state)) return undefined;
				if (semanticReferenceSourcesInactive(initializer, state)) continue;
				appendSource({
					node: initializer.node,
					path: [...initializer.projection, ...path]
				});
			}
			for (const initializer of read.binding.referenceInitializers) {
				if (semanticReferenceIterationUnknown(initializer, state)) return undefined;
				if (semanticReferenceSourcesInactive(initializer, state)) continue;
				const [key, ...suffix] = path;
				for (const choice of key === undefined ? [undefined] : semanticAliasSelectionChoices(key)) {
					const projection = semanticCopiedReferencePath(initializer, choice === undefined ? [] : [choice], "identity");
					if (projection !== null) appendSource({
						node: initializer.node,
						path: [...projection, ...suffix],
						capturedSelections: initializer.copyProjectionOffset === undefined ? [] : [{
							at: initializer.node,
							depth: projection.length + suffix.length - path.length + 1,
							...initializer.copyKind === "object-rest" ? { ownEnumerable: true } : {}
						}]
					});
				}
			}
			return {
				sources,
				storedSources,
				retainsOrigin: true
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBuiltinResourceMethods.js
var BUILTIN_RESOURCE_METHODS, BUILTIN_RESOURCE_RELEASE_METHODS, BUILTIN_RESOURCE_SPECIFIERS;
function init_javascriptBuiltinResourceMethods() {
	return (init_javascriptBuiltinResourceMethods = __esmMin((() => {
		BUILTIN_RESOURCE_METHODS = {
			fs: [
				"open",
				"openSync",
				"createReadStream",
				"createWriteStream"
			],
			"fs/promises": ["open"],
			net: ["connect", "createConnection"],
			tls: ["connect"]
		};
		BUILTIN_RESOURCE_RELEASE_METHODS = {
			"fs:open": [],
			"fs:openSync": [],
			"fs:createReadStream": ["close", "destroy"],
			"fs:createWriteStream": [
				"close",
				"destroy",
				"end"
			],
			"fs/promises:open": ["close"],
			"net:connect": ["destroy", "end"],
			"net:createConnection": ["destroy", "end"],
			"tls:connect": ["destroy", "end"]
		};
		BUILTIN_RESOURCE_SPECIFIERS = Object.keys(BUILTIN_RESOURCE_METHODS);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticValueTypes.js
var javaScriptSemanticResourceLimitSchema;
function init_javascriptSemanticValueTypes() {
	return (init_javascriptSemanticValueTypes = __esmMin((() => {
		javaScriptSemanticResourceLimitSchema = z.enum([
			"primitive-candidates",
			"primitive-bytes",
			"expression-depth",
			"getter-expansion",
			"alias-selections"
		]);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptStaticCoverage.js
var javaScriptStaticCoverageSchema, javaScriptStaticParseStatus, unexaminedJavaScriptStaticCoverage;
function init_javascriptStaticCoverage() {
	return (init_javascriptStaticCoverage = __esmMin((() => {
		init_javascriptSemanticValueTypes();
		javaScriptStaticCoverageSchema = z.strictObject({
			syntax: z.discriminatedUnion("status", [
				z.strictObject({
					status: z.literal("complete"),
					error_count: z.literal(0)
				}),
				z.strictObject({
					status: z.literal("recovered"),
					error_count: z.int().positive()
				}),
				z.strictObject({
					status: z.literal("failed"),
					error_count: z.null()
				}),
				z.strictObject({
					status: z.literal("not-examined"),
					error_count: z.null()
				})
			]),
			semantics: z.strictObject({
				unknown_findings: z.int().nonnegative().nullable(),
				uncertainty: z.array(z.enum([
					"dynamic-findings",
					"returned-reference-widening",
					"type-only-module-side-effect"
				]))
			}),
			examination: z.strictObject({
				status: z.enum([
					"complete",
					"limited",
					"not-examined"
				]),
				semantic_resource_limits: z.array(javaScriptSemanticResourceLimitSchema),
				electron_call_paths_limited: z.boolean()
			}),
			applicability: z.strictObject({ electron: z.enum(["observed", "unknown"]) }),
			unexamined_reason: z.string().min(1).exactOptional()
		});
		javaScriptStaticParseStatus = (coverage) => coverage.syntax.status === "failed" || coverage.syntax.status === "not-examined" ? "failed" : coverage.syntax.status === "recovered" || (coverage.semantics.unknown_findings ?? 0) > 0 || coverage.examination.semantic_resource_limits.includes("alias-selections") ? "partial" : "complete";
		unexaminedJavaScriptStaticCoverage = (reason) => ({
			syntax: {
				status: "not-examined",
				error_count: null
			},
			semantics: {
				unknown_findings: null,
				uncertainty: []
			},
			examination: {
				status: "not-examined",
				semantic_resource_limits: [],
				electron_call_paths_limited: false
			},
			applicability: { electron: "unknown" },
			unexamined_reason: reason
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptStaticAnalysisHelpers.js
var failedJavaScriptStaticAnalysis, argumentNode, chunkRuntime, findChunkRuntime, moduleFactory, modulePropertyName, staticArrayValues, staticPathResolutionContext, staticPath, staticPathFact, staticFileExpressionPath, staticConcatenation, staticCallPath, staticFileUrlPathFact, staticSourceRelativeUrlPath, staticResolvedPath, isFilesystemPathExpression, isDirectoryPath, isImportMetaUrl, isFileIdentity, XHR_METHODS, isRequestUrlOrPathLiteral, isRequestUrlReference, WINDOW_OPEN_CALL, FS_OPEN_FLAGS, BROWSING_CONTEXT_KEYWORDS, xhrOpenUrl, KEYED_COLLECTION_CONSTRUCTORS, isKeyedCollectionReceiver, endpointArgument, storageKind, calleeName, memberPropertyName, stringValue, argumentValue, prefixedArgument, sourceSlice, range$1, rangeForOffsets, sourceRangesEqual, pointForOffset, detectVendors, registrationKey, sha256Text, STATIC_ROUTE_CALL_NAMES, vendorPatterns;
function init_javascriptStaticAnalysisHelpers() {
	return (init_javascriptStaticAnalysisHelpers = __esmMin((() => {
		init_javascriptAstValues();
		init_unicodeCodePointOrder();
		init_javascriptStaticCoverage();
		failedJavaScriptStaticAnalysis = () => ({
			parse_status: "failed",
			analysis_coverage: {
				...unexaminedJavaScriptStaticCoverage("JavaScript source could not be parsed."),
				syntax: {
					status: "failed",
					error_count: null
				}
			},
			parse_error_count: 1,
			visited_ast_nodes: 0,
			references: [],
			endpoints: [],
			storage: [],
			bundler_registrations: [],
			role_paths: [],
			source_map_urls: [],
			vendors: [],
			electron: {
				browser_windows: [],
				context_bridge_apis: [],
				ipc: [],
				sender_validations: [],
				utility_processes: [],
				native_addon_bindings: []
			},
			limitations: ["JavaScript source could not be parsed; absence of findings is not evidence of absence.", "JavaScript syntax was parsed as data and was never evaluated."]
		});
		argumentNode = (argument) => argument !== null && t.isNode(argument) ? argument : undefined;
		chunkRuntime = (call) => {
			if (!t.isMemberExpression(call.callee) && !t.isOptionalMemberExpression(call.callee)) return undefined;
			if (semanticStaticPropertyName(call.callee.property, call.callee.computed) !== "push") return undefined;
			return findChunkRuntime(call.callee.object);
		};
		findChunkRuntime = (node) => {
			const pending = [node];
			while (pending.length > 0) {
				const current = pending.pop();
				if (current === undefined) continue;
				if (t.isIdentifier(current) && /(?:webpack|rspack)Chunk/iu.test(current.name)) return current.name;
				if (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
					const property = semanticStaticPropertyName(current.property, current.computed);
					if (/(?:webpack|rspack)Chunk/iu.test(property)) return property;
					if (t.isNode(current.object)) pending.push(current.object);
					continue;
				}
				if (t.isAssignmentExpression(current)) {
					pending.push(current.right, current.left);
					continue;
				}
				if (t.isLogicalExpression(current) || t.isBinaryExpression(current)) {
					pending.push(current.right, current.left);
					continue;
				}
				const unwrapped = unwrapJavaScriptExpression(current).node;
				if (unwrapped !== current) pending.push(unwrapped);
			}
			return undefined;
		};
		moduleFactory = (property) => {
			if (t.isObjectMethod(property)) return property;
			if (t.isObjectProperty(property) && (t.isFunctionExpression(property.value) || t.isArrowFunctionExpression(property.value))) return property.value;
			return undefined;
		};
		modulePropertyName = (property) => {
			if (!t.isObjectMethod(property) && !t.isObjectProperty(property)) return `[unknown@${String(property.start ?? -1)}]`;
			const key = semanticStaticPropertyKey(property.key, property.computed);
			if (key !== null) return key;
			return property.computed ? `[computed@${String(property.start ?? -1)}]` : `[unknown@${String(property.start ?? -1)}]`;
		};
		staticArrayValues = (array) => {
			const staticValues = array.elements.flatMap((element) => {
				const value = argumentValue(element);
				return value === undefined ? [] : [value];
			});
			const values = [...new Set(staticValues)].sort(compareUnicodeCodePoints);
			return {
				values,
				unknown: array.elements.length - staticValues.length
			};
		};
		staticPathResolutionContext = (node, pathIntrinsics) => isFilesystemPathExpression(node, pathIntrinsics) ? "filesystem-expression" : "module-specifier";
		staticPath = (node, pathIntrinsics) => staticPathFact(node, pathIntrinsics)?.path;
		staticPathFact = (raw, pathIntrinsics) => {
			const node = unwrapJavaScriptExpression(raw).node;
			const value = stringValue(node);
			if (value !== undefined) return {
				path: value,
				base: "literal-path"
			};
			if (t.isBinaryExpression(node, { operator: "+" })) return staticConcatenation(node, pathIntrinsics);
			if (t.isCallExpression(node) || t.isNewExpression(node)) return staticCallPath(node, pathIntrinsics);
			return undefined;
		};
		staticFileExpressionPath = (node, pathIntrinsics) => {
			const fact = staticPathFact(node, pathIntrinsics);
			return fact === undefined || fact.base === "unknown" ? undefined : {
				path: fact.path,
				base: fact.base
			};
		};
		staticConcatenation = (node, pathIntrinsics) => {
			const operands = [];
			let current = node;
			while (t.isBinaryExpression(current, { operator: "+" })) {
				operands.push(current.right);
				current = unwrapJavaScriptExpression(current.left).node;
			}
			const anchored = isDirectoryPath(current, pathIntrinsics);
			if (!anchored) operands.push(current);
			let text = "";
			let literal = true;
			for (const operand of operands.reverse()) {
				const value = staticPathFact(operand, pathIntrinsics);
				if (value === undefined) return undefined;
				text += value.path;
				literal &&= value.base === "literal-path";
			}
			if (!anchored) return {
				path: text,
				base: literal ? "literal-path" : "unknown"
			};
			return text.startsWith("/") ? {
				path: posix.join(".", text),
				base: literal ? "source-directory" : "unknown"
			} : undefined;
		};
		staticCallPath = (node, pathIntrinsics) => {
			if (t.isCallExpression(node) && pathIntrinsics?.(node.callee)) return staticResolvedPath(node, pathIntrinsics);
			if (t.isCallExpression(node) && pathIntrinsics?.(node.callee, "file-url-to-path")) return staticFileUrlPathFact(node, pathIntrinsics);
			if (!t.isCallExpression(node) || !pathIntrinsics?.(node.callee, "join")) return undefined;
			const parts = [];
			for (const argument of node.arguments) {
				if (isDirectoryPath(argumentNode(argument), pathIntrinsics)) {
					parts.push({
						path: ".",
						base: "source-directory"
					});
					continue;
				}
				const value = t.isNode(argument) ? staticPathFact(argument, pathIntrinsics) : undefined;
				if (value === undefined) return undefined;
				parts.push(value);
			}
			if (parts.length === 0) return undefined;
			const first = parts.findIndex(({ path }) => path !== "");
			const sourceAnchors = parts.flatMap(({ base }, index) => base === "source-directory" ? [index] : []);
			const base = parts.some(({ base }) => base === "unknown") ? "unknown" : sourceAnchors.length === 0 ? "literal-path" : sourceAnchors.length === 1 && sourceAnchors[0] === first ? "source-directory" : "unknown";
			return {
				path: posix.join(...parts.map(({ path }) => path)),
				base
			};
		};
		staticFileUrlPathFact = (node, pathIntrinsics) => {
			if (node.arguments.length !== 1) return undefined;
			const rawArgument = argumentNode(node.arguments[0]);
			if (rawArgument === undefined) return undefined;
			const argument = unwrapJavaScriptExpression(rawArgument).node;
			if (t.isNewExpression(argument) && pathIntrinsics?.(argument, "source-url")) {
				const resolved = staticSourceRelativeUrlPath(argument);
				return resolved === undefined ? undefined : {
					path: resolved.path,
					base: "source-directory"
				};
			}
			const value = staticPath(argument, pathIntrinsics);
			const rawPath = value?.split(/[?#]/u, 1)[0] ?? "";
			if (value === undefined || !/^file:/iu.test(value) || value !== value.trim() || value.includes("\\") || [...value].some((character) => character.charCodeAt(0) < 32) || /%(?:2f|5c)/iu.test(rawPath)) return undefined;
			try {
				const url = new URL(value);
				if (url.protocol !== "file:") return undefined;
				const path = fileURLToPath(url, { windows: false });
				return /^\/[a-z]:/iu.test(path) ? undefined : {
					path,
					base: "literal-path"
				};
			} catch (cause) {
				void cause;
				return undefined;
			}
		};
		staticSourceRelativeUrlPath = (node) => {
			const value = stringValue(node.arguments[0]);
			if (value === undefined || (value.split(/[?#]/u, 1)[0] ?? "") === "" || value !== value.trim() || value.includes("\\") || [...value].some((character) => character.charCodeAt(0) < 32) || /^[a-z][a-z0-9+.-]*:/iu.test(value) || value.startsWith("//") || /%(?:2e|2f|5c)/iu.test(value.split(/[?#]/u, 1)[0] ?? "")) return undefined;
			const directory = `/${"source/".repeat(value.split("/").length + 1)}`;
			try {
				const resolved = new URL(value, `file://${directory}entry.js`);
				const path = fileURLToPath(resolved, { windows: false });
				if (value.startsWith("/")) return {
					path,
					directory: resolved.pathname.endsWith("/")
				};
				const relative = posix.relative(directory, path) || ".";
				return {
					path: value.startsWith("./") && relative !== "." && !relative.startsWith("../") ? `./${relative}` : relative,
					directory: resolved.pathname.endsWith("/")
				};
			} catch (cause) {
				void cause;
				return undefined;
			}
		};
		staticResolvedPath = (node, pathIntrinsics) => {
			const parts = [];
			let base;
			for (let index = node.arguments.length - 1; index >= 0; index -= 1) {
				const argument = node.arguments[index];
				if (isDirectoryPath(argumentNode(argument), pathIntrinsics)) {
					base = "source-directory";
					break;
				}
				const value = t.isNode(argument) ? staticPathFact(argument, pathIntrinsics) : undefined;
				if (value === undefined || value.base === "unknown") return undefined;
				parts.push(value.path);
				if (value.base === "source-directory" || posix.isAbsolute(value.path)) {
					base = value.base;
					break;
				}
			}
			if (base === undefined) return undefined;
			const path = posix.join(...parts.reverse());
			return {
				path: path === "/" ? path : path.replace(/\/$/u, ""),
				base
			};
		};
		isFilesystemPathExpression = (node, pathIntrinsics) => {
			node = unwrapJavaScriptExpression(node).node;
			const value = stringValue(node);
			if (value !== undefined) return value.startsWith("/");
			if (isFileIdentity(node) || isDirectoryPath(node, pathIntrinsics)) return true;
			if (t.isBinaryExpression(node, { operator: "+" })) return isFilesystemPathExpression(node.left, pathIntrinsics) || isFilesystemPathExpression(node.right, pathIntrinsics);
			if (t.isCallExpression(node) || t.isNewExpression(node)) {
				if (!t.isCallExpression(node)) return false;
				const native = pathIntrinsics?.(node.callee) || pathIntrinsics?.(node.callee, "join") || pathIntrinsics?.(node.callee, "file-url-to-path");
				return native === true && staticCallPath(node, pathIntrinsics) !== undefined;
			}
			return false;
		};
		isDirectoryPath = (node, pathIntrinsics) => {
			if (node !== undefined) node = unwrapJavaScriptExpression(node).node;
			return node !== undefined && pathIntrinsics?.(node, "source-directory") === true;
		};
		isImportMetaUrl = (node) => {
			if (node === undefined) return false;
			const expression = unwrapJavaScriptExpression(node).node;
			if (!t.isMemberExpression(expression)) return false;
			const object = unwrapJavaScriptExpression(expression.object).node;
			return t.isMetaProperty(object) && object.meta.name === "import" && object.property.name === "meta" && semanticStaticPropertyName(expression.property, expression.computed) === "url";
		};
		isFileIdentity = (node) => {
			if (node !== undefined) node = unwrapJavaScriptExpression(node).node;
			if (t.isIdentifier(node, { name: "__filename" }) || isImportMetaUrl(node)) return true;
			if (!t.isCallExpression(node)) return false;
			const name = calleeName(node.callee);
			return (name === "fileURLToPath" || name.endsWith(".fileURLToPath")) && isFileIdentity(argumentNode(node.arguments[0]));
		};
		XHR_METHODS = new Set([
			"CONNECT",
			"DELETE",
			"GET",
			"HEAD",
			"OPTIONS",
			"PATCH",
			"POST",
			"PUT",
			"TRACE"
		]);
		isRequestUrlOrPathLiteral = (value) => /^(?:https?|wss?):\/\//iu.test(value) || value.startsWith("/") || value.startsWith("./") || value.startsWith("../");
		isRequestUrlReference = (value) => {
			if (isRequestUrlOrPathLiteral(value) || value.startsWith("?") || value.startsWith("#")) return true;
			if (!/^(?:https?|wss?):/iu.test(value)) return false;
			return URL.parse(value) !== null;
		};
		WINDOW_OPEN_CALL = /(?:^|\.)(?:window|self|globalThis|top|parent|opener|frames|document)\.open$/u;
		FS_OPEN_FLAGS = new Set([
			"a",
			"a+",
			"as",
			"as+",
			"ax",
			"ax+",
			"r",
			"r+",
			"rs",
			"rs+",
			"sa",
			"sa+",
			"sr",
			"sr+",
			"w",
			"w+",
			"wx",
			"wx+",
			"xa",
			"xa+",
			"xw",
			"xw+"
		]);
		BROWSING_CONTEXT_KEYWORDS = new Set([
			"_blank",
			"_parent",
			"_self",
			"_top"
		]);
		xhrOpenUrl = (name, methodNode, urlNode, receiverFact) => {
			const url = stringValue(urlNode);
			if (url === undefined) return undefined;
			if (receiverFact === "window") return undefined;
			const method = stringValue(methodNode);
			const storage = receiverFact === "local-indexed-db" || receiverFact === "local-cache-storage" || receiverFact === "indexed-db" || receiverFact === "cache-storage" || storageKind(name) !== undefined;
			if (method === undefined) return storage || receiverFact === undefined && WINDOW_OPEN_CALL.test(name) || FS_OPEN_FLAGS.has(url) || BROWSING_CONTEXT_KEYWORDS.has(url.toLowerCase()) ? undefined : url;
			return XHR_METHODS.has(method.toUpperCase()) || (!storage || receiverFact === "local-indexed-db" || receiverFact === "local-cache-storage") && /^[A-Z][A-Z-]*$/u.test(method) ? url : undefined;
		};
		KEYED_COLLECTION_CONSTRUCTORS = new Set([
			"FormData",
			"Headers",
			"Map",
			"Set",
			"URLSearchParams",
			"WeakMap",
			"WeakSet"
		]);
		isKeyedCollectionReceiver = (callee) => {
			callee = unwrapJavaScriptExpression(callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return false;
			const receiver = unwrapJavaScriptExpression(callee.object).node;
			if (t.isNewExpression(receiver)) {
				const constructor = unwrapJavaScriptExpression(receiver.callee).node;
				return t.isIdentifier(constructor) && KEYED_COLLECTION_CONSTRUCTORS.has(constructor.name);
			}
			if (!t.isMemberExpression(receiver) && !t.isOptionalMemberExpression(receiver)) return false;
			const property = semanticStaticPropertyName(receiver.property, receiver.computed);
			return property === "headers" || property === "headersList" || property === "searchParams";
		};
		endpointArgument = (name, args, callee, receiverFact) => {
			const candidate = (value) => value === undefined ? undefined : {
				kind: "candidate",
				value
			};
			if (receiverFact === "window") return undefined;
			if (name === "fetch" || name.endsWith(".fetch") || name === "WebSocket" || name === "EventSource" || name.endsWith(".EventSource")) return candidate(stringValue(args[0]));
			if (name.endsWith(".open")) {
				const value = xhrOpenUrl(name, args[0], args[1], receiverFact);
				if (value === undefined) return undefined;
				return {
					kind: "candidate",
					value
				};
			}
			const method = [
				"get",
				"post",
				"put",
				"patch",
				"delete",
				"request"
			].find((candidate) => name === candidate || name.endsWith(`.${candidate}`));
			if (method !== undefined) {
				const value = stringValue(args[0]);
				if (value === undefined) return undefined;
				if ((method === "get" || method === "delete") && !isRequestUrlOrPathLiteral(value) && (isKeyedCollectionReceiver(callee) || method === "get" && (receiverFact === "configuration" || receiverFact === "extension-state"))) return undefined;
				return {
					kind: "candidate",
					value
				};
			}
			if (name === "sendBeacon" || name.endsWith(".sendBeacon")) return candidate(stringValue(args[0]));
			if (name === "loadURL" || name.endsWith(".loadURL")) {
				const value = stringValue(args[0]);
				return value === undefined ? undefined : {
					kind: "candidate",
					value
				};
			}
			return undefined;
		};
		storageKind = (name) => {
			if (name.includes("localStorage.")) return "local-storage";
			if (name.includes("sessionStorage.")) return "session-storage";
			if (name.endsWith("indexedDB.open")) return "indexed-db";
			if (name.endsWith("caches.open")) return "cache-storage";
			return undefined;
		};
		calleeName = (node) => {
			node = unwrapJavaScriptExpression(node).node;
			const segments = [];
			while (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
				segments.push(memberPropertyName(node));
				if (!t.isNode(node.object)) break;
				node = unwrapJavaScriptExpression(node.object).node;
			}
			const base = t.isIdentifier(node) ? node.name : "";
			segments.push(base);
			segments.reverse();
			const first = segments.findIndex((segment) => segment !== "");
			return first === -1 ? "" : segments.slice(first).join(".");
		};
		memberPropertyName = (node) => semanticStaticPropertyKey(node.property, node.computed) ?? (node.computed ? `[computed@${String(node.property.start ?? -1)}]` : "");
		stringValue = (node) => {
			if (node === null || node === undefined) return undefined;
			const literal = readExactJavaScriptLiteral(node);
			return literal.found && typeof literal.value === "string" ? literal.value : undefined;
		};
		argumentValue = (node) => t.isNumericLiteral(node) ? String(node.value) : stringValue(node);
		prefixedArgument = (prefix, node) => {
			const value = argumentValue(node);
			return value === undefined ? undefined : `${prefix}${value}`;
		};
		sourceSlice = (source, node) => typeof node.start !== "number" || typeof node.end !== "number" ? "" : source.slice(node.start, node.end);
		range$1 = (node) => ({
			start: {
				line: node.loc?.start.line ?? 1,
				column: node.loc?.start.column ?? 0
			},
			end: {
				line: node.loc?.end.line ?? node.loc?.start.line ?? 1,
				column: node.loc?.end.column ?? node.loc?.start.column ?? 0
			}
		});
		rangeForOffsets = (source, start, end) => ({
			start: pointForOffset(source, start),
			end: pointForOffset(source, end)
		});
		sourceRangesEqual = (left, right) => left !== null && left.start.line === right.start.line && left.start.column === right.start.column && left.end.line === right.end.line && left.end.column === right.end.column;
		pointForOffset = (source, offset) => {
			const before = source.slice(0, offset);
			const lines = before.split(/\r\n|[\n\r\u2028\u2029]/u);
			return {
				line: lines.length,
				column: lines.at(-1)?.length ?? 0
			};
		};
		detectVendors = (source) => vendorPatterns.flatMap(({ name, patterns }) => patterns.some((pattern) => source.includes(pattern)) ? [name] : []);
		registrationKey = (registration) => compositeKey([
			registration.runtime,
			registration.chunk_keys,
			String(registration.unknown_chunk_keys),
			registration.runtime_require_name,
			registration.runtime_module_cache_status,
			registration.entry_module_keys,
			String(registration.unknown_entry_module_keys),
			registration.async_chunk_keys,
			String(registration.unknown_async_chunk_keys),
			registration.modules.map(({ module_key: key, source_sha256: digest }) => [key, digest])
		]);
		sha256Text = (value) => createHash("sha256").update(value).digest("hex");
		STATIC_ROUTE_CALL_NAMES = [
			"route",
			"addRoute",
			"useRoutes",
			"createBrowserRouter",
			"createHashRouter"
		];
		vendorPatterns = [
			{
				name: "webpack",
				patterns: ["__webpack_require__", "webpackChunk"]
			},
			{
				name: "Rspack",
				patterns: ["__webpack_require__.f", "rspackChunk"]
			},
			{
				name: "Vite",
				patterns: ["__vite__", "import.meta.hot"]
			},
			{
				name: "Rollup",
				patterns: ["ROLLUP_FILE_URL", "import.meta.ROLLUP"]
			},
			{
				name: "esbuild",
				patterns: ["__commonJS", "__esm"]
			},
			{
				name: "React",
				patterns: ["React.createElement", "react/jsx-runtime"]
			},
			{
				name: "Vue",
				patterns: ["__VUE__", "createApp("]
			},
			{
				name: "Next.js",
				patterns: ["__NEXT_DATA__", "/_next/"]
			},
			{
				name: "Angular",
				patterns: ["ɵɵdefineComponent"]
			},
			{
				name: "Svelte",
				patterns: ["svelte/internal"]
			}
		];
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptIntrinsicInvocation.js
var unknownArrayIteration, expandJavaScriptInvocationArguments, arrayArguments, invocationArguments, javaScriptGenericInvocationMethod, javaScriptSourceInvocationContext, resolveJavaScriptGenericInvocation, resolveJavaScriptIntrinsicInvocation;
function init_javascriptIntrinsicInvocation() {
	return (init_javascriptIntrinsicInvocation = __esmMin((() => {
		init_javascriptAstValues();
		unknownArrayIteration = () => false;
		expandJavaScriptInvocationArguments = (arguments_, nativeArrayIteration = unknownArrayIteration) => {
			const expanded = [];
			const pending = [...arguments_].reverse();
			while (pending.length > 0) {
				const argument = pending.pop();
				if (argument === undefined) break;
				const array = t.isSpreadElement(argument) ? unwrapJavaScriptExpression(argument.argument).node : undefined;
				if (t.isArrayExpression(array) && nativeArrayIteration(array) && array.elements.every((element) => t.isExpression(element) || t.isSpreadElement(element))) for (let index = array.elements.length - 1; index >= 0; index -= 1) {
					const element = array.elements[index];
					if (element !== null && element !== undefined) pending.push(element);
				}
				else expanded.push(argument);
			}
			return expanded;
		};
		arrayArguments = (node, nativeArrayIteration) => {
			const array = node === undefined ? undefined : unwrapJavaScriptExpression(node).node;
			if (!t.isArrayExpression(array) || array.elements.some((element) => element === null)) return undefined;
			const expanded = expandJavaScriptInvocationArguments(array.elements.filter((element) => element !== null), nativeArrayIteration);
			return expanded.every((element) => t.isExpression(element)) ? expanded.filter((element) => t.isExpression(element)) : undefined;
		};
		invocationArguments = (method, arguments_, nativeArrayIteration) => t.isSpreadElement(arguments_?.[0]) ? undefined : method === "apply" ? arrayArguments(arguments_?.[1], nativeArrayIteration) : arguments_?.slice(1);
		javaScriptGenericInvocationMethod = (callee) => {
			const expression = unwrapJavaScriptExpression(callee).node;
			const method = t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression) ? semanticStaticPropertyKey(expression.property, expression.computed) : undefined;
			return method === "call" || method === "apply" ? method : undefined;
		};
		javaScriptSourceInvocationContext = (node, nativeArrayIteration = unknownArrayIteration) => {
			const callee = unwrapJavaScriptExpression(node.callee).node;
			return {
				receiver: t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee) ? callee.object : undefined,
				arguments: expandJavaScriptInvocationArguments(node.arguments, nativeArrayIteration)
			};
		};
		resolveJavaScriptGenericInvocation = (method, context, nativeArrayIteration = unknownArrayIteration) => !t.isExpression(context.receiver) ? undefined : {
			callable: context.receiver,
			context: {
				receiver: context.arguments?.[0],
				...context.arguments === undefined || t.isSpreadElement(context.arguments[0]) ? { receiverUnknown: true } : {},
				arguments: invocationArguments(method, context.arguments, nativeArrayIteration)
			}
		};
		resolveJavaScriptIntrinsicInvocation = (node, intrinsicPath, boundIntrinsic, intrinsicReadChanged, nativeArrayIteration = unknownArrayIteration) => {
			const visited = new Set();
			let callee = node.callee;
			let arguments_ = expandJavaScriptInvocationArguments(node.arguments, nativeArrayIteration);
			let receiver;
			let explicitReceiver = false;
			for (;;) {
				callee = unwrapJavaScriptExpression(callee).node;
				if (t.isSequenceExpression(callee)) {
					const finalExpression = callee.expressions.at(-1);
					if (finalExpression === undefined) return undefined;
					explicitReceiver = true;
					callee = finalExpression;
					continue;
				}
				if (visited.has(callee)) return undefined;
				visited.add(callee);
				let path = intrinsicPath(callee);
				if (path !== undefined && intrinsicReadChanged(callee, path)) return {
					kind: "opaque",
					path,
					arguments: undefined
				};
				if (path === undefined) {
					if (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) {
						const method = semanticStaticPropertyKey(callee.property, callee.computed);
						if (method === "call" || method === "apply") {
							const bound = boundIntrinsic(callee.object);
							const callablePath = bound?.path ?? intrinsicPath(callee.object);
							if (callablePath !== undefined && intrinsicReadChanged(callee, [...callablePath, method])) return {
								kind: "opaque",
								path: callablePath,
								arguments: undefined
							};
							receiver = arguments_?.[0];
							explicitReceiver = true;
							callee = callee.object;
							arguments_ = invocationArguments(method, arguments_, nativeArrayIteration);
							continue;
						}
					}
					const bound = boundIntrinsic(callee);
					if (bound === undefined) return undefined;
					if (bound.kind === "opaque") return bound;
					path = bound.path;
					receiver = bound.receiver;
					explicitReceiver = true;
					arguments_ = bound.arguments === undefined ? undefined : [...bound.arguments, ...arguments_ ?? []];
				}
				const method = path.length > 3 ? path.at(-1) : undefined;
				if (method === "call" || method === "apply") {
					const callable = explicitReceiver ? receiver : t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee) ? callee.object : undefined;
					const selected = resolveJavaScriptGenericInvocation(method, {
						receiver: callable,
						arguments: arguments_
					}, nativeArrayIteration);
					if (selected === undefined) return {
						kind: "opaque",
						path,
						arguments: undefined
					};
					callee = selected.callable;
					receiver = selected.context.receiver;
					explicitReceiver = true;
					arguments_ = selected.context.arguments;
					continue;
				}
				if (path.join(".") === "intrinsic.Reflect.apply") {
					const callable = arguments_?.[0];
					if (!t.isExpression(callable)) return undefined;
					callee = callable;
					receiver = arguments_?.[1];
					explicitReceiver = true;
					arguments_ = arrayArguments(arguments_?.[2], nativeArrayIteration);
					continue;
				}
				return {
					kind: "known",
					path,
					arguments: arguments_,
					...receiver === undefined ? {} : { receiver }
				};
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticReturnedReferences.js
var createSemanticReturnedReferences, selectObjectTargets, objectTargetIndex;
function init_javascriptSemanticReturnedReferences() {
	return (init_javascriptSemanticReturnedReferences = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticCallableResults();
		init_javascriptIntrinsicInvocation();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticPropertyPaths();
		init_javascriptSemanticAliasSelections();
		init_javascriptSemanticState();
		createSemanticReturnedReferences = (state, consumption = "potential-reference") => {
			const results = new WeakMap();
			const objectTargets = new WeakMap();
			return (callee, invocation) => {
				const existing = results.get(callee);
				if (existing !== undefined && existing.invocation === invocation && existing.iterationUnknown === state.arrayIterationUnknown && existing.ambientWrites === state.ambientWriteEffects.length && existing.dependencies.every(({ binding, writes, escapes }) => binding.memberWrites.length === writes && binding.escapedPaths.length === escapes)) return existing.result;
				const dependencies = new Map();
				const functions = new Set();
				const work = [];
				const projectionDepths = new WeakMap();
				const expanded = new WeakMap();
				let additionalContexts = 0;
				let contextsWidened = false;
				const result = {
					references: [],
					callables: functions,
					precision: "exact"
				};
				const nativeArrayIteration = (array) => semanticKnownArrayIterationAt(array, state);
				const sourceInvocation = invocation === undefined ? undefined : javaScriptSourceInvocationContext(invocation, nativeArrayIteration);
				const sourceGenericInvocation = invocation !== undefined && javaScriptGenericInvocationMethod(invocation.callee) !== undefined;
				const inheritedInvocationChanged = (method) => {
					if (invocation === undefined) return false;
					const inheritedPath = [
						"global",
						"Function",
						"prototype",
						method
					];
					return state.ambientWriteEffects.some((effect) => effect.path.length <= inheritedPath.length && effect.path.every((key, index) => key === null || semanticPropertyPathKeyMatches(key, inheritedPath[index] ?? "")) && semanticEffectTiming(invocation, effect.node, state) !== "after");
				};
				const selections = new SemanticAliasSelections(() => {
					state.valueResourceLimits.add("alias-selections");
					result.precision = "widened";
				});
				const enqueue = (node, path, readAt, capturedSelections, invocationContext) => {
					const source = unwrapJavaScriptExpression(node).node;
					if (contextsWidened) {
						path = undefined;
						capturedSelections = undefined;
						invocationContext = undefined;
					}
					const invocationKey = () => invocationContext === undefined ? null : [
						invocationContext.receiver?.start,
						invocationContext.receiver?.end,
						invocationContext.receiverUnknown,
						invocationContext.arguments?.map((argument) => [argument.start, argument.end])
					];
					let readKey = JSON.stringify([
						readAt?.start ?? -1,
						readAt?.end ?? -1,
						invocationKey()
					]);
					const depths = projectionDepths.get(source) ?? new Map();
					projectionDepths.set(source, depths);
					if (!depths.has(readKey)) {
						depths.set(readKey, path?.length);
					} else {
						const previous = depths.get(readKey);
						if (previous === undefined || previous !== path?.length) {
							if (previous !== undefined) result.precision = "widened";
							depths.set(readKey, undefined);
							path = undefined;
						}
					}
					if (path !== undefined) path = selections.normalize(source, path);
					capturedSelections = path === undefined ? undefined : semanticNormalizeCapturedSelections(capturedSelections, path.length);
					const expansionKey = () => JSON.stringify([
						readKey,
						path ?? null,
						capturedSelections?.map(({ at, depth, ownEnumerable }) => [
							at.start,
							at.end,
							depth,
							ownEnumerable
						])
					]);
					let key = expansionKey();
					const paths = expanded.get(source) ?? new Set();
					if (paths.has(key)) return;
					if (!contextsWidened && (capturedSelections !== undefined || invocationContext !== undefined) && paths.size > 0 && ++additionalContexts > 512) {
						contextsWidened = true;
						state.valueResourceLimits.add("alias-selections");
						result.precision = "widened";
						if (sourceInvocation !== undefined) {
							if (sourceInvocation.receiver !== undefined) enqueue(sourceInvocation.receiver, undefined);
							for (const argument of sourceInvocation.arguments ?? []) if (t.isExpression(argument)) enqueue(argument, undefined);
							else if (t.isSpreadElement(argument)) enqueue(argument.argument, undefined);
						}
					}
					if (contextsWidened) {
						path = undefined;
						capturedSelections = undefined;
						invocationContext = undefined;
						readKey = JSON.stringify([
							readAt?.start ?? -1,
							readAt?.end ?? -1,
							null
						]);
						if (sourceGenericInvocation) result.unresolvedInvocation = true;
						depths.set(readKey, undefined);
						key = expansionKey();
						if (paths.has(key)) return;
					}
					paths.add(key);
					expanded.set(source, paths);
					work.push({
						node: source,
						path,
						...readAt === undefined ? {} : { readAt },
						...capturedSelections === undefined ? {} : { capturedSelections },
						...invocationContext === undefined ? {} : { invocation: invocationContext }
					});
				};
				enqueue(callee, [], undefined, undefined, sourceInvocation);
				while (work.length > 0) {
					const current = work.pop();
					if (current === undefined) break;
					const { node } = current;
					if (current.invocation !== undefined && current.path?.length === 0 && (t.isObjectExpression(node) || t.isArrayExpression(node))) continue;
					const pending = [];
					if (t.isIdentifier(node)) {
						const binding = resolveSemanticBindingState(state, node, node.name);
						if (binding === undefined) {
							if (sourceGenericInvocation && current.path?.length === 0) result.unresolvedInvocation = true;
							continue;
						}
						dependencies.set(binding, {
							writes: binding.memberWrites.length,
							escapes: binding.escapedPaths.length
						});
						if (current.path !== undefined) {
							if (sourceGenericInvocation && current.path.length > 0 && semanticProjectedSourcesAtRead(binding, node, current.path, state, true, invocation !== undefined && current.readAt === unwrapJavaScriptExpression(invocation.callee).node ? invocation : current.readAt ?? node, current.capturedSelections) === undefined) result.unresolvedInvocation = true;
							const selectedSources = semanticProjectedSourcesAtRead(binding, node, current.path, state, false, current.readAt ?? node, current.capturedSelections);
							if (selectedSources !== undefined) {
								for (const source of selectedSources) {
									const capturedSelections = [...semanticShiftCapturedSelections(current.capturedSelections, source.path.length - current.path.length) ?? [], ...source.capturedSelections ?? []];
									pending.push({
										...source,
										...current.path.length === 0 ? {} : { readAt: current.readAt ?? node },
										...capturedSelections.length === 0 ? {} : { capturedSelections }
									});
								}
								for (let index = pending.length - 1; index >= 0; index--) {
									const child = pending[index];
									if (child !== undefined) enqueue(child.node, child.path, child.readAt, child.capturedSelections, child.invocation ?? current.invocation);
								}
								continue;
							}
							result.precision = "widened";
							if (sourceGenericInvocation) result.unresolvedInvocation = true;
						}
						const selected = semanticBindingAtRead(binding, node, state.parentsByNode).binding;
						for (const initializer of [...selected.initializers, ...selected.referenceInitializers]) {
							if (semanticReferenceSourcesInactive(initializer, state)) continue;
							pending.push({
								node: initializer.node,
								path: current.path === undefined ? undefined : [...initializer.projection, ...current.path],
								...current.path?.length === 0 ? {} : { readAt: current.readAt ?? node },
								...current.capturedSelections === undefined ? {} : { capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, initializer.projection.length) }
							});
						}
						if (current.path === undefined) {
							for (const effect of binding.memberWrites) for (const source of effect.assignedSources ?? []) if (!semanticReferenceSourcesInactive(source, state)) pending.push({
								node: source.node,
								path: undefined
							});
						}
					} else if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
						const path = [];
						let receiver = node;
						while (t.isMemberExpression(receiver) || t.isOptionalMemberExpression(receiver)) {
							path.push(semanticStaticPropertyKey(receiver.property, receiver.computed));
							receiver = unwrapJavaScriptExpression(receiver.object).node;
						}
						pending.push({
							...current,
							node: receiver,
							readAt: current.readAt ?? node,
							...current.capturedSelections === undefined ? {} : { capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, path.length) },
							path: current.path === undefined ? undefined : [...path.reverse(), ...current.path]
						});
					} else if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) {
						pending.push({
							...current,
							node: t.isConditionalExpression(node) ? node.consequent : node.left
						}, {
							...current,
							node: t.isConditionalExpression(node) ? node.alternate : node.right
						});
					} else if (t.isSequenceExpression(node)) {
						const last = node.expressions.at(-1);
						if (last !== undefined) pending.push({
							...current,
							node: last
						});
					} else if (t.isFunction(node)) {
						if (current.path === undefined || current.path.length === 0) functions.add(node);
						else if (current.invocation !== undefined && current.path.every((key) => semanticAliasSelectionChoices(key).every((choice) => choice === "call" || choice === "apply"))) {
							const methods = semanticAliasSelectionChoices(current.path.at(-1)).filter((method) => method === "call" || method === "apply");
							for (const method of methods) {
								const selected = resolveJavaScriptGenericInvocation(method, current.invocation, nativeArrayIteration);
								if (selected !== undefined) pending.push({
									node: selected.callable,
									path: [],
									invocation: selected.context
								});
								else if (current.invocation.receiverUnknown) result.unresolvedInvocation = true;
								if (inheritedInvocationChanged(method)) result.unresolvedInvocation = true;
							}
						}
					} else if (t.isObjectExpression(node)) selectObjectTargets(node, current, pending, objectTargets);
					else if (t.isArrayExpression(node)) {
						const [key, ...path] = current.path ?? [];
						if (current.path !== undefined && key !== undefined) {
							for (const choice of semanticAliasSelectionChoices(key)) for (const source of semanticArrayPropertyReferences(node, [choice])) {
								let projection = source.path;
								if (source.capturedSelectionAt !== undefined && !semanticKnownArrayIteration(semanticSelectedReferenceSlot({
									node: source.node,
									projection: []
								}, state, source.capturedSelectionAt)?.value, state)) projection = [null, ...source.path.slice(1)];
								const selectedPath = [...projection, ...path];
								pending.push({
									...current,
									node: source.node,
									path: selectedPath,
									capturedSelections: [...semanticShiftCapturedSelections(current.capturedSelections, selectedPath.length - current.path.length) ?? [], ...source.capturedSelectionAt === undefined ? [] : [{
										at: source.capturedSelectionAt,
										depth: 1
									}]]
								});
							}
							for (let index = pending.length - 1; index >= 0; index--) {
								const child = pending[index];
								if (child !== undefined) enqueue(child.node, child.path, child.readAt, child.capturedSelections, child.invocation ?? current.invocation);
							}
							continue;
						}
						let uncertainOffset = false;
						node.elements.forEach((element, offset) => {
							if (element === null) return;
							if (t.isSpreadElement(element)) {
								uncertainOffset = true;
								pending.push({
									...current,
									node: element.argument,
									path: current.path === undefined ? undefined : [null, ...path],
									capturedSelections: [...current.capturedSelections ?? [], {
										at: element.argument,
										depth: 1
									}]
								});
							} else if (current.path === undefined || key === undefined || uncertainOffset || semanticAliasSelectionChoices(key).some((choice) => semanticPropertyPathKeyMatches(choice, String(offset)))) pending.push({
								...current,
								node: element,
								path: current.path === undefined ? undefined : path,
								capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, -1) ?? []
							});
						});
					} else if (t.isNewExpression(node)) pending.push({
						...current,
						node: node.callee
					});
					else if (t.isClass(node)) {
						const [key, ...path] = current.path ?? [];
						for (const member of node.body.body) {
							if (t.isClassMethod(member)) {
								if ((current.path === undefined || current.path.length === 0) && member.kind === "constructor" || current.path === undefined || key !== undefined && semanticAliasSelectionChoices(key).some((choice) => {
									const name = semanticStaticPropertyKey(member.key, member.computed);
									return name === null || semanticPropertyPathKeyMatches(choice, name);
								})) pending.push({
									...current,
									node: member,
									path: current.path === undefined ? undefined : path,
									capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, -1)
								});
							} else if (t.isClassProperty(member) && member.value !== null && member.value !== undefined && (key !== undefined || current.path === undefined) && (current.path === undefined || key !== undefined && semanticAliasSelectionChoices(key).some((choice) => {
								const name = semanticStaticPropertyKey(member.key, member.computed);
								return name === null || semanticPropertyPathKeyMatches(choice, name);
							}))) pending.push({
								...current,
								node: member.value,
								path: current.path === undefined ? undefined : path,
								capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, -1)
							});
						}
						if (node.superClass !== null && node.superClass !== undefined) pending.push({
							...current,
							node: node.superClass
						});
					}
					for (let index = pending.length - 1; index >= 0; index--) {
						const child = pending[index];
						if (child !== undefined) enqueue(child.node, child.path, child.readAt, child.capturedSelections, child.invocation ?? current.invocation);
					}
				}
				const output = [...functions].flatMap((callable) => {
					const resultKind = semanticCallableResultKind(callable);
					if (consumption !== "potential-reference" && (resultKind === "iterator" || resultKind === "async-iterator" || consumption === "direct-call" && resultKind === "promise")) return [];
					return semanticCallableResultExpressions(callable).flatMap(({ node, delegated, kind }) => node === null || consumption !== "potential-reference" && kind !== "return" ? [] : [{
						node,
						projection: delegated ? [null] : []
					}]);
				});
				result.references = output;
				results.set(callee, {
					result,
					invocation,
					iterationUnknown: state.arrayIterationUnknown,
					ambientWrites: state.ambientWriteEffects.length,
					dependencies: [...dependencies].map(([binding, counts]) => ({
						binding,
						...counts
					}))
				});
				if (result.precision === "widened") state.returnedReferenceWidenings.add(callee);
				return result;
			};
		};
		selectObjectTargets = (node, item, pending, indexes) => {
			const [key, ...path] = item.path ?? [];
			const childPath = item.path === undefined ? undefined : path;
			if (key !== null && typeof key === "object" && "alternatives" in key) {
				for (const choice of semanticAliasSelectionChoices(key)) selectObjectTargets(node, {
					...item,
					path: [choice, ...path]
				}, pending, indexes);
				return;
			}
			if (key !== null && key !== undefined && typeof key !== "object") {
				const index = objectTargetIndex(node, indexes);
				const property = index.propertyByName.get(String(key));
				if (property !== undefined) {
					const unknowns = [];
					for (let unknown = index.trailingUnknownsByProperty.get(property); unknown !== undefined; unknown = unknown.previous) unknowns.push(unknown);
					for (const { node: unknown } of unknowns.reverse()) pending.push({
						...item,
						node: t.isSpreadElement(unknown) ? unknown.argument : t.isObjectProperty(unknown) ? unknown.value : unknown,
						...t.isSpreadElement(unknown) ? {} : { path: childPath },
						capturedSelections: t.isSpreadElement(unknown) ? [...item.capturedSelections ?? [], {
							at: unknown.argument,
							depth: 1,
							ownEnumerable: true
						}] : semanticShiftCapturedSelections(item.capturedSelections, -1) ?? []
					});
					pending.push({
						...item,
						node: t.isObjectProperty(property) ? property.value : property,
						path: childPath,
						capturedSelections: semanticShiftCapturedSelections(item.capturedSelections, -1) ?? []
					});
					return;
				}
			}
			let replaced = false;
			for (const property of [...node.properties].reverse()) {
				if (replaced) break;
				if (t.isSpreadElement(property)) {
					pending.push({
						...item,
						node: property.argument,
						capturedSelections: [...item.capturedSelections ?? [], {
							at: property.argument,
							depth: 1,
							ownEnumerable: true
						}]
					});
					continue;
				}
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (key !== null && key !== undefined && name !== null && !semanticPropertyPathKeyMatches(key, name)) continue;
				if (t.isObjectProperty(property)) pending.push({
					...item,
					node: property.value,
					path: childPath,
					capturedSelections: semanticShiftCapturedSelections(item.capturedSelections, -1) ?? []
				});
				else pending.push({
					...item,
					node: property,
					path: childPath,
					capturedSelections: semanticShiftCapturedSelections(item.capturedSelections, -1) ?? []
				});
				if (key !== null && key !== undefined && typeof key !== "object" && name === String(key)) replaced = true;
			}
		};
		objectTargetIndex = (node, indexes) => {
			const existing = indexes.get(node);
			if (existing !== undefined) return existing;
			const propertyByName = new Map();
			const trailingUnknownsByProperty = new Map();
			let trailingUnknown;
			for (const property of [...node.properties].reverse()) {
				if (t.isSpreadElement(property)) {
					trailingUnknown = {
						node: property,
						previous: trailingUnknown
					};
					continue;
				}
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (name === null) {
					trailingUnknown = {
						node: property,
						previous: trailingUnknown
					};
					continue;
				}
				if (propertyByName.has(name)) continue;
				propertyByName.set(name, property);
				if (trailingUnknown !== undefined) trailingUnknownsByProperty.set(property, trailingUnknown);
			}
			const created = {
				propertyByName,
				trailingUnknownsByProperty
			};
			indexes.set(node, created);
			return created;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticRequireOrigin.js
var possibleCommonJsDelegateWriteStates, observePossibleCommonJsDelegateWrite, hasPossibleCommonJsDelegateWrite, invalidateSemanticRequireDelegateWrites, commonJsDelegateChangedAt, commonJsLoaderAt, semanticRequireLoaderAt, requireLoaderValueAt, semanticFactoryRequireLoaderAt, semanticFactoryLoaderMemberAt, isSemanticCreateRequireBinding, createRequireFactoryCallAt, sourceRelativeCreateRequireBaseAt, hasSemanticCreateRequireFactoryOrigin, isCreateRequireOrigin, assignmentValueSources, selectedRequireSourcesAt, loaderInvocationInterops, loaderInvocationInterop, semanticRequireCallAt, isWrapperRequireInitializerCall, globalProcessReplacements, moduleRequireWrites, moduleReturnedReferences, returnedLoaderReferences, loaderSourceContextKey, inheritLoaderSourceContext, loaderMemberSource, projectedLoaderSources, loaderObjectPropertySources, isCommonJsModuleObject, isCommonJsRequireDelegate, hasCommonJsModuleSource, semanticModuleRequireReceiver, semanticModuleRequireCallAt, writesModuleRequire, semanticOriginalGlobalProcessAt, semanticGlobalProcessOrigin, semanticGlobalProcessPathOrigin, semanticRequireOrigin, semanticRequireExportsIdentity, MUTABLE_BUILTIN_DEFAULTS, semanticMutableBuiltinOrigin;
function init_javascriptSemanticRequireOrigin() {
	return (init_javascriptSemanticRequireOrigin = __esmMin((() => {
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticTraversal();
		init_javascriptBuiltinResourceMethods();
		init_javascriptSourceParser();
		init_javascriptSemanticState();
		init_javascriptAstValues();
		init_javascriptSemanticPropertyPaths();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticMutationInitializers();
		init_javascriptModuleInterop();
		init_javascriptSemanticReturnedReferences();
		init_javascriptSemanticIterationSources();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticAliasSelections();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticAmbientWrites();
		possibleCommonJsDelegateWriteStates = new WeakSet();
		observePossibleCommonJsDelegateWrite = (node, state) => {
			if (possibleCommonJsDelegateWriteStates.has(state)) return;
			const target = t.isAssignmentExpression(node) ? node.left : t.isUpdateExpression(node) || t.isUnaryExpression(node, { operator: "delete" }) ? node.argument : undefined;
			if (semanticIterationSources(node, state.parentsByNode.get(node) ?? null).some((source) => source.kind === "reference-store")) possibleCommonJsDelegateWriteStates.add(state);
			if ((t.isMemberExpression(target) || t.isOptionalMemberExpression(target)) && ["require", null].includes(semanticStaticPropertyKey(target.property, target.computed))) possibleCommonJsDelegateWriteStates.add(state);
			else if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) possibleCommonJsDelegateWriteStates.add(state);
		};
		hasPossibleCommonJsDelegateWrite = (state) => possibleCommonJsDelegateWriteStates.has(state);
		invalidateSemanticRequireDelegateWrites = (state) => {
			moduleRequireWrites.delete(state);
			moduleReturnedReferences.delete(state);
		};
		commonJsDelegateChangedAt = (node, state) => writesModuleRequire(state).some((write) => semanticEffectTiming(node, write, state) !== "after");
		commonJsLoaderAt = (node, state) => commonJsDelegateChangedAt(node, state) ? "unknown" : "commonjs-loader";
		semanticRequireLoaderAt = (node, state, factoryBindingIds) => {
			const callee = unwrapJavaScriptExpression(node.callee).node;
			const loader = (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && ["resolve", "main"].includes(semanticStaticPropertyKey(callee.property, callee.computed) ?? "") ? callee.object : callee;
			const selected = selectedRequireSourcesAt(loader, node, state, factoryBindingIds)?.loader;
			return selected !== undefined && selected !== "unknown" ? selected : requireLoaderValueAt(loader, node, state, factoryBindingIds);
		};
		requireLoaderValueAt = (value, node, state, factoryBindingIds) => {
			const callee = unwrapJavaScriptExpression(value).node;
			if (!t.isIdentifier(callee)) return "local";
			const loader = callee;
			const binding = resolveSemanticBindingState(state, loader, loader.name);
			if (binding !== undefined && factoryBindingIds.has(binding.bindingId)) return semanticBindingHasPriorValueWrite(node, binding, state) ? "unknown" : "factory-loader";
			if (binding !== undefined && isSemanticCreateRequireBinding(binding, state)) return "create-require";
			if (loader.name !== "require") return "local";
			if (binding === undefined) {
				if (javaScriptRuntimeContext(state.program) === "module" || semanticResolutionBlocked(state, loader, "require")) return "unknown";
				return (state.ambientBindingWrites.get("require") ?? []).some((write) => semanticEffectTiming(node, write, state) !== "after") ? "unknown" : commonJsLoaderAt(node, state);
			}
			if (binding.hostOrigin === "commonjs-wrapper" && [...binding.declarationKinds].every((kind) => kind === "var")) {
				if (binding.definitions.some(({ kind }) => kind === "function")) return "local";
				return semanticBindingHasPriorValueWrite(node, binding, state) ? "unknown" : commonJsLoaderAt(node, state);
			}
			if ((t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) && isWrapperRequireInitializerCall(binding, node, state)) return commonJsLoaderAt(node, state);
			const wrapperBinding = commonJsWrapperBindingDeclaration(loader, "require", state);
			if (wrapperBinding !== undefined && !semanticBindingHasPriorValueWrite(node, wrapperBinding, state)) return commonJsLoaderAt(node, state);
			const initializer = semanticStableInitializer(binding, state)?.node;
			if ((binding.kind === "function" || binding.kind === "class") && initializer !== undefined) return "local";
			if (binding.declarationKinds.size === 1 && binding.declarationKinds.has("const") && (t.isFunctionExpression(initializer) || t.isArrowFunctionExpression(initializer))) return "local";
			return "unknown";
		};
		semanticFactoryRequireLoaderAt = (node, state, bindingIds) => {
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (t.isIdentifier(callee)) return semanticFactoryLoaderMemberAt(node, state, bindingIds, null);
			if ((t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && semanticStaticPropertyKey(callee.property, callee.computed) === "bind") return semanticFactoryLoaderMemberAt(node, state, bindingIds, "bind");
			return undefined;
		};
		semanticFactoryLoaderMemberAt = (node, state, bindingIds, member) => {
			const callee = unwrapJavaScriptExpression(node.callee).node;
			let loader;
			if (member === null) {
				if (t.isIdentifier(callee)) loader = callee;
			} else if ((t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && semanticStaticPropertyKey(callee.property, callee.computed) === member) {
				const root = unwrapJavaScriptExpression(callee.object).node;
				if (t.isIdentifier(root)) loader = root;
			}
			if (loader === undefined) return undefined;
			const binding = resolveSemanticBindingState(state, loader, loader.name);
			if (binding === undefined || !bindingIds.has(binding.bindingId)) return undefined;
			return semanticBindingHasPriorValueWrite(node, binding, state) ? "unknown" : "factory-loader";
		};
		isSemanticCreateRequireBinding = (binding, state) => {
			if (binding.initializers.length !== 1) return false;
			const initializer = semanticStableInitializer(binding, state)?.node;
			return createRequireFactoryCallAt(initializer, state)?.loader === "create-require";
		};
		createRequireFactoryCallAt = (initializer, state, factoryBindingIds = new Set()) => !t.isCallExpression(initializer) ? undefined : selectedRequireSourcesAt(initializer.callee, initializer, state, factoryBindingIds, "factory");
		sourceRelativeCreateRequireBaseAt = (value, state) => {
			if (value === undefined) return undefined;
			if (isUnmodifiedImportMetaUrl(value, state)) return { kind: "source-file" };
			if (!t.isNewExpression(value) || value.arguments.length !== 2) return undefined;
			const callee = unwrapJavaScriptExpression(value.callee).node;
			if (!t.isIdentifier(callee, { name: "URL" }) || !isUnmodifiedGlobalReference(callee, state, "URL") || !isUnmodifiedImportMetaUrl(t.isNode(value.arguments[1]) ? value.arguments[1] : undefined, state)) return undefined;
			const urlPath = staticSourceRelativeUrlPath(value);
			return urlPath === undefined || urlPath.directory || urlPath.path.startsWith("/") ? undefined : {
				kind: "source-relative-file",
				path: urlPath.path
			};
		};
		hasSemanticCreateRequireFactoryOrigin = (initializer, state) => {
			const factory = createRequireFactoryCallAt(initializer, state);
			return factory !== undefined && factory.loader !== "local";
		};
		isCreateRequireOrigin = (origin, selected) => {
			if (!["module", "node:module"].includes(origin.specifier)) return false;
			const path = [...origin.importedPath, ...selected];
			return path.length === 1 && path[0] === "createRequire" || (origin.resolutionMode ?? "import") === "import" && path.length === 2 && path[0] === "default" && path[1] === "createRequire";
		};
		assignmentValueSources = (node) => node.operator === "=" ? [node.right] : [
			"||=",
			"&&=",
			"??="
		].includes(node.operator) ? [node.left, node.right] : [];
		selectedRequireSourcesAt = (root, site, state, factoryBindingIds, target = "loader") => {
			const pending = [{
				node: root,
				path: []
			}];
			const seen = new WeakMap();
			let count = 0;
			let found = false;
			let loaderBinding = false;
			let selectedLoader;
			let unknown = false;
			let local = false;
			let nativeMemberAlternative = false;
			let sourceRelative = true;
			let sourceRelativeBase;
			while (pending.length > 0) {
				const current = pending.pop();
				const node = unwrapJavaScriptExpression(current.node).node;
				const genericMember = current.path.length === 1 && semanticAliasSelectionChoices(current.path[0]).every((key) => key === "call" || key === "apply");
				const nativeGenericMember = target === "loader" && genericMember && t.isIdentifier(node) && requireLoaderValueAt(node, node, state, factoryBindingIds) !== "local";
				const key = JSON.stringify([current.path, loaderSourceContextKey(current)]);
				const paths = seen.get(node) ?? new Set();
				if (paths.has(key)) continue;
				paths.add(key);
				seen.set(node, paths);
				if (++count > 512) {
					state.valueResourceLimits.add("alias-selections");
					return {
						loader: "unknown",
						sourceRelative: false
					};
				}
				if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
					pending.push(...inheritLoaderSourceContext(current, [loaderMemberSource(current, node)]));
				} else if (t.isIdentifier(node)) {
					if (target === "loader" && current.path.length === 0) {
						const captured = requireLoaderValueAt(node, node, state, factoryBindingIds);
						if (captured !== "local" && captured !== "create-require") {
							const invoked = captured === "commonjs-loader" ? commonJsLoaderAt(site, state) : captured;
							found = true;
							unknown ||= invoked === "unknown" || selectedLoader !== undefined && selectedLoader !== invoked;
							selectedLoader ??= invoked;
							continue;
						}
					}
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined) {
						unknown = true;
						continue;
					}
					loaderBinding ||= target === "loader" && binding.initializers.some((source) => hasSemanticCreateRequireFactoryOrigin(source.node, state) || t.isIdentifier(source.node) && requireLoaderValueAt(source.node, source.node, state, factoryBindingIds) !== "local");
					const facts = semanticProjectedSourceFactsAtRead(binding, node, current.path, state, true, current.readAt ?? node, current.capturedSelections);
					if (nativeGenericMember) nativeMemberAlternative ||= facts === undefined || facts.sources.length === 0 || !facts.sources.every(({ node: source }) => {
						const value = unwrapJavaScriptExpression(source).node;
						return t.isFunctionExpression(value) || t.isArrowFunctionExpression(value);
					});
					if (target === "factory" && binding.directOrigins.length > 0) {
						const native = binding.directOrigins.some((origin) => isCreateRequireOrigin(origin, current.path));
						loaderBinding ||= native;
						if (facts?.retainsOrigin) {
							found ||= native;
							local ||= !native;
							if (native) selectedLoader = "create-require";
						}
					}
					if (facts === undefined) {
						unknown = true;
						const retained = semanticBindingAtRead(binding, node, state.parentsByNode).binding;
						pending.push(...inheritLoaderSourceContext(current, projectedLoaderSources(current, [...retained.initializers, ...retained.referenceInitializers].filter((source) => !semanticReferenceSourcesInactive(source, state)).map((source) => ({
							node: source.node,
							path: [...source.projection, ...current.path]
						})))));
					} else {
						unknown ||= facts.sources.length === 0 && !(target === "factory" && facts.retainsOrigin && binding.directOrigins.length > 0);
						pending.push(...inheritLoaderSourceContext(current, projectedLoaderSources(current, facts.sources)));
					}
				} else if (t.isObjectExpression(node) || t.isArrayExpression(node)) {
					if (current.path.length === 0) {
						local = true;
						continue;
					}
					const sources = loaderObjectPropertySources(current, node, state);
					unknown ||= sources.length === 0;
					pending.push(...inheritLoaderSourceContext(current, sources));
				} else if (t.isSequenceExpression(node)) {
					const last = node.expressions.at(-1);
					if (last !== undefined) pending.push({
						...current,
						node: last
					});
				} else if (t.isAssignmentExpression(node)) {
					for (const source of assignmentValueSources(node)) pending.push({
						...current,
						node: source
					});
				} else if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) {
					pending.push({
						...current,
						node: t.isConditionalExpression(node) ? node.consequent : node.left
					}, {
						...current,
						node: t.isConditionalExpression(node) ? node.alternate : node.right
					});
				} else if (t.isCallExpression(node)) {
					const callee = unwrapJavaScriptExpression(node.callee).node;
					if (target === "loader" && current.path.length === 0 && t.isFunction(callee)) {
						if (callee.async || callee.generator) {
							local = true;
							continue;
						}
						const returned = returnedLoaderReferences(state, "direct-call")(node.callee, node);
						unknown ||= returned.unresolvedInvocation === true || !t.isArrowFunctionExpression(callee) || t.isBlockStatement(callee.body);
						pending.push(...inheritLoaderSourceContext(current, returned.references.map((reference) => ({
							node: reference.node,
							path: reference.projection
						}))));
						continue;
					}
					if (target === "factory") {
						const origin = semanticRequireOrigin(node, state)?.origin;
						if (origin !== undefined && isCreateRequireOrigin(origin, current.path)) {
							found = true;
							selectedLoader = "create-require";
						} else unknown = true;
					} else if (current.path.length === 0 || genericMember) {
						const factory = createRequireFactoryCallAt(node, state, factoryBindingIds);
						if (factory !== undefined && factory.loader !== "local") {
							if (genericMember) {
								nativeMemberAlternative = true;
								if (factory.loader === "unknown") {
									loaderBinding = true;
									unknown = true;
								}
							} else {
								found = true;
								unknown ||= factory.loader === "unknown" || selectedLoader !== undefined && selectedLoader !== "create-require";
								selectedLoader ??= "create-require";
								unknown ||= state.conditionallySkippedExpressions.has(node);
								const factoryBase = sourceRelativeCreateRequireBaseAt(node.arguments[0], state);
								if (factoryBase === undefined) sourceRelative = false;
								else if (sourceRelativeBase === undefined) sourceRelativeBase = factoryBase;
								else if (sourceRelativeBase.kind !== factoryBase.kind || sourceRelativeBase.kind === "source-relative-file" && factoryBase.kind === "source-relative-file" && sourceRelativeBase.path !== factoryBase.path) {
									sourceRelative = false;
								}
							}
						} else if (factory?.loader === "local") local = true;
						else unknown = true;
					} else unknown = true;
				} else if (current.path.length === 0 && (t.isFunction(node) || t.isClassExpression(node) || t.isLiteral(node))) {
					local = true;
				} else {
					unknown = true;
				}
			}
			return found || local || loaderBinding && unknown ? {
				loader: unknown && (found || loaderBinding) || local && (found || nativeMemberAlternative) ? "unknown" : found ? selectedLoader ?? "unknown" : "local",
				sourceRelative: found && sourceRelative && !unknown,
				...found && !unknown && sourceRelative && sourceRelativeBase?.kind === "source-relative-file" ? { sourceRelativePath: sourceRelativeBase.path } : {}
			} : undefined;
		};
		loaderInvocationInterops = new WeakMap();
		loaderInvocationInterop = (state) => {
			const prior = loaderInvocationInterops.get(state);
			if (prior?.writes === state.ambientWriteEffects.length) return prior.interop;
			const interop = createSemanticModuleInterop(state);
			for (const effect of state.ambientWriteEffects) if (effect.path[0] === "global") interop.retainWrite(effect.node ?? state.program, ["intrinsic", ...effect.path.slice(1).map((key) => key === null || typeof key === "object" ? null : String(key))]);
			loaderInvocationInterops.set(state, {
				writes: state.ambientWriteEffects.length,
				interop
			});
			return interop;
		};
		semanticRequireCallAt = (node, state, factoryBindingIds) => {
			if (semanticModuleRequireCallAt(node, state)) return {
				operation: "load",
				loader: "unknown",
				arguments: undefined,
				sourceRelative: false
			};
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if ((t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && ["call", "apply"].includes(semanticStaticPropertyKey(callee.property, callee.computed) ?? "") && selectedRequireSourcesAt(callee, node, state, factoryBindingIds)?.loader === "local") return {
				operation: "load",
				loader: "local",
				arguments: undefined,
				sourceRelative: false
			};
			if ((t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && semanticStaticPropertyKey(callee.property, callee.computed) === "resolve") {
				const loader = requireLoaderValueAt(callee.object, node, state, factoryBindingIds);
				if (loader === "unknown") return {
					operation: "load",
					loader,
					arguments: undefined,
					sourceRelative: false
				};
				if (loader === "commonjs-loader" || loader === "create-require") {
					const selected = selectedRequireSourcesAt(callee.object, node, state, factoryBindingIds);
					return {
						operation: "resolve",
						loader: selected?.loader ?? loader,
						arguments: node.arguments,
						sourceRelative: selected?.sourceRelative ?? loader === "commonjs-loader",
						...selected?.sourceRelativePath === undefined ? {} : { sourceRelativePath: selected.sourceRelativePath }
					};
				}
			}
			if (t.isNewExpression(node)) {
				const loader = requireLoaderValueAt(node.callee, node, state, factoryBindingIds);
				const selected = selectedRequireSourcesAt(node.callee, node, state, factoryBindingIds);
				if (selected !== undefined || loader !== "local") return {
					operation: "load",
					loader: selected?.loader ?? loader,
					arguments: node.arguments,
					sourceRelative: selected?.sourceRelative ?? loader !== "create-require",
					...selected?.sourceRelativePath === undefined ? {} : { sourceRelativePath: selected.sourceRelativePath }
				};
			}
			const interop = loaderInvocationInterop(state);
			if (!t.isNewExpression(node)) {
				const invocation = interop.intrinsicInvocation(node, (callee) => {
					const loader = requireLoaderValueAt(callee, node, state, factoryBindingIds);
					if (loader !== "local" && loader !== "create-require") return [
						"require-loader",
						loader,
						"relative"
					];
					const selected = selectedRequireSourcesAt(callee, node, state, factoryBindingIds);
					if (selected !== undefined) return [
						"require-loader",
						selected.loader,
						selected.sourceRelative ? "relative" : "unknown"
					];
					return interop.intrinsicPath(callee);
				});
				if (invocation?.path[0] === "require-loader") {
					const selected = selectedRequireSourcesAt(node.callee, node, state, factoryBindingIds);
					return {
						operation: "load",
						loader: invocation.path[1] === "local" ? "local" : invocation.kind === "opaque" ? "unknown" : invocation.path[1],
						arguments: invocation.arguments,
						sourceRelative: invocation.kind === "known" && invocation.path[2] === "relative",
						...selected?.sourceRelativePath === undefined ? {} : { sourceRelativePath: selected.sourceRelativePath }
					};
				}
			}
			const factory = semanticFactoryRequireLoaderAt(node, state, factoryBindingIds);
			return factory === undefined ? undefined : {
				operation: "load",
				loader: factory,
				arguments: node.arguments.slice(t.isIdentifier(node.callee) ? 0 : 1),
				sourceRelative: true
			};
		};
		isWrapperRequireInitializerCall = (binding, node, state) => {
			const scope = state.scopesById.get(binding.scopeId);
			if (scope?.kind !== "program" || binding.kind !== "variable" || binding.declarationKinds.size !== 1 || !binding.declarationKinds.has("var") || binding.initializers.length !== 1 || binding.initializers[0]?.node !== node) return false;
			const assignment = state.parentsByNode.get(node);
			if (!t.isAssignmentExpression(assignment) || assignment.right !== node || state.conditionallySkippedExpressions.has(node)) return false;
			const statement = state.parentsByNode.get(assignment);
			if (!t.isExpressionStatement(statement)) return false;
			if (state.parentsByNode.get(statement) !== state.program) return false;
			const target = unwrapJavaScriptExpression(assignment.left).node;
			return t.isIdentifier(target, { name: "require" }) && resolveSemanticBindingState(state, target, target.name) === binding;
		};
		globalProcessReplacements = new WeakMap();
		moduleRequireWrites = new WeakMap();
		moduleReturnedReferences = new WeakMap();
		returnedLoaderReferences = (state, mode) => {
			let factories = moduleReturnedReferences.get(state);
			if (factories === undefined) {
				factories = new Map();
				moduleReturnedReferences.set(state, factories);
			}
			let returned = factories.get(mode);
			if (returned === undefined) {
				returned = createSemanticReturnedReferences(state, mode);
				factories.set(mode, returned);
			}
			return returned;
		};
		loaderSourceContextKey = (source) => JSON.stringify([
			source.eligibility,
			source.readAt?.start,
			source.readAt?.end,
			source.capturedSelections?.map(({ at, depth, ownEnumerable }) => [
				at.start,
				at.end,
				depth,
				ownEnumerable
			])
		]);
		inheritLoaderSourceContext = (current, sources) => sources.map((source) => ({
			...current.eligibility ? { eligibility: true } : {},
			...current.readAt === undefined ? {} : { readAt: current.readAt },
			...source,
			capturedSelections: semanticNormalizeCapturedSelections(source.capturedSelections ?? current.capturedSelections, source.path.length)
		}));
		loaderMemberSource = (current, member) => ({
			node: member.object,
			readAt: current.readAt ?? member,
			capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, 1),
			path: [semanticStaticPropertyKey(member.property, member.computed), ...current.path]
		});
		projectedLoaderSources = (current, sources) => sources.map((source) => ({
			...source,
			readAt: current.path.length === 0 ? undefined : current.readAt ?? current.node,
			capturedSelections: [...semanticShiftCapturedSelections(current.capturedSelections, source.path.length - current.path.length) ?? [], ...source.capturedSelections ?? []]
		}));
		loaderObjectPropertySources = (current, object, state) => {
			const [key, ...remaining] = current.path;
			if (key === undefined) return [];
			return semanticAliasSelectionChoices(key).flatMap((choice) => (t.isObjectExpression(object) ? semanticObjectPropertyReferences(object, [choice], state) : semanticArrayPropertyReferences(object, [choice])).filter((source) => !source.inherited || !current.capturedSelections?.some((capture) => capture.depth === 1 && capture.ownEnumerable)).map((source) => ({
				node: source.node,
				path: [...source.path, ...remaining],
				capturedSelections: semanticCapturedSelectionsAfterPropertyRead(current.capturedSelections, source)
			})));
		};
		isCommonJsModuleObject = (node, state, includeUnknown = true) => hasCommonJsModuleSource(node, state, includeUnknown, "module");
		isCommonJsRequireDelegate = (node, state, includeUnknown = false, readAt) => hasCommonJsModuleSource(node, state, includeUnknown, "delegate", readAt);
		hasCommonJsModuleSource = (node, state, includeUnknown, target, readAt) => {
			const pending = [{
				node,
				path: [],
				readAt,
				ancestors: new Set(),
				awaitDepths: []
			}];
			const selections = new SemanticAliasSelections(() => {
				state.valueResourceLimits.add("alias-selections");
			});
			const contexts = new WeakMap();
			const examined = new WeakSet();
			let additionalStates = 0;
			for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
				const value = unwrapJavaScriptExpression(next.node).node;
				const { awaitDepths } = next;
				const byMode = contexts.get(value) ?? new Map();
				const modeKey = JSON.stringify([awaitDepths, loaderSourceContextKey(next)]);
				let context = byMode.get(modeKey);
				if (context === undefined) {
					context = { identities: new Map() };
					byMode.set(modeKey, context);
					contexts.set(value, byMode);
				}
				const path = selections.normalize(context, next.path);
				if (selections.limited) return true;
				const pathKey = JSON.stringify(path);
				let identity = context.identities.get(pathKey);
				if (identity === undefined) {
					if ((byMode.size > 1 || context.identities.size > 0) && ++additionalStates > 512) {
						state.valueResourceLimits.add("alias-selections");
						return true;
					}
					identity = {};
					context.identities.set(pathKey, identity);
				}
				if (next.ancestors.has(identity)) {
					if (includeUnknown) return true;
					continue;
				}
				if (examined.has(identity)) continue;
				examined.add(identity);
				const ancestors = new Set([...next.ancestors, identity]);
				const enqueueAt = (depths, ...sources) => {
					pending.push(...inheritLoaderSourceContext(next, sources).map((source) => ({
						...source,
						ancestors,
						awaitDepths: depths
					})));
				};
				const enqueue = (...sources) => {
					enqueueAt(awaitDepths, ...sources);
				};
				if (t.isAwaitExpression(value)) {
					enqueueAt([...new Set([...awaitDepths, path.length])].sort((left, right) => left - right), {
						node: value.argument,
						path
					});
					continue;
				}
				if (t.isMemberExpression(value) || t.isOptionalMemberExpression(value)) {
					enqueue(loaderMemberSource({
						...next,
						path
					}, value));
					continue;
				}
				if (path.length > 0 && (t.isObjectExpression(value) || t.isArrayExpression(value))) {
					enqueueAt(awaitDepths.filter((depth) => depth !== path.length), ...loaderObjectPropertySources({
						...next,
						path
					}, value, state));
					continue;
				}
				if (t.isConditionalExpression(value) || t.isLogicalExpression(value)) {
					enqueue({
						node: t.isConditionalExpression(value) ? value.consequent : value.left,
						path
					}, {
						node: t.isConditionalExpression(value) ? value.alternate : value.right,
						path
					});
					continue;
				}
				if (t.isSequenceExpression(value)) {
					const last = value.expressions.at(-1);
					if (last !== undefined) enqueue({
						node: last,
						path
					});
					continue;
				}
				if (t.isAssignmentExpression(value)) {
					enqueue(...assignmentValueSources(value).map((node) => ({
						node,
						path
					})));
					continue;
				}
				if (t.isCallExpression(value) || t.isOptionalCallExpression(value) || t.isNewExpression(value)) {
					const mode = awaitDepths.includes(path.length) ? "awaited-call" : "direct-call";
					const returnedResult = returnedLoaderReferences(state, mode)(value.callee, t.isNewExpression(value) ? undefined : value);
					if (returnedResult.unresolvedInvocation) return true;
					enqueue(...returnedResult.references.map((source) => ({
						node: source.node,
						path: [...source.projection, ...path],
						capturedSelections: semanticShiftCapturedSelections(next.capturedSelections, source.projection.length)
					})));
					continue;
				}
				if (!t.isIdentifier(value)) continue;
				const binding = resolveSemanticBindingState(state, value, value.name);
				const processMainModulePath = semanticGlobalProcessOrigin(value, state) !== undefined && path.length === (target === "module" ? 1 : 2) && semanticAliasSelectionChoices(path[0]).some((key) => key === null || semanticPropertyPathKeyMatches(key, "mainModule")) && (target === "module" || semanticAliasSelectionChoices(path[1]).some((key) => key === null || semanticPropertyPathKeyMatches(key, "require")));
				if (processMainModulePath) return true;
				const mainModulePath = value.name === "require" && state.program.sourceType === "script" && path.length === (target === "module" ? 1 : 2) && semanticAliasSelectionChoices(path[0]).some((key) => key === null || semanticPropertyPathKeyMatches(key, "main")) && (target === "module" || semanticAliasSelectionChoices(path[1]).some((key) => key === null || semanticPropertyPathKeyMatches(key, "require")));
				if (mainModulePath && binding === undefined && !semanticResolutionBlocked(state, value, "require")) return true;
				const copyAdmitsModuleDelegate = value.name !== "module" || target !== "delegate" || path.length !== 1 || !next.capturedSelections?.some((capture) => capture.depth === 1 && capture.ownEnumerable && !semanticCommonJsRequireOwnEnumerableAt(capture.at, state));
				if (value.name === "module" && binding === undefined) {
					if (copyAdmitsModuleDelegate && (target === "module" ? path.length === 0 : path.length === 1 && semanticAliasSelectionChoices(path[0]).some((key) => key === null || semanticPropertyPathKeyMatches(key, "require"))) && !semanticResolutionBlocked(state, value, "module")) return true;
					continue;
				}
				if (binding === undefined) continue;
				const read = semanticBindingAtRead(binding, value, state.parentsByNode);
				const retainsMainModule = mainModulePath && commonJsWrapperBindingDeclaration(value, "require", state) !== undefined && !read.hasDefiniteInitializer;
				if (value.name === "module" && copyAdmitsModuleDelegate && (target === "module" ? path.length === 0 : path.length === 1 && semanticAliasSelectionChoices(path[0]).some((key) => key === null || semanticPropertyPathKeyMatches(key, "require"))) && commonJsWrapperBindingDeclaration(value, "module", state) !== undefined && !read.hasDefiniteInitializer) return true;
				let eligibility = next.eligibility;
				const facts = eligibility ? undefined : semanticProjectedSourceFactsAtRead(binding, value, path, state, includeUnknown, next.readAt ?? value, next.capturedSelections);
				if (retainsMainModule && (eligibility || facts?.retainsOrigin)) return true;
				let sources = eligibility ? semanticProjectedSourceEligibilityAtRead(binding, value, path, state, next.readAt ?? value, next.capturedSelections) : facts?.sources;
				if (sources === undefined) {
					if (target !== "delegate") return true;
					sources = semanticProjectedSourceEligibilityAtRead(binding, value, path, state, next.readAt ?? value, next.capturedSelections);
					if (sources === undefined) return true;
					eligibility = true;
				}
				enqueue(...projectedLoaderSources({
					...next,
					node: value,
					path
				}, sources).map((source) => eligibility ? {
					...source,
					eligibility
				} : source));
			}
			return false;
		};
		semanticModuleRequireReceiver = (node) => {
			let callee = unwrapJavaScriptExpression(node.callee).node;
			while ((t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && [
				"bind",
				"call",
				"apply"
			].includes(semanticStaticPropertyKey(callee.property, callee.computed) ?? "")) callee = unwrapJavaScriptExpression(callee.object).node;
			return (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && semanticStaticPropertyKey(callee.property, callee.computed) === "require" ? callee.object : undefined;
		};
		semanticModuleRequireCallAt = (node, state, includeUnknown = true) => {
			const receiver = semanticModuleRequireReceiver(node);
			if (receiver !== undefined && isCommonJsModuleObject(receiver, state, includeUnknown)) return true;
			let target = unwrapJavaScriptExpression(node.callee).node;
			while ((t.isMemberExpression(target) || t.isOptionalMemberExpression(target)) && [
				"bind",
				"call",
				"apply"
			].includes(semanticStaticPropertyKey(target.property, target.computed) ?? "")) target = unwrapJavaScriptExpression(target.object).node;
			if (isCommonJsRequireDelegate(target, state, includeUnknown, node)) return true;
			if (t.isNewExpression(node)) return false;
			const interop = loaderInvocationInterop(state);
			return interop.intrinsicInvocation(node, (callee) => isCommonJsRequireDelegate(callee, state, false, node) ? ["commonjs-require-delegate"] : interop.intrinsicPath(callee))?.path[0] === "commonjs-require-delegate";
		};
		writesModuleRequire = (state) => {
			const cached = moduleRequireWrites.get(state);
			if (cached !== undefined) return cached;
			moduleRequireWrites.set(state, []);
			const writes = [];
			const interop = createSemanticModuleInterop(state);
			const isModuleObject = (node) => isCommonJsModuleObject(node, state, false);
			traverseJavaScriptValueAst(state.program, state.erasedSyntaxNodes, { enter: (node) => {
				const target = t.isAssignmentExpression(node) ? node.left : t.isUpdateExpression(node) || t.isUnaryExpression(node, { operator: "delete" }) ? node.argument : undefined;
				if (t.isMemberExpression(target) || t.isOptionalMemberExpression(target)) {
					const key = semanticStaticPropertyKey(target.property, target.computed);
					if ((key === "require" || key === null && target.computed) && isModuleObject(target.object)) writes.push(node);
				}
				if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
					const invocation = interop.intrinsicInvocation(node);
					const owner = invocation?.path?.length === 3 ? invocation.path[1] : undefined;
					const method = invocation?.path?.at(-1);
					const args = invocation?.arguments;
					if ((owner === "Object" || owner === "Reflect") && method === "defineProperty" && isModuleObject(args?.[0] ?? t.nullLiteral())) {
						const key = interop.staticString(args?.[1]);
						if (key === "require" || key === undefined) writes.push(node);
					} else if (owner === "Object" && method === "defineProperties" && isModuleObject(args?.[0] ?? t.nullLiteral())) {
						const descriptors = args?.[1];
						if (!t.isObjectExpression(descriptors) || descriptors.properties.some((property) => t.isSpreadElement(property) || t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === "require")) writes.push(node);
					} else if (owner === "Object" && method === "assign" && args?.some((arg) => isModuleObject(arg))) {
						const target = args?.[0];
						if (target !== undefined && isModuleObject(target)) {
							const sourceHasRequire = args?.slice(1).some((arg) => t.isObjectExpression(arg) && arg.properties.some((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === "require"));
							if (sourceHasRequire || args?.slice(1).some((arg) => !t.isObjectExpression(arg))) writes.push(node);
						}
					}
				}
			} });
			moduleRequireWrites.set(state, writes);
			return writes;
		};
		semanticOriginalGlobalProcessAt = (node, state) => {
			let replacements = globalProcessReplacements.get(state);
			if (replacements === undefined) {
				replacements = [...state.ambientWriteEffects.filter(({ path }) => path.length <= 2 && path.every((key, index) => semanticPropertyPathKeyMatches(key, ["global", "process"][index]))).map(({ node: write }) => write), ...state.ambientBindingWrites.get("process") ?? []];
				globalProcessReplacements.set(state, replacements);
			}
			return !replacements.some((write) => !semanticTopLevelEffectFollowsCapture(node, write, state.parentsByNode));
		};
		semanticGlobalProcessOrigin = (node, state) => t.isIdentifier(node, { name: "process" }) && resolveSemanticBindingState(state, node, "process") === undefined && !semanticResolutionBlocked(state, node, "process") && semanticOriginalGlobalProcessAt(node, state) ? {
			specifier: "node:process",
			importedPath: [],
			resolutionMode: "require"
		} : undefined;
		semanticGlobalProcessPathOrigin = (node, state) => {
			const chain = semanticMemberChain(node);
			if (chain === undefined) return undefined;
			const { root: current, members } = chain;
			if (!t.isIdentifier(current) || ![
				"globalThis",
				"global",
				"window",
				"self"
			].includes(current.name) || resolveSemanticBindingState(state, current, current.name) !== undefined || semanticResolutionBlocked(state, current, current.name) || members[0] !== "process" || !semanticOriginalGlobalProcessAt(node, state)) return undefined;
			return {
				specifier: "node:process",
				importedPath: members.slice(1),
				resolutionMode: "require"
			};
		};
		semanticRequireOrigin = (node, state) => {
			const chain = semanticMemberChain(node);
			const current = chain?.root;
			if (chain === undefined || !t.isCallExpression(current) || !t.isIdentifier(current.callee, { name: "require" })) return undefined;
			if (commonJsDelegateChangedAt(current, state)) return undefined;
			const requireBinding = resolveSemanticBindingState(state, current.callee, "require");
			if (requireBinding !== undefined && !isUnmodifiedCommonJsWrapperBinding(current.callee, "require", state) && !isWrapperRequireInitializerCall(requireBinding, current, state) || requireBinding === undefined && (javaScriptRuntimeContext(state.program) === "module" || semanticResolutionBlocked(state, current.callee, "require")) || (state.ambientBindingWrites.get("require") ?? []).some((write) => !semanticTopLevelEffectFollowsCapture(current, write, state.parentsByNode))) return undefined;
			const specifier = stringValue(current.arguments[0]);
			return specifier === undefined ? undefined : {
				origin: {
					specifier,
					importedPath: chain.members,
					resolutionMode: "require"
				},
				call: current
			};
		};
		semanticRequireExportsIdentity = (specifier, path) => {
			const name = specifier.replace(/^node:/u, "");
			if (name === "fs/promises") return {
				specifier: name,
				path
			};
			if ([
				"path",
				"path/posix",
				"path/win32"
			].includes(name)) {
				let selected = name;
				let remaining = path;
				while (remaining.length > 1 && (remaining[0] === "posix" || remaining[0] === "win32")) {
					selected = `path/${remaining[0]}`;
					remaining = remaining.slice(1);
				}
				return {
					specifier: selected,
					path: remaining
				};
			}
			return name === "fs" && path[0] === "promises" && path.length > 1 ? {
				specifier: "fs/promises",
				path: path.slice(1)
			} : {
				specifier: name,
				path
			};
		};
		MUTABLE_BUILTIN_DEFAULTS = new Set([
			...Object.keys(BUILTIN_RESOURCE_METHODS),
			"http",
			"https",
			"child_process",
			"timers",
			"process",
			"path",
			"path/posix",
			"path/win32",
			"url"
		]);
		semanticMutableBuiltinOrigin = (origin, selected = []) => {
			const path = [...origin.importedPath, ...selected];
			if (origin.resolutionMode === "require") return {
				specifier: origin.specifier,
				path
			};
			const specifier = origin.specifier.replace(/^node:/u, "");
			if (!MUTABLE_BUILTIN_DEFAULTS.has(specifier)) return undefined;
			if (path[0] === "default") return {
				specifier,
				path: path.slice(1)
			};
			if (specifier === "process" && (path[0] === "env" || path[0] === "argv")) return {
				specifier,
				path
			};
			return specifier === "fs" && path[0] === "promises" ? {
				specifier,
				path
			} : undefined;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptModuleInterop.js
var TO_ESM, COPY_PROPS, INTRINSICS, createSemanticModuleInterop, identityFunction, unprojectedInitializer, canonicalRoles, controlBodyOperation;
function init_javascriptModuleInterop() {
	return (init_javascriptModuleInterop = __esmMin((() => {
		init_javascriptSemanticState();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticTraversal();
		init_javascriptElectronMemberWrites();
		init_javascriptIntrinsicInvocation();
		init_javascriptSemanticPropertyPaths();
		init_javascriptAstValues();
		init_javascriptSemanticReferenceSources();
		TO_ESM = parseExpression(`(mod, isNodeMode, target) => (
  target = mod != null ? __create(__getProtoOf(mod)) : {},
  __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default")
    ? __defProp(target, "default", {value: mod, enumerable: true}) : target, mod)
)`);
		COPY_PROPS = parseExpression(`(to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function")
    for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
      key = keys[i];
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, {
          get: ((k) => from[k]).bind(null, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
        });
    }
  return to;
}`);
		INTRINSICS = {
			__create: ["Object", "create"],
			__getProtoOf: ["Object", "getPrototypeOf"],
			__defProp: ["Object", "defineProperty"],
			__getOwnPropNames: ["Object", "getOwnPropertyNames"],
			__getOwnPropDesc: ["Object", "getOwnPropertyDescriptor"],
			__hasOwnProp: [
				"Object",
				"prototype",
				"hasOwnProperty"
			]
		};
		createSemanticModuleInterop = (state, options) => {
			const nativeArrayIteration = (array) => semanticKnownArrayIterationAt(array, state);
			const helpers = new Map();
			const origins = new Map();
			const calls = new WeakMap();
			const intrinsicBindings = new Map();
			const writes = [];
			const invalidatedBindings = new Map();
			const invalidatedCalls = new WeakMap();
			const opaqueMutationPath = (node) => {
				let current = node;
				while (current !== undefined) {
					if (t.isFunction(current)) return ["opaque-intrinsic", semanticScopeId("function", current)];
					current = state.parentsByNode.get(current);
				}
				return ["intrinsic"];
			};
			const intrinsicPath = options?.intrinsicPath ?? ((node) => {
				let current = node;
				const visited = new Set();
				const pending = [];
				let suffix = [];
				const finish = (path) => {
					for (const binding of pending) intrinsicBindings.set(binding.id, path === undefined ? null : path.slice(0, path.length - binding.suffixLength));
					return path;
				};
				for (;;) {
					const { root, members } = electronMemberPath(current);
					if (members.some((member) => member === null)) return finish(undefined);
					suffix = [...members, ...suffix];
					for (const global of [
						"Object",
						"Function",
						"Reflect"
					]) if (isUnshadowedGlobal(root, state, global)) return finish([
						"intrinsic",
						global,
						...suffix
					]);
					for (const global of [
						"globalThis",
						"global",
						"window",
						"self"
					]) if (isUnshadowedGlobal(root, state, global)) return finish(["intrinsic", ...suffix]);
					if (!t.isIdentifier(root)) return finish(undefined);
					const binding = resolveSemanticBindingState(state, root, root.name);
					const cached = binding === undefined ? undefined : intrinsicBindings.get(binding.bindingId);
					if (cached !== undefined) return finish(cached === null ? undefined : [...cached, ...suffix]);
					const initializer = semanticStableInitializer(binding, state);
					if (binding === undefined || initializer === undefined || initializer.projection.some((segment) => segment === null) || visited.has(binding.bindingId)) return finish(undefined);
					visited.add(binding.bindingId);
					pending.push({
						id: binding.bindingId,
						suffixLength: suffix.length
					});
					suffix = [...initializer.projection.map(String), ...suffix];
					current = initializer.node;
				}
			});
			const capturedIntrinsic = (node) => {
				const path = intrinsicPath(node);
				if (path === undefined) return undefined;
				const visited = new Set();
				let current = node;
				let capturedAt = node;
				let suffixLength = 0;
				for (;;) {
					const { root, members } = electronMemberPath(current);
					suffixLength += members.length;
					if (!t.isIdentifier(root)) return undefined;
					const binding = resolveSemanticBindingState(state, root, root.name);
					if (binding === undefined) return {
						path,
						capturedAt
					};
					const initializer = semanticStableInitializer(binding, state);
					if (initializer === undefined || (initializer.node.end ?? Infinity) >= (root.start ?? -1) || visited.has(binding.bindingId)) return undefined;
					visited.add(binding.bindingId);
					if (suffixLength === 0) capturedAt = initializer.node;
					suffixLength += initializer.projection.length;
					current = initializer.node;
				}
			};
			const staticString = (node) => {
				if (node === undefined) return undefined;
				const visited = new Set();
				let current = node;
				for (;;) {
					const literal = readExactJavaScriptLiteral(current);
					if (literal.found) return typeof literal.value === "string" ? literal.value : undefined;
					const expression = unwrapJavaScriptExpression(current).node;
					if (!t.isIdentifier(expression)) return undefined;
					const binding = resolveSemanticBindingState(state, expression, expression.name);
					const initializer = semanticStableInitializer(binding, state);
					if (binding === undefined || initializer === undefined || initializer.projection.length !== 0 || (initializer.node.end ?? Infinity) >= (expression.start ?? -1) || visited.has(binding.bindingId)) return undefined;
					visited.add(binding.bindingId);
					current = initializer.node;
				}
			};
			const intrinsicReadChanged = (node, path) => {
				const capture = capturedIntrinsic(node)?.capturedAt ?? node;
				const scope = opaqueMutationPath(capture).join(".");
				const method = path.at(-1);
				const invocationMethod = method === "bind" || method === "call" || method === "apply";
				return writes.some((write) => (write.scope === scope || write.scope === "intrinsic") && write.offset < (capture.start ?? -1) && (write.coverage.covers(path) || invocationMethod && write.coverage.covers([
					"intrinsic",
					"Function",
					"prototype",
					method
				])));
			};
			const resolveBoundIntrinsic = (node) => {
				const visited = new Set();
				const argumentGroups = [];
				const bindReads = [];
				let opaqueArguments = false;
				let receiver;
				let current = node;
				for (;;) {
					current = unwrapJavaScriptExpression(current).node;
					if (t.isIdentifier(current)) {
						const binding = resolveSemanticBindingState(state, current, current.name);
						const initializer = semanticStableInitializer(binding, state);
						if (binding === undefined || initializer === undefined || initializer.projection.length !== 0 || (initializer.node.end ?? Infinity) >= (current.start ?? -1) || visited.has(binding.bindingId)) return undefined;
						visited.add(binding.bindingId);
						current = initializer.node;
						continue;
					}
					if (!t.isCallExpression(current)) return undefined;
					const { root, members } = electronMemberPath(current.callee);
					let bindTarget = root;
					let bindingArguments = expandJavaScriptInvocationArguments(current.arguments, nativeArrayIteration);
					let captured = capturedIntrinsic(current.callee);
					let terminal = captured?.path.at(-1) === "bind";
					let path = captured?.path.slice(0, -1);
					if (members.at(-1) === "bind") {
						if (!terminal && members.length !== 1) return undefined;
						bindReads.push(captured?.capturedAt ?? current.callee);
					} else {
						const invocation = resolveJavaScriptIntrinsicInvocation(current, intrinsicPath, boundIntrinsic, intrinsicReadChanged, nativeArrayIteration);
						if (invocation?.kind !== "known" || invocation.path.join(".") !== "intrinsic.Function.prototype.bind" || invocation.receiver === undefined) return undefined;
						bindTarget = invocation.receiver;
						bindingArguments = invocation.arguments;
						captured = capturedIntrinsic(bindTarget);
						terminal = captured !== undefined;
						path = captured?.path;
					}
					receiver = bindingArguments?.[0];
					const ownArguments = bindingArguments?.slice(1) ?? [];
					opaqueArguments ||= bindingArguments === undefined || t.isSpreadElement(receiver);
					opaqueArguments ||= ownArguments.some((argument) => t.isSpreadElement(argument));
					argumentGroups.push(ownArguments);
					if (!terminal || path === undefined) {
						current = bindTarget;
						continue;
					}
					const boundPath = [...path, "bind"];
					const functionBind = [
						"intrinsic",
						"Function",
						"prototype",
						"bind"
					];
					opaqueArguments ||= bindReads.some((capture) => {
						const scope = opaqueMutationPath(capture).join(".");
						return writes.some((write) => (write.scope === scope || write.scope === "intrinsic") && write.offset < (capture.start ?? -1) && (write.coverage.covers(boundPath) || write.coverage.covers(functionBind)));
					});
					return {
						kind: opaqueArguments ? "opaque" : "known",
						path,
						...receiver === undefined ? {} : { receiver },
						arguments: opaqueArguments ? undefined : argumentGroups.toReversed().flat()
					};
				}
			};
			const activeBoundValues = new WeakSet();
			const boundIntrinsic = (node) => {
				if (activeBoundValues.has(node)) return undefined;
				activeBoundValues.add(node);
				try {
					return resolveBoundIntrinsic(node);
				} finally {
					activeBoundValues.delete(node);
				}
			};
			const isFreshObject = (node) => {
				const visited = new Set();
				let current = node;
				for (;;) {
					current = unwrapJavaScriptExpression(current).node;
					if (t.isObjectExpression(current) || t.isArrayExpression(current) || t.isFunction(current) || t.isClass(current) && !current.decorators?.length || t.isRegExpLiteral(current)) return true;
					if (!t.isIdentifier(current)) return false;
					const binding = resolveSemanticBindingState(state, current, current.name);
					const initializer = unprojectedInitializer(binding, state);
					if (binding === undefined || initializer === undefined || !t.isFunctionDeclaration(initializer) && (initializer.end ?? Infinity) >= (current.start ?? -1) || visited.has(binding.bindingId)) return false;
					visited.add(binding.bindingId);
					current = initializer;
				}
			};
			const helperProof = (binding) => {
				const cached = helpers.get(binding.bindingId);
				if (cached !== undefined) return cached ?? undefined;
				helpers.set(binding.bindingId, null);
				if (state.scopesById.get(binding.scopeId)?.kind !== "program") return undefined;
				const wrapper = unprojectedInitializer(binding, state);
				if (wrapper === undefined) return undefined;
				if (identityFunction(wrapper, state)) {
					const proof = {
						dependencies: [],
						readyAfter: t.isFunctionDeclaration(wrapper) ? -1 : wrapper.end ?? Infinity,
						identity: true
					};
					helpers.set(binding.bindingId, proof);
					return proof;
				}
				const wrapperRoles = canonicalRoles(wrapper, TO_ESM, state);
				const copyBinding = wrapperRoles?.get("__copyProps");
				const copy = unprojectedInitializer(copyBinding, state);
				const copyRoles = copy === undefined ? undefined : canonicalRoles(copy, COPY_PROPS, state);
				if (wrapperRoles === undefined || copyRoles === undefined || copy === undefined) return undefined;
				const dependencies = [];
				let readyAfter = Math.max(wrapper.end ?? Infinity, copy.end ?? Infinity);
				for (const roles of [wrapperRoles, copyRoles]) for (const [role, dependency] of roles) {
					const expected = INTRINSICS[role];
					if (expected === undefined) continue;
					const initializer = unprojectedInitializer(dependency, state);
					const captured = initializer === undefined ? undefined : capturedIntrinsic(initializer);
					if (initializer === undefined || captured === undefined || JSON.stringify(captured.path) !== JSON.stringify(["intrinsic", ...expected])) return undefined;
					readyAfter = Math.max(readyAfter, initializer.end ?? Infinity);
					dependencies.push(captured);
					if (role === "__hasOwnProp") dependencies.push({ path: [...captured.path, "call"] });
				}
				dependencies.push({ path: [
					"intrinsic",
					"Function",
					"prototype",
					"bind"
				] }, { path: [
					"intrinsic",
					"Function",
					"prototype",
					"call"
				] });
				const proof = {
					dependencies,
					identity: false,
					readyAfter
				};
				helpers.set(binding.bindingId, proof);
				return proof;
			};
			const provenCall = (node) => {
				if (!t.isCallExpression(node) || !t.isIdentifier(node.callee)) return undefined;
				const helper = resolveSemanticBindingState(state, node.callee, node.callee.name);
				const proof = helper === undefined ? undefined : helperProof(helper);
				const input = node.arguments[0];
				const mode = node.arguments[1];
				const literalMode = mode === undefined ? {
					found: true,
					value: false
				} : t.isExpression(mode) ? readExactJavaScriptLiteral(mode) : { found: false };
				if (proof === undefined || proof.readyAfter >= (node.start ?? -1) || !t.isExpression(input) || node.arguments.length > 2 || !literalMode.found) return undefined;
				return {
					input,
					defaultIsModule: !proof.identity && Boolean(literalMode.value),
					dependencies: proof.dependencies.map((dependency) => ({
						...dependency,
						capturedAt: dependency.capturedAt ?? node
					}))
				};
			};
			const callOrigin = (node) => {
				const cached = calls.get(node);
				if (cached !== undefined) return cached;
				const { root, members } = electronMemberPath(node);
				if (!members.every((member) => member !== null)) return undefined;
				const converted = provenCall(root);
				const required = converted === undefined ? undefined : semanticRequireOrigin(converted.input, state)?.origin;
				if (converted === undefined || required === undefined || required.importedPath.length !== 0 || members[0] === "default" && !converted.defaultIsModule) return undefined;
				const result = {
					origin: {
						...required,
						importedPath: members
					},
					dependencies: converted.dependencies,
					defaultIsModule: converted.defaultIsModule
				};
				calls.set(node, result);
				return result;
			};
			const origin = (binding) => {
				const single = semanticStableInitializer(binding, state);
				if (single !== undefined) {
					if (!single.projection.every((key) => typeof key === "string")) return undefined;
					const converted = callOrigin(single.node);
					if (converted?.origin.importedPath.length === 0 && single.projection[0] === "default" && !converted.defaultIsModule) return undefined;
					const result = converted === undefined ? undefined : {
						...converted,
						origin: {
							...converted.origin,
							importedPath: [...converted.origin.importedPath, ...single.projection]
						}
					};
					if (result !== undefined) origins.set(binding.bindingId, result);
					return result;
				}
				const [initial, converted] = binding.initializers;
				if (binding.definitions.length !== 2 || binding.definitions[0]?.kind !== "variable" || binding.definitions[1]?.kind !== "assignment" || binding.initializers.length !== 2 || initial === undefined || converted === undefined || initial.projection.length !== 0 || converted.projection.length !== 0 || state.conditionallySkippedExpressions.has(initial.node)) return undefined;
				const call = converted.node;
				const assignment = state.parentsByNode.get(call);
				const statement = assignment === undefined ? undefined : state.parentsByNode.get(assignment);
				const declaration = state.parentsByNode.get(initial.node);
				const declarationStatement = declaration === undefined ? undefined : state.parentsByNode.get(declaration);
				if (!t.isCallExpression(call) || !t.isIdentifier(call.callee) || !t.isAssignmentExpression(assignment, { operator: "=" }) || assignment.right !== call || !t.isIdentifier(assignment.left, { name: binding.name }) || !t.isExpressionStatement(statement) || !t.isVariableDeclarator(declaration) || !t.isVariableDeclaration(declarationStatement) || state.parentsByNode.get(statement) !== state.parentsByNode.get(declarationStatement) || (initial.node.start ?? Infinity) >= (call.start ?? -1)) return undefined;
				const convertedCall = provenCall(call);
				const input = convertedCall?.input;
				if (!t.isIdentifier(input) || resolveSemanticBindingState(state, input, input.name) !== binding) return undefined;
				const required = semanticRequireOrigin(initial.node, state)?.origin;
				if (required === undefined || required.importedPath.length !== 0) return undefined;
				if (convertedCall === undefined) return undefined;
				const result = {
					origin: required,
					dependencies: convertedCall.dependencies,
					defaultIsModule: convertedCall.defaultIsModule
				};
				origins.set(binding.bindingId, result);
				return result;
			};
			const invalidatedOrigin = (record) => record?.dependencies.some(({ path, capturedAt }) => {
				if (capturedAt === undefined) return true;
				const scope = opaqueMutationPath(capturedAt).join(".");
				return writes.some((write) => (write.scope === scope || write.scope === "intrinsic") && write.offset < (capturedAt.start ?? -1) && write.coverage.covers(path));
			}) ?? false;
			return {
				origin,
				callOrigin,
				intrinsicPath,
				intrinsicInvocation: (node, callablePath = intrinsicPath) => resolveJavaScriptIntrinsicInvocation(node, callablePath, boundIntrinsic, intrinsicReadChanged, nativeArrayIteration),
				boundIntrinsic,
				staticString,
				isFreshObject,
				opaqueMutationPath,
				retainWrite: (node, path) => {
					const coverage = new SemanticPropertyPathCoverage();
					coverage.retain(path[0] === "opaque-intrinsic" ? ["intrinsic"] : path);
					writes.push({
						scope: opaqueMutationPath(node).join("."),
						offset: node.start ?? Infinity,
						coverage
					});
				},
				invalidated: (binding) => {
					const cached = invalidatedBindings.get(binding.bindingId);
					if (cached !== undefined) return cached;
					const result = invalidatedOrigin(origins.get(binding.bindingId));
					invalidatedBindings.set(binding.bindingId, result);
					return result;
				},
				invalidatedCall: (node) => {
					const cached = invalidatedCalls.get(node);
					if (cached !== undefined) return cached;
					const result = invalidatedOrigin(calls.get(node));
					invalidatedCalls.set(node, result);
					return result;
				}
			};
		};
		identityFunction = (node, state) => {
			if (!t.isFunction(node) || node.async || node.generator || runtimeFunctionParameters(node).length !== 1) return false;
			const parameter = runtimeFunctionParameters(node)[0];
			const result = t.isBlockStatement(node.body) ? node.body.body.length === 1 && t.isReturnStatement(node.body.body[0]) ? node.body.body[0].argument : undefined : node.body;
			return t.isIdentifier(parameter) && t.isIdentifier(result) && resolveSemanticBindingState(state, parameter, parameter.name) !== undefined && resolveSemanticBindingState(state, parameter, parameter.name) === resolveSemanticBindingState(state, result, result.name);
		};
		unprojectedInitializer = (binding, state) => {
			const initializer = semanticStableInitializer(binding, state);
			return initializer?.projection.length === 0 ? initializer.node : undefined;
		};
		canonicalRoles = (actual, pattern, state) => {
			const roles = new Map();
			const used = new Map();
			const pending = [{
				actual,
				pattern,
				parent: null
			}];
			while (pending.length !== 0) {
				const pair = pending.pop();
				if (pair === undefined) return undefined;
				const { parent } = pair;
				const controlBody = t.isIfStatement(parent) && (parent.consequent === pair.pattern || parent.alternate === pair.pattern) || t.isForStatement(parent) && parent.body === pair.pattern;
				const node = controlBody ? controlBodyOperation(pair.actual) : pair.actual;
				const expected = controlBody ? controlBodyOperation(pair.pattern) : pair.pattern;
				if (node.type !== expected.type) return undefined;
				const literalKey = parent !== null && (t.isMemberExpression(parent) && !parent.computed && parent.property === expected || t.isObjectProperty(parent) && !parent.computed && parent.key === expected);
				if (t.isIdentifier(expected) && t.isIdentifier(node) && !literalKey) {
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined || roles.has(expected.name) && roles.get(expected.name) !== binding || used.has(binding.bindingId) && used.get(binding.bindingId) !== expected.name) return undefined;
					roles.set(expected.name, binding);
					used.set(binding.bindingId, expected.name);
				}
				const visitorKeys = javaScriptAstChildKeys(expected);
				for (const [key, field] of Object.entries(t.NODE_FIELDS[expected.type] ?? {})) {
					if (visitorKeys.includes(key) || t.isIdentifier(expected) && key === "name" && !literalKey) continue;
					const fallback = Reflect.get(field, "default");
					if (JSON.stringify(Reflect.get(node, key) ?? fallback) !== JSON.stringify(Reflect.get(expected, key) ?? fallback)) return undefined;
				}
				const children = childNodes(node), expectedChildren = childNodes(expected);
				if (children.length !== expectedChildren.length) return undefined;
				for (const [index, child] of children.entries()) {
					const expectedChild = expectedChildren[index];
					if (expectedChild !== undefined) pending.push({
						actual: child,
						pattern: expectedChild,
						parent: expected
					});
				}
			}
			return roles;
		};
		controlBodyOperation = (node) => {
			while (t.isBlockStatement(node) && node.directives.length === 0 && node.body.length === 1) {
				const statement = node.body[0];
				if (statement === undefined) break;
				node = statement;
			}
			return node;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticAmbientWrites.js
/**
* Index source-local writes through ambient identities and stable aliases.
* The shared invocation owner resolves intrinsic aliases, bind/call/apply and
* literal argument spreads. Runtime reachability and arbitrary call effects
* remain unevaluated; a visible possible write is sufficient.
*/
function* indexJavaScriptAmbientWritesSteps(program, state, observeOpaqueInvocation, observeWriteSite) {
	const ambientReads = createAmbientPathResolver(state, false);
	const browserReceiverMethods = new Set();
	const storedSites = new WeakSet();
	const storedReferences = [];
	const writes = [];
	const targets = [];
	const escapes = [];
	const stores = new WeakMap();
	const interop = createSemanticModuleInterop(state, { intrinsicPath: (node) => {
		const [path] = ambientReads(node).paths;
		return path?.[0] === "global" && path.every((key) => key !== null) ? ["intrinsic", ...path.slice(1)] : undefined;
	} });
	const ambientWrites = createAmbientPathResolver(state, true, {
		stores,
		freshObject: interop.isFreshObject,
		prototypeTarget: (node) => {
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return undefined;
			const invocation = interop.intrinsicInvocation(node);
			if (invocation?.kind !== "known" || invocation.path.length !== 3 || !["Object", "Reflect"].includes(invocation.path[1] ?? "") || invocation.path[2] !== "getPrototypeOf") return undefined;
			const target = invocation.arguments?.[0];
			return t.isNode(target) && !t.isSpreadElement(target) ? target : undefined;
		}
	});
	yield* collectJavaScriptIdentityWritesSteps(program, state.erasedSyntaxNodes, (root, kind, writeSite) => {
		if (kind === "opaque-call") return [];
		observeWriteSite?.(writeSite);
		if (kind === "binding") return t.isIdentifier(root) && isUnshadowedGlobal(root, state, root.name) ? [["global", root.name]] : [];
		if (!storedSites.has(writeSite)) {
			storedSites.add(writeSite);
			for (const source of semanticIterationSources(writeSite, state.parentsByNode.get(writeSite) ?? null)) {
				if (source.kind === "reference-store") storedReferences.push(source);
			}
		}
		const id = targets.push({
			node: root,
			capture: writeSite
		}) - 1;
		return [["pending-target", String(id)]];
	}, interop.intrinsicInvocation, interop.staticString, interop.isFreshObject, (node, path) => {
		writes.push({
			node,
			path
		});
	}, (node, invocation) => {
		observeOpaqueInvocation?.(node);
		const retainEscape = (target, browserReceiver = false) => {
			escapes.push({
				target,
				node,
				browserReceiver
			});
		};
		for (const argument of t.isTaggedTemplateExpression(node) ? node.quasi.expressions : node.arguments) if (t.isNode(argument)) retainEscape(t.isSpreadElement(argument) ? argument.argument : argument);
		const callee = unwrapJavaScriptExpression(t.isTaggedTemplateExpression(node) ? node.tag : node.callee).node;
		const browserMethod = invocation?.kind === "known" && invocation.path.length === 2 && ["open", "fetch"].includes(invocation.path[1] ?? "") ? invocation.path[1] : undefined;
		if (!t.isNewExpression(node) && (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && !(invocation?.kind === "known" && ["Object", "Reflect"].includes(invocation.path[1] ?? ""))) {
			if (browserMethod !== undefined) browserReceiverMethods.add(browserMethod);
			retainEscape(callee.object, browserMethod !== undefined);
		}
	});
	const pendingStores = new Set(storedReferences);
	const dependents = new WeakMap();
	while (pendingStores.size > 0) {
		const source = pendingStores.values().next().value;
		if (source === undefined) break;
		pendingStores.delete(source);
		if (source.target === undefined) continue;
		const identities = new Map();
		ambientWrites(source.target, source.mutation, false, [], (node, path) => {
			identities.set(node, identities.has(node) ? joinAmbientProjection(identities.get(node), path) : path);
		});
		for (const [node, path] of identities) {
			const users = dependents.get(node) ?? new Map();
			users.set(source, path);
			dependents.set(node, users);
		}
		for (const [node, path] of identities) {
			const entries = stores.get(node) ?? new Map();
			const previous = entries.get(source);
			const joined = entries.has(source) ? joinAmbientProjection(previous, path) : path;
			if (entries.has(source) && (previous === undefined || joined !== undefined && previous.every((key, index) => key === joined[index]))) continue;
			entries.set(source, joined);
			stores.set(node, entries);
			for (const [dependent, reached] of dependents.get(node) ?? []) {
				const stored = storedValueProjection(reached, source, joined, false);
				if (stored !== null && stored?.length !== 0) pendingStores.add(dependent);
			}
		}
		yield;
	}
	for (const source of storedReferences) {
		if (source.target === undefined) continue;
		const receiver = ambientWrites(source.target.object, source.mutation);
		if (receiver.ownership !== "local") {
			state.escapingReferenceStores.add(source.target);
			escapes.push({
				node: source.mutation,
				target: source.node,
				browserReceiver: false,
				projection: source.projection.map((key) => key === null || typeof key === "object" ? null : String(key))
			});
		}
	}
	for (const { node, path } of writes) {
		const target = path[0] === "pending-target" ? targets[Number(path[1])] : undefined;
		const paths = target === undefined ? [path] : ambientWrites(target.node, target.capture).paths.map((identity) => [...identity, ...path.slice(2)]);
		for (const resolved of paths) {
			retainSemanticAmbientEffect(state, "write", resolved, node);
		}
	}
	const resolverReceivers = [];
	for (const effect of escapes) {
		const { node, target } = effect;
		const callee = t.isCallExpression(node) || t.isOptionalCallExpression(node) ? unwrapJavaScriptExpression(node.callee).node : undefined;
		if ((t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && callee.object === target && t.isIdentifier(target, { name: "require" }) && isUnshadowedGlobal(target, state, "require") && semanticStaticPropertyKey(callee.property, callee.computed) === "resolve") {
			resolverReceivers.push(effect);
			continue;
		}
		retainEscapeEffect(effect);
	}
	for (const effect of resolverReceivers) {
		const { node } = effect;
		if ((t.isCallExpression(node) || t.isOptionalCallExpression(node)) && !state.ambientWrites.covers([
			"global",
			"require",
			"resolve"
		]) && !state.ambientEscapes.covers([
			"global",
			"require",
			"resolve"
		]) && semanticRequireLoaderAt(node, state, new Set()) === "commonjs-loader") continue;
		retainEscapeEffect(effect);
	}
	function retainEscapeEffect({ node, target, browserReceiver, projection }) {
		const resolved = ambientWrites(target, node, true, projection);
		if (browserReceiver && resolved.ownership === "ambient" && resolved.paths.length > 0 && resolved.paths.every((path) => path.length === 1 && path[0] === "global")) state.retainedGlobalCallReceivers.add(target);
		for (const path of resolved.paths) if (!(browserReceiver && path.length === 1 && path[0] === "global")) {
			retainSemanticAmbientEffect(state, "escape", path, node);
		}
	}
	if ([...browserReceiverMethods].some((method) => state.ambientWrites.covers(["global", method]))) state.ambientEscapes.retain(["global", null]);
}
var GLOBAL_OBJECT_NAMES, globalObjectName, canonicalAmbientPath, retainedAmbientEffects, retainSemanticAmbientEffect, storedValueProjection, joinAmbientProjection, createAmbientPathResolver, globalReferenceNamespace, isUnmodifiedGlobalReference, createGlobalReferenceReader, isUnmodifiedImportMetaUrl;
function init_javascriptSemanticAmbientWrites() {
	return (init_javascriptSemanticAmbientWrites = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptElectronMemberWrites();
		init_javascriptModuleInterop();
		init_javascriptSemanticState();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticIterationSources();
		init_javascriptSemanticPropertyPaths();
		init_javascriptSemanticReturnedReferences();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticReferenceSources();
		GLOBAL_OBJECT_NAMES = [
			"globalThis",
			"global",
			"window",
			"self"
		];
		globalObjectName = (node, state) => GLOBAL_OBJECT_NAMES.find((name) => isUnshadowedGlobal(node, state, name));
		canonicalAmbientPath = (path) => {
			if (path[0] !== "global") return path;
			let firstProperty = 1;
			while (GLOBAL_OBJECT_NAMES.includes(path[firstProperty] ?? "")) firstProperty += 1;
			return ["global", ...path.slice(firstProperty)];
		};
		retainedAmbientEffects = new WeakMap();
		retainSemanticAmbientEffect = (state, kind, path, node) => {
			const selected = kind === "escape" ? [...path, null] : path;
			const byNode = retainedAmbientEffects.get(state) ?? new Map();
			const keys = byNode.get(node) ?? new Set();
			const key = JSON.stringify([kind, selected]);
			if (keys.has(key)) return false;
			keys.add(key);
			byNode.set(node, keys);
			retainedAmbientEffects.set(state, byNode);
			if (kind === "write") {
				state.ambientWrites.retain(selected);
				state.ambientWriteEffects.push({
					path: selected,
					node
				});
			} else {
				state.ambientEscapes.retain(selected);
				state.ambientEscapeEffects.push({
					path: selected,
					node
				});
			}
			return true;
		};
		storedValueProjection = (suffix, source, path, escapedContents) => {
			if (suffix !== undefined && path !== undefined && (!path.every((key, index) => index >= suffix.length || key === null || suffix[index] === null || key === suffix[index]) || suffix.length < path.length && !escapedContents)) return null;
			return suffix === undefined || path === undefined ? undefined : [...source.projection.map((key) => key === null || typeof key === "object" ? null : String(key)), ...suffix.slice(path.length)];
		};
		joinAmbientProjection = (left, right) => left === undefined || right === undefined || left.length !== right.length ? undefined : left.map((key, index) => key === right[index] ? key : null);
		createAmbientPathResolver = (state, possibleWrites, facts) => {
			const cached = new WeakMap();
			const returnedReferences = createSemanticReturnedReferences(state);
			return (node, capture, escapedContents = false, projection = [], receiver) => {
				const prior = possibleWrites ? undefined : cached.get(node);
				if (prior !== undefined) return prior;
				const result = new Map();
				let hasLocalIdentity = false;
				const unknownReasons = new Set();
				const pending = [{
					node,
					suffix: projection
				}];
				const queue = (item) => {
					if (receiver !== undefined && item.suffix?.length === 0) return;
					pending.push(item);
				};
				const expanded = new WeakMap();
				const retain = (path) => {
					let canonical = canonicalAmbientPath(path);
					for (;;) {
						result.set(JSON.stringify(canonical), canonical);
						if (possibleWrites && canonical[0] === "global" && canonical[2] === "prototype" && canonical[3] === "constructor") {
							canonical = [
								"global",
								canonical[1] ?? null,
								...canonical.slice(4)
							];
							continue;
						}
						if (!possibleWrites || canonical[0] !== "global" || canonical[1] !== null) break;
						canonical = canonicalAmbientPath(["global", ...canonical.slice(2)]);
					}
				};
				while (pending.length > 0) {
					const current = pending.pop();
					if (current === undefined) break;
					const queuedBefore = pending.length;
					const pathsBefore = result.size;
					let resolvedIdentity = false;
					try {
						const { root, members } = electronMemberPath(current.node);
						let suffix = current.suffix === undefined ? undefined : [...members, ...current.suffix];
						if (expanded.has(root)) {
							const previous = expanded.get(root);
							if (previous === undefined) {
								resolvedIdentity = true;
								continue;
							}
							if (suffix !== undefined && previous.length === suffix.length) {
								const joined = joinSemanticPropertyPaths(previous, suffix);
								if (joined === previous) {
									resolvedIdentity = true;
									continue;
								}
								suffix = joined;
							} else suffix = undefined;
							if (!possibleWrites) {
								const unresolved = {
									paths: [],
									ownership: "unknown",
									unknownReasons: ["widened-projection"]
								};
								cached.set(node, unresolved);
								return unresolved;
							}
						}
						expanded.set(root, suffix);
						if (suffix === undefined || suffix.includes(null)) unknownReasons.add("widened-projection");
						if (suffix === undefined && !possibleWrites) continue;
						const continueWith = (node, path = suffix) => queue({
							node,
							suffix: path,
							...current.readsAtSelf && { readsAtSelf: true }
						});
						const continueReturned = (callee, path) => {
							const returned = returnedReferences(callee);
							unknownReasons.add("unresolved-call");
							for (const source of returned.references) continueWith(source.node, path === undefined ? undefined : [...source.projection.map((key) => key === null || typeof key === "object" ? null : String(key)), ...path]);
						};
						if (!t.isIdentifier(root) && facts?.freshObject(root)) {
							receiver?.(root, suffix);
							if (suffix?.length === 0) {
								hasLocalIdentity = true;
								resolvedIdentity = true;
							}
							for (const [source, path] of facts?.stores.get(root) ?? []) {
								const stored = storedValueProjection(suffix, source, path, escapedContents);
								if (stored === null) continue;
								queue({
									node: source.node,
									readsAtSelf: true,
									suffix: stored
								});
							}
						}
						if (t.isMetaProperty(root) && root.meta.name === "import" && root.property.name === "meta") {
							retain(["import-meta", ...suffix ?? []]);
							resolvedIdentity = true;
							continue;
						}
						if (t.isIdentifier(root)) {
							if (isUnshadowedGlobal(root, state, "module")) {
								retain(["commonjs-module", ...suffix ?? []]);
								resolvedIdentity = true;
								continue;
							}
							if (globalObjectName(root, state) !== undefined) {
								retain(["global", ...suffix ?? []]);
								resolvedIdentity = true;
								continue;
							}
							if (isUnshadowedGlobal(root, state, root.name)) {
								retain([
									"global",
									root.name,
									...suffix ?? []
								]);
								resolvedIdentity = true;
								continue;
							}
							const binding = resolveSemanticBindingState(state, root, root.name);
							if (binding === undefined) continue;
							const stable = possibleWrites ? undefined : semanticStableInitializer(binding, state);
							const readAt = current.readsAtSelf ? root : capture;
							const atRead = possibleWrites && readAt !== undefined ? semanticBindingAtRead(binding, readAt, state.parentsByNode) : undefined;
							const selected = atRead?.binding ?? binding;
							if (possibleWrites && atRead?.hasDefiniteInitializer === false) unknownReasons.add("unresolved-value");
							const initializers = possibleWrites ? [...selected.initializers, ...selected.referenceInitializers] : stable === undefined ? [] : [stable];
							for (const initializer of initializers) {
								if (semanticReferenceSourcesInactive(initializer, state)) continue;
								const path = semanticCopiedReferencePath(initializer, suffix ?? [null], escapedContents ? "escape" : "identity");
								if (path === null) continue;
								queue({
									node: initializer.node,
									readsAtSelf: true,
									suffix: suffix === undefined || semanticReferenceIterationUnknown(initializer, state) ? undefined : path.map((key) => key === null || typeof key === "object" ? null : String(key))
								});
							}
							continue;
						}
						if (possibleWrites && t.isNewExpression(root) && (suffix?.[0] === "__proto__" || suffix?.[0] === "constructor")) {
							continueWith(root.callee, suffix[0] === "__proto__" ? ["prototype", ...suffix.slice(1)] : suffix.slice(1));
							continue;
						}
						const prototypeTarget = possibleWrites ? facts?.prototypeTarget(root) : undefined;
						if (prototypeTarget !== undefined) {
							continueWith(prototypeTarget, suffix === undefined ? undefined : ["__proto__", ...suffix]);
							continue;
						}
						if (possibleWrites && (t.isCallExpression(root) || t.isOptionalCallExpression(root) || t.isNewExpression(root) || t.isTaggedTemplateExpression(root) || escapedContents && (t.isFunction(root) || t.isClass(root)))) {
							continueReturned(t.isFunction(root) || t.isClass(root) ? root : t.isTaggedTemplateExpression(root) ? root.tag : root.callee, suffix);
							continue;
						}
						if (possibleWrites && t.isConditionalExpression(root)) {
							continueWith(root.consequent);
							continueWith(root.alternate);
							continue;
						}
						if (possibleWrites && t.isLogicalExpression(root)) {
							continueWith(root.left);
							continueWith(root.right);
							continue;
						}
						if (possibleWrites && t.isSequenceExpression(root)) {
							const value = root.expressions.at(-1);
							if (value !== undefined) continueWith(value);
							continue;
						}
						if (possibleWrites && t.isAssignmentExpression(root) && root.operator === "=") {
							continueWith(root.right);
							continue;
						}
						const key = suffix?.[0];
						if (escapedContents && suffix?.length === 0) {
							if (t.isObjectExpression(root)) {
								for (const property of root.properties) if (t.isSpreadElement(property)) continueWith(property.argument, [null]);
								else if (t.isObjectProperty(property) && t.isExpression(property.value)) continueWith(property.value, []);
								else if (t.isObjectMethod(property) && property.kind === "get") continueReturned(property, []);
								continue;
							}
							if (t.isArrayExpression(root)) {
								for (const element of root.elements) if (t.isSpreadElement(element)) continueWith(element.argument, []);
								else if (t.isExpression(element)) continueWith(element, []);
								continue;
							}
						}
						if (suffix !== undefined && key === undefined) continue;
						if (t.isObjectExpression(root)) {
							if (possibleWrites) {
								for (const property of root.properties) {
									if (t.isSpreadElement(property)) continueWith(property.argument);
									else if (t.isObjectProperty(property) && t.isExpression(property.value) || t.isObjectMethod(property) && property.kind === "get") {
										const ownKey = semanticStaticPropertyKey(property.key, property.computed);
										if (suffix === undefined || key === null || ownKey === null || ownKey === key) {
											if (t.isObjectMethod(property)) continueReturned(property, suffix?.slice(1));
											else if (t.isExpression(property.value)) continueWith(property.value, suffix?.slice(1));
										}
									}
								}
							} else if (suffix !== undefined && key !== null && root.properties.every((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) !== null)) {
								const property = root.properties.findLast((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === key);
								if (t.isObjectProperty(property) && t.isExpression(property.value)) continueWith(property.value, suffix.slice(1));
							}
						} else if (t.isArrayExpression(root)) {
							if (suffix === undefined) {
								for (const element of root.elements) if (t.isSpreadElement(element)) continueWith(element.argument);
								else if (t.isExpression(element)) continueWith(element);
							} else if (!root.elements.some(t.isSpreadElement)) {
								const index = Number(key);
								if (key === null && possibleWrites) {
									for (const element of root.elements) if (t.isExpression(element)) continueWith(element, suffix.slice(1));
								} else if (key !== null && Number.isInteger(index) && index >= 0 && String(index) === key) {
									const element = root.elements[index];
									if (t.isExpression(element)) continueWith(element, suffix.slice(1));
								}
							}
						}
					} finally {
						if (!resolvedIdentity && pending.length === queuedBefore && result.size === pathsBefore) unknownReasons.add("unresolved-value");
					}
				}
				const paths = [...result.values()];
				if (paths.length > 0 && hasLocalIdentity) unknownReasons.add("mixed-identities");
				const resolution = {
					paths,
					ownership: unknownReasons.size > 0 ? "unknown" : paths.length > 0 ? "ambient" : hasLocalIdentity ? "local" : "unknown",
					unknownReasons: [...unknownReasons]
				};
				if (!possibleWrites) cached.set(node, resolution);
				return resolution;
			};
		};
		globalReferenceNamespace = (callee, state, path) => {
			const { root, members } = electronMemberPath(callee);
			const matches = (expected) => members.length === expected.length && members.every((key, index) => key === expected[index]);
			if (isUnshadowedGlobal(root, state, path[0]) && matches(path.slice(1))) return null;
			const namespace = globalObjectName(root, state);
			return namespace !== undefined && matches(path) ? namespace : undefined;
		};
		isUnmodifiedGlobalReference = (callee, state, name) => {
			const path = typeof name === "string" ? [name] : name;
			if (state.ambientWrites.covers(["global", ...path])) return false;
			const namespace = globalReferenceNamespace(callee, state, path);
			return namespace !== undefined && (namespace === null || !state.ambientWrites.covers(["global", namespace]));
		};
		createGlobalReferenceReader = (state, path) => {
			const selected = ["global", ...path];
			let generation = -1;
			const byNamespace = new Map();
			const matches = (effect, target) => effect.path.length <= target.length && effect.path.every((key, index) => semanticPropertyPathKeyMatches(key, target[index]));
			return (callee) => {
				const namespace = globalReferenceNamespace(callee, state, path);
				if (namespace === undefined) return { status: "unrelated" };
				if (!state.ambientWrites.covers(selected) && (namespace === null || !state.ambientWrites.covers(["global", namespace]))) return { status: "unmodified" };
				if (generation !== state.ambientWriteEffects.length) {
					generation = state.ambientWriteEffects.length;
					byNamespace.clear();
				}
				let effects = byNamespace.get(namespace);
				if (effects === undefined) {
					effects = state.ambientWriteEffects.filter((effect) => matches(effect, selected) || namespace !== null && matches(effect, ["global", namespace]));
					byNamespace.set(namespace, effects);
				}
				if (effects.length === 0) return { status: "unknown" };
				const active = effects.filter((effect) => semanticEffectTiming(callee, effect.node, state) !== "after");
				if (active.length === 0) return { status: "unmodified" };
				if (active.some((effect) => effect.path.length !== selected.length || !effect.path.every((key, index) => key === selected[index]))) return { status: "unknown" };
				let replacement;
				for (const effect of active) {
					const write = effect.node;
					const writeNamespace = t.isAssignmentExpression(write) ? globalReferenceNamespace(write.left, state, path) : undefined;
					if (t.isAssignmentExpression(write, { operator: "=" }) && writeNamespace !== undefined && (writeNamespace === null || !state.ambientWrites.covers(["global", writeNamespace])) && semanticDefiniteEffectPrecedesReference(write, callee, state.parentsByNode) && (replacement === undefined || semanticDefiniteEffectPrecedesReference(replacement, write, state.parentsByNode))) replacement = write;
				}
				if (replacement === undefined) return { status: "unknown" };
				const confirmed = replacement;
				if (active.some((effect) => effect.node !== confirmed && semanticEffectTiming(confirmed, effect.node, state) !== "before" && (effect.node === undefined || !semanticDefiniteEffectPrecedesReference(effect.node, confirmed, state.parentsByNode)))) return { status: "unknown" };
				return {
					status: "replacement",
					value: confirmed.right
				};
			};
		};
		isUnmodifiedImportMetaUrl = (node, state) => isImportMetaUrl(node) && !state.ambientWrites.covers(["import-meta", "url"]);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticOpaqueEffects.js
/** Rebinding requires lexical visibility. Object references can remain reachable
* through aliases even where the original name is shadowed or out of block scope.
* Without a disjointness proof, consider their enclosing activation and closures.
* Queries retain no binding-by-eval table. */
function* semanticOpaqueBindingEffects(binding, state, kind = "binding") {
	if (state.opaqueEffects.byScope.size === 0) return;
	const pending = [kind === "reference" ? activation(binding.scopeId, state) : binding.scopeId];
	while (pending.length > 0) {
		const scope = pending.pop();
		for (const node of state.opaqueEffects.byScope.get(scope) ?? []) if (kind === "reference" || resolveSemanticBindingState(state, node, binding.name)?.bindingId === binding.bindingId) yield node;
		for (const child of state.opaqueEffects.children.get(scope) ?? []) pending.push(child);
	}
}
var indexSemanticOpaqueEffects, createSemanticOpaqueGlobalObserver, semanticOpaqueGlobalMayHaveChanged, semanticBindingMayHaveOpaqueEffect, semanticOpaqueNameMayHaveChanged, semanticBindingCanBeRebound, semanticOpaqueBindingReadMayHaveChanged, activation, strictEval;
function init_javascriptSemanticOpaqueEffects() {
	return (init_javascriptSemanticOpaqueEffects = __esmMin((() => {
		init_javascriptSourceParser();
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptModuleInterop();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticState();
		indexSemanticOpaqueEffects = (candidates, state) => {
			for (const { node, scopeId } of candidates) {
				const callee = unwrapJavaScriptExpression(node.callee).node;
				if (!isUnshadowedGlobal(callee, state, "eval")) continue;
				state.opaqueEffects.sites.add(node);
				if (!strictEval(node, state)) state.opaqueEffects.sloppySites.add(node);
				const sites = state.opaqueEffects.byScope.get(scopeId) ?? [];
				sites.push(node);
				state.opaqueEffects.byScope.set(scopeId, sites);
				let scope = state.scopesById.get(scopeId);
				while (scope?.parentScopeId != null) {
					const children = state.opaqueEffects.children.get(scope.parentScopeId) ?? new Set();
					if (children.has(scope.scopeId)) break;
					children.add(scope.scopeId);
					state.opaqueEffects.children.set(scope.parentScopeId, children);
					scope = state.scopesById.get(scope.parentScopeId);
				}
			}
		};
		createSemanticOpaqueGlobalObserver = (state) => {
			if (!state.opaqueEffects.mayReferenceGlobalEval) return undefined;
			const ambientPaths = createAmbientPathResolver(state, true);
			let invocationSite;
			const interop = createSemanticModuleInterop(state, { intrinsicPath: (node) => {
				const paths = ambientPaths(node, invocationSite).paths;
				const path = paths.find((path) => path[1] === "eval") ?? paths[0];
				if (path?.[0] !== "global" || path.some((key) => key === null)) return undefined;
				return path[1] === "eval" ? ["intrinsic", ...path] : ["intrinsic", ...path.slice(1)];
			} });
			return (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				invocationSite = node;
				const invocation = interop.intrinsicInvocation(node);
				if (invocation?.path.join(".") === "intrinsic.global.eval") state.opaqueEffects.globalSites.push(node);
			};
		};
		semanticOpaqueGlobalMayHaveChanged = (read, state) => state.opaqueEffects.globalSites.some((effect) => semanticEffectTiming(read, effect, state) !== "after");
		semanticBindingMayHaveOpaqueEffect = (binding, state, read, kind = "binding") => {
			if (state.opaqueEffects.byScope.size === 0) return false;
			for (const effect of semanticOpaqueBindingEffects(binding, state, kind)) if (read === undefined || semanticEffectTiming(read, effect, state) !== "after" && !semanticBindingEffectFollowsCapture(binding, read, effect, state.parentsByNode) && !(kind === "binding" && semanticBindingEffectFollowsRead(binding, read, effect, state.parentsByNode))) return true;
			return false;
		};
		semanticOpaqueNameMayHaveChanged = (read, state, binding) => {
			if (state.opaqueEffects.byScope.size === 0) return false;
			const visible = new Set();
			let node = read;
			while (node !== undefined) {
				const scope = state.scopeByNode.get(node);
				if (scope !== undefined) {
					let current = scope;
					while (current !== undefined) {
						visible.add(current.scopeId);
						current = current.parentScopeId === null ? undefined : state.scopesById.get(current.parentScopeId);
					}
					break;
				}
				node = state.parentsByNode.get(node);
			}
			for (const [scopeId, sites] of state.opaqueEffects.byScope) {
				let scope = state.scopesById.get(scopeId);
				while (scope !== undefined && scope.kind !== "function" && scope.kind !== "program") scope = scope.parentScopeId === null ? undefined : state.scopesById.get(scope.parentScopeId);
				if (scope !== undefined && visible.has(scope.scopeId) && (binding === undefined || activation(binding.scopeId, state) !== scope.scopeId) && sites.some((effect) => state.opaqueEffects.sloppySites.has(effect) && (binding === undefined || resolveSemanticBindingState(state, effect, binding.name)?.bindingId === binding.bindingId) && semanticEffectTiming(read, effect, state) !== "after" && !semanticReadPrecedesEffectWithinActivation(read, effect, state.parentsByNode))) return true;
			}
			return false;
		};
		semanticBindingCanBeRebound = (binding) => binding.mutable || binding.definitions.some(({ kind }) => kind === "function" || kind === "class") && binding.initializers.some(({ node }) => t.isFunctionDeclaration(node) || t.isClassDeclaration(node));
		semanticOpaqueBindingReadMayHaveChanged = (binding, read, state) => semanticBindingCanBeRebound(binding) && semanticBindingMayHaveOpaqueEffect(binding, state, read) || semanticOpaqueNameMayHaveChanged(read, state, binding);
		activation = (scopeId, state) => {
			let scope = state.scopesById.get(scopeId);
			while (scope !== undefined && scope.kind !== "function" && scope.kind !== "program" && scope.parentScopeId !== null) scope = state.scopesById.get(scope.parentScopeId);
			return scope?.scopeId ?? scopeId;
		};
		strictEval = (site, state) => {
			for (let node = site; node !== undefined; node = state.parentsByNode.get(node)) {
				if (t.isClass(node) || t.isProgram(node) && javaScriptProgramStrictness(node) === "strict") return true;
				const directives = t.isFunction(node) && t.isBlockStatement(node.body) ? node.body.directives : [];
				if (directives.some(({ value }) => value.value === "use strict")) return true;
			}
			return false;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptNetworkRequests.js
var isFetchCall, isBrowserNetworkRequest, isXhrOpenRequest, createXhrOpenRequestQuery;
function init_javascriptNetworkRequests() {
	return (init_javascriptNetworkRequests = __esmMin((() => {
		init_javascriptSemanticTraversal();
		init_javascriptAstValues();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticOpaqueEffects();
		init_javascriptSemanticState();
		init_javascriptSemanticAmbientWrites();
		isFetchCall = (node, bindings) => (t.isCallExpression(node) || t.isOptionalCallExpression(node)) && isUnmodifiedGlobalReference(node.callee, bindings, "fetch");
		isBrowserNetworkRequest = (node, bindings) => isFetchCall(node, bindings) || t.isNewExpression(node) && (isUnmodifiedGlobalReference(node.callee, bindings, "WebSocket") || isUnmodifiedGlobalReference(node.callee, bindings, "EventSource")) || (t.isCallExpression(node) || t.isOptionalCallExpression(node)) && isUnmodifiedGlobalReference(node.callee, bindings, ["navigator", "sendBeacon"]);
		isXhrOpenRequest = (node, bindings, index) => {
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return false;
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee) || semanticStaticPropertyName(callee.property, callee.computed) !== "open") return false;
			if (["XMLHttpRequest", "Object"].some((owner) => ["open", "__proto__"].some((member) => bindings.ambientWrites.covers([
				"global",
				owner,
				"prototype",
				member
			]) || bindings.ambientEscapes.covers([
				"global",
				owner,
				"prototype",
				member
			])))) return false;
			let receiver = unwrapJavaScriptExpression(callee.object).node;
			const seen = new Set();
			while (t.isIdentifier(receiver)) {
				if (index !== undefined && (index.referenceMayHaveChangedAt(node, receiver, ["open"]) || index.referenceMayHaveChangedAt(node, receiver, ["__proto__"]))) return false;
				const binding = resolveSemanticBindingState(bindings, receiver, receiver.name);
				if (binding === undefined || seen.has(binding.bindingId)) return false;
				seen.add(binding.bindingId);
				const initializer = semanticStableInitializer(binding, bindings);
				if (initializer === undefined || initializer.projection.length !== 0 || !semanticBindingAtRead(binding, receiver, bindings.parentsByNode).hasDefiniteInitializer) return false;
				receiver = unwrapJavaScriptExpression(initializer.node).node;
			}
			if (!t.isNewExpression(receiver) || !isUnmodifiedGlobalReference(receiver.callee, bindings, "XMLHttpRequest") || semanticOpaqueGlobalMayHaveChanged(callee, bindings)) return false;
			return index === undefined && seen.size > 0 ? undefined : true;
		};
		createXhrOpenRequestQuery = (index) => (node) => {
			const proof = isXhrOpenRequest(node, index.bindings);
			if (proof !== undefined) return proof;
			completeSemanticSteps(index.indexMemberMutationFactsSteps());
			return isXhrOpenRequest(node, index.bindings, index) === true;
		};
	})))();
}

//#endregion
//#region dist/domain/jsonStringByteLength.js
var jsonStringByteLength;
function init_jsonStringByteLength() {
	return (init_jsonStringByteLength = __esmMin((() => {
		jsonStringByteLength = (value, budget = Number.POSITIVE_INFINITY) => {
			let bytes = 2;
			for (let index = 0; index < value.length && bytes <= budget; index++) {
				const unit = value.charCodeAt(index);
				if (unit === 34 || unit === 92) bytes += 2;
				else if (unit < 32) bytes += unit === 8 || unit === 9 || unit === 10 || unit === 12 || unit === 13 ? 2 : 6;
				else if (unit < 128) bytes += 1;
				else if (unit < 2048) bytes += 2;
				else if (unit >= 55296 && unit <= 56319) {
					const next = value.charCodeAt(index + 1);
					if (next >= 56320 && next <= 57343) {
						bytes += 4;
						index++;
					} else bytes += 6;
				} else if (unit >= 56320 && unit <= 57343) bytes += 6;
				else bytes += 3;
			}
			return bytes;
		};
	})))();
}

//#endregion
//#region dist/domain/jsonValueByteLength.js
var jsonValueByteLength;
function init_jsonValueByteLength() {
	return (init_jsonValueByteLength = __esmMin((() => {
		init_jsonStringByteLength();
		jsonValueByteLength = (value, budget = Number.POSITIVE_INFINITY) => {
			if (typeof value === "string") return jsonStringByteLength(value, budget);
			if (Array.isArray(value)) {
				let bytes = 2 + Math.max(0, value.length - 1);
				for (const child of value) {
					if (bytes > budget) break;
					bytes += jsonValueByteLength(child, budget - bytes);
				}
				return bytes;
			}
			if (value !== null && typeof value === "object") {
				const keys = Object.keys(value);
				let bytes = 2 + Math.max(0, keys.length - 1);
				for (const key of keys) {
					if (bytes > budget) break;
					bytes += jsonStringByteLength(key, budget - bytes) + 1;
					if (bytes <= budget) bytes += jsonValueByteLength(value[key], budget - bytes);
				}
				return bytes;
			}
			return typeof value === "number" && !Number.isFinite(value) ? 4 : String(value).length;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptAnalysisResourceControls.js
var JAVASCRIPT_STATIC_FACT_BYTES, JAVASCRIPT_ANALYSIS_TRANSFER_RECORD_BYTES, JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS, JAVASCRIPT_WORKER_HEAP_MIB_MINIMUM, JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM, JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM, HEAP_DOES_NOT_RAISE, javaScriptWorkerHeapRemediation, JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS, JAVASCRIPT_PARENT_RESULT_BUDGET_REMEDIATION, JAVASCRIPT_PARENT_CHECKPOINT_HEAP_REMEDIATION, javaScriptWorkerHeapExhaustionRecovery, semanticControl, semanticAdjustment, javaScriptSemanticCeilingCoverage, javaScriptAnalysisCoverageLimits, javaScriptAnalysisResourceControlsSchema;
function init_javascriptAnalysisResourceControls() {
	return (init_javascriptAnalysisResourceControls = __esmMin((() => {
		JAVASCRIPT_STATIC_FACT_BYTES = 8 * 1024 * 1024;
		JAVASCRIPT_ANALYSIS_TRANSFER_RECORD_BYTES = 8 * 1024 * 1024;
		JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS = {
			heapMb: 1024,
			timeoutMs: 3e5,
			semanticNodes: 1e5,
			semanticNodesPerFile: 2e4,
			semanticUnknowns: 1e5,
			semanticUnknownsPerFile: 2e4
		};
		JAVASCRIPT_WORKER_HEAP_MIB_MINIMUM = 128;
		JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM = 16384;
		JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM = 1e6;
		HEAP_DOES_NOT_RAISE = "Raising max_heap_mb does not raise the parent result budget, transfer record or transfer file byte ceilings, the CLI/MCP process heap, or fixed parser limits.";
		javaScriptWorkerHeapRemediation = (heapMb) => {
			const bounds = `an integer from ${String(128)} to ${String(JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM)} (default ${String(JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.heapMb)} MiB)`;
			const adjustment = heapMb >= 16384 ? `max_heap_mb is already ${String(heapMb)} MiB, the maximum ${String(JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM)}. Do not increase it further.` : `Increase max_heap_mb (CLI: rea analyze-javascript-application <input_path> --max-heap-mb <mebibytes>), ${bounds}.`;
			return `${adjustment} The effective worker heap for this analysis is ${String(heapMb)} MiB. A changed max_heap_mb applies on the next analysis, which starts a new worker. It does not change a worker that is already running, and it does not require restarting the REA server. ${HEAP_DOES_NOT_RAISE} On Bun, V8 heap flags are ignored: Windows limits the analyzer's committed memory to max_heap_mb plus a 512 MiB reserve, and other Bun hosts enforce no analyzer heap limit.`;
		};
		JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS = "On Node, set NODE_OPTIONS (for example --max-old-space-size=<MiB>) in the environment that starts the CLI or MCP server, then restart that process,";
		JAVASCRIPT_PARENT_RESULT_BUDGET_REMEDIATION = `This limit belongs to the parent result budget. That budget follows the parent V8 heap limit. Increasing max_heap_mb does not raise it. ${JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS} to raise the parent heap and this budget. Use the retained static facts or analyze fewer source files.`;
		JAVASCRIPT_PARENT_CHECKPOINT_HEAP_REMEDIATION = `This limit belongs to the parent process heap. Increasing max_heap_mb does not raise it. max_heap_mb changes only the isolated analyzer, on the next analysis, by starting a new worker. ${JAVASCRIPT_PARENT_HEAP_NODE_OPTIONS} to raise the parent heap and admit this checkpoint.`;
		javaScriptWorkerHeapExhaustionRecovery = (input) => {
			if (input.heapFlagsEnforced) return {
				reason: `Owned JavaScript worker exhausted its ${String(input.heapMb)} MiB V8 old-space heap (max_heap_mb) while analyzing ${input.path} during ${input.phase}`,
				remediationAction: javaScriptWorkerHeapRemediation(input.heapMb)
			};
			return {
				reason: `Owned JavaScript worker ran out of memory while analyzing ${input.path} during ${input.phase}. Bun ignores the V8 old-space flag, so this exit is not the configured max_heap_mb limit of ${String(input.heapMb)} MiB.`,
				remediationAction: "Bun ignores V8 heap flags, so raising max_heap_mb does not change this exit. Windows limits the analyzer's committed memory to max_heap_mb plus a 512 MiB reserve and reports that separately as a process memory limit. Other Bun hosts enforce no analyzer heap limit. Reduce the analysis instead of increasing max_heap_mb."
			};
		};
		semanticControl = {
			nodes: {
				total: "max_semantic_nodes",
				perFile: "max_semantic_nodes_per_file",
				ceiling: "semantic_graph_node_ceiling",
				fileCeiling: "semantic_graph_file_node_ceiling",
				totalDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticNodes,
				perFileDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticNodesPerFile,
				cliTotal: "--max-semantic-nodes",
				cliPerFile: "--max-semantic-nodes-per-file",
				doesNotRaise: "max_semantic_unknowns, max_heap_mb, transfer ceilings, or the parent result budget"
			},
			unknowns: {
				total: "max_semantic_unknowns",
				perFile: "max_semantic_unknowns_per_file",
				ceiling: "semantic_graph_unknown_ceiling",
				fileCeiling: "semantic_graph_file_unknown_ceiling",
				totalDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticUnknowns,
				perFileDefault: JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticUnknownsPerFile,
				cliTotal: "--max-semantic-unknowns",
				cliPerFile: "--max-semantic-unknowns-per-file",
				doesNotRaise: "max_semantic_nodes, max_heap_mb, transfer ceilings, or the parent result budget"
			}
		};
		semanticAdjustment = (name, value, fallback) => value >= 1e6 ? `${name} is already ${String(value)}, the maximum ${String(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM)}. Do not increase it further.` : `${name} is ${String(value)} (default ${String(fallback)}; an integer from 1 to ${String(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM)})`;
		javaScriptSemanticCeilingCoverage = (kind, total, perFile, reached) => {
			const control = semanticControl[kind];
			const limits = [
				{
					name: control.ceiling,
					value: total,
					unit: "items"
				},
				{
					name: control.fileCeiling,
					value: perFile,
					unit: "items"
				},
				{
					name: control.total,
					value: total,
					unit: "items"
				},
				{
					name: control.perFile,
					value: perFile,
					unit: "items"
				}
			];
			const reachedControls = [...reached.total ? [{
				name: control.total,
				value: total,
				fallback: control.totalDefault,
				cli: control.cliTotal
			}] : [], ...reached.perFile ? [{
				name: control.perFile,
				value: perFile,
				fallback: control.perFileDefault,
				cli: control.cliPerFile
			}] : []];
			if (reachedControls.length === 0) throw new RangeError("Semantic ceiling coverage requires a ceiling that stopped retention");
			const reachedText = reachedControls.map((item) => semanticAdjustment(item.name, item.value, item.fallback)).join(" and ");
			const names = reachedControls.map((item) => item.name).join(" and ");
			const cli = reachedControls.map((item) => item.cli).join(" and ");
			const raising = reachedControls.length === 1 ? "Raising it" : "Raising them";
			const limitation = `Semantic ${kind === "nodes" ? "node" : "unknown"} retention reached ${reachedText}. Set ${names} on the next analyze_javascript_application call (CLI: ${cli}). The change applies to that next analysis and does not restart the worker or the REA server. ${raising} does not raise ${control.doesNotRaise}. Coverage reports the same effective values as ${control.ceiling} and ${control.fileCeiling}.`;
			return {
				limits,
				limitation
			};
		};
		javaScriptAnalysisCoverageLimits = (limits) => {
			const result = [];
			for (const key of [
				"worker_heap_limit_bytes",
				"worker_process_memory_limit_bytes",
				"worker_timeout_ms",
				"parent_result_budget_bytes",
				"parent_available_result_budget_bytes",
				"semantic_result_budget_bytes",
				"transfer_record_bytes",
				"transfer_file_bytes"
			]) {
				const value = limits?.[key];
				if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) continue;
				result.push({
					name: `javascript_analysis_${key}`,
					value,
					unit: key.endsWith("_ms") ? "milliseconds" : "bytes"
				});
			}
			return result;
		};
		javaScriptAnalysisResourceControlsSchema = z.strictObject({
			max_semantic_nodes: z.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic nodes across the application; defaults to 100000. Worker heap and parent result admission remain enforced."),
			max_semantic_nodes_per_file: z.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic nodes per source file; defaults to 20000, additionally bounded by max_semantic_nodes and memory/transfer limits."),
			max_semantic_unknowns: z.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic unknown records across the application; defaults to 100000. Omitted emission occurrences are counted by family and reason."),
			max_semantic_unknowns_per_file: z.number().int().min(1).max(JAVASCRIPT_SEMANTIC_ITEM_MAXIMUM).optional().describe("Maximum retained semantic unknown records per source file; defaults to 20000, additionally bounded by max_semantic_unknowns and memory/transfer limits."),
			max_heap_mb: z.number().int().min(128).max(JAVASCRIPT_WORKER_HEAP_MIB_MAXIMUM).optional().describe("Maximum V8 old-space heap in MiB for the isolated JavaScript source analyzer; defaults to 1024. This does not change the CLI/MCP process heap. When REA runs on Bun, which ignores V8 heap flags, Windows instead limits the analyzer's committed memory to this budget plus a 512 MiB runtime reserve; other Bun hosts enforce no limit."),
			analysis_timeout_ms: z.number().int().min(1).max(2147483647).optional().describe("Maximum startup, analysis and transfer time per JavaScript source, in milliseconds; defaults to 300000. On timeout, return collected partial Evidence and stop the analysis.")
		});
	})))();
}

//#endregion
//#region dist/domain/digests.js
var SHA256_PATTERN, digestSchema, prefixedDigestSchema, isDigest;
function init_digests() {
	return (init_digests = __esmMin((() => {
		SHA256_PATTERN = /^[a-f0-9]{64}$/u;
		digestSchema = z.string().regex(SHA256_PATTERN);
		prefixedDigestSchema = (prefix) => z.string().regex(new RegExp(`^${prefix}_[a-f0-9]{64}$`, "u"), `Expected a ${prefix}_ prefixed lowercase sha256 digest`);
		isDigest = (value) => typeof value === "string" && SHA256_PATTERN.test(value);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRoutePaths.js
var packageIdentitySchema, nextAppSourceContextSchema, routePath, isPageShapedPath, classifyNextAppRoutePath, nextScriptBasePath;
function init_javascriptRoutePaths() {
	return (init_javascriptRoutePaths = __esmMin((() => {
		init_digests();
		packageIdentitySchema = z.strictObject({
			path: z.string().min(1),
			sha256: digestSchema,
			container_sha256: digestSchema
		});
		nextAppSourceContextSchema = z.discriminatedUnion("kind", [
			z.strictObject({
				kind: z.literal("app-directory"),
				directory: z.string().min(1),
				package: packageIdentitySchema
			}),
			z.strictObject({
				kind: z.literal("compiled-directory"),
				directory: z.string().min(1),
				package: packageIdentitySchema
			}),
			z.strictObject({
				kind: z.literal("outside-app-directory"),
				package: packageIdentitySchema
			}),
			z.strictObject({
				kind: z.literal("unknown"),
				reason: z.string(),
				package: packageIdentitySchema.nullable()
			})
		]);
		routePath = (value, options = {}) => {
			const end = options.navigation ? value.search(/[?#]/u) : -1;
			const path = end < 0 ? value : value.slice(0, end);
			if (!path || /[\u0000-\u0020\u007f\\]/u.test(path) || path.startsWith("//")) return;
			if (!path.startsWith("/") && !options.relative) return;
			if (/^[a-z][a-z0-9+.-]*:/iu.test(path)) return;
			return path.startsWith("/") ? path : `/${path}`;
		};
		isPageShapedPath = (value) => {
			const app = /(?:^|\/)app\//u.exec(value);
			if (app === null) return false;
			const tail = value.slice(app.index + app[0].length);
			const lastLineStart = Math.max(tail.lastIndexOf("\n"), tail.lastIndexOf("\r"), tail.lastIndexOf("\u2028"), tail.lastIndexOf("\u2029")) + 1;
			for (const page of tail.matchAll(/(?:^|\/)page(?:\.[cm]?[jt]sx?|-[^/?#]+\.js|)(?=[?#]|$)/gu)) if (page.index + page[0].length >= lastLineStart) return true;
			return false;
		};
		classifyNextAppRoutePath = (raw, context) => {
			if (raw.includes("\\") || context.kind === "source-reference") return;
			let value = raw;
			const urlPath = context.kind === "script-url" || context.kind === "source-literal" && raw.includes("://");
			if (urlPath) {
				try {
					value = new URL(raw).pathname;
				} catch {
					return;
				}
			}
			let relative;
			let chunk = false;
			if (context.kind === "source-path") {
				if (context.source.kind === "outside-app-directory") return;
				if (context.source.kind === "app-directory" || context.source.kind === "compiled-directory") {
					const prefix = `${context.source.directory}/`;
					if (!value.startsWith(prefix)) return;
					relative = value.slice(prefix.length);
					chunk = context.source.kind === "compiled-directory";
				}
			} else if (context.kind === "script-url" || context.runtime === "next") {
				const boundary = "/_next/static/chunks/app/";
				const assetRoot = value.indexOf(boundary);
				const localChunk = ["static/chunks/app/", ".next/static/chunks/app/"].find((prefix) => value.startsWith(prefix));
				if (assetRoot >= 0) {
					relative = value.slice(assetRoot + boundary.length);
					chunk = true;
				} else if (context.kind === "source-literal" && localChunk !== undefined) {
					relative = value.slice(localChunk.length);
					chunk = true;
				} else if (context.kind === "source-literal") {
					const prefix = value.startsWith("src/app/") ? "src/app/" : "app/";
					if (value.startsWith(prefix)) relative = value.slice(prefix.length);
				}
			}
			if (relative === undefined) {
				if (isPageShapedPath(value)) return {
					kind: "unknown",
					reason: context.kind === "source-path" && context.source.kind === "unknown" ? context.source.reason : "The page-shaped path has no established Next App Router root or runtime context."
				};
				return;
			}
			if (urlPath) {
				if (/%(?:2f|5c)/iu.test(relative)) return {
					kind: "unknown",
					reason: "A Next script URL contains an encoded path separator."
				};
				try {
					relative = decodeURIComponent(relative);
				} catch (cause) {
					if (!(cause instanceof URIError)) throw cause;
					return {
						kind: "unknown",
						reason: "A Next script URL contains malformed percent encoding."
					};
				}
			}
			const match = /^(?:([\s\S]*?)\/)?page(?:-([^/?#]+)\.js|\.(?:[cm]?jsx?|tsx?)|)([?#].*)?$/u.exec(relative);
			if (match === null || match[2] !== undefined && !chunk || match[3] !== undefined && (urlPath || context.kind === "source-path")) return;
			if (/[\u0000-\u001f\u007f]/u.test(relative)) return {
				kind: "unknown",
				reason: "A Next page filename contains a control character."
			};
			const sourceSegments = (match[1] ?? "").split("/");
			if (sourceSegments.some((segment) => segment.startsWith("_"))) return;
			const segments = [];
			for (const sourceSegment of sourceSegments) {
				const segment = sourceSegment.replace(/%5F/gu, "_");
				if (/^\([^)]*\)$/u.test(segment) || segment.startsWith("@")) continue;
				if (segment.startsWith("(")) return {
					kind: "unknown",
					reason: "An intercepted Next page route requires parent routing context unavailable from its filename."
				};
				if (segment.includes("/") || segment === "." || segment === "..") return;
				const optional = /^\[\[\.\.\.([^\]]+)\]\]$/u.exec(segment);
				const catchAll = /^\[\.\.\.([^\]]+)\]$/u.exec(segment);
				const parameter = /^\[([^\]]+)\]$/u.exec(segment);
				segments.push(optional ? `:${optional[1]}*` : catchAll ? `:${catchAll[1]}+` : parameter ? `:${parameter[1]}` : segment);
			}
			return {
				kind: "known",
				path: `/${segments.filter(Boolean).join("/")}`
			};
		};
		nextScriptBasePath = (source) => {
			let path = source;
			if (/^https?:\/\//iu.test(source)) {
				try {
					path = new URL(source).pathname;
				} catch {
					return;
				}
			} else if (!source.startsWith("/")) return;
			const at = path.indexOf("/_next/");
			return at < 0 ? undefined : path.slice(0, at);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRouteScan.js
var range, isRouteValueBoundary, structuredCalls, navigationCalls, navigationReceivers, navigationRecognition, localNavigationFields, nextNames, isRouteChildKey, isRouteSegmentKey, routeRecordShape, isRouterRecord, isNavigationDataEdge, JavaScriptRouteScan;
function init_javascriptRouteScan() {
	return (init_javascriptRouteScan = __esmMin((() => {
		init_jsonValueByteLength();
		init_javascriptAnalysisResourceControls();
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticState();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticAliasSelections();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticObjectReferences();
		init_javascriptRoutePaths();
		range = (node) => {
			const value = range$1(node);
			return {
				start: { ...value.start },
				end: { ...value.end }
			};
		};
		isRouteValueBoundary = (node, structured) => t.isFunction(node) || t.isClass(node) || !structured && (t.isArrayExpression(node) || t.isObjectExpression(node));
		structuredCalls = new Set([
			"useRoutes",
			"createBrowserRouter",
			"createHashRouter",
			"defineRoutes",
			"createRoutes"
		]);
		navigationCalls = new Set([
			"push",
			"replace",
			"prefetch",
			"navigate",
			"href"
		]);
		navigationReceivers = new Set([
			"router",
			"$router",
			"history",
			"location"
		]);
		navigationRecognition = (name, receiver) => navigationCalls.has(name) ? name !== "push" && name !== "replace" || navigationReceivers.has(receiver) : undefined;
		localNavigationFields = new Set([
			"pathname",
			"query",
			"search",
			"hash"
		]);
		nextNames = new Set([
			"TURBOPACK",
			"webpackChunk_N_E",
			"__NEXT_DATA__"
		]);
		isRouteChildKey = (key, typed) => typed ? !key.startsWith("_") && !key.startsWith("$") : key === "children";
		isRouteSegmentKey = (key) => key === "path" || key === "route" || key === "_$";
		routeRecordShape = (node) => {
			let typed = false, hasPath = false, hasChildren = false, hasView = false, hasIndex = false;
			for (const property of node.properties) {
				if (!t.isObjectProperty(property)) continue;
				const key = semanticStaticPropertyName(property.key, property.computed);
				typed ||= key === "_$";
				hasPath ||= key === "path" || key === "route";
				hasChildren ||= key === "children";
				hasView ||= key === "element" || key === "Component" || key === "component";
				hasIndex ||= key === "index";
			}
			return {
				typed,
				hasPath,
				hasChildren,
				hasView,
				hasIndex
			};
		};
		isRouterRecord = (shape) => shape.typed || shape.hasView || shape.hasChildren;
		isNavigationDataEdge = (node, parent) => {
			if (parent === null) return true;
			if (t.isCallExpression(parent) || t.isOptionalCallExpression(parent) || t.isNewExpression(parent)) return node !== parent.callee;
			if (t.isTaggedTemplateExpression(parent)) return node !== parent.tag;
			if (t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) return false;
			if (t.isConditionalExpression(parent)) {
				if (node === parent.test) return false;
				const truthiness = staticJavaScriptTruthiness(parent.test);
				return truthiness === undefined || node === (truthiness ? parent.consequent : parent.alternate);
			}
			if (t.isUnaryExpression(parent)) return false;
			if (t.isBinaryExpression(parent)) return parent.operator === "+";
			if (t.isLogicalExpression(parent)) {
				const left = unwrapJavaScriptExpression(parent.left).node;
				const truthiness = staticJavaScriptTruthiness(left);
				if (parent.operator === "&&") return node === parent.right && truthiness !== false;
				if (parent.operator === "||") return node === parent.left || truthiness !== true;
				return node === parent.left || truthiness === undefined || t.isNullLiteral(left);
			}
			if (t.isSequenceExpression(parent)) return node === parent.expressions.at(-1);
			if (t.isObjectProperty(parent)) return node === parent.value;
			return true;
		};
		JavaScriptRouteScan = class JavaScriptRouteScan {
			index;
			onLegacyRoute;
			factByteBudget;
			#result = {
				candidates: [],
				unresolved: [],
				capacity: null
			};
			#calls = [];
			#navigationValues = new WeakMap();
			#automaticRoots = new Map();
			#claimed = {
				ordinary: new WeakSet(),
				typed: new WeakSet()
			};
			#rejected = new WeakSet();
			#seen = new Set();
			#nextPaths = [];
			#literalPaths = [];
			#propertyValues = new WeakSet();
			#dynamicValues = new WeakMap();
			#expressionParents = new WeakMap();
			#fieldsCache = new WeakMap();
			#shapeCache = new WeakMap();
			#routeParents = new WeakMap();
			#routeChildren = [];
			#nextRuntime = false;
			#factBytes;
			#workBytes = 0;
			constructor(index, onLegacyRoute, factByteBudget = JAVASCRIPT_STATIC_FACT_BYTES) {
				this.index = index;
				this.onLegacyRoute = onLegacyRoute;
				this.factByteBudget = factByteBudget;
				this.#factBytes = jsonValueByteLength({
					candidates: [],
					unresolved: [],
					capacity: {
						kind: "route-work-or-facts",
						limit_bytes: factByteBudget,
						accounted_fact_bytes: factByteBudget,
						accounted_work_bytes: factByteBudget
					}
				});
				if (!Number.isSafeInteger(factByteBudget) || factByteBudget < this.#factBytes) throw new RangeError("Route accounting budget must fit its coverage metadata");
			}
			/** Establish navigation data ownership before either adapter interprets syntax. */
			static *createSteps(root, index, onLegacyRoute, factByteBudget = JAVASCRIPT_STATIC_FACT_BYTES) {
				const scan = new JavaScriptRouteScan(index, onLegacyRoute, factByteBudget);
				yield* scan.#prepareNavigationSteps(root);
				return scan;
			}
			*#prepareNavigationSteps(root) {
				const requests = [];
				const remember = (node, site) => {
					const value = unwrapJavaScriptExpression(node).node;
					if (stringValue(value) !== undefined || isRouteValueBoundary(value, true)) return;
					if (this.#queue(node)) requests.push({
						node,
						site
					});
				};
				yield* traverseJavaScriptValueAstSteps(root, this.index.bindings.erasedSyntaxNodes, {
					skip: () => this.#result.capacity !== null,
					enter: (node) => {
						if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
							const parts = calleeName(node.callee).split(".");
							if (navigationRecognition(parts.at(-1), parts.at(-2) ?? "") !== true) return;
							const first = node.arguments[0];
							if (first !== undefined && !t.isSpreadElement(first) && !t.isArgumentPlaceholder(first)) remember(first, node);
						} else if (t.isObjectProperty(node) && semanticStaticPropertyName(node.key, node.computed) === "href") remember(node.value, node);
					}
				});
				if (requests.length === 0 || this.#result.capacity !== null) return;
				yield* this.index.indexMemberMutationFactsSteps();
				for (const { node, site } of requests) {
					yield;
					if (this.#result.capacity !== null) return;
					const value = this.#resolve(node, site, this.index);
					const field = value !== undefined && t.isObjectExpression(value) ? this.#fields(value).values.get("pathname")?.value : undefined;
					const pathname = field === undefined ? undefined : this.#resolve(field, site, this.index);
					this.#navigationValues.set(node, {
						value,
						pathname,
						occurrence: value !== unwrapJavaScriptExpression(node).node ? node : field !== undefined && pathname !== unwrapJavaScriptExpression(field).node ? field : undefined
					});
				}
				const pending = [];
				const seen = new WeakSet();
				const nonValueReferences = new WeakSet();
				const admit = (node) => {
					if (seen.has(node) || isRouteValueBoundary(node, true) || !this.#queue(node)) return;
					seen.add(node);
					pending.push(node);
				};
				for (const request of requests) admit(request.node);
				while (pending.length > 0 && this.#result.capacity === null) {
					yield;
					const value = pending.pop();
					const owner = {
						node: value,
						navigation: true,
						structured: true,
						reported: true
					};
					yield* traverseJavaScriptValueAstSteps(value, this.index.bindings.erasedSyntaxNodes, {
						skip: (node) => this.#result.capacity !== null || isRouteValueBoundary(node, true) || seen.has(node),
						enter: (node, parent) => {
							if (node !== value) {
								if (!this.#queue(node)) return;
								seen.add(node);
							}
							this.#dynamicValues.set(node, owner);
							let overwritten = false;
							if (t.isObjectProperty(node) && !isObjectPrototypeSetter(node) && t.isObjectExpression(parent)) {
								const key = semanticStaticPropertyKey(node.key, node.computed);
								if (key !== null) {
									const fields = this.#fields(parent);
									const effective = fields.values.get(key);
									overwritten = fields.dynamicNames.has(key) || effective !== undefined && effective !== node;
								}
							}
							const nonValue = overwritten || t.isTSType(node) || !isNavigationDataEdge(node, parent) || parent !== null && nonValueReferences.has(parent);
							if (nonValue) nonValueReferences.add(node);
							if (!nonValue && (t.isMemberExpression(node) || t.isOptionalMemberExpression(node))) {
								for (const selected of this.#memberValues(node)) admit(selected);
							}
							if (nonValue || !t.isIdentifier(node) || parent !== null && !t.isReferenced(node, parent)) return;
							const declared = this.index.bindingForReferenceAt(node);
							if (declared === undefined) return;
							for (const sources of [declared.initializers, declared.referenceInitializers]) for (const source of sources) if (!this.#queue(source.node)) return;
							const binding = semanticBindingAtRead(declared, node, this.index.bindings.parentsByNode).binding;
							for (const initializers of [binding.initializers, binding.referenceInitializers]) for (const initializer of initializers) {
								if (semanticReferenceSourcesInactive(initializer, this.index.bindings)) continue;
								for (const selected of this.#initializerValues(initializer)) admit(selected);
							}
						}
					});
				}
			}
			inspect(node, parent) {
				if (this.index.bindings.erasedSyntaxNodes.has(node)) return;
				const expressionParent = parent === null ? null : this.#expressionParents.get(parent) ?? parent;
				if (expressionParent !== null && javaScriptExpressionWrapperTarget(node) !== undefined && this.#queue(node)) this.#expressionParents.set(node, expressionParent);
				const owner = parent === null ? undefined : this.#dynamicValues.get(parent);
				if (owner !== undefined && !isRouteValueBoundary(node, owner.structured) && !this.#dynamicValues.has(node) && this.#queue(node)) this.#dynamicValues.set(node, owner);
				if (t.isObjectProperty(node)) {
					this.#property(node, parent);
					return;
				}
				if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) {
					this.#call(node);
					return;
				}
				if (this.#result.capacity !== null) return;
				if (t.isAssignmentExpression(node) && t.isMemberExpression(node.left) && isRouteSegmentKey(semanticStaticPropertyName(node.left.property, node.left.computed))) {
					this.#propertyValues.add(node.right);
					if (stringValue(node.right) === undefined) this.#ownDynamicValue(node.right, false);
				}
				if (!this.#nextRuntime && t.isIdentifier(node) && nextNames.has(node.name)) this.#nextRuntime = true;
				if (t.isStringLiteral(node) || t.isTemplateLiteral(node)) {
					const dynamic = this.#dynamicValues.get(node);
					if (dynamic !== undefined) {
						const fragment = stringValue(node) ?? (t.isTemplateLiteral(node) ? node.quasis[0]?.value.cooked ?? node.quasis[0]?.value.raw : undefined);
						if (dynamic.navigation && !dynamic.reported && fragment !== undefined && routePath(fragment, { navigation: true }) !== undefined) {
							dynamic.reported = true;
							this.#unknown("navigation-target", dynamic.node, "The navigation target is dynamic; literal fragments do not establish a complete path.");
						}
						return;
					}
					const value = stringValue(node);
					if (value === undefined) return;
					const reference = expressionParent !== null && (t.isImportDeclaration(expressionParent) || t.isExportNamedDeclaration(expressionParent) || t.isExportAllDeclaration(expressionParent) || t.isImportExpression(expressionParent) || t.isCallExpression(expressionParent) || t.isOptionalCallExpression(expressionParent) || t.isNewExpression(expressionParent));
					const next = classifyNextAppRoutePath(value, reference ? { kind: "source-reference" } : {
						kind: "source-literal",
						runtime: "unknown"
					});
					const computed = t.isBinaryExpression(expressionParent) && expressionParent.operator === "+" || t.isTemplateLiteral(expressionParent) && expressionParent.expressions.length > 0;
					if (next !== undefined && this.#queue(node, value)) this.#nextPaths.push({
						value,
						node,
						computed
					});
					if (!computed && !reference && next === undefined && !this.#propertyValues.has(node) && routePath(value) !== undefined && this.#queue(node, value)) this.#literalPaths.push({
						value,
						node
					});
				} else if (t.isObjectExpression(node)) this.#object(node);
			}
			#property(node, parent) {
				const name = semanticStaticPropertyName(node.key, node.computed);
				if (name === "path" || name === "route") {
					const value = stringValue(node.value);
					if (value !== undefined) this.onLegacyRoute?.({
						node,
						value,
						mechanism: `property:${name}`,
						...t.isObjectExpression(parent) && isRouterRecord(this.#shape(parent)) ? {} : { interpretation: "candidate" }
					});
				}
				if (this.#result.capacity === null && isRouteSegmentKey(name)) this.#propertyValues.add(unwrapJavaScriptExpression(node.value).node);
				if (this.#result.capacity === null && isRouteSegmentKey(name) && !this.#dynamicValues.has(node) && !this.#dynamicValues.has(node.value) && stringValue(node.value) === undefined) this.#ownDynamicValue(node.value, false);
				if (this.#result.capacity === null && name === "href" && !this.#dynamicValues.has(node)) this.#navigation(node.value);
			}
			#call(node) {
				const fullName = calleeName(node.callee), parts = fullName.split("."), name = parts.at(-1);
				const first = node.arguments[0];
				const legacy = STATIC_ROUTE_CALL_NAMES.some((candidate) => candidate === name);
				if (legacy && first !== undefined) {
					const value = stringValue(first);
					if (value !== undefined) this.onLegacyRoute?.({
						node,
						value,
						mechanism: `call:${fullName}`
					});
				}
				if (this.#result.capacity !== null || t.isNewExpression(node)) return;
				if (structuredCalls.has(name)) {
					if (this.#queue(node)) this.#calls.push({
						node,
						typed: name === "defineRoutes" || name === "createRoutes"
					});
					return;
				}
				if (first === undefined || t.isSpreadElement(first) || t.isArgumentPlaceholder(first)) return;
				const recognized = navigationRecognition(name, parts.at(-2) ?? "");
				if (recognized === true) this.#navigation(first);
				else if (recognized === false) {
					const value = this.#resolve(first, undefined, this.index);
					if (value !== undefined) this.#propertyValues.add(value);
				}
				if (name === "addRoute" && node.arguments.length === 2) {
					this.#ownDynamicValue(first, false);
					this.#propertyValues.add(unwrapJavaScriptExpression(first).node);
					if (this.#queue(node)) this.#calls.push({
						node,
						typed: false,
						namedParent: true
					});
					return;
				}
				if (name === "route" || name === "addRoute") this.#registeredPath(first);
			}
			#registeredPath(first) {
				this.#propertyValues.add(unwrapJavaScriptExpression(first).node);
				if (stringValue(first) === undefined) this.#ownDynamicValue(first, false);
				const value = stringValue(first), path = value === undefined ? undefined : routePath(value, { relative: true });
				if (path !== undefined) this.#emit(path, "router-call", [{
					value,
					location: range(first),
					origin: "literal"
				}], first, !value.startsWith("/"));
				else this.#unknown("router-call", first, "The registered path is not a supported literal.");
			}
			#shape(node) {
				const cached = this.#shapeCache.get(node);
				if (cached !== undefined) return cached;
				const shape = routeRecordShape(node);
				this.#shapeCache.set(node, shape);
				return shape;
			}
			#object(node) {
				if (this.#dynamicValues.has(node) || this.#result.capacity !== null) return;
				const { typed, hasPath, hasChildren, hasView, hasIndex } = this.#shape(node);
				if (!typed && hasChildren && this.#queue(node)) this.#routeChildren.push(node);
				if ((typed || hasView && (hasPath || hasChildren || hasIndex)) && this.#queue(node)) this.#automaticRoots.set(node, typed);
			}
			*finishSteps() {
				const index = this.index;
				if (this.#result.capacity !== null) return this.#result;
				for (const { value, node, computed } of this.#nextPaths) {
					yield;
					if (this.#result.capacity !== null) return this.#result;
					const next = classifyNextAppRoutePath(value, {
						kind: "source-literal",
						runtime: this.#nextRuntime ? "next" : "unknown"
					});
					if (computed) {
						this.#unknown("next-app-chunk", node, "The module filename is part of a computed expression; a complete page path remains unknown.");
					} else if (next?.kind === "unknown") this.#unknown("next-app-chunk", node, next.reason);
					else if (next?.kind === "known") this.#emit(next.path, "next-app-chunk", [{
						value,
						location: range(node),
						origin: "next-app-path"
					}], node, false);
				}
				if (this.#calls.length > 0 || this.#automaticRoots.size > 0 || this.#routeChildren.length > 0) yield* index.indexMemberMutationFactsSteps();
				yield* this.#indexRouteParents(index);
				for (const call of this.#calls) {
					if (this.#result.capacity !== null) break;
					yield;
					const first = call.node.arguments[call.namedParent === true ? 1 : 0];
					if (first === undefined || t.isSpreadElement(first) || t.isArgumentPlaceholder(first)) {
						this.#unknown(call.typed ? "typed-route-tree" : "nested-route-object", call.node, "The route configuration is unavailable.");
						continue;
					}
					if (call.namedParent === true) {
						const record = this.#resolve(first, call.node, index);
						if (record !== undefined && t.isFunction(record)) {
							this.#registeredPath(call.node.arguments[0]);
						} else {
							this.#claimConfiguration(first, index, false);
							this.#unknown("router-call", call.node, "The named parent route does not establish a static URL ancestry.");
							yield* this.#walk(first, call.node, false, index, { unknownParent: true });
						}
						continue;
					}
					this.#claimConfiguration(first, index, call.typed);
					yield* this.#walk(first, call.node, call.typed, index);
				}
				for (const [node, typed] of this.#automaticRoots) {
					if (this.#result.capacity !== null) break;
					yield;
					const claimed = this.#claimed[typed ? "typed" : "ordinary"];
					const ancestry = new Set([node]);
					let root = node, owned = claimed.has(root) || this.#rejected.has(root);
					while (!owned && !typed) {
						const parent = this.#routeParents.get(root);
						if (parent === undefined) break;
						if (parent === null || ancestry.has(parent)) {
							this.#unknown("nested-route-object", root, "Multiple or cyclic parents leave the inferred route ancestry unknown.");
							owned = true;
							break;
						}
						ancestry.add(parent);
						root = parent;
						owned = claimed.has(root) || this.#rejected.has(root);
					}
					if (!owned) {
						this.#unknown(typed ? "typed-route-tree" : "nested-route-object", root, "The routing root is inferred from configuration syntax without a bound route-builder call.");
						this.#claimConfiguration(root, index, typed);
						yield* this.#walk(root, root, typed, index, { inferredRoot: true });
					}
				}
				const roots = new Set(this.#result.candidates.map(({ path }) => path.split("/")[1]).filter(Boolean));
				for (const literal of this.#literalPaths) {
					if (this.#result.capacity !== null) break;
					yield;
					if (this.#propertyValues.has(literal.node)) continue;
					const path = routePath(literal.value, { navigation: true });
					if (path === undefined) continue;
					if (this.#nextRuntime || roots.has(path.split("/")[1])) this.#emit(path, "route-string-constant", [{
						value: literal.value,
						location: range(literal.node),
						origin: "literal"
					}], literal.node, true);
				}
				return this.#result;
			}
			*#indexRouteParents(index) {
				for (const parent of this.#routeChildren) {
					const value = this.#fields(parent).values.get("children")?.value;
					if (value === undefined) continue;
					const pending = [value], seen = new Set();
					while (pending.length > 0 && this.#result.capacity === null) {
						yield;
						const raw = pending.pop(), node = this.#resolve(raw, parent, index);
						if (node === undefined || !t.isArrayExpression(node) && !t.isObjectExpression(node)) {
							if (this.#claimConfiguration(raw, index, false, true)) this.#unknown("nested-route-object", raw, "The child configuration cannot establish stable route ancestry.");
							continue;
						}
						if (seen.has(node)) continue;
						seen.add(node);
						if (t.isArrayExpression(node)) {
							for (const child of node.elements) if (child !== null && this.#queue(child)) pending.push(child);
						} else {
							const previous = this.#routeParents.get(node);
							this.#routeParents.set(node, previous === undefined || previous === parent ? parent : null);
						}
					}
				}
			}
			#ownDynamicValue(node, navigation, reported = false, structured = false) {
				if (!t.isIdentifier(node) && !isRouteValueBoundary(node, structured) && this.#queue(node)) this.#dynamicValues.set(node, {
					node,
					navigation,
					reported,
					structured
				});
			}
			#navigation(node) {
				const prepared = this.#navigationValues.get(node);
				const unwrapped = prepared === undefined ? unwrapJavaScriptExpression(node).node : prepared.value;
				if (unwrapped === undefined) {
					this.#unknown("navigation-target", node, "The navigation destination may be dynamic, mutated, projected or cyclic.");
					return;
				}
				const pathnameObject = t.isObjectExpression(unwrapped);
				let destination = unwrapped;
				if (pathnameObject) {
					const fields = this.#fields(unwrapped);
					let local = !fields.unknownKeys && fields.dynamicNames.size === 0;
					for (const key of fields.values.keys()) if (!localNavigationFields.has(key)) {
						local = false;
						break;
					}
					const pathname = fields.values.get("pathname");
					if (local && pathname !== undefined) destination = prepared?.pathname ?? pathname.value;
					this.#ownDynamicValue(node, true, true, true);
				}
				destination = unwrapJavaScriptExpression(destination).node;
				const value = stringValue(destination);
				if (value === undefined) {
					this.#unknown("navigation-target", node, "The recognized navigation destination is not a supported literal.");
					if (!pathnameObject) this.#ownDynamicValue(node, true, true, true);
					return;
				}
				const path = routePath(value, { navigation: !pathnameObject });
				if (path !== undefined) this.#emit(path, "navigation-target", [{
					value,
					location: range(destination),
					origin: "literal"
				}], prepared?.occurrence ?? destination, true);
				else if (pathnameObject || !value.startsWith("//") && !/^[a-z][a-z0-9+.-]*:/iu.test(value)) this.#unknown("navigation-target", node, "The relative or unsupported navigation literal cannot establish a rooted path without runtime context.");
			}
			#fields(node) {
				const cached = this.#fieldsCache.get(node);
				if (cached !== undefined) return cached;
				const values = new Map(), dynamicNames = new Set();
				let unknownKeys = false;
				for (const property of node.properties) {
					if (!this.#queue(property)) {
						unknownKeys = true;
						break;
					}
					if (t.isSpreadElement(property)) {
						values.clear();
						dynamicNames.clear();
						unknownKeys = true;
						continue;
					}
					if (t.isObjectProperty(property) && isObjectPrototypeSetter(property)) {
						unknownKeys = true;
						continue;
					}
					const key = semanticStaticPropertyKey(property.key, property.computed);
					if (key === null) {
						values.clear();
						dynamicNames.clear();
						unknownKeys = true;
					} else if (t.isObjectProperty(property)) {
						values.set(key, property);
						dynamicNames.delete(key);
					} else {
						values.delete(key);
						dynamicNames.add(key);
					}
				}
				const parsed = {
					values,
					dynamicNames,
					unknownKeys
				};
				this.#fieldsCache.set(node, parsed);
				return parsed;
			}
			#resolve(node, site, index) {
				const seen = new Set();
				for (;;) {
					node = unwrapJavaScriptExpression(node).node;
					if (!t.isIdentifier(node)) return node;
					if (seen.has(node) || !this.#queue(node)) return;
					seen.add(node);
					const binding = index.bindingForReferenceAt(node);
					if (binding === undefined) return;
					const read = semanticBindingAtRead(binding, node, index.bindings.parentsByNode);
					if (!read.hasDefiniteInitializer) return;
					const initializer = semanticStableInitializer(read.binding, index.bindings);
					if (initializer === undefined || initializer.projection.length !== 0 || site !== undefined && index.referenceMayHaveChangedAt(site, node)) return;
					node = initializer.node;
				}
			}
			/** Select members without admitting their entire receiver as navigation data. */
			*#memberValues(node, mechanism = "navigation-target") {
				const chain = semanticMemberChain(node, (part) => this.#queue(part));
				if (chain === undefined || !t.isIdentifier(chain.root)) return;
				const binding = this.index.bindingForReferenceAt(chain.root);
				if (binding === undefined) return;
				for (const sources of [binding.initializers, binding.referenceInitializers]) for (const source of sources) if (!this.#queue(source.node)) return;
				for (const write of binding.memberWrites) {
					if (!this.#queue(write.node ?? node)) return;
					for (const source of write.assignedSources ?? []) if (!this.#queue(source.node)) return;
				}
				const sources = semanticProjectedSourcesAtRead(binding, chain.root, chain.members, this.index.bindings, false, node);
				for (const source of sources ?? []) yield* this.#selectedValues(source.node, source.path, mechanism);
			}
			/** Follow copied data slots without claiming their excluded source siblings. */
			*#initializerValues(initializer, mechanism = "navigation-target") {
				const projection = semanticCopiedReferencePath(initializer, [], "escape");
				if (projection === null) return;
				yield* this.#selectedValues(initializer.node, projection, mechanism);
			}
			/** Member reads and copied initializers share the same selected-slot walk. */
			*#selectedValues(source, projection, mechanism) {
				if (!this.#queue(source)) return;
				const pending = [{
					kind: "value",
					node: source,
					projection,
					depth: 0,
					target: {
						values: null,
						visited: new WeakMap()
					}
				}];
				const active = new WeakMap();
				while (pending.length > 0 && this.#result.capacity === null) {
					const work = pending.pop();
					if (work.kind === "finish") {
						const { lookup } = work;
						active.get(lookup.receiver)?.delete(work.key);
						for (const value of work.values) if (!this.#retainSelection(pending, value, lookup.projection, lookup.depth + 1, lookup.target)) return;
						continue;
					}
					const { node, projection, depth, target } = work;
					if (work.kind === "value") {
						const paths = target.visited.get(node) ?? new Map();
						const depths = paths.get(projection) ?? new Set();
						if (depths.has(depth)) continue;
						depths.add(depth);
						paths.set(projection, depths);
						target.visited.set(node, paths);
						if (depth === projection.length) {
							if (target.values === null) yield node;
							else target.values.push(node);
							continue;
						}
						const selected = this.#resolve(node, undefined, this.index);
						if (selected === undefined) continue;
						if (!t.isObjectExpression(selected) && !t.isArrayExpression(selected)) {
							for (const branch of this.#selectionBranches(selected)) if (!this.#retainSelection(pending, branch, projection, depth, target)) return;
							continue;
						}
						for (const key of semanticAliasSelectionChoices(projection[depth])) {
							if (!this.#queue(node)) return;
							pending.push({
								kind: "lookup",
								node,
								receiver: selected,
								key,
								projection,
								depth,
								target
							});
						}
						continue;
					}
					const key = JSON.stringify(work.key);
					const keys = active.get(work.receiver) ?? new Set();
					if (keys.has(key)) {
						this.#unknown(mechanism, node, "A cyclic selected-value lookup cannot establish its possible data sources.");
						continue;
					}
					keys.add(key);
					active.set(work.receiver, keys);
					const values = [];
					const returned = {
						values,
						visited: new WeakMap()
					};
					pending.push({
						kind: "finish",
						lookup: work,
						key,
						values
					});
					for (const reference of this.#selectedReferences(work.receiver, work.key)) {
						if (reference.widenedGetterResult === true) this.#unknown(mechanism, node, "An incomplete getter selection, including cyclic expansion, cannot establish its complete data sources.");
						if (!this.#retainSelection(pending, reference.ownerInitializer ?? reference.node, reference.path, 0, returned)) return;
					}
				}
			}
			#selectionBranches(node) {
				const branches = t.isConditionalExpression(node) ? [node.consequent, node.alternate] : t.isLogicalExpression(node) ? [node.left, node.right] : t.isSequenceExpression(node) ? node.expressions : t.isAssignmentExpression(node) ? [node.right] : [];
				return branches.filter((branch) => isNavigationDataEdge(branch, node));
			}
			#selectedReferences(node, key) {
				if (t.isObjectExpression(node)) {
					this.#fields(node);
					return this.#result.capacity === null ? semanticObjectPropertyReferences(node, [key], this.index.bindings) : [];
				}
				for (const element of node.elements) if (element !== null && !this.#queue(element)) return [];
				return semanticArrayPropertyReferences(node, [key]);
			}
			#retainSelection(pending, node, projection, depth, target) {
				if (!this.#queue(node)) return false;
				pending.push({
					kind: "value",
					node,
					projection,
					depth,
					target
				});
				return true;
			}
			/** Ownership is per interpretation; return whether inferred roots were found. */
			#claimConfiguration(root, index, typed, rejected = false) {
				let inferredRoots = false;
				const pending = [], visited = rejected ? {
					ordinary: new WeakSet(),
					typed: new WeakSet()
				} : this.#claimed;
				const admit = (raw, interpretation) => {
					if (raw == null) return;
					const node = unwrapJavaScriptExpression(raw).node;
					if (!(t.isObjectExpression(node) || t.isArrayExpression(node) || t.isIdentifier(node) || t.isMemberExpression(node) || t.isOptionalMemberExpression(node) || t.isConditionalExpression(node) || t.isLogicalExpression(node) || t.isSequenceExpression(node) || t.isAssignmentExpression(node) || t.isSpreadElement(node) || t.isCallExpression(node) || t.isOptionalCallExpression(node))) return;
					if (rejected && t.isObjectExpression(node) && this.#automaticRoots.get(node) === true) interpretation = true;
					const claimed = visited[interpretation ? "typed" : "ordinary"];
					if (!claimed.has(node) && this.#queue(node)) {
						claimed.add(node);
						if (t.isObjectExpression(node) && this.#automaticRoots.has(node)) inferredRoots = true;
						if (rejected) this.#rejected.add(node);
						pending.push({
							node,
							typed: interpretation
						});
					}
				};
				admit(root, typed);
				while (pending.length > 0 && this.#result.capacity === null) {
					const { node, typed } = pending.pop();
					if (t.isIdentifier(node)) {
						const binding = index.bindingForReferenceAt(node);
						for (const sources of [binding?.initializers ?? [], binding?.referenceInitializers ?? []]) for (const value of sources) for (const selected of this.#initializerValues(value, typed ? "typed-route-tree" : "nested-route-object")) admit(selected, typed);
					} else if (t.isObjectExpression(node)) {
						for (const property of node.properties) {
							if (t.isObjectProperty(property)) {
								const key = semanticStaticPropertyKey(property.key, property.computed);
								if (key === null || isRouteChildKey(key, typed)) admit(property.value, typed);
							} else if (t.isSpreadElement(property)) admit(property.argument, typed);
						}
					} else if (t.isArrayExpression(node)) for (const child of node.elements) admit(child, typed);
					else if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
						for (const selected of this.#memberValues(node, typed ? "typed-route-tree" : "nested-route-object")) admit(selected, typed);
					} else if (t.isConditionalExpression(node)) {
						admit(node.consequent, typed);
						admit(node.alternate, typed);
					} else if (t.isLogicalExpression(node)) {
						admit(node.left, typed);
						admit(node.right, typed);
					} else if (t.isSequenceExpression(node)) for (const child of node.expressions) admit(child, typed);
					else if (t.isAssignmentExpression(node)) admit(node.right, typed);
					else if (t.isSpreadElement(node)) admit(node.argument, typed);
					else if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) for (const child of node.arguments) admit(child, typed);
				}
				return inferredRoots;
			}
			*#walk(root, site, typed, index, options = {}) {
				const mechanism = typed ? "typed-route-tree" : "nested-route-object", frames = [];
				this.#frame(frames, {
					node: root,
					parent: options.unknownParent === true ? undefined : null
				});
				while (frames.length > 0 && this.#result.capacity === null) {
					yield;
					const frame = frames.pop(), node = this.#resolve(frame.node, site, index);
					if (node === undefined) {
						this.#claimConfiguration(frame.node, index, typed, true);
						this.#unknown(mechanism, frame.node, "The route configuration may be dynamic, mutated, projected or cyclic.");
						continue;
					}
					let cyclic = false;
					for (let parent = frame.ancestry; parent !== undefined; parent = parent.previous) if (parent.node === node) {
						cyclic = true;
						break;
					}
					if (cyclic) {
						this.#unknown(mechanism, frame.node, "A cyclic route relationship cannot establish a finite whole path.");
						continue;
					}
					const ancestry = {
						node,
						previous: frame.ancestry
					};
					if (t.isArrayExpression(node)) {
						for (let at = node.elements.length - 1; at >= 0 && this.#result.capacity === null; at--) {
							const child = node.elements[at];
							if (child !== null && child !== undefined) this.#frame(frames, {
								node: child,
								parent: frame.parent,
								ancestry
							});
						}
						continue;
					}
					if (!t.isObjectExpression(node)) {
						this.#claimConfiguration(frame.node, index, typed, true);
						this.#unknown(mechanism, node, "A route configuration is not a static object or array.");
						continue;
					}
					const fields = this.#fields(node);
					if (this.#result.capacity !== null) break;
					const own = fields.values, property = own.get(typed ? "_$" : "path") ?? (typed ? undefined : own.get("route"));
					const uncertain = fields.unknownKeys || [...fields.dynamicNames].some((key) => typed || key === "path" || key === "route" || key === "children" || key === "index");
					if (uncertain) {
						this.#unknown(mechanism, node, "Spread, computed keys or accessors leave route fields partially unknown.");
					}
					let link = uncertain && property === undefined ? undefined : frame.parent, emit = property !== undefined;
					if (property !== undefined) {
						const literal = this.#resolve(property.value, site, index);
						if (literal !== undefined) this.#propertyValues.add(literal);
						const value = literal === undefined ? undefined : stringValue(literal);
						if (value === undefined || value !== "" && routePath(value, { relative: true }) === undefined) {
							this.#unknown(mechanism, property.value, "The parent segment is unknown; descendant full paths are not inferred.");
							link = undefined;
							emit = false;
						} else if (value.startsWith("/") || link !== undefined) {
							link = {
								previous: value.startsWith("/") ? null : link,
								segment: {
									value,
									location: range(literal),
									origin: "literal"
								},
								inferred: false
							};
						} else emit = false;
					} else if (typed && frame.fallback !== undefined && !uncertain && link !== undefined) {
						link = {
							previous: link,
							segment: {
								value: frame.fallback.key,
								location: range(frame.fallback.node),
								origin: "property-name"
							},
							inferred: true
						};
						emit = true;
					} else if (!typed) {
						const flag = own.get("index")?.value;
						const value = flag === undefined ? undefined : this.#resolve(flag, site, index);
						emit = t.isBooleanLiteral(value) && value.value;
						if (flag !== undefined && !t.isBooleanLiteral(value)) this.#unknown(mechanism, flag, "The index-route flag is not a known boolean at this use.");
					}
					if (emit && link !== undefined) {
						const segments = [];
						let inferred = options.inferredRoot ?? false;
						for (let part = link; part !== null; part = part.previous) {
							segments.push(part.segment);
							inferred ||= part.inferred;
						}
						segments.reverse();
						const minimumBytes = segments.reduce((bytes, segment) => bytes + Buffer.byteLength(segment.value) + 1, 0);
						if (minimumBytes > this.#remaining()) {
							this.#capacity();
							break;
						}
						let path = "";
						for (const { value } of segments) {
							if (value === "") continue;
							path = path === "" ? value.startsWith("/") ? value : `/${value}` : `${path}${path.endsWith("/") ? "" : "/"}${value}`;
						}
						this.#emit(path || "/", mechanism, segments, property?.value ?? node, inferred);
					}
					if (typed) {
						const entries = [...own.entries()];
						for (let at = entries.length - 1; at >= 0 && this.#result.capacity === null; at--) {
							const [key, child] = entries[at];
							if (!isRouteChildKey(key, true)) continue;
							this.#frame(frames, {
								node: child.value,
								parent: link,
								ancestry,
								fallback: {
									key,
									node: child.key
								}
							});
						}
					} else {
						const children = own.get("children");
						if (children !== undefined) this.#frame(frames, {
							node: children.value,
							parent: link,
							ancestry
						});
					}
				}
			}
			#unknown(mechanism, node, reason) {
				const fact = {
					mechanism,
					location: range(node),
					reason
				};
				if (this.#reserve("fact", fact)) this.#result.unresolved.push(fact);
			}
			#emit(path, mechanism, segments, node, inferred) {
				if (this.#result.capacity !== null) return;
				if (Buffer.byteLength(path) > this.#remaining()) {
					this.#capacity();
					return;
				}
				const fact = {
					path,
					mechanism,
					segments,
					location: range(node),
					confidence: inferred ? "low" : "medium",
					derivation: inferred ? "inferred" : segments.length === 1 && segments[0].value === path ? "literal" : "joined"
				};
				const key = JSON.stringify([
					path,
					mechanism,
					node.start,
					node.end
				]);
				if (this.#seen.has(key)) return;
				if (this.#reserve("fact", fact)) {
					this.#seen.add(key);
					this.#result.candidates.push(fact);
				}
			}
			#remaining() {
				return this.factByteBudget - this.#factBytes - this.#workBytes;
			}
			#capacity() {
				this.#result.capacity ??= {
					kind: "route-work-or-facts",
					limit_bytes: this.factByteBudget,
					accounted_fact_bytes: this.#factBytes,
					accounted_work_bytes: this.#workBytes
				};
			}
			#reserve(kind, value) {
				if (this.#result.capacity !== null) return false;
				const bytes = jsonValueByteLength(value, this.#remaining()) + 1;
				if (bytes > this.#remaining()) {
					this.#capacity();
					return false;
				}
				if (kind === "fact") this.#factBytes += bytes;
				else this.#workBytes += bytes;
				return true;
			}
			#queue(node, value = null) {
				return this.#reserve("work", {
					location: range(node),
					value
				});
			}
			#frame(frames, frame) {
				if (this.#queue(frame.node)) frames.push(frame);
			}
		};
	})))();
}

//#endregion
//#region dist/domain/browserDeadline.js
var MAX_BROWSER_DEADLINE_MS, DEFAULT_CDP_COMMAND_TIMEOUT_MS, CDP_DISCOVERY_RESPONSE_TIMEOUT_MS, CDP_CLEANUP_GRACE_MS, optionalBrowserDeadlineMs, selectedBrowserDeadlineMs, browserDeadlineIncrease, browserDeadlineRetry, noRuntimeOverrideSentence, webRuntimeCommandTimeoutSchema, COMMAND_TIMEOUT_OPERATIONS, cdpCommandTimeoutIsSelectable, cdpCommandTimeoutUnrelatedControl, cdpDeadlineSubject, cdpCommandDeadlineRecovery, cdpCleanupGraceExpired, selectedCdpCommandTimeoutMs;
function init_browserDeadline() {
	return (init_browserDeadline = __esmMin((() => {
		MAX_BROWSER_DEADLINE_MS = 2147483647;
		DEFAULT_CDP_COMMAND_TIMEOUT_MS = 2e4;
		CDP_DISCOVERY_RESPONSE_TIMEOUT_MS = 1e4;
		CDP_CLEANUP_GRACE_MS = 5e3;
		optionalBrowserDeadlineMs = (description) => z.number().int().min(1).max(MAX_BROWSER_DEADLINE_MS).optional().describe(description);
		selectedBrowserDeadlineMs = (selected, defaultMs) => selected ?? defaultMs;
		browserDeadlineIncrease = (key, timeoutMs, defaultMs, cli) => timeoutMs < 2147483647 ? `Increase ${key} above ${String(timeoutMs)} (integer milliseconds from 1 to ${String(MAX_BROWSER_DEADLINE_MS)}; omitted means ${String(defaultMs)}), or use ${cli} on the CLI.` : `${key} is already at the maximum ${String(MAX_BROWSER_DEADLINE_MS)} ms; do not increase it further.`;
		browserDeadlineRetry = "Applies on the next call. Allow execution, cleanup and delivery headroom in the outer MCP client deadline. Confirm outstanding work and cleanup before retrying.";
		noRuntimeOverrideSentence = (allowance, unrelatedControl) => `${allowance} This release has no runtime override.${unrelatedControl === undefined ? "" : ` ${unrelatedControl} does not raise it.`}`;
		webRuntimeCommandTimeoutSchema = optionalBrowserDeadlineMs(`CDP WebSocket handshake and per-command response deadline in milliseconds (default ${String(DEFAULT_CDP_COMMAND_TIMEOUT_MS)}). Omitted means ${String(DEFAULT_CDP_COMMAND_TIMEOUT_MS)} and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery response deadline, and not the ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace. It also bounds passive script-source collection and the inspection/source-join phase that share this deadline. Does not raise the fixed protocol, retained-event, or source byte budgets. CDP discovery and cleanup grace have no runtime override.`);
		COMMAND_TIMEOUT_OPERATIONS = new Set([
			"inspect_web_page",
			"analyze_web_bundle",
			"observe_web_session",
			"observe_web_execution",
			"inspect_web_event_listeners",
			"discover_webmcp_tools",
			"capture_web_screenshot",
			"inspect_electron_page",
			"capture_browser_scenario"
		]);
		cdpCommandTimeoutIsSelectable = (operation) => COMMAND_TIMEOUT_OPERATIONS.has(operation);
		cdpCommandTimeoutUnrelatedControl = (operation) => cdpCommandTimeoutIsSelectable(operation) ? "command_timeout_ms" : undefined;
		cdpDeadlineSubject = (timeoutMs, phase, method, selectable) => {
			const budget = selectable ? `${String(timeoutMs)} ms command_timeout_ms` : `fixed ${String(timeoutMs)} ms`;
			if (phase === "handshake") return `CDP WebSocket handshake exceeded its ${budget} deadline (deadlineExpired).`;
			if (phase === "source-join") return `The inspection/source-join phase exceeded its ${budget} deadline (deadlineExpired).`;
			return `CDP command ${method ?? "request"} exceeded its ${budget} response deadline (deadlineExpired).`;
		};
		cdpCommandDeadlineRecovery = (timeoutMs, phase, method, selectable = true) => {
			const subject = cdpDeadlineSubject(timeoutMs, phase, method, selectable);
			if (!selectable) {
				const fixed = noRuntimeOverrideSentence(`${subject} This is not the caller observation window and not the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery deadline.`);
				return {
					userMessage: fixed,
					remediationAction: fixed
				};
			}
			return {
				userMessage: `${subject} This is not the caller observation window, not the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery deadline, and not the ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace.`,
				remediationAction: `${browserDeadlineIncrease("command_timeout_ms", timeoutMs, DEFAULT_CDP_COMMAND_TIMEOUT_MS, "--command-timeout-ms")} ${browserDeadlineRetry} command_timeout_ms does not raise the fixed protocol, retained-event, or source byte budgets, the ${String(CDP_DISCOVERY_RESPONSE_TIMEOUT_MS)} ms CDP discovery response deadline, or the ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace. Those have no runtime override.`
			};
		};
		cdpCleanupGraceExpired = () => noRuntimeOverrideSentence(`CDP runtime cleanup exceeded its ${String(CDP_CLEANUP_GRACE_MS)} ms cleanup grace.`, "command_timeout_ms");
		selectedCdpCommandTimeoutMs = (selected) => selectedBrowserDeadlineMs(selected, DEFAULT_CDP_COMMAND_TIMEOUT_MS);
	})))();
}

//#endregion
//#region dist/domain/urlComponents.js
var urlDeclaresQueryOrFragment;
function init_urlComponents() {
	return (init_urlComponents = __esmMin((() => {
		urlDeclaresQueryOrFragment = (url) => url.href.includes("?") || url.href.includes("#");
	})))();
}

//#endregion
//#region dist/domain/recordedTransportUrl.js
/** Separator coordinates shared by name projection and selected-value matching. */
function* queryFields(query) {
	let start = query.startsWith("?") ? 1 : 0;
	let equals = query.indexOf("=", start);
	while (start < query.length) {
		const separator = query.indexOf("&", start);
		const end = separator < 0 ? query.length : separator;
		if (end > start) yield [
			start,
			equals >= start && equals < end ? equals : end,
			end
		];
		start = end + 1;
		if (equals >= 0 && equals < start) equals = query.indexOf("=", start);
	}
}
/** Scan one field at a time; selection avoids decoding unrelated values. */
function* iterateUrlQueryParameters(query, selected) {
	for (const [start, nameEnd, end] of queryFields(query)) {
		const name = formComponent(query.slice(start, nameEnd));
		if (selected === undefined || selected.has(name)) yield [name, formComponent(nameEnd < end ? query.slice(nameEnd + 1, end) : "")];
	}
}
/** WHATWG form-query names, preserving order, repeats and empty names without decoding values. */
function* parseUrlQueryParameterNames(query) {
	for (const [start, nameEnd] of queryFields(query)) yield formComponent(query.slice(start, nameEnd));
}
var parseRecordedTransportUrl, formComponent, singleQueryValues, recordedPathSegments;
function init_recordedTransportUrl() {
	return (init_recordedTransportUrl = __esmMin((() => {
		parseRecordedTransportUrl = (value, options = {}) => {
			const prefix = /^[\x00-\x20]*(?:([A-Za-z][A-Za-z0-9+.-]*):)?\/\//u.exec(value);
			const absolute = URL.parse(value);
			const credentialBase = options.credentialBaseUrl === undefined ? null : URL.parse(options.credentialBaseUrl);
			if (credentialBase !== null) {
				credentialBase.username = "";
				credentialBase.password = "";
			}
			const parsed = credentialBase === null ? absolute ?? URL.parse(value, "https://rea.invalid") : URL.parse(value, credentialBase);
			const hasCredentials = parsed !== null && (parsed.username !== "" || parsed.password !== "");
			const origin = absolute !== null && absolute.origin !== "null" ? absolute.origin : null;
			if (prefix === null) return {
				origin,
				path: null,
				credentials: hasCredentials ? "ambiguous" : null
			};
			const authorityStart = prefix[0].length;
			const protocol = parsed?.protocol ?? `${prefix[1]?.toLowerCase() ?? "https"}:`;
			const special = [
				"ftp:",
				"file:",
				"http:",
				"https:",
				"ws:",
				"wss:"
			].includes(protocol);
			let authorityEnd = authorityStart;
			while (authorityEnd < value.length && !"/?#".includes(value[authorityEnd]) && !(special && value[authorityEnd] === "\\")) authorityEnd += 1;
			const authority = value.slice(authorityStart, authorityEnd);
			const stableAuthority = authority.length > 0 && !/[\t\n\r]/u.test(authority);
			const at = authority.lastIndexOf("@");
			const credentials = !stableAuthority && hasCredentials ? "ambiguous" : at >= 0 ? {
				start: authorityStart,
				end: authorityStart + at + 1
			} : hasCredentials ? "ambiguous" : null;
			if (origin === null || !/^[A-Za-z][A-Za-z0-9+.-]*:\/\//u.test(value) || !stableAuthority || special && value[authorityEnd] === "\\") return {
				origin,
				path: null,
				credentials
			};
			const hash = value.indexOf("#", authorityEnd);
			const question = value.indexOf("?", authorityEnd);
			const hasQuery = question >= 0 && (hash < 0 || question < hash);
			const query = options.includeQuery === true ? { query: absolute.search || (hasQuery ? "?" : "") } : {};
			if (value[authorityEnd] !== "/") return {
				origin,
				path: "/",
				credentials,
				...query
			};
			let pathEnd = authorityEnd;
			while (pathEnd < value.length && !"?#".includes(value[pathEnd])) pathEnd += 1;
			return {
				origin,
				path: value.slice(authorityEnd, pathEnd),
				credentials,
				...query
			};
		};
		formComponent = (raw) => {
			if (!/[%+\uD800-\uDFFF]/u.test(raw)) return raw;
			if (!/[\uD800-\uDFFF]/u.test(raw)) {
				try {
					return decodeURIComponent(raw.replaceAll("+", " "));
				} catch {}
			}
			return new URLSearchParams(`value=${raw}`).get("value") ?? "";
		};
		singleQueryValues = (query) => {
			const values = new Map();
			for (const [name, value] of iterateUrlQueryParameters(query ?? "")) {
				if (values.has(name) && values.get(name) !== value) return undefined;
				values.set(name, value);
			}
			return values;
		};
		recordedPathSegments = (path, indexes) => {
			const needed = new Set();
			for (const index of indexes) if (Number.isSafeInteger(index) && index >= 0) needed.add(index);
			const result = new Map();
			if (needed.size === 0) return result;
			let start = path.indexOf("/");
			if (start < 0) return result;
			start += 1;
			let index = 0;
			while (needed.size > 0) {
				const end = path.indexOf("/", start);
				if (needed.delete(index)) result.set(index, path.slice(start, end < 0 ? path.length : end));
				if (end < 0) break;
				start = end + 1;
				index += 1;
			}
			return result;
		};
	})))();
}

//#endregion
//#region dist/domain/browserObservation.js
var parseExactOrigin, browserOriginSchema, recordedBrowserOriginSchema, isLiteralLoopbackHostname, HTTP_ENDPOINT_MESSAGE, BROWSER_SOCKET_PATH, REDACTED_BROWSER_SOCKET_PATH, explicitEndpointAuthority, httpDiscoveryOrigin, browserSocketAuthority, browserEndpointSchema, browserObservationEndpointSchema, recordedBrowserObservationEndpointSchema, browserAllowedOriginsSchema, browserInput, listBrowserTargetsInputSchema, inspectWebPageInputFacts, inspectWebPageWithoutSourceSchema, inspectWebPageWithSourceShapeSchema, refineInspectWebPageInput, inspectWebPageWithSourceInputSchema, inspectWebPageInputSchema, sanitizedBrowserUrlSchema, observeBrowserUrl, sanitizeBrowserUrl, removeUrlUserInfo, credentialFreeHref, sanitizeEndpointCandidate;
function init_browserObservation() {
	return (init_browserObservation = __esmMin((() => {
		init_browserDeadline();
		init_urlComponents();
		init_recordedTransportUrl();
		parseExactOrigin = (value) => {
			let url;
			try {
				url = new URL(value);
			} catch (cause) {
				void cause;
				return undefined;
			}
			if (url.protocol !== "http:" && url.protocol !== "https:" || url.hostname.includes("*") || url.username !== "" || url.password !== "" || url.pathname !== "/" || urlDeclaresQueryOrFragment(url)) return undefined;
			return url.origin;
		};
		browserOriginSchema = z.string().min(1).transform((value, context) => {
			const origin = parseExactOrigin(value);
			if (origin === undefined) {
				context.addIssue({
					code: "custom",
					message: "Expected one exact HTTP(S) origin without a path or wildcard"
				});
				return z.NEVER;
			}
			return origin;
		});
		recordedBrowserOriginSchema = z.string().superRefine((value, context) => {
			const parsed = browserOriginSchema.safeParse(value);
			if (parsed.success && parsed.data === value) return;
			context.addIssue({
				code: "custom",
				message: "Expected one canonical HTTP(S) origin"
			});
		});
		isLiteralLoopbackHostname = (hostname) => hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1";
		HTTP_ENDPOINT_MESSAGE = "CDP endpoint must be an explicit-port HTTP URL on 127.0.0.1 or ::1";
		BROWSER_SOCKET_PATH = "/devtools/browser/";
		REDACTED_BROWSER_SOCKET_PATH = `${BROWSER_SOCKET_PATH}[REDACTED]`;
		explicitEndpointAuthority = (value, url) => {
			const authority = /^[a-z][a-z0-9+.-]*:\/\/([^/?#\\]*)/iu.exec(value)?.[1];
			const port = authority === undefined ? undefined : /:([0-9]+)$/u.exec(authority)?.[1];
			return port === undefined ? undefined : `${url.protocol}//${url.hostname}:${String(Number(port))}`;
		};
		httpDiscoveryOrigin = (value, url) => url.protocol === "http:" && isLiteralLoopbackHostname(url.hostname) && url.username === "" && url.password === "" && url.pathname === "/" && !urlDeclaresQueryOrFragment(url) ? explicitEndpointAuthority(value, url) : undefined;
		browserSocketAuthority = (value, url) => {
			const id = url.pathname.slice(BROWSER_SOCKET_PATH.length);
			return url.protocol === "ws:" && isLiteralLoopbackHostname(url.hostname) && url.username === "" && url.password === "" && !urlDeclaresQueryOrFragment(url) && url.pathname.startsWith(BROWSER_SOCKET_PATH) && id.length > 0 && !id.includes("/") ? explicitEndpointAuthority(value, url) : undefined;
		};
		browserEndpointSchema = z.string().min(1).transform((value, context) => {
			const url = URL.parse(value);
			const origin = url === null ? undefined : httpDiscoveryOrigin(value, url);
			if (origin !== undefined) return origin;
			context.addIssue({
				code: "custom",
				message: url === null ? "Invalid CDP endpoint URL" : HTTP_ENDPOINT_MESSAGE
			});
			return z.NEVER;
		});
		browserObservationEndpointSchema = z.string().min(1).describe("Literal loopback CDP endpoint: http://127.0.0.1:PORT, or ws://127.0.0.1:PORT/devtools/browser/ID.").transform((value, context) => {
			const url = URL.parse(value);
			if (url === null) {
				context.addIssue({
					code: "custom",
					message: "Invalid CDP endpoint URL"
				});
				return z.NEVER;
			}
			const origin = httpDiscoveryOrigin(value, url);
			if (origin !== undefined) return {
				transport: "http_discovery",
				url: origin,
				recorded: origin
			};
			const authority = browserSocketAuthority(value, url);
			if (authority !== undefined) return {
				transport: "browser_websocket",
				url: `${authority}${url.pathname}`,
				recorded: `${authority}${REDACTED_BROWSER_SOCKET_PATH}`
			};
			context.addIssue({
				code: "custom",
				message: url.protocol === "ws:" ? "CDP browser WebSocket must be ws://127.0.0.1:PORT/devtools/browser/ID or ws://[::1]:PORT/devtools/browser/ID" : HTTP_ENDPOINT_MESSAGE
			});
			return z.NEVER;
		});
		recordedBrowserObservationEndpointSchema = z.string().min(1).refine((value) => {
			const url = URL.parse(value);
			return url !== null && (httpDiscoveryOrigin(value, url) !== undefined || browserSocketAuthority(value, url) !== undefined && url.pathname === REDACTED_BROWSER_SOCKET_PATH);
		}, { message: "Recorded CDP endpoint must be a loopback HTTP origin or a redacted browser WebSocket URL" });
		browserAllowedOriginsSchema = z.array(browserOriginSchema).transform((origins) => Array.from(new Set(origins)).sort()).default([]);
		browserInput = {
			cdp_endpoint: browserObservationEndpointSchema,
			allowed_origins: browserAllowedOriginsSchema
		};
		listBrowserTargetsInputSchema = z.strictObject({ ...browserInput });
		inspectWebPageInputFacts = {
			...browserInput,
			target_id: z.string().min(1),
			command_timeout_ms: webRuntimeCommandTimeoutSchema,
			observation_ms: z.int().min(0).default(500),
			include_accessibility_text: z.boolean().default(false),
			include_console_text: z.boolean().default(false),
			include_json_body_shapes: z.boolean().default(false),
			include_websocket_shapes: z.boolean().default(false),
			include_storage_keys: z.boolean().default(false),
			include_storage_fingerprints: z.boolean().default(false)
		};
		inspectWebPageWithoutSourceSchema = z.strictObject({
			...inspectWebPageInputFacts,
			include_script_sources: z.literal(false).optional().default(false)
		});
		inspectWebPageWithSourceShapeSchema = z.strictObject({
			...inspectWebPageInputFacts,
			include_script_sources: z.literal(true).default(true)
		});
		refineInspectWebPageInput = (input, context) => {
			if (input.include_storage_fingerprints && !input.include_storage_keys) context.addIssue({
				code: "custom",
				path: ["include_storage_fingerprints"],
				message: "Storage fingerprints require storage key capture"
			});
		};
		inspectWebPageWithSourceInputSchema = inspectWebPageWithSourceShapeSchema.superRefine(refineInspectWebPageInput);
		inspectWebPageInputSchema = z.discriminatedUnion("include_script_sources", [inspectWebPageWithoutSourceSchema.superRefine(refineInspectWebPageInput), inspectWebPageWithSourceShapeSchema.extend({ include_script_sources: z.literal(true) }).superRefine(refineInspectWebPageInput)]);
		sanitizedBrowserUrlSchema = z.object({
			url: z.string(),
			origin: z.string().nullable(),
			query_parameter_names: z.array(z.string()),
			redacted: z.boolean()
		});
		observeBrowserUrl = (value) => {
			let parsed;
			try {
				parsed = new URL(value);
			} catch (cause) {
				void cause;
				return {
					kind: "malformed",
					source: value
				};
			}
			const hadCredentials = parsed.username !== "" || parsed.password !== "";
			return {
				kind: "parsed",
				source: value,
				protocol: parsed.protocol,
				sanitized: {
					url: hadCredentials ? removeUrlUserInfo(value, parsed) : value,
					origin: parsed.origin === "null" ? null : parsed.origin,
					query_parameter_names: [...parseUrlQueryParameterNames(parsed.search)],
					redacted: hadCredentials
				}
			};
		};
		sanitizeBrowserUrl = (value) => {
			const observation = observeBrowserUrl(value);
			return observation.kind === "parsed" ? observation.sanitized : {
				url: observation.source,
				origin: null,
				query_parameter_names: [],
				redacted: false
			};
		};
		removeUrlUserInfo = (value, parsed) => {
			const { credentials } = parseRecordedTransportUrl(value);
			return credentials === null || credentials === "ambiguous" ? credentialFreeHref(parsed) : `${value.slice(0, credentials.start)}${value.slice(credentials.end)}`;
		};
		credentialFreeHref = (parsed) => {
			parsed.username = "";
			parsed.password = "";
			return parsed.href;
		};
		sanitizeEndpointCandidate = (value) => {
			return sanitizeBrowserUrl(value).url;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticIr.js
var failedJavaScriptSemanticIr;
function init_javascriptSemanticIr() {
	return (init_javascriptSemanticIr = __esmMin((() => {
		failedJavaScriptSemanticIr = () => ({
			schema: "JavaScriptSemanticIR",
			scopes: [],
			bindings: [],
			callables: [],
			references: [],
			moduleLinks: [],
			callSites: [],
			argumentFlows: [],
			callReturnFlows: [],
			callResultFlows: [],
			closureCaptures: [],
			promiseOperations: [],
			eventOperations: [],
			timerOperations: [],
			childProcessSpawns: [],
			childProcessInteractions: [],
			configurationOperations: [],
			requestOperations: [],
			boundaryOperations: [],
			resourceOperations: [],
			assignmentFlows: [],
			expressionFlows: [],
			initializerFlows: [],
			literalReturns: [],
			expressionFlowsTruncated: false,
			objectOperations: [],
			functionFingerprints: [],
			frontiers: [],
			coverage: {
				status: "failed",
				omittedCount: null
			},
			limitations: ["JavaScript parsing failed; no semantic absence claim is available.", "No JavaScript was executed."]
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptCommonJsExportReceivers.js
/**
* Capture receivers before their RHS, then compare with the final public
* identity. Fresh allocations prove distinctness; explicit wrapper reads
* preserve even opaque identities. Branches and deferred execution remain
* uncertain, as do local aliases. Facts live for one analysis and the
* cooperative traversal bounds work to the source tree size.
*/
function* indexCommonJsExportReceiversSteps(state) {
	const initial = state.program;
	let publicIdentity = initial;
	let exportsIdentity = initial;
	let moduleIntact = true;
	let deferredReplacement = false;
	const fresh = new WeakSet([initial]);
	const values = new WeakMap();
	const captures = new Map();
	const describedFields = new Map();
	const deletions = new Map();
	const execution = [];
	const publicCallWrites = new WeakSet();
	for (const { node, path } of state.ambientWriteEffects) {
		if ((t.isCallExpression(node) || t.isOptionalCallExpression(node)) && path[0] === "commonjs-module" && path.length <= 2 && (path.length === 1 || semanticPropertyPathKeyMatches(path[1] ?? null, "exports"))) publicCallWrites.add(node);
	}
	const valueOf = (node) => {
		const value = unwrapJavaScriptExpression(node).node;
		return values.has(value) ? values.get(value) ?? null : value;
	};
	const write = (target, identity, mode) => {
		target = unwrapJavaScriptExpression(target).node;
		const possiblePublicWrite = (t.isMemberExpression(target) || t.isOptionalMemberExpression(target)) && isUnshadowedGlobal(target.object, state, "module") && semanticStaticPropertyKey(target.property, target.computed) === null;
		const publicWrite = isCommonJsModuleExports(target, state) || possiblePublicWrite;
		const exportsWrite = isUnshadowedGlobal(target, state, "exports");
		const moduleWrite = isUnshadowedGlobal(target, state, "module");
		if (!publicWrite && !exportsWrite && !moduleWrite) return;
		if (mode === "deferred") {
			deferredReplacement = true;
			return;
		}
		const selected = mode === "ordered" && !possiblePublicWrite ? identity : null;
		if (moduleWrite) moduleIntact = false;
		if (publicWrite || moduleWrite) publicIdentity = moduleIntact ? selected : null;
		if (exportsWrite) exportsIdentity = selected;
	};
	yield* traverseJavaScriptValueAstSteps(state.program, state.erasedSyntaxNodes, {
		enter: (node, parent) => {
			const outer = execution.at(-1) ?? "ordered";
			const mode = outer === "deferred" || t.isFunction(node) || t.isClass(node) ? "deferred" : outer === "conditional" || hasDestructuringEvaluationOrder(node) || t.isIfStatement(node) || t.isSwitchStatement(node) || t.isLoop(node) || t.isTryStatement(node) || t.isObjectPattern(node) || t.isArrayPattern(node) || t.isLogicalExpression(parent) && parent.right === node || t.isAssignmentPattern(parent) && parent.right === node || t.isAssignmentExpression(parent) && [
				"&&=",
				"||=",
				"??="
			].includes(parent.operator) && parent.right === node || t.isOptionalCallExpression(parent) || t.isOptionalMemberExpression(parent) && parent.property === node || t.isConditionalExpression(parent) && parent.test !== node ? "conditional" : "ordered";
			execution.push(mode);
			if (t.isAssignmentExpression(node) && commonJsExportName(node.left, state) !== undefined && !isCommonJsModuleExports(node.left, state)) {
				const receiver = t.isMemberExpression(node.left) || t.isOptionalMemberExpression(node.left) ? node.left.object : null;
				captures.set(node, mode !== "ordered" ? null : receiver !== null && isUnshadowedGlobal(receiver, state, "exports") ? exportsIdentity : publicIdentity);
			}
			const descriptor = commonJsDefinedExport(node, state);
			if (descriptor !== undefined) {
				const receiver = isUnshadowedGlobal(descriptor.receiver, state, "exports") ? exportsIdentity : publicIdentity;
				const names = describedFields.get(receiver) ?? new Set();
				names.add(descriptor.exportedName);
				describedFields.set(receiver, names);
			}
			const defined = descriptor ?? commonJsAssignedExports(node, state);
			if (defined !== undefined && t.isCallExpression(node)) captures.set(node, mode !== "ordered" ? null : isUnshadowedGlobal(defined.receiver, state, "exports") ? exportsIdentity : publicIdentity);
		},
		exit: (node) => {
			const mode = execution.pop() ?? "conditional";
			if (publicCallWrites.has(node)) {
				if (mode === "deferred") deferredReplacement = true;
				else publicIdentity = null;
			}
			if (t.isAssignmentExpression(node)) {
				const left = unwrapJavaScriptExpression(node.left).node;
				const identity = node.operator === "=" && (t.isIdentifier(left) || t.isMemberExpression(left) || t.isOptionalMemberExpression(left)) ? valueOf(node.right) : null;
				for (const target of semanticWriteTargets(node.left)) write(target, identity, mode);
				values.set(node, identity);
			} else if (t.isVariableDeclarator(node) && node.init != null) {
				for (const target of semanticWriteTargets(node.id)) write(target, t.isIdentifier(node.id) ? valueOf(node.init) : null, mode);
			} else if (t.isForOfStatement(node) || t.isForInStatement(node)) {
				if (!t.isVariableDeclaration(node.left)) for (const target of semanticWriteTargets(node.left)) write(target, null, mode);
			} else if (t.isUpdateExpression(node) || t.isUnaryExpression(node, { operator: "delete" })) {
				if (t.isUnaryExpression(node, { operator: "delete" })) {
					const name = commonJsExportName(node.argument, state);
					if (name !== undefined && !isCommonJsModuleExports(node.argument, state) && (t.isMemberExpression(node.argument) || t.isOptionalMemberExpression(node.argument))) {
						const receiver = isUnshadowedGlobal(node.argument.object, state, "exports") ? exportsIdentity : publicIdentity;
						const fields = deletions.get(receiver) ?? new Map();
						fields.set(name, {
							node,
							mode: name === "*" && mode === "ordered" ? "conditional" : mode
						});
						deletions.set(receiver, fields);
					}
				}
				write(node.argument, null, mode);
			} else if (isUnshadowedGlobal(node, state, "exports")) {
				values.set(node, exportsIdentity);
			} else if (isCommonJsModuleExports(node, state)) {
				values.set(node, publicIdentity);
			} else if (t.isObjectExpression(node) || t.isArrayExpression(node) || t.isFunctionExpression(node) || t.isArrowFunctionExpression(node) || t.isClassExpression(node)) {
				values.set(node, node);
				fresh.add(node);
			} else if (t.isSequenceExpression(node)) {
				const last = node.expressions.at(-1);
				values.set(node, last === undefined ? null : valueOf(last));
			}
		}
	});
	const effects = new Map();
	for (const [node, receiver] of captures) {
		const status = deferredReplacement || receiver === null || publicIdentity === null ? "uncertain" : receiver === publicIdentity ? "connected" : fresh.has(receiver) && fresh.has(publicIdentity) ? "detached" : "uncertain";
		if (status === "detached") {
			effects.set(node, { receiver: status });
			continue;
		}
		const fields = new Map();
		for (const { exportedName } of commonJsRuntimeExportValues(node, state)) {
			const removed = [deletions.get(receiver)?.get(exportedName), deletions.get(receiver)?.get("*")].filter((deletion) => deletion !== undefined && (deletion.mode === "deferred" || (deletion.node.start ?? -1) > (node.start ?? -1)));
			if (removed.length === 0) continue;
			const configurable = (t.isAssignmentExpression(node) || commonJsAssignedExports(node, state) !== undefined) && !describedFields.get(receiver)?.has(exportedName) && !describedFields.get(receiver)?.has("*");
			fields.set(exportedName, configurable && status !== "uncertain" && removed.every((deletion) => deletion?.mode === "ordered") ? "detached" : "uncertain");
		}
		effects.set(node, {
			receiver: status,
			...fields.size === 0 ? {} : { fields }
		});
	}
	return effects;
}
var exportInvocations, commonJsExportInvocation, commonJsExportApplicability, copiedOwnFields, isCommonJsModuleExports, commonJsExportName, commonJsDefinedExport, commonJsAssignedExports, commonJsRuntimeExportValues, hasDestructuringEvaluationOrder;
function init_javascriptCommonJsExportReceivers() {
	return (init_javascriptCommonJsExportReceivers = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticPropertyPaths();
		init_javascriptModuleInterop();
		init_javascriptSemanticValues();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticResourceLimits();
		exportInvocations = new WeakMap();
		commonJsExportInvocation = (node, state) => {
			let interop = exportInvocations.get(state);
			if (interop === undefined) {
				interop = createSemanticModuleInterop(state);
				for (const { node: write, path } of state.ambientWriteEffects) if (write !== undefined && path[0] === "global") interop.retainWrite(write, ["intrinsic", ...path.slice(1).map((key) => typeof key === "string" || typeof key === "number" ? String(key) : null)]);
				exportInvocations.set(state, interop);
			}
			return interop.intrinsicInvocation(node);
		};
		commonJsExportApplicability = (effect, name) => effect?.receiver === "detached" ? "detached" : effect?.fields?.get(name) ?? effect?.receiver ?? "connected";
		copiedOwnFields = (source, state) => {
			const unknown = {
				definite: new Set(),
				complete: false
			};
			const pending = [source];
			const seen = new Set();
			let common;
			let complete = true;
			while (pending.length > 0) {
				const node = unwrapJavaScriptExpression(pending.pop()).node;
				if (seen.has(node)) continue;
				if (seen.size >= 512) {
					state.valueResourceLimits.add("alias-selections");
					return unknown;
				}
				seen.add(node);
				if (t.isIdentifier(node)) {
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined) return unknown;
					if (binding.memberWrites.some((effect) => semanticEffectTiming(source, effect.node, state) !== "after") || binding.escapedPaths.some((effect) => effect.node !== undefined && !((effect.node.start ?? -1) <= (source.start ?? -1) && (effect.node.end ?? -1) >= (source.end ?? -1)) && semanticEffectTiming(source, effect.node, state) !== "after")) return unknown;
					const selected = semanticProjectedSourcesAtRead(binding, node, [], state, false, source);
					if (selected === undefined || selected.length === 0 || selected.some((value) => value.path.length !== 0)) return unknown;
					if (seen.size + pending.length + selected.length > 512) {
						state.valueResourceLimits.add("alias-selections");
						return unknown;
					}
					for (const value of selected) pending.push(value.node);
					continue;
				}
				if (t.isObjectExpression(node) && node.properties.some((property) => t.isObjectMethod(property) && property.kind !== "method")) return unknown;
				const selected = evaluateSemanticExpression(node, state, source);
				const fields = selected.status === "object" ? selected.properties : selected.status === "array" ? selected.items : [];
				const own = new Set(fields.filter((field) => field.presence === "present").map((field) => field.name));
				const exact = selected.status === "object" ? !selected.unknownProperties : selected.status === "array" ? !selected.unknownItems : selected.status === "literal" && selected.value === null;
				complete &&= exact && (common === undefined || common.size === own.size && [...common].every((key) => own.has(key)));
				common = common === undefined ? own : new Set([...common].filter((key) => own.has(key)));
			}
			return {
				definite: common ?? new Set(),
				complete
			};
		};
		isCommonJsModuleExports = (node, state) => (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) && isUnshadowedGlobal(node.object, state, "module") && semanticStaticPropertyKey(node.property, node.computed) === "exports";
		commonJsExportName = (node, state) => {
			if (!t.isMemberExpression(node) && !t.isOptionalMemberExpression(node)) return undefined;
			const key = semanticStaticPropertyKey(node.property, node.computed);
			if (isUnshadowedGlobal(node.object, state, "exports") || isCommonJsModuleExports(node.object, state)) return key === null ? "*" : key;
			return isCommonJsModuleExports(node, state) ? "default" : undefined;
		};
		commonJsDefinedExport = (node, state) => {
			if (!t.isCallExpression(node)) return undefined;
			const [target, key, descriptor] = node.arguments;
			if (target === undefined || key === undefined || descriptor === undefined || t.isSpreadElement(target) || t.isSpreadElement(key) || t.isSpreadElement(descriptor) || t.isArgumentPlaceholder(target) || t.isArgumentPlaceholder(key) || t.isArgumentPlaceholder(descriptor)) return undefined;
			const receiver = unwrapJavaScriptExpression(target).node;
			if (!isUnshadowedGlobal(receiver, state, "exports") && !isCommonJsModuleExports(receiver, state) || !isUnmodifiedGlobalReference(node.callee, state, ["Object", "defineProperty"])) return undefined;
			return {
				exportedName: semanticStaticPropertyKey(key, true) ?? "*",
				receiver,
				descriptor
			};
		};
		commonJsAssignedExports = (node, state) => {
			if (!t.isCallExpression(node)) return undefined;
			const invocation = commonJsExportInvocation(node, state);
			if (invocation?.kind !== "known" || invocation.path.length !== 3 || invocation.path[0] !== "intrinsic" || invocation.path[1] !== "Object" || invocation.path[2] !== "assign") return undefined;
			const [target, ...sources] = invocation.arguments ?? [];
			if (!t.isExpression(target)) return undefined;
			const receiver = unwrapJavaScriptExpression(target).node;
			if (!isUnshadowedGlobal(receiver, state, "exports") && !isCommonJsModuleExports(receiver, state)) return undefined;
			return {
				receiver,
				sources: sources.map((source) => ({
					value: t.isExpression(source) ? source : null,
					...t.isSpreadElement(source) ? { iterationSource: source.argument } : {}
				}))
			};
		};
		commonJsRuntimeExportValues = (node, state) => {
			if (t.isAssignmentExpression(node)) {
				const exportedName = commonJsExportName(node.left, state);
				return exportedName === undefined ? [] : [{
					exportedName,
					value: node.operator === "=" ? node.right : null
				}];
			}
			const assigned = commonJsAssignedExports(node, state);
			if (assigned !== undefined) {
				const exported = [];
				const overwritten = new Set();
				for (let index = assigned.sources.length - 1; index >= 0; index--) {
					const { value, iterationSource } = assigned.sources[index];
					if (value === null) {
						exported.push({
							exportedName: "*",
							value: null,
							...iterationSource === undefined ? {} : { iterationSource }
						});
						continue;
					}
					const fields = copiedOwnFields(value, state);
					if (fields.complete) {
						for (const name of fields.definite) if (!overwritten.has(name)) exported.push({
							exportedName: name,
							value,
							projection: [name],
							ownEnumerable: true
						});
					} else exported.push({
						exportedName: "*",
						value,
						projection: [{ excludedKeys: [...overwritten] }],
						ownEnumerable: true
					});
					for (const field of fields.definite) overwritten.add(field);
				}
				return exported;
			}
			const defined = commonJsDefinedExport(node, state);
			if (defined === undefined) return [];
			const descriptor = unwrapJavaScriptExpression(defined.descriptor).node;
			return [{
				exportedName: defined.exportedName,
				value: t.isObjectExpression(descriptor) ? semanticFinalObjectProperty(descriptor, "value") ?? null : null
			}];
		};
		hasDestructuringEvaluationOrder = (node) => {
			const pattern = t.isAssignmentExpression(node) ? unwrapJavaScriptExpression(node.left).node : t.isVariableDeclarator(node) ? node.id : undefined;
			return t.isObjectPattern(pattern) || t.isArrayPattern(pattern);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticProjection.js
/** Collect lexical references in steps while preserving resolution and visit order. */
function* collectSemanticReferencesSteps(program, state, name) {
	const output = [];
	const seen = new Set();
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
		if (!t.isIdentifier(node) || parent === null || name !== undefined && node.name !== name) return;
		let ancestors;
		const ancestry = () => ancestors ??= readAncestors();
		const role = semanticIdentifierRole(node, parent, ancestry);
		if (role === null) return;
		const roles = role === "write" && semanticReadsBeforeWrite(node, semanticWrappedWriteSite(node, parent, ancestry()) ?? parent) ? ["read", "write"] : [role];
		for (const resolvedRole of roles) {
			const key = `${String(node.start)}:${resolvedRole}:${node.name}`;
			if (seen.has(key)) continue;
			seen.add(key);
			const binding = resolveSemanticBindingState(state, node, node.name);
			const blocked = binding === undefined && semanticResolutionBlocked(state, node, node.name);
			output.push({
				name: node.name,
				role: resolvedRole,
				location: range$1(node),
				bindingId: binding?.bindingId ?? null,
				resolution: binding !== undefined ? "resolved" : blocked ? "unknown" : "unbound"
			});
		}
	} });
	return output;
}
var collectSemanticCallable, collectSemanticModuleLink, collectImportEquals, collectSemanticReferences, immutableSemanticScopes, immutableSemanticBindings, callableKind, callableName, collectImports, collectNamedExports, collectRequireLink, collectUnboundRequireLink, requirePatternBindings, collectCommonJsExport, addCommonJsExport, addModuleLink, semanticCallableIdForNode, declarationCallableId, semanticReadsBeforeWrite, semanticIdentifierRole, enclosingPatternAncestor, bindsIdentifier, isPatternNode, isDeleteSite, isPatternOwnerDeclaration, semanticReferenceRole, patternNames, patternContains, declarationNames, defaultExportLocalName;
function init_javascriptSemanticProjection() {
	return (init_javascriptSemanticProjection = __esmMin((() => {
		init_javascriptSemanticState();
		init_javascriptSemanticRequireOrigin();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptAstValues();
		init_javascriptModuleDeclaration();
		init_javascriptCommonJsExportReceivers();
		init_javascriptSemanticEvaluationOrder();
		collectSemanticCallable = (input) => {
			const { node, parent, containerScope, bodyScope, state } = input;
			const kind = callableKind(node);
			if (kind === undefined) return;
			const callableId = semanticCallableIdForNode(node) ?? "callable:unknown:-1:-1";
			state.callables.push({
				callableId,
				kind,
				name: callableName(node, parent),
				containerScopeId: containerScope.scopeId,
				bodyScopeId: bodyScope === undefined || !bodyScope.bindingsComplete ? null : bodyScope.scopeId,
				location: range$1(node),
				computedKeyLocation: "key" in node && t.isNode(node.key) && semanticComputedMethodKey(node, node.key) ? range$1(node.key) : null,
				returnSites: [],
				returnCoverage: {
					status: "partial",
					retainedCount: 0,
					omittedCount: null
				}
			});
			state.callableNodesById.set(callableId, node);
		};
		collectSemanticModuleLink = (node, state, commonJsReceivers) => {
			if (state.erasedSyntaxNodes.has(node) && !t.isTSImportEqualsDeclaration(node) && !t.isImportDeclaration(node) && !t.isExportNamedDeclaration(node) && !t.isExportAllDeclaration(node)) return;
			if (t.isTSImportEqualsDeclaration(node)) collectImportEquals(node, state);
			else if (t.isImportDeclaration(node)) collectImports(node, state);
			else if (t.isExportAllDeclaration(node)) addModuleLink(state, {
				kind: isTypeOnlyExportDeclaration(node) ? "type-import" : "re-export",
				specifier: node.source.value,
				importedName: "*",
				localName: null,
				exportedName: "*",
				location: range$1(node)
			}, node);
			else if (t.isExportNamedDeclaration(node)) collectNamedExports(node, state);
			else if (t.isExportDefaultDeclaration(node)) addModuleLink(state, {
				kind: isErasedJavaScriptDeclaration(node.declaration) ? "type-import" : "export",
				specifier: null,
				importedName: null,
				localName: defaultExportLocalName(node.declaration),
				exportedName: "default",
				callableId: semanticCallableIdForNode(node.declaration),
				location: range$1(node)
			}, node);
			else if (t.isVariableDeclarator(node)) collectRequireLink(node, state);
			else if (t.isAssignmentExpression(node)) collectCommonJsExport(node, state, commonJsReceivers.get(node));
			else if (t.isCallExpression(node)) {
				collectCommonJsExport(node, state, commonJsReceivers.get(node));
				collectUnboundRequireLink(node, state);
			}
		};
		collectImportEquals = (node, state) => {
			const moduleReference = node.moduleReference;
			const specifier = semanticImportEqualsSpecifier(node) ?? (node.importKind === "type" && t.isTSExternalModuleReference(moduleReference) && t.isStringLiteral(moduleReference.expression) ? moduleReference.expression.value : null);
			if (specifier === null) return;
			addModuleLink(state, {
				kind: node.importKind === "type" ? "type-import" : "require",
				specifier,
				importedName: null,
				localName: node.id.name,
				exportedName: null,
				location: range$1(node)
			}, node);
		};
		collectSemanticReferences = (program, state, name) => completeSemanticSteps(collectSemanticReferencesSteps(program, state, name));
		immutableSemanticScopes = (state) => state.scopes.map((scope) => ({
			scopeId: scope.scopeId,
			parentScopeId: scope.parentScopeId,
			kind: scope.kind,
			location: scope.location,
			bindingsComplete: scope.bindingsComplete,
			bindingIds: [...scope.bindings.values()].map(({ bindingId }) => bindingId).sort(compareUnicodeCodePoints)
		}));
		immutableSemanticBindings = (state) => [...state.bindingsById.values()].map((binding) => ({
			bindingId: binding.bindingId,
			scopeId: binding.scopeId,
			name: binding.name,
			kind: binding.kind,
			mutable: binding.mutable,
			definitions: binding.definitions,
			value: evaluateSemanticBinding(binding, state),
			...binding.memberWrites.length > 0 && binding.initializers.length === 1 && binding.initializers[0]?.projection.length === 0 ? { initializerValue: evaluateSemanticExpression(binding.initializers[0].node, state, binding.initializers[0].node) } : {},
			provenance: evaluateSemanticProvenance(binding, state)
		})).sort((left, right) => compareUnicodeCodePoints(left.bindingId, right.bindingId));
		callableKind = (node) => {
			if (t.isClassMethod(node) || t.isClassPrivateMethod(node) || t.isObjectMethod(node)) return "method";
			if (t.isFunction(node)) return "function";
			if (t.isClass(node)) return "class";
			return undefined;
		};
		callableName = (node, parent) => {
			if ((t.isFunctionDeclaration(node) || t.isFunctionExpression(node) || t.isClassDeclaration(node) || t.isClassExpression(node)) && t.isIdentifier(node.id)) return node.id.name;
			if (t.isClassMethod(node) || t.isClassPrivateMethod(node) || t.isObjectMethod(node)) {
				if (t.isPrivateName(node.key)) return `#${node.key.id.name}`;
				return semanticStaticPropertyKey(node.key, node.computed) ?? `[computed@${String(node.start ?? -1)}]`;
			}
			if (parent !== null && t.isVariableDeclarator(parent) && t.isIdentifier(parent.id)) return parent.id.name;
			return null;
		};
		collectImports = (node, state) => {
			if (node.specifiers.length === 0) addModuleLink(state, {
				kind: isTypeOnlyImportDeclaration(node) ? "type-import" : "import",
				specifier: node.source.value,
				importedName: null,
				localName: null,
				exportedName: null,
				location: range$1(node)
			}, node);
			for (const specifier of node.specifiers) addModuleLink(state, {
				kind: isTypeOnlyImportDeclaration(node) || t.isImportSpecifier(specifier) && isTypeOnlyImportSpecifier(specifier) ? "type-import" : "import",
				specifier: node.source.value,
				importedName: t.isImportDefaultSpecifier(specifier) ? "default" : t.isImportNamespaceSpecifier(specifier) ? "*" : propertyName(specifier.imported),
				localName: specifier.local.name,
				exportedName: null,
				location: range$1(specifier)
			}, node);
		};
		collectNamedExports = (node, state) => {
			const declarationTypeOnly = isTypeOnlyExportDeclaration(node);
			if (node.declaration !== null && node.declaration !== undefined) for (const localName of declarationNames(node.declaration)) addModuleLink(state, {
				kind: declarationTypeOnly ? "type-import" : "export",
				specifier: null,
				importedName: null,
				localName,
				exportedName: localName,
				callableId: declarationCallableId(node.declaration, localName),
				location: range$1(node.declaration)
			}, node);
			for (const specifier of node.specifiers) if (t.isExportSpecifier(specifier) || t.isExportNamespaceSpecifier(specifier) && node.exportKind !== "type") addModuleLink(state, {
				kind: declarationTypeOnly || t.isExportSpecifier(specifier) && isTypeOnlyExportSpecifier(specifier) ? "type-import" : node.source == null ? "export" : "re-export",
				specifier: node.source?.value ?? null,
				importedName: t.isExportNamespaceSpecifier(specifier) ? "*" : propertyName(specifier.local),
				localName: node.source == null && t.isExportSpecifier(specifier) ? propertyName(specifier.local) : null,
				exportedName: propertyName(specifier.exported),
				location: range$1(specifier)
			}, node);
		};
		collectRequireLink = (node, state) => {
			const required = semanticRequireOrigin(node.init, state);
			if (required === undefined) return;
			const { origin, call } = required;
			const bindings = requirePatternBindings(node.id, origin.importedPath);
			for (const binding of bindings) addModuleLink(state, {
				kind: "require",
				specifier: origin.specifier,
				importedName: binding.importedName,
				localName: binding.localName,
				exportedName: null,
				location: range$1(node)
			}, node);
			if (bindings.length > 0) state.linkedRequireCalls.add(call);
		};
		collectUnboundRequireLink = (node, state) => {
			if (state.linkedRequireCalls.has(node)) return;
			const required = semanticRequireOrigin(node, state);
			if (required === undefined) return;
			addModuleLink(state, {
				kind: "require",
				specifier: required.origin.specifier,
				importedName: null,
				localName: null,
				exportedName: null,
				location: range$1(node)
			}, node);
			state.linkedRequireCalls.add(node);
		};
		requirePatternBindings = (pattern, path) => {
			if (t.isTSParameterProperty(pattern)) return requirePatternBindings(pattern.parameter, path);
			if (t.isIdentifier(pattern)) return [{
				importedName: path.at(-1) ?? "*",
				localName: pattern.name
			}];
			if (t.isAssignmentPattern(pattern)) return requirePatternBindings(pattern.left, path);
			if (t.isObjectPattern(pattern)) return pattern.properties.flatMap((property) => {
				if (t.isRestElement(property)) return [];
				const name = semanticStaticPropertyKey(property.key, property.computed);
				return name === null ? [] : requirePatternBindings(property.value, [...path, name]);
			});
			if (t.isArrayPattern(pattern)) return pattern.elements.flatMap((element, index) => element === null ? [] : requirePatternBindings(element, [...path, String(index)]));
			return [];
		};
		collectCommonJsExport = (node, state, receiverEffect) => {
			for (const exported of commonJsRuntimeExportValues(node, state)) {
				const applicability = commonJsExportApplicability(receiverEffect, exported.exportedName);
				if (applicability === "detached") continue;
				addCommonJsExport(node, state, exported.exportedName, applicability === "uncertain" ? null : exported.value, exported.projection);
			}
		};
		addCommonJsExport = (node, state, exportedName, exported, projection) => {
			let value = exported;
			while (t.isAssignmentExpression(value, { operator: "=" })) value = value.right;
			const required = value === null ? undefined : semanticRequireOrigin(value, state);
			const origin = projection?.some((key) => typeof key === "object" && key !== null && key.excludedKeys.length > 0) ? undefined : required?.origin;
			const selectedName = projection?.at(-1);
			addModuleLink(state, {
				kind: "commonjs-export",
				specifier: origin?.specifier ?? null,
				importedName: origin === undefined ? null : typeof selectedName === "string" || typeof selectedName === "number" ? String(selectedName) : origin.importedPath.at(-1) ?? null,
				localName: projection === undefined && value !== null && t.isIdentifier(value) ? value.name : null,
				exportedName,
				callableId: projection !== undefined || value === null ? null : semanticCallableIdForNode(value),
				location: range$1(node)
			}, node);
			if (origin !== undefined && required !== undefined) state.linkedRequireCalls.add(required.call);
		};
		addModuleLink = (state, link, referenceNode) => {
			const resolutionMode = link.resolutionMode ?? (link.kind === "import" || link.kind === "re-export" || link.kind === "type-import" ? state.staticImportResolutionMode : link.kind === "require" ? "require" : undefined);
			const collected = {
				...link,
				...resolutionMode === undefined ? {} : { resolutionMode },
				callableId: link.callableId ?? null
			};
			state.moduleLinks.push(collected);
			if (t.isExportDefaultDeclaration(referenceNode) && t.isExpression(referenceNode.declaration)) state.defaultExportExpressions.set(collected, referenceNode.declaration);
			if (link.localName !== null) {
				const binding = resolveSemanticBindingState(state, referenceNode, link.localName);
				if (binding !== undefined) state.moduleLinkBindings.set(collected, binding);
			}
		};
		semanticCallableIdForNode = (node) => {
			const kind = callableKind(node);
			return kind === undefined ? null : `callable:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`;
		};
		declarationCallableId = (declaration, localName) => {
			if ((t.isFunctionDeclaration(declaration) || t.isClassDeclaration(declaration)) && declaration.id?.name === localName) return semanticCallableIdForNode(declaration);
			if (!t.isVariableDeclaration(declaration)) return null;
			const declarator = declaration.declarations.find(({ id }) => t.isIdentifier(id, { name: localName }));
			return declarator?.init === null || declarator?.init === undefined ? null : semanticCallableIdForNode(declarator.init);
		};
		semanticReadsBeforeWrite = (node, site) => {
			const target = semanticWriteSiteTarget(site);
			return target !== null && unwrapJavaScriptExpression(target).node === node && semanticWriteSiteReadsFirst(site);
		};
		semanticIdentifierRole = (node, parent, readAncestors) => {
			if (t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) return semanticReferenceRole(node, parent);
			if (t.isObjectProperty(parent) && parent.key === node && !parent.computed && parent.value !== node) return null;
			const ancestors = readAncestors();
			const patternAncestor = enclosingPatternAncestor(node, parent, ancestors);
			if (patternAncestor !== null) {
				if (isPatternOwnerDeclaration(patternAncestor)) return null;
				return "write";
			}
			const site = semanticWrappedWriteSite(node, parent, ancestors);
			if (site !== null && site !== parent && !isDeleteSite(site)) return "write";
			return semanticReferenceRole(node, parent, ancestors.at(-2));
		};
		enclosingPatternAncestor = (node, parent, ancestors) => {
			const chain = [...ancestors, parent];
			for (let index = chain.length - 1; index >= 0; index -= 1) {
				const ancestor = chain[index];
				if (ancestor === undefined || !isPatternNode(ancestor)) continue;
				if (!bindsIdentifier(ancestor, parent, node)) continue;
				for (let owner = index - 1; owner >= 0; owner -= 1) {
					const candidate = chain[owner];
					if (candidate === undefined) continue;
					if (t.isAssignmentExpression(candidate) || t.isForInStatement(candidate) || t.isForOfStatement(candidate)) return candidate;
					if (isPatternOwnerDeclaration(candidate)) return candidate;
				}
				return null;
			}
			return null;
		};
		bindsIdentifier = (pattern, parent, node) => {
			if (parent === pattern) return patternContains(pattern, node);
			if (t.isObjectPattern(pattern)) return t.isObjectProperty(parent) && (parent.value === node || parent.shorthand && parent.key === node);
			if (t.isArrayPattern(pattern)) return pattern.elements.some((element) => element === parent);
			if (t.isAssignmentPattern(pattern)) return pattern.left === parent;
			return t.isRestElement(pattern) && pattern.argument === parent;
		};
		isPatternNode = (node) => t.isObjectPattern(node) || t.isArrayPattern(node) || t.isAssignmentPattern(node) || t.isRestElement(node);
		isDeleteSite = (site) => t.isUnaryExpression(site, { operator: "delete" });
		isPatternOwnerDeclaration = (node) => t.isTSParameterProperty(node) || t.isVariableDeclarator(node) && t.isPattern(node.id) || t.isFunction(node) && node.params.some((value) => t.isPattern(value)) || t.isCatchClause(node) && node.param !== null && t.isPattern(node.param);
		semanticReferenceRole = (node, parent, grandparent) => {
			if (t.isAssignmentExpression(parent) && parent.left === node || t.isUpdateExpression(parent) || (t.isForInStatement(parent) || t.isForOfStatement(parent)) && parent.left === node) return "write";
			if (t.isTSImportEqualsDeclaration(parent) && parent.id === node || t.isTSParameterProperty(parent) && patternContains(parent.parameter, node) || (t.isTSDeclareMethod(parent) || t.isTSMethodSignature(parent)) && parent.key === node && !parent.computed) return null;
			if (!t.isReferenced(node, parent, grandparent)) return null;
			return t.isExportSpecifier(parent) && parent.local === node ? "export" : "read";
		};
		patternNames = (pattern) => {
			if (t.isTSParameterProperty(pattern)) return patternNames(pattern.parameter);
			if (t.isIdentifier(pattern)) return [pattern.name];
			if (t.isAssignmentPattern(pattern)) return patternNames(pattern.left);
			if (t.isRestElement(pattern)) return patternNames(pattern.argument);
			if (t.isObjectPattern(pattern)) return pattern.properties.flatMap((property) => t.isRestElement(property) ? patternNames(property.argument) : patternNames(property.value));
			if (t.isArrayPattern(pattern)) return pattern.elements.flatMap((element) => element === null ? [] : patternNames(element));
			return [];
		};
		patternContains = (pattern, target) => pattern === target || t.isTSParameterProperty(pattern) && patternContains(pattern.parameter, target) || t.isAssignmentPattern(pattern) && patternContains(pattern.left, target) || t.isRestElement(pattern) && patternContains(pattern.argument, target) || t.isObjectPattern(pattern) && pattern.properties.some((property) => t.isRestElement(property) ? patternContains(property.argument, target) : patternContains(property.value, target)) || t.isArrayPattern(pattern) && pattern.elements.some((element) => element !== null && patternContains(element, target));
		declarationNames = (declaration) => {
			if (t.isVariableDeclaration(declaration)) return declaration.declarations.flatMap(({ id }) => patternNames(id));
			if ((t.isFunctionDeclaration(declaration) || t.isClassDeclaration(declaration)) && t.isIdentifier(declaration.id)) return [declaration.id.name];
			if ((t.isTSInterfaceDeclaration(declaration) || t.isTSTypeAliasDeclaration(declaration) || t.isTSDeclareFunction(declaration)) && t.isIdentifier(declaration.id)) return [declaration.id.name];
			if (t.isTSImportEqualsDeclaration(declaration) && semanticImportEqualsSpecifier(declaration) !== null) return [declaration.id.name];
			return [];
		};
		defaultExportLocalName = (declaration) => {
			const value = unwrapJavaScriptExpression(declaration).node;
			if (t.isIdentifier(value)) return value.name;
			return (t.isFunctionDeclaration(value) || t.isClassDeclaration(value)) && t.isIdentifier(value.id) ? value.id.name : null;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBootstrap.js
var javascriptBootstrapAt, dispatchedTableBinding, bindingId;
function init_javascriptBootstrap() {
	return (init_javascriptBootstrap = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticState();
		javascriptBootstrapAt = (call, state) => {
			if (!t.isFunctionExpression(call.callee) && !t.isArrowFunctionExpression(call.callee) || !t.isBlockStatement(call.callee.body) || runtimeFunctionParameters(call.callee).length !== 0 || call.arguments.length !== 0) return undefined;
			const body = call.callee.body;
			const tables = new Map();
			for (const statement of body.body) {
				if (!t.isVariableDeclaration(statement)) continue;
				for (const declaration of statement.declarations) {
					if (t.isIdentifier(declaration.id) && t.isObjectExpression(declaration.init) && declaration.init.properties.length > 0 && declaration.init.properties.every((property) => moduleFactory(property) !== undefined)) {
						const binding = resolveSemanticBindingState(state, declaration.id, declaration.id.name);
						if (binding !== undefined && semanticStableInitializer(binding, state)?.node === declaration.init) tables.set(binding.bindingId, declaration.init);
					}
				}
			}
			if (tables.size === 0) return undefined;
			for (const loader of body.body) {
				if (!t.isFunctionDeclaration(loader) || loader.id === null || loader.id === undefined || runtimeFunctionParameters(loader).length !== 1) continue;
				const parameter = runtimeFunctionParameters(loader)[0];
				if (!t.isIdentifier(parameter)) continue;
				const loaderName = loader.id.name;
				const loaderBindingId = bindingId(state, loader.id);
				const parameterBindingId = bindingId(state, parameter);
				if (loaderBindingId === undefined || parameterBindingId === undefined) continue;
				let tableBindingId;
				traverseJavaScriptAst(loader.body, { enter: (node, _parent, ancestors) => {
					if (!t.isCallExpression(node) || ancestors().some((node) => t.isFunction(node))) return;
					const candidate = dispatchedTableBinding(node, loaderBindingId, parameterBindingId, state);
					if (candidate !== undefined && tables.has(candidate)) tableBindingId = candidate;
				} });
				const table = tableBindingId === undefined ? undefined : tables.get(tableBindingId);
				if (table !== undefined && tableBindingId !== undefined) return {
					body,
					table,
					loaderName,
					loaderBindingId,
					tableBindingId
				};
			}
			return undefined;
		};
		dispatchedTableBinding = (call, loaderBindingId, keyBindingId, state) => {
			const member = call.callee;
			const viaCall = t.isMemberExpression(member) && semanticStaticPropertyKey(member.property, member.computed) === "call";
			const dispatch = viaCall && t.isMemberExpression(member) ? member.object : member;
			if (!t.isMemberExpression(dispatch) || !dispatch.computed || !t.isIdentifier(dispatch.object) || !t.isIdentifier(dispatch.property) || bindingId(state, dispatch.property) !== keyBindingId) return undefined;
			const args = viaCall ? call.arguments.slice(1) : call.arguments;
			const [module, exports, require] = args;
			if (args.length !== 3 || !t.isIdentifier(module) || bindingId(state, module) === undefined || !t.isMemberExpression(exports) || !t.isIdentifier(exports.object) || bindingId(state, exports.object) !== bindingId(state, module) || semanticStaticPropertyKey(exports.property, exports.computed) !== "exports" || !t.isIdentifier(require) || bindingId(state, require) !== loaderBindingId) return undefined;
			if (viaCall && (!t.isNode(call.arguments[0]) || !t.isNodesEquivalent(call.arguments[0], exports))) return undefined;
			return bindingId(state, dispatch.object);
		};
		bindingId = (state, identifier) => resolveSemanticBindingState(state, identifier, identifier.name)?.bindingId;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBundlerFactoryRoles.js
var roleOrder, javascriptBundlerFactoryRoles, moduleExportsAliases, boundLater, withoutUnusedFactoryDefaults;
function init_javascriptBundlerFactoryRoles() {
	return (init_javascriptBundlerFactoryRoles = __esmMin((() => {
		init_javascriptAstValues();
		roleOrder = (runtime) => runtime === "esbuild-commonjs" ? ["exports", "module"] : runtime.startsWith("esbuild-") ? [] : [
			"module",
			"exports",
			"loader"
		];
		javascriptBundlerFactoryRoles = (factory, runtime) => {
			const parameters = runtimeFunctionParameters(factory);
			const roles = {
				module: undefined,
				exports: [],
				loader: undefined
			};
			const unusedDefaults = new Set();
			let exact = true;
			const bindingIdentifier = (node) => {
				if (t.isIdentifier(node)) return node;
				if (t.isAssignmentPattern(node) && t.isIdentifier(node.left)) {
					unusedDefaults.add(node.right);
					return node.left;
				}
				return undefined;
			};
			for (const [index, role] of roleOrder(runtime).entries()) {
				const parameter = parameters[index];
				if (parameter === undefined) break;
				if (t.isRestElement(parameter)) {
					exact = false;
					break;
				}
				const pattern = t.isAssignmentPattern(parameter) ? parameter.left : parameter;
				if (t.isAssignmentPattern(parameter)) unusedDefaults.add(parameter.right);
				if (t.isIdentifier(pattern) && (role !== "loader" || pattern === parameter)) {
					if (boundLater(parameters, index, pattern.name)) continue;
					if (role === "exports") roles.exports.push(pattern);
					else roles[role] = pattern;
					continue;
				}
				if (role === "module" && t.isObjectPattern(pattern)) {
					if (!moduleExportsAliases(pattern, bindingIdentifier, roles.exports)) exact = false;
					continue;
				}
				exact = false;
			}
			return {
				...roles,
				unusedDefaults,
				exact
			};
		};
		moduleExportsAliases = (pattern, bindingIdentifier, output) => {
			for (const property of pattern.properties) {
				if (t.isRestElement(property)) return false;
				const key = semanticStaticPropertyKey(property.key, property.computed);
				if (key === null) return false;
				if (key !== "exports") continue;
				const alias = bindingIdentifier(property.value);
				if (alias === undefined) return false;
				output.push(alias);
			}
			return true;
		};
		boundLater = (parameters, index, name) => parameters.slice(index + 1).some((parameter) => Object.hasOwn(t.getBindingIdentifiers(parameter), name));
		withoutUnusedFactoryDefaults = (binding, roles) => {
			const unused = ({ node, assignment }) => assignment !== true && roles.unusedDefaults.has(node);
			return binding.referenceInitializers.some(unused) ? {
				...binding,
				referenceInitializers: binding.referenceInitializers.filter((initializer) => !unused(initializer))
			} : binding;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBootstrapIntegrity.js
var proveJavaScriptBootstrapIntegrity, loaderShape, completesNormally, tableDispatch, moduleCache, startsEmpty, isPlainObject, runsUnconditionally, moduleObjectContained, moduleUse, withCacheReads, returnsModuleExports, sideEffectBeforeReturn, keyedSlot, referencesAreContained, unreadRuntimeDefinitions, containedUse, isRuntimeExposure, exposedTableUse, exposedSlotWrite, bindingOf;
function init_javascriptBootstrapIntegrity() {
	return (init_javascriptBootstrapIntegrity = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticProjection();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticValues();
		proveJavaScriptBootstrapIntegrity = (call, bootstrap, loaderIds, state) => {
			if (bootstrap.table.properties.some((property) => t.isSpreadElement(property) ? true : semanticStaticPropertyKey(property.key, property.computed) === null)) return undefined;
			const loader = bootstrap.body.body.find((statement) => t.isFunctionDeclaration(statement) && statement.id !== null && statement.id !== undefined && bindingOf(state, statement.id) === bootstrap.loaderBindingId);
			const shape = loader === undefined ? undefined : loaderShape(loader, bootstrap.tableBindingId, state);
			if (shape === undefined) return undefined;
			return referencesAreContained(call, {
				bootstrap,
				shape,
				loaderIds
			}, state);
		};
		loaderShape = (loader, tableId, state) => {
			const [parameter] = loader.params;
			const parameterId = t.isIdentifier(parameter) ? bindingOf(state, parameter) : undefined;
			if (parameterId === undefined || state.bindingsById.get(parameterId)?.definitions.length !== 1 || loader.async || loader.generator || completesNormally(loader.body)) return undefined;
			const dispatches = new Set();
			const calls = [];
			const modules = new Set();
			const returns = [];
			traverseJavaScriptValueAst(loader.body, state.erasedSyntaxNodes, {
				skip: (node) => t.isFunction(node),
				enter: (node) => {
					if (t.isReturnStatement(node)) returns.push(node.argument);
					if (!t.isCallExpression(node)) return;
					const dispatch = tableDispatch(node, tableId, parameterId, state);
					if (dispatch === undefined) return;
					dispatches.add(dispatch.table);
					calls.push(node);
					if (dispatch.moduleId !== undefined) modules.add(dispatch.moduleId);
				}
			});
			const [moduleId] = modules;
			const [dispatch] = calls;
			if (calls.length !== 1 || dispatch === undefined || modules.size !== 1 || moduleId === undefined || !runsUnconditionally(dispatch, loader, state)) return undefined;
			const cache = moduleCache(moduleId, parameterId, state);
			if (cache === null || !moduleObjectContained(loader, moduleId, dispatch, state)) return undefined;
			const shape = {
				parameterId,
				dispatch,
				dispatches,
				moduleId,
				cacheId: cache?.cacheId,
				cacheSites: new Set(cache === undefined ? [] : [cache.site])
			};
			return returns.every((argument) => returnsModuleExports(argument, shape, state)) ? withCacheReads(loader, shape, state) : undefined;
		};
		completesNormally = (statement) => {
			if (t.isReturnStatement(statement) || t.isThrowStatement(statement)) return false;
			if (t.isBlockStatement(statement)) return statement.body.every(completesNormally);
			if (t.isIfStatement(statement)) return statement.alternate === null || statement.alternate === undefined || completesNormally(statement.consequent) || completesNormally(statement.alternate);
			if (t.isTryStatement(statement)) return (statement.finalizer === null || statement.finalizer === undefined || completesNormally(statement.finalizer)) && (completesNormally(statement.block) || statement.handler !== null && statement.handler !== undefined && completesNormally(statement.handler.body));
			return true;
		};
		tableDispatch = (call, tableId, parameterId, state) => {
			const viaCall = t.isMemberExpression(call.callee) && semanticStaticPropertyKey(call.callee.property, call.callee.computed) === "call";
			const slot = viaCall && t.isMemberExpression(call.callee) ? call.callee.object : call.callee;
			if (!t.isMemberExpression(slot) || !slot.computed || !t.isIdentifier(slot.object) || !t.isIdentifier(slot.property) || bindingOf(state, slot.object) !== tableId || bindingOf(state, slot.property) !== parameterId) return undefined;
			const module = call.arguments[viaCall ? 1 : 0];
			const moduleId = t.isIdentifier(module) ? bindingOf(state, module) : undefined;
			return moduleId === undefined ? { table: slot.object } : {
				table: slot.object,
				moduleId
			};
		};
		moduleCache = (moduleId, parameterId, state) => {
			const binding = state.bindingsById.get(moduleId);
			const initializer = semanticStableInitializer(binding, state);
			if (binding?.definitions.length !== 1 || initializer === undefined || initializer.projection.length !== 0) return null;
			const value = initializer.node;
			if (isPlainObject(value)) return undefined;
			if (!t.isAssignmentExpression(value, { operator: "=" }) || !isPlainObject(value.right)) return null;
			const cacheId = keyedSlot(value.left, parameterId, state);
			return cacheId !== undefined && startsEmpty(cacheId, state) ? {
				cacheId,
				site: value.left
			} : null;
		};
		startsEmpty = (cacheId, state) => {
			const binding = state.bindingsById.get(cacheId);
			const initializer = semanticStableInitializer(binding, state);
			return binding?.definitions.length === 1 && initializer?.projection.length === 0 && t.isObjectExpression(initializer.node) && initializer.node.properties.length === 0;
		};
		isPlainObject = (node) => t.isObjectExpression(node) && node.properties.every((property) => t.isObjectProperty(property) && !property.computed && semanticStaticPropertyKey(property.key, false) !== "__proto__");
		runsUnconditionally = (dispatch, loader, state) => {
			let child = dispatch;
			let parent = state.parentsByNode.get(child);
			while (parent !== undefined && child !== loader.body) {
				const ordered = t.isSequenceExpression(parent) || t.isExpressionStatement(parent) || t.isReturnStatement(parent) || t.isBlockStatement(parent) || t.isMemberExpression(parent) && parent.object === child || t.isCallExpression(parent) && parent.callee === child || t.isTryStatement(parent) && parent.block === child;
				if (!ordered) return false;
				child = parent;
				parent = state.parentsByNode.get(parent);
			}
			return child === loader.body;
		};
		moduleObjectContained = (loader, moduleId, dispatch, state) => {
			let contained = true;
			traverseJavaScriptValueAst(loader.body, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
				if (!contained || !t.isIdentifier(node) || parent === null) return;
				const ancestors = readAncestors();
				if (semanticIdentifierRole(node, parent, () => ancestors) === null) return;
				if (bindingOf(state, node) !== moduleId) return;
				contained = !ancestors.some((ancestor) => t.isFunction(ancestor)) && moduleUse(node, [parent, ancestors.at(-2)], dispatch);
			} });
			return contained;
		};
		moduleUse = (node, [parent, grandparent], dispatch) => {
			if (parent === dispatch) return dispatch.arguments.includes(node);
			if (!t.isMemberExpression(parent) || parent.object !== node) return false;
			const key = semanticStaticPropertyKey(parent.property, parent.computed);
			const written = t.isAssignmentExpression(grandparent) && grandparent.left === parent || t.isUpdateExpression(grandparent) || t.isUnaryExpression(grandparent, { operator: "delete" });
			if (written) return key !== null && key !== "exports";
			if (key !== "exports") return false;
			return grandparent === dispatch || (parent.start ?? -1) > (dispatch.end ?? Number.POSITIVE_INFINITY);
		};
		withCacheReads = (loader, shape, state) => {
			if (shape.cacheId === undefined) return shape;
			const sites = new Set(shape.cacheSites);
			let contained = true;
			traverseJavaScriptValueAst(loader.body, state.erasedSyntaxNodes, {
				skip: (node) => t.isFunction(node),
				enter: (node, parent) => {
					if (!t.isMemberExpression(node) || keyedSlot(node, shape.parameterId, state) !== shape.cacheId) return;
					const read = t.isVariableDeclarator(parent) && parent.init === node;
					const deleted = t.isUnaryExpression(parent, { operator: "delete" });
					if (read || deleted || sites.has(node)) sites.add(node);
					else contained = false;
				}
			});
			return contained ? {
				...shape,
				cacheSites: sites
			} : undefined;
		};
		returnsModuleExports = (argument, shape, state) => {
			const value = t.isSequenceExpression(argument) ? argument.expressions.at(-1) : argument;
			const before = t.isSequenceExpression(argument) ? argument.expressions.slice(0, -1) : [];
			if (!before.every((expression) => sideEffectBeforeReturn(expression, shape, state))) return false;
			if (!t.isMemberExpression(value) || !t.isIdentifier(value.object) || semanticStaticPropertyKey(value.property, value.computed) !== "exports") return false;
			const id = bindingOf(state, value.object);
			if (id === shape.moduleId) return true;
			if (id === undefined || shape.cacheId === undefined) return false;
			const binding = state.bindingsById.get(id);
			const initializer = semanticStableInitializer(binding, state);
			return binding?.definitions.length === 1 && initializer?.projection.length === 0 && keyedSlot(initializer.node, shape.parameterId, state) === shape.cacheId;
		};
		sideEffectBeforeReturn = (expression, shape, state) => {
			if (expression === shape.dispatch) return true;
			if (!t.isAssignmentExpression(expression) || !t.isMemberExpression(expression.left) || !t.isIdentifier(expression.left.object) || bindingOf(state, expression.left.object) !== shape.moduleId) return false;
			const key = semanticStaticPropertyKey(expression.left.property, expression.left.computed);
			return key !== null && key !== "exports";
		};
		keyedSlot = (node, parameterId, state) => t.isMemberExpression(node) && node.computed && t.isIdentifier(node.object) && t.isIdentifier(node.property) && bindingOf(state, node.property) === parameterId ? bindingOf(state, node.object) : undefined;
		referencesAreContained = (call, { bootstrap, shape, loaderIds }, state) => {
			const tracked = new Map([
				[bootstrap.tableBindingId, "table"],
				...shape.cacheId === undefined ? [] : [[shape.cacheId, "cache"]],
				...[...loaderIds].map((id) => [id, "loader"])
			]);
			const names = new Set([...tracked.keys()].flatMap((id) => state.bindingsById.get(id)?.name ?? []));
			const replacedKeys = new Set();
			const unreadDefinitions = unreadRuntimeDefinitions(call, shape, loaderIds, state);
			let contained = true;
			traverseJavaScriptValueAst(call, state.erasedSyntaxNodes, {
				skip: () => !contained,
				enter: (node, parent, readAncestors) => {
					if (!t.isIdentifier(node) || !names.has(node.name) || parent === null) return;
					const ancestors = readAncestors();
					if (semanticIdentifierRole(node, parent, () => ancestors) === null) return;
					const id = bindingOf(state, node);
					const role = id === undefined ? undefined : tracked.get(id);
					if (role === undefined) return;
					const use = {
						node,
						parent,
						ancestors,
						shape,
						loaderIds,
						state
					};
					if (role !== "loader") contained = containedUse(role, use);
					else if (exposedTableUse(use) === "escaped") contained = false;
					else {
						const activation = [...ancestors].reverse().find((ancestor) => t.isFunction(ancestor));
						contained = activation !== undefined && unreadDefinitions.has(activation) || exposedSlotWrite(use, replacedKeys);
					}
				}
			});
			return contained ? { replacedKeys } : undefined;
		};
		unreadRuntimeDefinitions = (call, shape, loaderIds, state) => {
			const definitions = new Map();
			const readKeys = new Set();
			let confined = true;
			traverseJavaScriptValueAst(call, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
				if (t.isThisExpression(node)) confined = false;
				if (!t.isIdentifier(node) || parent === null) return;
				const ancestors = readAncestors();
				if (semanticIdentifierRole(node, parent, () => ancestors) === null || !loaderIds.has(bindingOf(state, node) ?? "")) return;
				if (t.isCallExpression(parent) && (parent.callee === node || parent === shape.dispatch && parent.arguments.at(-1) === node)) return;
				if (!t.isMemberExpression(parent) || parent.object !== node) {
					confined = false;
					return;
				}
				const key = semanticStaticPropertyKey(parent.property, parent.computed);
				if (key === null) {
					confined = false;
					return;
				}
				const assignment = ancestors.at(-2);
				if (t.isAssignmentExpression(assignment, { operator: "=" }) && assignment.left === parent) {
					if (key !== "m" && key !== "c" && t.isFunction(assignment.right) && t.isExpressionStatement(ancestors.at(-3))) definitions.set(assignment.right, key);
					return;
				}
				readKeys.add(key);
			} });
			return new Set(confined ? [...definitions].filter(([, key]) => !readKeys.has(key)).map(([node]) => node) : []);
		};
		containedUse = (role, use) => {
			if (role === "table" && use.shape.dispatches.has(use.node)) return true;
			if (role === "cache" && use.shape.cacheSites.has(use.parent)) return true;
			return isRuntimeExposure(use, role === "table" ? "m" : "c");
		};
		isRuntimeExposure = (use, key) => {
			const { parent, node, loaderIds, state } = use;
			return t.isAssignmentExpression(parent, { operator: "=" }) && parent.right === node && t.isMemberExpression(parent.left) && t.isIdentifier(parent.left.object) && semanticStaticPropertyKey(parent.left.property, parent.left.computed) === key && loaderIds.has(bindingOf(state, parent.left.object) ?? "");
		};
		exposedTableUse = (use) => {
			const { parent, ancestors } = use;
			if (!t.isMemberExpression(parent) || parent.object !== use.node || !["m", "c"].includes(semanticStaticPropertyKey(parent.property, parent.computed) ?? "")) return "other";
			const outer = ancestors.at(-2);
			const assigned = t.isAssignmentExpression(outer, { operator: "=" }) && outer.left === parent;
			const indexed = t.isMemberExpression(outer) && outer.object === parent && outer.computed;
			if (assigned) return "contained";
			if (!indexed) return "escaped";
			const member = ancestors.at(-3);
			const target = ancestors.at(-4);
			const entryWritten = t.isMemberExpression(member) && member.object === outer && (t.isAssignmentExpression(target) && target.left === member || t.isUpdateExpression(target) || t.isUnaryExpression(target, { operator: "delete" }));
			return entryWritten ? "escaped" : "contained";
		};
		exposedSlotWrite = (use, replacedKeys) => {
			const { parent, ancestors, state } = use;
			const slot = ancestors.at(-2);
			const write = ancestors.at(-3);
			if (!t.isMemberExpression(parent) || parent.object !== use.node || !["m", "c"].includes(semanticStaticPropertyKey(parent.property, parent.computed) ?? "") || !t.isMemberExpression(slot) || slot.object !== parent || !(t.isAssignmentExpression(write) && write.left === slot || t.isUnaryExpression(write, { operator: "delete" }) || t.isUpdateExpression(write))) return true;
			if (!slot.computed) {
				const key = semanticStaticPropertyKey(slot.property, false);
				if (key === null) return false;
				replacedKeys.add(key);
				return true;
			}
			const key = evaluateSemanticExpression(slot.property, state);
			if (key.status !== "literal" || typeof key.value !== "string" && typeof key.value !== "number") return false;
			replacedKeys.add(String(key.value));
			return true;
		};
		bindingOf = (state, identifier) => resolveSemanticBindingState(state, identifier, identifier.name)?.bindingId;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptBundledRequireOrigin.js
var BOOTSTRAP_RUNTIME, proofs, semanticBundledRequireOrigin, canonicalWebpackInteropBindings, isCanonicalGetter, isInstalledBeforeEntryDispatch, bootstrapProofForLoaderCall, sameBinding, getterReturnsDefault, getterReturnsModule, bootstrapExternals, proveBootstrapExternals, externalSpecifier, singleDefinition;
function init_javascriptBundledRequireOrigin() {
	return (init_javascriptBundledRequireOrigin = __esmMin((() => {
		init_javascriptBootstrap();
		init_javascriptBundlerFactoryRoles();
		init_javascriptBootstrapIntegrity();
		init_javascriptAstValues();
		init_javascriptElectronMemberWrites();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticResourceLimits();
		init_javascriptModuleInterop();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticState();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticTraversal();
		BOOTSTRAP_RUNTIME = "webpack-bootstrap";
		proofs = new WeakMap();
		semanticBundledRequireOrigin = (node, state) => {
			const chain = semanticMemberChain(node);
			const current = chain?.root;
			if (chain?.members.length === 0 && t.isCallExpression(current) && t.isMemberExpression(current.callee) && semanticStaticPropertyKey(current.callee.property, current.callee.computed) === "n" && t.isIdentifier(current.callee.object) && current.arguments.length === 1) {
				const nested = semanticBundledRequireOrigin(current.arguments[0], state);
				const loaderBinding = resolveSemanticBindingState(state, current.callee.object, current.callee.object.name);
				const proof = nested === undefined || loaderBinding === undefined ? undefined : bootstrapProofForLoaderCall(nested.call, loaderBinding.bindingId, state);
				const nestedCallee = nested?.call.callee;
				const loaderBindingId = loaderBinding?.bindingId;
				if (nested !== undefined && nested.origin.importedPath.length === 0 && t.isIdentifier(nestedCallee) && loaderBindingId !== undefined && loaderBindingId === resolveSemanticBindingState(state, nestedCallee, nestedCallee.name)?.bindingId && proof?.loaderBindingIds.has(loaderBindingId) === true && proof.interopGetterBindingIds.has(loaderBindingId)) return nested;
			}
			if (chain === undefined || !t.isCallExpression(current) || !t.isIdentifier(current.callee) || current.arguments.length !== 1) return undefined;
			const key = argumentValue(current.arguments[0]);
			if (key === undefined) return undefined;
			const loader = current.callee;
			if (semanticResolutionBlocked(state, loader, loader.name)) return undefined;
			const binding = resolveSemanticBindingState(state, loader, loader.name);
			if (binding === undefined || binding.definitions.length !== 1 || binding.definitions[0]?.kind === "assignment") return undefined;
			for (let ancestor = state.parentsByNode.get(current); ancestor !== undefined; ancestor = state.parentsByNode.get(ancestor)) {
				if (!t.isCallExpression(ancestor)) continue;
				const proof = bootstrapExternals(ancestor, state);
				if (proof === null || !proof.loaderBindingIds.has(binding.bindingId)) continue;
				const specifier = proof.externals.get(key);
				return typeof specifier === "string" ? {
					origin: {
						specifier,
						importedPath: chain.members,
						resolutionMode: "require"
					},
					call: current
				} : undefined;
			}
			return undefined;
		};
		canonicalWebpackInteropBindings = (loaderBindingIds, bootstrapBody, state) => {
			const writes = new Set();
			const loaderMayOwnReference = (root) => {
				const pending = [root];
				const seen = new Set();
				while (pending.length > 0) {
					const reference = pending.pop();
					if (reference === undefined || seen.has(reference)) continue;
					seen.add(reference);
					if (seen.size > 512) {
						state.valueResourceLimits.add("alias-selections");
						return true;
					}
					const node = unwrapJavaScriptExpression(reference).node;
					if (!t.isIdentifier(node)) continue;
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined) continue;
					if (loaderBindingIds.has(binding.bindingId)) return true;
					const selected = semanticBindingAtRead(binding, node, state.parentsByNode).binding;
					for (const source of [...selected.initializers, ...selected.referenceInitializers]) if (source.projection.length === 0) pending.push(source.node);
				}
				return false;
			};
			const interop = createSemanticModuleInterop(state);
			completeSemanticSteps(collectJavaScriptIdentityWritesSteps(state.program, state.erasedSyntaxNodes, (root, kind) => {
				return kind === "member" && loaderMayOwnReference(root) ? [["loader"]] : [];
			}, interop.intrinsicInvocation, interop.staticString, interop.isFreshObject, (node, path) => {
				if (path.length < 2 || path[1] === "n" || path[1] === null) writes.add(node);
			}));
			const proven = new Set();
			const [write] = writes;
			if (writes.size === 1 && t.isAssignmentExpression(write) && isInstalledBeforeEntryDispatch(write, bootstrapBody, loaderBindingIds, state) && isCanonicalGetter(write, state)) for (const bindingId of loaderBindingIds) proven.add(bindingId);
			return proven;
		};
		isCanonicalGetter = (write, state) => {
			if (!t.isArrowFunctionExpression(write.right) || write.right.params.length !== 1 || !t.isIdentifier(write.right.params[0])) return false;
			const parameter = write.right.params[0];
			const parameterBinding = resolveSemanticBindingState(state, parameter, parameter.name);
			const body = write.right.body;
			return parameterBinding !== undefined && t.isConditionalExpression(body) && t.isLogicalExpression(body.test, { operator: "&&" }) && sameBinding(body.test.left, parameterBinding.bindingId, state) && t.isMemberExpression(body.test.right) && semanticStaticPropertyKey(body.test.right.property, body.test.right.computed) === "__esModule" && sameBinding(body.test.right.object, parameterBinding.bindingId, state) && getterReturnsDefault(body.consequent, parameterBinding.bindingId, state) && getterReturnsModule(body.alternate, parameterBinding.bindingId, state);
		};
		isInstalledBeforeEntryDispatch = (write, body, loaderBindingIds, state) => {
			const statement = state.parentsByNode.get(write);
			if (!t.isExpressionStatement(statement)) return false;
			const writeIndex = body.body.indexOf(statement);
			if (writeIndex < 0) return false;
			let entryIndex = -1;
			for (let index = 0; index < body.body.length; index += 1) {
				const topLevel = body.body[index];
				if (topLevel === undefined) continue;
				traverseJavaScriptValueAst(topLevel, state.erasedSyntaxNodes, { enter: (node, _parent, ancestors) => {
					if (entryIndex < 0 && t.isCallExpression(node) && t.isIdentifier(node.callee) && ancestors().every((ancestor) => !t.isFunction(ancestor)) && loaderBindingIds.has(resolveSemanticBindingState(state, node.callee, node.callee.name)?.bindingId ?? "")) entryIndex = index;
				} });
				if (entryIndex >= 0) break;
			}
			return entryIndex > writeIndex;
		};
		bootstrapProofForLoaderCall = (call, loaderBindingId, state) => {
			for (let ancestor = state.parentsByNode.get(call); ancestor !== undefined; ancestor = state.parentsByNode.get(ancestor)) {
				if (!t.isCallExpression(ancestor)) continue;
				const proof = bootstrapExternals(ancestor, state);
				if (proof?.loaderBindingIds.has(loaderBindingId)) return proof;
			}
			return undefined;
		};
		sameBinding = (node, bindingId, state) => t.isIdentifier(node) && resolveSemanticBindingState(state, node, node.name)?.bindingId === bindingId;
		getterReturnsDefault = (node, bindingId, state) => t.isArrowFunctionExpression(node) && node.params.length === 0 && t.isMemberExpression(node.body) && semanticStaticPropertyKey(node.body.property, node.body.computed) === "default" && sameBinding(node.body.object, bindingId, state);
		getterReturnsModule = (node, bindingId, state) => t.isArrowFunctionExpression(node) && node.params.length === 0 && sameBinding(node.body, bindingId, state);
		bootstrapExternals = (call, state) => {
			let byCall = proofs.get(state);
			if (byCall === undefined) {
				byCall = new WeakMap();
				proofs.set(state, byCall);
			}
			const cached = byCall.get(call);
			if (cached !== undefined) return cached;
			const proof = proveBootstrapExternals(call, state);
			byCall.set(call, proof);
			return proof;
		};
		proveBootstrapExternals = (call, state) => {
			const bootstrap = javascriptBootstrapAt(call, state);
			if (bootstrap === undefined || !singleDefinition(state, bootstrap.loaderBindingId, "function")) return null;
			const loaderBindingIds = new Set([bootstrap.loaderBindingId]);
			const factories = bootstrap.table.properties.flatMap((property) => {
				const factory = moduleFactory(property);
				return factory === undefined ? [] : [{
					property,
					factory
				}];
			});
			for (const { factory } of factories) {
				const loaderParameter = javascriptBundlerFactoryRoles(factory, BOOTSTRAP_RUNTIME).loader;
				const bindingId = loaderParameter === undefined ? undefined : resolveSemanticBindingState(state, loaderParameter, loaderParameter.name)?.bindingId;
				if (bindingId !== undefined && singleDefinition(state, bindingId, "parameter")) loaderBindingIds.add(bindingId);
			}
			const integrity = proveJavaScriptBootstrapIntegrity(call, bootstrap, loaderBindingIds, state);
			if (integrity === undefined) return null;
			const externals = new Map();
			for (const { property, factory } of factories) {
				const key = modulePropertyName(property);
				const specifier = integrity.replacedKeys.has(key) ? undefined : externalSpecifier(factory, state);
				if (externals.has(key)) externals.set(key, null);
				else externals.set(key, specifier ?? null);
			}
			return {
				loaderBindingIds,
				interopGetterBindingIds: canonicalWebpackInteropBindings(loaderBindingIds, bootstrap.body, state),
				externals
			};
		};
		externalSpecifier = (factory, state) => {
			const moduleParameter = javascriptBundlerFactoryRoles(factory, BOOTSTRAP_RUNTIME).module;
			if (moduleParameter === undefined || factory.generator || factory.async || t.isObjectMethod(factory) && factory.kind !== "method") return undefined;
			let expression;
			if (t.isBlockStatement(factory.body)) {
				const [statement] = factory.body.body;
				if (factory.body.body.length !== 1 || !t.isExpressionStatement(statement)) return undefined;
				expression = statement.expression;
			} else expression = factory.body;
			if (!t.isAssignmentExpression(expression, { operator: "=" }) || !t.isMemberExpression(expression.left) || !t.isIdentifier(expression.left.object) || semanticStaticPropertyKey(expression.left.property, expression.left.computed) !== "exports") return undefined;
			const moduleBinding = resolveSemanticBindingState(state, moduleParameter, moduleParameter.name);
			const target = resolveSemanticBindingState(state, expression.left.object, expression.left.object.name);
			if (moduleBinding === undefined || target?.bindingId !== moduleBinding.bindingId) return undefined;
			const required = semanticRequireOrigin(expression.right, state)?.origin;
			return required !== undefined && required.importedPath.length === 0 ? required.specifier : undefined;
		};
		singleDefinition = (state, bindingId, kind) => {
			const definitions = state.bindingsById.get(bindingId)?.definitions;
			return definitions?.length === 1 && definitions[0]?.kind === kind;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticMapOperations.js
var isIntrinsicMapLookup;
function init_javascriptSemanticMapOperations() {
	return (init_javascriptSemanticMapOperations = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticOpaqueEffects();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticState();
		isIntrinsicMapLookup = (node, bindings, index) => {
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return false;
			const method = semanticStaticPropertyName(callee.property, callee.computed);
			if (method !== "get" && method !== "delete") return false;
			const prototypeMemberMayHaveChanged = (member) => ["Map", "Object"].some((owner) => {
				const path = [
					"global",
					owner,
					"prototype",
					member
				];
				return bindings.ambientWrites.covers(path) || bindings.ambientEscapes.covers(path);
			});
			if (prototypeMemberMayHaveChanged(method)) return false;
			let receiver = unwrapJavaScriptExpression(callee.object).node;
			const seen = new Set();
			while (t.isIdentifier(receiver)) {
				if (index !== undefined && (index.referenceMayHaveChangedAt(node, receiver, [method]) || index.referenceMayHaveChangedAt(node, receiver, ["__proto__"]))) return false;
				const binding = resolveSemanticBindingState(bindings, receiver, receiver.name);
				if (binding === undefined || seen.has(binding.bindingId)) return false;
				seen.add(binding.bindingId);
				const initializer = semanticStableInitializer(binding, bindings);
				if (initializer === undefined || initializer.projection.length !== 0 || !semanticBindingAtRead(binding, receiver, bindings.parentsByNode).hasDefiniteInitializer) return false;
				receiver = unwrapJavaScriptExpression(initializer.node).node;
			}
			if (!t.isNewExpression(receiver) || !isUnmodifiedGlobalReference(receiver.callee, bindings, "Map")) return false;
			if (receiver.arguments.length > 0 && prototypeMemberMayHaveChanged("set")) return false;
			if (semanticOpaqueGlobalMayHaveChanged(callee, bindings)) return false;
			return index === undefined && seen.size > 0 ? undefined : true;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticTypedArrays.js
var typedArrayConstructors, isIntrinsicTypedArrayConstruction, hasNumberResult, isTypedArrayNumericIndex;
function init_javascriptSemanticTypedArrays() {
	return (init_javascriptSemanticTypedArrays = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticOpaqueEffects();
		typedArrayConstructors = [
			"Int8Array",
			"Uint8Array",
			"Uint8ClampedArray",
			"Int16Array",
			"Uint16Array",
			"Int32Array",
			"Uint32Array",
			"Float16Array",
			"Float32Array",
			"Float64Array",
			"BigInt64Array",
			"BigUint64Array"
		];
		isIntrinsicTypedArrayConstruction = (node, state) => !semanticOpaqueGlobalMayHaveChanged(node, state) && typedArrayConstructors.some((name) => isUnmodifiedGlobalReference(node.callee, state, name) && !state.ambientEscapes.covers(["global", name]));
		hasNumberResult = (node) => {
			const pending = [node];
			while (pending.length > 0) {
				const expression = unwrapJavaScriptExpression(pending.pop()).node;
				if (t.isNumericLiteral(expression)) return true;
				if (t.isUnaryExpression(expression)) {
					if (expression.operator === "+") return true;
					if (expression.operator === "-" || expression.operator === "~") pending.push(expression.argument);
				} else if (t.isBinaryExpression(expression)) {
					if (expression.operator === ">>>") return true;
					if ([
						"-",
						"*",
						"/",
						"%",
						"**",
						"<<",
						">>",
						"&",
						"|",
						"^"
					].includes(expression.operator)) pending.push(expression.left, expression.right);
				}
			}
			return false;
		};
		isTypedArrayNumericIndex = (key, computed) => {
			if (!computed) return false;
			const expression = unwrapJavaScriptExpression(key).node;
			if (t.isStringLiteral(expression)) return expression.value === "-0" || String(Number(expression.value)) === expression.value;
			return hasNumberResult(expression);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticLanguageInvocations.js
var semanticCoercionOperands;
function init_javascriptSemanticLanguageInvocations() {
	return (init_javascriptSemanticLanguageInvocations = __esmMin((() => {
		semanticCoercionOperands = (node, isObject = () => false) => {
			if (t.isBinaryExpression(node)) {
				if (["===", "!=="].includes(node.operator)) return [];
				if (node.operator === "instanceof") return [node.left, node.right];
				if (["==", "!="].includes(node.operator) && (t.isThisExpression(node.left) && t.isThisExpression(node.right) || isObject(node.left) && isObject(node.right))) return [];
				return node.operator === "in" ? [node.left] : [node.left, node.right];
			}
			if (t.isUnaryExpression(node) && [
				"+",
				"-",
				"~"
			].includes(node.operator)) return [node.argument];
			if (t.isUpdateExpression(node)) return [node.argument];
			if (t.isAssignmentExpression(node) && ![
				"=",
				"&&=",
				"||=",
				"??="
			].includes(node.operator)) return [node.left, node.right];
			if ((t.isMemberExpression(node) || t.isOptionalMemberExpression(node) || t.isObjectProperty(node) || t.isObjectMethod(node) || t.isClassProperty(node) || t.isClassMethod(node) || t.isClassAccessorProperty(node)) && node.computed) return [t.isMemberExpression(node) || t.isOptionalMemberExpression(node) ? node.property : node.key];
			return [];
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticMemberMutations.js
function* collectSemanticMemberMutationsSteps(program, state, referenceMayHaveChangedAt) {
	const deferredMapReceivers = new Set();
	const accessorKeys = {
		get: new Set(),
		set: new Set()
	};
	for (const node of state.callableNodesById.values()) if ((t.isObjectMethod(node) || t.isClassMethod(node)) && (node.kind === "get" || node.kind === "set")) accessorKeys[node.kind].add(semanticStaticPropertyKey(node.key, node.computed));
	const accessorKeyMayExist = (key, kind) => {
		const keys = accessorKeys[kind];
		return keys.has(null) || (key === null || typeof key === "object" ? keys.size > 0 : keys.has(String(key)));
	};
	const returnedReferences = createSemanticReturnedReferences(state);
	const getterEffects = (root, path, lookup = "prototype") => {
		if (!accessorKeyMayExist(path.at(-1), "get")) return [];
		const pending = [{
			node: root,
			path,
			lookup
		}];
		const examined = new Set();
		const effects = [];
		for (let cursor = 0; cursor < pending.length; cursor++) {
			const { node: selectedRoot, path: selected, lookup: selectedLookup } = pending[cursor];
			const identity = JSON.stringify([
				selectedRoot.start,
				selectedRoot.end,
				selected,
				selectedLookup
			]);
			if (examined.has(identity)) continue;
			examined.add(identity);
			if (examined.size > 512) {
				state.valueResourceLimits.add("alias-selections");
				return [{
					node: root,
					path: []
				}];
			}
			const methods = localAccessorMethods(selectedRoot, selected, "get", state, accessorKeyMayExist, selectedLookup);
			const receiver = selected.slice(0, -1);
			if (methods === undefined) {
				effects.push({
					node: selectedRoot,
					path: receiver
				});
				continue;
			}
			for (const method of methods) {
				const callables = [method];
				const visitedCallables = new Set();
				for (let index = 0; index < callables.length; index++) {
					const callable = callables[index];
					if (visitedCallables.has(callable)) continue;
					visitedCallables.add(callable);
					for (const operand of accessorEffectOperands(callable)) {
						if (operand.kind === "invoke") {
							for (const target of returnedReferences(operand.node, operand.invocation).callables) if (!target.generator) callables.push(target);
							continue;
						}
						if (operand.kind === "read" && (!accessorKeyMayExist(operand.path.at(-1), "get") || operand.guards !== undefined && semanticReferenceSourcesInactive(operand.guards, state))) continue;
						for (const reference of semanticGetterReceiverReferences(method, operand.node, state)) {
							const receiverReference = reference.node === method;
							const targetRoot = receiverReference ? selectedRoot : reference.node;
							const target = receiverReference ? [...receiver, ...reference.path] : reference.path;
							if (operand.kind === "escape" || t.isSuper(operand.node)) effects.push({
								node: targetRoot,
								path: target
							});
							else pending.push({
								node: targetRoot,
								path: [...target, ...operand.path],
								lookup: operand.lookup
							});
						}
					}
				}
			}
		}
		return effects;
	};
	const parents = state.parentsByNode;
	const observablePaths = observableMutationPaths(state);
	const recordedRequiredEffects = new Set();
	let recordedEffectCount = 0;
	const recordRequiredEffect = (specifier, path, effect, node) => {
		const identity = semanticRequireExportsIdentity(specifier, path);
		let effectPath = identity.path;
		if (effect === "escape" && identity.specifier === "process" && effectPath.length === 2 && (effectPath[0] === "env" || effectPath[0] === "argv")) {
			const selected = effectPath[1];
			if ((typeof selected === "string" || typeof selected === "number") && (effectPath[0] === "env" ? !Object.hasOwn(Object.prototype, selected) : selected === "length" || semanticArrayIndex(selected) !== null)) return;
			effectPath = [effectPath[0], null];
		}
		const key = JSON.stringify([
			"required",
			identity.specifier,
			effect,
			effectPath,
			node?.start,
			node?.end
		]);
		if (recordedRequiredEffects.has(key)) return;
		recordedRequiredEffects.add(key);
		recordedEffectCount += 1;
		const effects = state.requiredModuleEffects.get(identity.specifier) ?? [];
		effects.push({
			path: effectPath,
			node,
			kind: effect
		});
		state.requiredModuleEffects.set(identity.specifier, effects);
	};
	for (const { path, node } of state.ambientWriteEffects) if (path[0] === "global" && path[1] === "process" && path.length > 2 && node !== undefined && semanticOriginalGlobalProcessAt(node, state)) recordRequiredEffect("node:process", path.slice(2), "write", node);
	const selections = new Map();
	const coveringPaths = new Map();
	state.arrayIterationUnknown = false;
	const resolvedBindings = new WeakMap();
	const resolveBinding = (node, name) => {
		const cached = resolvedBindings.get(node);
		if (cached !== undefined) return cached ?? undefined;
		const resolved = resolveSemanticBindingState(state, node, name);
		resolvedBindings.set(node, resolved ?? null);
		return resolved;
	};
	const nodeIdentities = new WeakMap();
	let nextNodeIdentity = 0;
	const nodeIdentity = (node) => {
		if (node === undefined) return null;
		const prior = nodeIdentities.get(node);
		if (prior !== undefined) return prior;
		const identity = nextNodeIdentity++;
		nodeIdentities.set(node, identity);
		return identity;
	};
	const captureIdentity = ({ at, ownEnumerable }) => ownEnumerable ? at : semanticCaptureOrderingIdentity(at, parents);
	const capturedSelectionKey = (captures) => captures?.map((capture) => [
		nodeIdentity(captureIdentity(capture)),
		capture.depth,
		capture.ownEnumerable === true
	]);
	const captureKeys = new WeakMap();
	const captureKeyOf = (binding, originAt, ownerInitializer) => {
		let byPosition = captureKeys.get(binding);
		if (byPosition === undefined) {
			byPosition = new Map();
			captureKeys.set(binding, byPosition);
		}
		const positionKey = `${originAt?.start ?? "u"}:${originAt?.end ?? "u"}:${ownerInitializer?.start ?? "u"}:${ownerInitializer?.end ?? "u"}`;
		const cached = byPosition.get(positionKey);
		if (cached !== undefined) return cached;
		const created = JSON.stringify([
			binding.bindingId,
			originAt?.start,
			originAt?.end,
			ownerInitializer?.start,
			ownerInitializer?.end
		]);
		byPosition.set(positionKey, created);
		return created;
	};
	const lifetimeKey = (captureKey, path) => `${captureKey.slice(0, -1)},${JSON.stringify(path)}]`;
	const pendingReferences = [];
	const iterableReferences = [];
	const iterableReferenceKeys = new WeakMap();
	const deferIterable = (reference) => {
		const keys = iterableReferenceKeys.get(reference.node) ?? new Set();
		const key = JSON.stringify([
			reference.projection,
			reference.path,
			reference.fallbackPath,
			reference.effect,
			reference.mutation?.start,
			reference.mutation?.end,
			reference.originAt?.start,
			reference.originAt?.end,
			reference.memberReadAt?.start,
			reference.memberReadAt?.end,
			capturedSelectionKey(reference.capturedSelections),
			reference.iterationOnly,
			reference.widenedGetterResult === true,
			reference.definiteReceiver === true,
			reference.assignedSources?.[0]?.target?.start,
			reference.requiredSources?.map((source) => [
				source.node.start,
				source.node.end,
				source.projection,
				source.iterationSources?.map((iterable) => [
					iterable.node.start,
					iterable.node.end,
					iterable.projection
				])
			]),
			reference.fallbackSources?.map((source) => [
				source.node.start,
				source.node.end,
				source.projection,
				source.iterationSources?.map((iterable) => [
					iterable.node.start,
					iterable.node.end,
					iterable.projection
				])
			]),
			[...reference.bindings].sort(compareUnicodeCodePoints)
		]);
		if (keys.has(key)) return;
		keys.add(key);
		iterableReferenceKeys.set(reference.node, keys);
		iterableReferences.push(reference);
	};
	const ambientPaths = createAmbientPathResolver(state, true);
	const markValue = (node, path, bindings, effect = "write", mutation, originAt = mutation, ownerInitializer, widenedGetterResult = false, assignedSources, definiteReceiver = true, selection) => {
		const pending = [];
		const joinedProjections = new Map();
		const exactProjections = new Map();
		let additionalAlternatives = 0;
		let projectionsWidened = false;
		const enqueue = (candidate) => {
			const value = candidate.capturedSelections?.length ? {
				...candidate,
				capturedSelections: semanticNormalizeCapturedSelections(candidate.capturedSelections, candidate.path.length)
			} : candidate;
			const expression = unwrapJavaScriptExpression(value.node).node;
			const binding = t.isIdentifier(expression) ? resolveBinding(expression, expression.name) : undefined;
			if (binding === undefined) {
				pending.push(value);
				return;
			}
			const observablePath = observablePaths.normalize(binding.bindingId, value.path, effect);
			const unobservedPrefix = observablePath === null ? value.path : observablePath !== value.path ? observablePath.slice(0, -1) : undefined;
			const context = JSON.stringify([
				binding.bindingId,
				nodeIdentity(value.originAt),
				nodeIdentity(value.ownerInitializer),
				nodeIdentity(value.memberReadAt),
				value.definiteReceiver,
				value.path.length,
				value.widenedGetterResult === true,
				unobservedPrefix
			]);
			const captures = capturedSelectionKey(value.capturedSelections);
			const key = JSON.stringify([context, captures]);
			if (!projectionsWidened) {
				const exact = exactProjections.get(context) ?? new Set();
				const selection = JSON.stringify([captures, value.path]);
				if (exact.has(selection)) return;
				if (exact.size > 0 && ++additionalAlternatives > 512) {
					projectionsWidened = true;
					state.valueResourceLimits.add("alias-selections");
					exactProjections.clear();
				} else {
					exact.add(selection);
					exactProjections.set(context, exact);
				}
			}
			const prior = joinedProjections.get(key);
			const path = prior === undefined ? value.path : joinSemanticPropertyPaths(prior.path, value.path);
			if (path === undefined) throw new Error("Projection depth key mismatch");
			const definiteReceiver = value.definiteReceiver && (prior?.definiteReceiver ?? true) && path.every((key) => key !== null && typeof key !== "object");
			const joined = prior !== undefined && path === prior.path && definiteReceiver === prior.definiteReceiver ? prior : {
				path,
				definiteReceiver,
				scheduled: false
			};
			joinedProjections.set(key, joined);
			if (!projectionsWidened) {
				pending.push({
					...value,
					exactKey: key
				});
				return;
			}
			if (joined.scheduled) return;
			joined.scheduled = true;
			pending.push({
				...value,
				path,
				definiteReceiver,
				joined: {
					key,
					value: joined
				}
			});
		};
		enqueue({
			node,
			path,
			bindings,
			originAt,
			definiteReceiver,
			memberReadAt: selection?.memberReadAt ?? mutation ?? originAt,
			capturedSelections: selection?.capturedSelections,
			...ownerInitializer === undefined ? {} : { ownerInitializer }
		});
		for (let cursor = 0; cursor < pending.length; cursor++) {
			const current = pending[cursor];
			if (current === undefined) break;
			if (current.exactKey !== undefined && joinedProjections.get(current.exactKey)?.scheduled === true || current.joined !== undefined && joinedProjections.get(current.joined.key) !== current.joined.value) continue;
			const expression = unwrapJavaScriptExpression(current.node).node;
			const required = semanticRequireOrigin(expression, state);
			if (required !== undefined) {
				recordRequiredEffect(required.origin.specifier, [...required.origin.importedPath, ...current.path], effect, mutation);
				continue;
			}
			const globalProcess = semanticGlobalProcessPathOrigin(expression, state);
			if (globalProcess !== undefined) {
				recordRequiredEffect(globalProcess.specifier, [...globalProcess.importedPath, ...current.path], effect, mutation);
				continue;
			}
			if (t.isIdentifier(expression)) {
				let binding = resolveBinding(expression, expression.name);
				const lookup = binding === undefined ? semanticBindingLookupAt(state, expression, expression.name) : undefined;
				if (binding === undefined) {
					for (const path of ambientPaths(expression, current.originAt, effect === "escape", current.path.map((key) => key === null || typeof key === "object" ? null : String(key))).paths) if (retainSemanticAmbientEffect(state, effect, path, mutation)) {
						recordedEffectCount += 1;
						clearSemanticValueCaches(state);
					}
					const processOrigin = semanticGlobalProcessOrigin(expression, state);
					if (processOrigin !== undefined) recordRequiredEffect(processOrigin.specifier, current.path, effect, mutation);
					if (["Array", "Object"].includes(expression.name) && (current.path[0] === "prototype" || current.path[0] === null) && arrayPrototypeIterationMayChange(current.path.slice(1)) || [
						"globalThis",
						"global",
						"window",
						"self"
					].includes(expression.name) && (["Array", "Object"].includes(String(current.path[0])) || current.path[0] === null) && (current.path[1] === "prototype" || current.path[1] === null) && arrayPrototypeIterationMayChange(current.path.slice(2))) state.arrayIterationUnknown = true;
					if (lookup?.kind !== "uncertain-binding") continue;
					binding = lookup.binding;
				}
				const definiteReceiver = current.definiteReceiver && lookup?.kind !== "uncertain-binding";
				const captureSelectionIdentity = JSON.stringify([
					current.memberReadAt?.start,
					current.memberReadAt?.end,
					capturedSelectionKey(current.capturedSelections)
				]);
				const captureKey = JSON.stringify([
					captureKeyOf(binding, current.originAt, current.ownerInitializer),
					current.memberReadAt?.start,
					current.memberReadAt?.end
				]);
				const lifetime = lifetimeKey(captureKey, current.path);
				if (current.bindings.has(lifetime)) continue;
				let path = observablePaths.normalize(binding.bindingId, current.path, effect);
				if (path === null) continue;
				const selectorIndex = path.findIndex((key) => key !== null && typeof key === "object");
				const selector = path[selectorIndex];
				if (selector !== null && typeof selector === "object") {
					const selectionIdentity = JSON.stringify([
						binding.bindingId,
						effect,
						path.map((key, index) => index === selectorIndex ? { startIndex: selector.startIndex } : key),
						mutation?.start,
						mutation?.end,
						current.originAt?.start,
						current.originAt?.end,
						current.ownerInitializer?.start,
						current.ownerInitializer?.end,
						captureSelectionIdentity
					]);
					const previous = selections.get(selectionIdentity);
					const excludedKeys = previous === undefined ? selector.excludedKeys : previous.filter((key) => selector.excludedKeys.includes(key));
					if (previous !== undefined && excludedKeys.length === previous.length) continue;
					selections.set(selectionIdentity, excludedKeys);
					path = path.map((key, index) => index === selectorIndex ? {
						...selector,
						excludedKeys
					} : key);
				}
				const origins = current.ownerInitializer !== undefined ? {
					initializers: binding.initializers.filter(({ node }) => node === current.ownerInitializer),
					referenceInitializers: [],
					directOrigins: []
				} : current.originAt === undefined ? binding : semanticMutationInitializers(binding, current.originAt, parents);
				const pathState = `${JSON.stringify(binding.bindingId)}\u0001${effect}\u0001${effect === "write" ? path.length : -1}\u0001${mutation?.start ?? -1}\u0001${mutation?.end ?? -1}\u0001${current.originAt?.start ?? -1}\u0001${current.originAt?.end ?? -1}\u0001${current.ownerInitializer?.start ?? -1}\u0001${current.ownerInitializer?.end ?? -1}\u0001${widenedGetterResult}\u0001${definiteReceiver}\u0001${assignedSources?.[0]?.target?.start ?? -1}\u0001${current.memberReadAt?.start ?? -1}\u0001${current.memberReadAt?.end ?? -1}`;
				let covering = coveringPaths.get(pathState);
				if (covering === undefined) {
					covering = new SemanticPropertyPathCoverage();
					coveringPaths.set(pathState, covering);
				}
				const captures = semanticNormalizeCapturedSelections(current.capturedSelections, path.length);
				let captureIndex = 0;
				const captureContexts = captures?.length ? path.map((_, index) => {
					while ((captures[captureIndex]?.depth ?? Infinity) < index + 1) captureIndex++;
					const capture = captures[captureIndex];
					if (capture === undefined) return undefined;
					return JSON.stringify([nodeIdentity(captureIdentity(capture)), capture.depth === index + 1 && capture.ownEnumerable === true]);
				}) : undefined;
				if (!covering.retain(path, captureContexts)) continue;
				const revisited = current.bindings.has(captureKey);
				let repeatedPrefix;
				let repeatedBase = 0;
				repeat: for (let base = 0; revisited && base < current.path.length; base++) for (let end = base + 1; end <= current.path.length; end++) {
					const shorter = base === 0 ? current.path.slice(end) : [...current.path.slice(0, base), ...current.path.slice(end)];
					if (!current.bindings.has(lifetimeKey(captureKey, shorter))) continue;
					repeatedPrefix = current.path.slice(0, end);
					repeatedBase = base;
					break repeat;
				}
				if (repeatedPrefix !== undefined && observablePaths.repeatsUnpruned(binding.bindingId, repeatedPrefix.slice(0, repeatedBase), repeatedPrefix.slice(repeatedBase))) {
					markValue(current.node, repeatedPrefix, new Set(), "escape", mutation, current.originAt, current.ownerInitializer, widenedGetterResult, undefined, undefined, current);
					continue;
				}
				if (effect === "write" && !t.isUnaryExpression(mutation, { operator: "delete" })) {
					const selectedPath = path;
					if (origins.initializers.some((source) => (localAccessorMethods(source.node, [...source.projection, ...selectedPath], "set", state, accessorKeyMayExist)?.length ?? 1) > 0)) markValue(current.node, selectedPath.slice(0, -1), new Set(), "escape", mutation, current.originAt, current.ownerInitializer, false, undefined, undefined, current);
				}
				const value = effect === "write" && binding.memberWrites.length === 0 ? evaluateSemanticBinding(binding, state) : undefined;
				const primitiveWrite = value?.status === "literal" || value?.status === "union";
				recordedEffectCount += 1;
				const nested = new Set(current.bindings);
				nested.add(lifetime);
				nested.add(captureKey);
				let retainsInitializers = true;
				if (!primitiveWrite) {
					for (const origin of origins.directOrigins) {
						const shared = semanticMutableBuiltinOrigin(origin, path);
						if (shared !== undefined) recordRequiredEffect(shared.specifier, shared.path, effect, mutation);
					}
					const receiverInitializers = [...origins.initializers, ...origins.referenceInitializers];
					const receiver = effect === "write" && current.path.length > 1 && binding.memberWrites.some((write) => write.assignedSources !== undefined && write.path.length < current.path.length) ? semanticProjectedSourceFactsAtRead(binding, current.node, current.path.slice(0, -1), state, false, current.memberReadAt ?? current.originAt ?? current.node, current.capturedSelections) : undefined;
					retainsInitializers = receiver?.retainsOrigin !== false;
					if (effect === "escape") binding.escapedPaths.push({
						path,
						node: mutation,
						receiverInitializers,
						...current.originAt === undefined ? {} : { receiverAt: current.memberReadAt ?? current.originAt }
					});
					else binding.memberWrites.push({
						receiverIdentity: definiteReceiver ? "definite" : "possible",
						path,
						node: mutation,
						receiverInitializers,
						...current.originAt === undefined ? {} : { receiverAt: current.memberReadAt ?? current.originAt },
						...assignedSources === undefined ? {} : { assignedSources }
					});
					clearSemanticValueCaches(state);
					if (receiver !== undefined) {
						for (const source of receiver.storedSources) enqueue({
							node: source.node,
							path: [...source.path, current.path.at(-1)],
							bindings: nested,
							definiteReceiver: false,
							originAt: source.node,
							memberReadAt: current.memberReadAt,
							capturedSelections: semanticNormalizeCapturedSelections([...semanticShiftCapturedSelections(current.capturedSelections, source.path.length - (current.path.length - 1)) ?? [], ...source.capturedSelections ?? []])
						});
					}
					for (const initializer of retainsInitializers ? origins.initializers : []) enqueue({
						node: initializer.node,
						path: [...initializer.projection, ...path],
						bindings: nested,
						definiteReceiver: definiteReceiver && origins.initializers.length + origins.referenceInitializers.length === 1,
						originAt: initializer.node,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, initializer.projection.length)
					});
				}
				for (const initializer of retainsInitializers ? origins.referenceInitializers : []) {
					const copiedPath = semanticCopiedReferencePath(initializer, path, effect);
					if (copiedPath === null) continue;
					pendingReferences.push({
						initializer,
						path: copiedPath,
						bindings: nested,
						definiteReceiver: definiteReceiver && origins.initializers.length + origins.referenceInitializers.length === 1 && copiedPath.every((key) => key !== null && typeof key !== "object"),
						...assignedSources === undefined ? {} : { assignedSources },
						effect,
						...widenedGetterResult ? { widenedGetterResult: true } : {},
						originAt: initializer.node,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, copiedPath.length - path.length),
						...mutation === undefined ? {} : { mutation }
					});
				}
			} else if (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) {
				const key = semanticStaticPropertyKey(expression.property, expression.computed);
				enqueue({
					node: expression.object,
					path: [key, ...current.path],
					bindings: current.bindings,
					definiteReceiver: current.definiteReceiver && key !== null,
					originAt: current.originAt,
					memberReadAt: current.memberReadAt,
					capturedSelections: semanticNormalizeCapturedSelections([...semanticShiftCapturedSelections(current.capturedSelections, 1) ?? [], ...current.originAt !== undefined && unwrapJavaScriptExpression(current.originAt).node === expression ? [{
						at: current.originAt,
						depth: 1
					}] : []])
				});
			} else {
				const references = effect === "escape" ? escapedReferenceLeaves(expression, current.path, widenedGetterResult) : expandedValues(expression, current.path, effect);
				for (const value of references) {
					if (value.inherited && current.capturedSelections?.some((capture) => capture.depth === 1 && capture.ownEnumerable)) continue;
					if (value.escapes && (effect !== "escape" || value.widenedGetterResult && !widenedGetterResult)) markValue(value.node, value.path, new Set(), "escape", mutation, current.originAt, value.ownerInitializer, widenedGetterResult || value.widenedGetterResult === true, undefined, undefined, current);
					else if (value.iterableFallbackPath !== undefined) deferIterable({
						node: value.node,
						projection: [],
						path: value.path,
						fallbackPath: value.iterableFallbackPath,
						bindings: current.bindings,
						definiteReceiver: false,
						...assignedSources === undefined ? {} : { assignedSources },
						effect,
						originAt: current.originAt,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, value.path.length - current.path.length),
						...widenedGetterResult ? { widenedGetterResult: true } : {},
						...mutation === undefined ? {} : { mutation }
					});
					else enqueue({
						...value,
						bindings: current.bindings,
						definiteReceiver: current.definiteReceiver && references.length === 1 && value.inherited !== true && value.escapes !== true && value.widenedGetterResult !== true && value.iterableFallbackPath === undefined && value.ownerInitializer === undefined && !t.isAwaitExpression(expression) && current.path.every((key) => key !== null && typeof key !== "object") && value.path.every((key) => key !== null && typeof key !== "object"),
						originAt: current.originAt,
						memberReadAt: current.memberReadAt,
						capturedSelections: semanticNormalizeCapturedSelections([...semanticShiftCapturedSelections(current.capturedSelections, value.path.length - current.path.length) ?? [], ...value.capturedSelectionAt === undefined ? [] : [{
							at: value.capturedSelectionAt,
							depth: value.path.length - current.path.length + 1,
							...value.ownEnumerable ? { ownEnumerable: true } : {}
						}]])
					});
				}
			}
		}
	};
	const markEscaped = (node, mutation, path = []) => markValue(node, path, new Set(), "escape", mutation);
	function expandedValues(expression, path, effect, widenedGetterResult = false) {
		if (t.isArrayExpression(expression) && (path[0] === "__proto__" && (effect === "escape" || path.length > 1) && arrayPrototypeIterationMayChange(path.slice(1)) || path[0] === "constructor" && path[1] === "prototype" && arrayPrototypeIterationMayChange(path.slice(2)))) state.arrayIterationUnknown = true;
		const references = referencedValues(expression, path, effect, state, widenedGetterResult);
		return widenedGetterResult ? references.map((reference) => ({
			...reference,
			escapes: true,
			widenedGetterResult: true
		})) : references;
	}
	const escapedLeaves = new WeakMap();
	function escapedReferenceLeaves(root, rootPath, widenedGetterResult) {
		if (!t.isNode(root)) return [];
		const rootKey = JSON.stringify([rootPath, widenedGetterResult]);
		const cached = escapedLeaves.get(root)?.get(rootKey);
		if (cached !== undefined) return cached;
		const leaves = collectEscapedLeaves([...expandedValues(root, rootPath, "escape", widenedGetterResult)]);
		const byPath = escapedLeaves.get(root) ?? new Map();
		byPath.set(rootKey, leaves);
		escapedLeaves.set(root, byPath);
		return leaves;
	}
	function retainEscapedLeaf(value, node, leaves, identities) {
		if (value.iterableFallbackPath !== undefined || t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
			leaves.push(value);
			return true;
		}
		if (!t.isIdentifier(node)) return false;
		const binding = resolveBinding(node, node.name);
		const identity = JSON.stringify([
			binding === undefined ? null : binding.bindingId,
			binding === undefined ? node.name : null,
			value.path,
			value.widenedGetterResult === true,
			value.ownerInitializer?.start,
			value.ownerInitializer?.end
		]);
		if (!identities.has(identity)) {
			identities.add(identity);
			leaves.push(value);
		}
		return true;
	}
	function collectEscapedLeaves(pending) {
		const leaves = [];
		const identities = new Set();
		const expanded = new WeakMap();
		for (let cursor = 0; cursor < pending.length; cursor++) {
			const value = pending[cursor];
			if (value === undefined) break;
			const node = unwrapJavaScriptExpression(value.node).node;
			if (!t.isNode(node) || retainEscapedLeaf(value, node, leaves, identities)) continue;
			const key = JSON.stringify([value.path, value.widenedGetterResult === true]);
			const paths = expanded.get(node) ?? new Set();
			if (paths.has(key)) continue;
			paths.add(key);
			expanded.set(node, paths);
			for (const reference of expandedValues(node, value.path, "escape", value.widenedGetterResult === true)) pending.push(reference);
		}
		return leaves;
	}
	const markReceiver = (callee, mutation) => {
		const expression = unwrapJavaScriptExpression(callee).node;
		if ((t.isCallExpression(mutation) || t.isOptionalCallExpression(mutation)) && (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) && semanticStaticPropertyKey(expression.property, expression.computed) === "resolve" && ["commonjs-loader", "create-require"].includes(semanticRequireLoaderAt(mutation, state, new Set()))) return;
		if ((t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) && !state.retainedGlobalCallReceivers.has(expression.object)) markEscaped(expression.object, mutation);
	};
	const markTarget = (node, mutation) => {
		const sources = semanticIterationSources(mutation, state.parentsByNode.get(mutation) ?? null);
		const sourcesByTarget = new Map();
		for (const source of sources) {
			if (source.kind !== "reference-store" || source.target === undefined) continue;
			const selected = sourcesByTarget.get(source.target) ?? [];
			selected.push(source);
			sourcesByTarget.set(source.target, selected);
		}
		for (const target of semanticWriteTargets(node)) if (!t.isIdentifier(target)) markValue(target.object, [semanticStaticPropertyKey(target.property, target.computed)], new Set(), "write", mutation, mutation, undefined, false, sourcesByTarget.get(target) ?? []);
	};
	const writeOnlyMembers = new WeakSet();
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node, parent, readAncestors) => {
		const writeTarget = semanticWriteSiteTarget(node);
		if (writeTarget !== null && !semanticWriteSiteReadsFirst(node)) for (const target of semanticWriteTargets(writeTarget)) writeOnlyMembers.add(target);
		for (const source of semanticIterationSources(node, parent)) {
			if (source.kind === "reference-store" && source.target !== undefined && !state.escapingReferenceStores.has(source.target) && (localAccessorMethods(source.target.object, [semanticStaticPropertyKey(source.target.property, source.target.computed)], "set", state, accessorKeyMayExist)?.length ?? 1) === 0) continue;
			deferIterable({
				...source,
				path: source.projection,
				fallbackPath: source.projection,
				bindings: new Set(),
				effect: "escape",
				originAt: source.mutation,
				iterationOnly: source.kind === "iteration"
			});
		}
		for (const operand of semanticCoercionOperands(node, (operand) => {
			const value = evaluateSemanticExpression(operand, state, node);
			return value.status === "object" || value.status === "array";
		})) if (!semanticKnownSymbolKey(operand, state)) markEscaped(operand, node);
		if (t.isTemplateLiteral(node) && !t.isTaggedTemplateExpression(parent)) for (const expression of node.expressions) markEscaped(expression, node);
		if (t.isVariableDeclarator(node) && t.isVariableDeclaration(parent) && (parent.kind === "using" || parent.kind === "await using")) {
			const scope = readAncestors().findLast((ancestor) => t.isBlockStatement(ancestor) || t.isProgram(ancestor) || t.isStaticBlock(ancestor) || t.isSwitchStatement(ancestor) || t.isLoop(ancestor));
			if (scope !== undefined) {
				const exit = semanticScopeExitEffect(scope);
				if (t.isIdentifier(node.id)) markValue(node.id, [], new Set(), "escape", exit, node.id, node.init ?? undefined);
				else if (node.init != null) markEscaped(node.init, exit);
			}
		}
		for (const source of semanticPropertyReadSources(node, parent)) {
			if (semanticReferenceSourcesInactive(source, state)) continue;
			for (const effect of getterEffects(source.node, source.projection, source.lookup)) markEscaped(effect.node, source.mutation, effect.path);
		}
		if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
			if (!writeOnlyMembers.has(node)) for (const effect of getterEffects(node.object, [semanticStaticPropertyKey(node.property, node.computed)])) markEscaped(effect.node, node, effect.path);
		}
		if (writeTarget !== null) markTarget(writeTarget, node);
		else if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) {
			for (const source of returnedReferences(node.callee).references) markEscaped(source.node, node, source.projection);
			for (const argument of node.arguments) if (t.isSpreadElement(argument)) deferIterable({
				node: argument.argument,
				projection: [],
				path: [null],
				fallbackPath: [],
				bindings: new Set(),
				effect: "escape",
				mutation: node,
				originAt: node
			});
			else markEscaped(argument, node);
			if (!t.isNewExpression(node)) {
				const mapLookup = isIntrinsicMapLookup(node, state);
				if (mapLookup === undefined) deferredMapReceivers.add(node);
				else if (!mapLookup) markReceiver(node.callee, node);
			}
		} else if (t.isTaggedTemplateExpression(node)) {
			for (const source of returnedReferences(node.tag).references) markEscaped(source.node, node, source.projection);
			markReceiver(node.tag, node);
			for (const expression of node.quasi.expressions) markEscaped(expression, node);
		}
	} });
	while (pendingReferences.length > 0 || iterableReferences.length > 0 || deferredMapReceivers.size > 0) {
		const effectsBefore = recordedEffectCount;
		const iterablesBefore = iterableReferences.length;
		const iterationBefore = state.arrayIterationUnknown;
		for (const [index, reference] of pendingReferences.splice(0).entries()) {
			if (index % 64 === 0) yield;
			const { initializer } = reference;
			if (semanticReferenceSourcesInactive(initializer, state)) pendingReferences.push(reference);
			else if (t.isForOfStatement(initializer.node)) deferIterable({
				node: initializer.node.right,
				projection: [],
				path: [null, ...reference.path],
				fallbackPath: [],
				bindings: reference.bindings,
				definiteReceiver: false,
				...reference.assignedSources === undefined ? {} : { assignedSources: reference.assignedSources },
				effect: reference.effect,
				...reference.widenedGetterResult ? { widenedGetterResult: true } : {},
				originAt: initializer.node,
				memberReadAt: reference.memberReadAt,
				capturedSelections: reference.capturedSelections,
				...reference.mutation === undefined ? {} : { mutation: reference.mutation }
			});
			else if (initializer.copyKind === "array-rest" && initializer.copyProjectionOffset !== undefined) {
				const offset = initializer.copyProjectionOffset;
				const projection = initializer.projection.slice(0, offset);
				deferIterable({
					node: initializer.node,
					projection,
					path: reference.path,
					fallbackPath: projection,
					bindings: reference.bindings,
					definiteReceiver: false,
					...reference.assignedSources === undefined ? {} : { assignedSources: reference.assignedSources },
					effect: reference.effect,
					...reference.widenedGetterResult ? { widenedGetterResult: true } : {},
					originAt: reference.originAt,
					memberReadAt: reference.memberReadAt,
					capturedSelections: reference.capturedSelections,
					...reference.mutation === undefined ? {} : { mutation: reference.mutation }
				});
			} else markValue(initializer.node, reference.path, reference.bindings, reference.effect, reference.mutation, reference.originAt, undefined, reference.widenedGetterResult === true, reference.assignedSources, reference.definiteReceiver, reference);
		}
		for (const [index, reference] of [...iterableReferences].entries()) {
			if (index % 64 === 0) yield;
			if (semanticReferenceSourcesInactive(reference, state)) continue;
			if (reference.iterationOnly) {
				const expanded = expandedIterationReferences(reference, state);
				if (expanded !== null) {
					for (const selected of expanded) deferIterable(selected);
					continue;
				}
			}
			const slot = semanticSelectedReferenceSlot(reference, state);
			const knownArray = semanticKnownArrayIteration(slot?.value, state);
			if (knownArray && reference.iterationOnly) continue;
			markValue(reference.node, knownArray ? reference.path : reference.fallbackPath, reference.bindings, knownArray ? reference.effect : "escape", reference.mutation, reference.originAt, undefined, reference.widenedGetterResult === true, reference.assignedSources, reference.definiteReceiver === true, reference);
		}
		let receiverIndex = 0;
		for (const node of deferredMapReceivers) {
			if (receiverIndex++ % 64 === 0) yield;
			if (isIntrinsicMapLookup(node, state, { referenceMayHaveChangedAt }) === true) continue;
			deferredMapReceivers.delete(node);
			markReceiver(node.callee, node);
		}
		if (recordedEffectCount === effectsBefore && iterableReferences.length === iterablesBefore && state.arrayIterationUnknown === iterationBefore) break;
	}
	clearSemanticValueCaches(state);
}
var arrayPrototypeIterationMayChange, localAccessorMethods, accessorOperands, accessorEffectOperands, expandedIterationReferences, referencedValues, constructedReferenceValues, branchReferenceValues, observableMutationPaths;
function init_javascriptSemanticMemberMutations() {
	return (init_javascriptSemanticMemberMutations = __esmMin((() => {
		init_javascriptSemanticPropertyKeys();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticMapOperations();
		init_javascriptSemanticTypedArrays();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticState();
		init_javascriptSemanticValues();
		init_javascriptSemanticSlots();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticIterationSources();
		init_javascriptSemanticGetterResults();
		init_javascriptSemanticCallableResults();
		init_javascriptSemanticReturnedReferences();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticLanguageInvocations();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticPropertyPaths();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptAstValues();
		arrayPrototypeIterationMayChange = (path) => {
			let offset = 0;
			while (path[offset] === "constructor" && path[offset + 1] === "prototype") offset += 2;
			const key = path[offset];
			return key === undefined || key === null || typeof key === "object" || semanticArrayIndex(key) !== null || key === "__proto__";
		};
		localAccessorMethods = (root, path, accessor, state, keyMayExist, lookup = "prototype") => {
			if (!keyMayExist(path.at(-1), accessor)) return [];
			const methods = new Set();
			const pending = [{
				node: root,
				path
			}];
			const examined = new WeakMap();
			let selections = 0;
			for (let cursor = 0; cursor < pending.length; cursor++) {
				const current = pending[cursor];
				const node = unwrapJavaScriptExpression(current.node).node;
				const key = JSON.stringify(current.path);
				const paths = examined.get(node) ?? new Set();
				if (paths.has(key)) continue;
				paths.add(key);
				examined.set(node, paths);
				if (++selections > 512) {
					state.valueResourceLimits.add("alias-selections");
					return undefined;
				}
				if ((t.isObjectMethod(node) || t.isClassMethod(node)) && current.path.length === 0) {
					methods.add(node);
					continue;
				}
				if (t.isIdentifier(node)) {
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined) continue;
					const selected = semanticBindingAtRead(binding, node, state.parentsByNode).binding;
					for (const source of [...selected.initializers, ...selected.referenceInitializers]) pending.push({
						node: source.node,
						path: [...source.projection, ...current.path]
					});
				} else if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
					pending.push({
						node: node.object,
						path: [semanticStaticPropertyKey(node.property, node.computed), ...current.path]
					});
				} else if (current.path.length > 0 && (t.isObjectExpression(node) || t.isArrayExpression(node))) {
					const [selected, ...remaining] = current.path;
					const references = t.isArrayExpression(node) ? semanticArrayPropertyReferences(node, [selected]) : remaining.length === 0 ? semanticObjectAccessorReferences(node, selected, state, accessor, lookup) : semanticObjectPropertyReferences(node, [selected], state);
					for (const source of references) pending.push({
						node: source.node,
						path: [...source.path, ...remaining]
					});
				} else if ((t.isClass(node) || t.isNewExpression(node)) && current.path.length > 0) {
					const [selected, ...remaining] = current.path;
					const owners = t.isClass(node) ? [node] : semanticClassCandidates(node.callee, state);
					for (const owner of owners) {
						const selection = {
							owner,
							kind: t.isClass(node) ? "static" : "instance"
						};
						const references = remaining.length > 0 ? semanticClassPropertyReferences(selection, [selected], state) : lookup === "own" ? [] : semanticClassAccessorReferences(selection, selected, state, accessor);
						for (const source of references) pending.push({
							node: source.node,
							path: [...source.path, ...remaining]
						});
					}
				} else {
					for (const source of branchReferenceValues(node, current.path)) pending.push(source);
				}
			}
			return [...methods];
		};
		accessorOperands = new WeakMap();
		accessorEffectOperands = (method) => {
			const cached = accessorOperands.get(method);
			if (cached !== undefined) return cached;
			const operands = [];
			const pending = [{
				node: method.body,
				parent: method
			}];
			const writeOnly = new WeakSet();
			while (pending.length > 0) {
				const { node, parent } = pending.pop();
				if (t.isFunction(node) || t.isClass(node)) continue;
				const write = semanticWriteSiteTarget(node);
				if (write !== null) {
					for (const target of semanticWriteTargets(write)) {
						if (!semanticWriteSiteReadsFirst(node)) writeOnly.add(target);
						if (!t.isIdentifier(target)) operands.push({
							kind: "escape",
							node: target.object
						});
					}
				}
				if ((t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) && !writeOnly.has(node)) operands.push({
					kind: "read",
					node: node.object,
					path: [semanticStaticPropertyKey(node.property, node.computed)],
					lookup: "prototype"
				});
				if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) {
					const callee = unwrapJavaScriptExpression(node.callee).node;
					operands.push({
						kind: "invoke",
						node: node.callee,
						...t.isNewExpression(node) ? {} : { invocation: node }
					});
					if (!t.isNewExpression(node) && (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee))) operands.push({
						kind: "escape",
						node: callee.object
					});
					for (const argument of node.arguments) operands.push({
						kind: "escape",
						node: t.isSpreadElement(argument) ? argument.argument : argument
					});
				} else if (t.isTaggedTemplateExpression(node)) {
					operands.push({
						kind: "invoke",
						node: node.tag
					});
					const tag = unwrapJavaScriptExpression(node.tag).node;
					if (t.isMemberExpression(tag) || t.isOptionalMemberExpression(tag)) operands.push({
						kind: "escape",
						node: tag.object
					});
					for (const expression of node.quasi.expressions) operands.push({
						kind: "escape",
						node: expression
					});
				}
				for (const operand of semanticCoercionOperands(node)) operands.push({
					kind: "escape",
					node: operand
				});
				if (t.isTemplateLiteral(node) && !t.isTaggedTemplateExpression(parent)) for (const expression of node.expressions) operands.push({
					kind: "escape",
					node: expression
				});
				for (const source of semanticPropertyReadSources(node, parent)) operands.push({
					kind: "read",
					node: source.node,
					path: source.projection,
					lookup: source.lookup,
					guards: source
				});
				if (t.isVariableDeclarator(node) && t.isVariableDeclaration(parent) && (parent.kind === "using" || parent.kind === "await using")) operands.push({
					kind: "escape",
					node: node.init ?? node.id
				});
				for (const child of childNodes(node).reverse()) pending.push({
					node: child,
					parent: node
				});
			}
			accessorOperands.set(method, operands);
			return operands;
		};
		expandedIterationReferences = (reference, state) => {
			if (!t.isForOfStatement(reference.mutation)) return null;
			const iterable = reference.mutation.right;
			const source = [
				reference,
				...reference.requiredSources ?? [],
				...reference.fallbackSources ?? []
			].find((source) => source.node === iterable && source.projection[0] === null);
			if (source === undefined) return null;
			const slot = semanticSelectedReferenceSlot({
				node: iterable,
				projection: []
			}, state);
			const container = slot === undefined ? null : semanticContainer(slot.value);
			if (container?.coverage.status !== "complete") return null;
			const select = (candidate, name) => ({
				...candidate,
				projection: candidate.node === iterable && candidate.projection[0] === null ? [name, ...candidate.projection.slice(1)] : candidate.projection
			});
			return container.slots.map((slot) => {
				const { projection } = select(reference, slot.name);
				return {
					...reference,
					projection,
					path: projection,
					fallbackPath: projection,
					...reference.requiredSources === undefined ? {} : { requiredSources: reference.requiredSources.map((source) => select(source, slot.name)) },
					...reference.fallbackSources === undefined ? {} : { fallbackSources: reference.fallbackSources.map((source) => select(source, slot.name)) }
				};
			});
		};
		referencedValues = (node, path, effect, state, widenedGetterResult = false) => {
			if (effect === "escape" && t.isFunction(node)) return semanticCallableResultExpressions(node).flatMap(({ node, delegated }) => node === null ? [] : [{
				node,
				path: delegated ? [null] : []
			}]);
			if (t.isObjectExpression(node) || t.isArrayExpression(node)) {
				if (effect === "write" && path.length < 2) return [];
				return t.isObjectExpression(node) ? semanticObjectPropertyReferences(node, path, state) : semanticArrayPropertyReferences(node, path);
			}
			if (t.isClass(node) || t.isNewExpression(node)) return constructedReferenceValues(node, path, effect, state, widenedGetterResult);
			return branchReferenceValues(node, path);
		};
		constructedReferenceValues = (node, path, effect, state, widenedGetterResult) => {
			const [key = effect === "escape" || widenedGetterResult ? null : undefined, ...remaining] = path;
			if (key === undefined || effect === "write" && remaining.length === 0) return [];
			const classes = t.isClass(node) ? [node] : semanticClassCandidates(node.callee, state);
			return classes.flatMap((owner) => semanticClassPropertyReferences({
				owner,
				kind: t.isClass(node) ? "static" : "instance"
			}, [key, ...remaining], state));
		};
		branchReferenceValues = (node, path) => {
			if (t.isAssignmentExpression(node)) return node.operator === "||=" || node.operator === "??=" ? [{
				node: node.left,
				path
			}, {
				node: node.right,
				path
			}] : [{
				node: node.right,
				path
			}];
			if (t.isAwaitExpression(node)) return [{
				node: node.argument,
				path
			}];
			if (t.isSequenceExpression(node)) {
				const last = node.expressions.at(-1);
				return last === undefined ? [] : [{
					node: last,
					path
				}];
			}
			if (t.isConditionalExpression(node)) return [{
				node: node.consequent,
				path
			}, {
				node: node.alternate,
				path
			}];
			if (t.isLogicalExpression(node)) return [{
				node: node.left,
				path
			}, {
				node: node.right,
				path
			}];
			return [];
		};
		observableMutationPaths = (state) => {
			const ambientPaths = createAmbientPathResolver(state, false);
			const bindingNodes = new Map();
			const expressions = new WeakMap();
			const pendingExpressions = [];
			const pending = [];
			const queued = new Set();
			const schedule = (node) => {
				if (queued.has(node)) return;
				queued.add(node);
				pending.push(node);
			};
			const create = (read) => read === undefined ? {} : { read };
			const link = (source, target) => {
				if (target.sources?.has(source) === true) return;
				(target.sources ??= new Set()).add(source);
				(source.dependents ??= new Set()).add(target);
				schedule(target);
			};
			const expressionNode = (node) => {
				const expression = unwrapJavaScriptExpression(node).node;
				const existing = expressions.get(expression);
				if (existing !== undefined) return existing;
				const observer = create();
				expressions.set(expression, observer);
				pendingExpressions.push({
					expression,
					observer
				});
				return observer;
			};
			const project = (source, path, numericIndex = false) => {
				let observer = source;
				for (const key of path) {
					const identity = `${numericIndex ? "numeric:" : ""}${JSON.stringify(key === null || typeof key === "object" ? key : String(key))}`;
					let selected = observer.projections?.get(identity);
					if (selected === undefined) {
						selected = create({
							source: observer,
							key,
							numericIndex
						});
						(observer.projections ??= new Map()).set(identity, selected);
						(observer.dependents ??= new Set()).add(selected);
						schedule(selected);
					}
					observer = selected;
				}
				return observer;
			};
			for (const binding of state.bindingsById.values()) bindingNodes.set(binding.bindingId, create());
			for (const binding of state.bindingsById.values()) {
				const observer = bindingNodes.get(binding.bindingId);
				if (observer === undefined) continue;
				const hasParsedRequireOrigin = binding.initializers.some(({ node }) => semanticRequireOrigin(node, state) !== undefined || hasSemanticCreateRequireFactoryOrigin(node, state));
				if (binding.kind === "parameter" || binding.kind === "catch" || binding.directOrigins.length > 0 || hasParsedRequireOrigin || binding.hostOrigin !== undefined) (observer.origins ??= new Set()).add("opaque");
				for (const initializer of binding.initializers) {
					link(project(expressionNode(initializer.node), initializer.projection), observer);
				}
				if (binding.referenceInitializers.length > 0) (observer.origins ??= new Set()).add("opaque");
				for (const initializer of binding.referenceInitializers) {
					for (const source of [
						initializer,
						...initializer.requiredSources ?? [],
						...initializer.fallbackSources ?? []
					]) link(expressionNode(source.node), observer);
				}
			}
			const settle = () => {
				while (pendingExpressions.length > 0 || pending.length > 0) {
					while (pendingExpressions.length > 0) {
						const selected = pendingExpressions.pop();
						if (selected === undefined) break;
						const { expression, observer } = selected;
						if (t.isFunction(expression)) (observer.origins ??= new Set()).add("function");
						if (t.isNewExpression(expression) && isIntrinsicTypedArrayConstruction(expression, state)) (observer.origins ??= new Set()).add("typed-array");
						else if (t.isNewExpression(expression) && semanticClassCandidates(expression.callee, state).length === 0) (observer.origins ??= new Set()).add("opaque");
						else if (t.isObjectExpression(expression) || t.isArrayExpression(expression) || t.isClass(expression) || t.isNewExpression(expression)) (observer.origins ??= new Set()).add(expression);
						else if (t.isIdentifier(expression)) {
							const binding = resolveSemanticBindingState(state, expression, expression.name);
							if (binding !== undefined) {
								const origin = bindingNodes.get(binding.bindingId);
								if (origin !== undefined) link(origin, observer);
							} else if (expression.name === "Array") (observer.origins ??= new Set()).add("array");
							else if ([
								"globalThis",
								"global",
								"window",
								"self"
							].includes(expression.name)) (observer.origins ??= new Set()).add("ambient");
							else if (ambientPaths(expression).paths.length > 0) (observer.origins ??= new Set()).add("opaque");
						} else if (t.isMemberExpression(expression) || t.isOptionalMemberExpression(expression)) link(project(expressionNode(expression.object), [semanticStaticPropertyKey(expression.property, expression.computed)], isTypedArrayNumericIndex(expression.property, expression.computed)), observer);
						else for (const reference of referencedValues(expression, [], "escape", state)) link(project(expressionNode(reference.node), reference.path), observer);
						schedule(observer);
					}
					const observer = pending.pop();
					if (observer === undefined) continue;
					queued.delete(observer);
					let changed = false;
					const add = (origin) => {
						if (observer.origins?.has(origin) === true) return;
						(observer.origins ??= new Set()).add(origin);
						changed = true;
					};
					for (const source of observer.sources ?? []) for (const origin of source.origins ?? []) add(origin);
					if (observer.read !== undefined) {
						const { source, key, numericIndex } = observer.read;
						if (key === null || typeof key === "object") {
							for (const origin of source.origins ?? []) add(origin === "typed-array" && numericIndex ? "typed-array-element" : "opaque");
						} else for (const origin of source.origins ?? []) {
							if (typeof origin === "string") {
								if (origin === "typed-array") {
									add(numericIndex ? "typed-array-element" : "opaque");
								} else if (origin === "typed-array-element") {
									add("opaque");
								} else if (origin === "array-prototype" || origin === "opaque") add(origin);
								else if (origin === "ambient") add(semanticPropertyPathKeyMatches(key, "Array") ? "array" : "opaque");
								else if (origin === "array" && semanticPropertyPathKeyMatches(key, "prototype")) add("array-prototype");
							} else {
								for (const reference of referencedValues(origin, [key], "escape", state)) {
									link(project(expressionNode(reference.node), reference.path), observer);
									if (reference.iterableFallbackPath !== undefined) link(project(expressionNode(reference.node), reference.iterableFallbackPath), observer);
								}
							}
						}
					}
					if (changed) for (const dependent of observer.dependents ?? []) schedule(dependent);
				}
			};
			settle();
			const normalize = (bindingId, path, effect) => {
				let observer = bindingNodes.get(bindingId);
				if (observer === undefined) return path;
				if (effect === "escape" && !path.some((key) => key !== null && typeof key === "object")) {
					observer = project(observer, path);
					settle();
					const origins = observer.origins;
					return origins === undefined || origins.size === 0 || origins.size === 1 && origins.has("typed-array-element") ? null : path;
				}
				if ((observer.origins?.size ?? 0) === 0) return path.length === 0 ? path : [null];
				for (let offset = 0; offset < path.length; offset++) {
					const key = path[offset];
					if (key === undefined) break;
					if (key !== null && typeof key === "object") break;
					observer = project(observer, [key]);
					settle();
					if ((observer.origins?.size ?? 0) === 0 && offset + 1 < path.length) return [...path.slice(0, offset + 1), null];
				}
				return path;
			};
			const repeated = new Map();
			const repeatsUnpruned = (bindingId, base, segment) => {
				const key = JSON.stringify([
					bindingId,
					base,
					segment
				]);
				const cached = repeated.get(key);
				if (cached !== undefined) return cached;
				let observer = bindingNodes.get(bindingId);
				if (observer !== undefined && base.length > 0) {
					observer = project(observer, base);
					settle();
				}
				const signatures = new Set();
				let result = false;
				while (observer !== undefined && segment.length > 0) {
					observer = project(observer, segment);
					settle();
					if ((observer.origins?.size ?? 0) === 0) break;
					const signature = JSON.stringify([...observer.origins ?? []].map((origin) => typeof origin === "string" ? origin : `${String(origin.start)}:${String(origin.end)}`).sort(compareUnicodeCodePoints));
					if (signatures.has(signature)) {
						result = true;
						break;
					}
					signatures.add(signature);
				}
				repeated.set(key, result);
				return result;
			};
			return {
				normalize,
				repeatsUnpruned
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCoverage.js
var RETURNED_REFERENCE_WIDENING_LIMITATION, semanticCoverage, semanticCoverageResourceLimits, semanticResourceBounds, semanticResourceLimitCoverage, semanticReturnCoverage;
function init_javascriptSemanticCoverage() {
	return (init_javascriptSemanticCoverage = __esmMin((() => {
		init_javascriptSemanticResourceLimits();
		RETURNED_REFERENCE_WIDENING_LIMITATION = "Local returned-reference projections were conservatively widened; effects include additional source-local candidates.";
		semanticCoverage = (parserPartial, resourceLimits = [], widenedReturnedReferences = []) => {
			const widened = widenedReturnedReferences.length > 0 ? { widenedReturnedReferences } : {};
			if (resourceLimits.length > 0) return {
				status: "partial",
				omittedCount: null,
				resourceLimits,
				...widened
			};
			return {
				status: parserPartial || widenedReturnedReferences.length > 0 ? "partial" : "complete",
				omittedCount: 0,
				...widened
			};
		};
		semanticCoverageResourceLimits = (coverage) => coverage.resourceLimits ?? [];
		semanticResourceBounds = {
			"primitive-candidates": {
				value: 256,
				unit: "items"
			},
			"primitive-bytes": {
				value: SEMANTIC_PRIMITIVE_JSON_BYTES_LIMIT,
				unit: "bytes"
			},
			"expression-depth": {
				value: 256,
				unit: "depth"
			},
			"getter-expansion": {
				value: 512,
				unit: "items"
			},
			"alias-selections": {
				value: 512,
				unit: "items"
			}
		};
		semanticResourceLimitCoverage = (resourceLimits) => resourceLimits.map((resourceLimit) => ({
			name: `javascript_semantic_${resourceLimit.replaceAll("-", "_")}`,
			...semanticResourceBounds[resourceLimit]
		}));
		semanticReturnCoverage = (retainedCount, parserPartial) => ({
			status: parserPartial ? "partial" : "complete",
			retainedCount,
			omittedCount: 0
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticReturns.js
var collectSemanticReturns, semanticReturnSiteId, resolveSemanticModuleCallables, directReturnExpressions, callableIdsForBinding, callableIdsForNode, flattenSemanticReturnValue, flattenValue;
function init_javascriptSemanticReturns() {
	return (init_javascriptSemanticReturns = __esmMin((() => {
		init_javascriptSemanticSlots();
		init_unicodeCodePointOrder();
		init_javascriptSemanticProjection();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticCoverage();
		init_javascriptSemanticCallableResults();
		init_javascriptSemanticMutationInitializers();
		collectSemanticReturns = (state, parserPartial) => {
			return state.callables.map((callable) => {
				const node = state.callableNodesById.get(callable.callableId);
				if (node === undefined) return {
					...callable,
					returnCoverage: {
						status: "partial",
						retainedCount: 0,
						omittedCount: null
					}
				};
				const expressions = directReturnExpressions(node);
				const sites = [];
				for (const expression of expressions) {
					const returned = expression.node === null ? null : unwrapJavaScriptExpression(expression.node).node;
					sites.push({
						returnSiteId: semanticReturnSiteId(callable.callableId, expression.location),
						location: expression.location,
						identityReferenceLocation: returned !== null && t.isIdentifier(returned) ? range$1(returned) : null,
						valueExpressionLocation: returned === null ? null : range$1(returned),
						value: expression.node === null ? {
							status: "unknown",
							reason: "Return has no value."
						} : evaluateSemanticExpression(expression.node, state)
					});
				}
				return {
					...callable,
					returnSites: sites,
					returnCoverage: semanticReturnCoverage(sites.length, parserPartial)
				};
			});
		};
		semanticReturnSiteId = (callableId, location) => [
			callableId,
			"return",
			String(location.start.line),
			String(location.start.column),
			String(location.end.line),
			String(location.end.column)
		].join(":");
		resolveSemanticModuleCallables = (state, callables, bindings) => {
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const provenanceByBinding = new Map(bindings.map(({ bindingId, provenance }) => [bindingId, provenance]));
			return state.moduleLinks.map((link) => {
				if (link.kind === "type-import") return {
					...link,
					callableId: null
				};
				const captured = state.defaultExportExpressions.get(link);
				if (link.localName === null && captured === undefined) return link.callableId !== null && callableIds.has(link.callableId) ? link : {
					...link,
					callableId: null
				};
				const binding = state.moduleLinkBindings.get(link);
				const resolved = captured !== undefined ? callableIdsForNode(captured, state, callableIds, new Set(), true) : binding === undefined ? [] : callableIdsForBinding(binding, state, callableIds, new Set());
				const provenance = binding === undefined || link.specifier !== null ? undefined : provenanceByBinding.get(binding.bindingId);
				const resolutionMode = provenance?.status === "module" ? provenance.origins[0].resolutionMode : undefined;
				return {
					...link,
					...resolutionMode !== undefined ? { resolutionMode } : {},
					callableId: resolved.length === 1 ? resolved[0] ?? null : null
				};
			});
		};
		directReturnExpressions = (callable) => semanticCallableResultExpressions(callable).filter(({ kind }) => kind === "return").map(({ node, site }) => ({
			node,
			location: range$1(site)
		}));
		callableIdsForBinding = (binding, state, admitted, seen, read) => {
			if (seen.has(binding.bindingId) || read === undefined && binding.initializers.length !== 1 || binding.definitions.some(({ kind }) => read === undefined && kind === "assignment" || kind === "parameter" || kind === "catch")) return [];
			const selected = read === undefined ? binding : semanticBindingAtRead(binding, read, state.parentsByNode).binding;
			const initializer = selected.initializers[0];
			if (initializer === undefined || selected.initializers.length !== 1 || initializer.projection.length > 0 || state.conditionallySkippedExpressions.has(initializer.node)) return [];
			return callableIdsForNode(initializer.node, state, admitted, new Set([...seen, binding.bindingId]), read !== undefined);
		};
		callableIdsForNode = (node, state, admitted, seen, snapshot = false) => {
			const unwrapped = unwrapJavaScriptExpression(node).node;
			if (unwrapped !== node) return callableIdsForNode(unwrapped, state, admitted, seen, snapshot);
			const direct = semanticCallableIdForNode(node);
			if (direct !== null && admitted.has(direct)) return [direct];
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(state, node, node.name);
				return binding === undefined ? [] : callableIdsForBinding(binding, state, admitted, seen, snapshot ? node : undefined);
			}
			return [];
		};
		flattenSemanticReturnValue = (value) => {
			const fields = [];
			const propertyCoverage = [];
			flattenValue(value, "", fields, propertyCoverage);
			fields.sort((left, right) => compareUnicodeCodePoints(left.path, right.path));
			propertyCoverage.sort((left, right) => compareUnicodeCodePoints(left.path, right.path));
			return {
				fields,
				propertyCoverage
			};
		};
		flattenValue = (value, path, fields, coverage, presence = "present") => {
			if (presence !== "present") {
				fields.push({
					path,
					presence,
					state: "unknown",
					value: null,
					reason: "reason" in value ? value.reason : "Property presence is uncertain."
				});
				return;
			}
			if (value.status === "literal") {
				fields.push({
					path,
					presence,
					state: "literal",
					value: value.value,
					reason: null
				});
				return;
			}
			if (value.status === "union") {
				fields.push({
					path,
					presence,
					state: "union",
					value: [...value.values],
					reason: null
				});
				return;
			}
			if ("reason" in value) {
				fields.push({
					path,
					presence,
					state: "unknown",
					value: null,
					reason: value.reason
				});
				return;
			}
			const container = semanticContainer(value);
			coverage.push({
				path,
				...container.coverage
			});
			for (const slot of container.slots) flattenValue(slot.value, `${path}${semanticPropertyPointer([slot.name])}`, fields, coverage, slot.presence);
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCallableStack.js
var createSemanticCallableStack, createSemanticCallableIdStack;
function init_javascriptSemanticCallableStack() {
	return (init_javascriptSemanticCallableStack = __esmMin((() => {
		init_javascriptSemanticEvaluationOrder();
		init_javascriptSemanticProjection();
		createSemanticCallableStack = (admit, callables = []) => {
			const frames = [];
			const suspendedMethods = new Map();
			callables.length = 0;
			const push = (frame) => {
				frames.push(frame);
				callables.push(frame.callable);
			};
			const pop = () => {
				callables.pop();
				return frames.pop();
			};
			return {
				callables,
				enter: (node, parent) => {
					if (parent !== null && semanticComputedMethodKey(parent, node) && frames.at(-1)?.callableId === semanticCallableIdForNode(parent)) {
						const method = pop();
						if (method !== undefined) suspendedMethods.set(node, method);
					}
					const callableId = semanticCallableIdForNode(node);
					if (callableId === null) return;
					const callable = admit(callableId);
					if (callable !== undefined) push({
						callableId,
						callable
					});
				},
				exit: (node) => {
					const callableId = semanticCallableIdForNode(node);
					if (callableId !== null && frames.at(-1)?.callableId === callableId) pop();
					const method = suspendedMethods.get(node);
					if (method !== undefined) {
						suspendedMethods.delete(node);
						push(method);
					}
				}
			};
		};
		createSemanticCallableIdStack = (admitted, callables = []) => createSemanticCallableStack((callableId) => admitted.has(callableId) ? callableId : undefined, callables);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDataEffectHelpers.js
var assignedSemanticResultBindings, assignedSourceIs, projectedPatternBindings, semanticProjectedBindingFacts, scalarAssignedResultBinding, builtinDataEffectMethod, builtinDataEffectCallablePath, semanticBoundMemberPath, builtinBindingPath, computeBuiltinBindingPath, builtinNamespaceOrigin, affectsBuiltinPath, BUILTIN_RECEIVER_METHODS, builtinEffectIndexes, builtinEffectIndex, builtinEscapes, builtinModuleEffects, requiredModuleChanged, originalBuiltinReceiver, computeOriginalBuiltinReceiver, semanticExpressionModuleOrigin, isSemanticProcessObject, outerDataEffectBinding, traverseDataEffects, dataEffectArgumentBindingId, dataEffectLiteralString, dataEffectMemberCallee;
function init_javascriptSemanticDataEffectHelpers() {
	return (init_javascriptSemanticDataEffectHelpers = __esmMin((() => {
		init_javascriptBuiltinResourceMethods();
		init_javascriptSemanticProvenance();
		init_javascriptSemanticRequireOrigin();
		init_javascriptSemanticValues();
		init_javascriptSemanticPropertyPaths();
		init_javascriptSemanticProjection();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticCallableStack();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptAstValues();
		assignedSemanticResultBindings = (node, ancestors, state) => {
			for (let index = ancestors.length - 1; index >= 0; index -= 1) {
				const owner = ancestors[index];
				if (owner === undefined) continue;
				let pattern;
				let source = null;
				if (t.isVariableDeclarator(owner)) {
					pattern = owner.id;
					source = owner.init ?? null;
				} else if (t.isAssignmentExpression(owner, { operator: "=" })) {
					pattern = owner.left;
					source = owner.right;
				}
				if (pattern !== undefined && source !== null && assignedSourceIs(node, source)) return projectedPatternBindings(pattern, state);
				if (semanticCallableIdForNode(owner) !== null) return [];
			}
			return [];
		};
		assignedSourceIs = (node, source) => {
			let value = source;
			while (true) {
				if (t.isAwaitExpression(value)) value = value.argument;
				else {
					const unwrapped = unwrapJavaScriptExpression(value).node;
					if (unwrapped === value) break;
					value = unwrapped;
				}
			}
			return value === node;
		};
		projectedPatternBindings = (pattern, state) => {
			const output = [];
			const visit = (current, path, partial) => {
				if (t.isIdentifier(current)) {
					const binding = resolveSemanticBindingState(state, current, current.name);
					if (binding !== undefined) output.push({
						bindingId: binding.bindingId,
						identifier: current,
						projectionPath: path,
						resolution: partial ? "partial" : "complete"
					});
					return;
				}
				if (t.isAssignmentPattern(current)) return visit(current.left, path, true);
				if (t.isRestElement(current)) return visit(current.argument, [...path, null], true);
				if (t.isObjectPattern(current)) {
					for (const property of current.properties) {
						if (t.isRestElement(property)) visit(property.argument, [...path, null], true);
						else visit(property.value, [...path, semanticStaticPropertyKey(property.key, property.computed)], partial || semanticStaticPropertyKey(property.key, property.computed) === null);
					}
				} else if (t.isArrayPattern(current)) {
					current.elements.forEach((element, index) => {
						if (element !== null) visit(element, [...path, index], partial);
					});
				}
			};
			visit(pattern, [], false);
			return output;
		};
		semanticProjectedBindingFacts = (bindings) => bindings.map(({ identifier: _identifier, ...fact }) => fact);
		scalarAssignedResultBinding = (bindings) => bindings.length === 1 && bindings[0]?.projectionPath.length === 0 ? bindings[0]?.bindingId ?? null : null;
		builtinDataEffectMethod = (callee, state, specifiers) => {
			const path = builtinDataEffectCallablePath(callee, state, specifiers);
			return path?.length === 1 ? path[0] ?? null : null;
		};
		builtinDataEffectCallablePath = (callee, state, specifiers) => {
			const expression = unwrapJavaScriptExpression(callee).node;
			if (expression !== callee) return builtinDataEffectCallablePath(expression, state, specifiers);
			if (t.isSequenceExpression(expression)) {
				const final = expression.expressions.at(-1);
				return final === undefined ? null : builtinDataEffectCallablePath(final, state, specifiers);
			}
			const required = semanticRequireOrigin(callee, state);
			if (required !== undefined) {
				const origin = builtinNamespaceOrigin(required.origin);
				return specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier) && !requiredModuleChanged(required.origin.specifier, required.origin.importedPath, callee, state, true) ? origin.importedPath : null;
			}
			if (t.isIdentifier(callee)) {
				const binding = resolveSemanticBindingState(state, callee, callee.name);
				const path = builtinBindingPath(binding, state, specifiers, callee, [], true);
				return path;
			}
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return null;
			if (!t.isIdentifier(callee.object)) {
				const method = semanticStaticPropertyKey(callee.property, callee.computed);
				const receiver = semanticBoundMemberPath(callee.object, state);
				if (method !== null && receiver !== undefined) {
					const provenance = evaluateSemanticProvenance(receiver.binding, state);
					if (provenance.status === "module") {
						const origin = builtinNamespaceOrigin({
							...provenance.origins[0],
							importedPath: [...provenance.origins[0].importedPath, ...receiver.path]
						});
						if (specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier)) return builtinBindingPath(receiver.binding, state, specifiers, callee, [...receiver.path, method], true) !== null ? [...origin.importedPath, method] : null;
					}
				}
				const source = semanticExpressionModuleOrigin(callee.object, state);
				if (method === null || source === undefined) return null;
				const origin = builtinNamespaceOrigin(source);
				return specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier) && !requiredModuleChanged(origin.specifier, [...source.importedPath, method], callee, state, true, callee.object) ? [...origin.importedPath, method] : null;
			}
			const binding = resolveSemanticBindingState(state, callee.object, callee.object.name);
			const method = semanticStaticPropertyKey(callee.property, callee.computed);
			if (method === null) return null;
			const resolvedPath = builtinBindingPath(binding, state, specifiers, callee, [method], true);
			if (resolvedPath !== null) return [...resolvedPath, method];
			const initializer = binding?.initializers[0];
			if (initializer === undefined || binding?.initializers.length !== 1 || !t.isMemberExpression(initializer.node) && !t.isOptionalMemberExpression(initializer.node)) {
				return null;
			}
			const provenance = evaluateSemanticProvenance(binding, state);
			if (provenance.status !== "module") return null;
			const origin = builtinNamespaceOrigin(provenance.origins[0]);
			const selected = [...origin.importedPath, method];
			return specifiers.some((specifier) => specifier.replace(/^node:/u, "") === origin.specifier) && builtinBindingPath(binding, state, specifiers, initializer.node, [method], true)?.length === 0 && !requiredModuleChanged(provenance.origins[0].specifier, selected, callee, state, true, initializer.node) ? [method] : null;
		};
		semanticBoundMemberPath = (node, state) => {
			const chain = semanticMemberChain(node);
			if (chain === undefined || !t.isIdentifier(chain.root)) return undefined;
			const binding = resolveSemanticBindingState(state, chain.root, chain.root.name);
			return binding === undefined ? undefined : {
				binding,
				path: chain.members
			};
		};
		builtinBindingPath = (binding, state, specifiers, capture, selectedPath = [], callableValue = false, visited = new Set(), memo = new Map(), provenanceCapture, savedObjectCapture) => {
			if (binding === undefined) return null;
			const key = JSON.stringify([
				binding.bindingId,
				selectedPath,
				callableValue,
				provenanceCapture?.start,
				provenanceCapture?.end,
				savedObjectCapture?.start,
				savedObjectCapture?.end
			]);
			let captured = memo.get(capture);
			if (captured?.has(key)) return captured.get(key) ?? null;
			if (visited.has(binding.bindingId)) return null;
			if (captured === undefined) {
				captured = new Map();
				memo.set(capture, captured);
			}
			const result = computeBuiltinBindingPath(binding, state, specifiers, capture, selectedPath, callableValue, visited, memo, provenanceCapture, savedObjectCapture);
			captured.set(key, result);
			return result;
		};
		computeBuiltinBindingPath = (binding, state, specifiers, capture, selectedPath = [], callableValue = false, visited, memo, provenanceCapture, savedObjectCapture) => {
			if (binding === undefined || visited.has(binding.bindingId)) return null;
			if (binding.memberWrites.some(({ path, node }) => affectsBuiltinPath(path, selectedPath) && !(semanticTopLevelEffectFollowsCapture(path.length === 0 && provenanceCapture !== undefined ? provenanceCapture : capture, node, state.parentsByNode) || savedObjectCapture !== undefined && path.length < selectedPath.length && semanticTopLevelEffectFollowsCapture(savedObjectCapture, node, state.parentsByNode))) || builtinEscapes(binding, state).some(({ path, node }) => affectsBuiltinPath(path, selectedPath) && (!callableValue || path.length < selectedPath.length) && !semanticTopLevelEffectFollowsCapture(capture, node, state.parentsByNode))) return null;
			const provenance = provenanceCapture === undefined ? evaluateSemanticProvenance(binding, state) : evaluateSemanticProvenanceAtRead(binding, provenanceCapture, state);
			if (provenance.status !== "module") return null;
			const { importedPath } = provenance.origins[0];
			const namespace = builtinNamespaceOrigin(provenance.origins[0]);
			if (!specifiers.some((item) => {
				const name = item.replace(/^node:/u, "");
				return name === namespace.specifier || namespace.specifier === "fs" && selectedPath[0] === "promises" && name === "fs/promises";
			})) return null;
			let resolvedPath = importedPath;
			for (const origin of binding.directOrigins) {
				const shared = semanticMutableBuiltinOrigin(origin, selectedPath);
				if (shared !== undefined && requiredModuleChanged(shared.specifier, shared.path, capture, state, callableValue)) return null;
			}
			const ancestors = new Set([...visited, binding.bindingId]);
			for (const initializer of binding.initializers) {
				const pending = [{
					node: initializer.node,
					path: [...initializer.projection.map(String), ...selectedPath],
					savedObjectCapture: selectedPath.length > 0 && (t.isMemberExpression(initializer.node) || t.isOptionalMemberExpression(initializer.node)) ? initializer.node : savedObjectCapture,
					capture: callableValue && selectedPath.length === 0 && initializer.projection.length > 0 ? initializer.node : capture
				}];
				while (pending.length > 0) {
					const current = pending.pop();
					const node = unwrapJavaScriptExpression(current.node).node;
					if (t.isIdentifier(node)) {
						const source = resolveSemanticBindingState(state, node, node.name);
						const sourcePath = builtinBindingPath(source, state, specifiers, current.capture, current.path, callableValue, ancestors, memo, node, current.savedObjectCapture);
						if (sourcePath === null) return null;
						resolvedPath = [...sourcePath, ...current.path].slice(0, sourcePath.length + current.path.length - selectedPath.length);
					} else if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
						const key = semanticStaticPropertyKey(node.property, node.computed);
						if (key === null) return null;
						pending.push({
							node: node.object,
							path: [key, ...current.path],
							savedObjectCapture: current.savedObjectCapture,
							capture: callableValue && selectedPath.length === 0 ? node : current.capture
						});
					} else if (t.isSequenceExpression(node)) {
						const final = node.expressions.at(-1);
						if (final === undefined) return null;
						pending.push({
							...current,
							node: final
						});
					} else if (t.isAssignmentExpression(node) && node.operator === "=") {
						pending.push({
							...current,
							node: node.right
						});
					} else if (t.isConditionalExpression(node)) {
						pending.push({
							...current,
							node: node.consequent
						}, {
							...current,
							node: node.alternate
						});
					} else if (t.isLogicalExpression(node)) {
						pending.push({
							...current,
							node: node.left
						}, {
							...current,
							node: node.right
						});
					} else {
						const required = semanticRequireOrigin(node, state);
						if (required !== undefined && requiredModuleChanged(required.origin.specifier, [...required.origin.importedPath, ...current.path], current.capture, state, callableValue, current.savedObjectCapture)) return null;
					}
				}
			}
			return binding.directOrigins.length > 0 && semanticBuiltinNamespacePath(importedPath) ? [] : builtinNamespaceOrigin({
				...provenance.origins[0],
				importedPath: resolvedPath
			}).importedPath;
		};
		builtinNamespaceOrigin = (origin) => {
			const specifier = origin.specifier.replace(/^node:/u, "");
			const importedPath = origin.resolutionMode !== "require" && origin.importedPath[0] === "default" ? origin.importedPath.slice(1) : origin.importedPath;
			return specifier === "fs" && importedPath[0] === "promises" ? {
				...origin,
				specifier: "fs/promises",
				importedPath: importedPath.slice(1)
			} : {
				...origin,
				specifier,
				importedPath
			};
		};
		affectsBuiltinPath = (path, selected) => path.length <= selected.length && path.every((key, index) => semanticPropertyPathKeyMatches(key, selected[index]));
		BUILTIN_RECEIVER_METHODS = {
			path: new Set([
				"resolve",
				"join",
				"dirname"
			]),
			"path/posix": new Set([
				"resolve",
				"join",
				"dirname"
			]),
			url: new Set(["fileURLToPath"]),
			fs: new Set([
				"readFile",
				"readFileSync",
				"writeFile",
				"writeFileSync",
				"close",
				"closeSync",
				"existsSync",
				...BUILTIN_RESOURCE_METHODS.fs
			]),
			"fs/promises": new Set([
				"readFile",
				"writeFile",
				...BUILTIN_RESOURCE_METHODS["fs/promises"]
			]),
			net: new Set(BUILTIN_RESOURCE_METHODS.net),
			tls: new Set(BUILTIN_RESOURCE_METHODS.tls),
			http: new Set(["request", "get"]),
			https: new Set(["request", "get"]),
			child_process: new Set([
				"spawn",
				"exec",
				"execFile",
				"fork"
			]),
			process: new Set([
				"cwd",
				"uptime",
				"hrtime",
				"nextTick"
			]),
			timers: new Set([
				"setTimeout",
				"setInterval",
				"setImmediate",
				"clearTimeout",
				"clearInterval",
				"clearImmediate"
			])
		};
		builtinEffectIndexes = new WeakMap();
		builtinEffectIndex = (state) => {
			let index = builtinEffectIndexes.get(state);
			if (index === undefined) {
				index = {
					writesByModule: new Map([...state.requiredModuleEffects].map(([name, effects]) => [name, effects.filter(({ kind }) => kind === "write")])),
					moduleEffects: new Map(),
					bindingEscapes: new Map(),
					receivers: new WeakMap()
				};
				builtinEffectIndexes.set(state, index);
			}
			return index;
		};
		builtinEscapes = (binding, state) => {
			const cache = builtinEffectIndex(state).bindingEscapes;
			let effects = cache.get(binding.bindingId);
			if (effects === undefined) {
				effects = binding.escapedPaths.filter(({ node }) => !originalBuiltinReceiver(node, state));
				cache.set(binding.bindingId, effects);
			}
			return effects;
		};
		builtinModuleEffects = (specifier, state) => {
			const cache = builtinEffectIndex(state).moduleEffects;
			let effects = cache.get(specifier);
			if (effects === undefined) {
				effects = (state.requiredModuleEffects.get(specifier) ?? []).filter(({ kind, node }) => kind === "write" || !originalBuiltinReceiver(node, state));
				if (specifier === "fs/promises") {
					const sharedFsEscapes = (state.requiredModuleEffects.get("fs") ?? []).filter(({ kind, path, node }) => kind === "escape" && (path.length === 0 || path[0] === "promises") && !originalBuiltinReceiver(node, state)).map((effect) => ({
						...effect,
						path: effect.path[0] === "promises" ? effect.path.slice(1) : effect.path
					}));
					effects = [...effects, ...sharedFsEscapes];
				}
				cache.set(specifier, effects);
			}
			return effects;
		};
		requiredModuleChanged = (specifier, selected, capture, state, callableValue = false, savedObjectCapture) => {
			const identity = semanticRequireExportsIdentity(specifier, selected);
			return builtinModuleEffects(identity.specifier, state).some(({ path, node, kind }) => !(savedObjectCapture !== undefined && path.length < identity.path.length && semanticTopLevelEffectFollowsCapture(savedObjectCapture, node, state.parentsByNode)) && affectsBuiltinPath(path, identity.path) && !semanticTopLevelEffectFollowsCapture(capture, node, state.parentsByNode) && (kind === "write" || !callableValue || path.length < identity.path.length));
		};
		originalBuiltinReceiver = (node, state) => {
			if (node === undefined) return false;
			const receivers = builtinEffectIndex(state).receivers;
			const previous = receivers.get(node);
			if (previous !== undefined) return previous;
			const result = computeOriginalBuiltinReceiver(node, state);
			receivers.set(node, result);
			return result;
		};
		computeOriginalBuiltinReceiver = (node, state) => {
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return false;
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return false;
			const receiver = t.isIdentifier(callee.object) ? resolveSemanticBindingState(state, callee.object, callee.object.name) : undefined;
			const provenance = receiver === undefined ? undefined : evaluateSemanticProvenance(receiver, state);
			const sourceOrigin = provenance?.status === "module" ? provenance.origins[0] : semanticExpressionModuleOrigin(callee.object, state) ?? semanticRequireOrigin(callee.object, state)?.origin ?? semanticGlobalProcessOrigin(callee.object, state);
			if (sourceOrigin === undefined) return false;
			const origin = builtinNamespaceOrigin(sourceOrigin);
			const posixReceiver = origin.specifier === "path" && origin.importedPath.length === 1 && origin.importedPath[0] === "posix";
			if (origin.importedPath.length !== 0 && !posixReceiver) return false;
			const method = semanticStaticPropertyKey(callee.property, callee.computed);
			const identity = semanticRequireExportsIdentity(origin.specifier, [...origin.importedPath, method ?? ""]);
			if (method === null || !BUILTIN_RECEIVER_METHODS[posixReceiver ? "path/posix" : origin.specifier]?.has(method) || receiver?.memberWrites.some(({ path, node: write }) => affectsBuiltinPath(path, [method]) && !semanticTopLevelEffectFollowsCapture(node, write, state.parentsByNode)) || (builtinEffectIndex(state).writesByModule.get(identity.specifier) ?? []).some(({ path, node: write }) => affectsBuiltinPath(path, identity.path) && !semanticTopLevelEffectFollowsCapture(node, write, state.parentsByNode))) return false;
			return !node.arguments.some((argument) => {
				if (!t.isIdentifier(argument)) return false;
				const passed = resolveSemanticBindingState(state, argument, argument.name);
				if (passed === undefined) return false;
				const passedOrigin = evaluateSemanticProvenance(passed, state);
				return passedOrigin.status === "module" && builtinNamespaceOrigin(passedOrigin.origins[0]).specifier === origin.specifier && builtinNamespaceOrigin(passedOrigin.origins[0]).importedPath.length === 0;
			});
		};
		semanticExpressionModuleOrigin = (expression, state, visited = new Set()) => {
			const node = unwrapJavaScriptExpression(expression).node;
			const required = semanticRequireOrigin(node, state);
			if (required !== undefined) return required.origin;
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(state, node, node.name);
				if (binding === undefined || visited.has(binding.bindingId)) return undefined;
				const provenance = evaluateSemanticProvenance(binding, state);
				return provenance.status === "module" ? provenance.origins[0] : undefined;
			}
			if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
				const base = semanticExpressionModuleOrigin(node.object, state, visited);
				const key = semanticStaticPropertyKey(node.property, node.computed);
				return base === undefined || key === null ? undefined : {
					...base,
					importedPath: [...base.importedPath, key]
				};
			}
			return undefined;
		};
		isSemanticProcessObject = (node, state, family, key) => {
			if (!t.isIdentifier(node)) return false;
			const binding = resolveSemanticBindingState(state, node, node.name);
			const selected = key === undefined || key === null ? [family] : [family, key];
			if (binding === undefined) return semanticGlobalProcessOrigin(node, state) !== undefined && !requiredModuleChanged("process", selected, node, state);
			return builtinBindingPath(binding, state, ["process", "node:process"], node, selected)?.length === 0;
		};
		outerDataEffectBinding = (node, context) => {
			return scalarAssignedResultBinding(assignedSemanticResultBindings(node, context.ancestors, context.state));
		};
		traverseDataEffects = (program, context, visit) => {
			const callableStack = createSemanticCallableIdStack(context.callableIds, context.callableStack);
			context.ancestors.length = 0;
			traverseJavaScriptValueAst(program, context.state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					visit(node, parent);
					context.ancestors.push(node);
				},
				exit: (node) => {
					context.ancestors.pop();
					callableStack.exit(node);
				}
			});
		};
		dataEffectArgumentBindingId = (node, state) => t.isIdentifier(node) ? resolveSemanticBindingState(state, node, node.name)?.bindingId ?? null : null;
		dataEffectLiteralString = (node) => {
			if (node === undefined) return null;
			const literal = readExactJavaScriptLiteral(node);
			return literal.found && typeof literal.value === "string" ? literal.value : null;
		};
		dataEffectMemberCallee = (node) => t.isMemberExpression(node.callee) || t.isOptionalMemberExpression(node.callee) ? node.callee : null;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticAsyncEffects.js
var EVENT_REGISTER_METHODS, EVENT_REMOVE_METHODS, EVENT_LISTENER_METHODS, EVENT_METHODS, TIMER_SCHEDULE_METHODS, TIMER_CANCEL_METHODS, collectJavaScriptSemanticAsyncEffects, collectEvent, eventKind, emitterIdentity, collectTimer, resolveTimers, timerMethod, admittedTimerMethod, timerDelay, timerId;
function init_javascriptSemanticAsyncEffects() {
	return (init_javascriptSemanticAsyncEffects = __esmMin((() => {
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticAmbientWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticDataEffectHelpers();
		EVENT_REGISTER_METHODS = [
			"on",
			"once",
			"addListener",
			"prependListener",
			"prependOnceListener"
		];
		EVENT_REMOVE_METHODS = [
			"off",
			"removeListener",
			"removeAllListeners"
		];
		EVENT_LISTENER_METHODS = [
			...EVENT_REGISTER_METHODS,
			"off",
			"removeListener"
		];
		EVENT_METHODS = [
			...EVENT_REGISTER_METHODS,
			...EVENT_REMOVE_METHODS,
			"emit"
		];
		TIMER_SCHEDULE_METHODS = [
			"setTimeout",
			"setInterval",
			"setImmediate"
		];
		TIMER_CANCEL_METHODS = [
			"clearTimeout",
			"clearInterval",
			"clearImmediate"
		];
		collectJavaScriptSemanticAsyncEffects = (program, state, callables) => {
			const events = [];
			const timers = [];
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(callableIds);
			const ancestors = [];
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
						const ownerCallableId = callableStack.callables.at(-1) ?? null;
						collectEvent(node, ownerCallableId, state, events);
						collectTimer({
							node,
							ownerCallableId,
							state,
							output: timers,
							ancestors
						});
					}
					ancestors.push(node);
				},
				exit: (node) => {
					ancestors.pop();
					callableStack.exit(node);
				}
			});
			return {
				eventOperations: events,
				timerOperations: resolveTimers(timers)
			};
		};
		collectEvent = (node, ownerCallableId, state, output) => {
			const member = dataEffectMemberCallee(node);
			if (member === null) return;
			const method = EVENT_METHODS.find((candidate) => candidate === semanticStaticPropertyName(member.property, member.computed));
			if (method === undefined) return;
			const kind = eventKind(method);
			const eventArgument = node.arguments[0];
			const listenerArgument = EVENT_LISTENER_METHODS.includes(method) ? node.arguments[1] : undefined;
			const emitter = emitterIdentity(member.object, state);
			const eventName = dataEffectLiteralString(eventArgument);
			output.push({
				eventId: `event:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
				kind,
				method,
				location: range$1(node),
				ownerCallableId,
				emitterKey: emitter.key,
				emitterBindingId: emitter.bindingId,
				eventName,
				listenerBindingId: dataEffectArgumentBindingId(listenerArgument, state),
				listenerLocation: t.isNode(listenerArgument) ? range$1(listenerArgument) : null,
				resolution: eventName === null ? "unresolved" : emitter.complete ? "complete" : "partial"
			});
		};
		eventKind = (method) => {
			if (EVENT_REGISTER_METHODS.some((candidate) => candidate === method)) return "register";
			if (EVENT_REMOVE_METHODS.some((candidate) => candidate === method)) return "remove";
			return "dispatch";
		};
		emitterIdentity = (node, state) => {
			if (t.isIdentifier(node)) {
				const binding = resolveSemanticBindingState(state, node, node.name);
				if (binding !== undefined) {
					const read = semanticBindingAtRead(binding, node, state.parentsByNode);
					const origins = [...read.binding.initializers, ...read.binding.referenceInitializers];
					const replaced = binding.definitions.some(({ kind }) => kind === "assignment");
					const origin = origins.length === 1 ? origins[0] : undefined;
					const complete = !replaced || read.status === "ordered" && read.hasDefiniteInitializer && origin !== undefined;
					return {
						key: !replaced ? `binding:${binding.bindingId}` : complete ? `binding:${binding.bindingId}:origin:${origin?.node.start ?? -1}:${origin?.node.end ?? -1}` : `expression:${node.start ?? -1}:${node.end ?? -1}`,
						bindingId: binding.bindingId,
						complete
					};
				}
				return {
					key: `global:${node.name}`,
					bindingId: null,
					complete: !semanticResolutionBlocked(state, node, node.name)
				};
			}
			if (t.isThisExpression(node)) {
				let owner = state.parentsByNode.get(node);
				while (owner !== undefined && !t.isClass(owner) && !(t.isFunction(owner) && !t.isArrowFunctionExpression(owner))) owner = state.parentsByNode.get(owner);
				return {
					key: `this:${owner?.start ?? -1}:${owner?.end ?? -1}`,
					bindingId: null,
					complete: false
				};
			}
			return {
				key: `expression:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
				bindingId: null,
				complete: false
			};
		};
		collectTimer = (input) => {
			const { node, ownerCallableId, state, output, ancestors } = input;
			const method = timerMethod(node.callee, state);
			if (method === null) return;
			const kind = TIMER_SCHEDULE_METHODS.some((candidate) => candidate === method) ? "schedule" : "cancel";
			const projectedResultBindings = assignedSemanticResultBindings(node, ancestors, state);
			const handle = kind === "cancel" && t.isIdentifier(node.arguments[0]) ? resolveSemanticBindingState(state, node.arguments[0], node.arguments[0].name) : undefined;
			const handleRead = handle === undefined || !t.isIdentifier(node.arguments[0]) ? null : (() => {
				const snapshot = semanticBindingAtRead(handle, node.arguments[0], state.parentsByNode);
				const stableClosureCapture = !handle.mutable && handle.initializers.length === 1 && handle.referenceInitializers.length === 0;
				const origins = [...snapshot.binding.initializers, ...snapshot.binding.referenceInitializers];
				return {
					origins: origins.map(({ node: origin }) => origin),
					complete: snapshot.status === "ordered" || stableClosureCapture
				};
			})();
			output.push({
				node,
				method,
				kind,
				ownerCallableId,
				handleBindingId: kind === "schedule" ? scalarAssignedResultBinding(projectedResultBindings) : dataEffectArgumentBindingId(node.arguments[0], state),
				projectedResultBindings: kind === "schedule" ? semanticProjectedBindingFacts(projectedResultBindings.filter(({ projectionPath }) => projectionPath.length > 0)) : [],
				handleRead
			});
		};
		resolveTimers = (candidates) => {
			const schedules = new Map(candidates.filter(({ kind }) => kind === "schedule").map((candidate) => [candidate.node, candidate]));
			return candidates.map((candidate) => {
				const linked = candidate.handleRead?.origins.flatMap((origin) => {
					const schedule = schedules.get(origin);
					return schedule === undefined ? [] : [schedule];
				}) ?? [];
				const incompleteOrigins = candidate.handleRead !== null && candidate.handleRead.origins.length !== linked.length;
				return {
					timerId: timerId(candidate),
					kind: candidate.kind,
					method: candidate.method,
					location: range$1(candidate.node),
					ownerCallableId: candidate.ownerCallableId,
					handleBindingId: candidate.handleBindingId,
					projectedResultBindings: candidate.projectedResultBindings,
					linkedTimerId: linked.length === 1 && linked[0] !== undefined ? timerId(linked[0]) : null,
					delayMilliseconds: timerDelay(candidate),
					resolution: candidate.kind === "schedule" ? "complete" : linked.length === 1 && candidate.handleRead?.complete && !incompleteOrigins && !linked[0]?.projectedResultBindings.some(({ bindingId }) => bindingId === candidate.handleBindingId) ? "complete" : linked.length > 0 ? "partial" : "unresolved"
				};
			});
		};
		timerMethod = (callee, state) => {
			if (t.isIdentifier(callee)) {
				const binding = resolveSemanticBindingState(state, callee, callee.name);
				if (binding === undefined) {
					const method = admittedTimerMethod(callee.name);
					if (method === null) return null;
					return semanticResolutionBlocked(state, callee, callee.name) || !isUnmodifiedGlobalReference(callee, state, callee.name) ? null : method;
				}
			}
			return admittedTimerMethod(builtinDataEffectMethod(callee, state, ["timers", "node:timers"]) ?? "");
		};
		admittedTimerMethod = (value) => [...TIMER_SCHEDULE_METHODS, ...TIMER_CANCEL_METHODS].find((candidate) => candidate === value) ?? null;
		timerDelay = (candidate) => {
			if (candidate.kind !== "schedule" || candidate.method === "setImmediate") return null;
			const delay = candidate.node.arguments[1];
			return t.isNumericLiteral(delay) && Number.isFinite(delay.value) ? delay.value : null;
		};
		timerId = (candidate) => `timer:${candidate.kind}:${String(candidate.node.start ?? -1)}:${String(candidate.node.end ?? -1)}`;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSourceCoordinates.js
var compareJavaScriptSourcePoints, javascriptSourceRangeContains, javascriptSourceRangeKey, sourcePointSchema, javascriptSourceRangeSchema;
function init_javascriptSourceCoordinates() {
	return (init_javascriptSourceCoordinates = __esmMin((() => {
		compareJavaScriptSourcePoints = (left, right) => left.line - right.line || left.column - right.column;
		javascriptSourceRangeContains = (outer, inner) => compareJavaScriptSourcePoints(outer.start, inner.start) <= 0 && compareJavaScriptSourcePoints(outer.end, inner.end) >= 0;
		javascriptSourceRangeKey = (range) => `${range.start.line}:${range.start.column}-${range.end.line}:${range.end.column}`;
		sourcePointSchema = z.strictObject({
			line: z.number().int().min(1),
			column: z.number().int().min(0)
		});
		javascriptSourceRangeSchema = z.strictObject({
			start: sourcePointSchema,
			end: sourcePointSchema
		}).superRefine((range, context) => {
			if (compareJavaScriptSourcePoints(range.end, range.start) < 0) context.addIssue({
				code: "custom",
				path: ["end"],
				message: "Source range end must not precede its start"
			});
		}).describe("One-based lines, zero-based UTF-16 columns; start inclusive, end exclusive.");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCallResolution.js
var resolveLocalCallables, resolveCallables, resolveIdentifier, resolveAlternatives, resolveBindingCallables, missingBindingInitializer, parameterBindings, parameterAcceptsArgument, uniqueCallableIds;
function init_javascriptSemanticCallResolution() {
	return (init_javascriptSemanticCallResolution = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_unicodeCodePointOrder();
		init_javascriptSemanticProjection();
		init_javascriptSemanticMutationInitializers();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptStaticAnalysisHelpers();
		resolveLocalCallables = (input) => resolveCallables(input.node, {
			state: input.state,
			callableById: input.callableById,
			seenInitializers: input.seenInitializers,
			seenBindings: new Set(),
			bindingCache: input.bindingCache
		});
		resolveCallables = (node, context) => {
			const unwrapped = unwrapJavaScriptExpression(node).node;
			if (unwrapped !== node) return resolveCallables(unwrapped, context);
			const direct = semanticCallableIdForNode(node);
			if (direct !== null && context.callableById.has(direct)) return {
				callableIds: [direct],
				complete: true,
				reason: "Direct local callable."
			};
			if (t.isIdentifier(node)) return resolveIdentifier(node, context);
			if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) return resolveAlternatives(t.isConditionalExpression(node) ? node.consequent : node.left, t.isConditionalExpression(node) ? node.alternate : node.right, context);
			return {
				callableIds: [],
				complete: false,
				reason: `Unsupported ${node.type} call target.`
			};
		};
		resolveIdentifier = (node, context) => {
			const cached = context.bindingCache.get(node);
			if (cached !== undefined) return cached;
			const binding = resolveSemanticBindingState(context.state, node, node.name);
			if (binding === undefined) return {
				callableIds: [],
				complete: false,
				reason: `Unresolved call target ${node.name}.`
			};
			const read = semanticBindingAtRead(binding, node, context.state.parentsByNode);
			const selectsAll = read.binding === binding;
			if (selectsAll && context.seenBindings.has(binding)) return {
				callableIds: [],
				complete: false,
				cycleDependent: true,
				reason: `Call target initializer cycle at ${binding.name}.`
			};
			const candidates = resolveBindingCallables(read.binding, node, selectsAll ? {
				...context,
				seenBindings: new Set(context.seenBindings).add(binding)
			} : context);
			const covered = read.hasDefiniteInitializer;
			const resolution = candidates.complete && !covered ? {
				...candidates,
				complete: false,
				reason: `Call target ${binding.name} may retain an incoming value or an unordered assignment.`
			} : candidates;
			if (!resolution.cycleDependent) context.bindingCache.set(node, resolution);
			return resolution;
		};
		resolveAlternatives = (left, right, context) => {
			const candidates = [left, right].map((candidate) => resolveCallables(candidate, context));
			return {
				callableIds: uniqueCallableIds(candidates.flatMap(({ callableIds }) => callableIds)),
				complete: candidates.every(({ complete }) => complete),
				reason: "Conditional or logical call target has multiple candidates.",
				...candidates.some((candidate) => candidate.cycleDependent) ? { cycleDependent: true } : {}
			};
		};
		resolveBindingCallables = (binding, site, context) => {
			if (binding.initializers.length === 0) return missingBindingInitializer(binding);
			const candidates = binding.initializers.map((initializer) => {
				if (context.seenInitializers.has(initializer)) return {
					callableIds: [],
					complete: false,
					cycleDependent: true,
					reason: `Call target initializer cycle at ${binding.name}.`
				};
				return initializer.projection.length === 0 ? resolveCallables(initializer.node, {
					...context,
					seenInitializers: new Set([...context.seenInitializers, initializer])
				}) : {
					callableIds: [],
					complete: false,
					reason: `Projected call target ${binding.name} is unresolved.`
				};
			});
			const callableIds = uniqueCallableIds(candidates.flatMap((candidate) => candidate.callableIds));
			const complete = !binding.referenceInitializers.some((initializer) => initializer.assignment && semanticEffectTiming(site, initializer.node, context.state) !== "after") && candidates.every(({ complete }) => complete);
			const resolution = {
				callableIds,
				complete,
				reason: callableIds.length === 1 && complete ? "Unique local callable target." : `Call target ${binding.name} has ambiguous or unsupported assignments.`,
				...candidates.some((candidate) => candidate.cycleDependent) ? { cycleDependent: true } : {}
			};
			return resolution;
		};
		missingBindingInitializer = (binding) => ({
			callableIds: [],
			complete: false,
			reason: binding.kind === "import" ? `Call target ${binding.name} is imported from outside this source.` : `Call target ${binding.name} has no local initializer.`
		});
		parameterBindings = (callable, index, state) => {
			if (callable.bodyScopeId === null) return [];
			const scope = state.scopesById.get(callable.bodyScopeId);
			if (scope === undefined) return [];
			return [...scope.bindings.values()].filter((binding) => binding.kind === "parameter" && binding.definitions.some(({ kind, location }) => kind === "parameter" && parameterAcceptsArgument(callable, location, index, state))).sort((left, right) => compareUnicodeCodePoints(left.bindingId, right.bindingId));
		};
		parameterAcceptsArgument = (callable, location, argumentIndex, state) => {
			const node = state.callableNodesById.get(callable.callableId);
			if (!t.isFunction(node)) return false;
			const parameters = runtimeFunctionParameters(node);
			const parameterIndex = parameters.findIndex((parameter) => javascriptSourceRangeContains(range$1(parameter), location));
			if (parameterIndex === argumentIndex) return true;
			return parameterIndex >= 0 && parameterIndex < argumentIndex && t.isRestElement(parameters[parameterIndex]);
		};
		uniqueCallableIds = (values) => [...new Set(values)].sort(compareUnicodeCodePoints);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticCalls.js
var collectJavaScriptSemanticCalls, callResultIsUsed, collectCallSite, collectCallResultFlow, retainedArguments, directLiteral, collectArgumentFlows, cachedParameterBindings, collectReturnFlows, collectCapture, collectDynamicProperty, collectDynamicScope, addFrontier, bindingIsWithinCallable, enclosingFunction, semanticCallSiteId;
function init_javascriptSemanticCalls() {
	return (init_javascriptSemanticCalls = __esmMin((() => {
		init_javascriptSemanticProjection();
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticCallResolution();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticCallableResults();
		init_javascriptSemanticDataEffectHelpers();
		init_javascriptSemanticPrimitives();
		collectJavaScriptSemanticCalls = (program, state, callables) => {
			const output = {
				callSites: [],
				argumentFlows: [],
				callReturnFlows: [],
				callResultFlows: [],
				closureCaptures: [],
				frontiers: []
			};
			const callableById = new Map(callables.map((callable) => [callable.callableId, callable]));
			const context = {
				state,
				callableById,
				output,
				bindingResolutionCache: new WeakMap(),
				parameterBindingCache: new Map(),
				ancestors: []
			};
			const callableStack = createSemanticCallableStack((callableId) => callableById.get(callableId));
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					const owner = enclosingFunction(callableStack.callables);
					collectCapture(node, parent, owner, context);
					collectDynamicProperty(node, owner, state, output);
					collectDynamicScope(node, owner, state, output);
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) collectCallSite(node, parent, owner, context);
					context.ancestors.push(node);
				},
				exit: (node) => {
					context.ancestors.pop();
					callableStack.exit(node);
				}
			});
			return {
				callSites: output.callSites,
				argumentFlows: output.argumentFlows,
				callReturnFlows: output.callReturnFlows,
				callResultFlows: output.callResultFlows,
				closureCaptures: output.closureCaptures,
				frontiers: output.frontiers
			};
		};
		callResultIsUsed = (call, parent, ancestors) => {
			let current = parent;
			let child = call;
			let index = ancestors.length - 1;
			while (current !== null && javaScriptExpressionWrapperTarget(current) !== undefined) {
				child = current;
				index -= 1;
				current = index >= 0 ? ancestors[index] ?? null : null;
			}
			if (t.isExpressionStatement(current)) return false;
			return !(t.isForStatement(current) && (current.init === child || current.update === child));
		};
		collectCallSite = (node, parent, owner, context) => {
			const { state, callableById, output } = context;
			const resolution = resolveLocalCallables({
				node: node.callee,
				state,
				callableById,
				seenInitializers: new Set(),
				bindingCache: context.bindingResolutionCache
			});
			const callSiteId = semanticCallSiteId(node);
			const argumentsValue = retainedArguments(node.arguments, state);
			const site = {
				callSiteId,
				kind: t.isNewExpression(node) ? "construct" : "call",
				callerCallableId: owner?.callableId ?? null,
				location: range$1(node),
				calleeLocation: range$1(node.callee),
				resultUsed: callResultIsUsed(node, parent, context.ancestors),
				resolution: resolution.callableIds.length === 1 && resolution.complete ? "exact" : resolution.callableIds.length > 0 ? "ambiguous" : "unresolved",
				calleeCallableIds: resolution.callableIds,
				arguments: argumentsValue
			};
			output.callSites.push(site);
			collectCallResultFlow(site, node, context);
			if (site.resolution !== "exact") addFrontier({
				kind: "dynamic-call",
				callableId: owner?.callableId ?? null,
				location: range$1(node.callee),
				reason: resolution.reason
			}, state, output);
			collectArgumentFlows(site, node, context);
			if (site.kind === "call") collectReturnFlows(site, callableById, state, output);
		};
		collectCallResultFlow = (site, node, context) => {
			for (const assigned of assignedSemanticResultBindings(node, context.ancestors, context.state).filter(({ projectionPath }) => projectionPath.length === 0)) {
				const binding = context.state.bindingsById.get(assigned.bindingId);
				if (binding === undefined) continue;
				const identifierRange = range$1(assigned.identifier);
				const definition = binding.definitions.find(({ location }) => location.start.line === identifierRange.start.line && location.start.column === identifierRange.start.column && location.end.line === identifierRange.end.line && location.end.column === identifierRange.end.column);
				if (definition === undefined) continue;
				context.output.callResultFlows.push({
					callSiteId: site.callSiteId,
					bindingId: binding.bindingId,
					definitionLocation: definition.location
				});
			}
		};
		retainedArguments = (nodes, state) => {
			const retained = [];
			for (const [index, node] of nodes.entries()) {
				if (node === null) continue;
				const valueNode = t.isExpression(node) && !t.isSpreadElement(node) ? unwrapJavaScriptExpression(node).node : null;
				retained.push({
					index,
					location: range$1(node),
					valueExpressionLocation: valueNode === null ? null : range$1(valueNode),
					spread: t.isSpreadElement(node),
					...valueNode === null ? {} : directLiteral(valueNode, state)
				});
			}
			return retained;
		};
		directLiteral = (node, state) => {
			const literal = readExactJavaScriptLiteral(node);
			if (!literal.found) return {};
			const parsed = semanticPrimitiveSet([literal.value]);
			if (parsed.status === "literal") return { literal: parsed.value };
			if (parsed.status === "unknown" && parsed.resourceLimit === "primitive-bytes") {
				state.valueResourceLimits.add(parsed.resourceLimit);
				return { literalResourceLimit: parsed.resourceLimit };
			}
			return {};
		};
		collectArgumentFlows = (site, node, context) => {
			const { callableById, output } = context;
			const retainedIndexes = new Set(site.arguments.map(({ index }) => index));
			let positionIsExact = true;
			for (const [index, argument] of node.arguments.entries()) {
				if (t.isSpreadElement(argument)) {
					positionIsExact = false;
					continue;
				}
				if (!positionIsExact || !retainedIndexes.has(index) || !t.isExpression(argument)) continue;
				for (const callableId of site.calleeCallableIds) {
					const callable = callableById.get(callableId);
					if (callable === undefined) continue;
					for (const parameter of cachedParameterBindings(callable, index, context)) {
						const definition = parameter.definitions.find(({ kind }) => kind === "parameter");
						if (definition === undefined) continue;
						output.argumentFlows.push({
							callSiteId: site.callSiteId,
							argumentIndex: index,
							argumentLocation: range$1(argument),
							callableId,
							parameterBindingId: parameter.bindingId,
							parameterLocation: definition.location
						});
					}
				}
			}
		};
		cachedParameterBindings = (callable, index, context) => {
			const key = `${callable.callableId}:${String(index)}`;
			const cached = context.parameterBindingCache.get(key);
			if (cached !== undefined) return cached;
			const bindings = parameterBindings(callable, index, context.state);
			context.parameterBindingCache.set(key, bindings);
			return bindings;
		};
		collectReturnFlows = (site, callableById, state, output) => {
			for (const callableId of site.calleeCallableIds) {
				const callable = callableById.get(callableId);
				if (callable === undefined) continue;
				const source = state.callableNodesById.get(callableId);
				const kind = source === undefined ? "value" : semanticCallableResultKind(source);
				if (kind !== "value") {
					addFrontier({
						kind: "dynamic-call",
						callableId: site.callerCallableId,
						location: site.location,
						reason: `Direct invocation produces ${kind}; body results require separate consumption.`
					}, state, output);
					continue;
				}
				for (const returnSite of callable.returnSites) {
					output.callReturnFlows.push({
						callSiteId: site.callSiteId,
						callableId,
						returnSiteId: returnSite.returnSiteId,
						returnLocation: returnSite.location
					});
				}
			}
		};
		collectCapture = (node, parent, owner, context) => {
			const { state, output } = context;
			if (!t.isIdentifier(node) || parent === null || owner === undefined || owner.bodyScopeId === null) return;
			if (semanticIdentifierRole(node, parent, () => context.ancestors) === null) return;
			const binding = resolveSemanticBindingState(state, node, node.name);
			if (binding === undefined || bindingIsWithinCallable(binding, owner.bodyScopeId, state)) return;
			output.closureCaptures.push({
				callableId: owner.callableId,
				bindingId: binding.bindingId,
				referenceLocation: range$1(node)
			});
		};
		collectDynamicProperty = (node, owner, state, output) => {
			if ((t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) && semanticStaticPropertyKey(node.property, node.computed) === null) addFrontier({
				kind: "dynamic-property",
				callableId: owner?.callableId ?? null,
				location: range$1(node.property),
				reason: "Computed member property is not a static string or number."
			}, state, output);
			else if ((t.isObjectProperty(node) || t.isObjectMethod(node)) && node.computed && semanticStaticPropertyKey(node.key, true) === null) addFrontier({
				kind: "dynamic-property",
				callableId: owner?.callableId ?? null,
				location: range$1(node.key),
				reason: "Computed object property is not a static string or number."
			}, state, output);
		};
		collectDynamicScope = (node, owner, state, output) => {
			const reason = t.isWithStatement(node) ? "`with` introduces a runtime binding environment; names inside are not statically resolvable." : state.opaqueEffects.sites.has(node) ? "`eval` can change bindings and reachable objects at runtime; its effects are not statically resolvable." : null;
			if (reason === null) return;
			addFrontier({
				kind: "dynamic-scope",
				callableId: owner?.callableId ?? null,
				location: range$1(node),
				reason
			}, state, output);
		};
		addFrontier = (frontier, state, output) => {
			output.frontiers.push(frontier);
		};
		bindingIsWithinCallable = (binding, bodyScopeId, state) => {
			let scope = state.scopesById.get(binding.scopeId);
			while (scope !== undefined) {
				if (scope.scopeId === bodyScopeId) return true;
				scope = scope.parentScopeId === null ? undefined : state.scopesById.get(scope.parentScopeId);
			}
			return false;
		};
		enclosingFunction = (stack) => stack.findLast(({ kind }) => kind !== "class");
		semanticCallSiteId = (node) => [
			"call",
			t.isNewExpression(node) ? "construct" : "call",
			String(node.start ?? -1),
			String(node.end ?? -1)
		].join(":");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticExpressionShapes.js
var commonJsWrapperParameterNames, createSemanticExpressionShapeResolver, optionsAfterOptionalArgv;
function init_javascriptSemanticExpressionShapes() {
	return (init_javascriptSemanticExpressionShapes = __esmMin((() => {
		init_javascriptSemanticOpaqueEffects();
		init_javascriptAstValues();
		init_javascriptModuleDeclaration();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptSourceParser();
		commonJsWrapperParameterNames = new Set([
			"exports",
			"require",
			"module",
			"__filename",
			"__dirname"
		]);
		createSemanticExpressionShapeResolver = (state) => {
			let blocked;
			const namedProofBlocked = () => {
				if (blocked !== undefined) return blocked;
				blocked = false;
				traverseJavaScriptAst(state.program, { enter(node) {
					blocked ||= isErasedJavaScriptDeclaration(node) || isUnmodeledJavaScriptRuntimeScope(node);
				} });
				return blocked;
			};
			const shape = (input) => {
				const seen = new Set();
				let node = input;
				let depth = 0;
				while (true) {
					const unwrapped = unwrapJavaScriptExpression(node);
					node = unwrapped.node;
					depth += unwrapped.depth;
					if (depth > 256) {
						state.valueResourceLimits.add("expression-depth");
						return "unknown";
					}
					if (seen.has(node)) return "unknown";
					seen.add(node);
					if (t.isArrayExpression(node)) return "array";
					if (!t.isIdentifier(node)) return "unknown";
					const binding = resolveSemanticBindingState(state, node, node.name);
					if (binding === undefined || binding.referenceInitializers.length > 0) return "unknown";
					if (state.scopesById.get(binding.scopeId)?.kind === "program") {
						const context = javaScriptRuntimeContext(state.program);
						if (context === "unknown" || context === "commonjs" && commonJsWrapperParameterNames.has(binding.name)) return "unknown";
					}
					if (namedProofBlocked() || semanticOpaqueBindingReadMayHaveChanged(binding, node, state)) return "unknown";
					const initializer = semanticStableInitializer(binding, state);
					if (initializer === undefined || initializer.projection.length > 0) return "unknown";
					const read = semanticBindingAtRead(binding, node, state.parentsByNode);
					if (read.status !== "ordered" || !read.hasDefiniteInitializer) return "unknown";
					node = initializer.node;
					depth++;
				}
			};
			return {
				isArray: (node) => shape(node) === "array",
				isNullish: (input) => {
					const { node } = unwrapJavaScriptExpression(input);
					return isNullishJavaScriptSyntax(node) || isUnshadowedGlobal(node, state, "undefined") && !namedProofBlocked() && !semanticOpaqueNameMayHaveChanged(node, state);
				}
			};
		};
		optionsAfterOptionalArgv = (args, shapes) => {
			const [first, second, third] = args;
			if (t.isSpreadElement(first)) return first;
			if (second === undefined) return undefined;
			const options = shapes.isArray(second) || shapes.isNullish(second) ? third : second;
			return options === undefined ? undefined : unwrapJavaScriptExpression(options).node;
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticChildProcesses.js
var CHILD_PROCESS_METHODS, CHILD_LISTENER_METHODS, collectJavaScriptSemanticChildProcesses, collectSpawns, immutableSpawn, collectInteractions, childInteraction, killSignalName, classifyInteraction, childProcessMethod, resolveChildCandidates, spawnArguments, environmentSupplied, stdioMode, forkRejectsStdioArray, unsetStdioMode, objectBinding, spawnId;
function init_javascriptSemanticChildProcesses() {
	return (init_javascriptSemanticChildProcesses = __esmMin((() => {
		init_javascriptSemanticCallableStack();
		init_javascriptSemanticExpressionShapes();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticDataEffectHelpers();
		CHILD_PROCESS_METHODS = [
			"spawn",
			"exec",
			"execFile",
			"fork"
		];
		CHILD_LISTENER_METHODS = [
			"on",
			"once",
			"addListener"
		];
		collectJavaScriptSemanticChildProcesses = (program, state, callables) => {
			const context = createSemanticExpressionShapeResolver(state);
			const candidates = collectSpawns(program, state, callables).filter((candidate) => !forkRejectsStdioArray(candidate, context));
			const childProcessSpawns = candidates.map((candidate) => immutableSpawn(candidate, context));
			return {
				childProcessSpawns,
				childProcessInteractions: collectInteractions(program, state, callables, candidates)
			};
		};
		collectSpawns = (program, state, callables) => {
			const output = [];
			const admittedCallables = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(admittedCallables);
			const ancestors = [];
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
						const method = childProcessMethod(node.callee, state);
						if (method !== null) {
							const projectedResultBindings = assignedSemanticResultBindings(node, ancestors, state);
							output.push({
								node,
								method,
								ownerCallableId: callableStack.callables.at(-1) ?? null,
								resultBindingId: scalarAssignedResultBinding(projectedResultBindings),
								projectedResultBindings: semanticProjectedBindingFacts(projectedResultBindings.filter(({ projectionPath }) => projectionPath.length > 0))
							});
						}
					}
					ancestors.push(node);
				},
				exit: (node) => {
					ancestors.pop();
					callableStack.exit(node);
				}
			});
			return output;
		};
		immutableSpawn = (candidate, context) => {
			const { options, argvCount } = spawnArguments(candidate, context);
			const command = dataEffectLiteralString(candidate.node.arguments[0]);
			return {
				processId: spawnId(candidate),
				method: candidate.method,
				location: range$1(candidate.node),
				ownerCallableId: candidate.ownerCallableId,
				resultBindingId: candidate.resultBindingId,
				projectedResultBindings: candidate.projectedResultBindings,
				command,
				argvCount,
				environmentSupplied: environmentSupplied(options, context),
				stdioMode: stdioMode(options, candidate.method, context),
				resolution: command === null ? "partial" : "complete"
			};
		};
		collectInteractions = (program, state, callables, spawns) => {
			const output = [];
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(callableIds);
			const spawnByNode = new WeakMap();
			const spawnsByBinding = new Map();
			for (const spawn of spawns) {
				spawnByNode.set(spawn.node, spawn);
				const ids = [...spawn.resultBindingId === null ? [] : [spawn.resultBindingId], ...spawn.projectedResultBindings.map(({ bindingId }) => bindingId)];
				for (const id of ids) {
					const existing = spawnsByBinding.get(id) ?? [];
					existing.push(spawn);
					spawnsByBinding.set(id, existing);
				}
			}
			const context = {
				state,
				spawnByNode,
				spawnsByBinding
			};
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
					const interaction = childInteraction(node, callableStack.callables.at(-1) ?? null, context);
					if (interaction === null) return;
					output.push(interaction);
				},
				exit: (node) => callableStack.exit(node)
			});
			return output;
		};
		childInteraction = (node, ownerCallableId, context) => {
			const { state } = context;
			const member = dataEffectMemberCallee(node);
			if (member === null) return null;
			const method = semanticStaticPropertyName(member.property, member.computed);
			const classification = classifyInteraction(method, node.arguments[0]);
			if (classification === null) return null;
			const binding = objectBinding(member.object, state);
			const { candidates: linked, complete } = resolveChildCandidates(member.object, context);
			if (linked.length === 0) return null;
			const { kind, interactionMethod, eventName } = classification;
			const listener = node.arguments[1];
			return {
				interactionId: `child:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
				kind,
				method: interactionMethod,
				location: range$1(node),
				ownerCallableId,
				processBindingId: binding?.bindingId ?? null,
				linkedProcessIds: linked.map((candidate) => spawnId(candidate)).sort(compareUnicodeCodePoints),
				eventName: kind === "listener" ? eventName : null,
				signalName: kind === "signal" ? killSignalName(node.arguments, state) : null,
				listenerLocation: kind === "listener" && t.isNode(listener) ? range$1(listener) : null,
				resolution: complete ? "complete" : "partial"
			};
		};
		killSignalName = (args, state) => {
			const [signal] = args;
			if (signal === undefined) return "SIGTERM";
			const expression = unwrapJavaScriptExpression(signal).node;
			if (t.isUnaryExpression(expression, { operator: "void" }) || isUnshadowedGlobal(expression, state, "undefined")) return "SIGTERM";
			return dataEffectLiteralString(signal);
		};
		classifyInteraction = (method, argument) => {
			if (method === "kill") return {
				kind: "signal",
				interactionMethod: "kill",
				eventName: null
			};
			const listenerMethod = CHILD_LISTENER_METHODS.find((candidate) => candidate === method);
			const eventName = dataEffectLiteralString(argument);
			return listenerMethod !== undefined && (eventName === "exit" || eventName === "error") ? {
				kind: "listener",
				interactionMethod: listenerMethod,
				eventName
			} : null;
		};
		childProcessMethod = (callee, state) => {
			const method = builtinDataEffectMethod(callee, state, ["child_process", "node:child_process"]);
			return CHILD_PROCESS_METHODS.find((candidate) => candidate === method) ?? null;
		};
		resolveChildCandidates = (node, context) => {
			const { state, spawnByNode, spawnsByBinding } = context;
			const candidates = new Set();
			const fallback = new Set();
			const pending = [node];
			const visited = new Set();
			let complete = true;
			while (pending.length > 0) {
				const current = unwrapJavaScriptExpression(pending.pop()).node;
				if (visited.has(current)) {
					complete = false;
					continue;
				}
				visited.add(current);
				if (t.isAwaitExpression(current)) {
					pending.push(current.argument);
					continue;
				}
				const direct = spawnByNode.get(current);
				if (direct !== undefined) {
					candidates.add(direct);
					continue;
				}
				const binding = t.isIdentifier(current) ? resolveSemanticBindingState(state, current, current.name) : undefined;
				if (binding === undefined) {
					complete = false;
					continue;
				}
				for (const candidate of spawnsByBinding.get(binding.bindingId) ?? []) fallback.add(candidate);
				const snapshot = semanticBindingAtRead(binding, current, state.parentsByNode);
				const selected = snapshot.binding;
				const initializers = [...selected.initializers, ...selected.referenceInitializers];
				if (initializers.length !== 1 || selected.referenceInitializers.length > 0) complete = false;
				const stable = semanticStableInitializer(binding, state);
				for (const initializer of initializers) {
					if (state.conditionallySkippedExpressions.has(initializer.node)) complete = false;
					if (initializer.projection.length > 0) {
						complete = false;
						continue;
					}
					if (!(stable === initializer && !binding.declarationKinds.has("var")) && snapshot.status !== "ordered") complete = false;
					pending.push(initializer.node);
				}
			}
			if (!complete) for (const candidate of fallback) candidates.add(candidate);
			return {
				candidates: [...candidates],
				complete: complete && candidates.size === 1
			};
		};
		spawnArguments = (candidate, context) => {
			const args = candidate.node.arguments;
			if (t.isSpreadElement(args[0])) return {
				options: args[0],
				argvCount: null
			};
			const second = args[1] && unwrapJavaScriptExpression(args[1]).node;
			const argv = candidate.method !== "exec" && t.isArrayExpression(second) ? second : undefined;
			const options = candidate.method === "exec" ? second : optionsAfterOptionalArgv(args, context);
			return {
				options,
				argvCount: argv !== undefined && !argv.elements.some((element) => t.isSpreadElement(element)) ? argv.elements.length : null
			};
		};
		environmentSupplied = (options, context) => {
			const lookup = staticObjectProperty(options, "env", context.isNullish);
			if (lookup.status !== "explicit") return false;
			const value = unwrapJavaScriptExpression(lookup.value).node;
			if (context.isNullish(value)) return false;
			return staticJavaScriptTruthiness(value) !== false;
		};
		stdioMode = (options, method, context) => {
			if (method === "exec" || method === "execFile") return "default";
			if (options === undefined) return "default";
			const expression = unwrapJavaScriptExpression(options).node;
			if (context.isNullish(expression)) return "default";
			const lookup = staticObjectProperty(expression, "stdio", context.isNullish);
			if (lookup.status === "missing") return unsetStdioMode(expression, method, context);
			if (lookup.status !== "explicit") return "dynamic";
			const value = unwrapJavaScriptExpression(lookup.value).node;
			if (context.isNullish(value)) return unsetStdioMode(expression, method, context);
			if (t.isStringLiteral(value)) return value.value;
			if (t.isArrayExpression(value)) return "array";
			if (method === "fork" && staticJavaScriptTruthiness(value) !== undefined) return unsetStdioMode(expression, method, context);
			return "dynamic";
		};
		forkRejectsStdioArray = (candidate, context) => {
			if (candidate.method !== "fork") return false;
			const { options } = spawnArguments(candidate, context);
			if (options === undefined) return false;
			const expression = unwrapJavaScriptExpression(options).node;
			if (context.isNullish(expression)) return false;
			const lookup = staticObjectProperty(expression, "stdio", context.isNullish);
			if (lookup.status !== "explicit") return false;
			const value = unwrapJavaScriptExpression(lookup.value).node;
			if (!t.isArrayExpression(value)) return false;
			const literals = value.elements.map((element) => element === null || t.isSpreadElement(element) ? undefined : readExactJavaScriptLiteral(element));
			if (literals.some((literal) => literal === undefined || !literal.found)) return false;
			return !literals.some((literal) => literal !== undefined && literal.found && literal.value === "ipc");
		};
		unsetStdioMode = (options, method, context) => {
			if (method !== "fork") return "default";
			const silent = staticObjectProperty(options, "silent", context.isNullish);
			if (silent.status === "missing") return "default";
			if (silent.status !== "explicit") return "dynamic";
			const value = unwrapJavaScriptExpression(silent.value).node;
			if (context.isNullish(value)) return "default";
			const truthy = staticJavaScriptTruthiness(value);
			if (truthy === undefined) return "dynamic";
			return truthy ? "pipe" : "default";
		};
		objectBinding = (node, state) => t.isIdentifier(node) ? resolveSemanticBindingState(state, node, node.name) : undefined;
		spawnId = (candidate) => `child:spawn:${String(candidate.node.start ?? -1)}:${String(candidate.node.end ?? -1)}`;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticFingerprints.js
/** Build bounded rename- and formatting-resistant components per callable, yielding between callables. */
function* collectJavaScriptSemanticFingerprintsSteps(input) {
	const { state, callables, calls, promises, events, timers, childProcessSpawns, childProcessInteractions, requestOperations, resourceOperations, parserPartial } = input;
	const callSitesByCaller = groupByOwner(calls.callSites, ({ callerCallableId }) => callerCallableId);
	const captureCountByCallable = countByOwner(calls.closureCaptures, ({ callableId }) => callableId);
	const promiseEffectsByOwner = groupByOwner(promises, ownerId);
	const eventEffectsByOwner = groupByOwner(events, ownerId);
	const timerEffectsByOwner = groupByOwner(timers, ownerId);
	const childProcessEffectsByOwner = groupByOwner([...childProcessSpawns, ...childProcessInteractions], ownerId);
	const networkEffectsByOwner = groupByOwner(requestOperations, ownerId);
	const resourceEffectsByOwner = groupByOwner(resourceOperations, ownerId);
	const fingerprints = [];
	for (const callable of callables) {
		if (callable.kind === "class") continue;
		const node = state.callableNodesById.get(callable.callableId);
		if (node === undefined) continue;
		yield;
		const syntax = yield* fingerprintSyntaxSteps(node);
		const promiseEffects = promiseEffectsByOwner.get(callable.callableId) ?? [];
		const eventEffects = eventEffectsByOwner.get(callable.callableId) ?? [];
		const timerEffects = timerEffectsByOwner.get(callable.callableId) ?? [];
		const childProcessEffects = childProcessEffectsByOwner.get(callable.callableId) ?? [];
		const networkEffects = networkEffectsByOwner.get(callable.callableId) ?? [];
		const resourceEffects = resourceEffectsByOwner.get(callable.callableId) ?? [];
		fingerprints.push({
			callableId: callable.callableId,
			status: parserPartial || callable.returnCoverage.status !== "complete" ? "partial" : "complete",
			components: {
				parameterArity: callableParameterArity(node),
				normalizedAstSha256: digest(syntax.normalizedTokens),
				controlFlowSha256: digest(syntax.controlFlowTokens),
				relationShapeSha256: digest(relationShape(callable, callSitesByCaller.get(callable.callableId) ?? [], captureCountByCallable.get(callable.callableId) ?? 0, promiseEffects)),
				literalSetSha256: digest([...new Set(syntax.literals)].sort(compareUnicodeCodePoints)),
				effects: [
					...isAsyncCallable(node) ? ["async"] : [],
					...childProcessEffects.length > 0 ? ["child-process"] : [],
					...eventEffects.length > 0 ? ["event"] : [],
					...networkEffects.length > 0 ? ["network"] : [],
					...promiseEffects.length > 0 ? ["promise"] : [],
					...resourceEffects.length > 0 ? ["resource"] : [],
					...timerEffects.length > 0 ? ["timer"] : []
				]
			},
			limitations: ["The fingerprint is a static candidate and does not prove behavioral equivalence.", ...parserPartial ? ["Incomplete semantic recovery makes this fingerprint partial."] : []]
		});
	}
	return fingerprints;
}
function* fingerprintSyntaxSteps(root) {
	const normalizedTokens = [];
	const controlFlowTokens = [];
	const literals = [];
	yield* traverseJavaScriptAstSteps(root, {
		skip: (node) => semanticCallableIdForNode(node) !== null,
		enter: (node, parent) => {
			normalizedTokens.push(normalizedNodeToken(node, parent));
			const control = controlFlowToken(node);
			if (control !== null) controlFlowTokens.push(control);
			const literal = semanticLiteral(node);
			if (literal !== null) literals.push(literal);
		}
	});
	return {
		normalizedTokens,
		controlFlowTokens,
		literals
	};
}
var ownerId, groupByOwner, countByOwner, normalizedNodeToken, primitiveAttribute, propertyIdentity, controlFlowToken, semanticLiteral, relationShape, callableParameterArity, isAsyncCallable, digest;
function init_javascriptSemanticFingerprints() {
	return (init_javascriptSemanticFingerprints = __esmMin((() => {
		init_javascriptAstValues();
		init_unicodeCodePointOrder();
		init_javascriptSemanticProjection();
		init_javascriptSemanticTraversal();
		ownerId = (value) => value.ownerCallableId;
		groupByOwner = (values, getOwner) => {
			const grouped = new Map();
			for (const value of values) {
				const owner = getOwner(value);
				const ownedValues = grouped.get(owner);
				if (ownedValues === undefined) grouped.set(owner, [value]);
				else ownedValues.push(value);
			}
			return grouped;
		};
		countByOwner = (values, getOwner) => {
			const counts = new Map();
			for (const value of values) {
				const owner = getOwner(value);
				counts.set(owner, (counts.get(owner) ?? 0) + 1);
			}
			return counts;
		};
		normalizedNodeToken = (node, parent) => {
			if (t.isIdentifier(node)) return propertyIdentity(node, parent) ? `property:${node.name}` : "identifier";
			if (t.isStringLiteral(node)) return propertyIdentity(node, parent) ? `property:${node.value}` : "string-literal";
			const attributes = [
				primitiveAttribute(node, "operator"),
				primitiveAttribute(node, "kind"),
				primitiveAttribute(node, "computed"),
				primitiveAttribute(node, "optional"),
				primitiveAttribute(node, "async"),
				primitiveAttribute(node, "generator"),
				primitiveAttribute(node, "delegate"),
				primitiveAttribute(node, "prefix")
			].filter((value) => value !== null);
			return [node.type, ...attributes].join(":");
		};
		primitiveAttribute = (node, key) => {
			const value = Reflect.get(node, key);
			return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? `${key}=${String(value)}` : null;
		};
		propertyIdentity = (node, parent) => {
			if (parent === null) return false;
			if ((t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) && parent.property === node) return !parent.computed || t.isStringLiteral(node);
			if ((t.isObjectProperty(parent) || t.isObjectMethod(parent) || t.isClassMethod(parent) || t.isClassProperty(parent)) && parent.key === node) return !parent.computed || t.isStringLiteral(node);
			return false;
		};
		controlFlowToken = (node) => {
			if (!t.isIfStatement(node) && !t.isConditionalExpression(node) && !t.isSwitchStatement(node) && !t.isSwitchCase(node) && !t.isLoop(node) && !t.isTryStatement(node) && !t.isCatchClause(node) && !t.isReturnStatement(node) && !t.isThrowStatement(node) && !t.isAwaitExpression(node) && !t.isYieldExpression(node) && !t.isLogicalExpression(node)) return null;
			const operator = primitiveAttribute(node, "operator");
			return operator === null ? node.type : `${node.type}:${operator}`;
		};
		semanticLiteral = (node) => {
			if (t.isDirectiveLiteral(node)) return `directive:${node.value}`;
			if (t.isStringLiteral(node)) return `string:${node.value}`;
			if (t.isNumericLiteral(node)) return `number:${String(node.value)}`;
			if (t.isBooleanLiteral(node)) return `boolean:${String(node.value)}`;
			if (t.isNullLiteral(node)) return "null";
			if (t.isBigIntLiteral(node)) return `bigint:${node.value}`;
			if (t.isRegExpLiteral(node)) return `regexp:${node.pattern}/${node.flags}`;
			if (t.isTemplateElement(node)) return `template:${node.value.cooked ?? node.value.raw}`;
			return null;
		};
		relationShape = (callable, callSites, captureCount, promises) => [
			`returns:${String(callable.returnSites.length)}:${callable.returnCoverage.status}`,
			...callSites.map(({ kind, resolution, arguments: args, calleeCallableIds }) => `call:${kind}:${resolution}:${String(args.length)}:${String(calleeCallableIds.length)}`),
			`captures:${String(captureCount)}`,
			...promises.map(({ kind, method, ownership, sourceResolution }) => `promise:${kind}:${method}:${ownership}:${sourceResolution}`)
		];
		callableParameterArity = (node) => t.isFunction(node) ? runtimeFunctionParameters(node).length : 0;
		isAsyncCallable = (node) => t.isFunction(node) && node.async;
		digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDataEffects.js
var collectJavaScriptSemanticDataEffects, collectConfigurations, configurationDetails, processConfigurationMember, isArrayIndexKey, collectDefaults, collectRequests, soleWriteReachesRead, collectResponseConsumers, collectBoundaries, boundaryDetails, requestMethod, requestFields, requestEndpoint;
function init_javascriptSemanticDataEffects() {
	return (init_javascriptSemanticDataEffects = __esmMin((() => {
		init_unicodeCodePointOrder();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticDataEffectHelpers();
		init_javascriptSemanticAmbientWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticPrimitives();
		collectJavaScriptSemanticDataEffects = (program, state, callables) => {
			const context = {
				state,
				callableIds: new Set(callables.map(({ callableId }) => callableId)),
				callableStack: [],
				ancestors: []
			};
			const configuration = collectConfigurations(program, context);
			const requests = collectRequests(program, context);
			return {
				configurationOperations: [...configuration.map(({ operation }) => operation), ...collectDefaults(program, context, configuration)],
				requestOperations: [...requests.map(({ operation }) => operation), ...collectResponseConsumers(program, context, requests)],
				boundaryOperations: collectBoundaries(program, context)
			};
		};
		collectConfigurations = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				const details = configurationDetails(node, context);
				if (details === null) return;
				const operation = {
					configId: `config:${details.kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: details.kind,
					location: range$1(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context),
					key: details.key,
					sourceConfigId: null,
					value: null,
					resolution: details.resolution
				};
				output.push({
					node,
					operation
				});
			});
			return output;
		};
		configurationDetails = (node, context) => {
			if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
				const processMember = processConfigurationMember(node, context.state);
				if (processMember !== null) return processMember;
			}
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return null;
			const fileMethod = builtinDataEffectMethod(node.callee, context.state, ["fs", "node:fs"]);
			return fileMethod === "readFile" || fileMethod === "readFileSync" ? {
				kind: "file",
				key: dataEffectLiteralString(node.arguments[0]),
				resolution: dataEffectLiteralString(node.arguments[0]) === null ? "partial" : "complete"
			} : null;
		};
		processConfigurationMember = (node, state) => {
			const object = node.object;
			if (!t.isMemberExpression(object) && !t.isOptionalMemberExpression(object)) return null;
			const family = semanticStaticPropertyName(object.property, object.computed);
			if (family !== "env" && family !== "argv") return null;
			const key = semanticStaticPropertyKey(node.property, node.computed);
			if (family === "argv" && key !== null && !isArrayIndexKey(key)) return null;
			if (!isSemanticProcessObject(object.object, state, family, key)) return null;
			return {
				kind: family === "env" ? "environment" : "argv",
				key,
				resolution: key === null ? "partial" : "complete"
			};
		};
		isArrayIndexKey = (key) => {
			if (!/^(?:0|[1-9][0-9]*)$/u.test(key)) return false;
			const index = Number(key);
			return Number.isSafeInteger(index) && index < 2 ** 32 - 1;
		};
		collectDefaults = (program, context, configurations) => {
			const output = [];
			const configurationsByNode = new Map(configurations.map((candidate) => [candidate.node, candidate]));
			traverseDataEffects(program, context, (node) => {
				if (!t.isLogicalExpression(node) || node.operator !== "??" && node.operator !== "||") return;
				const source = unwrapJavaScriptExpression(node.left).node;
				const candidate = configurationsByNode.get(source);
				if (candidate === undefined) return;
				const literal = readExactJavaScriptLiteral(node.right);
				const value = literal.found ? semanticPrimitiveSet([literal.value]) : {
					status: "unknown",
					reason: "Default is not an exact primitive."
				};
				recordSemanticValueLimit(context.state, value);
				output.push({
					configId: `config:default:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: "default",
					location: range$1(node.right),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context),
					key: candidate.operation.key,
					sourceConfigId: candidate.operation.configId,
					value: value.status === "literal" ? value.value : null,
					...value.status === "unknown" && value.resourceLimit !== undefined ? { valueResourceLimit: value.resourceLimit } : {},
					resolution: value.status === "literal" ? "complete" : "partial"
				});
			});
			return output;
		};
		collectRequests = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node) && !t.isNewExpression(node)) return;
				const method = requestMethod(node, context.state);
				if (method === null) return;
				const endpoint = requestEndpoint(node);
				output.push({
					node,
					operation: {
						requestId: `request:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
						kind: "request",
						method,
						location: range$1(node),
						ownerCallableId: context.callableStack.at(-1) ?? null,
						resultBindingId: outerDataEffectBinding(node, context),
						projectedResultBindings: semanticProjectedBindingFacts(assignedSemanticResultBindings(node, context.ancestors, context.state).filter(({ projectionPath }) => projectionPath.length > 0)),
						linkedRequestIds: [],
						endpoint,
						fields: requestFields(node, method, context.state),
						resolution: endpoint === null ? "partial" : "complete"
					}
				});
			});
			return output;
		};
		soleWriteReachesRead = (binding, read, context, request) => {
			if (binding === undefined || request === undefined) return false;
			const snapshot = semanticBindingAtRead(binding, read, context.state.parentsByNode);
			const initializers = snapshot.binding.initializers.filter(({ node }) => semanticEffectTiming(read, node, context.state) !== "after");
			const [initializer] = initializers;
			if (initializers.length !== 1 || initializer === undefined) return false;
			let source = unwrapJavaScriptExpression(initializer.node).node;
			while (t.isAwaitExpression(source)) source = unwrapJavaScriptExpression(source.argument).node;
			return source === request && !snapshot.binding.referenceInitializers.some(({ assignment, node }) => assignment && semanticEffectTiming(read, node, context.state) !== "after") && (semanticStableInitializer(binding, context.state) !== undefined || snapshot.hasDefiniteInitializer);
		};
		collectResponseConsumers = (program, context, requests) => {
			const requestsByBinding = new Map();
			for (const request of requests) {
				const bindingIds = [...request.operation.resultBindingId === null ? [] : [request.operation.resultBindingId], ...request.operation.projectedResultBindings.map(({ bindingId }) => bindingId)];
				for (const bindingId of bindingIds) {
					const existing = requestsByBinding.get(bindingId) ?? [];
					existing.push(request);
					requestsByBinding.set(bindingId, existing);
				}
			}
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const member = dataEffectMemberCallee(node);
				if (member === null || !t.isIdentifier(member.object)) return;
				const method = semanticStaticPropertyName(member.property, member.computed);
				if (method !== "json" && method !== "text" && method !== "arrayBuffer") return;
				const binding = resolveSemanticBindingState(context.state, member.object, member.object.name);
				const linked = binding === undefined ? [] : requestsByBinding.get(binding.bindingId) ?? [];
				if (linked.length === 0) return;
				const uniqueRequest = linked.length === 1 && !linked[0]?.operation.projectedResultBindings.some(({ bindingId }) => bindingId === binding?.bindingId) ? linked[0] : undefined;
				const soleWrite = soleWriteReachesRead(binding, member.object, context, uniqueRequest?.node);
				output.push({
					requestId: `response:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: "response-consumer",
					method,
					location: range$1(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context),
					projectedResultBindings: semanticProjectedBindingFacts(assignedSemanticResultBindings(node, context.ancestors, context.state).filter(({ projectionPath }) => projectionPath.length > 0)),
					linkedRequestIds: linked.map(({ operation }) => operation.requestId).sort(compareUnicodeCodePoints),
					endpoint: soleWrite ? uniqueRequest?.operation.endpoint ?? null : null,
					fields: [],
					resolution: uniqueRequest === undefined ? "partial" : "complete"
				});
			});
			return output;
		};
		collectBoundaries = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const details = boundaryDetails(node, context.state);
				if (details === null) return;
				output.push({
					boundaryId: `boundary:${details.kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: details.kind,
					method: details.method,
					location: range$1(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					sourceBindingId: dataEffectArgumentBindingId(node.arguments[0], context.state),
					resultBindingId: outerDataEffectBinding(node, context),
					resolution: details.resolution
				});
			});
			return output;
		};
		boundaryDetails = (node, state) => {
			if (t.isIdentifier(node.callee)) {
				const name = node.callee.name;
				const unbound = resolveSemanticBindingState(state, node.callee, name) === undefined && !semanticResolutionBlocked(state, node.callee, name);
				if (unbound && [
					"String",
					"Number",
					"Boolean",
					"parseInt",
					"parseFloat"
				].includes(name) && isUnmodifiedGlobalReference(node.callee, state, name)) return {
					kind: "coerce",
					method: name,
					resolution: "complete"
				};
			}
			const member = dataEffectMemberCallee(node);
			if (member === null) return null;
			const method = semanticStaticPropertyName(member.property, member.computed);
			if (method === "parse" && t.isIdentifier(member.object, { name: "JSON" }) && resolveSemanticBindingState(state, member.object, "JSON") === undefined && !semanticResolutionBlocked(state, member.object, "JSON") && isUnmodifiedGlobalReference(node.callee, state, ["JSON", "parse"])) return {
				kind: "parse",
				method: "JSON.parse",
				resolution: "complete"
			};
			if (method === "parse" || method === "safeParse") return {
				kind: "parse",
				method,
				resolution: "partial"
			};
			if (method === "validate" || method === "assert" || method === "is") return {
				kind: "validate",
				method,
				resolution: "partial"
			};
			return null;
		};
		requestMethod = (node, state) => {
			if (t.isIdentifier(node.callee)) {
				const name = node.callee.name;
				const unbound = resolveSemanticBindingState(state, node.callee, name) === undefined && !semanticResolutionBlocked(state, node.callee, name);
				const global = t.isNewExpression(node) ? "WebSocket" : "fetch";
				if (unbound && name === global && isUnmodifiedGlobalReference(node.callee, state, name)) return global;
			}
			const method = builtinDataEffectMethod(node.callee, state, [
				"http",
				"https",
				"node:http",
				"node:https"
			]);
			return method === "request" || method === "get" ? method : null;
		};
		requestFields = (node, method, state) => {
			const candidate = method === "fetch" || method === "WebSocket" ? node.arguments[1] : t.isObjectExpression(node.arguments[0]) ? node.arguments[0] : node.arguments[1];
			if (!t.isObjectExpression(candidate)) return [];
			return candidate.properties.flatMap((property) => {
				if (!t.isObjectProperty(property)) return [];
				const name = semanticStaticPropertyKey(property.key, property.computed);
				if (name === null) return [];
				return [{
					name,
					sourceBindingId: t.isIdentifier(property.value) ? resolveSemanticBindingState(state, property.value, property.value.name)?.bindingId ?? null : null
				}];
			});
		};
		requestEndpoint = (node) => t.isObjectExpression(node.arguments[0]) ? null : dataEffectLiteralString(node.arguments[0]);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticPromises.js
var collectJavaScriptSemanticPromises, collectCandidates, promiseCandidateDetails, isPromiseProducer, semanticPromiseId, promiseOwnership, ownershipAtAncestor, isUnmodeledCall, assignedPromiseBinding, returnedPromiseOwnership, outerConsumesCandidate, emptyOwnership, indexReturnSites, createReturnSiteLookup, indexCallablesById, promiseSources, aggregateSources, resolvePromiseExpression, promiseResolutionContext, combinePromiseResolutions, completePromise, unresolvedPromise, isObviouslyNonPromise;
function init_javascriptSemanticPromises() {
	return (init_javascriptSemanticPromises = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_javascriptSemanticProjection();
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticAmbientWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticDataEffectHelpers();
		collectJavaScriptSemanticPromises = (program, state, callables) => {
			const candidates = collectCandidates(program, state, callables);
			const returnSiteIdFor = createReturnSiteLookup(callables);
			const candidateByNode = new WeakMap();
			for (const candidate of candidates) candidateByNode.set(candidate.node, candidate);
			return candidates.map((candidate) => {
				const ownership = promiseOwnership(candidate, candidateByNode, state, returnSiteIdFor);
				const sources = promiseSources(candidate, candidateByNode, state);
				return {
					promiseId: candidate.promiseId,
					kind: candidate.kind,
					method: candidate.method,
					location: range$1(candidate.node),
					ownerCallableId: candidate.ownerCallableId,
					...ownership,
					sourcePromiseIds: [...new Set(sources.promiseIds)].sort(compareUnicodeCodePoints),
					sourceResolution: sources.status
				};
			});
		};
		collectCandidates = (program, state, callables) => {
			const output = [];
			const admittedCallables = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(admittedCallables);
			const ancestors = [];
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					const details = promiseCandidateDetails(node, state);
					if (details !== null) {
						output.push({
							node,
							...details,
							promiseId: semanticPromiseId(details.kind, node),
							ownerCallableId: callableStack.callables.at(-1) ?? null,
							ancestors: [...ancestors]
						});
					}
					ancestors.push(node);
				},
				exit: (node) => {
					ancestors.pop();
					callableStack.exit(node);
				}
			});
			return output;
		};
		promiseCandidateDetails = (node, state) => {
			if (t.isNewExpression(node) && t.isIdentifier(node.callee, { name: "Promise" }) && isUnmodifiedGlobalReference(node.callee, state, "Promise")) return {
				kind: "constructor",
				method: "new"
			};
			if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
				const member = dataEffectMemberCallee(node);
				if (member === null) return null;
				const method = semanticStaticPropertyName(member.property, member.computed);
				if (t.isIdentifier(member.object, { name: "Promise" }) && isUnmodifiedGlobalReference(node.callee, state, ["Promise", method ?? ""])) {
					if (method === "all" || method === "allSettled") return {
						kind: "aggregate",
						method
					};
					if (method === "resolve" || method === "reject") return {
						kind: "static",
						method
					};
				}
				if (method === "then" || method === "catch" || method === "finally") return {
					kind: "chain",
					method
				};
			}
			if (t.isAwaitExpression(node) && !isPromiseProducer(node.argument, state)) return {
				kind: "awaited-expression",
				method: "await"
			};
			return null;
		};
		isPromiseProducer = (node, state) => promiseCandidateDetails(unwrapJavaScriptExpression(node).node, state) !== null;
		semanticPromiseId = (kind, node) => `promise:${kind}:${String(node.start ?? -1)}:${String(node.end ?? -1)}`;
		promiseOwnership = (candidate, candidateByNode, state, returnSiteIdFor) => {
			if (candidate.kind === "awaited-expression") return emptyOwnership("awaited");
			const context = {
				candidate,
				candidateByNode,
				state,
				returnSiteIdFor
			};
			for (let index = candidate.ancestors.length - 1; index >= 0; index -= 1) {
				const ancestor = candidate.ancestors[index];
				if (ancestor === undefined) continue;
				const ownership = ownershipAtAncestor(ancestor, context);
				if (ownership === "boundary") break;
				if (ownership !== null) return ownership;
			}
			return emptyOwnership("unknown");
		};
		ownershipAtAncestor = (ancestor, context) => {
			const { candidate, candidateByNode, state, returnSiteIdFor } = context;
			if (t.isAwaitExpression(ancestor)) return unwrapJavaScriptExpression(ancestor.argument).node === candidate.node ? emptyOwnership("awaited") : "boundary";
			const outer = candidateByNode.get(ancestor);
			if (outer !== undefined && outer.ownerCallableId === candidate.ownerCallableId && outerConsumesCandidate(outer, candidate)) return outer.kind === "chain" ? emptyOwnership("chained") : emptyOwnership("aggregated");
			if (isUnmodeledCall(ancestor, outer)) return "boundary";
			const assigned = assignedPromiseBinding(ancestor, candidate.node, state);
			if (assigned !== undefined) return {
				ownership: "assigned",
				ownerBindingId: assigned,
				returnSiteId: null
			};
			if (t.isReturnStatement(ancestor)) {
				if (ancestor.argument == null || unwrapJavaScriptExpression(ancestor.argument).node !== candidate.node) return "boundary";
				return returnedPromiseOwnership(candidate.ownerCallableId, range$1(ancestor), returnSiteIdFor);
			}
			if (t.isExpressionStatement(ancestor)) return unwrapJavaScriptExpression(ancestor.expression).node === candidate.node ? emptyOwnership("detached") : "boundary";
			const callableId = semanticCallableIdForNode(ancestor);
			if (callableId === null || callableId !== candidate.ownerCallableId) return null;
			return t.isArrowFunctionExpression(ancestor) && unwrapJavaScriptExpression(ancestor.body).node === candidate.node ? returnedPromiseOwnership(candidate.ownerCallableId, range$1(ancestor.body), returnSiteIdFor) : "boundary";
		};
		isUnmodeledCall = (node, candidate) => candidate === undefined && (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node));
		assignedPromiseBinding = (ancestor, candidate, state) => {
			if (!t.isVariableDeclarator(ancestor) && !t.isAssignmentExpression(ancestor)) return undefined;
			const source = t.isVariableDeclarator(ancestor) ? ancestor.init : ancestor.right;
			if (source == null) return undefined;
			if (unwrapJavaScriptExpression(source).node !== candidate) return undefined;
			return scalarAssignedResultBinding(assignedSemanticResultBindings(source, [ancestor], state));
		};
		returnedPromiseOwnership = (callableId, location, returnSiteIdFor) => ({
			ownership: "returned",
			ownerBindingId: null,
			returnSiteId: returnSiteIdFor(callableId, location)
		});
		outerConsumesCandidate = (outer, candidate) => {
			if (outer.kind === "chain" && (t.isCallExpression(outer.node) || t.isOptionalCallExpression(outer.node))) {
				const member = dataEffectMemberCallee(outer.node);
				return member !== null && unwrapJavaScriptExpression(member.object).node === candidate.node;
			}
			if (outer.kind === "aggregate" && (t.isCallExpression(outer.node) || t.isOptionalCallExpression(outer.node))) {
				const input = outer.node.arguments[0];
				return t.isArrayExpression(input) && input.elements.some((element) => element !== null && !t.isSpreadElement(element) && unwrapJavaScriptExpression(element).node === candidate.node);
			}
			return false;
		};
		emptyOwnership = (ownership) => ({
			ownership,
			ownerBindingId: null,
			returnSiteId: null
		});
		indexReturnSites = (callable) => {
			const output = new Map();
			for (const site of callable.returnSites) {
				const key = javascriptSourceRangeKey(site.location);
				if (!output.has(key)) output.set(key, site.returnSiteId);
			}
			return output;
		};
		createReturnSiteLookup = (callables) => {
			let callablesById;
			let returnSiteIdsByCallable;
			return (callableId, location) => {
				if (callableId === null) return null;
				callablesById ??= indexCallablesById(callables);
				const callable = callablesById.get(callableId);
				if (callable === undefined) return null;
				returnSiteIdsByCallable ??= new Map();
				let returnSiteIds = returnSiteIdsByCallable.get(callableId);
				if (returnSiteIds === undefined) {
					returnSiteIds = indexReturnSites(callable);
					returnSiteIdsByCallable.set(callableId, returnSiteIds);
				}
				return returnSiteIds.get(javascriptSourceRangeKey(location)) ?? null;
			};
		};
		indexCallablesById = (callables) => {
			const output = new Map();
			for (const callable of callables) {
				if (output.has(callable.callableId)) continue;
				output.set(callable.callableId, callable);
			}
			return output;
		};
		promiseSources = (candidate, candidateByNode, state) => {
			if (candidate.kind === "chain") {
				const member = t.isCallExpression(candidate.node) || t.isOptionalCallExpression(candidate.node) ? dataEffectMemberCallee(candidate.node) : null;
				return member === null ? unresolvedPromise() : resolvePromiseExpression(member.object, promiseResolutionContext(candidate, candidateByNode, state));
			}
			if (candidate.kind === "aggregate") return aggregateSources(candidate, candidateByNode, state);
			if (candidate.kind === "awaited-expression") return t.isAwaitExpression(candidate.node) ? resolvePromiseExpression(candidate.node.argument, promiseResolutionContext(candidate, candidateByNode, state)) : unresolvedPromise();
			return {
				promiseIds: [],
				status: "complete"
			};
		};
		aggregateSources = (candidate, candidateByNode, state) => {
			if (!t.isCallExpression(candidate.node) && !t.isOptionalCallExpression(candidate.node)) return unresolvedPromise();
			const input = candidate.node.arguments[0];
			if (!t.isArrayExpression(input)) return unresolvedPromise();
			const resolutions = input.elements.map((element) => {
				if (element === null) return completePromise();
				if (t.isSpreadElement(element)) return unresolvedPromise();
				if (isObviouslyNonPromise(element)) return completePromise();
				return resolvePromiseExpression(element, promiseResolutionContext(candidate, candidateByNode, state));
			});
			return combinePromiseResolutions(resolutions);
		};
		resolvePromiseExpression = (rawNode, context) => {
			const { current, candidateByNode, state, seenBindings } = context;
			const node = unwrapJavaScriptExpression(rawNode).node;
			const direct = candidateByNode.get(node);
			if (direct !== undefined && direct.promiseId !== current.promiseId) return {
				promiseIds: [direct.promiseId],
				status: "complete"
			};
			if (!t.isIdentifier(node)) return unresolvedPromise();
			const binding = resolveSemanticBindingState(state, node, node.name);
			if (binding === undefined || seenBindings.has(binding.bindingId)) return unresolvedPromise();
			const read = semanticBindingAtRead(binding, node, state.parentsByNode);
			if (read.status !== "ordered" || !read.hasDefiniteInitializer || read.binding.initializers.length !== 1) return unresolvedPromise();
			const initializer = read.binding.initializers[0];
			if (initializer === undefined || initializer.projection.length > 0) return unresolvedPromise();
			const nestedSeen = new Set(seenBindings);
			nestedSeen.add(binding.bindingId);
			return resolvePromiseExpression(initializer.node, {
				...context,
				seenBindings: nestedSeen
			});
		};
		promiseResolutionContext = (current, candidateByNode, state) => ({
			current,
			candidateByNode,
			state,
			seenBindings: new Set()
		});
		combinePromiseResolutions = (resolutions) => ({
			promiseIds: resolutions.flatMap(({ promiseIds }) => promiseIds),
			status: resolutions.some(({ status }) => status === "unresolved") ? resolutions.some(({ status }) => status === "complete") ? "partial" : "unresolved" : resolutions.some(({ status }) => status === "partial") ? "partial" : "complete"
		});
		completePromise = () => ({
			promiseIds: [],
			status: "complete"
		});
		unresolvedPromise = () => ({
			promiseIds: [],
			status: "unresolved"
		});
		isObviouslyNonPromise = (node) => t.isLiteral(node) || t.isObjectExpression(node) || t.isFunction(node) || t.isClassExpression(node);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticObjects.js
var collectJavaScriptSemanticObjects, collectMember, collectDestructuring, addObjectOperation, expressionObjectIdentity;
function init_javascriptSemanticObjects() {
	return (init_javascriptSemanticObjects = __esmMin((() => {
		init_javascriptSemanticCallableStack();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		collectJavaScriptSemanticObjects = (program, state, callables) => {
			const output = [];
			const callableIds = new Set(callables.map(({ callableId }) => callableId));
			const callableStack = createSemanticCallableIdStack(callableIds);
			const context = {
				state,
				output,
				writeTargets: new Map()
			};
			traverseJavaScriptValueAst(program, state.erasedSyntaxNodes, {
				enter: (node, parent) => {
					callableStack.enter(node, parent);
					const ownerCallableId = callableStack.callables.at(-1) ?? null;
					const writeTarget = semanticWriteSiteTarget(node);
					if (writeTarget !== null) {
						for (const leaf of semanticWriteTargets(writeTarget)) if (!t.isIdentifier(leaf)) context.writeTargets.set(leaf, node);
					}
					if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) collectMember(node, parent, ownerCallableId, context);
					else if (t.isSpreadElement(node) && parent !== null && t.isObjectExpression(parent)) {
						const identity = expressionObjectIdentity(node.argument, state);
						addObjectOperation({
							node,
							kind: "spread",
							ownerCallableId,
							objectBindingId: identity.bindingId,
							targetBindingId: null,
							propertyPath: identity.path
						}, state, output);
					} else if (t.isVariableDeclarator(node) && (t.isObjectPattern(node.id) || t.isArrayPattern(node.id))) collectDestructuring(node.id, node.init, ownerCallableId, state, output);
					else if (t.isAssignmentExpression(node, { operator: "=" }) && (t.isObjectPattern(node.left) || t.isArrayPattern(node.left))) collectDestructuring(node.left, node.right, ownerCallableId, state, output);
				},
				exit: (node) => callableStack.exit(node)
			});
			return output;
		};
		collectMember = (node, parent, ownerCallableId, context) => {
			const { state, output } = context;
			if ((t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) && parent.object === node) return;
			const identity = expressionObjectIdentity(node, state);
			const writeSite = context.writeTargets.get(node);
			context.writeTargets.delete(node);
			const write = writeSite !== undefined;
			const readsBeforeWrite = writeSite !== undefined && semanticWriteSiteReadsFirst(writeSite);
			if (readsBeforeWrite) addObjectOperation({
				node,
				kind: "read",
				ownerCallableId,
				objectBindingId: identity.bindingId,
				targetBindingId: null,
				propertyPath: identity.path
			}, state, output);
			addObjectOperation({
				node,
				kind: write ? "write" : "read",
				ownerCallableId,
				objectBindingId: identity.bindingId,
				targetBindingId: null,
				propertyPath: identity.path
			}, state, output);
		};
		collectDestructuring = (root, initializer, ownerCallableId, state, output) => {
			const source = expressionObjectIdentity(initializer, state);
			const pending = [{
				pattern: root,
				path: []
			}];
			while (pending.length > 0) {
				const next = pending.pop();
				if (next === undefined) break;
				const { path } = next;
				const occurrence = unwrapJavaScriptExpression(next.pattern).node;
				const pattern = t.isAssignmentPattern(occurrence) ? unwrapJavaScriptExpression(occurrence.left).node : occurrence;
				if (t.isObjectPattern(pattern)) {
					for (const property of pattern.properties.toReversed()) {
						if (!t.isObjectProperty(property)) continue;
						const name = semanticStaticPropertyKey(property.key, property.computed);
						if (name !== null) pending.push({
							pattern: property.value,
							path: [...path, name]
						});
					}
					continue;
				}
				if (t.isArrayPattern(pattern)) {
					for (let index = pattern.elements.length - 1; index >= 0; index -= 1) {
						const element = pattern.elements[index];
						if (element !== null && element !== undefined && !t.isRestElement(element)) pending.push({
							pattern: element,
							path: [...path, String(index)]
						});
					}
					continue;
				}
				if (!t.isIdentifier(pattern)) continue;
				addObjectOperation({
					node: occurrence,
					kind: "destructure",
					ownerCallableId,
					objectBindingId: source.bindingId,
					targetBindingId: resolveSemanticBindingState(state, pattern, pattern.name)?.bindingId ?? null,
					propertyPath: source.path === null ? null : [...source.path, ...path]
				}, state, output);
			}
		};
		addObjectOperation = (input, state, output) => {
			output.push({
				objectOperationId: [
					"object",
					input.kind,
					String(input.node.start ?? -1),
					String(input.node.end ?? -1)
				].join(":"),
				kind: input.kind,
				location: range$1(input.node),
				ownerCallableId: input.ownerCallableId,
				objectBindingId: input.objectBindingId,
				targetBindingId: input.targetBindingId,
				propertyPath: input.propertyPath,
				resolution: input.objectBindingId === null || input.propertyPath === null || input.kind === "destructure" && input.targetBindingId === null ? "partial" : "complete"
			});
		};
		expressionObjectIdentity = (node, state) => {
			const path = [];
			let current = node;
			let staticPath = true;
			while (current !== null && current !== undefined) {
				current = unwrapJavaScriptExpression(current).node;
				if (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
					const name = semanticStaticPropertyKey(current.property, current.computed);
					if (name === null) staticPath = false;
					else path.push(name);
					current = current.object;
				} else break;
			}
			return {
				bindingId: t.isIdentifier(current) ? resolveSemanticBindingState(state, current, current.name)?.bindingId ?? null : null,
				path: staticPath ? path.reverse() : null
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticResources.js
var RELEASE_METHODS, releaseMethodsFor, collectJavaScriptSemanticResources, collectAcquisitions, collectReleases, holdsOnlyAcquisitions, isNullishPlaceholder, immutableAcquisition, acquisitionMethod, resourceCandidateId;
function init_javascriptSemanticResources() {
	return (init_javascriptSemanticResources = __esmMin((() => {
		init_javascriptBuiltinResourceMethods();
		init_javascriptAstValues();
		init_javascriptSemanticAmbientWrites();
		init_javascriptSemanticState();
		init_javascriptSemanticDataEffectHelpers();
		init_javascriptStaticAnalysisHelpers();
		RELEASE_METHODS = [
			"close",
			"destroy",
			"end"
		];
		releaseMethodsFor = (acquisition) => {
			const key = `${acquisition.specifier}:${acquisition.method}`;
			const table = BUILTIN_RESOURCE_RELEASE_METHODS;
			return table[key] ?? [];
		};
		collectJavaScriptSemanticResources = (program, state, callables) => {
			const context = {
				state,
				callableIds: new Set(callables.map(({ callableId }) => callableId)),
				callableStack: [],
				ancestors: []
			};
			const acquisitions = collectAcquisitions(program, context);
			return [...acquisitions.map(immutableAcquisition), ...collectReleases(program, context, acquisitions)];
		};
		collectAcquisitions = (program, context) => {
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const reference = acquisitionMethod(node.callee, context.state);
				if (reference === null) return;
				output.push({
					node,
					specifier: reference.specifier,
					method: reference.method,
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: outerDataEffectBinding(node, context)
				});
			});
			return output;
		};
		collectReleases = (program, context, acquisitions) => {
			const byBinding = new Map();
			for (const acquisition of acquisitions) {
				if (acquisition.resultBindingId === null) continue;
				const existing = byBinding.get(acquisition.resultBindingId) ?? [];
				existing.push(acquisition);
				byBinding.set(acquisition.resultBindingId, existing);
			}
			const output = [];
			traverseDataEffects(program, context, (node) => {
				if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
				const member = dataEffectMemberCallee(node);
				if (member === null || !t.isIdentifier(member.object)) return;
				const method = RELEASE_METHODS.find((candidate) => candidate === semanticStaticPropertyName(member.property, member.computed));
				if (method === undefined) return;
				const binding = resolveSemanticBindingState(context.state, member.object, member.object.name);
				const candidates = binding === undefined ? [] : byBinding.get(binding.bindingId) ?? [];
				if (binding === undefined || candidates.length === 0) return;
				const linked = candidates.filter((acquisition) => releaseMethodsFor(acquisition).includes(method));
				if (linked.length === 0) return;
				output.push({
					resourceId: `resource:release:${String(node.start ?? -1)}:${String(node.end ?? -1)}`,
					kind: "release",
					method,
					location: range$1(node),
					ownerCallableId: context.callableStack.at(-1) ?? null,
					resultBindingId: binding.bindingId,
					linkedResourceIds: linked.map(resourceCandidateId).sort(),
					resolution: linked.length === 1 && holdsOnlyAcquisitions(binding, linked, context.state) ? "complete" : "partial"
				});
			});
			return output;
		};
		holdsOnlyAcquisitions = (binding, linked, state) => [...binding.initializers, ...binding.referenceInitializers].every(({ node, projection }) => {
			if (projection.length > 0) return false;
			let value = unwrapJavaScriptExpression(node).node;
			if (t.isAwaitExpression(value)) value = unwrapJavaScriptExpression(value.argument).node;
			return isNullishPlaceholder(value, state) || linked.some((acquisition) => acquisition.node === value);
		});
		isNullishPlaceholder = (value, state) => t.isNullLiteral(value) || t.isUnaryExpression(value, { operator: "void" }) || isUnmodifiedGlobalReference(value, state, "undefined");
		immutableAcquisition = (candidate) => ({
			resourceId: resourceCandidateId(candidate),
			kind: "acquire",
			method: candidate.method,
			location: range$1(candidate.node),
			ownerCallableId: candidate.ownerCallableId,
			resultBindingId: candidate.resultBindingId,
			linkedResourceIds: [],
			resolution: "complete"
		});
		acquisitionMethod = (callee, state) => {
			for (const specifier of BUILTIN_RESOURCE_SPECIFIERS) {
				const method = builtinDataEffectMethod(callee, state, [specifier]);
				if (method !== null && BUILTIN_RESOURCE_METHODS[specifier].includes(method)) return {
					specifier,
					method
				};
			}
			return null;
		};
		resourceCandidateId = (candidate) => `resource:acquire:${String(candidate.node.start ?? -1)}:${String(candidate.node.end ?? -1)}`;
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticDerivedAnalysis.js
/** Compose bounded semantic passes after lexical definitions are available. */
/**
* Collect derived semantics with a yield between collectors. Each collector
* completes before the next starts, so results equal the synchronous form.
*/
function* collectJavaScriptDerivedSemanticsSteps(program, state, callables, references, parserPartial, expressionNodeBudget = JAVASCRIPT_ANALYSIS_RESOURCE_DEFAULTS.semanticNodesPerFile) {
	const calls = collectJavaScriptSemanticCalls(program, state, callables);
	yield;
	const promiseOperations = collectJavaScriptSemanticPromises(program, state, callables);
	yield;
	const asyncEffects = collectJavaScriptSemanticAsyncEffects(program, state, callables);
	yield;
	const childProcesses = collectJavaScriptSemanticChildProcesses(program, state, callables);
	yield;
	const dataEffects = collectJavaScriptSemanticDataEffects(program, state, callables);
	yield;
	const resourceOperations = collectJavaScriptSemanticResources(program, state, callables);
	yield;
	const objectOperations = collectJavaScriptSemanticObjects(program, state, callables);
	yield;
	const assignmentFlows = yield* collectAssignmentFlowsSteps(program, state, callables);
	const expressionFlows = yield* collectExpressionFlowsSteps(program, state, callables, expressionNodeBudget);
	const initializerFlows = expressionFlows.initializers;
	const functionFingerprints = yield* collectJavaScriptSemanticFingerprintsSteps({
		state,
		callables,
		calls,
		promises: promiseOperations,
		events: asyncEffects.eventOperations,
		timers: asyncEffects.timerOperations,
		childProcessSpawns: childProcesses.childProcessSpawns,
		childProcessInteractions: childProcesses.childProcessInteractions,
		requestOperations: dataEffects.requestOperations,
		resourceOperations,
		parserPartial
	});
	return {
		assignmentFlows,
		expressionFlows: expressionFlows.expressions,
		initializerFlows,
		literalReturns: expressionFlows.literalReturns,
		expressionFlowsTruncated: expressionFlows.truncated,
		...calls,
		promiseOperations,
		...asyncEffects,
		...childProcesses,
		...dataEffects,
		resourceOperations,
		objectOperations,
		functionFingerprints
	};
}
/** One cooperative pass retains only immediate value operands, not subtree ranges. */
function* collectExpressionFlowsSteps(program, state, callables, budget) {
	const expressions = [];
	const initializers = [];
	const literalReturns = [];
	const candidates = [];
	let truncated = false;
	const stack = createSemanticCallableIdStack(new Set(callables.map((item) => item.callableId)));
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, {
		enter: (node, parent) => {
			stack.enter(node, parent);
			const returnValue = t.isReturnStatement(node) ? node.argument : t.isArrowFunctionExpression(node) && !t.isBlockStatement(node.body) ? node.body : null;
			if (returnValue != null) {
				const expression = unwrapJavaScriptExpression(returnValue).node;
				const exact = readExactJavaScriptLiteral(expression);
				if (exact.found) {
					const value = semanticPrimitiveSet([exact.value]);
					if (value.status === "literal" && literalReturns.length < budget) literalReturns.push({
						location: range$1(expression),
						value: value.value
					});
					else if (value.status === "literal") truncated = true;
					else if (value.status === "unknown" && value.resourceLimit === "primitive-bytes") state.valueResourceLimits.add("primitive-bytes");
				}
			}
			if (t.isVariableDeclarator(node) && t.isIdentifier(node.id) && node.init != null) {
				const init = unwrapJavaScriptExpression(node.init).node;
				if (isInfluenceExpression(init)) {
					if (initializers.length < budget) initializers.push({
						target: range$1(node.id),
						source: range$1(init)
					});
					else truncated = true;
				}
			}
			if (isInfluenceExpression(node) && !(t.isTemplateLiteral(node) && t.isTaggedTemplateExpression(parent))) if (candidates.length < budget) candidates.push({
				node,
				ownerCallableId: stack.callables.at(-1) ?? null
			});
			else truncated = true;
		},
		exit: (node) => stack.exit(node)
	});
	let processedOperands = 0;
	for (const [candidateIndex, { node, ownerCallableId }] of candidates.entries()) {
		if (candidateIndex % 64 === 0) yield;
		let operator;
		let values;
		if (t.isBinaryExpression(node) || t.isLogicalExpression(node)) {
			operator = node.operator;
			values = [node.left, node.right];
		} else if (t.isUnaryExpression(node)) {
			operator = node.operator;
			values = [node.argument];
		} else if (t.isTemplateLiteral(node)) {
			operator = "template";
			values = node.expressions;
		} else if (t.isConditionalExpression(node)) {
			operator = "?:";
			values = [
				node.test,
				node.consequent,
				node.alternate
			];
		} else if (t.isSequenceExpression(node)) {
			operator = ",";
			values = node.expressions;
		} else continue;
		const operands = [];
		for (const [index, value] of values.entries()) {
			if (processedOperands >= budget) {
				truncated = true;
				break;
			}
			if (processedOperands % 64 === 0) yield;
			processedOperands += 1;
			const conditional = t.isLogicalExpression(node) && index === 1 || t.isConditionalExpression(node) && index > 0;
			const unsupported = t.isUnaryExpression(node) && (node.operator === "void" || node.operator === "delete") || t.isSequenceExpression(node) && index !== values.length - 1;
			const operand = unwrapJavaScriptExpression(value).node;
			const exact = readExactJavaScriptLiteral(operand);
			const literal = exact.found ? semanticPrimitiveSet([exact.value]) : null;
			if (literal?.status === "unknown" && literal.resourceLimit === "primitive-bytes") state.valueResourceLimits.add("primitive-bytes");
			operands.push({
				location: range$1(operand),
				conditional,
				kind: unsupported ? "unsupported" : t.isIdentifier(operand) ? "reference" : literal?.status === "literal" ? "literal" : isInfluenceExpression(operand) ? "expression" : "unsupported",
				...!unsupported && literal?.status === "literal" ? { literal: literal.value } : {}
			});
		}
		expressions.push({
			location: range$1(node),
			operator,
			ownerCallableId,
			operands
		});
	}
	return {
		expressions,
		initializers,
		literalReturns,
		truncated
	};
}
/** Keep assignment syntax in the IR so graph consumers never reparse source. */
function* collectAssignmentFlowsSteps(program, state, callables) {
	const flows = [];
	const stack = createSemanticCallableIdStack(new Set(callables.map((item) => item.callableId)));
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, {
		enter: (node, parent) => {
			stack.enter(node, parent);
			if (!t.isAssignmentExpression(node)) return;
			const target = unwrapJavaScriptExpression(node.left).node;
			if (!t.isIdentifier(target) && !t.isMemberExpression(target)) return;
			const source = unwrapJavaScriptExpression(node.right).node;
			flows.push({
				target: range$1(target),
				source: range$1(source),
				sourceIsReference: t.isIdentifier(source) || t.isMemberExpression(source),
				operator: node.operator,
				ownerCallableId: stack.callables.at(-1) ?? null
			});
		},
		exit: (node) => stack.exit(node)
	});
	return flows;
}
var isInfluenceExpression;
function init_javascriptSemanticDerivedAnalysis() {
	return (init_javascriptSemanticDerivedAnalysis = __esmMin((() => {
		init_javascriptSemanticAsyncEffects();
		init_javascriptSemanticCalls();
		init_javascriptSemanticChildProcesses();
		init_javascriptSemanticFingerprints();
		init_javascriptSemanticDataEffects();
		init_javascriptSemanticPromises();
		init_javascriptSemanticObjects();
		init_javascriptSemanticResources();
		init_javascriptSemanticCallableStack();
		init_javascriptSemanticTraversal();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptAstValues();
		init_javascriptSemanticPrimitives();
		init_javascriptAnalysisResourceControls();
		isInfluenceExpression = (node) => t.isBinaryExpression(node) || t.isLogicalExpression(node) || t.isUnaryExpression(node) || t.isTemplateLiteral(node) || t.isConditionalExpression(node) || t.isSequenceExpression(node);
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptGraphqlOperations.js
function* graphqlSourceReferenceIndexSteps(copies) {
	const allowed = new Map();
	const neighbors = new Map();
	const byName = new Map();
	let examined = 0;
	for (const { dependencies } of copies) {
		const first = dependencies[0]?.bindingId;
		for (const { bindingId, name, location } of dependencies) {
			if (++examined % 1024 === 0) yield;
			const sites = allowed.get(bindingId) ?? new Set();
			if (location !== undefined) sites.add(JSON.stringify(location));
			allowed.set(bindingId, sites);
			const names = byName.get(name) ?? new Set();
			names.add(bindingId);
			byName.set(name, names);
			if (first === undefined || first === bindingId) continue;
			const left = neighbors.get(first) ?? new Set();
			const right = neighbors.get(bindingId) ?? new Set();
			left.add(bindingId);
			right.add(first);
			neighbors.set(first, left);
			neighbors.set(bindingId, right);
		}
	}
	return {
		allowed,
		neighbors,
		byName
	};
}
function* uncertainGraphqlSourceBindingsSteps(index, references) {
	const { allowed, neighbors, byName } = index;
	const uncertain = new Set();
	let examined = 0;
	for (const reference of references) {
		if (++examined % 1024 === 0) yield;
		if (reference.name === "eval") return new Set(allowed.keys());
		if (reference.bindingId !== null) {
			const sites = allowed.get(reference.bindingId);
			if (sites !== undefined && (reference.role !== "read" || !sites.has(JSON.stringify(reference.location)))) uncertain.add(reference.bindingId);
		} else if (reference.resolution === "unknown" || reference.resolution === "ambiguous") for (const bindingId of byName.get(reference.name) ?? []) uncertain.add(bindingId);
	}
	const pending = [...uncertain];
	for (let bindingId = pending.pop(); bindingId !== undefined; bindingId = pending.pop()) for (const neighbor of neighbors.get(bindingId) ?? []) {
		if (++examined % 1024 === 0) yield;
		if (!uncertain.has(neighbor)) {
			uncertain.add(neighbor);
			pending.push(neighbor);
		}
	}
	return uncertain;
}
function* provenGraphqlSourceCopiesSteps(copies, references) {
	const index = yield* graphqlSourceReferenceIndexSteps(copies);
	const uncertain = yield* uncertainGraphqlSourceBindingsSteps(index, references);
	for (const copy of copies) yield copy.dependencies.every(({ bindingId }) => !uncertain.has(bindingId)) ? copy : undefined;
}
var graphqlSourceBodyLiterals, GRAPHQL_OPERATION_TYPES, isGraphqlIgnoredCharacter, skipGraphqlIgnored, graphqlNameAt, graphqlOperationFromText, graphqlOperationFromDocumentNode, graphqlPrivateBinding, graphqlSourceObjectValue, graphqlDocumentSource, graphqlContainerOwnership, graphqlDocumentOperations, graphqlOperationKey, graphqlOperationFromTemplate, createJavaScriptGraphqlScan;
function init_javascriptGraphqlOperations() {
	return (init_javascriptGraphqlOperations = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticState();
		graphqlSourceBodyLiterals = (node) => {
			const hasLocationOffset = node.properties.some((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === "locationOffset");
			if (!hasLocationOffset) return undefined;
			const bodyStrings = (object) => object.properties.flatMap((property) => t.isObjectProperty(property) && semanticStaticPropertyKey(property.key, property.computed) === "body" && t.isStringLiteral(property.value) ? [property.value] : []);
			const bodies = bodyStrings(node);
			const visited = new WeakSet();
			visited.add(node);
			const pending = node.properties.flatMap((property) => {
				if (!t.isSpreadElement(property)) return [];
				const spread = unwrapJavaScriptExpression(property.argument).node;
				return t.isObjectExpression(spread) ? [spread] : [];
			});
			while (pending.length > 0) {
				const current = pending.pop();
				if (current === undefined || visited.has(current)) continue;
				visited.add(current);
				bodies.push(...bodyStrings(current));
				for (const property of current.properties) {
					if (t.isSpreadElement(property)) {
						const spread = unwrapJavaScriptExpression(property.argument).node;
						if (t.isObjectExpression(spread)) pending.push(spread);
					}
				}
			}
			return bodies.length === 0 ? undefined : bodies;
		};
		GRAPHQL_OPERATION_TYPES = new Set([
			"query",
			"mutation",
			"subscription"
		]);
		isGraphqlIgnoredCharacter = (character) => character === "," || character === "﻿" || character === "	" || character === " " || character === "\n" || character === "\r";
		skipGraphqlIgnored = (text, start) => {
			const limit = text.length;
			let index = start;
			while (index < limit) {
				const character = text.charAt(index);
				if (isGraphqlIgnoredCharacter(character)) index += 1;
				else if (character === "#") {
					while (index < limit && !/[\n\r]/u.test(text.charAt(index))) index += 1;
				} else break;
			}
			return index;
		};
		graphqlNameAt = (text, index) => {
			const name = /^[_A-Za-z][_0-9A-Za-z]*/u.exec(text.slice(index))?.[0];
			return name === undefined ? undefined : {
				value: name,
				end: index + name.length
			};
		};
		graphqlOperationFromText = (text) => {
			const type = graphqlNameAt(text, skipGraphqlIgnored(text, 0));
			if (type === undefined || !GRAPHQL_OPERATION_TYPES.has(type.value)) return undefined;
			const name = graphqlNameAt(text, skipGraphqlIgnored(text, type.end));
			if (name === undefined) return undefined;
			const index = skipGraphqlIgnored(text, name.end);
			const next = text.charAt(index);
			const hasHeader = next === "(" ? text.charAt(skipGraphqlIgnored(text, index + 1)) === "$" : (next === "@" || next === "{") && graphqlNameAt(text, skipGraphqlIgnored(text, index + 1)) !== undefined;
			return hasHeader ? {
				value: name.value,
				mechanism: `graphql:${type.value}`
			} : undefined;
		};
		graphqlOperationFromDocumentNode = (node) => {
			if (semanticFinalObjectStringProperty(node, "kind") !== "OperationDefinition") return undefined;
			const type = semanticFinalObjectStringProperty(node, "operation");
			if (type === undefined || !GRAPHQL_OPERATION_TYPES.has(type)) return undefined;
			const name = semanticFinalObjectProperty(node, "name");
			if (!t.isObjectExpression(name) || semanticFinalObjectStringProperty(name, "kind") !== "Name") return undefined;
			const value = semanticFinalObjectStringProperty(name, "value");
			return value === undefined ? undefined : {
				value,
				mechanism: `graphql:${type}`
			};
		};
		graphqlPrivateBinding = (node, state, sourceType) => {
			const binding = resolveSemanticBindingState(state, node, node.name);
			if (binding === undefined || binding.mutable) return undefined;
			const scope = state.scopesById.get(binding.scopeId);
			if (scope === undefined || scope.kind === "program" && sourceType !== "module") return undefined;
			const initializer = semanticStableInitializer(binding, state);
			if (initializer?.projection.length !== 0) return undefined;
			const declaration = state.parentsByNode.get(initializer.node);
			const statement = t.isVariableDeclarator(declaration) ? state.parentsByNode.get(declaration) : undefined;
			return t.isVariableDeclaration(statement) && !t.isExportNamedDeclaration(state.parentsByNode.get(statement)) ? {
				binding,
				initializer
			} : undefined;
		};
		graphqlSourceObjectValue = (node, index, dependencies) => {
			if (node === undefined) return undefined;
			const state = index.bindings;
			const visited = new Set();
			while (node !== undefined && !visited.has(node)) {
				visited.add(node);
				node = unwrapJavaScriptExpression(node).node;
				if (t.isObjectExpression(node)) return node;
				if (!t.isIdentifier(node)) return undefined;
				const owner = graphqlPrivateBinding(node, state, index.sourceType);
				if (owner === undefined) return undefined;
				const { binding, initializer } = owner;
				if (initializer.node.end == null || node.start == null || node.loc == null || initializer.node.end > node.start) return undefined;
				dependencies.push({
					bindingId: binding.bindingId,
					name: binding.name,
					location: range$1(node)
				});
				node = initializer.node;
			}
			return undefined;
		};
		graphqlDocumentSource = (node, index) => {
			const dependencies = [];
			const loc = graphqlSourceObjectValue(semanticFinalObjectProperty(node, "loc"), index, dependencies);
			const source = loc === undefined ? undefined : graphqlSourceObjectValue(semanticFinalObjectProperty(loc, "source"), index, dependencies);
			return source !== undefined && graphqlContainerOwnership(node, index, dependencies) ? {
				source,
				dependencies
			} : undefined;
		};
		graphqlContainerOwnership = (document, index, dependencies) => {
			const state = index.bindings;
			let node = document;
			for (;;) {
				const parent = state.parentsByNode.get(node);
				if (parent === undefined) return false;
				if (t.isObjectProperty(parent) && parent.value === node) {
					const object = state.parentsByNode.get(parent);
					if (!t.isObjectExpression(object)) return false;
					node = object;
				} else if (t.isArrayExpression(parent) || unwrapJavaScriptExpression(parent).node === node) node = parent;
				else if (t.isExpressionStatement(parent)) return true;
				else if (t.isVariableDeclarator(parent) && parent.init === node) {
					if (!t.isIdentifier(parent.id)) return false;
					const owner = graphqlPrivateBinding(parent.id, state, index.sourceType);
					if (owner?.initializer.node !== node) return false;
					const { binding } = owner;
					dependencies.push({
						bindingId: binding.bindingId,
						name: binding.name
					});
					return true;
				} else return false;
			}
		};
		graphqlDocumentOperations = (node, operation) => {
			if (operation !== undefined) return [operation];
			if (semanticFinalObjectStringProperty(node, "kind") !== "Document") return [];
			const definitions = semanticFinalObjectProperty(node, "definitions");
			return t.isArrayExpression(definitions) ? definitions.elements.flatMap((definition) => {
				const recovered = t.isObjectExpression(definition) ? graphqlOperationFromDocumentNode(definition) : undefined;
				return recovered === undefined ? [] : [recovered];
			}) : [];
		};
		graphqlOperationKey = (operation) => `${operation.mechanism}:${operation.value}`;
		graphqlOperationFromTemplate = (node) => {
			for (const quasi of node.quasis) {
				const cooked = quasi.value.cooked;
				if (cooked === undefined || cooked === null) return undefined;
				if (skipGraphqlIgnored(cooked, 0) === cooked.length) continue;
				return graphqlOperationFromText(cooked);
			}
			return undefined;
		};
		createJavaScriptGraphqlScan = (index) => {
			const bodies = new WeakSet();
			const copied = new WeakMap();
			const copies = [];
			const sources = [];
			const retainCopy = ({ source, operations }) => {
				const keys = copied.get(source) ?? new Set();
				for (const operation of operations) keys.add(graphqlOperationKey(operation));
				copied.set(source, keys);
			};
			return {
				inspect: (node) => {
					if (t.isStringLiteral(node)) return bodies.has(node) ? undefined : graphqlOperationFromText(node.value);
					if (t.isTemplateLiteral(node)) return graphqlOperationFromTemplate(node);
					if (!t.isObjectExpression(node)) return undefined;
					const operation = graphqlOperationFromDocumentNode(node);
					if (semanticFinalObjectProperty(node, "loc") !== undefined) {
						const operations = graphqlDocumentOperations(node, operation);
						const source = operations.length === 0 ? undefined : graphqlDocumentSource(node, index);
						if (source !== undefined) {
							copies.push({
								...source,
								operations
							});
						}
					}
					const owned = graphqlSourceBodyLiterals(node);
					if (owned !== undefined) {
						for (const body of owned) bodies.add(body);
						const body = semanticFinalObjectProperty(node, "body");
						const recovered = t.isStringLiteral(body) ? graphqlOperationFromText(body.value) : undefined;
						if (t.isStringLiteral(body) && recovered !== undefined) sources.push({
							source: node,
							node: body,
							operation: recovered
						});
					}
					return operation;
				},
				*finish() {
					if (sources.length > 0 && copies.length > 0) {
						const references = yield* index.referencesSteps();
						for (const copy of provenGraphqlSourceCopiesSteps(copies, references)) {
							if (copy !== undefined) retainCopy(copy);
							yield;
						}
					}
					for (const { source, node, operation } of sources) yield copied.get(source)?.has(graphqlOperationKey(operation)) ? undefined : {
						node,
						...operation
					};
					sources.length = 0;
					copies.length = 0;
				}
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRpcEndpoints.js
var TRPC_HOOK_METHODS, TRPC_REQUEST_METHODS, TRPC_SUBSCRIPTION_CALLBACKS, TRPC_CLIENT_FACTORIES, TRPC_URL_LINKS, TRPC_SOURCE_MARKERS, BROWSER_GLOBAL_NAMES, PROCEDURE_SEGMENT, memberPath, objectKeys, rpcFactoryName, isJavaScriptRpcClientFactory, trpcLinkUrl, createJavaScriptRpcScan;
function init_javascriptRpcEndpoints() {
	return (init_javascriptRpcEndpoints = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptGraphqlOperations();
		TRPC_HOOK_METHODS = new Set([
			"useQuery",
			"useSuspenseQuery",
			"useInfiniteQuery",
			"useSuspenseInfiniteQuery",
			"usePrefetchQuery",
			"usePrefetchInfiniteQuery",
			"useMutation",
			"useSubscription",
			"queryOptions",
			"infiniteQueryOptions",
			"mutationOptions",
			"subscriptionOptions"
		]);
		TRPC_REQUEST_METHODS = new Set(["query", "mutate"]);
		TRPC_SUBSCRIPTION_CALLBACKS = new Set([
			"onStarted",
			"onData",
			"onError",
			"onStopped",
			"onComplete",
			"onConnectionStateChange"
		]);
		TRPC_CLIENT_FACTORIES = new Set(["createTRPCClient", "createTRPCProxyClient"]);
		TRPC_URL_LINKS = new Set([
			"httpLink",
			"httpBatchLink",
			"httpBatchStreamLink",
			"httpSubscriptionLink"
		]);
		TRPC_SOURCE_MARKERS = [
			"TRPCClientError",
			"trpc-accept",
			"/trpc"
		];
		BROWSER_GLOBAL_NAMES = new Set([
			"window",
			"self",
			"globalThis",
			"document",
			"navigator",
			"location",
			"history",
			"console",
			"performance",
			"screen",
			"top",
			"parent",
			"frames"
		]);
		PROCEDURE_SEGMENT = /^[A-Za-z_$][\w$]*$/u;
		memberPath = (callee) => {
			const reversed = [];
			let current = callee;
			while (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
				const property = semanticStaticPropertyKey(current.property, current.computed);
				if (property === null || !PROCEDURE_SEGMENT.test(property)) return undefined;
				reversed.push(property);
				current = current.object;
			}
			return {
				root: current,
				properties: reversed.reverse()
			};
		};
		objectKeys = (node) => t.isObjectExpression(node) ? node.properties.flatMap((property) => {
			if (!t.isObjectProperty(property) && !t.isObjectMethod(property)) return [];
			const key = semanticStaticPropertyKey(property.key, property.computed);
			return key === null ? [] : [key];
		}) : [];
		rpcFactoryName = (callee) => {
			let current = unwrapJavaScriptExpression(callee).node;
			while (t.isSequenceExpression(current)) {
				const last = current.expressions.at(-1);
				if (last === undefined) return "";
				current = unwrapJavaScriptExpression(last).node;
			}
			return calleeName(current);
		};
		isJavaScriptRpcClientFactory = (node) => {
			const call = unwrapJavaScriptExpression(node).node;
			return (t.isCallExpression(call) || t.isOptionalCallExpression(call)) && TRPC_CLIENT_FACTORIES.has(rpcFactoryName(call.callee).split(".").pop() ?? "");
		};
		trpcLinkUrl = (node) => {
			const name = rpcFactoryName(node.callee);
			const factory = name.slice(name.lastIndexOf(".") + 1);
			if (!TRPC_URL_LINKS.has(factory)) return undefined;
			const options = node.arguments[0];
			if (!t.isObjectExpression(options)) return undefined;
			const url = semanticFinalObjectStringProperty(options, "url");
			return url === undefined ? undefined : {
				value: url,
				mechanism: `trpc:link:${factory}`
			};
		};
		createJavaScriptRpcScan = (source, clientRoots, index) => {
			let marker;
			const hasMarker = () => marker ??= TRPC_SOURCE_MARKERS.some((value) => source.includes(value));
			const graphql = createJavaScriptGraphqlScan(index);
			const procedure = (node) => {
				const path = memberPath(node.callee);
				if (path === undefined || t.isThisExpression(path.root)) return undefined;
				const bound = clientRoots.has(path.root);
				if (t.isIdentifier(path.root) && BROWSER_GLOBAL_NAMES.has(path.root.name) && index.bindingForReferenceAt(path.root) === undefined) return undefined;
				const method = path.properties[path.properties.length - 1];
				const segments = path.properties.slice(0, -1);
				const first = segments[0];
				if (method === undefined || first === undefined) return undefined;
				if (!bound && segments.includes("endpoints")) return undefined;
				const recognized = TRPC_HOOK_METHODS.has(method) ? true : TRPC_REQUEST_METHODS.has(method) ? bound || segments.length >= 2 && hasMarker() : method === "subscribe" && (bound || hasMarker()) && objectKeys(node.arguments[1]).some((key) => TRPC_SUBSCRIPTION_CALLBACKS.has(key));
				return recognized ? {
					value: segments.join("."),
					mechanism: `trpc:procedure:${method}`
				} : undefined;
			};
			return {
				inspect: (node) => {
					if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) return trpcLinkUrl(node) ?? procedure(node);
					return graphql.inspect(node);
				},
				finish: graphql.finish
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptElectronAppPathChanges.js
var isSetterPath, createSemanticElectronAppPathChangeQuery;
function init_javascriptElectronAppPathChanges() {
	return (init_javascriptElectronAppPathChanges = __esmMin((() => {
		init_javascriptAstValues();
		init_javascriptSemanticAliasSelections();
		init_javascriptSemanticObjectReferences();
		init_javascriptSemanticProjectedSources();
		init_javascriptSemanticReturnedReferences();
		init_javascriptSemanticResourceLimits();
		init_javascriptSemanticState();
		init_javascriptSemanticReferenceSources();
		init_javascriptSemanticRequireOrigin();
		init_javascriptModuleDeclaration();
		init_javascriptCommonJsExportReceivers();
		init_javascriptSemanticTraversal();
		isSetterPath = (path) => path.length >= 2 && path.every((segment, index) => semanticAliasSelectionChoices(segment).some((key) => key === null || (index < 2 ? key === ["app", "setAppPath"][index] : [
			"call",
			"apply",
			"bind"
		].includes(String(key)))));
		createSemanticElectronAppPathChangeQuery = (state, exportPath, interop) => {
			const directReturns = createSemanticReturnedReferences(state, "direct-call");
			const awaitedReturns = createSemanticReturnedReferences(state, "awaited-call");
			let commonJsReceivers;
			const possiblePath = (root, escaping = false, projection = [], ownEnumerable = false) => {
				const pending = [];
				const seen = new WeakMap();
				let scheduled = 0;
				let widened = false;
				const enqueue = (candidate) => {
					const node = unwrapJavaScriptExpression(candidate.node).node;
					if (!widened && scheduled >= 512) {
						state.valueResourceLimits.add("alias-selections");
						widened = true;
					}
					if (widened) candidate = {
						node,
						path: undefined,
						awaitDepths: candidate.awaitDepths.length > 0 ? [0] : [],
						...candidate.escaping ? { escaping: true } : {}
					};
					const capturedSelections = semanticNormalizeCapturedSelections(candidate.capturedSelections, candidate.path?.length);
					const key = JSON.stringify([
						candidate.path,
						candidate.readAt?.start,
						candidate.readAt?.end,
						capturedSelections?.map(({ at, depth, ownEnumerable }) => [
							at.start,
							at.end,
							depth,
							ownEnumerable
						]),
						candidate.awaitDepths,
						candidate.escaping
					]);
					const contexts = seen.get(node) ?? new Set();
					if (contexts.has(key)) return;
					scheduled++;
					contexts.add(key);
					seen.set(node, contexts);
					pending.push({
						...candidate,
						node,
						capturedSelections
					});
				};
				enqueue({
					node: root,
					path: projection,
					awaitDepths: [],
					...escaping ? { escaping: true } : {},
					...ownEnumerable ? { capturedSelections: [{
						at: root,
						depth: 1,
						ownEnumerable: true
					}] } : {}
				});
				while (pending.length > 0) {
					const current = pending.pop();
					if (widened && current.path !== undefined) {
						enqueue(current);
						continue;
					}
					const { node, path } = current;
					const binding = t.isIdentifier(node) ? resolveSemanticBindingState(state, node, node.name) : undefined;
					const selected = binding === undefined || path === undefined ? undefined : semanticProjectedSourceFactsAtRead(binding, node, path, state, false, current.readAt ?? node, current.capturedSelections);
					const exported = !t.isIdentifier(node) || binding?.directOrigins.length || binding?.initializers.some((source) => t.isCallExpression(unwrapJavaScriptExpression(source.node).node)) ? exportPath(node) : undefined;
					if (current.escaping && path?.length === 0 && exported !== undefined && (exported.length === 0 || exported.length === 1 && exported[0] === "app")) {
						enqueue({
							...current,
							path: exported.length === 0 ? ["app", "setAppPath"] : ["setAppPath"]
						});
					}
					if (exported !== undefined && selected?.retainsOrigin !== false && (path === undefined ? exported.length === 0 || exported.length === 1 && exported[0] === "app" || isSetterPath(exported) : isSetterPath([...exported, ...path]))) return true;
					if (t.isMemberExpression(node) || t.isOptionalMemberExpression(node)) {
						enqueue({
							...current,
							node: node.object,
							path: path === undefined ? undefined : [semanticStaticPropertyKey(node.property, node.computed), ...path],
							readAt: current.readAt ?? node,
							capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, 1)
						});
					} else if (t.isIdentifier(node)) {
						if (binding === undefined) continue;
						const sources = selected?.sources;
						if (sources === undefined) {
							for (const sources of [binding.initializers, binding.referenceInitializers]) for (const source of sources) {
								if (semanticReferenceSourcesInactive(source, state)) continue;
								enqueue({
									...current,
									node: source.node,
									path: path === undefined ? undefined : [...source.projection, ...path]
								});
							}
							for (const effect of binding.memberWrites) for (const source of effect.assignedSources ?? []) {
								if (semanticReferenceSourcesInactive(source, state)) continue;
								enqueue({
									...current,
									node: source.node,
									path: undefined
								});
							}
							continue;
						}
						for (const source of sources) enqueue({
							...current,
							...source,
							readAt: path?.length === 0 ? undefined : current.readAt ?? node,
							capturedSelections: [...semanticShiftCapturedSelections(current.capturedSelections, source.path.length - (path?.length ?? 0)) ?? [], ...source.capturedSelections ?? []]
						});
					} else if (t.isAwaitExpression(node)) {
						enqueue({
							...current,
							node: node.argument,
							awaitDepths: [...new Set([...current.awaitDepths, path?.length ?? 0])].sort((left, right) => left - right)
						});
					} else if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
						const returned = current.awaitDepths.includes(path?.length ?? 0) ? awaitedReturns : directReturns;
						for (const source of returned(node.callee, node).references) enqueue({
							...current,
							node: source.node,
							path: path === undefined ? undefined : [...source.projection, ...path],
							capturedSelections: semanticShiftCapturedSelections(current.capturedSelections, source.projection.length)
						});
					} else if (t.isConditionalExpression(node) || t.isLogicalExpression(node)) {
						enqueue({
							...current,
							node: t.isConditionalExpression(node) ? node.consequent : node.left
						});
						enqueue({
							...current,
							node: t.isConditionalExpression(node) ? node.alternate : node.right
						});
					} else if (t.isSequenceExpression(node)) {
						const last = node.expressions.at(-1);
						if (last !== undefined) enqueue({
							...current,
							node: last
						});
					} else if (t.isAssignmentExpression(node)) {
						for (const source of assignmentValueSources(node)) enqueue({
							...current,
							node: source
						});
					} else if ((t.isObjectExpression(node) || t.isArrayExpression(node)) && (path === undefined || path.length > 0 || current.escaping)) {
						const [key, ...remaining] = path?.length === 0 ? [null] : path ?? [null];
						for (const choice of semanticAliasSelectionChoices(key)) {
							const sources = t.isObjectExpression(node) ? semanticObjectPropertyReferences(node, [choice], state) : semanticArrayPropertyReferences(node, [choice]);
							for (const source of sources) if (!source.inherited || !current.capturedSelections?.some((capture) => capture.depth === 1 && capture.ownEnumerable)) enqueue({
								...current,
								node: source.node,
								path: path === undefined ? undefined : [...source.path, ...remaining],
								awaitDepths: current.awaitDepths.filter((depth) => depth !== path?.length),
								capturedSelections: semanticCapturedSelectionsAfterPropertyRead(current.capturedSelections, source)
							});
						}
					}
				}
				return false;
			};
			return (node) => {
				if ((t.isCallExpression(node) || t.isOptionalCallExpression(node)) && (possiblePath(node.callee) || interop.intrinsicInvocation(node, (callee) => possiblePath(callee) ? ["electron-app-path-change"] : interop.intrinsicPath(callee))?.path[0] === "electron-app-path-change")) return true;
				if (semanticRuntimeExportValueSources(node).some((value) => possiblePath(value, true))) return true;
				const exported = commonJsRuntimeExportValues(node, state);
				if (!exported.some(({ value, iterationSource }) => value !== null || iterationSource !== undefined) || !t.isAssignmentExpression(node) && !t.isCallExpression(node)) return false;
				const receivers = commonJsReceivers ??= completeSemanticSteps(indexCommonJsExportReceiversSteps(state));
				return exported.some(({ exportedName, value, projection, ownEnumerable, iterationSource }) => commonJsExportApplicability(receivers.get(node), exportedName) !== "detached" && (value !== null ? possiblePath(value, true, projection, ownEnumerable) : iterationSource !== undefined && possiblePath(iterationSource, true)));
			};
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptSemanticAnalysis.js
function* indexSemanticAmbientWritesSteps(state) {
	if (indexedAmbientWriteStates.has(state)) return;
	yield* indexJavaScriptAmbientWritesSteps(state.program, state, createSemanticOpaqueGlobalObserver(state), (node) => observePossibleCommonJsDelegateWrite(node, state));
	if (state.opaqueEffects.globalSites.length > 0) clearSemanticValueCaches(state);
	indexedAmbientWriteStates.add(state);
}
/** Index alias-aware mutation facts only for consumers that request them. */
function* indexSemanticMemberMutationFactsSteps(state) {
	if (indexedMemberMutationStates.has(state)) return;
	yield* indexSemanticAmbientWritesSteps(state);
	yield* collectSemanticMemberMutationsSteps(state.program, state, (site, reference, path) => referenceEffectsMayHaveChanged(state, site, reference, path));
	indexedMemberMutationStates.add(state);
	invalidateSemanticRequireDelegateWrites(state);
}
/** Share the lexical index with bounded, demand-driven boundary analyses. */
function* indexJavaScriptBindingsSteps(program) {
	const state = createState(program);
	yield* collectDefinitionsSteps(program, state);
	yield* indexSemanticAmbientWritesSteps(state);
	return state;
}
/**
* Recover semantics from a parsed artifact with a yield between analysis
* phases, so a caller can serve control messages within one large file.
* Each phase completes before the next starts; results equal the synchronous
* form.
*/
function* analyzeParsedJavaScriptSemanticsSteps(file, staticImportResolutionMode = "import", expressionNodeBudget) {
	const state = createState(file.program, staticImportResolutionMode);
	yield* collectDefinitionsSteps(file.program, state);
	yield* indexSemanticAmbientWritesSteps(state);
	yield* indexSemanticMemberMutationFactsSteps(state);
	const commonJsReceivers = yield* indexCommonJsExportReceiversSteps(state);
	yield* traverseJavaScriptAstSteps(file.program, { enter: (node) => collectSemanticModuleLink(node, state, commonJsReceivers) });
	yield;
	const references = yield* collectSemanticReferencesSteps(file.program, state);
	const parserPartial = file.errors.length > 0;
	const bindings = immutableSemanticBindings(state);
	yield;
	const callables = collectSemanticReturns(state, parserPartial);
	yield;
	const moduleLinks = resolveSemanticModuleCallables(state, callables, bindings);
	const derived = yield* collectJavaScriptDerivedSemanticsSteps(file.program, state, callables, references, parserPartial, expressionNodeBudget);
	const coverage = semanticCoverage(parserPartial, [...new Set([...state.valueResourceLimits, ...state.getterResourceLimits])].sort(), [...state.returnedReferenceWidenings].map(range$1));
	return {
		schema: "JavaScriptSemanticIR",
		scopes: immutableSemanticScopes(state),
		bindings,
		callables,
		references,
		moduleLinks,
		...derived,
		coverage: derived.expressionFlowsTruncated ? {
			...coverage,
			status: "partial",
			omittedCount: null
		} : coverage,
		limitations: [
			...derived.expressionFlowsTruncated ? ["The offered semantic node capacity bounded expression dependencies; omitted influence remains unknown."] : [],
			...state.valueResourceLimits.has("alias-selections") ? [semanticResourceLimitReason("alias-selections")] : [],
			...state.returnedReferenceWidenings.size > 0 ? [RETURNED_REFERENCE_WIDENING_LIMITATION] : [],
			...[...state.getterResourceLimits].sort().map(semanticResourceLimitReason),
			...parserPartial ? ["The parser recovered from syntax errors; affected bindings are partial."] : [],
			...hasUncertainTypeOnlyModuleSideEffect(file.program) ? ["Compiler options are unavailable; inline type-only imports or re-exports may preserve a module side-effect dependency."] : [],
			"Values and aliases were recovered from inert syntax only; no JavaScript was executed.",
			"Return sites include only direct callable returns; nested callable returns remain separate.",
			"Local call, argument, return, and closure relations are static candidates and do not prove runtime invocation.",
			"Promise ownership covers explicit unshadowed Promise construction, static factories, aggregation, chaining, and await syntax only.",
			"Cross-function mutation and dynamic property resolution remain unknown."
		]
	};
}
/**
* Index bindings and classify receivers from one definitions pass. Receiver
* facts read the definitions-only phase. Consumers request ambient writes and
* lexical references only when needed; each optional index is built once.
*/
function* indexJavaScriptBindingsWithReceiversSteps(program, hostContext) {
	const state = createState(program);
	if (hostContext === "commonjs-wrapper") {
		const scope = currentSemanticScope(state.scopes);
		const binding = {
			...createBinding(scope, "require", "parameter", false),
			hostOrigin: "commonjs-wrapper"
		};
		scope.bindings.set(binding.name, binding);
		state.bindingsById.set(binding.bindingId, binding);
	}
	yield* collectDefinitionsSteps(program, state);
	const receivers = yield* classifyDefinitionReceiversSteps(program, state);
	let references;
	return {
		sourceType: program.sourceType,
		bindings: state,
		receivers,
		*indexAmbientWritesSteps() {
			yield* indexSemanticAmbientWritesSteps(state);
		},
		*indexMemberMutationFactsSteps() {
			yield* indexSemanticMemberMutationFactsSteps(state);
		},
		bindingForReferenceAt(referenceNode) {
			const { root } = semanticReferenceRoot(referenceNode);
			return t.isIdentifier(root) ? resolveSemanticBindingState(state, root, root.name) : undefined;
		},
		effectsForReferenceAt(site, referenceNode, propertyPath) {
			return semanticReferenceEffectsAtSite(state, site, referenceNode, propertyPath);
		},
		effectsForReferenceWithinActivationAt(site, referenceNode, propertyPath) {
			return semanticReferenceEffectsAtSite(state, site, referenceNode, propertyPath, semanticEffectTimingWithinActivation);
		},
		referenceMayHaveChangedAt(site, referenceNode, propertyPath) {
			if (!indexedMemberMutationStates.has(state)) return true;
			return referenceEffectsMayHaveChanged(state, site, referenceNode, propertyPath);
		},
		*referencesSteps() {
			references ??= yield* collectSemanticReferencesSteps(program, state);
			return references;
		}
	};
}
function* classifyDefinitionReceiversSteps(program, state) {
	const facts = new Map();
	const extensionStateReads = [];
	const roots = new Set();
	const clients = new Map();
	const classifyRpcRoot = (node) => {
		if (!t.isMemberExpression(node) && !t.isOptionalMemberExpression(node)) return;
		const root = node.object;
		if (!t.isIdentifier(root)) return;
		const binding = resolveSemanticBindingState(state, root, root.name);
		if (binding === undefined) return;
		let client = clients.get(binding.bindingId);
		if (client === undefined) {
			const initializer = semanticStableInitializer(binding, state);
			client = initializer !== undefined && initializer.projection.length === 0 && isJavaScriptRpcClientFactory(initializer.node);
			clients.set(binding.bindingId, client);
		}
		if (client) roots.add(root);
	};
	const classifyOpenReceiver = (node) => {
		if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return;
		const callee = unwrapJavaScriptExpression(node.callee).node;
		if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee)) return;
		const object = unwrapJavaScriptExpression(callee.object).node;
		const method = semanticStaticPropertyKey(callee.property, callee.computed);
		if (method === "get") {
			if (isConfigurationReceiver(state, object)) facts.set(node.start ?? -1, "configuration");
			else if (isExtensionStateMember(object)) extensionStateReads.push(node.start ?? -1);
			return;
		}
		if (method !== "open" || !t.isIdentifier(object)) return;
		const receiver = object.name;
		const binding = resolveSemanticBindingState(state, node, receiver);
		if (binding === undefined) {
			if (semanticResolutionBlocked(state, node, receiver)) return;
			const fact = openGlobalFact(receiver);
			if (fact !== undefined) facts.set(node.start ?? -1, fact);
			return;
		}
		facts.set(node.start ?? -1, "local");
		if (receiver === "indexedDB" || receiver === "caches") {
			facts.set(node.start ?? -1, receiver === "indexedDB" ? "local-indexed-db" : "local-cache-storage");
			return;
		}
		if (binding.mutable || binding.initializers.length !== 1) return;
		const initializerSource = binding.initializers[0]?.node;
		if (initializerSource === undefined) return;
		const initializer = unwrapJavaScriptExpression(initializerSource).node;
		if (!t.isIdentifier(initializer)) return;
		const initializerBinding = resolveSemanticBindingState(state, initializer, initializer.name);
		if (initializerBinding !== undefined) {
			if (initializer.name === "indexedDB" || initializer.name === "caches") {
				const localFact = initializer.name === "indexedDB" ? "local-indexed-db" : "local-cache-storage";
				facts.set(node.start ?? -1, localFact);
				if (initializerBinding.mutable || initializerBinding.initializers.length !== 1) return;
				const nestedSource = initializerBinding.initializers[0]?.node;
				if (nestedSource === undefined) return;
				const nested = unwrapJavaScriptExpression(nestedSource).node;
				if (t.isIdentifier(nested)) {
					const nestedFact = resolveGlobalAliasFact(state, initializer, nested.name);
					if (nestedFact !== undefined) facts.set(node.start ?? -1, nestedFact);
				}
			} else if (initializer.name === "window") {
				facts.set(node.start ?? -1, "local");
			}
			return;
		}
		const aliasFact = resolveGlobalAliasFact(state, initializer, initializer.name);
		if (aliasFact !== undefined) facts.set(node.start ?? -1, aliasFact);
	};
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node) => {
		classifyRpcRoot(node);
		classifyOpenReceiver(node);
	} });
	if (extensionStateReads.length > 0 && importsVsCodeModule(state)) for (const start of extensionStateReads) facts.set(start, "extension-state");
	return {
		openReceivers: facts,
		rpcClientRoots: roots
	};
}
function* indexJavaScriptElectronIdentitySteps(program, state) {
	const facts = new Map();
	const interop = createSemanticModuleInterop(state);
	const writes = new SemanticPropertyPathCoverage();
	let collectedWrites = false;
	const exportsByBinding = new Map();
	const rootOrigin = (root) => {
		if (t.isIdentifier(root)) {
			if (semanticResolutionBlocked(state, root, root.name)) return undefined;
			const binding = resolveSemanticBindingState(state, root, root.name);
			if (binding === undefined) return undefined;
			let exported = exportsByBinding.get(binding.bindingId);
			if (exported === undefined) {
				exported = electronExport(binding, state, interop);
				exportsByBinding.set(binding.bindingId, exported);
			}
			return collectedWrites && interop.invalidated(binding) ? undefined : exported ?? undefined;
		}
		const wrapped = interop.callOrigin(root);
		const origin = wrapped === undefined ? electronRequireOrigin(root, state)?.origin : collectedWrites && interop.invalidatedCall(root) ? undefined : wrapped.origin;
		return origin !== undefined && ELECTRON_MODULE.test(origin.specifier) ? electronExportPath(origin.importedPath) : undefined;
	};
	const rootExport = (root) => {
		if (state.opaqueEffects.byScope.size > 0 && t.isIdentifier(root)) {
			const binding = resolveSemanticBindingState(state, root, root.name);
			if (binding !== undefined && semanticOpaqueBindingReadMayHaveChanged(binding, root, state)) return undefined;
		}
		return rootOrigin(root);
	};
	yield* collectJavaScriptIdentityWritesSteps(program, state.erasedSyntaxNodes, (node, kind) => {
		if (kind === "opaque-call") return [interop.opaqueMutationPath(node)];
		const { root, members } = electronMemberPath(node);
		const exported = kind === "binding" ? undefined : rootOrigin(root);
		const path = exported === undefined ? interop.intrinsicPath(root) ?? (kind === "member" ? interop.boundIntrinsic(root)?.path : undefined) : ["electron", ...exported];
		return path === undefined ? [] : [[...path, ...members]];
	}, interop.intrinsicInvocation, interop.staticString, interop.isFreshObject, (node, path) => {
		if (path[0] === "electron") writes.retain(path);
		else interop.retainWrite(node, path);
	});
	collectedWrites = true;
	const intactExport = (path) => ELECTRON_MODULE.test(path[0] ?? "") && !writes.covers(["electron", ...path.slice(1)]);
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node) => {
		if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node) && !t.isNewExpression(node)) return;
		const { root, members } = electronMemberPath(node.callee);
		const exported = rootExport(root);
		if (exported !== undefined && intactExport([
			"electron",
			...exported,
			...members
		])) facts.set(root.start ?? -1, exported);
	} });
	const invocationPath = (node) => {
		const invocation = interop.intrinsicInvocation(node, (callee) => {
			const { root, members } = electronMemberPath(callee);
			const exported = rootExport(root);
			if (exported !== undefined && members.every((member) => member !== null) && intactExport([
				"electron",
				...exported,
				...members
			])) return [
				"electron",
				...exported,
				...members
			];
			return interop.intrinsicPath(callee);
		});
		return invocation?.path[0] === "electron" ? invocation.path.slice(1) : undefined;
	};
	return {
		bindings: facts,
		intactExport,
		exportPath: rootExport,
		invocationPath,
		mayChangeAppPath: createSemanticElectronAppPathChangeQuery(state, rootOrigin, interop)
	};
}
function* collectDefinitionsSteps(program, state) {
	const stack = [currentSemanticScope(state.scopes)];
	const openedScopes = new WeakMap();
	const assignments = [];
	const opaqueCandidates = [];
	const displacedVarInitializers = [];
	const thrownValues = [];
	const legacyBlockFunctions = [];
	let needsPrototypeFacts = false;
	const functionBodies = [];
	yield* traverseJavaScriptAstSteps(program, {
		enter: (node, parent, readAncestors) => {
			if (parent !== null) state.parentsByNode.set(node, parent);
			if (parent !== null && state.erasedSyntaxNodes.has(parent) || isErasedJavaScriptValueChild(node, parent)) {
				state.erasedSyntaxNodes.add(node);
				return;
			}
			if (t.isWithStatement(node) || t.isForInStatement(node) || t.isForOfStatement(node)) needsPrototypeFacts = true;
			let parentScope = currentSemanticScope(stack);
			if (semanticComputedMethodKey(parent ?? undefined, node) && parentScope.parentScopeId !== null) {
				const keyScope = state.scopesById.get(parentScope.parentScopeId);
				if (keyScope !== undefined) {
					stack.push(keyScope);
					openedScopes.set(node, 1);
					parentScope = keyScope;
				}
			}
			if (parent !== null && t.isWithStatement(parent) && parent.body === node) {
				const dynamicScope = {
					scopeId: `${semanticScopeId("block", parent)}:with`,
					parentScopeId: parentScope.scopeId,
					kind: "block",
					location: range$1(parent),
					bindingsComplete: false,
					bindings: new Map(),
					dynamicWithStatement: parent
				};
				state.scopes.push(dynamicScope);
				state.scopesById.set(dynamicScope.scopeId, dynamicScope);
				stack.push(dynamicScope);
				openedScopes.set(node, 1);
				parentScope = dynamicScope;
			}
			bindOuterDeclaration(node, parentScope, state);
			if (t.isFunctionDeclaration(node) && node.id != null && parentScope.kind === "block") legacyBlockFunctions.push({
				node,
				scope: parentScope
			});
			if (t.isVariableDeclarator(node) && node.init != null) {
				const owner = semanticVariableScope(parentScope, parent, state);
				if (owner !== parentScope) displacedVarInitializers.push({
					node,
					scope: parentScope,
					owner
				});
			}
			const nested = nestedScope(node, parent, parentScope, state);
			if (nested !== undefined) {
				stack.push(nested);
				openedScopes.set(node, (openedScopes.get(node) ?? 0) + 1);
				if (t.isBlockStatement(node) && t.isFunction(parent)) functionBodies.push({
					body: node,
					scope: nested,
					parameters: runtimeFunctionParameters(parent)
				});
			}
			const scope = currentSemanticScope(stack);
			if (parent === null || openedScopes.has(node)) state.scopeByNode.set(node, scope);
			collectSemanticCallable({
				node,
				parent,
				containerScope: parentScope,
				bodyScope: nested,
				state
			});
			bindInnerDeclaration(node, parent, scope, state);
			if (t.isThrowStatement(node)) thrownValues.push({
				node,
				ancestors: readAncestors()
			});
			if (t.isIdentifier(node) && globalEvalRoots.has(node.name)) state.opaqueEffects.mayReferenceGlobalEval = true;
			if (t.isCallExpression(node) && t.isIdentifier(unwrapJavaScriptExpression(node.callee).node, { name: "eval" })) opaqueCandidates.push({
				node,
				scopeId: scope.scopeId
			});
			if (t.isVariableDeclarator(node) && node.init != null && parent !== null && t.isVariableDeclaration(parent, { kind: "var" }) && writeMayBeSkipped(node, readAncestors())) state.conditionallySkippedExpressions.add(node.init);
			if (t.isAssignmentExpression(node) || t.isUpdateExpression(node) || t.isForOfStatement(node) || t.isForInStatement(node)) assignments.push({
				node,
				scope,
				conditionallySkipped: t.isForOfStatement(node) || t.isForInStatement(node) || writeMayBeSkipped(node, readAncestors())
			});
		},
		exit: (node) => {
			for (let count = openedScopes.get(node) ?? 0; count > 0; count--) stack.pop();
		}
	});
	for (const { node, scope, owner } of displacedVarInitializers) {
		for (const identifier of semanticWriteTargets(node.id)) {
			if (!t.isIdentifier(identifier)) continue;
			const selected = resolveSemanticBindingFromScope(scope, identifier.name, state);
			const declared = owner.bindings.get(identifier.name);
			if (selected === undefined || selected === declared || declared === undefined) continue;
			const belongsToDeclaration = (value) => {
				let candidate = value;
				while (candidate !== undefined && candidate !== node) candidate = state.parentsByNode.get(candidate);
				return candidate === node;
			};
			for (let index = 0; index < declared.initializers.length; index++) {
				const initializer = declared.initializers[index];
				if (initializer !== undefined && belongsToDeclaration(initializer.node)) {
					declared.initializers.splice(index, 1);
					index--;
					selected.initializers.push(initializer);
				}
			}
			for (let index = 0; index < declared.referenceInitializers.length; index++) {
				const initializer = declared.referenceInitializers[index];
				if (initializer !== undefined && belongsToDeclaration(initializer.node)) {
					declared.referenceInitializers.splice(index, 1);
					index--;
					selected.referenceInitializers.push({
						...initializer,
						assignment: true
					});
				}
			}
			addAssignment(identifier, null, scope, state, node.init !== null && node.init !== undefined && state.conditionallySkippedExpressions.has(node.init), node);
		}
	}
	for (const { node, ancestors } of thrownValues) {
		let child = node;
		for (let index = ancestors.length - 1; index >= 0; index--) {
			const parent = ancestors[index];
			if (t.isFunction(parent) || t.isClass(parent)) break;
			if (t.isTryStatement(parent) && parent.handler != null && child === parent.block) {
				const scope = state.scopeByNode.get(parent.handler);
				if (scope !== undefined && parent.handler.param != null) bindPattern({
					pattern: parent.handler.param,
					initializer: node.argument,
					scope,
					state,
					mutable: true,
					referenceOnly: true,
					entryBody: parent.handler.body
				});
				break;
			}
			child = parent;
		}
	}
	for (const { node, scope } of legacyBlockFunctions) {
		if (node.id == null || semanticStrictnessAt(state.parentsByNode.get(node) ?? node, state) === "strict") continue;
		let outer = scope.parentScopeId === null ? undefined : state.scopesById.get(scope.parentScopeId);
		while (outer !== undefined) {
			const binding = outer.bindings.get(node.id.name);
			if (binding !== undefined && !binding.declarationKinds.has("var") && binding.kind !== "parameter") break;
			if (outer.kind === "function" || outer.kind === "program" || outer.kind === "static-block") {
				if (binding !== undefined) addAssignment(node.id, node, outer, state, false, node);
				break;
			}
			outer = outer.parentScopeId === null ? undefined : state.scopesById.get(outer.parentScopeId);
		}
	}
	if (needsPrototypeFacts) yield* indexPrototypeUncertaintySteps(program, state);
	for (const [index, { node, scope, conditionallySkipped }] of assignments.entries()) {
		if (index % 64 === 0) yield;
		bindAssignment(node, scope, state, conditionallySkipped);
	}
	for (const [index, { body, scope, parameters }] of functionBodies.entries()) {
		if (index % 64 === 0) yield;
		for (const parameter of parameters) for (const identifier of semanticWriteTargets(t.isTSParameterProperty(parameter) ? parameter.parameter : parameter)) if (t.isIdentifier(identifier)) copyParameterToBody({
			identifier,
			body,
			scope,
			state
		});
	}
	indexSemanticOpaqueEffects(opaqueCandidates, state);
	if (state.opaqueEffects.byScope.size > 0) clearSemanticValueCaches(state);
}
/** Preserve uncertainty when source can change or expose a built-in prototype. */
function* indexPrototypeUncertaintySteps(program, state) {
	const taint = (owner) => {
		if (owner === "Object") state.prototypeRequireMutationObserved = undefined;
		state.prototypeEnumerationMayAffect = undefined;
	};
	const globalOwner = (node) => {
		const value = unwrapJavaScriptExpression(node).node;
		for (const owner of prototypeOwners) {
			if (isUnmodifiedGlobalReference(value, state, owner)) return owner;
			if (t.isIdentifier(value, { name: owner }) && resolveSemanticBindingState(state, value, owner) === undefined) return owner;
		}
		return undefined;
	};
	const prototypeOwner = (node) => {
		const value = unwrapJavaScriptExpression(node).node;
		return (t.isMemberExpression(value) || t.isOptionalMemberExpression(value)) && semanticStaticPropertyKey(value.property, value.computed) === "prototype" ? globalOwner(value.object) : undefined;
	};
	const objectMethod = (node) => {
		const callee = unwrapJavaScriptExpression(node).node;
		return (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) && globalOwner(callee.object) === "Object" ? semanticStaticPropertyKey(callee.property, callee.computed) ?? undefined : undefined;
	};
	const mutators = new Set([
		"defineProperty",
		"defineProperties",
		"setPrototypeOf"
	]);
	yield* traverseJavaScriptValueAstSteps(program, state.erasedSyntaxNodes, { enter: (node, parent) => {
		const write = semanticWriteSiteTarget(node);
		if (write !== null) {
			for (const target of semanticWriteTargets(write)) {
				const value = unwrapJavaScriptExpression(target).node;
				if (t.isMemberExpression(value) || t.isOptionalMemberExpression(value)) {
					const owner = prototypeOwner(value.object) ?? globalOwner(value.object);
					if (owner !== undefined) taint(owner);
				} else {
					const owner = globalOwner(value);
					if (owner !== undefined) taint(owner);
				}
			}
		}
		if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
			const method = objectMethod(node.callee);
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (t.isMemberExpression(callee) || t.isOptionalMemberExpression(callee)) {
				const owner = prototypeOwner(callee.object);
				if (owner !== undefined) taint(owner);
			}
			for (const [index, argument] of node.arguments.entries()) {
				const owner = prototypeOwner(argument) ?? globalOwner(argument);
				if (owner === undefined) continue;
				if (method !== undefined && mutators.has(method) && index !== 0) continue;
				taint(owner);
			}
		}
		const owner = prototypeOwner(node) ?? globalOwner(node);
		if (owner === undefined || parent === null) return;
		if ((t.isMemberExpression(parent) || t.isOptionalMemberExpression(parent)) && parent.object === node) return;
		if ((t.isCallExpression(parent) || t.isOptionalCallExpression(parent)) && parent.arguments.includes(node)) return;
		if (t.isIdentifier(node) && semanticReferenceRole(node, parent, state.parentsByNode.get(parent)) === null) return;
		taint(owner);
	} });
}
var analyzeJavaScriptSemantics, analyzeParsedJavaScriptReferences, indexedAmbientWriteStates, indexedMemberMutationStates, visitSemanticReferenceEffectsAtSite, referenceEffectsMayHaveChanged, semanticReferenceEffectsAtSite, semanticReferenceRoot, semanticPathsOverlap, analyzeParsedJavaScriptSemantics, isExtensionStateMember, importsVsCodeModule, isConfigurationAccessorCall, isConfigurationReceiver, openGlobalFact, resolveGlobalAliasFact, electronExport, electronRequireOrigin, bindingOrigin, createState, globalEvalRoots, prototypeOwners, copyParameterToBody, writeMayBeSkipped, bindOuterDeclaration, bindInnerDeclaration, bindImportEquals, hasIncomingValue, bindAssignment, mappedArgumentsOwner, semanticStrictnessAt, bindMappedArgumentWrite, nestedScope, functionNameScope, scopeKind, functionParametersHaveExpressions, bindImports, bindFunctionLocals, bindPattern, addBinding, createBinding, addAssignment;
function init_javascriptSemanticAnalysis() {
	return (init_javascriptSemanticAnalysis = __esmMin((() => {
		init_javascriptSemanticOpaqueEffects();
		init_javascriptSemanticEvaluationOrder();
		init_javascriptSemanticIr();
		init_javascriptSemanticProjection();
		init_javascriptAstValues();
		init_javascriptSemanticState();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticRequireOrigin();
		init_javascriptBundledRequireOrigin();
		init_javascriptSemanticMemberMutations();
		init_javascriptSemanticMutationInitializers();
		init_javascriptSemanticAmbientWrites();
		init_javascriptModuleDeclaration();
		init_javascriptSemanticReturns();
		init_javascriptSemanticDerivedAnalysis();
		init_javascriptSemanticValues();
		init_javascriptElectronMemberWrites();
		init_javascriptStaticAnalysisHelpers();
		init_javascriptSemanticCoverage();
		init_javascriptSemanticResourceLimits();
		init_javascriptSourceParser();
		init_javascriptRpcEndpoints();
		init_javascriptModuleInterop();
		init_javascriptSemanticPropertyPaths();
		init_javascriptCommonJsExportReceivers();
		init_javascriptElectronAppPathChanges();
		analyzeJavaScriptSemantics = (source) => {
			const file = parseJavaScriptSource(source);
			return file === null ? failedJavaScriptSemanticIr() : analyzeParsedJavaScriptSemantics(file);
		};
		analyzeParsedJavaScriptReferences = (file, name) => {
			const state = createState(file.program);
			completeSemanticSteps(collectDefinitionsSteps(file.program, state));
			return collectSemanticReferences(file.program, state, name);
		};
		indexedAmbientWriteStates = new WeakSet();
		indexedMemberMutationStates = new WeakSet();
		visitSemanticReferenceEffectsAtSite = (state, site, referenceNode, visit, requestedPath, effectTiming = semanticEffectTiming) => {
			const { root, path: inferredPath } = semanticReferenceRoot(referenceNode);
			const memberEffectsIndexed = indexedMemberMutationStates.has(state);
			if (!t.isIdentifier(root)) return {
				bindingId: null,
				resolution: "unknown",
				memberEffectsIndexed
			};
			const lookup = semanticBindingLookupAt(state, root, root.name);
			const binding = "binding" in lookup ? lookup.binding : undefined;
			const blocked = lookup.kind !== "binding" && lookup.kind !== "ambient";
			const resolution = lookup.kind === "binding" ? "resolved" : blocked ? "unknown" : "unbound";
			const path = requestedPath ?? inferredPath;
			const metadata = {
				bindingId: binding?.bindingId ?? null,
				resolution,
				memberEffectsIndexed
			};
			const retain = (kind, node, effectPath) => {
				if (effectPath !== undefined && !semanticPathsOverlap(path, effectPath)) return true;
				return visit({
					kind,
					...effectPath === undefined ? {} : { path: effectPath },
					timing: effectTiming(site, node, state)
				});
			};
			if (binding !== undefined) {
				if (semanticBindingCanBeRebound(binding)) {
					for (const node of semanticOpaqueBindingEffects(binding, state)) if (!retain("binding-write", node)) return metadata;
				}
				for (const node of semanticOpaqueBindingEffects(binding, state, "reference")) if (!retain("escape", node, [])) return metadata;
				for (const node of state.bindingWrites.get(binding.bindingId) ?? []) if (!retain("binding-write", node)) return metadata;
				for (const effect of binding.memberWrites) if (!retain("member-write", effect.node, effect.path)) return metadata;
				for (const effect of binding.escapedPaths) if (!retain("escape", effect.node, effect.path)) return metadata;
			} else if (lookup.kind === "ambient" || lookup.kind === "uncertain-ambient") {
				for (const node of state.ambientBindingWrites.get(root.name) ?? []) if (!retain("ambient-write", node)) return metadata;
				const ambientRoots = createAmbientPathResolver(state, false)(root).paths;
				for (const ambientRoot of ambientRoots) {
					const selectedPath = [...ambientRoot, ...path];
					for (const [kind, effects] of [["member-write", state.ambientWriteEffects], ["escape", state.ambientEscapeEffects]]) for (const effect of effects) if (semanticPathsOverlap(selectedPath, effect.path) && !retain(kind, effect.node, effect.path.slice(ambientRoot.length))) return metadata;
				}
			}
			return metadata;
		};
		referenceEffectsMayHaveChanged = (state, site, referenceNode, propertyPath) => {
			let changed = false;
			const metadata = visitSemanticReferenceEffectsAtSite(state, site, referenceNode, (effect) => {
				changed = effect.timing !== "after";
				return !changed;
			}, propertyPath);
			return metadata.resolution !== "resolved" || changed;
		};
		semanticReferenceEffectsAtSite = (state, site, referenceNode, requestedPath, effectTiming = semanticEffectTiming) => {
			const effects = [];
			const metadata = visitSemanticReferenceEffectsAtSite(state, site, referenceNode, (effect) => {
				effects.push(effect);
				return true;
			}, requestedPath, effectTiming);
			return {
				...metadata,
				effects
			};
		};
		semanticReferenceRoot = (node) => {
			const path = [];
			let current = unwrapJavaScriptExpression(node).node;
			while (t.isMemberExpression(current) || t.isOptionalMemberExpression(current)) {
				const key = semanticStaticPropertyKey(current.property, current.computed);
				path.unshift(key ?? null);
				current = unwrapJavaScriptExpression(current.object).node;
			}
			return {
				root: current,
				path
			};
		};
		semanticPathsOverlap = (left, right) => {
			for (let index = 0; index < Math.min(left.length, right.length); index++) {
				const leftKey = left[index];
				const rightKey = right[index];
				if (leftKey === undefined || rightKey === undefined) return true;
				const leftMatchesRight = typeof rightKey === "string" || typeof rightKey === "number" ? semanticPropertyPathKeyMatches(leftKey, String(rightKey)) : true;
				const rightMatchesLeft = typeof leftKey === "string" || typeof leftKey === "number" ? semanticPropertyPathKeyMatches(rightKey, String(leftKey)) : true;
				if (!leftMatchesRight && !rightMatchesLeft) return false;
			}
			return true;
		};
		analyzeParsedJavaScriptSemantics = (file, staticImportResolutionMode = "import") => completeSemanticSteps(analyzeParsedJavaScriptSemanticsSteps(file, staticImportResolutionMode));
		isExtensionStateMember = (receiver) => (t.isMemberExpression(receiver) || t.isOptionalMemberExpression(receiver)) && (() => {
			const key = semanticStaticPropertyKey(receiver.property, receiver.computed);
			return key === "globalState" || key === "workspaceState";
		})();
		importsVsCodeModule = (state) => [...state.bindingsById.values()].some((binding) => binding.directOrigins.some(({ specifier }) => specifier === "vscode") || semanticRequireOrigin(semanticStableInitializer(binding, state)?.node, state)?.origin.specifier === "vscode");
		isConfigurationAccessorCall = (state, node) => {
			node = unwrapJavaScriptExpression(node).node;
			if (!t.isCallExpression(node) && !t.isOptionalCallExpression(node)) return false;
			const callee = unwrapJavaScriptExpression(node.callee).node;
			if (!t.isMemberExpression(callee) && !t.isOptionalMemberExpression(callee) || semanticStaticPropertyKey(callee.property, callee.computed) !== "getConfiguration") return false;
			const host = unwrapJavaScriptExpression(callee.object).node;
			const matchesSpelling = t.isIdentifier(host) ? host.name === "workspace" : (t.isMemberExpression(host) || t.isOptionalMemberExpression(host)) && semanticStaticPropertyKey(host.property, host.computed) === "workspace";
			if (!matchesSpelling) return false;
			const root = t.isIdentifier(host) ? host : t.isMemberExpression(host) || t.isOptionalMemberExpression(host) ? unwrapJavaScriptExpression(host.object).node : undefined;
			if (!t.isIdentifier(root)) return false;
			const binding = resolveSemanticBindingState(state, root, root.name);
			if (binding === undefined) return !semanticResolutionBlocked(state, root, root.name);
			const initializer = semanticStableInitializer(binding, state);
			const origins = [...binding.directOrigins, ...initializer === undefined ? [] : [semanticRequireOrigin(initializer.node, state)?.origin]];
			return origins.some((origin) => origin?.specifier === "vscode" && (t.isIdentifier(host) ? origin.importedPath.at(-1) === "workspace" || initializer?.projection.at(-1) === "workspace" : origin.importedPath.length === 0 || origin.importedPath.length === 1 && (origin.importedPath[0] === "*" || origin.importedPath[0] === "default")));
		};
		isConfigurationReceiver = (state, receiver) => {
			if (isConfigurationAccessorCall(state, receiver)) return true;
			if (!t.isIdentifier(receiver)) return false;
			const binding = resolveSemanticBindingState(state, receiver, receiver.name);
			const initializer = semanticStableInitializer(binding, state);
			return initializer !== undefined && initializer.projection.length === 0 && isConfigurationAccessorCall(state, initializer.node);
		};
		openGlobalFact = (name) => {
			if (name === "window" || name === "self" || name === "globalThis" || name === "top" || name === "parent" || name === "opener" || name === "frames" || name === "document") return "window";
			if (name === "indexedDB") return "indexed-db";
			if (name === "caches") return "cache-storage";
			return undefined;
		};
		resolveGlobalAliasFact = (state, node, name) => {
			if (resolveSemanticBindingState(state, node, name) !== undefined || semanticResolutionBlocked(state, node, name)) return undefined;
			return openGlobalFact(name);
		};
		electronExport = (binding, state, interop) => {
			const reassigned = binding.definitions.some(({ kind }) => kind === "assignment");
			const converted = interop.origin(binding);
			if (reassigned && converted === undefined) return null;
			const directOrigin = converted?.origin ?? bindingOrigin(binding, state);
			const initializer = semanticStableInitializer(binding, state);
			if (directOrigin === undefined && initializer === undefined) return null;
			const provenance = directOrigin === undefined ? evaluateSemanticProvenance(binding, state) : undefined;
			const origin = directOrigin ?? (provenance?.status === "module" && provenance.origins.length === 1 ? provenance.origins[0] : undefined);
			return origin !== undefined && ELECTRON_MODULE.test(origin.specifier) ? electronExportPath(origin.importedPath) : null;
		};
		electronRequireOrigin = (node, state) => semanticRequireOrigin(node, state) ?? semanticBundledRequireOrigin(node, state);
		bindingOrigin = (binding, state) => {
			if (binding.directOrigins.length > 0) return binding.directOrigins.length === 1 ? binding.directOrigins[0] : undefined;
			const initializer = semanticStableInitializer(binding, state);
			if (initializer === undefined) return undefined;
			const origin = electronRequireOrigin(initializer.node, state)?.origin;
			const projection = initializer.projection;
			return origin === undefined || !projection.every((key) => typeof key === "string") ? undefined : {
				...origin,
				importedPath: [...origin.importedPath, ...projection]
			};
		};
		createState = (program, staticImportResolutionMode = "import") => {
			const root = {
				scopeId: semanticScopeId("program", program),
				parentScopeId: null,
				kind: "program",
				location: range$1(program),
				bindingsComplete: true,
				bindings: new Map()
			};
			return {
				arrayIterationUnknown: false,
				program,
				opaqueEffects: {
					mayReferenceGlobalEval: false,
					sites: new WeakSet(),
					sloppySites: new WeakSet(),
					byScope: new Map(),
					children: new Map(),
					globalSites: []
				},
				staticImportResolutionMode,
				valueResourceLimits: new Set(),
				getterResourceLimits: new Set(),
				returnedReferenceWidenings: new Set(),
				parentsByNode: new WeakMap(),
				erasedSyntaxNodes: new WeakSet(),
				scopes: [root],
				scopesById: new Map([[root.scopeId, root]]),
				scopeByNode: new WeakMap([[program, root]]),
				bindingsById: new Map(),
				bindingWrites: new Map(),
				prototypeRequireMutationObserved: false,
				prototypeEnumerationMayAffect: false,
				callables: [],
				callableNodesById: new Map(),
				moduleLinks: [],
				linkedRequireCalls: new WeakSet(),
				moduleLinkBindings: new WeakMap(),
				defaultExportExpressions: new WeakMap(),
				conditionallySkippedExpressions: new WeakSet(),
				requiredModuleEffects: new Map(),
				ambientBindingWrites: new Map(),
				ambientWrites: new SemanticPropertyPathCoverage(),
				escapingReferenceStores: new WeakSet(),
				retainedGlobalCallReceivers: new WeakSet(),
				ambientEscapes: new SemanticPropertyPathCoverage(),
				ambientEscapeEffects: [],
				ambientWriteEffects: []
			};
		};
		globalEvalRoots = new Set([
			"eval",
			"globalThis",
			"global",
			"window",
			"self"
		]);
		prototypeOwners = [
			"Object",
			"Array",
			"String"
		];
		copyParameterToBody = (input) => {
			const { identifier, body, scope, state } = input;
			const binding = scope.bindings.get(identifier.name);
			if (binding === undefined || binding.kind !== "variable" || binding.definitions.some(({ kind }) => kind === "function")) return;
			binding.initializers.unshift({
				node: identifier,
				projection: [],
				entryBody: body
			});
			for (let index = binding.initializers.length - 1; index >= 0; index -= 1) {
				const initializer = binding.initializers[index];
				if (initializer !== undefined && initializer.entryBody === undefined && initializer.projection.length === 0 && t.isIdentifier(initializer.node) && resolveSemanticBindingState(state, initializer.node, initializer.node.name) === binding) binding.initializers.splice(index, 1);
			}
		};
		writeMayBeSkipped = (node, ancestors) => {
			let child = node;
			for (let index = ancestors.length - 1; index >= 0; index -= 1) {
				const parent = ancestors[index];
				if (parent === undefined || t.isFunction(parent) || t.isProgram(parent) || t.isStaticBlock(parent)) return false;
				if (semanticBranchMayBeSkipped(parent, child) || semanticPriorStatementMayExit(parent, child)) return true;
				child = parent;
			}
			return false;
		};
		bindOuterDeclaration = (node, scope, state) => {
			if (t.isFunctionDeclaration(node) && t.isIdentifier(node.id)) addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "function",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
			else if (t.isClassDeclaration(node) && t.isIdentifier(node.id)) addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "class",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
		};
		bindInnerDeclaration = (node, parent, scope, state) => {
			if (t.isImportDeclaration(node)) bindImports(node, scope, state);
			else if (t.isTSImportEqualsDeclaration(node)) bindImportEquals(node, scope, state);
			else if (t.isVariableDeclarator(node)) bindPattern({
				pattern: node.id,
				initializer: node.init ?? null,
				scope: semanticVariableScope(scope, parent, state),
				state,
				mutable: parent !== null && t.isVariableDeclaration(parent) ? parent.kind !== "const" : true,
				...parent !== null && t.isVariableDeclaration(parent) ? { declarationKind: parent.kind } : {}
			});
			else if (t.isClass(node) && t.isIdentifier(node.id)) addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "class",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
			else if (t.isFunction(node)) bindFunctionLocals(node, scope, state);
			else if (t.isCatchClause(node) && node.param != null) bindPattern({
				pattern: node.param,
				initializer: null,
				scope,
				state,
				mutable: true,
				kind: "catch"
			});
		};
		bindImportEquals = (node, scope, state) => {
			const specifier = semanticImportEqualsSpecifier(node);
			if (specifier === null) return;
			addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "import",
				mutable: false,
				definitionNode: node.id,
				initializer: null,
				directOrigin: {
					specifier,
					importedPath: [],
					resolutionMode: "require"
				}
			});
		};
		hasIncomingValue = (identifier, scope, state) => {
			const kind = resolveSemanticBindingFromScope(scope, identifier.name, state)?.kind;
			return kind === "parameter" || kind === "catch";
		};
		bindAssignment = (node, scope, state, conditionallySkipped) => {
			if (t.isAssignmentExpression(node)) {
				const left = unwrapJavaScriptExpression(node.left).node;
				bindMappedArgumentWrite(left, node, state, conditionallySkipped);
				const selectedPattern = node.operator === "=" && (t.isObjectPattern(left) || t.isArrayPattern(left));
				if (t.isIdentifier(left)) addAssignment(left, node.operator === "=" || (node.operator === "||=" || node.operator === "??=") && !hasIncomingValue(left, scope, state) ? node.right : node, scope, state, conditionallySkipped, node);
				else {
					for (const identifier of semanticWriteTargets(node.left)) if (t.isIdentifier(identifier)) addAssignment(identifier, selectedPattern ? null : node, scope, state, conditionallySkipped, node);
					if (selectedPattern) bindPattern({
						pattern: left,
						initializer: node.right,
						scope,
						state,
						mutable: true,
						referenceOnly: true,
						assignmentReference: true
					});
				}
			} else if (t.isUpdateExpression(node)) {
				const argument = unwrapJavaScriptExpression(node.argument).node;
				bindMappedArgumentWrite(argument, node, state, conditionallySkipped);
				if (t.isIdentifier(argument)) addAssignment(argument, node, scope, state, conditionallySkipped);
			} else if (t.isForOfStatement(node) || t.isForInStatement(node)) {
				if (semanticIterationCardinality(node, state.prototypeEnumerationMayAffect) === "empty") return;
				for (const pattern of t.isVariableDeclaration(node.left) ? node.left.declarations.map(({ id }) => id) : [node.left]) {
					for (const identifier of semanticWriteTargets(pattern)) if (t.isIdentifier(identifier)) addAssignment(identifier, node, scope, state, conditionallySkipped, node);
					if (t.isForOfStatement(node)) bindPattern({
						pattern,
						initializer: node,
						scope,
						state,
						mutable: true,
						referenceOnly: true
					});
				}
			}
		};
		mappedArgumentsOwner = (expression, state, seen = new Set()) => {
			let value = unwrapJavaScriptExpression(expression).node;
			while (t.isIdentifier(value) && value.name !== "arguments") {
				const binding = resolveSemanticBindingState(state, value, value.name);
				if (binding === undefined || seen.has(binding.bindingId)) return undefined;
				seen.add(binding.bindingId);
				const initializer = semanticStableInitializer(binding, state);
				if (initializer === undefined) return undefined;
				value = unwrapJavaScriptExpression(initializer.node).node;
			}
			if (!t.isIdentifier(value)) return undefined;
			const lookup = semanticBindingLookupAt(state, value, "arguments");
			if (lookup.kind !== "implicit-arguments" && lookup.kind !== "ambient") return undefined;
			let owner;
			for (let current = value; current !== undefined; current = state.parentsByNode.get(current)) {
				if (t.isFunction(current) && !t.isArrowFunctionExpression(current)) {
					owner = current;
					break;
				}
			}
			if (owner === undefined) return undefined;
			const scope = state.scopeByNode.get(owner);
			if (scope === undefined) return undefined;
			const parameters = runtimeFunctionParameters(owner);
			if (parameters.some((parameter) => {
				const node = t.isTSParameterProperty(parameter) ? parameter.parameter : parameter;
				return !t.isIdentifier(node);
			})) return undefined;
			const mapped = new Map();
			const names = new Set();
			for (let index = parameters.length - 1; index >= 0; index -= 1) {
				const parameter = parameters[index];
				if (parameter === undefined) continue;
				const node = t.isTSParameterProperty(parameter) ? parameter.parameter : parameter;
				if (!t.isIdentifier(node) || names.has(node.name)) continue;
				names.add(node.name);
				mapped.set(index, node);
			}
			if (mapped.size === 0) return undefined;
			return {
				scope,
				parameters: mapped,
				strictness: semanticStrictnessAt(owner, state)
			};
		};
		semanticStrictnessAt = (owner, state) => {
			for (let current = owner; current !== undefined; current = state.parentsByNode.get(current)) {
				if (t.isClass(current)) return "strict";
				if (t.isFunction(current) && t.isBlockStatement(current.body) && current.body.directives.some(({ value }) => value.value === "use strict")) return "strict";
				if (t.isProgram(current)) return javaScriptProgramStrictness(current);
			}
			return "unknown";
		};
		bindMappedArgumentWrite = (target, writeSite, state, conditionallySkipped) => {
			for (const writeTarget of semanticWriteTargets(target)) {
				if (!t.isMemberExpression(writeTarget) && !t.isOptionalMemberExpression(writeTarget)) continue;
				const root = semanticReferenceRoot(writeTarget);
				if (root.path.length !== 1) continue;
				const owner = mappedArgumentsOwner(root.root, state);
				if (owner === undefined || owner.strictness === "strict") continue;
				const key = root.path[0];
				const index = typeof key === "number" ? key : typeof key === "string" && /^(?:0|[1-9][0-9]*)$/u.test(key) ? Number(key) : undefined;
				const parameters = key === null ? [...owner.parameters.values()] : index !== undefined && owner.parameters.has(index) ? [owner.parameters.get(index)] : [];
				for (const parameter of parameters) {
					addAssignment(parameter, writeTarget, owner.scope, state, conditionallySkipped, writeSite);
				}
			}
		};
		nestedScope = (node, parent, parentScope, state) => {
			const switchOwner = t.isSwitchCase(node) && parent !== null && t.isSwitchStatement(parent) ? parent : undefined;
			if (switchOwner !== undefined) {
				const existing = state.scopesById.get(semanticScopeId("block", switchOwner));
				if (existing !== undefined) return existing;
			}
			const kind = scopeKind(node, parent);
			if (kind === undefined) return undefined;
			const scope = {
				scopeId: semanticScopeId(kind, switchOwner ?? node),
				parentScopeId: functionNameScope(node, parentScope, state)?.scopeId ?? parentScope.scopeId,
				kind,
				location: range$1(switchOwner ?? node),
				bindingsComplete: true,
				bindings: new Map(),
				...t.isFunction(node) && !t.isArrowFunctionExpression(node) ? { implicitArguments: true } : {}
			};
			state.scopes.push(scope);
			state.scopesById.set(scope.scopeId, scope);
			return scope;
		};
		functionNameScope = (node, parentScope, state) => {
			if (!t.isFunctionExpression(node) || !t.isIdentifier(node.id)) return undefined;
			const scope = {
				scopeId: `${semanticScopeId("block", node)}:function-name`,
				parentScopeId: parentScope.scopeId,
				kind: "block",
				location: range$1(node),
				bindingsComplete: true,
				bindings: new Map()
			};
			state.scopes.push(scope);
			state.scopesById.set(scope.scopeId, scope);
			addBinding({
				state,
				scope,
				name: node.id.name,
				kind: "function",
				mutable: false,
				definitionNode: node.id,
				initializer: node
			});
			return scope;
		};
		scopeKind = (node, parent) => {
			if (t.isFunction(node)) return "function";
			if (t.isClass(node)) return "class";
			if (t.isCatchClause(node)) return "catch";
			if (t.isForStatement(node) || t.isForOfStatement(node) || t.isForInStatement(node)) return "block";
			if (t.isSwitchCase(node)) return "block";
			if (t.isStaticBlock(node)) return "static-block";
			if (t.isBlockStatement(node) && parent !== null && t.isFunction(parent) && parent.body === node) {
				return functionParametersHaveExpressions(parent) ? "function" : undefined;
			}
			if (t.isBlockStatement(node)) return "block";
			return undefined;
		};
		functionParametersHaveExpressions = (node) => {
			const pending = [...runtimeFunctionParameters(node)];
			while (pending.length > 0) {
				const parameter = pending.pop();
				if (t.isAssignmentPattern(parameter)) return true;
				if (t.isTSParameterProperty(parameter)) pending.push(parameter.parameter);
				else if (t.isRestElement(parameter)) pending.push(parameter.argument);
				else if (t.isArrayPattern(parameter)) {
					for (const element of parameter.elements) if (element !== null) pending.push(element);
				} else if (t.isObjectPattern(parameter)) {
					for (const property of parameter.properties) {
						if (t.isRestElement(property)) pending.push(property.argument);
						else {
							if (property.computed) return true;
							pending.push(property.value);
						}
					}
				}
			}
			return false;
		};
		bindImports = (node, scope, state) => {
			if (isTypeOnlyImportDeclaration(node)) return;
			for (const specifier of node.specifiers) {
				if (t.isImportSpecifier(specifier) && isTypeOnlyImportSpecifier(specifier)) continue;
				const importedPath = t.isImportDefaultSpecifier(specifier) ? ["default"] : t.isImportNamespaceSpecifier(specifier) ? [] : [semanticStaticPropertyKey(specifier.imported, false) ?? "[dynamic]"];
				addBinding({
					state,
					scope,
					name: specifier.local.name,
					kind: "import",
					mutable: false,
					definitionNode: specifier.local,
					initializer: null,
					directOrigin: {
						specifier: node.source.value,
						importedPath
					},
					runtimeImport: true
				});
			}
		};
		bindFunctionLocals = (node, scope, state) => {
			for (const parameter of runtimeFunctionParameters(node)) bindPattern({
				pattern: t.isTSParameterProperty(parameter) ? parameter.parameter : parameter,
				initializer: null,
				scope,
				state,
				mutable: true,
				kind: "parameter"
			});
		};
		bindPattern = (input) => {
			const { pattern, initializer, scope, state, mutable, declarationKind, kind = "variable", projection = [], referenceOnly = false, assignmentReference, copyKind, copyProjectionOffset, copyExcludedKeys, copyStartIndex, fallbackSources, requiredSources, iterationSources } = input;
			if (t.isTSParameterProperty(pattern)) {
				bindPattern({
					...input,
					pattern: pattern.parameter
				});
				return;
			}
			if (t.isIdentifier(pattern)) {
				if (referenceOnly) {
					const binding = resolveSemanticBindingFromScope(scope, pattern.name, state);
					if (binding !== undefined && initializer !== null) binding.referenceInitializers.push({
						node: initializer,
						projection,
						...input.entryBody === undefined ? {} : { entryBody: input.entryBody },
						...assignmentReference === undefined ? {} : { assignment: true },
						...copyKind === undefined ? {} : { copyKind },
						...copyProjectionOffset === undefined ? {} : { copyProjectionOffset },
						...copyExcludedKeys === undefined ? {} : { copyExcludedKeys },
						...copyStartIndex === undefined ? {} : { copyStartIndex },
						...fallbackSources === undefined ? {} : { fallbackSources },
						...requiredSources === undefined ? {} : { requiredSources },
						...iterationSources === undefined ? {} : { iterationSources }
					});
					return;
				}
				addBinding({
					state,
					scope,
					name: pattern.name,
					kind,
					mutable,
					...declarationKind === undefined ? {} : { declarationKind },
					definitionNode: pattern,
					initializer,
					projection,
					...iterationSources === undefined ? {} : { iterationSources }
				});
				return;
			}
			if (t.isAssignmentPattern(pattern)) {
				bindPattern({
					...input,
					pattern: pattern.left,
					initializer: kind === "parameter" || kind === "catch" ? initializer : initializer ?? pattern.right,
					requiredSources: [...requiredSources ?? [], ...initializer === null ? [] : [{
						node: initializer,
						projection,
						...iterationSources === undefined ? {} : { iterationSources }
					}]]
				});
				bindPattern({
					state,
					scope,
					mutable,
					kind,
					pattern: pattern.left,
					initializer: pattern.right,
					projection: [],
					referenceOnly: true,
					...assignmentReference === undefined ? {} : { assignmentReference },
					fallbackSources: [...fallbackSources ?? [], ...initializer === null ? [] : [{
						node: initializer,
						projection,
						...iterationSources === undefined ? {} : { iterationSources }
					}]],
					...requiredSources === undefined ? {} : { requiredSources }
				});
				return;
			}
			if (t.isRestElement(pattern)) {
				bindPattern({
					...input,
					pattern: pattern.argument,
					initializer: null,
					mutable: true
				});
				return;
			}
			if (t.isObjectPattern(pattern)) for (const property of pattern.properties) {
				if (t.isRestElement(property)) {
					bindPattern({
						...input,
						pattern: property.argument,
						initializer: null,
						mutable: true,
						projection: []
					});
					bindPattern({
						...input,
						pattern: property.argument,
						projection: [...projection, null],
						referenceOnly: true,
						copyKind: "object-rest",
						copyProjectionOffset: projection.length,
						copyExcludedKeys: semanticObjectPatternKeys(pattern)
					});
				} else {
					const name = semanticStaticPropertyKey(property.key, property.computed);
					bindPattern({
						...input,
						pattern: property.value,
						projection: [...projection, name]
					});
				}
			}
			else if (t.isArrayPattern(pattern)) {
				const arrayInput = {
					...input,
					...initializer === null ? {} : { iterationSources: [...iterationSources ?? [], {
						node: initializer,
						projection
					}] }
				};
				pattern.elements.forEach((element, index) => {
					if (element !== null) {
						bindPattern({
							...arrayInput,
							pattern: element,
							projection: [...projection, index]
						});
						if (t.isRestElement(element)) bindPattern({
							...arrayInput,
							pattern: element.argument,
							projection: [...projection, null],
							referenceOnly: true,
							copyKind: "array-rest",
							copyProjectionOffset: projection.length,
							copyStartIndex: index
						});
					}
				});
			}
		};
		addBinding = (input) => {
			const { state, scope, name, kind, mutable, declarationKind, definitionNode, initializer, directOrigin, runtimeImport, projection = [], iterationSources } = input;
			let binding = scope.bindings.get(name);
			if (binding === undefined) {
				if (!scope.bindingsComplete) return;
				binding = createBinding(scope, name, kind, mutable);
				scope.bindings.set(name, binding);
				state.bindingsById.set(binding.bindingId, binding);
			}
			binding.mutable ||= mutable;
			if (declarationKind !== undefined) binding.declarationKinds.add(declarationKind);
			binding.definitions.push({
				kind,
				location: range$1(definitionNode)
			});
			if (initializer !== null) binding.initializers.push({
				node: initializer,
				projection,
				...iterationSources === undefined ? {} : { iterationSources }
			});
			if (directOrigin !== undefined) binding.directOrigins.push(directOrigin.resolutionMode === undefined && state.staticImportResolutionMode !== "import" ? {
				...directOrigin,
				resolutionMode: state.staticImportResolutionMode
			} : directOrigin);
			binding.runtimeImport ||= runtimeImport === true;
		};
		createBinding = (scope, name, kind, mutable) => ({
			bindingId: semanticBindingId(scope.scopeId, name),
			scopeId: scope.scopeId,
			name,
			kind,
			mutable,
			declarationKinds: new Set(),
			memberWrites: [],
			escapedPaths: [],
			definitions: [],
			initializers: [],
			referenceInitializers: [],
			directOrigins: [],
			runtimeImport: false
		});
		addAssignment = (identifier, initializer, scope, state, conditionallySkipped, writeSite) => {
			const mutation = writeSite ?? initializer;
			if (mutation === null) return;
			const lookup = semanticBindingLookupFromScope(scope, identifier.name, state);
			if (lookup.kind === "captured" || lookup.kind === "implicit-arguments") return;
			const binding = "binding" in lookup ? lookup.binding : undefined;
			conditionallySkipped ||= lookup.kind !== "binding" && lookup.kind !== "ambient";
			if (binding === undefined) {
				const writes = state.ambientBindingWrites.get(identifier.name) ?? [];
				writes.push(mutation);
				state.ambientBindingWrites.set(identifier.name, writes);
				return;
			}
			const writes = state.bindingWrites.get(binding.bindingId) ?? [];
			writes.push(mutation);
			state.bindingWrites.set(binding.bindingId, writes);
			binding.mutable = true;
			binding.definitions.push({
				kind: "assignment",
				location: range$1(identifier)
			});
			if (initializer !== null) binding.initializers.push({
				node: initializer,
				projection: []
			});
			if (conditionallySkipped) state.conditionallySkippedExpressions.add(initializer ?? mutation);
		};
	})))();
}

//#endregion
//#region dist/domain/artifactPathSyntax.js
var hasScheme, looksExternal, stripQueryAndFragment, admitsCanonicalPathSyntax, isUrlTrimmed, htmlUrlText, UTF8, UTF8_ENCODER, percentDecodeUrlPath;
function init_artifactPathSyntax() {
	return (init_artifactPathSyntax = __esmMin((() => {
		hasScheme = (value) => /^[A-Za-z][A-Za-z0-9+.-]*:/u.test(value);
		looksExternal = (value) => hasScheme(value) || value.startsWith("//");
		stripQueryAndFragment = (value) => value.split("#", 1)[0]?.split("?", 1)[0] ?? "";
		admitsCanonicalPathSyntax = (value) => !value.includes("\0") && !value.includes("\\") && !/%(?:2e|2f|5c)/iu.test(value);
		isUrlTrimmed = (code) => code <= 32;
		htmlUrlText = (value) => {
			let start = 0;
			let end = value.length;
			while (start < end && isUrlTrimmed(value.charCodeAt(start))) start += 1;
			while (end > start && isUrlTrimmed(value.charCodeAt(end - 1))) end -= 1;
			return value.slice(start, end).replace(/[\t\n\r]/gu, "");
		};
		UTF8 = new TextDecoder("utf-8", {
			fatal: true,
			ignoreBOM: true
		});
		UTF8_ENCODER = new TextEncoder();
		percentDecodeUrlPath = (value) => {
			if (!/%[0-9a-f]{2}/iu.test(value)) return value;
			const bytes = [];
			for (let index = 0; index < value.length;) {
				const escape = value.slice(index, index + 3);
				if (/^%[0-9a-f]{2}$/iu.test(escape)) {
					bytes.push(Number.parseInt(escape.slice(1), 16));
					index += 3;
					continue;
				}
				const character = String.fromCodePoint(value.codePointAt(index) ?? 0);
				bytes.push(...UTF8_ENCODER.encode(character));
				index += character.length;
			}
			try {
				const decoded = UTF8.decode(new Uint8Array(bytes));
				return decoded.includes("\0") ? null : decoded;
			} catch (cause) {
				void cause;
				return null;
			}
		};
	})))();
}

//#endregion
//#region dist/domain/webBundleAnalyzerAst.js
var objectValue, objectString, isUrlLikeModuleSpecifier, resolveSpecifier, location, locationFields;
function init_webBundleAnalyzerAst() {
	return (init_webBundleAnalyzerAst = __esmMin((() => {
		init_browserObservation();
		init_artifactPathSyntax();
		init_javascriptAstValues();
		objectValue = (object, name) => {
			const result = staticObjectProperty(object, name, isNullishJavaScriptSyntax);
			return result.status === "explicit" ? result.value : undefined;
		};
		objectString = (object, name) => {
			const value = objectValue(object, name);
			if (value === undefined) return undefined;
			const literal = readExactJavaScriptLiteral(value);
			return literal.found && typeof literal.value === "string" ? literal.value : undefined;
		};
		isUrlLikeModuleSpecifier = (specifier) => specifier.startsWith("/") || specifier.startsWith("./") || specifier.startsWith("../") || hasScheme(specifier);
		resolveSpecifier = (specifier, base) => {
			try {
				const resolved = new URL(specifier, base);
				if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return null;
				return sanitizeBrowserUrl(resolved.href).url;
			} catch (cause) {
				void cause;
				return null;
			}
		};
		location = (scriptKey, node) => ({
			script_key: scriptKey,
			...locationFields(node)
		});
		locationFields = (node) => ({
			line: node.loc?.start.line ?? null,
			column: node.loc?.start.column ?? null
		});
	})))();
}

//#endregion
//#region dist/domain/webBundleAnalyzerInspection.js
var analyzeScript, inspectNode, inspectCall, isWebMcpRegistrationCallee, addEdge, addEndpointCandidate, addFinding, addWebMcpDeclaration, detectVendorFingerprints, addRouteFrameworkInference, addUnique, basis, vendorDetectors;
function init_webBundleAnalyzerInspection() {
	return (init_webBundleAnalyzerInspection = __esmMin((() => {
		init_javascriptNetworkRequests();
		init_javascriptRouteScan();
		init_browserObservation();
		init_unicodeCodePointOrder();
		init_javascriptSemanticTraversal();
		init_javascriptSemanticAnalysis();
		init_javascriptSemanticMapOperations();
		init_javascriptAstValues();
		init_javascriptStaticAnalysisHelpers();
		init_webBundleAnalyzerAst();
		init_javascriptRpcEndpoints();
		init_javascriptModuleDeclaration();
		init_javascriptSourceParser();
		analyzeScript = (script, accumulator) => {
			const file = parseJavaScriptSource(script.source.artifact.text);
			if (file === null) {
				accumulator.failedScripts.push(script.script_key);
				return null;
			}
			accumulator.parsedScripts += 1;
			if ((file.errors?.length ?? 0) > 0) accumulator.recoveredScripts.push(script.script_key);
			detectVendorFingerprints(script, accumulator);
			const index = completeSemanticSteps(indexJavaScriptBindingsWithReceiversSteps(file.program));
			completeSemanticSteps(index.indexAmbientWritesSteps());
			const { receivers } = index;
			const routeScan = completeSemanticSteps(JavaScriptRouteScan.createSteps(file, index, ({ node, value, mechanism }) => addFinding({
				collection: accumulator.routes,
				script,
				rawValue: value,
				mechanism,
				node,
				accumulator
			})));
			const openReceiverFacts = receivers.openReceivers;
			let mutationFactsIndexed = false;
			const isMapLookup = (node) => {
				const proof = isIntrinsicMapLookup(node, index.bindings);
				if (proof !== undefined) return proof;
				if (!mutationFactsIndexed) {
					completeSemanticSteps(index.indexMemberMutationFactsSteps());
					mutationFactsIndexed = true;
				}
				return isIntrinsicMapLookup(node, index.bindings, index) === true;
			};
			const isXhrRequest = createXhrOpenRequestQuery(index);
			const rpc = createJavaScriptRpcScan(script.source.artifact.text, receivers.rpcClientRoots, index);
			traverseJavaScriptAst(file, { enter: (node, parent) => {
				accumulator.visitedNodes += 1;
				routeScan.inspect(node, parent);
				inspectNode(script, node, accumulator, openReceiverFacts, isMapLookup, index.bindings, isXhrRequest);
				const endpoint = rpc.inspect(node);
				if (endpoint !== undefined) addFinding({
					collection: accumulator.endpoints,
					script,
					rawValue: endpoint.value,
					mechanism: endpoint.mechanism,
					node,
					accumulator
				});
			} });
			for (const endpoint of rpc.finish()) if (endpoint !== undefined) addFinding({
				collection: accumulator.endpoints,
				script,
				rawValue: endpoint.value,
				mechanism: endpoint.mechanism,
				node: endpoint.node,
				accumulator
			});
			if (index.bindings.returnedReferenceWidenings.size > 0) accumulator.widenedScripts.push(script.script_key);
			return completeSemanticSteps(routeScan.finishSteps());
		};
		inspectNode = (script, node, accumulator, openReceiverFacts, isMapLookup, bindings, isXhrRequest) => {
			const moduleSource = semanticStaticModuleSource(node);
			if (moduleSource !== null) addEdge({
				script,
				specifier: moduleSource.value,
				kind: "static_import",
				node,
				accumulator
			});
			else if (t.isImportExpression(node)) {
				const specifier = stringValue(node.source);
				if (specifier !== undefined) addEdge({
					script,
					specifier,
					kind: "dynamic_import",
					node,
					accumulator
				});
			}
			if (t.isCallExpression(node) || t.isOptionalCallExpression(node) || t.isNewExpression(node)) inspectCall(script, node, accumulator, openReceiverFacts, isMapLookup, bindings, isXhrRequest);
		};
		inspectCall = (script, node, accumulator, openReceiverFacts, isMapLookup, bindings, isXhrRequest) => {
			const name = calleeName(node.callee);
			const first = stringValue(node.arguments[0]);
			if ((name === "require" || name.endsWith(".require")) && first !== undefined) addEdge({
				script,
				specifier: first,
				kind: "require",
				node,
				accumulator
			});
			if (name === "importScripts" || name.endsWith(".importScripts")) for (const argument of node.arguments) {
				const specifier = stringValue(argument);
				if (specifier === undefined) continue;
				addEdge({
					script,
					specifier,
					kind: "worker_import",
					node,
					accumulator
				});
			}
			if (STATIC_ROUTE_CALL_NAMES.some((candidate) => name === candidate || name.endsWith(`.${candidate}`))) {
				addRouteFrameworkInference({
					script,
					name,
					node,
					accumulator
				});
			}
			const endpoint = endpointArgument(name, node.arguments, node.callee, openReceiverFacts.get(node.start ?? -1));
			const mapLookup = isMapLookup(node);
			const knownRequest = isBrowserNetworkRequest(node, bindings) || isXhrRequest(node);
			const networkEndpoint = endpoint !== undefined && !mapLookup ? {
				...endpoint,
				kind: knownRequest ? "endpoint" : endpoint.kind
			} : undefined;
			if (networkEndpoint?.kind === "candidate") addEndpointCandidate(script, node, name, networkEndpoint.value, accumulator);
			else if (networkEndpoint !== undefined) addFinding({
				collection: accumulator.endpoints,
				script,
				rawValue: networkEndpoint.value,
				mechanism: `call:${name}`,
				node,
				accumulator
			});
			if (isWebMcpRegistrationCallee(node.callee)) addWebMcpDeclaration(script, node, accumulator);
		};
		isWebMcpRegistrationCallee = (callee) => {
			const method = unwrapJavaScriptExpression(callee).node;
			if (!t.isMemberExpression(method) && !t.isOptionalMemberExpression(method)) return false;
			if (semanticStaticPropertyKey(method.property, method.computed) !== "registerTool") return false;
			const receiver = unwrapJavaScriptExpression(method.object).node;
			if (t.isIdentifier(receiver, { name: "modelContext" })) return true;
			return (t.isMemberExpression(receiver) || t.isOptionalMemberExpression(receiver)) && semanticStaticPropertyKey(receiver.property, receiver.computed) === "modelContext";
		};
		addEdge = (context) => {
			const key = `edge\0${context.script.script_key}\0${context.kind}\0${context.specifier}`;
			addUnique(context.accumulator, key, () => context.accumulator.edges.push({
				from_script_key: context.script.script_key,
				kind: context.kind,
				specifier: context.specifier,
				resolved_url: context.kind === "worker_import" || isUrlLikeModuleSpecifier(context.specifier) ? resolveSpecifier(context.specifier, context.script.url) : null,
				location: location(context.script.script_key, context.node)
			}));
		};
		addEndpointCandidate = (script, node, name, rawValue, accumulator) => {
			const value = sanitizeEndpointCandidate(rawValue);
			const detector = `call:${name}:unverified-network-receiver`;
			const key = compositeKey([
				"endpoint-candidate",
				script.script_key,
				value,
				detector
			]);
			addUnique(accumulator, key, () => accumulator.inferences.push({
				kind: "endpoint_candidate",
				value,
				confidence: "low",
				basis: [{
					...basis(script, detector),
					...locationFields(node)
				}]
			}));
		};
		addFinding = (context) => {
			const value = sanitizeEndpointCandidate(context.rawValue);
			const key = `finding\0${context.mechanism}\0${context.script.script_key}\0${value}`;
			addUnique(context.accumulator, key, () => context.collection.push({
				value,
				mechanism: context.mechanism,
				location: location(context.script.script_key, context.node)
			}));
		};
		addWebMcpDeclaration = (script, node, accumulator) => {
			const declaration = node.arguments[0];
			if (!t.isObjectExpression(declaration)) return;
			const name = objectString(declaration, "name");
			const description = objectString(declaration, "description");
			const camelSchema = staticObjectProperty(declaration, "inputSchema", isNullishJavaScriptSyntax);
			const schemaProperty = camelSchema.status === "missing" || camelSchema.status === "explicit" && isNullishJavaScriptSyntax(camelSchema.value) ? staticObjectProperty(declaration, "input_schema", isNullishJavaScriptSyntax) : camelSchema;
			let schemaPropertyNames = [];
			let schemaPropertyNamesCoverage = "unknown";
			if (schemaProperty.status === "missing") {
				schemaPropertyNamesCoverage = "not_present";
			} else if (schemaProperty.status === "explicit") {
				const schema = schemaProperty.value;
				if (t.isObjectExpression(schema)) {
					const propertiesProperty = staticObjectProperty(schema, "properties", isNullishJavaScriptSyntax);
					if (propertiesProperty.status === "missing") {
						schemaPropertyNamesCoverage = "not_present";
					} else if (propertiesProperty.status === "explicit") {
						const properties = propertiesProperty.value;
						if (t.isObjectExpression(properties)) {
							const projection = staticObjectPropertyNames(properties, isNullishJavaScriptSyntax);
							if (projection.status === "complete" || projection.status === "partial") {
								schemaPropertyNames = projection.names;
								schemaPropertyNamesCoverage = projection.status;
							}
						}
					}
				}
			}
			const metadata = {
				name: name ?? null,
				description: description ?? null,
				schema_property_names: [...new Set(schemaPropertyNames)].sort(),
				schema_property_names_coverage: schemaPropertyNamesCoverage
			};
			const key = compositeKey([
				"webmcp",
				script.script_key,
				metadata
			]);
			addUnique(accumulator, key, () => accumulator.webMcp.push({
				...metadata,
				trust: "page-declared-untrusted",
				location: location(script.script_key, node)
			}));
		};
		detectVendorFingerprints = (script, accumulator) => {
			const text = script.source.artifact.text;
			for (const detector of vendorDetectors) {
				if (!detector.patterns.some((pattern) => text.includes(pattern))) continue;
				const key = `vendor\0${script.script_key}\0${detector.value}`;
				addUnique(accumulator, key, () => accumulator.inferences.push({
					kind: detector.kind,
					value: detector.value,
					confidence: detector.confidence,
					basis: [basis(script, detector.detector)]
				}));
			}
		};
		addRouteFrameworkInference = (context) => {
			const value = context.name.endsWith("useRoutes") || context.name.endsWith("createBrowserRouter") ? "React Router-compatible route API" : "Generic route registration API";
			const key = `route-framework\0${context.script.script_key}\0${value}`;
			addUnique(context.accumulator, key, () => context.accumulator.inferences.push({
				kind: "route_framework",
				value,
				confidence: "medium",
				basis: [{
					...basis(context.script, `call:${context.name}`),
					...locationFields(context.node)
				}]
			}));
		};
		addUnique = (accumulator, key, add) => {
			if (accumulator.seen.has(key)) return;
			accumulator.seen.add(key);
			add();
		};
		basis = (script, detector) => ({
			script_key: script.script_key,
			artifact_sha256: script.source.artifact.sha256,
			line: null,
			column: null,
			detector
		});
		vendorDetectors = [
			{
				value: "webpack",
				detector: "webpack-runtime",
				patterns: ["__webpack_require__"],
				confidence: "high",
				kind: "bundle_runtime"
			},
			{
				value: "Vite",
				detector: "vite-runtime",
				patterns: ["__vite__", "import.meta.hot"],
				confidence: "medium",
				kind: "bundle_runtime"
			},
			{
				value: "React",
				detector: "react-runtime",
				patterns: ["__REACT_DEVTOOLS_GLOBAL_HOOK__", "React.createElement"],
				confidence: "medium",
				kind: "vendor_fingerprint"
			},
			{
				value: "Vue",
				detector: "vue-runtime",
				patterns: ["__VUE__", "createApp("],
				confidence: "medium",
				kind: "vendor_fingerprint"
			},
			{
				value: "Next.js",
				detector: "next-runtime",
				patterns: ["__NEXT_DATA__", "/_next/"],
				confidence: "high",
				kind: "vendor_fingerprint"
			},
			{
				value: "Angular",
				detector: "angular-runtime",
				patterns: ["ɵɵdefineComponent"],
				confidence: "high",
				kind: "vendor_fingerprint"
			},
			{
				value: "Svelte",
				detector: "svelte-runtime",
				patterns: ["svelte/internal"],
				confidence: "medium",
				kind: "vendor_fingerprint"
			}
		];
	})))();
}

//#endregion
//#region dist/domain/webBundleAnalyzerState.js
var createWebBundleAnalysisAccumulator, isIncludedScript;
function init_webBundleAnalyzerState() {
	return (init_webBundleAnalyzerState = __esmMin((() => {
		createWebBundleAnalysisAccumulator = () => ({
			edges: [],
			routes: [],
			endpoints: [],
			webMcp: [],
			inferences: [],
			seen: new Set(),
			visitedNodes: 0,
			parsedScripts: 0,
			failedScripts: [],
			recoveredScripts: [],
			widenedScripts: []
		});
		isIncludedScript = (script) => script.source.included;
	})))();
}

//#endregion
//#region dist/domain/browserCompleteness.js
var browserSectionSchema, browserExclusionReasonSchema, browserExclusionSchema, browserDroppedEventsSchema, browserCompletenessConditionSchema, browserCompletenessSchema, classifyBrowserCompleteness, sortedSections, canonicalExclusions;
function init_browserCompleteness() {
	return (init_browserCompleteness = __esmMin((() => {
		init_unicodeCodePointOrder();
		browserSectionSchema = z.enum([
			"frames",
			"dom",
			"accessibility",
			"scripts",
			"script_sources",
			"resources",
			"network_requests",
			"network_initiators",
			"console_events",
			"console_text",
			"websocket_connections",
			"websocket_frames",
			"websocket_shapes",
			"json_body_shapes",
			"workers",
			"storage",
			"storage_keys",
			"metadata",
			"webmcp_tools",
			"screenshot",
			"source_maps",
			"timeline"
		]);
		browserExclusionReasonSchema = z.enum([
			"disallowed_origin",
			"unsupported_url",
			"unattributed_origin",
			"not_approved",
			"out_of_target_scope",
			"unattributed_target",
			"unknown_target_relationship",
			"provider_unavailable",
			"invalid_protocol_value",
			"resource_budget_exhausted"
		]);
		browserExclusionSchema = z.object({
			section: browserSectionSchema,
			reason: browserExclusionReasonSchema,
			count: z.int().min(0).nullable()
		});
		browserDroppedEventsSchema = z.object({
			scripts: z.int().min(0),
			network_requests: z.int().min(0),
			console_events: z.int().min(0),
			websocket_connections: z.int().min(0),
			websocket_frames: z.int().min(0),
			webmcp_tools: z.int().min(0),
			timeline_events: z.int().min(0),
			total: z.int().min(0)
		});
		browserCompletenessConditionSchema = z.enum([
			"complete_within_window",
			"policy_filtered",
			"attach_limited",
			"truncated"
		]);
		browserCompletenessSchema = z.object({
			status: browserCompletenessConditionSchema,
			conditions: z.array(browserCompletenessConditionSchema).min(1).max(3),
			policy_filtered_sections: z.array(browserSectionSchema),
			attach_limited_sections: z.array(browserSectionSchema),
			truncated_sections: z.array(browserSectionSchema),
			unavailable_sections: z.array(browserSectionSchema),
			excluded: z.array(browserExclusionSchema),
			dropped_events: browserDroppedEventsSchema
		});
		classifyBrowserCompleteness = (input) => {
			const policyFiltered = input.policyFilteredSections.size > 0;
			const truncated = input.truncatedSections.size > 0 || Object.values(input.droppedEvents).some((count) => count > 0);
			const attachLimited = input.attachLimitedSections.size > 0 || input.unavailableSections.size > 0;
			const status = truncated ? "truncated" : policyFiltered ? "policy_filtered" : attachLimited ? "attach_limited" : "complete_within_window";
			const conditions = [
				...attachLimited ? ["attach_limited"] : [],
				...policyFiltered ? ["policy_filtered"] : [],
				...truncated ? ["truncated"] : []
			];
			const droppedTotal = Object.values(input.droppedEvents).reduce((sum, count) => sum + count, 0);
			return browserCompletenessSchema.parse({
				status,
				conditions: conditions.length === 0 ? ["complete_within_window"] : conditions,
				policy_filtered_sections: sortedSections(input.policyFilteredSections),
				attach_limited_sections: sortedSections(input.attachLimitedSections),
				truncated_sections: sortedSections(input.truncatedSections),
				unavailable_sections: sortedSections(input.unavailableSections),
				excluded: canonicalExclusions(input.excluded),
				dropped_events: {
					...input.droppedEvents,
					total: droppedTotal
				}
			});
		};
		sortedSections = (sections) => [...sections].sort();
		canonicalExclusions = (exclusions) => [...exclusions].sort((left, right) => compareUnicodeCodePoints(left.section, right.section) || compareUnicodeCodePoints(left.reason, right.reason));
	})))();
}

//#endregion
//#region dist/domain/offsetDateTime.js
var CALENDAR_DATE, CLOCK_TIME, UTC_OFFSET, offsetDateTimeSchema, utcDateTimeSchema, parseOffsetDateTimeInstant, inspectRecordedDateTime, readRecordedDateTime, readRecordedStart, offsetDateTimeInstantFromEpochMilliseconds, fractionalSecondFromMilliseconds, compareOffsetDateTimeInstants;
function init_offsetDateTime() {
	return (init_offsetDateTime = __esmMin((() => {
		CALENDAR_DATE = String.raw`(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))`;
		CLOCK_TIME = String.raw`(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?`;
		UTC_OFFSET = String.raw`(?:Z|[+\x2d](?:[01]\d|2[0-3]):[0-5]\d)`;
		offsetDateTimeSchema = z.string().regex(new RegExp(`^${CALENDAR_DATE}T${CLOCK_TIME}${UTC_OFFSET}$`, "u"), "Use an ISO-8601 date-time with an explicit UTC offset");
		utcDateTimeSchema = z.string().regex(new RegExp(`^${CALENDAR_DATE}T${CLOCK_TIME}Z$`, "u"), "Use an ISO-8601 date-time in UTC");
		parseOffsetDateTimeInstant = (value) => {
			const match = /^(.*?)(?:\.(\d+))?(Z|[+\x2d]\d{2}:\d{2})$/u.exec(value);
			if (match === null) throw new TypeError("Expected a validated offset date-time.");
			const [, dateTime, fractionalDigits, offset] = match;
			if (dateTime === undefined || offset === undefined) throw new TypeError("Expected a validated offset date-time.");
			const wholeSecondMilliseconds = Date.parse(`${dateTime}${offset}`);
			if (!Number.isSafeInteger(wholeSecondMilliseconds) || wholeSecondMilliseconds % 1e3 !== 0) throw new TypeError("Offset date-time is outside the supported time range.");
			return {
				epochSecond: wholeSecondMilliseconds / 1e3,
				fraction: fractionalDigits?.replace(/0+$/u, "") ?? ""
			};
		};
		inspectRecordedDateTime = (value) => {
			const match = /^(\d{4}-\d{2}-\d{2})([T ])(\d{2}:\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?$/u.exec(value);
			if (match === null) return { kind: "unrecognized" };
			const [, date, separator, time, seconds, fraction = "", zone = ""] = match;
			const offset = zone === "" ? "Z" : zone === "Z" || zone.includes(":") ? zone : `${zone.slice(0, 3)}:${zone.slice(3)}`;
			const normalized = offsetDateTimeSchema.safeParse(`${date}T${time}${seconds === undefined ? "" : `:${seconds}`}${fraction === "" ? "" : `.${fraction}`}${offset}`);
			if (!normalized.success) return { kind: "invalid" };
			return {
				kind: "valid",
				reading: {
					instant: parseOffsetDateTimeInstant(normalized.data),
					spelling: {
						separator,
						secondsPresent: seconds !== undefined,
						fractionDigits: fraction.length,
						zone
					}
				}
			};
		};
		readRecordedDateTime = (value) => {
			const inspected = inspectRecordedDateTime(value);
			return inspected.kind === "valid" ? inspected.reading : undefined;
		};
		readRecordedStart = (value) => {
			const inspected = inspectRecordedDateTime(value);
			if (inspected.kind === "valid") return {
				instant: inspected.reading.instant,
				interpretation: "recorded-iso"
			};
			if (inspected.kind === "invalid") return undefined;
			const milliseconds = Date.parse(value);
			return Number.isFinite(milliseconds) ? {
				instant: offsetDateTimeInstantFromEpochMilliseconds(milliseconds),
				interpretation: "native-date"
			} : undefined;
		};
		offsetDateTimeInstantFromEpochMilliseconds = (epochMilliseconds) => {
			if (!Number.isFinite(epochMilliseconds)) throw new TypeError("Expected finite epoch milliseconds.");
			if (Math.abs(epochMilliseconds) > Number.MAX_SAFE_INTEGER) return {
				epochSecond: epochMilliseconds / 1e3,
				fraction: ""
			};
			const epochSecond = Math.floor(epochMilliseconds / 1e3);
			const millisecondsWithinSecond = epochMilliseconds - epochSecond * 1e3;
			return {
				epochSecond,
				fraction: fractionalSecondFromMilliseconds(millisecondsWithinSecond)
			};
		};
		fractionalSecondFromMilliseconds = (milliseconds) => {
			if (milliseconds === 0) return "";
			const [coefficient = "", exponentText] = String(milliseconds).toLowerCase().split("e");
			const exponent = exponentText === undefined ? 0 : Number(exponentText);
			const point = coefficient.indexOf(".");
			const decimalPosition = (point < 0 ? coefficient.length : point) + exponent - 3;
			const digits = coefficient.replace(".", "");
			const fraction = decimalPosition <= 0 ? `0.${"0".repeat(-decimalPosition)}${digits}` : decimalPosition < digits.length ? `${digits.slice(0, decimalPosition)}.${digits.slice(decimalPosition)}` : `${digits}${"0".repeat(decimalPosition - digits.length)}`;
			return (fraction.includes(".") ? fraction.slice(fraction.indexOf(".") + 1) : "").replace(/0+$/u, "");
		};
		compareOffsetDateTimeInstants = (left, right) => {
			if (left.epochSecond !== right.epochSecond) return left.epochSecond < right.epochSecond ? -1 : 1;
			const length = Math.max(left.fraction.length, right.fraction.length);
			for (let index = 0; index < length; index += 1) {
				const leftDigit = left.fraction.charCodeAt(index) || 48;
				const rightDigit = right.fraction.charCodeAt(index) || 48;
				if (leftDigit !== rightDigit) return leftDigit < rightDigit ? -1 : 1;
			}
			return 0;
		};
	})))();
}

//#endregion
//#region dist/domain/webContentArtifact.js
var webTextArtifactMetadataSchema, webTextArtifactSchema, createWebTextArtifact;
function init_webContentArtifact() {
	return (init_webContentArtifact = __esmMin((() => {
		webTextArtifactMetadataSchema = z.object({
			sha256: z.string().regex(/^[a-f0-9]{64}$/u),
			bytes: z.int().min(0),
			media_type: z.string().min(1),
			charset: z.literal("utf-8")
		});
		webTextArtifactSchema = webTextArtifactMetadataSchema.extend({ text: z.string() }).superRefine((artifact, context) => {
			const bytes = Buffer.byteLength(artifact.text);
			const digest = createHash("sha256").update(artifact.text).digest("hex");
			if (artifact.bytes !== bytes) context.addIssue({
				code: "custom",
				path: ["bytes"],
				message: "Byte count mismatch"
			});
			if (artifact.sha256 !== digest) context.addIssue({
				code: "custom",
				path: ["sha256"],
				message: "Digest mismatch"
			});
		});
		createWebTextArtifact = (text, mediaType) => {
			const sha256 = createHash("sha256").update(text).digest("hex");
			return {
				sha256,
				bytes: Buffer.byteLength(text),
				media_type: mediaType,
				charset: "utf-8",
				text
			};
		};
	})))();
}

//#endregion
//#region dist/domain/cdpObservationSchemas.js
var cdpDomNodeSchema, cdpDomSnapshotSchema, cdpScriptSourceSchema, cdpScriptMetadataSchema;
function init_cdpObservationSchemas() {
	return (init_cdpObservationSchemas = __esmMin((() => {
		init_webContentArtifact();
		cdpDomNodeSchema = z.object({
			index: z.number().int().min(0),
			parent_index: z.number().int().min(-1),
			node_type: z.number().int().min(0),
			node_name: z.string(),
			node_value_length: z.number().int().min(0).describe("Length in the enclosing DOM snapshot's node_value_length_unit."),
			attribute_names: z.array(z.string())
		});
		cdpDomSnapshotSchema = z.object({
			total_nodes: z.int().min(0),
			node_value_length_unit: z.enum(["utf16-code-units", "utf8-bytes"]).describe("Unit for all node_value_length values; absent in historical captures means unknown.").exactOptional(),
			nodes: z.array(cdpDomNodeSchema)
		});
		cdpScriptSourceSchema = z.discriminatedUnion("included", [z.object({
			included: z.literal(false),
			reason: z.string()
		}), z.object({
			included: z.literal(true),
			artifact: webTextArtifactSchema
		})]);
		cdpScriptMetadataSchema = z.object({
			cdp_hash: z.string().nullable().describe("Producer-reported script hash; null when unavailable."),
			length: z.number().int().min(0).nullable().describe("Producer-reported script length; null when unavailable."),
			is_module: z.boolean().nullable().describe("Producer-reported module classification; null when unavailable."),
			language: z.string().nullable()
		});
	})))();
}

//#endregion
//#region dist/domain/safeJson.js
var safeParseUtf8Json, safeParseJson;
function init_safeJson() {
	return (init_safeJson = __esmMin((() => {
		safeParseUtf8Json = (bytes) => {
			let text;
			try {
				text = new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(bytes);
			} catch (cause) {
				return {
					ok: false,
					error: cause instanceof Error ? cause.message : String(cause),
					cause
				};
			}
			return safeParseJson(text);
		};
		safeParseJson = (value, reviver) => {
			try {
				return {
					ok: true,
					value: JSON.parse(value, reviver)
				};
			} catch (cause) {
				return {
					ok: false,
					error: cause instanceof Error ? cause.message : String(cause),
					cause
				};
			}
		};
	})))();
}

//#endregion
//#region dist/domain/result.js
var ok, err;
function init_result() {
	return (init_result = __esmMin((() => {
		ok = (value) => ({
			ok: true,
			value
		});
		err = (error) => ({
			ok: false,
			error
		});
	})))();
}

//#endregion
//#region dist/domain/jsonShape.js
/** Keep traversal scratch proportional to nesting rather than a wide input array. */
function* shapeChildren(value) {
	if (Array.isArray(value)) {
		for (const item of value) yield [arrayElementKey, item];
	} else if (isRecord$1(value)) {
		for (const key in value) if (Object.hasOwn(value, key)) yield [key, value[key]];
	}
}
var jsonValueTypeSchema, jsonShapePathSegmentSchema, jsonShapeSchema, arrayElementKey, propertyBaseBytes, digits, inferJsonShape, parseJsonObject, jsonValueType, isRecord$1, orderedChildren;
function init_jsonShape() {
	return (init_jsonShape = __esmMin((() => {
		init_unicodeCodePointOrder();
		init_safeJson();
		init_jsonStringByteLength();
		init_jsonValueByteLength();
		init_result();
		jsonValueTypeSchema = z.enum([
			"object",
			"array",
			"string",
			"number",
			"boolean",
			"null"
		]);
		jsonShapePathSegmentSchema = z.discriminatedUnion("kind", [z.object({
			kind: z.literal("property"),
			name: z.string()
		}), z.object({ kind: z.literal("array-element") })]);
		jsonShapeSchema = z.object({
			root_type: jsonValueTypeSchema,
			node_count: z.int().min(1),
			max_depth_observed: z.int().min(0),
			properties: z.array(z.object({
				path: z.array(jsonShapePathSegmentSchema).min(1),
				types: z.array(jsonValueTypeSchema).min(1),
				observations: z.int().min(1)
			}))
		});
		arrayElementKey = Symbol("array-element");
		propertyBaseBytes = jsonValueByteLength({
			path: [],
			types: [],
			observations: 0
		});
		digits = (value) => String(value).length;
		inferJsonShape = (source, maximumBytes) => {
			if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 0) throw new RangeError("JSON shape byte allowance must be a non-negative safe integer");
			let text;
			try {
				text = typeof source === "string" ? source : new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(source);
			} catch {
				return err({ kind: "invalid-json" });
			}
			const parsed = safeParseJson(text);
			if (!parsed.ok) return err({ kind: "invalid-json" });
			const root = parsed.value;
			const rootType = jsonValueType(root);
			let serializedBytes = jsonValueByteLength({
				root_type: rootType,
				node_count: 0,
				max_depth_observed: 0,
				properties: []
			});
			let requiredBytesAtLeast = serializedBytes;
			const capacity = () => err({
				kind: "capacity",
				maximumBytes,
				requiredBytesAtLeast
			});
			const reserve = (bytes) => {
				requiredBytesAtLeast = serializedBytes + bytes;
				if (requiredBytesAtLeast > maximumBytes) return false;
				serializedBytes = requiredBytesAtLeast;
				return true;
			};
			if (serializedBytes > maximumBytes) return capacity();
			const rootShape = {
				depth: 0,
				pathBytes: 2,
				types: new Set(),
				observations: 0
			};
			let propertyCount = 0;
			const childShape = (parent, key) => {
				const existing = parent.children?.get(key);
				if (existing !== undefined) return existing;
				const segment = typeof key === "string" ? {
					kind: "property",
					name: key
				} : { kind: "array-element" };
				const segmentBytes = jsonValueByteLength(segment, maximumBytes - serializedBytes);
				const pathBytes = parent.pathBytes + segmentBytes + (parent.depth === 0 ? 0 : 1);
				if (!reserve(propertyBaseBytes - 2 + pathBytes + (propertyCount === 0 ? 0 : 1))) return undefined;
				const node = {
					parent,
					segment,
					depth: parent.depth + 1,
					pathBytes,
					types: new Set(),
					observations: 0
				};
				(parent.children ??= new Map()).set(key, node);
				propertyCount++;
				return node;
			};
			const pending = [{
				value: root,
				shape: rootShape
			}];
			let nodeCount = 0;
			let maxDepthObserved = 0;
			while (pending.length > 0) {
				const current = pending.at(-1);
				if (current.children === undefined) {
					const nextCount = nodeCount + 1;
					const nextDepth = Math.max(maxDepthObserved, current.shape.depth);
					if (!reserve(digits(nextCount) - digits(nodeCount) + digits(nextDepth) - digits(maxDepthObserved))) return capacity();
					nodeCount = nextCount;
					maxDepthObserved = nextDepth;
					if (current.shape.parent !== undefined) {
						const type = jsonValueType(current.value);
						const newType = !current.shape.types.has(type);
						const nextObservations = current.shape.observations + 1;
						const typeBytes = newType ? jsonStringByteLength(type) + (current.shape.types.size === 0 ? 0 : 1) : 0;
						if (!reserve(typeBytes + digits(nextObservations) - digits(current.shape.observations))) return capacity();
						current.shape.types.add(type);
						current.shape.observations = nextObservations;
					}
					current.children = shapeChildren(current.value);
				}
				const next = current.children.next();
				if (next.done) {
					pending.pop();
					continue;
				}
				const [key, value] = next.value;
				const shape = childShape(current.shape, key);
				if (shape === undefined) return capacity();
				pending.push({
					value,
					shape
				});
			}
			const properties = [];
			const shapes = orderedChildren(rootShape);
			while (shapes.length > 0) {
				const shape = shapes.pop();
				const path = [];
				let ancestor = shape;
				while (ancestor.parent !== undefined && ancestor.segment !== undefined) {
					path.push({ ...ancestor.segment });
					ancestor = ancestor.parent;
				}
				path.reverse();
				properties.push({
					path,
					types: [...shape.types].sort(),
					observations: shape.observations
				});
				for (const child of orderedChildren(shape)) shapes.push(child);
			}
			return ok({
				shape: {
					root_type: rootType,
					node_count: nodeCount,
					max_depth_observed: maxDepthObserved,
					properties
				},
				serializedBytes
			});
		};
		parseJsonObject = (text) => {
			const parsed = safeParseJson(text);
			return parsed.ok && isRecord$1(parsed.value) ? parsed.value : null;
		};
		jsonValueType = (value) => {
			if (value === null) return "null";
			if (Array.isArray(value)) return "array";
			switch (typeof value) {
				case "string": return "string";
				case "number": return "number";
				case "boolean": return "boolean";
				default: return "object";
			}
		};
		isRecord$1 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
		orderedChildren = (node) => [...node.children ?? []].sort(([left], [right]) => left === right ? 0 : left === arrayElementKey ? 1 : right === arrayElementKey ? -1 : compareUnicodeCodePoints(right, left)).map(([, child]) => child);
	})))();
}

//#endregion
//#region dist/domain/browserObservationSchemas.js
var browserVersionSchema, browserTargetSchema, browserTargetListSchema, browserFrameSchema, browserAxNodeSchema, browserResourceReconciliationSchema, browserScriptSchema$1, browserResourceSchema, browserNetworkRequestSchema, browserConsoleEventSchema, browserWebSocketFrameSchema, browserWebSocketConnectionSchema, browserWorkerSchema, browserCspSourceSchema, browserLinkMetadataSchema, browserAgentHintSchema, browserSafeMetadataSchema, webPageInspectionSchema;
function init_browserObservationSchemas() {
	return (init_browserObservationSchemas = __esmMin((() => {
		init_offsetDateTime();
		init_browserCompleteness();
		init_cdpObservationSchemas();
		init_jsonShape();
		init_digests();
		browserVersionSchema = z.object({
			product: z.string(),
			protocol_version: z.string(),
			revision: z.string(),
			user_agent: z.string(),
			js_version: z.string()
		});
		browserTargetSchema = z.object({
			target_id: z.string(),
			type: z.string(),
			title: z.string(),
			url: z.string(),
			origin: z.string(),
			attached: z.boolean().nullable().describe("Discovery-reported debugger attachment state; null means unknown")
		});
		browserTargetListSchema = z.object({
			browser: browserVersionSchema,
			targets: z.array(browserTargetSchema),
			excluded: z.object({
				disallowed_origin: z.int().min(0),
				unsupported_url: z.int().min(0),
				non_page: z.int().min(0)
			}),
			limitations: z.array(z.string())
		});
		browserFrameSchema = z.object({
			frame_id: z.string(),
			parent_frame_id: z.string().nullable(),
			url: z.string(),
			origin: z.string().nullable()
		});
		browserAxNodeSchema = z.object({
			node_id: z.string(),
			parent_id: z.string().nullable(),
			role: z.string().nullable(),
			name: z.string().nullable(),
			description: z.string().nullable(),
			ignored: z.boolean(),
			states: z.array(z.object({
				name: z.string(),
				value: z.union([
					z.boolean(),
					z.number(),
					z.string()
				])
			})).default([])
		});
		browserResourceReconciliationSchema = z.discriminatedUnion("status", [
			z.object({
				status: z.literal("exact"),
				resource_key: z.string()
			}),
			z.object({
				status: z.literal("ambiguous"),
				candidate_resource_keys: z.array(z.string())
			}),
			z.object({
				status: z.literal("unmatched"),
				reason: z.literal("no_exact_sanitized_url")
			})
		]);
		browserScriptSchema$1 = z.object({
			script_key: z.string().regex(/^scr_[a-f0-9]{64}(?:_[0-9]+)?$/u),
			frame_id: z.string().nullable().default(null),
			url: z.string(),
			origin: z.string().nullable(),
			...cdpScriptMetadataSchema.shape,
			source_map_url: z.string().nullable(),
			resource_reconciliation: browserResourceReconciliationSchema,
			source: cdpScriptSourceSchema
		});
		browserResourceSchema = z.object({
			resource_key: prefixedDigestSchema("res"),
			url: z.string(),
			origin: z.string().nullable(),
			type: z.string(),
			mime_type: z.string(),
			content_size: z.number().min(0).nullable()
		});
		browserNetworkRequestSchema = z.object({
			request_id: z.string(),
			url: z.string(),
			origin: z.string().nullable(),
			method: z.string(),
			resource_type: z.string().nullable(),
			status: z.number().nullable(),
			mime_type: z.string().nullable(),
			encoded_data_length: z.number().min(0).nullable(),
			redirects: z.array(z.object({
				url: z.string(),
				response_url: z.string(),
				method: z.string(),
				resource_type: z.string().nullable(),
				status: z.number().nullable(),
				mime_type: z.string().nullable(),
				encoded_data_length: z.number().min(0).nullable(),
				request_timestamp: z.number().nullable(),
				redirect_event_timestamp: z.number().nullable()
			})).optional(),
			initiator: z.object({
				type: z.string(),
				url: z.string().nullable(),
				line: z.int().min(0).nullable(),
				column: z.int().min(0).nullable()
			}),
			body_shapes: z.object({
				status: z.enum([
					"not_approved",
					"included",
					"partial",
					"unavailable"
				]),
				request: jsonShapeSchema.nullable(),
				response: jsonShapeSchema.nullable()
			})
		});
		browserConsoleEventSchema = z.object({
			type: z.string(),
			timestamp: z.number().nullable().describe("CDP Runtime.Timestamp in milliseconds since Unix epoch; null when the producer value is absent or invalid."),
			argument_types: z.array(z.string()).nullable().describe("CDP argument types by argument position; null when the producer argument inventory is absent or not an array."),
			url: z.string().nullable(),
			line: z.int().min(0).nullable(),
			column: z.int().min(0).nullable(),
			text_capture: z.object({
				status: z.enum([
					"not_approved",
					"included",
					"unavailable"
				]),
				values: z.array(z.object({
					argument_index: z.int().min(0),
					type: z.string(),
					text: z.string()
				})),
				retained_bytes: z.int().min(0)
			})
		});
		browserWebSocketFrameSchema = z.object({
			direction: z.enum(["sent", "received"]),
			opcode: z.int().min(0).max(15).nullable(),
			payload_bytes: z.int().min(0).nullable(),
			payload_shape: z.object({
				format: z.enum([
					"json",
					"text",
					"binary"
				]),
				json_shape: jsonShapeSchema.nullable()
			}).nullable()
		});
		browserWebSocketConnectionSchema = z.object({
			request_id: z.string(),
			url: z.string(),
			events: z.array(browserWebSocketFrameSchema)
		});
		browserWorkerSchema = z.object({
			target_id: z.string(),
			type: z.string(),
			url: z.string(),
			origin: z.string().nullable(),
			attached: z.boolean(),
			opener_target_id: z.string().nullable().default(null),
			parent_frame_id: z.string().nullable().default(null)
		});
		browserCspSourceSchema = z.object({
			kind: z.enum([
				"keyword",
				"scheme",
				"approved_origin",
				"external_origin",
				"other"
			]),
			value: z.string().nullable()
		});
		browserLinkMetadataSchema = z.object({
			href: z.string().nullable(),
			destination_scope: z.enum([
				"approved",
				"outside_policy",
				"unsupported"
			]),
			context_url: z.string().nullable().optional(),
			context_scope: z.enum([
				"approved",
				"outside_policy",
				"unsupported"
			]).optional(),
			rel: z.array(z.string()),
			as: z.string().nullable(),
			type: z.string().nullable(),
			crossorigin: z.string().nullable()
		});
		browserAgentHintSchema = z.object({
			mechanism: z.enum([
				"link_rel",
				"dom_link_rel",
				"well_known_resource",
				"response_header"
			]),
			declaration: z.string(),
			url: z.string().nullable(),
			trust: z.literal("page-declared-untrusted")
		});
		browserSafeMetadataSchema = z.object({
			responses: z.array(z.object({
				request_id: z.string(),
				url: z.string(),
				mime_type: z.string().nullable(),
				content_length: z.int().min(0).nullable(),
				content_encoding: z.string().nullable(),
				csp: z.object({
					directives: z.array(z.object({
						name: z.string(),
						sources: z.array(browserCspSourceSchema)
					})),
					nonce_count: z.int().min(0),
					hash_count: z.int().min(0)
				}),
				links: z.array(browserLinkMetadataSchema),
				policies: z.object({
					coop: z.string().nullable(),
					coep: z.string().nullable(),
					corp: z.string().nullable(),
					referrer_policy: z.string().nullable(),
					x_content_type_options: z.string().nullable(),
					permissions_policy_features: z.array(z.string())
				})
			})),
			dom_urls: z.array(z.object({
				node_index: z.int().min(0),
				attribute: z.enum([
					"href",
					"src",
					"action",
					"formaction",
					"poster"
				]),
				url: z.string().nullable(),
				destination_scope: z.enum([
					"approved",
					"outside_policy",
					"unsupported"
				])
			})),
			agent_hints: z.array(browserAgentHintSchema),
			excluded_dom_urls: z.int().min(0),
			headers_allowlisted: z.literal(true)
		});
		webPageInspectionSchema = z.object({
			browser: browserVersionSchema,
			target: browserTargetSchema,
			capture_window: z.object({
				started_at: utcDateTimeSchema,
				ended_at: utcDateTimeSchema,
				observation_ms: z.int().min(0)
			}),
			completeness: browserCompletenessSchema,
			frames: z.array(browserFrameSchema),
			dom: cdpDomSnapshotSchema,
			accessibility: z.object({
				total_nodes: z.int().min(0),
				text_capture: z.object({
					status: z.enum([
						"not_approved",
						"included",
						"unavailable"
					]),
					retained_bytes: z.int().min(0),
					excluded_fields: z.int().min(0)
				}),
				nodes: z.array(browserAxNodeSchema)
			}),
			scripts: z.object({
				total: z.int().min(0),
				items: z.array(browserScriptSchema$1)
			}),
			resources: z.array(browserResourceSchema),
			network: z.object({
				requests: z.array(browserNetworkRequestSchema),
				websocket_connections: z.array(browserWebSocketConnectionSchema),
				coverage_started_at: utcDateTimeSchema,
				prior_activity_available: z.literal(false)
			}),
			console: z.object({
				events: z.array(browserConsoleEventSchema),
				coverage_started_at: utcDateTimeSchema,
				prior_activity_available: z.literal(false)
			}),
			workers: z.array(browserWorkerSchema),
			metadata: browserSafeMetadataSchema,
			storage: z.object({
				origin: z.string(),
				usage_bytes: z.number().min(0).nullable(),
				quota_bytes: z.number().min(0).nullable(),
				local_storage_keys: z.array(z.string()),
				session_storage_keys: z.array(z.string()),
				indexed_db_names: z.array(z.string()),
				cache_names: z.array(z.string()),
				content_fingerprints: z.array(z.object({
					scope: z.enum([
						"cookie",
						"local_storage",
						"session_storage",
						"indexed_db_schema",
						"indexed_db_record",
						"cache_entry"
					]),
					identity_sha256: z.string().regex(/^[a-f0-9]{64}$/u),
					value_sha256: z.string().regex(/^[a-f0-9]{64}$/u).nullable(),
					projection_version: z.literal(2).optional().describe("IndexedDB schema projection including database version; absent on historical store-only fingerprints."),
					complete: z.boolean()
				})).default([]),
				fingerprint_algorithm: z.literal("sha256").default("sha256"),
				fingerprints_complete: z.boolean().default(false),
				values_redacted: z.literal(true)
			}),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/canonicalDigest.js
var digestCanonicalValue, emitCanonical;
function init_canonicalDigest() {
	return (init_canonicalDigest = __esmMin((() => {
		digestCanonicalValue = (value, context = "Comparison") => {
			const hash = createHash("sha256");
			let buffered = "";
			const flush = () => {
				if (buffered.length === 0) return;
				hash.update(buffered);
				buffered = "";
			};
			const emit = (part) => {
				if (part.length >= 8192) {
					flush();
					hash.update(part);
					return;
				}
				buffered += part;
				if (buffered.length >= 8192) flush();
			};
			const encoded = emitCanonical(value, emit, new Set());
			if (!encoded) throw new TypeError(`${context} could not canonicalize data`);
			flush();
			return hash.digest("hex");
		};
		emitCanonical = (value, emit, ancestors) => {
			if (typeof value === "number" && !Number.isFinite(value)) throw new Error(Number.isNaN(value) ? "NaN is not allowed" : "Infinity is not allowed");
			if (value === null || typeof value !== "object") {
				const encoded = JSON.stringify(value);
				if (encoded === undefined) return false;
				emit(encoded);
				return true;
			}
			if (ancestors.has(value)) throw new Error("Circular reference detected");
			ancestors.add(value);
			try {
				if ("toJSON" in value && typeof value.toJSON === "function") {
					const normalized = value.toJSON();
					return emitCanonical(normalized, emit, ancestors);
				}
				if (Array.isArray(value)) {
					emit("[");
					const length = value.length;
					for (let index = 0; index < length; index += 1) {
						if (index > 0) emit(",");
						if (!(index in value)) continue;
						const item = value[index];
						emitCanonical(item === undefined || typeof item === "symbol" ? null : item, emit, ancestors);
					}
					emit("]");
				} else {
					emit("{");
					let first = true;
					for (const key of Object.keys(value).sort()) {
						if (Reflect.get(value, key) === undefined || typeof Reflect.get(value, key) === "symbol") continue;
						const item = Reflect.get(value, key);
						if (!first) emit(",");
						first = false;
						emit(JSON.stringify(key));
						emit(":");
						if (!emitCanonical(item, emit, ancestors)) emit("undefined");
					}
					emit("}");
				}
				return true;
			} finally {
				ancestors.delete(value);
			}
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRouteFacts.js
var javaScriptRouteMechanismSchema, javaScriptRouteSegmentSchema, javaScriptRouteCandidateSchema, javaScriptRouteWorkCapacitySchema, javaScriptRouteSourceFactsSchema;
function init_javascriptRouteFacts() {
	return (init_javascriptRouteFacts = __esmMin((() => {
		init_javascriptSourceCoordinates();
		javaScriptRouteMechanismSchema = z.enum([
			"router-call",
			"nested-route-object",
			"typed-route-tree",
			"next-app-chunk",
			"navigation-target",
			"route-string-constant"
		]);
		javaScriptRouteSegmentSchema = z.strictObject({
			value: z.string(),
			location: javascriptSourceRangeSchema,
			origin: z.enum([
				"literal",
				"property-name",
				"next-app-path"
			])
		});
		javaScriptRouteCandidateSchema = z.strictObject({
			path: z.string().regex(/^\//u),
			mechanism: javaScriptRouteMechanismSchema,
			confidence: z.enum([
				"low",
				"medium",
				"high"
			]),
			derivation: z.enum([
				"literal",
				"joined",
				"inferred"
			]),
			location: javascriptSourceRangeSchema,
			segments: z.array(javaScriptRouteSegmentSchema)
		});
		javaScriptRouteWorkCapacitySchema = z.strictObject({
			kind: z.literal("route-work-or-facts"),
			limit_bytes: z.int().nonnegative(),
			accounted_fact_bytes: z.int().nonnegative(),
			accounted_work_bytes: z.int().nonnegative()
		});
		javaScriptRouteSourceFactsSchema = z.strictObject({
			candidates: z.array(javaScriptRouteCandidateSchema),
			unresolved: z.array(z.strictObject({
				mechanism: javaScriptRouteMechanismSchema,
				location: javascriptSourceRangeSchema,
				reason: z.string()
			})),
			capacity: z.discriminatedUnion("kind", [javaScriptRouteWorkCapacitySchema, z.strictObject({
				kind: z.literal("result-bytes"),
				limit_bytes: z.int().nonnegative(),
				preceding_work_capacity: javaScriptRouteWorkCapacitySchema.nullable()
			})]).nullable()
		});
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRouteInventory.js
/** Join only owned syntax facts and source metadata; never fetch or reinterpret source text. */
function* buildJavaScriptRouteInventorySteps(inputs, byteBudget = JAVASCRIPT_STATIC_FACT_BYTES, captureOmissions = []) {
	const sources = [], occurrences = [], unknowns = [];
	const routes = new Map(), sourceIdsByRoute = new Map(), seenOccurrences = new Set(), seenGaps = new Set();
	const contexts = [];
	const headerBytes = jsonValueByteLength({
		inventory_id: `jsri:${"f".repeat(64)}`,
		source_manifest_sha256: "f".repeat(64),
		sources: [],
		routes: [],
		occurrences: [],
		unknowns: [],
		capacity: {
			limit_bytes: Number.MAX_SAFE_INTEGER,
			accounted_bytes: Number.MAX_SAFE_INTEGER
		},
		coverage: {
			scope: "provided-code-sources",
			source_parsing: "complete",
			candidate_enumeration: "complete",
			application_routes: "unknown"
		},
		statistics: Object.fromEntries([
			"sources_seen",
			"sources_retained",
			"route_patterns",
			"occurrences",
			"unanchored_literals_excluded"
		].map((key) => [key, Number.MAX_SAFE_INTEGER])),
		limitations: [...INVENTORY_LIMITATIONS]
	});
	if (!Number.isSafeInteger(byteBudget) || byteBudget < headerBytes) throw new RangeError(`Route inventory budget must fit its ${headerBytes}-byte envelope.`);
	let accounted = headerBytes, capacity = null, partial = false, unanchored = 0;
	const reserve = (value) => {
		if (capacity !== null) return false;
		const bytes = jsonValueByteLength(value, byteBudget - accounted) + 1;
		if (bytes > byteBudget - accounted) {
			capacity = {
				limit_bytes: byteBudget,
				accounted_bytes: accounted
			};
			partial = true;
			return false;
		}
		accounted += bytes;
		return true;
	};
	const retainGap = (body) => {
		const value = {
			id: routeGapId(body),
			...body
		};
		if (!seenGaps.has(value.id) && reserve(value)) {
			unknowns.push(value);
			seenGaps.add(value.id);
		}
	};
	const gap = (source, kind, reason, source_range = null) => retainGap({
		source_id: source.id,
		kind,
		source_range,
		reason
	});
	for (const { unit, count, reason } of captureOmissions) {
		yield;
		partial = true;
		retainGap({
			source_id: null,
			kind: "capture-omission",
			source_range: null,
			reason,
			capture_omission: {
				unit,
				count
			}
		});
	}
	const manifestIds = [];
	for (const input of inputs) {
		yield;
		const metadata = classifyNextAppRoutePath(input.url ?? input.path ?? "", input.url !== null ? { kind: "script-url" } : {
			kind: "source-path",
			source: input.next_app_context ?? {
				kind: "unknown",
				package: null,
				reason: "Next App Router source applicability was not measured."
			}
		});
		const nextContext = metadata === undefined ? undefined : input.next_app_context;
		const id = lookupId("jss", [
			input.key,
			input.path,
			input.url,
			input.sha256,
			input.container_sha256,
			...nextContext === undefined ? [] : [nextContext]
		]);
		manifestIds.push(id);
		const prefix = input.url === null ? undefined : nextScriptBasePath(input.url);
		const source = {
			id,
			key: input.key,
			path: input.path,
			url: input.url,
			sha256: input.sha256,
			container_sha256: input.container_sha256,
			status: input.status,
			...nextContext === undefined ? {} : { next_app_context: nextContext },
			reported_route_capacity: input.facts?.capacity ?? null,
			reason: input.reason,
			base_path: prefix ? {
				value: prefix,
				basis: "next-script-url",
				status: "inferred"
			} : null
		};
		if (!reserve(source)) continue;
		sources.push(source);
		const metadataPath = metadata?.kind === "known" ? metadata.path : undefined;
		contexts.push({
			input,
			source,
			metadataPath
		});
		if (metadata?.kind === "unknown") {
			partial = true;
			gap(source, "interpretation", metadata.reason);
		}
		if (input.status !== "complete" || input.facts === null) {
			partial = true;
			gap(source, "source-unavailable", input.reason ?? "Route syntax was not fully measured for this source.");
		}
		if (source.base_path !== null) gap(source, "inferred-base", "A Next script URL prefix is an inferred routing base; assetPrefix may differ from the deployed route base.");
		if (input.facts?.capacity !== null && input.facts?.capacity !== undefined) {
			partial = true;
			gap(source, "capacity", input.facts.capacity.kind === "result-bytes" ? `Route facts exceeded the ${input.facts.capacity.limit_bytes}-byte remaining serialized-result budget; additional candidates remain unknown.` : `Source route work/facts reached ${input.facts.capacity.limit_bytes} accounted bytes; additional candidates remain unknown.`);
		}
		for (const unknown of input.facts?.unresolved ?? []) {
			partial = true;
			gap(source, "interpretation", unknown.reason, unknown.location);
		}
	}
	const prefixPath = (path, source, applicationRelative) => {
		const base = source.base_path?.value;
		return base === undefined || !applicationRelative && (path === base || path.startsWith(`${base}/`)) ? path : path === "/" ? base : `${base}${path}`;
	};
	const applicationRoot = (path, source, applicationRelative) => {
		const base = source.base_path?.value;
		const start = !applicationRelative && base !== undefined && (path === base || path.startsWith(`${base}/`)) ? base.length + 1 : 1;
		const end = path.indexOf("/", start);
		return path.slice(start, end < 0 ? undefined : end);
	};
	const roots = new Set();
	for (const { input, source, metadataPath } of contexts) {
		yield;
		if (metadataPath !== undefined) {
			const root = applicationRoot(metadataPath, source, true);
			if (root) roots.add(root);
		}
		for (const candidate of input.facts?.candidates ?? []) if (candidate.mechanism !== "route-string-constant") {
			const root = applicationRoot(candidate.path, source, candidate.mechanism === "next-app-chunk");
			if (root) roots.add(root);
		}
	}
	const append = (source, candidate, origin) => {
		if (capacity !== null) return;
		const applicationRelative = candidate.mechanism === "next-app-chunk";
		const path = prefixPath(candidate.path, source, applicationRelative);
		if (candidate.mechanism === "route-string-constant" && !roots.has(applicationRoot(candidate.path, source, applicationRelative))) {
			unanchored++;
			return;
		}
		const route_id = routeId(path), inferredBase = path === candidate.path ? null : source.base_path.value;
		const identity = [
			source.id,
			path,
			candidate.mechanism,
			origin,
			candidate.location,
			candidate.segments
		];
		const id = lookupId("jso", identity);
		if (seenOccurrences.has(id)) return;
		const occurrence = {
			id,
			route_id,
			source_id: source.id,
			mechanism: candidate.mechanism,
			confidence: inferredBase === null ? candidate.confidence : "low",
			derivation: inferredBase === null ? candidate.derivation : "inferred",
			source_range: origin === "source-syntax" ? candidate.location : null,
			origin,
			unprefixed_path: candidate.path,
			inferred_base_path: inferredBase,
			segments: origin === "source-syntax" ? candidate.segments : []
		};
		let route = routes.get(path);
		if (route === undefined) {
			route = {
				id: route_id,
				path,
				...classify(path, [candidate.mechanism]),
				confidence: occurrence.confidence,
				mechanisms: [],
				occurrence_count: 0,
				source_count: 0,
				primary_occurrence_id: id
			};
			if (!reserve({
				...route,
				classification_basis: "router-configuration",
				confidence: "medium",
				mechanisms: javaScriptRouteMechanismSchema.options,
				occurrence_count: Number.MAX_SAFE_INTEGER,
				source_count: Number.MAX_SAFE_INTEGER
			})) return;
		}
		if (!reserve(occurrence)) return;
		if (!routes.has(path)) {
			routes.set(path, route);
			sourceIdsByRoute.set(route_id, new Set());
		}
		occurrences.push(occurrence);
		seenOccurrences.add(id);
		route.occurrence_count++;
		const routeSources = sourceIdsByRoute.get(route_id);
		routeSources.add(source.id);
		route.source_count = routeSources.size;
		if (!route.mechanisms.includes(candidate.mechanism)) {
			route.mechanisms.push(candidate.mechanism);
			Object.assign(route, classify(path, route.mechanisms));
		}
		if (ranks[occurrence.confidence] > ranks[route.confidence] || ranks[occurrence.confidence] === ranks[route.confidence] && id < route.primary_occurrence_id) {
			route.confidence = occurrence.confidence;
			route.primary_occurrence_id = id;
		}
	};
	for (const { input, source, metadataPath } of contexts) {
		yield;
		if (metadataPath !== undefined) append(source, {
			path: metadataPath,
			mechanism: "next-app-chunk",
			confidence: "medium",
			derivation: "joined",
			location: null,
			segments: []
		}, source.url === null ? "source-path" : "source-url");
		for (const candidate of input.facts?.candidates ?? []) {
			yield;
			append(source, candidate, "source-syntax");
			if (capacity !== null) break;
		}
	}
	sources.sort((a, b) => order(a.key, b.key) || order(a.id, b.id));
	occurrences.sort((a, b) => order(a.id, b.id));
	const items = [...routes.values()].sort((a, b) => order(a.path, b.path));
	for (const route of items) route.mechanisms.sort(order);
	unknowns.sort((a, b) => order(a.source_id ?? "", b.source_id ?? "") || order(a.kind, b.kind) || (a.source_range?.start.line ?? 0) - (b.source_range?.start.line ?? 0) || (a.source_range?.start.column ?? 0) - (b.source_range?.start.column ?? 0) || (a.source_range?.end.line ?? 0) - (b.source_range?.end.line ?? 0) || (a.source_range?.end.column ?? 0) - (b.source_range?.end.column ?? 0) || order(a.reason, b.reason));
	const source_manifest_sha256 = hash(manifestIds.sort(order));
	const result = {
		source_manifest_sha256,
		sources,
		routes: items,
		occurrences,
		unknowns,
		capacity,
		coverage: {
			scope: "provided-code-sources",
			source_parsing: sources.length === 0 ? "unknown" : sources.some((source) => source.status !== "complete") || capacity !== null ? "partial" : "complete",
			candidate_enumeration: partial ? "partial" : "complete",
			application_routes: "unknown"
		},
		statistics: {
			sources_seen: inputs.length,
			sources_retained: sources.length,
			route_patterns: items.length,
			occurrences: occurrences.length,
			unanchored_literals_excluded: unanchored
		},
		limitations: [...INVENTORY_LIMITATIONS]
	};
	return {
		inventory_id: `jsri:${hash(["javascript-routes-v1", result])}`,
		...result
	};
}
var sourceStatus, confidence, sourceShape, javaScriptRouteInventorySourceSchema, javaScriptRouteOccurrenceSchema, javaScriptInventoryRouteSchema, javaScriptRouteCaptureOmissionSchema, javaScriptRouteGapSchema, capacitySchema, inventoryShape, javaScriptRouteInventorySchema, hash, lookupId, routeGapId, routeId, order, ranks, classify, INVENTORY_LIMITATIONS;
function init_javascriptRouteInventory() {
	return (init_javascriptRouteInventory = __esmMin((() => {
		init_javascriptSourceCoordinates();
		init_canonicalDigest();
		init_jsonValueByteLength();
		init_digests();
		init_javascriptAnalysisResourceControls();
		init_javascriptRouteFacts();
		init_javascriptRoutePaths();
		sourceStatus = z.enum([
			"complete",
			"partial",
			"unavailable",
			"unknown"
		]);
		confidence = javaScriptRouteCandidateSchema.shape.confidence;
		sourceShape = {
			id: z.string().regex(/^jss:[a-f0-9]{32}$/u),
			key: z.string(),
			path: z.string().nullable(),
			url: z.string().nullable(),
			sha256: digestSchema.nullable(),
			container_sha256: digestSchema.nullable(),
			status: sourceStatus,
			reported_route_capacity: javaScriptRouteSourceFactsSchema.shape.capacity,
			reason: z.string().nullable(),
			next_app_context: nextAppSourceContextSchema.exactOptional(),
			base_path: z.strictObject({
				value: z.string(),
				basis: z.literal("next-script-url"),
				status: z.literal("inferred")
			}).nullable()
		};
		javaScriptRouteInventorySourceSchema = z.strictObject(sourceShape);
		javaScriptRouteOccurrenceSchema = z.strictObject({
			id: z.string().regex(/^jso:[a-f0-9]{32}$/u),
			route_id: z.string().regex(/^jsr:[a-f0-9]{32}$/u),
			source_id: sourceShape.id,
			mechanism: javaScriptRouteMechanismSchema,
			confidence,
			derivation: javaScriptRouteCandidateSchema.shape.derivation,
			source_range: javascriptSourceRangeSchema.nullable(),
			origin: z.enum([
				"source-syntax",
				"source-path",
				"source-url"
			]),
			unprefixed_path: z.string(),
			inferred_base_path: z.string().nullable(),
			segments: z.array(javaScriptRouteSegmentSchema)
		});
		javaScriptInventoryRouteSchema = z.strictObject({
			id: z.string().regex(/^jsr:[a-f0-9]{32}$/u),
			path: z.string().regex(/^\//u),
			classification: z.enum([
				"page",
				"system",
				"unknown"
			]),
			classification_basis: z.enum([
				"next-app-page",
				"router-configuration",
				"path-name-heuristic",
				"unknown"
			]),
			confidence,
			mechanisms: z.array(javaScriptRouteMechanismSchema),
			occurrence_count: z.int().nonnegative(),
			source_count: z.int().nonnegative(),
			primary_occurrence_id: javaScriptRouteOccurrenceSchema.shape.id
		});
		javaScriptRouteCaptureOmissionSchema = z.strictObject({
			unit: z.enum(["script-records", "script-sources"]),
			count: z.int().nonnegative().nullable()
		});
		javaScriptRouteGapSchema = z.strictObject({
			id: z.string().regex(/^jsg:[a-f0-9]{32}$/u),
			source_id: sourceShape.id.nullable(),
			kind: z.enum([
				"source-unavailable",
				"interpretation",
				"inferred-base",
				"capacity",
				"capture-omission"
			]),
			source_range: javascriptSourceRangeSchema.nullable(),
			reason: z.string(),
			capture_omission: javaScriptRouteCaptureOmissionSchema.exactOptional()
		});
		capacitySchema = z.strictObject({
			limit_bytes: z.int().nonnegative(),
			accounted_bytes: z.int().nonnegative()
		});
		inventoryShape = z.strictObject({
			inventory_id: z.string().regex(/^jsri:[a-f0-9]{64}$/u),
			source_manifest_sha256: digestSchema,
			sources: z.array(javaScriptRouteInventorySourceSchema),
			routes: z.array(javaScriptInventoryRouteSchema),
			occurrences: z.array(javaScriptRouteOccurrenceSchema),
			unknowns: z.array(javaScriptRouteGapSchema),
			coverage: z.strictObject({
				scope: z.literal("provided-code-sources"),
				source_parsing: z.enum([
					"complete",
					"partial",
					"unknown"
				]),
				candidate_enumeration: z.enum(["complete", "partial"]),
				application_routes: z.literal("unknown")
			}),
			statistics: z.strictObject({
				sources_seen: z.int().nonnegative(),
				sources_retained: z.int().nonnegative(),
				route_patterns: z.int().nonnegative(),
				occurrences: z.int().nonnegative(),
				unanchored_literals_excluded: z.int().nonnegative()
			}),
			capacity: capacitySchema.nullable(),
			limitations: z.array(z.string())
		});
		javaScriptRouteInventorySchema = inventoryShape.superRefine((value, context) => {
			const sources = new Set(), routes = new Map(), occurrences = new Map();
			for (const source of value.sources) {
				if (sources.has(source.id) || source.id !== lookupId("jss", [
					source.key,
					source.path,
					source.url,
					source.sha256,
					source.container_sha256,
					...source.next_app_context === undefined ? [] : [source.next_app_context]
				])) context.addIssue({
					code: "custom",
					path: ["sources"],
					message: "Route source identity must be unique and bind source/content/applicability fields"
				});
				sources.add(source.id);
			}
			for (const route of value.routes) {
				if (routes.has(route.id) || route.id !== routeId(route.path)) context.addIssue({
					code: "custom",
					path: ["routes"],
					message: "Route identity must uniquely bind its exact pattern"
				});
				routes.set(route.id, route);
			}
			const byRoute = new Map();
			for (const occurrence of value.occurrences) {
				if (occurrences.has(occurrence.id) || !sources.has(occurrence.source_id) || !routes.has(occurrence.route_id) || occurrence.id !== lookupId("jso", [
					occurrence.source_id,
					routes.get(occurrence.route_id)?.path ?? null,
					occurrence.mechanism,
					occurrence.origin,
					occurrence.source_range,
					occurrence.segments
				])) context.addIssue({
					code: "custom",
					path: ["occurrences"],
					message: "Route occurrences require unique identities and retained source/route owners"
				});
				occurrences.set(occurrence.id, occurrence);
				let rows = byRoute.get(occurrence.route_id);
				if (rows === undefined) {
					rows = [];
					byRoute.set(occurrence.route_id, rows);
				}
				rows.push(occurrence);
			}
			for (const route of value.routes) {
				const rows = byRoute.get(route.id) ?? [], primary = occurrences.get(route.primary_occurrence_id);
				if (rows.length !== route.occurrence_count || new Set(rows.map((row) => row.source_id)).size !== route.source_count || primary?.route_id !== route.id || rows.some((row) => !route.mechanisms.includes(row.mechanism)) || new Set(rows.map((row) => row.mechanism)).size !== new Set(route.mechanisms).size || new Set(route.mechanisms).size !== route.mechanisms.length || route.confidence !== primary?.confidence || rows.some((row) => ranks[row.confidence] > ranks[route.confidence]) || route.classification !== classify(route.path, route.mechanisms).classification || route.classification_basis !== classify(route.path, route.mechanisms).classification_basis) context.addIssue({
					code: "custom",
					path: ["routes"],
					message: "Route aggregates and primary provenance must match their occurrences"
				});
			}
			if (value.statistics.sources_retained !== value.sources.length || value.statistics.route_patterns !== value.routes.length || value.statistics.occurrences !== value.occurrences.length) context.addIssue({
				code: "custom",
				path: ["statistics"],
				message: "Route statistics must count retained facts"
			});
			const gaps = new Set();
			for (const gap of value.unknowns) {
				if (gaps.has(gap.id) || gap.id !== routeGapId(gap) || gap.source_id !== null && !sources.has(gap.source_id)) context.addIssue({
					code: "custom",
					path: ["unknowns"],
					message: "An attributed route gap requires a unique content-bound identity and retained source"
				});
				if (gap.kind === "capture-omission" !== (gap.capture_omission !== undefined) || gap.kind === "capture-omission" && (gap.source_id !== null || gap.source_range !== null)) context.addIssue({
					code: "custom",
					path: ["unknowns"],
					message: "Capture omissions keep capture-level counts and have no invented source or range."
				});
				gaps.add(gap.id);
			}
			const { inventory_id, ...body } = value;
			if (inventory_id !== `jsri:${hash(["javascript-routes-v1", body])}`) context.addIssue({
				code: "custom",
				path: ["inventory_id"],
				message: "Inventory identity must bind all retained facts and coverage."
			});
		});
		hash = (value) => digestCanonicalValue(value, "JavaScript route fact");
		lookupId = (prefix, value) => `${prefix}:${hash(value).slice(0, 32)}`;
		routeGapId = (gap) => lookupId("jsg", [
			gap.source_id,
			gap.kind,
			gap.source_range,
			gap.reason,
			...gap.capture_omission === undefined ? [] : [gap.capture_omission]
		]);
		routeId = (path) => lookupId("jsr", path);
		order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
		ranks = {
			low: 0,
			medium: 1,
			high: 2
		};
		classify = (path, mechanisms) => {
			if (/(?:^|\/)(?:auth|login|logout|signin|signup|billing|callback|callbacks|oauth|sso)(?:\/|$)/iu.test(path)) return {
				classification: "system",
				classification_basis: "path-name-heuristic"
			};
			if (mechanisms.includes("next-app-chunk")) return {
				classification: "page",
				classification_basis: "next-app-page"
			};
			if (mechanisms.includes("nested-route-object") || mechanisms.includes("typed-route-tree")) return {
				classification: "page",
				classification_basis: "router-configuration"
			};
			return {
				classification: "unknown",
				classification_basis: "unknown"
			};
		};
		INVENTORY_LIMITATIONS = [
			"Routes are static candidates from the provided code sources. Reachability, permissions, server-only routes and the complete application route set are unverified.",
			"Pattern IDs are exact path identities within this inventory. Occurrence and source IDs retain source/content identity and precise syntax ranges; metadata-only discoveries have no AST range.",
			"System classification is a path-name heuristic. Asset URL prefixes can differ from routing bases; inferred prefixes retain the original unprefixed path.",
			"Unbound path strings require a top-level segment supported by structural routes or navigation candidates. Unknown or missing source facts do not establish route absence."
		];
	})))();
}

//#endregion
//#region dist/domain/emptyArraySchema.js
var emptyArraySchema;
function init_emptyArraySchema() {
	return (init_emptyArraySchema = __esmMin((() => {
		emptyArraySchema = z.array(z.never()).length(0);
	})))();
}

//#endregion
//#region dist/domain/webBundleAnalysis.js
var DEFAULT_WEB_BUNDLE_HEAP_MB, MIN_WEB_BUNDLE_HEAP_MB, MAX_WEB_BUNDLE_HEAP_MB, DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS, DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS, DEFAULT_SOURCE_MAP_FETCH_TIMEOUT_MS, webBundleHeapDescription, webBundleScriptTimeoutDescription, webBundleTotalTimeoutDescription, analyzeWebBundleInputSchema, webBundleScriptTimeoutRecovery, webBundleTotalTimeoutRecovery, webBundleMemoryExhaustion, webBundleHeapRange, webBundleHeapIncrease, webBundleHeapDoesNotRaise, webBundleHeapExhaustedReason, webBundleHeapExhaustedRemediation, webBundleFixedByteBudget, webBundleResultAdmissionFailure, sourceLocationSchema, basisSchema, findingSchema, originalSourceSchema, originalModuleEdgeSchema, sourceMapMappingSchema, sourceMapContextShape, parsedSourceMapShape, responseIdentitySchema, sourceMapSchema, webTextArtifactSummarySchema, webSourceMapsSchema, webSourceMapFetchPartialObservationSchema, webBundleAcquisitionPartialObservationSchema, webBundleAnalysisSchema;
function init_webBundleAnalysis() {
	return (init_webBundleAnalysis = __esmMin((() => {
		init_browserCompleteness();
		init_browserObservationSchemas();
		init_javascriptRouteInventory();
		init_browserDeadline();
		init_emptyArraySchema();
		init_browserObservation();
		init_webContentArtifact();
		DEFAULT_WEB_BUNDLE_HEAP_MB = 1024;
		MIN_WEB_BUNDLE_HEAP_MB = 128;
		MAX_WEB_BUNDLE_HEAP_MB = 16384;
		DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS = 3e4;
		DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS = 3e5;
		DEFAULT_SOURCE_MAP_FETCH_TIMEOUT_MS = 3e4;
		webBundleHeapDescription = `Heap phase: maximum V8 old-space for the isolated inert-script analyzer, in MiB (default ${String(DEFAULT_WEB_BUNDLE_HEAP_MB)}, range ${String(128)}..${String(MAX_WEB_BUNDLE_HEAP_MB)}). Omitted means ${String(DEFAULT_WEB_BUNDLE_HEAP_MB)} and applies on the next call. This is not a total process RSS limit, not analysis_timeout_ms, and not total_analysis_timeout_ms. Bun ignores V8 flags; Windows Bun uses an owned process commit limit plus a 512 MiB runtime reserve, while other Bun hosts have no enforced memory limit. Raising max_heap_mb does not raise the fixed worker protocol or result byte budgets.`;
		webBundleScriptTimeoutDescription = `Per-script deadline phase: maximum startup, analysis and result transfer time for one captured script, in milliseconds (default ${String(DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS)}, range 1..${String(MAX_BROWSER_DEADLINE_MS)}). Omitted means ${String(DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS)}. deadlineExpired for one script is not total_analysis_timeout_ms. A per-script value above the effective total is rejected. Timed-out scripts are explicit unknowns and other scripts may still be analyzed. Applies on the next call.`;
		webBundleTotalTimeoutDescription = `Total analysis deadline phase: maximum time for all captured-script analysis, in milliseconds (default ${String(DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS)}, range 1..${String(MAX_BROWSER_DEADLINE_MS)}). Omitted means ${String(DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS)}. This is not the per-script analysis_timeout_ms, not capture, and not source-map fetch. A per-script timeout above this total is rejected. Unstarted scripts remain explicit unknowns. Applies on the next call.`;
		analyzeWebBundleInputSchema = inspectWebPageWithSourceInputSchema.safeExtend({
			fetch_source_maps: z.boolean().default(false),
			max_heap_mb: z.number().int().min(128).max(MAX_WEB_BUNDLE_HEAP_MB).optional().describe(webBundleHeapDescription),
			analysis_timeout_ms: optionalBrowserDeadlineMs(webBundleScriptTimeoutDescription),
			total_analysis_timeout_ms: optionalBrowserDeadlineMs(webBundleTotalTimeoutDescription),
			source_map_fetch_timeout_ms: optionalBrowserDeadlineMs(`Source-map fetch deadline in milliseconds (default ${String(DEFAULT_SOURCE_MAP_FETCH_TIMEOUT_MS)}). Omitted means ${String(DEFAULT_SOURCE_MAP_FETCH_TIMEOUT_MS)} and applies on the next fetch. A fetch overrun is an item limitation (fetch_failed), not a thrown analysis timeout. Does not raise the fixed 64 MiB response budget or the source-map decode deadline. The response budget has no runtime override.`)
		}).superRefine((input, context) => {
			const perScript = input.analysis_timeout_ms ?? 3e4;
			const total = input.total_analysis_timeout_ms ?? 3e5;
			if (perScript <= total) return;
			context.addIssue({
				code: "custom",
				path: input.analysis_timeout_ms === undefined ? ["total_analysis_timeout_ms"] : ["analysis_timeout_ms"],
				message: `analysis_timeout_ms ${String(perScript)} ms is the per-script deadline and must be less than or equal to total_analysis_timeout_ms ${String(total)} ms. A per-script timeout above the total is rejected. Omitted analysis_timeout_ms means ${String(DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS)}; omitted total_analysis_timeout_ms means ${String(DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS)}.`
			});
		});
		webBundleScriptTimeoutRecovery = (timeoutMs) => ({
			userMessage: `analyze_web_bundle reached its ${String(timeoutMs)} ms per-script deadline (deadlineExpired) for analysis_timeout_ms. This is not total_analysis_timeout_ms and not the MCP client deadline.`,
			remediationAction: `${browserDeadlineIncrease("analysis_timeout_ms", timeoutMs, DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS, "--analysis-timeout-ms")} Keep it less than or equal to total_analysis_timeout_ms (omitted means ${String(DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS)}); a per-script timeout above the total is rejected. ${browserDeadlineRetry} analysis_timeout_ms does not raise max_heap_mb, total_analysis_timeout_ms, or the fixed worker protocol and result byte budgets.`
		});
		webBundleTotalTimeoutRecovery = (timeoutMs) => ({
			userMessage: `analyze_web_bundle reached its ${String(timeoutMs)} ms total captured-script analysis deadline (deadlineExpired) for total_analysis_timeout_ms. This is not the per-script analysis_timeout_ms, not capture, and not source-map fetch.`,
			remediationAction: `${browserDeadlineIncrease("total_analysis_timeout_ms", timeoutMs, DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS, "--total-analysis-timeout-ms")} A per-script analysis_timeout_ms above the total is rejected. ${browserDeadlineRetry} total_analysis_timeout_ms does not raise analysis_timeout_ms, max_heap_mb, source_map_fetch_timeout_ms, or the fixed worker byte budgets.`
		});
		webBundleMemoryExhaustion = (input) => {
			if (input.runtime === "node") return {
				kind: "v8-heap",
				heapMb: input.heapMb
			};
			if (input.memoryLimitReached && input.processMemoryLimitBytes !== null) return {
				kind: "process-commit",
				heapMb: input.heapMb,
				limitBytes: input.processMemoryLimitBytes
			};
			return {
				kind: "bun-allocation",
				heapMb: input.heapMb,
				processMemoryLimitBytes: input.processMemoryLimitBytes
			};
		};
		webBundleHeapRange = () => `range ${String(128)}..${String(MAX_WEB_BUNDLE_HEAP_MB)}; omitted means ${String(DEFAULT_WEB_BUNDLE_HEAP_MB)}`;
		webBundleHeapIncrease = (heapMb) => heapMb < 16384 ? `Increase max_heap_mb above ${String(heapMb)} (integer MiB from ${String(128)} to ${String(MAX_WEB_BUNDLE_HEAP_MB)}; omitted means ${String(DEFAULT_WEB_BUNDLE_HEAP_MB)}), or use --max-heap-mb on the CLI.` : `max_heap_mb is already at the maximum ${String(MAX_WEB_BUNDLE_HEAP_MB)} MiB; do not increase it further.`;
		webBundleHeapDoesNotRaise = "Applies on the next call. Raising max_heap_mb does not raise analysis_timeout_ms, total_analysis_timeout_ms, or the fixed worker protocol and result byte budgets. Those byte budgets have no runtime override.";
		webBundleHeapExhaustedReason = (exhaustion) => {
			const range = webBundleHeapRange();
			switch (exhaustion.kind) {
				case "v8-heap": return `Owned web analyzer exhausted its max_heap_mb V8 old-space heap of ${String(exhaustion.heapMb)} MiB (${range}). This is the isolated analyzer heap, not a process RSS limit.`;
				case "process-commit": return `Owned web analyzer reached its ${String(exhaustion.limitBytes)}-byte process commit limit. That limit is max_heap_mb ${String(exhaustion.heapMb)} MiB plus a 512 MiB Bun runtime reserve (${range}). Bun ignores the V8 old-space flag, so this is not V8 old-space exhaustion.`;
				case "bun-allocation": return exhaustion.processMemoryLimitBytes === null ? `Owned web analyzer ran out of memory. Bun ignores the V8 old-space flag, so this exit is not the configured max_heap_mb of ${String(exhaustion.heapMb)} MiB (${range}). This host enforces no analyzer process commit limit.` : `Owned web analyzer ran out of memory before its ${String(exhaustion.processMemoryLimitBytes)}-byte process commit limit was reported as reached. That configured limit is max_heap_mb ${String(exhaustion.heapMb)} MiB plus a 512 MiB Bun runtime reserve (${range}). Bun ignores the V8 old-space flag, so this exit is not V8 old-space exhaustion.`;
			}
		};
		webBundleHeapExhaustedRemediation = (exhaustion) => {
			switch (exhaustion.kind) {
				case "v8-heap": return `${webBundleHeapIncrease(exhaustion.heapMb)} ${webBundleHeapDoesNotRaise}`;
				case "process-commit": return `${webBundleHeapIncrease(exhaustion.heapMb)} That raises the Windows process commit limit (max_heap_mb plus the fixed 512 MiB Bun runtime reserve), not a V8 old-space heap. ${webBundleHeapDoesNotRaise}`;
				case "bun-allocation": return exhaustion.processMemoryLimitBytes === null ? `Bun ignores V8 heap flags, so raising max_heap_mb does not change this exit. A reached Windows process commit limit is reported separately. Other Bun hosts enforce no analyzer heap limit. Reduce the analysis instead of increasing max_heap_mb. ${webBundleHeapDoesNotRaise}` : `The configured ${String(exhaustion.processMemoryLimitBytes)}-byte process commit limit was not reported as reached, so raising max_heap_mb does not change this exit. A reached Windows process commit limit is reported separately. Reduce the analysis instead of increasing max_heap_mb. ${webBundleHeapDoesNotRaise}`;
			}
		};
		webBundleFixedByteBudget = (budgetBytes, label) => noRuntimeOverrideSentence(`The ${String(budgetBytes)}-byte web-bundle ${label} has no further room.`, "max_heap_mb");
		webBundleResultAdmissionFailure = (input) => {
			if (input.fixedRemainingBytes <= 0) return {
				kind: "fixed-budget",
				reason: webBundleFixedByteBudget(input.fixedBudgetBytes, "result budget"),
				reportedLimits: { result_bytes: input.fixedBudgetBytes }
			};
			return {
				kind: "host-capacity",
				reason: `The CLI/MCP host heap has no remaining reserved capacity for another web-bundle result (host result capacity ${String(input.hostCapacityBytes)} bytes). The fixed ${String(input.fixedBudgetBytes)}-byte result budget still has ${String(input.fixedRemainingBytes)} bytes available. This is host memory pressure, not exhaustion of that fixed allowance.`,
				remediationAction: "Retry when the CLI/MCP process has more heap headroom. On Node, set NODE_OPTIONS (for example --max-old-space-size=<MiB>) in the environment that starts the CLI or MCP server, then restart that process, to raise this host heap. Raising max_heap_mb changes the isolated analyzer, not this host admission. The fixed result budget is separate and was not exhausted.",
				reportedLimits: {
					result_bytes: input.fixedBudgetBytes,
					result_budget_remaining_bytes: input.fixedRemainingBytes,
					host_result_capacity_bytes: input.hostCapacityBytes
				}
			};
		};
		sourceLocationSchema = z.object({
			script_key: z.string(),
			line: z.int().min(1).nullable(),
			column: z.int().min(0).nullable()
		});
		basisSchema = z.object({
			script_key: z.string(),
			artifact_sha256: z.string().regex(/^[a-f0-9]{64}$/u),
			line: z.int().min(1).nullable(),
			column: z.int().min(0).nullable(),
			detector: z.string()
		});
		findingSchema = z.object({
			value: z.string(),
			mechanism: z.string(),
			location: sourceLocationSchema
		});
		originalSourceSchema = z.object({
			source_index: z.int().min(0).optional(),
			declaration_index: z.int().min(0).optional(),
			source: z.string().nullable(),
			artifact: webTextArtifactSchema.nullable()
		});
		originalModuleEdgeSchema = z.object({
			declaration_index: z.int().min(0).optional(),
			from_source: z.string(),
			kind: z.enum([
				"static_import",
				"dynamic_import",
				"require"
			]),
			specifier: z.string(),
			resolved_source: z.string().nullable()
		});
		sourceMapMappingSchema = z.object({
			source_index: z.int().min(0).optional(),
			declaration_index: z.int().min(0).optional(),
			generated_line: z.int().min(1),
			generated_column: z.int().min(0),
			source: z.string().nullable(),
			original_line: z.int().min(1),
			original_column: z.int().min(0),
			name: z.string().nullable()
		});
		sourceMapContextShape = {
			script_key: z.string(),
			declared_url: z.string(),
			effective_url: z.string().nullable().optional()
		};
		parsedSourceMapShape = {
			artifact: webTextArtifactSchema,
			original_sources: z.array(originalSourceSchema),
			original_module_edges: z.array(originalModuleEdgeSchema),
			mappings: z.array(sourceMapMappingSchema)
		};
		responseIdentitySchema = z.object({
			sha256: z.string().regex(/^[a-f0-9]{64}$/u),
			bytes: z.int().min(0),
			representation: z.literal("fetch-response-body-bytes")
		});
		sourceMapSchema = z.union([
			z.object({
				...sourceMapContextShape,
				...parsedSourceMapShape,
				status: z.literal("included"),
				limitation: z.null()
			}),
			z.object({
				...sourceMapContextShape,
				...parsedSourceMapShape,
				status: z.literal("partial"),
				limitation: z.string()
			}),
			z.object({
				...sourceMapContextShape,
				...parsedSourceMapShape,
				status: z.enum(["fetch_failed", "invalid"]),
				artifact: z.null(),
				/** Older observations omit this; completed bytes need it only when text is absent. */
				response_identity: responseIdentitySchema.exactOptional(),
				original_sources: emptyArraySchema,
				original_module_edges: emptyArraySchema,
				mappings: emptyArraySchema,
				limitation: z.string()
			}),
			z.object({
				...sourceMapContextShape,
				status: z.literal("policy_filtered"),
				artifact: z.null(),
				original_sources: emptyArraySchema,
				original_module_edges: emptyArraySchema,
				mappings: emptyArraySchema,
				limitation: z.string()
			})
		]);
		webTextArtifactSummarySchema = webTextArtifactMetadataSchema.extend({ text_available: z.literal(true) });
		webSourceMapsSchema = z.object({
			status: z.enum([
				"not_requested",
				"included",
				"partial",
				"unavailable"
			]),
			requested: z.int().min(0),
			processed: z.int().min(0),
			items: z.array(sourceMapSchema),
			/** Capture exclusions retain counts/reasons without disallowed URL details. */
			excluded: z.array(browserExclusionSchema.extend({ section: z.literal("source_maps") })).optional(),
			limitation: z.string().min(1).optional()
		}).superRefine((sourceMaps, context) => {
			if (sourceMaps.processed > sourceMaps.requested || sourceMaps.processed !== sourceMaps.items.length) context.addIssue({
				code: "custom",
				message: "Source-map coverage counts are inconsistent"
			});
			if (sourceMaps.processed < sourceMaps.requested && sourceMaps.limitation === undefined) context.addIssue({
				code: "custom",
				message: "Unprocessed source maps require an explicit coverage limitation",
				path: ["limitation"]
			});
			const statuses = sourceMaps.items.map(({ status }) => status);
			const retained = statuses.filter((status) => status === "included" || status === "partial").length;
			const allowedStatuses = sourceMaps.processed < sourceMaps.requested || sourceMaps.excluded?.some(({ count }) => count === null || count > 0) === true ? retained === 0 ? ["unavailable"] : ["partial"] : sourceMaps.items.length === 0 ? ["not_requested", "unavailable"] : retained === 0 ? ["unavailable"] : retained === sourceMaps.items.length && !statuses.includes("partial") ? ["included"] : ["partial"];
			if (!allowedStatuses.includes(sourceMaps.status)) context.addIssue({
				code: "custom",
				message: "Source-map status contradicts retained coverage",
				path: ["status"]
			});
		});
		webSourceMapFetchPartialObservationSchema = z.object({
			kind: z.literal("web-source-map-fetch"),
			source_maps: webSourceMapsSchema
		});
		webBundleAcquisitionPartialObservationSchema = z.object({
			kind: z.literal("web-bundle-acquisition"),
			inspection: webPageInspectionSchema,
			source_maps: webSourceMapsSchema,
			analysis_status: z.literal("not_performed")
		});
		webBundleAnalysisSchema = z.object({
			route_inventory: javaScriptRouteInventorySchema.exactOptional(),
			capture: z.object({
				target_url: z.string(),
				target_origin: recordedBrowserOriginSchema.nullable().optional(),
				scripts_observed: z.int().min(0),
				scripts_analyzed: z.int().min(0),
				source_artifacts: z.array(webTextArtifactSummarySchema)
			}),
			observations: z.object({
				chunks: z.object({
					nodes: z.array(z.object({
						script_key: z.string(),
						url: z.string(),
						artifact_sha256: z.string().regex(/^[a-f0-9]{64}$/u),
						bytes: z.int().min(0)
					})),
					edges: z.array(z.object({
						from_script_key: z.string(),
						kind: z.enum([
							"static_import",
							"dynamic_import",
							"require",
							"worker_import"
						]),
						specifier: z.string(),
						resolved_url: z.string().nullable(),
						location: sourceLocationSchema
					}))
				}),
				routes: z.array(findingSchema),
				endpoints: z.array(findingSchema),
				webmcp_declarations: z.array(z.object({
					name: z.string().nullable(),
					description: z.string().nullable(),
					schema_property_names: z.array(z.string()).describe("Statically known own property names from the declared schema projection; a partial list may omit unresolved members."),
					schema_property_names_coverage: z.enum([
						"complete",
						"partial",
						"unknown",
						"not_present"
					]).optional().describe("Coverage of the schema property-name projection. Missing means unknown for historical observations. Not a schema-validity result."),
					trust: z.literal("page-declared-untrusted"),
					location: sourceLocationSchema
				})),
				source_maps: webSourceMapsSchema
			}),
			inferences: z.array(z.object({
				kind: z.enum([
					"vendor_fingerprint",
					"route_framework",
					"bundle_runtime",
					"endpoint_candidate"
				]),
				value: z.string(),
				confidence: z.enum([
					"low",
					"medium",
					"high"
				]),
				basis: z.array(basisSchema).min(1)
			})),
			unknowns: z.array(z.object({
				dimension: z.string(),
				reason: z.string(),
				affected_script_keys: z.array(z.string())
			})),
			completeness: z.object({
				status: z.enum(["complete", "partial"]),
				parsed_scripts: z.int().min(0),
				parse_failures: z.int().min(0),
				visited_ast_nodes: z.int().min(0)
			}),
			limitations: z.array(z.string())
		});
	})))();
}

//#endregion
//#region dist/domain/webBundleScriptAnalysis.js
var observationsSchema, webBundleScriptAnalysisSchema;
function init_webBundleScriptAnalysis() {
	return (init_webBundleScriptAnalysis = __esmMin((() => {
		init_webBundleAnalysis();
		init_javascriptRouteFacts();
		observationsSchema = z.strictObject({
			edges: webBundleAnalysisSchema.shape.observations.shape.chunks.shape.edges,
			routes: webBundleAnalysisSchema.shape.observations.shape.routes,
			endpoints: webBundleAnalysisSchema.shape.observations.shape.endpoints,
			webmcp_declarations: webBundleAnalysisSchema.shape.observations.shape.webmcp_declarations
		});
		webBundleScriptAnalysisSchema = z.discriminatedUnion("status", [z.strictObject({
			status: z.literal("analyzed"),
			script_key: z.string(),
			parse_status: z.enum([
				"parsed",
				"recovered",
				"failed"
			]),
			visited_ast_nodes: z.number().int().min(0),
			widened_return_references: z.boolean(),
			route_facts: javaScriptRouteSourceFactsSchema.nullable().optional(),
			observations: observationsSchema,
			inferences: webBundleAnalysisSchema.shape.inferences
		}), z.strictObject({
			status: z.literal("unavailable"),
			script_key: z.string(),
			reason: z.enum([
				"worker_failure",
				"deadline",
				"resource_constraint",
				"cancelled",
				"not_started"
			]),
			detail: z.string().optional()
		})]).superRefine((result, context) => {
			if (result.status !== "analyzed") return;
			const checkScriptKey = (scriptKey, path) => {
				if (scriptKey !== result.script_key) context.addIssue({
					code: "custom",
					path,
					message: "Per-script analysis evidence must name its owning script"
				});
			};
			result.observations.edges.forEach((edge, index) => {
				checkScriptKey(edge.from_script_key, [
					"observations",
					"edges",
					index,
					"from_script_key"
				]);
				checkScriptKey(edge.location.script_key, [
					"observations",
					"edges",
					index,
					"location",
					"script_key"
				]);
			});
			for (const collection of ["routes", "endpoints"]) result.observations[collection].forEach((finding, index) => checkScriptKey(finding.location.script_key, [
				"observations",
				collection,
				index,
				"location",
				"script_key"
			]));
			result.observations.webmcp_declarations.forEach((declaration, index) => checkScriptKey(declaration.location.script_key, [
				"observations",
				"webmcp_declarations",
				index,
				"location",
				"script_key"
			]));
			result.inferences.forEach((inference, inferenceIndex) => inference.basis.forEach((basis, basisIndex) => checkScriptKey(basis.script_key, [
				"inferences",
				inferenceIndex,
				"basis",
				basisIndex,
				"script_key"
			])));
			if (result.parse_status === "failed") {
				const hasFindings = result.observations.edges.length > 0 || result.observations.routes.length > 0 || result.observations.endpoints.length > 0 || result.observations.webmcp_declarations.length > 0 || result.inferences.length > 0;
				if (result.visited_ast_nodes !== 0 || result.widened_return_references || hasFindings) context.addIssue({
					code: "custom",
					path: ["parse_status"],
					message: "A failed script parse cannot carry visited nodes or derived findings"
				});
			}
		});
	})))();
}

//#endregion
//#region dist/domain/webBundleAnalyzer.js
var analyzeCapturedWebScript;
function init_webBundleAnalyzer() {
	return (init_webBundleAnalyzer = __esmMin((() => {
		init_webBundleAnalyzerInspection();
		init_webBundleAnalyzerState();
		init_webBundleScriptAnalysis();
		analyzeCapturedWebScript = (script) => {
			const accumulator = createWebBundleAnalysisAccumulator();
			const routeFacts = analyzeScript(script, accumulator);
			const failed = accumulator.failedScripts.length > 0;
			const recovered = accumulator.recoveredScripts.length > 0;
			return webBundleScriptAnalysisSchema.parse({
				status: "analyzed",
				script_key: script.script_key,
				parse_status: failed ? "failed" : recovered ? "recovered" : "parsed",
				visited_ast_nodes: accumulator.visitedNodes,
				widened_return_references: accumulator.widenedScripts.length > 0,
				route_facts: routeFacts,
				observations: {
					edges: accumulator.edges,
					routes: accumulator.routes,
					endpoints: accumulator.endpoints,
					webmcp_declarations: accumulator.webMcp
				},
				inferences: accumulator.inferences
			});
		};
	})))();
}

//#endregion
//#region dist/domain/javascript/javascriptRouteResultBudget.js
var fitJavaScriptRouteSourceFacts;
function init_javascriptRouteResultBudget() {
	return (init_javascriptRouteResultBudget = __esmMin((() => {
		init_jsonValueByteLength();
		fitJavaScriptRouteSourceFacts = (facts, availableBytes) => {
			if (availableBytes <= 0) return undefined;
			if (jsonValueByteLength(facts, availableBytes) <= availableBytes) return facts;
			const result = {
				candidates: [],
				unresolved: [],
				capacity: {
					kind: "result-bytes",
					limit_bytes: availableBytes,
					preceding_work_capacity: facts.capacity === null ? null : facts.capacity.kind === "route-work-or-facts" ? facts.capacity : facts.capacity.preceding_work_capacity
				}
			};
			let bytes = jsonValueByteLength(result, availableBytes);
			if (bytes > availableBytes) return undefined;
			const append = (source, output) => {
				for (const fact of source) {
					const added = jsonValueByteLength(fact, availableBytes - bytes) + (output.length === 0 ? 0 : 1);
					if (bytes + added > availableBytes) break;
					output.push(fact);
					bytes += added;
				}
			};
			append(facts.unresolved, result.unresolved);
			append(facts.candidates, result.candidates);
			return result;
		};
	})))();
}

//#endregion
//#region dist/process/BoundedControlLines.js
/**
* Read LF/CRLF control frames without retaining an oversized line. Limits apply
* to decoded UTF-8 content, excluding the delimiter. Oversize is reported once
* as soon as it is known; rejected content is drained before the next frame.
* The caller owns failure classification and whether to continue reading.
* The supplied iterator owns the input stream's early-return cleanup policy.
*/
async function* readBoundedControlLines(chunks, maxBytes) {
	const decoder = new StringDecoder("utf8");
	let pending = "";
	let pendingBytes = 0;
	let oversized = false;
	const append = (fragment) => {
		if (oversized || fragment.length === 0) return false;
		const bytes = pendingBytes + Buffer.byteLength(fragment);
		if (bytes > maxBytes + (fragment.endsWith("\r") ? 1 : 0)) {
			oversized = true;
			pending = "";
			pendingBytes = 0;
			return true;
		}
		pending += fragment;
		pendingBytes = bytes;
		return false;
	};
	const finish = (delimiter) => {
		const line = delimiter === "lf" && pending.endsWith("\r") ? pending.slice(0, -1) : pending;
		const result = oversized || Buffer.byteLength(line) > maxBytes ? err({ _tag: "ControlLineLimitExceeded" }) : ok(line);
		pending = "";
		pendingBytes = 0;
		oversized = false;
		return result;
	};
	function* consume(decoded) {
		let start = 0;
		for (;;) {
			const newline = decoded.indexOf("\n", start);
			if (newline < 0) {
				if (append(decoded.slice(start))) yield err({ _tag: "ControlLineLimitExceeded" });
				return;
			}
			if (append(decoded.slice(start, newline))) yield err({ _tag: "ControlLineLimitExceeded" });
			if (!oversized) yield finish("lf");
			else {
				pending = "";
				pendingBytes = 0;
				oversized = false;
			}
			start = newline + 1;
		}
	}
	for await (const chunk of chunks) {
		for (let offset = 0; offset < chunk.byteLength; offset += maxBytes + 1) yield* consume(decoder.write(chunk.subarray(offset, offset + maxBytes + 1)));
	}
	yield* consume(decoder.end());
	if (!oversized && pending.length > 0) yield finish("eof");
}
function init_BoundedControlLines() {
	return (init_BoundedControlLines = __esmMin((() => {
		init_result();
	})))();
}

//#endregion
//#region dist/filesystem/OwnedFileHandle.js
var OwnedFileHandle;
function init_OwnedFileHandle() {
	return (init_OwnedFileHandle = __esmMin((() => {
		OwnedFileHandle = class {
			handle;
			#state = { kind: "open" };
			constructor(handle) {
				this.handle = handle;
			}
			/** Close the owned handle, retaining an unconfirmed close as a sticky failure. */
			close() {
				if (this.#state.kind === "closed") return Promise.resolve();
				if (this.#state.kind === "closing") return this.#state.attempt;
				if (this.#state.kind === "failed") return Promise.reject(this.#state.cause);
				if (this.handle.fd < 0) {
					const cause = new Error("File handle was invalidated before this owner confirmed its close");
					this.#state = {
						kind: "failed",
						cause
					};
					return Promise.reject(cause);
				}
				const attempt = Promise.resolve().then(() => this.#attemptClose());
				this.#state = {
					kind: "closing",
					attempt
				};
				return attempt;
			}
			async #attemptClose() {
				try {
					await this.handle.close();
					this.#state = { kind: "closed" };
				} catch (cause) {
					this.#state = this.handle.fd < 0 ? {
						kind: "failed",
						cause
					} : { kind: "open" };
					throw cause;
				}
			}
		};
	})))();
}

//#endregion
//#region dist/filesystem/RegularFile.js
var RegularFileOperationCancelled, assertRegularFileActive, NonRegularFileReadError, RegularFileAdmissionFailure, RegularFileChangedError, SELECTED_REGULAR_FILE_ERROR_CODES, isSelectedRegularFileError, openRegularFile, nonRegularOpenFailure, errnos, UNOPENABLE_FILE_TYPE_ERRNOS, isUnopenableFileTypeError, regularFileState, sameRegularFileState, assertStableRegularFileIdentity;
function init_RegularFile() {
	return (init_RegularFile = __esmMin((() => {
		init_OwnedFileHandle();
		RegularFileOperationCancelled = class extends Error {
			reason;
			_tag = "RegularFileOperationCancelled";
			constructor(reason) {
				super("Regular file operation cancelled", { cause: reason });
				this.reason = reason;
				this.name = this._tag;
			}
		};
		assertRegularFileActive = (signal) => {
			if (signal?.aborted === true) throw new RegularFileOperationCancelled(signal.reason);
		};
		NonRegularFileReadError = class extends Error {
			path;
			code;
			constructor(path, directory) {
				super(`Selected input must be a regular file: ${path}`);
				this.path = path;
				this.name = "NonRegularFileReadError";
				this.code = directory ? "EISDIR" : "ENOTFILE";
			}
		};
		RegularFileAdmissionFailure = class extends Error {
			path;
			cleanupCause;
			owner;
			cause;
			constructor(path, admissionCause, cleanupCause, owner) {
				super(`Selected input failed admission and its descriptor close failed: ${path}`);
				this.path = path;
				this.cleanupCause = cleanupCause;
				this.owner = owner;
				this.name = "RegularFileAdmissionFailure";
				this.cause = admissionCause;
			}
		};
		RegularFileChangedError = class extends Error {
			path;
			code = "ESTALE";
			constructor(path, options) {
				super(`Selected input changed while being read: ${path}`, options);
				this.path = path;
				this.name = "RegularFileChangedError";
			}
		};
		SELECTED_REGULAR_FILE_ERROR_CODES = new Set([
			"ENOENT",
			"ENOTDIR",
			"ELOOP",
			"ENAMETOOLONG",
			"EISDIR",
			"ENOTFILE",
			"ESTALE"
		]);
		isSelectedRegularFileError = (cause) => {
			if (!(cause instanceof Error)) return false;
			const code = Reflect.get(cause, "code");
			return typeof code === "string" && SELECTED_REGULAR_FILE_ERROR_CODES.has(code);
		};
		openRegularFile = async (path, options) => {
			assertRegularFileActive(options.signal);
			const handle = await open(path, constants.O_RDONLY | (constants.O_NONBLOCK ?? 0) | (constants.O_NOCTTY ?? 0) | (options.symlinks === "reject" ? constants.O_NOFOLLOW ?? 0 : 0)).catch(async (cause) => {
				const nonRegular = await nonRegularOpenFailure(path, options.symlinks, cause);
				if (nonRegular === undefined) throw cause;
				throw nonRegular;
			});
			const owner = new OwnedFileHandle(handle);
			try {
				assertRegularFileActive(options.signal);
				const metadata = await handle.stat();
				if (!metadata.isFile()) throw new NonRegularFileReadError(path, metadata.isDirectory());
				assertRegularFileActive(options.signal);
				if (options.symlinks === "reject" && (constants.O_NOFOLLOW ?? 0) === 0) {
					const named = await lstat(path);
					if (named.isSymbolicLink()) throw new NonRegularFileReadError(path, false);
					if (!sameRegularFileState(metadata, named)) throw new RegularFileChangedError(path);
					assertRegularFileActive(options.signal);
				}
				return {
					handle,
					initial: metadata
				};
			} catch (cause) {
				try {
					await owner.close();
				} catch (cleanupCause) {
					throw new RegularFileAdmissionFailure(path, cause, cleanupCause, owner);
				}
				throw cause;
			}
		};
		nonRegularOpenFailure = async (path, symlinks, cause) => {
			if (!isUnopenableFileTypeError(cause)) return undefined;
			const metadata = await (symlinks === "reject" ? lstat : stat)(path).catch(() => undefined);
			if (metadata === undefined || metadata.isFile()) return undefined;
			return new NonRegularFileReadError(path, metadata.isDirectory());
		};
		errnos = constants$1.errno;
		UNOPENABLE_FILE_TYPE_ERRNOS = new Set([
			errnos.ENXIO,
			errnos.EOPNOTSUPP,
			errnos.ENOTSUP
		].flatMap((errno) => errno === undefined ? [] : [-errno]));
		isUnopenableFileTypeError = (cause) => cause instanceof Error && "errno" in cause && typeof cause.errno === "number" && UNOPENABLE_FILE_TYPE_ERRNOS.has(cause.errno);
		regularFileState = (stats) => ({
			dev: stats.dev,
			ino: stats.ino,
			size: stats.size,
			mode: stats.mode,
			mtimeMs: stats.mtimeMs,
			ctimeMs: stats.ctimeMs
		});
		sameRegularFileState = (expected, observed) => observed.isFile() && expected.dev === observed.dev && expected.ino === observed.ino && expected.size === observed.size && expected.mode === observed.mode && ("mtimeNs" in expected && "mtimeNs" in observed ? expected.mtimeNs === observed.mtimeNs && expected.ctimeNs === observed.ctimeNs : expected.mtimeMs === observed.mtimeMs && expected.ctimeMs === observed.ctimeMs);
		assertStableRegularFileIdentity = async (file, path, before, options) => {
			assertRegularFileActive(options.signal);
			const bigint = typeof before.dev === "bigint";
			const named = async () => {
				try {
					const lookup = options.symlinks === "follow" ? stat : lstat;
					return bigint ? await lookup(path, { bigint: true }) : await lookup(path);
				} catch (cause) {
					if (isSelectedRegularFileError(cause)) throw new RegularFileChangedError(path, { cause });
					throw cause;
				}
			};
			if (!sameRegularFileState(before, await file.stat({ bigint })) || !sameRegularFileState(before, await named())) throw new RegularFileChangedError(path);
			assertRegularFileActive(options.signal);
		};
	})))();
}

//#endregion
//#region dist/filesystem/OwnedRegularFile.js
var OwnedRegularFileOperationFailure, RegularFileCancelled, RegularFileCleanupFailure, regularFileCancellation, withOwnedRegularFile, withOwnedFileHandle, retainOwner;
function init_OwnedRegularFile() {
	return (init_OwnedRegularFile = __esmMin((() => {
		init_OwnedFileHandle();
		init_RegularFile();
		OwnedRegularFileOperationFailure = class extends Error {
			operationCause;
			_tag = "OwnedRegularFileOperationFailure";
			constructor(operationCause) {
				super("Owned regular-file operation failed", { cause: operationCause });
				this.operationCause = operationCause;
				this.name = this._tag;
			}
		};
		RegularFileCancelled = class extends Error {
			path;
			owner;
			_tag = "RegularFileCancelled";
			outcome;
			reason;
			constructor(path, owner, completion) {
				super(`Regular file operation cancelled after closing ${path}`, { cause: completion.reason });
				this.path = path;
				this.owner = owner;
				this.name = this._tag;
				this.outcome = completion.outcome;
				this.reason = completion.reason;
			}
		};
		RegularFileCleanupFailure = class extends Error {
			path;
			owner;
			outcome;
			cleanupCause;
			retention;
			completionCancellation;
			operationFailure;
			constructor(facts) {
				const { path, owner, outcome, cleanupCause, retention = { kind: "not_requested" }, completionCancellation, operationFailure } = facts;
				super(`Regular file cleanup failed for ${path}`, { cause: new AggregateError([
					...outcome.kind === "failed" ? [outcome.cause] : [],
					cleanupCause,
					...retention.kind === "callback_threw" ? [retention.cause] : []
				], "File operation and cleanup failures") });
				this.name = "RegularFileCleanupFailure";
				this.path = path;
				this.owner = owner;
				this.outcome = outcome;
				this.cleanupCause = cleanupCause;
				this.retention = retention;
				this.completionCancellation = completionCancellation;
				this.operationFailure = operationFailure;
			}
		};
		regularFileCancellation = (cause) => {
			if (cause instanceof RegularFileCleanupFailure && cause.operationFailure !== undefined) return cause.outcome.kind === "completed" ? cause.completionCancellation : undefined;
			const primary = cause instanceof RegularFileCleanupFailure && cause.outcome.kind === "failed" ? cause.outcome.cause : cause;
			if (primary instanceof RegularFileOperationCancelled || primary instanceof RegularFileCancelled) return { reason: primary.reason };
			return cause instanceof RegularFileCleanupFailure && cause.outcome.kind === "completed" ? cause.completionCancellation : undefined;
		};
		withOwnedRegularFile = async (path, options, operation) => {
			const source = await openRegularFile(path, {
				symlinks: options.symlinks ?? "follow",
				signal: options.signal
			}).catch((cause) => {
				if (!(cause instanceof RegularFileAdmissionFailure)) throw cause;
				const retention = retainOwner(options.retainFailedClose, cause.owner);
				throw new RegularFileCleanupFailure({
					path,
					owner: cause.owner,
					outcome: {
						kind: "failed",
						cause: cause.cause
					},
					cleanupCause: cause.cleanupCause,
					retention
				});
			});
			return withOwnedFileHandle(path, new OwnedFileHandle(source.handle), options, () => operation(source));
		};
		withOwnedFileHandle = async (path, owner, options, operation) => {
			const handle = owner.handle;
			let outcome;
			try {
				assertRegularFileActive(options.signal);
				outcome = {
					kind: "completed",
					value: await operation(handle)
				};
			} catch (cause) {
				outcome = {
					kind: "failed",
					cause
				};
			}
			try {
				await owner.close();
			} catch (cleanupCause) {
				const operationFailure = outcome.kind === "failed" && outcome.cause instanceof OwnedRegularFileOperationFailure ? outcome.cause : undefined;
				const retainedOutcome = operationFailure === undefined ? outcome : {
					kind: "failed",
					cause: operationFailure.operationCause
				};
				const completionCancellation = outcome.kind === "completed" && options.signal?.aborted === true ? { reason: options.signal.reason } : undefined;
				throw new RegularFileCleanupFailure({
					path,
					owner,
					outcome: retainedOutcome,
					cleanupCause,
					retention: retainOwner(options.retainFailedClose, owner),
					completionCancellation,
					operationFailure
				});
			}
			if (outcome.kind === "failed") throw outcome.cause;
			if (options.signal?.aborted === true) throw new RegularFileCancelled(path, owner, {
				outcome,
				reason: options.signal.reason
			});
			return outcome.value;
		};
		retainOwner = (retain, owner) => {
			if (retain === undefined) return { kind: "not_requested" };
			try {
				retain(owner);
				return { kind: "callback_returned" };
			} catch (cause) {
				return {
					kind: "callback_threw",
					cause
				};
			}
		};
	})))();
}

//#endregion
//#region dist/domain/fixedAllowanceRemediation.js
var unchangedRequest, fixedAllowanceRemediation, fixedAllowanceOptions, fixedProducerInputAllowance;
function init_fixedAllowanceRemediation() {
	return (init_fixedAllowanceRemediation = __esmMin((() => {
		unchangedRequest = "Repeating the unchanged request fails the same way.";
		fixedAllowanceRemediation = (allowance, kind) => {
			switch (kind) {
				case "parser": return `${allowance} is a fixed allowance. Worker memory limits, inherited limits, and additional host memory do not raise it. Select another complete input within the allowance when that preserves the needed observation. ${unchangedRequest}`;
				case "count": return `${allowance} is a fixed count. Waiting for an active analysis to finish does not raise it. ${unchangedRequest}`;
				case "bytes": return `${allowance} is a fixed byte allowance. Waiting for an active analysis to finish does not raise it. ${unchangedRequest}`;
				case "report": return `${allowance} is a fixed report allowance. This refusal does not leave a completed report or Evidence record to retrieve, and complete CLI JSON does not raise it. ${unchangedRequest}`;
				case "input": return `Select a suitable complete artifact within ${allowance}. Increasing an evidence-reply file-size allowance does not admit this input. Do not truncate required bytes. ${unchangedRequest}`;
				case "capture": return `${allowance} is a fixed capture allowance. Worker memory limits, inherited limits, and additional host memory do not raise it. ${unchangedRequest}`;
				case "live": return `${allowance} is a fixed capture allowance. Worker memory limits, inherited limits, and additional host memory do not raise it. Capturing the same output exceeds the allowance again; live output may change between requests.`;
				case "work": return `${allowance} is a fixed work allowance. Worker CPU limits and additional CPU time do not raise it. Select another complete artifact within the allowance. ${unchangedRequest}`;
			}
		};
		fixedAllowanceOptions = (allowance, kind) => ({
			retryable: false,
			fixedAllowance: {
				name: allowance,
				kind
			}
		});
		fixedProducerInputAllowance = (bytes, allowance) => fixedAllowanceOptions(`${allowance} of ${String(bytes)} bytes (this release has no runtime override)`, "input");
	})))();
}

//#endregion
//#region dist/domain/analysisErrorBase.js
var ANALYSIS_ERROR_TAGS, AnalysisError, resolvedAnalysisError, primaryAnalysisError;
function init_analysisErrorBase() {
	return (init_analysisErrorBase = __esmMin((() => {
		ANALYSIS_ERROR_TAGS = [
			"AnalysisProtocolError",
			"AnalysisInputError",
			"AnalysisAccessDeniedError",
			"AnalysisArtifactChangedError",
			"AnalysisOutputError",
			"AnalysisCapabilityUnavailableError",
			"AnalysisUnsupportedTargetError",
			"AnalysisCancelledError",
			"AnalysisTimeoutError",
			"AnalysisResourceConstraintError",
			"ProviderSelectionError",
			"ProviderAdapterError",
			"BrowserObservationError",
			"ArtifactOperationError",
			"ProcessCaptureError",
			"EvidenceIntegrityError",
			"EvidenceFileError",
			"UnknownRegistryError",
			"HopperTimeoutError",
			"HopperCancelledError",
			"HopperProtocolError",
			"HopperRemoteError",
			"HopperProcessError",
			"HopperStartError",
			"ConfigurationError",
			"NoBinaryOpenError",
			"BinaryTargetError"
		];
		AnalysisError = class extends Error {
			limit;
			/** Bind the accepted setting at its producing boundary. */
			bindLimit(limit) {
				this.limit = Object.freeze({ ...limit });
				return this;
			}
			#cleanupPrimary;
			#cleanupDependencies;
			#cleanupResourceProjection;
			#cleanupDependents = [];
			diagnostics;
			capturedOutput;
			cleanup;
			cleanupIncomplete;
			#ownedCleanupResources;
			#cleanupResourceOwner;
			#cleanupCompletionOwner;
			#secondaryFailures = [];
			constructor(message, options) {
				super(message, options);
				this.#cleanupPrimary = options?.cleanupPrimary;
				if (options?.limit !== undefined) this.bindLimit(options.limit);
				this.diagnostics = options?.diagnostics === undefined ? undefined : structuredClone(options.diagnostics);
				this.capturedOutput = options?.capturedOutput === undefined ? undefined : { ...options.capturedOutput };
				this.cleanup = options?.cleanup;
				this.cleanupIncomplete = options?.cleanup !== undefined;
				this.#ownedCleanupResources = [...options?.cleanup?.resources ?? []];
				this.partialObservation = options?.partialObservation;
			}
			userMessage = undefined;
			userCategory = undefined;
			executionFailure = undefined;
			partialObservation;
			get cleanupPrimary() {
				return this.#cleanupPrimary;
			}
			/** Later typed failures retained without changing the primary error cause. */
			get secondaryFailures() {
				return [...this.#secondaryFailures];
			}
			cleanupReport = undefined;
			/** Live dependencies own current resource attribution; cleanup keeps history. */
			get cleanupResources() {
				if (this.#cleanupDependencies === undefined) return this.#cleanupResourceOwner?.cleanupResources ?? this.#ownedCleanupResources;
				const pending = [...this.#cleanupDependencies].filter((dependency) => dependency.cleanupIncomplete);
				if (pending.length === 0) return [];
				if (this.#cleanupResourceProjection !== undefined) return this.#cleanupResourceProjection.cleanupResources;
				return [...new Set(pending.flatMap((dependency) => dependency.cleanupResources))];
			}
			/** Whether cleanup follows an explicit owner or dependent errors. */
			get hasCleanupOwner() {
				return this.#cleanupResourceOwner !== undefined || this.#cleanupCompletionOwner !== undefined || this.#cleanupDependencies !== undefined;
			}
			/** Bind attribution only to the producer that owns the complete cleanup set. */
			bindCleanupResourceOwner(owner) {
				this.#cleanupResourceOwner = owner;
				return this;
			}
			/** Observe exact completion without replacing the producer's resource facts. */
			bindCleanupCompletionOwner(owner) {
				this.#cleanupCompletionOwner = owner;
				return this;
			}
			/** Initialize resource facts supplied by a more specific error producer. */
			setCleanupResources(resources) {
				this.#ownedCleanupResources = [...resources];
			}
			/** Retain diagnostic facts without replacing the original typed error. */
			retainDiagnostics(diagnostics) {
				Object.assign(this, { diagnostics: structuredClone({
					...this.diagnostics,
					...diagnostics
				}) });
				return this;
			}
			retainSecondaryFailure(failure, diagnostics) {
				if (diagnostics !== undefined) this.retainDiagnostics(diagnostics);
				this.#secondaryFailures.push(failure);
				return this;
			}
			/** Keep a composed error incomplete until all explicitly owned source errors resolve. */
			bindCleanupDependencies(dependencies, resourceProjection) {
				const pending = this.#cleanupDependencies ??= new Set();
				if (resourceProjection !== undefined) this.#cleanupResourceProjection = resourceProjection;
				for (const dependency of dependencies) {
					if (!dependency.cleanupIncomplete || pending.has(dependency)) continue;
					pending.add(dependency);
					dependency.#cleanupDependents = [...dependency.#cleanupDependents.filter((reference) => reference.deref() !== undefined), new WeakRef(this)];
				}
				if (pending.size === 0) this.resolveCleanup();
				return this;
			}
			/** Clear live cleanup status only after its owning resource confirms retry success. */
			resolveCleanup() {
				if ([...this.#cleanupDependencies ?? []].some((dependency) => dependency.cleanupIncomplete)) return this;
				this.#cleanupDependencies?.clear();
				this.cleanupIncomplete = false;
				for (const reference of this.#cleanupDependents) reference.deref()?.resolveCleanup();
				this.#cleanupDependents = [];
				return this;
			}
			/** Retain a completed observation when a later step fails. */
			retainPartialObservation(observation) {
				this.partialObservation ??= observation;
				return this;
			}
		};
		resolvedAnalysisError = (error) => {
			while (!error.cleanupIncomplete && error.cleanupPrimary !== undefined) error = error.cleanupPrimary;
			return error;
		};
		primaryAnalysisError = (error) => {
			while (error.cleanupPrimary !== undefined) error = error.cleanupPrimary;
			return error;
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactReader.js
var sameArtifactSourceIdentity, copyArtifactEntry, sameArtifactEntry, sameDeclaredIntegrity, sameFormatMetadata, ArtifactReaderFailure, artifactFixedLimitFailure, combineCleanup, errorMessage, artifactPrimaryCleanupLeases, ArtifactEntryContentUnavailable;
function init_ArtifactReader() {
	return (init_ArtifactReader = __esmMin((() => {
		init_fixedAllowanceRemediation();
		init_analysisErrorBase();
		sameArtifactSourceIdentity = (expected, observed) => expected !== undefined && observed.dev === expected.device && observed.ino === expected.inode && observed.size === expected.size && observed.mode === expected.mode && observed.mtimeNs === expected.mtimeNs && observed.ctimeNs === expected.ctimeNs;
		copyArtifactEntry = (entry) => ({
			...entry,
			limitations: [...entry.limitations],
			declaredIntegrity: entry.declaredIntegrity === null ? null : { ...entry.declaredIntegrity },
			...entry.formatMetadata === undefined ? {} : { formatMetadata: structuredClone(entry.formatMetadata) },
			...entry.sourceIdentity === undefined ? {} : { sourceIdentity: { ...entry.sourceIdentity } }
		});
		sameArtifactEntry = (entry, produced) => entry.path === produced.path && entry.sourcePath === produced.sourcePath && entry.kind === produced.kind && entry.declaredSize === produced.declaredSize && entry.compressedSize === produced.compressedSize && entry.executable === produced.executable && entry.encrypted === produced.encrypted && entry.byteOffset === produced.byteOffset && entry.byteLength === produced.byteLength && sameDeclaredIntegrity(entry.declaredIntegrity, produced.declaredIntegrity) && sameFormatMetadata(entry.formatMetadata, produced.formatMetadata) && entry.unpacked === produced.unpacked && entry.adapterKey === produced.adapterKey && entry.limitations.length === produced.limitations.length && entry.limitations.every((limitation, index) => limitation === produced.limitations[index]) && entry.sourceIdentity?.device === produced.sourceIdentity?.device && entry.sourceIdentity?.inode === produced.sourceIdentity?.inode && entry.sourceIdentity?.size === produced.sourceIdentity?.size && entry.sourceIdentity?.mode === produced.sourceIdentity?.mode && entry.sourceIdentity?.mtimeNs === produced.sourceIdentity?.mtimeNs && entry.sourceIdentity?.ctimeNs === produced.sourceIdentity?.ctimeNs;
		sameDeclaredIntegrity = (left, right) => left === right || left !== null && left !== undefined && right !== null && right !== undefined && left.algorithm === right.algorithm && left.digest === right.digest;
		sameFormatMetadata = (left, right) => {
			if (left === right) return true;
			if (Array.isArray(left) || Array.isArray(right)) return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((value, index) => sameFormatMetadata(value, right[index]));
			if (left === null || right === null || typeof left !== "object" || typeof right !== "object") return false;
			return Object.keys(left).length === Object.keys(right).length && Object.entries(left).every(([key, value]) => Object.hasOwn(right, key) && sameFormatMetadata(value, Reflect.get(right, key)));
		};
		ArtifactReaderFailure = class ArtifactReaderFailure extends Error {
			reason;
			details;
			userMessage;
			cancellation;
			cleanup;
			cleanupLeases;
			partialObservation;
			/** The constrained bound for a `limit` reason, when the reader knows it. */
			boundary;
			/** Named admission for a limit whose public recovery is owned by the producer. */
			admission;
			constructor(reason, message, options, details) {
				super(message, options);
				this.reason = reason;
				this.details = details;
				this.name = "ArtifactReaderFailure";
				this.userMessage = options?.userMessage;
				this.cancellation = reason === "cancelled" ? options?.cancellation ?? { reason: options?.cause } : undefined;
				this.cleanup = options?.cleanup;
				this.cleanupLeases = options?.cleanupLeases ?? (this.cleanup === undefined ? [] : undefined);
				this.partialObservation = options?.partialObservation;
				this.boundary = options?.boundary;
				this.admission = options?.admission;
			}
			/** Retain completed facts when a later artifact step fails. */
			retainPartialObservation(observation) {
				this.partialObservation ??= observation;
				return this;
			}
			/** Preserve the primary failure and observation. Supplied leases must cover all merged cleanup. */
			static withCleanup(cause, cleanup, partialObservation, cleanupLeases) {
				const primary = cause instanceof ArtifactReaderFailure ? cause : new ArtifactReaderFailure("io", errorMessage(cause), {
					cause,
					...cause instanceof AnalysisError ? {
						partialObservation: cause.partialObservation,
						...cause.cleanupIncomplete ? { cleanup: ArtifactReaderFailure.cleanupObservation(cause, []) } : {}
					} : {}
				});
				const mergedObservation = partialObservation ?? primary.partialObservation;
				return new ArtifactReaderFailure(primary.reason, primary.message, {
					cause: primary,
					userMessage: primary.userMessage,
					cancellation: primary.cancellation,
					cleanup: combineCleanup(primary.cleanup, cleanup),
					cleanupLeases: cleanupLeases ?? (cleanup === primary.cleanup ? primary.cleanupLeases : undefined),
					...primary.boundary === undefined ? {} : { boundary: primary.boundary },
					...primary.admission === undefined ? {} : { admission: primary.admission },
					...mergedObservation === undefined ? {} : { partialObservation: mergedObservation }
				}, primary.details);
			}
			/** Give otherwise opaque cleanup failures a concrete owned resource. */
			static cleanupObservation(cause, resource) {
				if (cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) return cause.cleanup;
				if (cause instanceof AnalysisError && cause.cleanupIncomplete) return {
					reason: cause.cleanup?.reason ?? cause.message,
					resources: [...cause.cleanupResources]
				};
				return {
					reason: errorMessage(cause),
					resources: typeof resource === "string" ? [resource] : [...resource]
				};
			}
		};
		artifactFixedLimitFailure = (name, maximum, unit) => {
			const message = `${fixedAllowanceRemediation(`${name} of ${String(maximum)} ${unit}`, "parser")} This release has no runtime override. Summary delivery and pagination do not raise this input limit.`;
			return new ArtifactReaderFailure("limit", message, {
				boundary: "capacity",
				userMessage: message
			});
		};
		combineCleanup = (primary, cleanup) => primary === undefined || primary === cleanup ? cleanup : {
			reason: `${primary.reason}; ${cleanup.reason}`,
			resources: [...new Set([...primary.resources, ...cleanup.resources])]
		};
		errorMessage = (cause) => cause instanceof Error ? cause.message : String(cause);
		artifactPrimaryCleanupLeases = (cause) => cause instanceof ArtifactReaderFailure ? cause.cleanupLeases : cause instanceof AnalysisError && cause.cleanupIncomplete ? undefined : [];
		ArtifactEntryContentUnavailable = class extends ArtifactReaderFailure {
			limitation;
			traversal;
			constructor(message, limitation, options, details) {
				super("unavailable", message, options, details);
				this.limitation = limitation;
				this.traversal = options?.traversal;
			}
		};
	})))();
}

//#endregion
//#region dist/artifacts/AnalysisCleanupLease.js
var AnalysisCleanupLease, AnalysisCleanupLeaseGroup;
function init_AnalysisCleanupLease() {
	return (init_AnalysisCleanupLease = __esmMin((() => {
		AnalysisCleanupLease = class AnalysisCleanupLease {
			cleanup;
			#released = false;
			#releasePromise;
			#groups = new Set();
			/** Whether this exact owner has confirmed release. */
			get released() {
				return this.#released;
			}
			#resourceOwner;
			#resources;
			get cleanupResources() {
				return this.#resourceOwner === undefined ? this.#resources : this.#resourceOwner.cleanupResources;
			}
			/** Adopt exact close authority while retaining its live labels across retries. */
			static forCloseOwner(owner, resource) {
				return new AnalysisCleanupLease(() => owner.close(), !("cleanupResources" in owner) ? [resource] : { get cleanupResources() {
					return owner.cleanupResources;
				} });
			}
			constructor(cleanup, resources) {
				this.cleanup = cleanup;
				if (resources !== undefined && "cleanupResources" in resources) {
					this.#resourceOwner = resources;
					this.#resources = undefined;
				} else {
					this.#resourceOwner = undefined;
					this.#resources = resources === undefined ? undefined : [...resources];
				}
			}
			release() {
				if (this.#released) return Promise.resolve();
				if (this.#releasePromise !== undefined) return this.#releasePromise;
				const attempt = Promise.resolve().then(async () => {
					await this.cleanup();
					this.#released = true;
					for (const group of this.#groups) group.ownerReleased(this);
					this.#groups.clear();
				}).finally(() => {
					if (this.#releasePromise === attempt) this.#releasePromise = undefined;
				});
				this.#releasePromise = attempt;
				return attempt;
			}
			/** Binding can follow a concurrent retry that already confirmed release. */
			bindCleanupError(error) {
				new AnalysisCleanupLeaseGroup(error, [this], { preserveResourceAttribution: true });
			}
			/** Bind one aggregate error to every exact lease in a failed retry set. */
			bindCleanupGroup(group) {
				if (this.#released) {
					group.ownerReleased(this);
					return;
				}
				for (const retained of this.#groups) if (!retained.hasLiveError) this.#groups.delete(retained);
				this.#groups.add(group);
			}
		};
		AnalysisCleanupLeaseGroup = class {
			#error;
			#pending;
			constructor(error, owners, options = {}) {
				this.#error = new WeakRef(error);
				this.#pending = new Set(owners);
				if (this.#pending.size === 0) return;
				if (options.preserveResourceAttribution === true) error.bindCleanupCompletionOwner(this);
				else error.bindCleanupResourceOwner(this);
				for (const owner of this.#pending) owner.bindCleanupGroup(this);
			}
			/** Unlabelled owners keep attribution unknown; never match resources by text. */
			get cleanupResources() {
				if ([...this.#pending].some((owner) => owner.cleanupResources === undefined)) return undefined;
				return [...new Set([...this.#pending].flatMap((owner) => owner.cleanupResources ?? []))];
			}
			get hasLiveError() {
				return this.#error.deref() !== undefined;
			}
			ownerReleased(owner) {
				if (!this.#pending.delete(owner) || this.#pending.size > 0) return;
				this.#error.deref()?.resolveCleanup();
				this.#pending.clear();
			}
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactFileOperation.js
var ArtifactFileCleanupFailure, artifactSelectedPathErrno, mapArtifactFileFailure, artifactFilePrimaryFacts, ArtifactFileCancelled, artifactFileCompletion, bindArtifactFileCleanup, artifactFileCancellationCause, assertArtifactReadActive, withArtifactRegularFile, withArtifactFileHandle, artifactOperationCause;
function init_ArtifactFileOperation() {
	return (init_ArtifactFileOperation = __esmMin((() => {
		init_RegularFile();
		init_OwnedFileHandle();
		init_OwnedRegularFile();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		ArtifactFileCleanupFailure = class extends ArtifactReaderFailure {
			cleanupLease;
			cleanupLeases;
			fileCleanupFailure;
			constructor(fileCleanupFailure, cleanupLease) {
				const outcome = fileCleanupFailure.outcome;
				if (fileCleanupFailure.operationFailure === undefined && outcome.kind === "failed" && outcome.cause instanceof RegularFileOperationCancelled) fileCleanupFailure = new RegularFileCleanupFailure({
					...fileCleanupFailure,
					outcome: {
						kind: "failed",
						cause: artifactOperationCause(outcome.cause)
					}
				});
				const completionCancellation = fileCleanupFailure.completionCancellation;
				const primary = fileCleanupFailure.outcome.kind === "failed" ? fileCleanupFailure.outcome.cause : completionCancellation === undefined ? fileCleanupFailure.cleanupCause : new ArtifactReaderFailure("cancelled", "Artifact read cancelled during close", { cause: completionCancellation.reason });
				const projected = ArtifactReaderFailure.withCleanup(fileCleanupFailure.operationFailure !== undefined && fileCleanupFailure.outcome.kind === "failed" && Object.is(primary, fileCleanupFailure.operationFailure.operationCause) ? new ArtifactReaderFailure("io", primary instanceof Error ? primary.message : String(primary), { cause: primary }) : primary, ArtifactReaderFailure.cleanupObservation(fileCleanupFailure.cleanupCause, fileCleanupFailure.path));
				super(projected.reason, projected.message, {
					cause: fileCleanupFailure,
					cleanup: projected.cleanup,
					partialObservation: projected.partialObservation,
					cancellation: projected.cancellation,
					...projected.boundary === undefined ? {} : { boundary: projected.boundary }
				}, projected.details);
				this.cleanupLease = cleanupLease;
				this.fileCleanupFailure = fileCleanupFailure;
				const inherited = fileCleanupFailure.operationFailure === undefined && fileCleanupFailure.outcome.kind === "failed" ? artifactPrimaryCleanupLeases(fileCleanupFailure.outcome.cause) : [];
				this.cleanupLeases = inherited === undefined ? undefined : [...new Set([cleanupLease, ...inherited])];
			}
		};
		artifactSelectedPathErrno = (cause) => {
			if (!(cause instanceof Error) || !("code" in cause)) return undefined;
			switch (String(cause.code)) {
				case "ENOENT": return "ENOENT";
				case "ENOTDIR": return "ENOTDIR";
				case "ELOOP": return "ELOOP";
				case "ENAMETOOLONG": return "ENAMETOOLONG";
				default: return undefined;
			}
		};
		mapArtifactFileFailure = (cause, classify) => {
			if (!(cause instanceof ArtifactFileCleanupFailure)) return classify(cause);
			const physical = cause.fileCleanupFailure;
			if (physical.outcome.kind !== "failed") return cause;
			const primary = physical.operationFailure === undefined && physical.outcome.cause instanceof ArtifactFileCleanupFailure ? mapArtifactFileFailure(physical.outcome.cause, classify) : classify(physical.outcome.cause);
			if (Object.is(primary, physical.outcome.cause)) return cause;
			return new ArtifactFileCleanupFailure(new RegularFileCleanupFailure({
				...physical,
				outcome: {
					kind: "failed",
					cause: primary
				}
			}), cause.cleanupLease);
		};
		artifactFilePrimaryFacts = (cause) => {
			while (cause instanceof ArtifactFileCleanupFailure) {
				const physical = cause.fileCleanupFailure;
				if (physical.outcome.kind !== "failed") break;
				cause = physical.outcome.cause;
				if (physical.operationFailure !== undefined) return {
					cause,
					origin: Object.is(cause, physical.operationFailure.operationCause) ? "opaque-operation" : "owned-or-classified"
				};
			}
			return {
				cause,
				origin: "owned-or-classified"
			};
		};
		ArtifactFileCancelled = class extends ArtifactReaderFailure {
			fileCancellation;
			constructor(fileCancellation) {
				super("cancelled", "Artifact read cancelled", { cause: fileCancellation.reason });
				this.fileCancellation = fileCancellation;
			}
		};
		artifactFileCompletion = (cause) => {
			if (cause instanceof ArtifactFileCancelled) return {
				...cause.fileCancellation.outcome,
				cancellation: { reason: cause.fileCancellation.reason }
			};
			if (cause instanceof ArtifactFileCleanupFailure && cause.fileCleanupFailure.outcome.kind === "completed") return {
				...cause.fileCleanupFailure.outcome,
				cancellation: cause.fileCleanupFailure.completionCancellation
			};
			return undefined;
		};
		bindArtifactFileCleanup = (cause, error) => {
			const leases = cause instanceof ArtifactReaderFailure ? cause.cleanupLeases : undefined;
			if (leases !== undefined) new AnalysisCleanupLeaseGroup(error, leases);
		};
		artifactFileCancellationCause = (cause) => {
			return cause.cancellation === undefined ? cause.cause : cause.cancellation.reason;
		};
		assertArtifactReadActive = (signal) => {
			if (signal?.aborted) throw new ArtifactReaderFailure("cancelled", "Artifact read cancelled", { cause: signal.reason });
		};
		withArtifactRegularFile = async (path, resources, signal, operation, symlinks = "reject") => {
			let cleanupLease;
			assertArtifactReadActive(signal);
			try {
				const value = await withOwnedRegularFile(path, {
					symlinks,
					...signal === undefined ? {} : { signal },
					retainFailedClose: (owner) => {
						cleanupLease = new AnalysisCleanupLease(() => owner.close(), [path]);
						resources.retain({
							kind: "lease",
							resource: path,
							lease: cleanupLease
						});
					}
				}, async (source) => {
					assertArtifactReadActive(signal);
					return await operation(source);
				});
				return value;
			} catch (cause) {
				if (cause instanceof RegularFileCleanupFailure && cleanupLease !== undefined) throw new ArtifactFileCleanupFailure(cause, cleanupLease);
				if (cause instanceof RegularFileCancelled) throw new ArtifactFileCancelled(cause);
				throw artifactOperationCause(cause);
			}
		};
		withArtifactFileHandle = async (path, file, resources, signal, operation) => {
			const owner = new OwnedFileHandle(file);
			const cleanupLease = new AnalysisCleanupLease(() => owner.close(), [path]);
			try {
				return await withOwnedFileHandle(path, owner, {
					...signal === undefined ? {} : { signal },
					retainFailedClose: () => resources?.retain({
						kind: "lease",
						resource: path,
						lease: cleanupLease
					})
				}, operation);
			} catch (cause) {
				if (cause instanceof RegularFileCleanupFailure) throw new ArtifactFileCleanupFailure(cause, cleanupLease);
				if (cause instanceof RegularFileCancelled) throw new ArtifactFileCancelled(cause);
				throw artifactOperationCause(cause);
			}
		};
		artifactOperationCause = (cause) => cause instanceof RegularFileOperationCancelled ? new ArtifactReaderFailure("cancelled", "Artifact file operation cancelled", { cause: cause.reason }) : cause;
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactResourceScope.js
var ArtifactResourceRetryFailure, ArtifactResourceScope, cleanup;
function init_ArtifactResourceScope() {
	return (init_ArtifactResourceScope = __esmMin((() => {
		init_result();
		init_ArtifactReader();
		init_AnalysisCleanupLease();
		ArtifactResourceRetryFailure = class extends ArtifactReaderFailure {
			failedOwners;
			cleanupLeases;
			constructor(failures, message, options) {
				super("unavailable", message, options);
				this.failedOwners = failures.map(({ owner }) => owner);
				this.cleanupLeases = [...new Set(failures.map(({ lease }) => lease))];
			}
		};
		ArtifactResourceScope = class {
			#pending = new Set();
			#leases = new WeakMap();
			#active = new Set();
			#draining;
			#closeInFlight;
			#closeHooks = [];
			#closed = false;
			get hasPending() {
				return this.#pending.size > 0;
			}
			/** Labels come from the exact retained owners, never from diagnostic text. */
			get cleanupResources() {
				return [...new Set([...this.#pending].flatMap((owner) => {
					const lease = this.#lease(owner);
					return lease.released ? [] : lease.cleanupResources ?? [owner.resource];
				}))];
			}
			/** Admit a resource operation while the scope remains open. */
			async run(operation) {
				while (true) {
					if (this.#closed) throw new ArtifactReaderFailure("unavailable", "Artifact resource scope is closed");
					if (this.#draining !== undefined) await this.#draining;
					if (this.#closed) throw new ArtifactReaderFailure("unavailable", "Artifact resource scope is closed");
					if (this.#pending.size > 0) {
						await this.retryCleanup();
						continue;
					}
					const running = Promise.resolve().then(operation);
					this.#active.add(running);
					try {
						return await running;
					} finally {
						this.#active.delete(running);
					}
				}
			}
			/** Attempt cleanup now and retain the same owner if it fails. */
			async release(owner) {
				try {
					await this.#lease(owner).release();
					this.#pending.delete(owner);
					return { kind: "released" };
				} catch (cause) {
					this.#pending.add(owner);
					this.#observeCleanupFailure(owner, cause);
					return {
						kind: "failed",
						cause,
						owner,
						lease: this.#lease(owner)
					};
				}
			}
			/** Compose initial cleanup authority without confusing it with an independent primary. */
			cleanupFailure(outcome, failures, partialObservation) {
				const observations = failures.map(({ cause, owner }) => ArtifactReaderFailure.cleanupObservation(cause, owner.resource));
				const primary = outcome.kind === "failed" ? outcome.cause : failures[0].cause;
				const inherited = outcome.kind === "failed" ? artifactPrimaryCleanupLeases(primary) : [];
				return ArtifactReaderFailure.withCleanup(primary, {
					reason: observations.map(({ reason }) => reason).join("; "),
					resources: [...new Set(observations.flatMap(({ resources }) => resources))]
				}, partialObservation, inherited === undefined ? undefined : [...new Set([...inherited, ...failures.map(({ lease }) => lease)])]);
			}
			/** Adopt an owner after another boundary's cleanup attempt failed. */
			retain(owner) {
				this.#pending.add(owner);
			}
			/** Retry retained owners without closing resource admission. */
			retryCleanup() {
				if (this.#draining !== undefined) return this.#draining;
				this.#draining = this.#drainAndRetry().finally(() => {
					this.#draining = undefined;
				});
				return this.#draining;
			}
			/**
			* Run after retained owners are released. Hooks stay registered so a later
			* close retries them, and a failing hook does not skip the ones after it.
			* Concurrent closes share one in-flight attempt.
			*/
			addCloseHook(hook) {
				this.#closeHooks.push(hook);
			}
			/** Stop admission, wait for active operations, and retry every retained owner. */
			close() {
				this.#closed = true;
				if (this.#closeInFlight !== undefined) return this.#closeInFlight;
				const attempt = this.#finishClose();
				let published;
				published = attempt.finally(() => {
					if (this.#closeInFlight === published) this.#closeInFlight = undefined;
				});
				this.#closeInFlight = published;
				return published;
			}
			/** Every registered hook runs. One failure is returned unchanged; several are aggregated. */
			async #runCloseHooks() {
				const failures = [];
				for (const hook of this.#closeHooks) {
					try {
						await hook();
					} catch (cause) {
						failures.push(cause);
					}
				}
				if (failures.length === 0) return ok(undefined);
				if (failures.length === 1) return err(failures[0]);
				return err(new AggregateError(failures, failures.map((cause) => cause instanceof Error ? cause.message : String(cause)).join("; ")));
			}
			async #finishClose() {
				const cleanup = await this.retryCleanup().then(() => ok(undefined), (cause) => err(cause));
				const hooks = await this.#runCloseHooks();
				if (!cleanup.ok && !hooks.ok) throw this.#composeCloseFailures(cleanup.error, hooks.error);
				if (!hooks.ok) throw hooks.error;
				if (!cleanup.ok) throw cleanup.error;
			}
			/**
			* Report both outstanding owners. The pending set and the close hook stay
			* registered, so the next close retries each failed path.
			*/
			#composeCloseFailures(cleanup, hookFailure) {
				const retained = ArtifactReaderFailure.cleanupObservation(cleanup, "retained artifact cleanup");
				const hook = ArtifactReaderFailure.cleanupObservation(hookFailure, "close hook");
				const resources = [...new Set([...retained.resources, ...hook.resources])];
				const options = {
					cause: new AggregateError([cleanup, hookFailure], "Retained cleanup and a close hook both failed"),
					cleanup: {
						reason: `${retained.reason}; ${hook.reason}`,
						resources
					}
				};
				const message = `Artifact cleanup remains incomplete: ${resources.join(", ")}`;
				if (cleanup instanceof ArtifactResourceRetryFailure) return new ArtifactResourceRetryFailure(cleanup.failedOwners.map((owner) => ({
					owner,
					lease: this.#lease(owner)
				})), message, options);
				return new ArtifactReaderFailure("unavailable", message, options);
			}
			async #drainAndRetry() {
				while (this.#active.size > 0) await Promise.allSettled(this.#active);
				const failures = [];
				for (const owner of this.#pending) {
					try {
						await this.#lease(owner).release();
						this.#pending.delete(owner);
					} catch (cause) {
						this.#observeCleanupFailure(owner, cause);
						failures.push({
							owner,
							cause
						});
					}
				}
				if (failures.length === 0) return;
				const observations = failures.map(({ owner, cause }) => ArtifactReaderFailure.cleanupObservation(cause, owner.kind === "lease" && owner.lease instanceof AnalysisCleanupLease ? owner.lease.cleanupResources ?? owner.resource : owner.resource));
				const resources = [...new Set(observations.flatMap(({ resources }) => resources))];
				throw new ArtifactResourceRetryFailure(failures.map(({ owner }) => ({
					owner,
					lease: this.#lease(owner)
				})), `Artifact cleanup remains incomplete: ${resources.join(", ")}`, {
					cause: new AggregateError(failures.map(({ cause }) => cause), "One or more artifact resources remain owned"),
					cleanup: {
						reason: observations.map(({ reason }) => reason).join("; "),
						resources
					}
				});
			}
			/** This boundary owns the latest parsed child cleanup facts for a composite owner. */
			#observeCleanupFailure(owner, cause) {
				const retained = this.#leases.get(owner);
				if (retained !== undefined) retained.resources = [...ArtifactReaderFailure.cleanupObservation(cause, owner.resource).resources];
			}
			#lease(owner) {
				if (owner.kind === "lease" && owner.lease instanceof AnalysisCleanupLease) return owner.lease;
				const previous = this.#leases.get(owner);
				if (previous !== undefined) return previous.lease;
				const retained = {
					resources: [owner.resource],
					lease: new AnalysisCleanupLease(() => cleanup(owner), { get cleanupResources() {
						return retained.resources;
					} })
				};
				this.#leases.set(owner, retained);
				return retained.lease;
			}
		};
		cleanup = async (owner) => {
			switch (owner.kind) {
				case "lease":
					await owner.lease.release();
					return;
				case "javascript-source-analysis":
					await owner.analysis.close();
					return;
				case "reader":
					await owner.reader.close();
					return;
				case "file-handle":
				case "directory-handle":
					await owner.handle.close();
					return;
				case "output-tree":
					await owner.tree.rollback();
					return;
				case "staged-output":
					await owner.output.close();
					return;
				case "private-runtime-root": await owner.root.close();
			}
		};
	})))();
}

//#endregion
//#region dist/domain/jsonSerialization.js
/** Encode ordinary JSON as bounded string parts without a document-sized allocation. */
function* jsonParts(value, pretty = false) {
	yield* encodeValue(value, pretty, false);
}
/** Encode validated JSON with canonical key ordering without allocating the whole document. */
function* canonicalJsonParts(value) {
	yield* encodeValue(value, false, true);
}
/** Buffer JSON parts while preserving complete UTF-16 surrogate pairs. */
function* bufferedJsonParts(parts) {
	let buffer = "";
	for (const part of parts) {
		if (buffer.length + part.length > 64 * 1024 && buffer !== "") {
			yield buffer;
			buffer = "";
		}
		buffer += part;
	}
	if (buffer !== "") yield buffer;
}
function* encodeString(value) {
	if (value.length <= 8192) {
		yield JSON.stringify(value);
		return;
	}
	yield "\"";
	for (let start = 0; start < value.length;) {
		let end = Math.min(start + 8192, value.length);
		const last = value.charCodeAt(end - 1);
		const next = value.charCodeAt(end);
		if (end < value.length && last >= 55296 && last <= 56319 && next >= 56320 && next <= 57343) end -= 1;
		yield JSON.stringify(value.slice(start, end)).slice(1, -1);
		start = end;
	}
	yield "\"";
}
/**
* Encode iteratively into bounded parts. Recursive `yield*` delegation passed
* every token through one generator frame per nesting level, which dominated
* the cost of writing large nested results.
*/
function* encodeValue(root, pretty, canonical) {
	const ancestors = new Set();
	const stack = [];
	let buffer = "";
	let pending = root;
	let hasPending = true;
	while (true) {
		if (hasPending) {
			hasPending = false;
			const text = scalarText(pending);
			if (text !== undefined) buffer += text;
			else if (typeof pending === "string") {
				if (buffer !== "") yield buffer;
				buffer = "";
				yield* encodeString(pending);
			} else {
				const frame = openContainer(pending, stack.length, ancestors, canonical);
				stack.push(frame);
				buffer += frame.array ? "[" : "{";
			}
		}
		if (buffer.length >= PART_CHARACTERS) {
			yield buffer;
			buffer = "";
		}
		const frame = stack.at(-1);
		if (frame === undefined) break;
		const member = nextMember(frame);
		if (member === undefined) {
			if (pretty && frame.written > 0) buffer += indent(frame.depth);
			buffer += frame.array ? "]" : "}";
			ancestors.delete(frame.value);
			stack.pop();
			continue;
		}
		if (frame.written > 0) buffer += ",";
		if (pretty) buffer += indent(frame.depth + 1);
		if (member.key !== undefined) {
			const key = scalarText(member.key);
			if (key !== undefined) buffer += key;
			else {
				if (buffer !== "") yield buffer;
				buffer = "";
				yield* encodeString(member.key);
			}
			buffer += pretty ? ": " : ":";
		}
		frame.written += 1;
		pending = member.item;
		hasPending = true;
	}
	if (buffer !== "") yield buffer;
}
var jsonStringCodeUnits, jsonByteLength, jsonTextCodeUnits, equalJsonText, PART_CHARACTERS, indentation, indent, scalarText, openContainer, nextMember;
function init_jsonSerialization() {
	return (init_jsonSerialization = __esmMin((() => {
		jsonStringCodeUnits = (value) => {
			let length = value.length + 2;
			for (let index = 0; index < value.length; index += 1) {
				const code = value.charCodeAt(index);
				if (code === 34 || code === 92) length += 1;
				else if (code < 32) length += code === 8 || code === 9 || code === 10 || code === 12 || code === 13 ? 1 : 5;
				else if (code >= 55296 && code <= 57343) {
					const next = value.charCodeAt(index + 1);
					if (code <= 56319 && next >= 56320 && next <= 57343) index += 1;
					else length += 5;
				}
			}
			return length;
		};
		jsonByteLength = (value) => {
			let bytes = 0;
			for (const part of jsonParts(value)) bytes += Buffer.byteLength(part, "utf8");
			return bytes;
		};
		jsonTextCodeUnits = (value) => {
			let length = 0;
			for (const part of jsonParts(value)) length += part.length;
			return length;
		};
		equalJsonText = (left, right) => {
			const a = jsonParts(left);
			const b = jsonParts(right);
			let x = a.next();
			let y = b.next();
			let i = 0;
			let j = 0;
			try {
				while (!x.done && !y.done) {
					const length = Math.min(x.value.length - i, y.value.length - j);
					if (x.value.slice(i, i + length) !== y.value.slice(j, j + length)) return false;
					i += length;
					j += length;
					if (i === x.value.length) {
						x = a.next();
						i = 0;
					}
					if (j === y.value.length) {
						y = b.next();
						j = 0;
					}
				}
				return x.done === true && y.done === true;
			} finally {
				a.return(undefined);
				b.return(undefined);
			}
		};
		PART_CHARACTERS = 16 * 1024;
		indentation = [];
		indent = (depth) => indentation[depth] ??= `\n${"  ".repeat(depth)}`;
		scalarText = (value) => {
			if (typeof value === "string") return value.length <= 8192 ? JSON.stringify(value) : undefined;
			if (value === null) return "null";
			if (typeof value === "boolean") return String(value);
			if (typeof value === "number" && Number.isFinite(value)) return String(value);
			return undefined;
		};
		openContainer = (value, depth, ancestors, canonical) => {
			if (typeof value !== "object" || value === null) throw new TypeError("JSON output requires ordinary JSON values");
			if (ancestors.has(value)) throw new TypeError("JSON output contains a circular reference");
			const array = Array.isArray(value);
			if (!array && Object.prototype.toString.call(value) !== "[object Object]") throw new TypeError("JSON output requires ordinary JSON objects");
			ancestors.add(value);
			const keys = array ? undefined : Object.keys(value);
			if (canonical) keys?.sort();
			const count = array ? value.length : keys?.length ?? 0;
			return {
				value,
				array,
				keys,
				count,
				depth,
				index: 0,
				written: 0
			};
		};
		nextMember = (frame) => {
			while (frame.index < frame.count) {
				const index = frame.index;
				frame.index += 1;
				if (frame.array) return {
					key: undefined,
					item: Reflect.get(frame.value, index)
				};
				const key = frame.keys?.[index];
				if (key === undefined) throw new TypeError("JSON object changed during serialization");
				const item = Reflect.get(frame.value, key);
				if (item !== undefined && typeof item !== "function" && typeof item !== "symbol") return {
					key,
					item
				};
			}
			return undefined;
		};
	})))();
}

//#endregion
//#region dist/domain/runtimeVersion.js
var SUPPORTED_NODE_VERSION_RANGE, SUPPORTED_NODE_VERSION_PROSE, supportsNodeVersion, javaScriptRuntime, supportsJavaScriptRuntime;
function init_runtimeVersion() {
	return (init_runtimeVersion = __esmMin((() => {
		SUPPORTED_NODE_VERSION_RANGE = "^22.23.4 || ^24.22.1 || >=26.12.1";
		SUPPORTED_NODE_VERSION_PROSE = "Node.js 22.x (>=22.23.4), 24.x (>=24.22.1), or 26.12.1+";
		supportsNodeVersion = (version) => satisfies(version, SUPPORTED_NODE_VERSION_RANGE);
		javaScriptRuntime = (versions) => versions.bun === undefined ? {
			id: "node",
			version: versions.node
		} : {
			id: "bun",
			version: versions.bun,
			nodeCompatibilityVersion: versions.node
		};
		supportsJavaScriptRuntime = (runtime) => supportsNodeVersion(runtime.id === "node" ? runtime.version : runtime.nodeCompatibilityVersion);
	})))();
}

//#endregion
//#region dist/artifacts/readStableArtifact.js
var completedStableArtifact, FILE_SYSTEM, afterValidation, readStableArtifact;
function init_readStableArtifact() {
	return (init_readStableArtifact = __esmMin((() => {
		init_RegularFile();
		init_ArtifactReader();
		init_ArtifactFileOperation();
		completedStableArtifact = (cause) => {
			const value = artifactFileCompletion(cause)?.value;
			if (value === null || typeof value !== "object" || !("bytes" in value) || !Buffer.isBuffer(value.bytes) || !("sha256" in value) || typeof value.sha256 !== "string") return undefined;
			return {
				bytes: value.bytes,
				sha256: value.sha256
			};
		};
		FILE_SYSTEM = {
			lstat: (path) => lstat(path, { bigint: true }),
			open
		};
		afterValidation = async (path, stage, read) => {
			try {
				return await read();
			} catch (cause) {
				if (artifactSelectedPathErrno(cause) !== undefined) throw new ArtifactReaderFailure("integrity", `Artifact changed ${stage}: ${path}`, { cause });
				throw cause;
			}
		};
		readStableArtifact = async (path, maximumBytes, signal, fileSystem = FILE_SYSTEM, resourceScope) => {
			assertArtifactReadActive(signal);
			const before = await fileSystem.lstat(path);
			if (!before.isFile() || before.isSymbolicLink()) throw new ArtifactReaderFailure("path", `Expected a regular file without a symlink: ${path}`);
			const maximumSize = BigInt(maximumBytes);
			if (before.size > maximumSize) throw new ArtifactReaderFailure("limit", `Selected artifact exceeds ${String(maximumBytes)} bytes: ${path}`, { boundary: "file-size" });
			const file = await afterValidation(path, "before open", () => fileSystem.open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK));
			return withArtifactFileHandle(path, file, resourceScope, signal, async (file) => {
				const initial = await file.stat({ bigint: true });
				if (!initial.isFile() || initial.dev !== before.dev || initial.ino !== before.ino) throw new ArtifactReaderFailure("integrity", `Artifact changed before open: ${path}`);
				assertArtifactReadActive(signal);
				const bytes = Buffer.allocUnsafe(Number(initial.size > maximumSize ? maximumSize : initial.size));
				const overflow = Buffer.allocUnsafe(65536);
				const hash = createHash("sha256");
				let count = 0;
				for (;;) {
					assertArtifactReadActive(signal);
					const inside = count < bytes.length;
					const target = inside ? bytes : overflow;
					const offset = inside ? count : 0;
					const wanted = Math.min(65536, target.length - offset);
					const { bytesRead } = await file.read(target, offset, wanted, count);
					if (bytesRead === 0) break;
					assertArtifactReadActive(signal);
					if (!Number.isSafeInteger(bytesRead) || bytesRead < 0 || bytesRead > wanted) throw new ArtifactReaderFailure("format", `Artifact descriptor returned an invalid byte count: ${path}`);
					count += bytesRead;
					if (count > maximumBytes) throw new ArtifactReaderFailure("limit", `Selected artifact grew beyond its byte limit: ${path}`, { boundary: "file-size" });
					hash.update(target.subarray(offset, offset + bytesRead));
				}
				const after = await file.stat({ bigint: true });
				const current = await afterValidation(path, "during read", () => fileSystem.lstat(path));
				if ([after, current].some((stat) => !sameRegularFileState(initial, stat)) || BigInt(count) !== initial.size) throw new ArtifactReaderFailure("integrity", `Artifact changed during read: ${path}`);
				assertArtifactReadActive(signal);
				return {
					bytes,
					sha256: hash.digest("hex")
				};
			});
		};
	})))();
}

//#endregion
//#region dist/domain/immutableJson.js
function* ownedTreeChildren(value) {
	if (Array.isArray(value)) {
		for (let index = 0; index < value.length; index++) {
			const descriptor = Object.getOwnPropertyDescriptor(value, index);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) throw new TypeError("Owned JSON trees require dense data arrays");
			yield descriptor.value;
		}
	} else {
		for (const key in value) {
			if (!Object.hasOwn(value, key)) continue;
			const descriptor = Object.getOwnPropertyDescriptor(value, key);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) throw new TypeError("Immutable JSON snapshots cannot contain accessors");
			yield descriptor.value;
		}
	}
}
/**
* Seal exclusively owned JSON in bounded steps, authenticating only completion.
* Abandonment or failure can leave the provisional input partly frozen.
*/
function* freezeOwnedJsonSnapshotSteps(value) {
	const pending = [{
		value,
		exiting: false
	}];
	const visited = new Set();
	const ancestors = new Set();
	let examined = 0;
	try {
		while (pending.length > 0) {
			if (examined++ === 4096) {
				examined = 0;
				yield;
			}
			const entry = pending.pop();
			if (entry === undefined) break;
			const item = entry.value;
			if (entry.exiting && typeof item === "object" && item !== null) {
				ancestors.delete(item);
				visited.add(item);
				continue;
			}
			if (isImmutableJsonSnapshot(item)) continue;
			if (typeof item !== "object" || item === null) throw new TypeError("Immutable JSON snapshots require JSON values");
			if (ancestors.has(item)) throw new TypeError("Immutable JSON snapshots cannot contain circular references");
			if (visited.has(item)) continue;
			ancestors.add(item);
			pending.push({
				value: item,
				exiting: true
			});
			pushSnapshotChildren(item, pending);
			Object.freeze(item);
		}
		if (typeof value === "object" && value !== null) immutableSnapshots.add(value);
		return value;
	} finally {
		pending.length = 0;
		visited.clear();
		ancestors.clear();
	}
}
var immutableSnapshots, isImmutableJsonSnapshot, immutableJsonSnapshotMember, canBorrowParsedJsonSnapshot, freezeJsonSnapshot, freezeOwnedJsonTreeSnapshot, pushSnapshotChildren;
function init_immutableJson() {
	return (init_immutableJson = __esmMin((() => {
		immutableSnapshots = new WeakSet();
		isImmutableJsonSnapshot = (value) => value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number" && Number.isFinite(value) || typeof value === "object" && immutableSnapshots.has(value);
		immutableJsonSnapshotMember = (snapshot, key) => {
			if (typeof snapshot !== "object" || snapshot === null || !immutableSnapshots.has(snapshot)) return undefined;
			const descriptor = Object.getOwnPropertyDescriptor(snapshot, key);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) return undefined;
			const member = descriptor.value;
			if (typeof member === "object" && member !== null) immutableSnapshots.add(member);
			return member;
		};
		canBorrowParsedJsonSnapshot = (source, parsed) => {
			if (!isImmutableJsonSnapshot(source)) return false;
			if (Object.is(source, parsed)) return true;
			const pending = [source, parsed];
			const compared = new Map();
			const sources = new Map();
			while (pending.length > 0) {
				const right = pending.pop();
				const left = pending.pop();
				if (typeof left !== "object" || left === null || typeof right !== "object" || right === null) {
					if (!Object.is(left, right)) return false;
					continue;
				}
				if (isProxy(right) || Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)) return false;
				const previous = compared.get(left);
				if (previous !== undefined) {
					if (previous !== right) return false;
					continue;
				}
				if (sources.has(right)) return false;
				compared.set(left, right);
				sources.set(right, left);
				const keys = Reflect.ownKeys(left);
				if (keys.length !== Reflect.ownKeys(right).length) return false;
				for (const key of keys) {
					if (typeof key !== "string") return false;
					const a = Object.getOwnPropertyDescriptor(left, key);
					const b = Object.getOwnPropertyDescriptor(right, key);
					if (a === undefined || b === undefined || !Object.hasOwn(a, "value") || !Object.hasOwn(b, "value") || a.enumerable !== b.enumerable) return false;
					pending.push(a.value, b.value);
				}
			}
			return true;
		};
		freezeJsonSnapshot = (value) => {
			const pending = [{
				value,
				exiting: false
			}];
			const visited = new Set();
			const ancestors = new Set();
			const objects = [];
			while (pending.length > 0) {
				const entry = pending.pop();
				if (entry === undefined) break;
				const item = entry.value;
				if (entry.exiting && typeof item === "object" && item !== null) {
					ancestors.delete(item);
					visited.add(item);
					objects.push(item);
					continue;
				}
				if (isImmutableJsonSnapshot(item)) continue;
				if (typeof item !== "object" || item === null) throw new TypeError("Immutable JSON snapshots require JSON values");
				if (ancestors.has(item)) throw new TypeError("Immutable JSON snapshots cannot contain circular references");
				if (visited.has(item)) continue;
				ancestors.add(item);
				pending.push({
					value: item,
					exiting: true
				});
				pushSnapshotChildren(item, pending);
			}
			for (const item of objects) Object.freeze(item);
			if (typeof value === "object" && value !== null) immutableSnapshots.add(value);
			return value;
		};
		freezeOwnedJsonTreeSnapshot = (value) => {
			const frames = [];
			const ancestors = new Set();
			const enter = (item) => {
				if (isImmutableJsonSnapshot(item)) return;
				if (typeof item !== "object" || item === null) throw new TypeError("Immutable JSON snapshots require JSON values");
				if (isProxy(item)) throw new TypeError("Immutable JSON snapshots cannot contain proxies");
				if (ancestors.has(item)) throw new TypeError("Immutable JSON snapshots cannot contain circular references");
				const prototype = Object.getPrototypeOf(item);
				if (!Array.isArray(item) && prototype !== Object.prototype && prototype !== null) throw new TypeError("Immutable JSON snapshots require ordinary objects");
				ancestors.add(item);
				frames.push({
					value: item,
					children: ownedTreeChildren(item)
				});
			};
			enter(value);
			while (frames.length > 0) {
				const frame = frames[frames.length - 1];
				const next = frame.children.next();
				if (!next.done) enter(next.value);
				else {
					Object.freeze(frame.value);
					ancestors.delete(frame.value);
					frames.pop();
				}
			}
			if (typeof value === "object" && value !== null) immutableSnapshots.add(value);
			return value;
		};
		pushSnapshotChildren = (item, pending) => {
			if (isProxy(item)) throw new TypeError("Immutable JSON snapshots cannot contain proxies");
			const prototype = Object.getPrototypeOf(item);
			if (!Array.isArray(item) && prototype !== Object.prototype && prototype !== null) throw new TypeError("Immutable JSON snapshots require ordinary objects");
			if (Array.isArray(item)) {
				for (let index = 0; index < item.length; index += 1) if (!Object.hasOwn(item, index)) throw new TypeError("Immutable JSON snapshots cannot contain sparse arrays");
			}
			for (const key of Object.getOwnPropertyNames(item)) {
				const descriptor = Object.getOwnPropertyDescriptor(item, key);
				if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) throw new TypeError("Immutable JSON snapshots cannot contain accessors");
				const child = descriptor.value;
				pending.push({
					value: child,
					exiting: false
				});
			}
		};
	})))();
}

//#endregion
//#region dist/domain/jsonValue.js
function* ownEnumerableKeys(value) {
	for (const key in value) if (Object.hasOwn(value, key)) yield key;
}
/** Validate JSON in bounded steps; cache only authenticated immutable roots. */
function* jsonValueValidationSteps(root) {
	const immutable = typeof root === "object" && root !== null && isImmutableJsonSnapshot(root) ? root : undefined;
	if (immutable !== undefined && immutableValidation.has(immutable)) return immutableValidation.get(immutable);
	const finish = (issue) => {
		if (immutable !== undefined) immutableValidation.set(immutable, issue);
		return issue;
	};
	const pending = [];
	let value = root;
	let depth = 0;
	let inspect = true;
	let examined = 0;
	for (;;) {
		if (inspect) {
			if (examined++ === 4096) {
				examined = 0;
				yield;
			}
			if (depth > 1e3) return finish(`JSON value exceeds maximum nesting depth of ${MAX_JSON_DEPTH}. This release has no runtime override.`);
			if (typeof value === "object" && value !== null && types.isProxy(value)) return finish("JSON values cannot contain proxies");
			if (value === null || typeof value === "string" || typeof value === "boolean") {
				inspect = false;
			} else if (typeof value === "number") {
				if (!Number.isFinite(value)) return finish("JSON numbers must be finite");
				inspect = false;
			} else if (Array.isArray(value)) {
				pending.push({
					kind: "array",
					value,
					depth,
					index: 0
				});
				inspect = false;
			} else if (isRecord(value)) {
				const prototype = Object.getPrototypeOf(value);
				if (prototype !== Object.prototype && prototype !== null) return finish("JSON objects require ordinary data properties");
				for (const key of Object.getOwnPropertySymbols(value)) if (Object.getOwnPropertyDescriptor(value, key)?.enumerable === true) return finish("JSON object keys must be strings");
				pending.push({
					kind: "object",
					value,
					depth,
					keys: ownEnumerableKeys(value)
				});
				inspect = false;
			} else return finish("Invalid JSON value");
			continue;
		}
		const frame = pending[pending.length - 1];
		if (frame === undefined) return finish(undefined);
		if (frame.kind === "array") {
			if (frame.index >= frame.value.length) {
				pending.pop();
				continue;
			}
			const index = frame.index++;
			const descriptor = Object.getOwnPropertyDescriptor(frame.value, index);
			if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) return finish("JSON arrays require dense data properties without accessors");
			value = descriptor.value;
			depth = frame.depth + 1;
			inspect = true;
			continue;
		}
		const next = frame.keys.next();
		if (next.done) {
			pending.pop();
			continue;
		}
		const descriptor = Object.getOwnPropertyDescriptor(frame.value, next.value);
		if (descriptor?.enumerable !== true) continue;
		if (!Object.hasOwn(descriptor, "value")) return finish("JSON objects cannot contain accessors");
		value = descriptor.value;
		depth = frame.depth + 1;
		inspect = true;
	}
}
var MAX_JSON_DEPTH, isRecord, immutableValidation, jsonValueValidationIssue, preserveJsonValue, validatedJsonValue, jsonValueSchema, ownedJsonValueSchema, objectValidation, objectProjection, jsonObjectSchema, ownedJsonObjectSchema;
function init_jsonValue() {
	return (init_jsonValue = __esmMin((() => {
		init_immutableJson();
		MAX_JSON_DEPTH = 1e3;
		isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
		immutableValidation = new WeakMap();
		jsonValueValidationIssue = (root) => {
			const steps = jsonValueValidationSteps(root);
			for (;;) {
				const step = steps.next();
				if (step.done) return step.value;
			}
		};
		preserveJsonValue = (value) => {
			const immutableCandidate = value;
			if (isImmutableJsonSnapshot(immutableCandidate)) return value;
			if (Array.isArray(value)) {
				const copy = [];
				for (let index = 0; index < value.length; index += 1) copy.push(preserveJsonValue(value[index]));
				return copy;
			}
			if (value !== null && typeof value === "object") {
				const copy = {};
				for (const key of ownEnumerableKeys(value)) Object.defineProperty(copy, key, {
					value: preserveJsonValue(value[key]),
					enumerable: true,
					configurable: true,
					writable: true
				});
				return copy;
			}
			return value;
		};
		validatedJsonValue = z.unknown().superRefine((value, context) => {
			const issue = jsonValueValidationIssue(value);
			if (issue !== undefined) context.addIssue({
				code: "custom",
				message: issue,
				continue: false
			});
		}).transform((value) => value);
		validatedJsonValue._zod.toJSONSchema = () => ({});
		jsonValueSchema = z.unknown().nonoptional().pipe(validatedJsonValue).transform(preserveJsonValue);
		jsonValueSchema._zod.toJSONSchema = () => ({});
		ownedJsonValueSchema = z.unknown().nonoptional().pipe(validatedJsonValue);
		ownedJsonValueSchema._zod.toJSONSchema = () => ({});
		objectValidation = z.custom(isRecord, "Expected JSON object");
		objectProjection = () => ({
			type: "object",
			additionalProperties: {}
		});
		objectValidation._zod.toJSONSchema = objectProjection;
		jsonObjectSchema = jsonValueSchema.pipe(objectValidation);
		jsonObjectSchema._zod.toJSONSchema = objectProjection;
		ownedJsonObjectSchema = ownedJsonValueSchema.pipe(objectValidation);
		ownedJsonObjectSchema._zod.toJSONSchema = objectProjection;
	})))();
}

//#endregion
//#region dist/domain/webRuntime.js
var SCRIPT_ID, RESOURCE_LINE, RESOURCE_COLUMN, START_LINE, START_COLUMN, webRuntimeScopeSchema, webRuntimeSourceSchema, webRuntimeLocationSchema, webRuntimeTargetSchema, WEB_RUNTIME_LIMITS;
function init_webRuntime() {
	return (init_webRuntime = __esmMin((() => {
		init_browserObservation();
		init_browserDeadline();
		init_jsonValue();
		SCRIPT_ID = "CDP session script ID; empty for a position a request initiator reported, which has no session-script association for joining captured source or resource_start.";
		RESOURCE_LINE = "Zero-based line in the resource named by url, as reported by CDP: the script file for an external script (including a module-import initiator), or the HTML document for an inline script or parser markup.";
		RESOURCE_COLUMN = "Zero-based UTF-16 column on that line of the resource named by url, as reported by CDP.";
		START_LINE = "Zero-based line where the script text starts in its enclosing resource (the HTML document for an inline script).";
		START_COLUMN = "Zero-based UTF-16 column where the script text starts on that line of its enclosing resource.";
		webRuntimeScopeSchema = z.strictObject({
			cdp_endpoint: browserEndpointSchema,
			allowed_origins: browserAllowedOriginsSchema,
			target_id: z.string().min(1),
			command_timeout_ms: webRuntimeCommandTimeoutSchema
		});
		webRuntimeSourceSchema = z.object({
			script_id: z.string().min(1),
			url: z.string(),
			execution_context_id: z.int().nullable(),
			reported_execution_context: jsonObjectSchema.nullable(),
			reported_script_context_aux_data: jsonObjectSchema.nullable(),
			frame_id: z.string().nullable(),
			producer_hash: z.string().nullable(),
			source_map_url: z.string().nullable(),
			has_source_url: z.boolean().nullable(),
			language: z.string().nullable(),
			resource_start: z.object({
				line_number: z.int().min(0).describe(START_LINE),
				column_number: z.int().min(0).describe(START_COLUMN)
			}).nullable(),
			source: z.discriminatedUnion("state", [z.object({
				state: z.literal("captured"),
				text: z.string(),
				sha256: z.string().regex(/^[a-f0-9]{64}$/u),
				utf8_bytes: z.int().min(0),
				utf16_units: z.int().min(0)
			}), z.object({
				state: z.enum(["unavailable", "excluded"]),
				reason: z.string().min(1)
			})])
		});
		webRuntimeLocationSchema = z.object({
			script_id: z.string().describe(SCRIPT_ID),
			url: z.string().nullable(),
			line_number: z.int().min(0).describe(RESOURCE_LINE),
			column_number: z.int().min(0).nullable().describe(RESOURCE_COLUMN),
			function_name: z.string().nullable(),
			source_association: z.enum(["script_id", "unknown"])
		});
		webRuntimeTargetSchema = z.object({
			target_id: z.string().min(1),
			origin: z.string().min(1),
			initial_url: z.string(),
			frame_id: z.string().min(1),
			loader_id: z.string().nullable()
		});
		WEB_RUNTIME_LIMITS = {
			protocolBytes: 64 * 1024 * 1024,
			retainedEventBytes: 8 * 1024 * 1024,
			sourceBytes: 32 * 1024 * 1024,
			commandTimeoutMs: DEFAULT_CDP_COMMAND_TIMEOUT_MS,
			cleanupTimeoutMs: CDP_CLEANUP_GRACE_MS
		};
	})))();
}

//#endregion
//#region dist/browser/WebBundleAnalysisWorkerProtocol.js
var WEB_BUNDLE_WORKER_LIMITS, includedSourceSchema, browserScriptSchema, includedWebScriptSchema, webBundleWorkerRequestSchema, identity, webBundleWorkerMessageSchema;
function init_WebBundleAnalysisWorkerProtocol() {
	return (init_WebBundleAnalysisWorkerProtocol = __esmMin((() => {
		init_javascriptAnalysisResourceControls();
		init_digests();
		init_webRuntime();
		init_browserObservationSchemas();
		init_webContentArtifact();
		init_webBundleAnalysis();
		WEB_BUNDLE_WORKER_LIMITS = {
			heapMb: DEFAULT_WEB_BUNDLE_HEAP_MB,
			scriptTimeoutMs: DEFAULT_WEB_BUNDLE_SCRIPT_TIMEOUT_MS,
			totalTimeoutMs: DEFAULT_WEB_BUNDLE_TOTAL_TIMEOUT_MS,
			protocolBytes: 64 * 1024,
			sourceBytes: 8 * WEB_RUNTIME_LIMITS.sourceBytes,
			resultBytes: JAVASCRIPT_STATIC_FACT_BYTES
		};
		includedSourceSchema = z.strictObject({
			included: z.literal(true),
			artifact: webTextArtifactSchema.strict()
		});
		browserScriptSchema = webPageInspectionSchema.shape.scripts.shape.items.element;
		includedWebScriptSchema = browserScriptSchema.extend({ source: includedSourceSchema }).strict();
		webBundleWorkerRequestSchema = z.strictObject({
			kind: z.literal("analyze"),
			id: z.uuid(),
			source: z.strictObject({
				bytes: z.number().int().min(0).max(WEB_BUNDLE_WORKER_LIMITS.sourceBytes),
				sha256: digestSchema
			}),
			result_budget_bytes: z.number().int().min(0).max(WEB_BUNDLE_WORKER_LIMITS.resultBytes)
		});
		identity = { id: z.uuid() };
		webBundleWorkerMessageSchema = z.discriminatedUnion("kind", [
			z.strictObject({
				kind: z.literal("ready"),
				heap_limit_bytes: z.number().int().positive().nullable()
			}),
			z.strictObject({
				kind: z.literal("phase"),
				...identity,
				phase: z.literal("analyze")
			}),
			z.strictObject({
				kind: z.literal("complete"),
				...identity,
				result: z.strictObject({
					bytes: z.number().int().nonnegative(),
					sha256: digestSchema
				})
			}),
			z.strictObject({
				kind: z.literal("failure"),
				...identity,
				reason: z.enum([
					"input",
					"resource",
					"output",
					"io"
				]),
				message: z.string()
			})
		]);
	})))();
}

//#endregion
//#region dist/browser/WebBundleAnalysisWorkerServer.js
var WebBundleWorkerInputError, WebBundleWorkerOutputError, send, serveWebBundleAnalysisWorker, analyzeJob;
function init_WebBundleAnalysisWorkerServer() {
	return (init_WebBundleAnalysisWorkerServer = __esmMin((() => {
		init_javascriptRouteResultBudget();
		init_jsonValueByteLength();
		init_BoundedControlLines();
		init_ArtifactFileOperation();
		init_ArtifactReader();
		init_ArtifactResourceScope();
		init_jsonSerialization();
		init_webBundleScriptAnalysis();
		init_runtimeVersion();
		init_readStableArtifact();
		init_WebBundleAnalysisWorkerProtocol();
		WebBundleWorkerInputError = class extends Error {};
		WebBundleWorkerOutputError = class extends Error {};
		send = async (input) => {
			const value = webBundleWorkerMessageSchema.parse(input);
			const frame = `${JSON.stringify(value)}\n`;
			if (Buffer.byteLength(frame) > WEB_BUNDLE_WORKER_LIMITS.protocolBytes) throw new RangeError("Web bundle worker control frame exceeds its byte budget");
			await new Promise((resolve, reject) => {
				process.stdout.write(frame, (error) => error === null || error === undefined ? resolve() : reject(error));
			});
		};
		serveWebBundleAnalysisWorker = async (analyze) => {
			const root = process.cwd();
			const resources = new ArtifactResourceScope();
			const requests = readBoundedControlLines(process.stdin.iterator({ destroyOnReturn: true }), WEB_BUNDLE_WORKER_LIMITS.protocolBytes);
			await send({
				kind: "ready",
				heap_limit_bytes: javaScriptRuntime(process.versions).id === "node" ? getHeapStatistics().heap_size_limit : null
			});
			try {
				for (;;) {
					const next = await requests.next();
					if (next.done) break;
					if (!next.value.ok) throw new RangeError("Web bundle worker request exceeds its byte budget");
					const raw = JSON.parse(next.value.value);
					const request = webBundleWorkerRequestSchema.parse(raw);
					const continueServing = await analyzeJob(root, request, analyze, resources);
					if (!continueServing) break;
					if (process.memoryUsage().heapUsed > getHeapStatistics().heap_size_limit / 2) global.gc?.();
				}
			} finally {
				await requests.return(undefined);
			}
		};
		analyzeJob = async (root, request, analyze, resources) => {
			try {
				const sourcePath = join(root, `${request.id}.source`);
				const source = await readStableArtifact(sourcePath, WEB_BUNDLE_WORKER_LIMITS.sourceBytes, undefined, undefined, resources);
				if (source.bytes.length !== request.source.bytes || source.sha256 !== request.source.sha256) throw new WebBundleWorkerInputError("Web bundle worker source descriptor does not match its file");
				let script;
				try {
					const decoded = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(source.bytes));
					script = includedWebScriptSchema.parse(decoded);
				} catch (cause) {
					throw new WebBundleWorkerInputError(`Web bundle worker source is not a valid included script: ${cause instanceof Error ? cause.message : String(cause)}`);
				}
				await send({
					kind: "phase",
					id: request.id,
					phase: "analyze"
				});
				let result;
				try {
					result = webBundleScriptAnalysisSchema.parse(analyze(script));
				} catch (cause) {
					throw new WebBundleWorkerOutputError(`Web bundle analyzer returned an invalid result: ${cause instanceof Error ? cause.message : String(cause)}`);
				}
				if (result.status !== "analyzed") throw new WebBundleWorkerOutputError("Web bundle analyzer did not produce a completed per-script result");
				if (result.route_facts != null) {
					const { route_facts, ...existing } = result;
					const available = request.result_budget_bytes - jsonValueByteLength(existing, request.result_budget_bytes) - Buffer.byteLength(",\"route_facts\":");
					const admitted = fitJavaScriptRouteSourceFacts(route_facts, available);
					result = admitted === undefined ? existing : {
						...existing,
						route_facts: admitted
					};
				}
				const resultPath = join(root, `${request.id}.result`);
				const file = await open(resultPath, "wx", 384);
				const hash = createHash("sha256");
				let bytes = 0;
				await withArtifactFileHandle(resultPath, file, resources, undefined, async (handle) => {
					for (const part of jsonParts(result)) {
						const chunk = Buffer.from(part);
						bytes += chunk.length;
						if (bytes > request.result_budget_bytes) throw new RangeError("Web bundle worker result exceeds its admitted byte budget");
						hash.update(chunk);
						let offset = 0;
						while (offset < chunk.length) {
							const written = await handle.write(chunk, offset, chunk.length - offset);
							if (written.bytesWritten === 0) throw new Error("Web bundle worker result write made no progress");
							offset += written.bytesWritten;
						}
					}
				});
				await send({
					kind: "complete",
					id: request.id,
					result: {
						bytes,
						sha256: hash.digest("hex")
					}
				});
				return true;
			} catch (cause) {
				const resource = cause instanceof RangeError;
				const input = cause instanceof WebBundleWorkerInputError;
				const fatalCleanupFailure = cause instanceof ArtifactReaderFailure && cause.cleanupLeases !== undefined && cause.cleanupLeases.length > 0;
				const rawMessage = cause instanceof Error ? cause.message : String(cause);
				await send({
					kind: "failure",
					id: request.id,
					reason: resource ? "resource" : input ? "input" : cause instanceof WebBundleWorkerOutputError || cause instanceof TypeError ? "output" : "io",
					message: rawMessage.length > 2048 ? `${rawMessage.slice(0, 2048)}…` : rawMessage
				});
				return !fatalCleanupFailure;
			}
		};
	})))();
}

//#endregion
//#region dist/composition/webBundleAnalysisWorkerProcess.js
var analyze;
function init_webBundleAnalysisWorkerProcess() {
	return (init_webBundleAnalysisWorkerProcess = __esmMin((async () => {
		init_webBundleAnalyzer();
		init_WebBundleAnalysisWorkerServer();
		analyze = (script) => analyzeCapturedWebScript(script);
		try {
			await serveWebBundleAnalysisWorker(analyze);
		} catch (cause) {
			process.stderr.write(`${cause instanceof Error ? cause.message : String(cause)}\n`);
			process.exitCode = 1;
		}
	})))();
}

//#endregion
await init_webBundleAnalysisWorkerProcess();
export {  };