import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/items/route'
import {
  PRICE_INPUT_ERROR,
  PRICE_RANGE_INPUT_ERROR,
  parsePriceRange,
} from '@/features/catalog/model/catalogFilters'
import { PRICE_RANGE_ERROR } from '@/features/catalog/schema'
import type { ValidationErrorBody } from '@/lib/http'

import { getRequest } from './fixtures'

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({ item: { findMany } }),
}))

beforeEach(() => {
  findMany.mockReset()
})

describe(
  'AT-4 — Invalid range: the parser and the API reject a minimum above the maximum or a bound that is not a price',
  { tags: ['acceptance', 'US-08b', 'AT-4'] },
  () => {
    // The parser behind the form. What the user sees on submit (error shown, no request sent)
    // is checked on the rendered form in AT-4-invalid-range.dom.test.tsx.
    it('the form reports a minimum above the maximum on the minimum field', () => {
      expect(parsePriceRange('600', '300')).toEqual({
        ok: false,
        field: 'minPrice',
        message: PRICE_RANGE_INPUT_ERROR,
      })
    })

    it.each([
      ['abc', '', 'minPrice'],
      ['-5', '', 'minPrice'],
      ['1e3', '', 'minPrice'],
      ['', 'abc', 'maxPrice'],
      ['', '5.555', 'maxPrice'],
    ])('the form rejects min %j / max %j on %s', (min, max, field) => {
      expect(parsePriceRange(min, max)).toEqual({ ok: false, field, message: PRICE_INPUT_ERROR })
    })

    it('the form accepts the pt-PT comma in both fields', () => {
      expect(parsePriceRange('299,99', '600,5')).toEqual({
        ok: true,
        minPriceCents: 29999,
        maxPriceCents: 60050,
      })
    })

    // The API: the same rules, in case a request is built by hand.
    it('the API answers 400 on minPrice for a minimum above the maximum, without a query', async () => {
      const response = await GET(getRequest('?minPrice=600&maxPrice=300'))

      expect(response.status).toBe(400)
      expect(((await response.json()) as ValidationErrorBody).errors).toEqual({
        minPrice: PRICE_RANGE_ERROR,
      })
      expect(findMany).not.toHaveBeenCalled()
    })

    it.each([
      ['empty', '?minPrice='],
      ['text', '?minPrice=abc'],
      ['negative', '?minPrice=-5'],
      ['exponent', '?minPrice=1e3'],
      ['repeated', '?minPrice=100&minPrice=200'],
      ['above the INT column', '?minPrice=99999999'],
    ])('the API answers 400 on minPrice for a %s minimum, without a query', async (_name, query) => {
      const response = await GET(getRequest(query))

      expect(response.status).toBe(400)
      expect(Object.keys(((await response.json()) as ValidationErrorBody).errors)).toEqual([
        'minPrice',
      ])
      expect(findMany).not.toHaveBeenCalled()
    })
  },
)
