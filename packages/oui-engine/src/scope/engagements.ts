import { readdirSync, readFileSync, statSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

// The user's engagement format, unchanged (codemode/engagements/README.md).
export interface Engagement {
  id: string;
  approved_by: string;
  purpose: string;
  created_at: string;
  expires_at: string;
  targets: string[]; // exact host, "*.suffix", IPv4 CIDR, or "*" only with unrestricted
  unrestricted?: boolean;
  allow: { targeted?: boolean; read?: boolean };
}
export type ScopeDecision =
  { allowed: true; engagement: string } | { allowed: false; reason: string };
/**
 * `kind` extends B5 to mirror scope.mjs: "targeted" (the default) needs `allow.targeted` and at least
 * one resolvable non-local target; "read" needs `allow.read`.
 */
export type ScopeKind = "targeted" | "read";
export interface ScopeCall {
  path: string;
  targets: string[];
  network: boolean;
  kind?: ScopeKind;
}
export interface ScopeGate {
  check(call: ScopeCall, now?: Date): ScopeDecision; // also audits
}

const MAX_FILE_BYTES = 256 * 1024;

const engagementSchema = z.object({
  id: z.string().min(1),
  approved_by: z.string(),
  purpose: z.string(),
  created_at: z.string(),
  expires_at: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "expires_at is not a date"),
  targets: z.array(z.string()),
  unrestricted: z.boolean().optional(),
  allow: z.object({ targeted: z.boolean().optional(), read: z.boolean().optional() }),
});

/** Parse one engagement file's text. Returns the engagement or the reason it is malformed. */
export function parseEngagement(
  text: string,
): { ok: true; engagement: Engagement } | { ok: false; reason: string } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (error) {
    return { ok: false, reason: "invalid JSON: " + (error as Error).message };
  }
  const result = engagementSchema.safeParse(json);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      ok: false,
      reason:
        "invalid engagement: " +
        (issue ? `${issue.path.join(".") || "(root)"}: ${issue.message}` : "unknown"),
    };
  }
  return { ok: true, engagement: result.data };
}

/** scope.mjs: an engagement is expired when expires_at is strictly before now. */
export function isActive(engagement: Engagement, now: Date): boolean {
  return Date.parse(engagement.expires_at) >= now.getTime();
}

function engagementFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
}

/**
 * Loads every well-formed engagement in `dir`, re-reading only when the directory or any engagement
 * file changes (mtime or size), so new and edited engagements apply without a restart. Expiry is not
 * applied here; the gate checks it against each call's time. Any read failure yields no engagements.
 */
export class EngagementStore {
  private signature: string | null = null;
  private cached: Engagement[] = [];

  constructor(private readonly dir: string) {}

  load(): Engagement[] {
    let signature: string;
    let files: string[];
    try {
      const dirStat = statSync(this.dir);
      files = engagementFiles(this.dir);
      const parts = [String(dirStat.mtimeMs)];
      for (const file of files) {
        const s = statSync(join(this.dir, file));
        parts.push(`${file}:${s.mtimeMs}:${s.size}`);
      }
      signature = parts.join("|");
    } catch {
      this.signature = null;
      this.cached = [];
      return [];
    }
    if (signature === this.signature) return this.cached;
    const out: Engagement[] = [];
    for (const file of files) {
      try {
        const path = join(this.dir, file);
        if (statSync(path).size > MAX_FILE_BYTES) continue;
        const parsed = parseEngagement(readFileSync(path, "utf8"));
        if (parsed.ok) out.push(parsed.engagement);
      } catch {
        // unreadable: ignored (deny)
      }
    }
    this.signature = signature;
    this.cached = out;
    return out;
  }
}

/**
 * Copy well-formed engagement files (`*.json`) from `fromDir` into `toDir`. Malformed files and
 * files that already exist in `toDir` are skipped with a reason. Nothing else (the audit log,
 * READMEs) is ever copied.
 */
export async function importEngagements(
  fromDir: string,
  toDir: string,
): Promise<{ imported: string[]; skipped: { file: string; reason: string }[] }> {
  const imported: string[] = [];
  const skipped: { file: string; reason: string }[] = [];
  let names: string[];
  try {
    names = (await readdir(fromDir)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return { imported, skipped };
  }
  for (const file of names) {
    let text: string;
    try {
      text = await readFile(join(fromDir, file), "utf8");
    } catch (error) {
      skipped.push({ file, reason: "unreadable: " + (error as Error).message });
      continue;
    }
    if (Buffer.byteLength(text) > MAX_FILE_BYTES) {
      skipped.push({ file, reason: "file too large" });
      continue;
    }
    const parsed = parseEngagement(text);
    if (!parsed.ok) {
      skipped.push({ file, reason: parsed.reason });
      continue;
    }
    await mkdir(toDir, { recursive: true, mode: 0o700 });
    try {
      await writeFile(join(toDir, file), text, { flag: "wx", mode: 0o600 });
      imported.push(file);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      skipped.push({
        file,
        reason:
          code === "EEXIST"
            ? "already exists in the destination"
            : "write failed: " + (error as Error).message,
      });
    }
  }
  return { imported, skipped };
}
