import { defineConfig } from 'tsdown'

// Mirrors the repository build for one package: `tsc -p tsconfig.json` emits
// JavaScript plus declarations into `lib/types/`, then this bundles that
// JavaScript into `lib/index.js`. Building this package alone therefore needs
// no other package's artifacts beyond the ones its tsconfig references.
export default defineConfig({
  entry: ['lib/types/index.js'],
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2024',
  fixedExtension: false,
  dts: false,
  clean: false,
})
