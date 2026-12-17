import { describe, expect, it } from 'vitest'

import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'

import { VOCABULARY } from './fixtures'

// AT-3, the mapping half: a failed mapping never invents filters and never adds words to the
// vocabulary. AT-3-no-fake-understanding.dom.test.tsx checks the message and that nothing is
// applied or requested.

describe(
  'AT-3 — No fake understanding: a failed mapping invents no filters and claims no understanding',
  { tags: ['acceptance', 'US-18', 'AT-3'] },
  () => {
    it.each(['not nordic', 'under', 'bed sofa', 'under 1.000', 'rustic patio'])(
      '%j fails with no query and no guessed values',
      (sentence) => {
        expect(parseFilterSentence(sentence, VOCABULARY)).toEqual({
          ok: false,
          reason: 'not-understood',
        })
      },
    )

    it('does not turn unknown words into new tags', () => {
      parseFilterSentence('rustic patio', VOCABULARY)

      expect(VOCABULARY.style).not.toContain('rustic')
      expect(VOCABULARY.room).not.toContain('patio')
    })
  },
)
