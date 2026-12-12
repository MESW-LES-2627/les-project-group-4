import { describe, expect, it } from 'vitest'

import { exists, read } from '../files'

const CONFIG = 'playwright.config.ts'
const SPECS = [
  'tests/e2e/smoke.spec.ts',
  'tests/e2e/US-01-create-room/AT-5-full-flow.spec.ts',
]

describe(
  'AT-1 — Harness',
  { tags: ['acceptance', 'CH-07a', 'AT-1'] },
  () => {
    it('commits the config and the two specs', () => {
      expect(exists(CONFIG), CONFIG).toBe(true)
      for (const spec of SPECS) expect(exists(spec), spec).toBe(true)
    })

    it('points Playwright at the e2e directory on port 3100', () => {
      const config = read(CONFIG)

      expect(config).toContain("testDir: './tests/e2e'")
      expect(config).toContain("baseURL: 'http://localhost:3100'")
      expect(config).toContain("globalSetup: './tests/e2e/global-setup.ts'")
      expect(config).toContain("name: 'chromium'")
    })

    it('keeps the failure artefacts on, in a single browser', () => {
      const config = read(CONFIG)

      expect(config).toContain("trace: 'on-first-retry'")
      expect(config).toContain("screenshot: 'only-on-failure'")
      expect(config).toContain("video: 'retain-on-failure'")
      expect([...config.matchAll(/name: 'chromium'/g)]).toHaveLength(1)
    })

    it('serves dev on 3100 and builds for CI', () => {
      const config = read(CONFIG)

      expect(config).toContain('next dev -p 3100')
      expect(config).toContain('next start -p 3100')
      expect(config).toContain('reuseExistingServer')
      expect(config).toContain('!isCi')
      expect(config).toContain('webServer')
    })

    it('gives the e2e server its own Next build directory', () => {
      expect(read('next.config.ts')).toContain('NEXT_DIST_DIR')
      expect(read(CONFIG)).toContain("NEXT_DIST_DIR: '.next-e2e'")
    })

    it('exposes the npm scripts the docs and CI use', () => {
      const pkg = JSON.parse(read('package.json')) as {
        scripts?: Record<string, string>
      }

      expect(pkg.scripts?.['test:e2e']).toBe('playwright test')
      expect(pkg.scripts?.['test:e2e:ui']).toContain('--ui')
      expect(pkg.scripts?.['test:e2e:install']).toContain('playwright install')
      expect(pkg.scripts?.['e2e:db']).toContain('tools/e2e/db.sh')
    })
  },
)
