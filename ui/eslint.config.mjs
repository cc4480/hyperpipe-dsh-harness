import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Default (vendored harness included): React Compiler advisories warn,
    // not fail — much of src/components/harness is kept identical to its
    // upstream DSH clone and these patterns run correctly without the compiler.
    files: ['**/*.{js,jsx,mjs,ts,tsx,mts,cts}'],
    rules: {
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react/display-name': 'warn',
    },
  },
  {
    // Own code (everything except the vendored harness clone and generated
    // output): promote hook-correctness and explicit-any to error. The
    // immutability/access-before-declare class is a real bug shape; the rest
    // are compiler advisories that own code should not grow. Scoped to
    // src/lib + src/app + own top-level modules so vendored openui/thread
    // templates and harness seams do not explode the error count.
    files: [
      'src/lib/**/*.{ts,tsx}',
      'src/app/**/*.{ts,tsx}',
      'src/agent.ts',
      'src/proxy.ts',
    ],
    rules: {
      'react-hooks/immutability': 'error',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/exhaustive-deps': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    // Vendored harness clone: keep warn (byte-identical to upstream DSH).
    files: ['src/components/harness/**/*.{ts,tsx}'],
    rules: {
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    // Typing style, not correctness.
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-unsafe-declaration-merging': 'warn',
    },
  },
  {
    // Electron main process and Node scripts are CommonJS.
    files: ['**/*.cjs'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Generated and packaged output:
    'release/**',
    'src/generated/**',
  ]),
])

export default eslintConfig
