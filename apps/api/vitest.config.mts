import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  resolve: {
    alias: {
      '@fitnessos/shared/contracts': path.resolve(
        import.meta.dirname,
        '../../libs/shared/contracts/src/index.ts',
      ),
      '@fitnessos/shared/util': path.resolve(
        import.meta.dirname,
        '../../libs/shared/util/src/index.ts',
      ),
    },
  },
  test: {
    name: 'api',
    watch: false,
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    passWithNoTests: true,
  },
});
