import { defineConfig, devices } from '@playwright/test'

import { E2E_DATABASE_URL } from './tests/e2e/env'

const isCi = Boolean(process.env.CI)

/**
 * CH-07a: the browser suite runs on 3100 so it never disturbs `npm run dev` on
 * 3000, and the app talks to `furnimi_e2e` through `webServer.env` regardless of
 * the developer's `.env`.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 2 : 0,
  // The JSON report feeds the E2E job summary (`npm run e2e:report`).
  reporter: isCi
    ? [
        ['github'],
        ['html', { open: 'never' }],
        ['json', { outputFile: 'reports/e2e.json' }],
      ]
    : [
        ['list'],
        ['html', { open: 'never' }],
        ['json', { outputFile: 'reports/e2e.json' }],
      ],
  globalSetup: './tests/e2e/global-setup.ts',
  outputDir: 'test-results',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  // Chromium only: Firefox, WebKit, mobile viewports and visual regression are out of scope.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // CI has no watch mode: build once, then serve the production bundle.
    command: isCi
      ? 'npm run build && npx next start -p 3100'
      : 'npx next dev -p 3100',
    // `/` answers with the redirect even before the database is reset, so the
    // server can become ready before globalSetup runs. `/rooms` and
    // `/api/health` would need the database and deadlock the first local run.
    url: 'http://localhost:3100/',
    timeout: 180_000,
    reuseExistingServer: !isCi,
    env: {
      DATABASE_URL: E2E_DATABASE_URL,
      // A separate build directory avoids the `.next/dev` lock held by `npm run dev`.
      NEXT_DIST_DIR: '.next-e2e',
    },
  },
})
