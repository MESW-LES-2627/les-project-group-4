import { describe, expect, it } from 'vitest'

import { tickBody } from '../../../tools/acceptance/tick-closed'

import { at, BASE, overrides, tests } from './fixtures'

describe(
  'AT-1 — Tested ATs are linked: an AT with tagged tests is ticked and linked at a fixed commit',
  { tags: ['acceptance', 'CH-09', 'AT-1'] },
  () => {
    it('ticks US-05/AT-1 and links its tagged test files at the pinned commit', () => {
      const { body } = tickBody('US-05', at(1, 'Delete action'), tests, overrides, BASE)

      expect(body).toMatch(/^- \[x\] \*\*AT-1 — Delete action:\*\* .* Test: /)
      for (const file of tests.get('US-05/AT-1')!) {
        expect(body).toContain(`(${BASE}/${file})`)
      }
    })

    it('also links an AT that was ticked by hand before', () => {
      const ticked = at(1, 'Delete action').replace('- [ ]', '- [x]')

      expect(tickBody('US-05', ticked, tests, overrides, BASE).body).toContain(' Test: [`')
    })
  },
)
