import { describe, expect, it } from 'vitest'

import { MAX_INT } from '@/lib/validation'

import {
  catalogHref,
  hasFilters,
  parsePriceInput,
  tagLabel,
  toQueryString,
  toggleTag,
} from './catalogFilters'

describe('toQueryString', () => {
  it('gives an empty string when no filter is set', () => {
    expect(toQueryString({})).toBe('')
  })

  it('writes the category', () => {
    expect(toQueryString({ category: 'sofa' })).toBe('?category=sofa')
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
        maxPriceCents: 50000,
        style: ['nordic', 'modern'],
        room: ['bedroom'],
      }),
    ).toBe('?category=sofa&maxPrice=500&style=nordic&style=modern&room=bedroom')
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

describe('hasFilters', () => {
  it('is false when nothing is selected', () => {
    expect(hasFilters({})).toBe(false)
    expect(hasFilters({ style: [], room: [] })).toBe(false)
  })

  it('is true when any filter is set', () => {
    expect(hasFilters({ category: 'sofa' })).toBe(true)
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
