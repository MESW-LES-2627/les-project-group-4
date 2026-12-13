import { describe, expect, it } from 'vitest'

import { acceptanceFilesForCheck } from '../../../tools/acceptance/acceptance-files'
import { checkCoverage } from '../../../tools/acceptance/coverage'
import type { Overrides } from '../../../tools/acceptance/coverage'
import type { Registry } from '../../../tools/acceptance/registry'
import { exists, read } from '../files'

const registry = JSON.parse(read('tests/registry.json')) as Registry
const overrides = JSON.parse(
  read('tests/acceptance/overrides.json'),
) as Overrides

const LIFECYCLE_SPECS = [
  'tests/e2e/US-04-edit-room/AT-3-persisted.spec.ts',
  'tests/e2e/US-05-delete-room/AT-4-deleted.spec.ts',
  'tests/e2e/US-05-delete-room/AT-5-cascade.spec.ts',
  'tests/e2e/US-09-add-item/AT-1-add.spec.ts',
  'tests/e2e/US-13b-save-layout-form/AT-5-current-items.spec.ts',
]

const LIFECYCLE_ATS = [
  'US-01/AT-5',
  'US-04/AT-3',
  'US-05/AT-4',
  'US-05/AT-5',
  'US-09a/AT-1',
  'US-13b/AT-5',
]

describe(
  'AT-3 — Lifecycle specs and retired overrides',
  { tags: ['acceptance', 'CH-07b', 'AT-3'] },
  () => {
    it('commits the edit, delete, item and layout specs', () => {
      for (const spec of LIFECYCLE_SPECS) {
        expect(exists(spec), spec).toBe(true)
      }
    })

    it('retires the two manual overrides', () => {
      expect(overrides).not.toHaveProperty('US-01/AT-5')
      expect(overrides).not.toHaveProperty('US-05/AT-5')
    })

    it('counts every lifecycle AT as covered', () => {
      const report = checkCoverage(
        registry,
        acceptanceFilesForCheck(),
        overrides,
      )
      const covered = new Set(
        report.pairs.map((pair) => `${pair.story}/${pair.at}`),
      )

      for (const key of LIFECYCLE_ATS) expect(covered).toContain(key)
      expect(report.problems).toEqual([])
    })

    it('asserts the cascade through the e2e database client', () => {
      const source = read('tests/e2e/US-05-delete-room/AT-5-cascade.spec.ts')

      expect(source).toContain('withDb')
      expect(source).toContain('FROM layout WHERE room_id = $1')
      expect(source).toContain('layout_item')
      expect(source).toContain("name: 'Delete', exact: true")
    })
  },
)
