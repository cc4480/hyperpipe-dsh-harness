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

const configPath = () => path.join(app.getPath("userData"), "config.json");

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(configPath(), "utf8"));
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
  ];
  for (const dir of candidates) {
    if (isSuperAnythingRoot(dir)) return dir;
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

function waitForServer(url, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      fetch(url)
        .then(() => resolve())
        .catch(() => {
          if (Date.now() - started > timeoutMs) reject(new Error(`Server did not start at ${url}`));
          else setTimeout(attempt, 300);
        });
    };
    attempt();
  });
}

/** Optional .env.local next to the repo's ui/ folder (OPENAI_API_KEY etc.). */
function loadEnvFile(repoRoot) {
  const file = path.join(repoRoot, "ui", ".env.local");
  const env = {};
  if (!fs.existsSync(file)) return env;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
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
      ...process.env,
      ...loadEnvFile(repoRoot),
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      HOSTNAME: "127.0.0.1",
      PORT: String(port),
      SUPER_ANYTHING_ROOT: repoRoot,
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  serverProcess.stdout.on("data", (d) => process.stdout.write(`[server] ${d}`));
  serverProcess.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));
  serverProcess.on("exit", (code) => {
    serverProcess = null;
    if (code && mainWindow) {
      dialog.showErrorBox("Server stopped", `The OpenUI server exited with code ${code}.`);
    }
  });

  const url = `http://127.0.0.1:${port}`;
  await waitForServer(url);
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
  // External links open in the system browser, not inside the app.
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (!target.startsWith(url)) shell.openExternal(target);
    return { action: "deny" };
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
  await mainWindow.loadURL(url);
}

function stopServer() {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
}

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
  app.on("before-quit", stopServer);
}
