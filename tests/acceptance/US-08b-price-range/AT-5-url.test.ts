import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/items/route'
import { catalogHref, priceFieldText } from '@/features/catalog/model/catalogFilters'
import { listItemsQuerySchema, readListItemsQuery } from '@/features/catalog/schema'
import type { CatalogItem } from '@/features/catalog/types'

import { getRequest, itemAt, keepByPrice } from './fixtures'

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({ item: { findMany } }),
}))

// €200, €450 and €700: only the €450 item is inside €300–€600.
const items = [itemAt(1, 20000), itemAt(2, 45000), itemAt(3, 70000)]

const URL_300_600 = '/catalog?minPrice=300&maxPrice=600'

/**
 * What /catalog reads from its URL on load or reload: src/app/catalog/page.tsx parses the
 * search params with readListItemsQuery and listItemsQuerySchema, as GET /api/items does.
 */
function queryFromUrl(url: string) {
  return listItemsQuerySchema.parse(readListItemsQuery(new URL(url, 'http://localhost').searchParams))
}

/** The list for a /catalog URL: the same query string sent to GET /api/items (same findItems). */
async function listFor(url: string): Promise<number[]> {
  const response = await GET(getRequest(new URL(url, 'http://localhost').search))
  expect(response.status).toBe(200)
  return ((await response.json()) as CatalogItem[]).map((item) => item.priceCents)
}

beforeEach(() => {
  findMany.mockReset()
  findMany.mockImplementation(async ({ where }) => keepByPrice(items, where))
})

describe(
  'AT-5 — URL: /catalog?minPrice=300&maxPrice=600 restores both fields and the filtered list on load or reload',
  { tags: ['acceptance', 'US-08b', 'AT-5'] },
  () => {
    it('on load, both fields are filled from the URL', () => {
      const query = queryFromUrl(URL_300_600)

      // CatalogBrowser starts each field from priceFieldText(initialQuery...).
      expect(priceFieldText(query.minPriceCents)).toBe('300')
      expect(priceFieldText(query.maxPriceCents)).toBe('600')
    })

    it('on load, the list from the URL holds only the items in the range', async () => {
      expect(await listFor(URL_300_600)).toEqual([45000])
      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { priceCents: { gte: 30000, lte: 60000 } } }),
      )
    })

    it('on reload, the same URL gives the same fields and the same list', async () => {
      const first = queryFromUrl(URL_300_600)
      const firstList = await listFor(URL_300_600)

      expect(queryFromUrl(URL_300_600)).toEqual(first)
      expect(await listFor(URL_300_600)).toEqual(firstList)
    })

    it('the URL written after Apply is the same URL, so a reload restores the range', () => {
      // Apply writes catalogHref(query) to the address bar (history.replaceState).
      expect(catalogHref({ minPriceCents: 30000, maxPriceCents: 60000 })).toBe(URL_300_600)
      expect(catalogHref(queryFromUrl(URL_300_600))).toBe(URL_300_600)
    })

    it('a URL with one bound fills that field only and keeps the other side unbounded', async () => {
      const query = queryFromUrl('/catalog?minPrice=300')

      expect(priceFieldText(query.minPriceCents)).toBe('300')
      expect(priceFieldText(query.maxPriceCents)).toBe('')
      expect(await listFor('/catalog?minPrice=300')).toEqual([45000, 70000])
    })
  },
)
