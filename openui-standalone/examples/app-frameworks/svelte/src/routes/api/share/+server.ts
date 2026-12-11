import { json } from "@sveltejs/kit";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const MAX_BODY_BYTES = 2_000_000;

// Read at most `limit` bytes, so an oversized or chunked body is refused
// before it is buffered whole. Returns null when the body is too large.
async function readBody(request: Request, limit: number): Promise<string | null> {
	if (Number(request.headers.get("content-length") ?? 0) > limit) return null;
	if (!request.body) return "";
	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > limit) {
			await reader.cancel();
			return null;
		}
		chunks.push(value);
	}
	return Buffer.concat(chunks).toString("utf8");
}

// Save a conversation server-side and hand back an id for a share link.
// File-backed store under <app>/data/shares/<id>.json — deliberately simple.
// Anyone who can reach this route can write a share, so put it behind your
// app's auth and a rate limit before deploying it publicly.
export async function POST({ request }: { request: Request }) {
	const raw = await readBody(request, MAX_BODY_BYTES);
	if (raw === null) {
		return json({ error: "conversation too large to share" }, { status: 413 });
	}
	let body: { title?: unknown; messages?: unknown } | null = null;
	try {
		body = JSON.parse(raw);
	} catch {
		body = null;
	}
	if (!body || !Array.isArray(body.messages)) {
		return json({ error: "messages array required" }, { status: 400 });
	}
	const title = typeof body.title === "string" ? body.title.slice(0, 200) : "Shared dashboard";
	const payload = JSON.stringify({ title, messages: body.messages });
	// 96 random bits: share links cannot be guessed or enumerated
	const id = randomBytes(12).toString("hex");
	const dir = join(process.cwd(), "data", "shares");
	await mkdir(dir, { recursive: true });
	await writeFile(join(dir, `${id}.json`), payload, "utf8");
	return json({ id });
}
