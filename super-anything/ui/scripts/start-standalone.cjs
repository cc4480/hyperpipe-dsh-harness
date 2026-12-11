/**
 * Runs the self-contained server that `next build` writes to .next/standalone
 * (the same server the Electron shell runs). The app server itself binds
 * loopback only; network access goes through the paired-access gate in
 * app-gate.cjs (spawned below), so the app is never an open LAN service.
 *
 * The standalone server changes its working directory, so the repo root and the
 * data folder are passed as absolute paths before it starts.
 */
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const uiRoot = path.join(__dirname, "..");

/** Minimal .env parser: KEY=value, optional `export`, quotes and trailing # comments. */
function parseEnv(text) {
  const env = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    const quote = value[0];
    if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    env[m[1]] = value;
  }
  return env;
}

// server.js chdirs into .next/standalone, so Next never sees ui/.env.local; load it here.
// Real environment variables win over the file, like Next's own env loading.
try {
  const fileEnv = parseEnv(fs.readFileSync(path.join(uiRoot, ".env.local"), "utf8"));
  for (const [key, value] of Object.entries(fileEnv)) {
    if (!(key in process.env)) process.env[key] = value;
  }
} catch {}
process.env.PORT = process.env.PORT || "3456";
process.env.HOSTNAME = process.env.HOSTNAME || "127.0.0.1";
process.env.SUPER_ANYTHING_ROOT = process.env.SUPER_ANYTHING_ROOT || path.resolve(uiRoot, "..");
process.env.STUDIO_DATA_DIR = process.env.STUDIO_DATA_DIR || path.join(uiRoot, ".data");

require(path.join(uiRoot, ".next", "standalone", "server.js"));
// Paired-access gate for phones (see app-gate.cjs). Listens on the app port
// on this machine's network addresses and proxies only requests carrying a
// valid paired session; everything else is refused. Skip with APP_GATE=off.
if (process.env.APP_GATE !== "off") {
  const gate = spawn(process.execPath, [path.join(__dirname, "app-gate.cjs")], {
    stdio: "inherit",
    env: process.env,
  });
  gate.on("error", (err) => console.error("[app-gate] could not start:", err.message));
  gate.unref();
  const stopGate = () => {
    if (gate.exitCode === null && !gate.killed) gate.kill();
  };
  process.on("exit", stopGate);
}


// Embeddable harness UI (see harness-proxy.cjs). Skip with HARNESS_PROXY=off.
// Exactly one proxy per server process: it is stopped when this process exits,
// so a restart can never leave a stale proxy behind and start a second one.
if (process.env.HARNESS_PROXY !== "off") {
  const proxy = spawn(process.execPath, [path.join(__dirname, "harness-proxy.cjs")], {
    stdio: "inherit",
    env: process.env,
  });
  proxy.on("error", (err) => console.error("[harness-proxy] could not start:", err.message));
  proxy.unref();
  const stopProxy = () => {
    if (proxy.exitCode === null && !proxy.killed) proxy.kill();
  };
  process.on("exit", stopProxy);
  // Next installs its own graceful SIGINT/SIGTERM handler; only force an exit
  // when nothing else will, so its cleanup is never cut short.
  for (const [signal, code] of [
    ["SIGINT", 130],
    ["SIGTERM", 143],
  ]) {
    process.once(signal, () => {
      stopProxy();
      if (process.listenerCount(signal) === 0) process.exit(code);
    });
  }
}
