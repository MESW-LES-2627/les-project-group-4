import { describe, expect, it } from 'vitest'

import { ITEM_CATEGORIES } from '@/features/catalog/model/catalog'
import { isItemCategory } from '@/features/catalog/schema'
import { SEED_ITEMS } from '../../../prisma/seed-data'

describe(
  'AT-1 — Expanded catalogue: about 45 items across all 8 categories with valid sizes and prices',
  { tags: ['acceptance', 'CH-12', 'AT-1'] },
  () => {
    it('has roughly 45 items', () => {
      expect(SEED_ITEMS.length).toBeGreaterThanOrEqual(40)
      expect(SEED_ITEMS.length).toBeLessThanOrEqual(50)
    })

    it('every category has several items, so no category looks empty in a demo', () => {
      for (const category of ITEM_CATEGORIES) {
        const count = SEED_ITEMS.filter((item) => item.category === category).length
        expect(count, category).toBeGreaterThanOrEqual(4)
      }
    })

    it('item names and slugs are unique', () => {
      const names = SEED_ITEMS.map((item) => item.name)
      const slugs = SEED_ITEMS.map((item) => item.slug)

      expect(new Set(names).size).toBe(names.length)
      expect(new Set(slugs).size).toBe(slugs.length)
    })

    it('items have valid categories, positive whole-cm sizes and integer-cent prices', () => {
      for (const item of SEED_ITEMS) {
        expect(isItemCategory(item.category), item.slug).toBe(true)
        for (const size of [item.widthCm, item.depthCm, item.heightCm]) {
          expect(Number.isInteger(size), item.slug).toBe(true)
          expect(size, item.slug).toBeGreaterThan(0)
        }
        expect(Number.isInteger(item.priceCents), item.slug).toBe(true)
        expect(item.priceCents, item.slug).toBeGreaterThan(0)
      }
    })

    it('prices span a realistic range, from small accessories to large sofas', () => {
      const prices = SEED_ITEMS.map((item) => item.priceCents)

      expect(Math.min(...prices)).toBeLessThan(5000)
      expect(Math.max(...prices)).toBeGreaterThan(80000)
    })
  },
)
