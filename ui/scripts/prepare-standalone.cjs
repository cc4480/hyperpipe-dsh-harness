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

fs.cpSync(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"), {
  recursive: true,
});
fs.cpSync(path.join(root, "public"), path.join(standalone, "public"), { recursive: true });

// Never ship local secrets inside the app bundle.
for (const name of [".env", ".env.local", ".env.production.local"]) {
  fs.rmSync(path.join(standalone, name), { force: true });
}

console.log("Standalone server prepared at", standalone);
