// US-08: catalog filter helpers shared by the page, the filter UI and the API client.
// Pure functions (no React, no fetch), so the acceptance tests can call them directly.

import { listItemsQuerySchema } from '@/features/catalog/schema'
import type { ListItemsQuery } from '@/features/catalog/schema'

/**
 * The query string for a catalog query, in the same format readListItemsQuery reads:
 * "" for no filter, otherwise
 * "?category=sofa&minPrice=300&maxPrice=500&style=nordic&style=modern&room=bedroom".
 * Prices go back to euros because that is what a person types and reads in the URL.
 */
export function toQueryString(query: ListItemsQuery): string {
  const params = new URLSearchParams()
  if (query.category !== undefined) params.set('category', query.category)
  if (query.minPriceCents !== undefined) params.set('minPrice', String(query.minPriceCents / 100))
  if (query.maxPriceCents !== undefined) params.set('maxPrice', String(query.maxPriceCents / 100))
  for (const tag of query.style ?? []) params.append('style', tag)
  for (const tag of query.room ?? []) params.append('room', tag)
  const text = params.toString()
  return text === '' ? '' : `?${text}`
}

/** The catalog URL for a query on `basePath`; clearing every filter gives the bare path (AT-6). */
export function catalogHref(query: ListItemsQuery, basePath = '/catalog'): string {
  return `${basePath}${toQueryString(query)}`
}

/**
 * US-08: reads a price typed in the filter form (US-08b: the minimum or the maximum). Accepts "500", "499.99" and the
 * pt-PT "499,99" (prices are shown with a comma). Returns cents, undefined for an empty field
 * (no price filter), or null when the text is not a valid price. Uses the API's own schema,
 * so the form and the server agree on what a valid price is.
 */
export function parsePriceInput(text: string): number | undefined | null {
  const euros = text.trim().replace(',', '.')
  if (euros === '') return undefined
  const parsed = listItemsQuerySchema.safeParse({ maxPrice: euros })
  return parsed.success ? (parsed.data.maxPriceCents ?? null) : null
}

/** US-08b AT-5: a price bound in cents as the text of its form field ("" when unbounded). */
export function priceFieldText(cents: number | undefined): string {
  return cents === undefined ? '' : String(cents / 100)
}

/** US-08b: what the price form produces: both bounds in cents, or the field to fix. */
export type PriceRangeInput =
  | { ok: true; minPriceCents: number | undefined; maxPriceCents: number | undefined }
  | { ok: false; field: 'minPrice' | 'maxPrice'; message: string }

/** US-08b: the form message for a text that is not a price. */
export const PRICE_INPUT_ERROR = 'Enter a price in euros, e.g. 500 or 499,99.'

/** US-08b AT-4: the form message for a minimum above the maximum. */
export const PRICE_RANGE_INPUT_ERROR = 'The minimum price must not be above the maximum price.'

/**
 * US-08b: reads the two price fields of the filter form. An empty field is "no bound"
 * (AT-3). A text that is not a price, or a minimum above the maximum, gives the field to
 * fix instead of a query, so the form shows the error and sends no request (AT-4).
 */
export function parsePriceRange(minText: string, maxText: string): PriceRangeInput {
  const minPriceCents = parsePriceInput(minText)
  if (minPriceCents === null) return { ok: false, field: 'minPrice', message: PRICE_INPUT_ERROR }
  const maxPriceCents = parsePriceInput(maxText)
  if (maxPriceCents === null) return { ok: false, field: 'maxPrice', message: PRICE_INPUT_ERROR }
  if (minPriceCents !== undefined && maxPriceCents !== undefined && minPriceCents > maxPriceCents) {
    return { ok: false, field: 'minPrice', message: PRICE_RANGE_INPUT_ERROR }
  }
  return { ok: true, minPriceCents, maxPriceCents }
}

/** True when any filter is set, so the UI can offer "Clear filters". */
export function hasFilters(query: ListItemsQuery): boolean {
  return toQueryString(query) !== ''
}

/** Adds the tag when it is not selected, removes it when it is. Undefined when none remain. */
export function toggleTag(tags: string[] | undefined, tag: string): string[] | undefined {
  const current = tags ?? []
  const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
  return next.length === 0 ? undefined : next
}

/** "living-room" -> "Living room": tags are stored as slugs, shown as words. */
export function tagLabel(tag: string): string {
  const words = tag.replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
