import { describe, expect, it } from 'vitest'

import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'

import { VOCABULARY } from './fixtures'

// AT-1, the mapping half: a sentence that cannot be mapped produces no query at all, so the
// catalog cannot silently show an empty filtered list. AT-1-unknown-sentence.dom.test.tsx checks
// the clear message in the catalog.

describe(
  'AT-1 — Unknown sentence: a sentence that cannot be mapped gives no filters and no silent empty result',
  { tags: ['acceptance', 'US-18', 'AT-1'] },
  () => {
    it.each(['asdf qwerty', 'something cosy for my granny', 'make it pretty'])(
      '%j is rejected as not understood, with no query',
      (sentence) => {
        expect(parseFilterSentence(sentence, VOCABULARY)).toEqual({
          ok: false,
          reason: 'not-understood',
        })
      },
    )
  },
)
