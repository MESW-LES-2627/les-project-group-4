import { describe, expect, it } from 'vitest'

import {
  PRICE_INPUT_ERROR,
  PRICE_RANGE_INPUT_ERROR,
  priceSummary,
  rangeToSlider,
  readCatalogUrl,
  sliderToFieldTexts,
  toPriceSpan,
} from './catalogFilters'

const span = { minEuros: 29, maxEuros: 499 }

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
