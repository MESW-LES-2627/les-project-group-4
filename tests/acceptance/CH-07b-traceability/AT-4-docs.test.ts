import { describe, expect, it } from 'vitest'

import { exists, read } from '../files'

const E2E_README = 'tests/e2e/README.md'
const ACCEPTANCE_README = 'tests/acceptance/README.md'
const TRACEABILITY = 'docs/iterations/4/e2e-traceability.md'
const HARNESS_GUIDE = 'docs/iterations/4/e2e.md'

// Split so this test file does not contain a literal tag array for the scanner.
const TAG_EXAMPLE = "tag: " + "['@US-01', '@AT-5']"

describe(
  'AT-4 — Traceability documented',
  { tags: ['acceptance', 'CH-07b', 'AT-4'] },
  () => {
    it('states the Playwright tag convention in both contributor READMEs', () => {
      expect(exists(E2E_README), E2E_README).toBe(true)
      expect(exists(ACCEPTANCE_README), ACCEPTANCE_README).toBe(true)

      expect(read(E2E_README)).toContain(TAG_EXAMPLE)
      expect(read(ACCEPTANCE_README)).toMatch(/tag: \['@US-\d+/)
    })

    it('keeps the full convention in an iteration-4 doc', () => {
      expect(exists(TRACEABILITY), TRACEABILITY).toBe(true)

      const doc = read(TRACEABILITY)

      expect(doc).toContain(TAG_EXAMPLE)
      expect(doc).toContain('tests/e2e/**/*.spec.ts')
      expect(doc).toContain('npm run acceptance:check')
      expect(doc).toContain('strips')
    })

    it('links the e2e README and the harness guide to the iteration doc', () => {
      expect(read(E2E_README)).toContain(
        'docs/iterations/4/e2e-traceability.md',
      )
      expect(read(HARNESS_GUIDE)).toContain('e2e-traceability.md')
    })

    it('explains why the components project stays in jsdom', () => {
      const traceability = read(TRACEABILITY)
      const acceptance = read(ACCEPTANCE_README)

      for (const doc of [traceability, acceptance]) {
        expect(doc).toContain('jsdom')
        expect(doc).toContain('components')
      }
      expect(traceability).toContain('npm run test:e2e')
    })
  },
)
