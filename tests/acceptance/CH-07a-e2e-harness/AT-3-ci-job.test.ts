import { describe, expect, it } from 'vitest'

import { read } from '../files'

const WORKFLOW = '.github/workflows/ci.yml'

/** The lines of one top-level job, from `  name:` to the next job. */
function jobBlock(workflow: string, name: string): string {
  const lines = workflow.split(/\r?\n/)
  const start = lines.findIndex((line) => line === `  ${name}:`)
  expect(start, `ci.yml has a "${name}" job`).toBeGreaterThan(-1)
  const end = lines.findIndex(
    (line, index) => index > start && /^  [a-zA-Z0-9-]+:\s*$/.test(line),
  )
  return lines.slice(start, end === -1 ? undefined : end).join('\n')
}

describe(
  'AT-3 — CI job',
  { tags: ['acceptance', 'CH-07a', 'AT-3'] },
  () => {
    const workflow = read(WORKFLOW)
    const job = jobBlock(workflow, 'e2e')
    const aggregator = jobBlock(workflow, 'ci')

    it('runs the suite in its own job on a fresh furnimi_e2e service', () => {
      expect(job).toContain('name: E2E (Playwright)')
      expect(job).toContain('image: postgres:16-alpine')
      expect(job).toContain('POSTGRES_DB: furnimi_e2e')
      expect(job).toContain('pg_isready -U furnimi -d furnimi_e2e')
      expect(job).toContain(
        'DATABASE_URL: postgresql://furnimi:furnimi@localhost:5432/furnimi_e2e',
      )
    })

    it('installs Chromium and runs the Playwright command', () => {
      expect(job).toContain('npx playwright install --with-deps chromium')
      expect(job).toContain('npm run test:e2e')
    })

    it('keeps the HTML report and traces when the suite fails', () => {
      expect(job).toContain('if: failure()')
      expect(job).toContain('playwright-report/')
      expect(job).toContain('test-results/')
      expect(job).toContain('if-no-files-found: ignore')
    })

    it('is a required part of the aggregate CI check', () => {
      expect(aggregator).toContain(
        'needs: [changes, static, unit, build, traceability, acceptance, database, e2e, docs]',
      )
      expect(aggregator).toContain('E2E: ${{ needs.e2e.result }}')
      expect(aggregator).toContain('"$E2E"')
    })
  },
)
