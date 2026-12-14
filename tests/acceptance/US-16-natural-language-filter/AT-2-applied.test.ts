import { beforeEach, describe, expect, it, vi } from 'vitest'

import { toQueryString } from '@/features/catalog/model/catalogFilters'
import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'
import type { CatalogItem } from '@/features/catalog/types'

import { CATALOG, findManyInCatalog, getItems, namesWhere, VOCABULARY } from './fixtures'

// AT-2 through the API: the mapped filters go to the real GET /api/items route, and over the
// seeded catalog it returns exactly the items that match all three conditions.
// AT-2-applied.dom.test.tsx checks what the catalog then shows.

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({ getDb: () => ({ item: { findMany } }) }))

beforeEach(() => {
  findMany.mockReset()
  findMany.mockImplementation(findManyInCatalog)
})

async function itemsFor(sentence: string): Promise<CatalogItem[]> {
  const result = parseFilterSentence(sentence, VOCABULARY)
  if (!result.ok) throw new Error(`"${sentence}" was not understood`)
  const response = await getItems(toQueryString(result.query))
  expect(response.status).toBe(200)
  return response.json()
}

const nordic = (item: CatalogItem) => item.styleTags.includes('nordic')
const bedroom = (item: CatalogItem) => item.roomTypeTags.includes('bedroom')
const upTo = (euros: number) => (item: CatalogItem) => item.priceCents <= euros * 100

describe(
  'AT-2 — Applied: with the mapped filters, only items matching all three conditions are shown',
  { tags: ['acceptance', 'US-16', 'AT-2'] },
  () => {
    it('the seeded catalog has items that fail each condition alone, so the check means something', () => {
      expect(CATALOG.some((item) => !nordic(item) && bedroom(item) && upTo(200)(item))).toBe(true)
      expect(CATALOG.some((item) => nordic(item) && !bedroom(item) && upTo(200)(item))).toBe(true)
      expect(CATALOG.some((item) => nordic(item) && bedroom(item) && !upTo(200)(item))).toBe(true)
    })

    it('"Nordic bedroom under €500": every nordic bedroom item up to 500 €, and nothing else', async () => {
      const items = await itemsFor('Nordic bedroom under €500')

      expect(items.map((item) => item.name)).toEqual(
        namesWhere((item) => nordic(item) && bedroom(item) && upTo(500)(item)),
      )
      expect(items.length).toBeGreaterThan(0)
      for (const item of items) {
        expect(item.styleTags).toContain('nordic')
        expect(item.roomTypeTags).toContain('bedroom')
        expect(item.priceCents).toBeLessThanOrEqual(50000)
      }
    })

    it('"Nordic bedroom under €200": the price condition drops the 449 € double bed', async () => {
      const names = (await itemsFor('Nordic bedroom under €200')).map((item) => item.name)

      expect(names).toEqual(namesWhere((item) => nordic(item) && bedroom(item) && upTo(200)(item)))
      expect(names).toEqual(['Compact writing desk', 'Bedside table lamp'])
      expect(names).not.toContain('Double bed, oak')
    })
  },
)
