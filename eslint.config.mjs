import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Articles quote code samples like "C:\new" in running text; literal quotes are intended there.
  { files: ['content/**/*.tsx'], rules: { 'react/no-unescaped-entities': 'off' } },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'public/sw.js', 'test-results/**', 'playwright-report/**']),
]);
