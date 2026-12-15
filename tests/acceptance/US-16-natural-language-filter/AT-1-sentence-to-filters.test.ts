import { describe, expect, it, vi } from 'vitest'

import { toQueryString } from '@/features/catalog/model/catalogFilters'
import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'
import { itemsWhere } from '@/features/catalog/server/items'

import { VOCABULARY } from './fixtures'

// AT-1, the mapping half: the story sentence becomes exactly the three filters, in the form the
// catalog uses them (URL keys style, room and maxPrice; room is the AT's "roomType").
// AT-1-sentence-to-filters.dom.test.tsx submits it in the catalog.

vi.mock('@/lib/db', () => ({ getDb: () => ({}) }))

describe(
  'AT-1 — Sentence to filters: "Nordic bedroom under €500" becomes style=nordic, roomType=bedroom and price<=500',
  { tags: ['acceptance', 'US-16', 'AT-1'] },
  () => {
    it('maps the sentence to the three filters and nothing else', () => {
      expect(parseFilterSentence('Nordic bedroom under €500', VOCABULARY)).toEqual({
        ok: true,
        query: { style: ['nordic'], room: ['bedroom'], maxPriceCents: 50000 },
        ignored: [],
      })
    })

    it('in the catalog URL: style=nordic, room=bedroom and maxPrice=500', () => {
      const result = parseFilterSentence('Nordic bedroom under €500', VOCABULARY)
      if (!result.ok) throw new Error('not understood')

      expect(toQueryString(result.query)).toBe('?maxPrice=500&style=nordic&room=bedroom')
    })

    it('price<=500: "under" is inclusive, so an item at exactly 500 € is kept (lte, not lt)', () => {
      const result = parseFilterSentence('Nordic bedroom under €500', VOCABULARY)
      if (!result.ok) throw new Error('not understood')

      expect(itemsWhere(result.query)).toEqual({
        priceCents: { lte: 50000 },
        styleTags: { hasSome: ['nordic'] },
        roomTypeTags: { hasSome: ['bedroom'] },
      })
    })
  },
)
