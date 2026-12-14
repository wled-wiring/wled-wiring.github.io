import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config';

// Unit tests run in Node with the real Vite pipeline (import.meta.glob of the component catalog works).
export default mergeConfig(viteConfig, defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
}));
