import { describe, expect, it } from 'vitest'

import { tickBody } from '../../../tools/acceptance/tick-closed'

import { at, BASE, overrides, tests } from './fixtures'

describe(
  'AT-3 — Safe to re-run: a second run changes nothing',
  { tags: ['acceptance', 'CH-09', 'AT-3'] },
  () => {
    it('returns the same body when run on its own output, also at a newer commit', () => {
      const body = [
        '## Acceptance tests',
        '',
        at(1, 'Add'),
        at(2, 'Add twice'),
        '',
        '## Definition of Done',
        '',
        '- [ ] Reviewed by someone other than the author',
      ].join('\n')

      const once = tickBody('US-09', body, tests, overrides, BASE).body

      expect(once).not.toBe(body)
      expect(tickBody('US-09', once, tests, overrides, BASE).body).toBe(once)
      expect(tickBody('US-09', once, tests, overrides, `${BASE}def`).body).toBe(once)
    })
  },
)
