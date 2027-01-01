import { resolve } from 'node:path';

import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/ui',
  plugins: [
    angular({
      tsconfig: resolve(import.meta.dirname, 'tsconfig.json'),
    }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    name: 'ui',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/ui',
      provider: 'v8' as const,
    },
    setupFiles: ['src/test-setup.ts'],
  },
}));
