import { __esmMin } from "./rolldown-runtime-DXoylpqc.js";
import { ArtifactReaderFailure, init_ArtifactReader } from "./ArtifactResourceScope-4VmB4j-R.js";
import { init_readFileHandleChunks, readFileHandleChunks } from "./readFileHandleChunks-C2v9unXi.js";
import { z } from "zod";

//#region dist/domain/fileSnapshotObservation.js
var byteCount, sha256, fileSnapshotPartialObservationSchema;
function init_fileSnapshotObservation() {
	return (init_fileSnapshotObservation = __esmMin((() => {
		byteCount = z.number().int().nonnegative().safe();
		sha256 = z.string().regex(/^[a-f0-9]{64}$/u);
		fileSnapshotPartialObservationSchema = z.discriminatedUnion("kind", [z.strictObject({
			kind: z.literal("file-snapshot-hash"),
			path: z.string().min(1).nullable(),
			sha256: sha256.nullable(),
			bytes: byteCount
		}), z.strictObject({
			kind: z.literal("file-snapshot-read"),
			path: z.string().min(1).nullable(),
			admitted_sha256: sha256.nullable(),
			capture: z.discriminatedUnion("status", [z.strictObject({
				status: z.literal("captured"),
				bytes: byteCount
			}), z.strictObject({
				status: z.literal("over-capacity"),
				source_bytes_at_least: byteCount,
				maximum_bytes: byteCount
			})])
		})]);
	})))();
}

//#endregion
//#region dist/artifacts/readArtifactFileChunks.js
var readArtifactFileChunks;
function init_readArtifactFileChunks() {
	return (init_readArtifactFileChunks = __esmMin((() => {
		init_readFileHandleChunks();
		init_ArtifactReader();
		readArtifactFileChunks = (handle, options = {}) => readFileHandleChunks(handle, {
			...options,
			cancellationFailure: (reason) => new ArtifactReaderFailure("cancelled", "Artifact file read cancelled", { cause: reason })
		});
	})))();
}

//#endregion
export { fileSnapshotPartialObservationSchema, init_fileSnapshotObservation, init_readArtifactFileChunks, readArtifactFileChunks };