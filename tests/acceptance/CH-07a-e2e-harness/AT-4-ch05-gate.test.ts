import { execFileSync } from 'node:child_process'
import { join, relative } from 'node:path'

import { describe, expect, it } from 'vitest'

import { exists, listFiles, read, ROOT } from '../files'

const toPosix = (path: string) => path.replaceAll('\\', '/')

/** The test files Vitest resolves for the given projects (all projects when none). */
function vitestList(
  projects: readonly string[] = [],
): Array<{ file: string; project: string }> {
  const output = execFileSync(
    process.execPath,
    [
      join(ROOT, 'node_modules/vitest/vitest.mjs'),
      'list',
      '--filesOnly',
      '--json',
      ...projects.flatMap((project) => ['--project', project]),
    ],
    { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  )
  return (
    JSON.parse(output) as Array<{ file: string; projectName: string }>
  ).map((entry) => ({
    file: toPosix(relative(ROOT, entry.file)),
    project: entry.projectName,
  }))
}

describe(
  'AT-4 — CH-05 gate updated',
  { tags: ['acceptance', 'CH-07a', 'AT-4'] },
  () => {
    it('installs the browser runner that the old gate banned', () => {
      const pkg = JSON.parse(read('package.json')) as {
        devDependencies?: Record<string, string>
      }

      expect(pkg.devDependencies?.['@playwright/test']).toBeDefined()
    })

    it('runs the updated CH-05 gate in the same acceptance suite', () => {
      const gate =
        'tests/acceptance/CH-05-dom-harness/AT-6-registry-and-ci.test.ts'
      expect(exists(gate), gate).toBe(true)

      const files = vitestList(['acceptance']).map((entry) => entry.file)
      expect(files).toContain(gate)
    })

    it('keeps the Playwright specs out of every Vitest project', () => {
      const specs = listFiles(join(ROOT, 'tests/e2e')).filter((file) =>
        file.endsWith('.spec.ts'),
      )
      expect(specs.length).toBeGreaterThan(0)

      const vitestFiles = new Set(vitestList().map((entry) => entry.file))
      for (const spec of specs) expect(vitestFiles).not.toContain(spec)
    })

    it('registers CH-07a under issue 115 with all five ATs', () => {
      const registry = JSON.parse(read('tests/registry.json')) as {
        stories: Record<string, { issue: number; ats: Array<{ id: string }> }>
      }
      const story = registry.stories['CH-07a']

      expect(story?.issue).toBe(115)
      expect(story?.ats.map((at) => at.id)).toEqual([
        'AT-1',
        'AT-2',
        'AT-3',
        'AT-4',
        'AT-5',
      ])
    })
  },
)
