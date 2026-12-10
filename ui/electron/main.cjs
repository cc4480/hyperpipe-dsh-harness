/**
 * Electron shell for Anything — OpenUI Studio (Windows + Linux).
 *
 * Runs the Next.js standalone server with Electron's bundled Node
 * (ELECTRON_RUN_AS_NODE), on a free 127.0.0.1 port, then opens it in a window.
 * The server is loopback-only, so no login is needed on the desktop.
 *
 * Dev:  npm run dev, then npm run desktop:dev (electron . --dev-url=http://localhost:3456)
 */
const { app, BrowserWindow, dialog, shell } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");

// A CLI flag rather than an env var, so the npm script works the same on Windows and Linux.
const devUrlArg = process.argv.find((a) => a.startsWith("--dev-url="));
const devUrl = devUrlArg ? devUrlArg.slice("--dev-url=".length) : process.env.ELECTRON_START_URL;
const isDev = Boolean(devUrl);
let serverProcess = null;
let mainWindow = null;
let quitting = false;

const configPath = () => path.join(app.getPath("userData"), "config.json");

function readConfig() {
  try {
    const cfg = JSON.parse(fs.readFileSync(configPath(), "utf8"));
    return cfg && typeof cfg === "object" && !Array.isArray(cfg) ? cfg : {};
  } catch {
    return {};
  }
}

function writeConfig(cfg) {
  fs.mkdirSync(path.dirname(configPath()), { recursive: true });
  fs.writeFileSync(configPath(), JSON.stringify(cfg, null, 2));
}

/** A folder is a Super-Anything checkout if it has the code-mode gateway. */
function isSuperAnythingRoot(dir) {
  return Boolean(dir) && fs.existsSync(path.join(dir, ".mcp-cli-bridge", "codemode", "core.mjs"));
}

/** Env var, then saved choice, then the folder above ui/, then ask once. */
async function resolveRepoRoot() {
  const candidates = [
    process.env.SUPER_ANYTHING_ROOT,
    readConfig().superAnythingRoot,
    path.resolve(__dirname, "..", ".."),
  ].filter((dir) => typeof dir === "string" && dir.length > 0);
  for (const dir of candidates) {
    const resolved = path.resolve(dir);
    if (isSuperAnythingRoot(resolved)) return resolved;
  }

  const picked = await dialog.showOpenDialog({
    title: "Select your super-anything folder",
    message: "Choose the super-anything checkout (the folder that contains .mcp-cli-bridge).",
    properties: ["openDirectory"],
  });
  const dir = picked.filePaths[0];
  if (picked.canceled || !isSuperAnythingRoot(dir)) {
    dialog.showErrorBox(
      "Super-Anything folder not found",
      "The selected folder has no .mcp-cli-bridge/codemode/core.mjs. Restart the app and choose the super-anything checkout.",
    );
    app.quit();
    return null;
  }
  writeConfig({ ...readConfig(), superAnythingRoot: dir });
  return dir;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function waitForServer(url, proc, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    const fail = (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };
    if (!proc) return fail(new Error("Server process was not started"));
    proc.once("error", fail);
    proc.once("exit", (code, signal) =>
      fail(new Error(`Server exited before it was ready (${signal || code})`)),
    );
    const attempt = () => {
      if (settled) return;
      fetch(url)
        .then(done)
        .catch(() => {
          if (settled) return;
          if (Date.now() - started > timeoutMs) fail(new Error(`Server did not start at ${url}`));
          else setTimeout(attempt, 300);
        });
    };
    attempt();
  });
}

/**
 * Optional .env.local next to the repo's ui/ folder (OPENAI_API_KEY etc.).
 * Quoted values keep their content; unquoted values drop a trailing "# comment".
 */
function loadEnvFile(repoRoot) {
  const env = {};
  let text;
  try {
    text = fs.readFileSync(path.join(repoRoot, "ui", ".env.local"), "utf8");
  } catch {
    return env;
  }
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

async function startServer(repoRoot) {
  // Packaged: resources/standalone (copied by scripts/after-pack.cjs); unpackaged: ui/.next/standalone.
  const standaloneDir = app.isPackaged
    ? path.join(process.resourcesPath, "standalone")
    : path.join(__dirname, "..", ".next", "standalone");
  const serverJs = path.join(standaloneDir, "server.js");
  if (!fs.existsSync(serverJs)) {
    throw new Error(`Missing ${serverJs}. Run "npm run desktop:prepare" first.`);
  }

  const port = await freePort();
  serverProcess = spawn(process.execPath, [serverJs], {
    cwd: standaloneDir,
    env: {
      ...loadEnvFile(repoRoot),
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
      SUPER_ANYTHING_ROOT: repoRoot,
      // Threads, messages and artifacts live in the per-user data folder, which
      // is writable when packaged and survives app updates.
      STUDIO_DATA_DIR: path.join(app.getPath("userData"), "data"),
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  serverProcess.stdout.on("data", (d) => process.stdout.write(`[server] ${d}`));
  serverProcess.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));
  serverProcess.on("exit", (code) => {
    serverProcess = null;
    if (code && mainWindow && !quitting) {
      dialog.showErrorBox("Server stopped", `The OpenUI server exited with code ${code}.`);
    }
  });

  const url = `http://127.0.0.1:${port}`;
  await waitForServer(url, serverProcess);
  return url;
}

async function createWindow() {
  let url = devUrl;
  if (!isDev) {
    const repoRoot = await resolveRepoRoot();
    if (!repoRoot) return;
    url = await startServer(repoRoot);
  }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: "#0B0F14",
    title: "Anything — OpenUI Studio",
    icon: path.join(__dirname, "..", "public", "anything-mark.png"),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  // No child windows. Off-origin http(s) links open in the system browser;
  // anything else is dropped.
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (!isSameOrigin(target, url)) openExternalSafely(target);
    return { action: "deny" };
  });
  // The main window never leaves the app's origin. An off-origin http(s) link
  // opens in the system browser instead.
  mainWindow.webContents.on("will-navigate", (details) => {
    if (isSameOrigin(details.url, url)) return;
    details.preventDefault();
    openExternalSafely(details.url);
  });
  // will-navigate only sees the first URL; also stop server redirects off-origin.
  mainWindow.webContents.on("will-redirect", (details) => {
    if (!details.isMainFrame || isSameOrigin(details.url, url)) return;
    details.preventDefault();
    console.warn(`[shell] blocked off-origin redirect: ${String(details.url).slice(0, 200)}`);
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
  await mainWindow.loadURL(url);
}

// Only web URLs may leave the app through the OS. file:, smb:, custom schemes and
// the like stay blocked, because window.open targets and links can come from
// untrusted content (e.g. previewed documents). mailto: is left out on purpose:
// some mail clients honour ?attach=<local path>.
const EXTERNAL_PROTOCOLS = new Set(["http:", "https:"]);

function isSameOrigin(target, appUrl) {
  try {
    return new URL(target).origin === new URL(appUrl).origin;
  } catch {
    return false;
  }
}

function openExternalSafely(target) {
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    console.warn(`[shell] blocked unparseable external URL: ${String(target).slice(0, 200)}`);
    return;
  }
  if (!EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
    console.warn(`[shell] blocked ${parsed.protocol} URL: ${parsed.href.slice(0, 200)}`);
    return;
  }
  shell.openExternal(parsed.href).catch((err) => {
    console.warn(`[shell] openExternal failed: ${err && err.message ? err.message : err}`);
  });
}

function stopServer() {
  const proc = serverProcess;
  serverProcess = null;
  if (!proc || proc.exitCode !== null || proc.killed) return;
  try {
    proc.kill();
  } catch {
    // Already gone.
  }
}
// Safety net for exits that skip before-quit (plain process.exit, signals).
process.on("exit", stopServer);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() =>
    createWindow().catch((err) => {
      dialog.showErrorBox("Failed to start", String(err && err.message ? err.message : err));
      app.quit();
    }),
  );

  app.on("window-all-closed", () => {
    stopServer();
    app.quit();
  });
  app.on("before-quit", () => {
    quitting = true;
    stopServer();
  });
}
