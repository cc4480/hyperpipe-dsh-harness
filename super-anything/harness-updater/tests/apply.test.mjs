// P5/N5: apply.mjs must target REAL units, bind versions on both surfaces,
// and roll back on any failure. All runs are sandboxed (helpers.mjs).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { makeSandbox, startReceiptsServer, runScript, readJson, systemctlCalls, pkgV, cleanup, OLD, NEW, REAL_UNITS } from "./helpers.mjs";

let server;
const TARBALL = Buffer.from("fake verified release tarball bytes for " + NEW);
before(async () => {
  server = await startReceiptsServer();
  server.setTarball(TARBALL);
  process.env.UPD_TEST_TARBALL_URL = `${server.url}/dsh-${NEW}.tgz`;
  process.env.UPD_TEST_INTEGRITY = "sha512-" + createHash("sha512").update(TARBALL).digest("base64");
  process.env.UPD_TEST_SHASUM = createHash("sha1").update(TARBALL).digest("hex");
});
after(async () => { await server.close(); });

const applyJson = (sb) => readJson(path.join(sb.root, "staging", NEW, "apply.json"));
const backups = (sb) => fs.readdirSync(path.join(sb.root, "backups"));
const restarts = (sb) => systemctlCalls(sb).filter(a => a[1] === "restart").map(a => a[2]);

test("happy path: swaps sdk, bumps standalone, restarts REAL units only", async () => {
  server.setSelfcheck({ ok: true, checks: [{ id: "core", status: "pass" }] });
  const sb = makeSandbox({ appUrl: server.url });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.equal(applyJson(sb).verdict, "applied");
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), NEW);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), NEW);
    const sdkBackups = backups(sb).filter(n => n.includes("-sdk-"));
    assert.equal(sdkBackups.length, 1);
    assert.equal(pkgV(path.join(sb.root, "backups", sdkBackups[0], "package.json")), OLD);
    assert.deepEqual(restarts(sb), ["anything-ui", "hyperpipe-dsh-web"]);
    const all = systemctlCalls(sb).flat();
    assert.ok(!all.includes("anything-app") && !all.includes("anything-superagent") && !all.includes("anything-harness-web"));
    assert.ok(systemctlCalls(sb).some(a => a[1] === "is-active" && a[2] === "anything-ui"));
    assert.equal(readJson(path.join(sb.root, "status.json")).state, "applied");
    // manifests keep registry semantics after the verified local-tarball install
    assert.equal(readJson(path.join(sb.standaloneDir, "package.json")).dependencies["@deepseek-ai/dsh"], `^${NEW}`);
    const lockEntry = readJson(path.join(sb.standaloneDir, "package-lock.json")).packages["node_modules/@deepseek-ai/dsh"];
    assert.equal(lockEntry.version, NEW);
    assert.equal(lockEntry.resolved, process.env.UPD_TEST_TARBALL_URL);
    assert.equal(lockEntry.integrity, process.env.UPD_TEST_INTEGRITY);
    assert.ok(fs.existsSync(path.join(sb.root, "cache", `dsh-${NEW}.tgz`)), "verified tarball kept in cache");
  } finally { cleanup(sb); }
});

test("standalone-only apply restarts app + harnessWeb, no sdk swap", async () => {
  server.setSelfcheck({ ok: true, checks: [] });
  const sb = makeSandbox({ appUrl: server.url, liveSdk: NEW });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.equal(applyJson(sb).verdict, "applied");
    assert.equal(backups(sb).filter(n => n.includes("-sdk-")).length, 0);
    assert.deepEqual(restarts(sb), ["anything-ui", "hyperpipe-dsh-web"]);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), NEW);
  } finally { cleanup(sb); }
});

test("refuses BEFORE any swap when a configured unit does not exist", async () => {
  const sb = makeSandbox({ appUrl: server.url, units: { app: "anything-app", harnessWeb: "hyperpipe-dsh-web", superagent: null } });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW]);
    assert.equal(r.code, 2);
    assert.equal(applyJson(sb).verdict, "refused");
    assert.match(applyJson(sb).steps.join("\n"), /units do not exist: anything-app/);
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), OLD);
    assert.equal(backups(sb).length, 0);
    assert.deepEqual(restarts(sb), []);
    assert.equal(readJson(path.join(sb.root, "status.json")).state, "apply-refused");
  } finally { cleanup(sb); }
});

test("rolls back when post-apply receipts fail (selfcheck fail)", async () => {
  server.setSelfcheck({ ok: false, checks: [{ id: "core", status: "fail" }] });
  const sb = makeSandbox({ appUrl: server.url });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW]);
    assert.equal(r.code, 2);
    const aj = applyJson(sb);
    assert.equal(aj.verdict, "rolled-back");
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), OLD);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), OLD);
    assert.ok(restarts(sb).filter(u => u === "anything-ui").length >= 2, "rollback must restart the real app unit again");
    assert.ok(!restarts(sb).includes("anything-superagent"));
  } finally { cleanup(sb); }
});

test("rolls back on standalone version binding mismatch (apply.mjs:159 behavior)", async () => {
  server.setSelfcheck({ ok: true, checks: [] });
  const sb = makeSandbox({ appUrl: server.url });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW], { UPD_TEST_INSTALL_WRONG: "1" });
    assert.equal(r.code, 2);
    const aj = applyJson(sb);
    assert.equal(aj.verdict, "rolled-back");
    assert.match(aj.steps.join("\n"), /standalone bump failed/);
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), OLD);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), OLD);
  } finally { cleanup(sb); }
});

test("refuses the bump when tarball bytes fail integrity verification", async () => {
  server.setSelfcheck({ ok: true, checks: [] });
  const sb = makeSandbox({ appUrl: server.url });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW], { UPD_TEST_INTEGRITY: "sha512-" + "B".repeat(88) });
    assert.equal(r.code, 2);
    const aj = applyJson(sb);
    assert.equal(aj.verdict, "rolled-back");
    assert.match(aj.steps.join("\n"), /tarball verification failed.*sha512 integrity mismatch/);
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), OLD);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), OLD);
  } finally { cleanup(sb); }
});

test("rolls back on SDK tree version binding mismatch (new P5 check)", async () => {
  server.setSelfcheck({ ok: true, checks: [] });
  const sb = makeSandbox({ appUrl: server.url, stagedVersion: "0.0.0-wrong" });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW]);
    assert.equal(r.code, 2);
    const aj = applyJson(sb);
    assert.equal(aj.verdict, "rolled-back");
    assert.match(aj.steps.join("\n"), /sdk tree version binding failed: installed=0\.0\.0-wrong expected=/);
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), OLD);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), OLD, "standalone bump must not have run");
  } finally { cleanup(sb); }
});

test("rolls back when the real app unit fails to restart", async () => {
  server.setSelfcheck({ ok: true, checks: [] });
  const sb = makeSandbox({ appUrl: server.url });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW], { UPD_TEST_FAIL_RESTART: "anything-ui" });
    assert.equal(r.code, 2);
    const aj = applyJson(sb);
    assert.equal(aj.verdict, "rolled-back");
    assert.match(aj.steps.join("\n"), /restart failed for anything-ui/);
    assert.equal(pkgV(path.join(sb.sdkTree, "package.json")), OLD);
    assert.equal(pkgV(path.join(sb.standaloneDir, "node_modules/@deepseek-ai/dsh/package.json")), OLD);
  } finally { cleanup(sb); }
});

test("no-op when nothing is behind (no unit calls at all)", async () => {
  const sb = makeSandbox({ appUrl: server.url, liveSdk: NEW, liveStandalone: NEW });
  try {
    const r = await runScript(sb, "apply.mjs", [NEW]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /nothing behind/);
    assert.deepEqual(systemctlCalls(sb), []);
    assert.equal(backups(sb).length, 0);
  } finally { cleanup(sb); }
});