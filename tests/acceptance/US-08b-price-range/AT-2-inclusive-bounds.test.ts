import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/items/route'
import type { CatalogItem } from '@/features/catalog/types'

import { getRequest, itemAt, keepByPrice } from './fixtures'

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({ item: { findMany } }),
}))

// Just outside and exactly on each bound.
const items = [itemAt(1, 29999), itemAt(2, 30000), itemAt(3, 60000), itemAt(4, 60001)]

beforeEach(() => {
  findMany.mockReset()
  findMany.mockImplementation(async ({ where }) => keepByPrice(items, where))
})

describe(
  'AT-2 — Inclusive bounds: items at exactly €300 and €600 are shown for the range €300–€600',
  { tags: ['acceptance', 'US-08b', 'AT-2'] },
  () => {
    it('keeps both bounds and drops a cent outside each one', async () => {
      const response = await GET(getRequest('?minPrice=300&maxPrice=600'))

      expect(((await response.json()) as CatalogItem[]).map((item) => item.priceCents)).toEqual([
        30000, 60000,
      ])
    })

    it('uses gte and lte (inclusive), not gt and lt', async () => {
      await GET(getRequest('?minPrice=300&maxPrice=600'))

      const { where } = findMany.mock.calls[0][0]
      expect(where.priceCents).toEqual({ gte: 30000, lte: 60000 })
    })

    it('accepts a range of one price (minimum equal to the maximum)', async () => {
      const response = await GET(getRequest('?minPrice=300&maxPrice=300'))

      expect(response.status).toBe(200)
      expect(((await response.json()) as CatalogItem[]).map((item) => item.priceCents)).toEqual([
        30000,
      ])
    })
  },
)
