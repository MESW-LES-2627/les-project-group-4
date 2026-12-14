import { describe, expect, it } from 'vitest'

import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'

import { VOCABULARY } from './fixtures'

// AT-4, the mapping half: a sentence that cannot be mapped gives no filter at all, never a
// guessed one. AT-4-unknown-sentence.dom.test.tsx checks the message and that nothing changes.

describe(
  'AT-4 — Unknown sentence: a sentence that cannot be mapped gives no filters (none invented)',
  { tags: ['acceptance', 'US-16', 'AT-4'] },
  () => {
    it.each([
      'asdf qwerty',
      'something cosy for my granny',
      'make it pretty',
      // A comparison with no price, or a price with no comparison, is not guessed.
      'under',
      '500',
      // Two categories cannot both be one filter: neither is guessed.
      'bed sofa',
      // A negated tag is never applied as the tag.
      'not nordic',
      // Contradictory prices are not guessed.
      'over 600 under 300',
      // Not a valid price (1.000 is neither 1 € nor 1000 € for certain).
      'under 1.000',
    ])('%j is not understood: no filters', (sentence) => {
      expect(parseFilterSentence(sentence, VOCABULARY)).toEqual({ ok: false, reason: 'not-understood' })
    })

    it('a word that is not a catalog tag is not turned into one', () => {
      const result = parseFilterSentence('rustic patio', VOCABULARY)

      expect(result).toEqual({ ok: false, reason: 'not-understood' })
      expect(VOCABULARY.style).not.toContain('rustic')
      expect(VOCABULARY.room).not.toContain('patio')
    })
  },
)
