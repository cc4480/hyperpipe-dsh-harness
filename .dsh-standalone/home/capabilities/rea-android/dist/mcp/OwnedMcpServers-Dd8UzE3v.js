import { t as __esmMin } from "./rolldown-runtime-BjeaiXFo.js";
import { Ai as init_callerPath, Ar as artifactPrimaryCleanupLeases, Gr as init_urlComponents, Hr as execFileOutput, Kr as urlDeclaresQueryOrFragment, Mr as init_ArtifactReader, Or as ArtifactReaderFailure, Un as ArtifactResourceScope, Wn as init_ArtifactResourceScope, Wr as init_ExecFileOutput, Xn as jsonObjectSchema, Yn as init_jsonValue, Yr as safeParseUtf8Json, _n as init_ProviderDeadline, an as ArtifactFileCleanupFailure, ci as init_providerStartupTimeout, cr as RegularFileCancelled, dn as bindArtifactFileCleanup, dr as regularFileCancellation, fn as init_ArtifactFileOperation, ki as appendCallerPath, li as providerStartupTimeoutSchema, lr as RegularFileCleanupFailure, qr as init_safeJson, rn as init_hopperErrors, tn as HopperStartError, ur as init_OwnedRegularFile, vn as waitForAbortableDelay, vt as init_analysisErrorProjection, yt as projectAnalysisError, zr as ExecFileOutputCancelledError } from "./toolEffects-BQQhB5WK.js";
import { A as init_RegularFileRead, F as OwnedLeaseCleanupFailure, I as acquireOwnedLease, L as init_OwnedLease, N as withRegularFile, Q as DEFAULT_REGEX_MATCHING_DEADLINE, R as init_environment, Y as init_regexWorkerHeapRequest, at as init_bridgeMaxRequestBytes, et as init_regexMatchingDeadline, q as DEFAULT_REGEX_WORKER_HEAP_REQUEST, rt as DEFAULT_BRIDGE_MAX_REQUEST, z as parseEnvironment } from "./logger-Buh-bIyI.js";
import { a as init_analysisErrorBase, i as AnalysisError, n as init_result, r as ok, t as err } from "./result-BBv4F-rp.js";
import { i as init_configurationErrors, n as ConfigurationError } from "./configurationErrors-DXsmZU1F.js";
import { d as init_BoundedFileBytes, f as readBoundedFileBytes, h as init_StableFileHash, m as hashStableFile, n as init_PrivateRuntimeRoot, p as StableFileHashFailure, t as PrivateRuntimeRoot } from "./PrivateRuntimeRoot-MIR70-DK.js";
import { n as StreamableHttpListenError, r as init_streamableHttpListenError } from "./streamableHttpListenError-CBwQgffD.js";
import { isAbsolute, join, posix } from "node:path";
import { accessSync, constants, readdirSync, statSync } from "node:fs";
import { z } from "zod";
import { tmpdir, userInfo } from "node:os";
import { access, copyFile, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";

//#region dist/config/homeDirectory.js
var firstNonempty, homeDirectoryFromEnvironment;
function init_homeDirectory() {
	return (init_homeDirectory = __esmMin((() => {
		firstNonempty = (...values) => values.find((value) => value !== undefined && value.length > 0);
		homeDirectoryFromEnvironment = (environment, platform) => {
			const windowsDriveHome = environment.HOMEDRIVE !== undefined && environment.HOMEDRIVE.length > 0 && environment.HOMEPATH !== undefined && environment.HOMEPATH.length > 0 ? `${environment.HOMEDRIVE}${environment.HOMEPATH}` : undefined;
			const selected = platform === "win32" ? firstNonempty(environment.USERPROFILE, windowsDriveHome, environment.HOME) : firstNonempty(environment.HOME, environment.USERPROFILE);
			return selected ?? userInfo().homedir;
		};
	})))();
}

//#endregion
//#region dist/process/BoundedOutputExcerpt.js
var BoundedOutputExcerpt;
function init_BoundedOutputExcerpt() {
	return (init_BoundedOutputExcerpt = __esmMin((() => {
		BoundedOutputExcerpt = class {
			limit;
			#head = Buffer.alloc(0);
			#tail = Buffer.alloc(0);
			#total = 0;
			#headLimit;
			#tailLimit;
			constructor(limit) {
				this.limit = limit;
				this.#headLimit = Math.ceil(limit / 2);
				this.#tailLimit = limit - this.#headLimit;
			}
			append(chunk) {
				this.#total += chunk.byteLength;
				const headCount = Math.min(chunk.byteLength, this.#headLimit - this.#head.byteLength);
				if (headCount > 0) this.#head = Buffer.concat([this.#head, chunk.subarray(0, headCount)]);
				const rest = chunk.subarray(headCount);
				if (rest.byteLength > 0 && this.#tailLimit > 0) {
					const retained = rest.subarray(-this.#tailLimit);
					this.#tail = Buffer.concat([this.#tail.subarray(Math.max(0, this.#tail.byteLength + retained.byteLength - this.#tailLimit)), retained]);
				}
			}
			get truncated() {
				return this.#total > this.limit;
			}
			get text() {
				return this.truncated ? `${this.#head.toString("utf8")} … [output omitted] … ${this.#tail.toString("utf8")}` : Buffer.concat([this.#head, this.#tail]).toString("utf8");
			}
		};
	})))();
}

//#endregion
//#region dist/process/ExecFileBoundedOutput.js
var execFileBoundedOutput;
function init_ExecFileBoundedOutput() {
	return (init_ExecFileBoundedOutput = __esmMin((() => {
		init_BoundedOutputExcerpt();
		execFileBoundedOutput = (executable, args, options) => new Promise((resolve) => {
			const child = spawn(executable, [...args], {
				env: options.env,
				stdio: [
					"ignore",
					"pipe",
					"pipe"
				]
			});
			const stdout = new BoundedOutputExcerpt(options.limit);
			const stderr = new BoundedOutputExcerpt(options.limit);
			child.stdout.on("data", (chunk) => stdout.append(chunk));
			child.stderr.on("data", (chunk) => stderr.append(chunk));
			let spawnError;
			child.on("error", (error) => {
				spawnError = error;
			});
			child.on("close", (code, signal) => {
				resolve({
					exitCode: spawnError?.code ?? code ?? signal,
					stdout: stdout.text,
					stderr: stderr.text,
					outputTruncated: stdout.truncated || stderr.truncated
				});
			});
		});
	})))();
}

//#endregion
//#region dist/application/HopperDownload.js
var HOPPER_DOWNLOAD_BYTES, downloadHopperPackage, FETCH_REDIRECT_LIMIT, REDIRECT_STATUSES, fetchHopperResponse;
function init_HopperDownload() {
	return (init_HopperDownload = __esmMin((() => {
		HOPPER_DOWNLOAD_BYTES = 1e8;
		downloadHopperPackage = async (url, options = {}) => {
			const timeoutMs = options.timeoutMs ?? 12e4;
			if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 12e4) throw new RangeError("Invalid Hopper response time budget");
			const deadline = AbortSignal.timeout(timeoutMs);
			const maxBytes = options.maxBytes ?? 1e8;
			if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 1e8) throw new RangeError("Invalid Hopper response byte budget");
			const response = await fetchHopperResponse(url, options.signal === undefined ? deadline : AbortSignal.any([options.signal, deadline]));
			const refused = {
				ok: false,
				bytes: new Uint8Array()
			};
			if (response === undefined) return refused;
			if (!response.ok) {
				await response.body?.cancel();
				return Number.isInteger(response.status) && response.status >= 300 && response.status <= 599 ? {
					...refused,
					httpStatus: response.status
				} : refused;
			}
			if (Number(response.headers.get("content-length")) > maxBytes) {
				await response.body?.cancel();
				return refused;
			}
			if (response.body === null) return {
				ok: true,
				bytes: new Uint8Array()
			};
			const reader = response.body.getReader();
			const chunks = [];
			let bytes = 0;
			try {
				while (true) {
					const chunk = await reader.read();
					if (chunk.done) return {
						ok: true,
						bytes: Buffer.concat(chunks, bytes)
					};
					if (chunk.value.byteLength > maxBytes - bytes) {
						await reader.cancel();
						return refused;
					}
					chunks.push(chunk.value);
					bytes += chunk.value.byteLength;
				}
			} finally {
				reader.releaseLock();
			}
		};
		FETCH_REDIRECT_LIMIT = 20;
		REDIRECT_STATUSES = new Set([
			301,
			302,
			303,
			307,
			308
		]);
		fetchHopperResponse = async (url, signal) => {
			let selected;
			try {
				selected = new URL(url);
			} catch {
				return undefined;
			}
			let requested = url;
			for (let redirects = 0;; redirects++) {
				if (selected.protocol !== "https:") return undefined;
				const response = await fetch(requested, {
					redirect: "manual",
					headers: {
						accept: "application/json",
						"user-agent": "rea-installer"
					},
					signal
				});
				if (!REDIRECT_STATUSES.has(response.status)) return response;
				const location = response.headers.get("location");
				await response.body?.cancel();
				if (location === null || redirects === FETCH_REDIRECT_LIMIT) return undefined;
				let next;
				try {
					next = new URL(location, selected);
				} catch {
					return undefined;
				}
				if (!location.includes("#")) next.hash = selected.hash;
				selected = next;
				requested = next.href;
			}
		};
	})))();
}

//#endregion
//#region dist/application/LinuxHopperPython.js
var libraryPath, runtimeSchema, LinuxHopperPythonError, query, runtimeCommand, isAborted$1, inspectLinuxHopperPythonRuntime, linuxHopperPythonUnavailable;
function init_LinuxHopperPython() {
	return (init_LinuxHopperPython = __esmMin((() => {
		init_result();
		init_ExecFileOutput();
		libraryPath = z.string().refine((value) => posix.isAbsolute(value) && !value.includes("\0"));
		runtimeSchema = z.object({
			version: z.tuple([z.literal(3), z.number().int().nonnegative()]),
			library: z.discriminatedUnion("status", [
				z.object({
					status: z.literal("loadable"),
					path: libraryPath
				}),
				z.object({
					status: z.literal("unavailable"),
					path: libraryPath,
					reason: z.string().min(1)
				}),
				z.object({
					status: z.literal("unknown"),
					reason: z.string().min(1)
				})
			])
		});
		LinuxHopperPythonError = class extends Error {
			reason;
			_tag = "LinuxHopperPythonError";
			constructor(reason, message, cause) {
				super(message, { cause });
				this.reason = reason;
			}
		};
		query = `import ctypes, json, os, sys, sysconfig
directory = sysconfig.get_config_var("LIBDIR")
name = sysconfig.get_config_var("INSTSONAME")
if not isinstance(directory, str) or not os.path.isabs(directory) or not isinstance(name, str) or not name:
    library = {"status": "unknown", "reason": "Python did not report an absolute shared-library location"}
else:
    path = os.path.join(directory, name)
    try:
        ctypes.CDLL(path)
        library = {"status": "loadable", "path": path}
    except OSError as error:
        library = {"status": "unavailable", "path": path, "reason": str(error)}
print(json.dumps({"version": list(sys.version_info[:2]), "library": library}))
`;
		runtimeCommand = {
			executable: "/usr/bin/python3",
			args: [
				"-I",
				"-S",
				"-B",
				"-c",
				query
			]
		};
		isAborted$1 = (signal) => signal?.aborted === true;
		inspectLinuxHopperPythonRuntime = async (environment, signal, execute = execFileOutput) => {
			const cancelled = (reason) => err(new LinuxHopperPythonError("cancelled", "Python runtime inspection was cancelled.", reason));
			if (isAborted$1(signal)) return cancelled(signal?.reason);
			let output;
			try {
				const result = await execute(runtimeCommand.executable, runtimeCommand.args, {
					env: environment,
					signal,
					stopSignal: "SIGTERM",
					timeout: 1e4,
					maxBuffer: 64 * 1024
				});
				output = result.stdout;
			} catch (cause) {
				if (cause instanceof ExecFileOutputCancelledError) return cancelled(cause.cause);
				return err(new LinuxHopperPythonError("query_failed", "Could not inspect the shared runtime of /usr/bin/python3.", cause));
			}
			if (isAborted$1(signal)) return cancelled(signal?.reason);
			let value;
			try {
				value = JSON.parse(output);
			} catch (cause) {
				return err(new LinuxHopperPythonError("invalid_response", "System Python returned an invalid shared-runtime description.", cause));
			}
			const parsed = runtimeSchema.safeParse(value);
			if (!parsed.success) return err(new LinuxHopperPythonError("invalid_response", "System Python returned an invalid shared-runtime description.", parsed.error));
			return ok({
				...parsed.data,
				interpreter: runtimeCommand.executable
			});
		};
		linuxHopperPythonUnavailable = (library) => new LinuxHopperPythonError(library.status === "unknown" ? "configuration_unknown" : "runtime_unavailable", library.status === "unavailable" ? "The system Python shared runtime cannot load " + library.path + ": " + library.reason : "System Python did not identify its shared runtime: " + library.reason);
	})))();
}

//#endregion
//#region dist/application/HopperReleaseFeed.js
var HOPPER_RELEASES_URL, HOPPER_PUBLIC_KEY_URL, HOPPER_DOWNLOAD_PREFIX, parseHopperReleaseJson, hopperArchiveIntegrityMatches, archiveReleaseSchema, selectedPlatformsSchema, isPublicHopperDownload, parseMacHopperReleases, HOPPER_LINUX_PRIMARY_FINGERPRINT, platforms, suffixes, HopperReleaseError, sha256, releaseSchema, parseLinuxHopperRelease, parseLinuxHopperReleases;
function init_HopperReleaseFeed() {
	return (init_HopperReleaseFeed = __esmMin((() => {
		init_jsonValue();
		init_safeJson();
		init_result();
		init_HopperDownload();
		init_urlComponents();
		HOPPER_RELEASES_URL = "https://www.hopperapp.com/include/files-api.php?request=releases&public=true";
		HOPPER_PUBLIC_KEY_URL = "https://www.hopperapp.com/hopper-public-key.asc";
		HOPPER_DOWNLOAD_PREFIX = "https://www.hopperapp.com:443/downloader/public/";
		parseHopperReleaseJson = (bytes) => safeParseUtf8Json(bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191 ? bytes.subarray(3) : bytes);
		hopperArchiveIntegrityMatches = (bytes, release) => bytes.byteLength === Number(release.file_length) && bytes.byteLength <= 1e8 && createHash("sha1").update(bytes).digest("hex") === release.file_hash;
		archiveReleaseSchema = z.object({
			filename: z.string().url(),
			file_length: z.string().regex(/^\d+$/u),
			file_hash: z.string().regex(/^[a-f0-9]{40}$/u)
		});
		selectedPlatformsSchema = z.object({
			"OS X": z.unknown().optional(),
			"Ubuntu / Mint": z.unknown().optional(),
			Fedora: z.unknown().optional(),
			Arch: z.unknown().optional()
		});
		isPublicHopperDownload = (url) => url.origin === "https://www.hopperapp.com" && url.username === "" && url.password === "" && !urlDeclaresQueryOrFragment(url) && url.pathname.startsWith("/downloader/public/");
		parseMacHopperReleases = (raw) => {
			const root = selectedPlatformsSchema.safeParse(raw);
			const release = jsonObjectSchema.safeParse(root.success ? root.data["OS X"] : undefined);
			if (!release.success || !archiveReleaseSchema.safeParse(release.data).success) return err(new HopperReleaseError("release_metadata", "The Hopper macOS release metadata is malformed."));
			const retained = release.data;
			if (!isPublicHopperDownload(new URL(retained.filename))) return err(new HopperReleaseError("release_metadata", "The Hopper macOS release is outside the official download channel."));
			return ok(retained);
		};
		HOPPER_LINUX_PRIMARY_FINGERPRINT = "7C2D73BAFAF5B9A710A69DA1A26DF815099B1BCD";
		platforms = {
			deb: "Ubuntu / Mint",
			rpm: "Fedora",
			arch: "Arch"
		};
		suffixes = {
			deb: ".deb",
			rpm: ".rpm",
			arch: ".pkg.tar.xz"
		};
		HopperReleaseError = class extends Error {
			reason;
			_tag = "HopperReleaseError";
			constructor(reason, message, options) {
				super(message, options);
				this.reason = reason;
				this.name = this._tag;
			}
		};
		sha256 = z.string().regex(/^[a-f0-9]{64}$/u);
		releaseSchema = archiveReleaseSchema.extend({
			version: z.string().min(1),
			file_length: z.string().regex(/^[1-9]\d*$/u).refine((text) => {
				const count = Number(text);
				return Number.isSafeInteger(count) && count <= 1e8;
			}),
			main_exe_hash: sha256,
			signature: z.string().min(1).refine((text) => Buffer.from(text, "base64").toString("base64") === text),
			public: z.literal("1"),
			beta: z.literal("0")
		});
		parseLinuxHopperRelease = (raw, family) => {
			const retained = jsonObjectSchema.safeParse(raw);
			const parsed = releaseSchema.safeParse(retained.success ? retained.data : undefined);
			if (!retained.success || !parsed.success) return err(new HopperReleaseError("release_metadata", "The Hopper release omitted valid package identity or signature metadata."));
			const url = new URL(parsed.data.filename);
			if (!isPublicHopperDownload(url) || !url.pathname.startsWith("/downloader/public/Hopper-") || !url.pathname.endsWith(`-Linux-demo${suffixes[family]}`)) return err(new HopperReleaseError("release_metadata", "The Hopper release is outside the official public Linux demo channel."));
			return ok(retained.data);
		};
		parseLinuxHopperReleases = (raw) => {
			const feed = selectedPlatformsSchema.safeParse(raw);
			if (!feed.success) return err(new HopperReleaseError("release_metadata", "The Hopper releases response is not an object."));
			return ok({
				deb: parseLinuxHopperRelease(feed.data[platforms.deb], "deb"),
				rpm: parseLinuxHopperRelease(feed.data[platforms.rpm], "rpm"),
				arch: parseLinuxHopperRelease(feed.data[platforms.arch], "arch")
			});
		};
	})))();
}

//#endregion
//#region dist/application/LinuxHopperCacheDirectory.js
var linuxHopperReleaseCacheDirectory;
function init_LinuxHopperCacheDirectory() {
	return (init_LinuxHopperCacheDirectory = __esmMin((() => {
		init_callerPath();
		init_homeDirectory();
		init_result();
		init_HopperReleaseFeed();
		linuxHopperReleaseCacheDirectory = (environment, selectedHome) => {
			try {
				const supplied = environment.XDG_CACHE_HOME || undefined;
				if (supplied !== undefined && !isAbsolute(supplied)) return err(new HopperReleaseError("verification_unavailable", "XDG_CACHE_HOME must be an absolute filesystem path."));
				return ok(appendCallerPath(supplied ?? appendCallerPath(selectedHome ?? homeDirectoryFromEnvironment(environment, "linux"), ".cache"), "rea/hopper-releases"));
			} catch (cause) {
				return err(new HopperReleaseError("verification_unavailable", "The Hopper release cache location could not be resolved.", { cause }));
			}
		};
	})))();
}

//#endregion
//#region dist/process/DetachedPgpSignature.js
var DetachedPgpSignatureError, verifyDetachedPgpSignature;
function init_DetachedPgpSignature() {
	return (init_DetachedPgpSignature = __esmMin((() => {
		init_result();
		DetachedPgpSignatureError = class extends Error {
			reason;
			_tag = "DetachedPgpSignatureError";
			constructor(reason, message, options) {
				super(message, options);
				this.reason = reason;
				this.name = this._tag;
			}
		};
		verifyDetachedPgpSignature = async (bytes, detachedSignature, armoredPublicKey, primaryFingerprint, signal) => {
			const cancelled = () => err(new DetachedPgpSignatureError("cancelled", "Package verification was cancelled.", { cause: signal?.reason }));
			const isAborted = () => signal?.aborted === true;
			if (isAborted()) return cancelled();
			try {
				const pgp = await import("openpgp");
				const key = await pgp.readKey({ armoredKey: armoredPublicKey });
				if (isAborted()) return cancelled();
				const fingerprint = key.getFingerprint().toUpperCase();
				if (fingerprint !== primaryFingerprint) return err(new DetachedPgpSignatureError("wrong_publisher", "The package signing key does not belong to the pinned publisher."));
				const signature = await pgp.readSignature({ binarySignature: detachedSignature });
				if (isAborted()) return cancelled();
				if (signature.packets.length !== 1 || signature.packets[0]?.signatureType !== pgp.enums.signature.binary) return err(new DetachedPgpSignatureError("invalid_signature", "Expected one detached binary package signature."));
				const verified = await pgp.verify({
					message: await pgp.createMessage({ binary: bytes }),
					signature,
					verificationKeys: key,
					format: "binary"
				});
				const signed = verified.signatures[0];
				if (signed === undefined || verified.signatures.length !== 1) return err(new DetachedPgpSignatureError("invalid_signature", "The package has no unique verified signature."));
				await signed.verified;
				const signingKey = await key.getSigningKey(signed.keyID, signature.packets[0].created);
				if (isAborted()) return cancelled();
				return ok({
					primaryFingerprint: fingerprint,
					signingFingerprint: signingKey.getFingerprint().toUpperCase()
				});
			} catch (cause) {
				if (isAborted()) return cancelled();
				return err(new DetachedPgpSignatureError("invalid_signature", "The package signature could not be verified.", { cause }));
			}
		};
	})))();
}

//#endregion
//#region dist/process/HopperLease.js
var HOPPER_TARGET_LEASE_DIRECTORY, acquireHopperTargetLease, acquireLinuxHopperApplicationLease, acquireHopperReleaseCacheLease, acquireLease, hopperLeaseFailure, hopperLeaseMessage;
function init_HopperLease() {
	return (init_HopperLease = __esmMin((() => {
		init_ArtifactFileOperation();
		init_hopperErrors();
		init_OwnedLease();
		HOPPER_TARGET_LEASE_DIRECTORY = join("/tmp", `rea-hopper-${process.getuid?.() ?? 0}`);
		acquireHopperTargetLease = async (input) => {
			let targetPath;
			try {
				targetPath = await realpath(input.targetPath);
			} catch (cause) {
				throw new HopperStartError({
					cause,
					userMessage: `REA could not resolve Hopper target ${JSON.stringify(input.targetPath)} to a canonical path before reserving the document. Confirm that the target exists and its path is accessible.`
				});
			}
			return acquireLease({
				...input,
				identity: {
					targetPath,
					targetKind: input.targetKind,
					loaderArgs: input.loaderArgs
				}
			});
		};
		acquireLinuxHopperApplicationLease = (input) => acquireLease({
			...input,
			identity: { application: "linux-hopper-demo" }
		});
		acquireHopperReleaseCacheLease = async (input) => acquireLease({
			runId: input.runId,
			resources: input.resources,
			identity: {
				cacheDirectory: await realpath(input.cacheDirectory),
				launcherSha256: input.launcherSha256,
				operation: "signed-package-retention"
			}
		});
		acquireLease = async (input) => acquireOwnedLease({
			identity: input.identity,
			runId: input.runId,
			directory: input.directory ?? HOPPER_TARGET_LEASE_DIRECTORY,
			failure: hopperLeaseFailure,
			resources: input.resources
		});
		hopperLeaseFailure = (failure, cause) => {
			const primary = cause instanceof OwnedLeaseCleanupFailure ? cause.primary : cause instanceof ArtifactFileCleanupFailure && cause.fileCleanupFailure.outcome.kind === "failed" ? cause.fileCleanupFailure.outcome.cause : undefined;
			const error = new HopperStartError({
				...cause === undefined ? {} : { cause },
				...primary instanceof HopperStartError ? { cleanupPrimary: primary } : {},
				...cause instanceof ArtifactFileCleanupFailure || cause instanceof OwnedLeaseCleanupFailure ? { cleanup: cause.cleanup } : {},
				userMessage: primary instanceof HopperStartError ? primary.userMessage ?? hopperLeaseMessage(failure) : hopperLeaseMessage(failure)
			});
			bindArtifactFileCleanup(cause, error);
			return error;
		};
		hopperLeaseMessage = (failure) => {
			switch (failure.kind) {
				case "directory_create": return "REA could not create its private Hopper lease directory.";
				case "directory_not_private": return "REA's Hopper lease directory is not a private directory owned by this user.";
				case "directory_permissions": return "REA's Hopper lease directory permissions could not be secured.";
				case "directory_access_denied": return `REA could not access its Hopper lease directory at ${JSON.stringify(failure.directory)}. Check its ownership and parent-directory access. For a directory you own, restore owner-only read, write, and search permissions (0700), then retry.`;
				case "socket_permissions": return "REA could not secure its lease socket permissions.";
				case "directory_close": return "REA could not confirm closure of its Hopper lease directory handle.";
				case "directory_inspect": return "REA could not inspect its private Hopper lease directory.";
				case "recovery_busy": return `REA could not reserve Hopper lease recovery at ${JSON.stringify(failure.path)}; the existing socket was left unchanged. Retry after concurrent startup finishes. If recovery was interrupted, stop REA sessions and remove this recovery directory before retrying.`;
				case "recovery_create": return `REA could not create its Hopper recovery directory at ${JSON.stringify(failure.path)}; the existing socket was left unchanged. Check the parent directory's write access before retrying.`;
				case "recovery_remove": return `REA could not remove its Hopper recovery directory at ${JSON.stringify(failure.path)}. Check this directory's write access before retrying.`;
				case "owner_unverified": return `REA could not verify the existing Hopper lease (${failure.reason}); it was left unchanged. Retry when the owning REA session is responsive.`;
				case "unrecoverable": return "REA could not reserve Hopper for this request. Close competing REA sessions and retry.";
			}
		};
	})))();
}

//#endregion
//#region dist/application/LinuxHopperPublisher.js
var RELEASE_METADATA_BYTES, RELEASE_METADATA_TIMEOUT_MS, cacheRecordSchema, pendingCleanup, packageProofs, liveLauncherProofs, retainProof, LinuxHopperPublisher, retryLinuxHopperPublisherCleanup, decodeUtf8, releaseFailure, launcherIdentity;
function init_LinuxHopperPublisher() {
	return (init_LinuxHopperPublisher = __esmMin((() => {
		init_callerPath();
		init_ArtifactResourceScope();
		init_ArtifactReader();
		init_LinuxHopperCacheDirectory();
		init_result();
		init_StableFileHash();
		init_OwnedRegularFile();
		init_BoundedFileBytes();
		init_DetachedPgpSignature();
		init_ExecFileOutput();
		init_PrivateRuntimeRoot();
		init_ProviderDeadline();
		init_HopperLease();
		init_HopperDownload();
		init_HopperReleaseFeed();
		init_RegularFileRead();
		RELEASE_METADATA_BYTES = 1024 * 1024;
		RELEASE_METADATA_TIMEOUT_MS = 1e4;
		cacheRecordSchema = z.object({
			format: z.literal("rea-signed-hopper-release-v1"),
			family: z.enum([
				"deb",
				"rpm",
				"arch"
			]),
			release: z.unknown()
		});
		pendingCleanup = new Set();
		packageProofs = new Map();
		liveLauncherProofs = new Map();
		retainProof = (cache, key, proof) => {
			cache.delete(key);
			cache.set(key, proof);
			const oldest = cache.keys().next().value;
			if (cache.size > 8 && oldest !== undefined) cache.delete(oldest);
		};
		LinuxHopperPublisher = class {
			environment;
			packageFamily;
			#resources = new ArtifactResourceScope();
			#feed;
			constructor(environment, packageFamily) {
				this.environment = environment;
				this.packageFamily = packageFamily;
			}
			get cacheRoot() {
				const location = linuxHopperReleaseCacheDirectory(this.environment);
				if (!location.ok) throw location.error;
				return location.value;
			}
			async currentRelease(family, signal) {
				try {
					signal?.throwIfAborted();
					if (this.#feed === undefined) {
						const response = await downloadHopperPackage(HOPPER_RELEASES_URL, {
							...signal === undefined ? {} : { signal },
							maxBytes: RELEASE_METADATA_BYTES,
							timeoutMs: RELEASE_METADATA_TIMEOUT_MS
						});
						if (!response.ok) throw new HopperReleaseError("release_metadata", "The official Hopper release feed is unavailable.");
						const decoded = parseHopperReleaseJson(response.bytes);
						if (!decoded.ok) throw decoded.cause;
						this.#feed = parseLinuxHopperReleases(decoded.value);
					}
					if (!this.#feed.ok) return this.#feed;
					return this.#feed.value[family];
				} catch (cause) {
					return err(releaseFailure(cause, signal, "release_metadata"));
				}
			}
			async verifyArchive(family, release, archive, signal, suppliedPublicKey) {
				return this.#runOperation(signal, (resources) => this.#verifyArchive(family, release, archive, signal, suppliedPublicKey, resources));
			}
			async #verifyArchive(family, release, archive, signal, suppliedPublicKey, resources) {
				try {
					const bytes = await this.#read(archive, HOPPER_DOWNLOAD_BYTES, signal, resources);
					if (!hopperArchiveIntegrityMatches(bytes, release)) return err(new HopperReleaseError("integrity", "The Hopper package does not match the selected release bytes."));
					let publicKey = suppliedPublicKey;
					if (publicKey === undefined) {
						const response = await downloadHopperPackage(HOPPER_PUBLIC_KEY_URL, {
							...signal === undefined ? {} : { signal },
							maxBytes: RELEASE_METADATA_BYTES,
							timeoutMs: RELEASE_METADATA_TIMEOUT_MS
						});
						if (!response.ok) throw new HopperReleaseError("verification_unavailable", "The official Hopper public key is unavailable.");
						publicKey = decodeUtf8(response.bytes);
					}
					const packageSha256 = createHash("sha256").update(bytes).digest("hex");
					const proofKey = createHash("sha256").update(JSON.stringify([
						family,
						packageSha256,
						publicKey,
						release.signature,
						release.main_exe_hash
					])).digest("hex");
					signal?.throwIfAborted();
					const existingProof = packageProofs.get(proofKey);
					if (existingProof !== undefined) return ok({
						release,
						family,
						packageSha256,
						publicKey,
						...existingProof
					});
					const verified = await verifyDetachedPgpSignature(bytes, Buffer.from(release.signature, "base64"), publicKey, HOPPER_LINUX_PRIMARY_FINGERPRINT, signal);
					if (!verified.ok) return err(new HopperReleaseError(verified.error.reason === "cancelled" ? "cancelled" : "publisher_verification_failed", verified.error.message, { cause: verified.error }));
					const mainExeHash = await this.#withTemporary(async (root, temporaryResources) => {
						const snapshot = join(root, "package");
						await writeFile(snapshot, bytes, {
							flag: "wx",
							mode: 384
						});
						return this.#packageLauncherHash(family, snapshot, root, signal, temporaryResources);
					});
					if (mainExeHash !== release.main_exe_hash) return err(new HopperReleaseError("integrity", `The signed ${family} package launcher SHA-256 ${mainExeHash} differs from the release main_exe_hash ${release.main_exe_hash}.`));
					retainProof(packageProofs, proofKey, verified.value);
					return ok({
						release,
						family,
						packageSha256,
						publicKey,
						...verified.value
					});
				} catch (cause) {
					return err(releaseFailure(cause, signal, "verification_unavailable"));
				}
			}
			/** Durable evidence contains the signed bytes; an editable digest receipt cannot authorize a build. */
			async retainVerifiedArchive(verified, archive, signal) {
				return this.#runOperation(signal, (resources) => this.#retainVerifiedArchive(verified, archive, signal, resources));
			}
			async #retainVerifiedArchive(verified, archive, signal, resources) {
				try {
					signal?.throwIfAborted();
					await mkdir(this.cacheRoot, {
						recursive: true,
						mode: 448
					});
					const parent = await lstat(this.cacheRoot);
					if (!parent.isDirectory() || parent.isSymbolicLink() || parent.uid !== process.getuid?.()) throw new HopperReleaseError("verification_unavailable", "The Hopper release cache is not a caller-owned directory.");
					const target = appendCallerPath(this.cacheRoot, verified.release.main_exe_hash);
					const lease = await this.#acquireCacheLease(verified.release.main_exe_hash, resources, signal);
					await this.#withOwnedResource({
						kind: "lease",
						resource: lease.socketPath ?? "hopper-release-cache-lease",
						lease
					}, async () => {
						signal?.throwIfAborted();
						await this.#withTemporary(async (stage, temporaryResources) => {
							await copyFile(archive, join(stage, "archive"));
							if ((await this.#hashFileWithResources(join(stage, "archive"), signal, temporaryResources)).sha256 !== verified.packageSha256) throw new HopperReleaseError("integrity", "The verified package changed before cache retention.");
							await writeFile(join(stage, "public-key.asc"), verified.publicKey, {
								flag: "wx",
								mode: 384
							});
							await writeFile(join(stage, "release.json"), JSON.stringify({
								format: "rea-signed-hopper-release-v1",
								family: verified.family,
								release: verified.release
							}) + "\n", {
								flag: "wx",
								mode: 384
							});
							await this.#publishCacheStage(stage, target, verified.release.main_exe_hash, signal, resources);
						}, this.cacheRoot);
					});
					return ok(undefined);
				} catch (cause) {
					return err(releaseFailure(cause, signal, "verification_unavailable"));
				}
			}
			async #publishCacheStage(stage, target, digest, signal, resources) {
				const existing = await this.#cachedPackage(digest, signal, resources);
				if (existing.ok) return;
				if (existing.error.reason === "cache_missing") {
					await rename(stage, target);
					return;
				}
				if (![
					"integrity",
					"release_metadata",
					"publisher_verification_failed"
				].includes(existing.error.reason)) throw existing.error;
				signal?.throwIfAborted();
				const previous = await lstat(target);
				if (!previous.isDirectory() || previous.isSymbolicLink() || previous.uid !== process.getuid?.()) throw existing.error;
				const backup = `${target}.backup-${randomUUID()}`;
				await rename(target, backup);
				try {
					const moved = await lstat(backup);
					if (moved.dev !== previous.dev || moved.ino !== previous.ino) throw new Error("The Hopper cache entry changed during repair.");
					await rename(stage, target);
				} catch (cause) {
					const replacement = await this.#cachedPackage(digest, signal, resources);
					if (replacement.ok) return;
					await this.#failedCachePublication(target, backup, [cause, replacement.error], replacement.error.reason === "cleanup_failed");
				}
			}
			async #acquireCacheLease(digest, resources, signal) {
				const deadline = performance.now() + 12e4;
				const runId = randomUUID();
				let delay = 25;
				while (true) {
					signal?.throwIfAborted();
					const acquired = await acquireHopperReleaseCacheLease({
						cacheDirectory: this.cacheRoot,
						launcherSha256: digest,
						runId,
						resources
					});
					if (acquired.acquired) return acquired.lease;
					const remaining = deadline - performance.now();
					if (remaining <= 0) throw new HopperReleaseError("verification_unavailable", "Another approved Hopper setup still owns this release cache. Retry after it finishes.");
					await waitForAbortableDelay(Math.min(delay, remaining), signal);
					delay = Math.min(delay * 2, 200);
				}
			}
			async #failedCachePublication(target, backup, causes, cleanupFailed = false) {
				let preserved = backup;
				try {
					await rename(backup, target);
					preserved = target;
				} catch (cause) {
					causes.push(cause);
				}
				throw new HopperReleaseError(cleanupFailed ? "cleanup_failed" : "verification_unavailable", `The Hopper cache repair did not finish; previous evidence is preserved at ${preserved}. Retry approved setup.`, { cause: new AggregateError(causes, "Hopper cache publication and recovery outcomes") });
			}
			async inspectLauncher(path, signal) {
				return this.#runOperation(signal, (resources) => this.#inspectLauncher(path, signal, resources));
			}
			async #inspectLauncher(path, signal, resources) {
				try {
					const observed = await this.#hashFileWithResources(path, signal, resources);
					const cached = await this.#cachedPackage(observed.sha256, signal, resources);
					if (cached.ok) {
						if ((await this.#hashFileWithResources(path, signal, resources)).sha256 !== observed.sha256) return err(new HopperReleaseError("integrity", "The Hopper launcher changed during publisher verification."));
						return ok(launcherIdentity(cached.value, "signed_package_cache"));
					}
					if (cached.error.reason !== "cache_missing") return cached;
					signal?.throwIfAborted();
					const processProof = liveLauncherProofs.get(observed.sha256);
					if (processProof !== undefined) return ok({
						...processProof,
						source: "verified_process_cache"
					});
					const family = await this.packageFamily();
					if (family === undefined) return err(new HopperReleaseError("verification_unavailable", "No native Linux package family is available for Hopper publisher verification."));
					const selected = await this.currentRelease(family, signal);
					if (!selected.ok) return selected;
					if (selected.value.main_exe_hash !== observed.sha256) return err(new HopperReleaseError("unsupported_hopper_build", "The selected Hopper launcher does not match an authenticated cached release or the official current Linux demo."));
					const verified = await this.#withTemporary(async (root, temporaryResources) => {
						const response = await downloadHopperPackage(selected.value.filename, signal === undefined ? {} : { signal });
						if (!response.ok) throw new HopperReleaseError("download", "The official Hopper package is unavailable for publisher verification.");
						const archive = join(root, "archive");
						await writeFile(archive, response.bytes, {
							flag: "wx",
							mode: 384
						});
						const verified = await this.#verifyArchive(family, selected.value, archive, signal, undefined, temporaryResources);
						if (!verified.ok) throw verified.error;
						return verified.value;
					});
					if ((await this.#hashFileWithResources(path, signal, resources)).sha256 !== observed.sha256) return err(new HopperReleaseError("integrity", "The Hopper launcher changed during publisher verification."));
					const identity = launcherIdentity(verified, "signed_vendor_release");
					retainProof(liveLauncherProofs, observed.sha256, identity);
					return ok(identity);
				} catch (cause) {
					return err(releaseFailure(cause, signal, "verification_unavailable"));
				}
			}
			async close() {
				try {
					await this.#resources.close();
					pendingCleanup.delete(this.#resources);
				} catch (cause) {
					pendingCleanup.add(this.#resources);
					throw cause;
				}
			}
			/** Admit once at the publisher boundary; file reads use this operation's child scope. */
			async #runOperation(signal, operation) {
				try {
					return await this.#resources.run(async () => {
						const resources = new ArtifactResourceScope();
						let result;
						try {
							result = await operation(resources);
						} catch (cause) {
							result = err(releaseFailure(cause, signal, "verification_unavailable"));
						}
						const cleanup = await resources.close().then(() => ({ ok: true }), (cause) => ({
							ok: false,
							cause
						}));
						if (!cleanup.ok) {
							const owner = {
								kind: "lease",
								resource: "hopper-publisher-operation-resources",
								lease: { release: () => resources.close() }
							};
							this.#resources.retain(owner);
							pendingCleanup.add(this.#resources);
							throw new HopperReleaseError("cleanup_failed", "Hopper publisher retained operation resource cleanup.", { cause: new AggregateError(result.ok ? [cleanup.cause] : [result.error, cleanup.cause], "Publisher operation and resource cleanup outcomes") });
						}
						return result;
					});
				} catch (cause) {
					return err(releaseFailure(cause, signal, "verification_unavailable"));
				}
			}
			/** Hash an installed launcher under this publisher's cleanup lifetime. */
			async hashLauncher(path) {
				const result = await this.#runOperation(undefined, async (resources) => ok((await this.#hashFileWithResources(path, undefined, resources)).sha256));
				if (!result.ok) throw result.error;
				return result.value;
			}
			async #hashFileWithResources(path, signal, resources) {
				let retainedOwner;
				try {
					return await hashStableFile(path, {
						...signal === undefined ? {} : { signal },
						retainFailedClose: (handle) => {
							retainedOwner = {
								kind: "file-handle",
								resource: path,
								handle
							};
							resources.retain(retainedOwner);
							if (resources === this.#resources) pendingCleanup.add(resources);
						}
					});
				} catch (cause) {
					if (!(cause instanceof RegularFileCleanupFailure)) throw cause;
					const hashFailure = cause;
					const owner = retainedOwner ?? {
						kind: "file-handle",
						resource: path,
						handle: hashFailure.owner
					};
					const released = await resources.release(owner);
					if (released.kind === "failed") {
						if (resources === this.#resources) pendingCleanup.add(resources);
						throw new HopperReleaseError("cleanup_failed", `Hopper publisher retained file descriptor cleanup for ${path}.`, { cause: new AggregateError([cause, released.cause], "Stable file hash and descriptor cleanup failed", { cause }) });
					}
					if (hashFailure.outcome.kind === "failed") {
						if (regularFileCancellation(hashFailure) !== undefined) throw hashFailure.outcome.cause;
						throw new StableFileHashFailure(path, hashFailure.outcome.cause);
					}
					const cancellation = regularFileCancellation(hashFailure);
					if (cancellation !== undefined) throw new RegularFileCancelled(path, hashFailure.owner, {
						outcome: hashFailure.outcome,
						reason: cancellation.reason
					});
					return hashFailure.outcome.value;
				}
			}
			async #cachedPackage(digest, signal, resources) {
				try {
					const root = appendCallerPath(this.cacheRoot, digest);
					try {
						const directory = await lstat(root);
						if (!directory.isDirectory() || directory.isSymbolicLink()) throw new HopperReleaseError("integrity", "The retained Hopper cache entry is not a regular directory.");
					} catch (cause) {
						if (cause instanceof Error && Reflect.get(cause, "code") === "ENOENT") {
							return err(new HopperReleaseError("cache_missing", "No retained signed Hopper package identifies this launcher.", { cause }));
						}
						throw cause;
					}
					for (const name of [
						"release.json",
						"public-key.asc",
						"archive"
					]) await this.#assertCacheFile(appendCallerPath(root, name));
					const metadata = await this.#read(appendCallerPath(root, "release.json"), RELEASE_METADATA_BYTES, signal, resources);
					const decoded = parseHopperReleaseJson(metadata);
					if (!decoded.ok) throw new HopperReleaseError("release_metadata", "The retained Hopper package metadata is malformed.", { cause: decoded.cause });
					const parsed = cacheRecordSchema.safeParse(decoded.value);
					if (!parsed.success) throw new HopperReleaseError("release_metadata", "The retained Hopper package metadata is malformed.");
					const release = parseLinuxHopperRelease(parsed.data.release, parsed.data.family);
					if (!release.ok) return release;
					if (release.value.main_exe_hash !== digest) throw new HopperReleaseError("integrity", "The retained Hopper metadata does not identify this launcher.");
					const keyBytes = await this.#read(appendCallerPath(root, "public-key.asc"), RELEASE_METADATA_BYTES, signal, resources);
					let key;
					try {
						key = decodeUtf8(keyBytes);
					} catch (cause) {
						throw new HopperReleaseError("publisher_verification_failed", "The retained Hopper public key is malformed.", { cause });
					}
					return await this.#verifyArchive(parsed.data.family, release.value, appendCallerPath(root, "archive"), signal, key, resources);
				} catch (cause) {
					return err(releaseFailure(cause, signal, "verification_unavailable"));
				}
			}
			async #assertCacheFile(path) {
				try {
					const stats = await lstat(path);
					if (!stats.isFile() || stats.isSymbolicLink()) throw new HopperReleaseError("integrity", `Required Hopper evidence is not a regular file: ${path}.`);
				} catch (cause) {
					if (cause instanceof Error && Reflect.get(cause, "code") === "ENOENT") throw new HopperReleaseError("integrity", `Required Hopper evidence is missing: ${path}.`, { cause });
					throw cause;
				}
			}
			async #packageLauncherHash(family, archive, root, signal, resources) {
				const commandOptions = {
					env: this.environment,
					signal,
					timeout: 12e4,
					stopSignal: "SIGKILL",
					maxBuffer: RELEASE_METADATA_BYTES
				};
				if (family === "rpm") {
					const output = await execFileOutput("rpm", [
						"-qp",
						"--nosignature",
						"--nodigest",
						"--qf",
						"%{FILEDIGESTALGO}\n[%{FILENAMES}	%{FILEDIGESTS}\n]",
						archive
					], commandOptions);
					const rows = output.stdout.split("\n");
					if (rows.shift() !== "8") throw new HopperReleaseError("integrity", "The signed RPM header does not use SHA-256 file digests.");
					const matches = rows.filter((row) => row.startsWith("/opt/hopper/bin/Hopper	"));
					const digest = matches[0]?.split("	")[1];
					if (matches.length !== 1 || digest === undefined || !/^[a-f0-9]{64}$/u.test(digest)) throw new HopperReleaseError("integrity", "The signed RPM header has no unique Hopper launcher digest.");
					return digest;
				}
				const extracted = join(root, "extracted");
				await mkdir(extracted, { mode: 448 });
				if (family === "deb") await execFileOutput("dpkg-deb", [
					"--extract",
					archive,
					extracted
				], commandOptions);
				else await execFileOutput("tar", [
					"-xf",
					archive,
					"-C",
					extracted,
					"--",
					"opt/hopper/bin/Hopper"
				], commandOptions);
				return (await this.#hashFileWithResources(join(extracted, "opt", "hopper", "bin", "Hopper"), signal, resources)).sha256;
			}
			#read(path, limit, signal, resources) {
				return withRegularFile(path, async (handle, stats) => {
					if (stats.size > limit) throw new HopperReleaseError("integrity", "Retained Hopper evidence exceeds its resource byte budget.");
					const bytes = await readBoundedFileBytes(handle, stats.size, { signal });
					if (bytes === undefined) throw new HopperReleaseError("integrity", "Retained Hopper evidence changed during inspection.");
					return bytes;
				}, {
					signal,
					symlinks: "reject",
					resources
				}).catch((cause) => {
					if (resources === this.#resources && cause instanceof RegularFileCleanupFailure) pendingCleanup.add(resources);
					throw cause;
				});
			}
			async #withTemporary(operation, parent) {
				const root = await PrivateRuntimeRoot.create({
					prefix: "rea-hopper-publisher-",
					...parent === undefined ? {} : { parent }
				});
				const temporaryResources = new ArtifactResourceScope();
				const dependency = {
					kind: "lease",
					resource: root.path,
					lease: { release: async () => {
						await temporaryResources.close();
						await root.close();
					} }
				};
				let outcome;
				try {
					outcome = {
						ok: true,
						value: await operation(root.path, temporaryResources)
					};
				} catch (cause) {
					outcome = {
						ok: false,
						cause
					};
				}
				const released = await temporaryResources.close().then(() => ({ ok: true }), (cause) => ({
					ok: false,
					cause
				}));
				if (!released.ok) {
					this.#resources.retain(dependency);
					pendingCleanup.add(this.#resources);
					throw new HopperReleaseError("cleanup_failed", `Hopper publisher verification retained temporary cleanup ownership for ${root.path}.`, { cause: new AggregateError(outcome.ok ? [released.cause] : [outcome.cause, released.cause], "Temporary operation and descendant cleanup outcomes") });
				}
				try {
					await root.close();
				} catch (cleanupCause) {
					this.#resources.retain(dependency);
					pendingCleanup.add(this.#resources);
					throw new HopperReleaseError("cleanup_failed", `Hopper publisher verification retained temporary cleanup ownership for ${root.path}.`, { cause: new AggregateError(outcome.ok ? [cleanupCause] : [outcome.cause, cleanupCause], "Temporary operation and cleanup outcomes") });
				}
				if (!outcome.ok) throw outcome.cause;
				return outcome.value;
			}
			async #withOwnedResource(owner, operation) {
				let outcome;
				try {
					outcome = {
						ok: true,
						value: await operation()
					};
				} catch (cause) {
					outcome = {
						ok: false,
						cause
					};
				}
				if (this.#resources.hasPending) {
					this.#resources.retain(owner);
					pendingCleanup.add(this.#resources);
					throw new HopperReleaseError("cleanup_failed", `Hopper publisher verification retained cleanup ownership for ${owner.resource}.`, { cause: new AggregateError(outcome.ok ? [] : [outcome.cause], "Publisher operation and descendant cleanup outcomes") });
				}
				const cleanup = await this.#resources.release(owner);
				if (cleanup.kind === "failed") {
					pendingCleanup.add(this.#resources);
					const causes = outcome.ok ? [cleanup.cause] : [outcome.cause, cleanup.cause];
					throw new HopperReleaseError("cleanup_failed", `Hopper publisher verification retained cleanup ownership for ${owner.resource}.`, { cause: new AggregateError(causes, "Publisher inspection and cleanup outcomes") });
				}
				if (!outcome.ok) throw outcome.cause;
				return outcome.value;
			}
		};
		retryLinuxHopperPublisherCleanup = async () => {
			const causes = [];
			const observations = [];
			const cleanupLeases = new Set();
			let cleanupLeaseAuthorityKnown = true;
			for (const scope of pendingCleanup) {
				try {
					await scope.close();
					pendingCleanup.delete(scope);
				} catch (cause) {
					causes.push(cause);
					const leases = artifactPrimaryCleanupLeases(cause);
					if (leases === undefined) cleanupLeaseAuthorityKnown = false;
					else for (const lease of leases) cleanupLeases.add(lease);
					observations.push(ArtifactReaderFailure.cleanupObservation(cause, "hopper-publisher-verification"));
				}
			}
			if (causes.length > 0) {
				const cleanup = {
					reason: observations.map(({ reason }) => reason).join("; "),
					resources: [...new Set(observations.flatMap(({ resources }) => resources))]
				};
				throw new ArtifactReaderFailure("unavailable", `Hopper publisher cleanup remains incomplete: ${cleanup.resources.join(", ")}`, {
					cause: new AggregateError(causes, "Hopper publisher cleanup failures"),
					cleanup,
					cleanupLeases: cleanupLeaseAuthorityKnown ? [...cleanupLeases] : undefined
				});
			}
		};
		decodeUtf8 = (bytes) => new TextDecoder("utf-8", { fatal: true }).decode(bytes);
		releaseFailure = (cause, signal, fallback) => {
			if (cause instanceof HopperReleaseError) return cause;
			if (cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) return new HopperReleaseError("cleanup_failed", "Hopper publisher cleanup remains incomplete.", { cause });
			const cancellation = regularFileCancellation(cause);
			if (cancellation !== undefined) return new HopperReleaseError("cancelled", "Hopper publisher verification was cancelled.", { cause: cancellation.reason });
			if (!(cause instanceof StableFileHashFailure) && signal?.aborted === true) return new HopperReleaseError("cancelled", "Hopper publisher verification was cancelled.", { cause });
			return new HopperReleaseError(fallback, "Hopper publisher verification could not complete.", { cause });
		};
		launcherIdentity = (verified, source) => ({
			sha256: verified.release.main_exe_hash,
			version: verified.release.version,
			primaryFingerprint: verified.primaryFingerprint,
			signingFingerprint: verified.signingFingerprint,
			source
		});
	})))();
}

//#endregion
//#region dist/application/LinuxHopper.js
var PACKAGE_MANAGER_OUTPUT_BYTES, SUPPORTED_RELEASE_ARCHITECTURE, LINUX_HOPPER_SETUP_HOSTS, linuxHopperInstallDisclosure, supportsReaHost, operationFailure, LinuxHopperTemporaryCleanupOwner, parseLinuxDistribution, readLinuxDistribution, installLinuxHopper, linuxHopperLauncherPath, REA_MANAGED_LINUX_HOPPER_LAUNCHER, systemLinuxHopperLauncherCandidates, linuxHopperLauncherCandidates, systemLinuxHopperInstallHost, systemLinuxHopperPublisher, inspectLinuxHopperLauncher, closePublisherAndRetainedScopes, linuxSharedLibrariesAvailable, installSystemPackage, isAborted, cancelledInstall, pythonInspectionFailure, withPackagePrivilege, debianPythonLibraryCommand, runPackageManagerCommand, formatCommandForDisplay, linuxPackageManagerCommands, packageFamilyFor, versionAtLeast, isAbortCause;
function init_LinuxHopper() {
	return (init_LinuxHopper = __esmMin((() => {
		init_callerPath();
		init_ExecFileBoundedOutput();
		init_ExecFileOutput();
		init_ArtifactReader();
		init_HopperDownload();
		init_LinuxHopperPython();
		init_OwnedRegularFile();
		init_result();
		init_HopperReleaseFeed();
		init_LinuxHopperPublisher();
		PACKAGE_MANAGER_OUTPUT_BYTES = 64 * 1024;
		SUPPORTED_RELEASE_ARCHITECTURE = "x64";
		LINUX_HOPPER_SETUP_HOSTS = "an x86_64 host running Ubuntu 24.04+, Fedora 41+, Nobara 44+, Arch Linux, CachyOS, or Omarchy";
		linuxHopperInstallDisclosure = (family, isRoot) => {
			return {
				networkOrigins: [
					HOPPER_RELEASES_URL,
					HOPPER_PUBLIC_KEY_URL,
					HOPPER_DOWNLOAD_PREFIX
				],
				integrity: `Detached PGP signature · primary ${HOPPER_LINUX_PRIMARY_FINGERPRINT} · package byte identity and installed launcher SHA-256 from the official feed`,
				commands: [...linuxPackageManagerCommands(family, `<verified-hopper.${family}>`, isRoot), ...family === "deb" ? [debianPythonLibraryCommand("<libpython matching /usr/bin/python3, if not loadable>", isRoot)] : []].map(({ executable, args }) => formatCommandForDisplay(executable, args))
			};
		};
		supportsReaHost = (distribution) => distribution?.packageFamily !== undefined;
		operationFailure = (operation, cause, path) => {
			const code = cause instanceof Error ? Reflect.get(cause, "code") : undefined;
			return {
				operation,
				detail: cause instanceof Error ? cause.message : String(cause),
				...path === undefined ? {} : { path },
				...typeof code === "string" ? { systemCode: code } : {}
			};
		};
		LinuxHopperTemporaryCleanupOwner = class {
			pending = new Map();
			retain(failure) {
				this.pending.set(failure.path, failure);
			}
			async retry(cleanup) {
				const failures = [];
				for (const path of this.pending.keys()) {
					try {
						await cleanup(path);
						this.pending.delete(path);
					} catch (cause) {
						const reason = cause instanceof Error ? cause.message : String(cause);
						failures.push(`Linux Hopper temporary cleanup failed for ${path}: ${reason}`);
					}
				}
				return failures.length === 0 ? undefined : {
					reason: failures.join("; "),
					resources: [...this.pending.keys()]
				};
			}
		};
		parseLinuxDistribution = (text, architecture) => {
			const fields = new Map();
			for (const line of text.split("\n")) {
				const match = /^([A-Z_]+)=(.*)$/u.exec(line.trim());
				if (match === null) continue;
				const key = match[1];
				const encoded = match[2];
				if (key === undefined || encoded === undefined) continue;
				const quote = encoded[0];
				const quoted = (quote === "'" || quote === "\"") && encoded.endsWith(quote);
				const value = !quoted ? encoded : quote === "'" ? encoded.slice(1, -1) : encoded.slice(1, -1).replace(/\\(["\\$`])/gu, "$1");
				fields.set(key, value);
			}
			const id = (fields.get("ID") ?? "unknown").toLowerCase();
			const versionId = fields.get("VERSION_ID");
			const packageFamily = packageFamilyFor(id, fields.get("ID_LIKE"));
			const hopperSetupSupported = packageFamily !== undefined && architecture === SUPPORTED_RELEASE_ARCHITECTURE && (id === "arch" || id === "cachyos" || id === "omarchy" && packageFamily === "arch" || id === "ubuntu" && versionAtLeast(versionId, 24) || id === "fedora" && versionAtLeast(versionId, 41) || id === "nobara" && versionAtLeast(versionId, 44));
			const identity = {
				id,
				...versionId === undefined ? {} : { versionId }
			};
			return hopperSetupSupported ? {
				...identity,
				packageFamily,
				hopperSetupSupported: true
			} : {
				...identity,
				packageFamily,
				hopperSetupSupported: false
			};
		};
		readLinuxDistribution = async (architecture) => {
			try {
				return parseLinuxDistribution(await readFile("/etc/os-release", "utf8"), architecture);
			} catch (cause) {
				void cause;
				return undefined;
			}
		};
		installLinuxHopper = async (host, options = {}) => {
			if (isAborted(options.signal)) return cancelledInstall(options.signal?.reason);
			const distribution = await host.distribution();
			if (distribution?.hopperSetupSupported !== true) return {
				status: "failed",
				reason: "unsupported_host"
			};
			let temporary;
			let result;
			let stage = "release_metadata";
			let operationPath;
			try {
				result = await (async () => {
					const selected = await host.release(distribution.packageFamily, options.signal);
					if (!selected.ok) return {
						status: "failed",
						verificationFailure: selected.error,
						reason: selected.error.reason === "cancelled" ? "cancelled" : "release_metadata"
					};
					const release = selected.value;
					stage = "download";
					const archiveDownload = await host.download(release.filename, options);
					if (!archiveDownload.ok) return {
						status: "failed",
						reason: "download",
						...archiveDownload.httpStatus === undefined ? {} : { operationFailure: {
							operation: "download",
							detail: `Package download returned HTTP ${archiveDownload.httpStatus}.`
						} }
					};
					stage = "archive_write";
					temporary = await host.createTemporaryDirectory();
					const archive = posix.join(temporary, `hopper.${distribution.packageFamily}`);
					operationPath = archive;
					await host.writeArchive(archive, archiveDownload.bytes);
					stage = "publisher_verification_failed";
					const verified = await host.verifyArchive(distribution.packageFamily, release, archive, options.signal);
					if (!verified.ok) return {
						status: "failed",
						verificationFailure: verified.error,
						reason: verified.error.reason === "cache_missing" ? "verification_unavailable" : verified.error.reason
					};
					const retained = await host.retainVerifiedArchive(verified.value, archive, options.signal);
					if (!retained.ok) return {
						status: "failed",
						verificationFailure: retained.error,
						reason: retained.error.reason === "cache_missing" ? "verification_unavailable" : retained.error.reason
					};
					if (isAborted(options.signal)) return cancelledInstall(options.signal?.reason);
					stage = "authorization_or_package_manager";
					const install = await host.installPackage(distribution.packageFamily, archive, options);
					if (install.status === "cancelled") return cancelledInstall(install.cause);
					if (install.status === "failed") return {
						status: "failed",
						reason: "authorization_or_package_manager",
						packageFailure: install.failure
					};
					if (install.status === "runtime_unavailable") return {
						status: "failed",
						reason: "runtime_dependencies",
						pythonRuntimeFailure: install.failure
					};
					stage = "launcher_inspection";
					const launcherPath = "/opt/hopper/bin/Hopper";
					operationPath = launcherPath;
					const launcherStatus = await host.launcherStatus(launcherPath, release.main_exe_hash);
					if (typeof launcherStatus !== "string") return {
						status: "failed",
						reason: "launcher_inspection",
						operationFailure: launcherStatus
					};
					if (launcherStatus !== "ready") return {
						status: "failed",
						reason: launcherStatus === "missing" ? "launcher_missing" : launcherStatus
					};
					return {
						status: "installed",
						launcherPath
					};
				})();
			} catch (cause) {
				result = {
					status: "failed",
					reason: isAborted(options.signal) || isAbortCause(cause) ? "cancelled" : stage,
					operationFailure: operationFailure(stage, cause, operationPath)
				};
			}
			if (result.status === "failed" && result.reason === "cancelled" && isAborted(options.signal)) result = {
				...result,
				cancellationReason: options.signal?.reason
			};
			if (temporary === undefined) return result;
			try {
				await host.cleanup(temporary);
				return result;
			} catch (cause) {
				return {
					...result,
					cleanupFailure: {
						path: temporary,
						reason: cause instanceof Error ? cause.message : String(cause)
					}
				};
			}
		};
		linuxHopperLauncherPath = (home) => appendCallerPath(home, ".local/share/rea/hopper/bin/Hopper", "linux");
		REA_MANAGED_LINUX_HOPPER_LAUNCHER = "/opt/hopper/bin/Hopper";
		systemLinuxHopperLauncherCandidates = ["/opt/hopper-v4/bin/hopper", "/usr/bin/hopper"];
		linuxHopperLauncherCandidates = (home) => [
			REA_MANAGED_LINUX_HOPPER_LAUNCHER,
			linuxHopperLauncherPath(home),
			...systemLinuxHopperLauncherCandidates
		];
		systemLinuxHopperInstallHost = (environment, distribution) => {
			const publisher = systemLinuxHopperPublisher(environment);
			return {
				distribution,
				release: (family, signal) => publisher.currentRelease(family, signal),
				download: downloadHopperPackage,
				createTemporaryDirectory: () => mkdtemp(join(tmpdir(), "rea-hopper-")),
				writeArchive: (path, bytes) => writeFile(path, bytes, { mode: 384 }),
				installPackage: (family, archive, options) => installSystemPackage(family, archive, environment, options?.signal),
				verifyArchive: (family, release, archive, signal) => publisher.verifyArchive(family, release, archive, signal),
				retainVerifiedArchive: (verified, archive, signal) => publisher.retainVerifiedArchive(verified, archive, signal),
				async launcherStatus(path, expectedSha256) {
					let operation = "access";
					try {
						await access(path);
						operation = "dependencies";
						const linked = await execFileOutput("ldd", [path], { env: environment });
						if (!linuxSharedLibrariesAvailable(`${linked.stdout}\n${linked.stderr}`)) return "runtime_dependencies";
						operation = "hash";
						return await publisher.hashLauncher(path) === expectedSha256 ? "ready" : "unsupported_hopper_build";
					} catch (cause) {
						if (cause instanceof RegularFileCleanupFailure || cause instanceof HopperReleaseError && cause.reason === "cleanup_failed" || cause instanceof ArtifactReaderFailure && cause.cleanup !== undefined) return "cleanup_failed";
						if (operation === "access" && cause instanceof Error && "code" in cause && cause.code === "ENOENT") return "missing";
						return {
							status: "inspection_failed",
							...operationFailure(operation, cause, path),
							operation,
							path
						};
					}
				},
				cleanup: (path) => rm(path, {
					recursive: true,
					force: true
				}),
				close: () => closePublisherAndRetainedScopes(publisher)
			};
		};
		systemLinuxHopperPublisher = (environment) => new LinuxHopperPublisher(environment, async () => (await readLinuxDistribution(process.arch))?.packageFamily);
		inspectLinuxHopperLauncher = async (path, environment, signal) => {
			const publisher = systemLinuxHopperPublisher(environment);
			const result = await publisher.inspectLauncher(path, signal);
			try {
				await closePublisherAndRetainedScopes(publisher);
				return result;
			} catch (cause) {
				return err(new HopperReleaseError("cleanup_failed", "Hopper publisher verification retains incomplete cleanup.", { cause: new AggregateError(result.ok ? [cause] : [result.error, cause], "Publisher verification outcomes") }));
			}
		};
		closePublisherAndRetainedScopes = async (publisher) => {
			try {
				await publisher.close();
			} catch {}
			await retryLinuxHopperPublisherCleanup();
		};
		linuxSharedLibrariesAvailable = (output) => !/(?:=>\s+not found|error while loading shared libraries)/iu.test(output);
		installSystemPackage = async (family, archive, environment, signal) => {
			const cancelled = () => ({
				status: "cancelled",
				cause: signal?.reason
			});
			const isRoot = process.getuid?.() === 0;
			for (const command of linuxPackageManagerCommands(family, archive, isRoot)) {
				if (isAborted(signal)) return cancelled();
				const result = await runPackageManagerCommand(command, environment);
				if (result.status === "failed") return result;
			}
			if (isAborted(signal)) return cancelled();
			if (family !== "deb") return { status: "installed" };
			const python = await inspectLinuxHopperPythonRuntime(environment, signal);
			if (isAborted(signal)) return cancelled();
			if (!python.ok) return pythonInspectionFailure(python.error);
			if (python.value.library.status === "loadable") return { status: "installed" };
			if (python.value.library.status === "unknown") return {
				status: "runtime_unavailable",
				failure: linuxHopperPythonUnavailable(python.value.library)
			};
			const packageName = "libpython" + python.value.version.join(".");
			const libraryPath = python.value.library.path;
			if (posix.basename(libraryPath) !== packageName + ".so.1.0" || !/^\/usr\/lib\/[a-z0-9_]+-linux-gnu[a-z0-9_]*$/u.test(posix.dirname(libraryPath))) return {
				status: "runtime_unavailable",
				failure: new LinuxHopperPythonError("configuration_unknown", "Cannot determine the matching APT runtime package for " + libraryPath + ". Repair this interpreter's shared runtime before retrying.")
			};
			if (isAborted(signal)) return cancelled();
			const installed = await runPackageManagerCommand(debianPythonLibraryCommand(packageName, isRoot), environment);
			if (installed.status === "failed") return installed;
			if (isAborted(signal)) return cancelled();
			const verified = await inspectLinuxHopperPythonRuntime(environment, signal);
			if (isAborted(signal)) return cancelled();
			if (!verified.ok) return pythonInspectionFailure(verified.error);
			if (verified.value.library.status !== "loadable") return {
				status: "runtime_unavailable",
				failure: linuxHopperPythonUnavailable(verified.value.library)
			};
			return { status: "installed" };
		};
		isAborted = (signal) => signal?.aborted === true;
		cancelledInstall = (cause) => ({
			status: "failed",
			reason: "cancelled",
			cancellationReason: cause
		});
		pythonInspectionFailure = (failure) => failure.reason === "cancelled" ? {
			status: "cancelled",
			cause: failure.cause
		} : {
			status: "runtime_unavailable",
			failure
		};
		withPackagePrivilege = (executable, args, isRoot) => isRoot ? {
			executable,
			args
		} : {
			executable: "pkexec",
			args: [executable, ...args]
		};
		debianPythonLibraryCommand = (packageName, isRoot) => withPackagePrivilege("apt-get", [
			"install",
			"-y",
			packageName
		], isRoot);
		runPackageManagerCommand = async (command, environment) => {
			const output = await execFileBoundedOutput(command.executable, command.args, {
				env: environment,
				limit: PACKAGE_MANAGER_OUTPUT_BYTES
			});
			return output.exitCode === 0 ? { status: "installed" } : {
				status: "failed",
				failure: {
					command: formatCommandForDisplay(command.executable, command.args),
					exitCode: output.exitCode,
					stdout: output.stdout,
					stderr: output.stderr,
					outputTruncated: output.outputTruncated
				}
			};
		};
		formatCommandForDisplay = (executable, args) => [executable, ...args].map((part) => /^[A-Za-z0-9_./:@%+=,-]+$/u.test(part) ? part : JSON.stringify(part)).join(" ");
		linuxPackageManagerCommands = (family, archive, isRoot) => {
			const runtimeDependencies = family === "deb" ? [
				"xvfb",
				"xauth",
				"python3",
				"libx11-6",
				"libxtst6"
			] : family === "rpm" ? [
				"xorg-x11-server-Xvfb",
				"xorg-x11-xauth",
				"python3",
				"libX11",
				"libXtst"
			] : [
				"xorg-server-xvfb",
				"xorg-xauth",
				"python",
				"libx11",
				"libxtst"
			];
			const commands = family === "deb" ? [[
				"apt-get",
				"install",
				"-y",
				"--no-upgrade",
				...runtimeDependencies
			], [
				"apt-get",
				"install",
				"-y",
				archive
			]] : family === "rpm" ? [[
				"dnf",
				"install",
				"-y",
				archive,
				...runtimeDependencies
			]] : [[
				"pacman",
				"-S",
				"--needed",
				"--noconfirm",
				...runtimeDependencies
			], [
				"pacman",
				"-U",
				"--noconfirm",
				archive
			]];
			return commands.map((command) => {
				const executable = command[0];
				if (executable === undefined) throw new Error("package command is empty");
				return withPackagePrivilege(executable, command.slice(1), isRoot);
			});
		};
		packageFamilyFor = (id, idLike) => {
			const identities = new Set([id, ...idLike?.toLowerCase().split(/\s+/u) ?? []]);
			if (identities.has("ubuntu") || identities.has("debian")) return "deb";
			if (identities.has("fedora") || identities.has("rhel")) return "rpm";
			if (identities.has("arch")) return "arch";
			return undefined;
		};
		versionAtLeast = (version, minimum) => version !== undefined && Number.parseInt(version.split(".")[0] ?? "0", 10) >= minimum;
		isAbortCause = (cause) => cause instanceof Error && cause.name === "AbortError";
	})))();
}

//#endregion
//#region dist/application/MacHopperPaths.js
/** Yield renamed bundles from the local filesystem, reading each root only if needed. */
function* localMacHopperRenamedLauncherCandidates(homeDirectory) {
	for (const root of macHopperApplicationRoots(homeDirectory)) yield* macHopperRenamedLauncherCandidates(homeDirectory, new Map([[root, localBundleNames(root)]]));
}
var MAC_HOPPER_APPLICATION_DIRECTORY, MAC_HOPPER_APPLICATION_NAME, MAC_HOPPER_USER_APPLICATIONS_DIRECTORY, MAC_HOPPER_SYSTEM_LAUNCHER, macHopperUserApplicationPath, macHopperApplicationRoots, macHopperCanonicalLauncherCandidates, macHopperRenamedLauncherCandidates, possibleBundleNames, localBundleNames, readMacHopperRenamedLauncherCandidates;
function init_MacHopperPaths() {
	return (init_MacHopperPaths = __esmMin((() => {
		init_callerPath();
		MAC_HOPPER_APPLICATION_DIRECTORY = "/Applications";
		MAC_HOPPER_APPLICATION_NAME = "Hopper Disassembler.app";
		MAC_HOPPER_USER_APPLICATIONS_DIRECTORY = "Applications";
		MAC_HOPPER_SYSTEM_LAUNCHER = posix.join(MAC_HOPPER_APPLICATION_DIRECTORY, MAC_HOPPER_APPLICATION_NAME, "Contents/MacOS/hopper");
		macHopperUserApplicationPath = (homeDirectory) => appendCallerPath(homeDirectory, `${MAC_HOPPER_USER_APPLICATIONS_DIRECTORY}/${MAC_HOPPER_APPLICATION_NAME}`, "darwin");
		macHopperApplicationRoots = (homeDirectory) => [MAC_HOPPER_APPLICATION_DIRECTORY, appendCallerPath(homeDirectory, MAC_HOPPER_USER_APPLICATIONS_DIRECTORY, "darwin")];
		macHopperCanonicalLauncherCandidates = (homeDirectory) => [MAC_HOPPER_SYSTEM_LAUNCHER, appendCallerPath(macHopperUserApplicationPath(homeDirectory), "Contents/MacOS/hopper", "darwin")];
		macHopperRenamedLauncherCandidates = (homeDirectory, bundleNamesByRoot) => macHopperApplicationRoots(homeDirectory).flatMap((root) => [...new Set(bundleNamesByRoot.get(root) ?? [])].filter((name) => /^Hopper.*\.app$/iu.test(name) && name.toLocaleLowerCase("en-US") !== "Hopper Disassembler.app".toLocaleLowerCase("en-US")).sort().map((name) => appendCallerPath(root, `${name}/Contents/MacOS/hopper`, "darwin")));
		possibleBundleNames = (entries) => entries.filter((entry) => entry.isDirectory() || entry.isSymbolicLink()).map(({ name }) => name);
		localBundleNames = (root) => {
			try {
				return possibleBundleNames(readdirSync(root, { withFileTypes: true }));
			} catch (cause) {
				void cause;
				return [];
			}
		};
		readMacHopperRenamedLauncherCandidates = async (homeDirectory) => {
			const bundleNamesByRoot = new Map();
			for (const root of macHopperApplicationRoots(homeDirectory)) {
				try {
					bundleNamesByRoot.set(root, possibleBundleNames(await readdir(root, { withFileTypes: true })));
				} catch (cause) {
					void cause;
				}
			}
			return macHopperRenamedLauncherCandidates(homeDirectory, bundleNamesByRoot);
		};
	})))();
}

//#endregion
//#region dist/application/HopperLauncherDiscovery.js
var hopperLauncherDiscovery;
function init_HopperLauncherDiscovery() {
	return (init_HopperLauncherDiscovery = __esmMin((() => {
		init_LinuxHopper();
		init_MacHopperPaths();
		hopperLauncherDiscovery = (platform, homeDirectory) => {
			if (platform === "darwin") return {
				candidates: macHopperCanonicalLauncherCandidates(homeDirectory),
				probesMacApplicationBundles: true,
				fallback: MAC_HOPPER_SYSTEM_LAUNCHER
			};
			if (platform === "linux") return {
				candidates: linuxHopperLauncherCandidates(homeDirectory),
				probesMacApplicationBundles: false,
				fallback: REA_MANAGED_LINUX_HOPPER_LAUNCHER
			};
			return {
				candidates: [],
				probesMacApplicationBundles: false,
				fallback: MAC_HOPPER_SYSTEM_LAUNCHER
			};
		};
	})))();
}

//#endregion
//#region dist/config/parseConfig.js
var executableAvailable, defaultHopperLauncherPath, nativeAnalysisEnvironment, inspectNativeAnalysisConfiguration, parseConfig;
function init_parseConfig() {
	return (init_parseConfig = __esmMin((() => {
		init_configurationErrors();
		init_result();
		init_environment();
		init_providerStartupTimeout();
		init_homeDirectory();
		init_bridgeMaxRequestBytes();
		init_regexMatchingDeadline();
		init_regexWorkerHeapRequest();
		init_HopperLauncherDiscovery();
		init_MacHopperPaths();
		executableAvailable = (path) => {
			try {
				accessSync(path, constants.X_OK);
				return statSync(path).isFile();
			} catch {
				return false;
			}
		};
		defaultHopperLauncherPath = (platform, homeDirectory, executable = executableAvailable) => {
			const discovery = hopperLauncherDiscovery(platform, homeDirectory);
			for (const candidate of discovery.candidates) if (executable(candidate)) return candidate;
			if (discovery.probesMacApplicationBundles) {
				for (const candidate of localMacHopperRenamedLauncherCandidates(homeDirectory)) if (executable(candidate)) return candidate;
			}
			return discovery.fallback;
		};
		nativeAnalysisEnvironment = (environment) => {
			const { REA_JEB_MCP_TIMEOUT_MS: _jebTimeout, REA_JEB_MCP_URL: _jebUrl, ...appEnvironment } = environment;
			return appEnvironment;
		};
		inspectNativeAnalysisConfiguration = (environment) => {
			const parsed = parseEnvironment(nativeAnalysisEnvironment(environment));
			const issues = parsed.ok ? [] : parsed.error.settings;
			const configuredTimeout = environment.REA_HOPPER_STARTUP_TIMEOUT_MS;
			if (configuredTimeout === undefined) return { issues };
			if (parsed.ok) return {
				issues,
				configuredHopperStartupTimeout: ok(parsed.value.REA_HOPPER_STARTUP_TIMEOUT_MS)
			};
			const timeout = providerStartupTimeoutSchema.safeParse(configuredTimeout);
			return {
				issues,
				configuredHopperStartupTimeout: timeout.success ? ok(timeout.data) : err(new ConfigurationError("Invalid REA environment configuration", {
					cause: timeout.error,
					settings: timeout.error.issues.map(({ message }) => ({
						setting: "REA_HOPPER_STARTUP_TIMEOUT_MS",
						constraint: message
					}))
				}))
			};
		};
		parseConfig = (environment) => {
			const parsed = parseEnvironment(nativeAnalysisEnvironment(environment));
			if (!parsed.ok) return parsed;
			const env = parsed.value;
			return ok({
				...env.REA_MCP_TOOL_FAMILIES === undefined ? {} : { mcpToolFamilies: env.REA_MCP_TOOL_FAMILIES },
				...env.REA_MCP_MAX_RESPONSE_BYTES === undefined ? {} : { mcpMaxResponseBytes: env.REA_MCP_MAX_RESPONSE_BYTES },
				...env.REA_MCP_MAX_INPUT_ELEMENTS === undefined ? {} : { mcpMaxInputElements: env.REA_MCP_MAX_INPUT_ELEMENTS },
				...env.REA_MCP_INPUT_SCHEMA_PROFILE === undefined ? {} : { mcpInputSchemaProfile: env.REA_MCP_INPUT_SCHEMA_PROFILE },
				...env.REA_MCP_OUTPUT_SCHEMA_PROFILE === undefined ? {} : { mcpOutputSchemaProfile: env.REA_MCP_OUTPUT_SCHEMA_PROFILE },
				analysisProvider: env.REA_ANALYSIS_PROVIDER,
				...env.REA_IDA_MCP_CONFIG === undefined ? {} : { idaMcpConfigPath: env.REA_IDA_MCP_CONFIG },
				...env.REA_GHIDRA_PROJECT_PATH === undefined ? {} : { ghidraExistingProject: {
					path: env.REA_GHIDRA_PROJECT_PATH,
					...env.REA_GHIDRA_PROGRAM_NAME === undefined ? {} : { programName: env.REA_GHIDRA_PROGRAM_NAME }
				} },
				ghidraInstallDir: env.GHIDRA_INSTALL_DIR,
				ghidraJavaHome: env.JAVA_HOME,
				ghidraStartupTimeoutMs: env.REA_GHIDRA_STARTUP_TIMEOUT_MS,
				...env.REA_GHIDRA_DECOMPILE_TIMEOUT_SECONDS === undefined ? {} : { ghidraDecompileTimeoutSeconds: env.REA_GHIDRA_DECOMPILE_TIMEOUT_SECONDS },
				...env.REA_GHIDRA_LANGUAGE_ID === undefined ? {} : { ghidraLanguageOverride: {
					languageId: env.REA_GHIDRA_LANGUAGE_ID,
					...env.REA_GHIDRA_COMPILER_SPEC_ID === undefined ? {} : { compilerSpecId: env.REA_GHIDRA_COMPILER_SPEC_ID }
				} },
				...env.REA_GHIDRA_SEED_FILE === undefined ? {} : { ghidraSeedFile: env.REA_GHIDRA_SEED_FILE },
				...env.REA_GHIDRA_DISABLED_ANALYZERS === undefined ? {} : { ghidraDisabledAnalyzers: env.REA_GHIDRA_DISABLED_ANALYZERS },
				...env.REA_GHIDRA_NATIVEAOT_JAR === undefined ? {} : { ghidraNativeAotJar: env.REA_GHIDRA_NATIVEAOT_JAR },
				ilspyCmdPath: env.REA_ILSPY_CMD_PATH,
				hopperLauncherPath: env.HOPPER_LAUNCHER_PATH ?? defaultHopperLauncherPath(process.platform, homeDirectoryFromEnvironment(environment, process.platform)),
				hopperStartupTimeoutMs: env.REA_HOPPER_STARTUP_TIMEOUT_MS,
				hopperTargetPath: env.HOPPER_TARGET_PATH,
				hopperTargetKind: env.HOPPER_TARGET_KIND,
				hopperLoaderArgs: env.loaderArgs,
				logLevel: env.REA_LOG_LEVEL,
				referenceSourcePolicy: { secretPatterns: env.referenceSecretPatterns },
				bridgeMaxRequestBytes: env.REA_BRIDGE_MAX_REQUEST_BYTES === undefined ? DEFAULT_BRIDGE_MAX_REQUEST : {
					maximumBytes: env.REA_BRIDGE_MAX_REQUEST_BYTES,
					source: "setting"
				},
				regexMatchingDeadline: env.REA_REGEX_MATCHING_DEADLINE_MS === undefined ? DEFAULT_REGEX_MATCHING_DEADLINE : {
					deadlineMs: env.REA_REGEX_MATCHING_DEADLINE_MS,
					source: "setting"
				},
				regexWorkerHeapRequest: env.REA_REGEX_WORKER_HEAP_REQUEST_MIB === undefined ? DEFAULT_REGEX_WORKER_HEAP_REQUEST : {
					heapMiB: env.REA_REGEX_WORKER_HEAP_REQUEST_MIB,
					source: "setting"
				}
			});
		};
	})))();
}

//#endregion
//#region dist/main/messages.js
var MCP_CONNECTION_LOST, MCP_VALIDATION_FAILED, MCP_TRANSPORT_ERROR, MCP_CONNECTION_START_FAILED, MCP_SHUTDOWN_FAILED, SERVER_START_FAILED, MCP_HTTP_LISTEN_FAILED;
function init_messages() {
	return (init_messages = __esmMin((() => {
		MCP_CONNECTION_LOST = "Retry the tool call once only when it is safe to repeat or known not to have started. If it may already have changed the target, or it fails again, tell the user REA lost its MCP client connection and ask them to restart the MCP client.";
		MCP_VALIDATION_FAILED = "MCP message validation failed. Check the protocol fields before retrying a message that is safe to repeat. Continue using the connection while it remains responsive.";
		MCP_TRANSPORT_ERROR = "MCP reported an error with unknown connection state. Check whether the client is still connected before following connection-loss recovery.";
		MCP_CONNECTION_START_FAILED = "Retry once. If it fails again, tell the user REA could not start its MCP connection and ask them to restart the MCP client, then run `rea doctor`.";
		MCP_SHUTDOWN_FAILED = "REA could not close cleanly. End the REA process before starting it again.";
		SERVER_START_FAILED = "Do not repeat this startup. Tell the user REA could not start and ask them to restart the MCP client, then run `rea doctor`.";
		MCP_HTTP_LISTEN_FAILED = "REA could not listen for MCP HTTP connections on the selected host and port. Choose another --port or stop the process using it.";
	})))();
}

//#endregion
//#region dist/main/shutdown.js
var createShutdown, reportMcpShutdownFailure, describeShutdownFailure, describeShutdownFailureNode;
function init_shutdown() {
	return (init_shutdown = __esmMin((() => {
		init_analysisErrorBase();
		init_analysisErrorProjection();
		init_messages();
		createShutdown = (input) => {
			const { handle, session, dependencies, serverLogger } = input;
			let shutdownAttempt;
			const cleanupOwners = [
				{
					close: () => handle.close(),
					closed: false
				},
				...input.closeAndroid === undefined ? [] : [{
					close: input.closeAndroid,
					closed: false
				}],
				...input.closeOptionalProviders === undefined ? [] : [{
					close: input.closeOptionalProviders,
					closed: false
				}],
				{
					close: async () => {
						const closed = await session.close({ retainProviderDocuments: true });
						if (!closed.ok) throw closed.error;
					},
					closed: false
				}
			];
			let shutdownUnregistered = false;
			let unregisterShutdown = () => undefined;
			const shutdown = async () => {
				if (shutdownAttempt !== undefined) return shutdownAttempt;
				const pending = cleanupOwners.filter(({ closed }) => !closed);
				const attempt = (async () => {
					session.beginShutdown();
					await handle.prepareShutdown?.();
					const results = await Promise.allSettled(pending.map(async (owner) => {
						await owner.close();
						owner.closed = true;
					}));
					const failures = [];
					for (const result of results) if (result.status === "rejected") failures.push(result.reason);
					if (failures.length === 1) throw failures[0];
					if (failures.length > 1) throw new AggregateError(failures, "Multiple MCP cleanup operations failed");
					if (!shutdownUnregistered) {
						unregisterShutdown();
						shutdownUnregistered = true;
					}
				})();
				shutdownAttempt = attempt;
				void attempt.catch(() => {
					if (shutdownAttempt === attempt) shutdownAttempt = undefined;
				});
				return attempt;
			};
			const requestShutdown = () => {
				shutdown().catch((cause) => {
					reportMcpShutdownFailure(cause, dependencies, serverLogger);
				});
			};
			unregisterShutdown = dependencies.registerShutdown(requestShutdown);
			return {
				shutdown,
				request: requestShutdown
			};
		};
		reportMcpShutdownFailure = (cause, dependencies, serverLogger) => {
			serverLogger.debug({ failure_cause: describeShutdownFailure(cause) }, "MCP shutdown rejected");
			dependencies.setExitCode(1);
			serverLogger.error(MCP_SHUTDOWN_FAILED);
			dependencies.writeStderr(`${MCP_SHUTDOWN_FAILED}\n`);
			if (cause instanceof AnalysisError) dependencies.writeStderr(`${projectAnalysisError(cause).message}\n`);
		};
		describeShutdownFailure = (cause) => describeShutdownFailureNode(cause, new WeakSet());
		describeShutdownFailureNode = (cause, active) => {
			if (typeof cause === "object" && cause !== null) {
				if (active.has(cause)) return { type: "cyclic_error" };
				active.add(cause);
			}
			try {
				if (cause instanceof AnalysisError) return { analysis_error: projectAnalysisError(cause) };
				if (cause instanceof Error) {
					const code = "code" in cause ? cause.code : undefined;
					return {
						name: cause.name,
						message: cause.message,
						...typeof code === "string" || typeof code === "number" && Number.isFinite(code) ? { code } : {},
						...cause instanceof AggregateError ? { errors: cause.errors.map((error) => describeShutdownFailureNode(error, active)) } : {}
					};
				}
				if (cause === null || typeof cause === "string" || typeof cause === "boolean" || typeof cause === "number" && Number.isFinite(cause)) return {
					type: cause === null ? "null" : typeof cause,
					value: cause
				};
				return { type: typeof cause };
			} finally {
				if (typeof cause === "object" && cause !== null) active.delete(cause);
			}
		};
	})))();
}

//#endregion
//#region dist/main/reportMcpTransportError.js
var transportSystemCode, reportMcpTransportError;
function init_reportMcpTransportError() {
	return (init_reportMcpTransportError = __esmMin((() => {
		init_streamableHttpListenError();
		init_messages();
		transportSystemCode = (error) => {
			if (error instanceof StreamableHttpListenError) {
				const failure = error.classification.ok ? error.classification.value : error.classification.error;
				return "systemCode" in failure ? failure.systemCode : undefined;
			}
			if (!(error instanceof Error) || !("code" in error)) return undefined;
			return typeof error.code === "string" ? error.code : undefined;
		};
		reportMcpTransportError = (error, logger, writeStderr) => {
			const code = transportSystemCode(error);
			const diagnostic = error instanceof z.ZodError ? {
				kind: "validation_error",
				message: MCP_VALIDATION_FAILED
			} : code === "EPIPE" || code === "ECONNRESET" ? {
				kind: "connection_lost",
				message: MCP_CONNECTION_LOST
			} : {
				kind: "unknown",
				message: MCP_TRANSPORT_ERROR
			};
			logger.error({ kind: diagnostic.kind }, diagnostic.message);
			writeStderr(`${diagnostic.message}\n`);
		};
	})))();
}

//#endregion
//#region dist/main/OwnedMcpServers.js
var OwnedMcpServers;
function init_OwnedMcpServers() {
	return (init_OwnedMcpServers = __esmMin((() => {
		OwnedMcpServers = class {
			servers = new Map();
			accepting = true;
			create(factory) {
				if (!this.accepting) throw new Error("MCP connection is closed");
				const server = factory();
				const close = server.close.bind(server);
				const ownedClose = async () => {
					await close();
					this.servers.delete(server);
				};
				this.servers.set(server, ownedClose);
				server.close = ownedClose;
				return server;
			}
			/** Seal publication before snapshotting; failed close capabilities stay owned. */
			closeAll() {
				this.accepting = false;
				return Promise.allSettled([...this.servers.values()].map((close) => Promise.resolve().then(close)));
			}
		};
	})))();
}

//#endregion
export { createShutdown as a, MCP_CONNECTION_START_FAILED as c, init_messages as d, init_parseConfig as f, reportMcpTransportError as i, MCP_HTTP_LISTEN_FAILED as l, init_OwnedMcpServers as n, init_shutdown as o, parseConfig as p, init_reportMcpTransportError as r, reportMcpShutdownFailure as s, OwnedMcpServers as t, SERVER_START_FAILED as u };