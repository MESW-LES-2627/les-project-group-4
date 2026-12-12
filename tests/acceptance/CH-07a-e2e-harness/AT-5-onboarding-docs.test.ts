import { describe, expect, it } from 'vitest'

import { exists, read } from '../files'

const GUIDE = 'docs/iterations/4/e2e.md'

describe(
  'AT-5 — Runnable by a newcomer',
  { tags: ['acceptance', 'CH-07a', 'AT-5'] },
  () => {
    it('keeps the guide in the iteration 4 docs', () => {
      expect(exists(GUIDE), GUIDE).toBe(true)
      expect(read(GUIDE)).toContain('# End-to-end tests')
    })

    it('documents installing, resetting, running one spec and reading a trace', () => {
      const guide = read(GUIDE)

      expect(guide).toContain('npm run test:e2e:install')
      expect(guide).toContain('npm run e2e:db')
      expect(guide).toContain('npm run test:e2e -- tests/e2e/smoke.spec.ts')
      expect(guide).toContain('npx playwright show-trace')
    })

    it('names the isolated database, the override and the CI service', () => {
      const guide = read(GUIDE)

      expect(guide).toContain('furnimi_e2e')
      expect(guide).toContain('E2E_DATABASE_URL')
      expect(guide).toContain('postgres:16-alpine')
      expect(guide).toContain('3100')
    })

    it('ignores the reports it tells the reader to open', () => {
      const ignore = read('.gitignore')

      expect(ignore).toContain('/playwright-report/')
      expect(ignore).toContain('/test-results/')
      expect(ignore).toContain('/blob-report/')
      expect(ignore).toContain('/.next-e2e/')
    })
  },
)
