import { defineConfig, devices } from '@playwright/test';

// Headless only. Serves the production build (run `npm run build` first) with `vite preview`.
// Override with E2E_PORT when several working copies run tests at the same time.
const PORT = Number(process.env.E2E_PORT ?? 4318);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 120_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${PORT}/`,
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    headless: true,
    actionTimeout: 15_000,
  },
  projects: [
    { name: 'e2e', testMatch: /(actions|controls|diagram|viewport|reactflow|search|marks)\.spec\.ts$/ },
    { name: 'perf', testMatch: /perf\.spec\.ts$/ },
  ],
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    // Slow on a busy machine: vite preview sometimes needs more than a minute to start.
    timeout: 180_000,
  },
});
