import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// P7 (IP part): harness-proxy.cjs must derive the upstream host dynamically
// (env override -> Tailscale interface -> loopback), never hardcode it.
// The script only listens when run as main (require.main === module), so
// requiring it here binds no port and never touches the live proxy.
// Token handling (DSH_LAUNCH_TOKEN_FILE) is unchanged; tests use a
// synthetic token only and never read or print a real credential.

const tmp = mkdtempSync(path.join(tmpdir(), "sa-p7ip-proxy-"));
const logFile = path.join(tmp, "web.log");
const tokenFile = path.join(tmp, "launch-token");
const FAKE_TOKEN = "x".repeat(40); // synthetic test value, not a real credential
writeFileSync(logFile, "");
// harness-proxy.cjs captures HARNESS_WEB_LOG into LOGS at require time; point
// it at the temp log BEFORE requiring so tests never scrape a live log.
process.env.HARNESS_WEB_LOG = logFile;

const nodeRequire = createRequire(import.meta.url);
const proxy = nodeRequire("../../scripts/harness-proxy.cjs") as {
  isTailnetIPv4: (address: string) => boolean;
  tailscaleHost: (interfaces?: Record<string, unknown>) => string | null;
  upstreamHost: (env?: Record<string, string | undefined>, interfaces?: Record<string, unknown>) => string;
  stableTokenFileUrl: () => URL | null;
  harnessUrl: () => URL;
};

const entry = (address: string, family = "IPv4", internal = false) => ({
  address,
  netmask: "255.255.255.255",
  family,
  mac: "00:00:00:00:00:00",
  internal,
  cidr: `${address}/32`,
});
const tsIfaces = (address: string, internal = false) => ({
  tailscale0: [entry(address, "IPv4", internal)],
});

const ENV_KEYS = [
  "HARNESS_URL",
  "HARNESS_UPSTREAM_HOST",
  "HARNESS_UPSTREAM_PORT",
  "DSH_LAUNCH_TOKEN_FILE",
  "HARNESS_WEB_LOG",
] as const;
const saved: Record<string, string | undefined> = {};
for (const k of ENV_KEYS) saved[k] = process.env[k];

afterAll(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  rmSync(tmp, { recursive: true, force: true });
});

beforeEach(() => {
  for (const k of ENV_KEYS) delete process.env[k];
  process.env.HARNESS_WEB_LOG = logFile;
  writeFileSync(logFile, "");
  writeFileSync(tokenFile, FAKE_TOKEN);
});

describe("source regression (P7)", () => {
  it("has no hardcoded tailnet IP fallback", () => {
    const src = readFileSync(new URL("../../scripts/harness-proxy.cjs", import.meta.url), "utf8");
    expect(src).not.toContain("100.87.170.35");
    expect(src).not.toMatch(/\|\|\s*"100\.\d/);
  });

  it("exports the derivation helpers for tests", () => {
    expect(typeof proxy.upstreamHost).toBe("function");
    expect(typeof proxy.tailscaleHost).toBe("function");
    expect(typeof proxy.isTailnetIPv4).toBe("function");
    expect(typeof proxy.harnessUrl).toBe("function");
    expect(typeof proxy.stableTokenFileUrl).toBe("function");
  });
});

describe("isTailnetIPv4", () => {
  it("accepts the CGNAT 100.64.0.0/10 range only", () => {
    expect(proxy.isTailnetIPv4("100.64.0.0")).toBe(true);
    expect(proxy.isTailnetIPv4("100.127.255.255")).toBe(true);
    expect(proxy.isTailnetIPv4("100.101.102.103")).toBe(true);
    expect(proxy.isTailnetIPv4("100.63.255.255")).toBe(false);
    expect(proxy.isTailnetIPv4("100.128.0.0")).toBe(false);
    expect(proxy.isTailnetIPv4("10.0.0.1")).toBe(false);
    expect(proxy.isTailnetIPv4("127.0.0.1")).toBe(false);
    expect(proxy.isTailnetIPv4("192.168.1.100")).toBe(false);
    expect(proxy.isTailnetIPv4("fd7a:115c:a1e0::1")).toBe(false);
    expect(proxy.isTailnetIPv4("")).toBe(false);
  });
});

describe("upstreamHost / tailscaleHost", () => {
  it("prefers the explicit env override", () => {
    expect(proxy.upstreamHost({ HARNESS_UPSTREAM_HOST: "harness.example.test" }, tsIfaces("100.101.102.103"))).toBe("harness.example.test");
  });

  it("derives the host from the tailscale interface", () => {
    expect(proxy.upstreamHost({}, tsIfaces("100.101.102.103"))).toBe("100.101.102.103");
    expect(proxy.tailscaleHost(tsIfaces("100.101.102.103"))).toBe("100.101.102.103");
  });

  it("falls back to loopback when no tailnet address exists", () => {
    expect(proxy.upstreamHost({}, { eth0: [entry("192.168.1.100")] })).toBe("127.0.0.1");
    expect(proxy.upstreamHost({}, {})).toBe("127.0.0.1");
    expect(proxy.tailscaleHost({})).toBeNull();
  });

  it("ignores internal and IPv6 entries", () => {
    expect(proxy.upstreamHost({}, tsIfaces("100.101.102.103", true))).toBe("127.0.0.1");
    expect(proxy.upstreamHost({}, { tailscale0: [entry("fd7a:115c:a1e0::1", "IPv6")] })).toBe("127.0.0.1");
  });

  it("prefers a tailscale-named interface over other CGNAT interfaces", () => {
    expect(proxy.upstreamHost({}, {
      cgnat0: [entry("100.120.0.9")],
      tailscale0: [entry("100.101.102.103")],
    })).toBe("100.101.102.103");
  });

  it("accepts a non-tailscale CGNAT address as fallback", () => {
    expect(proxy.upstreamHost({}, { cgnat0: [entry("100.100.0.1")] })).toBe("100.100.0.1");
  });

  it("accepts the legacy numeric family value", () => {
    expect(proxy.upstreamHost({}, { tailscale0: [{ ...entry("100.101.102.103"), family: 4 }] })).toBe("100.101.102.103");
  });
});

describe("harnessUrl / stableTokenFileUrl", () => {
  it("honors HARNESS_URL above everything", () => {
    process.env.HARNESS_URL = "http://127.0.0.1:9999/?token=abc";
    process.env.HARNESS_UPSTREAM_HOST = "harness.example.test";
    expect(proxy.harnessUrl().href).toBe("http://127.0.0.1:9999/?token=abc");
  });

  it("builds the stable token URL on the env-overridden host (mechanism unchanged)", () => {
    process.env.DSH_LAUNCH_TOKEN_FILE = tokenFile;
    process.env.HARNESS_UPSTREAM_HOST = "harness.example.test";
    process.env.HARNESS_UPSTREAM_PORT = "4080";
    const u = proxy.stableTokenFileUrl();
    expect(u).not.toBeNull();
    expect(u!.hostname).toBe("harness.example.test");
    expect(u!.port).toBe("4080");
    expect(u!.pathname).toBe("/");
    expect(u!.searchParams.get("token")).toBe(FAKE_TOKEN);
    expect(proxy.harnessUrl().href).toBe(u!.href);
  });

  it("returns null without a token file env and rejects a too-short token", () => {
    expect(proxy.stableTokenFileUrl()).toBeNull();
    writeFileSync(tokenFile, "x".repeat(31));
    process.env.DSH_LAUNCH_TOKEN_FILE = tokenFile;
    expect(proxy.stableTokenFileUrl()).toBeNull();
    process.env.HARNESS_UPSTREAM_HOST = "harness.example.test";
    const u = proxy.harnessUrl();
    expect(u.hostname).toBe("harness.example.test");
    expect(u.port).toBe("3080");
    expect(u.searchParams.get("token")).toBeNull();
  });

  it("falls back to the derived host and port 3080 with no env and no scrape", () => {
    const u = proxy.harnessUrl();
    expect(u.hostname).toBe(proxy.upstreamHost());
    expect(u.port).toBe("3080");
    expect(u.searchParams.get("token")).toBeNull();
  });

  it("replaces a stale scraped host with the derived host", () => {
    writeFileSync(logFile, "dsh web: http://127.0.0.1:3080/?token=stale-synthetic\n");
    process.env.HARNESS_UPSTREAM_HOST = "harness.example.test";
    process.env.HARNESS_UPSTREAM_PORT = "4080";
    const u = proxy.harnessUrl();
    expect(u.hostname).toBe("harness.example.test");
    expect(u.port).toBe("4080");
    expect(u.searchParams.get("token")).toBe("stale-synthetic");
  });

  it("keeps the scraped path but defaults the port to 3080", () => {
    writeFileSync(logFile, "dsh web: http://127.0.0.1:9999/some/path?token=stale-synthetic\n");
    process.env.HARNESS_UPSTREAM_HOST = "harness.example.test";
    const u = proxy.harnessUrl();
    expect(u.hostname).toBe("harness.example.test");
    expect(u.port).toBe("3080");
    expect(u.pathname).toBe("/some/path");
  });

  it("scrapes the last matching log line", () => {
    writeFileSync(logFile, [
      "dsh web: http://127.0.0.1:3080/?token=old-synthetic",
      "dsh web: http://127.0.0.1:3080/?token=new-synthetic",
      "",
    ].join("\n"));
    process.env.HARNESS_UPSTREAM_HOST = "harness.example.test";
    expect(proxy.harnessUrl().searchParams.get("token")).toBe("new-synthetic");
  });
});
