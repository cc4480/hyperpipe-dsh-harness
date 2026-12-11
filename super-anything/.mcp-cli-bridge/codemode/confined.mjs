/**
 * confined.mjs — gateway side of the confined executor (audit P1).
 *
 * execute() programs run in a disposable child process (exec-child.mjs):
 *   - env is an allowlist scrub: no API key, token, or session secret crosses;
 *   - bwrap jail when available (read-only system binds, own namespaces,
 *     no network, dropped caps, die-with-parent); child-only scrub+limits
 *     when bwrap is missing or cannot create namespaces (reported residual);
 *   - the only bridge is JSON lines: tool args/results are JSON strings,
 *     errors are strings, never host objects;
 *   - wall-clock kill, heap cap, stdout cap.
 * The gateway keeps the scope gate: every tool call from the child passes
 * callTool() here before any upstream sees it.
 */
import { spawn } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline";

const HERE = dirname(fileURLToPath(import.meta.url));
const CHILD_SCRIPT = resolve(HERE, "exec-child.mjs");
const HEAP_MB = Math.max(64, Number(process.env.CODEMODE_EXEC_HEAP_MB || 256));
const STDOUT_CAP_BYTES = 16 * 1024 * 1024;
const STDERR_CAP_BYTES = 8 * 1024;
const KILL_GRACE_MS = 2000;
const PROBE_TIMEOUT_MS = 10000;

// Allowlist, not denylist: nothing credential-shaped can cross by accident.
const SAFE_ENV_NAMES = new Set(["PATH", "HOME", "LANG", "LC_ALL", "TZ", "TMPDIR"]);
export function scrubEnv(env = process.env) {
  const out = {};
  for (const [k, v] of Object.entries(env)) {
    if (!SAFE_ENV_NAMES.has(k)) continue;
    out[k] = String(v);
  }
  out.PATH = "/usr/bin:/bin";
  out.HOME = "/tmp";
  return out;
}

function findBwrap() {
  for (const p of ["/usr/bin/bwrap", "/bin/bwrap", "/usr/local/bin/bwrap"]) {
    if (existsSync(p)) return p;
  }
  return null;
}

function bwrapArgs(nodeArgs) {
  const realNode = realpathSync(process.execPath);
  const args = [
    "--unshare-all", "--die-with-parent", "--new-session", "--cap-drop", "ALL",
    "--ro-bind", "/usr", "/usr",
    "--ro-bind", "/bin", "/bin",
    "--ro-bind", "/lib", "/lib",
  ];
  if (existsSync("/lib64")) args.push("--ro-bind", "/lib64", "/lib64");
  const nodeDir = dirname(dirname(realNode));
  if (!nodeDir.startsWith("/usr")) args.push("--ro-bind", nodeDir, nodeDir);
  args.push("--ro-bind", CHILD_SCRIPT, "/app/exec-child.mjs");
  args.push("--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp", "--chdir", "/tmp");
  args.push("--clearenv");
  for (const [k, v] of Object.entries(scrubEnv())) args.push("--setenv", k, v);
  args.push(realNode, ...nodeArgs);
  return args;
}

let probePromise = null;
/** Probe once per process: does bwrap actually work on this host? */
export function confinementProbe(log = () => {}) {
  if (!probePromise) {
    probePromise = (async () => {
      const bwrap = findBwrap();
      if (!bwrap) {
        log("confined: bwrap not installed; child-only confinement (scrubbed env + limits). Install bubblewrap for OS confinement.");
        return { mode: "child", bwrap: null };
      }
      const ok = await new Promise((resolve) => {
        let child;
        try {
          child = spawn(bwrap, bwrapArgs(["-e", "0"]), { stdio: ["ignore", "ignore", "ignore"], env: scrubEnv() });
        } catch { resolve(false); return; }
        const timer = setTimeout(() => { try { child.kill("SIGKILL"); } catch {} resolve(false); }, PROBE_TIMEOUT_MS);
        child.on("error", () => { clearTimeout(timer); resolve(false); });
        child.on("close", (code) => { clearTimeout(timer); resolve(code === 0); });
      });
      if (!ok) {
        log("confined: bwrap probe failed (user namespaces blocked?); child-only confinement (scrubbed env + limits).");
        return { mode: "child", bwrap: null };
      }
      return { mode: "bwrap", bwrap };
    })();
  }
  return probePromise;
}

/**
 * Run one program in the confined child. Resolves {result, logs, ms} on
 * success; rejects with the program/timeout error otherwise. handlers owns
 * the gateway-side work (call/search/describe/tools) and the scope gate.
 */
export async function runConfined({ code, timeoutMs, syncSliceMs, catalog, handlers, log = () => {} }) {
  const { mode, bwrap } = await confinementProbe(log);
  const nodeArgs = ["--max-old-space-size=" + HEAP_MB, mode === "bwrap" ? "/app/exec-child.mjs" : CHILD_SCRIPT];
  const started = Date.now();
  const child = spawn(mode === "bwrap" ? bwrap : process.execPath, mode === "bwrap" ? bwrapArgs(nodeArgs) : nodeArgs, {
    cwd: "/tmp",
    env: scrubEnv(),
    detached: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  child.stdin.on("error", () => {}); // EPIPE after a kill is expected
  child.stdout.on("error", () => {});
  child.stderr.on("error", () => {});

  return await new Promise((resolve, reject) => {
    let settled = false;
    let stdoutBytes = 0;
    let stderrText = "";
    const kill = () => {
      try { process.kill(-child.pid, "SIGKILL"); } catch {}
      try { child.kill("SIGKILL"); } catch {}
    };
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(killTimer);
      rl.close();
      kill();
      fn(value);
    };
    const killTimer = setTimeout(() => {
      finish(reject, new Error("execution timed out after " + timeoutMs + "ms"));
    }, timeoutMs + KILL_GRACE_MS);

    let writeChain = Promise.resolve();
    const write = (obj) => {
      writeChain = writeChain.then(() => new Promise((res) => {
        if (child.stdin.destroyed) { res(); return; }
        const ok = child.stdin.write(JSON.stringify(obj) + "\n");
        if (ok) res(); else child.stdin.once("drain", res);
      }));
    };

    const handleReq = async (msg) => {
      const reply = { t: "reply", id: msg.id };
      try {
        const payload = msg.payloadJson ? JSON.parse(msg.payloadJson) : null;
        let value;
        if (msg.kind === "call") value = await handlers.call(String(payload?.name ?? ""), payload?.args ?? {});
        else if (msg.kind === "search") value = await handlers.search(payload?.query ?? "", payload?.limit);
        else if (msg.kind === "describe") value = await handlers.describe(String(payload?.name ?? ""));
        else if (msg.kind === "tools") value = await handlers.tools();
        else throw new Error("unknown executor request '" + String(msg.kind) + "'");
        reply.ok = true;
        reply.valueJson = JSON.stringify(value === undefined ? null : value);
      } catch (e) {
        reply.ok = false;
        reply.error = String((e && e.message) || e).slice(0, 500);
      }
      write(reply);
    };

    const rl = readline.createInterface({ input: child.stdout, crlfDelay: Infinity });
    rl.on("line", (line) => {
      stdoutBytes += Buffer.byteLength(line);
      if (stdoutBytes > STDOUT_CAP_BYTES) { finish(reject, new Error("executor output exceeded " + STDOUT_CAP_BYTES + " bytes")); return; }
      let msg;
      try { msg = JSON.parse(line); } catch { return; }
      if (msg.t === "req") { handleReq(msg); return; }
      if (msg.t === "done") {
        if (msg.ok) finish(resolve, { result: String(msg.result ?? ""), logs: Array.isArray(msg.logs) ? msg.logs.map(String) : [], ms: Date.now() - started });
        else finish(reject, new Error(String(msg.error || "executor failed")));
      }
    });
    child.stderr.on("data", (c) => { if (stderrText.length < STDERR_CAP_BYTES) stderrText += c.toString("utf8").slice(0, STDERR_CAP_BYTES - stderrText.length); });
    child.on("error", (e) => finish(reject, new Error("executor failed to start: " + String((e && e.message) || e))));
    child.on("close", (code, signal) => {
      finish(reject, new Error("executor exited early (code " + code + ", signal " + signal + ")" + (stderrText ? ": " + stderrText.slice(0, 300) : "")));
    });

    write({ t: "init", code: String(code ?? ""), timeoutMs, syncSliceMs: Number(syncSliceMs) || 5000, catalog: catalog || {} });
  });
}
