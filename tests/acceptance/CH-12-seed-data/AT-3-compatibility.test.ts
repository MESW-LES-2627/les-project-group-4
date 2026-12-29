import { describe, expect, it } from 'vitest'

import { parseFilterSentence, type FilterVocabulary } from '@/features/catalog/model/naturalLanguage'
import { SEED_ITEMS, SEED_STORES } from '../../../prisma/seed-data'

// The catalog before CH-12. Saved layouts point to items by id (kept by the slug upsert),
// E2E specs select items by name, and US-16 checks exact results, so these must not change.
const ORIGINAL_ITEMS: [slug: string, name: string, priceCents: number][] = [
  ['sofa-nordic-3-seat', 'Nordic 3-seat sofa', 49900],
  ['sofa-compact-2-seat', 'Compact 2-seat sofa', 32900],
  ['armchair-reading', 'Reading armchair', 19900],
  ['armchair-rattan', 'Rattan armchair', 14900],
  ['bed-double-oak', 'Double bed, oak', 44900],
  ['bed-single-white', 'Single bed, white', 21900],
  ['table-dining-6', 'Dining table for 6', 39900],
  ['table-coffee-round', 'Round coffee table', 8900],
  ['chair-dining-wood', 'Wooden dining chair', 5900],
  ['chair-office-ergonomic', 'Ergonomic office chair', 17900],
  ['desk-standing', 'Standing desk', 29900],
  ['desk-compact-writing', 'Compact writing desk', 12900],
  ['storage-wardrobe-2-door', '2-door wardrobe', 27900],
  ['storage-bookcase-5-shelf', '5-shelf bookcase', 9900],
  ['lighting-floor-lamp', 'Arc floor lamp', 7900],
  ['lighting-bedside-lamp', 'Bedside table lamp', 2900],
]

const ORIGINAL_STORES = [
  'nordic-home-porto',
  'nordic-home-lisboa',
  'nordic-home-faro',
  'casa-moderna-braga',
  'casa-moderna-coimbra',
  'casa-moderna-lisboa',
  'casa-moderna-aveiro',
  'atelier-classico-porto',
  'atelier-classico-coimbra',
]

describe(
  'AT-3 — Compatibility: the original items and stores remain, and US-16 still finds the same items',
  { tags: ['acceptance', 'CH-12', 'AT-3'] },
  () => {
    it('keeps the original items with the same slug, name and price, first and in order', () => {
      const original = SEED_ITEMS.slice(0, ORIGINAL_ITEMS.length).map(
        (item) => [item.slug, item.name, item.priceCents] as const,
      )

      expect(original).toEqual(ORIGINAL_ITEMS)
    })

    it('keeps the original store slugs', () => {
      const slugs = SEED_STORES.map((store) => store.slug)

      for (const slug of ORIGINAL_STORES) expect(slugs).toContain(slug)
    })

    it('"Nordic bedroom under €200" still matches exactly the writing desk and the bedside lamp', () => {
      const vocabulary: FilterVocabulary = {
        style: [...new Set(SEED_ITEMS.flatMap((item) => item.styleTags))].sort(),
        room: [...new Set(SEED_ITEMS.flatMap((item) => item.roomTypeTags))].sort(),
      }
      const result = parseFilterSentence('Nordic bedroom under €200', vocabulary)
      if (!result.ok) throw new Error('not understood')
      const { style = [], room = [], maxPriceCents } = result.query

      const names = SEED_ITEMS.filter(
        (item) =>
          style.some((tag) => item.styleTags.includes(tag)) &&
          room.some((tag) => item.roomTypeTags.includes(tag)) &&
          maxPriceCents !== undefined &&
          item.priceCents <= maxPriceCents,
      ).map((item) => item.name)

      expect(names.toSorted()).toEqual(['Bedside table lamp', 'Compact writing desk'])
    })
  },
)
