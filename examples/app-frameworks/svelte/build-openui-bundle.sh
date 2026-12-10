#!/usr/bin/env bash
# build-openui-bundle.sh — OpenUI-in-dsh plugin, Phase 2 (Svelte 112 renderer)
#
# REPRODUCIBLE BUILD — the one recorded command for this bundle:
#   cd ~/openui-standalone/examples/app-frameworks/svelte && bash build-openui-bundle.sh
#
# What it does:
#   1. vite build (lib, IIFE) from src/lib/bundle-entry.ts using this app's
#      own node_modules (svelte 5, @openuidev/svelte-lang 0.4.2,
#      @openuidev/lang-core 1.2.0, zod, chart.js, echarts — pinned in this
#      app's package.json / pnpm-lock.yaml; no new dependency resolution).
#   2. Copies the outputs into the harness tree, REPLACING the Phase 1 stock
#      bundle at exactly the same filenames:
#        apps/web/public/openui/openui-bundle.min.js
#        apps/web/public/openui/openui-styles.css
#   3. Prints byte sizes + sha256 of both installed files, and the
#      library/lang-core/svelte versions. Re-running must print identical
#      sha256s (deterministic vite/esbuild output); if it does not, the
#      delta is a build-reproducibility failure to report, not to hide.
#
# It does NOT commit, push, restart, or touch any live process. Commit is a
# separate manual step on branch openui-dsh-plugin in the harness tree.
set -euo pipefail
export PATH="$HOME/.nvm/versions/node/v24.22.3/bin:$PATH"
# Resolve locations from this script instead of a fixed home layout.
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HARNESS_DIR="${HARNESS_DIR:-$(cd "$APP_DIR/../../../.." && pwd)/hyperpipe-dsh-harness}"
cd "$APP_DIR"
echo "== versions =="
node --version
pnpm --version
node -p '["svelte","@openuidev/svelte-lang","@openuidev/lang-core","zod","chart.js","echarts","tailwindcss","vite"].map(p=>p+" "+require("./node_modules/"+p+"/package.json").version).join("\n")'
echo "== vite lib build =="
pnpm exec vite build --config vite.bundle.config.ts
JS_OUT="$APP_DIR/dist-openui-bundle/openui-bundle.min.js"
CSS_OUT="$(ls "$APP_DIR"/dist-openui-bundle/*.css | head -n 1)"
echo "== outputs: $JS_OUT / $CSS_OUT =="
ls -l "$JS_OUT" "$CSS_OUT"
test -s "$JS_OUT"
test -s "$CSS_OUT"
echo "== install into harness (replaces stock bundle) =="
mkdir -p "$HARNESS_DIR/apps/web/public/openui"
cp "$JS_OUT" "$HARNESS_DIR/apps/web/public/openui/openui-bundle.min.js"
cp "$CSS_OUT" "$HARNESS_DIR/apps/web/public/openui/openui-styles.css"
echo "== installed =="
ls -l "$HARNESS_DIR/apps/web/public/openui/"
sha256sum "$HARNESS_DIR/apps/web/public/openui/openui-bundle.min.js" "$HARNESS_DIR/apps/web/public/openui/openui-styles.css"
