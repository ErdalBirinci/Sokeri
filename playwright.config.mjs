import { defineConfig } from '@playwright/test';

/**
 * The service worker only exists in a production build, and it lives under the
 * GitHub Pages base path, so the preview server serves `dist` at /SokeriLabs/ —
 * testing the same URLs the published site uses.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4198/SokeriLabs/',
    viewport: { width: 1280, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4198 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4198/SokeriLabs/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
