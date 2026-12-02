import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/items/route'
import { catalogHref, hasFilters } from '@/features/catalog/model/catalogFilters'
import type { CatalogItem } from '@/features/catalog/types'

import { getRequest, itemAt } from './fixtures'

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({ item: { findMany } }),
}))

const sofa = itemAt(1, 45000)

beforeEach(() => {
  findMany.mockReset()
  findMany.mockResolvedValue([sofa] satisfies CatalogItem[])
})

describe(
  'AT-6 — Combined and clear: a range with a category and tags holds together, and Clear removes both bounds',
  { tags: ['acceptance', 'US-08b', 'AT-6'] },
  () => {
    it('sends the range, the category and the tags in one where (all of them must match)', async () => {
      await GET(getRequest('?category=sofa&minPrice=300&maxPrice=600&style=nordic&room=living-room'))

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            category: 'sofa',
            priceCents: { gte: 30000, lte: 60000 },
            styleTags: { hasSome: ['nordic'] },
            roomTypeTags: { hasSome: ['living-room'] },
          },
        }),
      )
    })

    it('a category link keeps both bounds and the tags', () => {
      const active = { minPriceCents: 30000, maxPriceCents: 60000, style: ['nordic'] }

      expect(catalogHref({ ...active, category: 'bed' })).toBe(
        '/catalog?category=bed&minPrice=300&maxPrice=600&style=nordic',
      )
    })

    it('Clear filters goes back to the bare /catalog, with no bound left', () => {
      // CatalogBrowser's clear() empties both fields and applies {}.
      expect(catalogHref({})).toBe('/catalog')
      expect(hasFilters({})).toBe(false)
    })

    it('with no filter at all, the query is the plain US-07 one (no where)', async () => {
      await GET(getRequest(''))

      expect(findMany.mock.calls[0][0].where).toBeUndefined()
    })
  },
)
