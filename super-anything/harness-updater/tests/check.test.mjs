// P5/N5: check.mjs must surface what ACTUALLY runs (live audit) so a
// "current" status cannot hide an unmanaged live tree or a fictional unit.
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { makeSandbox, runScript, readJson, cleanup, NEW } from "./helpers.mjs";

const SHOW_REAL = JSON.stringify({
  "anything-ui": { FragmentPath: "/fake/systemd/user/anything-ui.service", WorkingDirectory: "/fake/ui", ActiveState: "active" },
  "hyperpipe-dsh-web": { FragmentPath: "/fake/systemd/user/hyperpipe-dsh-web.service", WorkingDirectory: "/fake/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness", ActiveState: "active" },
});

test("check reports the unmanaged live harness tree as a warning, not a failure", async () => {
  const sb = makeSandbox();
  try {
    const r = await runScript(sb, "check.mjs", [], { UPD_TEST_SHOW: SHOW_REAL });
    assert.equal(r.code, 0, r.out + r.err);
    const st = readJson(path.join(sb.root, "status.json"));
    assert.equal(st.update_available, true);
    assert.equal(st.live.units.app.exists, true);
    assert.equal(st.live.units.app.workingDirectory, "/fake/ui");
    assert.equal(st.live.units.superagent.skipped, true);
    assert.equal(st.live.appSdkBinding.boundToSdkTree, true);
    assert.equal(st.live.unmanagedLiveTree.unit, "hyperpipe-dsh-web");
    assert.equal(st.live.unmanagedLiveTree.workingDirectory, "/fake/Desktop/hyperpipe-dsh-app/hyperpipe-dsh-harness");
    assert.ok(st.live.warnings.some(w => w.includes("not the managed sdkTree")));
    assert.match(r.out, /CHECK WARN/);
  } finally { cleanup(sb); }
});

test("check flags a fictional configured unit", async () => {
  const sb = makeSandbox({ units: { app: "anything-app", harnessWeb: "hyperpipe-dsh-web", superagent: null } });
  try {
    const r = await runScript(sb, "check.mjs", [], { UPD_TEST_SHOW: SHOW_REAL });
    assert.equal(r.code, 0, r.out + r.err);
    const st = readJson(path.join(sb.root, "status.json"));
    assert.equal(st.live.units.app.exists, false);
    assert.ok(st.live.warnings.some(w => w.includes("anything-app") && w.includes("does not exist")));
  } finally { cleanup(sb); }
});

test("check flags a broken app SDK binding", async () => {
  const sb = makeSandbox({ appSdkPath: "/elsewhere/dsh-sdk/index.js" });
  try {
    const r = await runScript(sb, "check.mjs", [], { UPD_TEST_SHOW: SHOW_REAL });
    assert.equal(r.code, 0, r.out + r.err);
    const st = readJson(path.join(sb.root, "status.json"));
    assert.equal(st.live.appSdkBinding.boundToSdkTree, false);
    assert.ok(st.live.warnings.some(w => w.includes("app SDK binding broken")));
  } finally { cleanup(sb); }
});