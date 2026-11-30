import { describe, expect, it } from 'vitest'

import {
  PRICE_INPUT_ERROR,
  PRICE_RANGE_INPUT_ERROR,
  readCatalogUrl,
} from '@/features/catalog/model/catalogFilters'

// AT-4, the page half: what src/app/catalog/page.tsx reads from a shared link. readCatalogUrl
// returns null only when the page must show not-found.tsx. AT-4-invalid-link.dom.test.tsx
// checks what the form then shows.

function read(url: string) {
  return readCatalogUrl(new URL(url, 'http://localhost').searchParams)
}

describe(
  'AT-4 — Invalid link: an invalid price range in the URL shows the catalog with the error, not the not-found page',
  { tags: ['acceptance', 'US-08c', 'AT-4'] },
  () => {
    it('?minPrice=600&maxPrice=300: no price filter, both texts kept, error on the minimum', () => {
      expect(read('/catalog?minPrice=600&maxPrice=300')).toEqual({
        query: {},
        priceTexts: { minText: '600', maxText: '300' },
        priceError: { field: 'minPrice', message: PRICE_RANGE_INPUT_ERROR },
      })
    })

    it('?maxPrice=abc: error on the maximum', () => {
      expect(read('/catalog?maxPrice=abc')).toEqual({
        query: {},
        priceTexts: { minText: '', maxText: 'abc' },
        priceError: { field: 'maxPrice', message: PRICE_INPUT_ERROR },
      })
    })

    it('keeps the valid filters of the link (category, tags) while the price is wrong', () => {
      expect(read('/catalog?category=sofa&style=nordic&minPrice=-5')).toEqual({
        query: { category: 'sofa', style: ['nordic'] },
        priceTexts: { minText: '-5', maxText: '' },
        priceError: { field: 'minPrice', message: PRICE_INPUT_ERROR },
      })
    })

    it('a repeated bound (?maxPrice=100&maxPrice=200) is an error on that field', () => {
      expect(read('/catalog?maxPrice=100&maxPrice=200')?.priceError).toEqual({
        field: 'maxPrice',
        message: PRICE_INPUT_ERROR,
      })
    })

    it('a price the form accepts (?maxPrice=499,99) is applied, as if typed', () => {
      expect(read('/catalog?maxPrice=499,99')).toEqual({
        query: { maxPriceCents: 49999 },
        priceTexts: { minText: '', maxText: '499,99' },
        priceError: null,
      })
    })

    it('empty bounds (?minPrice=&maxPrice=, e.g. from a form) mean no price filter, no error', () => {
      expect(read('/catalog?minPrice=&maxPrice=&style=nordic')).toEqual({
        query: { style: ['nordic'] },
        priceTexts: { minText: '', maxText: '' },
        priceError: null,
      })
    })

    it('a valid link gives its query and no error', () => {
      expect(read('/catalog?minPrice=300&maxPrice=600&room=bedroom')).toEqual({
        query: { minPriceCents: 30000, maxPriceCents: 60000, room: ['bedroom'] },
        priceTexts: { minText: '300', maxText: '600' },
        priceError: null,
      })
    })

    it.each([
      ['an unknown category', '/catalog?category=spaceship'],
      ['a malformed tag', '/catalog?style=Not_A_Tag'],
      ['an unknown category with an invalid price', '/catalog?category=spaceship&maxPrice=abc'],
    ])('%s still shows the not-found page (null)', (_case, url) => {
      expect(read(url)).toBeNull()
    })
  },
)
