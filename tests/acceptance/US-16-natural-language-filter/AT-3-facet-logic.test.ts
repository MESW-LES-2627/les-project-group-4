import { beforeEach, describe, expect, it, vi } from 'vitest'

import { toQueryString } from '@/features/catalog/model/catalogFilters'
import { parseFilterSentence } from '@/features/catalog/model/naturalLanguage'
import type { CatalogItem } from '@/features/catalog/types'

import { findManyInCatalog, getItems, namesWhere, VOCABULARY } from './fixtures'

// AT-3: a sentence with several tags keeps every value of a facet (OR within the facet) and
// combines the facets (AND across facets). The rule itself is US-08's (itemsWhere: hasSome per
// facet, keys ANDed); here it is checked for mapped sentences, through the real route.

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({ getDb: () => ({ item: { findMany } }) }))

beforeEach(() => {
  findMany.mockReset()
  findMany.mockImplementation(findManyInCatalog)
})

function queryOf(sentence: string) {
  const result = parseFilterSentence(sentence, VOCABULARY)
  if (!result.ok) throw new Error(`"${sentence}" was not understood`)
  return result.query
}

async function namesFor(sentence: string): Promise<string[]> {
  const response = await getItems(toQueryString(queryOf(sentence)))
  return ((await response.json()) as CatalogItem[]).map((item) => item.name)
}

const anyOf = (tags: string[], itemTags: string[]) => tags.some((tag) => itemTags.includes(tag))

describe(
  'AT-3 — Facet logic: values within one facet use OR, different facets use AND',
  { tags: ['acceptance', 'US-16', 'AT-3'] },
  () => {
    it('keeps every tag of a facet that the sentence names', () => {
      expect(queryOf('nordic or modern bedroom or living room')).toEqual({
        style: ['nordic', 'modern'],
        room: ['bedroom', 'living-room'],
      })
    })

    it('sends them as one OR per facet, ANDed together', async () => {
      await namesFor('nordic or modern bedroom or living room')

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            styleTags: { hasSome: ['nordic', 'modern'] },
            roomTypeTags: { hasSome: ['bedroom', 'living-room'] },
          },
        }),
      )
    })

    it('OR within a facet: an item with only one of the styles (or room types) is shown', async () => {
      const names = await namesFor('nordic or modern bedroom or living room')

      // Single bed, white: modern only; Nordic 3-seat sofa: living room only.
      expect(names).toContain('Single bed, white')
      expect(names).toContain('Nordic 3-seat sofa')
    })

    it('AND across facets: an item with a matching style but no matching room type is not shown', async () => {
      const names = await namesFor('nordic or modern bedroom or living room')

      // Wooden dining chair: nordic, but dining room and kitchen.
      expect(names).not.toContain('Wooden dining chair')
      expect(names).toEqual(
        namesWhere(
          (item) =>
            anyOf(['nordic', 'modern'], item.styleTags) &&
            anyOf(['bedroom', 'living-room'], item.roomTypeTags),
        ),
      )
    })

    it('the price is ANDed too: "nordic or modern bedroom or living room under €300"', async () => {
      expect(await namesFor('nordic or modern bedroom or living room under €300')).toEqual(
        namesWhere(
          (item) =>
            anyOf(['nordic', 'modern'], item.styleTags) &&
            anyOf(['bedroom', 'living-room'], item.roomTypeTags) &&
            item.priceCents <= 30000,
        ),
      )
    })
  },
)
