import { json } from "@sveltejs/kit";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Save a conversation server-side and hand back an id for a share link.
// File-backed store under <app>/data/shares/<id>.json — deliberately simple.
export async function POST({ request }: { request: Request }) {
	const body = (await request.json().catch(() => null)) as {
		title?: string;
		messages?: unknown;
	} | null;
	if (!body || !Array.isArray(body.messages)) {
		return json({ error: "messages array required" }, { status: 400 });
	}
	const payload = JSON.stringify({ title: body.title ?? "Shared dashboard", messages: body.messages });
	if (payload.length > 2_000_000) {
		return json({ error: "conversation too large to share" }, { status: 413 });
	}
	const id = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
	const dir = join(process.cwd(), "data", "shares");
	await mkdir(dir, { recursive: true });
	await writeFile(join(dir, `${id}.json`), payload, "utf8");
	return json({ id });
}
