// Unit tests for lib.mjs helpers (pure / temp-dir only; no systemd, no npm).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { parseVer, cmpVer, readEnvValue, pruneBackups } from "../lib.mjs";

test("parseVer / cmpVer order the dsh release line", () => {
  assert.deepEqual(parseVer("0.2.3-alpha.4").core, [0, 2, 3]);
  assert.equal(parseVer("not-a-version"), null);
  assert.equal(cmpVer("0.2.3-alpha.5", "0.2.3-alpha.4"), 1);
  assert.equal(cmpVer("0.2.3-alpha.4", "0.2.3-alpha.4"), 0);
  assert.equal(cmpVer("0.2.3-beta.1", "0.2.3-alpha.9"), 1);
  assert.equal(cmpVer("0.2.3-rc.1", "0.2.3-beta.9"), 1);
  assert.equal(cmpVer("0.2.3", "0.2.3-rc.9"), 1);
  assert.equal(cmpVer("0.2.4", "0.2.3"), 1);
  assert.equal(cmpVer("garbage", "0.2.3"), null);
});

test("readEnvValue returns ONLY the requested key (paths, never secrets)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hupd-env-"));
  try {
    const f = path.join(dir, ".env.local");
    fs.writeFileSync(f, [
      "# comment",
      "SECRET_TOKEN=do-not-return",
      'STUDIO_DSH_SDK_PATH="/opt/sdk/lib/index.js" # trailing comment',
      "OTHER=x",
    ].join("\n"));
    assert.equal(readEnvValue(f, "STUDIO_DSH_SDK_PATH"), "/opt/sdk/lib/index.js");
    assert.equal(readEnvValue(f, "MISSING_KEY"), null);
    assert.equal(readEnvValue(path.join(dir, "absent"), "STUDIO_DSH_SDK_PATH"), null);
    fs.writeFileSync(f, "STUDIO_DSH_SDK_PATH=/plain/path\n");
    assert.equal(readEnvValue(f, "STUDIO_DSH_SDK_PATH"), "/plain/path");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("pruneBackups keeps the newest N per kind in an injected dir", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hupd-bak-"));
  try {
    const names = [];
    for (let i = 1; i <= 5; i++) names.push(`2026-01-0${i}-sdk-0.2.3-alpha.${i}`);
    for (let i = 1; i <= 4; i++) names.push(`2026-01-0${i}-standalone-0.2.3-alpha.${i}`);
    for (const n of names) fs.mkdirSync(path.join(dir, n));
    const pruned = pruneBackups(3, dir);
    assert.equal(pruned.length, 3); // 2 sdk + 1 standalone
    const left = fs.readdirSync(dir).sort();
    assert.equal(left.filter(n => n.includes("-sdk-")).length, 3);
    assert.equal(left.filter(n => n.includes("-standalone-")).length, 3);
    assert.ok(left.includes("2026-01-05-sdk-0.2.3-alpha.5"));
    assert.ok(!left.includes("2026-01-01-sdk-0.2.3-alpha.1"));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});