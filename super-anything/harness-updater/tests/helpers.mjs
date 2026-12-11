// Shared isolated-test harness for the updater suite (P5/N5).
// Every sandbox is a throwaway temp dir: fake live trees, a local receipts
// HTTP server on an ephemeral loopback port, and PATH shims for systemctl/npm.
// No real unit, tree, or registry is ever touched.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const TESTS = path.dirname(fileURLToPath(import.meta.url));
export const SRC = path.resolve(TESTS, "..");
export const SHIMS = path.join(TESTS, "shims");
export const OLD = "0.2.3-alpha.4";
export const NEW = "0.2.3-alpha.5";
export const REAL_UNITS = { app: "anything-ui", harnessWeb: "hyperpipe-dsh-web", superagent: null };

const w = (p, obj) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof obj === "string" ? obj : JSON.stringify(obj, null, 2) + "\n"); };

export function makeSandbox(opts = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hupd-test-"));
  for (const f of ["apply.mjs", "check.mjs", "lib.mjs"]) fs.copyFileSync(path.join(SRC, f), path.join(root, f));
  const sdkTree = path.join(root, "live-sdk");
  const standaloneDir = path.join(root, "standalone");
  const uiDir = path.join(root, "ui");
  const catalogPath = path.join(root, "catalog.json");
  w(path.join(sdkTree, "package.json"), { name: "deepseek-harness", version: opts.liveSdk ?? OLD });
  w(path.join(standaloneDir, "package.json"), { name: "dsh-standalone", private: true, dependencies: { "@deepseek-ai/dsh": `^${OLD}` } });
  w(path.join(standaloneDir, "package-lock.json"), { packages: { "node_modules/@deepseek-ai/dsh": { version: OLD, resolved: `https://registry.invalid/dsh/-/dsh-${OLD}.tgz`, integrity: "sha512-" + "A".repeat(88) } } });
  w(path.join(standaloneDir, "node_modules/@deepseek-ai/dsh/package.json"), { name: "@deepseek-ai/dsh", version: opts.liveStandalone ?? OLD });
  w(path.join(root, "staging", NEW, "tree", "package.json"), { name: "deepseek-harness", version: opts.stagedVersion ?? NEW });
  w(path.join(root, "staging", NEW, "prove.json"), { verdict: "PASS" });
  w(path.join(root, "staging", NEW, "stage.json"), { pristine_commit: "0".repeat(40) });
  w(catalogPath, { servers: { s: { tools: [{ name: "tool-a" }, { name: "tool-b" }] } } });
  const sdkClientPath = path.join(sdkTree, "packages/sdk/client/lib/index.js");
  w(sdkClientPath, "// fake sdk client\n");
  w(path.join(uiDir, ".env.local"), `STUDIO_DSH_SDK_PATH=${opts.appSdkPath ?? sdkClientPath}\n`);
  const cfg = {
    package: "@deepseek-ai/dsh",
    sdkTree, standaloneDir, uiDir, catalogPath,
    appUrl: opts.appUrl ?? "http://127.0.0.1:1",
    units: opts.units ?? REAL_UNITS,
    minFreeGB: 0,
    markers: [], pins: { commits: [] },
  };
  w(path.join(root, "config.json"), cfg);
  fs.mkdirSync(path.join(root, "backups"), { recursive: true });
  return { root, sdkTree, standaloneDir, uiDir, catalogPath, cfg };
}

export function startReceiptsServer() {
  const state = { selfcheck: { ok: true, checks: [{ id: "core", status: "pass" }] }, tarball: Buffer.from("fake-tarball") };
  const server = http.createServer((req, res) => {
    const send = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(body); };
    if (req.url === "/") return send(200, "ok");
    if (req.url.endsWith(".tgz")) { res.writeHead(200, { "content-type": "application/octet-stream" }); return res.end(state.tarball); }
    if (req.url === "/api/tools") return send(200, JSON.stringify({ tools: [{ name: "tool-a", description: "a real tool" }, { name: "tool-b", description: "another real tool" }] }));
    if (req.url === "/api/selfcheck") return send(200, JSON.stringify(state.selfcheck));
    send(404, "not found");
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({
        url: `http://127.0.0.1:${server.address().port}`,
        setSelfcheck: (obj) => { state.selfcheck = obj; },
        setTarball: (buf) => { state.tarball = buf; },
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

export function runScript(sb, script, args = [], extraEnv = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(sb.root, script), ...args], {
      cwd: sb.root,
      env: {
        ...process.env,
        PATH: SHIMS + path.delimiter + process.env.PATH,
        UPD_TEST_OLD: OLD, UPD_TEST_NEW: NEW,
        UPD_TEST_KNOWN_UNITS: "anything-ui,hyperpipe-dsh-web",
        UPD_TEST_SYSTEMCTL_LOG: path.join(sb.root, "systemctl.log"),
        UPD_TEST_NPM_LOG: path.join(sb.root, "npm.log"),
        ...extraEnv,
      },
    });
    let out = "", err = "";
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { err += d; });
    child.on("close", (code) => resolve({ code, out, err }));
  });
}

export const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
export const systemctlCalls = (sb) => {
  try { return fs.readFileSync(path.join(sb.root, "systemctl.log"), "utf8").trim().split("\n").filter(Boolean).map(l => JSON.parse(l)); }
  catch { return []; }
};
export const pkgV = (p) => { try { return readJson(p).version; } catch { return null; } };
// apply.mjs re-freezes standalone node_modules (chmod -R a-w, pin-check
// coordination); thaw the sandbox before removing it.
export const cleanup = (sb) => {
  spawnSync("chmod", ["-R", "u+w", sb.root], { stdio: "ignore" });
  fs.rmSync(sb.root, { recursive: true, force: true });
};