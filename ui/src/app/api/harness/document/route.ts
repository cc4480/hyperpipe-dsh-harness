import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, realpath, stat } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, extname, isAbsolute, join, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { harnessWorkspaceDir } from "@/lib/harness";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OFFICE = new Set([".docx", ".doc", ".odt", ".rtf", ".xlsx", ".xls", ".ods", ".pptx", ".ppt", ".odp"]);
const MIME: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".bmp": "image/bmp", ".ico": "image/x-icon", ".avif": "image/avif",
  ".pdf": "application/pdf", ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
  ".md": "text/plain; charset=utf-8", ".json": "application/json", ".csv": "text/csv; charset=utf-8",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav",
};
const MAX_TEXT = 5 * 1024 * 1024;

function roots(): string[] {
  const extra = (process.env.DOCUMENT_ROOTS ?? "").split(":").filter(Boolean);
  // The harness workspace picker can open any directory under the user's
  // home, so the previewer must be able to read what the Files tab shows.
  return [harnessWorkspaceDir(), join(homedir(), "hyperpipe-dsh"), homedir(), tmpdir(), ...extra].map((r) => resolve(r));
}

async function safePath(p: string): Promise<string> {
  const abs = isAbsolute(p) ? p : resolve(harnessWorkspaceDir(), p);
  const real = await realpath(abs);
  const ok = await Promise.all(
    roots().map(async (r) => {
      const rr = await realpath(r).catch(() => r);
      return real === rr || real.startsWith(rr + sep);
    }),
  );
  if (!ok.some(Boolean)) throw Object.assign(new Error("path outside allowed workspace roots"), { status: 403 });
  return real;
}

function run(cmd: string, args: string[], timeout: number): Promise<void> {
  return new Promise((res, rej) =>
    execFile(cmd, args, { timeout }, (err, _o, stderr) => (err ? rej(new Error(String(stderr || err.message))) : res())),
  );
}

async function convertToPdf(file: string, mtimeMs: number): Promise<string> {
  const key = createHash("sha1").update(`${file}:${mtimeMs}`).digest("hex").slice(0, 16);
  const dir = join(tmpdir(), "studio-doc-preview", key);
  const out = join(dir, basename(file, extname(file)) + ".pdf");
  if (await stat(out).then(() => true, () => false)) return out;
  await mkdir(dir, { recursive: true });
  const bin = process.env.SOFFICE_BIN || "soffice";
  await run(
    bin,
    [`-env:UserInstallation=file://${join(tmpdir(), "studio-doc-preview", "lo-profile")}`, "--headless", "--norestore",
      "--convert-to", "pdf", "--outdir", dir, file],
    120_000,
  );
  await stat(out);
  return out;
}

// GET /api/harness/document?path=...&mode=info|raw|text|download|pdf
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const p = sp.get("path") ?? "";
  const mode = sp.get("mode") ?? "raw";
  if (!p) return Response.json({ error: "path required" }, { status: 400 });
  try {
    const file = await safePath(p);
    const st = await stat(file);
    if (!st.isFile()) return Response.json({ error: "not a file" }, { status: 400 });
    const ext = extname(file).toLowerCase();
    const name = basename(file);
    if (mode === "info") {
      return Response.json({
        path: file, name, ext, size: st.size, mtimeMs: st.mtimeMs, office: OFFICE.has(ext),
        convertible: OFFICE.has(ext) && (await stat("/usr/bin/soffice").then(() => true, () => !!process.env.SOFFICE_BIN)),
      });
    }
    if (mode === "text") {
      const buf = await readFile(file);
      const slice = buf.subarray(0, MAX_TEXT);
      return Response.json({ text: slice.toString("utf8"), truncated: buf.length > MAX_TEXT, size: st.size });
    }
    let target = file;
    let type = MIME[ext] ?? "application/octet-stream";
    if (mode === "pdf") {
      if (ext !== ".pdf") {
        if (!OFFICE.has(ext)) return Response.json({ error: "not convertible" }, { status: 415 });
        try {
          target = await convertToPdf(file, st.mtimeMs);
        } catch (e) {
          return Response.json({ error: `conversion failed: ${(e as Error).message.slice(0, 300)}` }, { status: 501 });
        }
      }
      type = "application/pdf";
    }
    const ts = await stat(target);
    const headers: Record<string, string> = {
      "content-type": type,
      "content-length": String(ts.size),
      "cache-control": "no-store",
      // untrusted html/svg must not run scripts with Studio's origin privileges
      "content-security-policy": "sandbox allow-scripts",
      "x-content-type-options": "nosniff",
    };
    if (mode === "download") {
      headers["content-disposition"] = `attachment; filename*=UTF-8''${encodeURIComponent(name)}`;
      headers["content-type"] = "application/octet-stream";
    } else headers["content-disposition"] = `inline; filename*=UTF-8''${encodeURIComponent(basename(target))}`;
    return new Response(Readable.toWeb(createReadStream(target)) as ReadableStream, { headers });
  } catch (e) {
    const err = e as NodeJS.ErrnoException & { status?: number };
    const status = err.status ?? (err.code === "ENOENT" ? 404 : 500);
    return Response.json({ error: err.message }, { status });
  }
}
