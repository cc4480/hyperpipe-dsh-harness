import { t as __esmMin } from "./rolldown-runtime-BjeaiXFo.js";
import { Er as init_OwnedFileHandle, Mr as init_ArtifactReader, Mt as init_providerAdapterError, Ni as snapshotEnvironment, Or as ArtifactReaderFailure, Sr as openRegularFile, Tr as OwnedFileHandle, br as init_RegularFile, dr as regularFileCancellation, fn as init_ArtifactFileOperation, hr as RegularFileAdmissionFailure, ji as init_snapshotEnvironment, jt as ProviderAdapterError, ln as artifactSelectedPathErrno, mr as NonRegularFileReadError, un as assertArtifactReadActive, ur as init_OwnedRegularFile, wr as sameRegularFileState } from "./toolEffects-BQQhB5WK.js";
import { n as init_result, r as ok, t as err } from "./result-BBv4F-rp.js";
import { c as AnalysisResourceConstraintError, d as init_analysisErrorCore, n as AnalysisArtifactChangedError, o as AnalysisOutputError, t as AnalysisAccessDeniedError } from "./analysisErrorCore-cA94rC9R.js";
import { Ao as readFatSliceDeclarations, Br as DEFAULT_NATIVE_COMMAND_TIMEOUT_MS, Do as init_machoContainer, Eo as hasMachoMagic, Fo as MAX_JVM_CLASS_IDENTITY_BYTES, Gr as init_nativeDeadlines, Io as init_jvmClassFile, Mo as validateFatSlice, No as validateFatSliceIdentity, Oo as readFatContainerHeader, Po as JVM_CLASS_IDENTITY_LIMIT_REASON, Qr as runOwnedCommand, To as findOverlappingFatSlices, Xr as init_OwnedCommand, Yr as OwnedCommandFailure, _o as MachoLoadCommandCursor, as as machoArchitectureName, bo as readMachoHeaderDeclarations, bs as init_readArtifactFileChunks, dc as init_fileSnapshotObservation, di as DarwinProcessOwnershipInspectionError, fc as ProviderCleanupError, hi as init_boundedUtf8Text, io as init_ArtifactHash, jo as readMachoHeaderPrefixFacts, ko as readFatHeaderPrefix, mi as boundedUtf8Text, no as abortIfNeeded, os as machoCpuSubtypeBase, pc as init_providerCleanupError, pi as init_DarwinProcessRunTokenReader, ro as hashReadable, rs as init_machoCpuIdentity, uc as fileSnapshotPartialObservationSchema, vo as init_machoLoadCommands, wo as classifyFatContainerIdentity, xs as readArtifactFileChunks, yo as readMachoCommandStringBytes } from "./createServer-CaeIht6w.js";
import { createReadStream } from "node:fs";
import { z } from "zod";
import { lstat, realpath } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";

//#region dist/domain/apple/machoDylibCommand.js
var DEPENDENCY_COMMANDS, machoDependencyCommand, readMachoDylibCommandFacts;
function init_machoDylibCommand() {
	return (init_machoDylibCommand = __esmMin((() => {
		init_result();
		init_machoLoadCommands();
		DEPENDENCY_COMMANDS = new Map([
			[12, "LC_LOAD_DYLIB"],
			[2147483672, "LC_LOAD_WEAK_DYLIB"],
			[2147483679, "LC_REEXPORT_DYLIB"],
			[32, "LC_LAZY_LOAD_DYLIB"],
			[2147483683, "LC_LOAD_UPWARD_DYLIB"]
		]);
		machoDependencyCommand = (code) => DEPENDENCY_COMMANDS.get(code) ?? null;
		readMachoDylibCommandFacts = (body, littleEndian) => {
			if (body.byteLength < 24) return err({
				_tag: "InvalidMachoDylibCommand",
				reason: "truncated-header"
			});
			const name = readMachoCommandStringBytes(body, 24, littleEndian);
			if (!name.ok) return name;
			const view = new DataView(body.buffer, body.byteOffset, body.byteLength);
			const timestampOrMarker = view.getUint32(12, littleEndian);
			const usesFlags = name.value.offset === 28 && body.byteLength >= 28 && timestampOrMarker === 443815936;
			return ok({
				encoding: usesFlags ? "dylib_use_command" : "dylib_command",
				flags: usesFlags ? view.getUint32(24, littleEndian) : null,
				currentVersion: view.getUint32(16, littleEndian),
				compatibilityVersion: view.getUint32(20, littleEndian),
				timestampOrMarker,
				nameOffset: name.value.offset,
				nameBytes: name.value.bytes
			});
		};
	})))();
}

//#endregion
//#region dist/domain/apple/machoSegmentHeader.js
var readMachoSegmentHeader, admitMachoSegmentMapping;
function init_machoSegmentHeader() {
	return (init_machoSegmentHeader = __esmMin((() => {
		init_result();
		readMachoSegmentHeader = (bytes, wide, littleEndian) => {
			const headerSize = wide ? 72 : 56;
			if (bytes.byteLength < headerSize) return err({
				kind: "malformed",
				message: "Mach-O segment header is truncated"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			const word = (offset) => wide ? view.getBigUint64(offset, littleEndian) : BigInt(view.getUint32(offset, littleEndian));
			return ok({
				headerSize,
				nameBytes: Buffer.from(bytes.subarray(8, 24)),
				address: word(24),
				memorySize: word(wide ? 32 : 28),
				fileOffset: word(wide ? 40 : 32),
				fileSize: word(wide ? 48 : 36),
				maxProtection: view.getUint32(wide ? 56 : 40, littleEndian),
				protection: view.getUint32(wide ? 60 : 44, littleEndian),
				sectionCount: view.getUint32(wide ? 64 : 48, littleEndian)
			});
		};
		admitMachoSegmentMapping = (segment, bits) => {
			const unmapped = segment.memorySize === 0n && segment.protection === 0;
			return !unmapped && segment.fileSize > segment.memorySize || segment.address + segment.memorySize > 1n << BigInt(bits) ? err({
				kind: "malformed",
				message: "Mach-O segment addresses or sizes are invalid"
			}) : ok({ unmapped });
		};
	})))();
}

//#endregion
//#region dist/domain/apple/machoPlatform.js
var legacyMachoPlatform;
function init_machoPlatform() {
	return (init_machoPlatform = __esmMin((() => {
		legacyMachoPlatform = (platform, cpuType) => {
			if (platform === 3) return cpuType === 16777223 ? 8 : 3;
			if (cpuType === 7 || cpuType === 16777223) {
				if (platform === 2) return 7;
				if (platform === 4) return 9;
			}
			return platform;
		};
	})))();
}

//#endregion
//#region dist/artifacts/apple/MachoLoadCommandReader.js
var MAX_LOAD_COMMAND_BYTES, MAX_LAZY_INFO_DEPENDENCIES, MAX_LAZY_INFO_SYMBOL_REFERENCES, LC_SEGMENT, LC_SEGMENT_64, LC_ID_DYLIB, LC_LAZY_LOAD_DYLIB_INFO, LC_RPATH, LC_DYLD_ENVIRONMENT, LC_CODE_SIGNATURE, LC_BUILD_VERSION, CPU_TYPE_ARM64, VERSION_MIN_PLATFORMS, LAZY_INFO_HEADER_BYTES, LAZY_INFO_MAY_BE_MISSING, LAZY_INFO_MIN_VM_OFFSET, DYLIB_USE_WEAK_LINK, DYLIB_USE_REEXPORT, DYLIB_USE_UPWARD, DYLIB_USE_DELAYED_INIT, MachoFormatIssue, readMachoContainer, readSliceMagic, observesMachoSlice, readMachoImage, rangeValidSlices, overlapReason, readAppleHiddenArm64Row, readHiddenSlice, readFatSlices, readSliceCommandTable, failed, frameLoadCommands, readSlice, maximumVmOffset, readSegmentSpan, containedPayload, appendDependencies, decodeCommand, decodeLazyLoadDylibInfoCommand, readLazyPayloadBytes, readLazyLoadDylibInfo, decodeLazyLoadDylibInfoPayload, chargeLazyString, payloadString, decodeDependency, commandString, throwCommandStringIssue, decodeCommandString, readExact, fileTypeName, version, viewOf;
function init_MachoLoadCommandReader() {
	return (init_MachoLoadCommandReader = __esmMin((() => {
		init_machoDylibCommand();
		init_machoSegmentHeader();
		init_machoLoadCommands();
		init_jvmClassFile();
		init_machoCpuIdentity();
		init_machoPlatform();
		init_machoContainer();
		MAX_LOAD_COMMAND_BYTES = 16 * 1024 * 1024;
		MAX_LAZY_INFO_DEPENDENCIES = 1024;
		MAX_LAZY_INFO_SYMBOL_REFERENCES = 64 * 1024;
		LC_SEGMENT = 1;
		LC_SEGMENT_64 = 25;
		LC_ID_DYLIB = 13;
		LC_LAZY_LOAD_DYLIB_INFO = 58;
		LC_RPATH = 2147483676;
		LC_DYLD_ENVIRONMENT = 39;
		LC_CODE_SIGNATURE = 29;
		LC_BUILD_VERSION = 50;
		CPU_TYPE_ARM64 = 16777228;
		VERSION_MIN_PLATFORMS = new Map([
			[36, 1],
			[37, 2],
			[47, 3],
			[48, 4]
		]);
		LAZY_INFO_HEADER_BYTES = 24;
		LAZY_INFO_MAY_BE_MISSING = 1;
		LAZY_INFO_MIN_VM_OFFSET = 16384n;
		DYLIB_USE_WEAK_LINK = 1;
		DYLIB_USE_REEXPORT = 2;
		DYLIB_USE_UPWARD = 4;
		DYLIB_USE_DELAYED_INIT = 8;
		MachoFormatIssue = class extends Error {
			status;
			constructor(status, message) {
				super(message);
				this.status = status;
			}
		};
		readMachoContainer = async (readAt, size) => {
			const head = await readAt(0, Math.min(size, 8));
			if (head.byteLength < 8) return hasMachoMagic(head) ? {
				kind: "issue",
				status: "malformed",
				reason: "Mach-O header is truncated"
			} : { kind: "not-mach-o" };
			const fatPrefix = readFatHeaderPrefix(head);
			const mayBeJvmClass = fatPrefix.state === "parsed" && !fatPrefix.wide && !fatPrefix.littleEndian;
			let header;
			if (mayBeJvmClass && size <= 16777216) {
				const complete = await readAt(0, size);
				header = complete.byteLength === size ? readFatContainerHeader(complete, size) : readFatContainerHeader(head, size);
			} else header = readFatContainerHeader(head, size);
			if (header.state !== "not-fat") {
				if (header.state === "needs-data") {
					header = readFatContainerHeader(await readAt(0, header.requiredBytes), size);
				}
				if (header.state === "not-fat") return { kind: "not-mach-o" };
				if (header.state === "needs-data") return {
					kind: "issue",
					status: "malformed",
					reason: "FAT table is truncated"
				};
				if (header.state === "malformed") return {
					kind: "issue",
					status: "malformed",
					reason: header.reason
				};
				let identity = classifyFatContainerIdentity(header, () => undefined);
				if (identity.state === "needs-slice-header") {
					const sliceHeaders = new Map();
					for (const offset of identity.offsets) sliceHeaders.set(offset, await readSliceMagic(readAt, offset));
					identity = classifyFatContainerIdentity(header, (offset) => sliceHeaders.get(offset));
				}
				if (identity.state === "not-mach-o" || identity.state === "needs-slice-header") return { kind: "not-mach-o" };
				if (identity.state === "malformed" && mayBeJvmClass && size > 16777216 && !await observesMachoSlice(readAt, header)) return {
					kind: "issue",
					status: "unsupported",
					reason: JVM_CLASS_IDENTITY_LIMIT_REASON
				};
				const overlap = findOverlappingFatSlices(rangeValidSlices(header));
				if (overlap !== null) return {
					kind: "issue",
					status: "malformed",
					reason: overlapReason(overlap)
				};
				return {
					kind: "fat",
					header,
					hidden: await readAppleHiddenArm64Row(readAt, size, header)
				};
			}
			const thin = readMachoHeaderPrefixFacts(head).format;
			if (thin?.littleEndian === true) return {
				kind: "thin",
				size
			};
			if (thin !== null) return {
				kind: "issue",
				status: "unsupported",
				reason: "big-endian Mach-O images are not supported"
			};
			return { kind: "not-mach-o" };
		};
		readSliceMagic = async (readAt, offset) => {
			const bytes = await readAt(offset, 4);
			return bytes.byteLength < 4 ? null : viewOf(bytes).getUint32(0, false);
		};
		observesMachoSlice = async (readAt, header) => {
			for (const [index, slice] of header.slices.entries()) if (header.rangeIssues[index] === null && readMachoHeaderPrefixFacts(await readAt(slice.offset, 4)).format !== null) return true;
			return false;
		};
		readMachoImage = async (readAt, size) => {
			try {
				const container = await readMachoContainer(readAt, size);
				if (container.kind === "not-mach-o") return { status: "not-mach-o" };
				if (container.kind === "issue") return {
					status: container.status,
					reason: container.reason
				};
				if (container.kind === "thin") return {
					status: "parsed",
					slices: [await readSlice(readAt, 0, size)]
				};
				const { header } = container;
				const rangeIssue = header.rangeIssues.find((issue) => issue !== null);
				if (rangeIssue !== undefined) return {
					status: rangeIssue.category,
					reason: rangeIssue.reason
				};
				const hiddenSlice = await readHiddenSlice(readAt, container.hidden);
				return {
					status: "parsed",
					slices: await readFatSlices(readAt, header.slices),
					...hiddenSlice === null ? {} : { hiddenSlices: [hiddenSlice] }
				};
			} catch (cause) {
				if (cause instanceof MachoFormatIssue) return {
					status: cause.status,
					reason: cause.message
				};
				throw cause;
			}
		};
		rangeValidSlices = (header) => header.slices.filter((_, index) => header.rangeIssues[index] === null);
		overlapReason = (overlap) => `Mach-O slices ${overlap[0].index} and ${overlap[1].index} overlap.`;
		readAppleHiddenArm64Row = async (readAt, fileSize, header) => {
			if (header.wide) return null;
			const firstOffset = Math.min(...header.slices.map(({ offset }) => offset));
			const end = header.tableEnd + 20;
			if (end > fileSize || end > firstOffset) return null;
			const bytes = await readAt(header.tableEnd, 20);
			if (bytes.byteLength < 20) return {
				status: "malformed",
				reason: "Hidden ARM64 FAT row is truncated"
			};
			const row = readFatSliceDeclarations(bytes, {
				count: 1,
				wide: false,
				littleEndian: header.littleEndian
			});
			if (row.status !== "parsed") return {
				status: "malformed",
				reason: row.reason
			};
			const declaration = {
				...row.slices[0],
				index: header.count
			};
			if (declaration.cpuType !== CPU_TYPE_ARM64) return null;
			const overlap = findOverlappingFatSlices([...rangeValidSlices(header), declaration]);
			return {
				status: "declared",
				declaration,
				rangeIssue: overlap === null ? validateFatSlice(declaration, fileSize, end) : overlapReason(overlap)
			};
		};
		readHiddenSlice = async (readAt, row) => {
			if (row === null) return null;
			if (row.status !== "declared") throw new MachoFormatIssue(row.status, row.reason);
			const { declaration, rangeIssue } = row;
			if (rangeIssue !== null) throw new MachoFormatIssue("malformed", rangeIssue);
			const slice = await readSlice(readAt, declaration.offset, declaration.size, {
				fatCpuType: declaration.cpuType,
				fatCpuSubtype: declaration.cpuSubtype,
				alignmentExponent: declaration.alignmentExponent
			});
			const identityIssue = validateFatSliceIdentity(declaration, {
				cpuType: slice.cpu_type,
				cpuSubtype: slice.cpu_subtype
			});
			if (identityIssue !== null) throw new MachoFormatIssue("malformed", identityIssue);
			return {
				...slice,
				hidden: true
			};
		};
		readFatSlices = async (readAt, declarations) => {
			const slices = [];
			let unsupported;
			for (const declaration of declarations) {
				const { offset, size: length, cpuType, cpuSubtype } = declaration;
				let slice;
				try {
					slice = await readSlice(readAt, offset, length, {
						fatCpuType: cpuType,
						fatCpuSubtype: cpuSubtype,
						alignmentExponent: declaration.alignmentExponent
					});
				} catch (cause) {
					if (!(cause instanceof MachoFormatIssue) || cause.status !== "unsupported") throw cause;
					unsupported ??= cause;
					continue;
				}
				const identityIssue = validateFatSliceIdentity(declaration, {
					cpuType: slice.cpu_type,
					cpuSubtype: slice.cpu_subtype
				});
				if (identityIssue !== null) throw new MachoFormatIssue("malformed", identityIssue);
				slices.push(slice);
			}
			if (unsupported !== undefined) throw unsupported;
			return slices;
		};
		readSliceCommandTable = async (readAt, base, length) => {
			const headerBytes = await readAt(base, 28);
			const parsed = readMachoHeaderDeclarations(headerBytes, length);
			if (!parsed.ok) return failed("malformed", "Mach-O header is truncated", null);
			if (parsed.value === null) return failed("malformed", `slice at offset ${base} has no Mach-O header`, null);
			if (!parsed.value.littleEndian) return failed("unsupported", "big-endian Mach-O slices are not supported", null);
			const { wide, headerSize, commandCount, commandBytes, fileType, identity } = parsed.value;
			const header = {
				wide,
				headerSize,
				cpuType: identity.cpuType,
				cpuSubtype: identity.cpuSubtype,
				fileType,
				commandCount,
				commandBytes
			};
			if (header.commandBytes > 16777216) return failed("unsupported", `load commands occupy ${header.commandBytes} bytes, above the ${MAX_LOAD_COMMAND_BYTES}-byte limit`, header);
			if (header.headerSize + header.commandBytes > length) return failed("malformed", "load commands extend beyond the Mach-O slice", header);
			const bytes = await readAt(base + header.headerSize, header.commandBytes);
			if (bytes.byteLength < header.commandBytes) return failed("malformed", "load commands is truncated", header);
			return {
				status: "read",
				header,
				bytes
			};
		};
		failed = (status, reason, header) => ({
			status,
			reason,
			header
		});
		frameLoadCommands = ({ header, bytes }, visit) => {
			const cursor = new MachoLoadCommandCursor({
				wide: header.wide,
				littleEndian: true,
				commandCount: header.commandCount,
				commandBytes: bytes.byteLength
			});
			while (cursor.nextOffset !== null) {
				const frame = cursor.read(bytes.subarray(cursor.nextOffset, cursor.nextOffset + 8));
				if (!frame.ok) return {
					status: "malformed",
					reason: frame.error
				};
				const { index, command, offset, size } = frame.value;
				visit({
					index,
					command,
					offset,
					body: bytes.subarray(offset, offset + size)
				});
			}
			const complete = cursor.finish();
			if (!complete.ok) return {
				status: "malformed",
				reason: complete.error
			};
			return { status: "framed" };
		};
		readSlice = async (readAt, base, length, fat = null) => {
			const table = await readSliceCommandTable(readAt, base, length);
			if (table.status !== "read") throw new MachoFormatIssue(table.status, table.reason);
			const { header } = table;
			const slice = {
				architecture: machoArchitectureName(header.cpuType, header.cpuSubtype),
				slice_offset: base,
				slice_size: length,
				cpu_type: header.cpuType,
				cpu_subtype: header.cpuSubtype,
				fat_cpu_type: fat?.fatCpuType ?? null,
				fat_cpu_subtype: fat?.fatCpuSubtype ?? null,
				fat_alignment_exponent: fat?.alignmentExponent ?? null,
				file_type: fileTypeName(header.fileType),
				file_type_code: header.fileType,
				platform: null,
				platforms: [],
				install_name: null,
				dependencies: [],
				rpaths: [],
				dyld_environment: [],
				code_signature_present: false
			};
			const dependencies = [];
			const segments = [];
			let unreadableSegment;
			let lazyInfoCount = 0;
			const framed = frameLoadCommands(table, ({ command, body, index }) => {
				if (command === LC_SEGMENT || command === LC_SEGMENT_64) {
					const span = readSegmentSpan(body, command === LC_SEGMENT_64);
					if (span === undefined) unreadableSegment ??= index;
					else segments.push(span);
				}
				if (command === LC_LAZY_LOAD_DYLIB_INFO) {
					lazyInfoCount += 1;
					if (lazyInfoCount > 1024) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO commands exceed the ${MAX_LAZY_INFO_DEPENDENCIES}-dependency limit`);
				}
				const decoded = decodeCommand(command, body, index, slice);
				if (decoded !== undefined) dependencies.push(decoded);
			});
			if (framed.status !== "framed") throw new MachoFormatIssue(framed.status, framed.reason);
			if (lazyInfoCount > 0 && unreadableSegment !== undefined) throw new MachoFormatIssue("malformed", `load command ${unreadableSegment} is too short to establish the slice VM range for LC_LAZY_LOAD_DYLIB_INFO`);
			await appendDependencies(slice, dependencies, readAt, base, length, maximumVmOffset(segments));
			const distinctPlatforms = [...new Set(slice.platforms)];
			slice.platform = distinctPlatforms.length === 1 ? distinctPlatforms[0] ?? null : null;
			return slice;
		};
		maximumVmOffset = (segments) => {
			let textVmAddr = 0n;
			for (const segment of segments) {
				if (segment.name === "__TEXT") {
					textVmAddr = segment.vmaddr;
					break;
				}
			}
			let max = LAZY_INFO_MIN_VM_OFFSET;
			for (const segment of segments) {
				if (segment.name === "__LINKEDIT") continue;
				const end = segment.vmaddr - textVmAddr + segment.vmsize;
				if (end > max) max = end;
			}
			return max;
		};
		readSegmentSpan = (body, wide) => {
			const parsed = readMachoSegmentHeader(body, wide, true);
			if (!parsed.ok) return undefined;
			const { nameBytes, address: vmaddr, memorySize: vmsize } = parsed.value;
			const end = nameBytes.indexOf(0);
			return {
				name: new TextDecoder("utf-8", { fatal: false }).decode(end < 0 ? nameBytes : nameBytes.subarray(0, end)),
				vmaddr,
				vmsize
			};
		};
		containedPayload = (reads, fileOffset, size, work) => {
			for (const read of reads) {
				work.rangeChecks += 1;
				if (work.rangeChecks > 16777216) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO payload range lookup exceeds the ${MAX_LOAD_COMMAND_BYTES}-check limit`);
				const start = fileOffset - read.fileOffset;
				if (start >= 0 && Number.isSafeInteger(start) && start + size <= read.bytes.byteLength) return read.bytes.subarray(start, start + size);
			}
			return undefined;
		};
		appendDependencies = async (slice, dependencies, readAt, base, length, maxVmOffset) => {
			const work = {
				dependencies: new Map(),
				reads: [],
				strings: new Map(),
				payloadBytes: 0,
				stringBytes: 0,
				symbolReferences: 0,
				rangeChecks: 0
			};
			for (const dependency of dependencies) {
				if (dependency.kind === "parsed") {
					slice.dependencies.push(dependency.value);
					continue;
				}
				const key = `${dependency.dataOffset}:${dependency.dataSize}`;
				const cached = work.dependencies.get(key);
				if (cached !== undefined) {
					slice.dependencies.push(cached);
					continue;
				}
				const value = await readLazyLoadDylibInfo(readAt, base, length, dependency, maxVmOffset, work);
				work.dependencies.set(key, value);
				slice.dependencies.push(value);
			}
		};
		decodeCommand = (command, body, index, slice) => {
			if (command === LC_ID_DYLIB) {
				slice.install_name = commandString(body, 24, index);
				return;
			}
			if (command === LC_RPATH) {
				slice.rpaths.push(commandString(body, 12, index));
				return;
			}
			if (command === LC_DYLD_ENVIRONMENT) {
				slice.dyld_environment.push(commandString(body, 12, index));
				return;
			}
			if (command === LC_CODE_SIGNATURE) {
				if (body.byteLength < 16) throw new MachoFormatIssue("malformed", `load command ${index} is too short for LC_CODE_SIGNATURE`);
				slice.code_signature_present = true;
				return;
			}
			if (command === LC_BUILD_VERSION) {
				if (body.byteLength < 24) throw new MachoFormatIssue("malformed", `load command ${index} is too short for LC_BUILD_VERSION`);
				const view = viewOf(body);
				const toolCount = view.getUint32(20, true);
				if (toolCount > Math.floor((body.byteLength - 24) / 8)) throw new MachoFormatIssue("malformed", `load command ${index} LC_BUILD_VERSION tool records exceed cmdsize`);
				const platform = view.getUint32(8, true);
				slice.platforms.push(platform);
				return;
			}
			const legacyPlatform = VERSION_MIN_PLATFORMS.get(command);
			if (legacyPlatform !== undefined) {
				if (body.byteLength < 16) throw new MachoFormatIssue("malformed", `load command ${index} is too short for a version-min command`);
				slice.platforms.push(legacyMachoPlatform(legacyPlatform, slice.cpu_type));
				return;
			}
			if (command === LC_LAZY_LOAD_DYLIB_INFO) return decodeLazyLoadDylibInfoCommand(body, index);
			const name = machoDependencyCommand(command);
			if (name !== null) return {
				kind: "parsed",
				value: decodeDependency(name, body, index)
			};
			return undefined;
		};
		decodeLazyLoadDylibInfoCommand = (body, index) => {
			if (body.byteLength < 16) throw new MachoFormatIssue("malformed", `load command ${index} is too short for LC_LAZY_LOAD_DYLIB_INFO`);
			const view = viewOf(body);
			const dataOffset = view.getUint32(8, true);
			const dataSize = view.getUint32(12, true);
			if (dataSize < LAZY_INFO_HEADER_BYTES) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO payload is shorter than its 24-byte header`);
			if (dataSize > 16777216) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO payload occupies ${dataSize} bytes, above the ${MAX_LOAD_COMMAND_BYTES}-byte limit`);
			return {
				kind: "lazy-info",
				index,
				dataOffset,
				dataSize
			};
		};
		readLazyPayloadBytes = async (readAt, fileOffset, size, index, work) => {
			const covered = containedPayload(work.reads, fileOffset, size, work);
			if (covered !== undefined) return covered;
			work.payloadBytes += size;
			if (work.payloadBytes > 16777216) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO payloads occupy ${work.payloadBytes} bytes, above the ${MAX_LOAD_COMMAND_BYTES}-byte aggregate limit`);
			const payload = await readExact(readAt, fileOffset, size, `load command ${index} LC_LAZY_LOAD_DYLIB_INFO payload`);
			work.reads.push({
				fileOffset,
				bytes: payload
			});
			return payload;
		};
		readLazyLoadDylibInfo = async (readAt, base, length, command, maxVmOffset, work) => {
			if (command.dataOffset > length || command.dataSize > length - command.dataOffset) throw new MachoFormatIssue("malformed", `load command ${command.index} LC_LAZY_LOAD_DYLIB_INFO payload extends beyond the Mach-O slice`);
			const fileOffset = base + command.dataOffset;
			if (!Number.isSafeInteger(fileOffset)) throw new MachoFormatIssue("malformed", `load command ${command.index} LC_LAZY_LOAD_DYLIB_INFO payload offset is not a safe integer`);
			const payload = await readLazyPayloadBytes(readAt, fileOffset, command.dataSize, command.index, work);
			return decodeLazyLoadDylibInfoPayload(payload, command.index, fileOffset, maxVmOffset, work);
		};
		decodeLazyLoadDylibInfoPayload = (payload, index, fileOffset, maxVmOffset, work) => {
			const view = viewOf(payload);
			const pathOffset = view.getUint32(0, true);
			const flagImageOffset = view.getUint32(4, true);
			const flags = view.getUint16(8, true);
			const chainStartImageOffset = view.getUint32(12, true);
			const symbolCount = view.getUint32(16, true);
			const symbolArrayOffset = view.getUint32(20, true);
			if (BigInt(flagImageOffset) > maxVmOffset) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO flag image offset 0x${flagImageOffset.toString(16)} is beyond the slice VM range 0x${maxVmOffset.toString(16)}`);
			if (BigInt(chainStartImageOffset) > maxVmOffset) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO chain start image offset 0x${chainStartImageOffset.toString(16)} is beyond the slice VM range 0x${maxVmOffset.toString(16)}`);
			if ((flags & ~LAZY_INFO_MAY_BE_MISSING) !== 0) throw new MachoFormatIssue("unsupported", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO flags 0x${flags.toString(16)} include unrecognized bits`);
			if (symbolArrayOffset > payload.byteLength || symbolCount > (payload.byteLength - symbolArrayOffset) / 4) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO symbol table extends beyond the payload`);
			const installName = payloadString(payload, pathOffset, fileOffset, index, "load path", work, true);
			const symbolReferences = work.symbolReferences + symbolCount;
			if (symbolReferences > 65536) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO symbol validation exceeds the ${MAX_LAZY_INFO_SYMBOL_REFERENCES}-reference limit`);
			work.symbolReferences = symbolReferences;
			for (let symbol = 0; symbol < symbolCount; symbol += 1) {
				const offset = view.getUint32(symbolArrayOffset + symbol * 4, true);
				payloadString(payload, offset, fileOffset, index, `symbol ${symbol}`, work, false);
			}
			return {
				command: "LC_LAZY_LOAD_DYLIB_INFO",
				encoding: "lazy_load_dylib_info",
				install_name: installName,
				weak: (flags & LAZY_INFO_MAY_BE_MISSING) !== 0,
				upward: false,
				reexport: false,
				delayed_init: false,
				current_version: null,
				compatibility_version: null
			};
		};
		chargeLazyString = (work, examined) => {
			const occupied = work.stringBytes + examined;
			if (occupied > 16777216) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO string validation occupies ${occupied} bytes, above the ${MAX_LOAD_COMMAND_BYTES}-byte limit`);
			work.stringBytes = occupied;
		};
		payloadString = (payload, offset, fileOffset, index, label, work, excludeFinalByte) => {
			if (offset < LAZY_INFO_HEADER_BYTES) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO ${label} offset ${offset} is inside the payload header`);
			if (offset >= payload.byteLength) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO ${label} offset ${offset} is outside the payload`);
			const absolute = Number.isSafeInteger(fileOffset + offset) ? fileOffset + offset : undefined;
			const cached = absolute === undefined ? undefined : work.strings.get(absolute);
			const terminatorLimit = excludeFinalByte ? payload.byteLength - 1 : payload.byteLength;
			if (cached !== undefined && absolute !== undefined) {
				const end = cached.end - fileOffset;
				if (end < offset || end >= terminatorLimit) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO ${label} is unterminated`);
				chargeLazyString(work, cached.end - absolute + 1);
				return cached.text;
			}
			if (offset >= terminatorLimit) throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO ${label} is unterminated`);
			const remaining = MAX_LOAD_COMMAND_BYTES - work.stringBytes;
			const windowEnd = Math.min(terminatorLimit, offset + remaining);
			const end = payload.subarray(0, windowEnd).indexOf(0, offset);
			if (end < 0) {
				if (windowEnd < terminatorLimit) throw new MachoFormatIssue("unsupported", `LC_LAZY_LOAD_DYLIB_INFO string validation occupies ${work.stringBytes + (windowEnd - offset) + 1} bytes, above the ${MAX_LOAD_COMMAND_BYTES}-byte limit`);
				throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO ${label} is unterminated`);
			}
			chargeLazyString(work, end - offset + 1);
			let text;
			try {
				text = new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(payload.subarray(offset, end));
			} catch {
				throw new MachoFormatIssue("malformed", `load command ${index} LC_LAZY_LOAD_DYLIB_INFO ${label} is not UTF-8`);
			}
			if (absolute !== undefined && Number.isSafeInteger(fileOffset + end)) work.strings.set(absolute, {
				text,
				end: fileOffset + end
			});
			return text;
		};
		decodeDependency = (command, body, index) => {
			const parsed = readMachoDylibCommandFacts(body, true);
			if (!parsed.ok) {
				if (parsed.error._tag === "InvalidMachoDylibCommand") throw new MachoFormatIssue("malformed", `load command ${index} is too short for a dylib command`);
				return throwCommandStringIssue(parsed.error, index);
			}
			const facts = parsed.value;
			const flags = facts.flags ?? 0;
			return {
				command,
				encoding: facts.encoding,
				install_name: decodeCommandString(facts.nameBytes, index),
				weak: command === "LC_LOAD_WEAK_DYLIB" || (flags & DYLIB_USE_WEAK_LINK) !== 0,
				upward: command === "LC_LOAD_UPWARD_DYLIB" || (flags & DYLIB_USE_UPWARD) !== 0,
				reexport: command === "LC_REEXPORT_DYLIB" || (flags & DYLIB_USE_REEXPORT) !== 0,
				delayed_init: (flags & DYLIB_USE_DELAYED_INIT) !== 0,
				current_version: version(facts.currentVersion),
				compatibility_version: version(facts.compatibilityVersion)
			};
		};
		commandString = (body, minimumOffset, index) => {
			const parsed = readMachoCommandStringBytes(body, minimumOffset, true);
			if (!parsed.ok) return throwCommandStringIssue(parsed.error, index);
			return decodeCommandString(parsed.value.bytes, index);
		};
		throwCommandStringIssue = (failure, index) => {
			const reason = failure.reason === "truncated-offset" ? `load command ${index} is too short to hold a string offset` : failure.reason === "invalid-offset" ? `load command ${index} has string offset ${failure.offset} outside the command` : `load command ${index} has an unterminated string`;
			throw new MachoFormatIssue("malformed", reason);
		};
		decodeCommandString = (bytes, index) => {
			try {
				return new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(bytes);
			} catch {
				throw new MachoFormatIssue("malformed", `load command ${index} has a string that is not UTF-8`);
			}
		};
		readExact = async (readAt, offset, length, label) => {
			const bytes = await readAt(offset, length);
			if (bytes.byteLength < length) throw new MachoFormatIssue("malformed", `${label} is truncated`);
			return bytes;
		};
		fileTypeName = (fileType) => fileType === 2 ? "execute" : fileType === 6 ? "dylib" : fileType === 8 ? "bundle" : "other";
		version = (value) => `${value >>> 16}.${value >>> 8 & 255}.${value & 255}`;
		viewOf = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	})))();
}

//#endregion
//#region dist/artifacts/inventory/hashStableRootArtifact.js
var releaseRootArtifact, openRootArtifact, hashStableRootArtifact, hashStableRootArtifactHandle;
function init_hashStableRootArtifact() {
	return (init_hashStableRootArtifact = __esmMin((() => {
		init_OwnedRegularFile();
		init_readArtifactFileChunks();
		init_OwnedFileHandle();
		init_ArtifactReader();
		init_RegularFile();
		init_ArtifactHash();
		init_fileSnapshotObservation();
		releaseRootArtifact = async (path, owner, resourceScope, outcome, signal) => {
			const cleanup = await resourceScope.release({
				kind: "file-handle",
				resource: `root artifact descriptor for ${path}`,
				handle: owner
			});
			const observation = outcome.kind === "completed" && outcome.digest !== null ? fileSnapshotPartialObservationSchema.parse({
				kind: "file-snapshot-hash",
				path,
				sha256: outcome.digest.sha256,
				bytes: outcome.digest.bytes
			}) : undefined;
			const finalOutcome = outcome.kind === "completed" && signal?.aborted ? {
				kind: "failed",
				cause: new ArtifactReaderFailure("cancelled", "Root artifact inventory cancelled during descriptor finalization", {
					cause: signal.reason,
					partialObservation: observation
				})
			} : outcome;
			if (cleanup.kind === "failed") throw resourceScope.cleanupFailure(finalOutcome, [cleanup], observation);
			if (finalOutcome.kind === "failed") throw finalOutcome.cause;
		};
		openRootArtifact = async (path, resourceScope, signal) => {
			try {
				const source = await openRegularFile(path, {
					symlinks: "reject",
					signal
				});
				return {
					...source,
					owner: new OwnedFileHandle(source.handle)
				};
			} catch (cause) {
				const primary = cause instanceof RegularFileAdmissionFailure ? cause.cause : cause;
				const cancellation = regularFileCancellation(primary);
				const failure = cancellation !== undefined ? new ArtifactReaderFailure("cancelled", "Artifact admission cancelled", { cause: cancellation.reason }) : primary instanceof NonRegularFileReadError ? new ArtifactReaderFailure("format", `Artifact root is not a regular file: ${path}`, { cause: primary }) : primary;
				if (cause instanceof RegularFileAdmissionFailure) {
					const resource = `root artifact descriptor for ${path}`;
					const cleanup = await resourceScope.release({
						kind: "file-handle",
						resource,
						handle: cause.owner
					});
					if (cleanup.kind === "failed") throw resourceScope.cleanupFailure({
						kind: "failed",
						cause: failure
					}, [cleanup]);
				}
				throw failure;
			}
		};
		hashStableRootArtifact = async (path, resourceScope, signal) => {
			const { handle, initial, owner } = await openRootArtifact(path, resourceScope, signal);
			let outcome;
			try {
				outcome = {
					kind: "completed",
					value: await hashStableRootArtifactHandle(path, handle, initial, signal)
				};
			} catch (cause) {
				outcome = {
					kind: "failed",
					cause
				};
			}
			await releaseRootArtifact(path, owner, resourceScope, outcome.kind === "completed" ? {
				kind: "completed",
				digest: outcome.value
			} : outcome, signal);
			if (outcome.kind === "failed") throw outcome.cause;
			return outcome.value;
		};
		hashStableRootArtifactHandle = async (path, handle, initial, signal) => {
			const digest = await hashReadable(readArtifactFileChunks(handle, {
				start: 0,
				end: initial.size,
				signal
			}), signal);
			abortIfNeeded(signal);
			const [opened, currentPath] = await Promise.all([handle.stat(), lstat(path)]);
			if (!sameRegularFileState(initial, opened) || !sameRegularFileState(initial, currentPath) || digest.bytes !== initial.size) throw new ArtifactReaderFailure("integrity", `Root artifact changed during inventory: ${path}`);
			abortIfNeeded(signal);
			return digest;
		};
	})))();
}

//#endregion
//#region dist/artifacts/withArtifactTargetIdentity.js
var withArtifactTargetIdentity;
function init_withArtifactTargetIdentity() {
	return (init_withArtifactTargetIdentity = __esmMin((() => {
		init_ArtifactReader();
		init_hashStableRootArtifact();
		withArtifactTargetIdentity = async (target, resources, read, signal) => {
			const verify = async () => {
				const digest = await hashStableRootArtifact(target.path, resources, signal);
				if (digest.sha256 !== target.sha256) throw new ArtifactReaderFailure("integrity", `Active target digest changed: expected ${target.sha256}, observed ${digest.sha256}`);
			};
			await verify();
			const result = await read();
			await verify();
			return result;
		};
	})))();
}

//#endregion
//#region dist/domain/apple/machoSectionHeader.js
var readMachoSectionHeader;
function init_machoSectionHeader() {
	return (init_machoSectionHeader = __esmMin((() => {
		init_result();
		readMachoSectionHeader = (bytes, wide, littleEndian) => {
			if (bytes.byteLength < (wide ? 80 : 68)) return err({
				kind: "malformed",
				message: "Mach-O section header is truncated"
			});
			const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			return ok({
				nameBytes: Buffer.from(bytes.subarray(0, 16)),
				segmentNameBytes: Buffer.from(bytes.subarray(16, 32)),
				address: wide ? view.getBigUint64(32, littleEndian) : BigInt(view.getUint32(32, littleEndian)),
				size: wide ? view.getBigUint64(40, littleEndian) : BigInt(view.getUint32(36, littleEndian)),
				offset: view.getUint32(wide ? 48 : 40, littleEndian),
				flags: view.getUint32(wide ? 64 : 56, littleEndian)
			});
		};
	})))();
}

//#endregion
//#region dist/process/ArtifactCommandPath.js
var selectArtifactCommandPath, assertArtifactCommandPath;
function init_ArtifactCommandPath() {
	return (init_ArtifactCommandPath = __esmMin((() => {
		init_providerAdapterError();
		init_ArtifactFileOperation();
		init_analysisErrorCore();
		selectArtifactCommandPath = async (invocationPath, signal) => {
			assertArtifactReadActive(signal);
			const resolvedPath = await realpath(invocationPath);
			assertArtifactReadActive(signal);
			return Object.freeze({
				invocationPath,
				resolvedPath
			});
		};
		assertArtifactCommandPath = async (selected, operation, options = {}) => {
			assertArtifactReadActive(options.signal);
			const changed = (cause) => new AnalysisArtifactChangedError(operation, selected.invocationPath, "Selected command no longer resolves to its admitted executable.", {
				cause,
				...options.capturedOutput === undefined ? {} : { capturedOutput: options.capturedOutput }
			});
			let current;
			try {
				current = await realpath(selected.invocationPath);
			} catch (cause) {
				if (artifactSelectedPathErrno(cause) !== undefined) throw changed(cause);
				const systemCode = cause instanceof Error && "code" in cause ? String(cause.code) : undefined;
				const failureOptions = {
					cause,
					capturedOutput: options.capturedOutput
				};
				if (systemCode === "EACCES" || systemCode === "EPERM") throw new AnalysisAccessDeniedError(operation, selected.invocationPath, systemCode, failureOptions);
				throw new ProviderAdapterError("rea", operation, {
					...failureOptions,
					diagnostics: {
						path: selected.invocationPath,
						reason: cause instanceof Error ? cause.message : String(cause),
						system_code: systemCode ?? null
					}
				});
			}
			if (current !== selected.resolvedPath) throw changed();
			assertArtifactReadActive(options.signal);
		};
	})))();
}

//#endregion
//#region dist/native/CommandRunner.js
var NATIVE_COMMAND_OUTPUT_BUDGET_BYTES, NATIVE_FAILURE_DIAGNOSTIC_BYTES, NativeCommandFailure, XcrunCommandRunner, commandProcessResources, commandCleanupFailure, ALLOWED_TOOLS, resolveXcrunTool, failureCapture, captureProcess, processFailureReason, processCaptureFromSnapshot, hashFile;
function init_CommandRunner() {
	return (init_CommandRunner = __esmMin((() => {
		init_snapshotEnvironment();
		init_result();
		init_providerCleanupError();
		init_DarwinProcessRunTokenReader();
		init_OwnedCommand();
		init_boundedUtf8Text();
		init_nativeDeadlines();
		init_ArtifactCommandPath();
		init_ArtifactReader();
		NATIVE_COMMAND_OUTPUT_BUDGET_BYTES = 64 * 1024 * 1024;
		NATIVE_FAILURE_DIAGNOSTIC_BYTES = 64 * 1024;
		NativeCommandFailure = class NativeCommandFailure extends Error {
			tool;
			reason;
			exitCode;
			capture;
			cleanupFailure;
			cleanupResources;
			/** Caller-owned cancellation fact retained separately from the physical cause. */
			cancellation;
			cleanupOwner;
			cleanupFailures;
			cleanupMarker;
			detail;
			preparationFailure;
			constructor(tool, reason, exitCode = null, options, capture = null, cleanupFailure = null, cleanupResources = []) {
				super(`Native command ${tool} failed: ${reason}`, options);
				this.tool = tool;
				this.reason = reason;
				this.exitCode = exitCode;
				this.capture = capture;
				this.cleanupFailure = cleanupFailure;
				this.cleanupResources = cleanupResources;
				this.cancellation = options?.cancellation === undefined ? undefined : { reason: options.cancellation.reason };
				this.cleanupOwner = options?.cleanupOwner;
				this.cleanupFailures = options?.cleanupFailures ?? [];
				this.cleanupMarker = options?.cleanupMarker;
				this.preparationFailure = options?.cause instanceof DarwinProcessOwnershipInspectionError ? options.cause : options?.cause instanceof NativeCommandFailure || options?.cause instanceof OwnedCommandFailure ? options.cause.preparationFailure : undefined;
				this.detail = options?.detail ?? this.preparationFailure?.message ?? null;
			}
		};
		XcrunCommandRunner = class {
			resolveTool;
			launcher;
			environment;
			#cleanupMarkers = new Map();
			#cleanupAttempt;
			constructor(environment, resolveTool = (tool, signal, launcher, timeoutMs) => resolveXcrunTool(tool, this.environment, signal, launcher, timeoutMs), launcher) {
				this.resolveTool = resolveTool;
				this.launcher = launcher;
				this.environment = snapshotEnvironment(environment);
			}
			run(tool, arguments_, options) {
				if (!ALLOWED_TOOLS.has(tool)) return Promise.resolve(err(new NativeCommandFailure(tool, "unavailable")));
				return this.#runAfterCleanup(tool, arguments_, options);
			}
			/** Retry every retained owner; a failed retry prevents another command launch. */
			retryCleanup() {
				if (this.#cleanupMarkers.size === 0) return Promise.resolve([]);
				if (this.#cleanupAttempt !== undefined) return this.#cleanupAttempt;
				this.#cleanupAttempt = this.#retryCleanup().finally(() => {
					this.#cleanupAttempt = undefined;
				});
				return this.#cleanupAttempt;
			}
			async #runAfterCleanup(tool, arguments_, options) {
				const pendingFailures = await this.retryCleanup();
				if (pendingFailures.length > 0) return err(commandCleanupFailure(tool, pendingFailures));
				const resolved = await this.resolveTool(tool, options.signal, this.launcher, options.timeoutMs);
				if (!resolved.ok) {
					return err(this.#retainCleanupOwner(resolved.error));
				}
				const captured = await captureProcess(resolved.value.invocationPath, arguments_, tool, options, this.environment, this.launcher);
				if (!captured.ok) return err(this.#retainCleanupOwner(captured.error));
				return ok({
					...captured.value,
					tool,
					executable: resolved.value.invocationPath,
					executableSha256: resolved.value.sha256,
					toolVersion: null,
					versionReason: "Tool exposes no uniform stable version flag; executable SHA-256 is a prelaunch file sample and does not prove atomic OS image binding.",
					arguments: [...arguments_]
				});
			}
			async #retryCleanup() {
				const failures = [];
				for (const [owner, marker] of this.#cleanupMarkers) {
					let reason;
					try {
						const stopped = await owner.stop();
						if (stopped.status === "not-owned") {
							reason = "native command ownership remains unresolved";
						} else if (stopped.status !== "incomplete") {
							marker.resolveCleanup();
							this.#cleanupMarkers.delete(owner);
							continue;
						} else reason = stopped.reason || "native command cleanup remains unverified";
					} catch (cause) {
						reason = cause instanceof Error ? cause.message || cause.name : String(cause) || "native command cleanup failed unexpectedly";
					}
					failures.push({
						owner,
						reason: reason ?? "native command cleanup remains unverified",
						resources: commandProcessResources(owner),
						marker
					});
				}
				return failures;
			}
			#retainCleanupOwner(failure) {
				const owner = failure.cleanupOwner;
				if (owner === undefined) return failure;
				let marker = failure.cleanupMarker ?? this.#cleanupMarkers.get(owner);
				if (marker === undefined) {
					marker = new ProviderCleanupError("native-macos", commandProcessResources(owner), { reason: failure.cleanupFailure ?? "native command cleanup remains incomplete" }, {
						operation: "native_command",
						cause: failure
					});
				}
				this.#cleanupMarkers.set(owner, marker);
				if (failure.cleanupMarker === marker) return failure;
				return new NativeCommandFailure(failure.tool, failure.reason, failure.exitCode, {
					cause: failure,
					...failure.cancellation === undefined ? {} : { cancellation: failure.cancellation },
					cleanupOwner: owner,
					cleanupFailures: failure.cleanupFailures,
					cleanupMarker: marker,
					...failure.detail === null ? {} : { detail: failure.detail }
				}, failure.capture, failure.cleanupFailure, failure.cleanupResources);
			}
		};
		commandProcessResources = (owner) => {
			const ownership = owner.launch.ownership;
			return ownership === undefined ? ["native-command-process"] : [
				ownership.runId,
				`pid:${String(ownership.leaderPid)}`,
				`process-group:${String(ownership.processGroupId)}`
			];
		};
		commandCleanupFailure = (tool, failures) => new NativeCommandFailure(tool, "io", null, {
			cleanupFailures: failures,
			cause: new AggregateError(failures.map(({ reason, resources }) => new Error(`${reason} (${resources.join(", ")})`)), "Previously owned native command cleanup remains incomplete")
		}, null, failures.map(({ reason, resources }) => `${resources.join(", ")}: ${reason}`).join("; "), [...new Set(failures.flatMap(({ resources }) => resources))]);
		ALLOWED_TOOLS = new Set([
			"codesign",
			"dyld_info",
			"dwarfdump",
			"file",
			"lipo",
			"nm",
			"plutil",
			"strings",
			"swift-demangle",
			"vtool"
		]);
		resolveXcrunTool = async (tool, environment, signal, launcher, timeoutMs) => {
			const found = await captureProcess("/usr/bin/xcrun", ["--find", tool], "xcrun", {
				...signal === undefined ? {} : { signal },
				...timeoutMs === undefined ? {} : { timeoutMs }
			}, environment, launcher);
			if (!found.ok) {
				return err(new NativeCommandFailure(tool, found.error.reason === "nonzero-exit" || found.error.reason === "unavailable" ? "unavailable" : found.error.reason, found.error.exitCode, {
					cause: found.error,
					...found.error.cleanupOwner === undefined ? {} : { cleanupOwner: found.error.cleanupOwner },
					...found.error.cleanupFailures.length === 0 ? {} : { cleanupFailures: found.error.cleanupFailures },
					...found.error.cleanupMarker === undefined ? {} : { cleanupMarker: found.error.cleanupMarker },
					...found.error.cancellation === undefined ? {} : { cancellation: found.error.cancellation },
					...found.error.detail === null ? {} : { detail: found.error.detail }
				}, found.error.capture, found.error.cleanupFailure, found.error.cleanupResources));
			}
			if (found.value.exitCode !== 0) return err(new NativeCommandFailure(tool, "unavailable", found.value.exitCode, undefined, failureCapture(found.value, false)));
			const candidate = found.value.stdout.trim();
			if (!candidate.startsWith("/")) return err(new NativeCommandFailure(tool, "unavailable", found.value.exitCode, undefined, failureCapture(found.value, false)));
			try {
				const selected = await selectArtifactCommandPath(candidate, signal);
				return ok({
					...selected,
					sha256: await hashFile(selected.resolvedPath, signal)
				});
			} catch (cause) {
				const capture = failureCapture(found.value, false);
				const cancellation = signal?.aborted === true ? { reason: signal.reason } : undefined;
				const observedCancellation = signal?.aborted === true && cause instanceof Error && cause.cause === signal.reason && (cause instanceof ArtifactReaderFailure && cause.reason === "cancelled" || "code" in cause && cause.code === "ABORT_ERR");
				return err(new NativeCommandFailure(tool, observedCancellation ? "cancelled" : "io", capture.exitCode, {
					cause,
					...cancellation === undefined ? {} : { cancellation }
				}, capture));
			}
		};
		failureCapture = (capture, truncated) => {
			const stdout = boundedUtf8Text(capture.stdout, NATIVE_FAILURE_DIAGNOSTIC_BYTES);
			const stderr = boundedUtf8Text(capture.stderr, NATIVE_FAILURE_DIAGNOSTIC_BYTES);
			return {
				stdout: stdout.text,
				stderr: stderr.text,
				stdoutBytes: capture.stdoutBytes,
				stderrBytes: capture.stderrBytes,
				exitCode: capture.exitCode,
				signal: capture.signal,
				truncated: truncated || stdout.truncated || stderr.truncated
			};
		};
		captureProcess = async (executable, arguments_, tool, options, environment, launcher) => {
			const runId = `rea-native-command-${randomUUID()}`;
			try {
				const snapshot = await runOwnedCommand({
					command: executable,
					arguments: [...arguments_],
					runId,
					env: {
						LC_ALL: "C",
						LANG: "C"
					},
					hostEnvironment: environment,
					...options.signal === undefined ? {} : { signal: options.signal }
				}, {
					timeoutMs: options.timeoutMs ?? 6e4,
					diagnosticBytes: NATIVE_COMMAND_OUTPUT_BUDGET_BYTES,
					acceptNonZeroExit: options.acceptNonZero === true
				}, launcher === undefined ? {} : { launcher });
				return ok(processCaptureFromSnapshot(snapshot));
			} catch (cause) {
				if (cause instanceof OwnedCommandFailure) {
					const capture = cause.snapshot === null ? null : failureCapture(processCaptureFromSnapshot(cause.snapshot), cause.snapshot.diagnosticTruncated === true);
					return err(new NativeCommandFailure(tool, cause.reason === "process" ? processFailureReason(capture) : cause.reason, capture?.exitCode ?? null, {
						cause,
						...cause.cancellation === undefined ? {} : { cancellation: cause.cancellation },
						...cause.cleanupOwner === undefined ? {} : { cleanupOwner: cause.cleanupOwner }
					}, capture, cause.cleanupFailure, cause.resources));
				}
				return err(new NativeCommandFailure(tool, cause instanceof DarwinProcessOwnershipInspectionError && cause.cancellation !== undefined ? "cancelled" : "io", null, { cause }));
			}
		};
		processFailureReason = (capture) => capture !== null && (capture.signal !== null || capture.exitCode !== null && capture.exitCode !== 0) ? "nonzero-exit" : "io";
		processCaptureFromSnapshot = (snapshot) => ({
			stdout: snapshot.stdout.text,
			stderr: snapshot.stderr.text,
			stdoutBytes: snapshot.stdout.bytes,
			stderrBytes: snapshot.stderr.bytes,
			exitCode: snapshot.exitCode ?? null,
			signal: snapshot.signal ?? null
		});
		hashFile = (path, signal) => new Promise((resolve, reject) => {
			const hash = createHash("sha256");
			const stream = createReadStream(path, signal === undefined ? undefined : { signal });
			stream.on("data", (chunk) => hash.update(chunk));
			stream.once("error", reject);
			stream.once("end", () => resolve(hash.digest("hex")));
		});
	})))();
}

//#endregion
//#region dist/native/parsers/lipo.js
var architectureSchema, LipoFieldRetentionError, parseLipoOutput, parseLipoOutputResult, parseLipoCapture, integer, CPU_TYPES, CPU_SUBTYPES, cpuTypeCode, cpuSubtypeCode, cpuSubtypeBase, capabilityBits, unsigned32, alignment;
function init_lipo() {
	return (init_lipo = __esmMin((() => {
		init_analysisErrorCore();
		init_result();
		init_CommandRunner();
		init_machoCpuIdentity();
		architectureSchema = z.object({
			name: z.string().min(1),
			hidden: z.boolean(),
			cpu_type: z.string().nullable(),
			cpu_subtype: z.string().nullable(),
			cpu_type_code: z.int().nonnegative().nullable(),
			cpu_subtype_code: z.int().nonnegative().nullable(),
			cpu_subtype_base: z.int().nonnegative().nullable(),
			capabilities: z.string().nullable(),
			file_offset: z.int().min(0).nullable(),
			size: z.int().min(0).nullable(),
			alignment: z.int().min(0).nullable()
		});
		LipoFieldRetentionError = class extends Error {
			requiredBytes;
			_tag = "LipoFieldRetentionError";
			constructor(requiredBytes) {
				super("lipo numeric field observations exceed the retained native output budget");
				this.requiredBytes = requiredBytes;
				this.name = this._tag;
			}
		};
		parseLipoOutput = (output, operandPath) => {
			if (operandPath !== undefined) {
				const header = `Fat header in: ${operandPath}`;
				if (output.startsWith(header)) {
					if (output.startsWith("\r\n", header.length)) output = output.slice(header.length + 2);
					else if (output.startsWith("\n", header.length)) output = output.slice(header.length + 1);
				}
			}
			const thinArchitecture = /(?:^|\r?\n)Non-fat file:[\s\S]* is architecture: ([^\s]+)\s*$/u.exec(output)?.[1];
			if (thinArchitecture !== undefined) return {
				format: "thin",
				declaredArchitectureCount: null,
				hiddenArchitectureCount: null,
				architectures: [{
					...architectureSchema.parse({
						name: thinArchitecture,
						hidden: false,
						cpu_type: null,
						cpu_subtype: null,
						cpu_type_code: null,
						cpu_subtype_code: null,
						cpu_subtype_base: null,
						capabilities: null,
						file_offset: null,
						size: null,
						alignment: null
					}),
					fields: {
						offset: { kind: "absent" },
						size: { kind: "absent" },
						align: { kind: "absent" }
					},
					limitations: []
				}]
			};
			const architectures = [];
			let declaredArchitectureCount = null;
			let hiddenArchitectureCount = null;
			let current;
			let observations = {};
			let retainedFieldBytes = 0;
			const admitFieldBytes = (bytes) => {
				retainedFieldBytes += bytes;
				if (retainedFieldBytes > 67108864) throw new LipoFieldRetentionError(retainedFieldBytes);
			};
			const flush = () => {
				if (current === undefined) return;
				const name = current.architecture ?? current["Non-fat file"];
				if (name !== undefined) {
					const observe = (key) => {
						const observed = observations[key];
						if (observed === undefined) return { kind: "absent" };
						const sourceLines = observed.map(({ sourceLine }) => sourceLine);
						const value = observed[0]?.value;
						return value === null || value === undefined || observed.some((candidate) => candidate.value !== value) ? {
							kind: "uninterpretable",
							sourceLines
						} : {
							kind: "parsed",
							sourceLines,
							value
						};
					};
					const fields = {
						offset: observe("offset"),
						size: observe("size"),
						align: observe("align")
					};
					const value = (field) => field.kind === "parsed" ? field.value : null;
					const limitations = Object.entries(fields).flatMap(([field, observation]) => {
						if (observation.kind !== "uninterpretable") return [];
						admitFieldBytes(name.length * 14 + 256);
						return [`lipo ${field} for ${name} could not be interpreted; ${observation.sourceLines.length === 1 ? "source line: " : "source lines:\n"}${observation.sourceLines.join("\n")}`];
					});
					architectures.push({
						...architectureSchema.parse({
							name: name.includes(" is architecture: ") ? name.split(" is architecture: ").at(-1) ?? name : name.replace(/ \(hidden\)$/u, ""),
							hidden: name.endsWith(" (hidden)"),
							cpu_type: current.cputype ?? null,
							cpu_subtype: current.cpusubtype ?? null,
							cpu_type_code: cpuTypeCode(current.cputype),
							cpu_subtype_code: cpuSubtypeCode(current.cpusubtype, current.capabilities),
							cpu_subtype_base: cpuSubtypeBase(current.cpusubtype),
							capabilities: current.capabilities ?? null,
							file_offset: value(fields.offset),
							size: value(fields.size),
							alignment: value(fields.align)
						}),
						fields,
						limitations
					});
				}
				current = undefined;
				observations = {};
			};
			for (const rawLine of output.split(/\r?\n/u)) {
				const line = rawLine.trim();
				const count = /^nfat_arch\s+(\d+)(?:\s+\(\+(\d+) hidden\))?$/u.exec(line);
				if (count?.[1] !== undefined) {
					declaredArchitectureCount = integer(count[1]);
					hiddenArchitectureCount = integer(count[2] ?? "0");
					continue;
				}
				if (line.startsWith("Non-fat file:")) {
					flush();
					current = { "Non-fat file": line };
					continue;
				}
				if (line.startsWith("architecture ")) {
					flush();
					current = { architecture: line.slice("architecture ".length).trim() };
					continue;
				}
				const numericField = /^\s*(offset|size|align)(?:\s+(.*))?$/u.exec(rawLine);
				if (numericField?.[1] === "offset" || numericField?.[1] === "size" || numericField?.[1] === "align") {
					current ??= {};
					const field = numericField[1];
					admitFieldBytes(rawLine.length * 18 + 128);
					const sourceValue = (numericField[2] ?? "").trim();
					const observed = {
						sourceLine: rawLine,
						value: field === "align" ? alignment(sourceValue) : integer(sourceValue)
					};
					(observations[field] ??= []).push(observed);
					continue;
				}
				const match = /^(cputype|cpusubtype|capabilities)\s+(.+)$/u.exec(line);
				if (match?.[1] !== undefined && match[2] !== undefined) {
					current ??= {};
					current[match[1]] = match[2].trim();
				}
			}
			flush();
			if (architectures.length === 0) throw new TypeError("lipo output contained no architectures");
			return {
				format: "fat",
				declaredArchitectureCount,
				hiddenArchitectureCount,
				architectures
			};
		};
		parseLipoOutputResult = (output, operandPath) => {
			try {
				return ok(parseLipoOutput(output, operandPath));
			} catch (cause) {
				if (!(cause instanceof TypeError) && !(cause instanceof z.ZodError) && !(cause instanceof LipoFieldRetentionError)) throw cause;
				return err(cause);
			}
		};
		parseLipoCapture = (capture, operation, operandPath) => {
			const parsed = parseLipoOutputResult(capture.stdout, operandPath);
			if (parsed.ok) return parsed;
			const capturedOutput = {
				stdout: capture.stdout,
				stderr: capture.stderr,
				truncated: false,
				stdout_bytes: capture.stdoutBytes,
				stderr_bytes: capture.stderrBytes,
				exit_code: capture.exitCode,
				signal: capture.signal
			};
			if (parsed.error instanceof LipoFieldRetentionError) return err(new AnalysisResourceConstraintError(operation, "memory", parsed.error.message, {
				maximum_retained_bytes: NATIVE_COMMAND_OUTPUT_BUDGET_BYTES,
				required_retained_bytes: parsed.error.requiredBytes
			}, {
				cause: parsed.error,
				retryable: false,
				capturedOutput
			}));
			return err(new AnalysisOutputError(operation, "lipo did not produce readable architecture records", {
				cause: parsed.error,
				capturedOutput
			}));
		};
		integer = (value) => {
			if (value === undefined || !/^\d+$/u.test(value)) return null;
			const parsed = Number.parseInt(value, 10);
			return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
		};
		CPU_TYPES = {
			CPU_TYPE_X86: 7,
			CPU_TYPE_X86_64: 16777223,
			CPU_TYPE_ARM: 12,
			CPU_TYPE_ARM64: 16777228,
			CPU_TYPE_ARM64_32: 33554444,
			CPU_TYPE_POWERPC: 18,
			CPU_TYPE_POWERPC64: 16777234
		};
		CPU_SUBTYPES = {
			CPU_SUBTYPE_X86_ALL: 3,
			CPU_SUBTYPE_X86_64_ALL: 3,
			CPU_SUBTYPE_X86_64_H: 8,
			CPU_SUBTYPE_ARM64_ALL: 0,
			CPU_SUBTYPE_ARM64_V8: 1,
			CPU_SUBTYPE_ARM64E: 2,
			CPU_SUBTYPE_ARM64_32_ALL: 0,
			CPU_SUBTYPE_ARM64_32_V8: 1,
			CPU_SUBTYPE_ARM_V7: 9,
			CPU_SUBTYPE_ARM_V7S: 11,
			CPU_SUBTYPE_ARM_V7K: 12,
			CPU_SUBTYPE_POWERPC_ALL: 0,
			CPU_SUBTYPE_POWERPC_970: 100
		};
		cpuTypeCode = (value) => {
			if (value === undefined) return null;
			const numeric = unsigned32(value);
			return numeric ?? CPU_TYPES[value] ?? null;
		};
		cpuSubtypeCode = (value, capabilities) => {
			if (value === undefined) return null;
			const numeric = unsigned32(value);
			if (numeric !== null) return numeric;
			const subtype = CPU_SUBTYPES[value];
			if (subtype === undefined) return null;
			if (value !== "CPU_SUBTYPE_ARM64E") {
				const bits = capabilityBits(capabilities);
				return bits === null ? null : (bits << 24 | subtype) >>> 0;
			}
			const version = /PTR_AUTH_VERSION\s+USERSPACE\s+(\d+)/u.exec(capabilities ?? "")?.[1];
			if (version === undefined) return null;
			const parsedVersion = Number(version);
			if (!Number.isInteger(parsedVersion) || parsedVersion < 0 || parsedVersion > 15) return null;
			return (2147483648 | parsedVersion << 24 | subtype) >>> 0;
		};
		cpuSubtypeBase = (value) => {
			if (value === undefined) return null;
			const subtype = unsigned32(value) ?? CPU_SUBTYPES[value];
			return subtype === undefined ? null : machoCpuSubtypeBase(subtype);
		};
		capabilityBits = (capabilities) => {
			if (capabilities === "CPU_SUBTYPE_LIB64") return 128;
			const bits = /^0x([\da-f]{1,2})$/iu.exec(capabilities ?? "")?.[1];
			return bits === undefined ? null : Number.parseInt(bits, 16);
		};
		unsigned32 = (value) => {
			if (!/^(?:\d+|0x[\da-f]+)$/iu.test(value)) return null;
			const parsed = Number(value);
			return Number.isInteger(parsed) && parsed >= 0 && parsed <= 4294967295 ? parsed >>> 0 : null;
		};
		alignment = (value) => {
			if (value === undefined) return null;
			const exponent = /^2\^(\d+)(?: \((\d+)\))?$/u.exec(value);
			const powerText = exponent?.[1];
			if (powerText !== undefined) {
				const power = Number.parseInt(powerText, 10);
				if (power > 52) return null;
				const alignment = 2 ** power;
				const reported = exponent?.[2];
				return reported === undefined || integer(reported) === alignment ? alignment : null;
			}
			return integer(value);
		};
	})))();
}

//#endregion
export { readMachoSegmentHeader as A, readMachoContainer as C, legacyMachoPlatform as D, init_machoPlatform as E, machoDependencyCommand as M, readMachoDylibCommandFacts as N, admitMachoSegmentMapping as O, init_MachoLoadCommandReader as S, readSliceCommandTable as T, hashStableRootArtifactHandle as _, NATIVE_COMMAND_OUTPUT_BUDGET_BYTES as a, releaseRootArtifact as b, XcrunCommandRunner as c, resolveXcrunTool as d, init_machoSectionHeader as f, hashStableRootArtifact as g, withArtifactTargetIdentity as h, parseLipoOutputResult as i, init_machoDylibCommand as j, init_machoSegmentHeader as k, failureCapture as l, init_withArtifactTargetIdentity as m, init_lipo as n, NATIVE_FAILURE_DIAGNOSTIC_BYTES as o, readMachoSectionHeader as p, parseLipoCapture as r, NativeCommandFailure as s, LipoFieldRetentionError as t, init_CommandRunner as u, init_hashStableRootArtifact as v, readMachoImage as w, frameLoadCommands as x, openRootArtifact as y };