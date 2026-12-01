import { describe, expect, it } from 'vitest'

import { MAX_INT } from '@/lib/validation'

import {
  catalogHref,
  hasFilters,
  parsePriceInput,
  parsePriceRange,
  priceFieldText,
  priceSummary,
  PRICE_INPUT_ERROR,
  PRICE_RANGE_INPUT_ERROR,
  rangeToSlider,
  readCatalogUrl,
  sliderToFieldTexts,
  tagLabel,
  toPriceSpan,
  toQueryString,
  toggleTag,
} from './catalogFilters'

const span = { minEuros: 29, maxEuros: 499 }

describe('toQueryString', () => {
  it('gives an empty string when no filter is set', () => {
    expect(toQueryString({})).toBe('')
  })

  it('writes the category', () => {
    expect(toQueryString({ category: 'sofa' })).toBe('?category=sofa')
  })

  it('writes the minimum price back in euros', () => {
    expect(toQueryString({ minPriceCents: 30000 })).toBe('?minPrice=300')
    expect(toQueryString({ minPriceCents: 30050 })).toBe('?minPrice=300.5')
  })

  it('writes the maximum price back in euros', () => {
    expect(toQueryString({ maxPriceCents: 50000 })).toBe('?maxPrice=500')
    expect(toQueryString({ maxPriceCents: 49999 })).toBe('?maxPrice=499.99')
    expect(toQueryString({ maxPriceCents: 0 })).toBe('?maxPrice=0')
  })

  it('repeats each style and room tag', () => {
    expect(toQueryString({ style: ['nordic', 'modern'] })).toBe('?style=nordic&style=modern')
    expect(toQueryString({ room: ['bedroom'] })).toBe('?room=bedroom')
  })

  it('keeps the category, price, style and room filters in a fixed order', () => {
    expect(
      toQueryString({
        category: 'sofa',
        minPriceCents: 10000,
        maxPriceCents: 50000,
        style: ['nordic', 'modern'],
        room: ['bedroom'],
      }),
    ).toBe('?category=sofa&minPrice=100&maxPrice=500&style=nordic&style=modern&room=bedroom')
  })

  it('treats an empty tag list as no filter', () => {
    expect(toQueryString({ style: [], room: [] })).toBe('')
  })
})

describe('catalogHref', () => {
  it('appends the query to the catalog path', () => {
    expect(catalogHref({ category: 'sofa' })).toBe('/catalog?category=sofa')
  })

  it('gives the bare path when every filter is cleared (AT-6)', () => {
    expect(catalogHref({})).toBe('/catalog')
    expect(catalogHref({ style: [] })).toBe('/catalog')
  })

  it('uses the given base path', () => {
    expect(catalogHref({ category: 'bed' }, '/rooms/1/catalog')).toBe(
      '/rooms/1/catalog?category=bed',
    )
  })
})

describe('parsePriceInput', () => {
  it('reads a whole number of euros as cents', () => {
    expect(parsePriceInput('500')).toBe(50000)
  })

  it('accepts a dot or a comma for the decimals', () => {
    expect(parsePriceInput('499.99')).toBe(49999)
    expect(parsePriceInput('499,99')).toBe(49999)
  })

  it('accepts one decimal place and surrounding spaces', () => {
    expect(parsePriceInput(' 500.5 ')).toBe(50050)
  })

  it('returns undefined for an empty field, which means no price filter', () => {
    expect(parsePriceInput('')).toBeUndefined()
    expect(parsePriceInput('   ')).toBeUndefined()
  })

  it.each(['abc', '-5', '1e3', '500.555', '500,', ',99'])(
    'returns null for the invalid price "%s"',
    (text) => {
      expect(parsePriceInput(text)).toBeNull()
    },
  )

  it('distinguishes "no filter" (undefined) from "invalid" (null)', () => {
    expect(parsePriceInput('')).not.toBeNull()
    expect(parsePriceInput('nope')).not.toBeUndefined()
  })

  it('accepts the largest price that fits in the database integer', () => {
    expect(parsePriceInput('21474836.47')).toBe(MAX_INT)
  })

  it('returns null for a price above the database integer', () => {
    expect(parsePriceInput('21474836.48')).toBeNull()
  })
})

describe('priceFieldText', () => {
  it('gives an empty field for an unbounded price', () => {
    expect(priceFieldText(undefined)).toBe('')
  })

  it('writes the price in euros', () => {
    expect(priceFieldText(30000)).toBe('300')
    expect(priceFieldText(30050)).toBe('300.5')
    expect(priceFieldText(49999)).toBe('499.99')
  })
})

describe('parsePriceRange', () => {
  it('treats two empty fields as no price bound', () => {
    expect(parsePriceRange('', '')).toEqual({
      ok: true,
      minPriceCents: undefined,
      maxPriceCents: undefined,
    })
  })

  it('reads one bound, leaving the other open', () => {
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
  })

  it('reads both bounds, including a comma decimal', () => {
    expect(parsePriceRange('300', '499,99')).toEqual({
      ok: true,
      minPriceCents: 30000,
      maxPriceCents: 49999,
    })
  })

  it('accepts equal bounds', () => {
    expect(parsePriceRange('500', '500')).toEqual({
      ok: true,
      minPriceCents: 50000,
      maxPriceCents: 50000,
    })
  })

  it('names the minimum field when its text is not a price', () => {
    expect(parsePriceRange('abc', '500')).toEqual({
      ok: false,
      field: 'minPrice',
      message: PRICE_INPUT_ERROR,
    })
  })

  it('names the maximum field when its text is not a price', () => {
    expect(parsePriceRange('300', 'abc')).toEqual({
      ok: false,
      field: 'maxPrice',
      message: PRICE_INPUT_ERROR,
    })
  })

  it('rejects a minimum above the maximum', () => {
    expect(parsePriceRange('600', '500')).toEqual({
      ok: false,
      field: 'minPrice',
      message: PRICE_RANGE_INPUT_ERROR,
    })
  })
})

describe('hasFilters', () => {
  it('is false when nothing is selected', () => {
    expect(hasFilters({})).toBe(false)
    expect(hasFilters({ style: [], room: [] })).toBe(false)
  })

  it('is true when any filter is set', () => {
    expect(hasFilters({ category: 'sofa' })).toBe(true)
    expect(hasFilters({ minPriceCents: 30000 })).toBe(true)
    expect(hasFilters({ maxPriceCents: 0 })).toBe(true)
    expect(hasFilters({ style: ['nordic'] })).toBe(true)
  })
})

describe('toggleTag', () => {
  it('starts a list when no tag was selected', () => {
    expect(toggleTag(undefined, 'nordic')).toEqual(['nordic'])
  })

  it('adds a tag without dropping the existing ones', () => {
    expect(toggleTag(['nordic'], 'modern')).toEqual(['nordic', 'modern'])
  })

  it('removes a selected tag', () => {
    expect(toggleTag(['nordic', 'modern'], 'nordic')).toEqual(['modern'])
  })

  it('returns undefined when the last tag is removed', () => {
    expect(toggleTag(['nordic'], 'nordic')).toBeUndefined()
  })

  it('does not mutate the input list', () => {
    const tags = ['nordic']

    toggleTag(tags, 'modern')

    expect(tags).toEqual(['nordic'])
  })
})

describe('tagLabel', () => {
  it('turns a slug into a capitalised label', () => {
    expect(tagLabel('living-room')).toBe('Living room')
    expect(tagLabel('sofa')).toBe('Sofa')
    expect(tagLabel('bedroom-and-office')).toBe('Bedroom and office')
  })
})

describe('toPriceSpan', () => {
  it('rounds the cheapest item down and the dearest up to whole euros', () => {
    expect(toPriceSpan(2900, 49900)).toEqual({ minEuros: 29, maxEuros: 499 })
    expect(toPriceSpan(2950, 49901)).toEqual({ minEuros: 29, maxEuros: 500 })
  })
})

describe('priceSummary', () => {
  it('says "Any price" without bounds', () => {
    expect(priceSummary(undefined, undefined)).toBe('Any price')
  })

  it('names the bound that is set', () => {
    expect(priceSummary(30000, undefined)).toMatch(/^From 300,00\s€$/)
    expect(priceSummary(undefined, 60000)).toMatch(/^Up to 600,00\s€$/)
  })

  it('shows both bounds as a range', () => {
    expect(priceSummary(30000, 60000)).toMatch(/^300,00\s€ – 600,00\s€$/)
  })
})

describe('rangeToSlider', () => {
  it('puts a missing bound at its end of the span', () => {
    expect(rangeToSlider(undefined, undefined, span)).toEqual([29, 499])
    expect(rangeToSlider(30000, undefined, span)).toEqual([300, 499])
  })

  it('keeps a bound outside the span on the nearest end', () => {
    expect(rangeToSlider(1000, 60000, span)).toEqual([29, 499])
  })
})

describe('sliderToFieldTexts', () => {
  it('turns a thumb at its end into an empty field (no bound)', () => {
    expect(sliderToFieldTexts(29, 499, span)).toEqual(['', ''])
    expect(sliderToFieldTexts(300, 499, span)).toEqual(['300', ''])
    expect(sliderToFieldTexts(29, 600, { minEuros: 29, maxEuros: 1000 })).toEqual(['', '600'])
  })
})

describe('readCatalogUrl', () => {
  const read = (search: string) => readCatalogUrl(new URLSearchParams(search))

  it('gives the query of a valid URL, with no price error', () => {
    expect(read('minPrice=300&style=nordic')).toEqual({
      query: { minPriceCents: 30000, style: ['nordic'] },
      priceTexts: { minText: '300', maxText: '' },
      priceError: null,
    })
  })

  it('drops an invalid price range from the query and names the field at fault', () => {
    expect(read('minPrice=600&maxPrice=300')?.priceError).toEqual({
      field: 'minPrice',
      message: PRICE_RANGE_INPUT_ERROR,
    })
    expect(read('maxPrice=abc')).toMatchObject({
      query: {},
      priceError: { field: 'maxPrice', message: PRICE_INPUT_ERROR },
    })
  })

  it('reads a repeated bound as one text that is not a price', () => {
    expect(read('minPrice=1&minPrice=2')).toMatchObject({
      priceTexts: { minText: '1 2', maxText: '' },
      priceError: { field: 'minPrice' },
    })
  })

  it('applies a price the form accepts but the API does not (a decimal comma)', () => {
    expect(read('maxPrice=499,99')).toMatchObject({
      query: { maxPriceCents: 49999 },
      priceError: null,
    })
  })

  it('gives null for any other invalid filter (the page shows not-found)', () => {
    expect(read('category=spaceship')).toBeNull()
    expect(read('room=Not_A_Tag&maxPrice=abc')).toBeNull()
  })
})
