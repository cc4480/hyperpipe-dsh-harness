import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { err, init_result, ok } from "./analysisErrorCore-9vg61-rw.js";
import { ArtifactReaderFailure, init_ArtifactReader } from "./ArtifactResourceScope-4VmB4j-R.js";
import { DEFAULT_ASAR_MAX_HEADER_BYTES, MAXIMUM_ASAR_MAX_HEADER_BYTES, init_analysisResourceLimits } from "./mcpDoctorOptions-DIEhUX4Q.js";
import { assertArtifactReadActive, init_ArtifactFileOperation } from "./ArtifactFileOperation-wVMaLUwa.js";
import { MAX_XML_PLIST_PROBE_BYTES, createXmlPlistSignatureProbe, init_appleArchiveFormat, init_dosMz, init_machoContainer, init_readFileHandleRange, observeMzWindowsHeader, readFatContainerHeader, readFatContainerTable, readFileHandleRange, readMachoHeaderPrefixFacts } from "./machoLoadCommands-D6Nqd4u1.js";
import { ASAR_HEADER_ADMISSION_SETTING, DEFAULT_ASAR_HEADER_ADMISSION, init_asarHeaderAdmission, parseAsarHeaderAdmission } from "./asarHeaderAdmission-BxlkPIbH.js";
import { createHash } from "node:crypto";

//#region dist/artifacts/StreamBytes.js
var streamChunkToBuffer;
function init_StreamBytes() {
	return (init_StreamBytes = __esmMin((() => {
		streamChunkToBuffer = (value) => {
			if (Buffer.isBuffer(value)) return value;
			if (value instanceof Uint8Array) return Buffer.from(value);
			if (typeof value === "string") return Buffer.from(value);
			throw new TypeError("Readable stream emitted a non-byte chunk");
		};
	})))();
}

//#endregion
//#region dist/artifacts/AsarHeader.js
var resolveAsarHeaderAdmission, MEBIBYTE, byteAllowance, asarHeaderAdmissionRecovery, asarHeaderAdmissionFailure, asarHeaderProbeBytes, parseAsarHeaderExtents, AsarHeaderSignatureProbeImpl, isJsonWhitespace, admitAsarHeader, createAsarHeaderSignatureProbe, readAsarHeader;
function init_AsarHeader() {
	return (init_AsarHeader = __esmMin((() => {
		init_readFileHandleRange();
		init_ArtifactFileOperation();
		init_ArtifactReader();
		init_result();
		init_asarHeaderAdmission();
		init_analysisResourceLimits();
		resolveAsarHeaderAdmission = (environment) => {
			const parsed = parseAsarHeaderAdmission(environment[ASAR_HEADER_ADMISSION_SETTING]);
			if (!parsed.ok) throw parsed.error;
			return parsed.value;
		};
		MEBIBYTE = 1024 * 1024;
		byteAllowance = (bytes) => {
			const mebibytes = bytes / MEBIBYTE;
			return Number.isInteger(mebibytes) ? `${String(mebibytes)} MiB / ${String(bytes)} bytes` : `${String(bytes)} bytes`;
		};
		asarHeaderAdmissionRecovery = (admission) => [
			`ASAR header/index admission is limited to ${byteAllowance(admission.maximumBytes)}${admission.source === "setting" ? ` by ${ASAR_HEADER_ADMISSION_SETTING}` : ""}.`,
			`On MCP, call update_analysis_settings with setting asar.max_header_bytes, action set, and a value in bytes up to ${byteAllowance(MAXIMUM_ASAR_MAX_HEADER_BYTES)} (default ${byteAllowance(DEFAULT_ASAR_MAX_HEADER_BYTES)}), then retry the original request. It applies to the next operation without restarting REA. For CLI or future REA processes, set ${ASAR_HEADER_ADMISSION_SETTING} in the launch environment.`,
			"Selecting fewer sources or narrowing an internal path does not bypass header admission, because the archive index is read before any member can be selected.",
			"Raising max_heap_mb or available host memory does not raise it.",
			"Alternatively, analyze an extracted application directory, which does not admit an ASAR header.",
			"Repeating the unchanged request fails the same way."
		].join(" ");
		asarHeaderAdmissionFailure = (admission, requiredBytes) => new ArtifactReaderFailure("limit", asarHeaderAdmissionRecovery(admission), { admission: {
			kind: "asar-header",
			...admission,
			...requiredBytes === undefined ? {} : { requiredBytes }
		} });
		asarHeaderProbeBytes = (admission) => admission.maximumBytes + 8;
		parseAsarHeaderExtents = (prefix, archiveBytes) => {
			if (prefix.byteLength < 16) return err(new ArtifactReaderFailure("format", "Truncated ASAR Pickle extent prefix"));
			const bytes = Buffer.from(prefix.buffer, prefix.byteOffset, 16);
			const headerBytes = bytes.readUInt32LE(4);
			const payloadBytes = bytes.readUInt32LE(8);
			const jsonBytes = bytes.readUInt32LE(12);
			if (bytes.readUInt32LE(0) !== 4 || headerBytes < 8 || payloadBytes !== headerBytes - 4 || jsonBytes > payloadBytes - 4) return err(new ArtifactReaderFailure("format", "ASAR header has invalid Pickle extents"));
			if (archiveBytes !== undefined && (!Number.isSafeInteger(archiveBytes) || archiveBytes < 8 || headerBytes > archiveBytes - 8)) return err(new ArtifactReaderFailure("format", "ASAR header leaves its observed container"));
			return ok({
				headerBytes,
				jsonBytes
			});
		};
		AsarHeaderSignatureProbeImpl = class {
			admission;
			limit;
			#fixed = Buffer.alloc(16);
			#fixedBytes = 0;
			#scannedJsonBytes = 0;
			#extents;
			#stop = { state: "pending" };
			constructor(admission) {
				this.admission = admission;
				this.limit = asarHeaderProbeBytes(admission);
			}
			get observation() {
				return this.#observation();
			}
			/** Consume sequential archive bytes without retaining JSON or member data. */
			write(input) {
				if (this.#stop.state === "finalized") return this.#stop.observation;
				const bytes = Buffer.from(input.buffer, input.byteOffset, input.byteLength);
				let offset = 0;
				while (offset < bytes.length && !this.#isTerminal()) {
					if (this.#fixedBytes < this.#fixed.length) {
						const count = Math.min(this.#fixed.length - this.#fixedBytes, bytes.length - offset);
						bytes.copy(this.#fixed, this.#fixedBytes, offset, offset + count);
						this.#fixedBytes += count;
						offset += count;
						if (this.#fixedBytes === this.#fixed.length) this.#parseFixed();
						continue;
					}
					const extents = this.#extents;
					if (extents === undefined || this.#stop.state === "matched") break;
					const jsonRemaining = extents.jsonBytes - this.#scannedJsonBytes;
					if (jsonRemaining <= 0) {
						this.#stop = {
							state: "rejected",
							reason: "json-not-object"
						};
						break;
					}
					const archiveBytesScanned = 16 + this.#scannedJsonBytes;
					if (archiveBytesScanned >= this.limit) {
						this.#stop = { state: "limit" };
						break;
					}
					const count = Math.min(bytes.length - offset, jsonRemaining, this.limit - archiveBytesScanned);
					for (let index = 0; index < count; index += 1) {
						const value = bytes[offset + index];
						if (!isJsonWhitespace(value)) {
							if (value === 123) this.#stop = {
								state: "matched",
								signatureOffset: 16 + this.#scannedJsonBytes,
								extents
							};
							else this.#stop = {
								state: "rejected",
								reason: "json-not-object"
							};
							break;
						}
						this.#scannedJsonBytes += 1;
					}
					offset += count;
					if (this.#stop.state !== "pending") break;
					if (this.#scannedJsonBytes >= extents.jsonBytes) {
						this.#stop = {
							state: "rejected",
							reason: "json-not-object"
						};
						break;
					}
					if (16 + this.#scannedJsonBytes >= this.limit) this.#stop = { state: "limit" };
				}
				return this.#observation();
			}
			/** Finalize against the actual byte count; a signature alone is not validity. */
			finish(archiveBytes) {
				if (this.#stop.state === "finalized") return this.#stop.observation;
				if (this.#fixedBytes < this.#fixed.length) {
					this.#stop = {
						state: "rejected",
						reason: "invalid-pickle-extents"
					};
				} else if (this.#extents !== undefined) {
					if (!Number.isSafeInteger(archiveBytes) || archiveBytes < 8 || this.#extents.headerBytes > archiveBytes - 8) {
						this.#stop = {
							state: "rejected",
							reason: "archive-too-short"
						};
					} else if (this.#extents.headerBytes > this.admission.maximumBytes && this.#stop.state === "matched") {
						this.#stop = { state: "limit" };
					}
				}
				const observation = this.#observation(archiveBytes);
				this.#stop = {
					state: "finalized",
					observation
				};
				return observation;
			}
			#parseFixed() {
				const result = parseAsarHeaderExtents(this.#fixed);
				if (!result.ok) {
					this.#stop = {
						state: "rejected",
						reason: "invalid-pickle-extents"
					};
					return;
				}
				this.#extents = result.value;
				if (this.#extents.jsonBytes === 0) this.#stop = {
					state: "rejected",
					reason: "json-not-object"
				};
			}
			#isTerminal() {
				return this.#stop.state !== "pending";
			}
			#observation(archiveBytes) {
				if (this.#stop.state === "finalized") return this.#stop.observation;
				const extents = this.#extents === undefined ? undefined : archiveBytes === undefined ? this.#extents : {
					archiveBytes,
					...this.#extents
				};
				switch (this.#stop.state) {
					case "rejected": return {
						state: "rejected",
						reason: this.#stop.reason,
						...extents === undefined ? {} : { extents },
						scannedJsonBytes: this.#scannedJsonBytes
					};
					case "limit": return {
						state: "limit",
						...extents === undefined ? {} : { extents },
						scannedJsonBytes: this.#scannedJsonBytes,
						limitBytes: this.limit,
						admission: this.admission
					};
					case "matched": return {
						state: "matched",
						extents: archiveBytes === undefined ? this.#stop.extents : {
							archiveBytes,
							...this.#stop.extents
						},
						signatureOffset: this.#stop.signatureOffset,
						scannedJsonBytes: this.#scannedJsonBytes
					};
					case "pending":
						if (archiveBytes !== undefined && this.#extents !== undefined) {
							const finalizedExtents = {
								archiveBytes,
								...this.#extents
							};
							if (this.#scannedJsonBytes >= this.#extents.jsonBytes) return {
								state: "rejected",
								reason: "json-not-object",
								extents: finalizedExtents,
								scannedJsonBytes: this.#scannedJsonBytes
							};
							return {
								state: "limit",
								extents: finalizedExtents,
								scannedJsonBytes: this.#scannedJsonBytes,
								limitBytes: this.limit,
								admission: this.admission
							};
						}
						return {
							state: "pending",
							...extents === undefined ? {} : { extents },
							scannedJsonBytes: this.#scannedJsonBytes
						};
				}
			}
		};
		isJsonWhitespace = (value) => value === 32 || value === 9 || value === 10 || value === 13;
		admitAsarHeader = async (handle, signal, admission = DEFAULT_ASAR_HEADER_ADMISSION) => {
			assertArtifactReadActive(signal);
			const observed = await handle.stat();
			assertArtifactReadActive(signal);
			if (!observed.isFile()) throw new ArtifactReaderFailure("format", "ASAR container is not a regular file");
			const prefix = await readFileHandleRange(handle, 0, 16, () => assertArtifactReadActive(signal));
			assertArtifactReadActive(signal);
			if (prefix.length !== 16) throw new ArtifactReaderFailure("format", "Truncated ASAR size pickle");
			const parsed = parseAsarHeaderExtents(prefix, observed.size);
			if (!parsed.ok) throw parsed.error;
			if (parsed.value.headerBytes > admission.maximumBytes) throw asarHeaderAdmissionFailure(admission, parsed.value.headerBytes);
			return {
				archiveBytes: observed.size,
				...parsed.value
			};
		};
		createAsarHeaderSignatureProbe = (admission = DEFAULT_ASAR_HEADER_ADMISSION) => new AsarHeaderSignatureProbeImpl(admission);
		readAsarHeader = async (handle, extents, signal) => {
			const bytes = await readFileHandleRange(handle, 16, extents.jsonBytes, () => assertArtifactReadActive(signal));
			assertArtifactReadActive(signal);
			if (bytes.length !== extents.jsonBytes) throw new ArtifactReaderFailure("format", "Truncated ASAR JSON header");
			let json;
			try {
				json = new TextDecoder("utf-8", {
					fatal: true,
					ignoreBOM: true
				}).decode(bytes);
			} catch (cause) {
				throw new ArtifactReaderFailure("format", "ASAR JSON header is not valid UTF-8", { cause });
			}
			return JSON.parse(json);
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactClassificationProbe.js
var ARTIFACT_CLASSIFICATION_PREFIX_BYTES, observeFatSliceHeaders, finishClassificationEvidence, createArtifactClassificationProbe;
function init_ArtifactClassificationProbe() {
	return (init_ArtifactClassificationProbe = __esmMin((() => {
		init_AsarHeader();
		init_appleArchiveFormat();
		init_machoContainer();
		init_dosMz();
		ARTIFACT_CLASSIFICATION_PREFIX_BYTES = 8192;
		observeFatSliceHeaders = (input) => {
			const { table, observedHeaders, partialHeaders, streamOffset, bytes } = input;
			if (table?.state !== "parsed") return;
			for (const slice of table.slices) {
				if (observedHeaders.has(slice.offset) && !partialHeaders.has(slice.offset)) continue;
				const headerLength = Math.min(12, slice.size);
				const headerEnd = slice.offset + headerLength;
				if (!Number.isSafeInteger(headerEnd)) continue;
				const start = Math.max(slice.offset, streamOffset);
				const end = Math.min(headerEnd, streamOffset + bytes.length);
				if (start >= end) continue;
				let pending = partialHeaders.get(slice.offset);
				if (pending === undefined) {
					pending = {
						bytes: Buffer.alloc(12),
						count: 0
					};
					partialHeaders.set(slice.offset, pending);
				}
				Buffer.from(bytes.subarray(start - streamOffset, end - streamOffset)).copy(pending.bytes, start - slice.offset);
				pending.count += end - start;
				observedHeaders.set(slice.offset, readMachoHeaderPrefixFacts(pending.bytes.subarray(0, Math.min(pending.count, headerLength))));
				if (pending.count === headerLength) {
					partialHeaders.delete(slice.offset);
				}
			}
		};
		finishClassificationEvidence = (prefix, archiveBytes, finishAsar, sliceHeadersByOffset, mzWindowsHeaderSignature) => {
			const finalHeader = readFatContainerHeader(prefix, archiveBytes);
			if (finalHeader.state === "parsed") {
				for (let index = 0; index < finalHeader.slices.length; index += 1) {
					const slice = finalHeader.slices[index];
					if (slice === undefined || sliceHeadersByOffset.has(slice.offset)) continue;
					const available = Math.max(0, Math.min(slice.size, prefix.length - slice.offset));
					if (available === 0) continue;
					sliceHeadersByOffset.set(slice.offset, readMachoHeaderPrefixFacts(prefix.subarray(slice.offset, slice.offset + available)));
				}
			}
			const fatSliceHeaders = finalHeader.state === "parsed" ? {
				header: finalHeader,
				sliceHeadersByOffset
			} : undefined;
			return {
				prefix,
				asarHeader: finishAsar(archiveBytes),
				...fatSliceHeaders === undefined ? {} : { fatSliceHeaders },
				...mzWindowsHeaderSignature === undefined ? {} : { mzWindowsHeaderSignature }
			};
		};
		createArtifactClassificationProbe = (asarHeaderAdmission) => {
			const xml = createXmlPlistSignatureProbe();
			const asar = createAsarHeaderSignatureProbe(asarHeaderAdmission);
			const blocks = [];
			let retainedBytes = 0;
			let observedBytes = 0;
			let fatTable;
			const fatSliceHeadersByOffset = new Map();
			const partialFatHeaders = new Map();
			let mzWindowsHeaderSignature;
			let mzWindowsHeaderOffset;
			let mzHeaderChecked = false;
			const observeSignatureWindow = (offset, sourceOffset, sourceBytes) => {
				if (!Number.isSafeInteger(offset) || offset < 0) return;
				const start = Math.max(offset, sourceOffset);
				const end = Math.min(offset + 4, sourceOffset + sourceBytes.length);
				if (start >= end) return;
				const window = Buffer.alloc(4);
				const previous = mzWindowsHeaderSignature?.offset === offset ? mzWindowsHeaderSignature.bytes : undefined;
				previous?.copy(window);
				let observedLength = previous?.length ?? 0;
				if (start < end && start <= offset + observedLength) {
					Buffer.from(sourceBytes.subarray(start - sourceOffset, end - sourceOffset)).copy(window, start - offset);
					observedLength = Math.max(observedLength, end - offset);
				}
				if (observedLength === 0) return;
				mzWindowsHeaderSignature = {
					offset,
					bytes: window.subarray(0, observedLength)
				};
			};
			const retain = (bytes) => {
				let offset = 0;
				while (offset < bytes.length) {
					const blockOffset = retainedBytes % ARTIFACT_CLASSIFICATION_PREFIX_BYTES;
					if (blockOffset === 0) blocks.push(Buffer.allocUnsafe(ARTIFACT_CLASSIFICATION_PREFIX_BYTES));
					const count = Math.min(ARTIFACT_CLASSIFICATION_PREFIX_BYTES - blockOffset, bytes.length - offset);
					blocks[blocks.length - 1].set(bytes.subarray(offset, offset + count), blockOffset);
					retainedBytes += count;
					offset += count;
				}
			};
			const retainedPrefix = () => {
				const prefix = Buffer.allocUnsafe(retainedBytes);
				let copied = 0;
				for (const block of blocks) {
					const count = Math.min(block.length, retainedBytes - copied);
					prefix.set(block.subarray(0, count), copied);
					copied += count;
				}
				return prefix;
			};
			return {
				get length() {
					return observedBytes;
				},
				get limit() {
					if (observedBytes < 8192) return ARTIFACT_CLASSIFICATION_PREFIX_BYTES;
					return Math.max(ARTIFACT_CLASSIFICATION_PREFIX_BYTES, xml.state === "pending" ? MAX_XML_PLIST_PROBE_BYTES : 0, asar.observation.state === "pending" ? asar.limit : 0);
				},
				write(bytes) {
					const streamOffset = observedBytes;
					asar.write(bytes);
					let offset = 0;
					while (offset < bytes.length) {
						const limit = retainedBytes < 8192 ? ARTIFACT_CLASSIFICATION_PREFIX_BYTES : xml.state === "pending" ? MAX_XML_PLIST_PROBE_BYTES : retainedBytes;
						if (retainedBytes >= limit) break;
						const selected = bytes.subarray(offset, offset + Math.min(limit - retainedBytes, bytes.length - offset));
						retain(selected);
						xml.write(selected);
						offset += selected.length;
					}
					if ((fatTable === undefined || fatTable.state === "needs-data") && retainedBytes >= 8) fatTable = readFatContainerTable(retainedPrefix());
					observeFatSliceHeaders({
						table: fatTable,
						observedHeaders: fatSliceHeadersByOffset,
						partialHeaders: partialFatHeaders,
						streamOffset,
						bytes
					});
					if (!mzHeaderChecked && retainedBytes >= 64) {
						mzHeaderChecked = true;
						const prefix = retainedPrefix();
						if (prefix[0] === 77 && prefix[1] === 90) {
							const windowsHeader = observeMzWindowsHeader(prefix, Number.MAX_SAFE_INTEGER);
							if (windowsHeader.state === "signature-needed") {
								mzWindowsHeaderOffset = windowsHeader.offset;
								if (windowsHeader.offset < prefix.length) {
									const inline = prefix.subarray(windowsHeader.offset, Math.min(windowsHeader.offset + 4, prefix.length));
									mzWindowsHeaderSignature = {
										offset: windowsHeader.offset,
										bytes: inline
									};
								}
							}
						}
					}
					if (mzWindowsHeaderOffset !== undefined) observeSignatureWindow(mzWindowsHeaderOffset, streamOffset, bytes);
					observedBytes += bytes.length;
				},
				finish(archiveBytes) {
					return finishClassificationEvidence(retainedPrefix(), archiveBytes, (bytes) => asar.finish(bytes), fatSliceHeadersByOffset, mzWindowsHeaderSignature);
				}
			};
		};
	})))();
}

//#endregion
//#region dist/artifacts/ArtifactHash.js
var abortIfNeeded, hashReadable, hashReadableToCompletion;
function init_ArtifactHash() {
	return (init_ArtifactHash = __esmMin((() => {
		init_ArtifactReader();
		init_StreamBytes();
		init_ArtifactClassificationProbe();
		abortIfNeeded = (signal) => {
			if (signal?.aborted === true) throw new ArtifactReaderFailure("cancelled", "Artifact inventory cancelled", { cause: signal.reason });
		};
		hashReadable = async (stream, signal, integrityAlgorithm, asarHeaderAdmission) => {
			const completed = await hashReadableToCompletion(stream, signal, integrityAlgorithm, asarHeaderAdmission);
			abortIfNeeded(signal);
			return completed;
		};
		hashReadableToCompletion = async (stream, signal, integrityAlgorithm, asarHeaderAdmission) => {
			const hash = createHash("sha256");
			const md5 = integrityAlgorithm === "md5" ? createHash("md5") : undefined;
			const probe = createArtifactClassificationProbe(asarHeaderAdmission);
			let bytes = 0;
			for await (const raw of stream) {
				abortIfNeeded(signal);
				const chunk = streamChunkToBuffer(raw);
				bytes += chunk.length;
				hash.update(chunk);
				md5?.update(chunk);
				probe.write(chunk);
			}
			return {
				sha256: hash.digest("hex"),
				...md5 === undefined ? {} : { md5: md5.digest("hex") },
				bytes,
				...probe.finish(bytes)
			};
		};
	})))();
}

//#endregion
export { ARTIFACT_CLASSIFICATION_PREFIX_BYTES, abortIfNeeded, admitAsarHeader, asarHeaderAdmissionFailure, createArtifactClassificationProbe, hashReadable, hashReadableToCompletion, init_ArtifactClassificationProbe, init_ArtifactHash, init_AsarHeader, init_StreamBytes, readAsarHeader, resolveAsarHeaderAdmission, streamChunkToBuffer };