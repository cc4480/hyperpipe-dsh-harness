/**
 * electron-builder afterPack hook: copies the Next.js standalone server into
 * <app>/resources/standalone. extraResources would drop its node_modules
 * (electron-builder always filters them), which the server needs at runtime.
 * Runs before installers (AppImage, deb, NSIS, portable) are assembled.
 */
const fs = require("node:fs");
const path = require("node:path");

exports.default = async function afterPack(context) {
  const src = path.join(context.packager.projectDir, ".next", "standalone");
  if (!fs.existsSync(path.join(src, "server.js"))) {
    throw new Error('Missing .next/standalone/server.js — run "npm run desktop:prepare" first.');
  }

  // macOS keeps resources inside the .app bundle; Windows and Linux use <appOutDir>/resources.
  const resourcesDir =
    context.electronPlatformName === "darwin"
      ? path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`, "Contents", "Resources")
      : path.join(context.appOutDir, "resources");
  const dest = path.join(resourcesDir, "standalone");

  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(src, dest, {
    recursive: true,
    // Never ship local secrets inside the app.
    filter: (file) => !path.basename(file).startsWith(".env"),
  });
  console.log(`  • standalone server copied  to=${dest}`);
};
