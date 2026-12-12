import { describe, expect, it } from 'vitest'

import { read } from '../files'

const SCRIPT = 'tools/e2e/db.sh'

describe(
  'AT-2 — Isolated database',
  { tags: ['acceptance', 'CH-07a', 'AT-2'] },
  () => {
    it('targets furnimi_e2e and refuses anything else', () => {
      const script = read(SCRIPT)

      expect(script).toContain('furnimi_e2e')
      expect(script).toContain('Refusing to reset')
      expect(script).toContain('case "$url_without_query" in')
      expect(script).toContain('*/furnimi_e2e)')
      // The only database path in the script ends in _e2e; `furnimi` is the user.
      expect(script).not.toMatch(/\/furnimi(?:['"]|\s|$)/)
    })

    it('creates the database locally and skips createdb in CI', () => {
      const script = read(SCRIPT)

      expect(script).toContain('docker compose up -d --wait')
      expect(script).toContain('createdb -U furnimi furnimi_e2e')
      expect(script).toContain('if [ -z "${CI:-}" ]')
    })

    it('uses the same URL for the reset when it is not the local container', () => {
      const script = read(SCRIPT)

      expect(script).toContain('psql "$E2E_DATABASE_URL"')
      expect(script).toContain('CREATE DATABASE furnimi_e2e')
      expect(script).toContain('psql is required when E2E_DATABASE_URL')
    })

    it('migrates, truncates rooms and seeds the catalog', () => {
      const script = read(SCRIPT)

      expect(script).toContain('npx prisma migrate deploy')
      expect(script).toContain('TRUNCATE TABLE room RESTART IDENTITY CASCADE')
      expect(script).toContain('npm run db:seed')
    })

    it('points both Prisma URLs at the e2e database', () => {
      const script = read(SCRIPT)

      expect(script).toContain('DIRECT_DATABASE_URL="$E2E_DATABASE_URL"')
      expect(script).toContain('DATABASE_URL="$E2E_DATABASE_URL"')
    })
  },
)
