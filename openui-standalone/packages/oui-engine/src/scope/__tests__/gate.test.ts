import { existsSync, mkdirSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { importEngagements, type Engagement } from "../engagements";
import { createScopeGate } from "../gate";
import { NETWORK_BINARIES, READ_DEFAULTS, TARGETED_DEFAULTS } from "../targeted-defaults";

let root: string;
let dir: string;
let auditFile: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "oui-scope-"));
  dir = join(root, "engagements");
  auditFile = join(root, "data", "scope-audit.jsonl");
  mkdirSync(dir, { recursive: true });
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const NOW = new Date("2026-12-04T12:00:00Z");

function engagement(over: Partial<Engagement> = {}): Engagement {
  return {
    id: "client-x-2026",
    approved_by: "tester",
    purpose: "authorized assessment",
    created_at: "2026-11-30T00:00:00Z",
    expires_at: "2026-12-31T00:00:00Z",
    targets: ["10.20.0.0/16", "*.client-x.example"],
    allow: { targeted: true, read: true },
    ...over,
  };
}

function put(file: string, value: unknown): void {
  writeFileSync(join(dir, file), typeof value === "string" ? value : JSON.stringify(value));
}

function auditLines(): Record<string, unknown>[] {
  if (!existsSync(auditFile)) return [];
  return readFileSync(auditFile, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Record<string, unknown>);
}

const gate = () => createScopeGate({ dir, auditFile });

describe("scope gate", () => {
  it("no engagements: a call with targets is denied", () => {
    const d = gate().check({ path: "nmap.scan", targets: ["10.20.3.4"], network: true }, NOW);
    expect(d).toEqual({ allowed: false, reason: "no engagement covers 10.20.3.4" });
  });

  it("a missing engagement directory denies", () => {
    const g = createScopeGate({ dir: join(root, "absent"), auditFile });
    expect(
      g.check({ path: "x.y", targets: ["a.client-x.example"], network: true }, NOW).allowed,
    ).toBe(false);
  });

  it("a covering, unexpired engagement allows and names the engagement", () => {
    put("x.json", engagement());
    const g = gate();
    expect(g.check({ path: "nmap.scan", targets: ["10.20.3.4"], network: true }, NOW)).toEqual({
      allowed: true,
      engagement: "client-x-2026",
    });
    expect(
      g.check({ path: "web.read", targets: ["https://a.client-x.example/x"], network: true }, NOW),
    ).toEqual({ allowed: true, engagement: "client-x-2026" });
  });

  it("one engagement must cover every target", () => {
    put("a.json", engagement({ id: "a", targets: ["10.20.0.0/16"] }));
    put("b.json", engagement({ id: "b", targets: ["*.client-x.example"] }));
    const d = gate().check(
      { path: "x.y", targets: ["10.20.3.4", "a.client-x.example"], network: true },
      NOW,
    );
    expect(d).toEqual({
      allowed: false,
      reason: "no engagement covers 10.20.3.4, a.client-x.example",
    });
  });

  it("allow.targeted false: denied even if the target matches", () => {
    put("x.json", engagement({ allow: { targeted: false, read: true } }));
    const d = gate().check({ path: "nmap.scan", targets: ["10.20.3.4"], network: true }, NOW);
    expect(d.allowed).toBe(false);
  });

  it("a read call with targets needs allow.read, not allow.targeted", () => {
    put("x.json", engagement({ allow: { targeted: true, read: false } }));
    const g = gate();
    const call = { path: "webcrawl.web_search", targets: ["a.client-x.example"], network: true };
    expect(g.check({ ...call, kind: "read" }, NOW).allowed).toBe(false);
    expect(g.check(call, NOW).allowed).toBe(true);
  });

  it("expires_at in the past: ignored (deny)", () => {
    put("x.json", engagement({ expires_at: "2026-12-01T00:00:00Z" }));
    const d = gate().check({ path: "x.y", targets: ["10.20.3.4"], network: true }, NOW);
    expect(d.allowed).toBe(false);
  });

  it("expiry is checked against the call time, not the load time", () => {
    put("x.json", engagement({ expires_at: "2026-12-04T13:00:00Z" }));
    const g = gate();
    const call = { path: "x.y", targets: ["10.20.3.4"], network: true };
    expect(g.check(call, NOW).allowed).toBe(true);
    expect(g.check(call, new Date("2026-12-04T13:00:01Z")).allowed).toBe(false);
  });

  it("a malformed file is ignored, and the others still load", () => {
    put("a-bad.json", "{ not json");
    put("b-no-targets.json", { ...engagement({ id: "b" }), targets: "10.20.0.0/16" });
    put("c-bad-expiry.json", engagement({ id: "c", expires_at: "someday" }));
    put("d-good.json", engagement({ id: "good" }));
    put("e-array.json", [engagement({ id: "e" })]);
    const d = gate().check({ path: "x.y", targets: ["10.20.3.4"], network: true }, NOW);
    expect(d).toEqual({ allowed: true, engagement: "good" });
  });

  it("a malformed engagement alone denies", () => {
    const { expires_at: _drop, ...noExpiry } = engagement();
    put("x.json", noExpiry);
    expect(gate().check({ path: "x.y", targets: ["10.20.3.4"], network: true }, NOW).allowed).toBe(
      false,
    );
  });

  it('"*" matches only when the engagement has unrestricted true', () => {
    put("x.json", engagement({ targets: ["*"] }));
    const call = { path: "x.y", targets: ["anything.example"], network: true };
    expect(gate().check(call, NOW).allowed).toBe(false);
    put("x.json", engagement({ targets: ["*"], unrestricted: true }));
    expect(createScopeGate({ dir, auditFile }).check(call, NOW)).toEqual({
      allowed: true,
      engagement: "client-x-2026",
    });
  });

  it('a non-unrestricted "*" stops the scan, as in scope.mjs', () => {
    put("x.json", engagement({ targets: ["*", "a.example"] }));
    const d = gate().check({ path: "x.y", targets: ["a.example"], network: true }, NOW);
    expect(d.allowed).toBe(false);
  });

  it("network true with no targets (read kind) needs allow.read", () => {
    const call = { path: "webcrawl.web_search", targets: [], network: true, kind: "read" as const };
    expect(gate().check(call, NOW)).toEqual({
      allowed: false,
      reason: "no engagement permits read calls",
    });
    put(
      "x.json",
      engagement({ targets: ["*"], unrestricted: true, allow: { read: false, targeted: true } }),
    );
    expect(createScopeGate({ dir, auditFile }).check(call, NOW).allowed).toBe(false);
    put("x.json", engagement({ targets: ["*"], unrestricted: true, allow: { read: true } }));
    expect(createScopeGate({ dir, auditFile }).check(call, NOW).allowed).toBe(true);
  });

  it('a targetless read needs an engagement whose targets cover "search-engine", as in scope.mjs', () => {
    put("x.json", engagement({ allow: { read: true } }));
    const call = { path: "webcrawl.web_search", targets: [], network: true, kind: "read" as const };
    expect(gate().check(call, NOW).allowed).toBe(false);
    put("x.json", engagement({ targets: ["search-engine"], allow: { read: true } }));
    expect(createScopeGate({ dir, auditFile }).check(call, NOW).allowed).toBe(true);
  });

  it("network true with no targets and no kind is targeted, so it is denied (scope.mjs)", () => {
    put(
      "x.json",
      engagement({ targets: ["*"], unrestricted: true, allow: { read: true, targeted: true } }),
    );
    const d = gate().check({ path: "gh.run", targets: [], network: true }, NOW);
    expect(d).toEqual({ allowed: false, reason: "targeted tool without a resolvable target" });
  });

  it("network false with no targets is allowed without an engagement", () => {
    const d = gate().check({ path: "fs.read", targets: [], network: false }, NOW);
    expect(d).toEqual({ allowed: true, engagement: "" });
  });

  it("network false with targets is still gated", () => {
    const d = gate().check({ path: "x.y", targets: ["a.client-x.example"], network: false }, NOW);
    expect(d.allowed).toBe(false);
  });

  it("local targets need no engagement coverage, but a targeted call with only local targets is denied", () => {
    put("x.json", engagement());
    const g = gate();
    expect(
      g.check({ path: "x.y", targets: ["http://127.0.0.1:3000/", "10.20.3.4"], network: true }, NOW)
        .allowed,
    ).toBe(true);
    expect(g.check({ path: "x.y", targets: ["localhost"], network: true }, NOW)).toEqual({
      allowed: false,
      reason: "targeted tool without a resolvable target",
    });
  });

  it("an unresolvable target denies the whole call", () => {
    put("x.json", engagement({ targets: ["*"], unrestricted: true }));
    const d = gate().check({ path: "x.y", targets: ["10.20.3.4", "intranet"], network: true }, NOW);
    expect(d).toEqual({ allowed: false, reason: "unresolvable target intranet" });
  });

  it("new and edited engagement files apply without a restart", () => {
    const g = gate();
    const call = { path: "x.y", targets: ["10.20.3.4"], network: true };
    expect(g.check(call, NOW).allowed).toBe(false);
    put("x.json", engagement());
    expect(g.check(call, NOW).allowed).toBe(true);
    // an in-place edit (directory mtime unchanged) still applies
    put("x.json", engagement({ targets: ["10.99.0.0/16"] }));
    utimesSync(join(dir, "x.json"), new Date(), new Date(Date.now() + 5_000));
    expect(g.check(call, NOW).allowed).toBe(false);
  });

  it("every decision appends one JSON line {ts, path, targets, allowed, engagement|reason}", () => {
    put("x.json", engagement());
    const g = gate();
    g.check({ path: "nmap.scan", targets: ["10.20.3.4"], network: true }, NOW);
    g.check({ path: "nmap.scan", targets: ["8.8.8.8"], network: true }, NOW);
    g.check({ path: "fs.read", targets: [], network: false }, NOW);
    const lines = auditLines();
    expect(lines).toHaveLength(3);
    expect(lines[0]).toEqual({
      ts: NOW.toISOString(),
      path: "nmap.scan",
      kind: "targeted",
      targets: ["10.20.3.4"],
      allowed: true,
      engagement: "client-x-2026",
    });
    expect(lines[1]).toEqual({
      ts: NOW.toISOString(),
      path: "nmap.scan",
      kind: "targeted",
      targets: ["8.8.8.8"],
      allowed: false,
      reason: "no engagement covers 8.8.8.8",
    });
    expect(lines[2]).toEqual({
      ts: NOW.toISOString(),
      path: "fs.read",
      kind: "local",
      targets: [],
      allowed: true,
      reason: "local call",
    });
  });

  it("denies when the audit line cannot be written", () => {
    put("x.json", engagement());
    writeFileSync(join(root, "blocker"), "");
    const g = createScopeGate({ dir, auditFile: join(root, "blocker", "audit.jsonl") });
    const d = g.check({ path: "nmap.scan", targets: ["10.20.3.4"], network: true }, NOW);
    expect(d.allowed).toBe(false);
    expect(d.allowed === false && d.reason).toMatch(/^scope audit failed/);
  });
});

describe("importEngagements", () => {
  it("copies valid files, skips malformed ones with reasons, and never copies the audit log", async () => {
    const from = join(root, "from");
    const to = join(root, "to");
    mkdirSync(from);
    writeFileSync(join(from, "good.json"), JSON.stringify(engagement({ id: "good" })));
    writeFileSync(join(from, "bad.json"), "{ nope");
    writeFileSync(join(from, "scope-audit.jsonl"), '{"at":"x"}\n');
    writeFileSync(join(from, "README.md"), "# Engagements\n");
    const result = await importEngagements(from, to);
    expect(result.imported).toEqual(["good.json"]);
    expect(result.skipped).toHaveLength(1);
    expect(result.skipped[0]!.file).toBe("bad.json");
    expect(result.skipped[0]!.reason).toMatch(/invalid JSON/);
    expect(await readdir(to)).toEqual(["good.json"]);
    expect(JSON.parse(readFileSync(join(to, "good.json"), "utf8"))).toMatchObject({ id: "good" });
  });

  it("never overwrites an existing engagement", async () => {
    const from = join(root, "from");
    mkdirSync(from);
    writeFileSync(join(from, "x.json"), JSON.stringify(engagement({ id: "new" })));
    put("x.json", engagement({ id: "old" }));
    const result = await importEngagements(from, dir);
    expect(result.imported).toEqual([]);
    expect(result.skipped).toEqual([
      { file: "x.json", reason: "already exists in the destination" },
    ]);
    expect(JSON.parse(readFileSync(join(dir, "x.json"), "utf8"))).toMatchObject({ id: "old" });
  });

  it("a missing source directory imports nothing", async () => {
    expect(await importEngagements(join(root, "absent"), join(root, "to"))).toEqual({
      imported: [],
      skipped: [],
    });
  });
});

describe("targeted defaults", () => {
  it("carries the gateway's TARGETED table, READ table and NETWORK_BINARIES in full", () => {
    expect(TARGETED_DEFAULTS).toEqual({
      "cli-bridge": {
        scan_ports: ["target"],
        fingerprint_web: ["url"],
        scan_web_server: ["url"],
        scan_templates: ["url"],
        fuzz_paths: ["url"],
        enum_paths: ["url"],
        scan_sqli: ["url"],
      },
      webcrawl: {
        web_read: ["url"],
        web_map: ["url"],
        web_crawl: ["url"],
        web_extract: ["url"],
        web_parse: ["url"],
      },
    });
    expect(READ_DEFAULTS).toEqual({
      webcrawl: { web_search: ["query"], web_rerank: ["query"] },
      "cli-bridge": { searx_search: ["query"], cli_hub_install: ["name"] },
      "api-anything": { find_sites: ["query"], list_sites: [] },
      alterego: { browser_navigate: ["url"], browser_snapshot: ["url_contains"] },
    });
    expect([...NETWORK_BINARIES].sort()).toEqual(
      ["ffuf", "gh", "gobuster", "nikto", "nmap", "nuclei", "sqlmap", "whatweb", "yt-dlp"].sort(),
    );
  });
});
