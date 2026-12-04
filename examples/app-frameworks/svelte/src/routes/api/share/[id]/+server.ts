import { json } from "@sveltejs/kit";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET({ params }: { params: { id: string } }) {
	if (!/^[a-z0-9]{6,16}$/i.test(params.id)) {
		return json({ error: "bad id" }, { status: 400 });
	}
	try {
		const raw = await readFile(join(process.cwd(), "data", "shares", `${params.id}.json`), "utf8");
		return json(JSON.parse(raw));
	} catch {
		return json({ error: "not found" }, { status: 404 });
	}
}
