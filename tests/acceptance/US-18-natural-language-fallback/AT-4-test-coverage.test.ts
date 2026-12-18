import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { scanTags } from '../../../tools/acceptance/coverage'
import { listFiles, read, ROOT } from '../files'

// AT-4: the outcome-level suite covers both the rejected sentence (AT-1) and the manual
// fallback (AT-2). The test reads the US-18 acceptance files and checks their tags and
// scenarios, so removing either half of the story breaks the coverage claim.

const STORY_DIR = 'tests/acceptance/US-18-natural-language-fallback'

function storyFiles() {
  return listFiles(join(ROOT, STORY_DIR))
    .filter((file) => /\.test\.(ts|tsx)$/.test(file))
    .map((file) => {
      const source = read(file)
      return { file, source, ...scanTags(file, source) }
    })
}

describe(
  'AT-4 — Test coverage: the outcome-level suite covers the rejected sentence and the manual fallback',
  { tags: ['acceptance', 'US-18', 'AT-4'] },
  () => {
    it('has an outcome-level test for the rejected sentence tagged US-18/AT-1', () => {
      const files = storyFiles()
      const rejected = files.filter((entry) =>
        entry.pairs.some((pair) => pair.story === 'US-18' && pair.at === 'AT-1'),
      )

      expect(rejected.length).toBeGreaterThan(0)
      expect(rejected.some((entry) => entry.source.includes('submitSentence('))).toBe(true)
    })

    it('has an outcome-level manual-fallback test tagged US-18/AT-2', () => {
      const files = storyFiles()
      const manual = files.filter((entry) =>
        entry.pairs.some((pair) => pair.story === 'US-18' && pair.at === 'AT-2'),
      )

      expect(manual.length).toBeGreaterThan(0)
      expect(
        manual.some(
          (entry) =>
            entry.source.includes("name: 'Sofas'") &&
            entry.source.includes('Maximum price') &&
            entry.source.includes("name: 'Nordic'"),
        ),
      ).toBe(true)
    })

    it('reads every US-18 acceptance file without tag problems', () => {
      for (const entry of storyFiles()) expect(entry.problems, entry.file).toEqual([])
    })
  },
)
