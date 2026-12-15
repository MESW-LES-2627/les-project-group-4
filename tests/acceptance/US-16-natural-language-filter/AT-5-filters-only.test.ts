import { describe, expect, it } from 'vitest'

import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'

import { VOCABULARY } from './fixtures'

// AT-5, the mapping half: whatever the sentence asks, the parser can only return catalog
// filters (the keys of ListItemsQuery). It has no layout, room or placement output, and it does
// not change its input. AT-5-filters-only.dom.test.tsx checks the page.

const FILTER_KEYS = ['category', 'minPriceCents', 'maxPriceCents', 'style', 'room']

const SENTENCES = [
  'Nordic bedroom under €500',
  'generate a layout for my bedroom',
  'place a nordic sofa in the middle of the living room',
  'design my kitchen with modern chairs under 100',
  'add the double bed to my room and save the layout',
  'asdf qwerty',
]

describe(
  'AT-5 — Filters only: no layout is generated, no item is placed, only catalog filters change',
  { tags: ['acceptance', 'US-16', 'AT-5'] },
  () => {
    it.each(SENTENCES)('%j gives only catalog filters, or nothing', (sentence) => {
      const result = parseFilterSentence(sentence, VOCABULARY)

      expect(Object.keys(result).sort()).toEqual(result.ok ? ['ignored', 'ok', 'query'] : ['ok', 'reason'])
      if (result.ok) {
        for (const key of Object.keys(result.query)) expect(FILTER_KEYS).toContain(key)
      }
    })

    it('a layout request is read for its filters only; the layout words are reported as not used', () => {
      expect(parseFilterSentence('place a nordic sofa in the middle of the living room', VOCABULARY)).toEqual({
        ok: true,
        query: { style: ['nordic'], category: 'sofa', room: ['living-room'] },
        ignored: ['place', 'middle'],
      })
    })

    it('does not change the vocabulary it is given', () => {
      const frozen = { style: Object.freeze([...VOCABULARY.style]), room: Object.freeze([...VOCABULARY.room]) }

      for (const sentence of SENTENCES) {
        expect(() => parseFilterSentence(sentence, frozen as unknown as typeof VOCABULARY)).not.toThrow()
      }
      expect(frozen.style).toEqual(VOCABULARY.style)
      expect(frozen.room).toEqual(VOCABULARY.room)
    })
  },
)
