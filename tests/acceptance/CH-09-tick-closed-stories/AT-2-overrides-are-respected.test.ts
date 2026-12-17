import { describe, expect, it } from 'vitest'

import { tickBody } from '../../../tools/acceptance/tick-closed'

import { at, BASE, overrides, tests } from './fixtures'

describe(
  'AT-2 — Overrides are respected: covered-by is ticked and linked, manual stays unticked with its reason',
  { tags: ['acceptance', 'CH-09', 'AT-2'] },
  () => {
    it('ticks a covered-by AT with a link to the covering story, even when a folder name matches', () => {
      const { body } = tickBody('US-09', at(1, 'Add'), tests, overrides, BASE)

      expect(body).toMatch(/^- \[x\] .* Covered by US-09a \(\[`[^`]+`\]\(https:\/\/[^)]+\)\): /)
      expect(body).toContain(overrides['US-09/AT-1']!.note)
      expect(body).not.toContain(' Test: ')
    })

    it('leaves a manual AT unticked with the reason from overrides.json', () => {
      const { body, notes } = tickBody('US-06a', at(6, 'Docs'), tests, overrides, BASE)

      expect(body).toBe(`${at(6, 'Docs')} _(manual: ${overrides['US-06a/AT-6']!.note})_`)
      expect(notes).toEqual(['AT-6 manual'])
    })
  },
)
