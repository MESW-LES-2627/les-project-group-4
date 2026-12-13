import { describe, expect, it } from 'vitest'

import { checkCoverage, scanTags } from '../../../tools/acceptance/coverage'
import type { Registry } from '../../../tools/acceptance/registry'
import { read } from '../files'

const registry = JSON.parse(read('tests/registry.json')) as Registry

/**
 * Builds a Playwright spec at runtime, so this test file does not contain a
 * literal sample tag array that `acceptance:check` would scan as its own.
 */
function specSource(tags: string[]): string {
  const tagArray = tags.map((tag) => `'${tag}'`).join(', ')
  return `test('x', { tag: [${tagArray}] }, async () => {})`
}

describe(
  'AT-2 — Tag enforcement',
  { tags: ['acceptance', 'CH-07b', 'AT-2'] },
  () => {
    it('reports a Playwright spec with no tag as untagged', () => {
      const file = 'tests/e2e/no-tags.spec.ts'
      const report = checkCoverage(
        registry,
        [{ file, source: "test('x', async () => {})" }],
        {},
      )

      expect(report.untagged).toEqual([file])
    })

    it('reports two story tags with the file and line', () => {
      const file = 'tests/e2e/two-stories.spec.ts'
      const source = `\n${specSource(['@US-01', '@CH-07a', '@AT-5'])}`

      const { pairs, problems } = scanTags(file, source)

      expect(pairs).toEqual([])
      expect(problems).toEqual([
        {
          file,
          line: 2,
          message: expect.stringMatching(
            /exactly one story tag and one AT tag/,
          ),
        },
      ])
    })

    it('reports an unknown tag with the file and line', () => {
      const file = 'tests/e2e/unknown.spec.ts'
      const source = `\n${specSource(['@US-99', '@AT-1'])}`

      const report = checkCoverage(registry, [{ file, source }], {})

      expect(report.unknown).toHaveLength(1)
      expect(report.problems).toContainEqual({
        file,
        line: 2,
        message: 'unknown tag US-99/AT-1',
      })
    })
  },
)
