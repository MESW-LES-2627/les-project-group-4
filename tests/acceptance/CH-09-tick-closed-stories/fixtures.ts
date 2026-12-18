import { readFileSync } from 'node:fs'

import { acceptanceFilesForCheck } from '../../../tools/acceptance/acceptance-files'
import type { Overrides } from '../../../tools/acceptance/coverage'
import { testsByAt } from '../../../tools/acceptance/tick-closed'

// CH-09: the tick tool run on this repository's own tests and overrides, as the CLI does,
// with issue bodies written like the real ones. Only the GitHub calls are left out.

export const BASE = 'https://github.com/MESW-LES-2627/les-project-group-4/blob/0123abc'

export const tests = testsByAt(acceptanceFilesForCheck())

export const overrides = JSON.parse(
  readFileSync(new URL('../overrides.json', import.meta.url), 'utf8'),
) as Overrides

/** An unticked AT line as the issues write it. */
export const at = (n: number, title: string) =>
  `- [ ] **AT-${n} — ${title}:** Given the setup, when it happens, then it works.`
