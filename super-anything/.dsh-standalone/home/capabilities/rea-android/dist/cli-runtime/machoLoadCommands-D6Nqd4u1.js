import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { err, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { ProviderAdapterError, init_providerAdapterError } from "./jsonLines-BlurkU3b.js";

//#region dist/domain/providerCleanupError.js
var ProviderCleanupError;
function init_providerCleanupError() {
	return (init_providerCleanupError = __esmMin((() => {
		init_providerAdapterError();
		ProviderCleanupError = class extends ProviderAdapterError {
			cleanupIncomplete = true;
			userMessage = "Provider cleanup could not be fully confirmed. Review the reported local resources before opening another target.";
			/** Producer-attested completed output; ordinary partial observations cannot recover success. */
			completedObservation;
			constructor(providerId, resources, diagnostics, options) {
				const { operation = "close_binary", completedObservation, ...errorOptions } = options ?? {};
				super(providerId, operation, {
					...errorOptions,
					diagnostics
				});
				this.completedObservation = completedObservation;
				this.setCleanupResources(resources);
			}
		};
	})))();
}

//#endregion
//#region dist/domain/dosMz.js
var fixedDosMzDeclarations, readDosMzDeclarations, dosMzDeclaredImageByteLength, mzWindowsHeaderLayoutLimitation, observeMzWindowsHeader, observeWindowsHeader, windowsHeaderSignature, parseDosMzHeader, parseDeclaredDosMzHeader, parseMzHeaderEvidence, parseDeclaredMzHeaderEvidence, withMzWindowsHeaderSignature, readRelocations;
function init_dosMz() {
	return (init_dosMz = __esmMin((() => {
		init_result();
		fixedDosMzDeclarations = (bytes) => {
			const relocationCount = bytes.readUInt16LE(6);
			const relocationTableOffset = bytes.readUInt16LE(24);
			return {
				lastPageBytes: bytes.readUInt16LE(2),
				pages: bytes.readUInt16LE(4),
				headerBytes: bytes.readUInt16LE(8) * 16,
				relocationCount,
				relocationTableOffset,
				relocationTableEnd: relocationTableOffset + relocationCount * 4,
				entrySegment: bytes.readUInt16LE(22),
				entryOffset: bytes.readUInt16LE(20)
			};
		};
		readDosMzDeclarations = (bytes) => bytes.length < 28 || bytes.toString("latin1", 0, 2) !== "MZ" ? err("invalid or truncated DOS MZ header") : ok(fixedDosMzDeclarations(bytes));
		dosMzDeclaredImageByteLength = ({ pages, lastPageBytes }) => {
			if (pages === 0 || lastPageBytes > 511) return err("invalid DOS MZ page count or final-page size");
			return ok((pages - 1) * 512 + (lastPageBytes === 0 ? 512 : lastPageBytes));
		};
		mzWindowsHeaderLayoutLimitation = (header) => header.offset < 64 ? `Unsupported overlapping ${header.signature} header at file offset ${String(header.offset)}; this reader requires the Windows header outside the 64-byte DOS header` : undefined;
		observeMzWindowsHeader = (bytes, fileSize = bytes.length, signatureEvidence) => observeWindowsHeader(bytes, fileSize, signatureEvidence);
		observeWindowsHeader = (bytes, fileSize, signatureEvidence, declarations) => {
			if (bytes.length < 64) return fileSize >= 64 ? { state: "header-needed" } : { state: "absent" };
			const { headerBytes, relocationCount, relocationTableOffset: tableStart, relocationTableEnd: tableEnd } = declarations ?? fixedDosMzDeclarations(bytes);
			if (headerBytes !== 0 && relocationCount > 0 && tableStart < 64 && tableEnd > 60) return { state: "absent" };
			const offset = bytes.readUInt32LE(60);
			if (offset === 0) return { state: "absent" };
			const inlineSignature = offset < bytes.length ? bytes.subarray(offset, Math.min(offset + 4, bytes.length)) : undefined;
			const available = signatureEvidence?.offset === offset ? signatureEvidence.bytes : inlineSignature;
			const signature = windowsHeaderSignature(available);
			if (signature !== "other" && signature !== "unobserved") return {
				state: "declared",
				offset,
				signature
			};
			if (headerBytes >= 64 && relocationCount > 0 && tableEnd <= 60 && (signature === "other" || fileSize - offset < 2)) return { state: "absent" };
			if (headerBytes === 0 || headerBytes >= 64) {
				const remaining = fileSize - offset;
				const needsMore = available === undefined && remaining >= 2 || available !== undefined && available.length < 2 && remaining >= 2 || available !== undefined && available.length >= 2 && available.toString("latin1", 0, 2) === "PE" && available.length < 4 && remaining >= 4;
				if (needsMore && signatureEvidence?.offset !== offset) return {
					state: "signature-needed",
					offset
				};
				return {
					state: "candidate",
					offset,
					signature
				};
			}
			if (signature === "other") return { state: "absent" };
			const observedPePrefix = available !== undefined && available.length >= 2 && available.toString("latin1", 0, 2) === "PE";
			if (fileSize - offset < (observedPePrefix ? 4 : 2)) return { state: "absent" };
			return {
				state: "signature-needed",
				offset
			};
		};
		windowsHeaderSignature = (bytes) => {
			if (bytes === undefined || bytes.length < 2) return "unobserved";
			const first = bytes[0];
			const second = bytes[1];
			if (first === 78 && second === 69) return "NE";
			if (first === 76 && second === 69) return "LE";
			if (first === 76 && second === 88) return "LX";
			if (first !== 80 || second !== 69) return "other";
			if (bytes.length < 4) return "unobserved";
			return bytes[2] === 0 && bytes[3] === 0 ? "PE" : "other";
		};
		parseDosMzHeader = (bytes, fileSize = bytes.length) => parseDeclaredDosMzHeader(bytes, fileSize, readDosMzDeclarations(bytes));
		parseDeclaredDosMzHeader = (bytes, fileSize, declarations) => {
			if (!declarations.ok) return declarations;
			if (!Number.isSafeInteger(fileSize) || fileSize < bytes.length) return err("invalid DOS MZ file length");
			const extent = dosMzDeclaredImageByteLength(declarations.value);
			if (!extent.ok) return extent;
			const imageBytes = extent.value;
			const { headerBytes, relocationCount, relocationTableOffset, relocationTableEnd: tableEnd, entryOffset, entrySegment } = declarations.value;
			if (headerBytes < 28 || headerBytes >= imageBytes) return err("invalid DOS MZ header size or empty load module");
			if (imageBytes > fileSize) return err("truncated DOS MZ load module");
			if (relocationCount > 0 && (relocationTableOffset < 28 || tableEnd > headerBytes)) return err("DOS MZ relocation table lies outside its header");
			if (relocationCount > 0 && tableEnd > bytes.length) return err("truncated DOS MZ relocation table");
			const moduleBytes = imageBytes - headerBytes;
			const relocations = readRelocations(bytes, relocationTableOffset, relocationCount, headerBytes, moduleBytes);
			if (!relocations.ok) return relocations;
			if (entrySegment * 16 + entryOffset >= moduleBytes) return err("DOS MZ entry point lies outside its initialized load module");
			return ok({
				headerBytes,
				imageBytes,
				moduleBytes,
				overlayBytes: fileSize - imageBytes,
				relocationCount,
				relocationTableOffset,
				relocations: relocations.value,
				entrySegment,
				entryOffset
			});
		};
		parseMzHeaderEvidence = (bytes, fileSize = bytes.length, signatureEvidence) => parseDeclaredMzHeaderEvidence(bytes, fileSize, readDosMzDeclarations(bytes), signatureEvidence);
		parseDeclaredMzHeaderEvidence = (bytes, fileSize, declarations, signatureEvidence) => {
			const fields = declarations.ok ? declarations.value : undefined;
			const needed = fields !== undefined && Number.isSafeInteger(fileSize) && fileSize >= bytes.length && fields.relocationCount > 0 && fields.relocationTableEnd > bytes.length && fields.relocationTableEnd <= fields.headerBytes && fields.relocationTableEnd <= fileSize;
			return {
				declarations,
				...needed ? { relocationTableRead: {
					offset: 0,
					byteLength: fields.relocationTableEnd
				} } : {},
				dos: parseDeclaredDosMzHeader(bytes, fileSize, declarations),
				windowsHeader: observeWindowsHeader(bytes, fileSize, signatureEvidence, fields)
			};
		};
		withMzWindowsHeaderSignature = (bytes, fileSize, evidence, signature) => ({
			...evidence,
			windowsHeader: observeWindowsHeader(bytes, fileSize, signature, evidence.declarations.ok ? evidence.declarations.value : undefined)
		});
		readRelocations = (bytes, relocationTableOffset, relocationCount, headerBytes, moduleBytes) => {
			const relocations = [];
			for (let index = 0; index < relocationCount; index += 1) {
				const record = relocationTableOffset + index * 4;
				const offset = bytes.readUInt16LE(record);
				const segment = bytes.readUInt16LE(record + 2);
				const moduleOffset = segment * 16 + offset;
				if (moduleOffset + 2 > moduleBytes) return err(`DOS MZ relocation ${index} points outside its load module`);
				relocations.push({
					segment,
					offset,
					moduleOffset,
					fileOffset: headerBytes + moduleOffset
				});
			}
			return ok(relocations);
		};
	})))();
}

//#endregion
//#region dist/domain/peCoffHeader.js
var readPeCoffHeader;
function init_peCoffHeader() {
	return (init_peCoffHeader = __esmMin((() => {
		init_result();
		readPeCoffHeader = (bytes) => {
			if (bytes.length < 20) return err({
				kind: "malformed",
				message: "PE COFF header is truncated"
			});
			return ok({
				machine: bytes.readUInt16LE(0),
				sectionCount: bytes.readUInt16LE(2),
				optionalHeaderSize: bytes.readUInt16LE(16),
				characteristics: bytes.readUInt16LE(18)
			});
		};
	})))();
}

//#endregion
//#region dist/domain/peOptionalHeader.js
var readPeOptionalHeaderIdentity, readPeOptionalHeaderFixedFields, readDirectory, readPeOptionalHeaderDirectory, readPeOptionalHeaderStructure;
function init_peOptionalHeader() {
	return (init_peOptionalHeader = __esmMin((() => {
		init_result();
		readPeOptionalHeaderIdentity = (bytes) => {
			if (bytes.byteLength < 2) return err({
				kind: "malformed",
				reason: "truncated-magic",
				message: "truncated PE optional header"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const magic = view.getUint16(0, true);
			if (magic !== 267 && magic !== 523) return err({
				kind: "unsupported",
				reason: "unsupported-magic",
				message: "Only PE32 and PE32+ image optional headers are supported"
			});
			const bits = magic === 523 ? 64 : 32;
			return ok({
				magic,
				bits,
				format: bits === 64 ? "pe32-plus" : "pe32"
			});
		};
		readPeOptionalHeaderFixedFields = (bytes) => {
			const identity = readPeOptionalHeaderIdentity(bytes);
			if (!identity.ok) return identity;
			const { bits } = identity.value;
			const directoryOffset = bits === 64 ? 112 : 96;
			if (bytes.byteLength < 64) return err({
				kind: "malformed",
				reason: "truncated-fixed-fields",
				message: "truncated PE optional header"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			return ok({
				...identity.value,
				imageBase: bits === 64 ? view.getBigUint64(24, true) : BigInt(view.getUint32(28, true)),
				sectionAlignment: view.getUint32(32, true),
				fileAlignment: view.getUint32(36, true),
				sizeOfImage: view.getUint32(56, true),
				sizeOfHeaders: view.getUint32(60, true),
				directoryOffset,
				directoryCountOffset: directoryOffset - 4
			});
		};
		readDirectory = (view, offset) => ({
			address: view.getUint32(offset, true),
			size: view.getUint32(offset + 4, true),
			offset
		});
		readPeOptionalHeaderDirectory = (bytes, fixed, index) => {
			if (bytes.byteLength < fixed.directoryOffset) return { state: "count-unavailable" };
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const count = view.getUint32(fixed.directoryCountOffset, true);
			if (index >= count) return {
				state: "absent",
				count
			};
			const offset = fixed.directoryOffset + index * 8;
			if (offset > bytes.byteLength - 8) return {
				state: "truncated",
				count
			};
			return {
				state: "present",
				count,
				directory: readDirectory(view, offset)
			};
		};
		readPeOptionalHeaderStructure = (bytes) => {
			const parsed = readPeOptionalHeaderFixedFields(bytes);
			if (!parsed.ok) return parsed;
			const fixed = parsed.value;
			if (bytes.byteLength < fixed.directoryOffset) return err({
				kind: "malformed",
				reason: "truncated-fixed-fields",
				message: "truncated PE optional header"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const directoryCount = view.getUint32(fixed.directoryCountOffset, true);
			if (directoryCount > Math.floor((bytes.byteLength - fixed.directoryOffset) / 8)) return err({
				kind: "malformed",
				reason: "truncated-directory-table",
				message: "truncated PE data-directory table"
			});
			const dataDirectories = Array.from({ length: directoryCount }, (_, index) => readDirectory(view, fixed.directoryOffset + index * 8));
			return ok({
				...fixed,
				directoryCount,
				dataDirectories
			});
		};
	})))();
}

//#endregion
//#region dist/domain/apple/appleArchiveFormat.js
var BINARY_PLIST_MAGIC, NIB_ARCHIVE_MAGIC, MAX_XML_PLIST_PROBE_BYTES, hasBinaryPlistSignature, createXmlPlistSignatureProbe, hasXmlPlistSignature, createXmlPlistPrologScanner, tokenAt, isXmlWhitespace, hasNibArchiveSignature;
function init_appleArchiveFormat() {
	return (init_appleArchiveFormat = __esmMin((() => {
		BINARY_PLIST_MAGIC = [
			98,
			112,
			108,
			105,
			115,
			116,
			48,
			48
		];
		NIB_ARCHIVE_MAGIC = [
			78,
			73,
			66,
			65,
			114,
			99,
			104,
			105,
			118,
			101
		];
		MAX_XML_PLIST_PROBE_BYTES = 1024 * 1024;
		hasBinaryPlistSignature = (bytes) => BINARY_PLIST_MAGIC.every((byte, index) => bytes[index] === byte);
		createXmlPlistSignatureProbe = () => {
			let state = "pending";
			let preview;
			let validator;
			let utf16 = false;
			let bomBytes = 0;
			let fedBytes = 0;
			let decodedBytes = 0;
			let preamble = new Uint8Array();
			const scanner = createXmlPlistPrologScanner();
			const encodedLength = (text) => utf16 ? text.length * 2 : new TextEncoder().encode(text).length;
			return {
				get state() {
					return state;
				},
				write(bytes) {
					if (state !== "pending" || bytes.length === 0) return state;
					let selected = bytes.subarray(0, MAX_XML_PLIST_PROBE_BYTES - fedBytes - preamble.length);
					if (preview === undefined) {
						if (preamble.length !== 0 || selected.length < 4) {
							const joined = new Uint8Array(preamble.length + selected.length);
							joined.set(preamble);
							joined.set(selected, preamble.length);
							selected = joined;
							if (selected.length < 4) {
								preamble = selected;
								return state;
							}
							preamble = new Uint8Array();
						}
						const little = selected[0] === 255 && selected[1] === 254;
						const big = selected[0] === 254 && selected[1] === 255;
						utf16 = little || big;
						bomBytes = utf16 ? 2 : selected[0] === 239 && selected[1] === 187 && selected[2] === 191 ? 3 : 0;
						const encoding = little ? "utf-16le" : big ? "utf-16be" : "utf-8";
						preview = new TextDecoder(encoding);
						validator = new TextDecoder(encoding, { fatal: true });
					}
					const text = preview.decode(selected, { stream: true });
					const result = scanner(text);
					const through = result.state === "matched" ? bomBytes + decodedBytes + encodedLength(text.slice(0, result.consumed)) - fedBytes : selected.length;
					try {
						validator.decode(selected.subarray(0, through), { stream: true });
						state = result.state;
					} catch {
						state = "rejected";
					}
					decodedBytes += encodedLength(text);
					fedBytes += selected.length;
					if (fedBytes === 1048576 && state === "pending") state = "rejected";
					return state;
				}
			};
		};
		hasXmlPlistSignature = (bytes) => createXmlPlistSignatureProbe().write(bytes) === "matched";
		createXmlPlistPrologScanner = () => {
			let text = "";
			let totalCharacters = 0;
			let pending;
			let doctypeName = false;
			return (chunk) => {
				const before = totalCharacters;
				totalCharacters += chunk.length;
				text += chunk;
				let cursor = 0;
				const result = (state, through = cursor) => ({
					state,
					consumed: totalCharacters - text.length + through - before
				});
				while (true) {
					if (pending !== undefined) {
						const end = text.indexOf(pending, cursor);
						if (end < 0) {
							text = text.slice(Math.max(cursor, text.length - pending.length + 1));
							return result("pending");
						}
						cursor = end + pending.length;
						pending = undefined;
					}
					while (cursor < text.length && isXmlWhitespace(text[cursor])) cursor++;
					if (cursor === text.length) {
						text = "";
						return result("pending");
					}
					if (doctypeName) {
						const token = tokenAt(text, cursor, "plist");
						if (token === "partial" || token === "match" && cursor + 5 === text.length) {
							text = text.slice(cursor);
							return result("pending");
						}
						const delimiter = text[cursor + 5];
						return result(token === "match" && (delimiter === ">" || delimiter === "[" || delimiter !== undefined && isXmlWhitespace(delimiter)) ? "matched" : "rejected", cursor + 6);
					}
					for (const [token, terminator] of [["<!--", "-->"], ["<?", "?>"]]) {
						const match = tokenAt(text, cursor, token);
						if (match === "partial") {
							text = text.slice(cursor);
							return result("pending");
						}
						if (match === "match") {
							pending = terminator;
							cursor += token.length;
							break;
						}
					}
					if (pending !== undefined) continue;
					const doctype = tokenAt(text, cursor, "<!DOCTYPE");
					if (doctype === "partial" || doctype === "match" && cursor + 9 === text.length) {
						text = text.slice(cursor);
						return result("pending");
					}
					if (doctype === "match") {
						if (!isXmlWhitespace(text[cursor + 9])) return result("rejected");
						cursor += 10;
						doctypeName = true;
						continue;
					}
					const root = tokenAt(text, cursor, "<plist");
					if (root === "partial" || root === "match" && cursor + 6 === text.length) {
						text = text.slice(cursor);
						return result("pending");
					}
					const delimiter = text[cursor + 6];
					return result(root === "match" && (delimiter === "/" || delimiter === ">" || delimiter !== undefined && isXmlWhitespace(delimiter)) ? "matched" : "rejected", cursor + 7);
				}
			};
		};
		tokenAt = (text, offset, token) => {
			const available = text.slice(offset, offset + token.length);
			return available === token ? "match" : token.startsWith(available) ? "partial" : "none";
		};
		isXmlWhitespace = (character) => character === " " || character === "	" || character === "\r" || character === "\n";
		hasNibArchiveSignature = (bytes) => NIB_ARCHIVE_MAGIC.every((byte, index) => bytes[index] === byte);
	})))();
}

//#endregion
//#region dist/filesystem/readFileHandleRange.js
var readFileHandleRange;
function init_readFileHandleRange() {
	return (init_readFileHandleRange = __esmMin((() => {
		readFileHandleRange = async (handle, position, length, assertActive = () => {}) => {
			if (!Number.isSafeInteger(position) || position < 0 || !Number.isSafeInteger(length) || length < 0 || !Number.isSafeInteger(position + length)) throw new RangeError("Invalid file read range");
			assertActive(0);
			const bytes = Buffer.alloc(length);
			let filled = 0;
			while (filled < length) {
				assertActive(filled);
				const { bytesRead } = await handle.read(bytes, filled, length - filled, position + filled);
				if (bytesRead === 0) break;
				filled += bytesRead;
				assertActive(filled);
			}
			return bytes.subarray(0, filled);
		};
	})))();
}

//#endregion
//#region dist/domain/apple/jvmClassFile.js
var MAX_JVM_CLASS_IDENTITY_BYTES, JVM_CLASS_IDENTITY_LIMIT_REASON, ClassFileCursor, readConstantPool, readConstant, poolHasTag, hasValidPoolReferences, validMethodHandle, readAttributes, readMembers, isJvmClassFile;
function init_jvmClassFile() {
	return (init_jvmClassFile = __esmMin((() => {
		MAX_JVM_CLASS_IDENTITY_BYTES = 16 * 1024 * 1024;
		JVM_CLASS_IDENTITY_LIMIT_REASON = "FAT/JVM identity is unresolved because the class identity scan exceeds the 16 MiB limit";
		ClassFileCursor = class {
			bytes;
			offset = 0;
			view;
			constructor(bytes) {
				this.bytes = bytes;
				this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			}
			get atEnd() {
				return this.offset === this.bytes.byteLength;
			}
			u1() {
				if (!this.has(1)) return null;
				return this.bytes[this.offset++];
			}
			u2() {
				if (!this.has(2)) return null;
				const value = this.view.getUint16(this.offset, false);
				this.offset += 2;
				return value;
			}
			u4() {
				if (!this.has(4)) return null;
				const value = this.view.getUint32(this.offset, false);
				this.offset += 4;
				return value;
			}
			skip(length) {
				if (!Number.isSafeInteger(length) || length < 0 || !this.has(length)) return false;
				this.offset += length;
				return true;
			}
			has(length) {
				return this.offset <= this.bytes.byteLength - length;
			}
		};
		readConstantPool = (cursor, count) => {
			const pool = {
				tags: Array.from({ length: count }, () => null),
				first: Array.from({ length: count }, () => null),
				second: Array.from({ length: count }, () => null)
			};
			for (let index = 1; index < count; index += 1) {
				const tag = cursor.u1();
				if (tag === null) return null;
				if (!readConstant(cursor, tag, index, pool)) return null;
				if (tag === 5 || tag === 6) index += 1;
			}
			return pool;
		};
		readConstant = (cursor, tag, index, pool) => {
			switch (tag) {
				case 1: {
					const length = cursor.u2();
					if (length === null || !cursor.skip(length)) return false;
					break;
				}
				case 3:
				case 4:
					if (cursor.u4() === null) return false;
					break;
				case 5:
				case 6:
					if (index + 1 >= pool.tags.length || !cursor.skip(8)) return false;
					break;
				case 7:
				case 8:
				case 16:
				case 19:
				case 20:
					pool.first[index] = cursor.u2();
					if (pool.first[index] === null) return false;
					break;
				case 9:
				case 10:
				case 11:
				case 12:
				case 17:
				case 18:
					pool.first[index] = cursor.u2();
					pool.second[index] = cursor.u2();
					if (pool.first[index] === null || pool.second[index] === null) return false;
					break;
				case 15:
					pool.first[index] = cursor.u1();
					pool.second[index] = cursor.u2();
					if (pool.first[index] === null || pool.second[index] === null) return false;
					break;
				default: return false;
			}
			pool.tags[index] = tag;
			return true;
		};
		poolHasTag = (pool, index, ...tags) => Number.isInteger(index) && index > 0 && tags.includes(pool.tags[index] ?? -1);
		hasValidPoolReferences = (pool, major) => {
			for (let index = 1; index < pool.tags.length; index += 1) {
				const tag = pool.tags[index] ?? null;
				const first = pool.first[index] ?? null;
				const second = pool.second[index] ?? null;
				if ([
					7,
					8,
					16,
					19,
					20
				].includes(tag ?? -1)) {
					if (first === null || !poolHasTag(pool, first, 1)) return false;
					if (tag === 16 && major < 51 || (tag === 19 || tag === 20) && major < 53) return false;
				} else if ([
					9,
					10,
					11
				].includes(tag ?? -1)) {
					if (first === null || second === null || !poolHasTag(pool, first, 7) || !poolHasTag(pool, second, 12)) return false;
				} else if (tag === 12) {
					if (first === null || second === null || !poolHasTag(pool, first, 1) || !poolHasTag(pool, second, 1)) return false;
				} else if (tag === 15 && !validMethodHandle(pool, first, second, major)) {
					return false;
				} else if (tag === 17 || tag === 18) {
					if (second === null || !poolHasTag(pool, second, 12) || major < (tag === 17 ? 55 : 51)) return false;
				}
			}
			return true;
		};
		validMethodHandle = (pool, kind, reference, major) => {
			if (kind === null || reference === null || kind < 1 || kind > 9 || major < 51) return false;
			if (kind <= 4) return poolHasTag(pool, reference, 9);
			if (kind === 5 || kind === 8) return poolHasTag(pool, reference, 10);
			if (kind === 6 || kind === 7) return poolHasTag(pool, reference, ...major >= 52 ? [10, 11] : [10]);
			return poolHasTag(pool, reference, 11);
		};
		readAttributes = (cursor, pool, count) => {
			for (let index = 0; index < count; index += 1) {
				const name = cursor.u2();
				const length = cursor.u4();
				if (name === null || !poolHasTag(pool, name, 1) || length === null || !cursor.skip(length)) return false;
			}
			return true;
		};
		readMembers = (cursor, pool) => {
			const count = cursor.u2();
			if (count === null) return false;
			for (let index = 0; index < count; index += 1) {
				if (cursor.u2() === null) return false;
				const name = cursor.u2();
				const descriptor = cursor.u2();
				const attributes = cursor.u2();
				if (name === null || descriptor === null || !poolHasTag(pool, name, 1) || !poolHasTag(pool, descriptor, 1) || attributes === null || !readAttributes(cursor, pool, attributes)) return false;
			}
			return true;
		};
		isJvmClassFile = (bytes) => {
			const cursor = new ClassFileCursor(bytes);
			if (cursor.u4() !== 3405691582) return false;
			const minor = cursor.u2();
			const major = cursor.u2();
			const poolCount = cursor.u2();
			if (minor === null || major === null || major < 45 || poolCount === null || poolCount === 0) return false;
			const pool = readConstantPool(cursor, poolCount);
			if (pool === null || !hasValidPoolReferences(pool, major)) return false;
			if (cursor.u2() === null) return false;
			const thisClass = cursor.u2();
			const superClass = cursor.u2();
			if (thisClass === null || !poolHasTag(pool, thisClass, 7) || superClass === null || superClass !== 0 && !poolHasTag(pool, superClass, 7)) return false;
			const interfaces = cursor.u2();
			if (interfaces === null) return false;
			for (let index = 0; index < interfaces; index += 1) {
				const reference = cursor.u2();
				if (reference === null || !poolHasTag(pool, reference, 7)) return false;
			}
			if (!readMembers(cursor, pool) || !readMembers(cursor, pool)) return false;
			const attributes = cursor.u2();
			return attributes !== null && readAttributes(cursor, pool, attributes) && cursor.atEnd;
		};
	})))();
}

//#endregion
//#region dist/domain/apple/machoContainer.js
var machoLoadCommandAlignment, readMachoHeaderPrefixFacts, FAT_MAGIC, FAT_MAGIC_64, FAT_CIGAM, FAT_CIGAM_64, MAX_FAT_ARCHITECTURES, KNOWN_MACHO_CPU_TYPES, thinMachoFormat, hasMachoMagic, readFatMagicFormat, readFatHeaderPrefix, readFatContainerHeader, readFatContainerTable, decodeFatContainerTable, classifyFatContainerIdentity, classifyFatContainerEvidence, readFatSliceDeclarations, findOverlappingFatSlices, validateFatSlice, inspectFatSliceRange, validateFatSliceIdentity, safeNumber;
function init_machoContainer() {
	return (init_machoContainer = __esmMin((() => {
		init_jvmClassFile();
		machoLoadCommandAlignment = (wide) => wide ? 8 : 4;
		readMachoHeaderPrefixFacts = (bytes) => {
			if (bytes.byteLength < 4) return {
				magic: null,
				format: null,
				identity: null
			};
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const magic = view.getUint32(0, false);
			const format = thinMachoFormat(magic);
			if (format === null) return {
				magic,
				format: null,
				identity: null
			};
			return {
				magic,
				format,
				identity: bytes.byteLength < 12 ? null : {
					cpuType: view.getUint32(4, format.littleEndian),
					cpuSubtype: view.getUint32(8, format.littleEndian)
				}
			};
		};
		FAT_MAGIC = 3405691582;
		FAT_MAGIC_64 = 3405691583;
		FAT_CIGAM = 3199925962;
		FAT_CIGAM_64 = 3216703178;
		MAX_FAT_ARCHITECTURES = 128;
		KNOWN_MACHO_CPU_TYPES = [
			7,
			16777223,
			12,
			16777228,
			33554444,
			18,
			16777234
		];
		thinMachoFormat = (magic) => {
			if (![
				4277009102,
				4277009103,
				3472551422,
				3489328638
			].includes(magic)) return null;
			const wide = magic === 4277009103 || magic === 3489328638;
			return {
				wide,
				littleEndian: magic === 3472551422 || magic === 3489328638,
				headerSize: wide ? 32 : 28
			};
		};
		hasMachoMagic = (bytes) => {
			if (readMachoHeaderPrefixFacts(bytes).format !== null) return true;
			const fat = readFatHeaderPrefix(bytes);
			return fat.state !== "unknown" && fat.state !== "not-fat";
		};
		readFatMagicFormat = (magic) => {
			if (![
				FAT_MAGIC,
				FAT_MAGIC_64,
				FAT_CIGAM,
				FAT_CIGAM_64
			].includes(magic)) return null;
			return {
				magic,
				wide: magic === FAT_MAGIC_64 || magic === FAT_CIGAM_64,
				littleEndian: magic === FAT_CIGAM || magic === FAT_CIGAM_64
			};
		};
		readFatHeaderPrefix = (bytes) => {
			if (bytes.byteLength < 4) return {
				state: "unknown",
				requiredBytes: 4
			};
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const magic = view.getUint32(0, false);
			const format = readFatMagicFormat(magic);
			if (format === null) return {
				state: "not-fat",
				magic
			};
			if (bytes.byteLength < 8) return {
				state: "incomplete",
				...format,
				requiredBytes: 8
			};
			const count = view.getUint32(4, format.littleEndian);
			return {
				state: "parsed",
				...format,
				count,
				tableEnd: 8 + count * (format.wide ? 32 : 20)
			};
		};
		readFatContainerHeader = (bytes, fileSize) => {
			const prefix = readFatHeaderPrefix(bytes);
			if (prefix.state === "unknown" || prefix.state === "not-fat") return { state: "not-fat" };
			if (!Number.isSafeInteger(fileSize) || fileSize < bytes.byteLength) return {
				state: "malformed",
				reason: "FAT file size is invalid or contradicts retained bytes"
			};
			const table = decodeFatContainerTable(bytes, prefix);
			if (table.state !== "parsed") {
				if (table.state === "needs-data" && table.requiredBytes > fileSize) {
					return table.requiredBytes === 8 && fileSize < 8 ? {
						state: "malformed",
						reason: "FAT header is truncated"
					} : { state: "not-fat" };
				}
				return table;
			}
			if (bytes.byteLength === fileSize && isJvmClassFile(bytes)) return { state: "not-fat" };
			if (table.tableEnd > fileSize) return { state: "not-fat" };
			return {
				...table,
				rangeIssues: table.slices.map((slice) => inspectFatSliceRange(slice, fileSize, table.tableEnd))
			};
		};
		readFatContainerTable = (bytes) => decodeFatContainerTable(bytes, readFatHeaderPrefix(bytes));
		decodeFatContainerTable = (bytes, prefix) => {
			if (prefix.state === "unknown" || prefix.state === "not-fat") return { state: "not-fat" };
			if (prefix.state === "incomplete") return {
				state: "needs-data",
				requiredBytes: prefix.requiredBytes
			};
			const { magic, littleEndian, wide, count, tableEnd } = prefix;
			if (count === 0) return {
				state: "malformed",
				reason: "FAT header declares no architectures"
			};
			if (count > MAX_FAT_ARCHITECTURES) return { state: "not-fat" };
			if (tableEnd > bytes.byteLength) return {
				state: "needs-data",
				requiredBytes: tableEnd
			};
			const declarations = readFatSliceDeclarations(bytes.subarray(8, tableEnd), {
				count,
				wide,
				littleEndian
			});
			return declarations.status === "parsed" ? {
				state: "parsed",
				magic,
				count,
				wide,
				littleEndian,
				tableEnd,
				slices: declarations.slices
			} : {
				state: "malformed",
				reason: declarations.reason
			};
		};
		classifyFatContainerIdentity = (header, sliceHeaderAt) => {
			const hasKnownCpu = header.slices.some(({ cpuType }) => KNOWN_MACHO_CPU_TYPES.includes(cpuType));
			const invalidRange = header.rangeIssues.find((issue) => issue !== null);
			if (hasKnownCpu && invalidRange !== undefined) return {
				state: "malformed",
				...invalidRange
			};
			const validRanges = header.slices.filter((_slice, index) => header.rangeIssues[index] === null);
			const missingHeaders = [];
			let observedMachO = false;
			let observedNonMachO = false;
			for (const slice of validRanges) {
				if (slice.size < 4) {
					observedNonMachO = true;
					continue;
				}
				const magic = sliceHeaderAt(slice.offset);
				if (magic === undefined || magic === null) missingHeaders.push(slice.offset);
				else if (thinMachoFormat(magic) !== null) observedMachO = true;
				else observedNonMachO = true;
			}
			if (observedNonMachO) return { state: "not-mach-o" };
			if (missingHeaders.length > 0) return {
				state: "needs-slice-header",
				offsets: missingHeaders
			};
			if (observedMachO) return invalidRange === undefined ? { state: "mach-o" } : {
				state: "malformed",
				...invalidRange
			};
			return { state: "not-mach-o" };
		};
		classifyFatContainerEvidence = (header, prefix, sliceHeadersByOffset) => classifyFatContainerIdentity(header, (offset) => {
			if (sliceHeadersByOffset?.has(offset)) return sliceHeadersByOffset.get(offset)?.magic;
			const slice = header.slices.find((candidate) => candidate.offset === offset);
			if (slice === undefined || offset >= prefix.byteLength) return undefined;
			const available = Math.max(0, Math.min(slice.size, prefix.byteLength - offset, 12));
			return readMachoHeaderPrefixFacts(prefix.subarray(offset, offset + available)).magic;
		});
		readFatSliceDeclarations = (tableBytes, options) => {
			const { count, wide, littleEndian } = options;
			const entrySize = wide ? 32 : 20;
			if (tableBytes.byteLength < count * entrySize) return {
				status: "malformed",
				reason: "FAT table is truncated"
			};
			const view = new DataView(tableBytes.buffer, tableBytes.byteOffset, tableBytes.byteLength);
			const slices = [];
			for (let index = 0; index < count; index++) {
				const base = index * entrySize;
				const offset = wide ? safeNumber(view.getBigUint64(base + 8, littleEndian)) : view.getUint32(base + 8, littleEndian);
				const size = wide ? safeNumber(view.getBigUint64(base + 16, littleEndian)) : view.getUint32(base + 12, littleEndian);
				if (offset === null || size === null) return {
					status: "malformed",
					reason: "FAT offset or size exceeds the safe range"
				};
				slices.push({
					index,
					offset,
					size,
					alignmentExponent: view.getUint32(base + (wide ? 24 : 16), littleEndian),
					cpuType: view.getUint32(base, littleEndian),
					cpuSubtype: view.getUint32(base + 4, littleEndian),
					reserved: wide ? view.getUint32(base + 28, littleEndian) : null
				});
			}
			return {
				status: "parsed",
				slices
			};
		};
		findOverlappingFatSlices = (declarations) => {
			const ranges = [...declarations].sort((a, b) => a.offset - b.offset);
			for (let index = 1; index < ranges.length; index++) {
				const previous = ranges[index - 1];
				const current = ranges[index];
				if (previous !== undefined && current !== undefined && current.offset < previous.offset + previous.size) return [previous, current];
			}
			return null;
		};
		validateFatSlice = (declaration, containerSize, tableEnd, embedded) => {
			const rangeIssue = inspectFatSliceRange(declaration, containerSize, tableEnd);
			if (rangeIssue !== null) return rangeIssue.reason;
			return embedded === undefined ? null : validateFatSliceIdentity(declaration, embedded);
		};
		inspectFatSliceRange = (declaration, containerSize, tableEnd) => {
			const { index, offset, size, alignmentExponent } = declaration;
			if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || size <= 0 || offset < tableEnd) return {
				category: "malformed",
				reason: `FAT architecture ${index} has an invalid slice range`
			};
			if (offset > containerSize || size > containerSize - offset) return {
				category: "malformed",
				reason: `FAT architecture ${index} slice range extends beyond the file`
			};
			if (!Number.isInteger(alignmentExponent) || alignmentExponent < 0 || alignmentExponent > 52) return {
				category: "unsupported",
				reason: `FAT architecture ${index} alignment exponent ${alignmentExponent} is unsupported`
			};
			if (offset % 2 ** alignmentExponent !== 0) return {
				category: "malformed",
				reason: `FAT architecture ${index} offset is not aligned to 2^${alignmentExponent}`
			};
			return null;
		};
		validateFatSliceIdentity = (declaration, embedded) => embedded.cpuType === declaration.cpuType && embedded.cpuSubtype === declaration.cpuSubtype ? null : `FAT architecture ${declaration.index} CPU type/subtype disagrees with its Mach-O header`;
		safeNumber = (value) => value > BigInt(Number.MAX_SAFE_INTEGER) ? null : Number(value);
	})))();
}

//#endregion
//#region dist/domain/apple/machoLoadCommands.js
var readMachoHeaderDeclarations, readMachoLoadCommandDeclarations, readMachoLoadCommandTableHeader, MachoLoadCommandCursor, readMachoCommandStringBytes;
function init_machoLoadCommands() {
	return (init_machoLoadCommands = __esmMin((() => {
		init_result();
		init_machoContainer();
		readMachoHeaderDeclarations = (bytes, fileSize) => {
			const prefix = readMachoHeaderPrefixFacts(bytes);
			if (prefix.format === null) return ok(null);
			const { wide, headerSize, littleEndian } = prefix.format;
			if (bytes.byteLength < 28 || prefix.identity === null) return err(`truncated Mach-O header: a ${wide ? 64 : 32}-bit header needs ${headerSize} bytes; the file has ${fileSize}`);
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const commandBytes = view.getUint32(20, littleEndian);
			return ok({
				headerSize,
				wide,
				littleEndian,
				commandCount: view.getUint32(16, littleEndian),
				commandBytes,
				fileType: view.getUint32(12, littleEndian),
				identity: prefix.identity
			});
		};
		readMachoLoadCommandDeclarations = (bytes, fileSize) => {
			const parsed = readMachoHeaderDeclarations(bytes, fileSize);
			if (!parsed.ok || parsed.value === null) return parsed;
			const { wide, headerSize } = parsed.value;
			if (bytes.byteLength < headerSize) return err(`truncated Mach-O header: a ${wide ? 64 : 32}-bit header needs ${headerSize} bytes; the file has ${fileSize}`);
			return parsed;
		};
		readMachoLoadCommandTableHeader = (bytes, fileSize) => {
			const parsed = readMachoLoadCommandDeclarations(bytes, fileSize);
			if (!parsed.ok || parsed.value === null) return parsed;
			const { commandBytes, headerSize } = parsed.value;
			if (commandBytes > fileSize - headerSize) return err(`truncated Mach-O load commands: the header declares ${commandBytes} bytes after its ${headerSize}-byte header; the file has ${fileSize}`);
			return parsed;
		};
		MachoLoadCommandCursor = class {
			table;
			#index = 0;
			#offset = 0;
			constructor(table) {
				this.table = table;
			}
			/** Offset relative to the command table; null when every declared row was read. */
			get nextOffset() {
				return this.#index < this.table.commandCount ? this.#offset : null;
			}
			/** Consume exactly one command's eight-byte header, leaving its payload to callers. */
			read(bytes) {
				const { commandBytes, littleEndian, wide } = this.table;
				if (this.#offset + 8 > commandBytes || bytes.byteLength < 8) return err(`load command ${this.#index} starts beyond sizeofcmds`);
				const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
				const size = view.getUint32(4, littleEndian);
				if (size < 8 || size % machoLoadCommandAlignment(wide) !== 0 || size > commandBytes - this.#offset) return err(`load command ${this.#index} at offset ${this.#offset} has invalid cmdsize ${size}`);
				const frame = {
					index: this.#index,
					offset: this.#offset,
					command: view.getUint32(0, littleEndian),
					size
				};
				this.#index += 1;
				this.#offset += size;
				return ok(frame);
			}
			/** A successful walk must exhaust both ncmds and sizeofcmds. */
			finish() {
				return this.#index === this.table.commandCount && this.#offset === this.table.commandBytes ? ok(null) : err(`load commands declare ${this.table.commandCount} commands but sizeofcmds holds ${this.table.commandBytes} bytes`);
			}
		};
		readMachoCommandStringBytes = (body, minimumOffset, littleEndian) => {
			if (body.byteLength < 12) return err({
				_tag: "InvalidMachoCommandString",
				reason: "truncated-offset"
			});
			const view = new DataView(body.buffer, body.byteOffset, body.byteLength);
			const offset = view.getUint32(8, littleEndian);
			if (offset < minimumOffset || offset >= body.byteLength) return err({
				_tag: "InvalidMachoCommandString",
				reason: "invalid-offset",
				offset
			});
			const end = body.indexOf(0, offset);
			if (end < 0) return err({
				_tag: "InvalidMachoCommandString",
				reason: "unterminated"
			});
			return ok({
				offset,
				bytes: body.subarray(offset, end)
			});
		};
	})))();
}

//#endregion
export { JVM_CLASS_IDENTITY_LIMIT_REASON, MAX_JVM_CLASS_IDENTITY_BYTES, MAX_XML_PLIST_PROBE_BYTES, MachoLoadCommandCursor, ProviderCleanupError, classifyFatContainerEvidence, classifyFatContainerIdentity, createXmlPlistSignatureProbe, dosMzDeclaredImageByteLength, findOverlappingFatSlices, hasBinaryPlistSignature, hasMachoMagic, hasNibArchiveSignature, hasXmlPlistSignature, init_appleArchiveFormat, init_dosMz, init_jvmClassFile, init_machoContainer, init_machoLoadCommands, init_peCoffHeader, init_peOptionalHeader, init_providerCleanupError, init_readFileHandleRange, isJvmClassFile, mzWindowsHeaderLayoutLimitation, observeMzWindowsHeader, parseDeclaredMzHeaderEvidence, parseMzHeaderEvidence, readDosMzDeclarations, readFatContainerHeader, readFatContainerTable, readFatHeaderPrefix, readFatSliceDeclarations, readFileHandleRange, readMachoCommandStringBytes, readMachoHeaderDeclarations, readMachoHeaderPrefixFacts, readMachoLoadCommandDeclarations, readMachoLoadCommandTableHeader, readPeCoffHeader, readPeOptionalHeaderDirectory, readPeOptionalHeaderFixedFields, readPeOptionalHeaderIdentity, readPeOptionalHeaderStructure, validateFatSlice, validateFatSliceIdentity, withMzWindowsHeaderSignature };