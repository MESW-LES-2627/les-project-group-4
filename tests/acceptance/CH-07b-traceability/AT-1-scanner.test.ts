import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { acceptanceFilesForCheck } from '../../../tools/acceptance/acceptance-files'
import { checkCoverage, scanTags } from '../../../tools/acceptance/coverage'
import type { Overrides } from '../../../tools/acceptance/coverage'
import type { Registry } from '../../../tools/acceptance/registry'
import { listFiles, read, ROOT } from '../files'

const registry = JSON.parse(read('tests/registry.json')) as Registry
const overrides = JSON.parse(
  read('tests/acceptance/overrides.json'),
) as Overrides

const CREATE_ROOM_SPEC = 'tests/e2e/US-01-create-room/AT-5-full-flow.spec.ts'

describe(
  'AT-1 — Scanner reads Playwright specs',
  { tags: ['acceptance', 'CH-07b', 'AT-1'] },
  () => {
    it('scans every Playwright spec under tests/e2e', () => {
      const scanned = acceptanceFilesForCheck()
        .map((entry) => entry.file)
        .filter((file) => file.endsWith('.spec.ts'))
        .sort()
      const onDisk = listFiles(join(ROOT, 'tests/e2e'))
        .filter((file) => file.endsWith('.spec.ts'))
        .sort()

      expect(onDisk.length).toBeGreaterThan(0)
      expect(scanned).toEqual(onDisk)
    })

    it('reads the @US-01 and @AT-5 tags from the create-room spec', () => {
      const { pairs, problems } = scanTags(
        CREATE_ROOM_SPEC,
        read(CREATE_ROOM_SPEC),
      )

      expect(problems).toEqual([])
      expect(pairs).toContainEqual(
        expect.objectContaining({
          story: 'US-01',
          at: 'AT-5',
          file: CREATE_ROOM_SPEC,
        }),
      )
    })

    it('counts the pair in the same report as the Vitest tests', () => {
      const report = checkCoverage(
        registry,
        acceptanceFilesForCheck(),
        overrides,
      )

      expect(report.unknown).toEqual([])
      expect(report.pairs).toContainEqual(
        expect.objectContaining({ story: 'US-01', at: 'AT-5' }),
      )
    })
  },
)
