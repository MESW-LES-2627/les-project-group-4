import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/items/route'
import { parsePriceRange } from '@/features/catalog/model/catalogFilters'
import type { CatalogItem } from '@/features/catalog/types'

import { getRequest, itemAt, keepByPrice } from './fixtures'

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({ item: { findMany } }),
}))

const items = [itemAt(1, 20000), itemAt(2, 45000), itemAt(3, 70000)]

beforeEach(() => {
  findMany.mockReset()
  findMany.mockImplementation(async ({ where }) => keepByPrice(items, where))
})

const prices = async (response: Response) =>
  ((await response.json()) as CatalogItem[]).map((item) => item.priceCents)

describe(
  'AT-3 — One-sided: with only a minimum or only a maximum, the missing bound is unbounded',
  { tags: ['acceptance', 'US-08b', 'AT-3'] },
  () => {
    it('only a minimum: no upper limit', async () => {
      const response = await GET(getRequest('?minPrice=300'))

      expect(findMany.mock.calls[0][0].where).toEqual({ priceCents: { gte: 30000 } })
      expect(await prices(response)).toEqual([45000, 70000])
    })

    it('only a maximum: no lower limit (the US-08 filter, unchanged)', async () => {
      const response = await GET(getRequest('?maxPrice=600'))

      expect(findMany.mock.calls[0][0].where).toEqual({ priceCents: { lte: 60000 } })
      expect(await prices(response)).toEqual([20000, 45000])
    })

    it('the form treats an empty field as "no bound"', () => {
      expect(parsePriceRange('300', '')).toEqual({
        ok: true,
        minPriceCents: 30000,
        maxPriceCents: undefined,
      })
      expect(parsePriceRange('', '600')).toEqual({
        ok: true,
        minPriceCents: undefined,
        maxPriceCents: 60000,
      })
      expect(parsePriceRange(' ', '')).toEqual({
        ok: true,
        minPriceCents: undefined,
        maxPriceCents: undefined,
      })
    })
  },
)
