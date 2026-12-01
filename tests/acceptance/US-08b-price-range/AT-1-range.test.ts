import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/items/route'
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

describe(
  'AT-1 — Range: with items at €200, €450 and €700, the range €300–€600 shows only the €450 item',
  { tags: ['acceptance', 'US-08b', 'AT-1'] },
  () => {
    it('asks the database for prices from 30000 to 60000 cents', async () => {
      await GET(getRequest('?minPrice=300&maxPrice=600'))

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { priceCents: { gte: 30000, lte: 60000 } } }),
      )
    })

    it('returns only the €450 item', async () => {
      const response = await GET(getRequest('?minPrice=300&maxPrice=600'))

      expect(response.status).toBe(200)
      expect(((await response.json()) as CatalogItem[]).map((item) => item.priceCents)).toEqual([
        45000,
      ])
    })
  },
)
