/**
 * Copies the static assets Next's standalone output leaves out
 * (.next/static and public/) into .next/standalone, so server.js can serve them.
 * Cross-platform (no cp/xcopy), so it works on Windows and Linux.
 */
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const standalone = path.join(root, ".next", "standalone");

if (!fs.existsSync(path.join(standalone, "server.js"))) {
  console.error('No .next/standalone/server.js — run "npm run build" first.');
  process.exit(1);
}

// Copy what the standalone server does not trace: client assets and public files.
for (const [from, to] of [
  [path.join(root, ".next", "static"), path.join(standalone, ".next", "static")],
  [path.join(root, "public"), path.join(standalone, "public")],
]) {
  if (fs.existsSync(from)) fs.cpSync(from, to, { recursive: true });
}

// The server loads .env* from the standalone folder at startup, so remove every
// one of them: never ship local secrets inside the app bundle.
for (const name of fs.readdirSync(standalone)) {
  if (name === ".env" || name.startsWith(".env.")) {
    fs.rmSync(path.join(standalone, name), { force: true });
  }
}

console.log("Standalone server prepared at", standalone);
