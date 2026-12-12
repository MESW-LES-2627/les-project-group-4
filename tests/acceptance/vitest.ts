import { execFileSync } from 'node:child_process'
import { join, relative } from 'node:path'

import { ROOT } from './files'

const toPosix = (path: string) => path.replaceAll('\\', '/')

/**
 * The test files Vitest resolves for the given projects (all projects when none).
 * Shared by the CH-05 and CH-07a gates so both read the same project layout.
 */
export function vitestList(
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
